import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  Eye,
  Mail,
  Plus,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { PropertyCard } from "@/components/property-card";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { propertyCardInclude } from "@/lib/types";
import { formatDate, formatKes, timeAgo } from "@/lib/utils";
import { listingStatusLabel } from "@/lib/constants";

export const metadata: Metadata = { title: "Landlord dashboard" };

import { ViewsChart } from "@/components/landlord/views-chart";

/** YYYY-MM-DD (UTC) n days ago — matches the PropertyViewDaily `date` format. */
function utcDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
}

export default async function LandlordDashboard() {
  const user = await requireRole("LANDLORD", "ADMIN");

  const [listings, conversations, pendingViewings, profile, viewsAggregate, unread, viewsDaily] =
    await Promise.all([      prisma.property.findMany({
        where: { landlordId: user.id, deletedAt: null },
        include: propertyCardInclude,
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.conversation.findMany({
        where: { landlordId: user.id },
        orderBy: { lastMessageAt: "desc" },
        take: 4,
        include: {
          tenant: { select: { name: true } },
          property: { select: { title: true } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      }),
      prisma.viewing.findMany({
        where: { landlordId: user.id, status: "PENDING" },
        orderBy: { requestedDate: "asc" },
        take: 4,
        include: {
          tenant: { select: { name: true } },
          property: { select: { title: true, town: true } },
        },
      }),
      prisma.landlordProfile.findUnique({ where: { userId: user.id } }),
      prisma.property.aggregate({
        where: { landlordId: user.id, deletedAt: null },
        _sum: { views: true },
        _count: { _all: true },
      }),
      prisma.message.count({
        where: {
          readAt: null,
          senderId: { not: user.id },
          conversation: { landlordId: user.id },
        },
      }),
      prisma.propertyViewDaily.groupBy({
        by: ["date"],
        where: {
          date: { gte: utcDaysAgo(14) },
          property: { landlordId: user.id, deletedAt: null },
        },
        _sum: { count: true },
      }),
    ]);

  const availableCount = listings.filter((listing) => listing.status === "AVAILABLE").length;
  const avgRent =
    listings.length > 0
      ? Math.round(listings.reduce((sum, listing) => sum + listing.rent, 0) / listings.length)
      : 0;

  // Onboarding checklist — helps new landlords know what "complete" looks like.
  const photoCounts = await prisma.property.findMany({
    where: { landlordId: user.id, deletedAt: null },
    select: { id: true, _count: { select: { images: true } } },
  });
  const bestPhotoCount = photoCounts.reduce((max, row) => Math.max(max, row._count.images), 0);
  const onboardingSteps = [
    {
      key: "contact",
      label: "Add a phone / WhatsApp number",
      hint: "Tenants can only contact you when a number is on file.",
      done: Boolean(user.phone || profile?.whatsapp),
      href: "/account",
    },
    {
      key: "listing",
      label: "Publish your first listing",
      hint: "Photos, rent and an accurate location are the essentials.",
      done: listings.length > 0,
      href: "/landlord/properties/new",
    },
    {
      key: "photos",
      label: "Add at least 3 photos to a listing",
      hint: "Listings with real photos get far more inquiries.",
      done: bestPhotoCount >= 3,
      href: "/landlord/listings",
    },
    {
      key: "verified",
      label: "Submit landlord verification",
      hint: "The badge unlocks WhatsApp contact and builds trust.",
      done: Boolean(profile?.verified),
      href: "/account",
    },
  ];
  const onboardingDone = onboardingSteps.filter((step) => step.done).length;

  // Fill a continuous 14-day series (missing days → 0) for the trend chart.
  const viewsByDate = new Map(viewsDaily.map((row) => [row.date, row._sum.count ?? 0]));
  const chartData: Array<{ label: string; views: number }> = [];
  let viewsTotal = 0;
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    const count = viewsByDate.get(key) ?? 0;
    viewsTotal += count;
    chartData.push({ label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), views: count });
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1.5">Landlord dashboard</p>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
            Karibu, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            {profile?.verified ? (
              <Badge tone="brand">
                <BadgeCheck className="size-3" /> Verified landlord
              </Badge>
            ) : (
              <Badge tone="amber">Verification pending</Badge>
            )}
            <span>Manage your listings and respond to tenants quickly.</span>
          </p>
        </div>
        <Button asChild>
          <Link href="/landlord/properties/new">
            <Plus className="size-4" /> Add property
          </Link>
        </Button>
      </div>

      {!profile?.verified && (
        <div className="flex flex-col gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold-600" />
            <div>
              <p className="text-[13px] font-semibold text-gold-800">
                Get verified to build tenant trust
              </p>
              <p className="mt-0.5 text-[12px] leading-5 text-gold-700">
                Verified landlords get a badge on every listing and can offer WhatsApp contact.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0 border-gold-300 bg-white">
            <Link href="/account">Request verification</Link>
          </Button>
        </div>
      )}

      {onboardingDone < onboardingSteps.length && (
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Get set up</h2>
              <p className="text-[12px] text-slate-500">
                {onboardingDone} of {onboardingSteps.length} steps complete — finish these to get
                the most inquiries.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-brand">
              {Math.round((onboardingDone / onboardingSteps.length) * 100)}%
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${(onboardingDone / onboardingSteps.length) * 100}%` }}
            />
          </div>
          <ul className="mt-4 space-y-1">
            {onboardingSteps.map((step) => (
              <li key={step.key}>
                <Link
                  href={step.href}
                  className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition hover:bg-canvas"
                >
                  <span
                    className={
                      step.done
                        ? "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"
                        : "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line bg-white text-[10px] font-bold text-slate-400"
                    }
                  >
                    {step.done ? <Check className="size-3" /> : "•"}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={
                        step.done
                          ? "block text-[13px] font-medium text-slate-400 line-through"
                          : "block text-[13px] font-medium text-ink"
                      }
                    >
                      {step.label}
                    </span>
                    {!step.done && (
                      <span className="mt-0.5 block text-[11.5px] text-slate-500">{step.hint}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="My listings"
          value={viewsAggregate._count._all}
          icon={Building2}
          hint={`${availableCount} available`}
        />
        <StatCard
          label="Total views"
          value={viewsAggregate._sum.views ?? 0}
          icon={Eye}
          tone="blue"
          hint="Across all listings"
        />
        <StatCard
          label="Inquiries"
          value={conversations.length}
          icon={Mail}
          tone="brand"
          hint={unread > 0 ? `${unread} unread` : "All read"}
        />
        <StatCard
          label="Viewing requests"
          value={pendingViewings.length}
          icon={CalendarClock}
          tone="gold"
          hint="Awaiting your response"
        />
      </div>

      {/* Views trend */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow mb-1">Performance</p>
            <h2 className="font-display text-base font-semibold text-ink">Listing views</h2>
          </div>
          <Link href="/landlord/plans" className="text-[12px] font-semibold text-brand hover:underline">
            Boost with Featured →
          </Link>
        </div>
        {viewsTotal > 0 ? (
          <ViewsChart data={chartData} total={viewsTotal} />
        ) : (
          <p className="mt-3 rounded-xl bg-canvas p-4 text-[12px] leading-6 text-slate-500">
            Views start counting from today — share your listing link and watch this chart fill up.
          </p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Recent listings</h2>
            <Link href="/landlord/listings" className="text-[12px] font-semibold text-brand hover:underline">
              Manage all
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center">
              <Building2 className="mx-auto size-7 text-slate-300" />
              <p className="mt-2 text-[13px] font-semibold text-ink">No listings yet</p>
              <p className="mt-1 text-[12px] text-slate-500">
                Add your first property and start receiving genuine inquiries.
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link href="/landlord/properties/new">
                  <Plus className="size-3.5" /> Add property
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {listings.map((listing) => (
                <li key={listing.id} className="flex items-center gap-3 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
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
                    <Link
                      href={`/properties/${listing.id}`}
                      className="line-clamp-1 text-[13px] font-semibold text-ink hover:text-brand"
                    >
                      {listing.title}
                    </Link>
                    <p className="text-[11.5px] text-slate-500">
                      {formatKes(listing.rent)}/month · {listing.views} views
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={
                          listing.status === "AVAILABLE"
                            ? "green"
                            : listing.status === "RENTED"
                              ? "slate"
                              : "amber"
                        }
                      >
                        {listing.status.toLowerCase().replace("_", " ")}
                      </Badge>
                      {listing.listingStatus !== "APPROVED" && (
                        <Badge tone={listing.listingStatus === "PENDING" ? "amber" : "red"}>
                          {listingStatusLabel(listing.listingStatus)}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/landlord/properties/${listing.id}/edit`}>Edit</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">Pending viewings</h2>
              <Link
                href="/landlord/viewings"
                className="text-[12px] font-semibold text-brand hover:underline"
              >
                View all
              </Link>
            </div>

            {pendingViewings.length === 0 ? (
              <p className="mt-4 rounded-xl bg-canvas px-4 py-5 text-center text-[12px] text-slate-500">
                No pending viewing requests.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {pendingViewings.map((viewing) => (
                  <li key={viewing.id} className="rounded-xl border border-line p-3">
                    <p className="text-[12.5px] font-semibold text-ink">
                      {viewing.tenant.name}
                    </p>
                    <p className="line-clamp-1 text-[11.5px] text-slate-500">
                      {viewing.property.title}
                    </p>
                    <p className="mt-1 text-[11.5px] font-medium text-brand">
                      {formatDate(viewing.requestedDate)} · {viewing.timeSlot}
                    </p>
                    <Button asChild size="sm" variant="outline" className="mt-2 w-full">
                      <Link href="/landlord/viewings">Respond</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">Performance</h2>
              <TrendingUp className="size-4 text-brand" />
            </div>
            <dl className="mt-3 space-y-2.5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Average rent</dt>
                <dd className="font-semibold text-ink">{formatKes(avgRent)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Available units</dt>
                <dd className="font-semibold text-ink">{availableCount}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Unread inquiries</dt>
                <dd className="font-semibold text-ink">{unread}</dd>
              </div>
            </dl>
            <Button asChild size="sm" variant="secondary" className="mt-3 w-full">
              <Link href="/landlord/listings">
                <Wallet className="size-4" /> Listing insights
              </Link>
            </Button>
          </section>
        </div>
      </div>

      {listings.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-ink">Live preview</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/landlord/listings">
                All listings <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => (
              <PropertyCard key={listing.id} property={listing} isAuthenticated />
            ))}
          </div>
        </section>
      )}

      <p className="text-[11px] text-slate-400">
        Last activity {timeAgo(new Date())}. Respond to inquiries within a few hours — listings with
        fast replies get three times more viewings.
      </p>
    </div>
  );
}
