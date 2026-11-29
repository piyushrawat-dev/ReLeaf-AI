/**
 * Screen 2: Impact Dashboard
 * PRD §17.3 Screen 2, design.md §4 Screen 2
 *
 * Scenario summary chips, a staggered grid of MetricCards (count-up values,
 * expandable formulas), a full-width canopy card with the PRD §11.5
 * disclaimer, and an animated biomass -> carbon -> CO₂e figure.
 * Reads PLACEHOLDER_IMPACT / PLACEHOLDER_INPUT from lib/data/placeholder.ts;
 * phase 2 swaps in real calculation output with the same ImpactReport shape.
 */

import { TreesIcon, CloudOff, Wind, Shrub, Leaf, BarChart3, MapPin } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { AssumptionBadge } from "@/components/AssumptionBadge";
import { PageHeader, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ScreenNav } from "@/components/screen/ScreenNav";
import { CarbonFlow } from "@/components/impact/CarbonFlow";
import { PLACEHOLDER_IMPACT, PLACEHOLDER_INPUT } from "@/lib/data/placeholder";
import { AREA_TYPE_LABELS, TREE_TYPE_LABELS } from "@/lib/validation/input-schema";
import type { ImpactReport, TreeInput } from "@/lib/types";

const report: ImpactReport = PLACEHOLDER_IMPACT;
const input: TreeInput = PLACEHOLDER_INPUT;

export default function ImpactPage() {
  const scenario = [
    `${input.district}, ${input.state}`,
    AREA_TYPE_LABELS[input.areaType],
    TREE_TYPE_LABELS[input.treeType],
    `~${input.averageAge} yrs · ${input.averageDiameter} cm DBH`,
  ];

  return (
    <ScreenShell>
      <PageHeader
        eyebrow="Step 2 of 5 · Impact"
        icon={<BarChart3 className="h-3.5 w-3.5" />}
        title="Impact Dashboard"
        subtitle="Estimated environmental impact of tree removal"
        aside={<AssumptionBadge>Model-based estimates</AssumptionBadge>}
      />

      {/* Scenario summary */}
      <Reveal immediate delay={0.2}>
        <ul aria-label="Scenario" className="mb-8 flex flex-wrap gap-2">
          {scenario.map((item, i) => (
            <li
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full border border-earth/15 bg-white/80 px-3 py-1.5 text-xs font-medium text-charcoal/70 backdrop-blur-sm"
            >
              {i === 0 && <MapPin className="h-3 w-3 text-primary-light" aria-hidden="true" />}
              {item}
            </li>
          ))}
        </ul>
      </Reveal>

      {/* Metric Cards Grid: 2 columns desktop, 1 mobile */}
      <RevealGroup immediate delay={0.3} stagger={0.1} className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <RevealItem>
          <MetricCard
            label="Trees Removed"
            value={report.treeCount}
            unit="trees"
            confidenceNote="Input value"
            icon={<TreesIcon className="h-5 w-5" />}
          />
        </RevealItem>

        <RevealItem>
          <MetricCard
            label="Estimated Carbon Impact"
            value={report.carbon.total_tonnes}
            unit="tonnes carbon"
            confidenceNote="Estimated · Model-based"
            formulaTooltip={`Carbon = Biomass × Carbon Fraction (${report.carbon.carbonFraction})`}
            icon={<Leaf className="h-5 w-5" />}
          />
        </RevealItem>

        <RevealItem>
          <MetricCard
            label="Estimated CO₂ Equivalent"
            value={report.co2e.total_tonnes}
            unit="tonnes CO₂e"
            confidenceNote="Estimated · Model-based"
            formulaTooltip="CO₂e = Carbon × (44/12)"
            icon={<CloudOff className="h-5 w-5" />}
          />
        </RevealItem>

        <RevealItem>
          <MetricCard
            label="Annual Sequestration Loss"
            value={report.sequestration.annualLoss_tonnes}
            unit="tonnes CO₂/year"
            confidenceNote="Estimated · Approximate"
            formulaTooltip="Annual Loss = Carbon Stock × Sequestration Factor"
            icon={<Wind className="h-5 w-5" />}
          />
        </RevealItem>
      </RevealGroup>

      {/* Canopy card: full width with disclaimer per PRD §11.5.
          Not wrapped in Reveal so the disclaimer never depends on scroll/animation. */}
      <div className="mb-8">
        <MetricCard
          label="Estimated Canopy Impact"
          value={report.canopy.total_hectares}
          unit="hectares"
          confidenceNote="Approximate · Low confidence"
          formulaTooltip={`Canopy = Trees × Estimated crown area (~${report.canopy.perTree_m2} m² per tree)`}
          icon={<Shrub className="h-5 w-5" />}
          badge={<AssumptionBadge>Approximate</AssumptionBadge>}
          emphasis="feature"
        >
          {/* PRD §11.5 verbatim disclaimer */}
          <p className="mt-4 border-t border-earth/10 pt-4 text-xs leading-relaxed text-charcoal/60">
            Canopy impact is an approximate model estimate and may vary
            significantly with species, crown shape, age, and site conditions.
          </p>
        </MetricCard>
      </div>

      <Reveal>
        <CarbonFlow report={report} />
      </Reveal>

      {/* CTA: design.md "See Restoration Plan →" */}
      <ScreenNav
        back={{ href: "/analyze", label: "Back to Input" }}
        next={{ href: "/restoration", label: "See Restoration Plan" }}
      />
    </ScreenShell>
  );
}
