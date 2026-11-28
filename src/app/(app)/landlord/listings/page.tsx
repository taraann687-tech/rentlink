import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { ImportListings } from "@/components/import-listings";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { availabilityLabel, listingStatusLabel } from "@/lib/constants";
import { formatDate, formatKes } from "@/lib/utils";
import { listingHealth, healthLabel } from "@/lib/listing-health";
import { deletePropertyAction, setAvailabilityAction } from "@/server/actions/properties";

export const metadata: Metadata = { title: "My listings" };

const TABS = [
  { key: "all", label: "All" },
  { key: "available", label: "Available" },
  { key: "pending", label: "Pending review" },
  { key: "rented", label: "Rented / unavailable" },
] as const;

export default async function LandlordListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; created?: string; updated?: string }>;
}) {
  const user = await requireRole("LANDLORD", "ADMIN");
  const params = await searchParams;
  const tab = (params.status ?? "all") as (typeof TABS)[number]["key"];

  const where = {
    landlordId: user.id,
    deletedAt: null,
    ...(tab === "available" ? { status: "AVAILABLE" } : {}),
    ...(tab === "pending" ? { listingStatus: "PENDING" } : {}),
    ...(tab === "rented" ? { status: { in: ["RENTED", "UNAVAILABLE"] } } : {}),
  };

  const listings = await prisma.property.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      images: { take: 1, orderBy: { sortOrder: "asc" } },
      _count: {
        select: { favorites: true, conversations: true, viewings: true, images: true },
      },
    },
    take: 60,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Portfolio"
        title="My listings"
        description="Edit details, update availability and keep your photos fresh. Only available listings appear in search."
        actions={
          <div className="flex items-center gap-2">
            <ImportListings />
            <Button asChild>
              <Link href="/landlord/properties/new">
                <Plus className="size-4" /> Add property
              </Link>
            </Button>
          </div>
        }
      />

      {params.created === "1" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
          Listing submitted! It is now in the moderation queue and will go live once approved.
        </div>
      )}
      {params.updated === "1" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
          Listing updated successfully.
        </div>
      )}

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-line bg-white p-1">
        {TABS.map((item) => (
          <Link
            key={item.key}
            href={`/landlord/listings${item.key === "all" ? "" : `?status=${item.key}`}`}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${
              tab === item.key
                ? "bg-brand text-white"
                : "text-slate-600 hover:bg-canvas hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {listings.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No listings in this view"
          description="Add a property to start receiving direct tenant inquiries. Listings are reviewed before publication."
          action={{ label: "Add your first property", href: "/landlord/properties/new" }}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:block">
            <table className="w-full text-left">
              <thead className="border-b border-line bg-canvas/70 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Rent</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Activity</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[12.5px]">
                {listings.map((listing) => (
                  <tr key={listing.id} className="align-middle hover:bg-canvas/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          {listing.images[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={listing.images[0].url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/properties/${listing.id}`}
                            className="line-clamp-1 font-semibold text-ink hover:text-brand"
                          >
                            {listing.title}
                          </Link>
                          <p className="text-[11px] text-slate-500">
                            {listing.estate ? `${listing.estate}, ` : ""}
                            {listing.town} · listed {formatDate(listing.createdAt)}
                          </p>
                          {listing.rejectionReason && (
                            <p className="mt-0.5 line-clamp-1 text-[10.5px] text-red-600">
                              {listing.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink">
                      {formatKes(listing.rent)}
                      <span className="block text-[10px] font-normal text-slate-400">/month</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <Badge
                          tone={
                            listing.status === "AVAILABLE"
                              ? "green"
                              : listing.status === "RENTED"
                                ? "slate"
                                : "amber"
                          }
                        >
                          {availabilityLabel(listing.status)}
                        </Badge>
                        <Badge
                          tone={
                            listing.listingStatus === "APPROVED"
                              ? "brand"
                              : listing.listingStatus === "PENDING"
                                ? "amber"
                                : "red"
                          }
                        >
                          {listingStatusLabel(listing.listingStatus)}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="size-3.5" /> {listing.views}
                        </span>
                        <span>{listing._count.conversations} msg</span>
                        <span>{listing._count.viewings} view</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/landlord/properties/${listing.id}/edit`}>
                            <Pencil className="size-3.5" /> Edit
                          </Link>
                        </Button>
                        {listing.status === "AVAILABLE" ? (
                          <ConfirmSubmit
                            action={setAvailabilityAction}
                            fields={{ propertyId: listing.id, status: "RENTED" }}
                            confirmText="Mark this property as rented? It will be hidden from search."
                            variant="outline"
                          >
                            Mark rented
                          </ConfirmSubmit>
                        ) : (
                          <ConfirmSubmit
                            action={setAvailabilityAction}
                            fields={{ propertyId: listing.id, status: "AVAILABLE" }}
                            confirmText="Make this property available again?"
                            variant="outline"
                          >
                            Make available
                          </ConfirmSubmit>
                        )}
                        <ConfirmSubmit
                          action={deletePropertyAction}
                          fields={{ propertyId: listing.id }}
                          confirmText="Delete this listing permanently? This cannot be undone."
                          variant="ghost"
                        >
                          <Trash2 className="size-3.5 text-red-500" />
                        </ConfirmSubmit>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            {listings.map((listing) => (
              <div key={listing.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <div className="flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listing.images[0].url} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/properties/${listing.id}`}
                      className="line-clamp-2 text-[13.5px] font-semibold text-ink"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-0.5 text-[12px] font-medium text-brand">
                      {formatKes(listing.rent)}/month
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Badge tone={listing.status === "AVAILABLE" ? "green" : "slate"}>
                        {availabilityLabel(listing.status)}
                      </Badge>
                      <Badge tone={listing.listingStatus === "APPROVED" ? "brand" : "amber"}>
                        {listingStatusLabel(listing.listingStatus)}
                      </Badge>
                      {(() => {
                        const health = listingHealth(listing);
                        const label = healthLabel(health.score);
                        return (
                          <span
                            title={health.issues.join(" · ") || "Listing looks good"}
                            className={
                              label.tone === "green"
                                ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                                : label.tone === "amber"
                                  ? "rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700"
                                  : "rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700"
                            }
                          >
                            {label.label} · {health.score}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                </div>
                {listing.rejectionReason && (
                  <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-2 text-[11px] text-red-700">
                    {listing.rejectionReason}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="size-3.5" /> {listing.views}
                    </span>
                    <span>{listing._count.conversations} messages</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/landlord/properties/${listing.id}/edit`}>Edit</Link>
                    </Button>
                    {listing.status === "AVAILABLE" ? (
                      <form action={setAvailabilityAction}>
                        <input type="hidden" name="propertyId" value={listing.id} />
                        <input type="hidden" name="status" value="RENTED" />
                        <Button type="submit" variant="ghost" size="sm">
                          <EyeOff className="size-3.5" /> Rented
                        </Button>
                      </form>
                    ) : (
                      <form action={setAvailabilityAction}>
                        <input type="hidden" name="propertyId" value={listing.id} />
                        <input type="hidden" name="status" value="AVAILABLE" />
                        <Button type="submit" variant="ghost" size="sm">
                          <CheckCircle2 className="size-3.5" /> Available
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
