import Link from "next/link";
import { ArrowLeft, Inbox, MapPin, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReplyForm } from "@/components/messages/reply-form";
import { ScrollToBottom } from "@/components/messages/scroll-to-bottom";
import { LiveMessagePoller } from "@/components/messages/live-message-poller";
import { EmptyState } from "@/components/empty-state";
import {
  attachUnreadCounts,
  getConversationForUser,
  getConversationSummaries,
  markConversationRead,
} from "@/lib/messaging";
import { formatKes, timeAgo, cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

export async function MessagesView({
  user,
  role,
  conversationId,
  basePath,
}: {
  user: SessionUser;
  role: "TENANT" | "LANDLORD";
  conversationId?: string;
  basePath: string;
}) {
  const summaries = await attachUnreadCounts(
    await getConversationSummaries(user.id, role),
    user.id,
  );

  const conversation = conversationId
    ? await getConversationForUser(conversationId, user.id)
    : null;

  if (conversationId && conversation) {
    await markConversationRead(conversation.id, user.id);
  }

  const activeId = conversation?.id;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="grid lg:grid-cols-[320px_1fr]">
        {/* Conversation list */}
        <div
          className={cn(
            "border-line lg:border-r",
            conversationId ? "hidden lg:block" : "block",
          )}
        >
          <div className="border-b border-line px-4 py-3.5">
            <h2 className="font-display text-sm font-semibold text-ink">
              {role === "LANDLORD" ? "Tenant inquiries" : "Your conversations"}
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {summaries.length} {summaries.length === 1 ? "thread" : "threads"}
            </p>
          </div>

          {summaries.length === 0 ? (
            <div className="p-5 text-center">
              <Inbox className="mx-auto size-7 text-slate-300" />
              <p className="mt-2 text-[13px] font-medium text-ink">No messages yet</p>
              <p className="mt-1 text-[11.5px] leading-5 text-slate-500">
                {role === "LANDLORD"
                  ? "When a tenant inquires about one of your listings, the conversation will appear here."
                  : "Message a landlord from any property page to start a conversation."}
              </p>
              {role === "TENANT" && (
                <Button asChild size="sm" className="mt-3">
                  <Link href="/properties">Browse houses</Link>
                </Button>
              )}
            </div>
          ) : (
            <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
              {summaries.map((summary) => (
                <li key={summary.id}>
                  <Link
                    href={`${basePath}/${summary.id}`}
                    className={cn(
                      "flex gap-3 px-4 py-3.5 transition",
                      activeId === summary.id ? "bg-brand-50/70" : "hover:bg-canvas",
                    )}
                  >
                    {summary.propertyImage ? (
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={summary.propertyImage}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <Avatar name={summary.otherPartyName} size="md" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {summary.otherPartyName}
                        </p>
                        <span className="shrink-0 text-[10px] text-slate-400">
                          {timeAgo(summary.lastMessageAt)}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-[11.5px] text-slate-500">
                        {summary.lastMessage ?? "Start the conversation"}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <p className="line-clamp-1 flex-1 text-[10.5px] text-slate-400">
                          {summary.propertyTitle}
                        </p>
                        {summary.unreadCount > 0 && (
                          <span className="grid min-w-[16px] place-items-center rounded-full bg-gold px-1 text-[9.5px] font-bold text-[#3A260B]">
                            {summary.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Thread */}
        <div className={cn("flex min-h-[520px] flex-col", !conversationId && "hidden lg:flex")}>
          {conversation ? (
            <>
              <LiveMessagePoller conversationId={conversation.id} />
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <Link
                  href={basePath}
                  className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-canvas lg:hidden"
                  aria-label="Back to inbox"
                >
                  <ArrowLeft className="size-4" />
                </Link>
                <Avatar name={conversation.tenant.name} src={conversation.tenant.avatarUrl} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">
                    {role === "LANDLORD" ? conversation.tenant.name : conversation.landlord.name}
                  </p>
                  <Link
                    href={`/properties/${conversation.property.id}`}
                    className="flex items-center gap-1 truncate text-[11px] text-slate-500 hover:text-brand"
                  >
                    <MapPin className="size-3 shrink-0" />
                    {conversation.property.title} · {formatKes(conversation.property.rent)}
                  </Link>
                </div>
                <Badge tone="brand" className="hidden shrink-0 sm:inline-flex">
                  <ShieldCheck className="size-3" /> Secure thread
                </Badge>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/50 px-4 py-5">
                {conversation.messages.map((message) => {
                  const mine = message.senderId === user.id;
                  return (
                    <div
                      key={message.id}
                      className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-6 shadow-sm sm:max-w-[70%]",
                          mine
                            ? "rounded-br-md bg-brand text-white"
                            : "rounded-bl-md border border-line bg-white text-ink",
                        )}
                      >
                        {message.body}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-slate-400">
                        {message.sender.name.split(" ")[0]} ·{" "}
                        {new Date(message.createdAt).toLocaleString("en-KE", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  );
                })}
                <ScrollToBottom dependency={conversation.messages.length} />
              </div>

              <ReplyForm conversationId={conversation.id} />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                icon={Inbox}
                title={conversationId ? "Conversation unavailable" : "Select a conversation"}
                description={
                  conversationId
                    ? "This thread may have been removed, or it belongs to another account."
                    : "Choose a thread on the left to read and reply to messages."
                }
                className="border-0 bg-transparent"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
