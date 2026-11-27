import "server-only";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export class UploadError extends Error {}

/**
 * Validate an uploaded image. Returns the file extension.
 * We validate both the declared MIME type and the magic bytes so a renamed
 * executable cannot be stored as an image.
 */
function validateImage(file: File): string {
  if (!file || file.size === 0) throw new UploadError("The image file is empty.");
  if (file.size > MAX_BYTES) throw new UploadError("Each image must be 5MB or smaller.");
  const ext = ALLOWED_MIME[file.type];
  if (!ext) throw new UploadError("Only JPG, PNG, WebP or AVIF images are allowed.");
  return ext;
}

async function assertMagicBytes(file: File) {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isWebp =
    head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 &&
    head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50;
  const isAvif =
    head[4] === 0x66 && head[5] === 0x74 && head[6] === 0x79 && head[7] === 0x70;
  if (!isJpeg && !isPng && !isWebp && !isAvif) {
    throw new UploadError("The uploaded file does not look like a valid image.");
  }
}

async function uploadToLocal(file: File, ext: string): Promise<string> {
  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/${folder}/${filename}`;
}

async function uploadToSupabase(file: File, ext: string): Promise<string> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "property-images";
  if (!base || !key) {
    throw new UploadError(
      "Supabase storage is selected but SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not configured.",
    );
  }
  const now = new Date();
  const objectPath = `properties/${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;
  const res = await fetch(`${base}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": file.type,
      "x-upsert": "false",
    },
    body: Buffer.from(await file.arrayBuffer()),
  });
  if (!res.ok) {
    throw new UploadError("Image upload failed. Please try again.");
  }
  return `${base}/storage/v1/object/public/${bucket}/${objectPath}`;
}

/**
 * Store a validated image and return its public URL.
 * Driver is chosen with STORAGE_DRIVER (local | supabase).
 */
export async function saveImage(file: File): Promise<string> {
  const ext = validateImage(file);
  await assertMagicBytes(file);
  if (process.env.STORAGE_DRIVER === "supabase") {
    return uploadToSupabase(file, ext);
  }
  return uploadToLocal(file, ext);
}

export async function saveImages(files: File[]): Promise<string[]> {
  const valid = files.filter((f) => f instanceof File && f.size > 0);
  if (valid.length > 8) throw new UploadError("You can upload up to 8 photos per property.");
  const urls: string[] = [];
  for (const file of valid) {
    urls.push(await saveImage(file));
  }
  return urls;
}
