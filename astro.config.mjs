// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import rehypeExternalLinks from "./src/lib/rehype-external-links.mjs";

// The site's real address. Pages name it as their canonical URL, also on a preview.
const SITE = "https://franca-schmid.com";

// The path the site is served under. Unset means the top of the domain, as
// published. SITE_BASE=/webpage/ builds the site for a sub-path, as the preview
// at cerebral-flow-lab.github.io/webpage/ was before the switch.
const BASE = process.env.SITE_BASE || "/";

export default defineConfig({
  site: SITE,
  base: BASE,
  // Every page is a folder with an index.html, and links end with a slash,
  // as on the old WordPress site (/team/, /research/, ...).
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  // No sitemap on a preview build: its addresses would point to franca-schmid.com.
  integrations: process.env.SITE_PREVIEW === "true" ? [] : [sitemap()],
  markdown: {
    // Links that leave the site open in a new tab.
    rehypePlugins: [rehypeExternalLinks],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
