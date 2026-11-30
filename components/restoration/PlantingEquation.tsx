/**
 * PlantingEquation: the planting derivation (target ÷ survival = planting
 * requirement) shown term by term, with the result counting up.
 * PRD §12.3 (initial planting requirement), design.md §7 (Motion item 6:
 * animated restoration equation).
 *
 * The terms rise in sequence once in view, then the result counts up to the
 * exact value (AnimatedNumber). The visible terms are aria-hidden and one
 * sr-only sentence states the equation, so screen readers hear it once.
 * Reduced motion shows the final equation. The server renders the start
 * state (inline opacity:0), which the <noscript> rule shows without JS.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { AnimatedNumber } from "@/components/motion";
import { EASE_OUT } from "@/components/motion/Reveal";

interface PlantingEquationProps {
  /** Restoration target (trees removed) */
  target: number;
  /** Expected survival rate, 0 to 1 */
  survivalRate: number;
  /** Initial planting requirement */
  requirement: number;
  className?: string;
}

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.16, delayChildren: 0.1 } },
};

const term: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};

const reducedTerm: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

const fmt = (n: number) => n.toLocaleString("en-IN");

export function PlantingEquation({ target, survivalRate, requirement, className = "" }: PlantingEquationProps) {
  const reduced = useReducedMotion();
  const variants = reduced ? reducedTerm : term;
  const survival = survivalRate.toFixed(2);

  return (
    <div className={className}>
      <p className="sr-only">
        {fmt(target)} trees removed ÷ {survival} expected survival = {fmt(requirement)} saplings to plant
      </p>
      <motion.div
        aria-hidden="true"
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-1.5 sm:flex sm:flex-wrap sm:gap-3"
        variants={reduced ? undefined : container}
        initial="hidden"
        {...(reduced ? { animate: "visible" } : { whileInView: "visible", viewport: { once: true, amount: 0.4 } })}
      >
        <motion.div variants={variants} className="rounded-md border border-charcoal/15 bg-white px-2 py-3 text-center sm:px-4">
          <p className="metric-value text-xl text-primary sm:text-3xl">{fmt(target)}</p>
          <p className="mt-1 text-xs text-charcoal/70">trees removed</p>
        </motion.div>
        <motion.span variants={variants} className="metric-value pt-3 text-xl text-charcoal/60 sm:pt-4 sm:text-2xl">
          ÷
        </motion.span>
        <motion.div variants={variants} className="rounded-md border border-charcoal/15 bg-white px-2 py-3 text-center sm:px-4">
          <p className="metric-value text-xl text-primary sm:text-3xl">{survival}</p>
          <p className="mt-1 text-xs text-charcoal/70">expected survival</p>
        </motion.div>
        <motion.span variants={variants} className="metric-value pt-3 text-xl text-charcoal/60 sm:pt-4 sm:text-2xl">
          =
        </motion.span>
        <motion.div variants={variants} className="rounded-md bg-primary px-2 py-3 text-center text-white sm:px-4">
          <p className="text-xl sm:text-3xl">
            <AnimatedNumber value={requirement} maximumFractionDigits={0} className="metric-value" />
          </p>
          <p className="mt-1 text-xs text-secondary-light">saplings to plant</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
