# ReLeaf AI: Architecture

**Version:** 2.0 (describes the code as built)
**Companions:** [PRD.md](./PRD.md), [design.md](./design.md)

This document describes how ReLeaf AI is put together: the modules, the two API endpoints, the AI provider layer, client state, error handling and tests. Section numbers are cited from code comments, so keep them stable.

---

## 1. Architectural Principle

> **The calculator produces the numbers. The AI explains the numbers. The user makes the decision.**
> (PRD §25)

In code this means:

- `lib/calculations/` is pure, deterministic TypeScript. It imports no framework code, no React, no Next.js and nothing from `lib/ai/`. The same input always returns the same output.
- `lib/ai/` only consumes calculated results. It never produces a number that the UI shows as a calculation, and the restoration figures in its output are overwritten with engine values.
- The two concerns are served by two separate endpoints, so the numeric report works even when the AI provider is down, slow or misconfigured.

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.3.5, App Router, React Compiler (`reactCompiler: true` in `next.config.ts`) |
| UI | React 19.2.8, Tailwind CSS v4 (tokens in `app/globals.css`), motion 14 (`motion/react`), lucide-react icons |
| Server | Next.js Route Handlers (`app/api/*/route.ts`) using the Web `Request` and `Response.json` APIs |
| Validation | Zod 4, one schema shared by client and server (`lib/validation/input-schema.ts`) |
| AI | `AIProvider` interface with mock and Amazon Bedrock (Converse API, `@aws-sdk/client-bedrock-runtime`) implementations |
| State | Browser `sessionStorage` plus an in-memory cache, read with `useSyncExternalStore` |
| Tests | Vitest 5 in a Node environment (`vitest.config.ts`, tests under `tests/**/*.test.ts`) |

---

## 3. System Overview and Data Flow

Two endpoints, one direction. `/api/analyze` produces the numbers. `/api/explain` explains them and can never change them.

```text
Browser                                     Server
───────                                     ──────
/analyze  InputForm
  │ client-side Zod validation
  │ (fails: inline PRD §18 copy, no request)
  │
  ├── POST /api/analyze  { TreeInput } ───▶ app/api/analyze/route.ts
  │                                           1. parse JSON (400 if invalid)
  │                                           2. treeInputSchema.safeParse (400 + issues)
  │                                           3. analyzeScenario(input)   (lib/calculations)
  │ ◀──────────── 200 AnalysisResult ─────── 4. Response.json(result)
  │
  │ setAnalysis(result)  (sessionStorage "releaf:analysis:v1")
  ▼
/impact, /restoration  render from the stored AnalysisResult, no AI involved
  │
  ▼
/explanation  ExplanationView mounts
  │ requestExplanation()
  ├── POST /api/explain { input, impact, restoration } ─▶ app/api/explain/route.ts
  │                                           1. parse JSON, require body.input (400)
  │                                           2. treeInputSchema.safeParse(input) (400)
  │                                           3. analyzeScenario(input): numbers are
  │                                              recomputed, client impact/restoration ignored
  │                                           4. explainAnalysis(result, getProvider())
  │                                              (lib/ai/explain.ts)
  │ ◀──── 200 AIExplanationResult ─────────── 5. success, or the static fallback
  │
  │ setExplanation(id, response)
  ▼
AIExplanationPanel shows the explanation, or the fallback with "Try again"
```

Invariants:

- If `/api/explain` fails, is slow, or never answers, `/impact` and `/restoration` are already complete.
- `/api/explain` never writes to the analysis returned by `/api/analyze`. The client stores the explanation next to the result, never in place of it.
- Route handlers never call a vendor directly. They go through `getProvider()` and `explainAnalysis()`.

---

## 4. Module Layout

