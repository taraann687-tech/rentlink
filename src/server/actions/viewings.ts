"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { fieldErrors, viewingSchema } from "@/lib/validators";
import { notify } from "@/lib/notify";
import { notifyAndEmail } from "@/server/email";
import { formatDate } from "@/lib/utils";
import type { ActionState } from "@/lib/action-state";

export async function createViewingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = viewingSchema.safeParse({
    propertyId: formData.get("propertyId"),
    requestedDate: formData.get("requestedDate"),
    timeSlot: formData.get("timeSlot"),
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the viewing details.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const throttle = rateLimit(`viewing:${user.id}`, 8, 60 * 60 * 1000);
  if (!throttle.success) {
    return { status: "error", message: "Too many viewing requests. Please try again later." };
  }

  const property = await prisma.property.findFirst({
    where: { id: parsed.data.propertyId, deletedAt: null, listingStatus: "APPROVED" },
    select: { id: true, title: true, landlordId: true },
  });
  if (!property) return { status: "error", message: "This property is no longer available." };
  if (property.landlordId === user.id) {
    return { status: "error", message: "You cannot request a viewing of your own property." };
  }

  const requestedDate = new Date(`${parsed.data.requestedDate}T09:00:00`);
  if (Number.isNaN(requestedDate.getTime())) {
    return { status: "error", message: "Choose a valid viewing date." };
  }

  const duplicate = await prisma.viewing.findFirst({
    where: {
      propertyId: property.id,
      tenantId: user.id,
      status: { in: ["PENDING", "ACCEPTED"] },
    },
    select: { id: true },
  });
  if (duplicate) {
    return {
      status: "error",
      message: "You already have an open viewing request for this property.",
    };
  }

  await prisma.viewing.create({
    data: {
      propertyId: property.id,
      tenantId: user.id,
      landlordId: property.landlordId,
      requestedDate,
      timeSlot: parsed.data.timeSlot,
      message: parsed.data.message || null,
    },
  });

  await notifyAndEmail({
    userId: property.landlordId,
    subject: `Viewing request for "${property.title}"`,
    text: `${user.name} requested to view your property "${property.title}" on ${formatDate(requestedDate)} at ${parsed.data.timeSlot}.${parsed.data.message ? `\n\nTheir note: “${parsed.data.message}”` : ""}\n\nAccept or decline in your dashboard: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/landlord/viewings`,
    notification: {
      type: "VIEWING",
      title: `Viewing request for ${property.title}`,
      body: `${user.name} requested ${formatDate(requestedDate)} · ${parsed.data.timeSlot}`,
      link: "/landlord/viewings",
    },
  });

  revalidatePath("/dashboard/viewings");
  revalidatePath("/landlord/viewings");

  redirect("/dashboard/viewings?requested=1");
}

export async function respondViewingAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const viewingId = String(formData.get("viewingId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").slice(0, 500);

  if (!["ACCEPTED", "REJECTED"].includes(decision)) return;

  const viewing = await prisma.viewing.findFirst({
    where: { id: viewingId },
    include: {
      property: { select: { title: true, landlordId: true } },
      tenant: { select: { id: true } },
    },
  });
  if (!viewing) return;
  if (viewing.landlordId !== user.id && user.role !== "ADMIN") return;
  if (!["PENDING"].includes(viewing.status)) return;

  await prisma.viewing.update({
    where: { id: viewingId },
    data: {
      status: decision,
      responseNote: note || null,
      respondedAt: new Date(),
    },
  });

  await notifyAndEmail({
    userId: viewing.tenant.id,
    subject: decision === "ACCEPTED" ? "Your viewing is confirmed 🎉" : "Viewing request declined",
    text: `The landlord ${decision === "ACCEPTED" ? "confirmed" : "declined"} your viewing request for "${viewing.property.title}" on ${formatDate(viewing.requestedDate)} at ${viewing.timeSlot}.${note ? `\n\nTheir note: “${note}”` : ""}\n\nSee your viewings: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/dashboard/viewings`,
    notification: {
      type: "VIEWING",
      title: decision === "ACCEPTED" ? "Viewing confirmed" : "Viewing request declined",
      body: `${viewing.property.title} · ${formatDate(viewing.requestedDate)} ${viewing.timeSlot}`,
      link: "/dashboard/viewings",
    },
  });

  revalidatePath("/landlord/viewings");
  revalidatePath("/dashboard/viewings");
}

export async function cancelViewingAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const viewingId = String(formData.get("viewingId") ?? "");

  const viewing = await prisma.viewing.findFirst({
    where: { id: viewingId },
    select: { tenantId: true, landlordId: true, status: true, propertyId: true },
  });
  if (!viewing) return;
  if (viewing.tenantId !== user.id && user.role !== "ADMIN") return;
  if (!["PENDING", "ACCEPTED"].includes(viewing.status)) return;

  await prisma.viewing.update({
    where: { id: viewingId },
    data: { status: "CANCELLED" },
  });

  await notify(viewing.landlordId, {
    type: "VIEWING",
    title: "A viewing was cancelled",
    body: "The tenant cancelled their viewing appointment.",
    link: "/landlord/viewings",
  });

  revalidatePath("/dashboard/viewings");
  revalidatePath("/landlord/viewings");
}

export async function completeViewingAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const viewingId = String(formData.get("viewingId") ?? "");

  const viewing = await prisma.viewing.findFirst({
    where: { id: viewingId },
    select: { landlordId: true, status: true },
  });
  if (!viewing) return;
  if (viewing.landlordId !== user.id && user.role !== "ADMIN") return;
  if (viewing.status !== "ACCEPTED") return;

  await prisma.viewing.update({
    where: { id: viewingId },
    data: { status: "COMPLETED" },
  });
  revalidatePath("/landlord/viewings");
}
