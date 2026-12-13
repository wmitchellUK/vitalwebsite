# 08 Cornerstone Content and Article Standard

**One paragraph description:** The editorial standard every KC article meets, plus the first 20 to 30 cornerstone articles. They are drafted from primary sources and the existing posts, and stay `draft` until a real person reviews them. This spec is the single article standard. `content-seo-rewrite.spec.md` principles fold into it.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

A few deep, sourced, regional answers to real customer questions earn rankings and AI citations. Hundreds of thin pages do not. These are the questions people ask ChatGPT and Google before they call an installer.

---

## What (Functional Details)

### Article standard (every substantial article)
1. Question-style title (50 to 60 characters); one primary intent and keyword
2. `directAnswer`: 40 to 60 words, at the top, standalone and quotable
3. Key takeaways (3 to 5 bullets)
4. `##`/`###` hierarchy, no skips; question headings where natural
5. Detailed explanation; comparison table where 2+ options are compared
6. Explicit assumptions and limitations box (always for cost, savings and runtime)
7. Practical example (worked numbers only from sources or real projects)
8. FAQ (3 to 6 real follow-up questions, not keyword variants)
9. Sources: primary sources (CPUC, PG&E tariffs, CEC, IRS, DSIRE, manufacturer spec sheets, NREL, Sonoma County Permit Sonoma), accessed date
10. Internal links via spec 04, plus 1 to 2 hand-picked in the body
11. Author, reviewer, dates, contextual CTA
12. No: keyword stuffing, filler, invented stats, fake expertise, city-swapped clones, fake testimonials

### Initial inventory (from the brief; final list set in the audit)
- **Residential (12):** solar worth it in CA; solar cost Sonoma County; panels needed; add a battery?; battery outage runtime; Powerwall vs Enphase; battery vs standby generator; add battery to existing solar; solar during a PG&E outage; choosing an installer; NBT effect on savings; whole-home generator cost
- **Commercial (7):** winery electricity costs; storage and demand charges; commercial solar ROI; agricultural microgrids; business PSPS protection; solar + storage + generator; evaluating commercial proposals
- **Local (5):** Sonoma County considerations; battery backup in wildfire areas; rural resilience; local permitting; PSPS backup options

Each is mapped to existing posts in the audit (01): merge, expand or new. Example: the 6 Kenwood and Santa Rosa battery posts feed "battery outage runtime" and "PSPS backup options".

### Output
- `content/kc/*.mdx` drafts (`status: draft`)
- `content/kc/_briefs/<slug>.md` per article: question, intent, sources to use, existing posts to merge, facts needing owner input
- `docs/features/knowledge-center/BACKLOG.md`: prioritized further topics, with the reason for each
- The rewrite spec is updated to reference this standard

### Edge Cases
- Pricing articles with no owner-approved prices: use cited public ranges with source and date, or hold as draft
- Regulation that changed recently (NBT, ITC): cite the decision or statute; `reviewEvery: 6`
- A brief question with no honest answer yet (needs Vital project data): park it in the backlog for spec 09

---

## Acceptance Criteria

- [ ] Owner signs off the final topic list (20 to 30)
- [ ] Every draft passes seo:lint KC rules except `no-reviewer`
- [ ] Every factual number has a source or comes from owner-approved data
- [ ] No draft is published until reviewed (spec 03)
- [ ] `BACKLOG.md` exists with 20+ prioritized topics

---

## Open Questions

1. Build in batches of 5, with owner review between batches? (Recommended; matches the rewrite spec.)
2. Who supplies real-world input (typical system sizes, local permit timelines, prices)? Without it, cost articles stay generic or stay draft.
3. Priority order: residential first (volume), or commercial and winery first (deal size)?
4. Search Console export: still wanted before choosing which posts to merge?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
