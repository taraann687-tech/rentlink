"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { formatKes } from "@/lib/utils";
import { isMpesaConfigured, expressStkPush, normaliseKenyanPhone } from "@/server/payments/mpesa";
import { createPendingSubscription } from "@/server/payments/subscriptions";
import { audit } from "@/lib/notify";
import type { ActionState } from "@/lib/action-state";

const PLAN_IDS = SUBSCRIPTION_PLANS.map((plan) => plan.id);

const checkoutSchema = z.object({
  plan: z.enum(PLAN_IDS as [string, ...string[]]),
  propertyId: z.string().optional().or(z.literal("")),
});

/**
 * Start a subscription purchase with M-Pesa (Daraja STK push).
 *
 * - Creates a PENDING Subscription row, fires the STK push, records the Daraja
 *   CheckoutRequestID, and returns a message telling the landlord to accept the
 *   prompt on their phone.
 * - The Safaricom callback (/api/payments/mpesa/callback) activates the plan
 *   and grants the entitlement (featured placement / verified badge).
 * - When credentials are not configured the action returns a clear error; the
 *   plans page shows the "request early access" fallback instead of this form.
 */
export async function checkoutPlanAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireRole("LANDLORD", "ADMIN");

  const tillNumber = process.env.MPESA_TILL;
  if (!isMpesaConfigured() && !tillNumber) {
    return {
      status: "error",
      message: "Payments aren't enabled yet. Contact landlords@rentlink.co.ke for early access.",
    };
  }

  const throttle = rateLimit(`checkout:${user.id}`, 4, 60 * 60 * 1000);
  if (!throttle.success) {
    return { status: "error", message: "Too many payment attempts. Please try again later." };
  }

  const parsed = checkoutSchema.safeParse({
    plan: formData.get("plan"),
    propertyId: formData.get("propertyId") ?? "",
  });
  if (!parsed.success) {
    return { status: "error", message: "Choose a valid plan." };
  }

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === parsed.data.plan);
  if (!plan) return { status: "error", message: "Unknown plan." };

  const phone = user.phone ? normaliseKenyanPhone(user.phone) : null;
  if (!phone) {
    return {
      status: "error",
      message: "Add a valid Kenyan phone number to your account before paying.",
    };
  }

  let featuredPropertyId: string | undefined;
  if (plan.id === "FEATURED_LISTING") {
    const propertyId = parsed.data.propertyId || "";
    const owned = await prisma.property.findFirst({
      where: { id: propertyId, landlordId: user.id, deletedAt: null },
      select: { id: true, title: true },
    });
    if (!owned) {
      return { status: "error", message: "Choose one of your listings to feature." };
    }
    featuredPropertyId = owned.id;
  }

  // Record intent before money moves.
  const subscription = await createPendingSubscription(user.id, plan.id as never);
  if (featuredPropertyId) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { reference: `feature:${featuredPropertyId}` },
    });
  }

  const push = await expressStkPush({
    phone,
    amount: plan.price,
    reference: `RLK${subscription.id.slice(-6).toUpperCase()}`,
    description: `RentLink ${plan.name}`,
  });

  // No Daraja credentials? Fall back to Till/Paybill manual payment.
  if (!isMpesaConfigured() || !push.ok) {
    if (!tillNumber) {
      await prisma.subscription.delete({ where: { id: subscription.id } }).catch(() => {});
      return {
        status: "error",
        message: "Could not reach M-Pesa. Check the number and try again.",
      };
    }
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { provider: "MANUAL" },
    });
    await audit({
      actorId: user.id,
      action: "SUBSCRIPTION_CHECKOUT_MANUAL",
      targetType: "Subscription",
      targetId: subscription.id,
      meta: { plan: plan.id, amount: plan.price, featuredPropertyId },
    });
    return {
      status: "success",
      message: `Pay ${formatKes(plan.price)} to Till ${tillNumber}, then tell us you've paid — we activate it right away.`,
    };
  }

  await prisma.subscription.update({
    where: { id: subscription.id },
    data: { checkoutRequestId: push.checkoutRequestId },
  });

  await audit({
    actorId: user.id,
    action: "SUBSCRIPTION_CHECKOUT",
    targetType: "Subscription",
    targetId: subscription.id,
    meta: { plan: plan.id, amount: plan.price, featuredPropertyId },
  });

  revalidatePath("/landlord/plans");
  return {
    status: "success",
    message: `Check your phone (${phone}) and enter your M-Pesa PIN to pay KSh ${plan.price.toLocaleString()}.`,
  };
}
