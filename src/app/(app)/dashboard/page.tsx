import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Heart,
  Mail,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/stat-card";
import { EmptyState } from "@/components/empty-state";
import { PropertyCard } from "@/components/property-card";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { propertyCardInclude } from "@/lib/types";
import { getFavoriteIds } from "@/lib/queries";
import { formatDate, formatKes, timeAgo } from "@/lib/utils";
import { getConversationSummaries } from "@/lib/messaging";
import { deleteSavedSearchAction } from "@/server/actions/saved-searches";
import { propertyTypeLabel } from "@/lib/constants";

export const metadata: Metadata = { title: "Tenant dashboard" };

export default async function TenantDashboard() {
  const user = await requireRole("TENANT");

  const [savedCount, unreadCount, viewings, conversations, recommended, favoriteIds, savedSearches] =
    await Promise.all([
      prisma.favorite.count({ where: { userId: user.id } }),
      prisma.message.count({
        where: {
          readAt: null,
          senderId: { not: user.id },
          conversation: { tenantId: user.id },
        },
      }),
      prisma.viewing.findMany({
        where: { tenantId: user.id },
        orderBy: { requestedDate: "asc" },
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
        },
        take: 4,
      }),
      getConversationSummaries(user.id, "TENANT", 3),
      prisma.property.findMany({
        where: {
          deletedAt: null,
          listingStatus: "APPROVED",
          status: "AVAILABLE",
          landlordId: { not: user.id },
        },
        include: propertyCardInclude,
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 3,
      }),
      getFavoriteIds(user.id),
      prisma.savedSearch.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, filters: true, lastNotifiedAt: true },
      }),
    ]);

  const upcomingViewings = viewings.filter(
    (viewing) => !["COMPLETED", "CANCELLED", "REJECTED"].includes(viewing.status),
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1.5">Tenant dashboard</p>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
            Karibu, {user.name.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your saved homes, inquiries and viewing appointments.
          </p>
        </div>
        <Button asChild>
          <Link href="/properties">
            <Search className="size-4" /> Find a house
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Saved homes" value={savedCount} icon={Heart} tone="gold" />
        <StatCard
          label="Unread messages"
          value={unreadCount}
          icon={MessageSquare}
          tone="brand"
        />
        <StatCard
          label="Upcoming viewings"
          value={upcomingViewings.length}
          icon={CalendarClock}
          tone="blue"
        />
        <StatCard label="Inquiries" value={conversations.length} icon={Mail} tone="slate" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Upcoming viewings */}
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Viewing appointments</h2>
            <Link href="/dashboard/viewings" className="text-[12px] font-semibold text-brand hover:underline">
              View all
            </Link>
          </div>

          {upcomingViewings.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center">
              <CalendarClock className="mx-auto size-6 text-slate-300" />
              <p className="mt-2 text-[13px] font-medium text-ink">No upcoming viewings</p>
              <p className="mt-1 text-[12px] text-slate-500">
                Request a viewing from any property page.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {upcomingViewings.map((viewing) => (
                <li key={viewing.id} className="flex items-center gap-3 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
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
                    <Link
                      href={`/properties/${viewing.property.id}`}
                      className="line-clamp-1 text-[13px] font-semibold text-ink hover:text-brand"
                    >
                      {viewing.property.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-slate-500">
                      <MapPin className="size-3" /> {viewing.property.town}
                      <span className="text-slate-300">•</span>
                      {formatDate(viewing.requestedDate)}
                    </p>
                    <p className="text-[11px] text-slate-400">{viewing.timeSlot}</p>
                  </div>
                  <Badge
                    tone={
                      viewing.status === "ACCEPTED"
                        ? "green"
                        : viewing.status === "PENDING"
                          ? "amber"
                          : "slate"
                    }
                  >
                    {viewing.status === "ACCEPTED" ? "Confirmed" : "Pending"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent messages */}
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Recent inquiries</h2>
            <Link href="/dashboard/messages" className="text-[12px] font-semibold text-brand hover:underline">
              Open inbox
            </Link>
          </div>

          {conversations.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center">
              <MessageSquare className="mx-auto size-6 text-slate-300" />
              <p className="mt-2 text-[13px] font-medium text-ink">No conversations yet</p>
              <p className="mt-1 text-[12px] text-slate-500">
                Message a landlord about any property you like.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {conversations.map((conversation) => (
                <li key={conversation.id}>
                  <Link
                    href={`/dashboard/messages/${conversation.id}`}
                    className="flex items-center gap-3 py-3 transition hover:opacity-90"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                        <span className="truncate">{conversation.otherPartyName}</span>
                        {conversation.unreadCount > 0 && (
                          <span className="rounded-full bg-gold px-1.5 text-[10px] font-bold text-[#3A260B]">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </p>
                      <p className="line-clamp-1 text-[11.5px] text-slate-500">
                        {conversation.lastMessage ?? "No messages yet"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {conversation.propertyTitle}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10.5px] text-slate-400">
                      {timeAgo(conversation.lastMessageAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recommended */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Recommended for you</h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              Fresh listings that match a typical budget in your preferred areas.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/properties">
              Browse all <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {recommended.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No recommendations yet"
            description="Once landlords publish listings, matching homes will appear here."
            action={{ label: "Browse properties", href: "/properties" }}
            className="mt-4"
          />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                favorited={favoriteIds.has(property.id)}
                isAuthenticated
              />
            ))}
          </div>
        )}
      </section>

      {/* Saved searches — alert subscription */}
      {savedSearches.length > 0 && (
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Saved searches</h2>
              <p className="text-[12px] text-slate-500">
                We notify you when new listings match. Manage them below.
              </p>
            </div>
            <BellRing className="size-4 text-slate-400" />
          </div>
          <ul className="mt-3 divide-y divide-line">
            {savedSearches.map((search) => {
              const filters = JSON.parse(search.filters) as Record<string, string | string[] | undefined>;
              const query = Object.entries(filters)
                .flatMap(([key, value]) =>
                  Array.isArray(value) ? value.map((v) => `${key}=${encodeURIComponent(v)}`) : [`${key}=${encodeURIComponent(String(value))}`],
                )
                .join("&");
              return (
                <li key={search.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/properties${query ? `?${query}` : ""}`}
                      className="truncate text-[13.5px] font-semibold text-ink hover:text-brand"
                    >
                      {search.name || summarizeFilters(filters) || "All properties"}
                    </Link>
                    <p className="truncate text-[11.5px] text-slate-500">
                      {summarizeFilters(filters) || "Any town, any price"}{" "}
                      {search.lastNotifiedAt ? `· alerted ${timeAgo(search.lastNotifiedAt)}` : "· awaiting matches"}
                    </p>
                  </div>
                  <form action={deleteSavedSearchAction}>
                    <input type="hidden" name="id" value={search.id} />
                    <Button type="submit" variant="ghost" size="sm" className="text-slate-400 hover:text-red-600">
                      <Trash2 className="size-3.5" /> Remove
                    </Button>
                  </form>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 border-t border-line pt-3 text-[11px] leading-5 text-slate-400">
            Alerts are scanned daily. Tip: pair a saved search with an email on file so we can
            reach you even when you are away.
          </p>
        </section>
      )}
    </div>
  );
}

/** Compact human-readable summary of a saved filter set. */
function summarizeFilters(filters: Record<string, string | string[] | undefined>): string {
  const parts: string[] = [];
  if (filters.town) parts.push(String(filters.town));
  if (filters.type) parts.push(propertyTypeLabel(String(filters.type)));
  if (filters.minRent) parts.push(`from ${formatKes(Number(filters.minRent))}`);
  if (filters.maxRent) parts.push(`up to ${formatKes(Number(filters.maxRent))}`);
  if (filters.bedrooms) parts.push(`${filters.bedrooms}+ beds`);
  const amenities = filters.amenities;
  if (Array.isArray(amenities) && amenities.length > 0) parts.push(amenities.join(", "));
  return parts.join(" · ");
}
