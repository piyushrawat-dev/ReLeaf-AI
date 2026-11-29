/**
 * ImpactMarquee: scrolling band of key facts between the Hero and How it
 * works. PRD §11 (carbon fraction, CO₂/C ratio, sequestration factor), §12
 * (survival rate, planting requirement, restoration horizon), design.md §7.
 *
 * Every figure comes from EXAMPLE_RESULT (computed by the calculation
 * engine) or a documented constant in lib/calculations/constants.ts; nothing
 * is typed in by hand. Marquee pauses on hover or via its Pause button and renders a static
 * wrapped list under prefers-reduced-motion.
 */

import { Leaf } from "lucide-react";
import { Marquee } from "@/components/motion";
import { CO2_PER_C } from "@/lib/calculations/constants";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";

const { impact, restoration } = EXAMPLE_RESULT;
const fmt = (n: number, digits = 1) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const FACTS: { value: string; label: string }[] = [
  { value: String(impact.carbon.carbonFraction), label: "carbon fraction of dry biomass (IPCC 2006)" },
  { value: `44/12 ≈ ${fmt(CO2_PER_C, 2)}`, label: "CO₂ per unit of carbon" },
  { value: `${Math.round(impact.sequestration.sequestrationFactor * 100)}% / yr`, label: "planning sequestration rate" },
  { value: `${Math.round(restoration.survivalRate * 100)}%`, label: "expected sapling survival" },
  { value: `${fmt(impact.co2e.total_tonnes)} t`, label: "example CO₂e stored" },
  { value: restoration.initialPlantingRequirement.toLocaleString("en-IN"), label: "example trees to plant" },
  { value: `${fmt(impact.canopy.total_hectares)} ha`, label: "example canopy (approx.)" },
  { value: "SDG 13 · SDG 15", label: "Climate Action and Life on Land" },
];

export function ImpactMarquee() {
  return (
    <section aria-label="Key figures and constants" className="relative border-y border-white/10 bg-forest-night py-5 text-white">
      <Marquee
        label="Key figures: documented constants and illustrative example estimates"
        itemClassName="flex items-center gap-3 whitespace-nowrap px-4"
        items={FACTS.map((fact) => (
          <span key={fact.label} className="flex items-center gap-3">
            <Leaf className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span className="metric-value text-lg text-secondary-light">{fact.value}</span>
            <span className="text-sm text-white/65">{fact.label}</span>
          </span>
        ))}
      />
      <p className="mt-3 text-center text-[0.68rem] uppercase tracking-[0.16em] text-white/50">
        Documented constants and illustrative example estimates
      </p>
    </section>
  );
}
