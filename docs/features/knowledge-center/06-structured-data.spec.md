# 06 Structured Data and Technical SEO (KC additions)

**One paragraph description:** Extend the existing schema lib and SEO plumbing to KC pages. It adds `Article`/`BlogPosting` with real author and reviewer `Person` nodes, `Organization`, `BreadcrumbList`, `FAQPage`, `Service` links, and `CollectionPage` for hubs. It updates the sitemap, canonicals, `llms.txt` and per-article OG cards. Most of brief section 8 already exists. This spec covers only the gaps.

**Status: DRAFT.** Open questions at the bottom.

---

## Already done (do not rebuild)
Canonical, meta, OG and Twitter on all content. `BreadcrumbList`, `BlogPosting`, `WebPage`, `FAQPage`, `LocalBusiness`, `Service`, `WebSite`. Sitemap. robots with search and training crawler groups (OAI-SearchBot allowed). `llms.txt`. `noindex` on every non-production host. Legacy redirects and the audit. Share cards for home and cities.

---

## What (Functional Details)

- `lib/schema/`: `personSchema(person)`, `organizationSchema()` (split from LocalBusiness, shared `@id`), `articleSchema(article)` with `author` (Person `@id`), `datePublished`, `dateModified` = `updated`, `citation` from `sources`, `about`/`mentions` (services, products)
- `reviewedBy` and `lastReviewed` are `WebPage` properties in schema.org, not `Article` ones. Each KC article page emits a `WebPage` node with `reviewedBy` (Person `@id`), `lastReviewed` = `reviewed`, `breadcrumb`, and `mainEntity` pointing at the `Article` `@id`.
- `CollectionPage` + `ItemList` for hub and category pages
- `FAQPage` only from visible FAQs (exists; reuse)
- Sitemap: KC pages with `lastModified` = `updated` (not `reviewed`; a review alone is not a content change)
- `llms.txt`: add a KC section with cornerstone guides first
- OG card per article: `ogCard({eyebrow: category, title})` from `app/[slug]/opengraph-image.tsx` (articles are at root URLs). Frontmatter `image` still wins. Only files with no image get the generated card, which also closes the "blog posts share the home card" known issue.
- Image alt text required (spec 07 enforces it)

### Edge Cases
- No reviewer: omit `reviewedBy`. Never use an empty or placeholder Person.

---

## Acceptance Criteria

- [ ] Rich Results Test and Schema Markup Validator pass for 1 article of each of the 4 types, the hub and a category (on preview)
- [ ] `reviewedBy` appears only on the `WebPage` node, and only when the page shows a reviewer
- [ ] Every JSON-LD value matches visible page text (spot-check 5 pages)
- [ ] Sitemap includes published KC pages only
- [ ] Preview hosts still send `X-Robots-Tag: noindex`

---

## Open Questions

1. `Article` vs `BlogPosting`? (Recommendation: `Article` for KC articles (`articleType` set); old posts keep `BlogPosting` until upgraded.)
2. Bing Webmaster Tools and IndexNow: set up at cutover? (Out of repo; owner account.)

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
