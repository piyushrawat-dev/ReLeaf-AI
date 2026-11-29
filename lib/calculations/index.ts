/**
 * Calculation Engine: Orchestrator
 * Runs all calculation modules and assembles the complete report.
 * PRD §11, §12, §13, §18; architecture.md §3 (pure, deterministic).
 *
 * Calculations chain on unrounded values; only output fields are rounded
 * (kg to integers, tonnes and hectares to 2 decimals, m² to 1 decimal).
 */

import type { AnalysisResult, ImpactReport, TreeInput } from "@/lib/types";
import { biomassMethod, biomassPerTreeKg } from "./biomass";
import { carbonFromBiomassKg } from "./carbon";
import { co2eFromCarbon } from "./co2e";
import { annualSequestrationLossKgC } from "./sequestration";
import { crownAreaPerTreeM2 } from "./canopy";
import { calculateRestoration } from "./restoration";
import { buildConsiderations } from "./considerations";
import { plausibilityWarnings } from "./warnings";
import {
  CARBON_FRACTION,
  KG_PER_TONNE,
  M2_PER_HECTARE,
  RESTORATION_STAGES,
  SEQUESTRATION_FACTOR,
} from "./constants";

const roundTo = (value: number, decimals: number) => {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
};
const kg = (v: number) => Math.round(v);
const tonnes = (vKg: number) => roundTo(vKg / KG_PER_TONNE, 2);

export function calculateImpact(input: TreeInput): ImpactReport {
  const { treeCount, averageDiameter, treeType } = input;

  const biomassPerTree = biomassPerTreeKg(averageDiameter, treeType);
  const biomassTotal = biomassPerTree * treeCount;
  const carbonTotal = carbonFromBiomassKg(biomassTotal);
  const co2eTotal = co2eFromCarbon(carbonTotal);
  const seqC = annualSequestrationLossKgC(carbonTotal);
  const seqCO2e = co2eFromCarbon(seqC);
  const canopyPerTree = crownAreaPerTreeM2(averageDiameter);
  const canopyTotal = canopyPerTree * treeCount;

  return {
    treeCount,
    biomass: {
      perTree_kg: kg(biomassPerTree),
      total_kg: kg(biomassTotal),
      total_tonnes: tonnes(biomassTotal),
    },
    carbon: {
      total_kg: kg(carbonTotal),
      total_tonnes: tonnes(carbonTotal),
      carbonFraction: CARBON_FRACTION,
    },
    co2e: {
      total_kg: kg(co2eTotal),
      total_tonnes: tonnes(co2eTotal),
    },
    sequestration: {
      annualLoss_kg: kg(seqC),
      annualLoss_tonnes: tonnes(seqC),
      annualLossCO2e_kg: kg(seqCO2e),
      annualLossCO2e_tonnes: tonnes(seqCO2e),
      sequestrationFactor: SEQUESTRATION_FACTOR,
    },
    canopy: {
      perTree_m2: roundTo(canopyPerTree, 1),
      total_m2: roundTo(canopyTotal, 1),
      total_hectares: roundTo(canopyTotal / M2_PER_HECTARE, 2),
      isLowConfidence: true,
    },
    method: biomassMethod(treeType),
  };
}

/** Full deterministic analysis for one validated input. */
export function analyzeScenario(input: TreeInput): AnalysisResult {
  return {
    input,
    impact: calculateImpact(input),
    restoration: calculateRestoration(input.treeCount),
    considerations: buildConsiderations(input),
    warnings: plausibilityWarnings(input),
    stages: RESTORATION_STAGES.map((s) => ({ ...s })),
  };
}

export { biomassPerTreeKg, biomassMethod } from "./biomass";
export { calculateRestoration } from "./restoration";
export { buildConsiderations, isSupportedState } from "./considerations";
export { plausibilityWarnings } from "./warnings";
