/**
 * Carbon module: PRD §11.2 (Estimated Carbon = Biomass × Carbon Fraction).
 */

import { CARBON_FRACTION } from "./constants";

/** Carbon mass in kg from biomass in kg (unrounded). */
export function carbonFromBiomassKg(biomassKg: number, carbonFraction = CARBON_FRACTION): number {
  return biomassKg * carbonFraction;
}
