# Blog and Page Rendering (MDX Content Routes)

**One paragraph description:** Routes, layouts and components that render the migrated MDX content (`newsite/content/blog/*.mdx`, `newsite/content/pages/*.mdx`) as static pages at the old root-path URLs (for example `/tips-for-avoiding-true-up-costs`, `/about-us`). It adds a content loader, MDX wiring for Next 16, a blog index, per-page metadata and schema (`BlogPosting`, `BreadcrumbList`, `FAQPage` when a page has one), canonical URLs, Open Graph tags, sitemap entries and internal-link support. It produces no content itself.

---

## Why (Business Goal)

71 migrated files hold the existing search traffic. Until a route renders them, the URLs 404 after cutover and the redirect audit only "passes" on paper. Rendering them at the same URLs keeps rankings, and the structured data and clean HTML make them quotable by search and AI answers. It also unblocks the content SEO rewrite (`content-seo-rewrite.spec.md`), which depends on H1 rendering, canonical, `noindex` and sitemap `lastmod` from this work.

---

## What (Functional Details)

### Input

- MDX files: `newsite/content/blog/<slug>.mdx` and `newsite/content/pages/<slug>.mdx`. Filename is the slug (migration script writes `/` in a path as `__`; nested paths, if any, map back with `__` to `/`).
- Frontmatter (YAML, always present): `title`, `description`, `slug`, `legacyPath`. Optional: `date`, `updated`, `image`, `imageAlt`, `descriptionGenerated`. Added later by the SEO rewrite: `primaryKeyword`, `author`, `reviewed`, `noindex`, `related`, `faqs`.
- `scripts/migrate/manifest.json` for type (`blog` | `page` | `service-hub`). Type also follows the folder.
- `data/business.ts` (name, URL, logo, publisher), `lib/schema/index.ts` (existing helpers), `components/sections/Breadcrumbs.tsx`, `components/seo/JsonLd.tsx`, `components/ui/ShareButtons.tsx`, `components/forms/LeadForm.tsx`.
- Next 16 MDX docs: `newsite/node_modules/next/dist/docs/app/guides/mdx.md`. Read it before writing code (`newsite/AGENTS.md` says this version differs from older ones).

### Output

Files (new unless noted):
- `newsite/lib/content.ts`: content loader (see API below).
- `newsite/mdx-components.tsx`: required by `@next/mdx` with App Router. Maps `a`, `img`, `h2`, `h3`, `table`, `blockquote` to site components.
- `newsite/next.config.ts` (edit): wrap with `createMDX`, `remark-frontmatter`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings` (plugins given by string name for Turbopack). `pageExtensions` stays default; content is not under `app/`.
- `newsite/app/[slug]/page.tsx`: one dynamic route for all root-path content (blog and page). `generateStaticParams` from the loader, `generateMetadata` from frontmatter.
- `newsite/app/blog/page.tsx`: blog index at `/blog` (new URL, not an old one). Lists posts newest first, paginated by 12 (`/blog/page/2` or `?page=`, choose the static option, see Edge Cases).
- `newsite/components/content/{PostLayout,PageLayout,PostCard,RelatedPosts,Toc,AuthorBox,CtaBand}.tsx`.
- `newsite/lib/schema/index.ts` (edit): add `blogPostingSchema(post)` and `webPageSchema(page)`.
- `newsite/app/sitemap.ts` (edit): add all indexable content with `lastModified` from `updated` or `date`.
- `docs/CODEBASE_INDEX.md`, `docs/features/ssg-isr-strategy.spec.md` (edit if rendering strategy changes).

### URL design

- Content lives at the **root path**: `/<slug>` (decision made, migration spec). Blogs are not under `/blog/<slug>`.
- `/blog` is the index and the home of the "blog" section in nav and breadcrumbs. Breadcrumb for a post: Home > Blog > Title. For a page: Home > Title.
- Existing static routes win over `[slug]` in Next (`/cities`, `/api`, `/blog`, `/sitemap.xml`, `/robots.txt`, `/icon.png`). The loader refuses (build error) a content slug that collides with a reserved top-level route. Reserved list lives in `lib/content.ts`.
- Unknown slugs return the 404 page. `dynamicParams = false` is not allowed on Next 16 route segment configs here (see handoff); use `generateStaticParams` and `notFound()` in the page instead, and confirm the build prerenders every content URL.
- Trailing slash: no. The legacy mirror URLs have none after normalisation. Keep `next.config.ts` default.
- The 48 existing legacy redirects (city pages) are unaffected. No new redirects are needed for migrated content because slugs equal the old paths.

### Content loader API (`lib/content.ts`)

```ts
type ContentType = "blog" | "page";
interface ContentMeta {
  slug: string; type: ContentType; title: string; description: string;
  date?: string; updated?: string; image?: string; imageAlt?: string;
  primaryKeyword?: string; author?: string; reviewed?: string;
  noindex?: boolean; related?: string[]; faqs?: { q: string; a: string }[];
  readingMinutes: number; wordCount: number;
}
getAllContent(): ContentMeta[]            // cached, sorted by date desc then slug
getContent(slug: string): ContentMeta | null
getPosts(): ContentMeta[]                 // type blog, indexable or not
getRelated(slug: string, n = 3): ContentMeta[]
loadMdx(slug: string): Promise<React.ComponentType>  // dynamic import of the .mdx
```

- Frontmatter is parsed with `gray-matter` at build time and validated (zod or a small hand check). A file missing `title`, `description` or `slug`, or with `slug` different from the filename, fails the build with the file name in the message.
- `@next/mdx` does not read frontmatter, so `remark-frontmatter` strips it from the compiled output and the loader reads it.
- `getRelated`: first the frontmatter `related` list, then fill by shared `primaryKeyword` words and same-city or same-service match. Never returns the post itself. Deterministic order.
- `readingMinutes` = words / 220, rounded up, minimum 1.
- All loader results are computed once per build. No filesystem access at request time.

### Page behaviour

**Post (`type: blog`):** H1 from `title`; byline with `author` (fallback: business name) and dates; featured image (`next/image`, priority, width and height from the file, alt from `imageAlt` or title); table of contents when 3 or more `##` headings; body (MDX); share buttons; author/company box (name, license from `data/business.ts`, service area); one CTA band (quote form or call, per `CtaBand`); related posts (3); breadcrumbs. Published date is `date`; "Updated" shows only when `updated` differs from `date` by more than 1 day.

