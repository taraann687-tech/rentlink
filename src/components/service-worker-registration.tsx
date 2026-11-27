"use client";

import { useEffect } from "react";

/**
 * Registers the RentLink service worker for offline/install support.
 * Registration is production-only: in dev mode HMR serves changing bundles and
 * a caching worker would fight the dev server.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("service worker registration failed", error);
    });
  }, []);

  return null;
}
