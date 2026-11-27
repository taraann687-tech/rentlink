"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export type FavoriteResult = { ok: boolean; favorited: boolean; message?: string };

export async function toggleFavoriteAction(propertyId: string): Promise<FavoriteResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, favorited: false, message: "Please log in to save properties." };
  }

  const property = await prisma.property.findFirst({
    where: { id: propertyId, deletedAt: null },
    select: { id: true, landlordId: true },
  });
  if (!property) {
    return { ok: false, favorited: false, message: "This property is no longer available." };
  }
  if (property.landlordId === user.id) {
    return { ok: false, favorited: false, message: "You cannot save your own listing." };
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_propertyId: { userId: user.id, propertyId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/dashboard/favorites");
    revalidatePath(`/properties/${propertyId}`);
    return { ok: true, favorited: false };
  }

  await prisma.favorite.create({ data: { userId: user.id, propertyId } });
  revalidatePath("/dashboard/favorites");
  revalidatePath(`/properties/${propertyId}`);
  return { ok: true, favorited: true };
}
