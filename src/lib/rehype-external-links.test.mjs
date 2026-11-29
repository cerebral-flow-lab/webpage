import { describe, expect, it } from "vitest";
import rehypeExternalLinks from "./rehype-external-links.mjs";

const link = (href) => ({
  type: "element",
  tagName: "a",
  properties: { href },
  children: [],
});

describe("rehypeExternalLinks", () => {
  it("adds target and rel to external links only, also when nested", () => {
    const external = link("https://example.org");
    const internal = link("/team/");
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [external, internal],
        },
      ],
    };
    rehypeExternalLinks()(tree);
    expect(external.properties).toEqual({
      href: "https://example.org",
      target: "_blank",
      rel: ["noopener", "noreferrer"],
    });
    expect(internal.properties).toEqual({ href: "/team/" });
  });
});
