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

**Next:**
- Open Graph images (`next/og`), `llms.txt`, robots rules for AI crawlers, `/api/revalidate`.
- Migration script: parse mirror HTML in `site/vitalenergysolar.com/` into data overrides and MDX. Then blog and knowledge pages, service hubs, about/contact/careers/privacy/terms.
- Write specs for the other features, then OG images.
- Re-run `npm run audit:redirects` after each new section.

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
2. [ ] Read `docs/features/ssg-isr-strategy.spec.md`
3. [ ] `cd newsite && npm install && npm run build` (expect 70 static pages, no errors)
4. [ ] Write the missing feature specs in `docs/features/` (only the SSG spec exists) before building more
5. [ ] Start with Open Graph images, or the redirect audit script

---

## Context for Resuming

- `AGENTS.md` in `newsite/` says this Next.js version differs from older ones. Read `newsite/node_modules/next/dist/docs/` before writing Next code.
- `next.config.ts` and `lib/redirects.ts` use relative imports because the config loader does not resolve the `@/` alias.
- Several `legacy` paths in `data/cities.ts` were written from mirror folder names. Santa Rosa's solar path and a few others are unverified.
- `docs/CODEBASE_INDEX.md` lists all files and exports. Use it instead of rereading files.
- `.DS_Store` is untracked at repo root; ignore it.
