# Knowledge Center Program: Spec Breakdown

**Source:** the owner's brief "Vital Energy: Authoritative Content, SEO & AI Search Optimization" (Dec 12, 2026). It is split into the 12 specs below. Each spec is a **draft**: work on one at a time, close its open questions, mark it `Spec complete`, then build it.

**Goal:** make vitalenergysolar.com a primary source of regional energy knowledge (North Bay solar, storage, generators, microgrids). That should earn search rankings, AI citations and qualified leads. It must not become another contractor blog full of generic AI text.

---

## Specs, in build order

| # | Spec | Brief section | Depends on | Size |
|---|------|---------------|------------|------|
| 01 | [Audit](01-audit.spec.md) | 1 | none | S |
| 02 | [Content model](02-content-model.spec.md) | 9, plus the data shapes for 5, 6, 7 | 01 | L |
| 03 | [Editorial trust and workflow](03-editorial-trust.spec.md) | 7 | 02 | M |
| 04 | [Content relationships](04-relationships.spec.md) | 6 | 02 | M |
| 05 | [Knowledge center routes and UI](05-routes-ui.spec.md) | 2, 14 | 02, 03, 04 | L |
| 06 | [Structured data and technical SEO](06-structured-data.spec.md) | 8 | 05 | S |
| 07 | [Content quality checks](07-quality-checks.spec.md) | 12 | 02, 03 | M |
| 08 | [Cornerstone content](08-cornerstone-content.spec.md) | 3, 4 | 05, 07 (owner input) | L, editorial |
| 09 | [Case studies and first-party data](09-case-studies.spec.md) | 5 | 02, 04 (owner data) | M |
| 10 | [Contextual CTAs and lead attribution](10-cta-attribution.spec.md) | 10 | 05 | S |
| 11 | [Analytics and AI visibility](11-analytics-ai-visibility.spec.md) | 13 | 10 (owner choice of tool) | M |
| 12 | [Social content reuse](12-social-reuse.spec.md) | 11 | 02, 08 | S |

Brief section 15 (sequence) is the order above. Its final deliverables are listed under "Program done when" below.

---

## Overlap with existing specs

- `content-seo-rewrite.spec.md`: covers the 71 migrated files. The KC article standard (spec 08) and the rewrite principles must be **one** standard. Spec 08 owns it. The rewrite spec will reference it once 08 is complete.
- `llms-txt-ai-crawlers.spec.md`: robots rules, AI crawler groups and `llms.txt` are done. Spec 06 only adds KC entries and re-checks them.
- `social-cards.spec.md`: OG cards exist. Spec 05 adds per-article cards.
- `blog-page-rendering.spec.md`: `PostLayout`, `Toc`, `AuthorBox`, `RelatedPosts`, `Breadcrumbs`, `[slug]` route. Spec 05 reuses them and does not replace them.
- `seo:lint` (`scripts/seo-lint.ts`): spec 07 extends it and does not add a second linter.

---

## Rules that apply to every spec

1. **No fabrication.** No invented prices, savings, statistics, projects, testimonials, authors, credentials or review dates. Where data is missing: build the interface, leave content as `draft`, and list the need under Blockers in `HANDOFF.md`.
2. **Human review is real.** Content is shown as "reviewed by X" only when X actually reviewed it. Spec 03 records the reviewer and the date.
3. **No new infrastructure** unless a spec justifies it. Use MDX and TS/JSON in the repo, static generation and the existing `/api/lead`. No database, CMS, or microservices now. Keep the model CMS-portable.
4. **Server-rendered content.** All essential text is in the static HTML. Client JS only adds to the page (search filter, share).
5. **Established SEO only.** `llms.txt` is experimental, not a ranking lever.
6. **No production deploys without the owner.** A push to `main` deploys production. Work on branches, and use Vercel previews for review.
7. **Live site:** use the mirror `site/vitalenergysolar.com/`, not the live site, unless the owner says otherwise.
8. **Preserve the visual identity.** Use the existing tokens in `globals.css` and the existing components.

---

## Owner decisions needed (collected from all specs)

Each spec repeats its own questions. Short list:

- **URL structure** for new articles (spec 02/05). Recommendation: `/knowledge-center/<slug>`. Existing blog posts stay at the root.
- **Real authors and reviewers**: names, roles, real qualifications, license numbers (spec 03).
- **Analytics tool** (spec 11): none is installed today.
- **CRM**: none today, leads go by email via Resend (spec 10).
- **Project data** for case studies (spec 09).
- **Cornerstone topic sign-off** and a fact source per article (spec 08).
- **Social draft generation**: templates only, or an LLM (spec 12).

---

## Program done when

- [ ] All 12 specs are marked complete and built
- [ ] Docs: `docs/ARCHITECTURE.md` KC section, `docs/CODEBASE_INDEX.md`, editorial workflow guide (spec 03)
- [ ] Prioritized backlog of further content: `docs/features/knowledge-center/BACKLOG.md` (spec 08)
- [ ] Summary of changes, decisions, test results and outstanding owner needs, written to `HANDOFF.md`
