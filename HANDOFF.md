# Session Handoff

**Session:** 7 (Dec 12, 2026)

---

## Summary (30-second read)

**Done (sessions 1-5, see git log and the session 5 notes below):** `newsite/` Next 16.5 app: home, 12 city hubs, 36 city x service pages, lead form, redirects and audit, 71 migrated MDX pages at their old paths, `/blog` with pagination, sitemap (126 URLs), `check:links`, `proxy.ts` 404s. Lighthouse mobile 95-98 / a11y 100 / SEO 100. Build has 149 static pages.

**Done (session 6):** the owner's plain-terms comparison of the new site against the current site and the agency portfolio sites. This was the pending conversation item from session 5.
- Dashboard: https://claude.ai/artifact/Y2xmBPQmmhBTNgVqz4DG5e (private to the owner until they share it).
- Homepages only. Lighthouse 12.8.2 mobile preset, 3 runs per site, median run by Performance score.
- Results:

| Site | Speed | Main content (LCP) | Page size | Requests |
|---|---|---|---|---|
| New site (local prod build) | 98 | 2.4 s | 213 KB | 13 |
| Bleuwave, plumberphx.com | 94 | 3.0 s | 473 KB | 46 |
| Dream Energy Solutions, dreamenergysolutions.ca | 92 | 3.3 s | 2,745 KB | 45 |
| American Roofing, americanroofingnow.com | 89 | 3.2 s | 4,158 KB | 94 |
| Current site (mirror, gzip) | 66 | 13.0 s | 3,977 KB | 104 |

- Gaps found on the new homepage, where agency sites do better:
  - There is no `og:image` on the homepage, and none on the city pages either. Blog posts fall back to `/logo.png`.
  - There is no `FAQPage` schema on the homepage. City/service pages have it.
  - There is no `AggregateRating` (review stars). American Roofing has it. This is blocked on real reviews.
  - There are 4 `tel:` links, against up to 8 (Bleuwave).
  - There are 4 schema types on the homepage, against 16-20 on the agency sites. Types the agency sites have and the new homepage lacks include `WebSite`, `Organization` and `OpeningHoursSpecification`.
- The scripts and raw results are saved in `docs/comparison/`, so the comparison can be re-run (see Context).

**Done (session 7):** `docs/features/llms-txt-ai-crawlers.spec.md`, all criteria pass. `/llms.txt` is prerendered (121 links, all known routes, no `noindex` pages). `robots.txt` names 6 AI search crawlers and 5 training crawlers, each with `Disallow: /api/`. The training policy is one flag, `allowTraining` in `newsite/data/ai-crawlers.ts` (`true`: the owner confirmed on Dec 12 that training crawlers may read the site).

**Done (session 7, part 2):** SEO rewrite Phase 0 (`docs/features/content-seo-rewrite.spec.md`). `npm run seo:lint` reports on all 71 files; baseline saved in `newsite/content/seo/lint-baseline-2026-12-12.md` (0 files clean, 166 errors, 75 warnings; every file lacks `primaryKeyword`, 41 have H2 then H4 skips, 28 are orphans, 20 blog posts have no service or city link). The migration script now skips files marked `"rewritten": true` or `"edited": true` in the manifest, even with `--force`. Set `edited` on a file BEFORE any hand edit; set `rewritten` once it has been through the rewrite (seo:lint then fails on its errors).

**Done (session 7, part 3):** fixed heading skips in 41 files (53 headings renumbered, mostly FAQ H4 to H3; marked `edited` in the manifest). seo:lint now 124 errors, 60 warnings, 0 heading skips. Content error spotted, not fixed: the FAQ heading in `battery-backup-in-kenwood-how-to-keep-your-home-powered-through-psps-season` says "House Generator in San Rafael" on a Kenwood battery post; leave for the Phase 3 rewrite. `/api/revalidate` deliberately not built: nothing is cached yet; build it with the reviews fetch.

**Done (session 7, part 4):** `docs/features/social-cards.spec.md`. All 49 share cards are now prerendered at build (were rendered per request): the async logo read blocked prerendering under Cache Components, and the city routes lacked `generateStaticParams`. Card text is League Spartan Bold (`newsite/lib/fonts/`, OFL). Build: 199 static pages.

