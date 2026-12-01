// Draws the README banner and diagrams as SVG, one file per colour mode, into
// docs/assets/. GitHub shows an SVG through <img>, where CSS variables do not
// reach, so each mode gets its own file with the colours written out. The style
// follows the HTML page design of ps-ops: one coloured block per step with a
// numbered uppercase title, monospace lines inside, one arrow between blocks and
// a grey bar for what holds everywhere.
//
//   node scripts/diagrams.mjs        writes docs/assets/*.svg
//
// scripts/diagrams.test.mjs fails when the committed files differ from a fresh run.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ASSETS = new URL("../docs/assets/", import.meta.url).pathname;

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const THEMES = {
  light: {
    bg: "#ffffff",
    panel: "#f8f9fa",
    ink: "#202124",
    muted: "#5f6368",
    line: "#dadce0",
    ops: "#1a73e8",
    opsBg: "#e8f0fe",
    steer: "#b06000",
    steerBg: "#fef7e0",
    guard: "#188038",
    guardBg: "#e6f4ea",
    opt: "#7b1fa2",
    optBg: "#f3e8fd",
  },
  dark: {
    bg: "#17181a",
    panel: "#212226",
    ink: "#e8eaed",
    muted: "#9aa0a6",
    line: "#3c4043",
    ops: "#8ab4f8",
    opsBg: "#1f2b3d",
    steer: "#fdd663",
    steerBg: "#3a3020",
    guard: "#81c995",
    guardBg: "#1e3326",
    opt: "#d7aefb",
    optBg: "#33243f",
  },
};
const ACCENTS = ["opt", "ops", "guard", "steer", "muted"];

const FIRST_LINE = 60;
const LINE_STEP = 24;
const GAP = 20;
const BAR_H = 46;

function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

class Svg {
  constructor(width, height, label, theme) {
    this.theme = theme;
    this.parts = [];
    const markers = ACCENTS.map(
      (c) =>
        `<marker id="a-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${theme[c]}"/></marker>`,
    ).join("");
    this.head =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(label)}">\n` +
      `<defs>${markers}</defs>\n` +
      `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${theme.bg}" stroke="${theme.line}"/>\n`;
  }

  text(x, y, content, options = {}) {
    const {
      size = 13,
      weight = 400,
      color = "ink",
      anchor = "start",
      mono = false,
      upper = false,
    } = options;
    const spacing = upper ? ' letter-spacing="0.6"' : "";
    const shown = upper ? content.toUpperCase() : content;
    this.parts.push(
      `<text x="${x}" y="${y}" font-family="${mono ? MONO : FONT}" font-size="${size}" font-weight="${weight}" fill="${this.theme[color]}" text-anchor="${anchor}"${spacing} xml:space="preserve">${escape(shown)}</text>`,
    );
  }

  rect(x, y, width, height, fill, stroke) {
    this.parts.push(
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12" fill="${this.theme[fill]}" stroke="${this.theme[stroke]}"/>`,
    );
  }

  arrow(x1, x2, y, color) {
    this.parts.push(
      `<path d="M${x1} ${y} H${x2}" fill="none" stroke="${this.theme[color]}" stroke-width="1.6" marker-end="url(#a-${color})"/>`,
    );
  }

  render() {
    return `${this.head}${this.parts.join("\n")}\n</svg>\n`;
  }
}

/** One coloured block: numbered title, monospace lines, muted footer. */
function block(svg, x, y, width, height, accent, title, lines, footer) {
  svg.rect(x, y, width, height, `${accent}Bg`, accent);
  svg.text(x + 18, y + 28, title, {
    size: 12,
    weight: 600,
    color: accent,
    upper: true,
  });
  lines.forEach((line, i) => {
    svg.text(x + 18, y + FIRST_LINE + i * LINE_STEP, line, { mono: true });
  });
  svg.text(x + 18, y + height - 18, footer, { size: 12.5, color: "muted" });
}

