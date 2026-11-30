/**
 * GrowthTimeline: restoration horizon as an ordered list that grows down
 * the page.
 * PRD §12.3 (restoration is a multi-year process with monitoring),
 * design.md §4 Screen 3, §7 (Motion item 7: growing timeline).
 *
 * Each stage is one list item with its time span, title and one sentence,
 * a round marker on a vertical line. Once in view the stages play in
 * sequence: the marker appears, the text fades up and the line segment to
 * the next marker draws (scaleY from the top), so the line grows from the
 * first stage to the last. The final marker is filled to show maturity.
 * Markers and lines are aria-hidden; the text carries the meaning.
 * Reduced motion shows the final timeline; data-noscript-reveal and the
 * <noscript> rule show it without JS.
 *
 * Works for any number of stages; `stages` defaults to the engine's
 * RESTORATION_STAGES and the Restoration screen passes the stages returned
 * by /api/analyze.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { RESTORATION_STAGES } from "@/lib/calculations/constants";

export interface GrowthStage {
  when: string;
  title: string;
  body: string;
}

interface GrowthTimelineProps {
  stages?: readonly GrowthStage[];
}

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.32, delayChildren: 0.1 } },
};
const item: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const marker: Variants = {
  hidden: { opacity: 0, scale: 0.4 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: EASE_OUT } },
};
const text: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};
const segment: Variants = {
  hidden: { scaleY: 0 },
  visible: { scaleY: 1, transition: { duration: 0.4, ease: "linear" } },
};
const instant: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.4, scaleY: 0 },
  visible: { opacity: 1, y: 0, scale: 1, scaleY: 1, transition: { duration: 0 } },
};

export function GrowthTimeline({ stages = RESTORATION_STAGES }: GrowthTimelineProps) {
  const reduced = useReducedMotion();
  const last = stages.length - 1;

  return (
    <motion.ol
      variants={reduced ? undefined : list}
      initial="hidden"
      {...(reduced ? { animate: "visible" } : { whileInView: "visible", viewport: { once: true, amount: 0.3 } })}
    >
      {stages.map((stage, i) => (
        <motion.li key={stage.title} variants={reduced ? undefined : item} className="relative py-3 pl-8">
          <motion.span
            aria-hidden="true"
            data-noscript-reveal=""
            variants={reduced ? instant : marker}
            className={`absolute left-0 top-[1.05rem] z-10 h-3.5 w-3.5 rounded-full border-2 border-primary ${
              i === last ? "bg-primary" : "bg-white"
            }`}
          />
          <motion.div variants={reduced ? instant : text} className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
            <p className="metric-value text-sm text-charcoal/70">{stage.when}</p>
            <div>
              <p className="text-sm font-semibold text-charcoal">{stage.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-charcoal/80">{stage.body}</p>
            </div>
          </motion.div>
          {/* Line from this marker's centre to the next marker's centre */}
          {i < last && (
            <motion.span
              aria-hidden="true"
              data-noscript-reveal=""
              variants={reduced ? instant : segment}
              className="absolute left-[6px] top-[1.5rem] h-full w-0.5 origin-top bg-primary/35"
            />
          )}
        </motion.li>
      ))}
    </motion.ol>
  );
}
