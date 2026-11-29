// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Paths in the built HTML are made relative after the build, so the same
// files load on foxepro.com and on sujithj05.github.io/FoxePro.
const site = process.env.SITE?.trim().replace(/\/$/, "");

// https://astro.build/config
export default defineConfig({
  ...(site ? { site } : {}),
  base: "/",
  output: "static",
  redirects: {
    "/smo-expertise": "/influencer-marketing",
    "/google-ads-management": "/performance-marketing",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
