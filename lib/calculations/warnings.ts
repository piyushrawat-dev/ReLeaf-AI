/**
 * Plausibility warnings: PRD §18 "Extreme values".
 * Flags unusual inputs and asks the user to verify them. Never rejects.
 */

import type { TreeInput } from "@/lib/types";
import { PLAUSIBILITY_THRESHOLDS as T } from "./constants";

export function plausibilityWarnings(input: TreeInput): string[] {
  const warnings: string[] = [];

  if (input.treeCount > T.maxTreeCount) {
    warnings.push(
      `The number of trees (${input.treeCount}) is unusually high. Please verify your entry.`,
    );
  }
  if (input.averageDiameter < T.minDiameter_cm) {
    warnings.push(
      `A trunk diameter below ${T.minDiameter_cm} cm is unusually small; biomass equations are less reliable for saplings. Please verify your entry.`,
    );
  }
  if (input.averageDiameter > T.maxDiameter_cm) {
    warnings.push(
      `A trunk diameter above ${T.maxDiameter_cm} cm is unusually large. Please verify your entry.`,
    );
  }
  if (input.averageAge > T.maxAge_years) {
    warnings.push(
      `An average age above ${T.maxAge_years} years is unusually high. Please verify your entry.`,
    );
  }
  // Age 0 has no growth rate, so any trunk above sapling size is implausible.
  const implausibleGrowth =
    input.averageAge === 0
      ? input.averageDiameter > T.minDiameter_cm
      : input.averageDiameter / input.averageAge > T.maxDiameterGrowth_cm_per_year;
  if (implausibleGrowth) {
    warnings.push(
      "The trunk diameter is unusually large for the stated age. Please verify the age and diameter.",
    );
  }

  return warnings;
}
