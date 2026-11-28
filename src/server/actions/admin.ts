"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { audit, notify } from "@/lib/notify";
import { notifyAndEmail } from "@/server/email";
import { slugify } from "@/lib/utils";

const REVALIDATE = ["/admin", "/admin/listings", "/admin/users", "/admin/reports", "/properties"];

async function refresh() {
  for (const path of REVALIDATE) revalidatePath(path);
}

export async function adminListingAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const propertyId = String(formData.get("propertyId") ?? "");
  const action = String(formData.get("action") ?? "");
  const reason = String(formData.get("reason") ?? "").slice(0, 300);

  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true, title: true, landlordId: true, listingStatus: true },
  });
  if (!property) return;

  switch (action) {
    case "approve": {
      await prisma.property.update({
        where: { id: propertyId },
        data: { listingStatus: "APPROVED", rejectionReason: null },
      });
      await notifyAndEmail({
        userId: property.landlordId,
        subject: `Your listing is live: ${property.title}`,
        text: `Great news — your listing "${property.title}" has been approved and is now visible to tenants.\n\nView it: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/properties/${propertyId}`,
        notification: {
          type: "LISTING",
          title: "Your listing is live",
          body: property.title,
          link: `/properties/${propertyId}`,
        },
      });
      break;
    }
    case "reject": {
      await prisma.property.update({
        where: { id: propertyId },
        data: { listingStatus: "REJECTED", rejectionReason: reason || "Does not meet listing guidelines" },
      });
      await notifyAndEmail({
        userId: property.landlordId,
        subject: `Your listing needs changes: ${property.title}`,
        text: `Your listing "${property.title}" was not approved.\n\nReason: ${reason || "Please review the listing guidelines and resubmit."}\n\nEdit and resubmit: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/landlord/properties/${propertyId}/edit`,
        notification: {
          type: "LISTING",
          title: "Your listing needs changes",
          body: reason || "Please review the listing guidelines and resubmit.",
          link: `/landlord/properties/${propertyId}/edit`,
        },
      });
      break;
    }
    case "remove": {
      await prisma.property.update({
        where: { id: propertyId },
        data: {
          deletedAt: new Date(),
          status: "UNAVAILABLE",
          listingStatus: "REJECTED",
          rejectionReason: reason || "Removed by moderation",
        },
      });
      await notifyAndEmail({
        userId: property.landlordId,
        subject: `Your listing was removed: ${property.title}`,
        text: `Your listing "${property.title}" was removed by our moderation team.\n\nReason: ${reason || "The listing was removed for violating our guidelines."}`,
        notification: {
          type: "LISTING",
          title: "Your listing was removed",
          body: reason || "The listing was removed for violating our guidelines.",
          link: "/landlord/listings",
        },
      });
      break;
    }
    case "feature": {
      await prisma.property.update({
        where: { id: propertyId },
        data: {
          featured: true,
          featuredUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
      break;
    }
    case "unfeature": {
      await prisma.property.update({
        where: { id: propertyId },
        data: { featured: false, featuredUntil: null },
      });
      break;
    }
    default:
      return;
  }

  await audit({
    actorId: admin.id,
    action: `LISTING_${action.toUpperCase()}`,
    targetType: "Property",
    targetId: propertyId,
    meta: reason ? { reason } : undefined,
  });

  await refresh();
}

export async function adminUserAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const userId = String(formData.get("userId") ?? "");
  const action = String(formData.get("action") ?? "");

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, role: true },
  });
  if (!target) return;
  if (target.id === admin.id && ["suspend", "make_admin"].includes(action)) return;

  switch (action) {
    case "suspend":
      await prisma.user.update({ where: { id: userId }, data: { status: "SUSPENDED" } });
      await prisma.session.deleteMany({ where: { userId } });
      await notify(userId, {
        type: "SYSTEM",
        title: "Your account has been suspended",
        body: "Contact support@rentlink.co.ke if you believe this is a mistake.",
      });
      break;
    case "activate":
      await prisma.user.update({ where: { id: userId }, data: { status: "ACTIVE" } });
      await notify(userId, {
        type: "SYSTEM",
        title: "Your account is active again",
        body: "Welcome back to RentLink Kenya.",
      });
      break;
    case "verify_landlord": {
      await prisma.landlordProfile.upsert({
        where: { userId },
        create: { userId, verified: true, verifiedAt: new Date() },
        update: { verified: true, verifiedAt: new Date() },
      });
      await prisma.verificationRequest.create({
        data: {
          landlordId: userId,
          status: "APPROVED",
          reviewNote: "Verified by administrator",
          reviewedAt: new Date(),
        },
      });
      await notifyAndEmail({
        userId,
        subject: "You are now a verified landlord on RentLink",
        text: "Congratulations — your landlord account has been verified. Your listings now carry the verified badge, which builds tenant trust and increases inquiries.",
        notification: {
          type: "VERIFICATION",
          title: "You are a verified landlord",
          body: "Your listings now show the verified badge.",
          link: "/landlord",
        },
      });
      break;
    }
    case "unverify_landlord":
      await prisma.landlordProfile.updateMany({
        where: { userId },
        data: { verified: false, verifiedAt: null },
      });
      break;
    default:
      return;
  }

  await audit({
    actorId: admin.id,
    action: `USER_${action.toUpperCase()}`,
    targetType: "User",
    targetId: userId,
  });

  await refresh();
  revalidatePath("/admin/users");
}

