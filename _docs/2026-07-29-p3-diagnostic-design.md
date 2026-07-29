# P3 — Diagnostic-led site · Design Spec

**Date:** 2026-07-29
**Branch:** `p3-diagnostic` (cut from `sales-redesign` = P2)
**Source:** `WT_CompanyPlaybook_Jul26.pdf` (16 slides)
**Goal:** complete, consistent P3 site merged to `main`. Nothing has ever shipped to production.

---

## 1. Decisions locked

| # | Decision | Consequence |
|---|---|---|
| 1 | Ship the whole of P3 to `main` | No half-migrated state is acceptable at merge. No page may reference a retired pillar. |
| 2 | Accelerate is retired | `accelerate.html` deleted. Its Insights compass must be salvaged first (see §4). |
| 3 | `info@worktales.com` site-wide | `connect@` removed from `talent.html` and anywhere else it appears. |
| 4 | Build order: **foundation first** | Palette + new components → `diagnose.html` → nav ripple → `index.html` last. |
| 5 | RAG palette is additive tokens | Brand tokens unchanged. Revert = 4 hex values in one file. |

Verified against the deck, not assumed:

- The 100-Day program appears on **zero** of 16 slides. Deliver (slide 12) is exactly three
  programs: Sales Effectiveness, Sales Excellence, Leadership Excellence.
- Slide 15 states phases are "sequenced to findings, not sold separately" — structurally
  incompatible with a fixed 100-day package.
- Slide 16 lists `info@worktales.com` only.

---

## 2. Target site map

| File | Action | Notes |
|---|---|---|
| `index.html` | Rework | New hero, problem framing, 3 pillar cards. Built **last**, from finished pillar pages. |
| `diagnose.html` | **Add** | Flagship. Sales Excellence Diagnostic™. No precedent on the site. |
| `develop.html` | **Add** | Currently a 14-line redirect stub → real page. Absorbs Hire content as "Talent Acquisition". |
| `deliver.html` | Rename + rework | From `train.html`. 3 renamed programs + Insights 6-stage framework. |
| `aboutus.html` | Light text | New founder quote + "Who we are" framing (slide 2). |
| `talent.html` | Nav/footer + email | Otherwise unchanged. |
| `webinars.html` | Nav/footer only | Otherwise unchanged. |
| `hire.html` | **Delete** | Content moves into `develop.html` near-verbatim. |
| `accelerate.html` | **Delete** | Salvage compass markup first. |
| `attract.html` | **Delete** | Redirect stub, no longer needed. |
| `train.html` | **Delete** | Superseded by `deliver.html`. |

Net: 2 added, 4 removed, 1 renamed, 1 reworked, 3 touched.

### Nav

Nav and footer are hand-duplicated in every page. After P3 there are 7 pages carrying them.
Every pillar rename is a 7-file edit — done **once**, in a single pass, not per page.

```
For Businesses ▾   Diagnose · Develop · Deliver
For Salespeople ▾  Join Talent Pool · Webinars
About
```

Dropdown descriptions (`.dropdown-item .desc`) need rewriting for the three new pillars.

---

## 3. Palette extension

Four additive tokens in `homepage.css`. **No existing brand token changes.**

```css
:root {
  /* existing brand — unchanged */
  --primary: #000000;
  --secondary: #4A1114;
  --accent: #EF5023;
  --accent-light: #B3C9C6;

  /* new — diagnostic scoring only */
  --rag-red:     #E5484D;
  --rag-amber:   #FFB020;
  --rag-green:   #30A46C;
  --rag-green-2: #46C08B;  /* 5th segment of the 0–4 maturity scale */
}
```

