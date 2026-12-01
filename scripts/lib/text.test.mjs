import { describe, expect, it } from "vitest";
import {
  diffWords,
  externalLinksWithoutNewTab,
  linksWithoutSpaceBefore,
  extractLinks,
  mainText,
  normaliseWords,
  withoutAllowed,
} from "./text.mjs";

describe("normaliseWords", () => {
  it("drops punctuation, case and spacing differences", () => {
    expect(normaliseWords("doi:10.1371/journal")).toEqual(
      normaliseWords("DOI: 10.1371/journal"),
    );
    expect(normaliseWords("brain’s  energy supply – ok")).toEqual([
      "brain",
      "s",
      "energy",
      "supply",
      "ok",
    ]);
  });

  it("keeps letters with accents and digits", () => {
    expect(normaliseWords("Müller, CHF 240’000")).toEqual([
      "müller",
      "chf",
      "240",
      "000",
    ]);
  });
});

describe("mainText", () => {
  it("reads the <main> element without screen-reader headings", () => {
    const html = `<header>Menu</header><main><h1 class="sr-only">Team</h1><p>One</p><p>Two<br>Three</p></main><footer>F</footer>`;
    expect(normaliseWords(mainText(html))).toEqual(["one", "two", "three"]);
  });

  it("reads WordPress pages between header and footer parts", () => {
    const html = `<body><header class="wp-block-template-part">Menu</header><div><p>Body text</p></div><footer class="wp-block-template-part">Foot</footer></body>`;
    expect(normaliseWords(mainText(html))).toEqual(["body", "text"]);
  });

  it("fails loudly on a page it cannot read", () => {
    expect(() => mainText("<p>no structure</p>")).toThrow();
  });
});

describe("diffWords", () => {
  it("finds nothing in equal lists", () => {
    expect(diffWords(["a", "b"], ["a", "b"])).toEqual([]);
  });

  it("reports missing and added runs", () => {
    expect(diffWords(["a", "b", "c", "d"], ["a", "x", "y", "d"])).toEqual([
      { kind: "added", text: "x y" },
      { kind: "missing", text: "b c" },
    ]);
  });
});

describe("withoutAllowed", () => {
  it("removes listed changes only", () => {
    const changes = [
      { kind: "missing", text: "created by wordpress" },
      { kind: "added", text: "new" },
    ];
    expect(
      withoutAllowed(changes, [
        { kind: "missing", text: "Created by WordPress" },
      ]),
    ).toEqual([{ kind: "added", text: "new" }]);
  });
});

describe("extractLinks", () => {
  it("collects href, src and every srcset candidate", () => {
    const html = `<a href="/team/">T</a><img src="/a.webp" srcset="/a-1.webp 1x, /a-2.webp 2x">`;
    expect(extractLinks(html)).toEqual([
      "/team/",
      "/a.webp",
      "/a-1.webp",
      "/a-2.webp",
    ]);
  });
});

describe("linksWithoutSpaceBefore", () => {
  it("finds a link glued to the word before it", () => {
    const html = `<p>licensed under<a href="x">CC</a>, see <a href="y">here</a>, (<a href="z">z</a>)</p>`;
    expect(linksWithoutSpaceBefore(html)).toEqual(["under"]);
  });

  it("finds a link glued to a colon", () => {
    expect(linksWithoutSpaceBefore(`statement:<a href="x">X</a>`)).toEqual([
      "statement:",
    ]);
  });

  it("ignores links after a tag or a space", () => {
    expect(
      linksWithoutSpaceBefore(`<li><a href="x">X</a></li> <a href="y">Y</a>`),
    ).toEqual([]);
  });
});

describe("externalLinksWithoutNewTab", () => {
  it("lists external links without target=_blank", () => {
    const html = `<a href="https://a.org" target="_blank">A</a><a href="https://b.org">B</a><a href="/team/">T</a><a href="mailto:x@y.ch">M</a>`;
    expect(externalLinksWithoutNewTab(html)).toEqual(["https://b.org"]);
  });
});
