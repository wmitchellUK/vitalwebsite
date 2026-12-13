# 12 Social Content Reuse

**One paragraph description:** A script that turns an approved (published) article or case study into platform drafts: Facebook, Instagram caption, LinkedIn, Google Business Profile, email newsletter blurb, short video script, technical summary. Each draft carries a UTM link. Drafts are files for a human to review and post with their existing tools. There is no scheduler and no auto-posting.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Each article costs real effort. Reusing it on social multiplies reach and sends tracked traffic back (spec 10/11) without new tooling.

---

## What (Functional Details)

### Input
A published article or project slug. It uses only the fields in the content model (`title`, `directAnswer`, `keyTakeaways`, `faqs`, `image`, `sources`, `cta`).

### Output
- `npm run social:drafts -- <slug>` writes `content/social/<slug>/<platform>.md`, each with: text within platform limits, link built from `business.url` (`https://vitalenergysolar.com`) as `<business.url>/<path>?utm_source=<platform>&utm_medium=social&utm_campaign=<slug>`, suggested image (the article OG card), `status: draft`, `approvedBy:` (empty)
- Platform rules in `data/social/platforms.ts`: max length, hashtags allowed, link placement (Instagram: no clickable link, "link in bio")
- Email blurb plus video script (60 to 90 s; hook, 3 points, CTA)

### Rules
- Only `status: published` sources. Drafts never leave the repo.
- No claim may appear in a draft that is not in the source article
- Human approval is required; the script never posts

### Edge Cases
- Article with no image: use the generated OG card
- Text over the platform limit: trim at sentence boundaries, never mid-word

---

## Acceptance Criteria

- [ ] Running on a sample article writes all 7 drafts within platform limits
- [ ] Every link has correct UTM parameters and resolves to a known route
- [ ] Refuses non-published sources

---

## Open Questions

1. Templates only (deterministic, free, a bit flat), or an LLM-assisted rewrite (Claude API, better copy, needs an API key, still human-approved)? (Recommendation: templates first, LLM as an option behind a flag.)
2. Which platforms does Vital actually use? Drop the rest.
3. Existing scheduler (Meta Business Suite, Buffer, Hootsuite)? Drafts could export as CSV for it.

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
