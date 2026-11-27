"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { requireRole, requireUser } from "@/lib/auth";
import { rateLimitByIp } from "@/lib/rate-limit";
import { fieldErrors, propertySchema, type PropertyInput } from "@/lib/validators";
import { saveImages } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { notify, audit } from "@/lib/notify";
import type { ActionState } from "@/lib/action-state";
import type { z } from "zod";

const MAX_PHOTOS = 8;

function parsePropertyForm(form: FormData):
  | { ok: true; data: PropertyInput; files: File[]; retainedImageIds: string[] }
  | { ok: false; state: ActionState } {
  const amenities = form.getAll("amenities").filter((v): v is string => typeof v === "string");

  const parsed = propertySchema.safeParse({
    title: form.get("title"),
    description: form.get("description"),
    rent: form.get("rent"),
    depositMonths: form.get("depositMonths") || 1,
    propertyType: form.get("propertyType"),
    bedrooms: form.get("bedrooms"),
    bathrooms: form.get("bathrooms"),
    town: form.get("town"),
    estate: form.get("estate") ?? "",
    address: form.get("address") ?? "",
    latitude: form.get("latitude") || undefined,
    longitude: form.get("longitude") || undefined,
    showExactLocation: form.get("showExactLocation") === "on",
    water: form.get("water") || "Available",
    electricity: form.get("electricity") || "Available",
    parking: form.get("parking") || "Not available",
    security: form.get("security") ?? "",
    contactName: form.get("contactName"),
    contactPhone: form.get("contactPhone"),
    amenities,
    availableFrom: form.get("availableFrom") ?? "",
    status: form.get("status") || "AVAILABLE",
  });

  if (!parsed.success) {
    return {
      ok: false,
      state: {
        status: "error",
        message: "Please fix the highlighted fields and try again.",
        fieldErrors: fieldErrors(parsed.error as z.ZodError),
      },
    };
  }

  const files = form
    .getAll("images")
    .filter((file): file is File => file instanceof File && file.size > 0);

  if (files.length > MAX_PHOTOS) {
    return {
      ok: false,
      state: {
        status: "error",
        message: `You can upload up to ${MAX_PHOTOS} photos.`,
        fieldErrors: { images: `Maximum ${MAX_PHOTOS} photos.` },
      },
    };
  }

  const retainedImageIds = form
    .getAll("retainedImageIds")
    .filter((v): v is string => typeof v === "string");

  return { ok: true, data: parsed.data, files, retainedImageIds };
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "property";
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `${base}-${randomBytes(3).toString("hex")}`;
    const existing = await prisma.property.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function createPropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole("LANDLORD", "ADMIN");

  const limit = await rateLimitByIp("property:create", 12, 60 * 60 * 1000);
  if (!limit.success) {
    return { status: "error", message: "You have created too many listings recently. Try again later." };
  }

  const parsed = parsePropertyForm(formData);
  if (!parsed.ok) return parsed.state;
  const { data, files } = parsed;

  if (files.length === 0) {
    return {
      status: "error",
      message: "Add at least one photo of the property.",
      fieldErrors: { images: "At least one photo is required." },
    };
  }

  let imageUrls: string[] = [];
  try {
    imageUrls = await saveImages(files);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Photo upload failed.",
      fieldErrors: { images: "Photo upload failed. Try smaller JPG or PNG files." },
    };
  }

  const slug = await uniqueSlug(data.title);
  const availableFrom = data.availableFrom ? new Date(data.availableFrom) : null;

  const property = await prisma.property.create({
    data: {
      landlordId: user.id,
      slug,
      title: data.title,
      description: data.description,
      rent: data.rent,
      depositMonths: data.depositMonths,
      propertyType: data.propertyType,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      town: data.town,
      estate: data.estate || null,
      address: data.address || null,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      showExactLocation: data.showExactLocation,
      water: data.water,
      electricity: data.electricity,
      parking: data.parking,
      security: data.security || null,
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      status: data.status,
      listingStatus: user.role === "ADMIN" ? "APPROVED" : "PENDING",
      availableFrom: availableFrom && !Number.isNaN(availableFrom.getTime()) ? availableFrom : null,
      images: { create: imageUrls.map((url, index) => ({ url, sortOrder: index })) },
      amenities: { create: data.amenities.map((name) => ({ name })) },
    },
    select: { id: true, title: true, landlordId: true },
  });

  await audit({
    actorId: user.id,
    action: "PROPERTY_CREATED",
    targetType: "Property",
    targetId: property.id,
  });

  if (user.role !== "ADMIN") {
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    await Promise.all(
      admins.map((admin) =>
        notify(admin.id, {
          type: "LISTING",
          title: "New listing awaiting review",
          body: property.title,
          link: "/admin/listings?status=PENDING",
        }),
      ),
    );
  }

  revalidatePath("/landlord");
  revalidatePath("/landlord/listings");
  revalidatePath("/properties");

  redirect("/landlord/listings?created=1");
}

