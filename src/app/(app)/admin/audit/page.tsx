import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit log" };

const PAGE_SIZE = 25;

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const where = q
    ? {
        OR: [
          { action: { contains: q } },
          { targetId: { contains: q } },
          { actor: { is: { name: { contains: q } } } },
        ],
      }
    : {};

  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { actor: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.auditLog.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildHref = (pageNum: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (pageNum > 1) sp.set("page", String(pageNum));
    const qs = sp.toString();
    return `/admin/audit${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Traceability"
        title="Audit log"
        description="Every moderation and sensitive action on the platform, newest first."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">Back to overview</Link>
          </Button>
        }
      />

      <form action="/admin/audit" method="get" className="flex gap-2">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search action, target ID or admin…"
          className="max-w-sm"
        />
        <Button type="submit" variant="outline" size="sm">
          Search
        </Button>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No audit entries found"
          description={q ? "No entries match that search." : "Actions will appear here as admins work."}
          className="mt-4"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className="border-b border-line bg-canvas text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">When</th>
                  <th className="px-4 py-2.5 font-semibold">Admin</th>
                  <th className="px-4 py-2.5 font-semibold">Action</th>
                  <th className="px-4 py-2.5 font-semibold">Target</th>
                  <th className="px-4 py-2.5 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-canvas/60">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDateTime(row.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {row.actor?.name ?? <span className="text-slate-400">system</span>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="slate">{row.action}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {row.targetType ?? "—"}
                      {row.targetId ? (
                        <span className="block max-w-[140px] truncate font-mono text-[11px] text-slate-400">
                          {row.targetId}
                        </span>
                      ) : null}
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-slate-500">
                      <span className="line-clamp-2 block break-words text-[12px]">
                        {row.meta ?? "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line px-4 py-3">
            <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
          </div>
        </div>
      )}
    </div>
  );
}