```text
app/
  page.tsx                     Home (server component composing components/home/*)
  analyze/page.tsx             Step 1, client page: InputForm, POST /api/analyze, setAnalysis, push /impact
  impact/page.tsx              Step 2, server shell + components/impact/ImpactView (client)
  restoration/page.tsx         Step 3, server shell + components/restoration/RestorationView (client)
  explanation/page.tsx         Step 4, server shell + components/explanation/ExplanationView (client)
  responsible-ai/page.tsx      Step 5, static
  api/analyze/route.ts         POST, deterministic
  api/explain/route.ts         POST, AI with fallback
  layout.tsx                   fonts, ScenarioStepper header, Footer

lib/calculations/              pure engine, no framework or AI imports
  constants.ts                 every coefficient, with source or "ReLeaf planning assumption"
  biomass.ts                   biomassPerTreeKg, biomassMethod     (Chave 2005, Jenkins 2003, Komiyama 2005)
  carbon.ts                    carbon = biomass × 0.47
  co2e.ts                      CO₂e = carbon × 44/12
  sequestration.ts             annual loss = carbon × 0.03
  canopy.ts                    crown diameter 0.6 + 0.2 × DBH, area π (CD/2)²
  restoration.ts               Math.ceil(target / 0.80 - 1e-9), derivation string
  considerations.ts            location and area-type notes, isSupportedState
  warnings.ts                  plausibility warnings (never reject)
  index.ts                     calculateImpact, analyzeScenario (rounds outputs only)

lib/ai/
  provider.ts                  AIProvider interface, ProviderName, getProvider(env)
  mock-provider.ts             deterministic offline explanation
  bedrock-provider.ts          BedrockProvider (Bedrock Runtime Converse API), per-region client cache
  prompt.ts                    PRD_SYSTEM_PROMPT (PRD §15 verbatim), OUTPUT_INSTRUCTION, SYSTEM_PROMPT,
                               RETRY_REMINDER, buildUserPayload
  schema.ts                    aiExplanationSchema (PRD §16), compile-time match with AIExplanation
  explain.ts                   extractJson, parseExplanation, explainAnalysis (retry, overwrite, fallback)
  fallback.ts                  FALLBACK_MESSAGE, FALLBACK_RESULT, buildFallback
  index.ts                     public surface used by route handlers

lib/validation/input-schema.ts treeInputSchema, TREE_TYPES, AREA_TYPES, labels, PRD §18 messages,
                               MAX_LOCATION_LENGTH (state and district trimmed, 1 to 100 characters)
lib/state/analysis-store.ts    sessionStorage store, useAnalysis(), requestExplanation()
lib/rate-limit.ts              createRateLimiter, clientKey, explainRateLimiter (10 per IP per minute)
lib/data/indian-states.ts      supported states and union territories
lib/data/example-scenario.ts   EXAMPLE_RESULT = analyzeScenario(EXAMPLE_INPUT) for the Home page
lib/types/                     TreeInput, ImpactReport, RestorationReport, AnalysisResult,
                               AIExplanation, AIExplanationResult, AIExplanationSource

components/                    see design.md §5
tests/                         see §10
```

`AnalysisResult` (returned by `/api/analyze`) is `{ input, impact, restoration, considerations, warnings, stages }`. `ImpactReport` carries `biomass`, `carbon`, `co2e`, `sequestration` (t C and t CO₂e per year), `canopy` (with `isLowConfidence: true`) and `method` (equation, wood density, citation).

---

## 5. Calculation Engine

`analyzeScenario(input)` in `lib/calculations/index.ts`:

1. Biomass per tree from the tree type's equation (`biomass.ts`), times tree count.
2. Carbon, CO₂e, annual sequestration loss (in C and CO₂e) and canopy area, all chained on unrounded values.
3. Outputs rounded once at the end: kg to integers, tonnes and hectares to 2 decimals, m² to 1 decimal.
4. Restoration report (`restoration.ts`), location considerations (`considerations.ts`), plausibility warnings (`warnings.ts`) and a copy of `RESTORATION_STAGES`.

Full equations and coefficients: PRD §11 and §12, and the README calculation tables. Changing a coefficient means editing `constants.ts` only.

---

## 6. AI Layer

### 6.1 System prompt

