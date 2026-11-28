import "server-only";
import prisma from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";

type NotificationInput = {
  type: "MESSAGE" | "VIEWING" | "LISTING" | "VERIFICATION" | "SYSTEM";
  title: string;
  body?: string;
  link?: string;
};

/** Fire-and-forget notification creation; never breaks the calling action. */
export async function notify(userId: string, input: NotificationInput) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type: input.type,
        title: input.title,
        body: input.body?.slice(0, 500),
        link: input.link,
      },
    });
    // Best-effort browser push to the user's subscribed devices.
    await sendPushToUser(userId, {
      title: input.title,
      body: input.body?.slice(0, 140),
      url: input.link,
    });
  } catch (error) {
    console.error("notify failed", error);
  }
}

export async function audit(input: {
  actorId?: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        meta: input.meta ? JSON.stringify(input.meta) : null,
      },
    });
  } catch (error) {
    console.error("audit failed", error);
  }
}
