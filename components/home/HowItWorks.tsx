/**
 * HowItWorks: sticky scrollytelling walk-through of the four-step flow.
 * PRD §9 (user flow), §17 (screens), design.md §1 (numbers vs AI text look
 * different), §7 (motion respects prefers-reduced-motion).
 *
 * Desktop (lg+): the left column pins a "product window" that morphs per
 * step (inputs card -> calculator -> restoration plan -> AI panel) as the
 * steps on the right scroll past; useScroll progress picks the active step
 * and fills the progress line. Mobile: each step shows its own visual
 * inline. Reduced motion: no pinning, every step is shown statically with
 * its visual and the line fully drawn.
 *
 * Example values come from EXAMPLE_INPUT / EXAMPLE_RESULT (calculation
 * engine). The visuals are illustrations of the product screens and are
 * aria-hidden; the step text carries the meaning.
 *
 * Hydration: usePrefersReducedMotion() is false on the server and the
 * hydration pass, so both render the pinned layout with step 1 active.
 */

"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import {
  Bot,
  Calculator,
  Check,
  ClipboardList,
  ShieldCheck,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { AnimatedNumber, usePrefersReducedMotion } from "@/components/motion";
import { EXAMPLE_INPUT, EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { AREA_TYPE_LABELS, TREE_TYPE_LABELS } from "@/lib/validation/input-schema";
import { SectionHeading } from "./SectionHeading";
import { EASE_OUT, tx } from "./home-motion";

interface Step {
  icon: LucideIcon;
  title: string;
  body: string;
  detail: string[];
  ai?: boolean;
}

const STEPS: Step[] = [
  {
    icon: ClipboardList,
    title: "Describe the trees",
    body: "Tell us where the trees are and what they are like. No GIS or field survey data needed.",
    detail: ["Indian state and district", "Urban, rural or mixed area", "Count, average age, trunk diameter, tree type"],
  },
  {
    icon: Calculator,
    title: "Calculate the impact",
    body: "Transparent, documented formulas estimate biomass, stored carbon, CO₂ equivalent, annual sequestration loss and canopy loss.",
    detail: ["Allometric biomass estimate", "Every number labelled as an estimate", "Assumptions shown next to results"],
  },
  {
    icon: Sprout,
    title: "Plan the restoration",
    body: "The tool turns the loss into a planting requirement, adjusted for the share of saplings expected to survive.",
    detail: ["Restoration target", "Survival-adjusted planting number", "Multi-year restoration horizon"],
  },
  {
    icon: Bot,
    title: "Understand with AI",
    body: "AI explains what the calculated numbers mean for your location, with recommendations, assumptions and limitations.",
    detail: ["Plain-language summary", "Context-aware recommendations", "Never changes the numbers"],
    ai: true,
  },
];

const { impact, restoration } = EXAMPLE_RESULT;

/* ─── Product-window visuals, one per step ─── */

/** Staggered entrance for visual rows; instant under reduced motion. */
const rise = (i: number, reduced: boolean | null) => ({
  initial: { opacity: 0, y: 10 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: tx(reduced, { delay: 0.1 + i * 0.07, duration: 0.45, ease: EASE_OUT }),
});

function InputsVisual() {
  const reduced = useReducedMotion();
  const fields = [
    { label: "State", value: EXAMPLE_INPUT.state },
    { label: "District", value: EXAMPLE_INPUT.district },
    { label: "Area type", value: AREA_TYPE_LABELS[EXAMPLE_INPUT.areaType] },
    { label: "Tree type", value: TREE_TYPE_LABELS[EXAMPLE_INPUT.treeType] },
    { label: "Trees", value: EXAMPLE_INPUT.treeCount.toLocaleString("en-IN"), mono: true },
    { label: "Avg. age", value: `${EXAMPLE_INPUT.averageAge} yrs`, mono: true },
    { label: "Avg. diameter", value: `${EXAMPLE_INPUT.averageDiameter} cm`, mono: true },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {fields.map((f, i) => (
        <motion.div
          key={f.label}
          {...rise(i, reduced)}
          className={`rounded-xl border border-earth/15 bg-white px-3 py-2.5 ${i === 3 ? "col-span-2" : ""}`}
        >
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-charcoal/55">{f.label}</p>
          <p className={`mt-0.5 text-sm text-primary ${f.mono ? "metric-value" : "font-semibold"}`}>
            {f.value}
            {i === fields.length - 1 && (
              <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-primary align-middle" />
            )}
          </p>
        </motion.div>
      ))}
    </div>
  );
}

function CalculatorVisual() {
  const reduced = useReducedMotion();
  const rows = [
    { label: "Biomass", value: impact.biomass.total_tonnes, unit: "t" },
    { label: "Carbon stock", value: impact.carbon.total_tonnes, unit: "t C" },
    { label: "CO₂ equivalent", value: impact.co2e.total_tonnes, unit: "t CO₂e" },
    { label: "Sequestration loss", value: impact.sequestration.annualLossCO2e_tonnes, unit: "t / yr" },
    { label: "Canopy loss", value: impact.canopy.total_hectares, unit: "ha" },
  ];
  return (
    <ul className="space-y-2.5">
      {rows.map((r, i) => (
        <motion.li
          key={r.label}
          {...rise(i, reduced)}
          className="flex items-center justify-between gap-3 rounded-xl border border-earth/15 bg-white px-4 py-2.5"
        >
          <span className="flex items-center gap-2 text-sm font-medium text-charcoal/75">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary/20 text-primary">
              <Check className="h-3 w-3" />
            </span>
            {r.label}
          </span>
          <span className="text-sm text-primary">
            <AnimatedNumber value={r.value} decimals={1} className="metric-value" />{" "}
            <span className="text-xs text-charcoal/55">{r.unit}</span>
          </span>
        </motion.li>
      ))}
      <motion.li {...rise(rows.length, reduced)} className="pt-1 text-center text-[0.65rem] uppercase tracking-[0.14em] text-charcoal/55">
        Estimated · deterministic formulas
      </motion.li>
    </ul>
  );
}

/** Sprout icons in the plan visual; the share matching the target is derived from the example. */
const PLAN_ICONS = 25;
const PLAN_TARGET_ICONS = Math.round(
  (restoration.restorationTarget / restoration.initialPlantingRequirement) * PLAN_ICONS,
);

function PlanVisual() {
  const reduced = useReducedMotion();
  const terms = [
    { value: restoration.restorationTarget.toLocaleString("en-IN"), label: "target" },
    { op: "÷" },
    { value: restoration.survivalRate.toFixed(2), label: "survival" },
    { op: "=" },
    { value: restoration.initialPlantingRequirement.toLocaleString("en-IN"), label: "to plant", strong: true },
  ];
  return (
    <div className="flex h-full flex-col justify-center">
      <div className="flex flex-wrap items-end justify-center gap-1.5 sm:gap-3">
        {terms.map((t, i) =>
          "op" in t ? (
            <motion.span key={i} {...rise(i, reduced)} className="metric-value pb-6 text-xl text-charcoal/40 sm:text-2xl">
              {t.op}
            </motion.span>
          ) : (
            <motion.div
              key={i}
              {...rise(i, reduced)}
              className={`rounded-2xl px-2.5 py-3 text-center sm:px-4 ${
                t.strong ? "bg-primary text-white shadow-glow" : "border border-earth/15 bg-white text-primary"
              }`}
            >
              <p className="metric-value text-xl sm:text-3xl">{t.value}</p>
              <p className={`mt-1 text-[0.6rem] uppercase tracking-[0.14em] ${t.strong ? "text-secondary-light" : "text-charcoal/55"}`}>
                {t.label}
              </p>
            </motion.div>
          ),
        )}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-1.5">
        {Array.from({ length: PLAN_ICONS }, (_, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={tx(reduced, { delay: 0.5 + i * 0.025, duration: 0.3 })}
          >
            <Sprout className={`h-4 w-4 ${i >= PLAN_TARGET_ICONS ? "text-amber" : "text-primary-light"}`} />
          </motion.span>
        ))}
      </div>
      <p className="mt-3 text-center text-[0.65rem] uppercase tracking-[0.14em] text-charcoal/55">
        Extra saplings cover expected losses
      </p>
    </div>
  );
}

function AIVisual() {
  const reduced = useReducedMotion();
  return (
    <div className="relative h-full rounded-2xl border border-secondary/30 bg-linear-to-br from-secondary/15 via-mist to-white p-5">
      <span className="inline-flex items-center gap-1 rounded-full bg-secondary/25 px-2.5 py-1 text-xs font-semibold text-primary">
        <Bot className="h-3 w-3" />
        AI-generated
      </span>
      <motion.p {...rise(1, reduced)} className="mt-4 text-sm italic leading-relaxed text-charcoal/80">
        &ldquo;Removing these trees in {EXAMPLE_INPUT.district} would release an estimated{" "}
        {Math.round(impact.co2e.total_tonnes).toLocaleString("en-IN")} tonnes of CO₂ equivalent and reduce
        local shade. Planting {restoration.initialPlantingRequirement.toLocaleString("en-IN")} saplings
        allows for expected losses&hellip;&rdquo;
      </motion.p>
      <div className="mt-5 space-y-2">
        {["w-11/12", "w-4/5", "w-2/3"].map((w, i) => (
          <motion.div key={w} {...rise(2 + i, reduced)} className={`relative h-2.5 overflow-hidden rounded-full bg-secondary/20 ${w}`}>
            <span className="bg-shimmer absolute inset-0" />
          </motion.div>
        ))}
      </div>
      <p className="mt-5 flex items-center gap-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-primary-light">
        <ShieldCheck className="h-3 w-3" />
        Explains the numbers. Never changes them.
      </p>
    </div>
  );
}

const VISUALS = [InputsVisual, CalculatorVisual, PlanVisual, AIVisual];
const VISUAL_TITLES = ["New analysis", "Impact estimate", "Restoration plan", "AI explanation"];

function VisualFrame({ index, children }: { index: number; children: ReactNode }) {
  return (
    <div className="glass-light flex h-full flex-col overflow-hidden rounded-3xl shadow-lift">
      <div className="flex items-center gap-2 border-b border-earth/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-earth/30" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber/40" />
        <span className="h-2.5 w-2.5 rounded-full bg-secondary/60" />
        <span className="ml-3 text-xs font-semibold text-charcoal/60">
          Step {index + 1} · {VISUAL_TITLES[index]}
        </span>
      </div>
      <div className="flex-1 p-4 sm:p-5">{children}</div>
    </div>
  );
}

/* ─── Section ─── */

export function HowItWorks() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();
  const pinned = !reduced;
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const ActiveVisual = VISUALS[active];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="bg-aurora-light relative scroll-mt-20 py-24 md:py-32"
    >
      <div className="bg-dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="how-it-works-title"
          eyebrow="How it works"
          title="From a few inputs to a restoration plan in four steps"
          highlightWords={[6, 7]}
          intro="You describe the trees planned for removal, the calculator estimates the ecological impact, and every result ends on what it takes to restore."
        />

        <div className={`mt-16 grid grid-cols-[minmax(0,1fr)] gap-10 ${pinned ? "lg:grid-cols-2 lg:gap-16" : "mx-auto max-w-3xl"}`}>
          {pinned && (
            <div className="hidden lg:block" aria-hidden="true">
              <div className="sticky top-28 h-[28rem]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    className="h-full"
                    initial={{ opacity: 0, y: 24, scale: 0.97, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -16, scale: 0.98, filter: "blur(4px)" }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                  >
                    <VisualFrame index={active}>
                      <ActiveVisual />
                    </VisualFrame>
                  </motion.div>
                </AnimatePresence>
                {/* Step dots under the window */}
                <div className="mt-5 flex justify-center gap-2">
                  {STEPS.map((s, i) => (
                    <span
                      key={s.title}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        i === active ? "w-8 bg-primary-light" : "w-1.5 bg-primary/20"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <ol ref={listRef} className="relative min-w-0">
            {/* Track + scroll-linked progress line */}
            <span aria-hidden="true" className="absolute bottom-8 left-6 top-8 w-px bg-primary/10" />
            <motion.span
              aria-hidden="true"
              data-noscript-reveal=""
              className="absolute bottom-8 left-6 top-8 w-px origin-top bg-linear-to-b from-secondary via-primary-light to-primary"
              style={{ scaleY: reduced ? 1 : scrollYProgress }}
            />

            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const Visual = VISUALS[i];
              const isActive = !pinned || i === active;
              return (
                <li
                  key={step.title}
                  className={`relative min-w-0 pb-10 pl-14 last:pb-0 sm:pl-16 ${pinned ? "lg:flex lg:min-h-[68vh] lg:items-center lg:pb-0" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-soft transition-all duration-500 ${
                      pinned ? "lg:top-1/2 lg:-translate-y-1/2" : ""
                    } ${
                      isActive
                        ? step.ai
                          ? "border-secondary/40 bg-secondary/25 text-primary shadow-glow"
                          : "border-primary bg-primary text-white shadow-glow"
                        : "border-primary/10 bg-white text-primary"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div
                    className={`w-full min-w-0 rounded-2xl border p-5 transition-all sm:p-6 duration-500 ${
                      step.ai ? "border-secondary/30 bg-secondary/5" : "border-earth/15 bg-white"
                    } ${
                      isActive
                        ? "shadow-lift"
                        : "shadow-soft lg:scale-[0.97] lg:opacity-45"
                    }`}
                  >
                    <p className="metric-value text-xs text-primary-light">
                      Step {String(i + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 text-2xl text-primary">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{step.body}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {step.detail.map((d) => (
                        <li key={d} className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary-light">
                          {d}
                        </li>
                      ))}
                    </ul>
                    {/* Inline visual: mobile always, desktop only when not pinned */}
                    <div className={`mt-6 ${pinned ? "lg:hidden" : ""}`} aria-hidden="true">
                      <VisualFrame index={i}>
                        <Visual />
                      </VisualFrame>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
