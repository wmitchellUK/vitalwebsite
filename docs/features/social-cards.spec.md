# Feature Spec: Social cards (Open Graph images)

## Feature Name

**One paragraph description:** Every page shares with a 1200x630 card. Home, city and city x service pages get a generated branded card (logo, place, headline, phone). Migrated MDX content uses its frontmatter `image`, or the home card when it has none. All generated cards are rendered at build, not per request.

---

## Why (Business Goal)

The project is social-first. A link shared on Facebook, LinkedIn, iMessage or Slack should show the brand, the place and the phone number, not a blank box or the 459x79 logo. Prerendering keeps card requests as fast as the pages (served from cache, no render on request).

---

## What (Functional Details)

### Input
- `lib/og.tsx` `ogCard({ eyebrow, title })`, used by `app/opengraph-image.tsx`, `app/cities/[city]/opengraph-image.tsx`, `app/cities/[city]/[service]/opengraph-image.tsx`.
- `business.phone`, `public/logo.png`, `lib/fonts/league-spartan-latin-700-normal.woff`.
- MDX frontmatter `image` / `imageAlt` (`lib/images.ts` `ogImage()`, `DEFAULT_OG_IMAGE`).

### Output
- `og:image` (and Twitter fallback) on every page.
- PNG 1200x630, League Spartan Bold, brand colours: blue top bar, orange eyebrow (place), navy headline, navy footer with phone and counties.

### Edge Cases
- Unknown city or service param: the card falls back to "Sonoma, Napa & Marin" (the page itself 404s via `proxy.ts`).
- Long headlines (over 48 characters) drop from 68 px to 58 px.
- `proxy.ts` must skip `opengraph-image` / `twitter-image` paths, or they 404.
- With Cache Components, async file reads stop prerendering: read the logo and font with `readFileSync`.
- Satori reads `.ttf`, `.otf` and `.woff`, not `.woff2`.

---

## Acceptance Criteria

- [x] Build lists `/opengraph-image` as ○ and the 12 city and 36 city x service cards as ● (prerendered).
- [x] `og:image` on a city x service page resolves to a 200 `image/png`, served from cache (`x-nextjs-cache: HIT`).
- [x] Card text renders bold in League Spartan.
- [ ] Per-post generated cards for MDX content without a frontmatter image. Not built; those pages use the home card.
- [ ] Checked in the Facebook Sharing Debugger and LinkedIn Post Inspector after the first deploy.

---

## Implementation Notes

- Font: `@fontsource/league-spartan` 5.3.1, OFL, copied into `lib/fonts/` with its licence, so no network or `node_modules` read is needed at render.
- Each card route exports `generateStaticParams` with the same params as its page.

---

## Status

- [x] Spec complete
- [x] Code in progress
- [x] Code done (home, city, city x service)
- [x] Tested (local production build)
