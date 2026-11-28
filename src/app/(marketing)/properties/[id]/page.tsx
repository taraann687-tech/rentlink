import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  CalendarClock,
  CheckCircle2,
  Eye,
  Flag,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Waves,
  Zap,
  Car,
  Home,
  Ruler,
  Star,
  Timer,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { ImageGallery } from "@/components/property/image-gallery";
import { InquiryDialog, ReportDialog, ViewingDialog } from "@/components/property/contact-actions";
import { PropertyCard } from "@/components/property-card";
import { PropertyMap } from "@/components/map/property-map";
import { FavoriteButton } from "@/components/favorite-button";
import { ShareListing } from "@/components/property/share-listing";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds, type MapPin as MapPinType } from "@/lib/queries";
import { propertyCardInclude } from "@/lib/types";
import { publicCoords } from "@/lib/geo";
import {
  availabilityLabel,
  propertyTypeLabel,
  townCentre,
} from "@/lib/constants";
import { formatDate, formatKes, timeAgo, whatsappLink } from "@/lib/utils";
import { getLandlordResponseStats } from "@/lib/landlord-stats";
import { getLandlordReputation } from "@/lib/reputation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  // `id` may be either the listing id or its SEO-friendly slug (e.g.
  // /properties/modern-2-bedroom-apartment-kamakis-ruiru).
  const property = await prisma.property.findFirst({
    where: { OR: [{ id }, { slug: id }], deletedAt: null, listingStatus: "APPROVED" },
    select: {
      title: true,
      description: true,
      town: true,
      estate: true,
      rent: true,
      images: { take: 1, select: { url: true } },
    },
  });
  if (!property) return { title: "Property not found" };

  const location = property.estate ? `${property.estate}, ${property.town}` : property.town;
  const description = `${formatKes(property.rent)} per month · ${location}. ${property.description.slice(0, 130)}`;

  return {
    title: `${property.title} — ${formatKes(property.rent)}/month in ${location}`,
    description,
    openGraph: {
      title: property.title,
      description,
      images: property.images[0]?.url ? [{ url: property.images[0].url }] : undefined,
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();

  // Same id-or-slug lookup as generateMetadata.
  const property = await prisma.property.findFirst({
    where: { OR: [{ id }, { slug: id }], deletedAt: null },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      amenities: true,
      landlord: {
        include: {
          landlordProfile: true,
          _count: {
            select: {
              properties: {
                where: { deletedAt: null, listingStatus: "APPROVED" },
              },
            },
          },
        },
      },
    },
  });

  if (!property) notFound();

  const isOwner = user?.id === property.landlordId;
  const isAdmin = user?.role === "ADMIN";
  if (property.listingStatus !== "APPROVED" && !isOwner && !isAdmin) notFound();

  const favoriteIds = await getFavoriteIds(user?.id);
  const favourited = favoriteIds.has(property.id);

  const [similar, existingViewing, conversation, reviewStats, responseStats, reputation] = await Promise.all([
    prisma.property.findMany({
      where: {
        id: { not: property.id },
        town: property.town,
        deletedAt: null,
        listingStatus: "APPROVED",
        status: "AVAILABLE",
      },
      include: propertyCardInclude,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
    user
      ? prisma.viewing.findFirst({
          where: {
            propertyId: property.id,
            tenantId: user.id,
            status: { in: ["PENDING", "ACCEPTED"] },
          },
          select: { id: true, status: true, requestedDate: true, timeSlot: true },
        })
      : Promise.resolve(null),
    user
      ? prisma.conversation.findFirst({
          where: { propertyId: property.id, tenantId: user.id },
          select: { id: true },
        })
      : Promise.resolve(null),
    prisma.review.aggregate({
      where: { landlordId: property.landlordId },
      _avg: { rating: true },
      _count: { _all: true },
    }).catch(() => ({ _avg: { rating: null }, _count: { _all: 0 } })),
    getLandlordResponseStats(property.landlordId),
    getLandlordReputation(property.landlordId),
  ]);

  if (!isOwner) {
    await prisma.property.update({
      where: { id: property.id },
      data: { views: { increment: 1 } },
    }).catch(() => {});
    // Daily tally for landlord analytics charts (UTC YYYY-MM-DD).
    const today = new Date().toISOString().slice(0, 10);
    await prisma.propertyViewDaily
      .upsert({
        where: { propertyId_date: { propertyId: property.id, date: today } },
        create: { propertyId: property.id, date: today, count: 1 },
        update: { count: { increment: 1 } },
      })
      .catch(() => {});
  }

  const coords = publicCoords({
    id: property.id,
    latitude: property.latitude,
    longitude: property.longitude,
    showExactLocation: property.showExactLocation,
  });

  const pins: MapPinType[] = coords
    ? [
        {
          id: property.id,
          title: property.title,
          rent: property.rent,
          town: property.town,
          estate: property.estate,
          bedrooms: property.bedrooms,
          propertyType: property.propertyType,
          image: property.images[0]?.url ?? null,
          lat: coords.lat,
          lng: coords.lng,
          featured: property.featured,
        },
      ]
    : [];

  const verified = Boolean(property.landlord.landlordProfile?.verified);
  const whatsappNumber =
    property.landlord.landlordProfile?.whatsapp || property.contactPhone;
  const isAvailable = property.status === "AVAILABLE";

  const specs = [
    { icon: BedDouble, label: "Bedrooms", value: property.bedrooms === 0 ? "Bedsitter" : property.bedrooms },
    { icon: Bath, label: "Bathrooms", value: property.bathrooms },
    { icon: Home, label: "Type", value: propertyTypeLabel(property.propertyType) },
    { icon: Ruler, label: "Deposit", value: property.depositMonths > 0 ? `${property.depositMonths} month${property.depositMonths > 1 ? "s" : ""}` : "None" },
  ];

  const utilities = [
    { icon: Waves, label: "Water", value: property.water },
    { icon: Zap, label: "Electricity", value: property.electricity },
    { icon: Car, label: "Parking", value: property.parking },
    { icon: ShieldCheck, label: "Security", value: property.security || "Not specified" },
  ];

  return (
    <div className="bg-canvas pb-16">
      {/* JSON-LD structured data — Google rich results for rentals */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": property.propertyType === "COMMERCIAL" ? "Office" : property.bedrooms > 1 ? "ApartmentComplex" : "Apartment",
            name: property.title,
            description: property.description.slice(0, 480),
            image: property.images.map((img) => img.url),
            url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/properties/${property.slug}`,
            numberOfBedrooms: property.bedrooms,
            numberOfBathroomsTotal: property.bathrooms,
            address: {
              "@type": "PostalAddress",
              addressLocality: property.town,
              addressRegion: "Kiambu/Nairobi",
              addressCountry: "KE",
            },
            offers: {
              "@type": "Offer",
              priceCurrency: "KES",
              price: property.rent,
              availability: property.status === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              validFrom: property.createdAt.toISOString(),
              url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/properties/${property.slug}`,
            },
            dateModified: property.updatedAt.toISOString(),
          }),
        }}
      />
      <div className="container-page py-5 sm:py-7">
        <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-[12px] text-slate-400">
          <Link href="/" className="hover:text-brand">
            Home
          </Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-brand">
            Properties
          </Link>
          <span>/</span>
          <Link href={`/properties?town=${encodeURIComponent(property.town)}`} className="hover:text-brand">
            {property.town}
          </Link>
          <span>/</span>
          <span className="max-w-[220px] truncate text-slate-600">{property.title}</span>
        </nav>

        {/* Admin / owner moderation banner */}
        {property.listingStatus !== "APPROVED" && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] text-amber-800">
            <span className="font-semibold">This listing is {property.listingStatus.toLowerCase()}.</span>{" "}
            It is only visible to you and administrators.{" "}
            {property.rejectionReason ? `Reason: ${property.rejectionReason}` : ""}
          </div>
        )}
        {property.listingStatus === "APPROVED" && !isAvailable && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[12.5px] text-slate-600">
            This property is currently marked{" "}
            <span className="font-semibold text-ink">{availabilityLabel(property.status)}</span>. You
            can still message the landlord about similar units.
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-[1fr_370px] lg:gap-9">
          {/* Main column */}
          <div className="min-w-0">
            <ImageGallery
              images={property.images.map((image) => ({
                id: image.id,
                url: image.url,
                alt: image.alt,
              }))}
              title={property.title}
            />

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone={isAvailable ? "green" : "slate"}>{availabilityLabel(property.status)}</Badge>
                {property.featured && <Badge tone="gold">Featured</Badge>}
                {verified && (
                  <Badge tone="brand">
                    <BadgeCheck className="size-3" /> Verified landlord
                  </Badge>
                )}
                <Badge tone="default">{propertyTypeLabel(property.propertyType)}</Badge>
                <span className="ml-auto inline-flex items-center gap-1 text-[11.5px] text-slate-400">
                  <Eye className="size-3.5" /> {property.views} views
                </span>
              </div>

              <h1 className="mt-3 font-display text-[26px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">
                {property.title}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 text-brand" />
                  {property.estate ? `${property.estate}, ` : ""}
                  {property.town}
                </span>
                <span className="text-slate-300">•</span>
                <span>Listed {timeAgo(property.createdAt)}</span>
                {property.availableFrom && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>Available from {formatDate(property.availableFrom)}</span>
                  </>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Monthly rent
                  </p>
                  <p className="font-display text-[28px] font-extrabold text-ink">
                    {formatKes(property.rent)}
                    <span className="ml-1 text-xs font-medium text-slate-400">/month</span>
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-slate-500">
                    Deposit: {property.depositMonths > 0 ? `${property.depositMonths} month${property.depositMonths > 1 ? "s" : ""}` : "None"} · Service charge not included unless stated
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <FavoriteButton
                    propertyId={property.id}
                    initialFavorited={favourited}
                    isAuthenticated={Boolean(user)}
                    variant="inline"
                  />
                  <ShareListing
                    title={property.title}
                    url={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/properties/${property.slug}`}
                  />
                  <ReportDialog propertyId={property.id} isAuthenticated={Boolean(user)} />
                </div>
              </div>
            </div>

            {/* Specs */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map((spec) => (
                <div key={spec.label} className="rounded-xl border border-line bg-white p-3.5">
                  <spec.icon className="size-4 text-brand" />
                  <p className="mt-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    {spec.label}
                  </p>
                  <p className="mt-0.5 truncate text-[13.5px] font-semibold text-ink">{spec.value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            <section className="mt-7">
              <h2 className="font-display text-lg font-bold text-ink">About this property</h2>
              <div className="mt-3 whitespace-pre-line text-[14px] leading-7 text-slate-600">
                {property.description}
              </div>
            </section>

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <section className="mt-7">
                <h2 className="font-display text-lg font-bold text-ink">Amenities & features</h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2.5 text-[12.5px] text-slate-600"
                    >
                      <CheckCircle2 className="size-4 shrink-0 text-brand" />
                      {amenity.name}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Utilities */}
            <section className="mt-7">
              <h2 className="font-display text-lg font-bold text-ink">Utilities & security</h2>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {utilities.map((utility) => (
                  <div
                    key={utility.label}
                    className="flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3"
                  >
                    <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand">
                      <utility.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        {utility.label}
                      </p>
                      <p className="text-[13px] font-medium text-ink">{utility.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Location */}
            <section className="mt-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-ink">Location</h2>
                <Badge tone="default">
                  <Lock className="size-3" />
                  {property.showExactLocation ? "Exact pin shared" : "Approximate area"}
                </Badge>
              </div>
              <p className="mt-2 text-[13px] text-slate-500">
                {property.estate ? `${property.estate}, ` : ""}
                {property.town}
                {property.address ? ` · ${property.address}` : ""}
              </p>
              <div className="mt-3">
                {pins.length > 0 ? (
                  <PropertyMap
                    pins={
                      pins.length > 0
                        ? pins
                        : [
                            {
                              id: property.id,
                              title: property.title,
                              rent: property.rent,
                              town: property.town,
                              estate: property.estate,
                              bedrooms: property.bedrooms,
                              propertyType: property.propertyType,
                              image: null,
                              lat: townCentre(property.town).lat,
                              lng: townCentre(property.town).lng,
                              featured: false,
                            },
                          ]
                    }
                    height="320px"
                    autoFit={false}
                  />
                ) : (
                  <div className="rounded-2xl border border-line bg-white p-6 text-center text-[13px] text-slate-500">
                    A map pin has not been provided for this property.
                    <div className="mt-2 text-[12px] text-slate-400">
                      Contact the landlord for directions and always verify the location in person.
                    </div>
                  </div>
                )}
              </div>
              {!property.showExactLocation && (
                <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-5 text-slate-400">
                  <Lock className="mt-0.5 size-3.5 shrink-0" />
                  The pin shows the general neighbourhood. The landlord shares the exact address
                  once you arrange a viewing.
                </p>
              )}
            </section>

            {/* Safety */}
            <div className="mt-7 flex gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold-600" />
              <div>
                <p className="text-[13px] font-semibold text-gold-800">Stay safe when renting</p>
                <p className="mt-1 text-[12.5px] leading-6 text-gold-700">
                  Always arrange a property viewing and verify the landlord before making any
                  payment. Never pay a deposit before seeing the house, meeting the owner, and
                  confirming ownership documents.
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <Avatar
                  name={property.landlord.name}
                  src={property.landlord.avatarUrl}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Listed by
                  </p>
                  <p className="flex items-center gap-1.5 truncate font-display text-[15px] font-bold text-ink">
                    <Link href={`/landlords/${property.landlordId}`} className="hover:text-brand">
                      {property.landlord.name}
                    </Link>
                    {verified && <BadgeCheck className="size-4 shrink-0 text-brand" />}
                  </p>
                  <p className="text-[11.5px] text-slate-500">
                    {property.landlord.landlordProfile?.businessName ??
                      `${property.landlord._count.properties} active listing${property.landlord._count.properties === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-canvas p-2.5">
                  <p className="text-[15px] font-bold text-ink">
                    {property.landlord._count.properties}
                  </p>
                  <p className="text-[10.5px] uppercase tracking-wide text-slate-400">Listings</p>
                </div>
                <div className="rounded-xl bg-canvas p-2.5">
                  <p className="flex items-center justify-center gap-0.5 text-[15px] font-bold text-ink">
                    <Star className="size-3.5 fill-gold-500 text-gold-500" />
                    {reviewStats._count._all > 0 && reviewStats._avg.rating
                      ? reviewStats._avg.rating.toFixed(1)
                      : "—"}
                  </p>
                  <p className="text-[10.5px] uppercase tracking-wide text-slate-400">
                    {reviewStats._count._all} review{reviewStats._count._all === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="rounded-xl bg-canvas p-2.5">
                  <p className="text-[15px] font-bold text-ink">
                    {property.landlord.createdAt.getFullYear()}
                  </p>
                  <p className="text-[10.5px] uppercase tracking-wide text-slate-400">Joined</p>
                </div>
              </div>

              {responseStats.label && (
                <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-canvas px-3 py-2 text-[11.5px] text-slate-600">
                  <Timer className="size-3.5 text-brand" /> {responseStats.label}
                </p>
              )}

              {reputation.score !== null && (
                <p className="mt-2 flex items-center justify-between rounded-xl bg-canvas px-3 py-2 text-[11.5px]">
                  <span className="text-slate-500">Landlord trust score</span>
                  <span className="font-bold text-ink">{reputation.score}/100</span>
                </p>
              )}

              {verified && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50 p-3">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-brand" />
                  <p className="text-[11.5px] leading-5 text-brand-700">
                    {property.landlord.name.split(" ")[0]} passed RentLink identity verification.
                  </p>
                </div>
              )}

              <div className="mt-4 space-y-2">
                {conversation ? (
                  <Button asChild size="lg" className="w-full">
                    <Link href={`/dashboard/messages/${conversation.id}`}>
                      <MessageSquare className="size-4" /> Open conversation
                    </Link>
                  </Button>
                ) : (
                  <InquiryDialog
                    propertyId={property.id}
                    propertyTitle={property.title}
                    landlordName={property.landlord.name}
                    isAuthenticated={Boolean(user)}
                  />
                )}

                {existingViewing ? (
                  <Button asChild variant="outline" size="lg" className="w-full">
                    <Link href="/dashboard/viewings">
                      <CalendarClock className="size-4" />
                      Viewing {existingViewing.status.toLowerCase()} · {formatDate(existingViewing.requestedDate)}
                    </Link>
                  </Button>
                ) : (
                  <ViewingDialog
                    propertyId={property.id}
                    propertyTitle={property.title}
                    isAuthenticated={Boolean(user)}
                  />
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="secondary" className="w-full">
                    <a href={`tel:${property.contactPhone.replace(/\s/g, "")}`}>
                      <Phone className="size-4" /> Call
                    </a>
                  </Button>
                  {verified ? (
                    <Button
                      asChild
                      variant="outline"
                      className="w-full border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    >
                      <a
                        href={whatsappLink(
                          whatsappNumber,
                          `Hello, I saw "${property.title}" on RentLink Kenya (${formatKes(property.rent)}/month). Is it still available?`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        WhatsApp
                      </a>
                    </Button>
                  ) : (
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/landlords/${property.landlordId}`}>Profile</Link>
                    </Button>
                  )}
                </div>
              </div>

              <p className="mt-4 border-t border-line pt-3 text-[11px] leading-5 text-slate-400">
                Contact details are provided by the landlord. RentLink does not collect rent or
                deposits on their behalf.
              </p>
            </Card>

            <div className="mt-4 rounded-2xl border border-line bg-white p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <Building2 className="size-3.5 text-brand" /> Listing reference
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-400">RL-{property.id.slice(-8).toUpperCase()}</p>
              <p className="mt-2 text-[11.5px] leading-5 text-slate-500">
                Last updated {formatDate(property.updatedAt)}. Confirm availability before
                travelling.
              </p>
            </div>

            {isOwner && (
              <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50 p-4">
                <p className="text-[12px] font-semibold text-brand-800">This is your listing</p>
                <Button asChild size="sm" className="mt-2 w-full">
                  <Link href={`/landlord/properties/${property.id}/edit`}>Edit property</Link>
                </Button>
              </div>
            )}
          </aside>
        </div>

        {/* Similar */}
        {similar.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-1.5">Nearby</p>
                <h2 className="font-display text-xl font-bold text-ink">
                  More rentals in {property.town}
                </h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/properties?town=${encodeURIComponent(property.town)}`}>
                  View all
                </Link>
              </Button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  favorited={favoriteIds.has(item.id)}
                  isAuthenticated={Boolean(user)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky contact bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold text-ink">{formatKes(property.rent)}</p>
            <p className="truncate text-[10.5px] text-slate-500">
              {property.estate ? `${property.estate}, ` : ""}
              {property.town}
            </p>
          </div>
          <InquiryDialog
            propertyId={property.id}
            propertyTitle={property.title}
            landlordName={property.landlord.name}
            isAuthenticated={Boolean(user)}
            trigger={
              <Button size="sm" className="h-10 px-4">
                <MessageSquare className="size-4" /> Message
              </Button>
            }
          />
          {verified && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-10 border-emerald-200 bg-emerald-50 px-3 text-emerald-700"
            >
              <a
                href={whatsappLink(
                  whatsappNumber,
                  `Hello, I saw "${property.title}" on RentLink Kenya. Is it still available?`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </Button>
          )}
        </div>
      </div>
      <div className="h-16 lg:hidden" />
    </div>
  );
}
