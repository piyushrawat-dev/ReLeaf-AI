/**
 * CalculatingOverlay: visual "calculator at work" panel shown over the
 * /analyze form while POST /api/analyze is in flight.
 * PRD §11-§12 (pipeline stages), design.md §4 Screen 1, §7 (motion).
 *
 * Purely visual: it steps through the pipeline stage names on a timer while
 * the real request runs. It never waits for its own animation, so
 * navigation to /impact happens as soon as the response arrives. The panel
 * carries one role="status" message for assistive tech; the stage list is
 * aria-hidden. Under reduced motion the stages are listed without the
 * travelling highlight.
 */

"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

export const PIPELINE_STAGES = [
  "Biomass",
  "Carbon",
  "CO₂e",
  "Sequestration",
  "Canopy",
  "Restoration",
] as const;

const STEP_MS = 420;

export function CalculatingOverlay() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      // Loops until the request finishes and the overlay unmounts.
      setActive((i) => (i + 1) % PIPELINE_STAGES.length);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div
      className="absolute -inset-2 z-20 flex justify-center rounded-3xl bg-forest-night/85 px-6 pb-6 pt-16 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.25 }}
    >
      {/* Sticky so the stages stay in view however far the form is scrolled */}
      <div className="sticky top-32 h-fit w-full max-w-sm text-center">
        {/* Orbiting leaf loader */}
        <div aria-hidden="true" className="relative mx-auto h-24 w-24">
          <span className="animate-pulse-ring absolute inset-2 rounded-full bg-secondary/30" />
          <span className="absolute inset-0 rounded-full border border-dashed border-secondary/40" />
          <span className="animate-orbit absolute inset-0">
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-[0_70%_0_70%] bg-secondary" />
          </span>
          <span className="metric-value absolute inset-0 flex items-center justify-center text-sm text-secondary-light">
            {String(active + 1).padStart(2, "0")}
          </span>
        </div>

        <p role="status" className="mt-5 font-heading text-xl text-white">
          Calculating your estimates...
        </p>
        <p className="mt-1 text-xs text-white/65">Running the documented formulas, step by step.</p>

        <ol aria-hidden="true" className="mt-6 grid grid-cols-3 gap-2 text-left sm:grid-cols-2">
          {PIPELINE_STAGES.map((stage, i) => {
            const done = !reduced && i < active;
            const current = reduced || i === active;
            return (
              <li
                key={stage}
                className={`relative flex items-center gap-2 overflow-hidden rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors duration-300 ${
                  current
                    ? "border-secondary/60 bg-secondary/15 text-white"
                    : done
                      ? "border-white/10 bg-white/5 text-secondary-light"
                      : "border-white/10 bg-transparent text-white/50"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    done ? "bg-secondary text-forest-night" : current ? "bg-secondary/40" : "bg-white/10"
                  }`}
                >
                  {done && <Check className="h-3 w-3" />}
                </span>
                {stage}
                {current && !reduced && (
                  <motion.span
                    layoutId="calc-stage-sweep"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-secondary to-secondary-light"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </motion.div>
  );
}