/** Blocks in a row joined by arrows, with a grey bar underneath. */
function flow(label, theme, blocks, bar) {
  const width = 1200;
  const rows = Math.max(...blocks.map((b) => b.lines.length));
  const blockH = FIRST_LINE + (rows - 1) * LINE_STEP + 50;
  const height = GAP + blockH + GAP + BAR_H + GAP;
  const svg = new Svg(width, height, label, theme);
  const arrowRoom = 48;
  const inner = width - 2 * GAP - arrowRoom * (blocks.length - 1);
  const blockW = Math.floor(inner / blocks.length);
  blocks.forEach((b, i) => {
    const x = GAP + i * (blockW + arrowRoom);
    block(svg, x, GAP, blockW, blockH, b.accent, b.title, b.lines, b.footer);
    if (i < blocks.length - 1) {
      const y = GAP + blockH / 2;
      svg.arrow(x + blockW + 4, x + blockW + arrowRoom - 4, y, b.accent);
    }
  });
  const barY = GAP + blockH + GAP;
  svg.rect(GAP, barY, width - 2 * GAP, BAR_H, "panel", "line");
  svg.text(GAP + 18, barY + 28, bar.title, {
    size: 12,
    weight: 600,
    color: "guard",
    upper: true,
  });
  svg.text(GAP + 150, barY + 28, bar.text, { size: 12.5, color: "muted" });
  return svg.render();
}

function banner(theme) {
  const label =
    "franca-schmid.com: the website of Franca Schmid's research group, a static Astro site published on GitHub Pages";
  const svg = new Svg(1200, 150, label, theme);
  svg.rect(20, 20, 8, 110, "ops", "ops");
  svg.text(52, 66, "franca-schmid.com", { size: 34, weight: 700 });
  svg.text(
    52,
    100,
    "The website of Franca Schmid’s research group: flow and transport processes in the brain",
    { size: 16, color: "muted" },
  );
  svg.text(
    52,
    124,
    "Astro · Tailwind CSS · pnpm · GitHub Actions · GitHub Pages",
    { size: 13, color: "ops", mono: true },
  );
  return svg.render();
}

function release(theme) {
  return flow(
    "How a change goes online: edit on a branch, open a pull request with checks and an approval, squash-merge to main, which builds, publishes and checks the site",
    theme,
    [
      {
        accent: "opt",
        title: "1 · Edit on a branch",
        lines: ["src/content/*", "src/pages/*", "src/data/*", "pnpm dev"],
        footer: "your computer",
      },
      {
        accent: "ops",
        title: "2 · Pull request",
        lines: [
          "verify.yml",
          "  pnpm verify · hooks",
          "  gitleaks (history)",
          "Franca approves",
        ],
        footer: "GitHub",
      },
      {
        accent: "guard",
        title: "3 · Merge to main",
        lines: [
          "squash merge",
          "rules on main:",
          "  checks green",
          "  up to date",
        ],
        footer: "GitHub",
      },
      {
        accent: "steer",
        title: "4 · Online",
        lines: [
          "deploy.yml",
          "  build · publish",
          "  check 8 pages",
          "franca-schmid.com",
        ],
        footer: "GitHub Pages",
      },
    ],
    {
      title: "5 · Checks",
      text: "git hooks before commit and push: secrets, file checks, no AI attribution, no push to main · Dependabot monthly",
    },
  );
}

function content(theme) {
  return flow(
    "Where the content lives: pages, content files and site data are built by Astro into plain HTML in dist/",
    theme,
    [
      {
        accent: "opt",
        title: "1 · Pages",
        lines: ["index.astro", "cv.md", "imprint · privacy", "contact · team"],
        footer: "src/pages/",
      },
      {
        accent: "ops",
        title: "2 · Content",
        lines: [
          "research/*.md",
          "team/*.md",
          "former.yaml",
          "publications.yaml",
        ],
        footer: "src/content/ · checked by schema",
      },
      {
        accent: "guard",
        title: "3 · Data and frame",
        lines: [
          "site.ts · contact.ts",
          "layouts/ · components/",
          "styles/global.css",
          "lib/url.ts",
        ],
        footer: "src/data/ and friends",
      },
      {
        accent: "steer",
        title: "4 · Build",
        lines: [
          "astro build",
          "dist/*.html",
          "sitemap · robots.txt",
          "no server, no tracking",
        ],
        footer: "pnpm build",
      },
    ],
    {
      title: "5 · Rules",
      text: "a missing field fails the build · internal links through url() · external links open in a new tab",
    },
  );
}

/** Every file name and its SVG text, for both colour modes. */
export function drawAll() {
  const files = {};
  for (const [mode, theme] of Object.entries(THEMES)) {
    files[`banner-${mode}.svg`] = banner(theme);
    files[`release-${mode}.svg`] = release(theme);
    files[`content-${mode}.svg`] = content(theme);
  }
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(ASSETS, { recursive: true });
  for (const [name, svg] of Object.entries(drawAll())) {
    writeFileSync(join(ASSETS, name), svg);
    console.log(`wrote docs/assets/${name}`);
  }
}
