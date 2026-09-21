# ReLeaf AI — Design Document

**Version:** 1.0
**Companion to:** PRD.md v1.0
**Purpose:** UX, UI, and interaction design reference for implementation in Google Antigravity.

---

## 1. Design Principles

These come directly from the PRD's core product principle and Responsible AI requirements — every screen must obey them:

1. **Numbers ≠ AI text.** Calculated values (deterministic) and AI-generated explanations must be visually distinct at all times (different card styling, explicit labeling of source).
2. **Never imply certainty.** Every impact/restoration number is prefixed or labeled "Estimated" / "Approximate." No screen may present a number as exact or guaranteed.
3. **Restoration, not just damage.** The UI flow always moves the user from "impact" toward "restoration plan" — never ends on a purely negative note.
4. **Not a chatbot.** Avoid generic chat-bubble UI. This is a decision-support **report/dashboard** tool with an AI-generated explanation section, not a conversational assistant skin.
5. **Transparency is a first-class UI element**, not a footnote — assumptions/limitations get dedicated, always-visible space, not a collapsed accordion buried at the bottom.

---

## 2. Visual Identity

### 2.1 Tone
Environmental, scientific, modern, professional, minimal, trustworthy (per PRD §17.1). Think "climate research dashboard," not "eco-startup landing page."

### 2.2 Color Palette

| Role | Color | Hex (suggested) | Usage |
|---|---|---|---|
| Primary — Forest Green | Deep green | `#1B4332` | Headers, primary buttons, key metrics |
| Secondary — Natural Light Green | Sage/mint | `#74C69D` | Accents, positive/restoration indicators |
| Base — Deep Charcoal | Near-black | `#22262B` | Body text, icons |
| Background — Warm Off-White | Cream white | `#FAF7F2` | Page background |
| Earth Accent | Warm tan/clay | `#B08968` | Secondary accents, borders, dividers |
| Alert — Amber | Muted amber | `#D9A441` | Assumption/limitation callouts, warnings |
| Danger — Muted Rust | Desaturated red | `#B5544B` | Validation errors only (never for impact severity — avoid alarmism) |

Do not use bright red for "high impact" results — this biases users toward alarm rather than understanding. Use deep charcoal + iconography (e.g., a filled vs. outlined leaf icon) to indicate magnitude instead.

### 2.3 Typography

- **Headings:** A modern serif or humanist sans (e.g., "Fraunces" or "Source Serif 4" for headings gives a scientific-report feel; fallback "Georgia").
- **Body/UI:** Clean sans-serif (e.g., "Inter" or "IBM Plex Sans" — IBM Plex ties in nicely given IBM SkillsBuild collaboration).
- **Data/numbers:** Tabular figures, monospace-adjacent (e.g., "IBM Plex Mono" for metric values) to reinforce "this is calculated data, not prose."

### 2.4 Iconography
Line-style icons (not filled/glyph-heavy). Leaf, droplet, cloud, sprout, seedling-to-tree progression motif for restoration horizon.

---

## 3. Information Architecture

```
Landing / Input  →  Impact Dashboard  →  Restoration Plan  →  AI Explanation  →  Responsible AI
      (Screen 1)        (Screen 2)           (Screen 3)          (Screen 4)         (Screen 5)
```

Linear flow with persistent top nav/stepper so users can jump back (e.g., to change inputs and re-run a scenario per US-7.6). Screen 5 (Responsible AI) is also accessible from a persistent footer link on every screen, not just at the end.

---

## 4. Screen-by-Screen Design

### Screen 1 — Landing / Input

**Layout:** Centered single-column form, generous whitespace, hero tagline at top.

```
┌─────────────────────────────────────────┐
│              🌳 ReLeaf AI                 │
│   Measure the impact. Plan the restoration.│
│                                            │
│  ── Location ──────────────────────────  │
│  State*         [dropdown/input]          │
│  District/Location* [text input]          │
│  Area Type       [Urban / Rural / Mixed]  │
│                                            │
│  ── Tree Information ──────────────────  │
│  Number of trees*     [number input]      │
│  Average tree age*    [number, years]     │
│  Average trunk diameter* [number, cm]     │
│  Tree type/category   [dropdown]          │
│                                            │
│         [ Analyze Impact → ]              │
└─────────────────────────────────────────┘
```

**Component notes:**
- Fields marked `*` map directly to FR-01 validation rules. Inline validation on blur, not just on submit.
- Tree type dropdown should include an explicit "Unknown / Mixed" option — this must not block submission (Level 1 must degrade gracefully per Scenario 5 in PRD).
- "Analyze Impact" button disabled until required fields are valid; show inline error text (not modal) per Section 18 error copy exactly as specified in the PRD (reuse those exact strings — they were deliberately worded to avoid overclaiming).

### Screen 2 — Impact Dashboard

**Layout:** Card grid (2 columns desktop / 1 column mobile), each card = one indicator.

```
┌───────────────┐ ┌───────────────┐
│ Trees Removed │ │ Est. Carbon    │
│     500       │ │ Impact         │
│               │ │  X tCO₂e       │
└───────────────┘ └───────────────┘
┌───────────────┐ ┌───────────────┐
│ Est. CO₂e     │ │ Annual         │
│               │ │ Sequestration  │
│               │ │ Loss           │
└───────────────┘ └───────────────┘
┌───────────────────────────────────┐
│ Estimated Canopy Impact            │
│ "Canopy impact is an approximate   │
│  model estimate and may vary..."   │
└───────────────────────────────────┘
```

