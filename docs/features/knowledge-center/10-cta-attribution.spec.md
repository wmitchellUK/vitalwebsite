# 10 Contextual CTAs and Lead Attribution

**One paragraph description:** CTAs matched to article intent (solar assessment, battery sizing, commercial consultation, generator quote, inspection, see projects), built on the existing `LeadForm` and `/api/lead`. Every lead records the page it came from, the first landing page, UTM campaign data and the stated intent. No popups, and no gating of content.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Content should produce leads without feeling like an ad. Attribution shows which articles produce qualified leads (spec 11).

---

## What (Functional Details)

### CTA variants (`data/kc/ctas.ts`)
`solar-assessment`, `battery-sizing`, `energy-specialist`, `commercial-consultation`, `generator-quote`, `inspection`, `see-projects`. Each has a heading, one line, button text, a preset `intent`, and the form variant. Article frontmatter `cta` picks one. The default comes from the category. Max 2 per page (after the direct answer, and at the end).

### Attribution
- A small script stores `first_landing`, `utm_*`, `referrer` and `gclid`/`fbclid` in `sessionStorage` on first page view (no cookies, no consent banner needed)
- `LeadForm` sends hidden fields: `page` (current path), `first_landing`, `utm_*`, `referrer`, `intent`, `cta_id`
- `/api/lead` validates them, adds them to the email, and passes them on to the CRM adapter when one exists
- `lib/lead/adapters.ts`: interface `deliverLead(lead)`. Resend email is the current adapter; a CRM is added later.

### Edge Cases
- No JS: the form still posts (fields empty); lead still delivered
- Oversized or garbage UTM values: truncated, never rejected
- `RESEND_API_KEY` missing (current state): fails loudly in logs; still a blocker

---

## Acceptance Criteria

- [ ] Each CTA variant renders on a sample article; no popups or interstitials anywhere
- [ ] A test lead from `/knowledge-center/x?utm_source=fb&utm_campaign=y` arrives with page, landing page, UTM and intent
- [ ] Unit test for `/api/lead` field validation and truncation
- [ ] Works without JS (form posts; attribution may be empty)

---

## Open Questions

1. CRM: is one in use or planned (HubSpot, Jobber, ServiceTitan, a spreadsheet)? If so, add an adapter now.
2. Battery sizing: a simple form question set, or an interactive estimator later? (Recommendation: form fields now; an estimator is a separate spec.)
3. Phone-call tracking (call tracking numbers per source)? Out of scope unless asked.

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