**Why amber diverges from the deck.** The deck's amber is `#F1592A`; brand accent is `#EF5023`
— effectively the same colour. The sample scorecard is 7 amber rows out of 9, so on a black
background 78% of the chart would read as "branded" rather than "caution". Amber shifts to
true yellow (hue 40° vs orange's 14°) to separate them. Red and green stay where the deck put
them.

**Constraints:**

- No hardcoded hex in scorecard markup. Every RAG colour goes through a token — this is what
  makes the palette one-file revertible.
- RED / AMB / GRN text labels are **required**, not decorative. Colour alone fails for
  colourblind readers and does not survive a palette revert.

**Open:** scorecard block background. Deck places it on light grey `#EFEFEF`; the site is
black-on-black. Decide at build time (§4, component 1).

---

## 4. Components

### New (4)

| Component | Spec |
|---|---|
| `.scorecard` | 9 rows grouped into 3 dimensions (Perf. 2 / Proc. 4 / Peop. 3). Each row: label, horizontal score bar (0–4 scale, filled to score, RAG-coloured), numeric score, RAG text label. Header carries overall badge ("Overall: 1.9/4 — Amber"). Most complex item in the project to date. |
| `.framework-3p` | Table/grid: dimension × what it measures × executive question × assessment areas with per-area criteria counts. 3 rows. Must degrade to stacked cards on mobile — 4 columns of prose will not fit. |
| `.maturity-scale` | 5 contiguous segments, 0–4, each with level number, name, and one-line definition. Colours: red, `--accent`, amber, green, green-2. |
| `.rag-bands` | 3 contiguous segments: 0.0–1.4 red, 1.5–2.9 amber, 3.0–4.0 green, each with band label and one-line meaning. |

### Reused (7)

| Deck content | Existing component |
|---|---|
| 8-source evidence flow | `.flowsteps` |
| Six-indicator grid | `.principles-grid` / `.waw-four` |
| 90 / 9 / 3 stat block | `.hero-meta` |
| Insights 6-stage sales cycle (2×3) | `.acc-phase` cards |
| 3-phase "one commercial system" band | `.pillar-grid` |
| Talent Acquisition 4-step + 4 stat cards | `.wtway` + `.hire-card` (verbatim from `hire.html`) |
| Two-column advanced program lists | `.adv-grid` |

### Salvage before deletion

`accelerate.html` is the only page carrying the Insights colour-energies compass markup
(`.compass`, `.compass-hub`, `.energy-quad`, `.energy-traits`) and the `.acc-timeline` /
`.acc-phase` usage. The CSS lives in `homepage.css` and survives, but the **markup does not**.
Port both to `deliver.html` before `accelerate.html` is deleted.

---

## 5. Copy

16 deck slides → web copy.

- **Net-new writing:** `diagnose.html`, `develop.html` (non-Talent-Acquisition sections),
  `index.html` hero + problem framing.
- **Restructure, ~50% carry-over:** `deliver.html` from `train.html`.
- **Near-verbatim carry-over:** Hire copy → Develop's Talent Acquisition section.

House rules that apply (from existing site conventions): no em-dashes, "For Businesses" not
"For Organizations", alt text describes the image, no meta descriptions.

No invented content. Any gap between deck and page gets a `TODO` marker and a question to the
client, not filler.

---

## 6. Build order

Foundation first. Rationale: the Scorecard is the hardest component and the only thing that can
force a palette change. Solve it before it is load-bearing. `index.html` is written from
finished pillar pages rather than from the deck, so it cannot advertise something the pages do
not deliver.

1. **Tokens + components.** Add the 4 RAG tokens. Build the 4 new components in isolation
   against real deck data. Resolve the scorecard-background question here.
2. **`diagnose.html`.** Assemble from step 1 plus reused components. Flagship page.
3. **`develop.html`.** Salvage Hire content, add Strategy Development and Sales Governance Design.
4. **`deliver.html`.** Rename from `train.html`, salvage compass and `.acc-phase` markup from
   `accelerate.html`, rename 3 programs, add Insights 6-stage framework.
5. **Ripple pass.** Single sweep: nav + footer across all 7 pages, `info@` everywhere, delete
   `hire.html` / `train.html` / `accelerate.html` / `attract.html`, fix every internal link.
6. **`index.html`.** Hero, problem framing, 3 pillar cards.
7. **Verify + merge.** See §7.

---

## 7. Verification

Before any completion claim:

1. `grep -rn 'accelerate\|attract\|hire\.html\|train\.html' *.html` returns nothing.
2. `grep -rn 'connect@' *.html` returns nothing.
3. Every page's nav shows Diagnose / Develop / Deliver and every dropdown link resolves.
4. Mobile/responsive check on `diagnose.html` specifically — the 3P matrix and scorecard are the
   two components most likely to break narrow. Per project convention, verify before calling any
   UI change done.
5. Scorecard readable with colour removed (labels carry the meaning).

---

## 8. Open items

1. **Scorecard background** — light block matching the deck, or dark on `--surface`. Decided at
   step 1.
2. Nothing else. Both questions the earlier change record flagged as blocking are resolved
   against the deck (§1).
