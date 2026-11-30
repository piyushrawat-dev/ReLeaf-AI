/**
 * HowItWorks: the four steps of an analysis with a sticky product window.
 * PRD §5 (user flow), §11-§13; design.md §4 (Home), §7 (Motion item 5:
 * pinned How it works section).
 *
 * Desktop (lg+): the steps scroll past on the left while a flat white
 * "product window" stays sticky on the right and crossfades between four
 * small mock screens (form, impact figures, planting equation, AI panel).
 * Scroll position through the list picks the active step (activeStepFor);
 * the solid line beside the numbers steps to the active step with a short
 * eased transition, so it marks the step, not the scroll position.
 * Mobile and tablet: a stacked list with each mock under its step,
 * revealed on scroll, nothing sticky. Reduced motion: no pinning; every
 * step is shown with its mock in final state.
 *
 * Mock values come from EXAMPLE_INPUT / EXAMPLE_RESULT and constants.ts.
 * The mocks are aria-hidden illustrations; the step text carries the meaning.
 * Target of the Intro's "How it works" link (id="how-it-works").
 *
 * Layout: the pinned or stacked choice is pure CSS (`motion-safe:lg:`
 * variants), so the server markup already fits both preferences and
 * reduced-motion users never see a layout swap after hydration. JS only
 * changes colours and the line's scale.
 */

"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { AIBadge } from "@/components/AIExplanationPanel";
import { AnimatedNumber, SplitText, usePrefersReducedMotion } from "@/components/motion";
import { EASE_OUT } from "@/components/motion/Reveal";
import { plantingGridScale } from "@/components/restoration/planting-grid";
import { CARBON_FRACTION, DEFAULT_SURVIVAL_RATE } from "@/lib/calculations/constants";
import { EXAMPLE_INPUT, EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { AREA_TYPE_LABELS, TREE_TYPE_LABELS } from "@/lib/validation/input-schema";

interface Step {
  title: string;
  body: string;
  detail: string[];
  path: string;
}

export const HOW_IT_WORKS_STEPS: Step[] = [
  {
    title: "Describe the trees",
    body: "Give the state, district, area type, tree count, average age, trunk diameter and tree type. No survey data is needed.",
    detail: ["Indian state and district", "Urban, rural or mixed area", "Count, age, diameter, type"],
    path: "/analyze",
  },
  {
    title: "Calculate the impact",
    body: "Documented formulas estimate biomass, stored carbon, CO₂ equivalent, lost annual sequestration and canopy area.",
    detail: ["Allometric biomass", "Every figure labelled as an estimate", "Assumptions shown with results"],
    path: "/impact",
  },
  {
    title: "Plan the restoration",
    body: "The planting requirement is adjusted for expected sapling survival and paired with location-aware considerations.",
    detail: ["Restoration target", "Survival-adjusted planting number", "Multi-year horizon"],
    path: "/restoration",
  },
  {
    title: "Read the explanation",
    body: "An AI model summarises the calculated figures in plain language. It does not produce or change any number.",
    detail: ["Plain-language summary", "Recommendations", "Assumptions and limits"],
    path: "/explanation",
  },
];

/**
 * Maps scroll progress through the step list (0 to 1) to the active step
 * index, clamped to [0, count - 1].
 */
export function activeStepFor(progress: number, count: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

const { impact, restoration } = EXAMPLE_RESULT;
const fmt = (value: number, digits = 0) => value.toLocaleString("en-IN", { maximumFractionDigits: digits });

/** Staggered entrance for mock rows; instant under reduced motion. */
function rise(i: number, reduced: boolean | null) {
  return {
    initial: { opacity: 0, y: 8 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: reduced ? { duration: 0 } : { delay: 0.08 + i * 0.06, duration: 0.4, ease: EASE_OUT },
  };
}

/* Mock screens, one per step */

function FormMock() {
  const reduced = useReducedMotion();
  const fields = [
    { label: "State", value: EXAMPLE_INPUT.state },
    { label: "District", value: EXAMPLE_INPUT.district },
    { label: "Area type", value: AREA_TYPE_LABELS[EXAMPLE_INPUT.areaType] },
    { label: "Number of trees", value: fmt(EXAMPLE_INPUT.treeCount), mono: true },
    { label: "Tree type", value: TREE_TYPE_LABELS[EXAMPLE_INPUT.treeType], wide: true },
    { label: "Average age (years)", value: String(EXAMPLE_INPUT.averageAge), mono: true },
    { label: "Average diameter (cm)", value: String(EXAMPLE_INPUT.averageDiameter), mono: true },
  ];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
      {fields.map((f, i) => (
        <motion.div key={f.label} {...rise(i, reduced)} className={f.wide ? "col-span-2" : ""}>
          <p className="text-xs text-charcoal/70">{f.label}</p>
          <p
            className={`mt-1 truncate rounded-md border border-charcoal/15 bg-white px-3 py-1.5 text-sm text-charcoal ${
              f.mono ? "metric-value" : ""
            }`}
          >
            {f.value}
          </p>
        </motion.div>
      ))}
      <motion.div {...rise(fields.length, reduced)} className="col-span-2 mt-2">
        <span className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">
          Analyze Impact
        </span>
      </motion.div>
    </div>
  );
}

function ImpactMock() {
  const reduced = useReducedMotion();
  const tiles = [
    { label: "Stored carbon", value: impact.carbon.total_tonnes, digits: 1, unit: "t C" },
    { label: "CO₂ equivalent", value: impact.co2e.total_tonnes, digits: 1, unit: "t CO₂e" },
    { label: "Annual sequestration lost", value: impact.sequestration.annualLossCO2e_tonnes, digits: 1, unit: "t CO₂e per year" },
    { label: "Canopy area (approx.)", value: impact.canopy.total_hectares, digits: 2, unit: "ha" },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t, i) => (
          <motion.div key={t.label} {...rise(i, reduced)} className="rounded-md border border-charcoal/10 bg-white p-3">
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <p className="text-xs text-charcoal/75">{t.label}</p>
              <span className="rounded border border-amber/40 bg-amber-bg px-1.5 text-[0.65rem] font-medium text-amber-ink">
                Estimate
              </span>
            </div>
            <p className="mt-2 text-primary">
              <AnimatedNumber value={t.value} maximumFractionDigits={t.digits} className="metric-value text-xl" />
            </p>
            <p className="text-xs text-charcoal/70">{t.unit}</p>
          </motion.div>
        ))}
      </div>
      <motion.p {...rise(tiles.length, reduced)} className="mt-4 text-xs leading-relaxed text-charcoal/70">
        From {fmt(impact.biomass.total_tonnes, 1)} t of above-ground biomass, carbon fraction {CARBON_FRACTION}.
      </motion.p>
    </div>
  );
}

