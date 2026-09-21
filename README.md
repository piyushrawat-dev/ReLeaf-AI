# 🌳 ReLeaf AI

> **Measure the Impact. Plan the Restoration.**  
> An evidence-based ecological impact estimator and restoration planning system.

---

## 🧭 Core Architectural Philosophy

> *"The calculator produces the numbers. The AI explains the numbers. The user makes the decision."*  
> — PRD §25

ReLeaf AI enforces a strict separation between deterministic calculations and generative AI:
- **Calculation Engine**: Deterministic, allometric-formula-based computational module with **zero LLM dependency**.
- **AI Explanation Layer**: Generative insight provider that interprets verified calculations and provides contextual restoration guidance, without ever computing or altering the numerical results.

---

## ✨ Features & User Journey

ReLeaf AI is structured as a guided 5-stage ecological assessment workflow:

1. **Screen 1 — Input & Scenario Definition**
   - Location context (State, District, Urban/Rural/Mixed area type).
   - Dendrometric parameters (Tree count, average age, trunk diameter, tree classification).
   - Strict client-side and server-side validation via shared Zod schemas.

2. **Screen 2 — Ecological Impact Dashboard**
   - **Above-Ground Biomass (AGB)** via Chave et al. / IPCC allometric models.
   - **Total Carbon Stock** & **CO₂ Equivalent (CO₂e)**.
   - **Annual Sequestration Loss** & **Canopy Cover Disruption**.
   - Transparent formula tooltips and non-dismissible confidence caveats.

3. **Screen 3 — Restorative Action Plan**
   - Minimum replacement targets incorporating survival rate adjustments ($N = \lceil N_{target} / S \rceil$).
   - Explicit inline mathematical derivations (e.g., survival rate penalties).
   - Eco-zone sensitive native species recommendations and ecological equivalence disclaimers.

4. **Screen 4 — AI Explanation & Context**
   - Contextual synthesis of ecological trade-offs, soil/hydrological impacts, and local ecosystem risks.
   - Distinct AI styling with clear confidence metrics, explicit assumptions, and methodology limitations.
   - Graceful offline/fallback support via mock providers.

5. **Screen 5 — Responsible AI & Governance**
   - Deep transparency report documenting fairness considerations, uncertainty propagation, privacy protections, and human-in-the-loop oversight.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/) + [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Validation**: [Zod](https://zod.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Fonts**: Fraunces (Headings), Inter (Body), IBM Plex Mono (Data & Numeral Displays)

---

## 📁 Repository Structure

```
releaf-ai/
├── app/
│   ├── api/
│   │   ├── analyze/        # Deterministic calculation endpoint
│   │   └── explain/        # Structured AI explanation endpoint
│   ├── explanation/        # Screen 4: AI Contextual Explanation
│   ├── impact/             # Screen 2: Impact Dashboard
│   ├── responsible-ai/     # Screen 5: Responsible AI & Ethics
│   ├── restoration/        # Screen 3: Restoration Planning
│   ├── globals.css         # Theme tokens, custom utility classes
│   ├── layout.tsx          # Root layout with ScenarioStepper & Footer
│   └── page.tsx            # Screen 1: Input & Scenario Form
├── components/
│   ├── AIExplanationPanel.tsx
│   ├── AssumptionBadge.tsx
│   ├── Footer.tsx
│   ├── InputForm.tsx
│   ├── MetricCard.tsx
│   ├── ResponsibleAISection.tsx
│   ├── RestorationSummaryCard.tsx
│   └── ScenarioStepper.tsx
├── docs/
│   ├── PRD.md              # Product Requirements Document
│   ├── architecture.md     # System Architecture & Technical Specifications
│   └── design.md           # UI/UX & Design System Reference
├── lib/
│   ├── data/
│   │   └── indian-states.ts
│   ├── types/
│   │   └── index.ts
│   └── validation/
│       └── input-schema.ts
├── .env.example
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.17+ or 20+
- npm, yarn, or pnpm

### 1. Clone & Install

```bash
git clone https://github.com/piyushrawat-dev/ReLeaf-AI.git
cd ReLeaf-AI
npm install
```

### 2. Configure Environment

Copy the example environment file:
```bash
cp .env.example .env.local
```

Configure your chosen AI provider in `.env.local`:
```env
# AI Provider: "mock" (offline demo) | "granite" | "watsonx"
AI_PROVIDER=mock
```

### 3. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```

---

## 📖 Specifications & Architecture

Comprehensive design and system documents are included in the [`docs/`](./docs) directory:
- [Product Requirements Document (PRD)](./docs/PRD.md)
- [System Architecture](./docs/architecture.md)
- [Design System & UI Specs](./docs/design.md)

---

## ⚖️ License & Ethics

ReLeaf AI is built adhering to responsible AI guidelines: all models communicate estimates and ranges rather than absolute certainties, formulas are open and auditable, and ecological restoration is prioritized over mere quantification.
