# 05 Knowledge Center Routes and UI (slim)

**One paragraph description:** The knowledge center pages: a hub at `/knowledge-center`, category pages at `/knowledge-center/<category>`, type filters, and the article template parts (direct answer, key takeaways, comparison table, assumptions, sources, FAQ) rendered by the existing `[slug]` route. All pages are statically generated and match the existing design system. It replaces the thin `/knowledge-center` page and adds the KC to the nav.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

It is a premium resource that people and AI systems can navigate and cite. It should not feel like a generic blog. Templates per article type mean new content needs no new code.

---

## What (Functional Details)

### Routes
- `/knowledge-center`: hub. Featured cornerstone guides, category grid, latest articles, popular questions (links to FAQ articles).
- `/knowledge-center/<category>`: category page with an intro (real content, not filler) and that category's articles. Type filter chips jump to anchored sections on the same page (see Edge Cases).
- Articles stay at `/<slug>` (program decision). The `[slug]` route picks template parts by `articleType`.
- Pagination like `/blog` (12 per page), only when a category passes 12 articles.

### Replacing the old page
- Delete `content/pages/knowledge-center.mdx`. The new route would clash with the `[slug]` route for the same path.
- Mark the manifest entry (`scripts/migrate/manifest.json`, path `knowledge-center`) `"edited": true` first, so `npm run migrate` never recreates it.
- Add `knowledge-center` to `RESERVED_SLUGS` (`lib/content.ts`) and the KC routes to `scripts/check-links.ts`.
- The URL is unchanged, so the one inbound link (`what-does-installing-a-house-generator-in-san-rafael-really-involve`) keeps working.
- Add "Knowledge Center" to `headerNav` and to the Company group of `footerNav` in `data/nav.ts`.

### Article template parts (by `articleType`)
In order: Breadcrumbs (Home, Knowledge Center, category, article), H1, `DraftBanner`, direct answer box, key takeaways, `ArticleDates` and `ReviewedBy`, TOC (exists), body, assumptions and limitations box (`cost-guide`), FAQ (`FaqSection` exists), `Sources`, `Disclaimer`, related content (the existing `RelatedPosts` until spec 04), CTA (`CtaBand` until spec 10), `CorrectionLink`, share buttons.

### MDX components to add
`<Comparison>` (accessible table, sticky first column on mobile) and `<Callout type>`. Key takeaways and the direct answer come from frontmatter, not MDX, so they stay structured.

### Search
- Batch 1: category pages and type filters only. With under 100 articles this is enough to browse.
- Full-text search is deferred. When it's needed: Pagefind (a static index built after `next build`, no service) or a small JSON index. See Open Questions.

### UX
- Responsive category nav: a no-JS `<details>` on mobile, like the header.
- Readable line length (about 70ch).
- `@media print` hides nav, CTA and share, and shows link URLs.
- WCAG 2.2 AA. No decorative animation.

### Edge Cases
- Category with 0 published articles: hidden from nav and the hub; its route is not generated, so the proxy returns 404.
- Type filter: separate static pages are avoided. Filter chips on the category page jump to `#comparison` and similar anchor sections, so it works without JS.
- Long comparison tables: horizontal scroll with a visible hint.

---

## Acceptance Criteria

- [ ] Hub and category pages build statically. No client JS is needed to read or browse any content.
- [ ] One fixture article per type (4) renders the correct parts
- [ ] `/knowledge-center` returns the new hub (200). The old MDX is gone, and `npm run migrate --dry-run` does not recreate it.
- [ ] KC link in the header and footer; `npm run check:links` passes
- [ ] Lighthouse mobile on a long article (preview): Performance 90+, Accessibility 100. SEO is ignored there because previews are `noindex`.
- [ ] Desktop (1280 px) and mobile (390 px) screenshots of the hub, a category page and one article per type, checked on a Vercel preview
- [ ] Print preview of an article is clean (no nav, URLs shown)

---

## Decisions (closed)

1. Articles at root URLs; KC routes are hub and category only (owner, Dec 12).
2. Glossary deferred to the backlog (not in the slim article types).
3. Full-text search deferred until category browsing is not enough.

## Open Questions

1. Design direction: any mockup or reference? If not, build from the existing tokens and components, then review on a preview. (The audit's reference site review may inform this.)
2. Featured guides on the hub: picked by the owner (a `featured` list in `data/kc/categories.ts`), or the newest per category? (Recommendation: an owner-picked list.)
3. When search is added: Pagefind, or a JSON index with a small client filter? (Recommendation: Pagefind. It is static and has no runtime cost until used.)

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
