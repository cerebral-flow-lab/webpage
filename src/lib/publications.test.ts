import { describe, expect, it } from "vitest";
import { groupByYear, publicationHref, splitAuthors } from "./publications";

describe("splitAuthors", () => {
  it("marks the name wherever it appears", () => {
    expect(splitAuthors("R Epp, F Schmid, P Jenny", "F Schmid")).toEqual([
      { text: "R Epp, ", highlight: false },
      { text: "F Schmid", highlight: true },
      { text: ", P Jenny", highlight: false },
    ]);
  });

  it("handles the name alone and a list without it", () => {
    expect(splitAuthors("F Schmid", "F Schmid")).toEqual([
      { text: "F Schmid", highlight: true },
    ]);
    expect(splitAuthors("A B, C D", "F Schmid")).toEqual([
      { text: "A B, C D", highlight: false },
    ]);
  });
});

describe("groupByYear", () => {
  it("groups neighbours with the same year and keeps the order", () => {
    const groups = groupByYear([
      { year: 2026, id: "a" },
      { year: 2026, id: "b" },
      { year: 2024, id: "c" },
    ]);
    expect(groups.map((g) => [g.year, g.items.map((i) => i.id)])).toEqual([
      [2026, ["a", "b"]],
      [2024, ["c"]],
    ]);
  });
});

describe("publicationHref", () => {
  it("prefers the own URL, then the DOI, else nothing", () => {
    expect(
      publicationHref({ doi: "10.1/x", url: "https://example.org/x" }),
    ).toBe("https://example.org/x");
    expect(publicationHref({ doi: "10.1/x" })).toBe("https://doi.org/10.1/x");
    expect(publicationHref({})).toBeUndefined();
  });
});
