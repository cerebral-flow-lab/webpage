import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ASSETS, drawAll } from "./diagrams.mjs";

describe("README diagrams", () => {
  const files = drawAll();

  it("draws a light and a dark file for each diagram", () => {
    expect(Object.keys(files).sort()).toEqual([
      "banner-dark.svg",
      "banner-light.svg",
      "content-dark.svg",
      "content-light.svg",
      "release-dark.svg",
      "release-light.svg",
    ]);
  });

  it("matches the committed files; run node scripts/diagrams.mjs when it fails", () => {
    for (const [name, svg] of Object.entries(files)) {
      expect(readFileSync(join(ASSETS, name), "utf8"), name).toBe(svg);
    }
  });

  it("gives every drawing a text label for screen readers", () => {
    for (const svg of Object.values(files)) {
      expect(svg).toMatch(/role="img" aria-label="[^"]+"/);
    }
  });
});
