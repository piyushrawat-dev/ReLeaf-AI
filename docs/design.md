# ReLeaf AI: Design

**Version:** 5.0 (calm, animated report: the flat light visuals of 4.0 with short, purposeful motion)
**Companions:** [PRD.md](./PRD.md), [architecture.md](./architecture.md)

This document describes the visual language, the Home page, the five analysis screens, motion and the copy rules of ReLeaf AI. Section numbers are cited from code comments, so keep them stable.

---

## 1. Design Principles

Every screen follows these rules:

1. **Calculated numbers and AI text look different.** Calculated values sit on white bordered cards with IBM Plex Mono numerals. AI text sits on a solid mint panel (`bg-mist`) with a 4px `secondary` left border and a text "AI-generated" badge. The panel is a flat surface with no effects (§2.5). The Explanation screen also shows a legend: "Numbers: calculated by formulas" and "Words: written by AI".
2. **Never imply certainty.** Every metric carries a visible label such as "Estimated · Model-based", "Estimated · Approximate" or "Approximate · Low confidence". The Home example figures are labelled as a worked example.
3. **End on restoration.** The flow moves from impact to the restoration plan.
4. **Not a chatbot.** There are no chat bubbles or free-text prompts. The AI output is a structured report section.
5. **Transparency is visible by default.** Formulas, sources, assumptions and limitations have their own always-visible space. Disclaimers are never collapsed, dismissible or animated in.

---

## 2. Visual Identity

### 2.1 Tone

A technical report or public-sector tool: plain, factual and calm. The site is not a landing page. Copy uses short, specific sentences in sentence case, with no marketing words, no emoji, no exclamation marks and no em dashes.

### 2.2 Color Palette

Tokens are CSS variables in `app/globals.css`, exposed to Tailwind v4 through `@theme inline` (for example `bg-primary`, `text-amber-ink`). There is one light theme.

| Token | Hex | Usage |
|---|---|---|
| `primary` (forest green) | `#1B4332` | Primary buttons, links, the logo, headings and small accents |
| `primary-light` | `#2D6A4F` | Hover state of primary buttons |
| `secondary` (sage) | `#74C69D` | AI panel left border, focus ring, legend swatches |
| `secondary-light` | `#B7E4C7` | Light tints |
| `charcoal` | `#22262B` | Body text; at 10-20% opacity for borders |
| `bg` (warm off-white) | `#FAF7F2` | Page background |
| `earth` (clay) | `#B08968` | Occasional dividers |
| `amber` | `#D9A441` | Borders of assumption and disclaimer blocks |
| `amber-bg` | `#FDF6E3` | Assumption and disclaimer block background |
| `amber-ink` | `#8A6212` | Text and icons on `amber-bg` (about 5:1 contrast) |
| `danger` (muted rust) | `#B5544B` | Validation and request errors only |
| `mist` / `sand` | `#EEF5EF` / `#F3ECE1` | AI panel surface / quiet section surface |

Surfaces are white cards with a 1px `charcoal/10` border and `rounded-lg` at most. The only shadow token is `shadow-soft`, a 1px hairline. Spacing follows the 8px Tailwind scale.

Red is never used to show high impact. Magnitude is shown with numbers and text, so the UI informs instead of alarming.

### 2.3 Typography

Loaded with `next/font/google` in `app/layout.tsx`:

| Role | Font | CSS variable | Fallback |
|---|---|---|---|
| Headings (`h1`, `h2`) | Fraunces | `--font-fraunces` | Georgia, serif |
| Body, UI and `h3` sub-headings | Inter | `--font-inter` | system-ui, sans-serif |
| Numbers and formulas | IBM Plex Mono (400, 500, 600) | `--font-ibm-plex-mono` | Consolas, monospace |

Sizes stay moderate: the Home `h1` is `text-4xl` (`text-5xl` from `lg`), screen titles about `text-3xl`, section `h2` `text-2xl` to `text-3xl`. Small sub-headings inside panels use Inter semibold (`font-body`). Headings are sentence case. The `.metric-value` class applies the mono font with tabular figures to every calculated number.

### 2.4 Iconography and Illustration

