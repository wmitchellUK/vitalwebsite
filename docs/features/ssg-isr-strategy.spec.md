# Spec: SSG + ISR Strategy

## Feature

Build Vital Energy pages with static generation (SSG) for content pages and incremental static regeneration (ISR) for updates. Content pages need no per-request server rendering. They are pre-built and served from the CDN edge.

The app lives in `newsite/` and uses the Next.js App Router (Next 16) with `cacheComponents` and `partialPrefetching` enabled. This replaces the earlier Pages Router plan (`getStaticProps` / `getStaticPaths`).

## Why

- Speed: cached static pages load far faster than WordPress.
- SEO and AI visibility: crawlers get complete HTML with no client JS needed.
- Cost and scale: CDN caching makes 300 pages cost about the same as 10.
- Uptime: no server to fail under traffic spikes.

## What

### Routes (all prerendered at build)

| Route | Source | Count |
|-------|--------|-------|
| `/` | static | 1 |
| `/cities` | static | 1 |
| `/cities/[city]` | `generateStaticParams` over `data/cities.ts` | 12 |
| `/cities/[city]/[service]` | `generateStaticParams`, cities x services | 36 |
| `/sitemap.xml`, `/robots.txt` | metadata routes, static | 2 |

Service slugs: `solar`, `battery`, `generator`. Adding a city or service means adding a data entry. No other code changes.

### URLs and legacy redirects

New URLs are clean (`/cities/napa-ca/battery`). Every old WordPress URL 301s (permanent redirect) to its new URL. Redirects are generated from the `legacy` field on each city in `data/cities.ts` by `lib/redirects.ts`, and wired in `next.config.ts`. Old paths still need to be checked against the mirror in `site/`.

### ISR (Cache Components model)

With `cacheComponents: true`, route segment configs (`export const revalidate`, `dynamic`, `dynamicParams`) are not allowed and error at build. Do not use them.

- Page content comes from local data files, so pages are fully static. Content changes ship by redeploy.
- Time-based or external data (Google reviews, later) uses `"use cache"` with `cacheLife('days')` (or a custom profile).
- On-demand refresh: `revalidateTag` / `updateTag` from a secret-protected `app/api/revalidate/route.ts`. Not built yet.
- `generateStaticParams` must return at least one param. Unknown params call `notFound()`.
- Params are async: `const { city } = await params`.

### Dynamic (server-rendered)

Only route handlers:
- `POST /api/lead`: validates, honeypot, in-memory rate limit, sends email through Resend. Env vars: `RESEND_API_KEY`, `LEAD_TO_EMAIL` (default `vital@developmentpeak.com`), `LEAD_FROM_EMAIL`.
- `POST /api/revalidate`: planned.

## Data

Config-driven TypeScript, no CMS:
- `data/business.ts`: name, address, phone, email, geo, social links (single source for NAP).
- `data/cities.ts`: `City { slug, name, county, geo, nearby[], legacy{} }`.
- `data/services.ts`: `Service { slug, name, short, brands, intro, benefits, process }`.
- `data/reviews.json`: real reviews only. Empty until supplied.
- `lib/faqs.ts`: FAQ templates per city and city x service. Price figures are placeholders and must be replaced with real prices before launch.

## Acceptance Criteria

- [x] `npm run build` prerenders all 12 city and 36 city x service routes.
- [x] Built HTML contains JSON-LD (Service, FAQPage, BreadcrumbList) with no JS.
- [x] A legacy URL returns a 308 redirect to the new URL.
- [x] Sitemap is static and lists all pages.
- [ ] Verify every redirect source exists in the mirror, and that no mirror URL is unmapped.
- [ ] `use cache` / `cacheLife` applied to the reviews fetch.
- [ ] `/api/revalidate` implemented and secret-protected.
- [ ] Lighthouse mobile >= 80 on home, a city page and a city x service page.
- [ ] Build completes in under 2 minutes.

## Status

- [x] Spec complete
- [x] Code in progress (home, city, city x service, lead API, sitemap, robots, redirects)
- [ ] Code done
- [ ] Tested