**Page (`type: page`):** H1 from `title`; body; CTA band; breadcrumbs. No byline, no related posts, no dates (legal pages show a "Last updated" line only if frontmatter has `updated`).

**All content pages:**
- Body headings start at `##`. The layout renders the only H1. A stray `#` in MDX renders as `h2` in `mdx-components.tsx` and logs a build warning (the SEO lint treats it as an error).
- External links: `rel="noopener"`; add `nofollow` only to links flagged `sponsored` or `ugc` (none currently). Internal links use `next/link`.
- Images in the body use `next/image` with intrinsic size read from `public/` at build time; unknown size falls back to a responsive `<img loading="lazy" width height>` using a default aspect ratio. Alt text is required: images without alt log a warning (the SEO lint errors).
- Tables scroll horizontally on mobile inside a wrapper.
- Typography: Tailwind typography (`prose`) or the project's own `.prose` styles in `globals.css`, using brand fonts and colours (`#007aab` / `#173040` / `#e56600`, Figtree, League Spartan). Contrast meets WCAG AA.
- No client JS for content rendering. Only the share buttons and the lead form are client components.

### Metadata (`generateMetadata`)

- `title`: frontmatter `title` (the site layout appends or does not append the brand via `title.template`; one rule site-wide, 60 characters max after the template).
- `description`: frontmatter `description`.
- `alternates.canonical`: `${business.url}/${slug}` (absolute, no trailing slash, no query).
- `robots`: `{ index: false, follow: true }` when `noindex` is true, else default.
- Open Graph: `type: "article"` for posts (`publishedTime`, `modifiedTime`, `authors`) and `website` for pages; `title`, `description`, `url`, `siteName`, `images` = frontmatter `image` if it exists in `public/`, else the generated OG image (OG images spec, separate) or the site default. Twitter card `summary_large_image`.
- Missing image on disk: fall back to the default image, log a build warning, never emit a broken URL.

### Structured data (JSON-LD, via `components/seo/JsonLd.tsx`)

- Posts: `BlogPosting` with `headline` (title, max 110 chars), `description`, `image` (absolute), `datePublished`, `dateModified` (from `updated`, else `date`), `author` (`Person` if `author` is set, else `Organization` = the business), `publisher` (the `Organization` by `orgId` reference, with logo), `mainEntityOfPage` (canonical), `wordCount`.
- Pages: `WebPage` (or `AboutPage` for `about-us`, `ContactPage` for `contact-vital`) with `name`, `description`, `url`, `isPartOf` (the site), `publisher`.
- All content: `BreadcrumbList` matching the visible breadcrumbs.
- `FAQPage` only when the page frontmatter has `faqs` or the MDX has a recognised `<Faq>` block, and only from Q&A that is visible on the page. Same text in schema and HTML.
- No `AggregateRating`, `Review` or price schema anywhere in content (no real reviews or prices yet).
- Omit `datePublished` when `date` is missing. Do not invent dates.
- Output validates in the Schema Markup Validator and Google's Rich Results Test.

