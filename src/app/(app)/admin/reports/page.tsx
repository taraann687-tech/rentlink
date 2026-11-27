import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Flag, ShieldCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { REPORT_STATUSES, reportStatusLabel } from "@/lib/constants";
import { timeAgo } from "@/lib/utils";
import { adminReportAction } from "@/server/actions/admin";

export const metadata: Metadata = { title: "Reports" };

const toneFor = (status: string) =>
  status === "OPEN"
    ? "amber"
    : status === "REVIEWING"
      ? "blue"
      : status === "RESOLVED"
        ? "green"
        : "slate";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const status = REPORT_STATUSES.some((entry) => entry.value === params.status)
    ? params.status
    : undefined;

  const reports = await prisma.report.findMany({
    where: status ? { status } : {},
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
    include: {
      property: {
        select: { id: true, title: true, town: true, deletedAt: true, listingStatus: true },
      },
      reporter: { select: { name: true, email: true } },
      resolvedBy: { select: { name: true } },
    },
  });

  const openCount = await prisma.report.count({ where: { status: { in: ["OPEN", "REVIEWING"] } } });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Trust & safety"
        title="Listing reports"
        description="Investigate reports from tenants. Contact the landlord before removing a listing unless the risk is obvious."
        actions={
          <Badge tone={openCount > 0 ? "gold" : "green"}>
            <Flag className="size-3" /> {openCount} open
          </Badge>
        }
      />

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-line bg-white p-1">
        <Link
          href="/admin/reports"
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${
            !status ? "bg-brand text-white" : "text-slate-600 hover:bg-canvas hover:text-ink"
          }`}
        >
          All reports
        </Link>
        {REPORT_STATUSES.map((entry) => (
          <Link
            key={entry.value}
            href={`/admin/reports?status=${entry.value}`}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${
              status === entry.value
                ? "bg-brand text-white"
                : "text-slate-600 hover:bg-canvas hover:text-ink"
            }`}
          >
            {entry.label}
          </Link>
        ))}
      </div>

      {reports.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No reports in this view"
          description="When a tenant flags a listing, it will appear here for investigation."
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <article key={report.id} className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone={toneFor(report.status)}>{reportStatusLabel(report.status)}</Badge>
                <p className="text-[13px] font-semibold text-ink">{report.reason}</p>
                <span className="text-[11px] text-slate-400">· {timeAgo(report.createdAt)}</span>
              </div>

              <div className="mt-2 rounded-xl bg-canvas/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/properties/${report.property.id}`}
                    className="line-clamp-1 text-[12.5px] font-semibold text-brand hover:underline"
                  >
                    {report.property.title}
                  </Link>
                  <Link
                    href={`/properties/${report.property.id}`}
                    target="_blank"
                    className="shrink-0 text-slate-400 hover:text-brand"
                    aria-label="Open listing"
                  >
                    <ExternalLink className="size-3.5" />
                  </Link>
                </div>
                <p className="text-[11px] text-slate-500">
                  {report.property.town}
                  {report.property.deletedAt ? " · listing removed" : ` · ${report.property.listingStatus.toLowerCase()}`}
                </p>
                {report.details && (
                  <p className="mt-1.5 whitespace-pre-line text-[12px] leading-5 text-slate-600">
                    {report.details}
                  </p>
                )}
              </div>

              <p className="mt-2 text-[11px] text-slate-400">
                Reported by {report.reporter.name} ({report.reporter.email})
                {report.resolvedBy ? ` · handled by ${report.resolvedBy.name}` : ""}
              </p>
              {report.resolutionNote && (
                <p className="mt-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11.5px] text-emerald-800">
                  Resolution: {report.resolutionNote}
                </p>
              )}

              {["OPEN", "REVIEWING"].includes(report.status) && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {report.status === "OPEN" && (
                    <ConfirmSubmit
                      action={adminReportAction}
                      fields={{ reportId: report.id, action: "reviewing" }}
                      confirmText="Mark this report as under review?"
                      variant="outline"
                    >
                      Start reviewing
                    </ConfirmSubmit>
                  )}

                  <details className="group">
                    <summary className="inline-flex h-9 cursor-pointer list-none items-center justify-center gap-1.5 rounded-lg bg-brand px-3 text-[13px] font-semibold text-white transition hover:bg-brand-700">
                      <CheckCircle2 className="size-3.5" /> Resolve
                    </summary>
                    <form
                      action={adminReportAction}
                      className="mt-2 flex flex-col gap-2 rounded-xl border border-line bg-canvas/60 p-2.5 sm:flex-row"
                    >
                      <input type="hidden" name="reportId" value={report.id} />
                      <input type="hidden" name="action" value="resolve" />
                      <Input
                        name="note"
                        placeholder="What action did you take?"
                        className="h-9 flex-1 text-[12px]"
                        required
                      />
                      <Button type="submit" size="sm">
                        Save resolution
                      </Button>
                    </form>
                  </details>

                  <ConfirmSubmit
                    action={adminReportAction}
                    fields={{ reportId: report.id, action: "dismiss", note: "No policy violation found." }}
                    confirmText="Dismiss this report as unfounded?"
                    variant="ghost"
                  >
                    <XCircle className="size-3.5" /> Dismiss
                  </ConfirmSubmit>

                  <Button asChild variant="ghost" size="sm" className="sm:ml-auto">
                    <Link href={`/admin/users?q=${encodeURIComponent(report.reporter.email)}`}>
                      Reporter history
                    </Link>
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
