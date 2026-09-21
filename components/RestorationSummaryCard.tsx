/**
 * RestorationSummaryCard — Screen 3 component
 * design.md §5: Shows target, survival rate, computed requirement + derivation string
 * 
 * Requirements:
 * - "625 trees" figure must ALWAYS show its derivation inline (formula shown, not hidden)
 * - Persistent, non-dismissible callout about ecological equivalence
 * - Location considerations section with fallback for unsupported locations
 */

import { Sprout, TreesIcon, Target, Clock } from "lucide-react";
import { AssumptionBadge } from "./AssumptionBadge";
import type { RestorationReport } from "@/lib/types";

interface RestorationSummaryCardProps {
  report: RestorationReport;
  /** Location considerations from AI or static fallback */
  locationConsiderations?: string[];
  /** Whether location is unsupported (triggers PRD §18 fallback) */
  locationUnsupported?: boolean;
}

export function RestorationSummaryCard({
  report,
  locationConsiderations,
  locationUnsupported = false,
}: RestorationSummaryCardProps) {
  return (
    <div className="space-y-6">
      {/* ── Main Metrics Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Restoration Target */}
        <div className="bg-white rounded-xl border border-earth/15 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-primary/70" />
            <h3 className="text-sm font-medium text-charcoal/70">
              Restoration Target
            </h3>
          </div>
          <p className="metric-value text-2xl text-charcoal">
            {report.restorationTarget.toLocaleString("en-IN")}
            <span className="text-sm text-charcoal/50 ml-2 font-body font-normal">
              trees
            </span>
          </p>
        </div>

        {/* Assumed Survival Rate */}
        <div className="bg-white rounded-xl border border-earth/15 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-2">
            <Sprout className="w-4 h-4 text-secondary" />
            <h3 className="text-sm font-medium text-charcoal/70">
              Assumed Survival Rate
            </h3>
          </div>
          <p className="metric-value text-2xl text-charcoal">
            {(report.survivalRate * 100).toFixed(0)}%
          </p>
          <span className="text-xs font-medium text-amber mt-1 inline-block">
            Planning assumption
          </span>
        </div>
      </div>

      {/* ── Initial Planting Requirement (hero card) ── */}
      <div className="bg-primary/5 rounded-xl border border-primary/15 p-6">
        <div className="flex items-center gap-2 mb-3">
          <TreesIcon className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-primary">
            Initial Planting Requirement
          </h3>
        </div>
        <p className="metric-value text-4xl text-primary mb-2">
          {report.initialPlantingRequirement.toLocaleString("en-IN")}
          <span className="text-base text-primary/60 ml-2 font-body font-normal">
            trees
          </span>
        </p>
        {/* Derivation ALWAYS shown — design.md: non-negotiable */}
        <p className="text-sm text-charcoal/60 font-mono mb-4">
          {report.derivation}
          <span className="text-charcoal/40 ml-2">— survival-adjusted</span>
        </p>

        {/* Ecological equivalence disclaimer — non-dismissible, per PRD §8 and design.md */}
        <AssumptionBadge variant="block">
          This planting number is a planning estimate. It does not mean these
          trees are immediately ecologically equivalent to the mature trees
          removed.
        </AssumptionBadge>
      </div>

      {/* ── Restoration Horizon ── */}
      <div className="bg-white rounded-xl border border-earth/15 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="w-4 h-4 text-earth" />
          <h3 className="text-sm font-medium text-charcoal/70">
            Suggested Restoration Horizon
          </h3>
        </div>
        <p className="text-charcoal leading-relaxed">{report.restorationHorizon}</p>
        <p className="text-xs text-charcoal/50 mt-2">
          Actual recovery depends on species, site conditions, survival, growth,
          and ecosystem characteristics.
        </p>
      </div>

      {/* ── Location Considerations ── */}
      <div className="bg-white rounded-xl border border-earth/15 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-charcoal/70 mb-3">
          Location Considerations
        </h3>
        {locationUnsupported ? (
          <p className="text-sm text-charcoal/60 italic">
            Location-specific recommendations are unavailable for this input.
          </p>
        ) : locationConsiderations && locationConsiderations.length > 0 ? (
          <ul className="space-y-2">
            {locationConsiderations.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-charcoal/70"
              >
                <span className="text-secondary mt-0.5">•</span>
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-charcoal/50">
            Location considerations will be available after analysis.
          </p>
        )}
      </div>
    </div>
  );
}
