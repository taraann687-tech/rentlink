"use client";

import { useEffect, useState } from "react";
import { BellRing, BellOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const base64url = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64url);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

/**
 * "Enable push notifications" card — subscribes the browser's push manager
 * and stores the subscription on the server. Inert in dev (the service worker
 * only registers in production builds) and when VAPID keys are absent.
 */
export function PushPrompt() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const [state, setState] = useState<"checking" | "on" | "off" | "denied" | "unsupported">("checking");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!publicKey || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setState("unsupported");
      return;
    }
    navigator.serviceWorker
      .ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        setState(subscription ? "on" : Notification.permission === "denied" ? "denied" : "off");
      })
      .catch(() => setState("unsupported"));
  }, [publicKey]);

  if (!publicKey || state === "unsupported") return null;

  async function enable() {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey as string) as unknown as BufferSource,
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      setState("on");
    } catch {
      setState("denied");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/unsubscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(subscription.toJSON()),
        });
        await subscription.unsubscribe();
      }
      setState("off");
    } finally {
      setBusy(false);
    }
  }

  if (state === "checking") {
    return (
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <p className="flex items-center gap-2 text-[13px] text-slate-500">
          <Loader2 className="size-4 animate-spin" /> Checking notification support…
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
            <BellRing className="size-4 text-brand" /> Browser notifications
          </p>
          <p className="mt-0.5 text-[12px] leading-5 text-slate-500">
            {state === "on"
              ? "You’ll get instant alerts for messages, viewings and new saved-search matches — even when the tab is closed."
              : state === "denied"
                ? "Notifications are blocked in your browser. Enable them in the site settings to get instant alerts."
                : "Get instant alerts for messages, viewings and new saved-search matches."}
          </p>
        </div>
        {state === "on" ? (
          <Button variant="outline" size="sm" onClick={disable} disabled={busy}>
            <BellOff className="size-3.5" /> Turn off
          </Button>
        ) : (
          <Button size="sm" onClick={enable} disabled={busy}>
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <BellRing className="size-3.5" />}
            {state === "denied" ? "Retry" : "Enable"}
          </Button>
        )}
      </div>
    </div>
  );
}
