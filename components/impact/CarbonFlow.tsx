/**
 * CarbonFlow: the conversion chain Biomass -> Carbon stock -> CO₂e.
 * PRD §11.2-11.3, design.md §1 (numbers labelled "Estimated"), §7 (Motion
 * item 8: the three steps reveal in sequence and solid connector lines
 * draw; no travelling dot, no glow).
 *
 * An ordered list of three steps, each with its quantity, the step applied
 * to the previous one and the resulting value in tonnes as text, so the
 * chain reads correctly without the visuals. All factors and values come
 * from the ImpactReport, so the chain always matches the metric cards
 * above it. Once in view each step's connector draws (scaleX on wide
 * screens, scaleY when stacked), the step fades up and its value counts up
 * (AnimatedNumber). Connectors are aria-hidden and carry
 * data-noscript-reveal; reduced motion shows the final chain.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { AnimatedNumber } from "@/components/motion";
import { EASE_OUT } from "@/components/motion/Reveal";
import type { ImpactReport } from "@/lib/types";

interface CarbonFlowProps {
  report: ImpactReport;
}

const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 1 });

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.35, delayChildren: 0.1 } },
};
const step: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.2 } },
};
const line: Variants = {
  hidden: { opacity: 0, scaleX: 0, scaleY: 0 },
  visible: { opacity: 1, scaleX: 1, scaleY: 1, transition: { duration: 0.35, ease: EASE_OUT } },
};
const card: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};
const instant: Variants = {
  hidden: { opacity: 0, y: 12, scaleX: 0, scaleY: 0 },
  visible: { opacity: 1, y: 0, scaleX: 1, scaleY: 1, transition: { duration: 0 } },
};

export function CarbonFlow({ report }: CarbonFlowProps) {
  const reduced = useReducedMotion();
  const rows = [
    { label: "Above-ground biomass", step: "Allometric equation", value: report.biomass.total_tonnes },
    { label: "Carbon stock", step: `Biomass × ${report.carbon.carbonFraction}`, value: report.carbon.total_tonnes },
    { label: "CO₂ equivalent", step: "Carbon × 44/12", value: report.co2e.total_tonnes },
  ];

  return (
    <section aria-labelledby="carbon-chain-title" className="rounded-lg border border-charcoal/10 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="carbon-chain-title" className="font-body text-base font-semibold text-charcoal">
          From biomass to CO₂ equivalent
        </h2>
        <span className="text-xs font-semibold text-amber-ink">Estimated</span>
      </div>

      <motion.ol
        className="grid gap-4 md:grid-cols-3 md:gap-8"
        variants={reduced ? undefined : container}
        initial="hidden"
        {...(reduced ? { animate: "visible" } : { whileInView: "visible", viewport: { once: true, amount: 0.4 } })}
      >
        {rows.map((row, i) => (
          <motion.li key={row.label} variants={reduced ? undefined : step} className="relative">
            {i > 0 && (
              <>
                {/* Stacked: vertical line above the step */}
                <motion.span
                  aria-hidden="true"
                  data-noscript-reveal=""
                  variants={reduced ? instant : line}
                  className="absolute -top-4 left-6 h-4 w-px origin-top bg-primary md:hidden"
                />
                {/* Wide: horizontal line across the gap, ending in an arrow head */}
                <motion.span
                  aria-hidden="true"
                  data-noscript-reveal=""
                  variants={reduced ? instant : line}
                  className="absolute -left-8 top-1/2 hidden h-px w-8 origin-left bg-primary md:block"
                >
                  <span className="absolute -right-px -top-[3px] h-0 w-0 border-y-[3.5px] border-l-[5px] border-y-transparent border-l-primary" />
                </motion.span>
              </>
            )}
            <motion.div
              variants={reduced ? instant : card}
              className="h-full rounded-md border border-charcoal/10 bg-bg px-4 py-3"
            >
              <p className="text-sm font-medium text-charcoal">{row.label}</p>
              <p className="mt-0.5 font-mono text-xs text-charcoal/75">{row.step}</p>
              <p className="mt-2 flex items-baseline gap-1.5">
                <AnimatedNumber
                  value={row.value}
                  maximumFractionDigits={1}
                  srSuffix="tonnes"
                  className="metric-value text-2xl text-primary"
                />
                <span className="text-xs text-charcoal/70" aria-hidden="true">
                  tonnes
                </span>
              </p>
            </motion.div>
          </motion.li>
        ))}
      </motion.ol>

      <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
        Carbon is taken as {Math.round(report.carbon.carbonFraction * 100)}% of dry biomass. Each tonne of
        carbon corresponds to about {fmt(44 / 12)} tonnes of CO₂, the ratio of their molecular weights (44/12).
      </p>
    </section>
  );
}