- lucide-react line icons only, and only where an icon carries meaning: warning and info in callouts, the arrow in primary and navigation buttons, the formula toggle and external links. Cards and list items have no decorative icon badges.
- `components/Logo.tsx`: inline SVG mark that inherits text color. In the header it draws itself once on first load (§7); in the footer it is static.
- `components/restoration/PlantingGrid.tsx`: dot grid for a planting requirement (green dots replace the trees removed, amber dots cover expected losses). `plantingGridScale` in `planting-grid.ts` picks one dot per 1, 2, 5, 10, 20, 50... trees so at most 150 dots render. The grid is `aria-hidden` and its legend gives the same numbers as text. With `animated` the dots fill in staggered rows (Home and `/restoration`).
- `components/restoration/GrowthTimeline.tsx`: ordered list of the restoration stages with round markers on a solid vertical line that grows from stage to stage.
- `components/impact/CarbonFlow.tsx`: ordered list of three steps from biomass to carbon to CO₂ equivalent, joined by solid connector lines.
- `components/analyze/ScenarioPreview.tsx`: small flat tree glyphs (one per several trees, at most 60) picturing the tree count typed on `/analyze`.
- No maps, satellite imagery or GIS graphics anywhere (§8).

### 2.5 Avoid

Motion is allowed only as listed in §7. These visual effects stay banned everywhere in the UI:

- gradients of any kind (backgrounds, text, borders, or masks used as visual gradients)
- glassmorphism, backdrop blur and semi-transparent bars
- glows, blurred blobs and glow box-shadows; `shadow-soft` is the only shadow
- grain or noise textures and dot-grid decorative backgrounds
- particles, canvas effects and fireflies
- conic, animated or rotating borders, shimmer, travelling glow dots and pulsing rings
- highlighted or gradient-coloured words in headings
- dark "forest night" sections and a huge footer wordmark (one flat solid forest-green band is allowed for the closing call to action on Home, with AA-contrast text)
- marquee bands, parallax, pointer tilt, magnetic buttons and spotlight cards
- smooth-scroll libraries and scroll hijacking, scroll progress bars, typewriter AI text
- small uppercase eyebrow labels above headings
- emoji, exclamation marks, marketing copy (unlock, empower, seamless, revolutionize, cutting-edge, harness, journey) and em dashes

---

## 3. Information Architecture

```text
Home (/)
  └─▶ Input (/analyze) ─▶ Impact (/impact) ─▶ Restoration (/restoration) ─▶ Explanation (/explanation) ─▶ Responsible AI (/responsible-ai)
        Step 1               Step 2              Step 3                       Step 4                         Step 5
```

- **Header (`ScenarioStepper`)**: one header on every route, Home included. A sticky solid white bar with a 1px bottom border (the `shadow-soft` hairline appears once the page scrolls; no blur, no transparency), the logo on the left and the numbered five-step nav on the right. The current step has `aria-current="step"`, a filled number and a bold underlined label, so colour is not the only signal. "Step N of 5" is spelled out as text. On small screens only the current step keeps its label; the others collapse to their numbers.
- **ScreenNav**: back and next buttons at the bottom of each analysis screen, above a 1px top border. Next is a solid primary button (or a bordered button with `nextVariant="quiet"`); back is a bordered button. The step position is shown only in the header.
- **Page changes** use a short opacity-only cross-fade (about 200ms) through React `<ViewTransition>` in `app/template.tsx`. The header and footer do not fade. Browsers without the View Transitions API, and users with reduced motion, get an instant swap.
- **Footer**: on every page. Links to all screens including Responsible AI, and the static disclaimer (§6).

---

## 4. Screens

