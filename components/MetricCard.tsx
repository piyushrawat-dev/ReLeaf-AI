/**
 * MetricCard: impact metric display card (Screen 2, Impact Dashboard)
 * design.md §5: props label, value, unit, confidenceNote, formulaTooltip, icon
 *
 * Design requirements:
 * - Values use IBM Plex Mono (design.md §2.3) and count up once in view
 *   via AnimatedNumber (static under prefers-reduced-motion)
 * - Amber confidence note is always visible, never omitted
 * - "ⓘ" button expands an animated formula panel (aria-expanded/controls)
 * - Screen-reader order: label -> value -> unit -> confidence note
 * - Optional `badge` and `children` slots (e.g. the canopy disclaimer)
 *   keep the card reusable without changing the original props
 *
 * Showcase redesign: the card is a SpotlightCard (pointer glow, no tilt so
 * figures never move), the icon tile pops in and bobs on hover, and an
 * optional `magnitude` renders a mini bar that grows to a ratio taken from
 * the report (for example the carbon fraction). The bar is aria-hidden; its
 * caption states the same ratio as text.
 */

"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info, X } from "lucide-react";
import { AnimatedNumber, SpotlightCard } from "@/components/motion";

/** Ratio (0 to 1) drawn as a mini bar, with a text caption of the same value. */
export interface MetricMagnitude {
  ratio: number;
  caption: string;
}

interface MetricCardProps {
  /** Metric label, e.g. "Estimated Carbon Impact" */
  label: string;
  /** Numeric value to display */
  value: string | number;
  /** Unit of measurement, e.g. "tonnes CO₂e" */
  unit: string;
  /** Confidence note, e.g. "Estimated" — always displayed */
  confidenceNote?: string;
  /** Formula or method used, shown on info toggle */
  formulaTooltip?: string;
  /** Optional icon component */
  icon?: React.ReactNode;
  /** Optional badge shown in the header row (e.g. AssumptionBadge) */
  badge?: React.ReactNode;
  /** Optional extra content below the confidence note (e.g. disclaimers) */
  children?: React.ReactNode;
  /** Visual emphasis; "feature" renders a larger value */
  emphasis?: "default" | "feature";
  /** Optional relative-magnitude bar */
  magnitude?: MetricMagnitude;
}

export function MetricCard({
  label,
  value,
  unit,
  confidenceNote = "Estimated",
  formulaTooltip,
  icon,
  badge,
  children,
  emphasis = "default",
  magnitude,
}: MetricCardProps) {
  const [showFormula, setShowFormula] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const formulaId = useId();

  return (
    <SpotlightCard
      as="article"
      className="group h-full overflow-hidden rounded-2xl border border-earth/15 bg-white shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-secondary/40 hover:shadow-lift"
    >
    <div className="flex h-full flex-col p-5 sm:p-6">
      {/* Accent stripe that grows on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-secondary to-primary-light transition-transform duration-500 group-hover:scale-x-100"
      />

      {/* Header row */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {icon && (
            <motion.span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-mist to-secondary-light/60 text-primary shadow-soft transition-colors group-hover:from-secondary-light group-hover:to-secondary/50"
              aria-hidden="true"
              data-noscript-reveal=""
              initial={{ scale: 0.6, rotate: -12 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 14, delay: 0.2 }}
            >
              <span className="icon-bob inline-flex">{icon}</span>
            </motion.span>
          )}
          <h3 className="font-body text-sm font-medium text-charcoal/70">{label}</h3>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {badge}
          {formulaTooltip && (
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className={`rounded-full p-1.5 transition-colors ${
                showFormula ? "bg-primary text-white" : "text-charcoal/55 hover:bg-mist hover:text-primary"
              }`}
              aria-label={`${showFormula ? "Hide" : "Show"} formula for ${label}`}
              aria-expanded={showFormula}
              aria-controls={formulaId}
            >
              {showFormula ? <X className="h-4 w-4" aria-hidden="true" /> : <Info className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

      {/* Value + unit: monospace treatment per design.md §2.3 */}
      <p className="mb-1 flex flex-wrap items-baseline gap-x-2">
        {typeof value === "number" ? (
          <AnimatedNumber
            value={value}
            srSuffix={unit}
            className={`metric-value text-charcoal ${emphasis === "feature" ? "text-4xl md:text-5xl" : "text-3xl md:text-[2rem]"}`}
          />
        ) : (
          <span className={`metric-value text-charcoal ${emphasis === "feature" ? "text-4xl md:text-5xl" : "text-3xl"}`}>
            {value}
            <span className="sr-only"> {unit}</span>
          </span>
        )}
        <span className="text-sm text-charcoal/65" aria-hidden="true">{unit}</span>
      </p>

      {/* Confidence note: always visible, amber, per design.md */}
      <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-ink">
        <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
        {confidenceNote}
      </p>

      {magnitude && (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-primary/[0.07]" aria-hidden="true">
            <motion.div
              data-noscript-reveal=""
              className="h-full origin-left rounded-full bg-linear-to-r from-secondary to-primary-light"
              style={{ width: `${Math.max(3, Math.min(1, magnitude.ratio) * 100)}%` }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <p className="mt-1.5 text-xs text-charcoal/65">{magnitude.caption}</p>
        </div>
      )}

      {children}

      {/* Formula panel: expandable */}
      {formulaTooltip && (
        <div id={formulaId}>
          <AnimatePresence initial={false}>
            {showFormula && (
              <motion.div
                key="formula"
                initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-4 rounded-xl border border-primary/10 bg-mist/70 px-4 py-3">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-charcoal/65">Formula</p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-primary">{formulaTooltip}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
    </SpotlightCard>
  );
}
