// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// The site's real address. Pages name it as their canonical URL, also on a preview.
const SITE = "https://franca-schmid.com";

export default defineConfig({
  site: SITE,
  // Every page is a folder with an index.html, and links end with a slash,
  // as on the old WordPress site (/team/, /research/, ...).
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
