import { describe, expect, it } from "vitest";
import { parseCsv, toCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("parses simple rows", () => {
    expect(parseCsv("a,b,c\n1,2,3")).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
  });

  it("handles quoted fields containing commas", () => {
    expect(parseCsv('title,rent\n"Modern 1-bedroom, gated",18000')).toEqual([
      ["title", "rent"],
      ["Modern 1-bedroom, gated", "18000"],
    ]);
  });

  it("handles escaped quotes", () => {
    expect(parseCsv('name\n"2 bed, ""luxury"""')).toEqual([
      ["name"],
      ['2 bed, "luxury"'],
    ]);
  });

  it("handles CRLF line endings", () => {
    expect(parseCsv("a,b\r\n1,2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("ignores a trailing empty line", () => {
    expect(parseCsv("a\n1\n")).toEqual([["a"], ["1"]]);
  });
});

describe("toCsv", () => {
  it("escapes commas, quotes and newlines", () => {
    const csv = toCsv([["a,b", 'say "hi"', "line\nbreak"]]);
    expect(csv).toBe('"a,b","say ""hi""","line\nbreak"');
  });

  it("round-trips through parseCsv", () => {
    const rows = [
      ["title", "estate"],
      ["Modern, gated 2-bed", 'Kamakis "A"'],
    ];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});
