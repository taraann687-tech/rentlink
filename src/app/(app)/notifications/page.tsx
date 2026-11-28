import type { Metadata } from "next";
import Link from "next/link";
import {
  Bell,
  Building2,
  CalendarClock,
  CheckCheck,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { timeAgo } from "@/lib/utils";
import { markAllReadAction } from "@/server/actions/reports";
import { PushPrompt } from "@/components/push-prompt";

export const metadata: Metadata = { title: "Notifications" };

const icons = {
  MESSAGE: MessageSquare,
  VIEWING: CalendarClock,
  LISTING: Building2,
  VERIFICATION: ShieldCheck,
  SYSTEM: Sparkles,
} as const;

export default async function NotificationsPage() {
  const user = await requireUser();

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  const unread = notifications.filter((notification) => !notification.readAt).length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Activity"
        title="Notifications"
        description={
          unread > 0
            ? `${unread} unread update${unread === 1 ? "" : "s"} about your listings, messages and viewings.`
            : "Updates about your listings, messages and viewings."
        }
        actions={
          unread > 0 ? (
            <form action={markAllReadAction}>
              <Button type="submit" variant="outline" size="sm">
                <CheckCheck className="size-4" /> Mark all read
              </Button>
            </form>
          ) : undefined
        }
      />

      <PushPrompt />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Notifications about inquiries, viewing requests and listing reviews will appear here."
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          {notifications.map((notification) => {
            const Icon = icons[notification.type as keyof typeof icons] ?? Bell;
            const body = (
              <div className="flex gap-3.5 px-4 py-4 sm:px-5">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                    notification.readAt ? "bg-slate-100 text-slate-400" : "bg-brand-50 text-brand"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[13px] font-semibold text-ink">{notification.title}</p>
                    <span className="shrink-0 text-[10.5px] text-slate-400">
                      {timeAgo(notification.createdAt)}
                    </span>
                  </div>
                  {notification.body ? (
                    <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-5 text-slate-500">
                      {notification.body}
                    </p>
                  ) : null}
                  {!notification.readAt && (
                    <Badge tone="gold" className="mt-1.5">
                      New
                    </Badge>
                  )}
                </div>
              </div>
            );

            return (
              <li key={notification.id} className={notification.readAt ? "" : "bg-brand-50/30"}>
                {notification.link ? (
                  <Link href={notification.link} className="block transition hover:bg-canvas/60">
                    {body}
                  </Link>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
