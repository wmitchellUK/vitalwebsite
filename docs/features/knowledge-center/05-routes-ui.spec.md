# 05 Knowledge Center Routes and UI

**One paragraph description:** The knowledge center itself. It has a hub page, category pages, a type filter, search, article templates per content type, glossary, TOC, comparison tables, and print styles. All pages are statically generated and match the existing design system. It replaces the thin `/knowledge-center` page.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

It is a premium resource that people and AI systems can navigate and cite. It should not feel like a generic blog. Templates per type mean new content needs no new code.

---

## What (Functional Details)

### Routes (assuming `/knowledge-center/` from spec 02)
- `/knowledge-center`: hub. Featured cornerstone guides, categories grid, latest, "popular questions" (FAQ links), search box.
- `/knowledge-center/category/<category>`: category page with an intro paragraph (real content, not filler) and articles filtered by type.
- `/knowledge-center/<slug>`: article. The template is picked by `type`.
- `/knowledge-center/glossary` and `/knowledge-center/glossary#<term>` (or a page per term if terms are long; decided in 02).
- Pagination like `/blog` (12 per page).

### Article template parts (rendered by type)
Breadcrumbs, H1, `directAnswer` box, key takeaways, dates and `ReviewedBy`, TOC (exists), body, comparison table component, assumptions and limitations box, FAQ (`FaqSection` exists), `Sources`, `Disclaimer`, `RelatedContent` (04), contextual CTA (10), `CorrectionLink`, share buttons.

### MDX components to add
`<Comparison>` (accessible table, sticky first column on mobile), `<Callout type>`, `<KeyTakeaways>`, `<Faq>` (the MDX block from the "not built" list), `<GlossaryTerm>` (link plus definition).

### Search and filter
- A JSON index is built at build time (title, description, category, type, tags, headings). Drafts are excluded.
- A small client island filters it. Without JS, the category and type pages still work as plain links.
- No external search service.

### UX
Responsive category nav (no-JS `<details>` on mobile like the header). Readable measure (about 70ch). `@media print` hides nav, CTA and share, and shows link URLs. WCAG 2.2 AA. No decorative animation.

### Edge Cases
- Category with 0 published articles: hidden from nav, page returns 404 (proxy) until filled
- Very long comparison tables: horizontal scroll with a visible hint
- New routes must be added to `check-links.ts` and `RESERVED_SLUGS` (`HANDOFF.md` gotcha)

---

## Acceptance Criteria

- [ ] Hub, category, article, glossary pages build statically; no client JS needed to read any content
- [ ] One sample article per type renders the correct parts
- [ ] Search works with JS; category and type browsing works without it
- [ ] Lighthouse mobile on a long article: Performance 90+, Accessibility 100, SEO 100 (preview, ignoring `noindex`)
- [ ] Print preview of an article is clean (no nav, URLs shown)
- [ ] Old `/knowledge-center` content replaced; URL unchanged

---

## Open Questions

1. Design direction: any mockup or reference? If not, build from existing tokens and components, then review on a preview.
2. Glossary: one page with anchors, or a page per term? (Recommendation: one page until there are 40+ terms.)
3. Featured cornerstone guides: owner picks, or the latest `cornerstone: true`?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
