/**
 * Mock AI provider: architecture.md §8 (AI_PROVIDER=mock).
 *
 * Deterministic and offline. Builds a schema-valid PRD §16 explanation from
 * the numbers in the user payload, following the PRD §15 constraints
 * (no replacement claims, no official EIA claims, no invented values).
 */

import type { AIProvider } from "./provider";
import type { AIExplanation } from "@/lib/types";
import type { UserPayload } from "./prompt";

const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function buildMockExplanation(p: UserPayload): AIExplanation {
  const m = p.calculatedMetrics;
  const r = p.restorationEstimates;
  const place = `${p.location.district}, ${p.location.state}`;
  const trees = `${fmt(p.treeCount)} ${p.treeType.toLowerCase()} tree${p.treeCount === 1 ? "" : "s"}`;
  const survivalPct = Math.round(r.survival_assumption * 100);

  const recommendations = [
    `Plan for an initial planting of about ${fmt(r.initial_planting_requirement)} saplings to reach an estimated ${fmt(r.target)} surviving trees, assuming ${survivalPct}% survival.`,
    "Consider locally appropriate or native vegetation where supported by local ecological guidance.",
    "Budget for watering, protection and survival monitoring during the first years, and replace losses.",
    "Young trees will not immediately replace the ecological functions of the mature trees being removed; avoiding or reducing removal keeps more of those functions.",
  ];
  if (p.location.locationSupported) {
    recommendations.push(
      `Confirm site suitability, soil and water conditions for ${place} with local forestry or ecological experts.`,
    );
  }

  const limitations = [
    "This is not an official Environmental Impact Assessment and should not be used as one.",
    "Figures are simplified model estimates based on averages and broad tree categories, not field measurements.",
    "Canopy impact is an approximate model estimate and may vary significantly with species, crown shape, age, and site conditions.",
  ];
  if (!p.location.locationSupported) {
    limitations.push("Location-specific recommendations are unavailable for this input.");
  }
  if (p.warnings.length > 0) {
    limitations.push("Some inputs are outside typical ranges; please verify them before relying on these estimates.");
  }

  return {
    impact_summary: {
      headline: `Removing ${trees} in ${place} releases an estimated ${fmt(m.co2e_tonnes)} tonnes of CO₂e of stored carbon.`,
      explanation: `The calculation engine estimates ${fmt(m.biomass_tonnes)} tonnes of above-ground biomass, holding about ${fmt(m.carbon_tonnes)} tonnes of carbon, equivalent to approximately ${fmt(m.co2e_tonnes)} tonnes of CO₂e. The trees would also have taken up an estimated ${fmt(m.annualSequestrationLoss_tonnesCO2e)} tonnes of CO₂e each year.`,
      key_impacts: [
        `Estimated stored carbon: ${fmt(m.carbon_tonnes)} t C (${fmt(m.co2e_tonnes)} t CO₂e).`,
        `Estimated annual sequestration loss: ${fmt(m.annualSequestrationLoss_tonnesCO2e)} t CO₂e per year.`,
        `Approximate canopy loss: ${fmt(m.canopyLoss_m2)} m² (${fmt(m.canopyLoss_hectares)} ha), low confidence.`,
      ],
    },
    restoration_summary: {
      target: r.target,
      survival_assumption: r.survival_assumption,
      initial_planting_requirement: r.initial_planting_requirement,
      horizon: r.horizon,
    },
    recommendations,
    assumptions: [
      `Biomass uses ${m.biomassSource}${m.woodDensity !== null ? ` with a wood density of ${m.woodDensity} g/cm³` : ""}.`,
      `Carbon is ${m.carbonFraction} of biomass (IPCC default); CO₂e is carbon × 44/12.`,
      `Annual sequestration assumes ${m.sequestrationFactor} of stored carbon per year, a simplified planning rate.`,
      `Restoration assumes ${survivalPct}% sapling survival: ${r.derivation}.`,
    ],
    limitations,
  };
}

export class MockProvider implements AIProvider {
  readonly name = "mock" as const;

  async generate(_systemPrompt: string, userPayload: object): Promise<string> {
    return JSON.stringify(buildMockExplanation(userPayload as UserPayload));
  }
}
