import "server-only";

import prisma from "@/lib/prisma";

export type ResponseStats = {
  /** Median minutes between a tenant message and the landlord's next reply. */
  medianMinutes: number | null;
  /** How many tenant→landlord replies were sampled. */
  replies: number;
  /** Human label, e.g. "Usually replies within 2 hours". */
  label: string | null;
};

/**
 * Compute a landlord's real responsiveness from their message history.
 * Uses up to the last 400 messages across their conversations and requires at
 * least 2 observed replies before showing a claim (no fabricated stats).
 */
export async function getLandlordResponseStats(landlordId: string): Promise<ResponseStats> {
  const messages = await prisma.message.findMany({
    where: { conversation: { landlordId } },
    select: { conversationId: true, senderId: true, createdAt: true },
    orderBy: { createdAt: "asc" },
    take: 400,
  });

  const byConversation = new Map<string, Array<{ senderId: string; createdAt: Date }>>();
  for (const message of messages) {
    const list = byConversation.get(message.conversationId) ?? [];
    list.push({ senderId: message.senderId, createdAt: message.createdAt });
    byConversation.set(message.conversationId, list);
  }

  const gaps: number[] = [];
  for (const list of byConversation.values()) {
    for (let i = 1; i < list.length; i++) {
      const reply = list[i];
      const previous = list[i - 1];
      if (reply.senderId !== landlordId || previous.senderId === landlordId) continue;
      const minutes = (reply.createdAt.getTime() - previous.createdAt.getTime()) / 60000;
      // Ignore implausible/very stale gaps (older than 7 days).
      if (minutes > 0 && minutes < 60 * 24 * 7) gaps.push(minutes);
    }
  }

  if (gaps.length < 2) {
    return { medianMinutes: null, replies: gaps.length, label: null };
  }

  gaps.sort((a, b) => a - b);
  const median = gaps[Math.floor(gaps.length / 2)];

  return { medianMinutes: median, replies: gaps.length, label: formatResponseLabel(median) };
}

export function formatResponseLabel(minutes: number): string {
  if (minutes < 60) return "Usually replies within an hour";
  if (minutes < 60 * 24) {
    const hours = Math.max(1, Math.round(minutes / 60));
    return `Usually replies within ${hours} hour${hours === 1 ? "" : "s"}`;
  }
  const days = Math.max(1, Math.round(minutes / (60 * 24)));
  return `Usually replies within ${days} day${days === 1 ? "" : "s"}`;
}
