"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "@/lib/action-state";

const saveSearchSchema = z.object({
  name: z.string().trim().min(1).max(80).optional().or(z.literal("")),
  filters: z.string().min(2).max(4000),
});

/** Persist the current search filters so the tenant is alerted about new matches. */
export async function saveSearchAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (user.role === "ADMIN") return { status: "error", message: "Admins cannot save searches." };

  const parsed = saveSearchSchema.safeParse({
    name: formData.get("name"),
    filters: formData.get("filters"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Invalid search filters." };
  }

  const filters = parsed.data.filters.trim();
  const existing = await prisma.savedSearch.findFirst({
    where: { userId: user.id, filters },
    select: { id: true },
  });
  if (existing) {
    return { status: "success", message: "This search is already saved." };
  }

  await prisma.savedSearch.create({
    data: {
      userId: user.id,
      name: parsed.data.name?.trim() || null,
      filters,
    },
  });

  revalidatePath("/dashboard");
  return { status: "success", message: "Search saved — we'll alert you about new matches." };
}

export async function deleteSavedSearchAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.savedSearch.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/dashboard");
}
