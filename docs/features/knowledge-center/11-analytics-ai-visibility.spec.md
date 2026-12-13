# 11 Analytics and AI Visibility

**One paragraph description:** Analytics so the site can measure organic traffic per article, engagement, leads from content, AI referral traffic and freshness. Plus a separate, repeatable process for tracking AI mentions and citations against a fixed set of customer questions. No analytics exist today. No results are invented.

**Status: DRAFT.** Open questions at the bottom.

---

## Why (Business Goal)

It proves whether the KC grows leads and shows which topics to do next. AI visibility changes by model, location, query and time, so it is tracked as dated samples, not as one score.

---

## What (Functional Details)

### Web analytics
- One tool (open question), loaded so it does not hurt LCP. Respect the 80+ PageSpeed goal.
- Events: `cta_view`, `cta_click` (cta_id, article), `lead_submit` (intent, article, first_landing), `toc_click`, `scroll_75`, `outbound_source_click`
- AI referral classification: referrer host or `utm_source` in {chatgpt.com, chat.openai.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai, ...}. The list lives in `data/ai-referrers.ts`, and leads get an `ai_referral` flag.

### Search data
- Google Search Console and Bing Webmaster Tools are verified at cutover. Monthly export to `content/seo/gsc/<yyyy-mm>.csv` (manual, or the API later).
- A report script joins the export with the content model: clicks, impressions, CTR and non-branded queries per article.

### AI visibility monitoring
- `data/ai-visibility/questions.json`: 20 to 40 representative customer questions (from spec 08)
- `content/seo/ai-visibility/<date>.json` records: question, platform, model or version if shown, location, date, `mentioned` (bool), `cited` (urls), `recommended` (bool), notes. Collected manually at first; an automated collector is a later spec.
- Mentions and citations are tracked separately from referral traffic.

### Freshness
`kc:review-due` (spec 03) feeds a freshness table in the monthly report.

---

## Acceptance Criteria

- [ ] Analytics loads only when `VERCEL_ENV === "production"`; Lighthouse Performance on home does not drop more than 2 points
- [ ] Events fire on a preview with debug on
- [ ] AI referrer classification covered by `npm test`
- [ ] Questions file and the empty log format exist; a README explains how to collect a sample
- [ ] No fabricated numbers in any report or doc

---

## Open Questions

1. Analytics tool: Vercel Web Analytics (simple; Hobby limits; Pro needed for commercial use anyway), GA4 (free, heavier, needs a consent review), or Plausible (paid, light, no cookies)? (Recommendation: Vercel Analytics, or Plausible if GA4 isn't required.)
2. Does Vital have Google Search Console or GA access today on the old site? The history is worth keeping.
3. Who collects the AI visibility samples, and how often (monthly)?

---

## Status

- [ ] Spec complete
- [ ] Code in progress
- [ ] Code done
- [ ] Tested
