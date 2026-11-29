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

## Campaigns

Each campaign on the Performance Marketing page is one file in `src/content/campaigns/`. The file name becomes the page URL (`plix.json` gives `/campaigns/plix`). Cards, the detail page, and the numbering are generated, so adding a campaign needs no design work.

1. Add `src/content/campaigns/<name>.json` with `title`, `summary`, `order`, and optionally `brand`, `format`, `profiles`, and `highlights`. Copy `plix.json` as a starting point.
2. Creators: add each Instagram profile to `src/data/instagram.json` (just its `url`), then list the handle in the campaign's `profiles`.
3. Videos: drop `.mp4` files into `public/samples/performance-marketing/<name>/` (campaigns belong to the Performance Marketing service, so each one has its own folder there, such as `plix/` and `true-hair-and-skin/`. The folder name must match the campaign's file name in `src/content/campaigns/`, with no spaces). An optional `<video>.json` beside a file sets its title and order, as on the other service pages.
4. `highlights` takes verified results only, for example `{ "label": "Views", "value": "1.2M" }`. Leave it empty to hide the block.

A campaign goes live once it has at least one creator or one video. Until then it shows in `npm run dev` marked as a draft and is left out of the production build.
## Samples folders

Each service keeps its own work in `public/samples/<service>/`, named after the page route: `script-writing`, `graphic-designing`, `video-editing`, `website-designing`, `social-media-management`, `performance-marketing`, and `influencer-marketing`. Files dropped in a folder appear on that service's page on the next build.

## Instagram follower counts

Profile cards show the name, picture, and follower count stored in `src/data/instagram.json`. A card never shows a number that Instagram did not return, so a profile without data shows only its handle.

`scripts/update-instagram.mjs` fills that data from Instagram's official Graph API (Business Discovery). It needs FoxePro's own Instagram Business or Creator account connected to a Meta app, and the profiles it reads must be public Business or Creator accounts.

- Set `INSTAGRAM_BUSINESS_ID` and `INSTAGRAM_ACCESS_TOKEN` as GitHub repository secrets. The workflow then refreshes the data and rebuilds the site every 6 hours.
- To refresh by hand, put the same two values in `.env` and run `npm run instagram:update`.
- Without the secrets the step skips itself. If one profile cannot be read, its previous data is kept.
- Profile pictures are saved to `public/instagram/` during the refresh, because Instagram picture links expire.
- Use a long-lived or system-user token. A normal user token expires after about 60 days.

