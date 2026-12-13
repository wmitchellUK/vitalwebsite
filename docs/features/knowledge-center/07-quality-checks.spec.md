# 07 Content Quality Checks

**One paragraph description:** Extend `npm run seo:lint` with KC rules: missing author or reviewer, missing citations, overdue reviews, leftover placeholders, unverified project data, invalid JSON-LD, missing alt text, duplicates and orphans. Wire it into CI so published content can't ship broken. This is not a second linter.

**Status: DRAFT.** Open questions at the bottom.

---

## Already done
Titles and descriptions, heading skips, broken internal links, orphans, money links, alt text, near-duplicates (shingles), thin, stale year, `NEEDS-FACT-CHECK` marker.

---

## What (Functional Details)

### New rules (errors block only on `status: published` or `rewritten`)
| Rule | Level |
|------|-------|
| `no-author` / unknown author id | error |
| `review-claimed` (reviewer without `reviewed`, or `reviewed` in the future) | error |
| `review-overdue` (today > reviewDue) | warning; error after 60 days overdue |
| `no-sources` on `cost-guide`, `comparison`, or any regulatory, rates or incentives category | error |
| `uncited-claim` (a sentence with $, %, kWh or kW, or a named tariff or rule such as NBT, NEM or ITC, and no citation within the section) | warning (heuristic) |
| `placeholder` (TODO, TBD, lorem, XX, `NEEDS-FACT-CHECK`, `[placeholder]`) | error |
| `unverified-project` (case study referencing a project with `verified: false`) | error |
| `stale-regulation` (mentions NEM 2/NBT/ITC/a rate name, and `reviewed` is over 6 months old) | warning |
| `external-broken` (external URL 4xx/5xx) | warning; separate `npm run check:external`, not in CI (network) |

### Post-build check (separate script)
`seo:lint` reads source MDX and cannot see built JSON-LD. `npm run check:jsonld` runs **after** `next build`. It reads the prerendered HTML in `.next/server/app/**/*.html`, parses each JSON-LD block, and checks: valid JSON, a known `@type`, required properties per type, `@id` references that resolve, and FAQ questions that appear in the visible HTML. Local only, no network. Errors fail CI.

### CI
- GitHub Action on PRs: `npm run lint`, `tsc --noEmit`, `npm test`, `npm run seo:lint`, `npm run build`, `npm run check:jsonld`. Vercel builds already run `check:links`.
- A weekly scheduled Action runs `check:external` and `kc:review-due` and opens or updates one issue.

### Edge Cases
- Draft content: report only, never block
- External sites that block bots (403): ignore-list file

---

## Acceptance Criteria

- [ ] Each new rule has a fixture that triggers it and one that passes (`npm test`)
- [ ] A published sample article with a placeholder fails CI
- [ ] Report stays at `content/seo/lint-report.md`, grouped by rule
- [ ] Weekly job opens or updates one issue, not one per run

---

## Open Questions

1. GitHub Actions: OK to add (free minutes on a private repo are limited)? The current CI is only the Vercel build.

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
