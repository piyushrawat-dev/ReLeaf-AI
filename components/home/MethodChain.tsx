/**
 * MethodChain: the worked example's calculation chain, biomass to carbon to
 * CO₂e to annual sequestration, drawn step by step.
 * PRD §11.1-§11.4 (impact model); design.md §7 (Motion: nodes reveal in
 * sequence and solid connector lines draw; no travelling dot, no glow).
 *
 * Values come from EXAMPLE_RESULT and the factors from constants.ts. The
 * chain is aria-hidden: the method table below it carries the formulas and
 * an sr-only sentence gives the example values. Connectors grow with
 * scaleX (wide screens) or scaleY (stacked); data-noscript-reveal shows them
 * without JS. Reduced motion shows the final chain.
 */

"use client";

import { Fragment } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { CARBON_FRACTION, SEQUESTRATION_FACTOR } from "@/lib/calculations/constants";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";

const { impact } = EXAMPLE_RESULT;
const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 1 });

export const CHAIN_NODES = [
  { label: "Biomass", value: impact.biomass.total_tonnes, unit: "t" },
  { label: "Carbon", value: impact.carbon.total_tonnes, unit: "t C" },
  { label: "CO₂ equivalent", value: impact.co2e.total_tonnes, unit: "t CO₂e" },
  { label: "Annual sequestration", value: impact.sequestration.annualLossCO2e_tonnes, unit: "t CO₂e per year" },
];

/** Factor shown on the connector leading into node i + 1. */
const FACTORS = [`× ${CARBON_FRACTION}`, "× 44/12", `× ${SEQUESTRATION_FACTOR} per year`];

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18, delayChildren: 0.1 } },
};
const node: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};
const line: Variants = {
  hidden: { opacity: 0, scaleX: 0, scaleY: 0 },
  visible: { opacity: 1, scaleX: 1, scaleY: 1, transition: { duration: 0.4, ease: EASE_OUT } },
};
const instant: Variants = {
  hidden: { opacity: 0, y: 12, scaleX: 0, scaleY: 0 },
  visible: { opacity: 1, y: 0, scaleX: 1, scaleY: 1, transition: { duration: 0 } },
};

export function MethodChain() {
  const reduced = useReducedMotion();
  return (
    <div className="mt-8">
      <p className="sr-only">
        Worked example chain:{" "}
        {CHAIN_NODES.map((n) => `${n.label} ${fmt(n.value)} ${n.unit}`).join(", ")}.
      </p>
      <motion.ol
        aria-hidden="true"
        className="flex flex-col items-stretch md:flex-row md:items-center"
        variants={reduced ? undefined : container}
        initial="hidden"
        {...(reduced ? { animate: "visible" } : { whileInView: "visible", viewport: { once: true, amount: 0.4 } })}
      >
        {CHAIN_NODES.map((n, i) => (
          <Fragment key={n.label}>
            {i > 0 && (
              <li className="flex items-center justify-start py-1 pl-6 md:flex-1 md:flex-col md:justify-center md:px-2 md:py-0">
                <motion.span
                  data-noscript-reveal=""
                  variants={reduced ? instant : line}
                  className="h-6 w-px origin-top bg-primary md:hidden"
                />
                <motion.span
                  data-noscript-reveal=""
                  variants={reduced ? instant : line}
                  className="hidden h-px w-full origin-left bg-primary md:block"
                />
                <span className="metric-value ml-3 text-xs text-charcoal/75 md:ml-0 md:mt-1.5 md:whitespace-nowrap">
                  {FACTORS[i - 1]}
                </span>
              </li>
            )}
            <motion.li
              variants={reduced ? instant : node}
              className="rounded-md border border-charcoal/10 bg-white px-4 py-3 md:min-w-36"
            >
              <p className="text-xs text-charcoal/75">{n.label}</p>
              <p className="mt-1">
                <span className="metric-value text-lg text-primary">{fmt(n.value)}</span>{" "}
                <span className="text-xs text-charcoal/70">{n.unit}</span>
              </p>
            </motion.li>
          </Fragment>
        ))}
      </motion.ol>
    </div>
  );
}
