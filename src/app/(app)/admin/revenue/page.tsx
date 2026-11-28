import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCheck, CreditCard, TrendingUp, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { EmptyState } from "@/components/empty-state";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { formatDate, formatKes } from "@/lib/utils";
import { adminConfirmSubscriptionAction, adminCancelSubscriptionAction } from "@/server/actions/admin";

export const metadata: Metadata = { title: "Revenue" };

const STATUS_TONE: Record<string, "green" | "amber" | "slate" | "red"> = {
  ACTIVE: "green",
  PENDING: "amber",
  EXPIRED: "slate",
  CANCELLED: "red",
};

export default async function AdminRevenuePage() {
  await requireRole("ADMIN");

  const [subscriptions, pendingCount, totalLandlords, byPlan, byStatus, recent] = await Promise.all([
    prisma.subscription.findMany({
      include: { user: { select: { email: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
    prisma.subscription.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "LANDLORD" } }),
    prisma.subscription.groupBy({
      by: ["plan", "status"],
      _count: { _all: true },
      _sum: { amount: true },
    }),
    prisma.subscription.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.subscription.findMany({
      where: { status: { in: ["ACTIVE", "EXPIRED", "CANCELLED"] } },
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  const settled = subscriptions.filter((subscription) => subscription.status !== "PENDING");
  const active = subscriptions.filter((subscription) => subscription.status === "ACTIVE");
  const pendingSubscriptions = subscriptions.filter((subscription) => subscription.status === "PENDING");
  const lifetimeRevenue = settled.reduce((sum, subscription) => sum + subscription.amount, 0);
  const monthlyRecurring = active.reduce((sum, subscription) => sum + subscription.amount, 0);
  const payingLandlords = new Set(active.map((subscription) => subscription.userId)).size;
  const conversion =
    totalLandlords > 0 ? Math.round((payingLandlords / totalLandlords) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Monetisation"
        title="Revenue"
        description="Paid placements and subscriptions. MRR counts active plans; lifetime counts every settled payment."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/landlord/plans">View public plans page</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="MRR (active plans)" value={formatKes(monthlyRecurring)} icon={TrendingUp} tone="brand" hint={`${active.length} active`} />
        <StatCard label="Lifetime revenue" value={formatKes(lifetimeRevenue)} icon={Wallet} tone="gold" hint="Settled payments" />
        <StatCard label="Paying landlords" value={payingLandlords} icon={Users} tone="blue" hint={`${conversion}% of ${totalLandlords} landlords`} />
        <StatCard label="Pending checkouts" value={pendingCount} icon={CreditCard} tone="red" hint="Awaiting M-Pesa" />
      </div>

      {/* By plan */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="font-display text-base font-semibold text-ink">Revenue by plan</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="border-b border-line text-[11px] uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-2 py-2 font-semibold">Plan</th>
                <th className="px-2 py-2 font-semibold">Status</th>
                <th className="px-2 py-2 text-right font-semibold">Count</th>
                <th className="px-2 py-2 text-right font-semibold">Amount (KES)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SUBSCRIPTION_PLANS.flatMap((plan) => {
                const rows = byPlan.filter((row) => row.plan === plan.id);
                if (rows.length === 0) {
                  return [
                    <tr key={plan.id}>
                      <td className="px-2 py-2.5 font-medium text-ink">{plan.name}</td>
                      <td className="px-2 py-2.5 text-slate-400">—</td>
                      <td className="px-2 py-2.5 text-right text-slate-400">0</td>
                      <td className="px-2 py-2.5 text-right text-slate-400">—</td>
                    </tr>,
                  ];
                }
                return rows.map((row) => (
                  <tr key={`${plan.id}-${row.status}`}>
                    <td className="px-2 py-2.5 font-medium text-ink">{plan.name}</td>
                    <td className="px-2 py-2.5">
                      <Badge tone={STATUS_TONE[row.status] ?? "slate"}>{row.status}</Badge>
                    </td>
                    <td className="px-2 py-2.5 text-right text-slate-600">{row._count._all}</td>
                    <td className="px-2 py-2.5 text-right font-medium text-ink">
                      {formatKes(row._sum.amount ?? 0)}
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pending checkouts — manual (Till) payments to confirm */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
        <h2 className="font-display text-base font-semibold text-ink">
          Awaiting payment confirmation ({pendingCount})
        </h2>
        <p className="mt-0.5 text-[12px] leading-5 text-slate-500">
          Landlords who chose the Till/Paybill path. Verify the M-Pesa payment arrived, then
          confirm — the feature activates instantly.
        </p>
        {pendingSubscriptions.length === 0 ? (
          <p className="mt-3 rounded-xl bg-white px-3.5 py-3 text-[12px] text-slate-500">
            Nothing waiting. New Till payments will appear here.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {pendingSubscriptions.map((subscription) => (
              <li key={subscription.id} className="rounded-xl border border-line bg-white p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink">
                      {subscription.plan.replaceAll("_", " ").toLowerCase()}
                    </p>
                    <p className="truncate text-[11.5px] text-slate-400">
                      {subscription.user.email} · requested {formatDate(subscription.createdAt)}
                    </p>
                  </div>
                  <span className="font-display text-[14px] font-bold text-ink">
                    {formatKes(subscription.amount)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2">
                  <form action={adminConfirmSubscriptionAction} className="flex min-w-0 flex-1 items-center gap-2">
                    <input type="hidden" name="subscriptionId" value={subscription.id} />
                    <input
                      name="note"
                      placeholder="M-Pesa reference (optional)"
                      className="min-w-0 flex-1 rounded-lg border border-line px-3 py-1.5 text-[12px] focus:border-brand focus:outline-none"
                    />
                    <Button type="submit" size="sm">
                      <CheckCheck className="size-3.5" /> Confirm paid
                    </Button>
                  </form>
                  <form action={adminCancelSubscriptionAction}>
                    <input type="hidden" name="subscriptionId" value={subscription.id} />
                    <Button type="submit" size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                      Cancel
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent payments */}
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink">Recent payments</h2>
          <span className="text-[11.5px] text-slate-400">Last settled {recent.length}</span>
        </div>
        {recent.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No payments yet"
            description="Featured placements and plans appear here once landlords pay by M-Pesa."
            className="mt-4"
            action={{ label: "See the plans page", href: "/landlord/plans" }}
          />
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {recent.map((subscription) => (
              <li key={subscription.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink">
                    {subscription.plan.replaceAll("_", " ").toLowerCase()}
                  </p>
                  <p className="truncate text-[11.5px] text-slate-400">
                    {subscription.user.email}
                    {subscription.reference ? ` · ${subscription.reference.slice(0, 30)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={STATUS_TONE[subscription.status] ?? "slate"}>{subscription.status}</Badge>
                  <span className="font-display text-[14px] font-bold text-ink">
                    {formatKes(subscription.amount)}
                  </span>
                  <span className="hidden text-[11px] text-slate-400 sm:inline">
                    {subscription.startsAt ? formatDate(subscription.startsAt) : "—"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
        <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-800">
          <CreditCard className="size-4" /> Making it live
        </p>
        <p className="mt-1 text-[12px] leading-5 text-brand-700/80">
          Checkout activates automatically once Daraja (M-Pesa) credentials are configured — see
          README → Monetisation &amp; M-Pesa. Until then, conversions can be recorded manually by
          marking a subscription ACTIVE from the admin console.{" "}
          <Link href="/landlord/plans" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            Plans page <ArrowRight className="size-3" />
          </Link>
        </p>
      </div>
    </div>
  );
}
