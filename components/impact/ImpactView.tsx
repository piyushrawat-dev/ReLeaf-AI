/**
 * ImpactView: body of Screen 2 (Impact Dashboard).
 * PRD §11 (Calculation Model), §17.3 Screen 2, §18 (extreme values),
 * design.md §4 Screen 2.
 *
 * Reads the AnalysisResult saved by /analyze (analysis store) and shows a
 * one-line scenario summary, any "please verify" warnings from the engine,
 * the metric cards in a 2-column grid with formula toggles (factors and
 * method taken from the report, never literals), the canopy card with the
 * PRD §11.5 disclaimer, the biomass -> carbon -> CO₂e table and the
 * biomass method used. Motion (design.md §7): the four metric cards stagger
 * in and their values count up; the carbon chain reveals step by step; the
 * method panel fades up. The scenario line, the warnings block and the
 * canopy card (with its disclaimer) are not inside any reveal wrapper, so
 * they are visible on first paint; only the canopy figure counts up.
 */

"use client";

import { MetricCard } from "@/components/MetricCard";
import { AssumptionBadge } from "@/components/AssumptionBadge";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ScreenNav } from "@/components/screen/ScreenNav";
import { AnalysisGate } from "@/components/screen/AnalysisGate";
import { CarbonFlow } from "@/components/impact/CarbonFlow";
import { CANOPY_DISCLAIMER } from "@/lib/calculations/constants";
import { AREA_TYPE_LABELS, TREE_TYPE_LABELS } from "@/lib/validation/input-schema";
import type { ImpactReport } from "@/lib/types";

const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** Sequestration formula text, built from the report's own factor and values. */
export function sequestrationFormula(report: ImpactReport): string {
  const { sequestrationFactor, annualLoss_tonnes, annualLossCO2e_tonnes } = report.sequestration;
  return `Annual loss = Carbon stock × ${sequestrationFactor}/yr = ${fmt(annualLoss_tonnes)} t C/yr; × 44/12 = ${fmt(annualLossCO2e_tonnes)} t CO₂e/yr`;
}

/** Biomass method line: equation, wood density (when used) and source. */
function methodText(report: ImpactReport): string {
  const { biomassEquation, woodDensity, source } = report.method;
  const density = woodDensity !== null ? ` (ρ = ${woodDensity} g/cm³)` : "";
  return `${biomassEquation}${density}. Source: ${source}`;
}

export function ImpactView() {
  return (
    <AnalysisGate subject="impact estimates">
      {({ result }) => {
        const { input, impact: report, warnings } = result;
        const scenario = [
          `${input.district}, ${input.state}`,
          AREA_TYPE_LABELS[input.areaType],
          TREE_TYPE_LABELS[input.treeType],
          `average age ${input.averageAge} years`,
          `average DBH ${input.averageDiameter} cm`,
        ].join(" · ");

        return (
          <>
            <p className="mb-6 text-sm text-charcoal/80">
              <span className="font-medium text-charcoal">Scenario:</span> {scenario}
            </p>

            {/* PRD §18 extreme values: soft warnings, never blocking. */}
            {warnings.length > 0 && (
              <div className="mb-6">
                <AssumptionBadge variant="block">
                  <span className="font-semibold">Please verify your inputs.</span>{" "}
                  {warnings.join(" ")}
                </AssumptionBadge>
              </div>
            )}

            {/* Metric cards: 2 columns desktop, 1 mobile */}
            <RevealGroup immediate className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <RevealItem className="h-full">
                <MetricCard
                  label="Trees removed"
                  value={report.treeCount}
                  unit="trees"
                  confidenceNote="Input value"
                />
              </RevealItem>
              <RevealItem className="h-full">
                <MetricCard
                  label="Estimated carbon impact"
                  value={report.carbon.total_tonnes}
                  unit="tonnes carbon"
                  confidenceNote="Estimated · Model-based"
                  formulaTooltip={`Biomass = ${methodText(report)}. Carbon = Biomass (${fmt(report.biomass.total_tonnes)} t) × Carbon Fraction (${report.carbon.carbonFraction})`}
                />
              </RevealItem>
              <RevealItem className="h-full">
                <MetricCard
                  label="Estimated CO₂ equivalent"
                  value={report.co2e.total_tonnes}
                  unit="tonnes CO₂e"
                  confidenceNote="Estimated · Model-based"
                  formulaTooltip={`CO₂e = Carbon (${fmt(report.carbon.total_tonnes)} t) × (44/12)`}
                />
              </RevealItem>
              <RevealItem className="h-full">
                <MetricCard
                  label="Annual sequestration loss"
                  value={report.sequestration.annualLossCO2e_tonnes}
                  unit="tonnes CO₂e/year"
                  confidenceNote="Estimated · Approximate"
                  formulaTooltip={sequestrationFormula(report)}
                />
              </RevealItem>
            </RevealGroup>

            {/* Canopy card: full width with the PRD §11.5 disclaimer verbatim */}
            <div className="mb-8">
              <MetricCard
                label="Estimated canopy impact"
                value={report.canopy.total_hectares}
                unit="hectares"
                confidenceNote="Approximate · Low confidence"
                formulaTooltip={`Canopy = Trees × Estimated crown area (~${report.canopy.perTree_m2} m² per tree)`}
                badge={<AssumptionBadge>Approximate</AssumptionBadge>}
              >
                <p className="mt-4 border-t border-charcoal/10 pt-4 text-sm leading-relaxed text-charcoal/80">
                  {CANOPY_DISCLAIMER}
                </p>
              </MetricCard>
            </div>

            <CarbonFlow report={report} />

            {/* Method transparency (PRD §11.1) */}
            <Reveal
              as="section"
              aria-labelledby="method-title"
              className="mt-4 rounded-lg border border-charcoal/10 bg-white p-5 text-sm leading-relaxed text-charcoal/80"
            >
              <h2 id="method-title" className="mb-2 font-body text-base font-semibold text-charcoal">
                Biomass method used
              </h2>
              <p className="font-mono text-xs text-primary">{report.method.biomassEquation}</p>
              <p className="mt-2">
                {report.method.woodDensity !== null && <>Wood density ρ = {report.method.woodDensity} g/cm³. </>}
                D = average trunk diameter ({input.averageDiameter} cm). Source: {report.method.source}.
                Estimated {fmt(report.biomass.perTree_kg)} kg of above-ground biomass per tree.
              </p>
            </Reveal>

            <ScreenNav
              back={{ href: "/analyze", label: "Back to input" }}
              next={{ href: "/restoration", label: "See restoration plan" }}
            />
          </>
        );
      }}
    </AnalysisGate>
  );
}
