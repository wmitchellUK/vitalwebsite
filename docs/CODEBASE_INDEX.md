# Codebase Index

**Last updated:** [Auto-updated each session]

## Directory Structure

```
vitalwebsite/
├── docs/                 # Documentation, specs, handoffs
├── lib/                  # Data models, utilities, schema generators
├── pages/                # Next.js pages (index, city/service routes)
├── components/           # Reusable React components
├── public/               # Static assets
├── styles/               # CSS
└── next.config.js        # Next.js configuration
```

## Exported Functions & Utilities

### `lib/data.ts`
- `getCities()` — returns all cities served (array of city names + slugs)
- `getServices()` — returns all services (solar, battery, generator)
- `getPageData(city, service)` — returns data for a city/service page (templating)

### `lib/schema.ts`
- `generateLocalBusinessSchema()` — structured data for business
- `generateFAQSchema(faqArray)` — FAQ structured data for AI crawlers
- `generateServicePageSchema(service, city)` — service + location schema

### `components/`
- `Header` — navigation + branding
- `Footer` — contact + social links
- `CTAButton` — click-to-call + form trigger
- `FAQSection` — FAQ rendering + schema integration
- `SocialCard` — OpenGraph meta tags per page

### `pages/`
- `pages/index.js` — homepage (SSG)
- `pages/[city]/[service].js` — city/service pages (SSG + ISR)
- `pages/api/leads.js` — form submission endpoint (SSR)

## Dependencies

- `next@14+` — framework, SSG/ISR
- `react@18+` — UI
- `vercel/og` — dynamic OpenGraph image generation
- TBD: schema validation library

## Session Updates

**Session 1 (Dec 12):**
- Created initial structure

