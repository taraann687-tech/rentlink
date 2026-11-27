import "server-only";

import { createHmac, timingSafeEqual } from "crypto";

/**
 * Stateless password-reset tokens: HMAC-signed `userId.expiry` payloads.
 * No database table needed; tokens expire after the TTL and are invalidated
 * implicitly when the password changes (reset sets a fresh hash + kills sessions).
 */

const TTL_MS = 60 * 60 * 1000; // 1 hour

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET must be set");
  return value;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createResetToken(userId: string): string {
  const payload = `${userId}.${Date.now() + TTL_MS}`;
  const data = Buffer.from(payload).toString("base64url");
  return `${data}.${sign(payload)}`;
}

export function verifyResetToken(token: string): { userId: string } | null {
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;

  let payload: string;
  try {
    payload = Buffer.from(data, "base64url").toString("utf8");
  } catch {
    return null;
  }

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  const [userId, expiry] = payload.split(".");
  const expiresAt = Number(expiry);
  if (!userId || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;

  return { userId };
}
