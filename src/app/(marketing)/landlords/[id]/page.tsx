import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CalendarClock,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
  Timer,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { PropertyCard } from "@/components/property-card";
import { ReviewForm } from "@/components/review-form";
import { EmptyState } from "@/components/empty-state";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getFavoriteIds } from "@/lib/queries";
import { propertyCardInclude } from "@/lib/types";
import { formatDate, whatsappLink } from "@/lib/utils";
import { getLandlordResponseStats } from "@/lib/landlord-stats";
import { getLandlordReputation } from "@/lib/reputation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await prisma.user.findFirst({
    where: { id, role: "LANDLORD" },
    select: { name: true, landlordProfile: { select: { verified: true, businessName: true } } },
  });
  if (!user) return { title: "Landlord not found" };
  const label = user.landlordProfile?.businessName || user.name;
  return {
    title: `${label} — Landlord on RentLink Kenya`,
    description: `${label}${user.landlordProfile?.verified ? " (verified)" : ""} on RentLink Kenya. See their listings and tenant reviews.`,
  };
}

export default async function LandlordProfilePage({ params }: Props) {
  const { id } = await params;
  const me = await getCurrentUser();

  const landlord = await prisma.user.findFirst({
    where: { id, role: "LANDLORD", status: "ACTIVE" },
    include: {
      landlordProfile: true,
      _count: { select: { properties: { where: { deletedAt: null } } } },
    },
  });
  if (!landlord) notFound();

  const profile = landlord.landlordProfile;

  const [listings, reviews, favoriteIds, responseStats, reputation] = await Promise.all([
    prisma.property.findMany({
      where: { landlordId: id, deletedAt: null, listingStatus: "APPROVED" },
      include: propertyCardInclude,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 12,
    }),
    prisma.review.findMany({
      where: { landlordId: id },
      include: { reviewer: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
    }).catch(() => []),
    getFavoriteIds(me?.id),
    getLandlordResponseStats(id),
    getLandlordReputation(id),
  ]);

  const responseLabel = responseStats.label ?? profile?.responseTime ?? null;

  const rating = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  // Review eligibility: a tenant with a real conversation and no review yet.
  const canReview = Boolean(
    me && me.role === "TENANT" && !reviews.some((r) => r.reviewerId === me.id),
  );
  const hasInteracted = canReview
    ? Boolean(
        await prisma.conversation.findFirst({
          where: { landlordId: id, tenantId: me!.id },
          select: { id: true },
        }),
      )
    : false;

  return (
    <div className="bg-canvas pb-16">
      <div className="container-page py-8 sm:py-10">
        <nav className="mb-5 flex items-center gap-1.5 text-[12px] text-slate-400">
          <Link href="/" className="hover:text-brand">Home</Link>
          <span>/</span>
          <span className="text-slate-600">Landlord</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Main column */}
          <div className="space-y-6">
            {/* Profile header */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <Avatar name={landlord.name} src={landlord.avatarUrl} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-display text-xl font-extrabold text-ink sm:text-2xl">
                        {profile?.businessName || landlord.name}
                      </h1>
                      {profile?.verified && (
                        <Badge tone="brand">
                          <BadgeCheck className="size-3" /> Verified landlord
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] text-slate-500">
                      <UserRound className="size-3.5 text-brand" /> {landlord.name}
                      <span className="text-slate-300">·</span>
                      <CalendarClock className="size-3.5 text-brand" /> on RentLink since{" "}
                      {new Date(landlord.createdAt).getFullYear()}
                    </p>
                  </div>
                </div>
                {rating !== null && (
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas px-4 py-2.5">
                    <span className="flex items-center gap-1 font-display text-lg font-extrabold text-ink">
                      <Star className="size-4 fill-gold-500 text-gold-500" />
                      {rating.toFixed(1)}
                    </span>
                    <span className="text-[12px] text-slate-500">
                      ({reviews.length} review{reviews.length === 1 ? "" : "s"})
                    </span>
                  </div>
                )}
              </div>

              {profile?.bio && <p className="mt-4 max-w-2xl text-[13.5px] leading-6 text-slate-600">{profile.bio}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-slate-500">
                {responseLabel && (
                  <span className="flex items-center gap-1.5">
                    <Timer className="size-3.5 text-brand" /> {responseLabel}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-brand" /> {landlord._count.properties}{" "}
                  {landlord._count.properties === 1 ? "listing" : "listings"} live
                </span>
                {profile?.verified && (
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-brand" /> Identity verified
                  </span>
                )}
              </div>
            </Card>

            {/* Reviews */}
            <section>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">Tenant reviews</h2>
                {canReview && hasInteracted && (
                  <span className="text-[12px] text-slate-400">Only tenants who corresponded can review</span>
                )}
              </div>

              {reviews.length === 0 ? (
                <EmptyState
                  icon={Star}
                  title="No reviews yet"
                  description="Reviews appear here once tenants who corresponded leave one."
                  className="mt-4"
                />
              ) : (
                <ul className="mt-4 space-y-3">
                  {reviews.map((review) => (
                    <li key={review.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={review.reviewer.name} src={review.reviewer.avatarUrl} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-ink">{review.reviewer.name}</p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((value) => (
                              <Star
                                key={value}
                                className={value <= review.rating ? "size-3 fill-gold-500 text-gold-500" : "size-3 text-slate-200"}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-400">{formatDate(review.createdAt)}</span>
                      </div>
                      {review.title && <p className="mt-2.5 text-[13.5px] font-bold text-ink">{review.title}</p>}
                      <p className="mt-1 text-[13px] leading-6 text-slate-600">{review.body}</p>
                      {review.reply && (
                        <div className="mt-3 rounded-xl border-l-2 border-brand bg-brand-50/60 p-3">
                          <p className="text-[10.5px] font-bold uppercase tracking-wide text-brand-700">
                            Landlord reply
                          </p>
                          <p className="mt-1 text-[12.5px] leading-5 text-slate-700">{review.reply}</p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {canReview && hasInteracted && (
                <div className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-card">
                  <h3 className="font-display text-base font-semibold text-ink">Review this landlord</h3>
                  <p className="mt-0.5 text-[12px] text-slate-500">
                    How was your experience with {landlord.name}?
                  </p>
                  <div className="mt-4">
                    <ReviewForm landlordId={landlord.id} landlordName={landlord.name} />
                  </div>
                </div>
              )}

              {!canReview && me?.role === "TENANT" && (
                <p className="mt-4 rounded-xl bg-canvas px-4 py-3 text-[12px] leading-5 text-slate-500">
                  You can leave a review once you message this landlord about a property.
                </p>
              )}
            </section>

            {/* Listings */}
            <section>
              <h2 className="font-display text-lg font-bold text-ink">Listings by {profile?.businessName || landlord.name}</h2>
              {listings.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No live listings"
                  description="This landlord has no available listings right now."
                  className="mt-4"
                />
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {listings.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      favorited={favoriteIds.has(property.id)}
                      isAuthenticated={Boolean(me)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <Card className="p-5">
              <h2 className="flex items-center justify-between font-display text-base font-semibold text-ink">
                Trust score
                {reputation.score !== null && (
                  <span className="font-display text-lg font-extrabold text-brand">{reputation.score}/100</span>
                )}
              </h2>
              {reputation.score === null ? (
                <p className="mt-2 text-[12px] leading-5 text-slate-500">
                  This landlord is new — scores appear as they verify, respond and receive reviews.
                </p>
              ) : (
                <>
                  <p className="mt-1 text-[11.5px] font-semibold text-slate-500">{reputation.label}</p>
                  <ul className="mt-3 space-y-1.5">
                    {reputation.factors.map((factor) => (
                      <li key={factor.label} className="flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="text-slate-500">{factor.label}</span>
                        <span className="font-medium text-ink">
                          {factor.earned}/{factor.max}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-base font-semibold text-ink">Contact</h2>
              <ul className="mt-3 space-y-2.5 text-[13px] text-slate-600">
                <li className="flex items-center gap-2.5">
                  <Mail className="size-4 text-brand" />
                  <a href={`mailto:${landlord.email}`} className="hover:text-brand">{landlord.email}</a>
                </li>
              </ul>
              {profile?.whatsapp && (
                <Button asChild variant="outline" className="mt-4 w-full border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
                  <a href={whatsappLink(profile.whatsapp, `Hi ${landlord.name.split(" ")[0]}, I saw your listings on RentLink Kenya.`)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                </Button>
              )}
            </Card>

            <Card className="p-5">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <ShieldCheck className="size-4 text-brand" /> Safety reminder
              </p>
              <p className="mt-2 text-[12px] leading-5 text-slate-500">
                Always view the property and confirm ownership documents before paying anything.
                RentLink never collects rent or deposits.
              </p>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
