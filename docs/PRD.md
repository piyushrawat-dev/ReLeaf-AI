# ReLeaf AI: Product Requirements Document

**Version:** 2.0 (matches the implemented MVP)
**Status:** Working prototype, Level 1 and Level 2 implemented
**Project:** 1M1B AI for Sustainability Virtual Internship
**Primary SDG:** SDG 15, Life on Land
**Secondary SDG:** SDG 13, Climate Action
**Companions:** [architecture.md](./architecture.md), [design.md](./design.md)

Section numbers are cited from code comments (for example "PRD §11.5"), so keep them stable.

---

## 1. Product Overview

### 1.1 Product Name

**ReLeaf AI**

### 1.2 Tagline

> **Measure the impact. Plan the restoration.**

### 1.3 One-line Description

ReLeaf AI is an AI-assisted environmental decision-support application that estimates the potential ecological impact of removing a specified number of trees and generates a restoration-oriented planting plan using tree characteristics and location context.

### 1.4 Core Problem

Tree removal can affect stored carbon, future carbon sequestration, canopy cover, biodiversity, soil and water functions, and local conditions. Non-specialist users rarely have an accessible way to understand the scale of these impacts or to translate them into a preliminary restoration scenario.

ReLeaf AI makes this easier with a transparent calculation layer and a separate AI explanation layer.

### 1.5 Scope Boundary

ReLeaf AI is a **decision-support prototype**. It is not a formal Environmental Impact Assessment (EIA), a forestry assessment, a regulatory tool or a substitute for professional ecological analysis.

The system must never claim that a number of newly planted trees completely and immediately compensates for the ecological functions of mature trees. All numerical results are presented as **estimated values based on stated assumptions**.

---

## 2. Internship Alignment

The project follows the 1M1B AI for Sustainability Virtual Internship guidance: a real sustainability problem, a clear problem definition, SDG alignment, a logical use of AI, Responsible AI and a working prototype. Submission evidence (screenshots, workflow, prompt, sample inputs and outputs, methodology, Responsible AI section) can be taken directly from the running app and these documents.

### 2.1 Required Project Questions

**What problem are we solving?** Estimating the potential environmental impact of tree removal and translating it into an understandable restoration scenario.

**Who is affected?** Environmental planners, sustainability teams, NGOs, local communities, campus teams and infrastructure planning teams. The prototype supports awareness and planning, not regulatory decisions.

**Why is AI needed?** To interpret calculated impacts in natural language, add location context, draft restoration recommendations and communicate uncertainty. The AI does not calculate.

**How does the solution create impact?** It helps users understand the consequences of removal, compare scenarios by re-running them, think in terms of restoration, and see the assumptions behind every number.

---

## 3. SDG Alignment

### 3.1 Primary SDG: SDG 15, Life on Land

The product focuses on trees, terrestrial ecosystems, restoration and ecological impact.

### 3.2 Secondary SDG: SDG 13, Climate Action

The product estimates carbon stock, CO₂ equivalent and lost annual sequestration.

### 3.3 Problem Statement

> **How might we use AI to estimate the ecological impact of tree removal and generate restoration scenarios so that environmental planning can become more sustainable?**

---

## 4. Product Goals

### 4.1 Primary Goals

1. Let users enter basic tree-removal information.
2. Estimate selected environmental impact indicators.
3. Explain the estimates in understandable language.
4. Generate a preliminary restoration requirement.
5. Adjust recommendations to location context at a basic level.
6. Communicate assumptions and uncertainty clearly.
7. Demonstrate responsible AI use.
8. Provide a polished working prototype for the internship submission.

### 4.2 Secondary Goals

- Make environmental calculations understandable to non-specialists.
- Support comparing scenarios by editing inputs and re-running the analysis.
- Keep the calculation engine independent so GIS and local datasets can be added later.

---

## 5. Non-Goals

The MVP does not provide:

- A legally valid EIA, compliance decision or approval recommendation
- Exact measurement of ecological damage, biodiversity loss, water-cycle or soil impact
- Satellite imagery, GIS or spatial modelling, or maps
- Real-time government or forest-department data
- Species-level ecological modelling or species recommendations
- Long-term ecological forecasting
- Scientifically validated carbon-credit calculation
- Guaranteed restoration equivalence
- User accounts, a database or saved project history

