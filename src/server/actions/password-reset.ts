"use server";

import { z } from "zod";
import { createHmac, randomInt, timingSafeEqual } from "crypto";
import prisma from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { rateLimitByIp, rateLimit } from "@/lib/rate-limit";
import { passwordSchema } from "@/lib/validators";
import { createResetToken, verifyResetToken } from "@/lib/reset-token";
import { deliverEmail, isEmailConfigured } from "@/server/email";
import { isSmsConfigured, sendSms } from "@/server/sms";
import { normaliseKenyanPhone } from "@/lib/utils";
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
          `If this wasn't you, ignore this email - your password will not change.`,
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

// ---------------------------------------------------------------------------
// SMS one-time-code reset (for users who cannot receive email)
// ---------------------------------------------------------------------------

/** All common ways a Kenyan number might be stored in the database. */
function phoneVariants(input: string): string[] {
  const normalised = normaliseKenyanPhone(input); // "+2547XXXXXXXX" | null
  const digits = input.replace(/[^\d]/g, "");
  const variants = new Set<string>([input.trim()]);
  if (normalised) {
    variants.add(normalised);
    variants.add(normalised.replace("+", ""));
    variants.add(`0${normalised.slice(4)}`);
  }
  if (digits.length === 9) variants.add(`0${digits}`);
  return [...variants].filter(Boolean);
}

function otpHash(userId: string, code: string): string {
  const secret = process.env.AUTH_SECRET ?? "";
  return createHmac("sha256", secret).update(`${userId}:${code}`).digest("hex");
}

const phoneSchema = z.object({
  phone: z.string().trim().min(9, "Enter your phone number").max(20),
});

export async function requestOtpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limit = await rateLimitByIp("otp:request", 6, 30 * 60 * 1000);
  if (!limit.success) {
    return { status: "error", message: "Too many requests. Please try again in a few minutes." };
  }

  const parsed = phoneSchema.safeParse({ phone: formData.get("phone") });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter a valid phone number.",
      fieldErrors: { phone: "Enter a valid phone number." },
    };
  }

  const normalised = normaliseKenyanPhone(parsed.data.phone);
  if (!normalised) {
    return {
      status: "error",
      message: "Enter a valid Kenyan phone number.",
      fieldErrors: { phone: "e.g. 0712 345 678" },
    };
  }

  if (!isSmsConfigured()) {
    return {
      status: "error",
      message:
        "SMS reset isn't enabled yet. Use the email link instead, or contact support@rentlink.co.ke.",
    };
  }

  const perPhone = rateLimit(`otp:phone:${normalised}`, 3, 15 * 60 * 1000);
  if (!perPhone.success) {
    return {
      status: "error",
      message: "You already requested a code recently. Wait a few minutes or use email.",
    };
  }

  const user = await prisma.user.findFirst({
    where: { phone: { in: phoneVariants(parsed.data.phone) }, status: "ACTIVE" },
    select: { id: true },
  });

  // Generic response either way (no account enumeration).
  if (!user) {
    return {
      status: "success",
      message: "If that number belongs to an account, a code is on its way.",
    };
  }

  const code = String(randomInt(100000, 1000000));
  await prisma.otpCode.deleteMany({ where: { userId: user.id, consumedAt: null } });
  await prisma.otpCode.create({
    data: {
      userId: user.id,
      phone: normalised,
      codeHash: otpHash(user.id, code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const sms = await sendSms({
    to: normalised,
    message: `RentLink Kenya: your password reset code is ${code}. Valid for 10 minutes. Never share it.`,
  });

  await audit({ action: "OTP_REQUESTED", targetType: "User", targetId: user.id });

  if (!sms.ok) {
    console.error("OTP sms failed", sms.error);
    return { status: "error", message: "We couldn't send the SMS right now. Try email instead." };
  }

  return {
    status: "success",
    message: `Code sent to ${normalised.slice(0, 7)}...${normalised.slice(-3)}. Enter it on the next screen.`,
  };
}

const otpResetSchema = z.object({
  phone: z.string().trim().min(9).max(20),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
  password: passwordSchema,
});

export async function verifyOtpResetAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limit = await rateLimitByIp("otp:verify", 10, 30 * 60 * 1000);
  if (!limit.success) {
    return { status: "error", message: "Too many attempts. Please wait a few minutes." };
  }

  const parsed = otpResetSchema.safeParse({
    phone: formData.get("phone"),
    code: formData.get("code"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the code and password.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
      ),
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

  const user = await prisma.user.findFirst({
    where: { phone: { in: phoneVariants(parsed.data.phone) }, status: "ACTIVE" },
    select: { id: true, email: true },
  });
  if (!user) return { status: "error", message: "Invalid code." };

  const otp = await prisma.otpCode.findFirst({
    where: { userId: user.id, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) return { status: "error", message: "This code has expired. Request a new one." };
  if (otp.attempts >= 5) {
    return { status: "error", message: "Too many wrong attempts. Request a new code." };
  }

  const expected = Buffer.from(otpHash(user.id, parsed.data.code));
  const actual = Buffer.from(otp.codeHash);
  const match = expected.length === actual.length && timingSafeEqual(expected, actual);

  if (!match) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return { status: "error", message: "Incorrect code. Check the SMS and try again." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.$transaction([
    prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } }),
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);

  await audit({
    actorId: user.id,
    action: "PASSWORD_RESET_VIA_OTP",
    targetType: "User",
    targetId: user.id,
  });

  if (isEmailConfigured()) {
    await deliverEmail({
      to: user.email,
      subject: "Your RentLink Kenya password was changed",
      text: "Your password was just changed using an SMS code. If this wasn't you, contact support@rentlink.co.ke immediately.",
    });
  }

  return {
    status: "success",
    message: "Password updated. You can now log in with your new password.",
  };
}
