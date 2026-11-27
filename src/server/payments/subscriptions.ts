/**
 * Subscription lifecycle — bridges prisma.Subscription with the plans in
 * constants.ts and (once configured) the M-Pesa STK flow in ./mpesa.ts.
 *
 * Purchases stay disabled until Daraja credentials exist; these shared
 * helpers are consumed by the future checkout server action and the
 * /api/payments/mpesa/callback webhook.
 */
import prisma from "@/lib/prisma";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { addDays, addMonths } from "date-fns";

export type PlanId = (typeof SUBSCRIPTION_PLANS)[number]["id"];

export function findPlan(planId: string) {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === planId) ?? null;
}

/** How long each membership plan lasts once activated, in days. */
const DURATIONS: Partial<Record<PlanId, number>> = {
  PREMIUM_LANDLORD: 30,
  VERIFIED_BADGE: 365,
};

/**
 * Record that a payer has expressed interest in a plan, before money moves.
 * With M-Pesa configured the STK callback activates the row; an admin can
 * also move a row to ACTIVE manually (see README → Monetisation).
 */
export async function createPendingSubscription(userId: string, planId: PlanId) {
  const plan = findPlan(planId);
  if (!plan) throw new Error("UNKNOWN_PLAN");
  return prisma.subscription.create({
    data: {
      userId,
      plan: plan.id,
      amount: plan.price,
      currency: "KES",
      status: "PENDING",
      provider: "MPESA",
    },
  });
}

function addDuration(from: Date, days: number): Date {
  return days % 30 === 0 ? addMonths(from, days / 30) : addDays(from, days);
}

/**
 * Mark a subscription paid and grant its entitlement:
 *   FEATURED_LISTING → property.featured until the plan expires
 *                      (requires featuredPropertyId).
 *   PREMIUM_LANDLORD → 30 days of subscription (supports priority tools).
 *   VERIFIED_BADGE   → landlordProfile.verified immediately.
 */
export async function activateSubscription(options: {
  subscriptionId: string;
  reference: string;
  featuredPropertyId?: string;
}) {
  const subscription = await prisma.subscription.findUnique({
    where: { id: options.subscriptionId },
    include: { user: { include: { landlordProfile: true } } },
  });
  if (!subscription || subscription.status === "ACTIVE") return null;

  const startsAt = new Date();
  const days = DURATIONS[subscription.plan as PlanId] ?? 30;
  const endsAt = addDuration(startsAt, days);

  const updateSubscription = prisma.subscription.update({
    where: { id: subscription.id },
    data: {
      status: "ACTIVE",
      provider: "MPESA",
      reference: options.reference,
      startsAt,
      endsAt,
    },
  });

  const grantVerifiedBadge =
    subscription.plan === "VERIFIED_BADGE" && subscription.user.landlordProfile
      ? prisma.landlordProfile.update({
          where: { id: subscription.user.landlordProfile.id },
          data: { verified: true, verifiedAt: startsAt },
        })
      : null;

  const grantFeatured =
    subscription.plan === "FEATURED_LISTING" && options.featuredPropertyId
      ? prisma.property.update({
          where: { id: options.featuredPropertyId },
          data: { featured: true, featuredUntil: endsAt },
        })
      : null;

  await prisma.$transaction(
    [updateSubscription, grantVerifiedBadge, grantFeatured].filter(
      (op): op is NonNullable<typeof updateSubscription> => op !== null,
    ),
  );

  await prisma.notification.create({
    data: {
      userId: subscription.userId,
      type: "SYSTEM",
      title: "Payment received",
      body: `Your ${subscription.plan.replaceAll("_", " ").toLowerCase()} plan is active until ${endsAt.toDateString()}.`,
      link: "/landlord/plans",
    },
  });

  return prisma.subscription.findUnique({ where: { id: subscription.id } });
}
