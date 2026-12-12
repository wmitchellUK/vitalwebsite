# Session Handoff

**Session:** 4 (Dec 12, 2026)
**Duration:** not tracked

---

## Summary (30-second read)

**Done (sessions 1-3, see git log):**
- `newsite/` Next 16.5 app (App Router, Cache Components, Tailwind v4): home, `/cities`, 12 city hubs, 36 city x service pages, lead form + `POST /api/lead`, sitemap, robots, JSON-LD (Service, FAQPage, BreadcrumbList), 48 legacy 301 redirects, redirect audit (`npm run audit:redirects`). 70 static pages at last build.

**Done (session 4):**
- Content migration script `newsite/scripts/migrate-content.ts` (`npm run migrate`; flags `--dry-run --only <path> --force --manifest-only`). Deps added: `cheerio`, `turndown`, `@types/turndown`.
- Manifest `newsite/scripts/migrate/manifest.json` reviewed by script heuristic only. 51 blog, 20 page, 0 service-hub, 126 skip, 4 unclassified.
- Migration run: 71 MDX files in `newsite/content/{blog,pages}` (plus `*.mdx.src` sidecar hash files, used for re-run safety), 57 images in `newsite/public/{blog,pages}`. Re-run is idempotent (0 written). No `et_pb_`/`<style`/`[et_` in output.
- Redirect audit: unmapped 83 -> 12 (7 `/category/*`, `franklin`, `gold-country`, `small-vine`, plus `anderson-valley`, one more). Still reports FAIL until those are resolved. New routes were added to `scripts/audit/new-routes.json`, but NO route renders them yet, so the audit passes only on paper.
- Decision: blog URLs at the OLD ROOT PATH (`/<slug>`), not `/blog/<slug>`.
- Two specs written: `docs/features/content-seo-rewrite.spec.md` and `docs/features/blog-page-rendering.spec.md`. Migration spec status: code done, "Tested" pending.

**Next (start here):**
1. Build `docs/features/blog-page-rendering.spec.md`. Build order is in its Implementation Notes (MDX wiring + loader, `app/[slug]/page.tsx`, layouts, `/blog` index, sitemap/nav/link check). Read `newsite/node_modules/next/dist/docs/app/guides/mdx.md` first. Verify dynamic MDX import works with `cacheComponents` + Turbopack before building on it.
2. Spot-check 3 migrated posts against the mirror text (migration acceptance item still open).
3. Then `docs/features/content-seo-rewrite.spec.md`: Phase 0 (fix privacy/terms extraction, lint baseline) and Phase 1 (keyword sheet with the owner) can start before rendering exists.
4. Still unwritten: OG images, `llms.txt`, AI-crawler robots rules, `/api/revalidate`, contact form, homepage, social cards specs.
5. Re-run `npm run audit:redirects` after each section ships.

**Blockers / needs from the owner:**
- Real prices. FAQ price ranges in `lib/faqs.ts` are made-up placeholders. Do not copy them into content.
- Real customer reviews. `data/reviews.json` is empty. Do not invent reviews; no rating schema until real ones exist.
- `RESEND_API_KEY` not set, so `/api/lead` returns 503 (email untested). Set `LEAD_FROM_EMAIL` for a verified domain.
- Decide the 4 place pages: `anderson-valley`, `franklin`, `gold-country`, `small-vine` (city/region pages, or redirect). Currently `unclassified` in the manifest; they are not migrated.
- Search Console export (clicks/impressions per URL, 12 months) to protect traffic pages during the SEO rewrite.
- Rate limit in `/api/lead` is per-instance memory only.

---

## Known Issues (found this session)

