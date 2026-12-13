# Knowledge Center Program: Spec Breakdown

**Source:** the owner's brief "Vital Energy: Authoritative Content, SEO & AI Search Optimization" (Dec 12, 2026). It is split into the 12 specs below. Each spec is a **draft**: work on one at a time, close its open questions, mark it `Spec complete`, then build it.

**Goal:** make vitalenergysolar.com a primary source of regional energy knowledge (North Bay solar, storage, generators, microgrids). That should earn search rankings, AI citations and qualified leads. It must not become another contractor blog full of generic AI text.

**Revised Dec 12 (session 8 re-evaluation, owner approved all changes):** one article collection at root URLs, thin vertical slices with content early, a slimmer content model, extend the existing loader, `node:test` for tests, and 8 factual fixes. Spec numbers are stable IDs, **not** the build order. The build order is the table below.

---

## Specs, in build order

| Order | Spec | Brief section | Depends on | Size |
|-------|------|---------------|------------|------|
| 1 | [01 Audit](01-audit.spec.md) | 1 | none | S |
| 2 | [02 Content model (slim)](02-content-model.spec.md) | 9 | 01 | M |
| 3 | [03 Editorial trust (slim)](03-editorial-trust.spec.md) | 7 | 02 | M |
| 4 | [05 Knowledge center routes and UI (slim)](05-routes-ui.spec.md) | 2, 14 | 02, 03 | M |
| 5 | [08 Cornerstone content, batch 1 (3 to 5 articles)](08-cornerstone-content.spec.md) | 3, 4 | 05 (plus owner: authors, reviewer) | M, editorial |
| 6 | [04 Content relationships](04-relationships.spec.md) | 6 | 02 | M |
| 7 | [06 Structured data and technical SEO](06-structured-data.spec.md) | 8 | 03, 05 | S |
| 8 | [07 Content quality checks](07-quality-checks.spec.md) | 12 | 02, 03 | M |
| 9 | [10 Contextual CTAs and lead attribution](10-cta-attribution.spec.md) | 10 | 05 | S |
| 10 | [09 Case studies (template and intake only)](09-case-studies.spec.md) | 5 | 02, 04 (owner data later) | S |
| 11 | [11 Analytics and AI visibility](11-analytics-ai-visibility.spec.md) | 13 | 10 (owner: tool choice) | M |
| 12 | [12 Social content reuse](12-social-reuse.spec.md) | 11 | 02, 08 | S |

After batch 1, spec 08 continues in batches of 5 alongside the specs that follow. Each later spec widens the slim versions (more article types, entities and pages) only when content needs them.

Brief section 15 (sequence) is the order above. Its final deliverables are listed under "Program done when" below.

---

## Architecture decisions (program-wide)

1. **One article collection, root URLs.** All articles, existing and new, live at `/<slug>` and load through the existing `lib/content.ts`. The knowledge center (`/knowledge-center`, `/knowledge-center/<category>`) is a hub and category layer over that collection, not a second URL space. No URL moves, no redirects; existing rankings are kept. When a cornerstone topic matches an existing post, the post is upgraded in place (same slug) instead of competing with it.
2. **Thin vertical slices.** Build the smallest model, trust pieces and pages needed to publish 3 to 5 real articles. Then widen. No entity, article type or workflow state is built before content uses it.
3. **Extend, don't duplicate.** Extend `lib/content.ts`, `PostLayout`, `AuthorBox`, `RelatedPosts`, the schema lib and `seo:lint`. No parallel loaders, linters or layouts.
4. **Tests:** `node:test` run with `tsx` (no new dependency). Command: `npm test`. Added by the first spec that needs a unit test (02).
5. **Environment:** "production" means `VERCEL_ENV === "production"` (or a local `next build` with no `VERCEL_ENV`). `NODE_ENV` is `production` on Vercel previews too, so it cannot tell them apart.

---

## Overlap with existing specs

- `content-seo-rewrite.spec.md`: covers the 71 migrated files. The KC article standard (spec 08) and the rewrite principles must be **one** standard. Spec 08 owns it. The rewrite spec will reference it once 08 is complete. Because articles share one collection, upgrading an existing post to the KC standard counts for both specs.
- `llms-txt-ai-crawlers.spec.md`: robots rules, AI crawler groups and `llms.txt` are done. Spec 06 only adds KC entries and re-checks them.
- `social-cards.spec.md`: OG cards exist. Spec 06 adds per-article cards.
- `blog-page-rendering.spec.md`: `PostLayout`, `Toc`, `AuthorBox`, `RelatedPosts`, `Breadcrumbs`, `[slug]` route. Specs 03 and 05 extend them and do not replace them.
- `seo:lint` (`scripts/seo-lint.ts`): spec 07 extends it and does not add a second linter.

---

## Rules that apply to every spec

1. **No fabrication.** No invented prices, savings, statistics, projects, testimonials, authors, credentials or review dates. Where data is missing: build the interface, leave content as `draft`, and list the need under Blockers in `HANDOFF.md`.
2. **Human review is real.** Content is shown as "reviewed by X" only when X actually reviewed it. Spec 03 records the reviewer and the date.
3. **No new infrastructure** unless a spec justifies it. Use MDX and TS/JSON in the repo, static generation and the existing `/api/lead`. No database, CMS, or microservices now. Keep the model CMS-portable.
4. **Server-rendered content.** All essential text is in the static HTML. Client JS only adds to the page (search, share, lead form).
5. **Established SEO only.** `llms.txt` is experimental, not a ranking lever.
6. **No production deploys without the owner.** A push to `main` deploys production. Work on branches, and use Vercel previews for review.
7. **Live site:** use the mirror `site/vitalenergysolar.com/`, not the live site.
8. **Preserve the visual identity.** Use the existing tokens in `globals.css` and the existing components.
9. **Legal claims:** specs do not assert legal conclusions (privacy, consent, advertising rules). They name the question for the owner and counsel.

---

## Known conflict with the brief (must fix before cutover)

The brief forbids unverified pricing. `newsite/lib/faqs.ts` `cityServiceFaqs()` and `cityFaqs()` have placeholder price ranges. They already render on about 100 city pages of the deployed site (`noindex` today). Before the real domain goes live: replace them with owner-approved prices or remove the price answers. Spec 08 cost guides must not reuse them.

---

## Owner decisions needed (collected from all specs)

Each spec repeats its own questions. Short list:

- **Real authors and reviewers** (spec 03): names, roles, real qualifications. On the critical path: nothing can be published without an author. Ask now, in parallel with the audit.
- **Validation library** (spec 02): zod or hand-rolled.
- **Analytics tool** (spec 11): none is installed today.
- **CRM** (spec 10): none today; leads go by email via Resend.
- **Project data** for case studies (spec 09).
- **Cornerstone topic sign-off** and a fact source per article (spec 08).
- **Real prices**, or removing price answers (see the known conflict above).
- **Social draft generation** (spec 12): templates only, or an LLM.

---

## Program done when

- [ ] All 12 specs are marked complete and built
- [ ] Docs: `docs/ARCHITECTURE.md` KC section, `docs/CODEBASE_INDEX.md`, editorial workflow guide (spec 03)
- [ ] Prioritized backlog of further content: `docs/features/knowledge-center/BACKLOG.md` (spec 08)
- [ ] Desktop and mobile check of every new page type on a Vercel preview (spec 05)
- [ ] Summary of changes, decisions, test results and outstanding owner needs, written to `HANDOFF.md`
