/**
 * RestorationSummaryCard: Screen 3 component
 * design.md §5: shows target, survival rate, computed requirement + derivation string
 * PRD §12 (Restoration Model), §18 (location fallback copy)
 *
 * UI redesign: an animated three-step equation (target ÷ survival =
 * planting requirement) with an animated survival ring and count-up
 * numbers, a seedling-to-tree horizon timeline, and location considerations.
 *
 * Showcase redesign: the planting requirement card has a rotating glow rim,
 * the equivalence callout sits directly below the equation (static), a
 * PlantingGrid pictures the requirement (capped dot count with legend), the
 * timeline plants spring up in turn, and location considerations are
 * numbered cards that stagger in. Section titles are h2 under the page h1.
 *
 * Requirements kept:
 * - The planting figure ALWAYS shows its derivation inline (never hidden)
 * - Persistent, non-dismissible callout about ecological equivalence
 * - Location considerations with fallback for unsupported locations
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sprout, TreesIcon, Target, Clock, MapPin, Divide, Equal } from "lucide-react";
import { AssumptionBadge } from "./AssumptionBadge";
import { AnimatedNumber, Reveal, RevealGroup, RevealItem } from "@/components/motion";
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

export function RestorationSummaryCard({
  report,
  locationConsiderations,
  locationUnsupported = false,
  stages = RESTORATION_STAGES,
}: RestorationSummaryCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const survivalPct = Math.round(report.survivalRate * 100);
  // The unsupported-location sentence is shown once, above the general notes.
  const considerations = (locationConsiderations ?? []).filter(
    (item) => item !== UNSUPPORTED_LOCATION_MESSAGE,
  );

  return (
    <div className="space-y-6">
      {/* ── Equation: target ÷ survival = requirement ── */}
      <RevealGroup immediate delay={0.25} stagger={0.25} className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1.15fr_auto_1.35fr]">
        {/* Restoration Target */}
        <RevealItem as="article" className="flex flex-col rounded-2xl border border-earth/15 bg-white p-5 shadow-soft">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist text-primary" aria-hidden="true">
              <Target className="h-4 w-4" />
            </span>
            <h3 className="font-body text-sm font-medium text-charcoal/70">Restoration Target</h3>
          </div>
          <p className="flex items-baseline gap-2">
            <AnimatedNumber value={report.restorationTarget} srSuffix="trees" className="metric-value text-3xl text-charcoal" />
            <span className="text-sm text-charcoal/65" aria-hidden="true">trees</span>
          </p>
          <p className="mt-1 text-xs text-charcoal/65">Equal to trees removed</p>
        </RevealItem>

        <Operator icon={<Divide className="h-4 w-4" />} label="divided by" />

        {/* Assumed Survival Rate */}
        <RevealItem as="article" className="flex items-center gap-4 rounded-2xl border border-earth/15 bg-white p-5 shadow-soft">
          <div className="relative h-16 w-16 shrink-0" aria-hidden="true">
            <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
              <circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" strokeWidth="6" className="text-primary/[0.08]" />
              <motion.circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                stroke="url(#survival-gradient)"
                strokeWidth="6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: report.survivalRate }}
                transition={prefersReducedMotion ? { duration: 0 } : { duration: 1.4, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
              />
              <defs>
                <linearGradient id="survival-gradient" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#74C69D" />
                  <stop offset="100%" stopColor="#2D6A4F" />
                </linearGradient>
              </defs>
            </svg>
            <Sprout className="absolute inset-0 m-auto h-5 w-5 text-primary-light" />
          </div>
          <div>
            <h3 className="font-body text-sm font-medium text-charcoal/70">Assumed Survival Rate</h3>
            <p className="metric-value text-3xl text-charcoal">
              <AnimatedNumber value={survivalPct} decimals={0} />%
            </p>
            <span className="mt-0.5 inline-block text-xs font-semibold text-amber-ink">Planning assumption</span>
          </div>
        </RevealItem>

        <Operator icon={<Equal className="h-4 w-4" />} label="equals" />

        {/* ── Initial Planting Requirement (hero card) ── */}
        <RevealItem as="article" className="border-glow relative rounded-2xl bg-forest-gradient p-6 text-white shadow-glow animate-gradient-drift">
          <div className="absolute inset-0 rounded-2xl bg-grain" aria-hidden="true" />
          <div className="relative">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-secondary-light" aria-hidden="true">
                <TreesIcon className="h-5 w-5" />
              </span>
              <h3 className="font-body text-sm font-semibold text-white/90">Initial Planting Requirement</h3>
            </div>
            <p className="flex items-baseline gap-2">
              <AnimatedNumber
                value={report.initialPlantingRequirement}
                duration={1.8}
                srSuffix="trees"
                className="metric-value text-5xl text-white"
              />
              <span className="text-base text-white/70" aria-hidden="true">trees</span>
            </p>
            {/* Derivation ALWAYS shown: design.md non-negotiable */}
            <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 font-mono text-sm text-secondary-light">
              {report.derivation}
              <span className="font-body text-xs text-white/60">survival-adjusted</span>
            </p>
          </div>
        </RevealItem>
      </RevealGroup>

      {/* Ecological equivalence disclaimer: non-dismissible, per PRD §8 and design.md.
          Rendered outside any animated wrapper so it is visible from first paint. */}
      <AssumptionBadge variant="block">
        This planting number is a planning estimate. It does not mean these
        trees are immediately ecologically equivalent to the mature trees
        removed.
      </AssumptionBadge>

      {/* ── Planting grid: what the requirement looks like ── */}
      <PlantingGrid
        requirement={report.initialPlantingRequirement}
        target={report.restorationTarget}
        survivalRate={report.survivalRate}
        headingLevel="h2"
      />

      {/* ── Restoration Horizon ── */}
      <Reveal as="section" className="rounded-2xl border border-earth/15 bg-white p-5 shadow-soft sm:p-7">
        <div className="mb-2 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sand text-earth" aria-hidden="true">
            <Clock className="h-4 w-4" />
          </span>
          <h2 className="font-body text-sm font-semibold text-charcoal/75">Suggested Restoration Horizon</h2>
        </div>
        <p className="mb-8 leading-relaxed text-charcoal">{report.restorationHorizon}</p>
        <GrowthTimeline stages={stages} />
        <p className="mt-8 text-xs text-charcoal/65">
          Actual recovery depends on species, site conditions, survival, growth,
          and ecosystem characteristics.
        </p>
      </Reveal>

      {/* ── Location Considerations ── */}
      <Reveal as="section" className="rounded-2xl border border-earth/15 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist text-primary" aria-hidden="true">
            <MapPin className="h-4 w-4" />
          </span>
          <h2 className="font-body text-sm font-semibold text-charcoal/75">Location Considerations</h2>
        </div>
        {locationUnsupported && (
          <p className="mb-4 text-sm italic text-charcoal/65">
            {UNSUPPORTED_LOCATION_MESSAGE}
          </p>
        )}
        {considerations.length > 0 ? (
          <RevealGroup as="ul" stagger={0.12} className="grid gap-3 md:grid-cols-2">
            {considerations.map((item, i) => (
              <RevealItem
                as="li"
                key={i}
                className="group relative flex items-start gap-3 overflow-hidden rounded-2xl border border-secondary/20 bg-linear-to-br from-mist to-white p-4 text-sm leading-relaxed text-charcoal/80 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-linear-to-b from-secondary to-primary-light transition-transform duration-500 group-hover:scale-y-100" aria-hidden="true" />
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-primary-light shadow-soft" aria-hidden="true">
                  <Sprout className="icon-bob h-4 w-4" />
                </span>
                <span>
                  <span className="metric-value mb-0.5 block text-[0.7rem] text-primary-light" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>
        ) : (
          !locationUnsupported && (
            <p className="text-sm text-charcoal/65">
              Location considerations will be available after analysis.
            </p>
          )
        )}
      </Reveal>
    </div>
  );
}

function Operator({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <RevealItem className="flex items-center justify-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 bg-white text-primary-light shadow-soft">
        {icon}
        <span className="sr-only">{label}</span>
      </span>
    </RevealItem>
  );
}
