# Codebase Index

**Last updated:** Session 2 (Dec 12)

The app lives in `newsite/` (Next.js 16, App Router, TypeScript, Tailwind v4, `cacheComponents` on). Import alias: `@/*` maps to `newsite/*`. Exception: `next.config.ts` and `lib/redirects.ts` use relative imports because the config loader does not resolve the alias.

## Directory Structure

```
newsite/
├── app/            routes (App Router)
├── components/     layout/, sections/, ui/, forms/, seo/
├── data/           business, cities, services, reviews.json
├── lib/            schema/, faqs.ts, redirects.ts
├── public/         logo.png
└── next.config.ts
```

## Routes (`newsite/app/`)
- `layout.tsx`: fonts (Figtree, League Spartan), sitewide LocalBusiness JSON-LD, Header, Footer, MobileCallBar
- `page.tsx`: home
- `cities/page.tsx`: cities index
- `cities/[city]/page.tsx`: city hub (SSG via `generateStaticParams`)
- `cities/[city]/[service]/page.tsx`: city x service (SSG)
- `api/lead/route.ts`: POST lead form, Resend email, honeypot, rate limit
- `sitemap.ts`, `robots.ts`, `icon.png`
- `globals.css`: brand theme tokens (`brand`, `navy`, `accent`, `sun`)

## Data (`newsite/data/`)
- `business.ts`: `business` (NAP, geo, sameAs). Only place NAP is defined.
- `cities.ts`: `City`, `cities`, `getCity(slug)`. Each city has `legacy` WordPress paths.
- `services.ts`: `ServiceSlug`, `Service`, `services` (record), `serviceList` (array)
- `reviews.json`: real reviews only; empty array for now

## Lib (`newsite/lib/`)
- `schema/index.ts`: `orgId`, `abs(path)`, `Faq`, `localBusiness()`, `serviceSchema(city, service, path)`, `faqSchema(faqs)`, `breadcrumbSchema(items)`
- `faqs.ts`: `cityServiceFaqs(city, service)`, `cityFaqs(city)` (placeholder prices)
- `redirects.ts`: `legacyRedirects()` builds 301s from city `legacy` fields

## Scripts (`newsite/scripts/`)
- `audit-redirects.ts`: compares mirror pages to `legacyRedirects()`. Run `npm run audit:redirects` (`--json`, `--strict`). Exit 1 on error.
- `audit/new-routes.json`: extra new-site routes (add as pages ship)
- `audit/ignore.json`: mirror paths intentionally dropped, with reasons

## Components (`newsite/components/`)
- `layout/`: `Header`, `Footer`, `MobileCallBar`
- `sections/`: `Breadcrumbs`, `FaqSection`, `ReviewsStrip` (renders nothing when empty)
- `ui/`: `CallButton`, `ShareButtons` (LinkedIn, Facebook, X)
- `forms/LeadForm`: client component, posts to `/api/lead`
- `seo/JsonLd`: script tag, escapes `<`

## Dependencies
- `next@16.5.1`, `react@19.3.1`, `tailwindcss@4.3.3`
- Dev: `tsx` (runs scripts).
- No schema or form libraries yet. Resend is called with `fetch`.

## Not built yet
Open Graph images, `llms.txt`, blog and knowledge pages, service hub pages, about/contact/careers pages, `/api/revalidate`, migration script (mirror to data), Google reviews integration.

## Session Updates

**Session 1 (Dec 12):** Created initial structure and docs.

**Session 2 (Dec 12):** Scaffolded `newsite/`. Built data model, schema lib, home, city and city x service templates, lead API, sitemap, robots, redirects. Spec `ssg-isr-strategy.spec.md` updated to the App Router and Cache Components design.

**Session 3 (Dec 12):** Verified build (70 static pages, clean). Wrote `redirect-audit.spec.md` and built `scripts/audit-redirects.ts`. Result: 48 redirects, all sources exist in mirror, 83 mirror URLs unmapped (pages not built yet).
