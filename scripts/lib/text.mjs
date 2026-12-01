// Helpers shared by the check scripts: page text extraction, normalising and diffing.
import { parse } from "node-html-parser";

/**
 * Turns text into a list of lower-case words. Punctuation, quotes and dashes
 * are dropped, so "doi:10.1/x" and "doi: 10.1/x" give the same words.
 */
export function normaliseWords(text) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/&nbsp;| /g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .filter((word) => word.length > 0);
}

/** Text of an HTML element, with block elements and <br> separated by spaces. */
function elementText(element) {
  for (const node of element.querySelectorAll("script, style, noscript, svg")) {
    node.remove();
  }
  for (const node of element.querySelectorAll(
    "br, p, li, h1, h2, h3, h4, h5, h6, dt, dd, div",
  )) {
    node.insertAdjacentHTML("beforebegin", " ");
    node.insertAdjacentHTML("afterend", " ");
  }
  return element.textContent;
}

/**
 * The main content text of a page.
 * New site: the <main> element without its screen-reader-only page heading.
 * WordPress: everything between the header and the footer template parts.
 */
export function mainText(html) {
  const root = parse(html);
  const main = root.querySelector("main");
  if (main) {
    for (const node of main.querySelectorAll(".sr-only")) {
      node.remove();
    }
    return elementText(main);
  }
  const header = root.querySelector("header.wp-block-template-part");
  const footer = root.querySelector("footer.wp-block-template-part");
  if (!header || !footer) {
    throw new Error(
      "page has neither <main> nor WordPress header and footer parts",
    );
  }
  const start = html.indexOf(header.outerHTML) + header.outerHTML.length;
  const end = html.indexOf(footer.outerHTML);
  if (start < header.outerHTML.length || end < start) {
    throw new Error("could not locate the content between header and footer");
  }
  return elementText(parse(html.slice(start, end)));
}

/**
 * Word-level difference between two word lists, as runs of words that are
 * only in `before` ("missing") or only in `after` ("added").
 */
export function diffWords(before, after) {
  const rows = before.length;
  const cols = after.length;
  // lcs[i][j] = length of the longest common subsequence of before[i:] and after[j:]
  const lcs = Array.from({ length: rows + 1 }, () => new Uint32Array(cols + 1));
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      lcs[i][j] =
        before[i] === after[j]
          ? lcs[i + 1][j + 1] + 1
          : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const changes = [];
  let current = null;
  const push = (kind, word) => {
    if (!current || current.kind !== kind) {
      current = { kind, words: [] };
      changes.push(current);
    }
    current.words.push(word);
  };
  let i = 0;
  let j = 0;
  while (i < rows || j < cols) {
    if (i < rows && j < cols && before[i] === after[j]) {
      current = null;
      i += 1;
      j += 1;
    } else if (j < cols && (i === rows || lcs[i][j + 1] >= lcs[i + 1][j])) {
      push("added", after[j]);
      j += 1;
    } else {
      push("missing", before[i]);
      i += 1;
    }
  }
  return changes.map((change) => ({
    kind: change.kind,
    text: change.words.join(" "),
  }));
}

/** Drops the changes listed in the allowlist (same kind and same normalised text). */
export function withoutAllowed(changes, allowed) {
  const allowedKeys = new Set(
    allowed.map(
      (entry) => `${entry.kind}:${normaliseWords(entry.text).join(" ")}`,
    ),
  );
  return changes.filter(
    (change) => !allowedKeys.has(`${change.kind}:${change.text}`),
  );
}

/** All href and src values in an HTML page. */
export function extractLinks(html) {
  const root = parse(html);
  const links = [];
  for (const element of root.querySelectorAll("[href], [src], [srcset]")) {
    for (const attribute of ["href", "src"]) {
      const value = element.getAttribute(attribute);
      if (value) {
        links.push(value);
      }
    }
    const srcset = element.getAttribute("srcset");
    if (srcset) {
      for (const candidate of srcset.split(",")) {
        const value = candidate.trim().split(/\s+/)[0];
        if (value) {
          links.push(value);
        }
      }
    }
  }
  return links;
}

/**
 * Links glued to the word before them, as in "licensed under<a": the text shows
 * the two words run together. Returns the few characters before each such link.
 */
export function linksWithoutSpaceBefore(html) {
  const found = [];
  for (const match of html.matchAll(/([\p{L}\p{N}:,;]{1,20})<a[\s>]/gu)) {
    found.push(match[1]);
  }
  return found;
}

/** External links (http or https) that do not open in a new tab. */
export function externalLinksWithoutNewTab(html) {
  const root = parse(html);
  return root
    .querySelectorAll("a[href]")
    .filter((anchor) => /^https?:\/\//i.test(anchor.getAttribute("href")))
    .filter((anchor) => anchor.getAttribute("target") !== "_blank")
    .map((anchor) => anchor.getAttribute("href"));
}