---

## 6. Target Users

| Group | Need |
|---|---|
| Sustainability planners | Quick preliminary view of tree-removal implications |
| NGOs and environmental organisations | Accessible educational and planning tool |
| Campus sustainability teams | Explore removal, plantation and restoration scenarios |
| Community users | Understand the environmental significance of a removal |

Secondary users: infrastructure planning teams, awareness programmes, students and educators.

---

## 7. User Stories

| ID | Story | Status |
|---|---|---|
| 7.1 Impact analysis | As a user, I enter the number and characteristics of trees proposed for removal so that I can understand the estimated environmental impact. | Implemented (`/analyze`, `/impact`) |
| 7.2 Location context | As a user, I provide a state, district and area type so that the explanation and recommendations include location context. | Implemented (basic, §13) |
| 7.3 Restoration planning | As a user, I see an estimated restoration planting requirement so that I understand the scale of a restoration effort. | Implemented (`/restoration`) |
| 7.4 Explanation | As a user, I get a plain-language explanation of the calculated impact. | Implemented (`/explanation`) |
| 7.5 Transparency | As a user, I see assumptions and limitations so that I do not mistake estimates for measurements. | Implemented (formula panels, method section, disclaimers, `/responsible-ai`) |
| 7.6 Scenario comparison | As a user, I change the inputs and see how the estimate changes. | Partial: re-run with new inputs; no side-by-side view |

---

## 8. MVP Scope

### Level 1: Tree Removal Impact Estimator

**Inputs**

| Field | Type | Rule |
|---|---|---|
| State | select | required; Indian states and union territories |
| District / location | text | required |
| Area type | `urban`, `rural`, `mixed` | required |
| Number of trees | integer | 1 to 100,000 |
| Average tree age | years | 0 to 500 |
| Average trunk diameter (DBH) | cm | above 0, at most 500 |
| Tree type | `tropical_hardwood`, `tropical_softwood`, `temperate_hardwood`, `temperate_softwood`, `mangrove`, `unknown_mixed` | required; "Unknown / Mixed" is allowed |

**Outputs**

- Estimated above-ground biomass (per tree and total)
- Estimated carbon stock and CO₂ equivalent
- Estimated annual sequestration loss (t C/yr and t CO₂e/yr)
- Approximate canopy loss (m² and hectares, low confidence)
- The biomass equation, wood density and source used
- Plausibility warnings for unusual inputs
- Plain-language explanation, assumptions and limitations (AI)

### Level 2: Restoration Planner

**Outputs**

- Restoration target
- Survival assumption and survival-adjusted initial planting requirement, with its derivation
- Suggested restoration horizon and four illustrative stages
- Location-aware considerations
- AI-generated restoration recommendations

Example: 500 trees removed, target 500, survival 80%, so `500 ÷ 0.80 = 625` saplings. The UI states that this does **not** mean 625 young trees are ecologically equivalent to 500 mature trees.

### Future Levels

Levels 3 to 7 (location intelligence, satellite and GIS, species intelligence, monitoring, institutional platform) are described in §22 and are not implemented.

---

## 9. Product Workflow

```text
Home (/)
  │  "Start an analysis"
  ▼
Input (/analyze): location + tree information
  │  validate (shared Zod schema)
  ▼
POST /api/analyze: calculation engine
  ├─ biomass ─▶ carbon ─▶ CO₂e
  ├─ annual sequestration loss
  ├─ canopy estimate
  ├─ restoration target ─▶ survival adjustment ─▶ planting requirement
  ├─ location considerations
  └─ plausibility warnings
  ▼
Impact (/impact) ─▶ Restoration (/restoration)      (numbers only, no AI)
  ▼
Explanation (/explanation): POST /api/explain
  ├─ impact explanation
  ├─ restoration recommendations
  ├─ location context
  └─ assumptions and limitations
  ▼
Responsible AI (/responsible-ai) ─▶ "Start New Analysis"
```

---

## 10. Functional Requirements

### FR-01: Input Form

The system shall provide the fields in §8 and validate them with one schema on both client and server:

- Tree count must be a positive whole number.
- Age must be zero or greater.
- Diameter must be positive.
- Location fields must not be empty after trimming whitespace and are at most 100 characters.
- Numeric inputs have upper bounds (§8). Values that are allowed but unusual produce warnings (§18).

