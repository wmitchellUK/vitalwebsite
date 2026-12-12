# Content SEO Rewrite (Migrated Content to Best-Practice SEO Content)

**One paragraph description:** A staged editorial pass over the 71 migrated MDX files in `newsite/content/{blog,pages}`. Each file is audited against a fixed SEO checklist, then rewritten so it targets one search intent, has a clear heading structure, answers questions directly (for search snippets and AI answers), links to the money pages (city and service pages), and carries accurate, current facts. The pass is repeatable: a lint script scores every file, a rewrite brief is produced per file, and a human approves before anything is merged. Rewrites keep the URL slug.

---

## Why (Business Goal)

The goal is 3x lead volume. The migrated text was written for WordPress and Divi. It has no consistent structure and a lot of it is thin or stale. A faithful copy keeps current rankings but does not grow them. A structured rewrite should:
- win more long-tail local searches (city + service + question),
- be quotable by Google AI Overviews, ChatGPT and Gemini (direct answers, FAQ blocks, dated facts, a named author and company),
- push readers to the lead form through internal links to `/cities/<city>/<service>` pages.

---

## Baseline (measured on the migrated files, Dec 2026)

- 71 files: 51 blog, 20 pages.
- 0 titles over 60 characters, 0 descriptions over 160. Metadata length is already fine.
- 0 files have an `#` H1 in the body (the page template supplies the H1). 44 of 71 have no `##` headings at all.
- 19 files are under 300 words. Some are real thin content (`vital-energy-solutions-introducing-the-enphase-app` 42 words, `boys-and-girls-club` 89, `knowledge-center` 95, `cities-we-power-with-clean-energy` 107, `residential` 117).
- `privacy-policy` and `terms` are about 94 words each. That is almost certainly a migration gap (legal text outside `.et_pb_text_inner`). Fix the extractor, do not rewrite.
- 6 blog titles contain a year (2025 or 2026). Year-stamped titles go stale.
- 16 images referenced in the mirror pages are missing from the mirror (see `scripts/migrate/report.md`).
- Many posts are one location, one angle (for example six or more Santa Rosa and Kenwood posts, and several "how to go solar in X" posts). Some will compete with each other and with the city/service pages for the same query.

Re-measure these numbers with the lint script (below) at the start and end of the work.

**Lint baseline (Dec 12, 2026, `newsite/content/seo/lint-baseline-2026-12-12.md`):** 71 files, 0 without errors, 166 errors, 75 warnings. Errors by file: `primary-keyword` 71 (none set yet), `heading-skip` 41 (mostly H2 then H4 in FAQ blocks), `orphan` 28, `no-money-link` 20 blog posts, `broken-link` 2 (the place pages), `description` 1 (104 characters). Warnings: `thin` 24, `no-h2` 21, `stale-year` 15, `year-in-title` 7, `external-links` 6, `near-duplicate` 1 pair (`commercial-battery-storage` / `residential-battery-storage`, 78%). Extraction gaps against the mirror: none.

---

## What (Functional Details)

### Principles (the rules every rewritten file follows)

