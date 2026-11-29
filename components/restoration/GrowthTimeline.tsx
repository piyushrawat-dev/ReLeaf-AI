/**
 * GrowthTimeline: seedling-to-tree restoration horizon (design.md §2.4).
 * PRD §12.3: restoration is a multi-year process with monitoring.
 *
 * A connector line draws left to right (top to bottom on mobile) and each
 * stage's plant icon grows in turn. Stage labels are HTML text; the SVG
 * plants are aria-hidden. Static under prefers-reduced-motion.
 *
 * Any number of stages (>= 1) is laid out: the plant scale is interpolated
 * from 0.45 to 1 across the stages, and the sm+ grid columns and connector
 * insets are derived from the stage count through CSS variables.
 * `stages` defaults to the engine's RESTORATION_STAGES; the Restoration
 * screen passes the stages returned by /api/analyze.
 *
 * Showcase redesign: each plant springs up from the soil in turn (outer
 * group scales 0 to 1, inner group holds the stage scale), the stage marker
 * gets a soft pulse ring, and the cards lift on hover.
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import { RESTORATION_STAGES } from "@/lib/calculations/constants";

export interface GrowthStage {
  when: string;
  title: string;
  body: string;
}

const MIN_PLANT_SCALE = 0.45;

/** Plant scale for stage i of n: grows linearly from MIN_PLANT_SCALE to 1. */
export function plantScale(i: number, n: number): number {
  if (n <= 1) return 1;
  return MIN_PLANT_SCALE + ((1 - MIN_PLANT_SCALE) * i) / (n - 1);
}

function Plant({ scale, delay }: { scale: number; delay: number }) {
  const prefersReducedMotion = useReducedMotion();
  // One drawing, scaled per stage: trunk + layered crown. The outer group
  // springs up from the soil; the inner group holds the stage scale.
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
      <motion.g
        data-noscript-reveal=""
        style={{ transformOrigin: "24px 46px" }}
        initial={{ scale: 0 }}
        {...(prefersReducedMotion
          ? { animate: { scale: 1 }, transition: { duration: 0 } }
          : {
              whileInView: { scale: 1 },
              viewport: { once: true, margin: "0px 0px -10% 0px" },
              transition: { delay, duration: 0.9, ease: [0.34, 1.56, 0.64, 1] as const },
            })}
      >
      <g style={{ transform: `scale(${scale})`, transformOrigin: "24px 46px" }}>
        <path d="M24 46V26" stroke="#7A5A3F" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 34c-5-1-8-4-9-8 5 0 8 2 9 8Z" fill="#74C69D" />
        <path d="M24 30c5-1 8-4 9-8-5 0-8 2-9 8Z" fill="#2D6A4F" />
        {scale >= 0.8 && <circle cx="24" cy="17" r="11" fill="#2D6A4F" opacity="0.9" />}
        {scale >= 0.8 && <circle cx="18" cy="21" r="7" fill="#74C69D" opacity="0.85" />}
        {scale >= 1 && <circle cx="31" cy="20" r="7" fill="#1B4332" opacity="0.85" />}
      </g>
      </motion.g>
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

  const count = Math.max(stages.length, 1);
  // Grid columns and connector insets (half a column) for sm+ layouts.
  const layout = {
    "--timeline-cols": `repeat(${count}, minmax(0, 1fr))`,
    "--timeline-edge": `${50 / count}%`,
  } as React.CSSProperties;

  return (
    <div className="relative" style={layout}>
      {/* Connector: horizontal on sm+, vertical on mobile */}
      <motion.span
        aria-hidden="true"
        className="absolute left-6 top-6 bottom-6 w-0.5 origin-top rounded-full bg-linear-to-b from-secondary to-primary-light sm:bottom-auto sm:left-(--timeline-edge) sm:right-(--timeline-edge) sm:top-6 sm:h-0.5 sm:w-auto sm:origin-left sm:bg-linear-to-r"
        data-noscript-reveal=""
        initial={{ scaleX: 0, scaleY: 0 }}
        {...enter({ scaleX: 1, scaleY: 1 }, 0, 1.6)}
      />
      <ol className="relative grid gap-6 sm:grid-cols-(--timeline-cols) sm:gap-4">
        {stages.map((stage, i) => (
          <motion.li
            key={stage.title}
            className="group flex gap-4 rounded-2xl transition-colors duration-300 sm:flex-col sm:items-center sm:px-3 sm:pb-3 sm:text-center sm:hover:bg-mist/60"
            initial={{ opacity: 0, y: 16 }}
            {...enter({ opacity: 1, y: 0 }, 0.25 + i * 0.3)}
          >
            <span className="relative flex h-12 w-12 shrink-0 items-end justify-center rounded-full border border-secondary/30 bg-white shadow-soft transition-transform duration-300 group-hover:-translate-y-1">
              <span aria-hidden="true" className="animate-pulse-ring absolute inset-0 rounded-full bg-secondary/25" style={{ animationDelay: `${i * 0.4}s` }} />
              <span className="relative">
                <Plant scale={plantScale(i, stages.length)} delay={0.45 + i * 0.3} />
              </span>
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
