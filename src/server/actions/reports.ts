"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { contactSchema, fieldErrors, reportSchema } from "@/lib/validators";
import { notify, audit } from "@/lib/notify";
import { REPORT_THRESHOLD_FOR_FLAG } from "@/lib/constants";
import type { ActionState } from "@/lib/action-state";

export async function reportPropertyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) {
    return { status: "error", message: "Please log in to report a listing." };
  }

  const parsed = reportSchema.safeParse({
    propertyId: formData.get("propertyId"),
    reason: formData.get("reason"),
    details: formData.get("details") ?? "",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Choose a reason for the report.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const throttle = rateLimit(`report:${user.id}`, 5, 60 * 60 * 1000);
  if (!throttle.success) {
    return { status: "error", message: "You have submitted several reports recently." };
  }

  const property = await prisma.property.findFirst({
    where: { id: parsed.data.propertyId },
    select: { id: true, title: true },
  });
  if (!property) return { status: "error", message: "Listing not found." };

  const already = await prisma.report.findFirst({
    where: {
      propertyId: property.id,
      reporterId: user.id,
      status: { in: ["OPEN", "REVIEWING"] },
    },
    select: { id: true },
  });
  if (already) {
    return { status: "success", message: "You have already reported this listing. Our team is reviewing it." };
  }

  await prisma.report.create({
    data: {
      propertyId: property.id,
      reporterId: user.id,
      reason: parsed.data.reason,
      details: parsed.data.details || null,
    },
  });

  const openReports = await prisma.report.count({
    where: { propertyId: property.id, status: "OPEN" },
  });

  if (openReports >= REPORT_THRESHOLD_FOR_FLAG) {
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    await Promise.all(
      admins.map((admin) =>
        notify(admin.id, {
          type: "SYSTEM",
          title: "Listing reported multiple times",
          body: property.title,
          link: "/admin/reports",
        }),
      ),
    );
  }

  await audit({
    actorId: user.id,
    action: "PROPERTY_REPORTED",
    targetType: "Property",
    targetId: property.id,
    meta: { reason: parsed.data.reason },
  });

  revalidatePath("/admin/reports");
  return {
    status: "success",
    message: "Thank you. Our moderation team will review this listing.",
  };
}

export async function contactSupportAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const user = await getCurrentUser();
  // Persist the message so it is never silently dropped. Admins see it in the
  // admin console; the payload is truncated and stored as an audit entry.
  await audit({
    actorId: user?.id ?? null,
    action: "SUPPORT_MESSAGE",
    targetType: "Support",
    meta: { ...parsed.data },
  });

  return {
    status: "success",
    message: "Thanks for reaching out — our team replies within one business day.",
  };
}

export async function markAllReadAction(): Promise<void> {
  const user = await requireUser();
  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/notifications");
}
