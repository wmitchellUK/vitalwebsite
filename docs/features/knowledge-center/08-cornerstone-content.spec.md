# 08 Cornerstone Content and Article Standard

**One paragraph description:** The editorial standard every KC article meets, plus the first 20 to 30 cornerstone articles. They are written in batches, starting with 3 to 5. Where an existing post covers the topic, the post is upgraded in place (same slug). Otherwise a new article is drafted. Drafts come from primary sources and the existing posts, and stay `draft` until a real person reviews them. This spec is the single article standard; `content-seo-rewrite.spec.md` principles fold into it.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

A few deep, sourced, regional answers to real customer questions earn rankings and AI citations. Hundreds of thin pages do not. These are the questions people ask ChatGPT and Google before they call an installer. Publishing a first batch early proves the templates against real content before more is built.

---

## What (Functional Details)

### Article standard (every KC article)
1. Question-style title (50 to 60 characters); one primary intent and keyword
2. `directAnswer`: 40 to 60 words, standalone and quotable
3. Key takeaways (3 to 5)
4. `##`/`###` hierarchy, no skipped levels; question headings where natural
5. Detailed explanation; a comparison table where 2 or more options are compared
6. Explicit assumptions and limitations (always for cost, savings and runtime)
7. Practical example. Worked numbers come only from sources or real projects.
8. FAQ: 3 to 6 real follow-up questions, not keyword variants
9. Sources: primary sources (CPUC, PG&E tariffs, CEC, IRS, DSIRE, manufacturer spec sheets, NREL, Permit Sonoma), with the date accessed
10. Internal links: 1 to 2 hand-picked in the body, plus the related content (spec 04)
11. Author, reviewer, dates, a CTA matched to the article's intent
12. Never: keyword stuffing, filler, invented statistics, fake expertise, city-swapped clones, fake testimonials

### Upgrade in place, or new
- The audit (01) maps each topic to existing posts.
- **One existing post covers the topic:** rewrite it to the standard, same slug. Keep `date`; set `updated`. Mark it `"rewritten": true` in the manifest **before** editing.
- **Several posts cover it:** upgrade the strongest one (Search Console clicks if available, else the best content), merge the rest into it, then 301 the merged slugs (`lib/redirects.ts`, re-run `npm run audit:redirects`).
- **No post covers it:** a new file in `content/blog/` (root URL).

### Topic inventory (from the brief; the final list is set after the audit)
- **Residential (12):** is solar worth it in CA; solar cost in Sonoma County; how many panels; should I add a battery; battery runtime in an outage; Powerwall vs Enphase; battery vs standby generator; adding a battery to existing solar; solar during a PG&E outage; choosing an installer; how NBT affects savings; whole-home generator cost
- **Commercial (7):** winery electricity costs; storage and demand charges; commercial solar ROI; agricultural microgrids; protecting a business from PSPS; solar + storage + generator; evaluating commercial proposals
- **Local (5):** Sonoma County considerations; battery backup in wildfire areas; rural resilience; local permitting; PSPS backup options

### Batch 1 (3 to 5 articles)
Picked after the audit. Criteria: at least one upgrade-in-place and one new article, at least one `comparison`, and no `cost-guide` unless real prices are approved. One example set: battery runtime in an outage; Powerwall vs Enphase; solar during a PG&E outage.

### Prices
- `lib/faqs.ts` has placeholder price ranges that already render on about 100 city pages. Cost guides must not reuse them (README, "known conflict").
- A cost guide uses owner-approved prices, or cited public ranges with source and date. Otherwise it stays draft.

### Output
- Articles in `content/blog/*.mdx`; new ones start `status: draft`
- `content/kc-briefs/<slug>.md` per article: question, intent, sources to use, posts to merge, facts needing owner input. (Not under `content/blog/`, so the loader never reads them.)
- `docs/features/knowledge-center/BACKLOG.md`: further topics with the reason for each, plus deferred article types (spec 02)
- The rewrite spec is updated to reference this standard

### Edge Cases
- Regulation that changed recently (NBT, ITC): cite the decision or statute; `reviewEvery: 6`
- A question with no honest answer yet (needs Vital project data): park it in the backlog for spec 09
- An upgraded post that loses content: the merged text goes into the new body, or a reason goes in `content/seo/changelog.md`

---

## Acceptance Criteria

- [ ] The owner signs off the batch 1 list, then the full list (20 to 30)
- [ ] Every draft passes seo:lint KC rules, except for the reviewer if none is available
- [ ] Every factual number has a source or comes from owner-approved data
- [ ] Nothing is published until reviewed (spec 03)
- [ ] Every merged slug has a 301 and `npm run audit:redirects` passes
- [ ] `BACKLOG.md` has 20 or more prioritized topics

---

## Decisions (closed)

1. Batches: 3 to 5 first, then batches of 5, with owner review between batches (owner, Dec 12).
2. One collection at root URLs; upgrade in place instead of duplicating (owner, Dec 12).

## Open Questions

1. Who supplies real-world input (typical system sizes, local permit timelines, prices)? Without it, cost articles stay generic or stay draft.
2. Priority: residential first (volume), or commercial and wineries first (deal size)?
3. Search Console export: available before choosing which posts to keep when merging?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