`lib/ai/prompt.ts` holds `PRD_SYSTEM_PROMPT`, the PRD §15 text copied verbatim. `SYSTEM_PROMPT` appends `OUTPUT_INSTRUCTION`, which asks for one JSON object in the PRD §16 shape, forbids recalculating or inventing numbers, and asks the model to describe every figure as an estimate. `tests/ai/prompt-schema.test.ts` fails if the prompt and the PRD §15 block ever differ.

The user message is `JSON.stringify(buildUserPayload(result))`: location (with `locationSupported`), tree count, age, diameter, tree type label, `calculatedMetrics` (biomass, carbon, CO₂e, sequestration, canopy, equation, wood density, source), `restorationEstimates` (target, survival, planting requirement, horizon, derivation), considerations and warnings.

### 6.2 Output schema

`lib/ai/schema.ts` validates the PRD §16 shape with Zod:

```ts
{
  impact_summary: { headline: string; explanation: string; key_impacts: string[] /* min 1 */ };
  restoration_summary: { target: number; survival_assumption: number; initial_planting_requirement: number; horizon: string };
  recommendations: string[];   // min 1
  assumptions: string[];
  limitations: string[];       // min 1
}
```

Strings must be non-empty after trimming and numbers must be finite and non-negative. A type-level assertion keeps the schema and the `AIExplanation` type in sync.

### 6.3 Provider interface

```ts
export type ProviderName = "mock" | "bedrock";

export interface AIProvider {
  readonly name: ProviderName;
  /** Returns the raw text produced by the model. */
  generate(systemPrompt: string, userPayload: object): Promise<string>;
}
```

`generate()` returns raw model text. Providers are thin SDK adapters; JSON extraction, validation, retry and fallback live once in `explain.ts` so every provider is treated the same way.

| Provider | Class | Request |
|---|---|---|
| `mock` | `MockProvider` | none; builds a schema-valid explanation from the payload |
| `bedrock` | `BedrockProvider` | `ConverseCommand` ([Converse API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html)) with `{ modelId, system: [{ text: systemPrompt }], messages: [{ role: "user", content: [{ text: JSON.stringify(payload) }] }], inferenceConfig: { maxTokens: 1200, temperature: 0.2 } }` |

`BedrockProvider` joins the text blocks of `output.message.content` and throws if they are empty. Each request carries a 15 second `AbortSignal.timeout`. A missing `AWS_REGION` (and `AWS_DEFAULT_REGION`) throws inside `generate()` before any request is made. `AI_MODEL_ID` accepts a model ID, an inference profile ID or an ARN and defaults to `amazon.nova-lite-v1:0`. SDK errors are rethrown as `Bedrock request failed: <error name> (HTTP <status>).`, without the SDK message or any credential.

One `BedrockRuntimeClient` per region is cached in a module-level map and created with `{ region, maxAttempts: 1 }`, so SDK internal retries do not add to the single retry in `explain.ts`. Credentials come from the default AWS credential provider chain; app code never reads them. The worst case before fallback is two Converse attempts, about 30 seconds.

### 6.4 Pipeline (`explainAnalysis`)

1. Call `provider.generate(SYSTEM_PROMPT, payload)`.
2. `extractJson` strips code fences and leading prose (first `{` to last `}`), then `aiExplanationSchema.safeParse`.
3. If the output is malformed, retry once with `RETRY_REMINDER` appended to the system prompt.
4. On success, overwrite `restoration_summary.target`, `survival_assumption` and `initial_planting_requirement` with the engine values and return `{ success: true, source: provider.name, explanation }`.
5. A second malformed output, a thrown error or a timeout returns `buildFallback()`: `{ success: false, source: "fallback", explanation: null, error: FALLBACK_MESSAGE }`. The reason is logged on the server with `console.warn` and not sent to the client.

Only the structured restoration numbers are overwritten. Figures inside the free-text fields (`headline`, `explanation`, `key_impacts`, `recommendations`, `assumptions`) are not checked against the payload. A strict check would reject legitimate rounding such as "about 1,000 tonnes" and push most live responses into the fallback, so the MVP relies on the prompt instruction, the AI-generated label and the calculated values shown next to the panel. This is listed in the README limitations.

---

## 7. Client State and Persistence

