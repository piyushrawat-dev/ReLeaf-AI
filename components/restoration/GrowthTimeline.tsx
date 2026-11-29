/**
 * GrowthTimeline: seedling-to-tree restoration horizon (design.md §2.4).
 * PRD §12.3: restoration is a multi-year process with monitoring.
 *
 * A connector line draws left to right (top to bottom on mobile) and each
 * stage's plant icon grows in turn. Stage labels are HTML text; the SVG
 * plants are aria-hidden. Static under prefers-reduced-motion.
 *
 * `stages` defaults to the shared RESTORATION_STAGES so callers can pass
 * report-specific stages later without changing the component.
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import { RESTORATION_STAGES } from "@/lib/data/placeholder";

export interface GrowthStage {
  when: string;
  title: string;
  body: string;
}

const PLANT_SCALES = [0.45, 0.65, 0.85, 1];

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

interface GrowthTimelineProps {
  stages?: readonly GrowthStage[];
}

export function GrowthTimeline({ stages = RESTORATION_STAGES }: GrowthTimelineProps) {
  const prefersReducedMotion = useReducedMotion();
  const viewport = { once: true, margin: "0px 0px -10% 0px" };
  // Same `initial` on server and client (no hydration mismatch); reduced
  // motion snaps to the end state on mount instead of animating in view.
  const enter = (target: Record<string, number>, delay = 0, duration = 0.6) =>
    prefersReducedMotion
      ? { animate: target, transition: { duration: 0 } }
      : { whileInView: target, viewport, transition: { duration, delay, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <div className="relative">
      {/* Connector: horizontal on sm+, vertical on mobile */}
      <motion.span
        aria-hidden="true"
        className="absolute left-6 top-6 bottom-6 w-0.5 origin-top rounded-full bg-linear-to-b from-secondary to-primary-light sm:bottom-auto sm:left-[12.5%] sm:right-[12.5%] sm:top-6 sm:h-0.5 sm:w-auto sm:origin-left sm:bg-linear-to-r"
        data-noscript-reveal=""
        initial={{ scaleX: 0, scaleY: 0 }}
        {...enter({ scaleX: 1, scaleY: 1 }, 0, 1.6)}
      />
      <ol className="relative grid gap-6 sm:grid-cols-4 sm:gap-4">
        {stages.map((stage, i) => (
          <motion.li
            key={stage.title}
            className="flex gap-4 sm:flex-col sm:items-center sm:text-center"
            initial={{ opacity: 0, y: 16 }}
            {...enter({ opacity: 1, y: 0 }, 0.25 + i * 0.3)}
          >
            <span className="relative flex h-12 w-12 shrink-0 items-end justify-center rounded-full border border-secondary/30 bg-white shadow-soft">
              <Plant scale={PLANT_SCALES[i] ?? 1} />
            </span>
            <div>
              <p className="metric-value text-xs text-primary-light">{stage.when}</p>
              <p className="mt-0.5 font-heading text-base font-semibold text-primary">{stage.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/65">{stage.body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
