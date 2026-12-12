# Architecture: Vital Energy Solar Next.js Rebuild

## Overview

Next.js app with static generation (SSG) for content pages, ISR for updates, SSR for dynamic routes. Templating generates 300+ pages from config (cities × services matrix).

## Data Flow

```
Data Source (config/cities.json, config/services.json)
    ↓
lib/data.ts (getCities, getServices, getPageData)
    ↓
pages/[city]/[service].js (getStaticProps, getStaticPaths)
    ↓
SSG generates HTML → cached on CDN (Vercel)
    ↓
ISR revalidates on-demand when content changes
```

## Page Generation

**Static:** Homepage, about, contact (pages/index.js)

**Templated (SSG + ISR):**
- City pages: `/[city]` (Santa Rosa, Napa, etc.) — 10-15 pages
- Service pages: `/[service]` (solar, battery, generator) — 3 pages
- City/Service combos: `/[city]/[service]` — 10 cities × 3 services = 30 pages
- Expansion: same templates, more cities = 100+ pages (config-driven)

**Dynamic (SSR):**
- Form submissions: `/api/leads`
- Call tracking
- Analytics events

## Schema Strategy

**Per page:**
- LocalBusiness schema (org info, contact, service areas)
- Service schema (what service, location, pricing)
- FAQPage schema (AI-crawlable Q&A)
- BreadcrumbList (site navigation)

**AI visibility:**
- Schema for ChatGPT/Gemini to parse
- FAQ sections for "how much does solar cost", "best installer in Santa Rosa"
- Consistent metadata across all pages

## Rendering Strategy

| Page Type | Method | Revalidate | Why |
|-----------|--------|-----------|-----|
| Homepage | SSG | On-demand | Static, rarely changes |
| City pages | SSG + ISR | 24h or on-demand | Content-heavy, slow to build |
| Service pages | SSG | On-demand | Static descriptions |
| City/Service combos | SSG + ISR | 24h | 100+ pages, generated from templates |
| Forms, tracking | SSR | — | Real-time lead capture |

## Performance Targets

- **PageSpeed (Lighthouse):** 80+ mobile
- **LCP (Largest Contentful Paint):** < 2.5s
- **FID (First Input Delay):** < 100ms
- **CLS (Cumulative Layout Shift):** < 0.1
- **Page load time:** ~1s from cache

## Tech Stack

- **Framework:** Next.js 14+ (SSG, ISR, edge functions)
- **Hosting:** Vercel (CDN, edge functions, ISR support)
- **UI:** React 18+
- **Images:** Next.js Image component (auto-optimization)
- **Styling:** Tailwind CSS (or existing branding CSS)
- **Schema:** JSON-LD in `<head>` via React Helmet or next/head
- **Social cards:** Vercel OG (dynamic OpenGraph images per page)
- **Forms:** Native HTML + serverless function (no third-party)

## Migration from WordPress

**Content:**
- Export 85 existing pages as JSON (scrape HTML or WP API)
- Map to city/service structure
- Keep URLs via redirects (301s for old `/page-name` → new `/city/service`)

**Assets:**
- Images: re-host on Vercel CDN
- Preserve alt text, metadata

**SEO:**
- Preserve H1/H2 structure
- Keep existing keyword targets
- Add schema markup
- 301 redirects for old URLs

