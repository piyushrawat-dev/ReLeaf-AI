/**
 * ImpactView: body of Screen 2 (Impact Dashboard).
 * PRD §11 (Calculation Model), §17.3 Screen 2, §18 (extreme values),
 * design.md §4 Screen 2.
 *
 * Reads the AnalysisResult saved by /analyze (analysis store) and shows
 * scenario chips, any "please verify" warnings from the engine, the metric
 * cards with formula expanders (factors and method taken from the report,
 * never literals), the canopy card with the PRD §11.5 disclaimer, the
 * biomass -> carbon -> CO₂e figure and the biomass method used.
 */

"use client";

import { TreesIcon, CloudOff, Wind, Shrub, Leaf, MapPin, BookOpen } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { AssumptionBadge } from "@/components/AssumptionBadge";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ScreenNav } from "@/components/screen/ScreenNav";
import { AnalysisGate } from "@/components/screen/AnalysisGate";
import { CarbonFlow } from "@/components/impact/CarbonFlow";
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
          `~${input.averageAge} yrs · ${input.averageDiameter} cm DBH`,
        ];

        return (
          <>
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

            {/* PRD §18 extreme values: soft warnings, never blocking. Not animated. */}
            {warnings.length > 0 && (
              <div className="mb-8">
                <AssumptionBadge variant="block">
                  <span className="font-semibold">Please verify your inputs.</span>{" "}
                  {warnings.join(" ")}
                </AssumptionBadge>
              </div>
            )}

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
                  formulaTooltip={`Biomass = ${methodText(report)}. Carbon = Biomass (${fmt(report.biomass.total_tonnes)} t) × Carbon Fraction (${report.carbon.carbonFraction})`}
                  icon={<Leaf className="h-5 w-5" />}
                />
              </RevealItem>

              <RevealItem>
                <MetricCard
                  label="Estimated CO₂ Equivalent"
                  value={report.co2e.total_tonnes}
                  unit="tonnes CO₂e"
                  confidenceNote="Estimated · Model-based"
                  formulaTooltip={`CO₂e = Carbon (${fmt(report.carbon.total_tonnes)} t) × (44/12)`}
                  icon={<CloudOff className="h-5 w-5" />}
                />
              </RevealItem>

              <RevealItem>
                <MetricCard
                  label="Annual Sequestration Loss"
                  value={report.sequestration.annualLossCO2e_tonnes}
                  unit="tonnes CO₂e/year"
                  confidenceNote="Estimated · Approximate"
                  formulaTooltip={sequestrationFormula(report)}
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
                <p className="mt-4 border-t border-earth/10 pt-4 text-xs leading-relaxed text-charcoal/65">
                  Canopy impact is an approximate model estimate and may vary
                  significantly with species, crown shape, age, and site conditions.
                </p>
              </MetricCard>
            </div>

            <Reveal>
              <CarbonFlow report={report} />
            </Reveal>

            {/* Method transparency (PRD §11.1) */}
            <Reveal>
              <section
                aria-labelledby="method-title"
                className="mt-5 rounded-2xl border border-earth/15 bg-white/85 p-5 text-xs leading-relaxed text-charcoal/65 shadow-soft"
              >
                <h2 id="method-title" className="mb-2 flex items-center gap-2 font-body text-sm font-semibold text-charcoal/70">
                  <BookOpen className="h-4 w-4 text-primary-light" aria-hidden="true" />
                  Biomass method used
                </h2>
                <p className="font-mono text-primary">{report.method.biomassEquation}</p>
                <p className="mt-1">
                  {report.method.woodDensity !== null && <>Wood density ρ = {report.method.woodDensity} g/cm³. </>}
                  D = average trunk diameter ({input.averageDiameter} cm). Source: {report.method.source}.
                  Estimated {fmt(report.biomass.perTree_kg)} kg of above-ground biomass per tree.
                </p>
              </section>
            </Reveal>

            {/* CTA: design.md "See Restoration Plan →" */}
            <ScreenNav
              back={{ href: "/analyze", label: "Back to Input" }}
              next={{ href: "/restoration", label: "See Restoration Plan" }}
            />
          </>
        );
      }}
    </AnalysisGate>
  );
}
