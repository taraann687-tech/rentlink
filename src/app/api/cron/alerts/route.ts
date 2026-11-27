/**
 * Saved-search alerts. Scans each tenant's saved searches for listings that were
 * approved/published since the last scan and notifies them (in-app, plus email
 * once RESEND_API_KEY is configured).
 *
 * Trigger: Vercel Cron or any scheduler hitting
 *   GET /api/cron/alerts?token=<CRON_SECRET>
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSearchParams, buildPropertyWhere } from "@/lib/queries";
import { notifyAndEmail } from "@/server/email";

export async function GET(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  const token = request.nextUrl.searchParams.get("token");
  if (!expected || token !== expected) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const saved = await prisma.savedSearch.findMany({ include: { user: { select: { id: true, email: true, status: true } } } });

  let totalMatches = 0;
  const summaries: Array<{ userId: string; count: number; towns: string[] }> = [];

  for (const search of saved) {
    if (search.user.status !== "ACTIVE") continue;
    let filters: Record<string, string | string[] | undefined> = {};
    try {
      filters = JSON.parse(search.filters);
    } catch {
      continue;
    }

    const since = search.lastNotifiedAt ?? dayAgo;
    const parsed = parseSearchParams(filters);
    const where = {
      ...buildPropertyWhere(parsed),
      createdAt: { gte: since },
    };

    const matches = await prisma.property.findMany({
      where,
      select: { id: true, title: true, town: true, slug: true, rent: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    if (matches.length === 0) continue;

    totalMatches += matches.length;
    summaries.push({ userId: search.user.id, count: matches.length, towns: [...new Set(matches.map((m) => m.town))] });

    const titles = matches.map((m) => `• ${m.title} — KSh ${m.rent.toLocaleString()}/mo\n  ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/properties/${m.slug}`).join("\n");

    await notifyAndEmail({
      userId: search.user.id,
      subject: `${matches.length} new ${matches.length === 1 ? "property" : "properties"} match your saved search`,
      text: `New listings matching your saved search${search.name ? ` (“${search.name}”)` : ""}:\n\n${titles}\n\nArrange a viewing and verify the landlord before paying anything.`,
      notification: {
        type: "SYSTEM",
        title: `${matches.length} new ${matches.length === 1 ? "match" : "matches"} for your saved search`,
        body: matches.map((m) => m.title).join(", ").slice(0, 200),
        link: "/properties?" + new URLSearchParams(
          Object.entries(filters).filter(([, v]) => v != null).flatMap(([k, v]) =>
            Array.isArray(v) ? v.map((x) => [k, x]) : [[k, String(v)]]),
        ).toString(),
      },
    });

    await prisma.savedSearch.update({
      where: { id: search.id },
      data: { lastNotifiedAt: now },
    });
  }

  return NextResponse.json({ ok: true, totalMatches, perUser: summaries });
}
