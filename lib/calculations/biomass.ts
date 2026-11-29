/**
 * Biomass module: PRD §11.1 (Estimated Biomass = f(DBH, Tree Type)).
 * Pure functions; coefficients and citations live in constants.ts.
 */

import type { BiomassMethod, BiomassResult, TreeInput, TreeType } from "@/lib/types";
import {
  CHAVE_2005_MOIST,
  JENKINS_2003,
  KG_PER_TONNE,
  KOMIYAMA_2005,
  WOOD_DENSITY,
} from "./constants";

/** Estimated above-ground biomass of one tree in kg (unrounded). */
export function biomassPerTreeKg(dbhCm: number, treeType: TreeType): number {
  switch (treeType) {
    case "temperate_hardwood":
    case "temperate_softwood": {
      const { b0, b1 } = JENKINS_2003[treeType];
      return Math.exp(b0 + b1 * Math.log(dbhCm));
    }
    case "mangrove": {
      const rho = WOOD_DENSITY.mangrove;
      return KOMIYAMA_2005.coefficient * rho * Math.pow(dbhCm, KOMIYAMA_2005.exponent);
    }
    case "tropical_hardwood":
    case "tropical_softwood":
    case "unknown_mixed": {
      const rho = WOOD_DENSITY[treeType];
      const lnD = Math.log(dbhCm);
      const { a, b, c, d } = CHAVE_2005_MOIST;
      return rho * Math.exp(a + b * lnD + c * lnD ** 2 + d * lnD ** 3);
    }
  }
}

/** Rounded biomass totals for an input (kg integers, tonnes to 2 decimals). */
export function calculateBiomass(input: Pick<TreeInput, "treeCount" | "averageDiameter" | "treeType">): BiomassResult {
  const perTree = biomassPerTreeKg(input.averageDiameter, input.treeType);
  const total = perTree * input.treeCount;
  return {
    perTree_kg: Math.round(perTree),
    total_kg: Math.round(total),
    total_tonnes: Math.round((total / KG_PER_TONNE) * 100) / 100,
  };
}

/** Equation, wood density and citation used for a tree type. */
export function biomassMethod(treeType: TreeType): BiomassMethod {
  switch (treeType) {
    case "temperate_hardwood":
    case "temperate_softwood": {
      const { b0, b1, group } = JENKINS_2003[treeType];
      return {
        biomassEquation: `AGB = exp(${b0} + ${b1} ln D) (${group} group)`,
        woodDensity: null,
        source: JENKINS_2003.citation,
      };
    }
    case "mangrove":
      return {
        biomassEquation: `AGB = ${KOMIYAMA_2005.coefficient} × ρ × D^${KOMIYAMA_2005.exponent}`,
        woodDensity: WOOD_DENSITY.mangrove,
        source: KOMIYAMA_2005.citation,
      };
    case "tropical_hardwood":
    case "tropical_softwood":
    case "unknown_mixed":
      return {
        biomassEquation: "AGB = ρ × exp(-1.499 + 2.148 ln D + 0.207 (ln D)² - 0.0281 (ln D)³)",
        woodDensity: WOOD_DENSITY[treeType],
        source: CHAVE_2005_MOIST.citation,
      };
  }
}
