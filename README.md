# ReLeaf AI

**Measure the impact. Plan the restoration.**

ReLeaf AI is a decision-support web app for planners, NGOs, campus teams and community users. You describe a group of trees proposed for removal. ReLeaf AI estimates the stored carbon, CO₂ equivalent, lost annual sequestration and canopy area, turns the result into a survival-adjusted restoration planting plan, and then uses an AI model to explain the numbers in plain language.

It supports **SDG 15 (Life on Land)** and **SDG 13 (Climate Action)**. It is a prototype for awareness and early planning. It is **not** an Environmental Impact Assessment (EIA), a forestry survey or a regulatory tool.

> The calculator produces the numbers. The AI explains the numbers. The user makes the decision.

## Contents

- [Features](#features)
- [Routes](#routes)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Calculation model](#calculation-model)
- [API](#api)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Responsible AI](#responsible-ai)
- [Limitations](#limitations)
- [Tech stack](#tech-stack)
- [Further documentation](#further-documentation)

## Features

- **Home page** in a calm, animated report style: a short introduction, a worked example computed by the real engine whose figures count up, a sticky "How it works" product window, the animated planting equation and dot grid, the calculation method with sources, and the limitations.
- **Input form** with client-side validation using the same Zod schema as the server, a live scenario preview that mirrors the values as you type, and a calculating panel that steps through the pipeline stages while the request runs.
- **Deterministic calculation engine** (`lib/calculations/`): biomass, carbon, CO₂e, annual sequestration loss and canopy area, using published allometric equations where available. Every coefficient lives in one file with its source.
- **Impact dashboard** with count-up metric cards, expandable formula panels, the biomass method used, a biomass to carbon to CO₂e chain whose connectors draw step by step, and soft "please verify" warnings for unusual inputs.
- **Restoration plan**: restoration target, survival assumption, initial planting requirement with its derivation (for example `500 ÷ 0.80 = 625`) shown term by term, a planting dot grid that fills in row by row, a growing multi-year timeline and location considerations.
- **AI explanation** from a pluggable provider (offline mock or Amazon Bedrock models through the Converse API). The AI output is validated against a schema, retried once if malformed, and replaced with a static fallback on any failure. The calculated results never depend on the AI.
- **Responsible AI page** covering fairness, transparency, ethics, privacy, human oversight and uncertainty.
- **No database, no accounts.** The latest analysis is kept in the browser's `sessionStorage` only.
- **Purposeful motion** with `motion` (`motion/react`): short, eased entrances that play once, in a flat light style with no gradients or glows. Reduced-motion users get the final state, all content is visible without JavaScript, and required disclaimers never animate. Smooth-scroll libraries are deliberately not used. See [design.md §7](./docs/design.md#7-motion-and-accessibility).

## Routes

| Route | Screen | What it shows |
|---|---|---|
| `/` | Home | Introduction, worked example (Pune, 500 trees) computed by the real engine, how it works, calculation method, limitations |
| `/analyze` | Step 1: Input | Location and tree form; submits to `POST /api/analyze` |
| `/impact` | Step 2: Impact | Metric cards, formulas, carbon chart, canopy disclaimer, input warnings |
| `/restoration` | Step 3: Restoration | Planting requirement, derivation, equivalence disclaimer, timeline, location considerations |
| `/explanation` | Step 4: Explanation | AI-generated explanation from `POST /api/explain`, with loading and fallback states |
| `/responsible-ai` | Step 5: Responsible AI | Responsible AI content (fixed copy) |
| `POST /api/analyze` | API | Deterministic calculation |
| `POST /api/explain` | API | AI explanation of the deterministic result |

`/impact`, `/restoration` and `/explanation` read the analysis saved by `/analyze`. Without one, they show a "No analysis yet" message with a link to `/analyze`.

## Quick start

Requirements: Node.js 20.9 or newer (developed on Node 22) and npm.

```bash
git clone https://github.com/piyushrawat-dev/ReLeaf-AI.git
cd ReLeaf-AI
npm ci
cp .env.example .env.local   # AI_PROVIDER=mock works offline with no keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm start
```

## Environment variables

Set these in `.env.local` (see `.env.example`). Never commit real keys. All variables are read on the server only.

| Variable | Values | mock | bedrock |
|---|---|---|---|
| `AI_PROVIDER` | `mock` or `bedrock`. Unset or empty means `mock`. | `mock` | `bedrock` |
| `AWS_REGION` | AWS region, for example `us-east-1` (`AWS_DEFAULT_REGION` is used when unset) | not used | **required** |
| `AI_MODEL_ID` | Bedrock model ID, inference profile ID or ARN | not used | optional, default `amazon.nova-lite-v1:0` |
| AWS credentials | standard AWS credential chain: `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_SESSION_TOKEN`, `AWS_PROFILE`, or an attached IAM role | not used | **required** |

Provider details:

- **mock**: deterministic, offline explanation built from the calculated numbers. Use it for demos and tests.
- **bedrock**: sends a [Converse](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html) request with `@aws-sdk/client-bedrock-runtime` (system prompt, one user message with the JSON payload, `maxTokens: 1200`, `temperature: 0.2`). Any Converse-capable model works, for example Amazon Nova (`amazon.nova-lite-v1:0`, `us.amazon.nova-lite-v1:0`) or Anthropic Claude (`anthropic.claude-3-5-haiku-20241022-v1:0`). The model must be available to your account in `AWS_REGION`, and cross-region inference profiles (IDs starting with `us.`, `eu.` or `apac.`) are required for some models.
- **IAM permission**: Converse is authorized by `bedrock:InvokeModel`. Grant it on the foundation model ARN (for example `arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-lite-v1:0`) and, when you use an inference profile, on the profile ARN and the foundation model ARN in every region the profile routes to.
- Every Bedrock request has a 15 second timeout and the SDK client is created with `maxAttempts: 1`, so the only retry is the one in `lib/ai/explain.ts`. The worst case before fallback is about 30 seconds; the route sets `maxDuration = 60` and the browser gives up after 55 seconds. Credentials are resolved by the AWS SDK and are never read, logged or returned by app code. A missing required variable, an HTTP error, a timeout, malformed output or an unknown `AI_PROVIDER` value all produce the static fallback explanation. The calculated results are unaffected.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Next.js development server on port 3000 |
| `npm run build` | Production build (also type-checks the app and tests) |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint (`eslint-config-next`) |
| `npm test` | Run the Vitest unit tests once (`vitest run`) |

## Calculation model

All coefficients are defined in [`lib/calculations/constants.ts`](./lib/calculations/constants.ts). Values marked "ReLeaf planning assumption" are simplified choices for comparing scenarios, not measured values. `D` is the average trunk diameter at breast height in cm and `ρ` is wood density in g/cm³.

### Biomass per tree (above-ground, kg)

| Tree type | Equation | Wood density ρ | Source |
|---|---|---|---|
| Tropical hardwood | `ρ × exp(-1.499 + 2.148 ln D + 0.207 (ln D)² - 0.0281 (ln D)³)` | 0.65 (planning assumption) | Chave et al. 2005, Oecologia 145:87-99 (moist forest, no height) |
| Tropical softwood | same as above | 0.45 (planning assumption) | Chave et al. 2005 |
| Unknown / mixed | same as above | 0.57 (mean for tropical Asia, Reyes et al. 1992, USDA Forest Service Gen. Tech. Rep. SO-88) | Chave et al. 2005 |
| Temperate hardwood | `exp(-2.48 + 2.4835 ln D)` (mixed hardwood group) | built into the coefficients | Jenkins et al. 2003, Forest Science 49(1):12-35 |
| Temperate softwood | `exp(-2.5356 + 2.4349 ln D)` (pine group) | built into the coefficients | Jenkins et al. 2003 |
| Mangrove | `0.251 × ρ × D^2.46` | 0.70 (planning assumption) | Komiyama et al. 2005, Journal of Tropical Ecology 21:471-477 |

Species-level wood densities should come from the Global Wood Density Database (Zanne et al. 2009); the app uses one value per broad category.

### Impact chain

| Metric | Formula | Coefficient | Source |
|---|---|---|---|
| Total biomass | biomass per tree × tree count | | |
| Carbon stock | biomass × carbon fraction | 0.47 | IPCC 2006 Guidelines, Vol. 4 (AFOLU), Ch. 4, Table 4.3 default |
| CO₂ equivalent | carbon × 44 / 12 | 44/12 | Molecular mass ratio of CO₂ to C |
| Annual sequestration loss | carbon stock × 0.03 per year, reported in t C/yr and t CO₂e/yr | 0.03 | ReLeaf planning assumption (not universally applicable) |
| Canopy loss | tree count × π × (CD / 2)², with crown diameter CD (m) = 0.6 + 0.2 × D | 0.6, 0.2 | ReLeaf planning assumption, no overlap correction, always low confidence |

Calculations chain on unrounded values. Outputs are rounded at the end: kg to whole numbers, tonnes and hectares to 2 decimals, m² to 1 decimal.

### Restoration

| Item | Rule | Value |
|---|---|---|
| Restoration target | equal to the number of trees removed | |
| Expected survival rate | ReLeaf planning assumption | 0.80 |
| Initial planting requirement | `Math.ceil(target / survival - 1e-9)`, so any fraction rounds **up** to the next whole tree (101 trees: 101 ÷ 0.80 = 126.25, plant 127). The 1e-9 tolerance stops floating-point noise such as `500 / 0.8 = 625.0000000000001` from adding a phantom tree. | 500 trees: 625 |
| Restoration horizon | text: "approximately 5–10 years" of restoration and monitoring | planning assumption, not a guaranteed recovery period |

The planting number is a planning estimate. It does not mean the saplings are ecologically equivalent to the mature trees removed, and the UI says so on every screen that shows it.

### Input validation and warnings

- Hard limits (request rejected with HTTP 400): tree count is a whole number from 1 to 100,000; age is 0 to 500 years; diameter is above 0 and at most 500 cm; state, district, area type and tree type are required. State and district are trimmed, must not be blank and are at most 100 characters.
- Soft warnings (shown on the Impact screen, never blocking): more than 10,000 trees, diameter below 5 cm or above 200 cm, age above 200 years, diameter growth above 5 cm per year of age, or age 0 with a diameter above 5 cm.
- Location: a state that matches the built-in list of Indian states and union territories gets location-specific planning notes. Any other state still gets a full estimate plus the message "Location-specific recommendations are unavailable for this input."

## API

Both endpoints accept and return JSON. Examples below are from a real `next start` run with `AI_PROVIDER=mock`.

### `POST /api/analyze`

Validates the input and returns the full deterministic analysis. No AI is involved, and the same input always gives the same output.

Request:

```json
{
  "state": "Uttarakhand",
  "district": "Dehradun",
  "areaType": "urban",
  "treeCount": 500,
  "averageAge": 25,
  "averageDiameter": 35,
  "treeType": "tropical_hardwood"
}
```

`areaType` is `urban`, `rural` or `mixed`. `treeType` is `tropical_hardwood`, `tropical_softwood`, `temperate_hardwood`, `temperate_softwood`, `mangrove` or `unknown_mixed`.

Response `200`:

```json
{
  "input": { "state": "Uttarakhand", "district": "Dehradun", "areaType": "urban", "treeCount": 500, "averageAge": 25, "averageDiameter": 35, "treeType": "tropical_hardwood" },
  "impact": {
    "treeCount": 500,
    "biomass": { "perTree_kg": 1165, "total_kg": 582709, "total_tonnes": 582.71 },
    "carbon": { "total_kg": 273873, "total_tonnes": 273.87, "carbonFraction": 0.47 },
    "co2e": { "total_kg": 1004202, "total_tonnes": 1004.2 },
    "sequestration": {
      "annualLoss_kg": 8216,
      "annualLoss_tonnes": 8.22,
      "annualLossCO2e_kg": 30126,
      "annualLossCO2e_tonnes": 30.13,
      "sequestrationFactor": 0.03
    },
    "canopy": { "perTree_m2": 45.4, "total_m2": 22682.3, "total_hectares": 2.27, "isLowConfidence": true },
    "method": {
      "biomassEquation": "AGB = ρ × exp(-1.499 + 2.148 ln D + 0.207 (ln D)² - 0.0281 (ln D)³)",
      "woodDensity": 0.65,
      "source": "Chave et al. 2005, Oecologia 145:87-99 (moist forest, no height)"
    }
  },
  "restoration": {
    "restorationTarget": 500,
    "survivalRate": 0.8,
    "initialPlantingRequirement": 625,
    "restorationHorizon": "A multi-year restoration and monitoring period of approximately 5–10 years may be required; actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics.",
    "derivation": "500 ÷ 0.80 = 625"
  },
  "considerations": {
    "items": [
      "For Dehradun, Uttarakhand: confirm restoration-site suitability, soil and water conditions with local forestry or ecological guidance.",
      "Urban context: consider water availability, soil compaction, space for root growth, and maintenance access for planted saplings.",
      "Consider locally appropriate and native species, and confirm suitable species with local ecological guidance before planting.",
      "Monitor planted trees for the first 2–3 years and replace losses to meet survival targets."
    ],
    "locationSupported": true
  },
  "warnings": [],
  "stages": [
    { "when": "Year 0", "title": "Planting", "body": "Site preparation and planting of saplings." },
    { "when": "Years 1–3", "title": "Establishment", "body": "Watering, protection and survival monitoring." },
    { "when": "Years 3–5", "title": "Young trees", "body": "Replace losses; canopy begins to form." },
    { "when": "Years 5–10+", "title": "Maturing", "body": "Benefits grow, but are not yet equivalent to mature trees." }
  ]
}
```

Response `400` (validation error; `error` is the first issue, `issues` lists all of them):

```json
{
  "error": "Please enter a positive number of trees.",
  "issues": [{ "path": "treeCount", "message": "Please enter a positive number of trees." }]
}
```

Missing age and diameter return `"Additional tree information is required for a more meaningful estimate."`. A body that is not valid JSON returns `400 {"error":"Invalid JSON body."}`.

### `POST /api/explain`

Returns an AI explanation of the deterministic result. The server validates `input`, recomputes the numbers with the same engine, and ignores any `impact` or `restoration` sent by the client. The restoration numbers in the AI output are always overwritten with the engine's values.

Request (the UI sends `{ input, impact, restoration }`; only `input` is used):

```json
{ "input": { "state": "Uttarakhand", "district": "Dehradun", "areaType": "urban", "treeCount": 500, "averageAge": 25, "averageDiameter": 35, "treeType": "tropical_hardwood" } }
```

Response `200` (success):

```json
{
  "success": true,
  "source": "mock",
  "explanation": {
    "impact_summary": {
      "headline": "Removing 500 tropical hardwood trees in Dehradun, Uttarakhand releases an estimated 1,004.2 tonnes of CO₂e of stored carbon.",
      "explanation": "The calculation engine estimates 582.71 tonnes of above-ground biomass, holding about 273.87 tonnes of carbon, equivalent to approximately 1,004.2 tonnes of CO₂e. The trees would also have taken up an estimated 30.13 tonnes of CO₂e each year.",
      "key_impacts": [
        "Estimated stored carbon: 273.87 t C (1,004.2 t CO₂e).",
        "Estimated annual sequestration loss: 30.13 t CO₂e per year.",
        "Approximate canopy loss: 22,682.3 m² (2.27 ha), low confidence."
      ]
    },
    "restoration_summary": {
      "target": 500,
      "survival_assumption": 0.8,
      "initial_planting_requirement": 625,
      "horizon": "A multi-year restoration and monitoring period of approximately 5–10 years may be required; actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics."
    },
    "recommendations": [
      "Plan for an initial planting of about 625 saplings to reach an estimated 500 surviving trees, assuming 80% survival.",
      "Consider locally appropriate or native vegetation where supported by local ecological guidance.",
      "Budget for watering, protection and survival monitoring during the first years, and replace losses.",
      "Young trees will not immediately replace the ecological functions of the mature trees being removed; avoiding or reducing removal keeps more of those functions.",
      "Confirm site suitability, soil and water conditions for Dehradun, Uttarakhand with local forestry or ecological experts."
    ],
    "assumptions": [
      "Biomass uses Chave et al. 2005, Oecologia 145:87-99 (moist forest, no height) with a wood density of 0.65 g/cm³.",
      "Carbon is 0.47 of biomass (IPCC default); CO₂e is carbon × 44/12.",
      "Annual sequestration assumes 0.03 of stored carbon per year, a simplified planning rate.",
      "Restoration assumes 80% sapling survival: 500 ÷ 0.80 = 625."
    ],
    "limitations": [
      "This is not an official Environmental Impact Assessment and should not be used as one.",
      "Figures are simplified model estimates based on averages and broad tree categories, not field measurements.",
      "Canopy impact is an approximate model estimate and may vary significantly with species, crown shape, age, and site conditions."
    ]
  }
}
```

Response `200` (fallback, for example `AI_PROVIDER=bedrock` without `AWS_REGION` or credentials):

```json
{
  "success": false,
  "source": "fallback",
  "explanation": null,
  "error": "The AI explanation is unavailable right now. Your calculated results above are complete and unaffected."
}
```

Response `400`: invalid JSON (`"Invalid JSON body."`), a body without `input` (`"Request body must include an input object."`), or an invalid `input` (same `{ error, issues }` shape as `/api/analyze`).

Response `429`: more than 10 valid requests per minute from one client IP. The body has the fallback shape with `error` set to "Too many AI explanation requests. Please wait a minute and try again. Your calculated results are complete and unaffected.", and a `Retry-After` header gives the seconds until the window resets.

`source` is `mock`, `bedrock` or `fallback`.

## Project structure

```text
ReLeaf-AI/
├── app/
│   ├── page.tsx                   # Home
│   ├── analyze/page.tsx           # Step 1: input form, calls /api/analyze
│   ├── impact/page.tsx            # Step 2: renders ImpactView
│   ├── restoration/page.tsx       # Step 3: renders RestorationView
│   ├── explanation/page.tsx       # Step 4: renders ExplanationView
│   ├── responsible-ai/page.tsx    # Step 5: Responsible AI content
│   ├── api/analyze/route.ts       # POST: deterministic calculation
│   ├── api/explain/route.ts       # POST: AI explanation with fallback
│   ├── layout.tsx                 # Fonts, header (ScenarioStepper), Footer
│   └── globals.css                # Design tokens and base styles
├── components/
│   ├── home/                      # Intro, WorkedExample, HowItWorks, RestorationExample,
│   │                              # CalculationMethod, MethodChain, Limitations, ClosingCTA, Seedling
│   ├── motion/                    # Reveal, SplitText, AnimatedNumber, reduced-motion hook
│   ├── analyze/                   # CalculatingPanel, ScenarioPreview
│   ├── screen/                    # ScreenShell, PageHeader, ScreenNav, AnalysisGate
│   ├── impact/                    # ImpactView, CarbonFlow
│   ├── restoration/               # RestorationView, GrowthTimeline, PlantingGrid, PlantingDots,
│   │                              # PlantingEquation, planting-grid
│   ├── explanation/               # ExplanationView
│   └── *.tsx                      # InputForm, MetricCard, AssumptionBadge, RestorationSummaryCard,
│                                  # AIExplanationPanel, ResponsibleAISection, ScenarioStepper, Footer, Logo
├── lib/
│   ├── calculations/              # constants, biomass, carbon, co2e, sequestration, canopy,
│   │                              # restoration, considerations, warnings, index (analyzeScenario)
│   ├── ai/                        # provider (interface + getProvider), mock-provider, bedrock-provider
│   │                              # (Amazon Bedrock Converse), prompt, schema, explain, fallback, index
│   ├── state/analysis-store.ts    # sessionStorage store + useAnalysis()
│   ├── rate-limit.ts              # in-memory per-IP limiter for /api/explain
│   ├── validation/input-schema.ts # shared Zod schema
│   ├── data/                      # indian-states, example-scenario (Home example)
│   └── types/                     # TreeInput, ImpactReport, RestorationReport, AnalysisResult, AIExplanation
├── tests/                         # Vitest unit tests (see Testing)
├── docs/                          # PRD.md, architecture.md, design.md
├── vitest.config.ts
└── .env.example
```

## Testing

```bash
npm test
```

Vitest runs 117 tests in a Node environment, with no network access:

| File | Covers |
|---|---|
| `tests/calculations/biomass.test.ts` | Each biomass equation at D = 35 cm against independently written formulas, plus method metadata for every tree type |
| `tests/calculations/engine.test.ts` | Carbon, CO₂e and sequestration chain, PRD scenarios 1 < 2 < 3, restoration rounding (625 for 500 trees), location considerations, plausibility warnings, determinism |
| `tests/validation/input-schema.test.ts` | Invalid tree count and missing age/diameter messages, location trimming and length cap |
| `tests/api/analyze.test.ts` | `POST /api/analyze` 200, 400 for bad input, 400 for invalid JSON |
| `tests/api/explain.test.ts` | `POST /api/explain` success, server-side recomputation, fallback, 400 cases, 429 rate limit |
| `tests/rate-limit.test.ts` | Limiter window reset, `Retry-After`, expiry pruning, expiry after a backwards clock step, 10,000-key cap, `clientKey` header precedence |
| `tests/ai/prompt-schema.test.ts` | System prompt matches PRD §15 exactly, user payload, PRD §16 schema |
| `tests/ai/explain.test.ts` | JSON extraction, single retry, fallback, overwrite of restoration numbers |
| `tests/ai/providers.test.ts` | Provider selection, Bedrock Converse request shape, timeout signal, region and model settings, error wrapping, per-region client cache (fake client, no network) |
| `tests/state/analysis-store.test.ts` | sessionStorage store, de-duplicated explanation requests, client timeout, browsers without `AbortSignal.any` |
| `tests/ui/chrome.test.ts` | PageHeader renders one `h1` and no step eyebrow, Footer disclaimers verbatim, MetricCard shows its final value |
| `tests/ui/growth-timeline.test.ts` | Restoration timeline renders 1, 3 and 5 stages |
| `tests/ui/ui-components.test.ts` | Planting grid dot cap and legend, AIExplanationPanel badge, loading and fallback copy, RestorationSummaryCard derivation and equivalence disclaimer |
| `tests/smoke.test.ts` | Test runner sanity check |

The Bedrock provider is tested only with a fake client. Run the app with real AWS credentials to check it end to end.

## Responsible AI

- **Numbers come from code, not the model.** The AI receives the calculated values and is told not to recalculate them; the server overwrites the restoration figures in its output. Figures quoted inside the AI's free text are not checked (see Limitations).
- **Uncertainty is visible.** Every metric is labelled Estimated, Approximate or Model-based, the canopy estimate is marked low confidence, and every formula is shown.
- **Static disclaimers.** The "not an EIA" notice, the canopy disclaimer and the "planting number is not ecological equivalence" callout are fixed UI text, never AI output.
- **AI is clearly marked.** AI text sits in a mint panel with a green left border, an "AI-generated" badge and a note naming the provider.
- **Graceful failure.** If the AI fails, the user sees a fallback message and the calculated results stay complete.
- **Privacy.** No personal data, no accounts, no database. The analysis stays in the browser tab.
- **Human oversight.** Real decisions should be reviewed by environmental experts and the relevant authorities.

## Limitations

- Estimates use averages for the whole group of trees and one of six broad categories. They are not field measurements or species-level models.
- Wood densities for three categories, the 0.03 sequestration rate, the crown-diameter model, the 80% survival rate and the 5–10 year horizon are planning assumptions.
- Location context is limited to a list of Indian states and union territories and simple area-type notes. There is no GIS, satellite data or species database, and the app never names specific species.
- Only the latest analysis is kept, in `sessionStorage`. Going back to `/analyze` starts with an empty form, and there is no scenario history or comparison view.
- The Bedrock provider has been verified with mocked responses only.
- Only the structured `restoration_summary` numbers in the AI output are overwritten with engine values. Numbers a live model writes inside the headline, explanation, key impacts, recommendations or assumptions are not checked, so a model could round or misquote a figure there. The calculated values on the Impact and Restoration screens are always the reference.
- `/api/explain` has no authentication. Its rate limit (10 valid requests per minute per IP) is kept in memory per server instance and keys on the first `X-Forwarded-For` entry, which a client can spoof unless the hosting proxy overwrites it. The limiter tracks at most 10,000 clients and evicts the oldest past that, so spoofed keys cannot exhaust memory, but they can still bypass the limit. Before enabling a paid provider on a public URL, put a shared rate limiter or authentication in front of the endpoint.

## Tech stack

| Area | Package | Version |
|---|---|---|
| Framework | Next.js (App Router, React Compiler enabled) | 16.3.5 |
| UI | React, React DOM | 19.2.8 |
| Language | TypeScript | ^5 |
| Styling | Tailwind CSS (`@tailwindcss/postcss`) | v4 |
| Validation | Zod | ^4.6.5 |
| Icons | lucide-react | ^1.47.0 |
| Animation | motion (`motion/react`) | ^14.14.0 |
| Tests | Vitest | ^5.1.2 |
| Lint | ESLint 9 with `eslint-config-next` | 16.3.5 |
| Fonts | Fraunces (headings), Inter (body), IBM Plex Mono (numbers) via `next/font/google` | |

## Further documentation

- [Product requirements (PRD)](./docs/PRD.md)
- [Architecture](./docs/architecture.md)
- [Design](./docs/design.md)
