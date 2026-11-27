/**
 * M-Pesa Daraja STK-push result webhook (Callback → CheckoutRequestID →
 * subscription activation). No-op while credentials are missing, so it is
 * safe to deploy before payment configuration.
 *
 * Configure this URL in Daraja as MPESA_CALLBACK_URL (https only), e.g.
 *   https://your-domain.co.ke/api/payments/mpesa/callback
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMpesaConfigured } from "@/server/payments/mpesa";
import { activateSubscription } from "@/server/payments/subscriptions";

export async function POST(request: NextRequest) {
  if (!isMpesaConfigured()) {
    return NextResponse.json(
      { ResultCode: 0, message: "M-Pesa integration is not configured yet." },
      { status: 503 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "Malformed callback body." }, { status: 400 });
  }

  // Daraja posts { Body: { stkCallback: { MerchantRequestID, CheckoutRequestID, ResultCode, CallbackMetadata } } }
  const callback =
    (payload as { Body?: { stkCallback?: { CheckoutRequestID?: string; ResultCode?: number } } })?.Body
      ?.stkCallback;
  if (!callback?.CheckoutRequestID) {
    return NextResponse.json({ message: "Missing stkCallback payload." }, { status: 400 });
  }

  const metadata = callback as {
    CheckoutRequestID?: string;
    ResultCode?: number;
    ResultDesc?: string;
    CallbackMetadata?: { Item?: Array<{ Name: string; Value?: unknown }> };
  };
  const findItem = (name: string) =>
    metadata.CallbackMetadata?.Item?.find((item) => item.Name === name)?.Value;

  // The future checkout server action stores the subscription's Daraja
  // CheckoutRequestID on the Subscription row when it initiates STK push.
  const subscription = await prisma.subscription.findFirst({
    where: { checkoutRequestId: metadata.CheckoutRequestID },
  });

  if (!subscription) {
    // Unknown checkout — acknowledge so Daraja does not retry forever.
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Unknown checkout" });
  }

  if (metadata.ResultCode === 0) {
    const receipt =
      (findItem("MpesaReceiptNumber") as string | undefined) ??
      metadata.ResultDesc ??
      "MPESA-STK";
    // Featured-listing purchases carry the property id in the reference.
    const featuredPropertyId = subscription.reference?.startsWith("feature:")
      ? subscription.reference.slice("feature:".length)
      : undefined;
    await activateSubscription({
      subscriptionId: subscription.id,
      reference: receipt,
      featuredPropertyId,
    });
  } else {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "EXPIRED", reference: metadata.ResultDesc ?? "PAYMENT_FAILED" },
    });
  }

  // Always acknowledge success to Daraja once processed.
  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}

export const runtime = "nodejs";
