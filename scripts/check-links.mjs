// Checks the built site in dist/: every internal link and image points to a
// file that exists, nothing points back to the old WordPress site, and no link
// is glued to the word before it.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import config from "../astro.config.mjs";
import {
  externalLinksWithoutNewTab,
  extractLinks,
  linksWithoutSpaceBefore,
} from "./lib/text.mjs";

const DIST = new URL("../dist/", import.meta.url).pathname;
const BASE = (config.base ?? "/").replace(/\/+$/, "");
const FORBIDDEN = [
  /wordpress\.com/i,
  /\/wp-content\//i,
  /francaschmid\.wordpress/i,
];

function htmlFiles(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      files.push(...htmlFiles(path));
    } else if (name.endsWith(".html")) {
      files.push(path);
    }
  }
  return files;
}

/** The file in dist/ that answers an internal address, or null when none does. */
function targetFile(address, pageFile) {
  const withoutHash = address.split("#")[0].split("?")[0];
  if (withoutHash === "") {
    return pageFile;
  }
  let path;
  if (withoutHash.startsWith("/")) {
    if (BASE && !withoutHash.startsWith(`${BASE}/`)) {
      return null;
    }
    path = join(DIST, withoutHash.slice(BASE.length));
  } else {
    path = join(pageFile, "..", withoutHash);
  }
  if (existsSync(path) && statSync(path).isFile()) {
    return path;
  }
  const index = join(path, "index.html");
  return existsSync(index) ? index : null;
}

if (!existsSync(DIST)) {
  console.error("dist/ is missing; run pnpm build first.");
  process.exit(1);
}

const problems = [];
const pages = htmlFiles(DIST);
for (const file of pages) {
  const page = relative(DIST, file);
  const html = readFileSync(file, "utf8");
  for (const pattern of FORBIDDEN) {
    if (pattern.test(html)) {
      problems.push(`${page}: still mentions ${pattern}`);
    }
  }
  for (const before of linksWithoutSpaceBefore(html)) {
    problems.push(
      `${page}: link glued to the text before it, after "${before}"`,
    );
  }
  for (const href of externalLinksWithoutNewTab(html)) {
    problems.push(`${page}: external link does not open in a new tab ${href}`);
  }
  for (const link of extractLinks(html)) {
    if (/^(https?:|mailto:|tel:|data:)/i.test(link) || link.startsWith("//")) {
      continue;
    }
    if (!targetFile(link, file)) {
      problems.push(`${page}: broken link ${link}`);
    }
    if (
      link.startsWith("/") &&
      !link.split("#")[0].includes(".") &&
      !link.split("#")[0].endsWith("/")
    ) {
      problems.push(`${page}: page link without trailing slash ${link}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`Link check failed (${problems.length}):`);
  for (const problem of problems) {
    console.error(`  ${problem}`);
  }
  process.exit(1);
}
console.log(
  `Link check passed: ${pages.length} pages, no broken internal links, no WordPress addresses, external links open in a new tab.`,
);
