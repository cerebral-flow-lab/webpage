// Compares the text of each built page with the same page on the live site,
// word by word, so no text is lost or changed by accident.
//
//   node scripts/compare-live.mjs               compare with https://franca-schmid.com
//   node scripts/compare-live.mjs --from <dir>  compare with saved copies <dir>/page-<name>.html
//   COMPARE_LIVE=skip                           skip, e.g. without network
//
// Intended differences are listed in scripts/compare-allowlist.json.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import {
  diffWords,
  mainText,
  normaliseWords,
  withoutAllowed,
} from "./lib/text.mjs";

const LIVE = process.env.LIVE_SITE ?? "https://franca-schmid.com";
const DIST = new URL("../dist/", import.meta.url).pathname;
const ALLOWLIST = JSON.parse(
  readFileSync(new URL("./compare-allowlist.json", import.meta.url), "utf8"),
);
const PAGES = [
  { name: "home", path: "/" },
  { name: "research", path: "/research/" },
  { name: "team", path: "/team/" },
  { name: "publications", path: "/publications/" },
  { name: "contact", path: "/contact/" },
  { name: "cv", path: "/cv/" },
];
const PAUSE_MS = 1500;
const ATTEMPTS = 4;

async function fetchLive(path) {
  const address = `${LIVE}${path}`;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    const response = await fetch(address, {
      headers: { "user-agent": "site-text-check" },
    });
    if (response.ok) {
      return response.text();
    }
    if (response.status !== 429 || attempt === ATTEMPTS) {
      throw new Error(`${address} answered ${response.status}`);
    }
    const waitSeconds =
      Number(response.headers.get("retry-after")) || attempt * 10;
    console.log(`  ${address}: too many requests, waiting ${waitSeconds}s`);
    await sleep(waitSeconds * 1000);
  }
  throw new Error(`${address} could not be fetched`);
}

if (process.env.COMPARE_LIVE === "skip") {
  console.log("Live comparison skipped (COMPARE_LIVE=skip).");
  process.exit(0);
}

const fromIndex = process.argv.indexOf("--from");
const savedDir = fromIndex === -1 ? null : process.argv[fromIndex + 1];

let failed = false;
for (const [index, page] of PAGES.entries()) {
  const builtFile = join(DIST, page.path, "index.html");
  if (!existsSync(builtFile)) {
    console.error(
      `${page.path}: not built (${builtFile} missing); run pnpm build first.`,
    );
    failed = true;
    continue;
  }
  let liveHtml;
  if (savedDir) {
    liveHtml = readFileSync(join(savedDir, `page-${page.name}.html`), "utf8");
  } else {
    if (index > 0) {
      await sleep(PAUSE_MS);
    }
    liveHtml = await fetchLive(page.path);
  }
  const liveWords = normaliseWords(mainText(liveHtml));
  const builtWords = normaliseWords(mainText(readFileSync(builtFile, "utf8")));
  const changes = withoutAllowed(
    diffWords(liveWords, builtWords),
    ALLOWLIST[page.name] ?? [],
  );
  if (changes.length === 0) {
    console.log(`${page.path}: same text (${builtWords.length} words)`);
    continue;
  }
  failed = true;
  console.error(
    `${page.path}: ${changes.length} difference(s) to ${savedDir ?? LIVE}`,
  );
  for (const change of changes) {
    console.error(
      `  ${change.kind === "missing" ? "- only live:" : "+ only new: "} ${change.text}`,
    );
  }
}

if (failed) {
  console.error(
    "\nText comparison failed. Fix the text, or list an intended difference in scripts/compare-allowlist.json.",
  );
  process.exit(1);
}
console.log("Text comparison passed.");
