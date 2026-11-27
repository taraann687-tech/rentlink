import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BackLink, PageHeader } from "@/components/page-header";
import { PropertyForm } from "@/components/forms/property-form";

export const metadata: Metadata = { title: "Edit property" };

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole("LANDLORD", "ADMIN");

  const property = await prisma.property.findFirst({
    where: { id, deletedAt: null },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      amenities: true,
    },
  });

  if (!property) notFound();
  if (property.landlordId !== user.id && user.role !== "ADMIN") notFound();

  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <div className="space-y-5">
      <BackLink href="/landlord/listings" label="Back to listings" />
      <PageHeader
        eyebrow="Edit listing"
        title={property.title}
        description="Update the details below. Changes to rent or availability apply immediately."
      />

      {property.rejectionReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] leading-6 text-red-700">
          <span className="font-semibold">Moderation note:</span> {property.rejectionReason}
          <span className="block text-[11.5px] text-red-600/80">
            Saving your changes resubmits the listing for review.
          </span>
        </div>
      )}

      <PropertyForm
        mode="edit"
        categories={categories}
        values={{
          id: property.id,
          title: property.title,
          description: property.description,
          rent: String(property.rent),
          depositMonths: String(property.depositMonths),
          propertyType: property.propertyType,
          bedrooms: String(property.bedrooms),
          bathrooms: String(property.bathrooms),
          town: property.town,
          estate: property.estate ?? "",
          address: property.address ?? "",
          latitude: property.latitude != null ? String(property.latitude) : "",
          longitude: property.longitude != null ? String(property.longitude) : "",
          showExactLocation: property.showExactLocation,
          water: property.water,
          electricity: property.electricity,
          parking: property.parking,
          security: property.security ?? "",
          contactName: property.contactName,
          contactPhone: property.contactPhone,
          availableFrom: property.availableFrom
            ? property.availableFrom.toISOString().slice(0, 10)
            : "",
          status: property.status,
          amenities: property.amenities.map((amenity) => amenity.name),
          images: property.images.map((image) => ({ id: image.id, url: image.url })),
        }}
      />
    </div>
  );
}
