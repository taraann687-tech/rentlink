import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { AMENITIES, PROPERTY_TYPES, TOWNS } from "@/lib/constants";
import type { SearchFilters } from "@/lib/queries";
import { cn } from "@/lib/utils";

const FILTER_AMENITIES = [
  "Borehole water",
  "Piped water",
  "Hot shower",
  "Prepaid electricity",
  "Parking",
  "Fibre internet",
  "Secure compound",
  "CCTV",
  "Furnished",
  "Balcony",
  "Built-in wardrobes",
  "Garden",
];

const rentBands = [
  { value: "", label: "Any rent" },
  { value: "10000", label: "KSh 10,000" },
  { value: "15000", label: "KSh 15,000" },
  { value: "20000", label: "KSh 20,000" },
  { value: "30000", label: "KSh 30,000" },
  { value: "50000", label: "KSh 50,000" },
  { value: "80000", label: "KSh 80,000" },
  { value: "150000", label: "KSh 150,000" },
];

export function FilterFields({ filters }: { filters: SearchFilters }) {
  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="q" className="field-label">
          Keyword
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="q"
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Estate, road, landmark…"
            className="pl-9"
          />
        </div>
      </div>

      <div>
        <label htmlFor="town" className="field-label">
          Town
        </label>
        <Select
          id="town"
          name="town"
          defaultValue={filters.town ?? ""}
          options={[
            { value: "", label: "All towns" },
            ...TOWNS.map((town) => ({ value: town.name, label: town.name })),
          ]}
        />
      </div>

      <div>
        <label htmlFor="estate" className="field-label">
          Estate / neighbourhood
        </label>
        <Input
          id="estate"
          name="estate"
          defaultValue={filters.estate ?? ""}
          placeholder="e.g. Kahawa Sukari"
        />
      </div>

      <div>
        <label htmlFor="type" className="field-label">
          Property type
        </label>
        <Select
          id="type"
          name="type"
          defaultValue={filters.type ?? ""}
          options={[
            { value: "", label: "Any type" },
            ...PROPERTY_TYPES.map((type) => ({ value: type.value, label: type.label })),
          ]}
        />
      </div>

      <div>
        <span className="field-label">Monthly rent (KSh)</span>
        <div className="grid grid-cols-2 gap-2">
          <Select
            name="minRent"
            aria-label="Minimum rent"
            defaultValue={filters.minRent ? String(filters.minRent) : ""}
            options={[{ value: "", label: "Min" }, ...rentBands.slice(1)]}
          />
          <Select
            name="maxRent"
            aria-label="Maximum rent"
            defaultValue={filters.maxRent ? String(filters.maxRent) : ""}
            options={rentBands}
          />
        </div>
      </div>

      <div>
        <label htmlFor="bedrooms" className="field-label">
          Bedrooms
        </label>
        <Select
          id="bedrooms"
          name="bedrooms"
          defaultValue={filters.bedrooms != null ? String(filters.bedrooms) : ""}
          options={[
            { value: "", label: "Any" },
            { value: "0", label: "Bedsitter / Studio" },
            { value: "1", label: "1 bedroom" },
            { value: "2", label: "2 bedrooms" },
            { value: "3", label: "3 bedrooms" },
            { value: "4", label: "4+ bedrooms" },
          ]}
        />
      </div>

      <div>
        <span className="field-label">Amenities</span>
        <div className="scrollbar-thin max-h-56 space-y-2.5 overflow-y-auto rounded-xl border border-line bg-canvas/60 p-3">
          {FILTER_AMENITIES.map((amenity) => (
            <Checkbox
              key={amenity}
              name="amenities"
              value={amenity}
              label={amenity}
              defaultChecked={filters.amenities.includes(amenity)}
            />
          ))}
          {AMENITIES.filter((a) => !FILTER_AMENITIES.includes(a)).length === 0 ? null : null}
        </div>
      </div>

      <Checkbox
        name="verified"
        value="1"
        defaultChecked={filters.verified}
        label="Verified landlords only"
        description="Only show listings whose landlord has completed verification."
      />

      <input type="hidden" name="view" value={filters.view} />
      <input type="hidden" name="sort" value={filters.sort} />

      <div className="space-y-2 pt-1">
        <Button type="submit" className="w-full">
          Show results
        </Button>
        <Button asChild variant="ghost" className="w-full" size="sm">
          <Link href="/properties">Clear all filters</Link>
        </Button>
      </div>
    </div>
  );
}

export function PropertyFilters({
  filters,
  className,
}: {
  filters: SearchFilters;
  className?: string;
}) {
  return (
    <form
      action="/properties"
      method="get"
      className={cn("rounded-2xl border border-line bg-white p-4 shadow-card", className)}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
          <SlidersHorizontal className="size-4 text-brand" /> Filters
        </h2>
      </div>
      <FilterFields filters={filters} />
    </form>
  );
}

export function MobileFilters({ filters }: { filters: SearchFilters }) {
  return (
    <details className="group rounded-2xl border border-line bg-white shadow-card lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3.5">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <SlidersHorizontal className="size-4 text-brand" />
          Filters
          {filters.amenities.length + (filters.town ? 1 : 0) + (filters.type ? 1 : 0) > 0 && (
            <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
              {filters.amenities.length +
                (filters.town ? 1 : 0) +
                (filters.type ? 1 : 0) +
                (filters.maxRent ? 1 : 0)}
            </span>
          )}
        </span>
        <span className="text-xs font-medium text-slate-500 group-open:hidden">Show</span>
        <X className="hidden size-4 text-slate-400 group-open:block" />
      </summary>
      <form action="/properties" method="get" className="border-t border-line p-4">
        <FilterFields filters={filters} />
      </form>
    </details>
  );
}
