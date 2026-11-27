import "server-only";

/**
 * Transactional email via Resend (https://resend.com — free tier: 3 000 emails/mo).
 *
 * Fully inert until RESEND_API_KEY and RESEND_FROM are configured; actions that
 * call this never fail the business flow when email is unavailable.
 *
 *   RESEND_API_KEY=re_…        (Dashboard → API Keys)
 *   RESEND_FROM=RentLink Kenya <notifications@rentlink.co.ke>  (must verify the domain)
 */
import { notify } from "@/lib/notify";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
}

export type EmailInput = {
  to: string;
  subject: string;
  text: string;
  /** Optional simple HTML; text is always the fallback. */
  html?: string;
};

async function deliver(input: EmailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) return false;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
    cache: "no-store",
  });
  return res.ok;
}

/** Public single-shot sender for flows without a user record (e.g. contact form → team inbox). */
export async function deliverEmail(input: EmailInput): Promise<boolean> {
  try {
    return await deliver(input);
  } catch (error) {
    console.error("email failed", error);
    return false;
  }
}

/**
 * Best-effort email + in-app notification for a user. Used by the key lifecycle
 * moments (inquiries, viewings, moderation, verification). Never throws.
 */
export async function notifyAndEmail(options: {
  userId: string;
  subject: string;
  text: string;
  notification: {
    type: "MESSAGE" | "VIEWING" | "LISTING" | "VERIFICATION" | "SYSTEM";
    title: string;
    body?: string;
    link?: string;
  };
}): Promise<void> {
  // In-app notification always.
  await notify(options.userId, options.notification);

  if (!isEmailConfigured()) return;

  try {
    const user = await import("@/lib/prisma").then(({ default: prisma }) =>
      prisma.user.findUnique({
        where: { id: options.userId },
        select: { email: true, status: true },
      }),
    );
    if (!user?.email || user.status !== "ACTIVE") return;
    await deliver({
      to: user.email,
      subject: options.subject,
      text: options.text,
    });
  } catch (error) {
    console.error("email failed", error);
  }
}
