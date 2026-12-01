import { describe, expect, it } from "vitest";
import { externalAttrs, isExternal } from "./links";

describe("externalAttrs", () => {
  it("opens http and https links in a new tab", () => {
    expect(externalAttrs("https://orcid.org/x")).toEqual({
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(isExternal("http://example.org")).toBe(true);
  });

  it("leaves internal and mail links alone", () => {
    expect(externalAttrs("/research/")).toEqual({});
    expect(externalAttrs("mailto:a@b.ch")).toEqual({});
  });
});
