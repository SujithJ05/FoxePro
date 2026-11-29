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

A push to `main` publishes the site for [foxepro.com](https://foxepro.com), with files served from the domain root. `public/CNAME` already contains that domain. The domain shows the site after the registrar records below replace the parking page.

At the domain registrar, remove the parking records and add:

- `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`
- a `CNAME` record for `www` pointing to `sujithj05.github.io`

Optional: set `PUBLIC_FORMSPREE_ID` to send the contact form through Formspree. Without it, the form opens the visitor's email app.
