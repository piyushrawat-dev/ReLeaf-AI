# ReLeaf AI — Architecture Document

**Version:** 1.0
**Companion to:** PRD.md v1.0, design.md v1.0
**Purpose:** System/technical architecture reference for implementation in Google Antigravity.

---

## 1. Architectural Principle (Non-Negotiable)

> **The calculator produces the numbers. The AI explains the numbers. The user makes the decision.**
> — PRD §25

This single sentence is the architectural constraint that shapes everything below. Concretely:

- The **Calculation Engine** is a pure, deterministic, testable module with **zero LLM dependency**.
- The **AI Layer** is a downstream consumer of calculation output — it receives numbers, it does not produce them.
- These two must be **separately deployable/testable modules**, not intermixed in one function, so that:
  - The numeric report works even if the AI provider is down, rate-limited, or misconfigured.
  - Calculation logic can be unit-tested without any network/API mocking.

---

## 2. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Frontend | Next.js 14+ (App Router) + TypeScript + React | Matches existing stack; SSR/CSR flexibility; single repo simplicity for a 1-hour build |
| Styling | Tailwind CSS | Fast to implement the design.md palette/tokens as config, Antigravity-friendly (no design-tool round trip) |
| Backend | Next.js API Routes (`/app/api/*`) | Avoids standing up a separate service for an MVP; can be extracted to FastAPI later (see §8) |
| Calculation Engine | Plain TypeScript module, no external deps | Must be deterministic and unit-testable in isolation |
| AI Layer | Provider-agnostic LLM client (IBM Granite / watsonx per internship guideline, swappable) | Internship explicitly allows "IBM Granite Models" / "IBM BOB"; keep the client behind an interface so the provider can be swapped without touching calculation code |
| State | React state / URL search params for scenario data | No DB required for MVP — see §7 |
| Hosting | Vercel (or any Node-compatible host) | Zero-config for Next.js; fine for a prototype demo |

**Note on IBM tooling:** The internship guideline lists IBM Granite Models / IBM BOB as allowed components. Architect the AI client as an interface (`AIProvider`) so you can point it at watsonx/Granite, OpenAI-compatible endpoint, or Anthropic — whichever you have credentials for during the 1-hour build — without changing any consumer code.

---

## 3. High-Level System Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                          CLIENT (Next.js)                         │
│                                                                    │
│  Screen 1: InputForm  →  validates via shared Zod schema          │
│                                                                    │
└───────────────────────────┬────────────────────────────────────--┘
                             │ POST /api/analyze
                             v
┌──────────────────────────────────────────────────────────────────┐
│                     API ROUTE: /api/analyze                       │
│                                                                    │
│  1. Validate request body (Zod schema — reused from client)       │
│  2. Call Calculation Engine (pure fn, no I/O)                     │
│  3. Return { calculations, restoration } to client immediately    │
│     ── Client renders Screens 2 & 3 NOW, no AI dependency ──      │
│                                                                    │
└──────────────────────────────────────────────────────────────────┘
                             │
                             │ (client then independently calls)
                             v
┌──────────────────────────────────────────────────────────────────┐
│                  API ROUTE: /api/explain                          │
│                                                                    │
│  1. Receives: original inputs + calculation results (from step 2) │
│  2. Builds system prompt (PRD §15) + structured-output request    │
│  3. Calls AIProvider.generate()                                   │
│  4. Validates AI response against JSON schema (PRD §16)           │
│  5. On failure/timeout: returns a graceful "explanation            │
│     unavailable" payload — NEVER blocks or invalidates the         │
│     numeric result already shown on Screens 2–3                   │
│                                                                    │
└──────────────────────────────────────────────────────────────────┘
```

Two separate endpoints — `/api/analyze` (deterministic) and `/api/explain` (AI) — is the key architectural decision. This is what makes the PRD's "LLM must NOT be the source of truth for numerical calculations" (FR-02) structurally enforced rather than just a coding guideline.

---

## 4. Module Breakdown

```
/app
  /page.tsx                    → Screen 1 (Landing/Input)
  /impact/page.tsx              → Screen 2 (Impact Dashboard)
  /restoration/page.tsx         → Screen 3 (Restoration Plan)
  /explanation/page.tsx         → Screen 4 (AI Explanation)
  /responsible-ai/page.tsx      → Screen 5 (static)

  /api
    /analyze/route.ts           → calls calculation engine, returns JSON
    /explain/route.ts           → calls AI provider, returns JSON

