/**
 * RestorationExample: worked example of the restoration model.
 * PRD §12: initial planting requirement = restoration target ÷ expected
 * survival rate (500 ÷ 0.80 = 625 for the illustrative example computed by
 * the calculation engine, EXAMPLE_RESULT.restoration.derivation).
 * design.md §6: the equivalence disclaimer is hardcoded static copy, cannot
 * be dismissed and is rendered outside every animation wrapper.
 *
 * Motion: the equation terms slide in, a "forest grid" of dots fills in to
 * show the planting requirement (one dot per TREES_PER_DOT trees, so the dot
 * count stays small), and the growth timeline line draws as it scrolls past
 * while trees grow at each stage. Reduced motion shows the final state.
 */

"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, type Variants } from "motion/react";
import { AlertTriangle } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/motion";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { SectionHeading } from "./SectionHeading";
import { EASE_OUT, IN_VIEW, tx } from "./home-motion";

const { restorationTarget, survivalRate, initialPlantingRequirement, derivation } =
  EXAMPLE_RESULT.restoration;

/** Rendering scale for the forest grid: keeps the dot count small for performance. */
const TREES_PER_DOT = 5;
const TOTAL_DOTS = Math.ceil(initialPlantingRequirement / TREES_PER_DOT);
const TARGET_DOTS = Math.ceil(restorationTarget / TREES_PER_DOT);
const EXTRA_TREES = initialPlantingRequirement - restorationTarget;

const fmt = (n: number) => n.toLocaleString("en-IN");

const TERMS = [
  { kind: "term", value: fmt(restorationTarget), label: "Restoration target", sub: "Trees removed", from: { x: -40, y: 0 } },
  { kind: "op", value: "÷" },
  { kind: "term", value: survivalRate.toFixed(2), label: "Expected survival", sub: "Planning assumption", from: { x: 0, y: 40 } },
  { kind: "op", value: "=" },
  { kind: "term", value: fmt(initialPlantingRequirement), label: "Trees to plant", sub: "Initial planting estimate", from: { x: 40, y: 0 }, strong: true },
] as const;

// Year bands come from the same definition as the Restoration screen timeline.
const GLYPH_HEIGHTS = [16, 30, 46, 60];
const TIMELINE = EXAMPLE_RESULT.stages.map((stage, i) => ({
  label: stage.title,
  years: stage.when,
  body: stage.body,
  height: GLYPH_HEIGHTS[i] ?? 60,
}));

