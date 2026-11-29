/**
 * Sequestration module: PRD §11.4
 * (Annual Sequestration Loss = Carbon Stock × Sequestration Factor).
 */

import { SEQUESTRATION_FACTOR } from "./constants";

/** Annual carbon uptake lost, in kg C per year, from carbon stock in kg (unrounded). */
export function annualSequestrationLossKgC(
  carbonStockKg: number,
  factor = SEQUESTRATION_FACTOR,
): number {
  return carbonStockKg * factor;
}
