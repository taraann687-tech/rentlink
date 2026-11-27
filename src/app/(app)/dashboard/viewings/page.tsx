import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate, formatKes, timeAgo } from "@/lib/utils";
import { cancelViewingAction } from "@/server/actions/viewings";

export const metadata: Metadata = { title: "My viewings" };

const toneFor = (status: string) =>
  status === "ACCEPTED"
    ? "green"
    : status === "PENDING"
      ? "amber"
      : status === "REJECTED"
        ? "red"
        : "slate";

export default async function TenantViewingsPage({
  searchParams,
}: {
  searchParams: Promise<{ requested?: string }>;
}) {
  const user = await requireRole("TENANT");
  const params = await searchParams;

  const viewings = await prisma.viewing.findMany({
    where: { tenantId: user.id },
    orderBy: { createdAt: "desc" },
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
      landlord: { select: { name: true, phone: true } },
    },
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Appointments"
        title="My viewings"
        description="Track every viewing request and its status. Cancel any appointment you can no longer attend."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/properties">Book another viewing</Link>
          </Button>
        }
      />

      {params.requested === "1" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
          Your viewing request has been sent. The landlord will accept or suggest another time.
        </div>
      )}

      {viewings.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No viewing appointments yet"
          description="Open any property and choose “Schedule viewing” to request a visit."
          action={{ label: "Browse properties", href: "/properties" }}
        />
      ) : (
        <div className="space-y-3">
          {viewings.map((viewing) => (
            <div
              key={viewing.id}
              className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-28">
                {viewing.property.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={viewing.property.images[0].url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/properties/${viewing.property.id}`}
                    className="line-clamp-1 text-[14px] font-semibold text-ink hover:text-brand"
                  >
                    {viewing.property.title}
                  </Link>
                  <Badge tone={toneFor(viewing.status)}>{viewing.status.toLowerCase()}</Badge>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[12px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" /> {viewing.property.town}
                  </span>
                  <span className="text-slate-300">•</span>
                  {formatKes(viewing.property.rent)}/month
                  <span className="text-slate-300">•</span>
                  Landlord: {viewing.landlord.name}
                </p>
                <p className="mt-1.5 text-[12.5px] font-medium text-ink">
                  {formatDate(viewing.requestedDate)} · {viewing.timeSlot}
                </p>
                {viewing.message ? (
                  <p className="mt-1 line-clamp-2 text-[11.5px] text-slate-500">
                    “{viewing.message}”
                  </p>
                ) : null}
                {viewing.responseNote ? (
                  <p className="mt-1 text-[11.5px] text-brand">Landlord: {viewing.responseNote}</p>
                ) : null}
                <p className="mt-1 text-[10.5px] text-slate-400">Requested {timeAgo(viewing.createdAt)}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {["PENDING", "ACCEPTED"].includes(viewing.status) && (
                  <form action={cancelViewingAction}>
                    <input type="hidden" name="viewingId" value={viewing.id} />
                    <Button type="submit" variant="outline" size="sm">
                      Cancel
                    </Button>
                  </form>
                )}
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/dashboard/messages`}>Message</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
