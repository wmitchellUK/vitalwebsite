# Session Handoff

**Session:** 5 (Dec 12, 2026)

---

## Summary (30-second read)

**Done (sessions 1-4, see git log):** `newsite/` Next 16.5 app with home, 12 city hubs, 36 city x service pages, lead form, redirects and audit, plus the content migration (71 MDX files).

**Done (session 5):** `docs/features/blog-page-rendering.spec.md` built and checked (see its Status section for results and deviations).
- All 71 migrated files render at their old root paths through `app/[slug]/page.tsx`, with canonical URLs, Open Graph and Twitter tags, and JSON-LD (`BlogPosting` or `WebPage`, plus `BreadcrumbList`).
- `/blog` index with static pagination (`/blog/page/2` to `/5`).
- Header and footer nav come from `data/nav.ts`. Mobile uses a no-JS menu.
- The sitemap has 126 URLs. All of them return 200.
- `npm run check:links` checks every internal link and runs before `dev` and `build`.
- `proxy.ts` gives real 404 status for unknown paths.
- Migration fixes, then re-run with `--force`:
  - 392 broken `?p=ID` shortlinks are mapped to real paths.
  - The Divi footer is removed from all 20 pages.
  - Privacy and terms now render their Termageddon embed. The legal text was never in the mirror; it loads from Termageddon at runtime, as on the old site.
- Accessibility fixes: buttons with white text use `accent-dark` `#bf5500` (AA contrast), tap targets are bigger, and LCP images use `preload` (`priority` is deprecated in Next 16).
- Lighthouse mobile at 375 px: Performance 95-98, Accessibility 100, SEO 100. Build has 149 static pages.
- `docs/CODEBASE_INDEX.md` is updated. The migration spec is marked tested.

**Next (start here):**
1. After the first deploy, run the Schema Markup Validator and Rich Results Test on 1 post and 1 page. This is the last open acceptance item in the rendering spec.
2. `docs/features/content-seo-rewrite.spec.md`. Phase 0 is now smaller: privacy and terms are not truncated (Termageddon). Still to do: the lint baseline, and adding the `"rewritten": true` manifest flag to the migration script BEFORE any content edit.
3. Specs still to write: OG images, `llms.txt`, AI-crawler robots rules, `/api/revalidate`, homepage, social cards.
4. Optional: LCP is 2.3-2.9 s in simulated slow 4G, mostly render delay from CSS and fonts. The CLAUDE.md target is under 2.5 s. Measure on the deployed CDN before optimising.

**Blockers / needs from the owner:**
- Real prices (FAQ ranges in `lib/faqs.ts` are placeholders). Real reviews (`data/reviews.json` is empty).
- `RESEND_API_KEY` and `LEAD_FROM_EMAIL` (lead email untested).
- Search Console export before the SEO rewrite.
- Approval to push. Local `main` is ahead of `origin/main` and NOT pushed.
- Check that the Termageddon subscription will stay active for the new site.

---

## Known Issues

- OUTSTANDING (deferred by the owner, Dec 12): the 4 place pages `anderson-valley`, `franklin`, `gold-country`, `small-vine` are not built, redirected or classified. Effects: `check:links` warns about 4 links (`/anderson-valley`, `/small-vine` in `commercial-solar-installations` and `incentives-rebates`), those links 404, and `audit:redirects` stays FAIL with 12 unmapped. Must be resolved before cutover.
- 16 remote images are not in the mirror. Frontmatter images fall back to `/logo.png` for OG, with a build warning. Body images are a plain lazy `<img>` pointing at the old WordPress URL, so they break when WordPress is switched off. Replace them before cutover.
- Some pages are thin, measured against the mirror (not an extraction gap): `knowledge-center` 56 words, `cities-we-power-with-clean-energy` 73, `residential` 77. Content work for the SEO spec.
- Manifest types are still from the heuristic. No `service-hub` type exists. Service hubs render as `page`.
- Rate limit in `/api/lead` is per-instance memory only.
- Lead form submit is `bg-brand` with white text. Lighthouse passes it, but check it if the brand colour changes.

---

## Decisions Made (this session)

- 404 status is handled by `proxy.ts` plus the generated `lib/generated/known-routes.json` (gitignored, written by `check:links`). A new top-level route must appear in `scripts/check-links.ts` or it will 404.
- Legal pages keep the Termageddon embed (`<TermageddonPolicy>`). We don't copy the policy text.
- License line `C10 & C36 Lic# 1114654, since 1971` comes from the old footer. It is stored in `data/business.ts` and shown in the author box and footer.
- Do NOT run `npm run migrate -- --force` after any content edit (unchanged rule).

---

## Next Session Checklist

1. [ ] Read this handoff
2. [ ] `cd newsite && npm install && npm run build` (expect 149 static pages, 4 unresolved-link warnings)
3. [ ] `npm run audit:redirects` (expect 48 redirects, 12 unmapped, FAIL until the place pages and categories are decided)
4. [ ] Ask the owner about the blockers above
5. [ ] Start the SEO rewrite spec, or write the next spec

---

## Context for Resuming

- `newsite/AGENTS.md`: read `newsite/node_modules/next/dist/docs/` before writing Next code. Known Next 16 differences hit so far: no route segment configs; `notFound()` in a page keeps 200; `next/image` `priority` is deprecated (use `preload`); `middleware` is now `proxy.ts`.
- Mirror is the source of truth: `site/vitalenergysolar.com/`. Do not fetch the live site.
- `npm run start` shows up as `next-server` in `ps`. Kill it by port (`lsof -ti:3000`), not by name pattern.
- Pending conversation item: the owner asked for a plain-terms comparison of the new site against the original and against the agency portfolio sites (Bleuwave, San Antonio Protection, Dream Energy Solutions, and others). This was paused by the owner and is still open.