Each analysis screen uses `ScreenShell` (the `<main>` landmark with padding and a max width) and `PageHeader`: a Fraunces title (the page's only `h1`) and a one-paragraph description. There is no eyebrow and no step label above the title. On load the title fades up (one short fade, not the word rise) and the description follows.

### Home (`/`)

A Server Component (`app/page.tsx`) composing sections from `components/home/`. Static text stays server-rendered; only the animated parts are small client components (§7). Example figures come from `EXAMPLE_RESULT` (`lib/data/example-scenario.ts`), computed by the real engine for 500 tropical hardwood trees, 25 years, 35 cm, urban Pune, Maharashtra, and from `lib/calculations/constants.ts`. No figure is typed by hand.

| Section | Content and motion |
|---|---|
| `Intro` | h1 "Estimate the impact of tree removal and plan the restoration" (word rise on load), a short paragraph, "Start an analysis" (primary, to `/analyze`) and "How it works" (bordered, to `#how-it-works`) fading up after the heading, then three short facts with icons that stagger in. The right column holds `WorkedExample`. |
| `WorkedExample` | h2 "Worked example": the scenario sentence and a definition list of stored carbon, CO₂ equivalent, annual sequestration lost, canopy area and saplings to plant with the `500 ÷ 0.80 = 625` derivation. The list fades up and each figure counts up to its exact value. The amber equivalence block and the caption are static. |
| `HowItWorks` | h2 "How it works" (word rise) and four steps (describe the trees, calculate the impact, plan the restoration, read the explanation). From `lg` the steps scroll past on the left while a sticky flat white product window on the right cross-fades between four mock screens (form, impact figures, planting equation with a mini grid, AI panel on mint with the "AI-generated" badge); the active step gets a filled number and a solid left border, and a solid line beside the numbers steps to the active step with a short eased transition (it marks the step, it does not scrub with scroll). Below `lg` the steps stack with each mock under its step, nothing sticky. Under reduced motion every step and mock is shown, unpinned; the pinned or stacked choice is CSS (`motion-safe:lg:`), so there is no layout swap after hydration. The form mock's button uses the real label "Analyze Impact". |
| `RestorationExample` | h2 "From trees removed to saplings planted" (word rise), a sentence with the numbers, the `PlantingEquation` (terms appear in sequence, the result counts up), the amber equivalence block (static) and an animated `PlantingGrid` whose dots fill in staggered rows. |
| `CalculationMethod` | h2 "Calculation method" (word rise), the `MethodChain` for the worked example (biomass, carbon, CO₂ equivalent, annual sequestration; nodes reveal in sequence and solid connector lines draw), then a table of Quantity, Formula and Source built from `lib/calculations/constants.ts` whose rows stagger in, and the restoration horizon sentence. Below `md` the chain and the table rows stack. |
| `Limitations` | h2 "Limitations and responsible use" (word rise): four bullets that stagger in, the intended users and SDG 13 and 15, a link to `/responsible-ai` and the privacy sentence. |
| `ClosingCTA` | The single closing call to action on a flat solid `bg-primary` band: a white h2 (word rise), secondary-light text, a white "Start an analysis" button and a flat SVG `Seedling` whose stem draws and leaves open once in view. |

### Screen 1: Input (`/analyze`)

- Title "Describe the trees proposed for removal". Two columns on large screens: the form on the left; on the right the `ScenarioPreview` card above a plain "What happens next" list and a privacy note. Both stack on mobile, and the right column fades up after the title.
- `ScenarioPreview` is a flat white card that updates as the user types: location, tree count as a number and as a grid of small tree glyphs (new glyphs fade and scale in, removed ones fade out), area type, tree type, age and diameter, with "Not set" placeholders. It never calculates anything; the note says nothing is calculated until "Analyze Impact" is pressed. It has no live region, so typing is not announced.
- `InputForm` is one white bordered panel. A helper row holds "Fill example scenario", which pre-fills the PRD demo scenario (Uttarakhand, Dehradun, urban, 500 trees, 25 years, 35 cm, tropical hardwood) and announces itself in a polite live region. It does not submit; the user still presses "Analyze Impact".
- Fields are grouped in two fieldsets, Location and Trees, with sentence-case labels above the inputs: State (select of Indian states and union territories), District / location, Area type (Urban, Rural, Mixed as a segmented radio group with roving tabindex), Number of trees, Average tree age (years), Average trunk diameter (cm), Tree type (six categories including "Unknown / Mixed").
- Validation uses the shared Zod schema: inline errors on blur and on submit, tied to their field with `aria-describedby`, with the PRD §18 copy for the tree count and missing age or diameter. Blank numeric fields count as missing, not zero.
- The submit button "Analyze Impact" shows "Calculating..." and a CSS spinner while `POST /api/analyze` runs, and a `role="status"` message appears under the form. Over the form, `CalculatingPanel` shows a white bordered card on a light veil (no dark backdrop, no blur): "Calculating your estimates" and the six pipeline stages (Biomass, Carbon, CO₂e, Sequestration, Canopy, Restoration). The active stage is highlighted, completed stages are checked and a solid progress line grows, on a timer. The stage list is `aria-hidden` and the panel adds no second live region. It never delays navigation: on success the result is saved and the user goes to `/impact` as soon as the response arrives. Under reduced motion the stages are listed without stepping.
- States: a 400 shows the server message in a danger banner; a network error or 5xx shows "We could not calculate the results right now. Please check your connection and try again." with "Try again".

### Screen 2: Impact (`/impact`)

- Title "Impact dashboard", with a one-paragraph description.
- A one-line scenario sentence (location, area type, tree type, age and diameter).
- If the engine returned warnings: an amber block "Please verify your inputs." followed by the warnings. It never blocks.
- `MetricCard` grid (2 columns from `sm`, 1 on mobile): Trees removed ("Input value"), Estimated carbon impact (tonnes carbon), Estimated CO₂ equivalent (tonnes CO₂e), Annual sequestration loss (tonnes CO₂e/year). The cards stagger in and each value counts up to its exact final value (the server HTML and screen-reader text always hold the final value). A formula button (`aria-expanded`) opens the formula panel, which fades in with a small downward shift (opacity and transform only), using the actual factors from the report.
- Full-width canopy card in hectares, "Approximate · Low confidence", an "Approximate" badge and the `CANOPY_DISCLAIMER` text. The card is outside every reveal wrapper so the disclaimer is visible on first paint; only its figure counts up. The scenario line and the warnings block are static too.
- `CarbonFlow`: an ordered list of three steps (above-ground biomass, carbon stock, CO₂ equivalent), each with its step text (for example "Biomass × 0.47") and tonnes as text, using the carbon fraction from the report. Once in view each solid connector line draws, then the step fades up and its value counts up.
- "Biomass method used": equation, wood density and source from `impact.method`, fading up in view.
- Next: "See restoration plan".

### Screen 3: Restoration (`/restoration`)

- Title "Restoration plan", with a one-paragraph description.
- `RestorationSummaryCard`: the initial planting requirement as the key figure (counts up), a definition list of restoration target, assumed survival rate and the derivation string (for example `500 ÷ 0.80 = 625`, labelled survival-adjusted, static), and below them the `PlantingEquation` whose terms appear in sequence before the result counts up.
- The amber equivalence block directly below, static and outside every motion wrapper (§6).
- `PlantingGrid` (`animated`) with its text legend (for example "1 dot = 5 trees"); the dots fill in staggered rows.
- The suggested restoration horizon text and the `GrowthTimeline` of the four stages (Year 0 Planting, Years 1–3 Establishment, Years 3–5 Young trees, Years 5–10+ Maturing) as an ordered list. In view each marker appears, its text fades up and the line segment to the next marker draws (`scaleY` from the top); the last marker is filled.
- Location considerations from the engine as a bullet list. For an unsupported state the PRD §18 sentence is shown once above the general items.

### Screen 4: Explanation (`/explanation`)

- Title "What this means", with a one-paragraph description, and the static legend "Numbers: calculated by formulas" / "Words: written by AI" with small colour swatches.
- `AIExplanationPanel` on the AI surface (§1 rule 1) with the "AI-generated" badge. Content: headline (`h2`), explanation, Key impacts, Recommendations, and Assumptions and Limitations as plain lists, with a source note (for example "Demo provider (sample text, not a live AI model)" or "Amazon Bedrock"). Text arrives whole: when the explanation loads its sections fade up in sequence inside the panel, while the mint surface stays put. No typewriter, shimmer or glow.
- States:
  - Loading: "Generating explanation..." with a CSS spinner in a `role="status"` panel.
  - Fallback: amber panel "Explanation temporarily unavailable. Your calculated results above are unaffected." with a short note, the server message and "Try again". Static, no entrance animation.
- The legend never animates.
- Next: "Responsible AI" (bordered variant).

### Screen 5: Responsible AI (`/responsible-ai`)

- Title "Responsible AI in ReLeaf AI". `ResponsibleAISection` is a plain document: the PRD §21 intro, an h2 "Core product principle" with a three-row list (calculator, AI, user), then one h2 and paragraph each for Fairness, Transparency, Ethics, Privacy, Human oversight and Uncertainty (PRD §21 text unchanged). The three principle rows stagger in on load and each principle section fades up as it scrolls into view. ScreenNav: "Back to explanation" and "Start a new analysis".

### Shared states for Screens 2 to 4 (`AnalysisGate`)

- Server render and hydration: "Loading your analysis..." status with a CSS spinner.
- No saved analysis: "No analysis yet" with a link to `/analyze`. Result screens never show example numbers.

---

## 5. Component Inventory

| Component | Used on | Notes |
|---|---|---|
| `InputForm` | `/analyze` | Controlled form, shared Zod schema, props `onSubmit`, `isLoading`, `onValuesChange` (live preview only); "Fill example scenario" (`DEMO_FORM_VALUES`) |
| `CalculatingPanel` | `/analyze` | Light panel over the form while the request runs; `PIPELINE_STAGES` stepped on a timer, stage list `aria-hidden` |
| `ScenarioPreview` | `/analyze` | Flat card mirroring the form values; `previewCount` helper, at most 60 tree glyphs |
| `MetricCard` | `/impact` | `label`, `value`, `unit`, `confidenceNote`, `formulaTooltip`, optional `badge`, `emphasis`, `children`; numeric values count up (`AnimatedNumber`, `en-IN`, up to 3 decimals); animated formula expand |
| `AssumptionBadge` | `/impact`, `/restoration`, Home | Amber pill or block (`variant="block"`), always visible |
| `RestorationSummaryCard` | `/restoration` | Requirement (count-up), target, survival, derivation, `PlantingEquation`, equivalence block, animated grid, horizon, timeline, considerations |
| `GrowthTimeline` | `/restoration` | Stages prop, ordered list with markers and a line that grows stage by stage |
| `CarbonFlow` | `/impact` | Ordered list of biomass, carbon, CO₂e steps with drawn connectors and count-ups |
| `AIExplanationPanel`, `AIBadge` | `/explanation` | `explanation`, `isLoading`, `error`, `source`, `onRetry`; mint panel with left border and text badge; sections fade up in sequence |
| `ResponsibleAISection` | `/responsible-ai` | Fixed copy, Server Component with scroll reveals |
| `AnalysisGate` | `/impact`, `/restoration`, `/explanation` | Loading, empty, content (render prop) |
| `ScreenShell`, `PageHeader`, `ScreenNav` | Analysis screens | Page shell; title and description that fade up (`title`, `description`, `aside`); back/next navigation with the hover lift |
| `Intro`, `WorkedExample`, `RestorationExample`, `CalculationMethod`, `Limitations`, `ClosingCTA` | Home | Server Components with small animated client parts |
| `HowItWorks`, `MethodChain`, `Seedling` | Home | Client components (sticky product window, drawn chain, growing seedling) |
| `PlantingEquation`, `PlantingGrid` (`animated` or static), `PlantingDots` | Home, `/restoration` | Equation term by term with count-up; dot grid filling in staggered rows |
| `ScenarioStepper` | Global header | One header for every route |
| `Footer` | Global | Links and the static disclaimer |
| `Logo` | Header, footer | SVG mark, props `className`, `showWordmark`, `animated` (one-time CSS draw, header only) |
| `Reveal`, `RevealGroup`, `RevealItem`, `SplitText`, `AnimatedNumber`, `usePrefersReducedMotion` | Home and analysis screens | `components/motion/`: reduced-motion-aware primitives built on `motion/react` (§7) |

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
6. **Disclaimers are not animated.** They are part of the server-rendered HTML, so they are visible from first paint and without JavaScript.

---

## 7. Motion and Accessibility

### Motion

The site reads like a calm report that moves where motion explains something. Animation uses `motion` (`motion/react`) for JavaScript-driven entrances and plain CSS for the logo, hover states and page changes.

Allowed motion:

1. Word-by-word rise for the Home `h1` and the Home section `h2`s only (`SplitText`), with no highlighted words. Analysis screen titles use a single short fade-up.
2. Scroll reveals: a fade and small rise, staggered for lists and cards (`Reveal`, `RevealGroup`, `RevealItem`), on Home sections and analysis screen content.
3. Count-up of calculated numbers (`AnimatedNumber`, about 0.9s) on the Home worked example and the Impact and Restoration key figures. It ends on the exact value formatted by the same `en-IN` rule the static UI uses.
4. The header logo draws its stroke once on first load (CSS, flat solid colour).
5. A sticky "How it works" section on Home: on desktop a flat white product window that changes content per step as the four steps scroll past (cross-fade); on mobile a plain stacked list.
6. The restoration equation `500 ÷ 0.80 = 625` with its terms appearing in sequence and the result counting up, and the planting dot grid filling in staggered rows, on Home and `/restoration`.
7. A growing timeline on `/restoration`: the vertical line draws as it scrolls into view and the stage markers appear in sequence.
8. The biomass, carbon and CO₂e flow on `/impact`: the three steps reveal in sequence and the solid connector lines draw. No travelling dot, no glow.
9. A light white calculating panel over the `/analyze` form while `POST /api/analyze` runs, stepping through the real pipeline stage names. It never delays navigation.
10. A live scenario preview beside the `/analyze` form: a small flat panel showing the tree count as a tree-glyph preview and the selected location and tree type as the user types.
11. A short opacity-only page cross-fade between routes (§3).
12. A seedling-growing closing call to action on Home: a flat SVG stem and leaves draw once in view.

Hover: buttons and cards may lift 1-2px with a border or colour change (`.lift`, CSS, 200ms or less). Spinners for in-flight requests stay CSS. In-page anchor links use the browser's native `scroll-behavior: smooth` when the user has no reduced-motion preference.

Timing rules:

- Animate only `transform` and `opacity` (plus SVG `pathLength` and `scaleY` for drawn lines), so nothing causes layout shift or jank.
- Rises are at most 24px. Easing is ease-out, about 0.4-0.7s, with 0.06-0.08s staggers.
- Every entrance plays once (`whileInView` with `viewport.once`). Nothing loops.

Content rules:

- Required disclaimers (§6.5) are plain server markup. They are never placed inside a `Reveal`, `SplitText`, count-up or any other motion wrapper, and are visible on first paint.
- Without JavaScript all content is visible: motion entrances are server-rendered in their start state (inline `opacity:0`), and a `<noscript>` style in `app/layout.tsx` shows that state as final. Count-ups render their final value in the server HTML and in their screen-reader text.
- AI content stays on the flat mint panel with the "AI-generated" badge and arrives whole.

Reduced motion: under `prefers-reduced-motion: reduce`, every primitive renders its final state with no animation (motion's `useReducedMotion`, or `usePrefersReducedMotion` for components that change markup), count-ups show the final value, and `app/globals.css` turns off the logo draw, the hover lift, the page cross-fade and smooth scrolling, and cuts all other CSS transition and animation durations to near zero.

Left out on purpose: Lenis smooth scrolling (scroll hijacking feels unnatural on projector trackpads and fights native anchors), a facts marquee (moving text competes with the speaker), pointer-tilt cards and magnetic buttons (playful, no information), a pointer-leaning tree and scroll parallax (decorative), a scroll progress bar and typewriter AI text.

### Accessibility

- Color is never the only signal: labels and text accompany every state, and the current step in the header is also bold and underlined.
- Amber text uses `amber-ink` on `amber-bg` for WCAG AA contrast; captions on white use at least 65% charcoal.
- Visible focus ring: 2px `secondary` outline with offset.
- Metric cards read in order: label, value, unit, confidence note. Formula buttons use `aria-expanded` and `aria-controls`.
- Loading and fallback panels use `role="status"`; form errors are tied to their fields with `aria-describedby`. "Fill example scenario" announces itself through a polite live region.
- One `h1` per page; decorative graphics (the planting grid, legend swatches) are `aria-hidden` and have full text equivalents.
- Layouts are designed for 1366-1440px laptops and projectors first and must not overflow horizontally at 360-390px.

---

## 8. Out of Scope

Per PRD §5: no maps or GIS views, no satellite imagery, no species picker with taxonomic data, no chat interface, no accounts. These belong to future levels (PRD §22) and are not stubbed into the current UI.
