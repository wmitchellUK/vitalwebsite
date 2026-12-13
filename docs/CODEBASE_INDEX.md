# Codebase Index

**Last updated:** Session 6 (Dec 12)

The app lives in `newsite/` (Next.js 16, App Router, TypeScript, Tailwind v4, `cacheComponents` on). Import alias: `@/*` maps to `newsite/*`. Exception: `next.config.ts`, `lib/redirects.ts` and `proxy.ts` use relative imports because the config loader does not resolve the alias. Scripts run with `tsx` also use relative imports.

## Directory Structure

```
newsite/
├── app/              routes (App Router)
├── components/       layout/, sections/, ui/, forms/, seo/, content/
├── content/          blog/*.mdx, pages/*.mdx (+ *.mdx.src migration sidecars)
├── data/             business, cities, services, nav, blog, reviews.json
├── lib/              content.ts, images.ts, blog.ts, schema/, faqs.ts, redirects.ts, generated/ (gitignored)
├── public/           logo.png, blog/, pages/ (migrated images)
├── scripts/          migrate-content.ts, check-links.ts, audit-redirects.ts, seo-lint.ts
├── mdx-components.tsx
├── proxy.ts
└── next.config.ts    wraps config with createMDX
```

## Routes (`newsite/app/`)
- `layout.tsx`: fonts (Figtree, League Spartan), sitewide LocalBusiness JSON-LD, Header, Footer, MobileCallBar. `title.template` is `%s`.
- `page.tsx`: home. JSON-LD `WebSite` + `FAQPage` (`homeFaqs()`), FAQ section, call button beside the lead form.
- `opengraph-image.tsx`, `cities/[city]/opengraph-image.tsx`, `cities/[city]/[service]/opengraph-image.tsx`: generated 1200x630 share cards via `ogCard()`. Prerendered at build (city routes export `generateStaticParams`). League Spartan Bold from `lib/fonts/`. Pages that set `openGraph.images` (MDX content) override them.
- `[slug]/page.tsx`: all migrated content (blog and page) at the root path. `generateStaticParams` from the loader, `generateMetadata` (canonical, OG, Twitter, `noindex`), JSON-LD (`BlogPosting` or `WebPage`/`AboutPage`/`ContactPage`, `BreadcrumbList`, `FAQPage` when frontmatter has `faqs`).
- `blog/page.tsx`: blog index page 1. `blog/page/[n]/page.tsx`: pages 2..N (12 per page).
- `not-found/page.tsx`: target of the `proxy.ts` rewrite; calls `notFound()`.
- `cities/page.tsx`, `cities/[city]/page.tsx`, `cities/[city]/[service]/page.tsx`: city templates (SSG)
- `api/lead/route.ts`: POST lead form, Resend email, honeypot, rate limit
- `sitemap.ts`: home, cities, city x service, `/blog` + pages, all indexable content (`lastModified` only when the file has a date). `icon.png`
- `robots.ts`: `*` group plus named groups for AI search and training crawlers from `data/ai-crawlers.ts`; each repeats `Disallow: /api/`.
- `llms.txt/route.ts`: GET `/llms.txt` (llmstxt.org Markdown): NAP, services, cities by county with service links, `homeFaqs()`, indexable pages, blog under `## Optional`. Prerendered (○).
- `globals.css`: brand tokens (`brand`, `brand-dark`, `navy`, `accent`, `accent-dark` #bf5500 for white text, `sun`) and `.prose` styles for MDX

## Proxy (`newsite/proxy.ts`)
Returns a real 404 status for unknown page paths. With Cache Components, `notFound()` inside a page runs after the shell streams, so status stays 200. Proxy checks the path against `lib/generated/known-routes.json` and rewrites unknown paths to `/not-found` with status 404. Skips `api/`, `_next/`, paths with a file extension, and `opengraph-image` / `twitter-image` routes. Redirects in `next.config.ts` run before it.

## Data (`newsite/data/`)
- `business.ts`: `business` (NAP, geo, sameAs, `license`). Only place NAP is defined.
- `ai-crawlers.ts`: `aiCrawlers` (`search`, `training` user agents), `allowTraining` (true, owner confirmed Dec 12).
- `cities.ts`: `City`, `cities`, `getCity(slug)`. Each city has `legacy` WordPress paths.
- `services.ts`: `ServiceSlug`, `Service`, `services` (record), `serviceList` (array)
- `nav.ts`: `headerNav`, `footerNav` (groups), `legalNav`. The only place nav links are defined.
- `blog.ts`: `blogIndex` (`title`, `description`, `perPage`)
- `reviews.json`: real reviews only; empty array for now

## Lib (`newsite/lib/`)
- `content.ts`: `ContentType`, `ContentMeta`, `Heading`, `RESERVED_SLUGS`, `getAllContent()`, `getContent(slug)`, `getPosts()`, `getIndexable()`, `getListedPosts()`, `getRelated(slug, n=3)`, `loadMdx(type, slug)`. Reads frontmatter with `gray-matter` once per build. Throws (fails build) on a missing `title`/`description`/`slug`, a slug that differs from the filename, a reserved slug or a duplicate. `draft: true` is dropped in production.
- `images.ts`: `localImageSize(src)` (from `public/`, null if remote or missing), `ogImage(image, where)`, `DEFAULT_OG_IMAGE` (`/opengraph-image`, the generated card)
- `og.tsx`: `ogCard({eyebrow, title})` (ImageResponse with logo, navy footer with phone), `ogSize`, `ogContentType`
- `blog.ts`: `blogPage(n)`, `blogPageCount()`, `blogMetadata(n)`, `blogSchema(n)`
- `schema/index.ts`: `orgId`, `abs(path)`, `Faq`, `localBusiness()`, `websiteSchema()`, `serviceSchema()`, `faqSchema()`, `breadcrumbSchema()`, `blogPostingSchema(post, image)`, `webPageSchema(page)`
- `faqs.ts`: `cityServiceFaqs(city, service)`, `cityFaqs(city)` (placeholder prices), `homeFaqs()` (no prices)
- `redirects.ts`: `legacyRedirects()` builds permanent redirects from city `legacy` fields
- `generated/known-routes.json`: written by `check-links.ts`; gitignored

## MDX (`newsite/mdx-components.tsx`)
Plugins in `next.config.ts` by string name (Turbopack): `remark-frontmatter`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings` (wrap). Mappings: `h1` becomes `h2` (warns), `a` (internal uses `next/link`, external gets `rel="noopener"`), `img` (`next/image` with size from `public/`, else lazy `<img>`; warns on missing alt), `table` (scroll wrapper), `TermageddonPolicy`.

## Components (`newsite/components/`)
- `layout/`: `Header` (desktop nav + no-JS `<details>` mobile menu), `Footer` (cities, nav groups, legal, license), `MobileCallBar`
- `sections/`: `Breadcrumbs`, `FaqSection`, `ReviewsStrip` (renders nothing when empty)
- `content/`: `PostLayout`, `PageLayout`, `PostCard` (`as`, `priority`), `RelatedPosts`, `Toc` (3+ `##`; sticky over 2,500 words), `AuthorBox`, `CtaBand` (call + LeadForm), `BlogIndex`, `TermageddonPolicy` (privacy/terms embed, lazy script, fallback link), `dates.ts` (`formatDate`, `showUpdated`)
- `ui/`: `CallButton`, `ShareButtons` (LinkedIn, Facebook, X)
- `forms/LeadForm`: client component, posts to `/api/lead`
- `seo/JsonLd`: script tag, escapes `<`

## Scripts (`newsite/scripts/`)
- `migrate-content.ts`: mirror to MDX. `npm run migrate` (`--dry-run --only <path> --force --manifest-only`). Maps WordPress `?p=ID` shortlinks via mirror `og:url`, skips Divi theme header/footer, emits `<TermageddonPolicy>`. Do NOT `--force` after any hand edit. Entries with `"rewritten": true` or `"edited": true` in the manifest are skipped unless `--force-rewritten`.
- `migrate/manifest.json`, `migrate/report.md`
- `check-links.ts`: `npm run check:links`, also runs as `prebuild` and `predev`. Checks root-relative hrefs in MDX and `data/nav.ts` against known routes; exit 1 in CI, warns locally. Writes `lib/generated/known-routes.json`. `DEFERRED` set: links to the 4 unbuilt place pages warn but do not fail CI (empty before cutover).
- `audit-redirects.ts`: `npm run audit:redirects` (`--json`, `--strict`)
- `audit/new-routes.json`, `audit/ignore.json`

## Dependencies
- `next@16.5.1`, `react@19.3.1`, `tailwindcss@4.3.3`
- MDX: `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`, `remark-frontmatter`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings` (wrap)
- Content: `gray-matter`, `github-slugger` (TOC ids match `rehype-slug`), `image-size`
- Dev: `tsx`, `cheerio`, `turndown`
- No schema or form libraries. Resend is called with `fetch`.

## Not built yet
Per-post generated OG images (MDX content uses frontmatter image or the default card), `llms-full.txt`, `/api/revalidate`, `<YouTube>` component, `<Faq>` MDX block, service-hub content type, the 4 place pages, Google reviews integration.

## Session Updates

**Session 1 (Dec 12):** Created initial structure and docs.

**Session 2 (Dec 12):** Scaffolded `newsite/`. Built data model, schema lib, home, city and city x service templates, lead API, sitemap, robots, redirects.

**Session 3 (Dec 12):** Redirect audit script and spec.

**Session 4 (Dec 12):** Content migration script; 71 MDX files.

**Session 5 (Dec 12):** Built `blog-page-rendering.spec.md`: MDX wiring, loader, `[slug]` route, layouts, `/blog` with pagination, nav, sitemap, link check, proxy 404. Fixed the migration (shortlinks, theme footer, Termageddon). 149 static pages.

**Session 6 (Dec 12):** Site comparison (`docs/comparison/`). Homepage gaps fixed: generated OG cards for home/city/city x service, `WebSite` + `FAQPage` JSON-LD and FAQ section on home, extra call button, proxy skips OG image routes.

**Session 7 (Dec 12):** `llms-txt-ai-crawlers.spec.md`: `/llms.txt` route (121 links, all known routes), named AI-crawler groups in `robots.txt`, `llms.txt` added to `RESERVED_SLUGS`.

**Session 7, part 2 (Dec 12):** SEO rewrite Phase 0. `scripts/seo-lint.ts` (`npm run seo:lint`, runs `check:links` first): spec lint rules via remark AST, near-duplicate check (5-word shingles, Jaccard >= 60%), MDX vs mirror word-count gaps. Writes `content/seo/lint-report.md`; baseline in `content/seo/lint-baseline-2026-12-12.md`. Exits 1 only for errors in files marked `"rewritten": true` in `scripts/migrate/manifest.json`. `migrate-content.ts` skips rewritten entries unless `--force-rewritten` (even with `--force`).

**Session 7, part 4 (Dec 12):** `social-cards.spec.md`. OG cards prerendered (sync logo read in `lib/og.tsx`, `generateStaticParams` on city routes); League Spartan 700 `.woff` + OFL in `newsite/lib/fonts/`. Build: 199 static pages.

**Session 7, part 5 (Dec 12):** Vercel project `vital-energy-solar` (account `vital-3229`), root `newsite/`, CLI deploys only, always `--environment preview`. `check-links.ts` `DEFERRED` list so the Vercel (CI) build passes.

**Session 7, part 6 (Dec 12):** GitHub connected to Vercel (push to `main` = production deploy). Root Directory `newsite`. `next.config.ts` `headers()`: `X-Robots-Tag: noindex` unless host is the real domain (built from `business.url`). Root `.gitignore` and `.vercelignore` added; CLI deploys from repo root.

**Session 7, part 7 (Dec 12):** Real logos fetched from the live site (owner asked): `public/logo-square.png` now 512x512 from `Lotus-Logo-Local-Power.jpg`; `app/apple-icon.png` (180x180, the old site's apple-touch-icon). Originals (1000 px JPGs, 160 px mark) in `docs/brand/`. No vector source exists.
