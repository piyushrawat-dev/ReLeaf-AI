/**
 * RestorationExample: worked example of the restoration model.
 * PRD §12: initial planting requirement = restoration target ÷ expected
 * survival rate, e.g. 500 ÷ 0.80 = 625 for the illustrative example computed
 * by the calculation engine (EXAMPLE_RESULT). PRD §12 / design.md §6: the
 * equivalence disclaimer is hardcoded static copy and cannot be dismissed.
 * Includes a seedling -> sapling -> mature growth timeline (multi-year horizon).
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import { AlertTriangle, Axe, Percent, Sprout } from "lucide-react";
import { AnimatedNumber, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { SectionHeading } from "./SectionHeading";

const { restorationTarget, survivalRate, initialPlantingRequirement, derivation } =
  EXAMPLE_RESULT.restoration;

const STAGES = [
  { label: "Trees removed", sub: "Restoration target", value: restorationTarget, suffix: "", icon: Axe },
  { label: "Expected survival", sub: "Planning assumption", value: survivalRate * 100, suffix: "%", icon: Percent },
  { label: "Trees to plant", sub: "Initial planting estimate", value: initialPlantingRequirement, suffix: "", icon: Sprout },
] as const;

// Year bands come from the same definition as the Restoration screen timeline.
const GLYPH_HEIGHTS = [18, 34, 56, 80];
const TIMELINE = EXAMPLE_RESULT.stages.map((stage, i) => ({
  label: stage.title,
  years: stage.when,
  height: GLYPH_HEIGHTS[i] ?? 80,
}));

function GrowthGlyph({ height, index }: { height: number; index: number }) {
  const reduced = useReducedMotion();
  const crown = 6 + height * 0.28;
  return (
    <svg viewBox="0 0 60 96" className="h-24 w-14" aria-hidden="true" fill="none">
      <path d="M8 92h44" stroke="#B08968" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
      <motion.g
        style={{ transformOrigin: "30px 92px" }}
        initial={reduced ? false : { scaleY: 0, opacity: 0 }}
        whileInView={{ scaleY: 1, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ delay: 0.2 + index * 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <path
          d={`M30 92V${92 - height}`}
          stroke="#B08968"
          strokeWidth={2 + index}
          strokeLinecap="round"
        />
        <circle cx="30" cy={92 - height} r={crown} fill={index > 1 ? "#2D6A4F" : "#74C69D"} />
        {index > 0 && (
          <circle cx={30 - crown * 0.6} cy={92 - height + crown * 0.5} r={crown * 0.6} fill="#52B788" />
        )}
      </motion.g>
    </svg>
  );
}

export function RestorationExample() {
  return (
    <section
      aria-labelledby="restoration-title"
      className="relative overflow-hidden bg-sand/60 py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="restoration-title"
          eyebrow="Restoration first"
          title="Every analysis ends on what it takes to restore"
          intro="Not every sapling survives. ReLeaf AI plans for that by dividing the restoration target by an expected survival rate, so the planting number accounts for losses from the start."
        />

        {/* target -> survival -> planting requirement */}
        <RevealGroup
          as="ol"
          stagger={0.2}
          className="mt-14 grid gap-4 md:grid-cols-3 md:gap-6"
        >
          {STAGES.map((stage, i) => {
            const Icon = stage.icon;
            const highlight = i === STAGES.length - 1;
            return (
              <RevealItem
                as="li"
                key={stage.label}
                className={`relative rounded-2xl border p-6 shadow-soft ${
                  highlight
                    ? "border-secondary/40 bg-primary text-white shadow-glow"
                    : "border-earth/15 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-semibold ${highlight ? "text-secondary-light" : "text-charcoal/65"}`}>
                    {stage.label}
                  </p>
                  <Icon
                    aria-hidden="true"
                    className={`h-5 w-5 ${highlight ? "text-secondary" : "text-earth"}`}
                  />
                </div>
                <p className={`mt-4 text-5xl ${highlight ? "text-white" : "text-primary"}`}>
                  <AnimatedNumber
                    value={stage.value}
                    decimals={0}
                    className="metric-value"
                    srSuffix={stage.suffix ? "percent" : "trees"}
                  />
                  {stage.suffix && (
                    <span className="metric-value" aria-hidden="true">
                      {stage.suffix}
                    </span>
                  )}
                </p>
                <p className={`mt-2 text-xs uppercase tracking-[0.14em] ${highlight ? "text-white/70" : "text-charcoal/65"}`}>
                  Estimated · {stage.sub}
                </p>
              </RevealItem>
            );
          })}
        </RevealGroup>

        {/* Derivation */}
        <Reveal delay={0.2} className="mt-8 flex flex-col items-center gap-2 text-center">
          <p className="text-sm text-charcoal/65">How the planting estimate is derived (illustrative example)</p>
          <p className="metric-value rounded-xl border border-primary/15 bg-white px-5 py-2.5 text-lg text-primary shadow-soft">
            {derivation}
          </p>
        </Reveal>

        {/* Non-dismissible equivalence disclaimer (design.md §6).
            Not wrapped in Reveal: it must render unconditionally. */}
        <div className="mx-auto mt-8 max-w-3xl">
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-amber/30 bg-amber-bg p-5"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-charcoal/80">
              This planting number is a planning estimate. It does not mean these
              trees are immediately ecologically equivalent to the mature trees
              removed.
            </p>
          </div>
        </div>

        {/* Growth timeline */}
        <div className="mt-16">
          <Reveal className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xl text-primary">Recovery takes years, not days</h3>
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary-light">
              Multi-year horizon
            </span>
          </Reveal>
          <ol className="grid grid-cols-2 gap-4 rounded-2xl border border-earth/15 bg-white p-6 shadow-soft sm:grid-cols-4">
            {TIMELINE.map((stage, i) => (
              <li key={stage.label} className="flex flex-col items-center text-center">
                <GrowthGlyph height={stage.height} index={i} />
                <p className="mt-2 font-heading text-base font-semibold text-primary">{stage.label}</p>
                <p className="metric-value text-xs text-charcoal/65">{stage.years}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-center text-xs text-charcoal/65">
            Illustrative only. Actual recovery depends on species, site conditions,
            survival, growth and ongoing care.
          </p>
        </div>
      </div>
    </section>
  );
}
