/**
 * MetricCard: impact metric display card (Screen 2, Impact Dashboard)
 * design.md §5: props label, value, unit, confidenceNote, formulaTooltip
 *
 * Design requirements:
 * - White card, 1px border. Values use IBM Plex Mono (design.md §2.3).
 *   Numeric values count up once in view (AnimatedNumber, design.md §7);
 *   the exact final value is in the server HTML and the accessible text,
 *   and reduced motion shows it immediately
 * - The formula panel expands and collapses with a short height and
 *   opacity animation (instant under reduced motion)
 * - Amber confidence note is always visible, never omitted
 * - Info button toggles the formula panel (aria-expanded/aria-controls)
 * - Screen-reader order: label, value, unit, confidence note
 * - Optional `badge` and `children` slots (e.g. the canopy disclaimer)
 */

"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { AnimatedNumber } from "@/components/motion";
import { EASE_OUT } from "@/components/motion/Reveal";

interface MetricCardProps {
  /** Metric label, e.g. "Estimated carbon impact" */
  label: string;
  /** Numeric value to display */
  value: string | number;
  /** Unit of measurement, e.g. "tonnes CO₂e" */
  unit: string;
  /** Confidence note, e.g. "Estimated", always displayed */
  confidenceNote?: string;
  /** Formula or method used, shown on info toggle */
  formulaTooltip?: string;
  /** Optional badge shown in the header row (e.g. AssumptionBadge) */
  badge?: React.ReactNode;
  /** Optional extra content below the confidence note (e.g. disclaimers) */
  children?: React.ReactNode;
  /** Visual emphasis; "feature" renders a larger value */
  emphasis?: "default" | "feature";
}

export function MetricCard({
  label,
  value,
  unit,
  confidenceNote = "Estimated",
  formulaTooltip,
  badge,
  children,
  emphasis = "default",
}: MetricCardProps) {
  const [showFormula, setShowFormula] = useState(false);
  const formulaId = useId();
  const reduced = useReducedMotion();

  return (
    <article className="flex h-full flex-col rounded-lg border border-charcoal/10 bg-white p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="font-body text-sm font-medium text-charcoal/75">{label}</h3>
        <div className="flex shrink-0 items-center gap-2">
          {badge}
          {formulaTooltip && (
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className={`rounded p-1 transition-colors duration-150 ${
                showFormula ? "bg-mist text-primary" : "text-charcoal/60 hover:text-primary"
              }`}
              aria-label={`${showFormula ? "Hide" : "Show"} formula for ${label}`}
              aria-expanded={showFormula}
              aria-controls={formulaId}
            >
              <Info className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Value + unit: monospace treatment per design.md §2.3 */}
      <p className="flex flex-wrap items-baseline gap-x-2">
        {/* Same grouping and precision (up to 3 decimals) used across the screens. */}
        {typeof value === "number" ? (
          <AnimatedNumber
            value={value}
            maximumFractionDigits={3}
            srSuffix={unit}
            className={`metric-value text-charcoal ${emphasis === "feature" ? "text-4xl" : "text-3xl"}`}
          />
        ) : (
          <span className={`metric-value text-charcoal ${emphasis === "feature" ? "text-4xl" : "text-3xl"}`}>
            {value}
            <span className="sr-only"> {unit}</span>
          </span>
        )}
        <span className="text-sm text-charcoal/70" aria-hidden="true">
          {unit}
        </span>
      </p>

      {/* Confidence note: always visible, amber ink per design.md */}
      <p className="mt-2 text-xs font-semibold text-amber-ink">{confidenceNote}</p>

      {children}

      {formulaTooltip && (
        <div id={formulaId}>
          <AnimatePresence initial={false}>
            {showFormula && (
              <motion.div
                key="formula"
                className="overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT }}
              >
                <div className="mt-4 rounded-md border border-charcoal/10 bg-bg px-4 py-3">
                  <p className="text-xs font-semibold text-charcoal/75">Formula</p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-primary">{formulaTooltip}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </article>
  );
}
