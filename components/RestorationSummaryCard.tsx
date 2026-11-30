/**
 * RestorationSummaryCard: Screen 3 component
 * design.md §5: shows target, survival rate, computed requirement + derivation string
 * PRD §12 (Restoration Model), §13 (location considerations), §18 (location fallback copy)
 *
 * Layout: one white panel with the initial planting requirement as the
 * lead figure and the equation beside it (restoration target ÷ assumed
 * survival rate, rounded up), the equivalence disclaimer in an amber block
 * directly below it, a static PlantingGrid, the restoration horizon as a
 * plain list and the location considerations as a bullet list. Section
 * titles are h2 under the page h1. Nothing is animated.
 *
 * Requirements kept:
 * - The planting figure ALWAYS shows its derivation inline (never hidden)
 * - Persistent, non-dismissible callout about ecological equivalence
 * - Location considerations with fallback for unsupported locations
 */

import { AssumptionBadge } from "./AssumptionBadge";
import { GrowthTimeline, type GrowthStage } from "@/components/restoration/GrowthTimeline";
import { PlantingGrid } from "@/components/restoration/PlantingGrid";
import { RESTORATION_STAGES, UNSUPPORTED_LOCATION_MESSAGE } from "@/lib/calculations/constants";
import type { RestorationReport } from "@/lib/types";

interface RestorationSummaryCardProps {
  report: RestorationReport;
  /** Location considerations from the calculation engine (PRD §13) */
  locationConsiderations?: string[];
  /** Whether location is unsupported (triggers PRD §18 fallback) */
  locationUnsupported?: boolean;
  /** Restoration horizon stages shown under report.restorationHorizon */
  stages?: readonly GrowthStage[];
}

const fmt = (n: number) => n.toLocaleString("en-IN");

export function RestorationSummaryCard({
  report,
  locationConsiderations,
  locationUnsupported = false,
  stages = RESTORATION_STAGES,
}: RestorationSummaryCardProps) {
  const survivalPct = Math.round(report.survivalRate * 100);
  // The unsupported-location sentence is shown once, above the general notes.
  const considerations = (locationConsiderations ?? []).filter(
    (item) => item !== UNSUPPORTED_LOCATION_MESSAGE,
  );

  return (
    <div className="space-y-6">
      {/* Planting requirement and its derivation */}
      <section aria-labelledby="requirement-title" className="rounded-lg border border-charcoal/10 bg-white p-5 sm:p-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-start">
          <div>
            <h2 id="requirement-title" className="font-body text-sm font-medium text-charcoal/75">
              Initial planting requirement
            </h2>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="metric-value text-4xl text-charcoal">
                {fmt(report.initialPlantingRequirement)}
                <span className="sr-only"> saplings</span>
              </span>
              <span className="text-sm text-charcoal/70" aria-hidden="true">saplings</span>
            </p>
            <p className="mt-2 text-xs font-semibold text-amber-ink">Estimated · Survival-adjusted</p>
          </div>

          <dl className="divide-y divide-charcoal/10 border-y border-charcoal/10 text-sm">
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-charcoal/80">Restoration target (trees removed)</dt>
              <dd className="metric-value text-charcoal">{fmt(report.restorationTarget)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-charcoal/80">
                Assumed survival rate <span className="text-xs text-amber-ink">(planning assumption)</span>
              </dt>
              <dd className="metric-value text-charcoal">{survivalPct}%</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
              <dt className="text-charcoal/80">Target ÷ survival rate, rounded up</dt>
              {/* Derivation ALWAYS shown: design.md non-negotiable */}
              <dd className="font-mono text-sm text-primary">{report.derivation}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Ecological equivalence disclaimer: non-dismissible, per PRD §8 and design.md. */}
      <AssumptionBadge variant="block">
        This planting number is a planning estimate. It does not mean these
        trees are immediately ecologically equivalent to the mature trees
        removed.
      </AssumptionBadge>

      <PlantingGrid
        requirement={report.initialPlantingRequirement}
        target={report.restorationTarget}
        survivalRate={report.survivalRate}
        headingLevel="h2"
      />

      {/* Restoration horizon */}
      <section aria-labelledby="horizon-title" className="rounded-lg border border-charcoal/10 bg-white p-5 sm:p-6">
        <h2 id="horizon-title" className="font-body text-base font-semibold text-charcoal">
          Suggested restoration horizon
        </h2>
        <p className="mb-4 mt-2 text-sm leading-relaxed text-charcoal/80">{report.restorationHorizon}</p>
        <GrowthTimeline stages={stages} />
        <p className="mt-4 text-sm text-charcoal/75">
          Actual recovery depends on species, site conditions, survival, growth,
          and ecosystem characteristics.
        </p>
      </section>

      {/* Location considerations */}
      <section aria-labelledby="location-title" className="rounded-lg border border-charcoal/10 bg-white p-5 sm:p-6">
        <h2 id="location-title" className="mb-3 font-body text-base font-semibold text-charcoal">
          Location considerations
        </h2>
        {locationUnsupported && (
          <p className="mb-3 text-sm text-charcoal/80">
            {UNSUPPORTED_LOCATION_MESSAGE}
          </p>
        )}
        {considerations.length > 0 ? (
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-charcoal/80 marker:text-charcoal/50">
            {considerations.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : (
          !locationUnsupported && (
            <p className="text-sm text-charcoal/75">
              Location considerations will be available after analysis.
            </p>
          )
        )}
      </section>
    </div>
  );
}
