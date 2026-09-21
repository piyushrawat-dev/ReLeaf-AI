/**
 * MetricCard — Impact metric display card
 * design.md §5: Props: label, value, unit, confidenceNote, formulaTooltip
 * 
 * Used on Screen 2 (Impact Dashboard).
 * 
 * Design requirements:
 * - Card header uses monospace numeral treatment
 * - "Estimated" subtitle always present in amber color (never omitted)
 * - "ⓘ" info affordance expands to show formula/assumption
 * - Per design.md §2.3: data values use IBM Plex Mono
 */

"use client";

import { useState } from "react";
import { Info } from "lucide-react";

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
}

export function MetricCard({
  label,
  value,
  unit,
  confidenceNote = "Estimated",
  formulaTooltip,
  icon,
}: MetricCardProps) {
  const [showFormula, setShowFormula] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-earth/15 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col relative group">
      {/* Header row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon && (
            <span className="text-primary/70" aria-hidden="true">
              {icon}
            </span>
          )}
          <h3 className="text-sm font-medium text-charcoal/70">{label}</h3>
        </div>

        {/* Info toggle — design.md: "ⓘ" info affordance */}
        {formulaTooltip && (
          <button
            onClick={() => setShowFormula(!showFormula)}
            className="text-charcoal/30 hover:text-primary transition-colors p-1 -m-1 rounded-full"
            aria-label={`Show formula for ${label}`}
            aria-expanded={showFormula}
          >
            <Info className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Value — monospace treatment per design.md §2.3 */}
      <div className="mb-1">
        <span
          className="metric-value text-3xl text-charcoal"
          aria-label={`${value} ${unit}`}
        >
          {typeof value === "number" ? value.toLocaleString("en-IN") : value}
        </span>
        <span className="ml-2 text-sm text-charcoal/50">{unit}</span>
      </div>

      {/* Confidence note — always visible, amber, per design.md */}
      <span className="text-xs font-medium text-amber mt-1">
        {confidenceNote}
      </span>

      {/* Formula tooltip — expandable */}
      {formulaTooltip && showFormula && (
        <div className="mt-3 pt-3 border-t border-earth/10 text-xs text-charcoal/60 leading-relaxed font-mono">
          {formulaTooltip}
        </div>
      )}
    </div>
  );
}