- **No database, no accounts.** The only persisted data is the latest analysis in the browser tab's `sessionStorage` under `releaf:analysis:v1`, as `StoredAnalysis { id, result, explanation? }`. It survives a reload and is gone when the tab closes.
- `lib/state/analysis-store.ts` keeps an in-memory cache, validates anything read from storage (`isStoredAnalysis`) and notifies subscribers on change.
- `useAnalysis()` uses `useSyncExternalStore` with a server snapshot of `null`, so server HTML and the first client render match. It returns `{ data, ready }`.
- `components/screen/AnalysisGate.tsx` shows "Loading your analysis..." until `ready`, then either the "No analysis yet" empty state or the screen content. Result screens never fall back to example numbers.
- `requestExplanation()` sends at most one `/api/explain` request per analysis at a time. Callers acquire and release interest; the request is aborted only when no caller remains after a 100 ms grace period, so a React StrictMode remount reuses the in-flight request. The request has a 55 second client deadline (`EXPLAIN_CLIENT_TIMEOUT_MS`), enforced with a plain `setTimeout` that aborts the same `AbortController`. `AbortSignal.any` and `AbortSignal.timeout` are not used because Safari before 17.4 lacks `AbortSignal.any` and Next 16 targets Safari 16.4. A `timedOut` flag tells a deadline abort (store the fallback) apart from a caller abort (drop the result), and a synchronous throw from `fetch` also ends in the fallback. A network error, a timeout or a non-JSON reply is stored as a fallback with `EXPLAIN_UNREACHABLE_MESSAGE`. A 429 reply already has the fallback shape and is stored as is.
- A new analysis replaces the old one. There is no history, sharing or comparison storage.
- No personal data is collected (PRD §21.4): inputs are a state, a district string and tree metrics.

---

## 8. Deployment and Environment

```text
.env.local
  AI_PROVIDER=mock        # mock | bedrock (unset or empty means mock)
  AWS_REGION=             # bedrock: required, e.g. us-east-1 (falls back to AWS_DEFAULT_REGION)
  AI_MODEL_ID=            # bedrock: optional model ID, inference profile ID or ARN; default amazon.nova-lite-v1:0
  # AWS credentials: standard AWS chain (AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY /
  # AWS_SESSION_TOKEN, AWS_PROFILE, or an attached IAM role)
```

- `getProvider(env)` reads `AI_PROVIDER` per request. An unknown value throws; the route catches it and returns the fallback, so a typo is visible as "explanation unavailable" rather than silently serving mock text.
- Environment variables are read only in server code. Nothing is exposed with `NEXT_PUBLIC_`.
- `app/api/explain/route.ts` sets `export const maxDuration = 60` so hosts that honour the route segment config allow the Bedrock worst case (about 30 seconds).
- The Bedrock identity needs `bedrock:InvokeModel` (Converse uses this permission) on the foundation model ARN and, for inference profiles, on the profile ARN as well. The model must be available to the account in `AWS_REGION`.
- `@aws-sdk/client-bedrock-runtime` is imported only from server code (`lib/ai/bedrock-provider.ts`, reached through the `/api/explain` route handler), so it is never part of a client bundle.
- `/api/explain` is unauthenticated. `explainRateLimiter` allows 10 valid requests per client IP per minute, keyed on the first `X-Forwarded-For` entry (then `X-Real-IP`). The state is in memory, per server instance, and the header can be spoofed unless the proxy overwrites it. Expired windows are removed from the front of the map on each request, and the map is capped at 10,000 live keys (`DEFAULT_MAX_KEYS`) by evicting the oldest, so a flood of spoofed keys cannot grow memory without bound. An evicted client's count restarts. A public deployment with a paid provider needs a shared limiter or authentication in front of the route.
- Build with `npm run build`, serve with `npm start`. Any Node.js host that runs Next.js 16 works (Node 20.9 or newer). Pages are static; the two API routes are dynamic.
- `lib/calculations/` has no framework dependencies, so it can be moved into a separate package or service later without changes.

---

## 9. Error Handling and Status Codes

