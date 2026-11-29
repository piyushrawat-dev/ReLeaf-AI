# ReLeaf AI: Design

**Version:** 2.0 (describes the shipped UI)
**Companions:** [PRD.md](./PRD.md), [architecture.md](./architecture.md)

This document describes the visual language, the Home page, the five analysis screens, the motion system and the copy rules of ReLeaf AI. Section numbers are cited from code comments, so keep them stable.

---

## 1. Design Principles

Every screen follows these rules:

1. **Calculated numbers and AI text look different.** Calculated values sit on white cards with IBM Plex Mono numerals. AI text sits on a mint-tinted gradient panel with a soft green glow and an "AI-generated" badge. The Explanation screen also shows a legend: "Numbers: calculated by formulas" and "Words: written by AI".
2. **Never imply certainty.** Every metric carries a visible label such as "Estimated · Model-based", "Estimated · Approximate" or "Approximate · Low confidence". The Home example figures are labelled illustrative.
3. **End on restoration.** The flow moves from impact to the restoration plan, and the Home page ends on "plan how it grows back".
4. **Not a chatbot.** There are no chat bubbles or free-text prompts. The AI output is a structured report section.
5. **Transparency is visible by default.** Formulas, sources, assumptions and limitations have their own always-visible space. Disclaimers are never collapsed, dismissible or animated in.

---

## 2. Visual Identity

### 2.1 Tone

Environmental, scientific, calm and trustworthy: a climate research report with a living forest feel, not a startup landing page.

### 2.2 Color Palette

Tokens are CSS variables in `app/globals.css`, exposed to Tailwind v4 through `@theme inline` (for example `bg-primary`, `text-amber-ink`).

| Token | Hex | Usage |
|---|---|---|
| `primary` (forest green) | `#1B4332` | Headings, primary buttons, key figures |
| `primary-light` | `#2D6A4F` | Icons, hover states, gradient end |
| `secondary` (sage) | `#74C69D` | Accents, restoration indicators, AI panel tint, focus ring |
| `secondary-light` | `#B7E4C7` | Light accents on dark sections |
| `charcoal` | `#22262B` | Body text |
| `bg` (warm off-white) | `#FAF7F2` | Page background |
| `earth` (clay) | `#B08968` | Borders, dividers, scrollbar |
| `amber` | `#D9A441` | Borders and stripes of assumption callouts |
| `amber-bg` | `#FDF6E3` | Assumption callout background |
| `amber-ink` | `#8A6212` | Text and icons on `amber-bg` (about 5:1 contrast) |
| `danger` (muted rust) | `#B5544B` | Validation and request errors only |
| `forest-deep` / `forest-night` | `#0F2A1F` / `#081A13` | Dark Hero, pipeline, CTA and footer sections |
| `mist` / `sand` | `#EEF5EF` / `#F3ECE1` | Soft section surfaces |

Gradients: `.bg-forest-gradient` (forest-deep to primary to primary-light) for dark sections, `.text-leaf-gradient` (sage to light green) for highlighted words. Shadows: `shadow-soft`, `shadow-lift`, `shadow-glow` (the glow marks AI surfaces and primary CTAs).

Red is never used to show high impact. Magnitude is shown with numbers, icons and bar length, so the UI informs instead of alarming.

### 2.3 Typography

Loaded with `next/font/google` in `app/layout.tsx`:

| Role | Font | CSS variable | Fallback |
|---|---|---|---|
| Headings (`h1` to `h6`) | Fraunces | `--font-fraunces` | Georgia, serif |
| Body and UI | Inter | `--font-inter` | system-ui, sans-serif |
| Numbers and formulas | IBM Plex Mono (400, 500, 600) | `--font-ibm-plex-mono` | Consolas, monospace |

The `.metric-value` class applies the mono font with tabular figures to every calculated number.

### 2.4 Iconography and Illustration

