import "server-only";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB raw upload
const MAX_DIMENSION = 1600; // longest edge in px
const WEBP_QUALITY = 82;

// Accepted input types (validated by both declared MIME and magic bytes).
const ALLOWED_INPUT_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export class UploadError extends Error {}

/**
 * Validate an uploaded image and re-encode it to a compressed WebP (max 1600px,
 * quality 82). Output is ~60–75% smaller than a typical phone JPEG, which makes
 * listing pages dramatically faster on mobile data and cheaper to serve.
 */
function validateImage(file: File): void {
  if (!file || file.size === 0) throw new UploadError("The image file is empty.");
  if (file.size > MAX_BYTES) throw new UploadError("Each image must be 5MB or smaller.");
  if (!ALLOWED_INPUT_MIME.has(file.type)) {
    throw new UploadError("Only JPG, PNG, WebP or AVIF images are allowed.");
  }
}

async function assertMagicBytes(file: File) {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isWebp =
    head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 &&
    head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50;
  const isAvif = head[4] === 0x66 && head[5] === 0x74 && head[6] === 0x79 && head[7] === 0x70;
  if (!isJpeg && !isPng && !isWebp && !isAvif) {
    throw new UploadError("The uploaded file does not look like a valid image.");
  }
}

/** Re-encode to WebP, clamped to MAX_DIMENSION. Returns the bytes to store. */
async function encodeWebp(file: File): Promise<Buffer> {
  const input = Buffer.from(await file.arrayBuffer());
  const image = sharp(input, { failOn: "error" }).rotate().webp({ quality: WEBP_QUALITY });
  const meta = await sharp(input, { failOn: "error" }).metadata();
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (longest > MAX_DIMENSION) {
    const scale = MAX_DIMENSION / longest;
    image.resize(Math.round((meta.width ?? 0) * scale), Math.round((meta.height ?? 0) * scale), {
      fit: "inside",
      withoutEnlargement: true,
    });
  }
  return image.toBuffer();
}

async function uploadToLocal(bytes: Buffer): Promise<string> {
  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}.webp`;
  await writeFile(path.join(dir, filename), bytes);
  return `/uploads/${folder}/${filename}`;
}

async function uploadToSupabase(bytes: Buffer): Promise<string> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "property-images";
  if (!base || !key) {
    throw new UploadError(
      "Supabase storage is selected but SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not configured.",
    );
  }
  const now = new Date();
  const objectPath = `properties/${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.webp`;
  const res = await fetch(`${base}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "image/webp",
      "x-upsert": "false",
    },
    body: new Uint8Array(bytes),
  });
  if (!res.ok) {
    throw new UploadError("Image upload failed. Please try again.");
  }
  return `${base}/storage/v1/object/public/${bucket}/${objectPath}`;
}

const DOCUMENT_BUCKET = "verification-docs";

/**
 * Store a landlord verification document (ID / title deed photo) in the
 * PRIVATE bucket and return its object path (never a public URL).
 */
export async function saveVerificationDocument(file: File): Promise<string> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) {
    throw new UploadError("Document storage is not configured.");
  }
  validateImage(file);
  await assertMagicBytes(file);
  const bytes = await encodeWebp(file);
  const objectPath = `verification/${new Date().getFullYear()}/${randomUUID()}.webp`;
  const res = await fetch(`${base}/storage/v1/object/${DOCUMENT_BUCKET}/${objectPath}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "image/webp",
      "x-upsert": "false",
    },
    body: new Uint8Array(bytes),
  });
  if (!res.ok) throw new UploadError("Document upload failed. Please try again.");
  return objectPath;
}

/** Short-lived signed URL so only admins can view a stored document. */
export async function createDocumentSignedUrl(objectPath: string): Promise<string | null> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return null;
  try {
    const res = await fetch(`${base}/storage/v1/object/sign/${DOCUMENT_BUCKET}/${objectPath}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 3600 }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { signedURL?: string };
    return data.signedURL ? `${base}/storage/v1${data.signedURL}` : null;
  } catch {
    return null;
  }
}

/**
 * Validate, compress and store an image; returns the public URL.
 * Driver is chosen with STORAGE_DRIVER (local | supabase).
 */
export async function saveImage(file: File): Promise<string> {
  validateImage(file);
  await assertMagicBytes(file);
  const bytes = await encodeWebp(file);
  if (process.env.STORAGE_DRIVER === "supabase") {
    return uploadToSupabase(bytes);
  }
  return uploadToLocal(bytes);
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
