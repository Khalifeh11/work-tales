# Worktales — Project Change Record (P1 → P3)

High-level record of what was built, removed, and reworked across three company-profile
iterations. All figures below are taken from git history and file diffs, not estimates.

**Source profiles**

| | Document | Positioning | Pillars |
|---|---|---|---|
| **P1** | `_docs/WT_CompanyProfile.pdf` | Broad workforce / HR firm. *"The real risk in business is not strategy. It is people decisions."* | Hire / Build / Connect |
| **P2** | `_docs/WT Company Profile - Sales (1).pdf` | Sales-exclusive. *"The real risk to growth is not strategy. It is sales talent and performance."* | Attract / Develop / Accelerate → renamed **Hire / Train / Accelerate** mid-build |
| **P3** | `WT_CompanyPlaybook_Jul26.pdf` | Diagnostic-led system. *"Most organizations don't have a strategy problem. They have a sales execution problem."* | Diagnose / Develop / Deliver |

**Branches:** P1 = `redesign-v1` · P2 = `sales-redesign` · neither merged to `main`.

---

## P1 · Broad workforce positioning

**May 20 – Jun 12**

### Pages

| Action | Files |
|---|---|
| **Removed (5)** | `aboutus.html` (304 ln), `article.html` (322), `insights.html` (219), `talent.html` (185), plus old `style.css` (5,918) + `script.js` (646) |
| **Added (3)** | `recruitment.html` (393), `training.html` (374), `culture-leadership.html` (399) |
| **Rebuilt (1)** | `index.html` — 750 lines changed |
| **New foundation** | `homepage.css` (1,734), `homepage.js` (97) |

This was **not a greenfield build**. An entire prior site was deleted and replaced:
7,896 deletions against 8,465 insertions. The old 5,918-line stylesheet was discarded
and a new design system written from scratch.

### Design / figures built

- Hero "constellation" with orbit rings + animated stage-cards
- Interactive **Why Lebanon** hex cluster over a map graphic
- **Insights Discovery colour wheel** — built twice (data-driven SVG, then rewritten as a
  pure-CSS compass)
- Pillar cards with icons, outcomes band (editorial number treatment), two-pane contact
  card, RecruitCRM scheduler embed
- Nav split into For Organizations / For Individuals dropdowns with description slots
- ~130 CSS components, full type scale + design token set

### Text

Full copy pass across 4 pages from the profile. Homepage rewritten twice (hero tightened,
Why Lebanon section cut).

---

## P2 · Sales-only repositioning

**Jun 17 – Jul 1**

### Pages

| Action | Files |
|---|---|
| **Removed (3)** | `recruitment.html` (393), `training.html` (374), `culture-leadership.html` (399) — **all three P1 pages deleted** |
| **Added (6)** | `hire.html` (310), `train.html` (375), `accelerate.html` (459), `aboutus.html` (505), `talent.html` (328), `webinars.html` (387) |
| **Added (2, stubs)** | `attract.html`, `develop.html` — redirect shims created purely by the client's mid-build pillar rename |
| **Reworked (1)** | `index.html` — 155 added / 142 removed |
| **Reworked** | `homepage.css` — **1,453 lines changed**; stylesheet grew 1,734 → 2,683 |

Every page P1 produced was deleted in P2. Only `index.html` and the stylesheet carried
forward, and both were heavily rewritten. `aboutus.html` and `talent.html` were
re-created after having been deleted in P1.

### Design / figures

- **23 P1 components retired** — Why Lebanon map + hex list, manifesto block, focus-area
  grid, format cards, "Why Build with Worktales" grid
- **~95 new components built**, including:
  - `.acc-timeline` — 3-phase timeline with markers and badges
  - `.wtway` — process rail with animated comet
  - `.flowsteps` — numbered process flow
  - `.welcome` — founder portrait / quote block
  - `.faq` — accordion
  - `.principles` — values grid
  - `.waw-ring` — feature rings
  - `.video-grid` + `.roles-embed` — webinar library and iframe slot
- Hero orbit reworked; pillar cards redesigned + 4th stat added; audience-pivot "chapter"
  styling