### FR-02: Impact Calculation

The system shall calculate biomass, carbon stock, CO₂e, annual sequestration loss and canopy loss with a deterministic, traceable calculation layer (§11). The LLM is never the source of truth for numbers.

### FR-03: Restoration Plan

The system shall compute the survival-adjusted planting requirement (§12), show its derivation, and show the equivalence disclaimer.

### FR-04: AI Explanation

The system shall request an explanation from a configurable AI provider (§14 to §16), validate it, and fall back to a static message on any failure without affecting the calculated results.

### FR-05: Transparency

The system shall show the formula and factors for every metric, the biomass method and source, and a Responsible AI page (§21).

---

## 11. Calculation Model

All coefficients live in `lib/calculations/constants.ts`. "Planning assumption" marks simplified values chosen for comparing scenarios. `D` is the average DBH in cm, `ρ` is wood density in g/cm³.

### 11.1 Biomass

```text
Estimated Biomass = f(DBH, Tree Type)
```

| Tree type | Equation (above-ground biomass per tree, kg) | ρ | Source |
|---|---|---|---|
| Tropical hardwood | `ρ × exp(-1.499 + 2.148 ln D + 0.207 (ln D)² - 0.0281 (ln D)³)` | 0.65 (planning assumption) | Chave et al. 2005, Oecologia 145:87-99, moist forest equation without height |
| Tropical softwood | same | 0.45 (planning assumption) | Chave et al. 2005 |
| Unknown / mixed | same | 0.57, mean for tropical Asia (Reyes et al. 1992, USDA Forest Service Gen. Tech. Rep. SO-88) | Chave et al. 2005 |
| Temperate hardwood | `exp(-2.48 + 2.4835 ln D)` (mixed hardwood group) | in coefficients | Jenkins et al. 2003, Forest Science 49(1):12-35 |
| Temperate softwood | `exp(-2.5356 + 2.4349 ln D)` (pine group) | in coefficients | Jenkins et al. 2003 |
| Mangrove | `0.251 × ρ × D^2.46` | 0.70 (planning assumption) | Komiyama et al. 2005, Journal of Tropical Ecology 21:471-477 |

Species-level densities should come from the Global Wood Density Database (Zanne et al. 2009). Total biomass = biomass per tree × tree count. Tree age is not used in the equations; it is used only for plausibility warnings and AI context.

### 11.2 Carbon

```text
Estimated Carbon = Estimated Biomass × Carbon Fraction
Carbon Fraction = 0.47   (IPCC 2006 Guidelines, Vol. 4 AFOLU, Ch. 4, Table 4.3 default)
```

### 11.3 CO₂ Equivalent

```text
CO₂e = Carbon × 44 / 12
```

44/12 is the molecular mass ratio of CO₂ to carbon.

### 11.4 Annual Sequestration Loss

```text
Estimated Annual Sequestration Loss = Estimated Carbon Stock × Sequestration Factor
Sequestration Factor = 0.03 per year   (planning assumption)
```

Reported in t C/yr and, multiplied by 44/12, in t CO₂e/yr (the Impact screen shows t CO₂e/yr). The factor is not universally applicable: real rates vary with species, age, site and climate.

### 11.5 Canopy Estimate

```text
Crown diameter CD (m) = 0.6 + 0.2 × D          (planning assumption)
Crown area per tree   = π × (CD / 2)²
Canopy loss           = crown area per tree × tree count   (no overlap correction)
```

The canopy estimate is always flagged low confidence, and the UI must say:

> "Canopy impact is an approximate model estimate and may vary significantly with species, crown shape, age, and site conditions."

### 11.6 Rounding

Calculations chain on unrounded values. Outputs are rounded once: kg to whole numbers, tonnes and hectares to 2 decimals, m² to 1 decimal.

---

## 12. Restoration Model

### 12.1 Basic Restoration Target

The model distinguishes the number of trees removed, the restoration planting target and ecological equivalence. They are not the same thing. The restoration target equals the number of trees removed.

### 12.2 Survival Adjustment

```text
Required Planting = ceil(Restoration Target / Expected Survival Rate)
Expected Survival Rate = 0.80   (planning assumption)

Restoration Target = 500
Required Planting  = 500 / 0.80 = 625
```