/** Mini planting grid for the plan mock: at most 40 dots. */
const MINI_GRID = plantingGridScale(restoration.initialPlantingRequirement, restoration.restorationTarget, 40);

function PlanMock() {
  const reduced = useReducedMotion();
  const terms = [
    { value: fmt(EXAMPLE_INPUT.treeCount), label: "trees removed" },
    { op: "÷" },
    { value: DEFAULT_SURVIVAL_RATE.toFixed(2), label: "survival" },
    { op: "=" },
    { value: fmt(restoration.initialPlantingRequirement), label: "to plant", strong: true },
  ];
  return (
    <div>
      <div className="flex items-start justify-center gap-1.5 sm:gap-2">
        {terms.map((t, i) =>
          "op" in t ? (
            <motion.span key={i} {...rise(i, reduced)} className="metric-value pt-2.5 text-lg text-charcoal/60 sm:pt-3 sm:text-xl">
              {t.op}
            </motion.span>
          ) : (
            <motion.div
              key={i}
              {...rise(i, reduced)}
              className={`min-w-0 rounded-md px-2 py-2.5 text-center sm:px-3 ${
                t.strong ? "bg-primary text-white" : "border border-charcoal/15 bg-white text-primary"
              }`}
            >
              <p className="metric-value text-xl sm:text-2xl">{t.value}</p>
              <p className={`mt-0.5 text-xs ${t.strong ? "text-secondary-light" : "text-charcoal/70"}`}>{t.label}</p>
            </motion.div>
          ),
        )}
      </div>
      <div className="mx-auto mt-6 grid max-w-sm grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5">
        {Array.from({ length: MINI_GRID.totalDots }, (_, i) => (
          <motion.span
            key={i}
            data-noscript-reveal=""
            className={`aspect-square rounded-full ${i < MINI_GRID.targetDots ? "bg-primary-light" : "bg-amber"}`}
            initial={{ opacity: 0, scale: 0.4 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={reduced ? { duration: 0 } : { delay: 0.45 + Math.floor(i / 16) * 0.12 + (i % 16) * 0.015, duration: 0.3, ease: EASE_OUT }}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-charcoal/70">
        1 dot = {MINI_GRID.treesPerDot} trees. Amber dots cover expected sapling losses.
      </p>
    </div>
  );
}

function AIMock() {
  const reduced = useReducedMotion();
  return (
    <div className="rounded-lg border border-secondary/40 border-l-4 border-l-secondary bg-mist p-4">
      <AIBadge />
      <motion.p {...rise(1, reduced)} className="mt-3 text-sm leading-relaxed text-charcoal">
        Removing these trees in {EXAMPLE_INPUT.district} would release an estimated{" "}
        {fmt(impact.co2e.total_tonnes)} tonnes of CO₂ equivalent over time and reduce local shade.
        Planting {fmt(restoration.initialPlantingRequirement)} saplings allows for expected losses.
      </motion.p>
      <motion.ul {...rise(2, reduced)} className="mt-3 space-y-1.5 text-sm text-charcoal/80">
        <li>Recommendations for the location</li>
        <li>Assumptions behind the figures</li>
        <li>Limitations of the estimate</li>
      </motion.ul>
      <motion.p {...rise(3, reduced)} className="mt-4 flex items-center gap-1.5 text-xs font-medium text-primary">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Explains the calculated figures. Never changes them.
      </motion.p>
    </div>
  );
}

const MOCKS = [FormMock, ImpactMock, PlanMock, AIMock];

function ProductWindow({ index, children }: { index: number; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-charcoal/10 bg-white shadow-soft">
      <div className="flex items-center gap-3 border-b border-charcoal/10 bg-sand/50 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-charcoal/15" />
        </span>
        <span className="metric-value truncate rounded bg-white px-2 py-0.5 text-xs text-charcoal/75">
          {HOW_IT_WORKS_STEPS[index].path}
        </span>
        <span className="ml-auto shrink-0 text-xs text-charcoal/70">
          Step {index + 1} of {HOW_IT_WORKS_STEPS.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-center p-4 sm:p-5">{children}</div>
    </div>
  );
}

export function HowItWorks() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 50%", "end 50%"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = activeStepFor(v, HOW_IT_WORKS_STEPS.length);
    setActive((prev) => (prev === next ? prev : next));
  });

  const ActiveMock = MOCKS[active];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-16 border-b border-charcoal/10 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl py-14 lg:py-20">
        <SplitText
          as="h2"
          id="how-it-works-heading"
          className="font-heading text-2xl text-primary sm:text-3xl"
          text="How it works"
        />
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal/80">
          Four steps take you from a description of the trees to a restoration
          plan and a plain-language explanation.
        </p>

        <div
          className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 motion-reduce:max-w-3xl motion-safe:lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] motion-safe:lg:gap-16"
        >
          <ol ref={listRef} className="relative min-w-0">
            <span aria-hidden="true" className="absolute bottom-4 left-4 top-4 w-px bg-charcoal/10 lg:bottom-5 lg:left-5 lg:top-5" />
            <motion.span
              aria-hidden="true"
              data-noscript-reveal=""
              className="absolute bottom-4 left-4 top-4 w-px origin-top bg-primary lg:bottom-5 lg:left-5 lg:top-5"
              initial={false}
              animate={{ scaleY: reduced ? 1 : (active + 1) / HOW_IT_WORKS_STEPS.length }}
              transition={reduced ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }}
            />
            {HOW_IT_WORKS_STEPS.map((step, i) => {
              const Mock = MOCKS[i];
              const isActive = reduced || i === active;
              return (
                <li
                  key={step.title}
                  className="relative min-w-0 pb-12 pl-12 last:pb-0 lg:pl-16 motion-safe:lg:flex motion-safe:lg:min-h-[62vh] motion-safe:lg:items-center motion-safe:lg:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className={`metric-value absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-md border text-sm transition-colors duration-200 motion-safe:lg:top-1/2 motion-safe:lg:-translate-y-1/2 lg:h-10 lg:w-10 ${isActive ? "border-primary bg-primary text-white" : "border-charcoal/15 bg-white text-charcoal/70"}`}
                  >
                    {i + 1}
                  </span>
                  <div
                    className={`w-full min-w-0 transition-colors lg:border-l-2 lg:pl-5 duration-200 ${
                      isActive ? "border-primary" : "border-charcoal/10"
                    }`}
                  >
                    <h3 className="font-heading text-xl text-primary sm:text-2xl">{step.title}</h3>
                    <p className="mt-2 max-w-md text-base leading-relaxed text-charcoal/80">{step.body}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {step.detail.map((d) => (
                        <li key={d} className="rounded-md border border-charcoal/10 bg-white px-2.5 py-1 text-xs text-charcoal/80">
                          {d}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 motion-safe:lg:hidden" aria-hidden="true">
                      <ProductWindow index={i}>
                        <Mock />
                      </ProductWindow>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="hidden motion-safe:lg:block" aria-hidden="true">
            <div className="sticky top-[calc(50vh-12rem)] h-[26rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  className="h-full"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
                >
                  <ProductWindow index={active}>
                    <ActiveMock />
                  </ProductWindow>
                </motion.div>
              </AnimatePresence>
              <div className="mt-4 flex justify-center gap-2">
                {HOW_IT_WORKS_STEPS.map((s, i) => (
                  <span
                    key={s.title}
                    className={`h-1 w-6 rounded-full transition-colors duration-200 ${
                      i === active ? "bg-primary" : "bg-charcoal/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