1. **One page, one primary intent.** Each file has one primary keyword phrase and one search intent (informational, commercial, or local-transactional). Two files with the same primary phrase are merged or one is repointed. Record the phrase in frontmatter as `primaryKeyword`.
2. **Title:** 50 to 60 characters, primary phrase near the front, brand at the end only if it fits. No year unless the content is genuinely year-specific. If a year is used, it is kept current by a named owner (see Freshness).
3. **Meta description:** 140 to 160 characters, states the benefit, includes the primary phrase naturally, ends with a reason to click. Unique per page.
4. **Headings:** the template renders the single H1 from `title`. The body starts at `##`. Headings are descriptive, in logical order, no skipped levels. Where useful, headings are phrased as the question a searcher asks.
5. **Answer first.** The first paragraph under the H1 answers the page's main question in 40 to 60 words (snippet-ready), then the body expands.
6. **Depth matches intent.** No padding. Informational guides: 800 to 1,800 words. Service hub pages: 400 to 900 words plus a FAQ block. Utility pages (privacy, terms, contact, careers): keep legal text verbatim, only fix structure and metadata. Under 300 words with search intent: expand, merge, or `noindex` (decision recorded in the manifest).
7. **Local relevance without doorway pages.** Name the city or county in the body with real local facts only (utility is PG&E or another named utility, local rules, permitting office, fire-season (PSPS) context). Do not clone one article across cities with the name swapped. If two city posts would be more than 60 percent similar, merge them into one regional guide.
8. **Internal linking.** Every blog post links to at least 1 relevant service page and 1 relevant city page (`/cities/<city>/<service>`), and to 2 to 4 related posts. Use descriptive anchor text, not "click here". Every page is reachable within 3 clicks of home. Orphan pages (no inbound internal link) are not allowed.
9. **E-E-A-T.** Show who wrote or reviewed the content (`author`), the company, license number and service area (from `data/business.ts`), and a `reviewed` date. Link to primary sources for claims about incentives, rates and regulations (CPUC, PG&E, IRS, DSIRE, the manufacturer). No invented statistics, savings figures or testimonials.
10. **Accuracy and freshness.** Every number, rule or incentive is checked against a primary source on the rewrite date. Anything that cannot be verified is removed or marked `NEEDS-FACT-CHECK` in a comment for a human. Known stale areas: federal tax credit status, NEM 2 vs NEM 3 (NBT), true-up rules, battery and panel model names, 2025 and 2026 incentive posts. Prices stay as ranges from `data/` only when real prices exist (the current price placeholders must not be copied into content).
11. **Scannable.** Short paragraphs (under 4 lines), lists and tables where the content is a list or comparison, descriptive image alt text, no walls of text.
12. **Conversion.** One clear call to action per page, matched to intent (quote form or phone), placed after the answer and again at the end. No more than 2 CTAs per page.
13. **Voice.** Plain, specific, first person plural for the company ("we install"), no hype, no claims that cannot be shown (for example "best", "#1", "guaranteed savings").
14. **No duplicate or near-duplicate pages.** Known candidates: `solar-and-battery-installation-faq` and `installing-solar-and-batteries-faq`. Merge, then 301 the loser to the winner (add to `lib/redirects.ts`, re-run the redirect audit).

### Structured data and technical on-page (applies when the rendering routes are built)

- Blog posts: `BlogPosting` (headline, datePublished, dateModified, author, image, publisher). Pages with a FAQ section: `FAQPage` built only from visible Q&A on the page. Service hubs: `Service`. All pages: `BreadcrumbList`.
- `dateModified` is only updated when the content materially changed. Do not bump dates to fake freshness.
- Canonical URL set on every page (root path for blogs, per the migration decision). `noindex` for thin utility pages that should not rank (for example `thank-you`) and for blog category archives.
- One `og:image` per page, 1200x630, with real alt text (the OG images spec is separate).
- Images: descriptive file names, alt text, width and height set, `next/image`, LCP image prioritised.
- Included in `sitemap.xml` with `lastmod`; excluded when `noindex`.

### Input

- `newsite/content/blog/*.mdx` and `newsite/content/pages/*.mdx` (current migrated text; do not edit the migration script output in place without `--force` protection, see Implementation Notes).
- `newsite/scripts/migrate/manifest.json`.
- `data/business.ts`, `data/cities.ts`, `data/services.ts` (names, areas, service slugs for internal links).
- A keyword and intent sheet, `newsite/content/seo/keywords.json`: `{ "path", "primaryKeyword", "intent", "secondary": [], "action": "keep|rewrite|expand|merge|noindex|delete" }`. Built in Phase 1 with the owner. Search volume data comes from the owner's tool (Search Console, or Ahrefs/Semrush export). Do not guess volumes.

### Output

- `newsite/scripts/seo-lint.ts` (run with `npm run seo:lint`): scores every MDX file against principles 2 to 11 that are machine-checkable. Writes `newsite/scripts/seo/report.md` and exits non-zero on errors.
- `newsite/content/seo/keywords.json` (the sheet above).
- Rewritten MDX files, same path and slug. Frontmatter gains: `primaryKeyword`, `author`, `reviewed` (date), `noindex` (only when true), `related` (list of slugs).
- A short change note per rewritten file in `newsite/content/seo/changelog.md`: what changed, which facts were verified and against which source, which were removed.
- Updated `lib/redirects.ts` and `scripts/audit/new-routes.json` for merges and deletions. `npm run audit:redirects` must pass for those paths.

### Lint checks (seo-lint)

Errors (block):
- title missing, over 60 or under 30 characters; description missing, over 160 or under 110
- duplicate title or description across files
- body contains an `#` H1, or skips a heading level
- no `primaryKeyword`; primary keyword not in title or first 100 words
- image without alt text
- broken internal link (target not in routes or redirects)
- orphan page (no inbound internal link from another content file or the nav)
- no internal link to a service page or city page (blog posts only)

Warnings (review):
- under 300 words on an indexable page; over 2,500 words
- paragraph over 120 words; no `##` in a body over 400 words
- year in title; stale-year phrases ("in 2025") in body
- two files with 60 percent or higher shingle similarity (near duplicate)
- external link to a non-HTTPS URL; more than 5 external links
- `NEEDS-FACT-CHECK` marker left in a file marked ready