The result is rounded **up** to a whole tree (101 trees: 101 / 0.80 = 126.25, plant 127). A tolerance of 1e-9 is subtracted before rounding so floating-point noise does not add a tree. The derivation string (for example `500 ÷ 0.80 = 625`) is always shown. This is a planning estimate, not proof of ecological equivalence.

### 12.3 Restoration Horizon

The horizon is a planning assumption, not a guaranteed recovery period. Text shown:

> "A multi-year restoration and monitoring period of approximately 5–10 years may be required; actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics."

Illustrative stages: Year 0 Planting; Years 1–3 Establishment; Years 3–5 Young trees; Years 5–10+ Maturing ("Benefits grow, but are not yet equivalent to mature trees.").

---

## 13. Location-Aware Layer

### MVP Scope

Location is used for contextual considerations, not for calculations.

```text
State: Uttarakhand
District: Dehradun
Area Type: Urban
```

The engine produces four considerations:

1. For a supported state: "For {district}, {state}: confirm restoration-site suitability, soil and water conditions with local forestry or ecological guidance." For any other state: the §18 unsupported-location sentence.
2. An area-type note (urban: water, soil compaction, root space, maintenance access; rural: grazing protection, community involvement, water; mixed: plan built-up and open areas separately).
3. Consider locally appropriate and native species, confirmed with local ecological guidance.
4. Monitor planted trees for the first 2–3 years and replace losses.

A state is supported when it matches the built-in list of Indian states and union territories (case-insensitive).

### Important Limitation

The MVP does not make location-specific species recommendations, because it has no authoritative local ecological data. The engine never names species, and the AI is told not to invent local facts.

---

## 14. AI Layer

### 14.1 AI Responsibilities

- **Interpretation:** explain what the calculated outputs mean.
- **Decision support:** turn the calculations into a preliminary restoration-oriented plan.
- **Contextualisation:** use the supplied location context.
- **Natural language:** present the results as a readable report (not a chat).
- **Uncertainty communication:** state assumptions and limitations and avoid overclaiming.

### 14.2 Providers

The provider is chosen with `AI_PROVIDER`: `mock` (default, offline), `granite` (any OpenAI-compatible endpoint serving a Granite model) or `watsonx` (IBM watsonx.ai, default model `ibm/granite-3-3-8b-instruct`). See architecture.md §6 and §8.

---

## 15. AI Prompt Specification

The system prompt is this text, verbatim (`PRD_SYSTEM_PROMPT` in `lib/ai/prompt.ts`; a test checks they are identical):

``` text
You are ReLeaf AI, an environmental
decision-support assistant.

You receive:
- Location
- Number of trees removed
- Average tree age
- Average diameter
- Tree type
- Calculated impact metrics
- Restoration estimates

Your responsibilities:

1. Explain the estimated environmental impact.
2. Explain the meaning of each metric.
3. Generate a preliminary restoration-oriented plan.
4. Consider the provided location context.
5. Explain assumptions and uncertainty.
6. Recommend consideration of locally appropriate/native
   vegetation where supported by local ecological guidance.
7. Never claim that planting a specific number of young trees
   immediately replaces the ecological functions of mature trees.
8. Never present estimates as an official Environmental Impact
   Assessment.
9. Do not invent scientific values or unsupported local facts.
10. Clearly state when information is insufficient.

Return:
- impact_summary
- restoration_summary
- recommendations
- assumptions
- limitations
```

An output instruction is appended after it. It asks for a single JSON object in the §16 shape with no text outside the JSON, says all numbers come from the deterministic engine and must not be recalculated, rounded differently or invented, and asks for every figure to be described as an estimate. The user message is the calculated result as JSON (location, tree data, metrics, method, restoration estimates, considerations, warnings).

---

## 16. AI Output Schema

```json
{
  "impact_summary": {
    "headline": "",
    "explanation": "",
    "key_impacts": []
  },
  "restoration_summary": {
    "target": 0,
    "survival_assumption": 0,
    "initial_planting_requirement": 0,
    "horizon": ""
  },
  "recommendations": [],
  "assumptions": [],
  "limitations": []
}
```

