"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { fieldErrors, landlordProfileSchema, profileSchema } from "@/lib/validators";
import { normaliseKenyanPhone } from "@/lib/utils";
import type { ActionState } from "@/lib/action-state";
import { notify } from "@/lib/notify";
import { z } from "zod";

const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72)
      .regex(/[A-Za-z]/, "Include a letter")
      .regex(/[0-9]/, "Include a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  if (user.role === "LANDLORD") {
    const parsed = landlordProfileSchema.safeParse({
      name: formData.get("name"),
      phone: formData.get("phone"),
      businessName: formData.get("businessName") ?? "",
      whatsapp: formData.get("whatsapp") ?? "",
      bio: formData.get("bio") ?? "",
    });
    if (!parsed.success) {
      return {
        status: "error",
        message: "Please fix the highlighted fields.",
        fieldErrors: fieldErrors(parsed.error),
      };
    }
    const phone = normaliseKenyanPhone(parsed.data.phone) ?? parsed.data.phone;
    const whatsapp = parsed.data.whatsapp
      ? normaliseKenyanPhone(parsed.data.whatsapp) ?? parsed.data.whatsapp
      : null;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        phone,
        landlordProfile: {
          upsert: {
            create: {
              businessName: parsed.data.businessName || null,
              bio: parsed.data.bio || null,
              whatsapp,
            },
            update: {
              businessName: parsed.data.businessName || null,
              bio: parsed.data.bio || null,
              whatsapp,
            },
          },
        },
      },
    });
    revalidatePath("/account");
    revalidatePath("/landlord");
    return { status: "success", message: "Profile updated." };
  }

  const towns = formData.getAll("preferredTowns").filter((v): v is string => typeof v === "string");
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") ?? "",
    bio: formData.get("bio") ?? "",
    preferredTowns: towns,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const phone = parsed.data.phone ? normaliseKenyanPhone(parsed.data.phone) ?? parsed.data.phone : null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      phone,
      profile: {
        upsert: {
          create: {
            bio: parsed.data.bio || null,
            preferredTowns: JSON.stringify(parsed.data.preferredTowns ?? []),
          },
          update: {
            bio: parsed.data.bio || null,
            preferredTowns: JSON.stringify(parsed.data.preferredTowns ?? []),
          },
        },
      },
    },
  });

  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { status: "success", message: "Profile updated." };
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!record || !(await verifyPassword(parsed.data.currentPassword, record.passwordHash))) {
    return {
      status: "error",
      message: "Your current password is incorrect.",
      fieldErrors: { currentPassword: "Incorrect password" },
    };
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

  // Invalidate other sessions after a password change.
  const current = await getCurrentUser();
  if (current) {
    const sessions = await prisma.session.findMany({ where: { userId: user.id } });
    if (sessions.length > 1) {
      await prisma.session.deleteMany({
        where: { userId: user.id, id: { not: sessions[sessions.length - 1].id } },
      });
    }
  }

  return { status: "success", message: "Password updated." };
}

export async function requestVerificationAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  if (user.role !== "LANDLORD") return;

  const note = String(formData.get("note") ?? "").slice(0, 500);
  const file = formData.get("document");

  const existing = await prisma.verificationRequest.findFirst({
    where: { landlordId: user.id, status: "PENDING" },
    select: { id: true },
  });
  if (existing) return;

  // Store the document (ID / title deed photo) in the private bucket.
  let documentUrl: string | null = null;
  if (file instanceof File && file.size > 0) {
    try {
      const { saveVerificationDocument } = await import("@/lib/storage");
      documentUrl = await saveVerificationDocument(file);
    } catch (error) {
      console.error("verification document upload failed", error);
    }
  }

  await prisma.verificationRequest.create({
    data: { landlordId: user.id, note: note || null, documentUrl },
  });

  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
  await Promise.all(
    admins.map((admin) =>
      notify(admin.id, {
        type: "VERIFICATION",
        title: "New landlord verification request",
        body: `${user.name} submitted verification details.`,
        link: "/admin/users?filter=landlords",
      }),
    ),
  );

  revalidatePath("/account");
}

export async function markNotificationsReadAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/notifications");
}
