// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// GitHub project pages are served at /FoxePro. foxepro.com is served from the root.
const site = process.env.SITE?.trim().replace(/\/$/, "");
const projectPages = Boolean(process.env.GITHUB_ACTIONS) && !site?.includes("foxepro.com");

// https://astro.build/config
export default defineConfig({
  ...(site ? { site } : {}),
  base: projectPages ? "/FoxePro" : "/",
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
