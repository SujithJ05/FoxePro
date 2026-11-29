# FoxePro

Marketing site for FoxePro, built with Astro and Tailwind CSS. It is a static site, so it deploys to the root of a custom domain.

## Commands

```sh
npm install
npm run dev
npm run check
npm run build
npm run preview
```

## Custom domain

1. Set `SITE` to the live origin, with no trailing slash. Locally that goes in `.env`. On GitHub, add a repository variable named `SITE`, for example `https://yourdomain.com`.
2. Add `public/CNAME` containing only the domain if you deploy with GitHub Pages.
3. Point the domain's DNS at the host, then push the `master` branch. The GitHub Action builds and publishes the site.

Optional: set `PUBLIC_FORMSPREE_ID` to send the contact form through Formspree. Without it, the form opens the visitor's email app.
