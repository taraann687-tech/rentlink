import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import prisma from "@/lib/prisma";
import { TOWN_SEO } from "@/lib/towns-seo";
import { formatKes } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Locations we cover — RentLink Kenya",
  description:
    "Rental houses by town: Ruiru, Juja, Thika, Kiambu, Nairobi, Kahawa Sukari, Kasarani, Roysambu, Syokimau and Kitengela.",
};

// Rendered on demand: counts come from live listings.
export const dynamic = "force-dynamic";

export default async function LocationsPage() {
  const groups = await prisma.property.groupBy({
    by: ["town"],
    where: { deletedAt: null, listingStatus: "APPROVED", status: "AVAILABLE" },
    _count: { _all: true },
    _min: { rent: true },
  });
  const byTown = new Map(groups.map((row) => [row.town, { count: row._count._all, minRent: row._min.rent }]));

  return (
    <div className="bg-canvas">
      <section className="border-b border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <Badge tone="brand">Coverage</Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[40px]">
            Towns &amp; estates we cover
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-slate-600">
            Browse live rentals town by town. Each page shows available homes, typical rent bands
            and what it&apos;s actually like to rent there.
          </p>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOWN_SEO.map((town) => {
            const stats = byTown.get(town.name);
            return (
              <Link
                key={town.slug}
                href={`/rent/${town.slug}`}
                className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                  <MapPin className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15px] font-bold text-ink group-hover:text-brand">
                      {town.name}
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-slate-300 group-hover:text-brand" />
                  </p>
                  <p className="text-[11.5px] text-slate-400">{town.county}</p>
                  <p className="mt-1 text-[12px] text-slate-500">
                    {stats?.count ? (
                      <>
                        <span className="font-semibold text-ink">{stats.count}</span> available · from{" "}
                        {formatKes(stats.minRent ?? 0)}
                      </>
                    ) : (
                      <>No live listings yet</>
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