| Endpoint | Condition | Status | Body |
|---|---|---|---|
| `/api/analyze` | valid input | 200 | `AnalysisResult` |
| `/api/analyze` | body is not JSON | 400 | `{ "error": "Invalid JSON body." }` |
| `/api/analyze` | schema validation fails | 400 | `{ "error": <first message>, "issues": [{ "path", "message" }] }` |
| `/api/explain` | valid input, AI succeeds | 200 | `{ success: true, source, explanation }` |
| `/api/explain` | valid input, AI fails in any way | 200 | `{ success: false, source: "fallback", explanation: null, error }` |
| `/api/explain` | body is not JSON | 400 | `{ "error": "Invalid JSON body." }` |
| `/api/explain` | no `input` in body | 400 | `{ "error": "Request body must include an input object." }` |
| `/api/explain` | invalid `input` | 400 | `{ error, issues }` as above |
| `/api/explain` | more than 10 valid requests per IP per minute | 429 | fallback shape with the rate-limit message, `Retry-After` header |

Client behaviour:

- `/analyze`: a 400 shows `body.error` in a danger banner. A network error or 5xx shows "We could not calculate the results right now. Please check your connection and try again." with a "Try again" button that resends the same input.
- `/explanation`: a fallback response, a 429, a timeout or an unreachable endpoint shows the amber fallback panel with "Try again", which clears the stored explanation and requests a new one.

---

## 10. Testing Strategy

`npm test` runs Vitest in Node. No test needs the network; live providers are tested with a mocked `fetch`.

| PRD §19 scenario or concern | Test file | What is asserted |
|---|---|---|
| Scenarios 1 to 3 (small, medium, large) | `tests/calculations/engine.test.ts` | Every impact metric and the planting requirement increase from 1 to 2 to 3; scenario 2 plants 625 |
| Scenario 4 (`treeCount: -50`) | `tests/validation/input-schema.test.ts`, `tests/api/analyze.test.ts` | Rejected with "Please enter a positive number of trees.", HTTP 400 |
| Scenario 5 (missing age and diameter) | `tests/validation/input-schema.test.ts` | Rejected with "Additional tree information is required for a more meaningful estimate." |
| Biomass equations | `tests/calculations/biomass.test.ts` | Each equation against independently written formulas and hand-checked values |
| Engine details | `tests/calculations/engine.test.ts` | Carbon chain, restoration rounding, considerations, warnings (including age 0), determinism |
| Prompt and schema | `tests/ai/prompt-schema.test.ts` | Prompt equals the PRD §15 block, payload contents, PRD §16 schema |
| AI pipeline | `tests/ai/explain.test.ts` | Retry once, fallback, overwrite of restoration numbers, JSON extraction |
| Providers | `tests/ai/providers.test.ts` | `getProvider`, Bedrock Converse request shape, abort signal, `AI_MODEL_ID` and region handling, error wrapping, per-region client with `maxAttempts: 1` |
| Endpoints | `tests/api/analyze.test.ts`, `tests/api/explain.test.ts` | Status codes, recomputation on the server, fallback for unknown or unconfigured providers, 429 rate limit |
| Client state | `tests/state/analysis-store.test.ts` | Storage round trip, validation, request de-duplication, client timeout, browsers without `AbortSignal.any`, synchronous fetch errors |
| Rate limit | `tests/rate-limit.test.ts` | Window reset, `Retry-After`, expiry pruning, expiry after a backwards clock step, key cap under a flood of keys, `clientKey` header precedence |
| UI | `tests/ui/growth-timeline.test.ts` | Timeline renders 1, 3 and 5 stages |

Manual end-to-end check: `AI_PROVIDER=mock npm run build && npm start`, then submit the form and walk through the five steps.

---

## 11. Guardrails

- No database. The only persistence is `sessionStorage` in the user's browser.
- No authentication and no personal data.
- One-way data flow: `/api/explain` never writes to or changes `/api/analyze` output.
- Always go through `AIProvider`. No vendor call inside a route handler or component.
- No GIS, maps, satellite imagery or species database. These are future levels (PRD §22).
- Disclaimers are static UI text, never generated by the AI.
