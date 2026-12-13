# 10 Contextual CTAs and Lead Attribution

**One paragraph description:** CTAs matched to article intent (solar assessment, battery sizing, commercial consultation, generator quote, inspection, see projects), built on the existing `LeadForm` and `/api/lead`. Every lead records the page it came from, the first landing page, UTM campaign data and the stated intent. No popups, and no content behind a form.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Content should produce leads without feeling like an ad. Attribution shows which articles produce qualified leads (spec 11).

---

## What (Functional Details)

### CTA variants (`data/kc/ctas.ts`)
`solar-assessment`, `battery-sizing`, `energy-specialist`, `commercial-consultation`, `generator-quote`, `inspection`, `see-projects`. Each has a heading, one line, button text and a preset `intent`. The article's `cta` frontmatter field picks one; the default comes from the category. At most 2 per page: one after the direct answer, one at the end. `see-projects` stays hidden until spec 09 phase B exists.

### Attribution
- A small script stores `first_landing`, `utm_*`, `referrer` and `gclid`/`fbclid` in `sessionStorage` on the first page view
- `LeadForm` sends them, plus `page` (the current path), `intent` and `cta_id`
- `/api/lead` validates and truncates them, and adds them to the email
- `lib/lead/adapters.ts`: interface `deliverLead(lead)`. Resend email is the current adapter; a CRM adapter is added later.
- Whether this storage needs a notice or consent is a question for the owner and counsel (CCPA/CPRA). This spec makes no legal claim.

### No-JS behavior
`LeadForm` sends only through JavaScript (`fetch` in `onSubmit`, no `action`). The articles themselves never need JS. For the form:
- A `<noscript>` message in the form area gives the phone number (`CallButton`) and `/contact-vital`
- A full no-JS form post (form-encoded `/api/lead` plus a thank-you redirect) is **not** in scope

### Edge Cases
- Oversized or garbage UTM values: truncated, never rejected
- `RESEND_API_KEY` missing (the current state on Vercel): the error is logged and the user sees the phone fallback message. This is still a blocker in `HANDOFF.md`.

---

## Acceptance Criteria

- [ ] Each CTA variant renders on a fixture article; no popups or interstitials anywhere
- [ ] A test lead from `/<article>?utm_source=fb&utm_campaign=y` arrives with page, first landing, UTM and intent
- [ ] `npm test` covers `/api/lead` field validation and truncation
- [ ] With JS off, the form area shows the phone and contact fallback

---

## Decisions (closed)

1. A full no-JS form post is out of scope; a `<noscript>` phone and contact fallback instead (owner, Dec 12).
2. No legal claim about consent in this spec (owner, Dec 12).

## Open Questions

1. CRM: is one in use or planned (HubSpot, Jobber, ServiceTitan, a spreadsheet)? If so, add an adapter now.
2. Battery sizing: a few extra form questions now, or an interactive estimator later? (Recommendation: form fields now; an estimator is a separate spec.)
3. Call tracking (a tracking number per source)? Out of scope unless asked.
4. Consent and notice for attribution storage: owner to confirm with counsel.

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
