import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { createSession, homeForRole } from "@/lib/auth";
import { exchangeGoogleCode, isGoogleConfigured, OAUTH_STATE_COOKIE } from "@/lib/google-oauth";
import { audit } from "@/lib/notify";

/**
 * GET /api/auth/google/callback — exchange the code, link or create the account,
 * and start a normal RentLink session.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = (code: string) => NextResponse.redirect(new URL(`/login?error=${code}`, request.url));

  if (!isGoogleConfigured()) return fail("google_not_configured");

  const error = url.searchParams.get("error");
  if (error) return fail("google_cancelled");

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const store = await cookies();
  const expectedState = store.get(OAUTH_STATE_COOKIE)?.value;
  store.delete(OAUTH_STATE_COOKIE);

  if (!code || !state || !expectedState || state !== expectedState) {
    return fail("google_state");
  }

  const profile = await exchangeGoogleCode(code);
  if (!profile) return fail("google_profile");

  let user = await prisma.user.findUnique({
    where: { email: profile.email },
    select: { id: true, role: true, status: true },
  });

  if (user) {
    if (user.status !== "ACTIVE") return fail("suspended");
  } else {
    // New account from Google: tenant by default, unusable password hash,
    // linked profile so they can still set a password via reset if needed.
    user = await prisma.user.create({
      data: {
        email: profile.email,
        name: profile.name,
        passwordHash: `google-oauth:${randomBytes(32).toString("hex")}`,
        role: "TENANT",
        avatarUrl: profile.picture ?? null,
        referralCode: `RL${randomBytes(4).toString("hex").toUpperCase()}`,
        profile: { create: {} },
      },
      select: { id: true, role: true, status: true },
    });
    await audit({
      actorId: user.id,
      action: "USER_REGISTERED_GOOGLE",
      targetType: "User",
      targetId: user.id,
    });
  }

  await createSession(user.id);
  await audit({ actorId: user.id, action: "USER_LOGIN_GOOGLE", targetType: "User", targetId: user.id });

  return NextResponse.redirect(new URL(homeForRole(user.role as "TENANT" | "LANDLORD" | "ADMIN"), request.url));
}
