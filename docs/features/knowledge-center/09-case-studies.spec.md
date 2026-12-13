# 09 Case Studies and First-Party Data

**One paragraph description:** A structured project record for Vital's completed installations, a case study template that renders it, a data entry template for staff, and aggregated insight pages. Insight pages publish only when enough verified projects exist. No project data is invented. Until real data arrives, the output is templates and unpublished drafts.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Original first-party data (real system sizes, real outage runtimes, real winery savings) is something only Vital has. Journalists, other sites and LLMs have a reason to cite it, and it builds trust with buyers.

---

## What (Functional Details)

### Project record (`data/projects/<id>.json`)
`id`, `status` (draft/verified/published), `verified` (bool, with `verifiedBy`, `verifiedAt`), `segment` (residential/commercial), `industry?`, `location` (city slug or county only; privacy level `city|county|region`), `installedAt` (month), `solarKw?`, `batteryKwh?`, `generatorKw?`, `equipment[]` (product ids), `requirements`, `challenges`, `solution`, `estimatedSavings?`, `measuredSavings?` (with period and method), `backupRuntime?` (with load and conditions), `photos[]` (with `consent: true`), `testimonial?` (with `consentAt`, written permission on file), `outcomes`, `lessons`, `articles[]`, `services[]`.

### Output
- `/projects` index (filter by segment, service, location) and `/projects/<id>` case study template
- `docs/features/knowledge-center/PROJECT_INTAKE.md` plus `data/projects/_template.json`: what to collect and how to get consent
- Insight pages under `/knowledge-center/research/<slug>`, built from `verified` projects only. Each shows n, date range, method and limitations.
- Hidden until n >= the threshold (open question)
- Links via spec 04 (projects to products, services, locations, articles)

### Edge Cases
- Estimated and measured savings are always labelled separately; measured needs period and method
- Customer privacy: no street address, no names without consent, photos cropped of house numbers
- Testimonial without consent on file: build fails

---

## Acceptance Criteria

- [ ] Template project validates; one missing consent field fails the build
- [ ] Case study page renders all optional fields gracefully when absent
- [ ] Insight page does not build below the threshold
- [ ] Zero real-looking sample data in production. Fixtures are clearly fake and only in tests.

---

## Open Questions

1. Does Vital have project records today (a spreadsheet, a CRM, monitoring portals like Enphase Enlighten or Tesla)? This decides the import path.
2. Consent: is there an existing customer permission form, or does one need drafting (legal review)?
3. Insight threshold: minimum n before publishing an aggregate (suggest 10, and 20 for runtime claims)?
4. Is the existing `/projects` style content from WordPress (for example `boys-and-girls-club`) a case study to convert?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