function Equation() {
  const reduced = useReducedMotion();
  return (
    <div className="mt-14">
      <ol
        aria-label={`How the planting estimate is derived: ${derivation}`}
        className="flex flex-col items-stretch gap-3 md:flex-row md:items-center md:justify-center md:gap-4"
      >
        {TERMS.map((t, i) =>
          t.kind === "op" ? (
            <motion.li
              key={i}
              aria-hidden="true"
              className="metric-value self-center text-4xl text-earth md:text-5xl"
              initial={{ opacity: 0, scale: 0.4 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={IN_VIEW}
              transition={tx(reduced, { delay: 0.35 + i * 0.12, duration: 0.5, ease: EASE_OUT })}
            >
              {t.value}
            </motion.li>
          ) : (
            <motion.li
              key={i}
              className={`relative rounded-3xl border px-7 py-6 text-center md:min-w-[12rem] ${
                "strong" in t
                  ? "border-secondary/40 bg-primary text-white shadow-glow"
                  : "border-earth/15 bg-white text-primary shadow-soft"
              }`}
              initial={{ opacity: 0, ...t.from }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={IN_VIEW}
              transition={tx(reduced, { delay: i * 0.15, duration: 0.8, ease: EASE_OUT })}
            >
              <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${"strong" in t ? "text-secondary-light" : "text-charcoal/60"}`}>
                {t.label}
              </p>
              <p className="metric-value mt-2 text-5xl md:text-6xl">{t.value}</p>
              <p className={`mt-2 text-[0.65rem] uppercase tracking-[0.14em] ${"strong" in t ? "text-white/70" : "text-charcoal/60"}`}>
                Estimated · {t.sub}
              </p>
            </motion.li>
          ),
        )}
      </ol>
      <p className="mt-5 text-center text-sm text-charcoal/65">
        Illustrative example: <span className="metric-value text-primary">{derivation}</span>
      </p>
    </div>
  );
}

const gridVariants = (reduced: boolean | null): Variants => ({
  hidden: {},
  visible: { transition: reduced ? {} : { staggerChildren: 0.012, delayChildren: 0.2 } },
});

const dotVariants = (reduced: boolean | null): Variants => ({
  hidden: { opacity: 0, scale: 0 },
  visible: { opacity: 1, scale: 1, transition: tx(reduced, { duration: 0.35, ease: EASE_OUT }) },
});

function ForestGrid() {
  const reduced = useReducedMotion();
  return (
    <div className="rounded-3xl border border-earth/15 bg-white p-6 shadow-soft md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl text-primary">What {fmt(initialPlantingRequirement)} saplings look like</h3>
        <p className="metric-value text-xs text-charcoal/60">1 dot = {TREES_PER_DOT} trees</p>
      </div>
      <motion.div
        aria-hidden="true"
        className="mt-6 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(25,minmax(0,1fr))] sm:gap-2"
        variants={gridVariants(reduced)}
        initial="hidden"
        whileInView="visible"
        viewport={IN_VIEW}
      >
        {Array.from({ length: TOTAL_DOTS }, (_, i) => (
          <motion.span
            key={i}
            variants={dotVariants(reduced)}
            className={`aspect-square rounded-full ${
              i < TARGET_DOTS
                ? "bg-linear-to-br from-secondary to-primary-light"
                : "bg-linear-to-br from-amber/70 to-amber"
            }`}
          />
        ))}
      </motion.div>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal/75">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-primary-light" aria-hidden="true" />
          <span className="metric-value text-primary">{fmt(restorationTarget)}</span> replace the trees removed
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-amber" aria-hidden="true" />
          <span className="metric-value text-primary">{fmt(EXTRA_TREES)}</span> extra to cover expected sapling losses (
          {Math.round(survivalRate * 100)}% survival)
        </li>
      </ul>
    </div>
  );
}

function GrowthGlyph({ height, index }: { height: number; index: number }) {
  const reduced = useReducedMotion();
  const crown = 6 + height * 0.28;
  return (
    <svg viewBox="0 0 60 96" className="h-28 w-16" aria-hidden="true" fill="none">
      <defs>
        <radialGradient id={`glyph-crown-${index}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={index > 1 ? "#52B788" : "#B7E4C7"} />
          <stop offset="100%" stopColor={index > 1 ? "#1B4332" : "#52B788"} />
        </radialGradient>
      </defs>
      <path d="M8 92h44" stroke="#B08968" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
      <motion.g
        style={{ transformOrigin: "30px 92px" }}
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={IN_VIEW}
        transition={tx(reduced, { delay: 0.2 + index * 0.3, duration: 0.9, ease: [0.34, 1.56, 0.64, 1] })}
      >
        <path d={`M30 92V${92 - height}`} stroke="#B08968" strokeWidth={2 + index} strokeLinecap="round" />
        <circle cx="30" cy={92 - height} r={crown} fill={`url(#glyph-crown-${index})`} />
        {index > 0 && (
          <circle cx={30 - crown * 0.6} cy={92 - height + crown * 0.5} r={crown * 0.6} fill="#52B788" />
        )}
        {index > 1 && (
          <circle cx={30 + crown * 0.6} cy={92 - height + crown * 0.45} r={crown * 0.55} fill="#40916C" />
        )}
      </motion.g>
    </svg>
  );
}

function GrowthTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 50%"] });

  return (
    <div ref={ref} className="mt-16">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-2xl text-primary">Recovery takes years, not days</h3>
        <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary-light">
          Multi-year horizon
        </span>
      </div>
      <div className="relative rounded-3xl border border-earth/15 bg-white p-6 shadow-soft">
        {/* Timeline line drawn by scroll position (sm+) */}
        <div aria-hidden="true" className="absolute left-[calc(1.5rem+(100%-3rem)*0.125)] right-[calc(1.5rem+(100%-3rem)*0.125)] top-[9.3rem] hidden h-0.5 rounded-full bg-earth/15 sm:block">
          <motion.div
            data-noscript-reveal=""
            className="h-full origin-left rounded-full bg-linear-to-r from-secondary to-primary"
            style={{ scaleX: reduced ? 1 : scrollYProgress }}
          />
        </div>
        <ol className="relative grid grid-cols-2 gap-6 sm:grid-cols-4">
          {TIMELINE.map((stage, i) => (
            <li key={stage.label} className="flex flex-col items-center text-center">
              <GrowthGlyph height={stage.height} index={i} />
              <span aria-hidden="true" className="relative z-[1] mt-2 h-3 w-3 rounded-full border-2 border-white bg-primary-light shadow-soft" />
              <p className="mt-3 font-heading text-base font-semibold text-primary">{stage.label}</p>
              <p className="metric-value text-xs text-charcoal/65">{stage.years}</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/60">{stage.body}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-4 text-center text-xs text-charcoal/65">
        Illustrative only. Actual recovery depends on species, site conditions,
        survival, growth and ongoing care.
      </p>
    </div>
  );
}

export function RestorationExample() {
  return (
    <section aria-labelledby="restoration-title" className="relative overflow-hidden bg-sand/60 py-24 md:py-32">
      <div className="bg-dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="restoration-title"
          eyebrow="Restoration first"
          title="Every analysis ends on what it takes to restore"
          highlightWords={[4, 5, 6, 7, 8]}
          intro="Not every sapling survives. ReLeaf AI divides the restoration target by an expected survival rate, so the planting number accounts for losses from the start."
        />

        <Equation />

        {/* Non-dismissible equivalence disclaimer (design.md §6).
            Not wrapped in any motion element: it must render unconditionally. */}
        <div className="mx-auto mt-10 max-w-3xl">
          <div role="note" className="flex items-start gap-3 rounded-2xl border border-amber/30 bg-amber-bg p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-charcoal/80">
              This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <ForestGrid />
        </div>

        <GrowthTimeline />
      </div>
    </section>
  );
}
