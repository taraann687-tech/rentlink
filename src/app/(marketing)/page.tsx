import Link from "next/link";
import Image from "next/image";
import { Fragment } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  Flag,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchBar } from "@/components/search-bar";
import { PropertyCard } from "@/components/property-card";
import { propertyCardInclude } from "@/lib/types";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { TOWNS } from "@/lib/constants";
import { formatKes } from "@/lib/utils";
import { getLocale, translate } from "@/lib/i18n";

export const revalidate = 0;

export default async function HomePage() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const user = await getCurrentUser();

  const baseWhere = {
    deletedAt: null,
    listingStatus: "APPROVED",
    status: "AVAILABLE",
  } as const;

  const [featured, recent, availableCount, landlordCount, verifiedCount, townGroups, favoriteIds] =
    await Promise.all([
      prisma.property.findMany({
        where: { ...baseWhere, featured: true },
        include: propertyCardInclude,
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.property.findMany({
        where: baseWhere,
        include: propertyCardInclude,
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.property.count({ where: baseWhere }),
      prisma.user.count({ where: { role: "LANDLORD", status: "ACTIVE" } }),
      prisma.landlordProfile.count({ where: { verified: true } }),
      prisma.property.groupBy({
        by: ["town"],
        where: baseWhere,
        _count: { _all: true },
      }),
      user
        ? prisma.favorite
            .findMany({ where: { userId: user.id }, select: { propertyId: true } })
            .then((rows) => new Set(rows.map((r) => r.propertyId)))
        : Promise.resolve(new Set<string>()),
    ]);

  const featuredSafe = featured.length >= 3 ? featured : [...featured, ...recent].slice(0, 3);
  const counts = new Map(townGroups.map((group) => [group.town, group._count._all]));
  const popularTowns = TOWNS.filter((t) => t.popular)
    .map((t) => ({ ...t, count: counts.get(t.name) ?? 0 }))
    .sort((a, b) => b.count - a.count);

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="grid-hero-pattern relative overflow-hidden border-b border-line">
        <div className="container-page relative pb-12 pt-10 sm:pt-14 lg:pb-20 lg:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="animate-fade-up">
              <Badge tone="brand" className="mb-5 gap-1.5 px-3 py-1">
                <Sparkles className="size-3.5 text-gold-500" />
                Kenya&apos;s direct landlord marketplace
              </Badge>

              <h1 className="max-w-[16ch] font-display text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[46px] lg:text-[54px]">
                {(() => {
                  const sentences = t("hero.headline").split(". ").filter(Boolean);
                  return sentences.map((sentence, index) => {
                    const isLast = index === sentences.length - 1;
                    return (
                      <Fragment key={sentence}>
                        {index > 0 && <br />}
                        {isLast ? (
                          <span className="text-brand">{sentence}.</span>
                        ) : (
                          <>{sentence}.</>
                        )}
                      </Fragment>
                    );
                  });
                })()}
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-7 text-slate-600 sm:text-base">
                {t("hero.sub")}
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Button asChild size="lg" className="h-[52px] px-7 text-[15px]">
                  <Link href="/properties">
                    <Search className="size-[18px]" /> {t("hero.cta.find")}
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-[52px] px-7 text-[15px]">
                  <Link href="/register?role=LANDLORD">
                    <Building2 className="size-[18px]" /> {t("hero.cta.list")}
                  </Link>
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-4 text-brand" /> {verifiedCount} verified landlords
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="size-4 text-brand" /> No agent commission
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="size-4 text-brand" /> Direct WhatsApp contact
                </span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative hidden lg:block">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px]">
                <div className="absolute inset-0 rotate-2 rounded-[26px] bg-gold/20" />
                <div className="relative h-full overflow-hidden rounded-[26px] border border-white/60 shadow-lift">
                  <Image
                    src="/samples/hero.jpg"
                    alt="Modern rental home in Kenya"
                    fill
                    priority
                    sizes="440px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-white/95 p-3.5 shadow-lg backdrop-blur">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                          Featured in Kilimani
                        </p>
                        <p className="font-display text-lg font-bold text-ink">
                          KSh 45,000 <span className="text-xs font-medium text-slate-400">/month</span>
                        </p>
                      </div>
                      <span className="grid size-9 place-items-center rounded-full bg-brand text-white">
                        <ArrowRight className="size-4" />
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-[11.5px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="size-3.5" /> 2 bed
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Bath className="size-3.5" /> 2 bath
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand">
                        <BadgeCheck className="size-3.5" /> Verified
                      </span>
                    </div>
                  </div>
                </div>

                <div className="absolute -left-6 top-8 flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-2.5 shadow-card">
                  <span className="grid size-9 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="size-5" />
                  </span>
                  <div>
                    <p className="text-[11px] text-slate-400">Viewing confirmed</p>
                    <p className="text-xs font-semibold text-ink">Sat, 10:00 AM</p>
                  </div>
                </div>

                <div className="absolute -right-4 top-1/2 flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 shadow-card">
                  <div className="flex -space-x-2">
                    {["#145C50", "#F3B84B", "#94A3B8"].map((color) => (
                      <span
                        key={color}
                        className="size-6 rounded-full border-2 border-white"
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] font-medium text-slate-600">
                    {landlordCount}+ landlords
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 lg:-mb-6 lg:mt-12">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* ============================ TRUST STRIP ============================ */}
      <section className="border-b border-line bg-white">
        <div className="container-page grid grid-cols-2 divide-line py-6 sm:grid-cols-4 sm:divide-x">
          {[
            { value: `${availableCount}+`, label: "Available homes" },
            { value: `${landlordCount}+`, label: "Verified landlords" },
            { value: `${popularTowns.length}`, label: "Towns & estates" },
            { value: "0%", label: "Agent commission" },
          ].map((stat) => (
            <div key={stat.label} className="px-2 py-2 text-center">
              <p className="font-display text-xl font-bold text-ink sm:text-2xl">{stat.value}</p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ FEATURED ============================ */}
      <section className="container-page py-14 sm:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Handpicked for you</p>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
              Featured rental homes
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-500">
              Verified listings from landlords who keep their availability up to date.
            </p>
          </div>
          <Button asChild variant="ghost" className="hidden shrink-0 sm:inline-flex">
            <Link href="/properties?sort=newest">
              View all <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>

        {featuredSafe.length > 0 ? (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredSafe.map((property, index) => (
              <PropertyCard
                key={property.id}
                property={property}
                favorited={favoriteIds.has(property.id)}
                isAuthenticated={Boolean(user)}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Building2 className="mx-auto size-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-ink">No featured listings yet</p>
            <p className="mt-1 text-sm text-slate-500">
              New properties are added every day. Be the first landlord to list here.
            </p>
            <Button asChild className="mt-4" size="sm">
              <Link href="/register?role=LANDLORD">List your property</Link>
            </Button>
          </div>
        )}
      </section>

      {/* ============================ LOCATIONS ============================ */}
      <section className="border-y border-line bg-white py-14 sm:py-16">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Explore Kenya</p>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
                Popular locations
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-500">
                From fast-growing suburbs to quiet family estates — find a home in the
                neighbourhood that fits your commute and budget.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="hidden shrink-0 sm:inline-flex">
              <Link href="/properties?view=map">Open map</Link>
            </Button>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {popularTowns.slice(0, 10).map((town) => (
              <Link
                key={town.name}
                href={`/rent/${encodeURIComponent(town.name.toLowerCase().replace(/\s+/g, "-"))}`}
                className="group relative overflow-hidden rounded-xl border border-line bg-canvas p-4 transition hover:-translate-y-0.5 hover:border-brand/30 hover:bg-brand-50/60 hover:shadow-card"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-9 place-items-center rounded-lg bg-white text-brand shadow-sm">
                    <MapPin className="size-4" />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {town.count} {town.count === 1 ? "home" : "homes"}
                  </span>
                </div>
                <p className="mt-3 truncate text-[13.5px] font-semibold text-ink group-hover:text-brand">
                  {town.name}
                </p>
                <p className="mt-0.5 text-[11.5px] text-slate-500">Nairobi metro</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ HOW IT WORKS ============================ */}
      <section id="how-it-works" className="container-page py-14 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-2">Simple by design</p>
          <h2 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
            How RentLink works
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            No agents to chase, no viewing fees, no surprises. Just a straight line between
            you and the person who owns the house.
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Search,
              step: "01",
              title: "Search real, available homes",
              body: "Filter by town, budget, bedrooms and amenities. Every listing shows when it was last confirmed available.",
            },
            {
              icon: MessageCircle,
              step: "02",
              title: "Talk to the landlord directly",
              body: "Send a message or reach out on WhatsApp. Ask questions, confirm the rent and agree on a viewing time.",
            },
            {
              icon: CalendarCheck,
              step: "03",
              title: "View, verify, move in",
              body: "Visit the property, confirm ownership, sign your agreement and move in — without paying an agent.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="group relative overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="absolute right-5 top-4 font-display text-4xl font-extrabold text-slate-100">
                {item.step}
              </span>
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand">
                <item.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-6 text-slate-500">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ RECENT ============================ */}
      <section className="border-y border-line bg-white py-14 sm:py-16">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Fresh on RentLink</p>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
                Recently added properties
              </h2>
            </div>
            <Button asChild variant="ghost" size="sm" className="shrink-0">
              <Link href="/properties">
                Browse all <ChevronRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                favorited={favoriteIds.has(property.id)}
                isAuthenticated={Boolean(user)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================ BENEFITS ============================ */}
      <section id="landlords" className="container-page py-14 sm:py-16">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand">
              <Users className="size-3.5" /> For tenants
            </span>
            <h3 className="mt-4 font-display text-xl font-bold text-ink">
              Rent without the runaround
            </h3>
            <ul className="mt-4 space-y-3">
              {[
                "Genuine, up-to-date availability on every listing",
                "Direct contact with the landlord — no agent fees",
                "Compare rent across towns and estates side by side",
                "Request viewings and track replies in one inbox",
                "Save favourites and get notified when things change",
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-[13.5px] leading-6 text-slate-600">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" /> {item}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6" variant="secondary">
              <Link href="/properties">
                Start searching <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="rounded-2xl border border-brand-800 bg-brand-800 p-6 text-white shadow-card sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-gold">
              <Building2 className="size-3.5" /> For landlords
            </span>
            <h3 className="mt-4 font-display text-xl font-bold">
              Fill your vacancies faster
            </h3>
            <ul className="mt-4 space-y-3">
              {[
                "List your property free and reach thousands of tenants",
                "Manage inquiries, viewings and availability in one dashboard",
                "Verify your account to earn a trust badge on every listing",
                "See views, saves and inquiries for each property",
                "Mark a unit as rented in one tap — no more wasted calls",
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-[13.5px] leading-6 text-white/80">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" /> {item}
                </li>
              ))}
            </ul>
            <Button asChild variant="gold" className="mt-6">
              <Link href="/register?role=LANDLORD">
                List your property — free <ArrowRight className="size-4" />
              </Link>
            </Button>
            <p className="mt-3 text-[11.5px] text-white/50">
              Optional featured placements and premium plans available later.
            </p>
          </div>
        </div>
      </section>

      {/* ============================ SAFETY ============================ */}
      <section id="safety" className="container-page pb-14 sm:pb-16">
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-7 sm:p-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-gold-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-gold-700">
                <ShieldCheck className="size-3.5" /> Safety & verification
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink sm:text-[28px]">
                Built to protect tenants and honest landlords
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                Every listing is reviewed before it goes live. Landlords can submit identity and
                ownership documents to earn a verified badge, and tenants can report anything that
                looks wrong.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  { icon: FileCheck2, title: "Reviewed listings", body: "Manual moderation before publication." },
                  { icon: BadgeCheck, title: "Verified landlords", body: "ID and ownership checks on request." },
                  { icon: Flag, title: "Report a listing", body: "Flag scams, wrong prices or duplicates." },
                  { icon: Lock, title: "Private by default", body: "Exact home coordinates stay hidden." },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand">
                      <item.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 rounded-xl bg-gold-50 px-4 py-3 text-[12.5px] font-medium leading-6 text-gold-700">
                Always arrange a property viewing and verify the landlord before making any
                payment.
              </p>
            </div>

            <div className="relative hidden min-h-[320px] lg:block">
              <Image
                src="/samples/interior-1.jpg"
                alt="Interior of a verified rental home"
                fill
                sizes="(max-width: 1024px) 0px, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/20 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================ CTA ============================ */}
      <section className="container-page pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 text-center shadow-lift sm:px-10">
          <div className="absolute -right-16 -top-16 size-56 rounded-full bg-white/5" />
          <div className="absolute -bottom-20 -left-10 size-64 rounded-full bg-gold/10" />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-gold">
              <Star className="size-3.5" /> Free for tenants, always
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-[32px]">
              Your next home is closer than you think.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-white/70">
              Join thousands of Kenyans finding rentals the direct way — and landlords filling
              vacancies in days, not months.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Button asChild variant="gold" size="lg">
                <Link href="/properties">Find a house</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:border-white/50 hover:bg-white/10"
              >
                <Link href="/register?role=LANDLORD">List your property</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