Validation rules: all strings non-empty; `key_impacts`, `recommendations` and `limitations` have at least one item; numbers are finite and non-negative. Malformed output is retried once, then replaced by the static fallback. The server always overwrites `target`, `survival_assumption` and `initial_planting_requirement` with the engine values, so numbers never come from the LLM.

---

## 17. User Interface Requirements

### 17.1 Visual Direction

Environmental, scientific, modern, professional, minimal and trustworthy. Animated, but calm. It must not look like a generic AI chatbot.

### 17.2 Palette

Forest green `#1B4332`, sage `#74C69D`, deep charcoal `#22262B`, warm off-white `#FAF7F2`, clay `#B08968`, amber `#D9A441` for assumptions, muted rust `#B5544B` for validation errors only. Full token list: design.md §2.2.

### 17.3 Main Screens

| Screen | Route | Must show |
|---|---|---|
| Home | `/` | What ReLeaf AI does, how it works, the calculation pipeline, a restoration example, the core principle, target users, Responsible AI summary, calls to action. Animated, with reduced-motion support. |
| 1. Input | `/analyze` | Location and tree information, "Analyze Impact" |
| 2. Impact | `/impact` | Trees Removed, Estimated Carbon Impact, Estimated CO₂e, Annual Sequestration Loss, Estimated Canopy Impact, formulas, biomass method |
| 3. Restoration | `/restoration` | Restoration target, survival assumption, initial planting requirement with derivation, horizon, location considerations, equivalence disclaimer |
| 4. Explanation | `/explanation` | What the results mean, key impacts, recommended actions, assumptions, limitations; loading and fallback states |
| 5. Responsible AI | `/responsible-ai` | Fairness, transparency, ethics, privacy, human oversight, uncertainty |

Layout and copy details: design.md §4.

---

## 18. Error and Edge Cases

### Invalid tree count

Display:

> "Please enter a positive number of trees."

### Missing tree characteristics

Display:

> "Additional tree information is required for a more meaningful estimate."

The MVP blocks submission until age and diameter are entered; it does not run a lower-confidence estimate.

### Extreme values

Flag unusual inputs and ask the user to verify them, without blocking: more than 10,000 trees, diameter below 5 cm or above 200 cm, age above 200 years, diameter growth above 5 cm per year of age, or age 0 with a diameter above 5 cm. Values beyond the hard limits in §8 are rejected.

### Unsupported location

Allow the user to continue with a general estimate while clearly stating:

> "Location-specific recommendations are unavailable for this input."

### Insufficient data

The AI must state uncertainty rather than fabricate missing information (§15, rules 9 and 10).

### AI unavailable

Show "Explanation temporarily unavailable. Your calculated results above are unaffected." with a retry option. Calculated results remain complete.

---

## 19. Test Scenarios

Scenarios 1 to 3 use Uttarakhand, Dehradun, urban, tropical hardwood. Results below are from a real run of `POST /api/analyze`.

### Scenario 1: Small Removal

```text
Location: Dehradun
Trees: 100
Age: 10 years
Diameter: 20 cm
```

### Scenario 2: Medium Removal

```text
Location: Dehradun
Trees: 500
Age: 25 years
Diameter: 35 cm
```

### Scenario 3: Large/Mature Removal

```text
Location: Dehradun
Trees: 1000
Age: 50 years
Diameter: 50 cm
```

### Results for Scenarios 1 to 3

| Metric | Scenario 1 | Scenario 2 | Scenario 3 |
|---|---|---|---|
| Biomass per tree | 272 kg | 1,165 kg | 2,861 kg |
| Total biomass | 27.24 t | 582.71 t | 2,860.72 t |
| Carbon stock | 12.8 t | 273.87 t | 1,344.54 t |
| CO₂e | 46.94 t | 1,004.2 t | 4,929.97 t |
| Annual sequestration loss | 0.38 t C (1.41 t CO₂e) | 8.22 t C (30.13 t CO₂e) | 40.34 t C (147.9 t CO₂e) |
| Canopy loss | 1,661.9 m² (0.17 ha) | 22,682.3 m² (2.27 ha) | 88,247.3 m² (8.82 ha) |
| Initial planting requirement | 125 (`100 ÷ 0.80`) | 625 (`500 ÷ 0.80`) | 1,250 (`1000 ÷ 0.80`) |
| Warnings | none | none | none |

Expected and verified: every metric and the planting requirement increase from Scenario 1 to 2 to 3.

