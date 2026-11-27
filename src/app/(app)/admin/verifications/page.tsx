import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, FileText, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createDocumentSignedUrl } from "@/lib/storage";
import { formatDateTime } from "@/lib/utils";
import { adminVerificationAction } from "@/server/actions/admin";

export const metadata: Metadata = { title: "Landlord verification" };

const STATUS_TONE: Record<string, "amber" | "green" | "red"> = {
  PENDING: "amber",
  APPROVED: "green",
  REJECTED: "red",
};

export default async function AdminVerificationsPage() {
  await requireRole("ADMIN");

  const requests = await prisma.verificationRequest.findMany({
    include: { landlord: { select: { id: true, name: true, email: true, phone: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 50,
  });

  // Signed URLs for pending document previews (private bucket).
  const signed = new Map<string, string>();
  await Promise.all(
    requests
      .filter((r) => r.documentUrl && r.status === "PENDING")
      .map(async (r) => {
        const url = await createDocumentSignedUrl(r.documentUrl!);
        if (url) signed.set(r.id, url);
      }),
  );

  const pending = requests.filter((r) => r.status === "PENDING");
  const decided = requests.filter((r) => r.status !== "PENDING");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trust & safety"
        title="Landlord verification"
        description="Review identity documents, then approve or reject. Approved landlords get the verified badge on every listing."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">Back to overview</Link>
          </Button>
        }
      />

      <section>
        <h2 className="font-display text-sm font-semibold text-ink">
          Pending review ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No pending requests"
            description="New landlord verification requests will appear here."
            className="mt-3"
          />
        ) : (
          <ul className="mt-3 space-y-3">
            {pending.map((request) => (
              <li key={request.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">{request.landlord.name}</p>
                    <p className="text-[12px] text-slate-500">
                      {request.landlord.email}
                      {request.landlord.phone ? ` · ${request.landlord.phone}` : ""}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Submitted {formatDateTime(request.createdAt)}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[request.status]}>Pending</Badge>
                </div>

                {request.note && (
                  <p className="mt-2 rounded-lg bg-canvas p-3 text-[12.5px] leading-5 text-slate-600">
                    {request.note}
                  </p>
                )}

                {signed.get(request.id) ? (
                  <a
                    href={signed.get(request.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand hover:underline"
                  >
                    <FileText className="size-3.5" /> Open uploaded document (secure link, 1 hour)
                  </a>
                ) : (
                  <p className="mt-3 text-[11.5px] text-slate-400">No document uploaded — ask the landlord to resubmit.</p>
                )}

                <form action={adminVerificationAction} className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <input type="hidden" name="verificationId" value={request.id} />
                  <input
                    name="note"
                    placeholder="Note to landlord (optional)"
                    className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-[12px] focus:border-brand focus:outline-none"
                  />
                  <Button type="submit" name="decision" value="approve" size="sm">
                    <BadgeCheck className="size-3.5" /> Approve
                  </Button>
                  <Button
                    type="submit"
                    name="decision"
                    value="reject"
                    size="sm"
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Reject
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      {decided.length > 0 && (
        <section>
          <h2 className="font-display text-sm font-semibold text-ink">Recently decided</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <ul className="divide-y divide-line">
              {decided.map((request) => (
                <li key={request.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <div>
                    <p className="text-[13px] font-medium text-ink">{request.landlord.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {request.reviewNote ?? "—"} · {request.reviewedAt ? formatDateTime(request.reviewedAt) : ""}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[request.status]}>{request.status}</Badge>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
