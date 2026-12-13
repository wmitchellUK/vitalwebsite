# 02 Content Model (slim)

**One paragraph description:** Extend the existing content loader (`lib/content.ts`) and frontmatter so any article can carry KC fields: article type, category, tags, status, author, reviewer, sources, direct answer, key takeaways, assumptions, FAQs and service and location links. It also adds the first two data files the KC needs: categories and people. Everything is validated at build, so a bad file fails the build instead of shipping. It starts slim. Other entities and article types are added by the spec that first needs them.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

Every other spec reads this model: trust (03), pages (05), content (08), relationships (04), schema (06), quality checks (07). Content must be editable without touching components. The model must also map cleanly onto a git-based CMS later. Building only what the first articles use keeps the first publishable slice small.

---

## What (Functional Details)

### Where content lives (program decision)
- One collection. New KC articles go in `newsite/content/blog/<slug>.mdx` and are served at `/<slug>`, like the 51 existing posts. No `content/kc/` folder and no second loader.
- Existing posts gain KC fields when they are upgraded (spec 08). Until then, they are listed in the KC by `category` only, if one is set.

### Frontmatter: new fields on `ContentMeta`
Existing fields are kept: `title`, `description`, `slug`, `date`, `updated`, `image`, `imageAlt`, `primaryKeyword`, `author`, `reviewed`, `noindex`, `draft`, `related`, `faqs`.

| Field | Type | Notes |
|-------|------|-------|
| `articleType` | `guide \| comparison \| cost-guide \| faq` | Optional on old posts. Required when `category` is set. (Not `type`: `ContentMeta.type` is already blog/page.) |
| `category` | category slug | from `data/kc/categories.ts` |
| `tags` | string[] | free text, normalized to slugs |
| `status` | `draft \| review \| published` | Default `published` for existing files. `draft: true` still works and means `status: draft`. |
| `author` | person id | Becomes a reference to `data/people.ts` (today it is free text) |
| `reviewer` | person id | Optional. Requires `reviewed` (date). |
| `reviewEvery` | months | Default 12. Spec 03 sets defaults by category. |
| `directAnswer` | string, 40 to 60 words | Required for KC articles |
| `keyTakeaways` | string[], 3 to 5 | Required for KC articles |
| `assumptions` | string[] | Required for `cost-guide` |
| `sources` | `{ title, publisher, url, accessed }[]` | Required for `comparison` and `cost-guide` |
| `services` | service slugs | from `data/services.ts` |
| `locations` | city slugs | from `data/cities.ts` |

A "KC article" is any file with `category` set.

### Required fields by article type
- `guide`: `directAnswer`, `keyTakeaways`
- `comparison`: those plus `sources`, and at least one table in the body
- `cost-guide`: those plus `sources` and `assumptions`
- `faq`: `faqs` (3 or more)

### Data files
- `data/kc/categories.ts`: `slug`, `name`, `description`, `order`. Starts with the categories batch 1 uses. The brief's 14 are listed in a comment as the target.
- `data/people.ts`: `id`, `name`, `role`, `bio`, `credentials` (each with a `source` the owner can verify), `photo?`, `sameAs?`, `canReview`. Real people only (spec 03).

### Deferred (added by the spec that first needs them)
Products and manufacturers (spec 04), projects and industries (spec 09). Article types `buying-guide`, `case-study`, `research`, `news`, `troubleshooting`, `commentary`, `glossary` are added to `BACKLOG.md` with the first article that needs each.

### Publishing states and environments
- `draft`, then `review`, then `published`. A published article's review due date is `reviewed` (or `date`) plus `reviewEvery`.
- Production (`VERCEL_ENV === "production"`, or a local build with no `VERCEL_ENV`) builds only `published`.
- Vercel previews (`VERCEL_ENV === "preview"`) build drafts and review items too, with a visible "DRAFT, not reviewed" banner. Previews are already `noindex`.
- Drafts and review items are never in the sitemap, `llms.txt` or the search index, in any environment.
- This replaces the current `NODE_ENV === "production"` check, which is also true on previews.

### Output
- `lib/content.ts` extended: new fields parsed and validated; `getArticles({ category?, articleType? })`
- `lib/people.ts` (or the loader): `getPerson(id)`, `getPeople()`
- `npm test` (`node:test` via `tsx`): validator tests with good and bad fixtures in `newsite/test/fixtures/`
- `docs/features/knowledge-center/CONTENT_MODEL.md`: field reference for editors

### Edge Cases
- Unknown reference (author, reviewer, category, service, city): build fails, naming the file and the field
- `status: published` with `category` set and no `author`: build fails
- `reviewer` without `reviewed`, or `reviewed` in the future: build fails
- Old posts with free-text `author`: allowed until upgraded. Only KC articles must use a person id.

---

## Acceptance Criteria

- [ ] One fixture of each of the 4 types validates; a broken fixture fails with a clear message (`npm test`)
- [ ] All references are checked at build
- [ ] A draft fixture is missing from a production build, and present with a banner on a preview build
- [ ] Drafts never appear in the sitemap or `llms.txt`
- [ ] The existing 71 files build unchanged (199 pages)
- [ ] `CONTENT_MODEL.md` written

---

## Decisions (closed)

1. URL: root `/<slug>` for all articles; the KC is a hub and category layer (owner, Dec 12).
2. Existing posts stay at the root for good. There is no `/knowledge-center/<slug>` article URL.
3. Slim model; deferred entities and types as listed above (owner, Dec 12).

## Open Questions

1. **Validation library:** add `zod` (dev and build time only, clearer errors) or keep hand-rolled checks as `lib/content.ts` does today? (Recommendation: zod.)
2. **Future CMS:** is one planned so nontechnical staff can edit? A git-based CMS (Decap, TinaCMS) works with this model as is. A hosted one (Sanity) would replace the loader.

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
