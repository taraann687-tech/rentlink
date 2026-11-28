"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Opens the SSE stream for an open conversation and refetches the server
 * component when a new message arrives — messages appear without a page
 * refresh and without manual reloading.
 */
export function LiveMessagePoller({ conversationId }: { conversationId: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!conversationId) return;
    const source = new EventSource(`/api/messages/stream?conversationId=${encodeURIComponent(conversationId)}`);
    const onMessage = () => router.refresh();
    source.addEventListener("message", onMessage);
    return () => {
      source.removeEventListener("message", onMessage);
      source.close();
    };
  }, [conversationId, router]);

  return null;
}