- Insights wheel **moved** Train → Accelerate (kept, re-homed)
- New asset: `session-web.jpg`

### Text

Full rewrite across 6 pages. Plus client-driven passes *after* the pages were built:

- Pillar rename site-wide (Attract → Hire, Develop → Train)
- "For Organizations" → "For Businesses"
- Em-dash purge site-wide
- Hire page argument restructured twice

**P2 was larger than P1** — fewer raw insertions, but denser bespoke components, and it
discarded 100% of P1's page output.

---

## P3 · Diagnostic-led system *(planned)*

### Pages

| Action | File | Notes |
|---|---|---|
| **Add** | `diagnose.html` | Flagship. Sales Excellence Diagnostic™. No precedent on the site |
| **Add** | `develop.html` | Currently a 14-line redirect stub → becomes a real page |
| **Rework → rename** | `train.html` → `deliver.html` | 3 programs renamed, new Insights 6-stage framework |
| **Remove** | `accelerate.html` (459 ln) | 100-Day program absent from P3 — **full write-off, built Jun 26** |
| **Remove as pillar** | `hire.html` (310 ln) | Content survives, folds into Develop as "Talent Acquisition"; page retires |
| **Retire stub** | `attract.html` | No longer needed |
| **Rework** | `index.html` | Hero, positioning line, 3 pillar cards, problem framing |
| **Nav / footer only** | `talent.html`, `webinars.html` | Nav + footer blocks are duplicated per page |
| **Light text** | `aboutus.html` | New founder quote + "Who we are" framing from the deck |

**Net: 2 pages added, 2 removed, 1 renamed + rewritten, 1 reworked, 3 touched.**

### Design / figures to build

| Figure | Build |
|---|---|
| Sample **Scorecard** — 9 rows, score bars, RAG labels, overall badge | **New — most complex item in the project to date** |
| **3P framework matrix** — dimension × what it measures × executive question × assessment areas with criteria counts | **New** |
| **0–4 maturity scale** — 5-segment colour bar | **New** |
| **RAG band bar** — 3-segment red / amber / green | **New** |
| 8-source evidence collection flow | Reuse `.flowsteps` |
| Six-indicator grid with icons | Reuse `.principles-grid` |
| 90 / 9 / 3 stat block | Reuse hero-meta pattern |
| Insights 6-stage sales cycle (2×3) | Reuse `.acc-phase` cards |
| 3-phase "one commercial system" band | Reuse `.pillar-grid` |
| Talent Acquisition 4-step + 4 stat cards | Reuse from `hire.html` verbatim |
| Two-column advanced program lists | Reuse |

> **Design-system flag:** the RAG system introduces **red and green** — colours outside the
> existing orange / maroon / sage palette. This is a palette extension, not just a new page.

### Text

16 deck slides → web copy. Homepage hero and problem framing fully new. Diagnose and
Develop are net-new writing; Deliver is a restructure with ~50% carry-over; Hire copy
carries over near-verbatim into its new home.

### Open questions blocking accurate scope

1. Is the 100-Day Accelerate program **retired**, or merely absent from this deck?
2. `talent.html` uses `connect@worktales.com`; the deck lists only `info@worktales.com`.
   Which stands?

---

## Summary

| | P1 | P2 | P3 (planned) |
|---|---|---|---|
| Pages removed | 5 (+ old CSS/JS) | 3 | 2 (+1 stub) |
| Pages added | 3 | 6 (+2 stubs) | 2 |
| Pages reworked | 1 | 1 | 2 |
| CSS churn | 1,734 new (5,918 discarded) | 1,453 changed | ~400–600 est. |
| Net-new components | ~130 | ~95 (23 retired) | ~4 new (+7 reused) |
| Prior work discarded | Entire previous site | 100% of P1's pages | Accelerate page; Hire demoted |

**The pattern:** each profile has discarded most of the previous one's page output. P1
replaced a whole site, P2 deleted all three P1 pages, P3 retires Accelerate and demotes
Hire. P3 is the **first iteration where the majority of prior work survives** — because the
design system has finally stabilised.

**Status note:** neither `redesign-v1` nor `sales-redesign` is merged to `main`. Two
completed rebuilds, nothing shipped to production.
