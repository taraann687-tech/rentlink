import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Server-sent events stream for a conversation.
 *
 *   GET /api/messages/stream?conversationId=<id>
 *
 * Polls the database for new messages every 2.5s and pushes a lightweight
 * `data: {"count":n}` event. The client reacts by refetching the thread.
 * EventSource auto-reconnects (retry: 2000), so brief platform timeouts are
 * harmless. Only the two participants may subscribe.
 */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Please log in." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId") ?? "";

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ tenantId: user.id }, { landlordId: user.id }],
    },
    select: { id: true },
  });
  if (!conversation) return NextResponse.json({ message: "Conversation not found." }, { status: 404 });

  const encoder = new TextEncoder();
  let cursor = new Date(0);

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let timer: ReturnType<typeof setInterval> | null = null;
      let finished = false;

      const enqueue = (chunk: string) => {
        if (!finished) controller.enqueue(encoder.encode(chunk));
      };

      const sendUpdate = async () => {
        try {
          const rows = await prisma.message.findMany({
            where: { conversationId, createdAt: { gt: cursor } },
            orderBy: { createdAt: "asc" },
            select: { id: true, createdAt: true },
          });
          if (rows.length > 0) {
            cursor = rows[rows.length - 1].createdAt;
            enqueue(`data: ${JSON.stringify({ count: rows.length, type: "new-messages" })}\n\n`);
          }
        } catch (error) {
          // DB hiccup — keep the connection alive; the next poll retries.
          console.error("stream poll failed", error);
          enqueue(": poll-error\n\n");
        }
      };

      const stop = () => {
        if (finished) return;
        finished = true;
        if (timer) clearInterval(timer);
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      };

      enqueue("retry: 2000\n\n");
      request.signal.addEventListener("abort", stop);

      // Send the initial state immediately, then poll on an interval.
      void sendUpdate();
      timer = setInterval(() => void sendUpdate(), 2500);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