- lucide-react line icons only (leaf, sprout, cloud, wind, shrub, calculator, bot, shield and similar).
- `components/Logo.tsx`: inline SVG seedling-to-tree mark that inherits text color.
- `components/home/TreeIllustration.tsx`: Hero graphic. Trunk and branches draw in (`pathLength`), canopy clusters grow, the crown sways and leaves drift. Decorative and `aria-hidden`.
- `components/restoration/GrowthTimeline.tsx`: seedling to mature tree across the restoration stages; plant size scales from 0.45 to 1 and later stages get a crown.
- `components/screen/ScreenShell.tsx`: analysis screens get a masked dot grid, blurred leaf-tinted glows and a faint line-art leaf, all `aria-hidden`.
- No maps, satellite imagery or GIS graphics anywhere (§8).

---

## 3. Information Architecture

```text
Home (/)
  └─▶ Input (/analyze) ─▶ Impact (/impact) ─▶ Restoration (/restoration) ─▶ Explanation (/explanation) ─▶ Responsible AI (/responsible-ai)
        Step 1               Step 2              Step 3                       Step 4                         Step 5
```

- **Header (`ScenarioStepper`)**: on Home it is a transparent overlay on the dark Hero that turns solid on scroll and shows a "Start analysis" button. On analysis screens it is a solid bar with the brand, a Home link, the five steps (an animated pill marks the current one, connectors show progress, labels collapse to icons on small screens) and a thin overall progress bar.
- **ScreenNav**: back and next buttons at the bottom of each analysis screen. Next is a solid forest button; back is a quiet text button.
- **Footer**: on every page. Links to all screens including Responsible AI, and the static disclaimer (§6).

---

## 4. Screens

Each analysis screen uses `ScreenShell` and a `PageHeader` with an eyebrow ("Step N of 5 · Name"), a Fraunces title and a subtitle.

### Home (`/`)

A Server Component (`app/page.tsx`) composing client sections from `components/home/`. Example figures come from `EXAMPLE_RESULT` (`lib/data/example-scenario.ts`), computed by the real engine for 500 tropical hardwood trees, 25 years, 35 cm, urban Pune, Maharashtra, and labelled as an illustrative example.

| Section | Content and motion |
|---|---|
| `Hero` | Dark forest gradient. Eyebrow "Tree-removal impact and restoration planning", h1 "Measure the impact. Plan the restoration." (second sentence in leaf gradient), summary paragraph, "Start an analysis" (to `/analyze`) and "How it works" (to `#how-it-works`), three trust points ("Transparent formulas", "Restoration-first", "Not a formal EIA"), example figures for CO₂e, planting estimate and canopy. Copy enters with a short stagger; the tree illustration draws itself in. |
| `HowItWorks` | "From a few inputs to a restoration plan in four steps": Describe the trees, Calculate the impact, Plan the restoration, Understand with AI. A vertical progress line fills as you scroll (`useScroll`). |
| `CalculationPipeline` | "Every number comes from a formula you can read": Biomass, Carbon stock (× 0.47), CO₂ equivalent (× 44/12), Sequestration loss (carbon × 0.03 × 44/12), Canopy loss, each with its formula in mono and the example value. Stages reveal in sequence. |
| `RestorationExample` | "Every analysis ends on what it takes to restore": trees removed, expected survival and trees to plant with the `500 ÷ 0.80 = 625` derivation, the static equivalence callout, and "Recovery takes years, not days" with the growth timeline. |
| `PrincipleSection` | "Clear roles for the calculator, the AI and you": three cards for "The calculator produces the numbers.", "The AI explains the numbers." (styled as an AI surface with the badge) and "The user makes the decision." |
| `AudienceSection` | "Built for the people who plan, question and care for trees": sustainability planners, NGOs, campus teams, community users; Responsible AI points (transparency, uncertainty, human oversight, privacy) linking to `/responsible-ai`; the "decision-support prototype, not an Environmental Impact Assessment" statement; SDG 15 and SDG 13 badges. |
| `FinalCTA` | "Before the first tree comes down, plan how it grows back." with "Start an analysis". Slow gradient drift and swaying leaves (CSS animation). |

`SectionHeading` gives every section the same eyebrow, h2 and intro, revealed on scroll.

### Screen 1: Input (`/analyze`)

