# 01 Audit (Knowledge Center Baseline)

**One paragraph description:** A written audit of what exists before any KC code is built: repo, routes, components, content, schema, linking and gaps. It also includes a reference review of bleuwave.com. Output is one document that later specs cite, so they never re-audit.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

It stops rework. Later specs need to know what to reuse, which existing posts map to which KC category, and where the content gaps are. Much of the brief is already built (seo:lint, llms.txt, robots, OG cards, breadcrumbs, Article/FAQ schema). The audit records that, so it is not built twice.

---

## What (Functional Details)

### Input
- `newsite/` (routes, components, lib, data, content), `docs/CODEBASE_INDEX.md`, `HANDOFF.md`
- `newsite/content/seo/lint-report.md` (current seo:lint output)
- Mirror `site/vitalenergysolar.com/` (stands in for the live site)
- https://bleuwave.com/ (external reference, fetched read-only; a handful of pages, not a crawl)

### Output
`docs/features/knowledge-center/AUDIT.md` with these sections:

1. **Reusable inventory:** components, lib functions, scripts. Each is marked reuse / extend / replace.
2. **Content inventory:** all 71 MDX files in one table: slug, type, word count, proposed KC category, proposed content type, action (keep / rewrite / merge / noindex), lint errors. It covers 51 posts and 20 pages.
3. **Duplication and cannibalization:** pairs and clusters (Santa Rosa and Kenwood posts, the 2 installation FAQs, commercial and residential battery storage).
4. **Gaps against the brief's topic list:** brief section 3 questions, each marked covered / partial / missing, with the covering slug.
5. **Technical SEO and schema gaps:** what exists against brief section 8.
6. **Internal linking:** orphans, posts with no money link, average inbound links (from seo:lint).
7. **bleuwave.com review:** information architecture, content types, trust signals, CTAs. What to adopt and what to avoid. No copying of text or design.
8. **Constraints:** Next 16 gotchas (from `HANDOFF.md`), no-JS requirement, Hobby plan limits, Termageddon.

### Edge Cases
- bleuwave.com blocks fetch or needs JS: record what was readable and move on.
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

## Open Questions

1. Fetch the live vitalenergysolar.com, or keep using the mirror only? (Recommendation: mirror only. The live site is the same WordPress site.)
2. Any other competitor or reference sites besides bleuwave.com?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
