"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { fieldErrors, messageSchema, replySchema } from "@/lib/validators";
import { notifyAndEmail } from "@/server/email";
import type { ActionState } from "@/lib/action-state";

export async function startConversationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = messageSchema.safeParse({
    propertyId: formData.get("propertyId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Write a short message before sending.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const throttle = rateLimit(`message:${user.id}`, 20, 10 * 60 * 1000);
  if (!throttle.success) {
    return { status: "error", message: "You are sending messages too quickly. Please slow down." };
  }

  const property = await prisma.property.findFirst({
    where: { id: parsed.data.propertyId, deletedAt: null, listingStatus: "APPROVED" },
    select: { id: true, title: true, landlordId: true },
  });
  if (!property) {
    return { status: "error", message: "This property is no longer available." };
  }
  if (property.landlordId === user.id) {
    return { status: "error", message: "You cannot message yourself about your own listing." };
  }

  const conversation = await prisma.conversation.upsert({
    where: {
      tenantId_propertyId: { tenantId: user.id, propertyId: property.id },
    },
    update: { lastMessageAt: new Date() },
    create: {
      propertyId: property.id,
      tenantId: user.id,
      landlordId: property.landlordId,
    },
    select: { id: true },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: user.id,
      body: parsed.data.body,
    },
  });

  await notifyAndEmail({
    userId: property.landlordId,
    subject: `New inquiry about "${property.title}" from ${user.name}`,
    text: `${user.name} sent an inquiry about your listing "${property.title}".\n\n“${parsed.data.body}”\n\nOpen the inquiry in your dashboard to reply: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/landlord/messages/${conversation.id}`,
    notification: {
      type: "MESSAGE",
      title: `New inquiry from ${user.name}`,
      body: property.title,
      link: `/landlord/messages/${conversation.id}`,
    },
  });

  revalidatePath("/landlord/messages");
  revalidatePath("/dashboard/messages");
  redirect(`/dashboard/messages/${conversation.id}`);
}

export async function replyAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const conversationId = String(formData.get("conversationId") ?? "");

  const parsed = replySchema.safeParse({
    conversationId,
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Write a message first.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const throttle = rateLimit(`message:${user.id}`, 30, 5 * 60 * 1000);
  if (!throttle.success) {
    return { status: "error", message: "You are sending messages too quickly. Please wait a moment." };
  }

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ tenantId: user.id }, { landlordId: user.id }],
    },
    select: { id: true, tenantId: true, landlordId: true, propertyId: true },
  });

  // Return a generic error so non-participants cannot confirm a thread exists.
  if (!conversation) {
    return { status: "error", message: "Conversation not found." };
  }

  const recipientId =
    conversation.tenantId === user.id ? conversation.landlordId : conversation.tenantId;

  await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: user.id,
        body: parsed.data.body,
      },
    }),
    prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    }),
  ]);

  const recipientPath =
    recipientId === conversation.landlordId ? "/landlord/messages" : "/dashboard/messages";

  await notifyAndEmail({
    userId: recipientId,
    subject: `New message from ${user.name} on RentLink`,
    text: `${user.name} replied: “${parsed.data.body}”\n\nOpen the conversation: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${recipientPath}/${conversation.id}`,
    notification: {
      type: "MESSAGE",
      title: `New message from ${user.name}`,
      link: `${recipientPath}/${conversation.id}`,
    },
  });

  revalidatePath(`/dashboard/messages/${conversation.id}`);
  revalidatePath(`/landlord/messages/${conversation.id}`);

  return { status: "success", message: "Message sent." };
}