**Component notes:**
- Every card carries a small "ⓘ" info affordance that expands to show the calculation formula and assumption used (ties to FR-02's "traceable" requirement) — this is the transparency mechanism at the data level.
- Card header uses the monospace numeral treatment; card subtitle ("Estimated", "Model-based") always present in the Alert-amber color, smaller type, directly under the number — never omitted, never removed on hover.
- Canopy card always renders the disclaimer text from PRD §11.5 verbatim if canopy confidence is low.
- CTA at bottom: "See Restoration Plan →" (primary green button) — reinforces principle #3.

### Screen 3 — Restoration Plan

```
┌─────────────────────────────────────────┐
│  Restoration Target        500 trees     │
│  Assumed Survival Rate     80%           │
│  ─────────────────────────────────────  │
│  Initial Planting Requirement            │
│         625 trees                        │
│  (500 ÷ 0.80 — survival-adjusted)         │
│                                            │
│  Suggested Restoration Horizon            │
│  "3–5 years, monitored" (example)         │
│                                            │
│  Location Considerations                  │
│  • Urban context — water availability...  │
│  • Consider locally appropriate species...│
└─────────────────────────────────────────┘
```

**Component notes:**
- The "625 trees" figure must always show its derivation inline (formula shown, not hidden) — non-negotiable per PRD's transparency and equivalence-warning requirements.
- Directly below the planting requirement, a persistent, non-dismissible callout (amber background):
  > "This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed."
- Location Considerations section renders only what the AI/location layer actually knows; if location is unsupported, show the exact fallback string from PRD §18 ("Location-specific recommendations are unavailable for this input.").

### Screen 4 — AI Explanation

```
┌─────────────────────────────────────────┐
│  🤖 What This Means                       │
│  [AI-generated impact_summary.explanation]│
│                                            │
│  Key Impacts                              │
│  • [key_impacts[0]]                       │
│  • [key_impacts[1]]                       │
│                                            │
│  Recommendations                          │
│  • [recommendations[]]                    │
└─────────────────────────────────────────┘
```

**Component notes:**
- This screen is styled *visibly differently* from Screens 2–3 (e.g., a subtly tinted background panel, a small "AI-generated" badge in the corner) — reinforces principle #1: numbers vs. AI text must never blur together.
- If the AI response is loading, show a skeleton loader with the label "Generating explanation..." — never block the numeric dashboard behind this; Screens 2–3 must render instantly from the deterministic calc layer regardless of AI-layer latency/failure.
- If the AI call fails: show cards 2–3 as normal, and here show "Explanation temporarily unavailable — your calculated results above are unaffected." (Never let an LLM failure invalidate the numeric report — this is an architectural requirement, see architecture.md §5.)

### Screen 5 — Responsible AI

Static/mostly-static informational screen, always reachable via footer link.

```
┌─────────────────────────────────────────┐
│  Responsible AI in ReLeaf AI              │
│                                            │
│  Fairness      [short paragraph]          │
│  Transparency  [short paragraph]          │
│  Ethics        [short paragraph]          │
│  Privacy       [short paragraph]          │
│  Human Oversight [short paragraph]        │
│  Uncertainty   [short paragraph]          │
└─────────────────────────────────────────┘
```

Content sourced directly from PRD §21 (Responsible AI Requirements). This screen doubles as internship-deliverable evidence (PRD §21 / Section 8 of the guideline doc) — keep copy submission-ready.

---

## 5. Component Inventory (for Antigravity implementation)

| Component | Used on | Notes |
|---|---|---|
| `InputForm` | Screen 1 | Controlled form, client-side validation matching FR-01 |
| `MetricCard` | Screen 2 | Props: `label`, `value`, `unit`, `confidenceNote`, `formulaTooltip` |
| `AssumptionBadge` | Screens 2–3 | Reusable amber pill/callout, always visible, never a dismissible toast |
| `RestorationSummaryCard` | Screen 3 | Shows target, survival rate, computed requirement + derivation string |
| `AIExplanationPanel` | Screen 4 | Renders structured JSON from PRD §16 schema; has loading/error states |
| `ResponsibleAISection` | Screen 5 | Static content component |
| `ScenarioStepper` | Global | Persistent nav across the 5 screens, allows back-navigation without losing entered data |
| `Footer` | Global | Contains "Responsible AI" and disclaimer link ("This tool is a decision-support prototype, not an EIA") |

---

## 6. Interaction & State Rules

1. **No destructive back-navigation.** Going from Screen 3 back to Screen 1 keeps prior inputs populated (supports US-7.6 scenario comparison).
2. **Calculation layer never waits on AI.** Screens 2 and 3 must be fully rendered before the AI call for Screen 4 even begins (see architecture.md for the enforced separation).
3. **All disclaimers are static content, not AI output.** Wording like "does not mean ecologically equivalent" must be hardcoded in the UI layer, never left to the LLM to phrase — the LLM is instructed to include this too (belt-and-suspenders), but the UI copy is the guaranteed backstop.
4. **Extreme value flagging (Section 18):** if inputs are unusually high/low, show a non-blocking inline warning ("This is a large number of trees — please double-check your entry") before allowing submission, not after.

---

## 7. Accessibility Notes

- Color is never the sole indicator of magnitude (pair with icon/text label — see §2.2).
- All amber/rust callouts must meet WCAG AA contrast against the off-white background.
- Metric cards must be screen-reader parseable in order: label → value → unit → confidence note.

---

## 8. Out of Scope for Design (v1.0)

Per PRD §5 (Non-Goals): no maps/GIS visualizations, no satellite imagery overlays, no species-picker UI with real taxonomic data. These are Level 3+ (Future Scope) and should not be stubbed into the current screens — keep the MVP UI honest about what it doesn't do.
