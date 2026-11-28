import type { Property } from "@prisma/client";

export type ListingHealth = {
  score: number;
  issues: string[];
  tips: string[];
};

/**
 * Listing health score — how complete and current a listing is. A weak listing
 * converts poorly; this gives landlords an explicit checklist.
 */
export function listingHealth(
  property: Pick<Property, "description" | "estate" | "security" | "updatedAt"> & {
    images?: Array<{ url: string }>;
    amenities?: Array<{ name: string }>;
  },
): ListingHealth {
  const issues: string[] = [];
  const photos = property.images?.length ?? 0;

  if (photos === 0) issues.push("Add at least one photo — listings without photos get few views");
  else if (photos < 3) issues.push("Add at least 3 photos (interior + exterior)");
  if ((property.description ?? "").length < 80) issues.push("Write a fuller description (rooms, utilities, surroundings)");
  if (!property.estate) issues.push("Add the estate or neighbourhood");
  if (!property.security) issues.push("Add security details (gated, guard, CCTV)");
  if ((property.amenities?.length ?? 0) < 3) issues.push("Add amenities (water source, parking, wardrobes…)");
  if (property.updatedAt && Date.now() - new Date(property.updatedAt).getTime() > 60 * 24 * 60 * 60 * 1000)
    issues.push("Listing is stale — update availability and photos");

  const score = Math.max(20, 100 - issues.length * 20);
  const tips = issues.slice(0, 3);

  return { score, issues, tips };
}

export function healthLabel(score: number): { label: string; tone: "green" | "amber" | "red" } {
  if (score >= 80) return { label: "Good", tone: "green" };
  if (score >= 60) return { label: "Needs work", tone: "amber" };
  return { label: "Weak", tone: "red" };
}
