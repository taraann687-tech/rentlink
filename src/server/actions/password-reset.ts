"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { rateLimitByIp } from "@/lib/rate-limit";
import { passwordSchema } from "@/lib/validators";
import { createResetToken, verifyResetToken } from "@/lib/reset-token";
import { deliverEmail, isEmailConfigured } from "@/server/email";
import { audit } from "@/lib/notify";
import type { ActionState } from "@/lib/action-state";

const requestSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
});

/**
 * Request a password reset email. Always returns the same message so the
 * endpoint can't be used to discover which emails have accounts.
 */
export async function requestPasswordResetAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limit = await rateLimitByIp("password:reset", 5, 30 * 60 * 1000);
  if (!limit.success) {
    return { status: "error", message: "Too many reset requests. Please try again later." };
  }

  const parsed = requestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter a valid email address.",
      fieldErrors: { email: "Enter a valid email address." },
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, email: true, status: true },
  });

  if (user && user.status === "ACTIVE") {
    const token = createResetToken(user.id);
    const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
    const link = `${base}/reset-password?token=${encodeURIComponent(token)}`;

    if (isEmailConfigured()) {
      await deliverEmail({
        to: user.email,
        subject: "Reset your RentLink Kenya password",
        text:
          `Someone requested a password reset for your RentLink Kenya account.\n\n` +
          `Reset it here (valid for 1 hour):\n${link}\n\n` +
          `If this wasn't you, ignore this email — your password will not change.`,
      });
    } else {
      // Development / email-not-configured fallback: surface the link in logs.
      console.info(`[password-reset] ${user.email}: ${link}`);
    }

    await audit({
      action: "PASSWORD_RESET_REQUESTED",
      targetType: "User",
      targetId: user.id,
    });
  }

  return {
    status: "success",
    message:
      "If an account exists for that email, a reset link is on its way. Check your inbox (and spam folder).",
  };
}

const resetSchema = z.object({
  token: z.string().min(10),
  password: passwordSchema,
});

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limit = await rateLimitByIp("password:reset:submit", 8, 30 * 60 * 1000);
  if (!limit.success) {
    return { status: "error", message: "Too many attempts. Please try again later." };
  }

  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Choose a stronger password (8+ characters with a letter and a number).",
      fieldErrors: { password: "Use at least 8 characters with a letter and a number." },
    };
  }

  const confirm = String(formData.get("confirmPassword") ?? "");
  if (confirm !== parsed.data.password) {
    return {
      status: "error",
      message: "Passwords do not match.",
      fieldErrors: { confirmPassword: "Passwords do not match." },
    };
  }

  const verified = verifyResetToken(parsed.data.token);
  if (!verified) {
    return {
      status: "error",
      message: "This reset link is invalid or has expired. Request a new one.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: verified.userId },
    select: { id: true, email: true, status: true },
  });
  if (!user || user.status !== "ACTIVE") {
    return { status: "error", message: "This account is not available." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  // Force a fresh sign-in everywhere.
  await prisma.session.deleteMany({ where: { userId: user.id } });

  await audit({
    actorId: user.id,
    action: "PASSWORD_RESET_COMPLETED",
    targetType: "User",
    targetId: user.id,
  });

  if (isEmailConfigured()) {
    await deliverEmail({
      to: user.email,
      subject: "Your RentLink Kenya password was changed",
      text: "Your password was just changed. If this wasn't you, contact support@rentlink.co.ke immediately.",
    });
  }

  return {
    status: "success",
    message: "Password updated. You can now log in with your new password.",
  };
}
