import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, ShieldCheck, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/property-card";
import { EmptyState } from "@/components/empty-state";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getFavoriteIds } from "@/lib/queries";
import { propertyCardInclude } from "@/lib/types";
import { TOWN_SEO, type TownSeo } from "@/lib/towns-seo";
import { PROPERTY_TYPES, propertyTypeLabel } from "@/lib/constants";
import { formatKes } from "@/lib/utils";

type Props = { params: Promise<{ town: string }> };

// Rendered on demand: these pages query live listings.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { town: slug } = await params;
  const town = TOWN_SEO.find((t) => t.slug === slug.toLowerCase());
  if (!town) return { title: "Location not found" };
  return {
    title: `Houses for rent in ${town.name}, ${town.county} — RentLink Kenya`,
    description: `Find available rental houses in ${town.name}: bedsitters, 1-bedroom, 2-bedroom and family homes. ${town.tagline}`,
    alternates: { canonical: `/rent/${town.slug}` },
  };
}

export default async function TownPage({ params }: Props) {
  const { town: slug } = await params;
  const town: TownSeo | undefined = TOWN_SEO.find((t) => t.slug === slug.toLowerCase());
  if (!town) notFound();

  const user = await getCurrentUser();

  const [listings, typeCounts, favoriteIds] = await Promise.all([
    prisma.property.findMany({
      where: {
        town: town.name,
        deletedAt: null,
        listingStatus: "APPROVED",
        status: "AVAILABLE",
      },
      include: propertyCardInclude,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 12,
    }),
    prisma.property.groupBy({
      by: ["propertyType"],
      where: { town: town.name, deletedAt: null, listingStatus: "APPROVED", status: "AVAILABLE" },
      _count: { _all: true },
    }),
    getFavoriteIds(user?.id),
  ]);

  const total = typeCounts.reduce((sum, row) => sum + row._count._all, 0);
  const cheapest = listings.length
    ? Math.min(...listings.map((listing) => listing.rent))
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Houses for rent in ${town.name}`,
    description: town.tagline,
    about: { "@type": "Place", name: town.name, addressRegion: town.county, addressCountry: "KE" },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: total,
      itemListElement: listings.slice(0, 10).map((listing, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/properties/${listing.slug}`,
        name: listing.title,
      })),
    },
  };

  return (
    <div className="bg-canvas">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="border-b border-line bg-white">
        <div className="container-page py-10 sm:py-14">
          <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-[12px] text-slate-400">
            <Link href="/" className="hover:text-brand">Home</Link>
            <span>/</span>
            <Link href="/properties" className="hover:text-brand">Properties</Link>
            <span>/</span>
            <span className="text-slate-600">Rent in {town.name}</span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <Badge tone="brand">
                <MapPin className="size-3" /> {town.county}
              </Badge>
              <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-[40px]">
                Houses for rent in {town.name}
              </h1>
              <p className="mt-3 text-[14.5px] leading-7 text-slate-600">{town.tagline}</p>
              <p className="mt-2 text-[12.5px] text-slate-500">
                <span className="font-semibold text-ink">{total}</span>{" "}
                {total === 1 ? "available listing" : "available listings"}
                {cheapest !== null && (
                  <>
                    {" "}· from <span className="font-semibold text-ink">{formatKes(cheapest)}</span>/month
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link href={`/properties?town=${encodeURIComponent(town.name)}`}>
                  Browse all in {town.name} <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/properties?town=${encodeURIComponent(town.name)}&view=map`}>
                  View on map
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          {/* Listings */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Available now</h2>
              <Link
                href={`/properties?town=${encodeURIComponent(town.name)}`}
                className="text-[12.5px] font-semibold text-brand hover:underline"
              >
                See all {total}
              </Link>
            </div>

            {listings.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={MapPin}
                  title={`No live listings in ${town.name} yet`}
                  description="New homes are added weekly. Save a search and we'll alert you when one matches."
                  action={{ label: "Browse nearby towns", href: "/properties" }}
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {listings.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    favorited={favoriteIds.has(property.id)}
                    isAuthenticated={Boolean(user)}
                  />
                ))}
              </div>
            )}

            {/* Rent bands */}
            <section className="mt-10">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <TrendingUp className="size-4 text-brand" /> Typical rents in {town.name}
              </h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-line bg-canvas text-[11px] uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Unit type</th>
                      <th className="px-4 py-2.5 font-semibold">Typical monthly rent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {town.rentBands.map((band) => (
                      <tr key={band.type}>
                        <td className="px-4 py-2.5 font-medium text-ink">{band.type}</td>
                        <td className="px-4 py-2.5 text-slate-600">{band.range}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Ranges reflect current listing prices in {town.name}; actual rent depends on finishing,
                water supply and distance from the highway.
              </p>
            </section>

            {/* Context */}
            <section className="mt-10">
              <h2 className="font-display text-lg font-bold text-ink">Renting in {town.name}</h2>
              {town.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 30)} className="mt-3 text-[13.5px] leading-7 text-slate-600">
                  {paragraph}
                </p>
              ))}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h2 className="font-display text-sm font-semibold text-ink">Browse by type</h2>
              <ul className="mt-3 space-y-1">
                {PROPERTY_TYPES.filter((type) => type.value !== "COMMERCIAL").map((type) => {
                  const count = typeCounts.find((row) => row.propertyType === type.value)?._count._all ?? 0;
                  return (
                    <li key={type.value}>
                      <Link
                        href={`/properties?town=${encodeURIComponent(town.name)}&type=${type.value}`}
                        className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[12.5px] text-slate-600 transition hover:bg-brand-50 hover:text-brand"
                      >
                        <span>{propertyTypeLabel(type.value)}</span>
                        <span className="text-[11px] text-slate-400">{count}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h2 className="font-display text-sm font-semibold text-ink">Landmarks nearby</h2>
              <ul className="mt-3 space-y-2 text-[12.5px] text-slate-600">
                {town.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-gold-200 bg-gold-50 p-4">
              <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-gold-800">
                <ShieldCheck className="size-4" /> Before you pay
              </p>
              <p className="mt-1 text-[11.5px] leading-5 text-gold-700">
                Always view the property and verify the landlord before paying. No genuine landlord
                asks for a deposit before you have met them.
              </p>
            </div>

            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="font-display text-[14px] font-bold">Landlord in {town.name}?</p>
              <p className="mt-1 text-[11.5px] leading-5 text-white/70">
                List your house free and reach tenants searching in your estate.
              </p>
              <Button asChild size="sm" className="mt-3 w-full bg-gold text-[#3A260B] hover:bg-gold-400">
                <Link href="/register?role=LANDLORD">List your property</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