### Workflow (phases)

1. **Phase 0, fix extraction.** Fix the privacy and terms bodies (and any other page whose word count is far below the mirror text). Compare word counts of the MDX against the mirror text for every file and list gaps. Run `seo-lint`, save the baseline report.
2. **Phase 1, plan.** Build `keywords.json` with the owner: one primary keyword and one action per file. Decide merges, `noindex` and deletes. No rewriting yet. The owner signs off.
3. **Phase 2, money pages first.** Rewrite the pages that sell: service hubs (`solar`, `residential-*`, `commercial-*`, `micro-grids`, `incentives-rebates`, `solar-maintenance`), `about-us`, `contact-vital`, `cities-we-power-with-clean-energy`. Then the highest-traffic posts (use Search Console clicks if the owner has it, otherwise the posts with the clearest buyer intent).
4. **Phase 3, blog in batches of about 10.** For each file: rewrite to the principles, verify facts, add internal links, fix metadata, update the changelog. Run `seo-lint` after each batch.
5. **Phase 4, merge and redirect.** Execute the merges and deletes. Add 301s. Re-run the redirect audit.
6. **Phase 5, review.** Owner reads each batch. A human reviews every legal, pricing, incentive and rate statement. Nothing is published unreviewed.

### Edge Cases

- Content that is correct but old: keep it, update the facts, set `reviewed` to the real review date, and leave `date` (published) unchanged.
- Facts that cannot be verified: delete the sentence or mark `NEEDS-FACT-CHECK`. Never guess.
- Thin location pages (for example `boys-and-girls-club`, `community-outreach`): keep as brand and community content, `noindex` if there is no search intent, do not pad.
- Posts with inbound links or known traffic: keep the slug. A slug change needs a 301 and an audit pass.
- Place pages left unclassified (`anderson-valley`, `franklin`, `gold-country`, `small-vine`): decided in Phase 1 (rewrite as city or region pages, or redirect).
- Content that mentions prices, savings or reviews: no invented figures. Use only values the owner has approved.
- Re-running the migration script must not erase rewrites. Rewritten files are marked in the manifest (`"rewritten": true`) and the script skips them even with `--force` unless `--force-rewritten` is given.

---

## Acceptance Criteria

- [x] `npm run seo:lint` runs and reports on all 71 files. Baseline report saved.
- [ ] `keywords.json` has an entry and an action for every indexable file, and no two files share a primary keyword.
- [ ] Zero lint errors on every file marked rewritten.
- [ ] Every rewritten file has `primaryKeyword`, `author`, `reviewed`, and a changelog entry listing sources for verified facts.
- [ ] Every blog post links to at least 1 service page, 1 city page and 2 related posts. No orphan pages.
- [ ] No near-duplicate pairs remain (or each is documented as intentional).
- [ ] No fabricated statistics, prices, savings, awards or reviews (human spot-check of 10 files, all legal and incentive claims checked).
- [ ] Privacy and terms bodies match the mirror text.
- [ ] `npm run audit:redirects` passes for all merged or deleted paths.
- [ ] After the rendering routes ship: schema validates in Google's Rich Results Test and Schema Markup Validator for 1 post, 1 service hub and 1 FAQ page. Lighthouse SEO score is 100 on the same pages.

---

## Implementation Notes

- Depends on the blog/page rendering spec (`blog-page-rendering.spec.md`) for H1 rendering, `BlogPosting` schema, canonical, `noindex` and sitemap `lastmod`. Lint and keyword planning (Phases 0 and 1) do not depend on it and can start now.
- Rewriting is editorial work. A model may draft, but every file gets a human read. Drafts are produced from the existing body and the keyword sheet only. Do not pull in new facts from memory. Facts come from the primary sources listed in the changelog.
- Do not bulk-run the rewrite. Do one batch, review, adjust the principles if they are wrong, then continue. This keeps token use and risk down.
- Lint uses `gray-matter` for frontmatter and the existing markdown AST (`remark`) for headings and links. No network calls. The shingle similarity check is local.
- Search data (Search Console, rank tracking) is outside the repo. Ask the owner to export clicks and impressions per URL for the last 12 months before Phase 1. Use it to decide which pages to protect (keep slug, change little) and which to merge.
- Do not change `date` (published). Use `reviewed` for editorial review dates.
- Update `docs/CODEBASE_INDEX.md` with the lint script, the `content/seo/` folder and the new frontmatter fields.

---

## Status

- [x] Spec complete
- [x] Code in progress (Phase 0 done: `seo:lint`, baseline, `rewritten` guard in the migration script)
- [ ] Code done
- [ ] Tested