- Title "Describe the trees proposed for removal". Two-column layout on large screens: the form, and a side panel explaining what happens next.
- `InputForm` fields: State (select of Indian states and union territories), District / location, Area type (Urban, Rural, Mixed), Number of trees, Average tree age (years), Average trunk diameter (cm), Tree type (six categories including "Unknown / Mixed").
- Validation uses the shared Zod schema: inline errors on blur and on submit, with the PRD §18 copy for the tree count and missing age or diameter. Blank numeric fields count as missing, not zero.
- Submit button "Analyze Impact" shows a loading state while `POST /api/analyze` runs. On success the result is saved and the user goes to `/impact`.
- States: a 400 shows the server message in a danger banner; a network error or 5xx shows "We could not calculate the results right now. Please check your connection and try again." with "Try again".

### Screen 2: Impact (`/impact`)

- Title "Impact Dashboard", subtitle "Estimated environmental impact of tree removal".
- Scenario chips (location, tree count, age, diameter, type).
- If the engine returned warnings: an amber block "Please verify your inputs." followed by the warnings. It never blocks.
- `MetricCard` grid (2 columns from `sm`, 1 on mobile): Trees Removed ("Input value"), Estimated Carbon Impact (tonnes carbon), Estimated CO₂ Equivalent (tonnes CO₂e), Annual Sequestration Loss (tonnes CO₂e/year). Each card has an "ⓘ" button that expands the formula with the actual factors from the report.
- Full-width canopy card in hectares, "Approximate · Low confidence", an "Approximate" badge and the PRD §11.5 disclaimer.
- `CarbonFlow`: bars for biomass, carbon stock and CO₂e that grow once in view, with all values also as text.
- "Biomass method used": equation, wood density and source from `impact.method`.
- Next: "See Restoration Plan".

### Screen 3: Restoration (`/restoration`)

- Title "Restoration Plan", subtitle "Preliminary restoration planting scenario".
- `RestorationSummaryCard`: Restoration Target ÷ Assumed Survival Rate = Initial Planting Requirement, with the derivation string (for example `500 ÷ 0.80 = 625`) always shown and labelled "survival-adjusted".
- The amber equivalence callout directly below, outside any animation (§6).
- Suggested Restoration Horizon text and the `GrowthTimeline` of the four stages (Year 0 Planting, Years 1–3 Establishment, Years 3–5 Young trees, Years 5–10+ Maturing).
- Location Considerations from the engine. For an unsupported state the PRD §18 sentence is shown once above the general items.

### Screen 4: Explanation (`/explanation`)

- Title "What This Means", subtitle "AI-generated interpretation of your calculated results", plus the numbers/words legend.
- `AIExplanationPanel` on the AI surface: headline, explanation, Key Impacts, Recommendations, and amber-titled Assumptions and Limitations lists, with a source note (for example "Demo provider (sample text, not a live AI model)", "IBM Granite", "IBM watsonx.ai (Granite)").
- States:
  - Loading: spinner, "Generating explanation..." and a skeleton.
  - Fallback: amber panel "Explanation temporarily unavailable. Your calculated results above are unaffected." with a short note, the server message and "Try again".
- Next: "Responsible AI" (quiet variant).

### Screen 5: Responsible AI (`/responsible-ai`)

- Title "Responsible AI in ReLeaf AI". Static `ResponsibleAISection` with Fairness, Transparency, Ethics, Privacy, Human Oversight and Uncertainty (PRD §21), plus the core principle. Ends with "Start New Analysis" linking to `/analyze`.

### Shared states for Screens 2 to 4 (`AnalysisGate`)

- Server render and hydration: "Loading your analysis..." status.
- No saved analysis: "No analysis yet" with a link to `/analyze`. Result screens never show example numbers.

---

## 5. Component Inventory

