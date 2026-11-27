import "server-only";
import prisma from "@/lib/prisma";

export type ConversationSummary = {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string | null;
  otherPartyId: string;
  otherPartyName: string;
  otherPartyAvatar: string | null;
  lastMessage: string | null;
  lastMessageAt: Date;
  unreadCount: number;
};

/**
 * Inbox summaries for a tenant or landlord. Scoped by role so a user can never
 * see a thread they are not part of.
 */
export async function getConversationSummaries(
  userId: string,
  role: "TENANT" | "LANDLORD" | "ADMIN",
  take?: number,
): Promise<ConversationSummary[]> {
  const where =
    role === "LANDLORD"
      ? { landlordId: userId }
      : { tenantId: userId };

  const conversations = await prisma.conversation.findMany({
    where,
    orderBy: { lastMessageAt: "desc" },
    ...(take ? { take } : {}),
    include: {
      property: {
        select: {
          id: true,
          title: true,
          images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } },
        },
      },
      tenant: { select: { id: true, name: true, avatarUrl: true } },
      landlord: { select: { id: true, name: true, avatarUrl: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { body: true, senderId: true, createdAt: true, readAt: true },
      },
    },
  });

  return conversations.map((conversation) => {
    const other = role === "LANDLORD" ? conversation.tenant : conversation.landlord;
    const last = conversation.messages[0];
    // Unread is calculated per-thread with a scoped count.
    return {
      id: conversation.id,
      propertyId: conversation.property.id,
      propertyTitle: conversation.property.title,
      propertyImage: conversation.property.images[0]?.url ?? null,
      otherPartyId: other.id,
      otherPartyName: other.name,
      otherPartyAvatar: other.avatarUrl,
      lastMessage: last?.body ?? null,
      lastMessageAt: conversation.lastMessageAt,
      unreadCount: 0,
    };
  });
}

/** Fill in unread counts for a set of conversations in one query. */
export async function attachUnreadCounts(
  summaries: ConversationSummary[],
  userId: string,
): Promise<ConversationSummary[]> {
  if (summaries.length === 0) return summaries;

  const counts = await prisma.message.groupBy({
    by: ["conversationId"],
    where: {
      conversationId: { in: summaries.map((summary) => summary.id) },
      senderId: { not: userId },
      readAt: null,
    },
    _count: { _all: true },
  });

  const map = new Map(counts.map((row) => [row.conversationId, row._count._all]));
  return summaries.map((summary) => ({
    ...summary,
    unreadCount: map.get(summary.id) ?? 0,
  }));
}

export async function getConversationForUser(conversationId: string, userId: string) {
  return prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ tenantId: userId }, { landlordId: userId }],
    },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          town: true,
          estate: true,
          rent: true,
          images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } },
        },
      },
      tenant: { select: { id: true, name: true, avatarUrl: true } },
      landlord: { select: { id: true, name: true, avatarUrl: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { id: true, name: true } } },
      },
    },
  });
}

export async function markConversationRead(conversationId: string, userId: string) {
  await prisma.message.updateMany({
    where: {
      conversationId,
      senderId: { not: userId },
      readAt: null,
    },
    data: { readAt: new Date() },
  });
}
