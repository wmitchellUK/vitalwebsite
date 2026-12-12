# CLAUDE.md — Vital Energy Solar Rebuild

## Project Context

Rebuilding www.vitalenergysolar.com from WordPress (Divi + plugins) to Next.js with:
- **SSG + ISR** for fast, pre-built pages
- **Templating** to generate 300+ pages (cities × services matrix)
- **AI-friendly schema** (FAQ, structured data for ChatGPT/Gemini)
- **Social-first** (OpenGraph cards, mobile layout)

Goal: 3x lead volume, 80+ PageSpeed score, faster than Casey's alternatives.

**Timeline:** Multi-week project, staged delivery. MVP (home + 10 cities) in 2 weeks.

---

## Token Efficiency Rules

**This project is long and spans multiple sessions. To avoid wasting tokens:**

### 1. Use CODEBASE_INDEX.md, Not File Rereads

Before reading a file, check `docs/CODEBASE_INDEX.md` for:
- File paths and what's exported
- Function signatures
- Dependencies

**Don't:** Read the same file twice. Reference the index instead.

**Do:** Update the index each session with new exports/files.

### 2. Read Specs, Not Clarifications

Feature specs are in `docs/features/*.spec.md`. Each spec locks:
- What to build (input/output)
- Why (business goal)
- Acceptance criteria (how to test)

**Don't:** Ask questions about requirements mid-build. That should've been in the spec.

**Do:** Build to spec. If spec is wrong, that's a session-end conversation (update spec, start next session fresh).

### 3. Handoff When Stopping Mid-Feature

If you stop before a feature is done:
- Write `HANDOFF.md` (what's done, what's next, blockers, next-session checklist)
- Commit partial code
- Next session reads HANDOFF.md and resumes from there

**Don't:** End session without a handoff. Next session loses context.

**Do:** 30-second handoff = 2K tokens saved next session.

### 4. Commit Specs + Index to Git

- `docs/CODEBASE_INDEX.md` — updated per session
- `docs/features/*.spec.md` — specs for each feature
- `docs/ARCHITECTURE.md` — high-level design

These are reference docs, not code. Keep them in git so they're always available.

---

## How to Start a Session

1. **Read HANDOFF.md** if one exists (30 seconds, full context)
2. **Read the relevant .spec.md** for the feature you're building (1-2 minutes)
3. **Reference CODEBASE_INDEX.md** for imports/paths (don't re-read files)
4. **Build to spec** — no questions, no scope creep

---

## How to End a Session

**If you completed a feature:**
- Commit code
- Update `docs/CODEBASE_INDEX.md` with new exports/files
- No handoff needed (feature is done)

**If you stopped mid-feature:**
- Write `docs/HANDOFF.md` using the template
- Commit partial code
- Note: Next session reads HANDOFF.md and resumes

---

## Project Structure

```
vitalwebsite/
├── docs/                           # Specs, architecture, handoffs
│   ├── CODEBASE_INDEX.md          # Function index (read this, not files)
│   ├── ARCHITECTURE.md            # Design overview
│   ├── templates/                 # Markdown templates
│   │   ├── SPEC_TEMPLATE.md
│   │   └── HANDOFF_TEMPLATE.md
│   └── features/                  # Feature specs
│       ├── ssg-isr-strategy.spec.md
│       ├── city-service-templating.spec.md
│       ├── schema-generation.spec.md
│       ├── homepage.spec.md
│       ├── contact-form.spec.md
│       └── social-cards.spec.md
│
├── CLAUDE.md                       # This file (project rules)
├── HANDOFF.md                      # Current session handoff (if paused mid-feature)
│
├── lib/                            # Data models, schema, utilities
├── pages/                          # Next.js routes
├── components/                     # React components
├── public/                         # Static assets
└── next.config.js
```

---

## Feature Checklist

**Complex features** (detailed specs):
- [ ] SSG + ISR strategy — `docs/features/ssg-isr-strategy.spec.md`
- [ ] City/service templating — `docs/features/city-service-templating.spec.md`
- [ ] Schema generation — `docs/features/schema-generation.spec.md`

**Simple features** (brief specs):
- [ ] Homepage — `docs/features/homepage.spec.md`
- [ ] Contact form — `docs/features/contact-form.spec.md`
- [ ] Social cards — `docs/features/social-cards.spec.md`

---

## Key Decisions

- **Rendering:** SSG for content, ISR for updates, SSR for forms only
- **Data:** Config-driven (cities, services in JSON/TS, not CMS)
- **Schema:** Per-page structured data (LocalBusiness, FAQ, Service)
- **Performance:** PageSpeed 80+, LCP < 2.5s, fully cached pages ~100-200ms
- **AI-friendly:** FAQ sections, clean HTML, consistent metadata

---

## References

- Plan: `/Users/will/.claude/plans/how-can-i-be-swift-thacker.md`
- WordPress export: `/Users/will/dev/git/vitalwebsite/site/vitalenergysolar.com/` (~85 pages)
- Comparison dashboard: See handoff when built
