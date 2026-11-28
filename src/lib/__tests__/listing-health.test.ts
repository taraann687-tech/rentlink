import { describe, expect, it } from "vitest";
import { healthLabel, listingHealth } from "@/lib/listing-health";

const base = {
  description:
    "A bright two-bedroom apartment with an open lounge, borehole water, gated compound with a guard, CCTV, and parking for two cars.",
  estate: "Kamakis",
  security: "Gated with a guard",
  updatedAt: new Date(),
} as const;

describe("listingHealth", () => {
  it("scores a complete, fresh listing highly", () => {
    const health = listingHealth({
      ...base,
      images: [{ url: "a" }, { url: "b" }, { url: "c" }],
      amenities: [{ name: "Water" }, { name: "Parking" }, { name: "Wardrobes" }],
    });
    expect(health.score).toBe(100);
    expect(health.issues).toHaveLength(0);
    expect(healthLabel(health.score).label).toBe("Good");
  });

  it("flags missing photos, estate and amenities", () => {
    const health = listingHealth({
      ...base,
      description: "Short.",
      estate: null,
      amenities: [],
    });
    expect(health.issues.length).toBeGreaterThanOrEqual(4);
    expect(health.score).toBeLessThan(100);
  });

  it("flags stale listings", () => {
    const health = listingHealth({
      ...base,
      images: [{ url: "a" }, { url: "b" }, { url: "c" }],
      amenities: [{ name: "Water" }, { name: "Parking" }, { name: "Wardrobes" }],
      updatedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    });
    expect(health.issues.some((issue) => issue.includes("stale"))).toBe(true);
  });

  it("never scores below 20", () => {
    const health = listingHealth({ description: "", estate: null, security: null, updatedAt: new Date() });
    expect(health.score).toBe(20);
    expect(healthLabel(health.score).tone).toBe("red");
  });
});
