# Session Handoff

**Session:** 8 (Dec 12, 2026)

---

## Summary (30-second read)

**State:** `newsite/` (Next 16.5) is feature-complete for MVP and DEPLOYED to Vercel production at https://vital-energy-solar.vercel.app (public, `noindex`, no custom domain). Every push to `main` redeploys. 199 static pages. Session 8 was docs only. All of it is pushed (owner approved); `main` = `origin/main`.

**Done (session 8): Knowledge Center program, spec phase.**
- The owner's brief "Authoritative Content, SEO & AI Search Optimization" is split into 12 draft specs in `docs/features/knowledge-center/`. `README.md` there has the build order, dependencies, overlap with existing specs, shared rules (no fabrication, real review only, no new infra, branches and previews), and the collected owner questions.
- The workflow agreed with the owner: go through each spec, close its open questions, mark it `Spec complete`, then build it.
- **Spec 01 (Audit) is COMPLETE.** Decisions: use the mirror only, never the live site. Reference sites are bleuwave.com, americanroofingnow.com and datacram.com (a few pages each, read-only, no copying). `newsite/` is in scope as the base the KC is built on; recommended to the owner, not yet confirmed. The owner said "datacram.com itself": unclear whether it is their own company. It is treated as a reference site; confirm.
- Specs 02 to 12: DRAFT, each with its open questions at the bottom.
- **Re-evaluation (owner approved all of it):** specs revised. (1) One article collection at root `/<slug>`; `/knowledge-center` and `/knowledge-center/<category>` are a hub and category layer only, with no URL moves; existing posts covering a cornerstone topic are upgraded in place. (2) Thin slices; the build order is in the README table (spec numbers are IDs, not order): 01, 02, 03, 05, 08 batch 1, 04, 06, 07, 10, 09, 11, 12. (3) Slim model: 4 article types (`guide`, `comparison`, `cost-guide`, `faq`), states `draft|review|published`, PR approval = approval step, other entities deferred. (4) Extend `lib/content.ts`; no second loader. (5) Tests via `node:test` + `tsx` (`npm test`). Factual fixes: `/contact-vital` (not `/contact`), license from `business.license` (C10 & C36), `business.url` has no `www`, `LeadForm` is JS-only (`<noscript>` phone fallback; no-JS post out of scope), drafts need `VERCEL_ENV` (not `NODE_ENV`), `reviewedBy`/`lastReviewed` go on `WebPage`, no legal claims, `knowledge-center.mdx` must be removed + nav link added.
- **Known conflict with the brief:** the placeholder prices in `lib/faqs.ts` render on about 100 city pages now. Fix before cutover (README).

**Next (session 9):** run the audit (spec 01, complete), which writes `docs/features/knowledge-center/AUDIT.md`. In parallel, ask the owner for real authors and reviewers (critical path for publishing batch 1). Then go through spec 02; its remaining open questions are zod vs hand-rolled validation, and the future CMS.

**Done (session 7):**
- `/llms.txt` + named AI-crawler groups in `robots.txt` (`docs/features/llms-txt-ai-crawlers.spec.md`). Owner allows training crawlers (`allowTraining = true` in `newsite/data/ai-crawlers.ts`).
- SEO rewrite Phase 0 (`docs/features/content-seo-rewrite.spec.md`): `npm run seo:lint`, baseline `newsite/content/seo/lint-baseline-2026-12-12.md`. Now 124 errors / 60 warnings (was 166 / 75).
- Heading skips fixed in 41 content files (53 headings, mostly FAQ H4 to H3).
- Share cards: all 49 prerendered at build, League Spartan Bold (`docs/features/social-cards.spec.md`).
- Vercel: project, GitHub connection, Root Directory `newsite`, `noindex` on every non-real host.

