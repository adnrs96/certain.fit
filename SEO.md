# SEO maintenance

## Build and verify

The site remains React, TypeScript and Vite. Production builds first generate the
client bundle, then a Node-only render bundle in `dist-ssr`, and finally write
static HTML for the public routes into `dist`. Vercel publishes only `dist`.
The browser hydrates those pages, so menus, forms, navigation and the scrolling
phone demonstration remain interactive.

Run:

```sh
npm run build
npm run test:seo
npx tsc --noEmit -p tsconfig.app.json
```

Do not deploy `dist-ssr`. It is an ignored build artifact, not a public directory.

## Add or change a public page

1. Add the React route in `src/App.tsx`.
2. Add its path, title, description and breadcrumb label in `src/lib/seo.ts`.
   This list generates the sitemap and the page's original HTML metadata.
3. Add the path to the public-route patterns in `vercel.json`. Public pages map
   to their generated `.html` files; the URL shown to users remains extensionless.
4. Build and run the SEO tests above. Confirm that the generated page has one
   title, one description, one canonical URL and its visible page content.
5. After deployment, check the page directly with JavaScript disabled and
   navigate to it through the site's links with JavaScript enabled.

`SeoHead` updates the same metadata during client-side navigation. Avoid adding
a second independent title, canonical link or structured-data script.

## Canonical domain and search visibility

The canonical origin is `https://www.certain.fit`. The Vercel alias serves the
same site but points search engines to that origin through canonical links.

Public pages are listed in `/sitemap.xml`, advertised by `/robots.txt`.
The `/app` area is a client-app preview, not a marketing landing page: it has
`noindex, follow` metadata and an `X-Robots-Tag` response header. It is not
blocked in robots.txt because crawlers must be able to read the noindex rule.
Unknown URLs receive HTTP 404 rather than the homepage with HTTP 200.
`/life-happens` permanently redirects to `/programme`.

Keep the Organization, WebSite, Person, Service and breadcrumb data consistent
with the visible pages. The coach's qualification names come from
`src/lib/coach-credentials.ts`. Do not add unverified ratings, medical titles,
office addresses, social accounts or guarantees.

## Google Search Console

1. Sign in to Google Search Console using the business's account.
2. Check the property type in the top-left property selector carefully before
   submitting a sitemap:
   - **Domain property (`certain.fit`)**: Recommended. Covers both apex and
     `www`, and the **Add a new sitemap** field is completely blank. Enter the
     full canonical `www` URL: `https://www.certain.fit/sitemap.xml` (or
     `https://www.certain.fit/sitemap-pages.xml` if Search Console cached an
     earlier failed read on `sitemap.xml`).
     - **Important**: Never submit `https://certain.fit/sitemap.xml` (without
       `www`). Vercel redirects apex `certain.fit` to `https://www.certain.fit`
       with HTTP `307`, and Google Search Console's Sitemaps report **does not
       follow redirects** on submitted sitemap URLs, causing immediate
       **"Sitemap could not be read"** failures.
   - **URL-prefix property (`https://www.certain.fit/`)**: The input box already
     pre-fills `https://www.certain.fit/`. Enter **only** `sitemap.xml` (or
     `sitemap-pages.xml`) with **no** `https://...` prefix and **no** leading
     `/`. Pasting the full URL produces
     `https://www.certain.fit/https://www.certain.fit/sitemap.xml` (`404`), and
     a leading `/` produces `https://www.certain.fit//sitemap.xml` (`308`
     redirect), both of which fail with **"Sitemap could not be read"**.
   - **URL-prefix property (`https://certain.fit/` without `www` or
     `https://certain-fit.vercel.app/`)**: Do **not** submit sitemaps here.
     Every path on `https://certain.fit/` returns HTTP `307` to `www`, and all
     `<loc>` entries use `https://www.certain.fit`, so Search Console will
     always reject sitemaps in these properties. Add/switch to the `certain.fit`
     Domain property or the `https://www.certain.fit/` URL-prefix property
     instead.
3. **Troubleshooting "Sitemap could not be read" / "Couldn't fetch"**:
   - Both `/sitemap.xml` and `/sitemap-pages.xml` are generated at build time in
     `scripts/prerender.mjs` and served directly with HTTP `200` and explicit
     `Content-Type: application/xml; charset=utf-8` via `vercel.json`.
   - Google Search Console caches failed sitemap fetches per exact URL. If
     `sitemap.xml` previously failed (for example, before a deployment or from a
     cached fetch state), remove the failed entry via the three-dot menu (**Remove
     sitemap**) and submit the uncached alias:
     - Domain property `certain.fit`: `https://www.certain.fit/sitemap-pages.xml`
     - URL-prefix property `https://www.certain.fit/`: `sitemap-pages.xml`
   - To confirm Googlebot live access independently of Sitemaps report caching,
     paste `https://www.certain.fit/sitemap-pages.xml` into **URL Inspection**,
     click **Test Live URL**, and verify **Crawl allowed? Yes** and **Page
     fetch: Successful**.
   - **Pending queue state on new properties (`Type: Unknown` + blank `Last
     read` + `Couldn't fetch`)**: Google Search Console has no `"Pending"` label
     in the Sitemaps table. On a newly added or low-crawl-demand property (when
     Overview still says *"Processing data, please check again in a day or
     so"*), Search Console displays `Type: Unknown`, an empty `Last read` date,
     and `Couldn't fetch` before Googlebot's async sitemap job has run its first
     fetch. Once **Test Live URL** in **URL Inspection** confirms `Page fetch:
     Successful`, **leave the submitted sitemap row in place** (do not
     repeatedly delete and re-add it, which resets queue progress) and use
     **Request Indexing** on `https://www.certain.fit/` to trigger initial
     crawling.
4. Use **URL inspection** on the homepage and important public pages (`https://www.certain.fit/`,
   `/coach`, `/programme`, `/certain-app`). Test the live URL and check that the
   rendered content and canonical URL are correct.
5. Request indexing for changed priority pages when appropriate.
6. Monitor **Page indexing**, **Core Web Vitals**, and **Performance**. Compare
   search impressions, clicks and relevant query positions over time rather
   than treating deployment success as a ranking result.

The sitemap and metadata improve discoverability; they do not guarantee
indexing or a particular ranking.

## Images

`public/social-preview.png` is the 1200 × 630 brand-sharing image.
`public/favicon.svg`, `public/favicon.png` (512 × 512, also referenced by
`Organization.logo` structured data), `public/apple-touch-icon.png` (180 × 180
full-bleed opaque square for iOS masking), and `public/favicon.ico` (16/32/48
native multi-resolution icon) carry the Certain Health espresso-and-ivory
editorial `C` monogram with cache-busting `?v=certain-editorial` links in
`index.html`.
`src/assets/akshat-hero-seo.webp` is an optimized, uncropped copy of the approved
founder portrait. Its dimensions remain 1086 × 1448. The homepage preloads this
image at high priority; the original source photo remains unchanged.
