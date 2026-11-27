import type { Metadata } from "next";
import Link from "next/link";
import {
  Grid2X2,
  Home,
  List,
  Map as MapIcon,
  MapPin,
  SearchX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { PropertyCard } from "@/components/property-card";
import { PropertyMap } from "@/components/map/property-map";
import { MobileFilters, PropertyFilters } from "@/components/property-filters";
import { SaveSearchButton } from "@/components/save-search-button";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds, parseSearchParams, searchMapPins, searchProperties } from "@/lib/queries";
import { PROPERTY_TYPES, SORT_OPTIONS, propertyTypeLabel } from "@/lib/constants";
import { buildQueryString, formatKes } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Rental houses for rent in Kenya",
  description:
    "Search verified rental houses, bedsitters and apartments across Ruiru, Juja, Nairobi, Thika, Kiambu and Kitengela. Filter by rent, bedrooms and amenities.",
};

export const dynamic = "force-dynamic";

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters = parseSearchParams(sp);
  const user = await getCurrentUser();

  const [results, favoriteIds, pins] = await Promise.all([
    searchProperties(filters),
    getFavoriteIds(user?.id),
    filters.view === "map" ? searchMapPins(filters) : Promise.resolve([]),
  ]);

  const current = sp as Record<string, string | string[] | undefined>;
  const href = (updates: Record<string, string | number | string[] | null | undefined>) => {
    const query = buildQueryString(current, updates);
    return `/properties${query ? `?${query}` : ""}`;
  };

  // Plain subset of the current filters, persisted for saved-search alerts.
  const savedSearchFilters: Record<string, string | string[] | undefined> = {
    ...(filters.town ? { town: filters.town } : {}),
    ...(filters.estate ? { estate: filters.estate } : {}),
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.minRent ? { minRent: String(filters.minRent) } : {}),
    ...(filters.maxRent ? { maxRent: String(filters.maxRent) } : {}),
    ...(filters.bedrooms != null ? { bedrooms: String(filters.bedrooms) } : {}),
    ...(filters.q ? { q: filters.q } : {}),
    ...(filters.verified ? { verified: "1" } : {}),
    ...(filters.amenities.length ? { amenities: filters.amenities } : {}),
  };

  const activeChips: Array<{ label: string; updates: Record<string, string | string[] | null> }> = [];
  if (filters.town) activeChips.push({ label: filters.town, updates: { town: null, page: null } });
  if (filters.estate)
    activeChips.push({ label: filters.estate, updates: { estate: null, page: null } });
  if (filters.type)
    activeChips.push({
      label: propertyTypeLabel(filters.type),
      updates: { type: null, page: null },
    });
  if (filters.minRent)
    activeChips.push({ label: `From ${formatKes(filters.minRent)}`, updates: { minRent: null } });
  if (filters.maxRent)
    activeChips.push({ label: `Up to ${formatKes(filters.maxRent)}`, updates: { maxRent: null } });
  if (filters.bedrooms != null)
    activeChips.push({
      label: filters.bedrooms >= 4 ? "4+ bedrooms" : `${filters.bedrooms} bedrooms`,
      updates: { bedrooms: null },
    });
  if (filters.q) activeChips.push({ label: `“${filters.q}”`, updates: { q: null, page: null } });
  if (filters.verified)
    activeChips.push({ label: "Verified landlords", updates: { verified: null } });
  for (const amenity of filters.amenities) {
    activeChips.push({
      label: amenity,
      updates: { amenities: filters.amenities.filter((a) => a !== amenity) },
    });
  }

  const locationLabel = filters.town ? ` in ${filters.town}` : " in Kenya";
  const typeLabel = filters.type ? propertyTypeLabel(filters.type) : "Rental properties";

  return (
    <div className="bg-canvas">
      {/* Page header */}
      <div className="border-b border-line bg-white">
        <div className="container-page py-7 sm:py-9">
          <nav className="mb-3 flex items-center gap-1.5 text-[12px] text-slate-400">
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-600">Properties</span>
          </nav>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">
                {typeLabel}
                {locationLabel}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                <span className="font-semibold text-ink">{results.total}</span>{" "}
                {results.total === 1 ? "property" : "properties"} matching your search · prices
                updated by landlords
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-1 rounded-xl border border-line bg-white p-1 sm:flex">
                {[
                  { view: "grid", icon: Grid2X2, label: "Grid" },
                  { view: "list", icon: List, label: "List" },
                  { view: "map", icon: MapIcon, label: "Map" },
                ].map((item) => (
                  <Link
                    key={item.view}
                    href={href({ view: item.view })}
                    aria-label={`${item.label} view`}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition",
                      filters.view === item.view
                        ? "bg-brand text-white"
                        : "text-slate-500 hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <item.icon className="size-3.5" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Desktop filters */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <PropertyFilters filters={filters} />
              <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
                <p className="text-[12.5px] font-semibold text-brand-800">
                  Safety first, always
                </p>
                <p className="mt-1 text-[11.5px] leading-5 text-brand-700/80">
                  Always arrange a property viewing and verify the landlord before making any
                  payment.
                </p>
              </div>
            </div>
          </aside>

          <div>
            <MobileFilters filters={filters} />

            {/* Active filters + sorting */}
            <div className="mt-4 flex flex-col gap-3 lg:mt-0">
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeChips.map((chip) => (
                    <Link
                      key={chip.label}
                      href={href({ ...chip.updates })}
                      className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11.5px] font-medium text-brand-700 transition hover:bg-brand-100"
                    >
                      {chip.label}
                      <X className="size-3" />
                    </Link>
                  ))}
                  <Link
                    href="/properties"
                    className="ml-1 text-[11.5px] font-semibold text-slate-500 underline-offset-2 hover:text-brand hover:underline"
                  >
                    Clear all
                  </Link>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 py-2.5">
                <span className="hidden text-[12px] text-slate-500 sm:inline">
                  Showing{" "}
                  <span className="font-semibold text-ink">
                    {results.items.length === 0 ? 0 : (filters.page - 1) * 9 + 1}–
                    {(filters.page - 1) * 9 + results.items.length}
                  </span>{" "}
                  of {results.total}
                </span>
                <div className="flex items-center gap-2">
                  {user && user.role !== "ADMIN" && (
                    <SaveSearchButton filtersJson={JSON.stringify(savedSearchFilters)} />
                  )}
                  <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
                  <span className="mr-1 hidden text-[11px] font-medium uppercase tracking-wide text-slate-400 sm:inline">
                    Sort
                  </span>
                  {SORT_OPTIONS.map((option) => (
                    <Link
                      key={option.value}
                      href={href({ sort: option.value, page: null })}
                      className={cn(
                        "whitespace-nowrap rounded-lg px-2.5 py-1 text-[12px] font-medium transition",
                        filters.sort === option.value
                          ? "bg-brand-50 text-brand-700"
                          : "text-slate-500 hover:bg-canvas hover:text-ink",
                      )}
                    >
                      {option.label}
                    </Link>
                  ))}
                  </div>
                </div>
              </div>
            </div>

            {filters.view === "map" ? (
              <div className="mt-4 space-y-6">
                <PropertyMap pins={pins} />
                <div>
                  <h2 className="mb-3 font-display text-sm font-semibold text-ink">
                    {results.total} {results.total === 1 ? "property" : "properties"} on the map
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {results.items.map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        layout="list"
                        favorited={favoriteIds.has(property.id)}
                        isAuthenticated={Boolean(user)}
                      />
                    ))}
                  </div>
                  <Pagination
                    page={results.page}
                    totalPages={results.totalPages}
                    buildHref={(page) => href({ page })}
                  />
                </div>
              </div>
            ) : results.items.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={SearchX}
                  title="No properties match those filters"
                  description="Try removing a filter, increasing your budget, or searching a nearby town. New listings are added daily."
                  action={{ label: "Reset search", href: "/properties" }}
                />
                <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-center">
                  <p className="text-sm font-medium text-ink">
                    Looking for something specific?
                  </p>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Save your search criteria and check back — or tell us what you need and we will
                    point you to landlords with matching units.
                  </p>
                  <Button asChild variant="outline" size="sm" className="mt-3">
                    <Link href="/contact">Contact RentLink</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={cn(
                    "mt-4 grid gap-4",
                    filters.view === "list"
                      ? "grid-cols-1"
                      : "sm:grid-cols-2 xl:grid-cols-3",
                  )}
                >
                  {results.items.map((property, index) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      layout={filters.view === "list" ? "list" : "grid"}
                      favorited={favoriteIds.has(property.id)}
                      isAuthenticated={Boolean(user)}
                      priority={index < 3}
                    />
                  ))}
                </div>

                <Pagination
                  page={results.page}
                  totalPages={results.totalPages}
                  buildHref={(page) => href({ page })}
                />
              </>
            )}

            {/* Mobile view toggle */}
            <div className="mt-6 flex items-center justify-center gap-2 lg:hidden">
              {[
                { view: "grid", icon: Grid2X2, label: "Grid" },
                { view: "list", icon: List, label: "List" },
                { view: "map", icon: MapIcon, label: "Map" },
              ].map((item) => (
                <Link
                  key={item.view}
                  href={href({ view: item.view })}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[12.5px] font-medium transition",
                    filters.view === item.view
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-white text-slate-600",
                  )}
                >
                  <item.icon className="size-3.5" /> {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
