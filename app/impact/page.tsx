/**
 * Screen 2 — Impact Dashboard
 * PRD §17.3 Screen 2, design.md §4 Screen 2
 * 
 * Card grid (2 columns desktop / 1 column mobile), each card = one indicator.
 * Uses placeholder data — real data connection in Stage 4.
 */

import { TreesIcon, CloudOff, Wind, Shrub, Leaf } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { AssumptionBadge } from "@/components/AssumptionBadge";
import Link from "next/link";
import { PLACEHOLDER_IMPACT } from "@/lib/data/placeholder";

// Placeholder data for UI development (phase 2 replaces with real calculations)
const PLACEHOLDER = {
  treeCount: PLACEHOLDER_IMPACT.treeCount,
  carbonImpact: PLACEHOLDER_IMPACT.carbon.total_tonnes,
  co2e: PLACEHOLDER_IMPACT.co2e.total_tonnes,
  sequestrationLoss: PLACEHOLDER_IMPACT.sequestration.annualLoss_tonnes,
  canopyArea: PLACEHOLDER_IMPACT.canopy.total_hectares,
};

export default function ImpactPage() {
  return (
    <main className="flex-1 px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading text-primary mb-2">
            Impact Dashboard
          </h1>
          <p className="text-charcoal/60">
            Estimated environmental impact of tree removal
          </p>
        </div>

        {/* Metric Cards Grid — 2 columns desktop, 1 mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <MetricCard
            label="Trees Removed"
            value={PLACEHOLDER.treeCount}
            unit="trees"
            confidenceNote="Input value"
            icon={<TreesIcon className="w-5 h-5" />}
          />

          <MetricCard
            label="Estimated Carbon Impact"
            value={PLACEHOLDER.carbonImpact}
            unit="tonnes carbon"
            confidenceNote="Estimated · Model-based"
            formulaTooltip="Carbon = Biomass × Carbon Fraction (0.47)"
            icon={<Leaf className="w-5 h-5" />}
          />

          <MetricCard
            label="Estimated CO₂ Equivalent"
            value={PLACEHOLDER.co2e}
            unit="tonnes CO₂e"
            confidenceNote="Estimated · Model-based"
            formulaTooltip="CO₂e = Carbon × (44/12)"
            icon={<CloudOff className="w-5 h-5" />}
          />

          <MetricCard
            label="Annual Sequestration Loss"
            value={PLACEHOLDER.sequestrationLoss}
            unit="tonnes CO₂/year"
            confidenceNote="Estimated · Approximate"
            formulaTooltip="Annual Loss = Carbon Stock × Sequestration Factor"
            icon={<Wind className="w-5 h-5" />}
          />
        </div>

        {/* Canopy card — full width with disclaimer per PRD §11.5 */}
        <div className="bg-white rounded-xl border border-earth/15 shadow-sm p-5 mb-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <Shrub className="w-5 h-5 text-primary/70" />
              <h3 className="text-sm font-medium text-charcoal/70">
                Estimated Canopy Impact
              </h3>
            </div>
            <AssumptionBadge>Approximate</AssumptionBadge>
          </div>
          <p className="metric-value text-3xl text-charcoal mb-1">
            {PLACEHOLDER.canopyArea}
            <span className="text-sm text-charcoal/50 ml-2 font-body font-normal">
              hectares
            </span>
          </p>
          {/* PRD §11.5 verbatim disclaimer */}
          <p className="text-xs text-charcoal/50 mt-3 leading-relaxed">
            Canopy impact is an approximate model estimate and may vary
            significantly with species, crown shape, age, and site conditions.
          </p>
        </div>

        {/* CTA — design.md: "See Restoration Plan →" */}
        <div className="flex justify-end">
          <Link
            href="/restoration"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-light transition-colors shadow-sm hover:shadow-md"
          >
            See Restoration Plan
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
