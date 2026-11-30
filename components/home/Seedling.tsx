/**
 * Seedling: flat SVG seedling that grows once when it scrolls into view.
 * design.md §2.4 (seedling motif), §7 (Motion item 12: seedling-growing
 * closing CTA; flat fills, no glow, plays once).
 *
 * The stem draws (pathLength), then the leaves open from their base
 * (scale and opacity). Decorative and aria-hidden. Reduced motion shows the
 * grown seedling. Without JS, data-noscript-draw and data-noscript-reveal
 * let the <noscript> rule in app/layout.tsx show the final drawing.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE_OUT } from "@/components/motion/Reveal";

const stem: Variants = {
  hidden: { pathLength: 0 },
  visible: { pathLength: 1, transition: { duration: 0.8, ease: EASE_OUT } },
};

const leaf = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 0 },
  visible: { opacity: 1, scale: 1, transition: { delay, duration: 0.5, ease: EASE_OUT } },
});

const instant: Variants = {
  hidden: { opacity: 0, scale: 0, pathLength: 0 },
  visible: { opacity: 1, scale: 1, pathLength: 1, transition: { duration: 0 } },
};

const LEAVES = [
  { d: "M80 108C64 108 53 99 51 84C67 84 78 93 80 108Z", fill: "#74C69D", origin: "100% 100%", delay: 0.55 },
  { d: "M80 90C80 74 91 63 108 61C108 78 97 89 80 90Z", fill: "#B7E4C7", origin: "0% 100%", delay: 0.75 },
  { d: "M80 66C73 58 73 49 80 40C87 49 87 58 80 66Z", fill: "#74C69D", origin: "50% 100%", delay: 0.95 },
];

export function Seedling({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={className}
      initial="hidden"
      {...(reduced ? { animate: "visible" } : { whileInView: "visible", viewport: { once: true, amount: 0.5 } })}
    >
      <path d="M24 142H136" stroke="#B7E4C7" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      <path d="M62 142C66 134 94 134 98 142Z" fill="#2D6A4F" />
      <motion.path
        data-noscript-draw=""
        d="M80 140C80 122 79 96 80 66"
        stroke="#B7E4C7"
        strokeWidth="4"
        strokeLinecap="round"
        variants={reduced ? instant : stem}
      />
      {LEAVES.map((l) => (
        <motion.path
          key={l.d}
          data-noscript-reveal=""
          d={l.d}
          fill={l.fill}
          style={{ transformBox: "fill-box", transformOrigin: l.origin }}
          variants={reduced ? instant : leaf(l.delay)}
        />
      ))}
    </motion.svg>
  );
}
