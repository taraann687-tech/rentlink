import { describe, expect, it } from "vitest";
import { formatResponseLabel } from "@/lib/landlord-stats";

describe("formatResponseLabel", () => {
  it("uses hours for quick responders", () => {
    expect(formatResponseLabel(30)).toBe("Usually replies within an hour");
    expect(formatResponseLabel(120)).toBe("Usually replies within 2 hours");
    expect(formatResponseLabel(60)).toBe("Usually replies within 1 hour");
  });

  it("uses days for slow responders", () => {
    expect(formatResponseLabel(60 * 24)).toBe("Usually replies within 1 day");
    expect(formatResponseLabel(60 * 24 * 3)).toBe("Usually replies within 3 days");
  });

  it("never says zero hours or days", () => {
    expect(formatResponseLabel(59)).toBe("Usually replies within an hour");
    expect(formatResponseLabel(60 * 23)).toBe("Usually replies within 23 hours");
  });
});