export async function updatePropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const propertyId = String(formData.get("propertyId") ?? "");
  if (!propertyId) return { status: "error", message: "Missing property." };

  const existing = await prisma.property.findFirst({
    where: { id: propertyId, deletedAt: null },
    select: { id: true, landlordId: true, listingStatus: true },
  });
  if (!existing) return { status: "error", message: "Property not found." };
  if (existing.landlordId !== user.id && user.role !== "ADMIN") {
    return { status: "error", message: "You do not have permission to edit this property." };
  }

  const parsed = parsePropertyForm(formData);
  if (!parsed.ok) return parsed.state;
  const { data, files, retainedImageIds } = parsed;

  // The owner may remove existing photos, but cannot end up with zero images.
  const keptImages = await prisma.propertyImage.findMany({
    where: { propertyId, id: { in: retainedImageIds } },
    select: { id: true },
  });

  const currentCount = await prisma.propertyImage.count({ where: { propertyId } });
  const keptCount = keptImages.length;
  if (keptCount + files.length === 0 && currentCount > 0) {
    return {
      status: "error",
      message: "Keep at least one photo on the listing.",
      fieldErrors: { images: "At least one photo is required." },
    };
  }

  let newUrls: string[] = [];
  try {
    newUrls = await saveImages(files);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Photo upload failed.",
      fieldErrors: { images: "Photo upload failed. Try a smaller JPG or PNG." },
    };
  }

  const availableFrom = data.availableFrom ? new Date(data.availableFrom) : null;

  await prisma.$transaction(async (tx) => {
    await tx.propertyImage.deleteMany({
      where: { propertyId, id: { notIn: keptImages.map((image) => image.id) } },
    });

    if (newUrls.length > 0) {
      await tx.propertyImage.createMany({
        data: newUrls.map((url, index) => ({
          propertyId,
          url,
          sortOrder: keptCount + index,
        })),
      });
    }

    await tx.propertyAmenity.deleteMany({ where: { propertyId } });
    if (data.amenities.length > 0) {
      await tx.propertyAmenity.createMany({
        data: data.amenities.map((name) => ({ propertyId, name })),
      });
    }

    await tx.property.update({
      where: { id: propertyId },
      data: {
        title: data.title,
        description: data.description,
        rent: data.rent,
        depositMonths: data.depositMonths,
        propertyType: data.propertyType,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        town: data.town,
        estate: data.estate || null,
        address: data.address || null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        showExactLocation: data.showExactLocation,
        water: data.water,
        electricity: data.electricity,
        parking: data.parking,
        security: data.security || null,
        contactName: data.contactName,
        contactPhone: data.contactPhone,
        status: data.status,
        availableFrom: availableFrom && !Number.isNaN(availableFrom.getTime()) ? availableFrom : null,
        // Any edit to an approved listing returns it to the moderation queue,
        // except for pure availability changes made by admins.
        listingStatus:
          user.role === "ADMIN"
            ? existing.listingStatus
            : existing.listingStatus === "REJECTED"
              ? "PENDING"
              : existing.listingStatus,
      },
    });
  });

  await audit({
    actorId: user.id,
    action: "PROPERTY_UPDATED",
    targetType: "Property",
    targetId: propertyId,
  });

  revalidatePath(`/properties/${propertyId}`);
  revalidatePath("/landlord/listings");
  revalidatePath("/properties");

  redirect("/landlord/listings?updated=1");
}

export async function deletePropertyAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const propertyId = String(formData.get("propertyId") ?? "");
  if (!propertyId) return;

  const property = await prisma.property.findFirst({
    where: { id: propertyId, deletedAt: null },
    select: { landlordId: true },
  });
  if (!property) return;
  if (property.landlordId !== user.id && user.role !== "ADMIN") return;

  await prisma.property.update({
    where: { id: propertyId },
    data: { deletedAt: new Date(), status: "UNAVAILABLE" },
  });
  await audit({
    actorId: user.id,
    action: "PROPERTY_DELETED",
    targetType: "Property",
    targetId: propertyId,
  });

  revalidatePath("/landlord/listings");
  revalidatePath("/properties");
}

export async function setAvailabilityAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const propertyId = String(formData.get("propertyId") ?? "");
  const status = String(formData.get("status") ?? "");
  const allowed = ["AVAILABLE", "VIEWING_SCHEDULED", "RESERVED", "RENTED", "UNAVAILABLE"];
  if (!allowed.includes(status)) return;

  const property = await prisma.property.findFirst({
    where: { id: propertyId, deletedAt: null },
    select: { landlordId: true },
  });
  if (!property) return;
  if (property.landlordId !== user.id && user.role !== "ADMIN") return;

  await prisma.property.update({ where: { id: propertyId }, data: { status } });
  revalidatePath("/landlord/listings");
  revalidatePath(`/properties/${propertyId}`);
}
