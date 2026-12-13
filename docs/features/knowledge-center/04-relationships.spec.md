# 04 Content Relationships and Internal Linking

**One paragraph description:** A build-time relationship graph across articles, services, locations, industries, products, manufacturers, projects, people and FAQs. Templates use it to render contextual "related" sections, and seo:lint uses it to find linking gaps. Example: a Powerwall article automatically links to battery services, Powerwall projects, sizing guides, served locations and Powerwall comparisons.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Internal linking moves authority to the pages that sell and helps crawlers and AI systems see topic depth. It also fixes the 28 orphans and the 20 posts with no money link (seo:lint). Hand-curated links don't scale, so most links come from data and editors can override them.

---

## What (Functional Details)

### Input
Reference fields from spec 02 (`services`, `locations`, `related`, `category`, `tags`) on every file in the one content collection (KC articles and old posts alike).

This spec adds the first product data, needed for the Powerwall example:
- `data/products.ts`: `id`, `name`, `manufacturer` (name and URL inline; a separate manufacturers file only if a page needs one), `kind` (`panel | battery | inverter | generator | charger`), `specSheetUrl`
- A `products` frontmatter field (product ids), validated like the other references

`projectsFor()` returns nothing until spec 09 phase B adds project pages. Industries also come with spec 09.

### Output
- `lib/kc/graph.ts`: built once per build. Functions:
  - `relatedArticles(slug, n)`: explicit `related[]` first, then scored (shared products > services > industry > category > tags)
  - `projectsFor(entity)`, `articlesFor(service|location|product|industry)`, `servicesFor(article)`
  - Reverse links: service, city and city x service pages list their KC articles and projects
- `RelatedContent` component, sections: Related guides, Projects like this, Services, Where we install. Empty sections are hidden.
- Replaces the body of `getRelated()` in `lib/content.ts` (same signature, so `RelatedPosts` keeps working) for the whole collection

### Edge Cases
- Article with no references: falls back to category, then to cornerstone guides. Never renders an empty block.
- Circular `related[]`: allowed; self-links removed
- Draft entities never appear as link targets in production

---

## Acceptance Criteria

- [ ] Powerwall example: an article with `products: [tesla-powerwall-3]` shows battery services, Powerwall projects (once any exist), related comparisons and locations
- [ ] Every service and city x service page shows at least 1 KC or blog article when any are tagged
- [ ] seo:lint `orphan` count reaches 0 for KC articles
- [ ] Scoring is deterministic (same input, same output) and covered by `npm test`
- [ ] All related content is in the static HTML

---

## Open Questions

1. Should city x service pages (about 100) link to articles? That's good for linking, but it needs enough articles that each page doesn't show the same 3. (Recommendation: yes, with the service match taking priority.)
2. Keep the existing internal-links TODO in `HANDOFF.md` (manual edits to 48 files) separate, or fold it in here? (Recommendation: fold it in. Tag the old posts with `services`/`locations` and let the graph link them.)

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
