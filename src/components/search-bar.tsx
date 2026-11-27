"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { PROPERTY_TYPES, TOWNS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const rentOptions = [
  { value: "", label: "Any budget" },
  { value: "8000", label: "Up to KSh 8,000" },
  { value: "15000", label: "Up to KSh 15,000" },
  { value: "25000", label: "Up to KSh 25,000" },
  { value: "40000", label: "Up to KSh 40,000" },
  { value: "70000", label: "Up to KSh 70,000" },
  { value: "150000", label: "Up to KSh 150,000" },
];

const bedroomOptions = [
  { value: "", label: "Any beds" },
  { value: "0", label: "Bedsitter / Studio" },
  { value: "1", label: "1 bedroom" },
  { value: "2", label: "2 bedrooms" },
  { value: "3", label: "3 bedrooms" },
  { value: "4", label: "4+ bedrooms" },
];

export function SearchBar({
  variant = "hero",
  defaultTown,
  defaultType,
  defaultMaxRent,
  defaultBedrooms,
  className,
}: {
  variant?: "hero" | "compact";
  defaultTown?: string;
  defaultType?: string;
  defaultMaxRent?: string;
  defaultBedrooms?: string;
  className?: string;
}) {
  const router = useRouter();
  const [town, setTown] = React.useState(defaultTown ?? "");
  const [type, setType] = React.useState(defaultType ?? "");
  const [maxRent, setMaxRent] = React.useState(defaultMaxRent ?? "");
  const [bedrooms, setBedrooms] = React.useState(defaultBedrooms ?? "");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (town) params.set("town", town);
    if (type) params.set("type", type);
    if (maxRent) params.set("maxRent", maxRent);
    if (bedrooms) params.set("bedrooms", bedrooms);
    router.push(`/properties${params.toString() ? `?${params}` : ""}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        "rounded-2xl border border-line bg-white p-3 shadow-lift sm:p-4",
        variant === "hero" && "lg:rounded-[20px]",
        className,
      )}
      role="search"
    >
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_0.9fr_auto]">
        <div className="relative">
          <label htmlFor="hero-town" className="sr-only">
            Town or neighbourhood
          </label>
          <Select
            id="hero-town"
            value={town}
            onChange={(e) => setTown(e.target.value)}
            options={[
              { value: "", label: "Where are you looking?" },
              ...TOWNS.map((t) => ({ value: t.name, label: t.name })),
            ]}
            className="border-transparent bg-canvas shadow-none"
          />
        </div>

        <div>
          <label htmlFor="hero-type" className="sr-only">
            Property type
          </label>
          <Select
            id="hero-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={[
              { value: "", label: "Property type" },
              ...PROPERTY_TYPES.map((t) => ({ value: t.value, label: t.label })),
            ]}
            className="border-transparent bg-canvas shadow-none"
          />
        </div>

        <div>
          <label htmlFor="hero-budget" className="sr-only">
            Maximum rent
          </label>
          <Select
            id="hero-budget"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
            options={rentOptions}
            className="border-transparent bg-canvas shadow-none"
          />
        </div>

        <div>
          <label htmlFor="hero-beds" className="sr-only">
            Bedrooms
          </label>
          <Select
            id="hero-beds"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            options={bedroomOptions}
            className="border-transparent bg-canvas shadow-none"
          />
        </div>

        <Button type="submit" size="lg" className="w-full lg:w-auto lg:px-6">
          <Search className="size-4" />
          <span className="lg:hidden xl:inline">Search houses</span>
        </Button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[11.5px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <SlidersHorizontal className="size-3" /> Popular:
        </span>
        {["Ruiru", "Juja", "Kasarani", "Syokimau"].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              setTown(name);
              router.push(`/properties?town=${encodeURIComponent(name)}`);
            }}
            className="font-medium text-slate-500 transition hover:text-brand"
          >
            {name}
          </button>
        ))}
      </div>
    </form>
  );
}
