import "server-only";

import prisma from "@/lib/prisma";
import { getLandlordResponseStats, type ResponseStats } from "@/lib/landlord-stats";

export type Reputation = {
  /** 0–100 composite, null when there is essentially no signal yet. */
  score: number | null;
  label: string;
  factors: Array<{ label: string; earned: number; max: number }>;
};

function responsePoints(stats: ResponseStats): { earned: number; max: number } {
  if (!stats.medianMinutes) return { earned: 0, max: 20 };
  if (stats.medianMinutes < 60) return { earned: 20, max: 20 };
  if (stats.medianMinutes < 60 * 6) return { earned: 15, max: 20 };
  if (stats.medianMinutes < 60 * 24) return { earned: 10, max: 20 };
  if (stats.medianMinutes < 60 * 24 * 3) return { earned: 5, max: 20 };
  return { earned: 0, max: 20 };
}

function reviewPoints(avg: number | null, count: number): { earned: number; max: number } {
  if (count >= 3 && avg !== null && avg >= 4) return { earned: 25, max: 25 };
  if (avg !== null && avg >= 4) return { earned: 15, max: 25 };
  if (avg !== null && avg >= 3) return { earned: 10, max: 25 };
  if (count > 0) return { earned: 5, max: 25 };
  return { earned: 0, max: 25 };
}

/**
 * Composite landlord trust score — transparent, data-backed, and hard to game
 * because every component comes from behaviour that is already on the platform.
 */
export async function getLandlordReputation(landlordId: string): Promise<Reputation> {
  const [response, profile, reviewAgg, openReports, activeListings] = await Promise.all([
    getLandlordResponseStats(landlordId),
    prisma.landlordProfile.findUnique({
      where: { userId: landlordId },
      select: { verified: true },
    }),
    prisma.review.aggregate({
      where: { landlordId },
      _avg: { rating: true },
      _count: { _all: true },
    }),
    prisma.report.count({
      where: {
        property: { landlordId },
        status: { in: ["OPEN", "REVIEWING", "RESOLVED"] },
      },
    }),
    prisma.property.count({
      where: { landlordId, deletedAt: null, listingStatus: "APPROVED" },
    }),
  ]);

  const factors: Reputation["factors"] = [
    { label: "Verified identity", earned: profile?.verified ? 25 : 0, max: 25 },
    { label: "Response speed", ...responsePoints(response) },
    { label: "Tenant reviews", ...reviewPoints(reviewAgg._avg.rating, reviewAgg._count._all) },
    { label: "Clean report history", earned: openReports === 0 ? 20 : openReports === 1 ? 10 : 5, max: 20 },
    { label: "Active listings", earned: activeListings > 0 ? 10 : 0, max: 10 },
  ];

  const total = factors.reduce((sum, factor) => sum + factor.earned, 0);
  const hasSignal =
    Boolean(profile?.verified) ||
    response.replies >= 2 ||
    reviewAgg._count._all > 0 ||
    activeListings > 0;

  if (!hasSignal) return { score: null, label: "New landlord", factors };

  const score = Math.min(100, total);
  const label = score >= 80 ? "Highly trusted" : score >= 55 ? "Trusted" : score >= 30 ? "Needs attention" : "Low trust";

  return { score, label, factors };
}
