# Feature Spec: llms.txt and AI-crawler robots rules

## Feature Name

**One paragraph description:** Serve `/llms.txt`, a plain Markdown map of the site for AI assistants (llmstxt.org format), and name the main AI crawlers in `robots.txt` so the access policy for them is explicit. Both are generated from the same data as the pages (`data/business.ts`, `data/services.ts`, `data/cities.ts`, content manifest), so they never drift.

---

## Why (Business Goal)

AI visibility (ChatGPT, Gemini, Perplexity, Claude) is a stated project goal. Assistants that fetch a site get a short, clean summary of who the business is, what it does, where, and how to contact it, plus links to the best page for each question. Explicit robots rules make sure no AI search crawler is blocked by accident when someone later edits the `*` group.

---

## What (Functional Details)

### Input
- `business` (NAP, license, description), `services`, `cities`, `getIndexable()` content, `homeFaqs()`.
- `data/ai-crawlers.ts`: crawler user agents, grouped as `search` (fetch at answer time) and `training`, plus `allowTraining: boolean`.

### Output
1. `GET /llms.txt` → `text/plain; charset=utf-8`, prerendered at build:
   - `# Vital Energy Solutions`
   - `> ` one-line summary (`business.description`)
   - Facts: phone, email, address, license, service area (counties), hours.
   - `## Services`: each service, with its one-line intro.
   - `## Service areas`: each city hub, grouped by county, with links to its service pages.
   - `## Common questions`: `homeFaqs()` as Q/A (no prices).
   - `## Pages`: indexable non-blog pages.
   - `## Optional`: indexable blog posts (llmstxt.org: "Optional" may be skipped by short-context readers).
   - All links absolute (`business.url`).
2. `robots.txt`: one group per named AI crawler, `Allow: /`, `Disallow: /api/`. Training crawlers are `Disallow: /` when `allowTraining` is false. `*` group unchanged. Sitemap line unchanged.

### Edge Cases
- `noindex` or draft content never appears in `llms.txt`.
- A named crawler group replaces the `*` group for that bot, so each named group must repeat `Disallow: /api/`.
- `llms.txt` has an extension, so `proxy.ts` already skips it; `llms.txt` must be in `RESERVED_SLUGS`.

---

## Acceptance Criteria

- [x] `curl -i /llms.txt` on a prod build: 200, `text/plain`, starts with `# Vital Energy Solutions`.
- [x] Build output lists `/llms.txt` as static (○), not dynamic.
- [x] Every link in `llms.txt` is a known route (count = cities × (1 + services) + indexable content + `/`, `/blog`).
- [x] No `noindex` slug appears in `llms.txt`.
- [x] `robots.txt` has a group for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, CCBot, each with `Disallow: /api/`.
- [x] Setting `allowTraining = false` turns training bots to `Disallow: /` and leaves search bots allowed.

---

## Implementation Notes

- With Cache Components, a `GET` route handler with no runtime data is prerendered. Sync `fs` reads (content manifest) are fine; do not read `request`.
- Default `allowTraining = true`: the goal is maximum AI visibility. This is the owner's call; flag it in the handoff.
- Out of scope: `llms-full.txt` (full page text).

---

## Status

- [x] Spec complete
- [x] Code in progress
- [x] Code done
- [x] Tested
