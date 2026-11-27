"use client";

import { useEffect } from "react";
import Script from "next/script";

/**
 * Google Analytics 4 — inert until NEXT_PUBLIC_GA_MEASUREMENT_ID is set in the
 * environment (e.g. G-XXXXXXXXXX from analytics.google.com). Adds the gtag
 * loader and the standard pageview beacon on every route change.
 */
export function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  useEffect(() => {
    if (!measurementId) return;
    // Route-change pageviews (Next App Router doesn't full-reload).
    const send = () => {
      (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("event", "page_view", {
        page_path: window.location.pathname + window.location.search,
      });
    };
    send();
  }, [measurementId]);

  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}');
        `}
      </Script>
    </>
  );
}