### Blog index (`/blog`)

- H1 "Solar and battery guides" (final wording in content, not hard-coded in the layout).
- Cards: image, title, description (clamped), date, reading time. Latest first. 12 per page.
- Pagination: static, crawlable links. Use real URLs (`/blog/page/2`), each prerendered, with `rel` and canonical on each page, `noindex` not used. Page 1 canonical is `/blog`.
- Category filtering is out of scope (old `/category/*` pages are `noindex`/redirected per the migration manifest and SEO spec).
- Included in the sitemap, linked from the header or footer.

### Navigation and linking

- Footer and header link to `/blog`, `/about-us`, `/contact-vital`, `/careers`, `/privacy-policy`, `/terms`, and the service hub pages that exist in `content/pages/`. Which pages go in nav is a content decision, kept in one config file (`data/nav.ts`).
- Internal-link target check at build: every `href` in MDX that starts with `/` must resolve to a known route (city/service pages, content slugs, `/blog`, a redirect source). Unknown targets fail the build in CI and warn locally.
- Old WordPress links that the migration kept (for example `/category/...`) are listed by this check so they can be fixed.

### Rendering strategy

- All content pages are prerendered at build (SSG). Content changes ship by deploy.
- If on-demand refresh is wanted later, the existing ISR plan (`"use cache"` + `cacheLife`, `/api/revalidate`, in `ssg-isr-strategy.spec.md`) applies. Not part of this spec.
- Target: no layout shift from images, LCP image prioritised on posts, no render-blocking third-party scripts, Lighthouse performance 90 or higher on a sample post on mobile.

### Edge Cases

- Slug collision with a reserved route or two files with the same slug: build error naming both.
- `slug` in frontmatter differs from filename: build error.
- MDX that fails to compile (for example a stray `<` or `{`): the build fails and names the file. The migration script's Markdown output should compile; any failure is a migration bug to fix in the script, not by hand-editing.
- Content with raw HTML from the migration (tables, iframes): rendered through MDX components; `iframe` embeds (YouTube) are allowed only via a `<YouTube id="">` component with lazy loading. Other iframes are removed and logged.
- Page with no `date` (all pages, some posts): no byline date, no `datePublished` in schema, sorted after dated posts on the index.
- Page with `noindex`: renders, is excluded from the sitemap and the blog index, has no `BlogPosting`.
- Very long posts (over 2,500 words): the table of contents is sticky on desktop only.
- Draft control: frontmatter `draft: true` builds in dev only and is excluded from production builds, the sitemap and the index. Not set on any current file.
- Remote images kept by the migration (16 not in the mirror): allowed through `images.remotePatterns` for `vitalenergysolar.com` only, until replaced. The build warns and lists them.
- The 4 place pages (`anderson-valley`, `franklin`, `gold-country`, `small-vine`) are not rendered until the owner classifies them.
- Sidecar files (`*.mdx.src`) in `content/` are ignored by the loader.
- Legal pages (`privacy-policy`, `terms`): render the migrated text verbatim. Their bodies are known to be too short (see the SEO spec, Phase 0); fix the extractor first.

---

## Acceptance Criteria

- [x] `npm run build` succeeds and lists one prerendered route per non-skipped, non-draft content file (51 blog + 20 page, minus unclassified), plus `/blog` and its pages.
- [x] Every URL in `scripts/audit/new-routes.json` that came from the migration resolves with HTTP 200 in `npm run start` (script check, not by eye).
- [x] `npm run audit:redirects` still reports 0 bad sources, 0 bad destinations; unmapped count is only the categories and unresolved places.
- [x] Each page has exactly one `<h1>`, a canonical URL equal to its own absolute URL, a unique `<title>` and meta description, and `og:` and `twitter:` tags (spot check 3 posts and 3 pages with view-source).
- [ ] JSON-LD present and valid: `BlogPosting` + `BreadcrumbList` on a post, `WebPage` + `BreadcrumbList` on a page. Validated in the Schema Markup Validator and Rich Results Test for 1 post, 1 page, and 1 page with `faqs` (when one exists). No `Review` or `AggregateRating` anywhere.
- [x] Sitemap contains all indexable content with `lastmod`, and none of the `noindex` pages.
- [x] Internal link check: zero unresolved `/` links in MDX, or each is listed and accepted.
- [x] No page emits `et_pb_`, inline `<style>` from Divi, or a broken image URL.
- [x] Mobile layout (375 px): no horizontal scroll (tables scroll in a wrapper), tap targets at least 44 px, mobile call bar present and not covering the CTA.
- [x] Lighthouse mobile on 1 post and 1 page: Performance 90 or higher, SEO 100, Accessibility 95 or higher.
- [x] Frontmatter validation fails the build for a missing `title`, `description` or mismatched `slug` (test with a temporary bad file).
- [x] Hand-check 3 posts against the mirror text for a faithful render (links, lists, tables and images present).

