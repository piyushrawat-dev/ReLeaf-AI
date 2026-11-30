/**
 * PlantingDots: the planting grid's dots filling in, row by row, once the
 * grid scrolls into view.
 * PRD §12 (planting requirement), design.md §7 (Motion item 6: planting dot
 * grid fills in staggered rows; opacity and transform only, plays once).
 *
 * Rendered by <PlantingGrid animated>. The dots are aria-hidden; the grid's
 * legend carries the numbers. Reduced motion shows every dot at once. The
 * server renders the start state (inline opacity:0); data-noscript-reveal
 * and the <noscript> rule in app/layout.tsx show the dots without JS.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE_OUT } from "@/components/motion/Reveal";

interface PlantingDotsProps {
  totalDots: number;
  targetDots: number;
  className: string;
}

/** Dots per row on wide screens, used to group the stagger into rows. */
const ROW = 25;

const dotVariants: Variants = {
  hidden: { opacity: 0, scale: 0.4 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: Math.floor(i / ROW) * 0.14 + (i % ROW) * 0.012, duration: 0.3, ease: EASE_OUT },
  }),
};

const reducedDotVariants: Variants = {
  hidden: { opacity: 0, scale: 0.4 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0 } },
};

export function PlantingDots({ totalDots, targetDots, className }: PlantingDotsProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={className}
      initial="hidden"
      {...(reduced ? { animate: "visible" } : { whileInView: "visible", viewport: { once: true, amount: 0.3 } })}
    >
      {Array.from({ length: totalDots }, (_, i) => (
        <motion.span
          key={i}
          custom={i}
          data-noscript-reveal=""
          variants={reduced ? reducedDotVariants : dotVariants}
          className={`aspect-square rounded-full ${i < targetDots ? "bg-primary-light" : "bg-amber"}`}
        />
      ))}
    </motion.div>
  );
}
