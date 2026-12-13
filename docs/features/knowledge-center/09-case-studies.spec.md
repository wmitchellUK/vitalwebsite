# 09 Case Studies and First-Party Data (template and intake first)

**One paragraph description:** A structured project record for Vital's completed installations, plus an intake guide so staff can collect data and customer consent. Pages (case studies, a projects index, aggregated insights) are built only once real, verified projects exist. No project data is invented.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Original first-party data (real system sizes, real outage runtimes, real winery savings) is something only Vital has. Journalists, other sites and LLMs have a reason to cite it, and it builds trust with buyers. There is no data in the repo yet, so this spec starts with the collection side.

---

## What (Functional Details)

### Phase A (this spec, now): record and intake
- `data/projects/_template.json` plus the validator (spec 02 style). Fields:
  - **Status:** `id`, `status` (`draft | verified | published`), `verified`, `verifiedBy`, `verifiedAt`
  - **Context:** `segment` (`residential | commercial`), `industry?`, `location` (city slug or county), `privacy` (`city | county | region`), `installedAt` (month)
  - **System:** `solarKw?`, `batteryKwh?`, `generatorKw?`, `equipment` (product ids, spec 04)
  - **Story:** `requirements`, `challenges`, `solution`, `outcomes`, `lessons`
  - **Results:** `estimatedSavings?`, `measuredSavings?` (with `period` and `method`), `backupRuntime?` (with `load` and `conditions`)
  - **Media and quotes:** `photos` (each with `consent: true`), `testimonial?` (with `consentAt`, written permission on file)
  - **Links:** `articles`, `services`
- `docs/features/knowledge-center/PROJECT_INTAKE.md`: what to collect, where to find it (monitoring portals, invoices), and how to get consent. Consent wording is drafted for the owner and counsel to approve.
- Industries: `data/industries.ts` added here, with only the industries projects use.

### Phase B (when there are 3 or more verified projects): pages
- `/projects` index (filter by segment, service, location) and `/projects/<id>` case study template
- `/projects` is added to `RESERVED_SLUGS` and `check-links.ts`
- Linked through spec 04 (projects to products, services, locations, articles)

### Phase C (when the threshold is met): aggregated insights
- Insight articles built from `verified` projects only. Each shows n, date range, method and limitations.
- They do not build below the threshold.

### Edge Cases
- Estimated and measured savings are always labelled separately; measured savings need period and method
- Privacy: no street address, no names without consent, house numbers cropped out of photos
- A testimonial without consent fields: build fails
- Test fixtures are clearly fake and live only in `newsite/test/fixtures/`, never in `data/projects/`

---

## Acceptance Criteria

Phase A:
- [ ] The template validates; a record missing a consent field fails (`npm test`)
- [ ] `PROJECT_INTAKE.md` exists; the owner approves the consent wording
- [ ] No real-looking sample data in `data/projects/`

Phase B and C (later): case study page handles all optional fields being absent; insight pages do not build below the threshold.

---

## Open Questions

1. Does Vital have project records today (a spreadsheet, a CRM, monitoring portals like Enphase Enlighten or the Tesla app)? This decides the import path.
2. Consent: is there an existing customer permission form, or does one need drafting (with legal review)?
3. Insight threshold: minimum n before publishing an aggregate (suggest 10, and 20 for runtime claims)?
4. Should `boys-and-girls-club` and `community-outreach` become project records (community projects), or stay as pages?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
