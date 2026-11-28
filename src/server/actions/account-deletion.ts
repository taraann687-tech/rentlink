"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { requireUser, verifyPassword, SESSION_COOKIE } from "@/lib/auth";
import { audit } from "@/lib/notify";
import type { ActionState } from "@/lib/action-state";

/**
 * Permanently delete the signed-in account and everything attached to it.
 *
 * Guarantees:
 *  - requires the exact confirmation word
 *  - re-authenticates with the password when the account has one
 *    (Google-created accounts have no usable password — they are already
 *    authenticated by their OAuth session)
 *  - writes an audit entry AFTER deletion so the record survives the cascade
 *  - clears the session cookie
 */
export async function deleteAccountAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const confirmation = String(formData.get("confirm") ?? "").trim().toUpperCase();
  if (confirmation !== "DELETE") {
    return { status: "error", message: 'Type DELETE (in capitals) to confirm.' };
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, role: true, passwordHash: true },
  });
  if (!record) return { status: "error", message: "Account not found." };

  const isOAuthOnly = record.passwordHash.startsWith("google-oauth:");
  if (!isOAuthOnly) {
    const password = String(formData.get("password") ?? "");
    if (!password) {
      return {
        status: "error",
        message: "Enter your password to confirm deletion.",
        fieldErrors: { password: "Password required." },
      };
    }
    const valid = await verifyPassword(password, record.passwordHash);
    if (!valid) {
      return {
        status: "error",
        message: "That password is incorrect.",
        fieldErrors: { password: "Incorrect password." },
      };
    }
  }

  try {
    // Cascades: profile, listings (with photos/amenities), favourites,
    // conversations + messages, viewings, reviews, reports, notifications,
    // subscriptions, saved searches, OTP codes and sessions.
    await prisma.user.delete({ where: { id: record.id } });
  } catch (error) {
    console.error("account deletion failed", error);
    return {
      status: "error",
      message: "We couldn't delete the account automatically. Email privacy@rentlink.co.ke and we'll finish it within 24 hours.",
    };
  }

  await audit({
    action: "ACCOUNT_DELETED",
    targetType: "User",
    meta: { email: record.email, role: record.role, selfService: true },
  });

  const store = await cookies();
  store.delete(SESSION_COOKIE);

  redirect("/?accountDeleted=1");
}