/**
 * Admin: confirm a manual (Till / Paybill) payment and activate the plan.
 * This is the Daraja-free revenue path — landlord pays your Till, quotes the
 * M-Pesa reference, you confirm here, the entitlement activates.
 */
export async function adminConfirmSubscriptionAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const note = String(formData.get("note") ?? "").slice(0, 300);
  if (!subscriptionId) return;

  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    select: { id: true, status: true, reference: true },
  });
  if (!subscription || subscription.status !== "PENDING") return;

  const { activateSubscription } = await import("@/server/payments/subscriptions");

  // Featured-listing purchases carry the property id in the reference.
  const featuredPropertyId = subscription.reference?.startsWith("feature:")
    ? subscription.reference.slice("feature:".length)
    : undefined;

  await activateSubscription({
    subscriptionId: subscription.id,
    reference: `manual:${note || "confirmed"}:${admin.email}`,
    featuredPropertyId,
  });

  await audit({
    actorId: admin.id,
    action: "SUBSCRIPTION_CONFIRMED_MANUAL",
    targetType: "Subscription",
    targetId: subscriptionId,
    meta: { note },
  });

  revalidatePath("/admin/revenue");
  revalidatePath("/landlord/plans");
}

/** Admin: drop a pending subscription (payment never arrived). */
export async function adminCancelSubscriptionAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  if (!subscriptionId) return;

  const updated = await prisma.subscription.updateMany({
    where: { id: subscriptionId, status: "PENDING" },
    data: { status: "CANCELLED", reference: "cancelled-by-admin" },
  });
  if (updated.count > 0) {
    await audit({
      actorId: admin.id,
      action: "SUBSCRIPTION_CANCELLED",
      targetType: "Subscription",
      targetId: subscriptionId,
    });
  }
  revalidatePath("/admin/revenue");
}

