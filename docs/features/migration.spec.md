# Content Migration (Mirror to MDX and Data)

**One paragraph description:** A script that reads the saved WordPress mirror in `site/vitalenergysolar.com/` and writes clean content files for the new site: blog posts and knowledge pages as MDX with frontmatter, and the other static pages (about, contact, careers, privacy, terms, service hubs) as MDX or data. It keeps the old URL slug, title, description, date, image and body text. It drops Divi markup.

---

## Why (Business Goal)

SEO and speed. About 55 blog posts and 20+ static pages hold the existing search traffic. Rewriting them by hand is slow and risks losing text that ranks. Migrating them keeps the content and clears the 83 unmapped URLs from `npm run audit:redirects`.

---

## What (Functional Details)

### Input
- Mirror pages: every directory with `index.html` in `site/vitalenergysolar.com/` (202 URLs). Same page walk as `newsite/scripts/audit-redirects.ts`.
- Per page, read from the HTML:
  - `<title>` and `og:title`
  - `og:description` and meta description
  - `og:image` and `og:image:alt`
  - `article:published_time` and `article:modified_time` (missing on non-posts)
  - Body: the main content only. Divi uses `.et_pb_post_content` for posts and `.et_pb_text_inner` blocks for pages. Header, footer, menus, sidebars and comment forms are dropped.
- Classification file `newsite/scripts/migrate/manifest.json`, one entry per mirror path: `{ "path": "tips-for-avoiding-true-up-costs", "type": "blog" | "page" | "service-hub" | "skip", "reason?": "..." }`. The script writes a draft manifest on first run. A person reviews it.

Run: `npx tsx scripts/migrate-content.ts` from `newsite/`. Flags: `--dry-run` (report only, write nothing), `--only <path>`, `--manifest-only`.

### Output
- `newsite/content/blog/<slug>.mdx` for `type: blog`. Frontmatter:
  ```yaml
  title: What Is a Solar True-Up Bill? 8 Ways to Lower Yours
  description: Learn what a solar true-up bill is...
  slug: tips-for-avoiding-true-up-costs
  date: 2025-01-11
  updated: 2025-01-11
  image: /blog/tips-for-avoiding-true-up-costs.png
  imageAlt: Tips for Avoiding True-Up Costs
  legacyPath: tips-for-avoiding-true-up-costs
  ```
- `newsite/content/pages/<slug>.mdx` for `type: page` and `service-hub`.
- Images copied from the mirror `wp-content/uploads/` into `newsite/public/blog/` (or `public/pages/`). Image links in the body are rewritten to the new paths.
- `newsite/scripts/migrate/report.md`: counts by type, pages with warnings, images not found, links to rewrite.
- Body is plain Markdown: headings, paragraphs, lists, links, images, tables. No Divi classes, no inline styles, no shortcodes.

### Edge Cases
- Body not found (no known content selector): warn, write nothing, list in report.
- Missing description: use the first 155 characters of the body text. Mark `descriptionGenerated: true`.
- Missing date: omit `date`. Do not invent one.
- Internal links to old URLs: rewrite to the new URL when a redirect or new route exists, else keep and warn.
- Absolute links to `vitalenergysolar.com`: make relative.
- Image missing from the mirror: keep the remote URL, warn.
- Duplicate or near-duplicate pages (for example `solar-and-battery-installation-faq` and `installing-solar-and-batteries-faq`): migrate both, flag in the report for a human to merge. Do not merge automatically.
- City pages already built (`data/cities.ts`): type `skip`, reason "built from template".
- Pages that look like places, not cities (`anderson-valley`, `franklin`, `small-vine`, `gold-country`): left unclassified for a human decision.
- `feed`, `category/*`, `comments`: type `skip`.
- Re-run is safe: existing files are overwritten only if the source HTML changed or `--force` is given. Hand-edited files are not touched unless `--force`.

---

## Acceptance Criteria

- [ ] `npx tsx scripts/migrate-content.ts --dry-run` runs and prints a report with counts per type.
- [ ] Every non-skipped mirror page has an MDX file, or a listed reason why not.
- [ ] No output file contains `et_pb_`, `<style`, `[et_`, or Divi shortcodes (grep check).
- [ ] Frontmatter has `title`, `description`, `slug`, `legacyPath` on every file. `date` only when the source had one.
- [ ] Body text of 3 sampled posts matches the mirror text word for word (spot check by a person).
- [ ] All images referenced by migrated files exist under `public/`, or are listed in the report.
- [ ] Running twice gives no diff.
- [ ] Slugs equal the old URL path, so the existing redirect audit sees them as new routes with no redirect needed. If a slug changes, a redirect is added and the audit passes.

---

## Implementation Notes

- Parse with `cheerio` and convert with `turndown` (dev dependencies). Check `newsite/node_modules/next/dist/docs/` for the MDX setup of this Next version before wiring pages (`@next/mdx` or a loader). Do the wiring in a separate step from the script.
- Keep blog URLs at the old root path (`/tips-for-avoiding-true-up-costs`) to avoid a redirect on about 55 ranking pages. If the new site puts posts under `/blog/<slug>`, add 301s and let the audit confirm them. Decide before building the page route.
- Do not fetch the live site. The mirror is the source.
- Do not copy review text, prices or claims that cannot be verified. Blog text is copied as is; a human reviews it for stale facts (for example 2025 incentives, NEM rules).
- Blog and page rendering (routes, layout, schema `BlogPosting`) is a separate spec. This script only produces content files.
- After each batch, add the new routes to `newsite/scripts/audit/new-routes.json` and re-run `npm run audit:redirects`. The unmapped count should fall.
- Update `docs/CODEBASE_INDEX.md` with the script and content folders.

---

## Status

- [x] Spec complete
- [x] Code in progress
- [x] Code done (session 5 fixes: `?p=ID` shortlinks mapped via mirror `og:url`, `../index.html` to `/`, Divi theme header/footer skipped, Termageddon embed kept as `<TermageddonPolicy>`)
- [x] Tested (session 5): all 71 rendered files compared with the mirror by script; words within 10%, no links, images, lists or tables lost. Re-run is idempotent.
- [ ] Manifest human review (types, the 4 place pages) still open