### Scenario 4: Invalid Input

```text
Trees: -50
```

Expected and verified: HTTP 400, "Please enter a positive number of trees."

### Scenario 5: Missing Data

```text
Tree age: empty
Diameter: empty
```

Expected and verified: the form and the API ask for the information with "Additional tree information is required for a more meaningful estimate." (HTTP 400 from the API).

---

## 20. Success Criteria

**Functionality**

- The user can enter tree-removal parameters.
- The system produces an impact report and a restoration scenario.
- The AI produces an understandable explanation, or a clear fallback.

**Transparency**

- Major assumptions and limitations are visible.
- Calculated numbers are visually distinct from AI text.
- Every metric shows its formula and every coefficient has a source or a planning-assumption label.

**Sustainability**

- Clear SDG 15 and SDG 13 alignment.
- Environmental impact is the central use case, and every analysis ends on restoration.

**Presentation**

- Polished, animated UI with a Home page that explains the product.
- At least three test scenarios can be demonstrated.

---

## 21. Responsible AI Requirements

Responsible AI is mandatory for the project.

### 21.1 Fairness

Do not assume that one tree model fits all species, regions or ecosystems. The engine uses different equations per tree category and says when a value is a planning assumption.

### 21.2 Transparency

Show inputs, assumptions, calculation methods and model limitations. Keep calculated numbers and AI text visibly separate.

### 21.3 Ethics

Do not make claims about environmental compliance and never approve or reject development projects.

### 21.4 Privacy

Do not require personal or sensitive information. No accounts, no database; the analysis stays in the browser tab.

### 21.5 Human Oversight

Real-world decisions must be reviewed by relevant environmental experts and authorities.

### 21.6 Uncertainty

Use language such as: Estimated, Approximate, Model-based, Based on assumptions.

Avoid: Exact, Guaranteed, Completely compensated, Zero environmental impact.

---

## 22. Future Scope: Level 3 and Beyond

| Level | Capability |
|---|---|
| 3. Location intelligence | State and district ecological datasets, local climate, land use |
| 4. Satellite and GIS analysis | Tree-cover estimation, canopy change detection, restoration-site identification |
| 5. Species intelligence | Native species database, suitability, water needs, growth, biodiversity |
| 6. Monitoring | Plantation survival tracking, periodic image analysis, progress dashboard |
| 7. Institutional platform | Project reports, side-by-side scenario comparison, stakeholder dashboards, expert review, audit trail |

---

## 23. Risks

| Risk | Mitigation |
|---|---|
| Overestimating or underestimating impact | Label every figure as an estimate; show formulas and assumptions |
| Treating all trees equally | Use diameter, tree category and location; separate equations per category |
| AI hallucination | Numbers come only from the engine; AI output is schema-validated and restoration numbers are overwritten |
| False precision | Round outputs; mark canopy as low confidence |
| Poor local recommendations | No species names; require authoritative local data in future levels |
| Misuse as regulatory advice | Static "not an EIA" disclaimer on every page |
| Ecological oversimplification | Visible limitations and an expert-review requirement |
| AI provider outage | Static fallback; calculated results never depend on the AI |

---

## 24. Final Product Definition

ReLeaf AI is a small, transparent, AI-assisted sustainability decision-support prototype. It helps users understand the estimated environmental implications of tree removal and explore a preliminary restoration scenario. It prioritises problem clarity, transparent calculations, AI-assisted interpretation, restoration planning, location context and Responsible AI. It does not replace professional ecological assessment.

---

## 25. Core Product Principle

> **The calculator produces the numbers.
> The AI explains the numbers.
> The user makes the decision.**

This separation is central to the product's transparency and Responsible AI design.

---

## 26. Definition of Done

- [x] Animated Home page explains the product
- [x] Input form works and is validated on client and server
- [x] Impact calculations work, with formulas and sources visible
- [x] Restoration calculation works, with derivation and equivalence disclaimer
- [x] Location is captured and used for considerations
- [x] AI explanation works through a provider interface, with mock, Granite and watsonx options and a static fallback
- [x] Responsible AI page exists
- [x] Five test scenarios behave as specified and are covered by unit tests
- [ ] Screenshots captured for the submission
- [ ] PPT/PDF and submission form answers prepared
