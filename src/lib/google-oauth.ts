import "server-only";

/**
 * Google OAuth 2.0 (OpenID Connect) helpers for "Continue with Google".
 *
 * Configure in Google Cloud Console → APIs & Services → Credentials →
 * OAuth 2.0 Client ID (Web application):
 *   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
 *   GOOGLE_CLIENT_SECRET=...
 * Authorized redirect URI: <NEXT_PUBLIC_SITE_URL>/api/auth/google/callback
 *
 * The button is only shown when both variables exist.
 */

export function isGoogleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** Short-lived cookie holding the OAuth CSRF state. */
export const OAUTH_STATE_COOKIE = "rl_oauth_state";

function redirectUri(): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}/api/auth/google/callback`;
}

export function buildGoogleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export type GoogleProfile = {
  email: string;
  name: string;
  picture?: string;
  emailVerified: boolean;
};

/** Exchange the authorization code for tokens, then fetch the basic profile. */
export async function exchangeGoogleCode(code: string): Promise<GoogleProfile | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  if (!tokenRes.ok) {
    console.error("google token exchange failed", tokenRes.status);
    return null;
  }
  const tokens = (await tokenRes.json()) as { access_token?: string };
  if (!tokens.access_token) return null;

  const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
    cache: "no-store",
  });
  if (!infoRes.ok) return null;

  const info = (await infoRes.json()) as {
    email?: string;
    name?: string;
    picture?: string;
    email_verified?: boolean;
  };
  if (!info.email || !info.email_verified) return null;

  return {
    email: info.email.toLowerCase(),
    name: info.name?.slice(0, 80) ?? info.email.split("@")[0],
    picture: info.picture,
    emailVerified: true,
  };
}
