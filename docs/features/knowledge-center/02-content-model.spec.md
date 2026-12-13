# 02 Content Model

**One paragraph description:** Typed, validated schemas for every KC entity: articles (all content types), categories, tags, people, projects, products, manufacturers, industries and sources. Services and locations already exist. The model also defines the publishing states. Content lives in the repo as MDX (articles) and TS/JSON (entities). It is validated at build, so a bad file fails the build instead of shipping.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Every other spec reads this model. Templates (05), relationships (04), trust (03), quality checks (07), case studies (09) and social reuse (12) all need the same fields. Content must be editable without touching components. The model must also map cleanly onto a CMS later.

---

## What (Functional Details)

### Entities

| Entity | Storage | Key fields |
|--------|---------|------------|
| Article | `content/kc/<slug>.mdx` frontmatter | `title`, `description`, `slug`, `type`, `category`, `tags[]`, `status`, `author`, `reviewer?`, `reviewedAt?`, `published?`, `updated?`, `reviewEvery` (months), `directAnswer`, `keyTakeaways[]`, `assumptions[]`, `sources[]`, `faqs[]`, `services[]`, `locations[]`, `products[]`, `industries[]`, `projects[]`, `related[]`, `cta`, `image`, `imageAlt`, `primaryKeyword`, `noindex?` |
| Category | `data/kc/categories.ts` | `slug`, `name`, `description`, `order` (the 14 in the brief) |
| Tag | derived from articles | free text, normalized to a slug |
| Person | `data/people.ts` | `id`, `name`, `role`, `bio`, `credentials[]` (each with verifiable `source`), `photo?`, `sameAs[]`, `canReview: boolean` |
| Project | `data/projects/<id>.json` | see spec 09 |
| Product | `data/products.ts` | `id`, `name`, `manufacturer`, `category` (panel/battery/inverter/generator/charger), `specSheetUrl` |
| Manufacturer | `data/manufacturers.ts` | `id`, `name`, `url`, `partnerStatus?` (only if real) |
| Industry | `data/industries.ts` | `slug`, `name` (winery, agriculture, hospitality, ...) |
| Source | inline in `sources[]` | `title`, `publisher`, `url`, `accessed` (date) |
| Service, Location | existing `data/services.ts`, `data/cities.ts` | referenced by slug |

### Article types
`guide`, `faq`, `comparison`, `buying-guide`, `cost-guide`, `case-study`, `research`, `news`, `troubleshooting`, `commentary`, `glossary`. Each type has required fields. Example: `comparison` requires a comparison table; `cost-guide` requires `sources[]` and an `assumptions[]` entry; `news` requires `published`.

### Publishing states
`draft`, then `in-review`, then `approved`, then `published`. A published article gets a `reviewDue` date (`reviewedAt` + `reviewEvery`). Only `published` builds in production. Previews build everything, with a visible "DRAFT, not reviewed" banner.

### Existing content
The 51 migrated blog posts keep their root URLs. They get optional KC fields (`category`, `type`, `tags`) so they appear in KC listings. They are not moved.

### Output
- Schema definitions plus a validator used by `lib/content.ts` at build
- Typed loaders: `getArticles()`, `getArticle(slug)`, `getPeople()`, `getProject(id)`, and so on
- `docs/features/knowledge-center/CONTENT_MODEL.md`: field reference for editors

### Edge Cases
- Unknown reference (author id, service slug, project id): build fails with file and field named
- `status: published` with no `author`: build fails
- `reviewer` set but `reviewedAt` missing: build fails (spec 03 rule)

---

## Acceptance Criteria

- [ ] A sample article of each of the 11 types validates; a broken sample fails the build with a clear message
- [ ] All cross-references are checked at build
- [ ] Drafts are excluded from the production build, sitemap, `llms.txt` and search index
- [ ] Existing 71 files still build unchanged (199 pages remain)
- [ ] `CONTENT_MODEL.md` written

---

## Open Questions

1. **URL:** new articles at `/knowledge-center/<slug>` (recommended; stable, no category in the URL) or at the root like the blog?
2. **Validation library:** add `zod` (about 60 KB dev-time only, clearer errors) or keep hand-rolled checks like `lib/content.ts` today? (Recommendation: zod.)
3. **Future CMS:** is one on the horizon (for example Sanity, Decap or TinaCMS for nontechnical staff)? If Decap or Tina (git-based), the model stays as is. If Sanity, the loaders become the swap point.
4. Should existing blog posts move into `/knowledge-center/` later (with 301s), or stay at the root for good?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
