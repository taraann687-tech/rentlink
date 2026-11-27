import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Check, MapPin, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate, formatKes, timeAgo } from "@/lib/utils";
import { completeViewingAction, respondViewingAction } from "@/server/actions/viewings";

export const metadata: Metadata = { title: "Viewing requests" };

const toneFor = (status: string) =>
  status === "ACCEPTED"
    ? "green"
    : status === "PENDING"
      ? "amber"
      : status === "REJECTED"
        ? "red"
        : "slate";

export default async function LandlordViewingsPage() {
  const user = await requireRole("LANDLORD", "ADMIN");

  const viewings = await prisma.viewing.findMany({
    where: { landlordId: user.id },
    orderBy: [{ status: "asc" }, { requestedDate: "asc" }],
    include: {
      tenant: { select: { name: true, phone: true, email: true, avatarUrl: true } },
      property: {
        select: { id: true, title: true, town: true, estate: true, rent: true },
      },
    },
    take: 100,
  });

  const pending = viewings.filter((viewing) => viewing.status === "PENDING");
  const others = viewings.filter((viewing) => viewing.status !== "PENDING");

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Appointments"
        title="Viewing requests"
        description="Confirm or decline requests quickly — tenants are usually comparing several homes."
        actions={
          pending.length > 0 ? (
            <Badge tone="gold">{pending.length} awaiting response</Badge>
          ) : undefined
        }
      />

      {viewings.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No viewing requests yet"
          description="When a tenant requests a viewing on one of your listings it will appear here."
        />
      ) : (
        <div className="space-y-6">
          {pending.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-ink">Awaiting your response</h2>
              {pending.map((viewing) => (
                <div
                  key={viewing.id}
                  className="rounded-2xl border border-amber-200 bg-white p-4 shadow-card sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <Avatar name={viewing.tenant.name} src={viewing.tenant.avatarUrl} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[14px] font-semibold text-ink">{viewing.tenant.name}</p>
                        <Badge tone="amber">Pending</Badge>
                      </div>
                      <p className="mt-0.5 text-[12px] text-slate-500">
                        Requested {timeAgo(viewing.createdAt)}
                      </p>

                      <Link
                        href={`/properties/${viewing.property.id}`}
                        className="mt-2 block text-[13px] font-medium text-brand hover:underline"
                      >
                        {viewing.property.title}
                      </Link>
                      <p className="flex flex-wrap items-center gap-x-2 text-[11.5px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" />
                          {viewing.property.estate
                            ? `${viewing.property.estate}, `
                            : ""}
                          {viewing.property.town}
                        </span>
                        <span className="text-slate-300">•</span>
                        {formatKes(viewing.property.rent)}/month
                      </p>

                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-[12px] font-semibold text-brand-700">
                        <CalendarClock className="size-3.5" />
                        {formatDate(viewing.requestedDate)} · {viewing.timeSlot}
                      </p>

                      {viewing.message && (
                        <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-[12px] leading-5 text-slate-600">
                          “{viewing.message}”
                        </p>
                      )}

                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <form action={respondViewingAction}>
                          <input type="hidden" name="viewingId" value={viewing.id} />
                          <input type="hidden" name="decision" value="ACCEPTED" />
                          <Button type="submit" size="sm" className="w-full sm:w-auto">
                            <Check className="size-4" /> Accept viewing
                          </Button>
                        </form>

                        <details className="group">
                          <summary className="inline-flex h-9 cursor-pointer list-none items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[13px] font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                            <X className="size-4" /> Decline
                          </summary>
                          <form
                            action={respondViewingAction}
                            className="mt-2 flex flex-col gap-2 rounded-xl border border-line p-3 sm:flex-row"
                          >
                            <input type="hidden" name="viewingId" value={viewing.id} />
                            <input type="hidden" name="decision" value="REJECTED" />
                            <input
                              name="note"
                              placeholder="Optional note — e.g. already taken, suggest Saturday"
                              className="h-9 flex-1 rounded-lg border border-line px-2.5 text-[12px] focus:border-brand focus:outline-none"
                            />
                            <Button type="submit" size="sm" variant="destructive">
                              Send decline
                            </Button>
                          </form>
                        </details>

                        <a
                          href={`tel:${viewing.tenant.phone ?? ""}`}
                          className="text-[12px] font-medium text-slate-500 hover:text-brand sm:ml-auto"
                        >
                          Call {viewing.tenant.phone ?? "tenant"}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {others.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-ink">Past & responded</h2>
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <ul className="divide-y divide-line">
                  {others.map((viewing) => (
                    <li
                      key={viewing.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <Avatar name={viewing.tenant.name} src={viewing.tenant.avatarUrl} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13px] font-semibold text-ink">
                            {viewing.tenant.name}
                          </p>
                          <Badge tone={toneFor(viewing.status)}>
                            {viewing.status.toLowerCase()}
                          </Badge>
                        </div>
                        <p className="line-clamp-1 text-[11.5px] text-slate-500">
                          {viewing.property.title}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatDate(viewing.requestedDate)} · {viewing.timeSlot}
                        </p>
                        {viewing.responseNote && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Note: {viewing.responseNote}
                          </p>
                        )}
                      </div>
                      {viewing.status === "ACCEPTED" && (
                        <form action={completeViewingAction}>
                          <input type="hidden" name="viewingId" value={viewing.id} />
                          <Button type="submit" size="sm" variant="outline">
                            Mark completed
                          </Button>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
