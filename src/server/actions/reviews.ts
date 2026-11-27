"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { fieldErrors } from "@/lib/validators";
import { audit } from "@/lib/notify";
import type { ActionState } from "@/lib/action-state";

const reviewSchema = z.object({
  landlordId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Pick a rating between 1 and 5").max(5),
  title: z.string().trim().max(80).optional().or(z.literal("")),
  body: z.string().trim().min(10, "Tell other tenants a bit more (at least 10 characters)").max(1000),
});

/**
 * Tenants can review a landlord once, after having actually corresponded with
 * them (a conversation on one of their listings) — which keeps reviews
 * trustworthy without anyone being able to spam.
 */
export async function addReviewAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (user.role === "ADMIN" || user.role === "LANDLORD") {
    return { status: "error", message: "Only tenants can write reviews." };
  }

  const parsed = reviewSchema.safeParse({
    landlordId: formData.get("landlordId"),
    rating: formData.get("rating"),
    title: formData.get("title") ?? "",
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the review details.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const throttle = rateLimit(`review:${user.id}`, 3, 60 * 60 * 1000);
  if (!throttle.success) {
    return { status: "error", message: "You have written several reviews recently. Please wait." };
  }

  if (parsed.data.landlordId === user.id) {
    return { status: "error", message: "You cannot review yourself." };
  }

  const landlord = await prisma.user.findFirst({
    where: { id: parsed.data.landlordId, role: "LANDLORD" },
    select: { id: true, name: true },
  });
  if (!landlord) return { status: "error", message: "Landlord not found." };

  // Must have actually corresponded with this landlord.
  const interaction = await prisma.conversation.findFirst({
    where: { landlordId: landlord.id, tenantId: user.id },
    select: { id: true },
  });
  if (!interaction) {
    return {
      status: "error",
      message: "You can review a landlord after messaging them about a property.",
    };
  }

  const existing = await prisma.review.findUnique({
    where: { landlordId_reviewerId: { landlordId: landlord.id, reviewerId: user.id } },
    select: { id: true },
  });
  if (existing) {
    return { status: "error", message: "You have already reviewed this landlord." };
  }

  await prisma.review.create({
    data: {
      landlordId: landlord.id,
      reviewerId: user.id,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body,
    },
  });

  await audit({
    actorId: user.id,
    action: "REVIEW_CREATED",
    targetType: "Review",
    meta: { landlordId: landlord.id, rating: parsed.data.rating },
  });

  revalidatePath(`/landlords/${landlord.id}`);
  revalidatePath(`/properties/${parsed.data.landlordId}`);
  return { status: "success", message: `Thank you — your review of ${landlord.name.split(" ")[0]} is live.` };
}

/** Landlord: reply publicly to a review left about them. */
export async function replyToReviewAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  if (user.role !== "LANDLORD" && user.role !== "ADMIN") return;

  const reviewId = String(formData.get("reviewId") ?? "");
  const reply = String(formData.get("reply") ?? "").trim().slice(0, 600);
  if (!reviewId || reply.length < 2) return;

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, landlordId: true, reviewerId: true },
  });
  if (!review) return;
  if (review.landlordId !== user.id && user.role !== "ADMIN") return;

  await prisma.review.update({
    where: { id: reviewId },
    data: { reply, repliedAt: new Date() },
  });

  await audit({
    actorId: user.id,
    action: "REVIEW_REPLIED",
    targetType: "Review",
    targetId: reviewId,
  });

  revalidatePath("/landlord/reviews");
  revalidatePath(`/landlords/${review.landlordId}`);
}
