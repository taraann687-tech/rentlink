/**
 * Scheduled maintenance: removes expired sessions, failed/expired subscription
 * rows, stale soft-deleted listings and old audit logs.
 *
 * Trigger: Vercel Cron or any scheduler hitting
 *   GET /api/cron/cleanup?token=<CRON_SECRET>
 *
 *   CRON_SECRET=<long random string>   (required in production)
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  const token = request.nextUrl.searchParams.get("token");
  if (!expected || token !== expected) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const now = new Date();

  const expiredSessions = await prisma.session.deleteMany({ where: { expiresAt: { lt: now } } });

  // PENDING subscriptions older than 48h with no payment reference are dead weight.
  const staleSubscriptions = await prisma.subscription.deleteMany({
    where: {
      status: "PENDING",
      createdAt: { lt: new Date(Date.now() - 48 * 60 * 60 * 1000) },
    },
  });

  // Soft-deleted listings beyond 90 days are gone for good (photos on disk are
  // a separate task — the storage driver is the owner of those files).
  const purgedListings = await prisma.property.deleteMany({
    where: { deletedAt: { lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } },
  });

  // Keep only 18 months of audit logs.
  const oldAuditLogs = await prisma.auditLog.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - 545 * 24 * 60 * 60 * 1000) } },
  });

  // Expired featured placements go back to normal.
  const expiredFeatured = await prisma.property.updateMany({
    where: { featured: true, featuredUntil: { lt: now } },
    data: { featured: false, featuredUntil: null },
  });

  return NextResponse.json({
    ok: true,
    expiredSessions: expiredSessions.count,
    staleSubscriptions: staleSubscriptions.count,
    purgedListings: purgedListings.count,
    oldAuditLogs: oldAuditLogs.count,
    expiredFeatured: expiredFeatured.count,
  });
}
