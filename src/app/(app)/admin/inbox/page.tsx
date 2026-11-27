import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { setContactStatusAction } from "@/server/actions/contact";

export const metadata: Metadata = { title: "Contact inbox" };

const PAGE_SIZE = 20;
const STATUS_TONES: Record<string, "green" | "slate" | "amber"> = {
  NEW: "amber",
  REPLIED: "green",
  ARCHIVED: "slate",
};

export default async function AdminInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const status = (params.status ?? "").trim();
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { body: { contains: q } },
            { topic: { contains: q } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.contactMessage.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildHref = (pageNum: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (pageNum > 1) sp.set("page", String(pageNum));
    const qs = sp.toString();
    return `/admin/inbox${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Leads & support"
        title="Contact inbox"
        description="Messages submitted through the public contact form."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">Back to overview</Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <form action="/admin/inbox" method="get" className="flex flex-1 gap-2">
          <Input name="q" defaultValue={q} placeholder="Search name, email or message…" className="max-w-sm" />
          <Button type="submit" variant="outline" size="sm">
            Search
          </Button>
        </form>
        <div className="flex gap-1 rounded-xl border border-line bg-white p-1">
          {[
            { label: "All", value: "" },
            { label: "New", value: "NEW" },
            { label: "Replied", value: "REPLIED" },
            { label: "Archived", value: "ARCHIVED" },
          ].map((tab) => {
            const sp = new URLSearchParams();
            if (q) sp.set("q", q);
            if (tab.value) sp.set("status", tab.value);
            const qs = sp.toString();
            return (
              <Link
                key={tab.label}
                href={`/admin/inbox${qs ? `?${qs}` : ""}`}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition ${
                  status === tab.value ? "bg-brand text-white" : "text-slate-500 hover:bg-canvas"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No messages yet"
          description="Contact-form submissions will appear here."
          className="mt-4"
        />
      ) : (
        <div className="space-y-3">
          {rows.map((message) => (
            <div key={message.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <p className="text-[13.5px] font-semibold text-ink">{message.name}</p>
                  <span className="text-[12px] text-slate-400">{message.email}</span>
                  {message.phone && <span className="text-[12px] text-slate-400">· {message.phone}</span>}
                </div>
                <div className="flex items-center gap-2">
                  {message.topic && <Badge tone="brand">{message.topic}</Badge>}
                  <Badge tone={STATUS_TONES[message.status] ?? "slate"}>{message.status}</Badge>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-[13px] leading-6 text-slate-600">{message.body}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-[11.5px] text-slate-400">
                  {formatDateTime(message.createdAt)}
                  {message.replyTo ? ` · handled by ${message.replyTo}` : ""}
                </span>
                <form action={setContactStatusAction} className="flex items-center gap-1.5">
                  <input type="hidden" name="id" value={message.id} />
                  {message.status !== "REPLIED" && (
                    <Button type="submit" name="status" value="REPLIED" variant="outline" size="sm">
                      Mark replied
                    </Button>
                  )}
                  {message.status !== "ARCHIVED" && (
                    <Button type="submit" name="status" value="ARCHIVED" variant="ghost" size="sm" className="text-slate-400">
                      Archive
                    </Button>
                  )}
                  {message.status !== "NEW" && (
                    <Button type="submit" name="status" value="NEW" variant="ghost" size="sm">
                      Reopen
                    </Button>
                  )}
                </form>
              </div>
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
        </div>
      )}
    </div>
  );
}