- `privacy-policy` and `terms` migrated at about 94 words each. Almost certainly truncated: legal text is outside `.et_pb_text_inner`. Fix the extractor, re-run with `--force`, compare against the mirror before any rewrite.
- 19 files under 300 words (for example `vital-energy-solutions-introducing-the-enphase-app` 42, `boys-and-girls-club` 89, `knowledge-center` 95, `cities-we-power-with-clean-energy` 107). Some may be extraction gaps, some thin content. Compare word counts against the mirror.
- 16 remote images are not in the mirror (`vital-energy-logo-social.jpg`, `Vital-KC-1024x1024.png` and others, listed in `scripts/migrate/report.md`). They stay as remote `vitalenergysolar.com` URLs. Needs `images.remotePatterns`, or replace the images.
- Type classification is a heuristic. 17 long-slug location posts were moved from `page` to `blog` by a slug-length rule (`cities-we-power-with-clean-energy` moved back to `page`). Other `page` entries (for example `residential`, `solar`, `micro-grids`) are service hubs but typed `page`. No entry is typed `service-hub`. Human review of the manifest has not happened.
- Possible near-duplicates to merge later: `solar-and-battery-installation-faq` / `installing-solar-and-batteries-faq`, and several Santa Rosa and Kenwood posts.
- Content is copied verbatim. 44 of 71 files have no `##` headings. Stale facts (2025/2026 incentives, NEM rules) are unreviewed.

---

## Files Changed (session 4)

New: `newsite/scripts/migrate-content.ts`, `newsite/scripts/migrate/{manifest.json,report.md}`, `newsite/content/{blog,pages}/*` (mdx + `.src`), `newsite/public/{blog,pages}/*`, `docs/features/content-seo-rewrite.spec.md`, `docs/features/blog-page-rendering.spec.md`.
Edited: `newsite/package.json` (+`migrate` script, deps), `newsite/package-lock.json`, `newsite/scripts/audit/new-routes.json`, `docs/features/migration.spec.md` (status), `HANDOFF.md`.
Not updated: `docs/CODEBASE_INDEX.md` (add the migration script, `content/`, and the new specs).

---

## Branches

None. Work is on `main`. Local `main` is 5 commits ahead of `origin/main` (`git@github.com:wmitchellUK/vitalwebsite.git`); NOT pushed. Push when the owner approves.

---

## Decisions Made

- Clean URLs for cities (`/cities/napa-ca/battery`) with 301s from old WordPress URLs (earlier session).
- Blog and static content at the old root path `/<slug>`. `/blog` is a new index page only. Reserved top-level names (`cities`, `api`, `blog`, `sitemap.xml`, `robots.txt`, `icon.png`) must not collide with content slugs.
- App Router on Next 16 with `cacheComponents`. Route segment configs (`revalidate`, `dynamic`, `dynamicParams`) error at build. Use `generateStaticParams` + `notFound()`; ISR later via `"use cache"` + `cacheLife`.
- Lead emails go to `vital@developmentpeak.com` (env `LEAD_TO_EMAIL`).
- Reviews static in `data/reviews.json` for now; Google Places API later.
- Brand: logo `VE-Logo-Light.png`, colors `#007aab` / `#173040` / `#e56600`, fonts Figtree and League Spartan.
- Mirror has about 139 real pages (202 URLs incl. feeds). 12 cities, not 10.
- Re-running the migration must not erase SEO rewrites: the SEO spec adds a `"rewritten": true` manifest flag the script must honour (not built yet). Until then, do NOT run `npm run migrate -- --force` after any content edit.

---

## Next Session Checklist

1. [ ] Read this handoff
2. [ ] Read `docs/features/blog-page-rendering.spec.md`
3. [ ] `cd newsite && npm install && npm run build` (expect 70 static pages, no errors)
4. [ ] `npm run audit:redirects` (expect 48 redirects, 12 unmapped, FAIL)
5. [ ] Fix privacy/terms extraction; compare short files with the mirror
6. [ ] Build the rendering routes per spec; commit after each build step
7. [ ] Update `docs/CODEBASE_INDEX.md`
8. [ ] Ask the owner about the blockers above

---

## Context for Resuming

- `newsite/AGENTS.md`: this Next.js version differs from older ones. Read `newsite/node_modules/next/dist/docs/` before writing Next code.
- `next.config.ts` and `lib/redirects.ts` use relative imports because the config loader does not resolve `@/`.
- Several `legacy` paths in `data/cities.ts` came from mirror folder names; Santa Rosa's solar path and a few others are unverified.
- Mirror is the source of truth: `site/vitalenergysolar.com/`. Do not fetch the live site.
- Migration writes nested paths with `__` in file names.
- `.DS_Store` is untracked at repo root; ignore it.