/lib
  /calculations
    biomass.ts                  → Estimated Biomass = f(DBH, TreeType)   [PRD §11.1]
    carbon.ts                   → Carbon = Biomass × CarbonFraction     [PRD §11.2]
    co2e.ts                     → CO2e = Carbon × 44/12                 [PRD §11.3]
    sequestration.ts            → AnnualLoss = CarbonStock × SeqFactor  [PRD §11.4]
    canopy.ts                   → canopy estimate + low-confidence flag [PRD §11.5]
    restoration.ts              → RequiredPlanting = Target / Survival  [PRD §12.2]
    index.ts                    → orchestrates the above into one report object
    constants.ts                → ALL documented coefficients/assumptions live here, with source comments

  /ai
    provider.ts                 → AIProvider interface (generate(prompt, schema))
    granite-provider.ts         → IBM watsonx/Granite implementation
    prompt.ts                   → builds the system prompt from PRD §15 verbatim
    schema.ts                   → Zod schema mirroring PRD §16 JSON output
    fallback.ts                 → static "explanation unavailable" response object

  /validation
    input-schema.ts             → Zod schema for FR-01 (shared by client + /api/analyze)

  /types
    tree-input.ts, impact-report.ts, restoration-report.ts, ai-explanation.ts

/components
  (as listed in design.md §5: InputForm, MetricCard, AssumptionBadge,
   RestorationSummaryCard, AIExplanationPanel, ResponsibleAISection,
   ScenarioStepper, Footer)
```

---

## 5. Data Flow (End-to-End)

```
User fills InputForm
        │
        ▼
Client-side Zod validation (input-schema.ts) — FR-01 rules
        │  (fails) → inline error, PRD §18 copy, no request sent
        │  (passes)
        ▼
POST /api/analyze  { location, treeCount, age, diameter, treeType }
        │
        ▼
lib/calculations/index.ts
   → biomass.ts → carbon.ts → co2e.ts → sequestration.ts → canopy.ts
   → restoration.ts
        │
        ▼
Returns ImpactReport + RestorationReport (pure JSON, fully deterministic,
same input always yields same output — required for testability)
        │
        ▼
Client renders Screen 2 (Impact Dashboard) + Screen 3 (Restoration Plan)
IMMEDIATELY — no AI in this path.
        │
        ▼ (independent, non-blocking)
POST /api/explain  { originalInputs, impactReport, restorationReport }
        │
        ▼
lib/ai/prompt.ts builds prompt per PRD §15
        │
        ▼
AIProvider.generate() → raw LLM response
        │
        ▼
lib/ai/schema.ts validates against PRD §16 shape
   (valid)   → return structured explanation
   (invalid/timeout/error) → return fallback.ts static payload
        │
        ▼