**Done (session 7, part 5): Vercel set up, first preview deployed.**
- Account `vital-3229` (Hobby plan; production on the real domain needs Pro, since Hobby is non-commercial). Project `vital-energy-solar`, Root Directory `newsite`, files outside it excluded from the build.
- GitHub repo connected by the owner: every push to `main` deploys to PRODUCTION (`*.vercel.app`, public, no custom domain yet); other branches deploy previews. Push = deploy.
- CLI deploys run from the REPO ROOT (`.vercel/` linked there; root `.gitignore` covers `.vercel` and `.env*`; `.vercelignore` uploads only `newsite/`).
- `next.config.ts` sends `X-Robots-Tag: noindex` on every host except vitalenergysolar.com / www, so `*.vercel.app` copies are never indexed. Lighthouse SEO on a `*.vercel.app` URL will therefore flag "page is blocked from indexing"; ignore that one audit there.
- Preview: https://vital-energy-solar-q4oru2080-vital-3229.vercel.app. Protected by Vercel Authentication (302 to login for the public). Smoke test with `vercel curl <path> --deployment <url>`: home, city x service, `/blog`, `/about-us`, `/llms.txt`, `/robots.txt`, `/opengraph-image` 200; unknown path 404; legacy URL 308.
- For CLI deploys, ALWAYS use `vercel deploy --environment preview` until cutover. On a new project the first plain `vercel deploy` went to production (it failed at build, so no production alias exists).
- The first build failed because Vercel sets `CI` and `check:links` exits 1 in CI. Links to the 4 deferred place pages are now in a `DEFERRED` list in `scripts/check-links.ts` (warn only). Empty that list before cutover.
- Rich Results Test, Facebook/LinkedIn debuggers and a Lighthouse re-run cannot reach a protected preview. They need a protection bypass link or protection turned off (owner's call).
- CLI: Vercel CLI 69.1.0 installed with npm (`/opt/homebrew/bin/vercel`); the stuck Homebrew copy (59.11.7) was removed. Vercel MCP server added to Claude Code user config; needs `/mcp` sign-in. Owner should enable 2FA on the Vercel account.

**Next (start here):**
1. Add the 2 missing agency sites to the comparison once the owner sends the URLs: San Antonio Protection (an Angi listing gives sanantonioprotection.com, unconfirmed) and any "others".
2. DONE (session 6): homepage gaps fixed. Generated 1200x630 share cards (`lib/og.tsx`, `app/opengraph-image.tsx`, city and city x service `opengraph-image.tsx`), `DEFAULT_OG_IMAGE` now `/opengraph-image` (was the 459x79 logo), `WebSite` + `FAQPage` JSON-LD and FAQ section on home (`homeFaqs()`, no prices), call button by the form, `proxy.ts` matcher skips OG image routes (they 404'd otherwise). Re-measured: new homepage 100 (98/100/100), LCP 1.8 s, FAQ yes, share image yes, 8 schema types, 5 tel links. Dashboard data updated; copy in `docs/comparison/site-comparison-2026-12-12-homepage-fixes.json`. Still open: review stars (needs real reviews). (OG prerendering and bold card text fixed in session 7.) `business.logo` now points at `/logo-square.png` (512x512, made from `logo.png`). The old WordPress `Lotus-Logo-Local-Power.jpg` was not in the mirror; swap in an original square logo if the owner has one.
3. Carried over from session 5:
   - After the first deploy, run the Schema Markup Validator and Rich Results Test on 1 post and 1 page. Re-run the comparison against the deployed URL at the same time.
   - SEO rewrite Phase 1 (`keywords.json` with the owner) needs the Search Console export.
   - Specs still to write: homepage. `/api/revalidate` waits for the reviews fetch. (`llms.txt` + AI-crawler rules done in session 7.)

**Blockers / needs from the owner:**
- Agency site URLs: San Antonio Protection, plus any others.
- Real prices (FAQ ranges in `lib/faqs.ts` are placeholders). Real reviews (`data/reviews.json` is empty; this also blocks review-stars schema).
- `RESEND_API_KEY` and `LEAD_FROM_EMAIL` (lead email untested).
- Search Console export before the SEO rewrite.
- Optional: an original square logo file, to replace the generated `public/logo-square.png`.
- Check that the Termageddon subscription will stay active for the new site.

Push status: `main` was pushed to `origin/main` on Dec 12 (up to the session 7 Vercel commits; each push now deploys).

---

## Files Changed (session 6)

- `HANDOFF.md`
- `docs/comparison/README.md`: how to run, extend and read the comparison.
- `docs/comparison/run.sh`: re-runs the whole comparison.
- `docs/comparison/build_data.py`: turns Lighthouse JSON plus homepage HTML into the dashboard's data file.
- `docs/comparison/gzserve.py`: static server for the mirror with gzip. It also handles the mirror's `?ver=` file names.
- `docs/comparison/site-comparison-2026-12-12.json`: the data file uploaded to the dashboard.

No app code changed.

---

## Branches

- None (`main`).

---

## Decisions Made

- **Current site is measured from the mirror, not live.** This follows the session 5 rule "do not fetch the live site". It is served with gzip, because plain `python -m http.server` sends no compression. That inflated the old site to 5.4 MB and LCP 25.6 s, which would have been unfair. Without the live server's own delay, the figures are likely kinder to the old site than reality.
- **New site is measured as a local production build.** Lighthouse simulates the network (slow 4G, mid-range phone), so the figures compare fairly, but they must be re-checked on the deployed CDN.
- **Lighthouse runs one at a time,** never in parallel: parallel runs skew the CPU timings.
- **Live-site variance is real.** Bleuwave scored 62 / 94 / 95. Always use the median of 3 runs.
- **Dashboard data is a fixed file**, not live. Re-running means uploading a new JSON to the dashboard's "Homepage test results" source.

---

## Known Issues (carried from session 5, unchanged)

- OUTSTANDING (deferred by the owner, Dec 12): the 4 place pages `anderson-valley`, `franklin`, `gold-country`, `small-vine` are not built, redirected or classified. `check:links` warns about 4 links, and `audit:redirects` stays FAIL with 12 unmapped. Must be resolved before cutover.
- 16 remote images are not in the mirror. Body images point at the old WordPress URLs and will break when WordPress is switched off. Replace them before cutover.
- Thin pages: `knowledge-center` 56 words, `cities-we-power-with-clean-energy` 73, `residential` 77.
- Manifest types are still from the heuristic. No `service-hub` type exists.
- Rate limit in `/api/lead` is per-instance memory only.

---

## Next Session Checklist

1. [ ] Read this handoff
2. [ ] `cd newsite && npm install && npm run build` (expect 149 static pages, 4 unresolved-link warnings)
3. [ ] Ask the owner for: the agency URLs, plus the blockers above
4. [x] Fix the homepage gaps (`og:image`, home JSON-LD), then re-run the comparison (done in session 6)
5. [ ] Or start the SEO rewrite spec, or write the next spec

---

## Context for Resuming

- **Re-running the comparison:** see `docs/comparison/README.md`. `newsite` must be built first. Then run `docs/comparison/run.sh <work-dir>` with a work dir outside the repo. It needs ports 3100 and 8082 free. To add a site, add a line to `SITES` in `run.sh`, a `curl` line for its HTML, and an entry in `SITES` in `build_data.py`. Upload the resulting JSON to the dashboard's data source.
- Something else already runs `next-server` on port 3000; it was there before session 6. Kill it by port (`lsof -ti:3000`), not by name pattern, and only if it's yours.
- `newsite/AGENTS.md`: read `newsite/node_modules/next/dist/docs/` before writing Next code. Next 16 differences so far: no route segment configs; `notFound()` in a page keeps 200; `next/image` `priority` is deprecated (use `preload`); `middleware` is now `proxy.ts`.
- The mirror is the source of truth: `site/vitalenergysolar.com/`. Do not fetch the live site.
- Do NOT run `npm run migrate -- --force` after any content edit.
- A new top-level route must appear in `scripts/check-links.ts`, or `proxy.ts` will 404 it.
