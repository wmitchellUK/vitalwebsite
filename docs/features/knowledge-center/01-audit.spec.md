# 01 Audit (Knowledge Center Baseline)

**One paragraph description:** A written audit of what exists before any KC code is built. It covers two things: the content (the WordPress mirror, the source of truth for text) and the implementation (`newsite/`, the Next.js app the KC is built inside). It also reviews three external reference sites. Output is one document that later specs cite, so they never re-audit.

**Scope decision (Dec 12):** the KC is built inside `newsite/`, not as a separate app. A separate app would duplicate the layout, schema, lead form and link checks, and would split domain authority. So the audit covers `newsite/` as the base to extend. To save tokens, take `newsite/` facts from `docs/CODEBASE_INDEX.md`, `HANDOFF.md` and `seo:lint`, not by rereading every file.

---

## Why (Business Goal)

It stops rework. Later specs need to know what to reuse, which existing posts map to which KC category, and where the content gaps are. Much of the brief is already built (seo:lint, llms.txt, robots, OG cards, breadcrumbs, Article/FAQ schema). The audit records that, so it is not built twice.

---

## What (Functional Details)

### Input
- `newsite/` (routes, components, lib, data, content), `docs/CODEBASE_INDEX.md`, `HANDOFF.md`
- `newsite/content/seo/lint-report.md` (current seo:lint output)
- Mirror `site/vitalenergysolar.com/` (owner decision: the local copy only, never the live site)
- External references, fetched read-only, a handful of pages each (home, a hub or blog index, 1 to 2 articles, a service page), not a crawl:
  - https://bleuwave.com/
  - https://americanroofingnow.com/
  - https://datacram.com/

### Output
`docs/features/knowledge-center/AUDIT.md` with these sections:

1. **Reusable inventory:** components, lib functions, scripts. Each is marked reuse / extend / replace.
2. **Content inventory:** all 71 MDX files in one table: slug, type, word count, proposed KC category, proposed `articleType`, action (keep / upgrade in place / merge into X / noindex), lint errors. It covers 51 posts and 20 pages. Articles stay at root URLs (README, decision 1), so the action column is the plan for spec 08.
3. **Duplication and cannibalization:** pairs and clusters (Santa Rosa and Kenwood posts, the 2 installation FAQs, commercial and residential battery storage).
4. **Gaps against the brief's topic list:** brief section 3 questions, each marked covered / partial / missing, with the covering slug. This decides upgrade in place or a new article (spec 08), and proposes batch 1.
5. **Technical SEO and schema gaps:** what exists against brief section 8. Also any current breach of the brief's rules, such as the placeholder prices in `lib/faqs.ts` (README, "known conflict").
6. **Internal linking:** orphans, posts with no money link, average inbound links (from seo:lint).
7. **Reference site review (bleuwave.com, americanroofingnow.com, datacram.com):** for each, the information architecture, content types, article anatomy, trust signals, CTAs and lead capture, and schema (from the page's JSON-LD). Then a short adopt / avoid list for all three. No copying of text or design.
8. **Constraints:** Next 16 gotchas (from `HANDOFF.md`), no-JS requirement, Hobby plan limits, Termageddon.

### Edge Cases
- A reference site blocks fetch or needs JS: record what was readable and move on.
- A file fits several categories: pick one primary category; list the others as tags.

---

## Acceptance Criteria

- [ ] `AUDIT.md` exists with all 8 sections
- [ ] Every one of the 71 content files appears in the inventory table with a proposed category and action
- [ ] Every brief section 3 question is marked covered / partial / missing
- [ ] The reusable inventory names a file path for every reused item
- [ ] No code changes in this spec

---

## Implementation Notes

- Get numbers from `npm run seo:lint` and the loader (`getAllContent()`). Don't hand-count.
- The inventory table also seeds spec 08's backlog and spec 02's category list.

---

## Decisions (closed questions)

1. Live site: not fetched. Use the mirror only (owner, Dec 12).
2. Reference sites: bleuwave.com, americanroofingnow.com, datacram.com (owner, Dec 12).
3. `newsite/` is in scope as the implementation base (owner approved, Dec 12).

---

## Status

- [x] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
