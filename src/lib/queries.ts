import "server-only";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { propertyCardInclude, type PropertyCardData } from "@/lib/types";
import { searchSchema } from "@/lib/validators";

export const PAGE_SIZE = 9;

export type SearchFilters = {
  q?: string;
  town?: string;
  estate?: string;
  type?: string;
  minRent?: number;
  maxRent?: number;
  bedrooms?: number;
  amenities: string[];
  verified: boolean;
  sort: "relevant" | "newest" | "price_asc" | "price_desc";
  page: number;
  view: "grid" | "list" | "map";
};

export function parseSearchParams(
  input: Record<string, string | string[] | undefined>,
): SearchFilters {
  const single = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const amenitiesRaw = input.amenities;
  const amenities = Array.isArray(amenitiesRaw)
    ? amenitiesRaw
    : typeof amenitiesRaw === "string" && amenitiesRaw.length > 0
      ? [amenitiesRaw]
      : [];

  const parsed = searchSchema.safeParse({
    q: single(input.q) || undefined,
    town: single(input.town) || undefined,
    estate: single(input.estate) || undefined,
    type: single(input.type) || undefined,
    minRent: single(input.minRent) || undefined,
    maxRent: single(input.maxRent) || undefined,
    bedrooms: single(input.bedrooms) || undefined,
    amenities,
    verified: single(input.verified) === "1" ? "1" : undefined,
    sort: single(input.sort) ?? "relevant",
    page: single(input.page) ?? 1,
    view: single(input.view) ?? "grid",
  });

  if (!parsed.success) {
    return { amenities: [], verified: false, sort: "relevant", page: 1, view: "grid" };
  }

  return {
    q: parsed.data.q,
    town: parsed.data.town,
    estate: parsed.data.estate,
    type: parsed.data.type,
    minRent: parsed.data.minRent,
    maxRent: parsed.data.maxRent,
    bedrooms: parsed.data.bedrooms,
    amenities: parsed.data.amenities ?? [],
    verified: Boolean(parsed.data.verified),
    sort: parsed.data.sort,
    page: parsed.data.page,
    view: parsed.data.view,
  };
}

export function buildPropertyWhere(filters: SearchFilters): Prisma.PropertyWhereInput {
  const where: Prisma.PropertyWhereInput = {
    deletedAt: null,
    listingStatus: "APPROVED",
    status: "AVAILABLE",
  };

  if (filters.town) where.town = { equals: filters.town };
  if (filters.estate) where.estate = { contains: filters.estate };
  if (filters.type) where.propertyType = filters.type;

  if (filters.minRent != null || filters.maxRent != null) {
    where.rent = {
      ...(filters.minRent != null ? { gte: filters.minRent } : {}),
      ...(filters.maxRent != null ? { lte: filters.maxRent } : {}),
    };
  }

  if (filters.bedrooms != null) {
    where.bedrooms = filters.bedrooms >= 4 ? { gte: 4 } : filters.bedrooms;
  }

  if (filters.verified) {
    where.landlord = { landlordProfile: { verified: true } };
  }

  if (filters.amenities.length > 0) {
    where.AND = filters.amenities.map((name) => ({
      amenities: { some: { name } },
    }));
  }

  if (filters.q) {
    const term = filters.q.trim();
    where.OR = [
      { title: { contains: term } },
      { description: { contains: term } },
      { estate: { contains: term } },
      { town: { contains: term } },
      { address: { contains: term } },
    ];
  }

  return where;
}

function buildOrderBy(
  sort: SearchFilters["sort"],
): Prisma.PropertyOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ rent: "asc" }, { createdAt: "desc" }];
    case "price_desc":
      return [{ rent: "desc" }, { createdAt: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    default:
      return [{ featured: "desc" }, { createdAt: "desc" }];
  }
}

export async function searchProperties(filters: SearchFilters): Promise<{
  items: PropertyCardData[];
  total: number;
  totalPages: number;
  page: number;
}> {
  const where = buildPropertyWhere(filters);
  const skip = (filters.page - 1) * PAGE_SIZE;

  const [items, total] = await Promise.all([
    prisma.property.findMany({
      where,
      include: propertyCardInclude,
      orderBy: buildOrderBy(filters.sort),
      skip,
      take: PAGE_SIZE,
    }),
    prisma.property.count({ where }),
  ]);

  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    page: filters.page,
  };
}

export type MapPin = {
  id: string;
  title: string;
  rent: number;
  town: string;
  estate: string | null;
  bedrooms: number;
  propertyType: string;
  image: string | null;
  lat: number;
  lng: number;
  featured: boolean;
};

export async function searchMapPins(filters: SearchFilters): Promise<MapPin[]> {
  const where = buildPropertyWhere(filters);
  const rows = await prisma.property.findMany({
    where: {
      ...where,
      latitude: { not: null },
      longitude: { not: null },
    },
    select: {
      id: true,
      title: true,
      rent: true,
      town: true,
      estate: true,
      bedrooms: true,
      propertyType: true,
      latitude: true,
      longitude: true,
      showExactLocation: true,
      featured: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
    },
    take: 300,
  });

  const { publicCoords } = await import("@/lib/geo");

  return rows.flatMap((row) => {
    const coords = publicCoords({
      id: row.id,
      latitude: row.latitude,
      longitude: row.longitude,
      showExactLocation: row.showExactLocation,
    });
    if (!coords) return [];
    return [
      {
        id: row.id,
        title: row.title,
        rent: row.rent,
        town: row.town,
        estate: row.estate,
        bedrooms: row.bedrooms,
        propertyType: row.propertyType,
        image: row.images[0]?.url ?? null,
        lat: coords.lat,
        lng: coords.lng,
        featured: row.featured,
      },
    ];
  });
}

export async function getFavoriteIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const rows = await prisma.favorite.findMany({
    where: { userId },
    select: { propertyId: true },
  });
  return new Set(rows.map((row) => row.propertyId));
}
