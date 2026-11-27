import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flag,
  Home,
  MessageSquare,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate, formatKes, timeAgo } from "@/lib/utils";
import { listingStatusLabel, propertyTypeLabel } from "@/lib/constants";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  await requireRole("ADMIN");

  const [
    users,
    landlords,
    tenants,
    listings,
    availableListings,
    pendingListings,
    openReports,
    pendingViewings,
    pendingVerifications,
    recentUsers,
    reviewQueue,
    recentReports,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "LANDLORD" } }),
    prisma.user.count({ where: { role: "TENANT" } }),
    prisma.property.count({ where: { deletedAt: null } }),
    prisma.property.count({ where: { deletedAt: null, status: "AVAILABLE", listingStatus: "APPROVED" } }),
    prisma.property.count({ where: { deletedAt: null, listingStatus: "PENDING" } }),
    prisma.report.count({ where: { status: { in: ["OPEN", "REVIEWING"] } } }),
    prisma.viewing.count({ where: { status: "PENDING" } }),
    prisma.verificationRequest.count({ where: { status: "PENDING" } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.property.findMany({
      where: { deletedAt: null, listingStatus: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 5,
      include: {
        images: { take: 1, orderBy: { sortOrder: "asc" } },
        landlord: { select: { name: true, email: true } },
      },
    }),
    prisma.report.findMany({
      where: { status: { in: ["OPEN", "REVIEWING"] } },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        property: { select: { id: true, title: true } },
        reporter: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1.5">Administration</p>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
            Platform overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor growth, moderate listings and keep tenants safe.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/reports">
              <Flag className="size-4" /> {openReports} open reports
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/listings?status=PENDING">
              <CheckCircle2 className="size-4" /> Review {pendingListings}
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total users" value={users} icon={Users} tone="brand" hint={`${landlords} landlords · ${tenants} tenants`} />
        <StatCard label="Listings" value={listings} icon={Building2} tone="blue" hint={`${availableListings} live & available`} />
        <StatCard label="Pending approval" value={pendingListings} icon={Clock} tone="gold" hint="Awaiting moderation" />
        <StatCard label="Open reports" value={openReports} icon={Flag} tone="slate" hint={`${pendingViewings} viewings pending`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Moderation queue */}
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Moderation queue</h2>
              <p className="mt-0.5 text-[12px] text-slate-500">
                New listings waiting for review.
              </p>
            </div>
            <Link
              href="/admin/listings?status=PENDING"
              className="text-[12px] font-semibold text-brand hover:underline"
            >
              Review all
            </Link>
          </div>

          {reviewQueue.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center">
              <CheckCircle2 className="mx-auto size-7 text-emerald-400" />
              <p className="mt-2 text-[13px] font-semibold text-ink">Queue is clear</p>
              <p className="mt-1 text-[12px] text-slate-500">
                Every submitted listing has been reviewed.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {reviewQueue.map((listing) => (
                <li key={listing.id} className="flex gap-3 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listing.images[0].url} alt="" className="h-full w-full object-cover" />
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
                      {propertyTypeLabel(listing.propertyType)} · {listing.town} ·{" "}
                      {formatKes(listing.rent)}/month
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {listing.landlord.name} · submitted {timeAgo(listing.createdAt)}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="self-center">
                    <Link href={`/admin/listings?status=PENDING&q=${encodeURIComponent(listing.title)}`}>
                      Review
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          {/* Attention */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <h2 className="font-display text-base font-semibold text-ink">Needs attention</h2>
            <ul className="mt-3 space-y-2">
              {[
                {
                  label: "Landlord verification requests",
                  value: pendingVerifications,
                  href: "/admin/users?role=LANDLORD",
                  icon: BadgeCheck,
                },
                {
                  label: "Viewing requests pending",
                  value: pendingViewings,
                  href: "/admin/reports",
                  icon: CalendarClock,
                },
                {
                  label: "Reports awaiting review",
                  value: openReports,
                  href: "/admin/reports",
                  icon: Flag,
                },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-brand/30 hover:bg-brand-50/40"
                  >
                    <item.icon className="size-4 text-slate-400" />
                    <span className="flex-1 text-[12.5px] font-medium text-ink">{item.label}</span>
                    <span className="text-[13px] font-bold text-brand">{item.value}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Recent registrations */}
          <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">Recent registrations</h2>
              <Link href="/admin/users" className="text-[12px] font-semibold text-brand hover:underline">
                All users
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-line">
              {recentUsers.map((user) => (
                <li key={user.id} className="flex items-center gap-3 py-2.5">
                  <Avatar name={user.name} src={user.avatarUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-ink">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-400">{user.email}</p>
                  </div>
                  <Badge tone={user.role === "LANDLORD" ? "brand" : user.role === "ADMIN" ? "dark" : "slate"}>
                    {user.role.toLowerCase()}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Recent reports */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">Latest reports</h2>
            <p className="mt-0.5 text-[12px] text-slate-500">
              Tenant reports about listings. Investigate before taking action.
            </p>
          </div>
          <Link href="/admin/reports" className="text-[12px] font-semibold text-brand hover:underline">
            Open reports
          </Link>
        </div>

        {recentReports.length === 0 ? (
          <p className="mt-4 rounded-xl bg-canvas px-4 py-6 text-center text-[12px] text-slate-500">
            No open reports right now.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {recentReports.map((report) => (
              <li key={report.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold text-ink">{report.reason}</p>
                  <Link
                    href={`/properties/${report.property.id}`}
                    className="line-clamp-1 text-[11.5px] text-brand hover:underline"
                  >
                    {report.property.title}
                  </Link>
                  <p className="text-[11px] text-slate-400">
                    Reported by {report.reporter.name} · {timeAgo(report.createdAt)}
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href="/admin/reports">Review report</Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { href: "/admin/listings", label: "Manage listings", icon: Building2 },
          { href: "/admin/users", label: "Manage users", icon: UserRound },
          { href: "/admin/categories", label: "Categories", icon: Home },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-card transition hover:border-brand/30"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand">
              <link.icon className="size-4" />
            </span>
            <span className="flex-1 text-[13px] font-semibold text-ink">{link.label}</span>
            <ArrowRight className="size-4 text-slate-300" />
          </Link>
        ))}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="size-3.5" /> All moderation actions are recorded in the audit log.
      </p>
    </div>
  );
}
