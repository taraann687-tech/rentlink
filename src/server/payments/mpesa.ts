/**
 * M-Pesa Daraja integration (Safaricom) — STK Push express checkout.
 * ---------------------------------------------------------------------------
 * Structure is fully implemented, but every call short-circuits until the
 * required credentials exist in the environment (see README → Monetisation):
 *
 *   MPESA_ENVIRONMENT   "sandbox" | "production"
 *   MPESA_CONSUMER_KEY  Daraja app key
 *   MPESA_CONSUMER_SECRET
 *   MPESA_SHORTCODE     Paybill/Till (e.g. 174379 in sandbox)
 *   MPESA_PASSKEY       Lipama-na-M-Pesa Online passkey
 *   MPESA_CALLBACK_URL  public https URL if the site is not behind a known host
 *
 * Nothing is charged unless `isMpesaConfigured()` returns true — the plans
 * page disables purchase buttons until this is met.
 */

type DarajaConfig = {
  environment: "sandbox" | "production";
  consumerKey: string;
  consumerSecret: string;
  shortcode: string;
  passkey: string;
  callbackUrl: string;
};

const BASE_URL = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
} as const;

export function readDarajaConfig(): DarajaConfig | null {
  const {
    MPESA_ENVIRONMENT,
    MPESA_CONSUMER_KEY,
    MPESA_CONSUMER_SECRET,
    MPESA_SHORTCODE,
    MPESA_PASSKEY,
    NEXT_PUBLIC_SITE_URL,
  } = process.env;

  if (!MPESA_CONSUMER_KEY || !MPESA_CONSUMER_SECRET || !MPESA_SHORTCODE || !MPESA_PASSKEY) {
    return null;
  }

  return {
    environment: MPESA_ENVIRONMENT === "production" ? "production" : "sandbox",
    consumerKey: MPESA_CONSUMER_KEY,
    consumerSecret: MPESA_CONSUMER_SECRET,
    shortcode: MPESA_SHORTCODE,
    passkey: MPESA_PASSKEY,
    callbackUrl:
      process.env.MPESA_CALLBACK_URL ??
      (NEXT_PUBLIC_SITE_URL
        ? `${NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/api/payments/mpesa/callback`
        : ""),
  };
}

export function isMpesaConfigured(): boolean {
  return readDarajaConfig() !== null;
}

/** Accepts 07xx, 2547xx, +2547xx and normalises to the 2547XXXXXXXX Daraja form. */
export function normaliseKenyanPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local = digits.startsWith("254") ? digits : `254${digits.replace(/^0+/, "")}`;
  return /^254(7|1)\d{8}$/.test(local) ? local : null;
}

const tokenCache = new Map<string, { token: string; expiresAt: number }>();

/** OAuth bearer token, cached until 60s before expiry. */
export async function getAccessToken(): Promise<string> {
  const config = readDarajaConfig();
  if (!config) throw new Error("MPESA_NOT_CONFIGURED");

  const cached = tokenCache.get(config.consumerKey);
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;

  const auth = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString("base64");
  const res = await fetch(`${BASE_URL[config.environment]}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`MPESA_AUTH_FAILED:${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: string };
  const token = data.access_token;
  tokenCache.set(config.consumerKey, { token, expiresAt: Date.now() + ms(Number(data.expires_in || "3599")) });
  return token;
}

function ms(seconds: number): number {
  return Math.min(Number.isFinite(seconds) && seconds > 0 ? seconds : 3599, 7200) * 1000;
}

export type StkPushRequest = {
  /** Customer phone in any Kenyan format. */
  phone: string;
  /** Amount in whole KES. */
  amount: number;
  /** Account / invoice reference shown to the payer. */
  reference: string;
  /** Description shown on the STK prompt. */
  description: string;
};

export type StkPushResult =
  | { ok: true; checkoutRequestId: string; merchantRequestId: string }
  | { ok: false; error: string };

/**
 * Send a "Lipa na M-Pesa Online" (STK push) prompt to the customer's phone.
 * Returns the CheckoutRequestID that Safaricom later posts to the callback.
 */
export async function expressStkPush(request: StkPushRequest): Promise<StkPushResult> {
  const config = readDarajaConfig();
  if (!config) return { ok: false, error: "MPESA_NOT_CONFIGURED" };

  const phone = normaliseKenyanPhone(request.phone);
  if (!phone) return { ok: false, error: "INVALID_PHONE" };
  if (!Number.isFinite(request.amount) || request.amount < 1) {
    return { ok: false, error: "INVALID_AMOUNT" };
  }

  try {
    const token = await getAccessToken();
    const timestamp = timestampNow();
    const password = Buffer.from(`${config.shortcode}${config.passkey}${timestamp}`).toString("base64");

    const res = await fetch(`${BASE_URL[config.environment]}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        BusinessShortCode: config.shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(request.amount),
        PartyA: phone,
        PartyB: config.shortcode,
        PhoneNumber: phone,
        CallBackURL: config.callbackUrl,
        AccountReference: request.reference.slice(0, 12),
        TransactionDesc: request.description.slice(0, 80),
      }),
    });

    const data = (await res.json()) as {
      ResponseCode?: string;
      CheckoutRequestID?: string;
      MerchantRequestID?: string;
      errorMessage?: string;
      ResponseDescription?: string;
    };

    if (res.ok && data.ResponseCode === "0" && data.CheckoutRequestID) {
      return {
        ok: true,
        checkoutRequestId: data.CheckoutRequestID,
        merchantRequestId: data.MerchantRequestID ?? "",
      };
    }
    return { ok: false, error: data.errorMessage || data.ResponseDescription || `MPESA_HTTP_${res.status}` };
  } catch (error) {
    return { ok: false, error: `MPESA_REQUEST_FAILED:${String(error).slice(0, 120)}` };
  }
}

function timestampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  );
}
