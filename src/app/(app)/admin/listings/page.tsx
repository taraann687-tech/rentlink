import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Check,
  ExternalLink,
  Eye,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { availabilityLabel, listingStatusLabel, LISTING_STATUSES, propertyTypeLabel } from "@/lib/constants";
import { formatDate, formatKes } from "@/lib/utils";
import { adminListingAction } from "@/server/actions/admin";

export const metadata: Metadata = { title: "Moderate listings" };

const PAGE_SIZE = 12;

const TABS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
] as const;

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const status: string = TABS.some((tab) => tab.key === params.status)
    ? (params.status as string)
    : "ALL";
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const where = {
    deletedAt: null,
    ...(status && status !== "ALL" ? { listingStatus: status } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { town: { contains: q } },
            { estate: { contains: q } },
            { landlord: { name: { contains: q } } },
          ],
        }
      : {}),
  };

  const [total, listings, pendingCount] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      orderBy: [{ listingStatus: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        images: { take: 1, orderBy: { sortOrder: "asc" } },
        landlord: { select: { name: true, email: true, landlordProfile: { select: { verified: true } } } },
        _count: { select: { reports: true, conversations: true, viewings: true } },
      },
    }),
    prisma.property.count({ where: { deletedAt: null, listingStatus: "PENDING" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildHref = (nextPage: number) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (status !== "ALL") query.set("status", status);
    query.set("page", String(nextPage));
    return `/admin/listings?${query.toString()}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Moderation"
        title="Listings"
        description="Review new submissions, feature quality listings and remove anything that breaks the rules."
        actions={<Badge tone="gold">{pendingCount} pending</Badge>}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-card sm:flex-row sm:items-center">
        <form method="get" className="flex flex-1 items-center gap-2">
          {status !== "ALL" && <input type="hidden" name="status" value={status} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search by title, town, estate or landlord…"
              className="pl-10"
              aria-label="Search listings"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/listings?${new URLSearchParams({
                ...(q ? { q } : {}),
                ...(tab.key !== "ALL" ? { status: tab.key } : {}),
              }).toString()}`}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${
                status === tab.key
                  ? "bg-brand text-white"
                  : "text-slate-600 hover:bg-canvas hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {listings.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No listings match this view"
          description="Try a different search term or status filter."
        />
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => {
            const verified = Boolean(listing.landlord.landlordProfile?.verified);
            return (
              <article
                key={listing.id}
                className="rounded-2xl border border-line bg-white p-4 shadow-card"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-36">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={listing.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={
                          listing.listingStatus === "APPROVED"
                            ? "green"
                            : listing.listingStatus === "PENDING"
                              ? "amber"
                              : "red"
                        }
                      >
                        {listingStatusLabel(listing.listingStatus)}
                      </Badge>
                      <Badge tone={listing.status === "AVAILABLE" ? "brand" : "slate"}>
                        {availabilityLabel(listing.status)}
                      </Badge>
                      {listing.featured && (
                        <Badge tone="gold">
                          <Star className="size-3" /> Featured
                        </Badge>
                      )}
                      {listing._count.reports > 0 && (
                        <Badge tone="red">{listing._count.reports} report(s)</Badge>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <Link
                        href={`/properties/${listing.id}`}
                        className="line-clamp-1 text-[14px] font-semibold text-ink hover:text-brand"
                      >
                        {listing.title}
                      </Link>
                      <Link
                        href={`/properties/${listing.id}`}
                        target="_blank"
                        className="text-slate-400 hover:text-brand"
                        aria-label="Open public page"
                      >
                        <ExternalLink className="size-3.5" />
                      </Link>
                    </div>

                    <p className="mt-0.5 text-[12px] text-slate-500">
                      {propertyTypeLabel(listing.propertyType)} · {listing.estate ? `${listing.estate}, ` : ""}
                      {listing.town} · {formatKes(listing.rent)}/month
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        {verified && <BadgeCheck className="size-3.5 text-brand" />}
                        {listing.landlord.name}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span>{listing.landlord.email}</span>
                      <span className="text-slate-300">•</span>
                      <span>Submitted {formatDate(listing.createdAt)}</span>
                      <span className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3" /> {listing.views}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span>{listing._count.conversations} msg</span>
                    </p>

                    {listing.rejectionReason && (
                      <p className="mt-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-[11.5px] text-red-700">
                        {listing.rejectionReason}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {listing.listingStatus !== "APPROVED" && (
                        <ConfirmSubmit
                          action={adminListingAction}
                          fields={{ propertyId: listing.id, action: "approve" }}
                          confirmText="Approve this listing and publish it?"
                          variant="default"
                        >
                          <Check className="size-3.5" /> Approve
                        </ConfirmSubmit>
                      )}

                      {listing.listingStatus === "PENDING" && (
                        <details className="group">
                          <summary className="inline-flex h-9 cursor-pointer list-none items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[13px] font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                            <X className="size-3.5" /> Reject
                          </summary>
                          <form
                            action={adminListingAction}
                            className="mt-2 flex flex-col gap-2 rounded-xl border border-line bg-canvas/60 p-2.5 sm:flex-row"
                          >
                            <input type="hidden" name="propertyId" value={listing.id} />
                            <input type="hidden" name="action" value="reject" />
                            <Input
                              name="reason"
                              placeholder="Reason shown to the landlord"
                              className="h-9 flex-1 text-[12px]"
                              required
                            />
                            <Button type="submit" size="sm" variant="destructive">
                              Send rejection
                            </Button>
                          </form>
                        </details>
                      )}

                      <ConfirmSubmit
                        action={adminListingAction}
                        fields={{
                          propertyId: listing.id,
                          action: listing.featured ? "unfeature" : "feature",
                        }}
                        confirmText={
                          listing.featured
                            ? "Remove featured placement from this listing?"
                            : "Feature this listing for 30 days?"
                        }
                        variant="outline"
                      >
                        <Star className="size-3.5" /> {listing.featured ? "Unfeature" : "Feature"}
                      </ConfirmSubmit>

                      <ConfirmSubmit
                        action={adminListingAction}
                        fields={{ propertyId: listing.id, action: "remove" }}
                        confirmText="Remove this listing from the platform? The landlord will be notified."
                        variant="ghost"
                      >
                        <Trash2 className="size-3.5 text-red-500" /> Remove
                      </ConfirmSubmit>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
