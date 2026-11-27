"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { fieldErrors } from "@/lib/validators";
import { rateLimitByIp, clientIp } from "@/lib/rate-limit";
import { deliverEmail } from "@/server/email";
import { audit } from "@/lib/notify";
import type { ActionState } from "@/lib/action-state";

const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  topic: z.enum(["General", "Report", "Landlord", "Safety", "Media"]).optional().or(z.literal("")),
  body: z.string().trim().min(10, "Tell us a bit more (at least 10 characters)").max(2000),
});

export async function submitContactAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limit = await rateLimitByIp("contact:submit", 5, 15 * 60 * 1000);
  if (!limit.success) {
    return {
      status: "error",
      message: "Too many messages from your network. Please wait a few minutes.",
    };
  }

  const parsed = contactMessageSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    topic: formData.get("topic") ?? "",
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const { name, email, phone, topic, body } = parsed.data;
  const topicValue = topic && topic.length > 0 ? topic : null;

  try {
    const ip = await clientIp().catch(() => null);

    await prisma.contactMessage.create({
      data: { name, email, phone: phone || null, topic: topicValue, body, ip },
    });

    await audit({
      action: "SUPPORT_MESSAGE",
      targetType: "ContactMessage",
      meta: { name, email, topic: topicValue },
    });

    // When email is configured, forward to the team inbox; never blocks the form.
    if (process.env.RESEND_API_KEY) {
      const adminInbox = process.env.CONTACT_TO ?? "support@rentlink.co.ke";
      await deliverEmail({
        to: adminInbox,
        subject: `[RentLink] ${topicValue ?? "General"} — ${name}`,
        text: `${name} (${email}${phone ? `, ${phone}` : ""}) wrote:\n\n${body}`,
      });
    }

    return {
      status: "success",
      message: "Message received — we usually reply within one working day.",
    };
  } catch (error) {
    console.error("contact submit failed", error);
    return { status: "error", message: "Something went wrong sending your message. Please try again." };
  }
}

/** Admin: mark a contact message as replied / archived (or reopen). */
export async function setContactStatusAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  if (user.role !== "ADMIN") return;

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["NEW", "REPLIED", "ARCHIVED"].includes(status)) return;

  await prisma.contactMessage.updateMany({
    where: { id },
    data: { status, replyTo: user.email },
  });
  await audit({
    actorId: user.id,
    action: "CONTACT_MESSAGE_STATUS",
    targetType: "ContactMessage",
    targetId: id,
    meta: { status },
  });
  revalidatePath("/admin/inbox");
}
