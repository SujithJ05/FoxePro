// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Custom domains are served from the site root, so there is no /FoxePro prefix.
// Set SITE to the live origin, for example https://yourdomain.com
const site = process.env.SITE?.trim().replace(/\/$/, "");

// https://astro.build/config
export default defineConfig({
  ...(site ? { site } : {}),
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