**TODO (owner deferred on Dec 12; do not start until the owner asks):**
- [ ] Testing on the deployed URL https://vital-energy-solar.vercel.app: Rich Results Test + Schema Markup Validator on 1 post, 1 page, 1 city x service page; Facebook Sharing Debugger + LinkedIn Post Inspector on home and a city page; re-run the comparison (`docs/comparison/`) against the deployed URL (add a `NEW_URL` override to `run.sh` first). Expect the Lighthouse SEO audit "blocked from indexing" there; that is the intended `noindex`.
- [ ] Internal links: 28 orphan pages and 20 blog posts without a service/city link (seo:lint `orphan`, `no-money-link`). Do it on a branch (Vercel preview for owner review). Mark each file `"edited": true` in the manifest BEFORE editing.

The internal-links TODO above is proposed to fold into KC spec 04 (relationships), which would tag the old posts and let the graph link them. The owner has not decided.

**Blockers / needs from the owner:**
- Agency site URLs for the comparison: San Antonio Protection (sanantonioprotection.com, unconfirmed) and any others.
- Real prices (FAQ ranges in `newsite/lib/faqs.ts` are placeholders). Real reviews (`newsite/data/reviews.json` empty; blocks review-stars schema and `/api/revalidate`).
- `RESEND_API_KEY` and `LEAD_FROM_EMAIL`, set as Vercel env vars. Until then the lead form fails on Vercel.
- Search Console export (12 months, clicks/impressions per URL) before SEO rewrite Phase 1.
- Termageddon subscription stays active (privacy and terms pages load their text from it).
- Optional: vector (SVG) logo files from whoever designed the logo. None exist on the old site; the PNGs are sharp at current sizes.
- Vercel: enable 2FA on account `vital-3229`; upgrade to Pro before the real domain (Hobby is non-commercial).
- KC program (full list in `docs/features/knowledge-center/README.md`): real authors and reviewers with credentials, an analytics tool (none installed), a CRM (none; email only), where project data lives, sign-off of the cornerstone topics, and templates vs an LLM for social drafts.

---

## Files Changed (session 8)

- `docs/features/knowledge-center/README.md` and `01-audit.spec.md` to `12-social-reuse.spec.md` (new)
- `HANDOFF.md`

## Files Changed (session 7)

- `.gitignore`, `.vercelignore` (new, repo root)
- `newsite/app/llms.txt/route.ts`, `newsite/app/robots.ts`, `newsite/data/ai-crawlers.ts`
- `newsite/scripts/seo-lint.ts`, `newsite/content/seo/lint-report.md`, `newsite/content/seo/lint-baseline-2026-12-12.md`
- `newsite/scripts/migrate-content.ts` (`rewritten` / `edited` guard), `newsite/scripts/migrate/manifest.json`
- `newsite/scripts/check-links.ts` (`DEFERRED` list)
- `newsite/lib/og.tsx`, `newsite/lib/fonts/*`, `newsite/app/cities/[city]/opengraph-image.tsx`, `newsite/app/cities/[city]/[service]/opengraph-image.tsx`
- `newsite/next.config.ts` (`noindex` header), `newsite/lib/content.ts` (`llms.txt` reserved), `newsite/package.json` (`seo:lint`)
- 41 files in `newsite/content/{blog,pages}` (headings only)
- `docs/features/llms-txt-ai-crawlers.spec.md`, `docs/features/social-cards.spec.md` (new); `docs/features/content-seo-rewrite.spec.md`, `docs/CODEBASE_INDEX.md`

---

## Branches

- None (`main`). Note: any pushed branch now gets a Vercel preview deploy.

---

## Decisions Made

- **Vercel over Netlify:** first-class support for Cache Components / partial prerendering, `proxy.ts`, `ImageResponse`.
- **Push to `main` = production deploy.** No custom domain yet, so production is `*.vercel.app`. `next.config.ts` sends `X-Robots-Tag: noindex` on every host except vitalenergysolar.com / www (regex built from `business.url`). It switches off by itself on the real domain.
- **`/api/revalidate` not built:** nothing is cached at runtime yet. Build it with the reviews fetch.
- **`edited` vs `rewritten` manifest flags:** both stop `npm run migrate` (even `--force`; only `--force-rewritten` overrides). `rewritten` also makes seo:lint fail on that file's errors; `edited` does not.
- **`DEFERRED` links in `check-links.ts`:** Vercel builds with `CI` set, and links to the 4 unbuilt place pages failed the build. They warn only now. Empty the list before cutover.
- **AI training crawlers allowed** (owner, Dec 12).
- **Comparison method (session 6):** old site measured from the gzip-served mirror, not live; Lighthouse mobile preset, 3 runs one at a time, median by Performance. Dashboard: https://claude.ai/artifact/Y2xmBPQmmhBTNgVqz4DG5e (private to the owner). Last result: new homepage 100 (98/100/100), LCP 1.8 s, measured locally.

