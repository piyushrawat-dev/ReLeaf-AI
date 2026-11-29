/**
 * PlantingGrid: "forest grid" picture of a planting requirement.
 * PRD §12 (initial planting requirement = target ÷ survival rate),
 * design.md §2.4 (illustration), §7 (motion, reduced motion, performance).
 *
 * One dot stands for several trees (plantingGridScale caps the dot count).
 * Green dots replace the trees removed; amber dots are the extra saplings
 * that cover expected losses. Dots pop in with a short stagger once the grid
 * scrolls into view; under reduced motion they appear at once. The dots are
 * aria-hidden; the legend carries the same numbers as text.
 *
 * Used by the Home worked example and by the /restoration screen.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE_OUT, IN_VIEW, tx } from "@/components/home/home-motion";
import { plantingGridScale } from "./planting-grid";

interface PlantingGridProps {
  /** Initial planting requirement (trees) */
  requirement: number;
  /** Restoration target (trees removed) */
  target: number;
  /** Expected survival rate, 0 to 1 */
  survivalRate: number;
  /** Heading level for the grid title */
  headingLevel?: "h2" | "h3";
  className?: string;
}

const fmt = (n: number) => n.toLocaleString("en-IN");

const gridVariants = (reduced: boolean | null): Variants => ({
  hidden: {},
  visible: { transition: reduced ? {} : { staggerChildren: 0.012, delayChildren: 0.2 } },
});

const dotVariants = (reduced: boolean | null): Variants => ({
  hidden: { opacity: 0, scale: 0 },
  visible: { opacity: 1, scale: 1, transition: tx(reduced, { duration: 0.35, ease: EASE_OUT }) },
});

export function PlantingGrid({
  requirement,
  target,
  survivalRate,
  headingLevel = "h3",
  className = "",
}: PlantingGridProps) {
  const reduced = useReducedMotion();
  const { treesPerDot, totalDots, targetDots } = plantingGridScale(requirement, target);
  const extraTrees = Math.max(0, requirement - target);
  const Heading = headingLevel;

  return (
    <div className={`rounded-3xl border border-earth/15 bg-white p-6 shadow-soft md:p-8 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Heading className="text-xl text-primary">What {fmt(requirement)} saplings look like</Heading>
        <p className="metric-value text-xs text-charcoal/65">
          1 dot = {fmt(treesPerDot)} {treesPerDot === 1 ? "tree" : "trees"}
        </p>
      </div>
      <motion.div
        aria-hidden="true"
        className="mx-auto mt-6 grid max-w-3xl grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(25,minmax(0,1fr))] sm:gap-2"
        variants={gridVariants(reduced)}
        initial="hidden"
        whileInView="visible"
        viewport={IN_VIEW}
      >
        {Array.from({ length: totalDots }, (_, i) => (
          <motion.span
            key={i}
            variants={dotVariants(reduced)}
            className={`aspect-square rounded-full ${
              i < targetDots
                ? "bg-linear-to-br from-secondary to-primary-light"
                : "bg-linear-to-br from-amber/70 to-amber"
            }`}
          />
        ))}
      </motion.div>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal/75">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-primary-light" aria-hidden="true" />
          <span className="metric-value text-primary">{fmt(target)}</span> replace the trees removed
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-amber" aria-hidden="true" />
          <span className="metric-value text-primary">{fmt(extraTrees)}</span> extra to cover expected sapling losses (
          {Math.round(survivalRate * 100)}% survival)
        </li>
      </ul>
    </div>
  );
}
