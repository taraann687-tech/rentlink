import type { Metadata } from "next";
import { Check, CreditCard, Smartphone, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { isMpesaConfigured } from "@/server/payments/mpesa";
import { PlanCheckout } from "@/components/plan-checkout";
import { formatDate, formatKes } from "@/lib/utils";

export const metadata: Metadata = { title: "Plans & billing" };

export default async function LandlordPlansPage() {
  const user = await requireRole("LANDLORD", "ADMIN");

  const [subscriptions, properties] = await Promise.all([
    prisma.subscription.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.property.findMany({
      where: { landlordId: user.id, deletedAt: null },
      select: { id: true, title: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const mpesaReady = isMpesaConfigured();
  const active = subscriptions.find((subscription) => subscription.status === "ACTIVE");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Grow faster"
        title="Plans & billing"
        description="Listing on RentLink is free. Optional paid tools help you stand out and fill vacancies sooner."
      />

      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Current plan
            </p>
            <p className="mt-0.5 font-display text-lg font-bold text-ink">
              {active ? active.plan.replaceAll("_", " ").toLowerCase() : "Free landlord"}
            </p>
            <p className="text-[12px] text-slate-500">
              {active?.endsAt
                ? `Renews ${formatDate(active.endsAt)}`
                : "Unlimited free listings and direct inquiries."}
            </p>
          </div>
          <Badge tone={active ? "green" : "brand"}>
            {active ? "Active" : "Free"}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan, index) => (
          <div
            key={plan.id}
            className={`relative flex flex-col rounded-2xl border bg-white p-5 shadow-card ${
              index === 1 ? "border-brand ring-1 ring-brand/15" : "border-line"
            }`}
          >
            {index === 1 && (
              <span className="absolute -top-2.5 left-4 rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Most popular
              </span>
            )}
            <h2 className="font-display text-base font-bold text-ink">{plan.name}</h2>
            <p className="mt-1 text-[12px] leading-5 text-slate-500">{plan.description}</p>
            <p className="mt-4 font-display text-2xl font-extrabold text-ink">
              {formatKes(plan.price)}
              <span className="ml-1 text-[11px] font-medium text-slate-400">{plan.interval}</span>
            </p>
            <ul className="mt-4 flex-1 space-y-2">
              {[
                index === 0
                  ? "Top placement in search for 30 days"
                  : index === 1
                    ? "Everything in Featured, plus unlimited boosted listings"
                    : "Priority manual verification",
                index === 1 ? "Performance insights per listing" : "Verified badge on your profile",
                "Direct tenant inquiries included",
              ].map((feature) => (
                <li key={feature} className="flex gap-2 text-[12px] leading-5 text-slate-600">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-brand" /> {feature}
                </li>
              ))}
            </ul>
            <PlanCheckout
              plan={plan}
              properties={properties}
              paymentReady={mpesaReady || Boolean(process.env.MPESA_TILL)}
            />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gold-200 bg-gold-50 p-5">
        <div className="flex items-start gap-3">
          <Smartphone className="mt-0.5 size-5 shrink-0 text-gold-600" />
          <div>
            <p className="text-[13px] font-semibold text-gold-800">
              M-Pesa payments are being enabled
            </p>
            <p className="mt-1 max-w-2xl text-[12px] leading-6 text-gold-700">
              Paid placements will be billed through Safaricom M-Pesa (Daraja STK Push). No payment
              is collected today and no card details are stored. If you would like early access to
              featured listings, contact{" "}
              <a href="mailto:landlords@rentlink.co.ke" className="font-semibold underline">
                landlords@rentlink.co.ke
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
          <CreditCard className="size-4 text-brand" /> Billing history
        </h2>
        {subscriptions.length === 0 ? (
          <p className="mt-3 rounded-xl bg-canvas px-4 py-5 text-center text-[12px] text-slate-500">
            No payments yet. You are on the free plan.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-[12.5px]">
            {subscriptions.map((subscription) => (
              <li key={subscription.id} className="flex items-center justify-between py-2.5">
                <span className="font-medium text-ink">
                  {subscription.plan.replaceAll("_", " ").toLowerCase()}
                </span>
                <span className="text-slate-500">
                  {formatKes(subscription.amount)} · {subscription.status.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <Sparkles className="size-3.5" /> Tenants never pay to use RentLink. No tenant fees, ever.
      </p>
    </div>
  );
}
