import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { PropertyCard } from "@/components/property-card";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { propertyCardInclude } from "@/lib/types";

export const metadata: Metadata = { title: "Saved properties" };

export default async function FavoritesPage() {
  const user = await requireRole("TENANT");

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      property: { include: propertyCardInclude },
    },
  });

  const available = favorites.filter(
    (favorite) => !favorite.property.deletedAt && favorite.property.listingStatus === "APPROVED",
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Your shortlist"
        title="Saved properties"
        description="Homes you saved for later. We flag anything that has been rented or removed."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/properties">Find more houses</Link>
          </Button>
        }
      />

      {available.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved properties yet"
          description="Tap the heart on any listing to save it here and compare later."
          action={{ label: "Browse properties", href: "/properties" }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {available.map((favorite) => (
            <div key={favorite.id} className="relative">
              <PropertyCard property={favorite.property} favorited isAuthenticated />
              {favorite.property.status !== "AVAILABLE" && (
                <span className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-ink/80 px-3 py-1.5 text-center text-[11px] font-medium text-white">
                  No longer available
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {favorites.length > available.length && (
        <p className="text-[12px] text-slate-400">
          {favorites.length - available.length} saved{" "}
          {favorites.length - available.length === 1 ? "listing is" : "listings are"} no longer
          public.
        </p>
      )}
    </div>
  );
}
