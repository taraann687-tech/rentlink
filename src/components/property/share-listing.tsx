"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Share a listing — WhatsApp first (Kenyans share rentals in WhatsApp groups),
 * plus a plain copy-link fallback.
 */
export function ShareListing({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`🏠 ${title}\n${url}\n\nFound on RentLink Kenya`)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (permissions) — fall back to WhatsApp share.
      window.open(whatsappHref, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="outline" size="sm">
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="size-3.5 text-emerald-600" /> Share on WhatsApp
        </a>
      </Button>
      <Button variant="ghost" size="sm" onClick={copyLink}>
        {copied ? <Check className="size-3.5 text-emerald-600" /> : <Link2 className="size-3.5" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
    </div>
  );
}
