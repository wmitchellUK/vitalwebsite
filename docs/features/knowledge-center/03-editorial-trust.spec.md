# 03 Editorial Trust and Workflow (slim)

**One paragraph description:** Components and pages that show who wrote and reviewed content, and how it was checked: author and reviewer details, the contractor license, sources, dates, disclaimers, an editorial policy and a corrections link. The workflow (draft, review, published, scheduled review) is recorded in frontmatter, and a pull request approval is the approval step.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Search engines and AI systems favour content with clear, verifiable expertise (E-E-A-T). Credibility also converts leads. Any fake signal, such as an invented reviewer or a backdated review, is a legal and reputation risk.

---

## What (Functional Details)

### Components (in `components/content/`, extending what exists)
- `AuthorBox` (exists): read from `data/people.ts`. Show role, credentials and a link to the person page.
- `ReviewedBy`: reviewer name, role and `reviewed` date. Renders **only** when both `reviewer` and `reviewed` are set.
- `Sources`: numbered list from `sources`, with publisher and accessed date
- `LicenseBadge`: from `business.license` in `data/business.ts` ("C10 & C36 Lic# 1114654"), with a link to the CSLB license lookup
- `Disclaimer`: per category (cost, regulatory, financial, safety). Text kept in `data/kc/disclaimers.ts`, approved by the owner.
- `ArticleDates`: published (`date`), updated (`updated`), last reviewed (`reviewed`). Each is separate and never faked.
- `CorrectionLink`: "Report an error" link to `/contact-vital?topic=correction&page=<slug>`. No new backend.
- `DraftBanner`: shown on previews for `draft` and `review` (spec 02)

### Pages
- `/team/<id>`: person page with bio, credentials and their articles. Built only for people with at least one published article. `/team` is added to `RESERVED_SLUGS` and `check-links.ts`.
- `/editorial-policy`: an MDX page in `content/pages/`. It says how Vital researches, writes, verifies, reviews, corrects and updates content, and states plainly that AI tools may help with drafting and that a named person reviews before publication. The owner approves the text.

### Workflow
- `status: draft`: the author writes on a branch. The Vercel preview shows the article with a banner.
- `status: review`: the author opens a pull request and asks the reviewer to review it.
- The reviewer approves the pull request. Then the author sets `reviewer`, `reviewed` (today) and `status: published`, and merges.
- Scheduled review: due date = `reviewed` (or `date`) + `reviewEvery`. `npm run kc:review-due` lists articles by due date. Spec 07 warns when overdue.
- Default `reviewEvery`: 12 months; 6 months for regulatory, rates and pricing categories.
- `docs/features/knowledge-center/EDITORIAL_WORKFLOW.md`: a step-by-step guide for staff.

### Edge Cases
- No qualified reviewer for a topic: publish with author only, with no "reviewed by" line.
- A person leaves the company: keep their bylines, mark them as a former employee, and reassign their reviews.
- AI-drafted article: the author is the human who edited it. Never an AI persona.

---

## Acceptance Criteria

- [ ] All components render from data only, with no hardcoded names
- [ ] `ReviewedBy` cannot render without `reviewer` and `reviewed` (build check, spec 02)
- [ ] `CorrectionLink` opens `/contact-vital` with the slug in the query string
- [ ] The editorial policy page and workflow guide exist; the owner approves the policy text
- [ ] Every person in `data/people.ts` is a real person the owner has confirmed
- [ ] `npm run kc:review-due` lists articles by due date

---

## Decisions (closed)

1. License: use `business.license` as is: C10 & C36, Lic# 1114654. Do not restate it elsewhere.
2. Workflow states are `draft`, `review` and `published`. Pull request approval is the approval step until there is a CMS (owner, Dec 12).

## Open Questions

1. Who are the authors and technical reviewers? Names, roles, real certifications (for example NABCEP, or manufacturer installer certifications), with proof the owner can confirm. **Critical path:** batch 1 cannot publish without at least one author.
2. Photos of people: available and approved?
3. Manufacturer partnerships to show (Enphase, Tesla, Franklin, Generac): only real certified-installer status, with a source.
4. Does `/contact-vital` need to read `?topic=correction`, or is the link enough? (Recommendation: the link is enough. The page shows its normal form.)

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
