/**
 * CO₂e module: PRD §11.3 (CO₂e = Carbon × 44 / 12).
 */

import { CO2_PER_C } from "./constants";

/** CO₂-equivalent mass from carbon mass, same unit in and out (unrounded). */
export function co2eFromCarbon(carbon: number): number {
  return carbon * CO2_PER_C;
}
