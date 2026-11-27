import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BackLink, PageHeader } from "@/components/page-header";
import { PropertyForm } from "@/components/forms/property-form";

export const metadata: Metadata = { title: "Add property" };

export default async function NewPropertyPage() {
  const user = await requireRole("LANDLORD", "ADMIN");

  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <div className="space-y-5">
      <BackLink href="/landlord/listings" label="Back to listings" />
      <PageHeader
        eyebrow="New listing"
        title="Add a rental property"
        description="Accurate listings get approved faster and attract serious tenants. All fields marked with the browser's required indicator must be filled."
      />

      <PropertyForm
        mode="create"
        categories={
          categories.length > 0
            ? categories
            : [
                { slug: "BEDSITTER", name: "Bedsitter" },
                { slug: "STUDIO", name: "Studio" },
                { slug: "ONE_BEDROOM", name: "1 Bedroom" },
                { slug: "TWO_BEDROOM", name: "2 Bedrooms" },
                { slug: "THREE_BEDROOM", name: "3 Bedrooms" },
                { slug: "FOUR_BEDROOM", name: "4 Bedrooms" },
                { slug: "FAMILY_HOUSE", name: "Family House" },
                { slug: "COMMERCIAL", name: "Commercial Space" },
              ]
        }
        values={{
          title: "",
          description: "",
          rent: "",
          depositMonths: "1",
          propertyType: "TWO_BEDROOM",
          bedrooms: "2",
          bathrooms: "1",
          town: "Ruiru",
          estate: "",
          address: "",
          latitude: "",
          longitude: "",
          showExactLocation: false,
          water: "Available",
          electricity: "Available",
          parking: "Available",
          security: "",
          contactName: user.name,
          contactPhone: user.phone ?? "",
          availableFrom: "",
          status: "AVAILABLE",
          amenities: [],
          images: [],
        }}
      />
    </div>
  );
}
