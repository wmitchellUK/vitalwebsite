# 03 Editorial Trust and Workflow

**One paragraph description:** Components and pages that show who wrote and reviewed content, and how it was checked. It covers author and reviewer bios, credentials, the contractor license, citations, the editorial policy, last-reviewed dates, disclaimers and a corrections link. It also covers the workflow Draft, Technical review, Approval, Publication, Scheduled review, with each step recorded in the repo.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Search engines and AI systems favour content with clear, verifiable expertise (E-E-A-T). Credibility also converts leads. Any fake signal, such as an invented reviewer or a backdated review, is a legal and reputation risk.

---

## What (Functional Details)

### Components (in `components/content/`)
- `AuthorBox` (exists): extend with role, credentials and a link to the person page
- `ReviewedBy`: reviewer name, role, `reviewedAt` date. Renders **only** when both are set.
- `Sources`: numbered reference list from `sources[]`, with publisher and accessed date
- `LicenseBadge`: CSLB license number from `data/business.ts` with a link to the CSLB lookup
- `Disclaimer`: per type (cost, regulatory, financial, safety), text kept in `data/kc/disclaimers.ts`
- `ArticleDates`: published, updated, last reviewed (distinct, never faked)
- `CorrectionLink`: "Report an error" link to `/contact` with the article slug prefilled (no new backend)

### Pages
- `/team/<person>` (or `/about/<person>`): person page with bio, credentials and their articles. `Person` JSON-LD (spec 06).
- `/editorial-policy`: how Vital researches, writes, verifies, reviews, corrects and updates content. States plainly that AI tools may assist drafting and that a named person reviews before publication.

### Workflow (repo-based, no new tooling)
- `status` field (spec 02) moves draft, in-review, approved, published
- Each move is one PR. The reviewer approves the PR, then sets `reviewer` and `reviewedAt`.
- The scheduled review is the `reviewDue` date. Spec 07 flags overdue articles. A monthly list comes from `npm run kc:review-due`.
- `docs/features/knowledge-center/EDITORIAL_WORKFLOW.md`: step-by-step guide for staff

### Edge Cases
- No qualified reviewer for a topic: publish with author only. No "reviewed by" line.
- A person leaves the company: keep their bylines, mark them "former", and move their review duties.
- AI-drafted article: author is the human who edited it. Never an AI persona.

---

## Acceptance Criteria

- [ ] All components render from data only, with no hardcoded names
- [ ] `ReviewedBy` cannot render without `reviewer` plus `reviewedAt` (build check)
- [ ] Editorial policy page and workflow guide exist; owner approves the policy text
- [ ] Every person in `data/people.ts` is a real person the owner has confirmed
- [ ] `npm run kc:review-due` lists articles by due date

---

## Open Questions

1. Who are the authors and technical reviewers? Names, roles, real certifications (for example NABCEP, C-10 electrician, manufacturer installer certifications), with proof the owner can confirm.
2. License numbers to show (CSLB C-10, C-46?). `business.license` holds one today.
3. Photos of people: available and approved?
4. Manufacturer partnerships to show (Enphase, Tesla, Franklin, Generac): only real certified-installer status, with source.
5. Review cadence default: 12 months, and 6 for regulatory and pricing content?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
