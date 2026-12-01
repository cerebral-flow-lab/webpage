// Checks the published site after a deployment: every page answers, and a
// preview build asks search engines not to list it.
//
//   node scripts/check-deployed.mjs <address>
//
// <address> is where the site was published, such as https://franca-schmid.com/.
// No page may carry the noindex tag; with SITE_PREVIEW=true (a preview build),
// every page must. GitHub Pages can take a moment to serve a
// new deployment, so each page is tried a few times.
import { setTimeout as sleep } from "node:timers/promises";

const PAGES = [
  "",
  "research/",
  "team/",
  "publications/",
  "contact/",
  "cv/",
  "imprint/",
  "privacy/",
];
const ATTEMPTS = 6;
const PAUSE_MS = 10000;
const NOINDEX = /<meta name="robots" content="noindex/;

const address = process.argv[2];
if (!address) {
  console.error("Usage: node scripts/check-deployed.mjs <address>");
  process.exit(1);
}
const root = address.endsWith("/") ? address : `${address}/`;
const expectNoindex = process.env.SITE_PREVIEW === "true";

async function fetchPage(url) {
  let lastProblem = "";
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": "site-deploy-check" },
      });
      if (response.ok) {
        return { html: await response.text() };
      }
      lastProblem = `status ${response.status}`;
    } catch (error) {
      lastProblem = String(error);
    }
    if (attempt < ATTEMPTS) {
      await sleep(PAUSE_MS);
    }
  }
  return { problem: lastProblem };
}

const problems = [];
for (const page of PAGES) {
  const url = `${root}${page}`;
  const result = await fetchPage(url);
  if (result.problem) {
    problems.push(`${url}: ${result.problem}`);
    continue;
  }
  const hasNoindex = NOINDEX.test(result.html);
  if (expectNoindex && !hasNoindex) {
    problems.push(`${url}: preview page without the noindex tag`);
  }
  if (!expectNoindex && hasNoindex) {
    problems.push(`${url}: noindex tag on a build that is not a preview`);
  }
  console.log(`${url}: ok`);
}

if (problems.length > 0) {
  console.error(`Deployment check failed (${problems.length}):`);
  for (const problem of problems) {
    console.error(`  ${problem}`);
  }
  process.exit(1);
}
console.log(`Deployment check passed: ${PAGES.length} pages at ${root}`);
