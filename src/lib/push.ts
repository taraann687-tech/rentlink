import "server-only";

import webpush from "web-push";
import prisma from "@/lib/prisma";

/**
 * Web Push (browser notifications) via the PWA service worker.
 *
 * Env:
 *   NEXT_PUBLIC_VAPID_PUBLIC_KEY — sent to the browser for subscribe()
 *   VAPID_PRIVATE_KEY             — server-only signing key
 *   VAPID_SUBJECT                 — mailto: contact for the VAPID identity
 *
 * Generate keys: node -e "console.log(JSON.stringify(require('web-push').generateVAPIDKeys(),null,2))"
 */

export function pushPublicKey(): string | null {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null;
}

export function isPushConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT,
  );
}

/** Best-effort: send a push notification to every device the user subscribed. */
export async function sendPushToUser(
  userId: string,
  payload: { title: string; body?: string; url?: string },
): Promise<void> {
  if (!isPushConfigured()) return;
  try {
    const subscriptions = await prisma.pushSubscription.findMany({ where: { userId } });
    if (subscriptions.length === 0) return;

    const message = JSON.stringify({
      title: payload.title,
      body: payload.body ?? "",
      url: payload.url ?? "/notifications",
    });

    await Promise.allSettled(
      subscriptions.map((subscription) =>
        webpush
          .sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: { p256dh: subscription.p256dh, auth: subscription.auth },
            },
            message,
          )
          .catch(async () => {
            // 404/410 means the subscription is dead — drop it.
            if (webpush.getVapidHeaders === undefined) return;
            await prisma.pushSubscription.delete({ where: { id: subscription.id } }).catch(() => {});
          }),
      ),
    );
  } catch (error) {
    console.error("push send failed", error);
  }
}

export function setVapidDetails(): void {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:support@rentlink.co.ke",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
    process.env.VAPID_PRIVATE_KEY ?? "",
  );
}
