"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { rateLimitByIp } from "@/lib/rate-limit";
import { parseCsv } from "@/lib/csv";
import { slugify } from "@/lib/utils";
import { audit, notify } from "@/lib/notify";
import {
  AMENITIES,
  PROPERTY_TYPE_VALUES,
  TOWN_NAMES,
} from "@/lib/constants";
import type { ActionState } from "@/lib/action-state";

const WATER_CHOICES = ["Available", "Scheduled", "Not available"] as const;
const ELECTRICITY_CHOICES = ["Available", "Scheduled", "Not available"] as const;
const PARKING_CHOICES = ["Available", "Not available", "Street parking"] as const;

/**
 * Bulk import of listings from a CSV file.
 *
 * Columns (in order, header row expected):
 *   title, rent, propertyType, town, estate, bedrooms, bathrooms,
 *   description, amenities, water, electricity, parking, contactName, contactPhone
 *
 * Imported listings are created PENDING review (admins approve them), with the
 * placeholder image so landlords can add real photos from the edit page.
 */

const rowSchema = z.object({
  title: z.string().trim().min(5, "title too short").max(120),
  rent: z.coerce.number().int().min(500).max(10_000_000),
  propertyType: z.enum(PROPERTY_TYPE_VALUES as [string, ...string[]]),
  town: z.enum(TOWN_NAMES as [string, ...string[]]),
  estate: z.string().trim().max(80).optional().or(z.literal("")),
  bedrooms: z.coerce.number().int().min(0).max(20).default(1),
  bathrooms: z.coerce.number().int().min(0).max(20).default(1),
  description: z.string().trim().min(20, "description too short (min 20 chars)").max(4000),
  amenities: z.string().trim().optional().or(z.literal("")),
  water: z.enum(WATER_CHOICES).default("Available"),
  electricity: z.enum(ELECTRICITY_CHOICES).default("Available"),
  parking: z.enum(PARKING_CHOICES).default("Not available"),
  contactName: z.string().trim().min(2).max(80),
  contactPhone: z.string().trim().regex(/^(\+?254|0)[17]\d{8}$/, "invalid Kenyan phone").or(z.literal("")),
});

const MAX_ROWS = 100;
const MAX_FILE_BYTES = 300_000;

const HEADERS = [
  "title",
  "rent",
  "propertyType",
  "town",
  "estate",
  "bedrooms",
  "bathrooms",
  "description",
  "amenities",
  "water",
  "electricity",
  "parking",
  "contactName",
  "contactPhone",
];

export async function importListingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole("LANDLORD", "ADMIN");

  const limit = await rateLimitByIp("property:import", 5, 60 * 60 * 1000);
  if (!limit.success) {
    return { status: "error", message: "Too many imports recently. Try again later." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Choose a CSV file to import." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { status: "error", message: "The CSV file must be under 300KB." };
  }
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return { status: "error", message: "Only .csv files are supported." };
  }

  let text: string;
  try {
    text = await file.text();
  } catch {
    return { status: "error", message: "Could not read the file." };
  }

  const rows = parseCsv(text).filter((row) => row.some((cell) => cell.trim().length > 0));
  if (rows.length < 2) {
    return { status: "error", message: "The file has no data rows. Download the template to see the required columns." };
  }

  const headerRow = rows[0].map((cell) => cell.trim().toLowerCase());
  const hasHeader = HEADERS.every((h) => headerRow.includes(h));

  const dataRows = (hasHeader ? rows.slice(1) : rows).slice(0, MAX_ROWS);
  if (dataRows.length === 0) {
    return { status: "error", message: "No rows to import after the header." };
  }

  const results = dataRows.map((cells) => {
    const record: Record<string, string> = {};
    HEADERS.forEach((h, i) => {
      record[h] = cells[i]?.trim() ?? "";
    });

    const parsed = rowSchema.safeParse(record);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).slice(0, 3);
      return { ok: false as const, title: record.title || "row", errors: issues };
    }
    return { ok: true as const, data: parsed.data };
  });

  const valid = results.filter((r): r is { ok: true; data: z.infer<typeof rowSchema> } => r.ok);
  const invalid = results.filter((r): r is { ok: false; title: string; errors: string[] } => !r.ok);

  if (valid.length === 0) {
    return {
      status: "error",
      message: `No valid rows — ${invalid[0]?.title ?? "first row"}: ${invalid[0]?.errors.join(", ")}`,
    };
  }

  let created = 0;
  for (const row of valid) {
    const slug = await uniqueSlug(row.data.title);
    const amenities = (row.data.amenities ?? "")
      .split(";")
      .map((name) => name.trim())
      .filter((name) => (AMENITIES as readonly string[]).includes(name));

    await prisma.property.create({
      data: {
        landlordId: user.id,
        slug,
        title: row.data.title,
        description: row.data.description,
        rent: row.data.rent,
        depositMonths: 1,
        propertyType: row.data.propertyType,
        bedrooms: row.data.bedrooms,
        bathrooms: row.data.bathrooms,
        town: row.data.town,
        estate: row.data.estate || null,
        status: "AVAILABLE",
        listingStatus: user.role === "ADMIN" ? "APPROVED" : "PENDING",
        contactName: row.data.contactName,
        contactPhone: row.data.contactPhone,
        water: row.data.water,
        electricity: row.data.electricity,
        parking: row.data.parking,
        images: {
          create: [{ url: "/placeholder-property.svg", sortOrder: 0 }],
        },
        amenities: {
          createMany: {
            data: amenities.map((name) => ({ name })),
          },
        },
      },
      select: { id: true },
    });
    created++;
  }

  await audit({
    actorId: user.id,
    action: "PROPERTY_IMPORT",
    meta: { requested: dataRows.length, created, invalid: invalid.length },
  });

  if (user.role !== "ADMIN") {
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    await Promise.all(
      admins.map((admin) =>
        notify(admin.id, {
          type: "LISTING",
          title: `${created} listings imported and awaiting review`,
          body: `${user.name} bulk-imported ${created} listings.`,
          link: "/admin/listings?status=PENDING",
        }),
      ),
    );
  }

  revalidatePath("/landlord/listings");
  revalidatePath("/landlord");

  return {
    status: "success",
    message:
      `Imported ${created} listing${created === 1 ? "" : "s"}` +
      (invalid.length > 0
        ? ` — ${invalid.length} row${invalid.length === 1 ? "" : "s"} skipped (see first error: ${invalid[0]?.errors.join(", ")})`
        : ". They are pending admin review."),
  };
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "property";
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `${base}-${randomBytes(3).toString("hex")}`;
    const existing = await prisma.property.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
