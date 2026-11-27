import type { Prisma } from "@prisma/client";

export const propertyCardInclude = {
  images: { orderBy: { sortOrder: "asc" }, take: 1 },
  landlord: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      landlordProfile: { select: { verified: true } },
    },
  },
} satisfies Prisma.PropertyInclude;

export type PropertyCardData = Prisma.PropertyGetPayload<{
  include: typeof propertyCardInclude;
}>;

export type PropertyDetailData = Prisma.PropertyGetPayload<{
  include: {
    images: true;
    amenities: true;
    landlord: {
      include: {
        landlordProfile: true;
        properties: { where: { listingStatus: "APPROVED"; status: "AVAILABLE" } };
      };
    };
  };
}>;
