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
 *
 * Showcase redesign: a dark hero band leads with the CO₂e total as a large
 * count-up (with the trees, carbon and annual loss beside it), scenario
 * chips stagger in, metric cards carry mini magnitude bars derived from the
 * report's own ratios, and CarbonFlow is an animated flow diagram. The
 * warnings block and the canopy disclaimer stay static.
 */

"use client";

import { TreesIcon, CloudOff, Wind, Shrub, Leaf, MapPin, BookOpen, Sparkles } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { AssumptionBadge } from "@/components/AssumptionBadge";
import { AnimatedNumber, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ParticleField } from "@/components/motion/ParticleField";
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

const pct = (ratio: number) => `${(ratio * 100).toLocaleString("en-IN", { maximumFractionDigits: 1 })}%`;

/** Dark hero band: the CO₂e total as the lead figure. */
function ImpactHero({ report }: { report: ImpactReport }) {
  const side = [
    { label: "Trees removed", value: report.treeCount, unit: "trees", decimals: 0 },
    { label: "Carbon stock", value: report.carbon.total_tonnes, unit: "t C", decimals: 1 },
    { label: "Annual sequestration loss", value: report.sequestration.annualLossCO2e_tonnes, unit: "t CO₂e/yr", decimals: 2 },
  ];
  return (
    <section
      aria-labelledby="impact-hero-title"
      className="bg-aurora relative mb-8 overflow-hidden rounded-3xl p-6 text-white shadow-lift sm:p-8 md:p-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="aurora-blob animate-aurora -right-20 -top-24 h-72 w-72 bg-secondary/30" />
        <div className="aurora-blob animate-aurora-slow -bottom-28 left-1/4 h-64 w-96 bg-amber/15" />
        <div className="bg-grain absolute inset-0" />
        <ParticleField variant="firefly" count={14} className="absolute inset-0" />
      </div>
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-secondary-light ring-1 ring-white/10">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Headline estimate
          </p>
          <h2 id="impact-hero-title" className="mt-4 font-body text-base font-medium text-white/80 md:text-lg">
            Estimated CO₂ equivalent stored in these trees
          </h2>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <AnimatedNumber
              value={report.co2e.total_tonnes}
              decimals={1}
              duration={2}
              srSuffix="tonnes CO₂e"
              className="metric-value text-5xl leading-none text-white sm:text-6xl md:text-7xl"
            />
            <span className="text-lg text-secondary-light" aria-hidden="true">tonnes CO₂e</span>
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber">
            <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
            Estimated · Model-based
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {side.map((item) => (
            <li key={item.label} className="glass-dark rounded-2xl px-4 py-3">
              <p className="text-xs text-white/70">{item.label}</p>
              <p className="mt-0.5 flex items-baseline gap-1.5">
                <AnimatedNumber value={item.value} decimals={item.decimals} srSuffix={item.unit} className="metric-value text-xl text-white" />
                <span className="text-xs text-white/65" aria-hidden="true">{item.unit}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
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
            {/* Scenario summary: chips stagger in */}
            <RevealGroup as="ul" immediate delay={0.2} stagger={0.07} aria-label="Scenario" className="mb-6 flex flex-wrap gap-2">
              {scenario.map((item, i) => (
                <RevealItem
                  as="li"
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-earth/15 bg-white/85 px-3 py-1.5 text-xs font-medium text-charcoal/75 shadow-soft backdrop-blur-sm"
                >
                  {i === 0 && <MapPin className="h-3 w-3 text-primary-light" aria-hidden="true" />}
                  {item}
                </RevealItem>
              ))}
            </RevealGroup>

            <Reveal immediate delay={0.3}>
              <ImpactHero report={report} />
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
                  magnitude={{
                    ratio: report.carbon.carbonFraction,
                    caption: `${pct(report.carbon.carbonFraction)} of ${fmt(report.biomass.total_tonnes)} t dry biomass`,
                  }}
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
                  magnitude={{
                    ratio: report.sequestration.sequestrationFactor,
                    caption: `Sequestration factor ${pct(report.sequestration.sequestrationFactor)} of the carbon stock per year`,
                  }}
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
