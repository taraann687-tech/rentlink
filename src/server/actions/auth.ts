"use server";

import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import {
  createSession,
  destroySession,
  hashPassword,
  homeForRole,
  verifyPassword,
} from "@/lib/auth";
import { rateLimit, rateLimitByIp } from "@/lib/rate-limit";
import { fieldErrors, loginSchema, registerSchema } from "@/lib/validators";
import { safeRedirectPath } from "@/lib/utils";
import type { ActionState } from "@/lib/action-state";
import { audit, notify } from "@/lib/notify";

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limit = await rateLimitByIp("register", 6, 60 * 60 * 1000);
  if (!limit.success) {
    return {
      status: "error",
      message: `Too many sign-up attempts. Please try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.`,
    };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    role: formData.get("role") ?? "TENANT",
    ref: formData.get("ref") ?? "",
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const { name, email, phone, password, role, ref } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return {
      status: "error",
      message: "An account with this email already exists.",
      fieldErrors: { email: "This email is already registered. Try logging in instead." },
    };
  }

  // Referral: link the new account to the inviter (silently ignored if invalid).
  const referrer = ref
    ? await prisma.user.findUnique({
        where: { referralCode: ref.toUpperCase() },
        select: { id: true, name: true },
      })
    : null;

  const passwordHash = await hashPassword(password);
  const referralCode = `RL${randomBytes(4).toString("hex").toUpperCase()}`;

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      passwordHash,
      role,
      referralCode,
      referredById: referrer?.id ?? null,
      ...(role === "LANDLORD"
        ? { landlordProfile: { create: { whatsapp: phone } } }
        : { profile: { create: {} } }),
    },
    select: { id: true, role: true },
  });

  if (referrer) {
    await audit({
      actorId: user.id,
      action: "REFERRAL_SIGNUP",
      targetType: "User",
      targetId: user.id,
      meta: { referrerId: referrer.id },
    });
    await notify(referrer.id, {
      type: "SYSTEM",
      title: "Someone joined with your referral link 🎉",
      body: `${name} signed up as a ${role.toLowerCase()}.`,
      link: role === "LANDLORD" ? "/landlord" : "/dashboard",
    });
  }

  await createSession(user.id);
  await audit({ actorId: user.id, action: "USER_REGISTERED", targetType: "User", targetId: user.id });

  redirect(homeForRole(user.role));
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const limit = await rateLimitByIp("login", 12, 15 * 60 * 1000);
  if (!limit.success) {
    return {
      status: "error",
      message: "Too many login attempts. Please wait a few minutes and try again.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter a valid email and password.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const { email, password, next } = parsed.data;

  // Additionally throttle per account to blunt distributed password spraying.
  const accountLimit = rateLimit(`login:acct:${email}`, 8, 15 * 60 * 1000);
  if (!accountLimit.success) {
    return { status: "error", message: "Too many attempts for this account. Try again later." };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, role: true, status: true },
  });

  // Constant-ish response regardless of whether the account exists.
  const valid = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !valid) {
    return { status: "error", message: "Incorrect email or password." };
  }

  if (user.status !== "ACTIVE") {
    return {
      status: "error",
      message: "This account has been suspended. Please contact support@rentlink.co.ke.",
    };
  }

  await createSession(user.id);
  await audit({ actorId: user.id, action: "USER_LOGIN", targetType: "User", targetId: user.id });

  redirect(safeRedirectPath(next, homeForRole(user.role)));
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