| Component | Used on | Notes |
|---|---|---|
| `InputForm` | `/analyze` | Controlled form, shared Zod schema, props `onSubmit`, `isLoading` |
| `MetricCard` | `/impact` | `label`, `value`, `unit`, `confidenceNote`, `formulaTooltip`, `icon`, optional `badge`, `emphasis`, `children` |
| `AssumptionBadge` | `/impact`, `/restoration`, Home | Amber pill or block (`variant="block"`), always visible |
| `RestorationSummaryCard` | `/restoration` | Target, survival, requirement, derivation, callout, horizon, timeline, considerations |
| `GrowthTimeline` | `/restoration`, Home | Stages prop, responsive grid |
| `CarbonFlow` | `/impact` | Biomass, carbon, CO₂e bars with text values |
| `AIExplanationPanel` | `/explanation` | `explanation`, `isLoading`, `error`, `source`, `onRetry` |
| `ResponsibleAISection` | `/responsible-ai` | Static content |
| `AnalysisGate` | `/impact`, `/restoration`, `/explanation` | Loading, empty, content (render prop) |
| `ScreenShell`, `ScreenNav` | Analysis screens | Page shell and back/next navigation |
| `ScenarioStepper` | Global header | Home and analysis variants |
| `Footer` | Global | Links and the static disclaimer |
| `Reveal`, `RevealGroup`, `RevealItem`, `AnimatedNumber`, `PageHeader` | Everywhere | Motion primitives (§7) |

---

## 6. Interaction, State and Copy Rules

1. **Calculation never waits on AI.** Impact and Restoration render from the saved result. The Explanation request starts only when the Explanation screen opens.
2. **One saved analysis.** The latest result lives in `sessionStorage` and survives a reload. Returning to `/analyze` shows an empty form; a new submission replaces the saved analysis and its explanation.
3. **Errors use `danger` only for input and request errors.** AI failures use amber, because the results are still valid.
4. **Unusual inputs warn, never block.** Plausibility warnings appear on the Impact screen after calculation. Only values outside the hard schema limits are rejected.
5. **Disclaimers are static UI text, never AI output.** The AI is also told not to overclaim, but the UI copy is the guarantee. Exact copy:
   - Canopy (Impact screen, PRD §11.5): "Canopy impact is an approximate model estimate and may vary significantly with species, crown shape, age, and site conditions."
   - Equivalence (Restoration screen and Home example, amber block): "This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed."
   - Footer (every page): "This tool is a decision-support prototype, not an Environmental Impact Assessment." and "All figures are estimates."
   - Unsupported location (PRD §18): "Location-specific recommendations are unavailable for this input."
   - AI fallback: "Explanation temporarily unavailable. Your calculated results above are unaffected."
6. **Disclaimers are not animated.** They render outside reveal wrappers so they are visible from first paint and without JavaScript.

---

## 7. Motion and Accessibility

### Motion system (`components/motion/`)

| Primitive | Behaviour |
|---|---|
| `Reveal` | Fade and rise when scrolled into view, optional delay, `immediate` to play on mount |
| `RevealGroup` / `RevealItem` | Parent that staggers its children |
| `AnimatedNumber` | Counts up to a calculated value once in view; screen readers get the final value from a visually hidden copy and the animated digits are `aria-hidden` |
| `PageHeader` | Short staggered entrance for the eyebrow, title and subtitle |

Rules:

- Motion is short and purposeful: entrances, scroll progress, gentle ambient sway. Nothing loops in front of content.
- Every primitive checks `useReducedMotion()`. Under `prefers-reduced-motion: reduce` content snaps to its final state, numbers show their final value, and the HowItWorks line is fully drawn.
- `app/globals.css` also cuts all CSS animation and transition durations to near zero under reduced motion, which stops the ambient keyframes (`leaf-sway`, `float-slow`, `gradient-drift`, `pulse-ring`).
- Hydration: the server cannot know the motion preference, so it renders the hidden start state and the client switches after mount; both renders produce the same markup.
- Without JavaScript, a `<noscript>` style in `app/layout.tsx` shows all reveal content in its final state.

### Accessibility

- Color is never the only signal: labels, icons and text accompany every state.
- Amber text uses `amber-ink` on `amber-bg` for WCAG AA contrast; captions on white use at least 65% charcoal.
- Visible focus ring: 2 px `secondary` outline with offset.
- Metric cards read in order: label, value, unit, confidence note. Formula buttons use `aria-expanded` and `aria-controls`.
- Loading and fallback panels use `role="status"`; form errors are tied to their fields.
- One `h1` per page; decorative graphics are `aria-hidden`; charts have full text equivalents.

---

## 8. Out of Scope

Per PRD §5: no maps or GIS views, no satellite imagery, no species picker with taxonomic data, no chat interface, no accounts. These belong to future levels (PRD §22) and are not stubbed into the current UI.
