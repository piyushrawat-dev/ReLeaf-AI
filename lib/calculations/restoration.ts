/**
 * Restoration module: PRD §12
 * Required Planting = Restoration Target / Expected Survival Rate (rounded up).
 */

import type { RestorationReport } from "@/lib/types";
import {
  CEIL_EPSILON,
  DEFAULT_SURVIVAL_RATE,
  RESTORATION_HORIZON_TEXT,
} from "./constants";

export function calculateRestoration(
  treeCount: number,
  survivalRate: number = DEFAULT_SURVIVAL_RATE,
): RestorationReport {
  const restorationTarget = treeCount;
  const initialPlantingRequirement = Math.ceil(restorationTarget / survivalRate - CEIL_EPSILON);

  return {
    restorationTarget,
    survivalRate,
    initialPlantingRequirement,
    restorationHorizon: RESTORATION_HORIZON_TEXT,
    derivation: `${restorationTarget} ÷ ${survivalRate.toFixed(2)} = ${initialPlantingRequirement}`,
  };
}
