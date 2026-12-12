# Architecture: Vital Energy Solar Next.js Rebuild

## Overview

Next.js 16 App Router app in `newsite/`, deployed on Vercel. Content pages are statically generated (SSG) at build and served from the CDN. Only API route handlers run per request. Templating generates the city and city x service pages from TypeScript config, so a new city or service is a data entry, not new code.

Cache Components (`cacheComponents: true`) is enabled. It replaces the old route segment configs (`revalidate`, `dynamic`, `dynamicParams`), which now error at build. Time-based refresh uses `"use cache"` with `cacheLife`. See `docs/features/ssg-isr-strategy.spec.md`.

## Data Flow

```
newsite/data/ (business.ts, cities.ts, services.ts, reviews.json)
    |
newsite/lib/ (schema/, faqs.ts, redirects.ts)
    |
newsite/app/cities/[city]/[service]/page.tsx  (generateStaticParams)
    |
Build prerenders static HTML with JSON-LD, deployed to Vercel CDN
    |
Content changes: edit data, redeploy. Time-based data (reviews): "use cache" + cacheLife.
On-demand refresh (planned): POST /api/revalidate -> revalidateTag
```

## Routes

| Route | Type | Count |
|-------|------|-------|
| `/` | static | 1 |
| `/cities` | static | 1 |
| `/cities/[city]` | SSG | 12 |
| `/cities/[city]/[service]` | SSG | 36 (12 cities x solar, battery, generator) |
| `/sitemap.xml`, `/robots.txt` | static metadata routes | 2 |
| `/api/lead` | dynamic route handler | POST only |
| `/api/revalidate` | dynamic route handler | planned |

Planned static routes: service hubs, blog and knowledge pages, about, contact, careers, privacy, terms, Open Graph images, `llms.txt`.

Old WordPress URLs 301 to the new ones. `lib/redirects.ts` builds the list from the `legacy` field on each city, and `next.config.ts` serves it. The mirror in `site/vitalenergysolar.com/` has about 139 real pages, not 85.

## Data Model

- `business`: name, phone, email, address, geo, social links. Single source for NAP, never repeated elsewhere.
- `City`: slug, name, county, geo, nearby cities, legacy WordPress paths.
- `Service`: slug, name, brands, intro, benefits, process steps.
- `reviews.json`: real customer reviews only. Empty until supplied.
- FAQs are generated per city and city x service in `lib/faqs.ts`. Price figures there are placeholders.

## Schema Strategy

Sitewide (root layout): LocalBusiness (`Electrician` + `HomeAndConstructionBusiness`) with a stable `@id`.

Per page: Service (city x service pages), FAQPage, BreadcrumbList. Every page serves these in the initial HTML, no client JS. `JsonLd` escapes `<` in the payload.

Rating or review markup is added only from real reviews in `reviews.json`, and only when the reviews are visible on the page.

## AI and Social

- FAQ section on every city and city x service page, with direct answers.
- Server-rendered semantic HTML, `<address>` in the footer.
- Per-page title, description, canonical, Open Graph and Twitter metadata.
- Share buttons are plain links (LinkedIn, Facebook, X).
- Planned: generated Open Graph images (`next/og`), `llms.txt`, robots rules for AI crawlers.

## Rendering Strategy

| Page type | Method | Refresh |
|-----------|--------|---------|
| Home, cities index | Static | Redeploy |
| City hub, city x service | SSG via `generateStaticParams` | Redeploy; on-demand revalidate planned |
| Reviews strip (planned live data) | `"use cache"` + `cacheLife('days')` | Time-based |
| Lead form API | Dynamic route handler | Per request |

`generateStaticParams` must return at least one param. Unknown params call `notFound()`. Route params are async (`await params`).

## Lead Capture

`LeadForm` (client component) posts JSON to `/api/lead`. The handler validates input, drops honeypot submissions, applies a per-instance rate limit, and emails the lead through Resend. Env vars: `RESEND_API_KEY`, `LEAD_TO_EMAIL` (default `vital@developmentpeak.com`), `LEAD_FROM_EMAIL`. The rate limit is in-memory; a shared store is needed for real enforcement. Tracking pixels are not built yet and need consent gating.

## Performance Targets

- Lighthouse mobile: 80+ (goal 90+)
- LCP under 2.5s, CLS under 0.1, INP under 200ms
- Cached page load about 1s
- Minimal client JS: only the lead form is a client component
- Self-hosted fonts via `next/font`, images via `next/image`

## Tech Stack

- Next.js 16.5 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS v4 with brand tokens in `app/globals.css`
- Hosting: Vercel
- Email: Resend (called with `fetch`, no SDK)
- Fonts: Figtree (body), League Spartan (headings)
- Brand colors (from the existing site): blue `#007aab`, navy `#173040`, orange `#e56600`

## Migration from WordPress

- Content: a script (not built yet) will parse the mirror HTML into data overrides and MDX. Existing copy is preserved.
- Assets: logo and favicon already copied to `newsite/public/` and `newsite/app/`. Other images get re-encoded through `next/image`.
- URLs: every old URL maps to a new URL with a permanent redirect. A check script (planned) must confirm zero unmapped mirror URLs.
- Dropped: `feed/` pages, `?p=` duplicates, thin category archives, unused plugins.
- Open items: confirm which legacy paths in `data/cities.ts` really exist in the mirror (Santa Rosa's solar path is a guess).
