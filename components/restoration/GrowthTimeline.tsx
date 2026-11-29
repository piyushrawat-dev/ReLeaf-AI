/**
 * GrowthTimeline: seedling-to-tree restoration horizon (design.md §2.4).
 * PRD §12.3: restoration is a multi-year process with monitoring.
 *
 * A connector line draws left to right (top to bottom on mobile) and each
 * stage's plant icon grows in turn. Stage labels are HTML text; the SVG
 * plants are aria-hidden. Static under prefers-reduced-motion.
 */

"use client";

import { motion, useReducedMotion } from "motion/react";

const STAGES = [
  { when: "Year 0", title: "Planting", body: "Site preparation and planting of saplings.", scale: 0.45 },
  { when: "Years 1–3", title: "Establishment", body: "Watering, protection and survival monitoring.", scale: 0.65 },
  { when: "Years 3–5", title: "Young trees", body: "Replace losses; canopy begins to form.", scale: 0.85 },
  { when: "Years 5–10+", title: "Maturing", body: "Benefits grow, but are not yet equivalent to mature trees.", scale: 1 },
];

function Plant({ scale }: { scale: number }) {
  // One drawing, scaled per stage: trunk + layered crown.
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
      <g style={{ transform: `scale(${scale})`, transformOrigin: "24px 46px" }}>
        <path d="M24 46V26" stroke="#7A5A3F" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 34c-5-1-8-4-9-8 5 0 8 2 9 8Z" fill="#74C69D" />
        <path d="M24 30c5-1 8-4 9-8-5 0-8 2-9 8Z" fill="#2D6A4F" />
        {scale >= 0.85 && <circle cx="24" cy="17" r="11" fill="#2D6A4F" opacity="0.9" />}
        {scale >= 0.85 && <circle cx="18" cy="21" r="7" fill="#74C69D" opacity="0.85" />}
        {scale >= 1 && <circle cx="31" cy="20" r="7" fill="#1B4332" opacity="0.85" />}
      </g>
    </svg>
  );
}

export function GrowthTimeline() {
  const prefersReducedMotion = useReducedMotion();
  const viewport = { once: true, margin: "0px 0px -10% 0px" };

  return (
    <div className="relative">
      {/* Connector: horizontal on sm+, vertical on mobile */}
      <motion.span
        aria-hidden="true"
        className="absolute left-6 top-6 bottom-6 w-0.5 origin-top rounded-full bg-linear-to-b from-secondary to-primary-light sm:bottom-auto sm:left-[12.5%] sm:right-[12.5%] sm:top-6 sm:h-0.5 sm:w-auto sm:origin-left sm:bg-linear-to-r"
        initial={prefersReducedMotion ? false : { scaleX: 0, scaleY: 0 }}
        whileInView={{ scaleX: 1, scaleY: 1 }}
        viewport={viewport}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      />
      <ol className="relative grid gap-6 sm:grid-cols-4 sm:gap-4">
        {STAGES.map((stage, i) => (
          <motion.li
            key={stage.title}
            className="flex gap-4 sm:flex-col sm:items-center sm:text-center"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.6, delay: 0.25 + i * 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="relative flex h-12 w-12 shrink-0 items-end justify-center rounded-full border border-secondary/30 bg-white shadow-soft">
              <Plant scale={stage.scale} />
            </span>
            <div>
              <p className="metric-value text-xs text-primary-light">{stage.when}</p>
              <p className="mt-0.5 font-heading text-base font-semibold text-primary">{stage.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/60">{stage.body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