/** Admin: approve or reject a landlord verification request. */
export async function adminVerificationAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const id = String(formData.get("verificationId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").slice(0, 400);
  if (!["approve", "reject"].includes(decision)) return;

  const request = await prisma.verificationRequest.findUnique({
    where: { id },
    include: { landlord: { select: { id: true, name: true } } },
  });
  if (!request || request.status !== "PENDING") return;

  if (decision === "approve") {
    await prisma.$transaction([
      prisma.verificationRequest.update({
        where: { id },
        data: {
          status: "APPROVED",
          reviewNote: note || "Verified by administrator",
          reviewedAt: new Date(),
        },
      }),
      prisma.landlordProfile.upsert({
        where: { userId: request.landlordId },
        create: { userId: request.landlordId, verified: true, verifiedAt: new Date() },
        update: { verified: true, verifiedAt: new Date() },
      }),
    ]);
    await notifyAndEmail({
      userId: request.landlordId,
      subject: "You are now a verified landlord on RentLink",
      text: "Your identity documents were reviewed and approved. Your listings now carry the verified badge.",
      notification: {
        type: "VERIFICATION",
        title: "You are a verified landlord",
        body: "Your documents were approved.",
        link: "/landlord",
      },
    });
  } else {
    await prisma.verificationRequest.update({
      where: { id },
      data: {
        status: "REJECTED",
        reviewNote: note || "Documents could not be verified",
        reviewedAt: new Date(),
      },
    });
    await notifyAndEmail({
      userId: request.landlordId,
      subject: "Your verification request needs attention",
      text: `We could not verify your documents.${note ? `\n\nReason: ${note}` : ""}\n\nYou can submit a new request from your account page.`,
      notification: {
        type: "VERIFICATION",
        title: "Verification not approved",
        body: note || "Please resubmit with clearer documents.",
        link: "/account",
      },
    });
  }

  await audit({
    actorId: admin.id,
    action: `VERIFICATION_${decision.toUpperCase()}`,
    targetType: "VerificationRequest",
    targetId: id,
    meta: { landlordId: request.landlordId },
  });

  await refresh();
  revalidatePath("/admin/verifications");
}

export async function adminReportAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const reportId = String(formData.get("reportId") ?? "");
  const action = String(formData.get("action") ?? "");
  const note = String(formData.get("note") ?? "").slice(0, 500);

  const status =
    action === "reviewing" ? "REVIEWING" : action === "resolve" ? "RESOLVED" : action === "dismiss" ? "DISMISSED" : null;
  if (!status) return;

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    select: { id: true, reporterId: true, propertyId: true },
  });
  if (!report) return;

  await prisma.report.update({
    where: { id: reportId },
    data: {
      status,
      resolutionNote: note || null,
      resolvedById: status === "REVIEWING" ? null : admin.id,
    },
  });

  if (status !== "REVIEWING") {
    await notify(report.reporterId, {
      type: "SYSTEM",
      title: "We reviewed your report",
      body: note || "Thank you for helping keep RentLink safe.",
    });
  }

  await audit({
    actorId: admin.id,
    action: `REPORT_${status}`,
    targetType: "Report",
    targetId: reportId,
    meta: note ? { note } : undefined,
  });

  await refresh();
  revalidatePath("/admin/reports");
}

export async function adminCategoryAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const mode = String(formData.get("mode") ?? "update");

  if (mode === "create") {
    const name = String(formData.get("name") ?? "").trim().slice(0, 60);
    if (name.length < 3) return;
    const slug = slugify(name).toUpperCase().replace(/-/g, "_");
    const exists = await prisma.category.findUnique({ where: { slug } });
    if (exists) return;
    await prisma.category.create({
      data: {
        slug,
        name,
        description: String(formData.get("description") ?? "").slice(0, 300) || null,
        sortOrder: 99,
      },
    });
  } else {
    const id = String(formData.get("categoryId") ?? "");
    const name = String(formData.get("name") ?? "").trim().slice(0, 60);
    const description = String(formData.get("description") ?? "").slice(0, 300);
    const active = formData.get("active") === "on";
    if (!id) return;
    await prisma.category.update({
      where: { id },
      data: { name, description: description || null, active },
    });
  }

  await audit({
    actorId: admin.id,
    action: mode === "create" ? "CATEGORY_CREATED" : "CATEGORY_UPDATED",
    targetType: "Category",
  });

  revalidatePath("/admin/categories");
  revalidatePath("/landlord/properties/new");
}
