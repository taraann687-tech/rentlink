import "server-only";

/**
 * SMS delivery via Africa's Talking (the standard Kenyan SMS gateway).
 *
 *   AT_USERNAME=your_app_username
 *   AT_API_KEY=atsk_...
 *   AT_SENDER_ID=RENTLNK        (optional; requires approval)
 *   AT_ENVIRONMENT=sandbox|production
 *
 * Fully inert until AT_USERNAME and AT_API_KEY exist. Phone numbers must be in
 * +254… form (normaliseKenyanPhone in lib/utils handles that).
 */

export function isSmsConfigured(): boolean {
  return Boolean(process.env.AT_USERNAME && process.env.AT_API_KEY);
}

export type SmsResult = { ok: true } | { ok: false; error: string };

export async function sendSms({ to, message }: { to: string; message: string }): Promise<SmsResult> {
  const username = process.env.AT_USERNAME;
  const apiKey = process.env.AT_API_KEY;
  if (!username || !apiKey) return { ok: false, error: "SMS_NOT_CONFIGURED" };

  const production = process.env.AT_ENVIRONMENT === "production";
  const base = production ? "https://api.africastalking.com" : "https://api.sandbox.africastalking.com";

  const body = new URLSearchParams({
    username,
    to,
    message: message.slice(0, 160),
    ...(process.env.AT_SENDER_ID ? { from: process.env.AT_SENDER_ID } : {}),
  });

  try {
    const res = await fetch(`${base}/version1/messaging`, {
      method: "POST",
      headers: {
        apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body,
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, error: `SMS_HTTP_${res.status}` };
    return { ok: true };
  } catch (error) {
    console.error("sms send failed", error);
    return { ok: false, error: "SMS_REQUEST_FAILED" };
  }
}