---

## Known Issues (must fix before cutover)

- The 4 place pages `anderson-valley`, `franklin`, `gold-country`, `small-vine` are not built, redirected or classified (owner deferred). `audit:redirects` FAILs with 12 unmapped. `DEFERRED` in `check-links.ts` hides 4 links.
- 16 body images still point at old WordPress URLs (not in the mirror). They break when WordPress is switched off.
- Thin pages: `knowledge-center`, `cities-we-power-with-clean-energy`, `residential` (under 100 words).
- Content error: the FAQ heading in `battery-backup-in-kenwood-how-to-keep-your-home-powered-through-psps-season` says "House Generator in San Rafael". Fix in the rewrite.
- `commercial-battery-storage` and `residential-battery-storage` are 78% similar (seo:lint near-duplicate).
- `/api/lead` rate limit is per-instance memory only.
- Blog posts without a frontmatter image share the home card (no per-post generated card).

---

## Next Session Checklist

1. [ ] Read this handoff, then `docs/features/knowledge-center/README.md` and the spec being worked
2. [ ] Ask the owner: run the audit (spec 01) or go through spec 02 first? Also confirm what "datacram.com itself" means.
3. [ ] `cd newsite && npm install && npm run build` (expect 199 static pages, 4 deferred-link warnings)
4. [ ] `vercel whoami` should print `vital-3229`; `/mcp` sign-in to `vercel` if not done
5. [ ] Ask the owner for anything in Blockers

---

## Context for Resuming

- **Deploying:** push to `main` (production) or any branch (preview). CLI deploys run from the REPO ROOT (`.vercel/` is linked there), always `vercel deploy --environment preview`: on this project a plain `vercel deploy` can go to production. `vercel curl <path> --deployment <url>` reaches protected previews. Build logs: `vercel inspect <url> --logs`.
- **Vercel project:** `vital-energy-solar`, account `vital-3229` (Hobby), Root Directory `newsite`, source files outside it excluded. Aliases: `vital-energy-solar.vercel.app`, `vital-energy-solar-git-main-vital-3229.vercel.app`.
- **Vercel CLI** 69.1.0 from npm at `/opt/homebrew/bin/vercel` (the Homebrew copy was removed; its package index would not upgrade). Vercel plugin and MCP server (`https://mcp.vercel.com`, user scope) are installed in Claude Code.
- **seo:lint** runs `check:links` first. Report: `newsite/content/seo/lint-report.md`. It exits 1 only for errors in files marked `rewritten`.
- **Re-running the comparison:** see `docs/comparison/README.md` (build `newsite` first; ports 3100 and 8082 free; work dir outside the repo).
- Port 3000 has an unrelated `next-server`. Kill only by port (`lsof -ti:3000`) and only if it is yours.
- `newsite/AGENTS.md`: read `newsite/node_modules/next/dist/docs/` before writing Next code. Next 16 gotchas: no route segment configs; `notFound()` in a page keeps 200 (hence `proxy.ts`); async fs reads stop prerendering under Cache Components (use `readFileSync`); `middleware` is now `proxy.ts`; Satori reads `.woff` but not `.woff2`.
- The mirror `site/vitalenergysolar.com/` is the source of truth. Do not fetch the live site.
- A new top-level route must appear in `scripts/check-links.ts` (and `RESERVED_SLUGS` in `lib/content.ts`), or `proxy.ts` will 404 it.
- In zsh scripts, never name a variable `path` (it overwrites `PATH`).