Client renders Screen 4 (AI Explanation) — degrades gracefully.
```

**Key invariant:** if `/api/explain` never resolves, the user still has a complete, correct, decision-useful report from `/api/analyze`. This directly implements PRD's Risk Mitigation table (§24: "AI hallucination → Separate calculations from AI generation").

---

## 6. AI Layer Contract

### 6.1 System Prompt
Stored verbatim (from PRD §15) in `lib/ai/prompt.ts` as a template with interpolated fields:
`{location}`, `{treeCount}`, `{age}`, `{diameter}`, `{treeType}`, `{calculatedMetrics}`, `{restorationEstimates}`.

The prompt template must not be edited to soften the 10 explicit constraints in PRD §15 (e.g., "Never claim that planting a specific number of young trees immediately replaces the ecological functions of mature trees") — these map directly to graded Responsible AI criteria in the internship deliverable.

### 6.2 Output Schema
`lib/ai/schema.ts` enforces the PRD §16 shape:

```ts
{
  impact_summary: { headline: string; explanation: string; key_impacts: string[] };
  restoration_summary: { target: number; survival_assumption: number; initial_planting_requirement: number; horizon: string };
  recommendations: string[];
  assumptions: string[];
  limitations: string[];
}
```

Validate with Zod; if the LLM returns malformed JSON, retry once with a "return valid JSON only" reminder, then fall back to `fallback.ts`.

### 6.3 Provider Interface

```ts
interface AIProvider {
  generate(systemPrompt: string, userPayload: object): Promise<AIExplanationResult>;
}
```

Implement `granite-provider.ts` against whichever endpoint you have credentials for (watsonx.ai Granite, or a compatible substitute) during the build. Because consumers only depend on the `AIProvider` interface, swapping providers is a one-file change.

---

## 7. State & Persistence

- **No database in MVP.** All scenario data lives in client React state (or URL query params, to make scenarios shareable/bookmarkable — supports US-7.6 without extra backend work).
- If scenario comparison (Secondary Goal, PRD §4.2) is attempted within the hour, store the last N reports in `sessionStorage` — do not introduce a DB for a 1-hour build.
- No personal or sensitive data is ever collected (PRD §21.4) — inputs are limited to location strings and tree metrics.

---

## 8. Deployment & Environment

```
.env.local
  AI_PROVIDER=granite            # or "watsonx" / "mock"
  AI_API_KEY=...
  AI_ENDPOINT=...
```

- `AI_PROVIDER=mock` should be supported for offline demo/testing — returns a canned but schema-valid explanation so Screens 1–4 are fully demoable without live API credentials (critical safety net during the 1-hour build/demo).
- Deploy target: Vercel (zero-config Next.js). No custom infra needed for MVP.

**Future extraction path (Level 3+, PRD §27):** if the calculation engine needs to be reused outside the Next.js app (e.g., by a future GIS service), `/lib/calculations` has zero framework dependencies by design and can be lifted into a standalone package or FastAPI service without rewriting logic.

---

## 9. Testing Strategy (maps to PRD §19 Test Scenarios)

| Test | Layer | Type |
|---|---|---|
| Scenario 1–3 (Small/Medium/Large removal) | Calculation Engine | Unit test — assert monotonic increase in impact as inputs scale (PRD's explicit expectation) |
| Scenario 4 (Invalid input: `trees: -50`) | Validation schema | Unit test — Zod rejects, correct error string returned |
| Scenario 5 (Missing age/diameter) | Validation + Calculation | Unit test — either blocks with PRD §18 message or runs in documented lower-confidence mode |
| AI schema conformance | AI Layer | Unit test against `fallback.ts` and a mocked malformed response, asserting fallback triggers |
| End-to-end happy path | Integration | Manual/scripted: submit form → see Screens 2–4 populate correctly |

Given the 1-hour constraint, prioritize the Calculation Engine unit tests (they're cheap and directly demonstrate "deterministic and traceable" per FR-02) over full E2E coverage.

---

## 10. Why This Architecture Fits Google Antigravity

- **Clear module boundaries** (`/lib/calculations`, `/lib/ai`, `/components`) let an agentic IDE make targeted edits (e.g., "add a new tree type coefficient") without touching unrelated files.
- **Interface-driven AI layer** means Antigravity can be asked to "swap the AI provider" as an isolated, low-risk task.
- **Zod schemas as single source of truth** for both client validation and API validation reduce the chance of an agent introducing drift between frontend/backend validation rules.
- **Pure functions in the calculation engine** are trivially unit-testable, which plays well with an agentic loop that writes-then-verifies.

---

## 11. Explicit Non-Architecture (Guardrails)

To keep an AI coding agent from over-building during implementation:

- Do **not** add a database — PRD has no persistence requirement for MVP.
- Do **not** add authentication — PRD explicitly avoids personal/sensitive data.
- Do **not** let `/api/explain` write to or influence `/api/analyze`'s output — one-way data flow only.
- Do **not** hardcode a single AI vendor call inline in a route handler — always go through `AIProvider`.
- Do **not** implement GIS/satellite/species-database features — these are Level 3+ and explicitly out of scope (PRD §5, §27).
