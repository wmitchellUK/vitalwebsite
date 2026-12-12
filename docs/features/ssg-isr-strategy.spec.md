# Spec: SSG + ISR Strategy

## Feature

Build Vital Energy pages with **static generation (SSG)** for content pages and **incremental static regeneration (ISR)** for updates. No server-side rendering needed for content — all pages pre-built, served from CDN edge in ~100ms.

---

## Why

- **Speed:** SSG pages cached globally = ~1s load time vs. 4-8s WordPress
- **SEO:** Pre-rendered HTML indexed by search engines immediately (no JS required)
- **Cost:** No server compute per request = cheaper hosting
- **Scale:** 100+ pages, same cost as 10 pages (CDN caching)
- **Uptime:** No server to crash under traffic spikes

---

## What

### Pages to SSG (Pre-build at Deploy)

| Route | Build Time | Why |
|-------|-----------|-----|
| `/` (homepage) | Immediate | Static, rarely changes |
| `/[city]` (10 pages) | ~1-2s | City intro + local stats |
| `/[service]` (3 pages) | Immediate | Solar/battery/generator info |
| `/[city]/[service]` (30+ pages) | ~10-30s | Templated, 10 cities × 3 services |

**Total build time:** ~1-2 minutes for all pages at deploy time (Vercel optimizes).

### Pages to ISR (Revalidate On-Demand)

Same pages as above, but with **revalidation time** to rebuild if content changes:

```
revalidate: 86400  // 24 hours — rebuild once per day
```

If you change city data or service description: Next.js rebuilds that page in background, serves old cached version until new one ready.

**On-demand revalidation** (optional): POST to `/api/revalidate?slug=santa-rosa/solar` rebuilds that page immediately.

### Pages to SSR (Server-Side Rendering)

None for content pages. Only SSR for:
- `/api/leads` — form submissions (needs to write to database/email)
- `/api/revalidate` — trigger ISR rebuilds

---

## Input (Data Structure)

### `lib/data.ts` Exports

```typescript
export const cities = [
  { slug: 'santa-rosa', name: 'Santa Rosa', county: 'Sonoma', population: '177k' },
  { slug: 'napa', name: 'Napa', county: 'Napa', population: '141k' },
  // ... 8 more cities
]

export const services = [
  { slug: 'solar', name: 'Solar Installations', description: '...' },
  { slug: 'battery', name: 'Battery Storage', description: '...' },
  { slug: 'generator', name: 'Generators', description: '...' },
]

export const pageData = {
  'santa-rosa/solar': {
    title: 'Solar Installations in Santa Rosa',
    description: '...',
    h1: 'Go Solar in Santa Rosa',
    sections: [ /* content blocks */ ],
    cta: { text: 'Get Free Quote', href: '/api/leads?service=solar&city=santa-rosa' }
  }
  // ... 29 more city/service combos
}
```

### Next.js Config (`getStaticProps` + `getStaticPaths`)

```typescript
export async function getStaticPaths() {
  const paths = cities.flatMap(city => 
    services.map(service => ({
      params: { city: city.slug, service: service.slug }
    }))
  )
  return { paths, fallback: 'blocking' } // ISR: fallback if new combo added
}

export async function getStaticProps({ params }) {
  return {
    props: { data: pageData[`${params.city}/${params.service}`] },
    revalidate: 86400 // ISR: rebuild once per 24h
  }
}
```

---

## Output

### HTML on Disk

After `npm run build`:
- `.next/out/index.html` — homepage
- `.next/out/santa-rosa/index.html` — city page
- `.next/out/santa-rosa/solar/index.html` — city/service page
- etc. (30+ HTML files, all pre-built)

### On CDN (Vercel)

```
GET https://vitalenergysolar.com/santa-rosa/solar
→ Served from edge cache (100-200ms)
→ Cache hit for 24h, then revalidate in background
```

---

## Edge Cases

### New City Added

If you add a new city to `lib/data.ts`, what happens?

**Current:** `getStaticPaths` only knows about existing cities. New city → 404 until rebuild.

**Solution:** Use `fallback: 'blocking'`:
```typescript
return { paths, fallback: 'blocking' } // Generate missing page on-first-request
```
Then ISR kicks in: page cached for 24h, revalidated in background.

### Content Changes Mid-Day

User updates a service description. When does the site reflect it?

1. Update `lib/data.ts`
2. POST to `/api/revalidate?slug=solar` (or push to git, CI redeploys)
3. Next.js rebuilds that page in background
4. CDN serves old cached version while rebuild happens
5. After rebuild, serves new version
6. Next request gets new cached page

**Time to live:** Old version up to 60s, then new one served.

---

## Acceptance Criteria

- [ ] `getStaticPaths` generates 30+ city/service combos correctly
- [ ] `getStaticProps` pulls data from `lib/data.ts` without errors
- [ ] `npm run build` completes in < 2 minutes
- [ ] Built HTML files exist in `.next/out/` for all routes
- [ ] PageSpeed (Lighthouse) ≥ 80 on first load (no cache)
- [ ] Load time ~1s from cache (browser DevTools)
- [ ] New city added → generates page on first request (ISR fallback)
- [ ] On-demand revalidation `/api/revalidate` rebuilds page correctly

---

## Implementation Notes

- Use Next.js `getStaticProps` / `getStaticPaths` (not getServerSideProps)
- Keep data in `lib/data.ts` or JSON file (not API calls during build)
- ISR revalidation happens in background — user gets old cached page while rebuild happens
- For 300+ pages: consider removing `fallback: false` and using `fallback: 'blocking'` or `true` to avoid long build times

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
