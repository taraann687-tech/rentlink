import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, BedDouble, Bath, MapPin, Images } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/favorite-button";
import { availabilityLabel, propertyTypeLabel } from "@/lib/constants";
import type { PropertyCardData } from "@/lib/types";
import { cn, formatKes, timeAgo } from "@/lib/utils";

const FALLBACK = "/placeholder-property.svg";

export function PropertyCard({
  property,
  favorited = false,
  isAuthenticated = false,
  layout = "grid",
  priority = false,
}: {
  property: PropertyCardData;
  favorited?: boolean;
  isAuthenticated?: boolean;
  layout?: "grid" | "list";
  priority?: boolean;
}) {
  const cover = property.images[0]?.url ?? FALLBACK;
  const verified = Boolean(property.landlord.landlordProfile?.verified);
  const isAvailable = property.status === "AVAILABLE";

  if (layout === "list") {
    return (
      <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:border-brand/20 hover:shadow-lift sm:flex-row">
        <div className="relative sm:w-[280px] sm:shrink-0">
          <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 sm:h-full sm:aspect-auto">
            <Image
              src={cover}
              alt={property.title}
              fill
              sizes="(max-width: 640px) 100vw, 280px"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
          {property.featured && (
            <Badge tone="gold" className="absolute left-3 top-3 shadow-sm">
              Featured
            </Badge>
          )}
          <FavoriteButton
            propertyId={property.id}
            initialFavorited={favorited}
            isAuthenticated={isAuthenticated}
          />
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="font-display text-xl font-bold text-ink">
                  {formatKes(property.rent)}
                </span>
                <span className="text-xs font-medium text-slate-400">/month</span>
              </div>
              <Link href={`/properties/${property.slug}`} className="mt-1 block">
                <h3 className="line-clamp-1 font-display text-base font-semibold text-ink transition group-hover:text-brand">
                  {property.title}
                </h3>
              </Link>
            </div>
            <Badge tone={isAvailable ? "green" : "slate"} className="shrink-0">
              {availabilityLabel(property.status)}
            </Badge>
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-slate-500">
            <MapPin className="size-3.5 text-brand" />
            {property.estate ? `${property.estate}, ` : ""}
            {property.town}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-4 text-slate-400" /> {property.bedrooms} bed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bath className="size-4 text-slate-400" /> {property.bathrooms} bath
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Images className="size-4 text-slate-400" /> {propertyTypeLabel(property.propertyType)}
            </span>
          </div>

          <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-slate-500">
            {property.description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              {verified ? (
                <>
                  <BadgeCheck className="size-4 text-brand" /> Verified landlord
                </>
              ) : (
                <>Listed by {property.landlord.name.split(" ")[0]}</>
              )}
              <span className="text-slate-300">•</span>
              {timeAgo(property.createdAt)}
            </span>
            <Link
              href={`/properties/${property.slug}`}
              className="text-[13px] font-semibold text-brand hover:underline"
            >
              View details →
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-brand/20 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link href={`/properties/${property.slug}`} aria-label={property.title}>
          <Image
            src={cover}
            alt={property.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/25 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {property.featured && (
            <Badge tone="gold" className="shadow-sm">
              Featured
            </Badge>
          )}
          {!isAvailable && (
            <Badge tone="slate" className="bg-white/95 shadow-sm">
              {availabilityLabel(property.status)}
            </Badge>
          )}
          {verified && (
            <Badge tone="brand" className="bg-white/95 shadow-sm">
              <BadgeCheck className="size-3" /> Verified
            </Badge>
          )}
        </div>
        <FavoriteButton
          propertyId={property.id}
          initialFavorited={favorited}
          isAuthenticated={isAuthenticated}
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline gap-1">
          <span className="font-display text-[19px] font-bold text-ink">
            {formatKes(property.rent)}
          </span>
          <span className="text-xs font-medium text-slate-400">/month</span>
        </div>

        <Link href={`/properties/${property.slug}`} className="mt-1">
          <h3 className="line-clamp-1 font-display text-[15px] font-semibold text-ink transition group-hover:text-brand">
            {property.title}
          </h3>
        </Link>

        <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-slate-500">
          <MapPin className="size-3.5 shrink-0 text-brand" />
          <span className="truncate">
            {property.estate ? `${property.estate}, ` : ""}
            {property.town}
          </span>
        </p>

        <div className="mt-3 flex items-center gap-3 border-t border-line pt-3 text-[12.5px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <BedDouble className="size-3.5 text-slate-400" /> {property.bedrooms}
          </span>
          <span className="inline-flex items-center gap-1">
            <Bath className="size-3.5 text-slate-400" /> {property.bathrooms}
          </span>
          <span className="ml-auto truncate text-slate-500">
            {propertyTypeLabel(property.propertyType)}
          </span>
        </div>

        <div className={cn("mt-3 flex items-center justify-between gap-2 text-[11.5px] text-slate-400")}>
          <span className="inline-flex items-center gap-1 truncate">
            {verified ? (
              <>
                <BadgeCheck className="size-3.5 shrink-0 text-brand" />
                <span className="text-brand">Verified landlord</span>
              </>
            ) : (
              <span className="truncate">By {property.landlord.name.split(" ")[0]}</span>
            )}
          </span>
          <span className="shrink-0">{timeAgo(property.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}