---

## Implementation Notes

- Read `node_modules/next/dist/docs/app/guides/mdx.md` and `.../file-conventions/mdx-components.md` first. Config is `next.config.ts`; the existing file imports with relative paths because the config loader does not resolve `@/`. Keep that.
- Dependencies (check versions against Next 16.5 and React 19.3): `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`, `gray-matter`, `remark-frontmatter`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings`. With Turbopack, pass plugins by name as strings.
- Import MDX with a dynamic import by slug (`import(\`@/content/${type}/${slug}.mdx\`)`). Keep the folder path static in the template literal so the bundler can include the files. Verify this works with `cacheComponents` and Turbopack before building the rest on it; if it does not, fall back to generating a static map of slug to import in a build step.
- `cacheComponents` is on: reading files must happen at build or inside a `"use cache"` function. Do not read the filesystem in a request-time path.
- Route segment configs (`revalidate`, `dynamic`, `dynamicParams`) error at build on this setup. Use `generateStaticParams` and `notFound()`.
- Reuse existing pieces before writing new ones: `Breadcrumbs`, `JsonLd`, `ShareButtons`, `LeadForm`, `abs()`, `breadcrumbSchema()`, `orgId`.
- Build order: (1) MDX wiring and loader with one post rendering, (2) `[slug]` route, metadata, schema, (3) layouts and components, (4) `/blog` index and pagination, (5) sitemap, nav, link check, (6) acceptance run. Commit after each step.
- OG image generation (`next/og`) is a separate spec. Until it exists, use frontmatter `image` or the site default.
- This spec does not change copy. Content edits belong to the SEO rewrite spec. Layout code must not assume the final copy (for example no hard-coded headings inside posts).
- Update `docs/CODEBASE_INDEX.md` with the new files and exports. Mark this spec's status as work proceeds.

---

## Status

- [x] Spec complete
- [x] Code in progress
- [x] Code done (session 5)
- [ ] Tested: all items checked except the external schema validators (need a deployed URL)

### Session 5 results

- Build: 149 static pages, 71 content routes, `/blog` + 4 paged routes.
- All 126 sitemap URLs return 200 under `npm run start`. Unknown paths return 404 (via `proxy.ts`, see below).
- Redirect audit: 48 redirects, 0 bad source, 0 bad destination, 12 unmapped (7 `/category/*`, 5 place pages).
- Local check of all 73 content and blog pages: exactly one `<h1>`, canonical equals own URL, unique title and description, JSON-LD parses with required fields, no `Review`/`AggregateRating`. Schema Markup Validator and Rich Results Test still to run after deploy. No page has `faqs` yet.
- Link check: 0 unresolved except `/anderson-valley`, `/small-vine` (owner decision).
- Mirror comparison (all 71, script): words within 10%, no links, images, list items or tables lost. Only privacy/terms differ (Termageddon embed, below).
- Lighthouse mobile 375 px: post perf 97 / a11y 100 / SEO 100; `about-us` 98/100/100; `/blog` 95/100/100. CLS 0. LCP 2.3 to 2.9 s simulated (render delay from CSS and fonts; outside this spec).

### Deviations from this spec

- Status 404: `notFound()` in a page keeps status 200 under Cache Components (shell streams first). `proxy.ts` checks paths against a generated route list and rewrites unknown ones to `/not-found` with 404.
- Privacy and terms are a Termageddon embed loaded at runtime; the text was never in the mirror. Rendered by `<TermageddonPolicy>` (lazy script, fallback link), as on the old site. Not "too short" content.
- Body images that are remote use a plain lazy `<img>`, so `images.remotePatterns` was not needed. Frontmatter images not in `public/` fall back to the default OG image with a build warning.
- `<YouTube>` and `<Faq>` MDX components not built: no migrated file uses them (the migration strips iframes).
- Blog index copy lives in `data/blog.ts`.
