/**
 * CalculatingPanel: light panel shown over the /analyze form while
 * POST /api/analyze is in flight.
 * PRD §11-§12 (pipeline stages), design.md §4 Screen 1, §7 (Motion item 9).
 *
 * Steps through the real pipeline stage names on a timer: the active stage
 * is highlighted, completed stages get a check and a solid progress line
 * grows under the list. It is purely visual and never waits for its own
 * animation, so navigation to /impact happens as soon as the response
 * arrives. A flat white card on a light veil: no dark backdrop, no blur, no
 * orbiting or pulsing loader. Assistive tech hears one message from the
 * page's persistent role="status" region (app/analyze/page.tsx), which
 * exists before the request starts so it is announced reliably; the panel
 * itself adds no second live region and its stage list is aria-hidden.
 * Under reduced motion the stages are listed without stepping.
 */

"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion";

export const PIPELINE_STAGES = [
  "Biomass",
  "Carbon",
  "CO₂e",
  "Sequestration",
  "Canopy",
  "Restoration",
] as const;

export const CALCULATING_MESSAGE = "Calculating your estimates";

const STEP_MS = 380;

export function CalculatingPanel() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduced) return;
    // Advances to the last stage and holds there until the panel unmounts.
    const id = window.setInterval(() => {
      setActive((i) => Math.min(i + 1, PIPELINE_STAGES.length - 1));
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [reduced]);

  const last = PIPELINE_STAGES.length - 1;

  return (
    <motion.div
      className="absolute inset-0 z-20 flex justify-center rounded-lg bg-bg/85 px-4 pt-10 sm:pt-16"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
    >
      {/* Sticky so the card stays in view however far the form is scrolled */}
      <motion.div
        className="sticky top-28 h-fit w-full max-w-sm rounded-lg border border-charcoal/10 bg-white p-5 shadow-soft sm:p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.35, ease: EASE_OUT }}
      >
        <p className="font-heading text-xl text-primary">{CALCULATING_MESSAGE}</p>
        <p className="mt-1 text-sm text-charcoal/75">Running the documented formulas, step by step.</p>

        <ol aria-hidden="true" className="mt-5 grid grid-cols-2 gap-2">
          {PIPELINE_STAGES.map((stage, i) => {
            const done = !reduced && i < active;
            const current = !reduced && i === active;
            return (
              <li
                key={stage}
                data-stage-state={done ? "done" : current ? "active" : "pending"}
                className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-sm transition-colors duration-200 ${
                  current
                    ? "border-primary bg-mist font-semibold text-primary"
                    : done
                      ? "border-charcoal/10 bg-white text-charcoal"
                      : "border-charcoal/10 bg-white text-charcoal/70"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    done ? "border-primary bg-primary text-white" : current ? "border-primary bg-white" : "border-charcoal/25 bg-white"
                  }`}
                >
                  {done && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                {stage}
              </li>
            );
          })}
        </ol>

        {/* Solid progress line: grows one step per stage */}
        <div aria-hidden="true" className="mt-4 h-1 overflow-hidden rounded-full bg-charcoal/10">
          <motion.div
            className="h-full origin-left bg-primary"
            initial={{ scaleX: reduced ? 1 : 1 / PIPELINE_STAGES.length }}
            animate={{ scaleX: reduced ? 1 : (active + 1) / PIPELINE_STAGES.length }}
            transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
          />
        </div>
        <p aria-hidden="true" className="metric-value mt-2 text-xs text-charcoal/70">
          {reduced ? `${PIPELINE_STAGES.length} steps` : `Step ${active + 1} of ${last + 1}`}
        </p>
      </motion.div>
    </motion.div>
  );
}
