import { describe, expect, it } from "vitest";
import {
  buildQueryString,
  formatKes,
  normaliseKenyanPhone,
  safeRedirectPath,
  slugify,
  truncate,
} from "@/lib/utils";

describe("formatKes", () => {
  it("formats whole shillings with thousands separators", () => {
    expect(formatKes(18500)).toBe("KSh 18,500");
    expect(formatKes(0)).toBe("KSh 0");
  });

  it("handles missing values", () => {
    expect(formatKes(null)).toBe("KSh —");
    expect(formatKes(undefined)).toBe("KSh —");
    expect(formatKes(Number.NaN)).toBe("KSh —");
  });
});

describe("slugify", () => {
  it("creates URL-safe slugs", () => {
    expect(slugify("Modern 2-bedroom apartment in Kamakis, Ruiru")).toBe(
      "modern-2-bedroom-apartment-in-kamakis-ruiru",
    );
  });

  it("collapses punctuation and whitespace", () => {
    expect(slugify("  Gated  compound -- with CCTV!  ")).toBe("gated-compound-with-cctv");
  });
});

describe("normaliseKenyanPhone", () => {
  it("accepts the common Kenyan formats", () => {
    expect(normaliseKenyanPhone("0712345678")).toBe("+254712345678");
    expect(normaliseKenyanPhone("0712 345 678")).toBe("+254712345678");
    expect(normaliseKenyanPhone("+254712345678")).toBe("+254712345678");
    expect(normaliseKenyanPhone("254712345678")).toBe("+254712345678");
  });

  it("rejects invalid numbers", () => {
    expect(normaliseKenyanPhone("12345")).toBeNull();
    expect(normaliseKenyanPhone("0612345678")).toBeNull();
  });
});

describe("buildQueryString", () => {
  it("merges updates into existing params", () => {
    const qs = buildQueryString({ town: "Ruiru", page: "2" }, { page: "1" });
    expect(qs).toBe("town=Ruiru&page=1");
  });

  it("removes params set to null", () => {
    expect(buildQueryString({ town: "Ruiru", type: "STUDIO" }, { type: null })).toBe("town=Ruiru");
  });

  it("appends array values", () => {
    const qs = buildQueryString({}, { amenities: ["Parking", "CCTV"] });
    expect(qs).toBe("amenities=Parking&amenities=CCTV");
  });
});

describe("safeRedirectPath", () => {
  it("allows internal paths", () => {
    expect(safeRedirectPath("/landlord")).toBe("/landlord");
  });

  it("blocks open redirects", () => {
    expect(safeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(safeRedirectPath(undefined)).toBe("/dashboard");
  });
});

describe("truncate", () => {
  it("keeps short text untouched", () => {
    expect(truncate("short", 10)).toBe("short");
  });

  it("truncates and adds an ellipsis", () => {
    expect(truncate("abcdefghij", 5)).toBe("abcde…");
  });
});
