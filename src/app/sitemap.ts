import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { GUIDES } from "@/lib/guides";
import { TOWN_SEO } from "@/lib/towns-seo";

// Never query the database during `next build` — the build's parallel
// prerenders would exhaust the pooler's connection limit.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

  const staticRoutes = ["", "/properties", "/for-landlords", "/guides", "/about", "/contact", "/privacy", "/terms"].map(
    (route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "/properties" ? ("hourly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : route === "/properties" ? 0.9 : 0.5,
    }),
  );

  const guides = GUIDES.map((guide) => ({
    url: `${base}/guides/${guide.slug}`,
    lastModified: new Date(guide.updated),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const towns = TOWN_SEO.map((town) => ({
    url: `${base}/rent/${town.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const listings = await prisma.property.findMany({
    where: { deletedAt: null, listingStatus: "APPROVED" },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
    take: 5000,
  });

  return [
    ...staticRoutes,
    ...guides,
    ...towns,
    ...listings.map((listing) => ({
      url: `${base}/properties/${listing.slug}`,
      lastModified: listing.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
