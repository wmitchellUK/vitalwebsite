# Session Handoff

**Session:** 3 (Dec 12, 2026)
**Duration:** not tracked

---

## Summary (30-second read)

**Done:**
- Scaffolded `newsite/` (Next 16.5 App Router, Cache Components, Tailwind v4). Built and pushed to `origin/main` (commit `85c1e87`).
- Data model (`data/`), schema lib (`lib/schema/`), FAQ templates (`lib/faqs.ts`), legacy redirects (`lib/redirects.ts`).
- Pages: home, `/cities`, 12 city hubs, 36 city x service pages. All prerendered static, with Service, FAQPage and BreadcrumbList JSON-LD.
- Layout: Header, Footer, MobileCallBar. Lead form plus `POST /api/lead` (Resend). Sitemap, robots.
- Docs updated: `docs/ARCHITECTURE.md`, `docs/CODEBASE_INDEX.md`, `docs/features/ssg-isr-strategy.spec.md`.

**Session 3:**
- Build verified: 70 static pages, no errors.
- Spec `docs/features/redirect-audit.spec.md` written. Script `newsite/scripts/audit-redirects.ts` built (`npm run audit:redirects`).
- Result: 48 redirects, 0 bad sources/destinations. 83 mirror URLs unmapped (about, contact, careers, privacy, terms, service hubs, ~55 blog posts, some category pages). Clears as pages ship; add routes to `scripts/audit/new-routes.json`, do not ignore them.
- To check: `/anderson-valley`, `/franklin`, `/small-vine`, `/gold-country` look like non-city pages.

**Session 3 end:** Migration spec written (`docs/features/migration.spec.md`). No migration code yet. Redirect audit committed and pushed.

**Next:**
- Open Graph images (`next/og`), `llms.txt`, robots rules for AI crawlers, `/api/revalidate`.
- Migration script per `docs/features/migration.spec.md` (start here). Then a blog/page rendering spec and routes, service hubs, about/contact/careers/privacy/terms.
- Decide before building: blog URLs at the old root path, or under `/blog/` with 301s. The spec recommends the old root path.
- Write specs for the other features, then OG images.
- Re-run `npm run audit:redirects` after each new section.

**Session 4:**
- Built `newsite/scripts/migrate-content.ts` (`npm run migrate`; flags `--dry-run --only --force --manifest-only`). Deps: cheerio, turndown.
- Draft `scripts/migrate/manifest.json` written: 35 blog, 36 page, 48 skip (template), 78 skip (feed/category), 4 unclassified. NOT yet reviewed.
- Heuristic issue: ~15 long-slug location posts (e.g. `how-to-go-solar-in-napa-ca-...`) typed `page` (no `article:published_time`). Likely should be `blog`. Review, edit manifest, then run conversion (not yet run).
- DONE (later in session 4): decision = blog URLs at root path. Migration run: 51 blog + 20 page MDX in `newsite/content/{blog,pages}`, 57 images in `public/{blog,pages}`. Re-run is idempotent. 16 remote images missing from mirror (see `scripts/migrate/report.md`), kept as remote URLs. Audit: 83 -> 12 unmapped (7 category pages, 4 places, anderson-valley). NOTE: routes are in `new-routes.json` but NO page route renders MDX yet; build blog/page rendering spec + routes next. Content needs human review for stale facts. Old next: review manifest with user, `npm run migrate -- --dry-run`, then real run, spot-check 3 posts, grep for `et_pb_`, add routes to `scripts/audit/new-routes.json`.

**Blockers:**
- Real prices needed. FAQ price ranges in `lib/faqs.ts` are made-up placeholders (user approved placeholders for now).
- Real customer reviews needed. `data/reviews.json` is empty. The mirror has none (Elfsight widget). Do not invent reviews, and do not add rating schema without them.
- `RESEND_API_KEY` not set, so `/api/lead` returns 503. Email sending is untested. Default sender is Resend's test address; set `LEAD_FROM_EMAIL` for a verified domain.
- Rate limit in `/api/lead` is per-instance memory only.

---

## Files Changed

New in `newsite/`: `app/{layout,page,globals.css,sitemap,robots}.ts(x)`, `app/cities/page.tsx`, `app/cities/[city]/page.tsx`, `app/cities/[city]/[service]/page.tsx`, `app/api/lead/route.ts`, `app/icon.png`, `components/{layout,sections,ui,forms,seo}/*`, `data/{business,cities,services}.ts`, `data/reviews.json`, `lib/{faqs,redirects}.ts`, `lib/schema/index.ts`, `next.config.ts`, `public/logo.png`.

Edited: `docs/ARCHITECTURE.md`, `docs/CODEBASE_INDEX.md`, `docs/features/ssg-isr-strategy.spec.md`.

---

## Branches

None. Work is on `main`, pushed to `git@github.com:wmitchellUK/vitalwebsite.git`.

---

## Decisions Made

- Clean URLs (`/cities/napa-ca/battery`) with 301s from old WordPress URLs. The spec was changed to match the code, not the other way round.
- App Router on Next 16 with `cacheComponents`. Route segment configs (`revalidate`, `dynamic`, `dynamicParams`) error at build. ISR will use `"use cache"` + `cacheLife`.
- Lead emails go to `vital@developmentpeak.com` (env `LEAD_TO_EMAIL`, hardcoded default).
- Reviews: static `data/reviews.json` for now. Google Places API integration later.
- Brand taken from the mirror: logo `VE-Logo-Light.png`, colors `#007aab` / `#173040` / `#e56600`, fonts Figtree and League Spartan.
- Mirror has about 139 real pages, not 85. 12 cities, not 10.

---

## Next Session Checklist

1. [ ] Read this handoff (30 seconds)
2. [ ] Read `docs/features/migration.spec.md`
3. [ ] `cd newsite && npm install && npm run build` (expect 70 static pages, no errors)
4. [ ] `npm run audit:redirects` (expect 48 redirects, 83 unmapped)
5. [ ] Build the migration script. Review its draft `manifest.json` with the user before writing content.
6. [ ] Specs still missing: blog/page rendering, OG images, `llms.txt`, contact form, homepage

---

## Context for Resuming

- `AGENTS.md` in `newsite/` says this Next.js version differs from older ones. Read `newsite/node_modules/next/dist/docs/` before writing Next code.
- `next.config.ts` and `lib/redirects.ts` use relative imports because the config loader does not resolve the `@/` alias.
- Several `legacy` paths in `data/cities.ts` were written from mirror folder names. Santa Rosa's solar path and a few others are unverified.
- `docs/CODEBASE_INDEX.md` lists all files and exports. Use it instead of rereading files.
- `.DS_Store` is untracked at repo root; ignore it.
