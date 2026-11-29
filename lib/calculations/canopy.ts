/**
 * Canopy module: PRD §11.5 (approximate canopy estimate, always low confidence).
 * Crown area per tree = π × (CD / 2)², CD from a linear DBH relation.
 */

import { CROWN_DIAMETER_MODEL } from "./constants";

/** Estimated crown diameter in metres for a DBH in cm (unrounded). */
export function crownDiameterM(dbhCm: number): number {
  return CROWN_DIAMETER_MODEL.intercept_m + CROWN_DIAMETER_MODEL.slope_m_per_cm * dbhCm;
}

/** Estimated crown area per tree in m² (unrounded, no overlap correction). */
export function crownAreaPerTreeM2(dbhCm: number): number {
  const radius = crownDiameterM(dbhCm) / 2;
  return Math.PI * radius * radius;
}
