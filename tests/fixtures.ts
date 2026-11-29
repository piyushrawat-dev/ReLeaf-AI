/**
 * Shared test inputs: PRD §19 scenarios 1-3 (Dehradun, Uttarakhand).
 */

import type { TreeInput } from "@/lib/types";

const base = {
  state: "Uttarakhand",
  district: "Dehradun",
  areaType: "urban",
  treeType: "tropical_hardwood",
} as const;

export const SCENARIO_1: TreeInput = { ...base, treeCount: 100, averageAge: 10, averageDiameter: 20 };
export const SCENARIO_2: TreeInput = { ...base, treeCount: 500, averageAge: 25, averageDiameter: 35 };
export const SCENARIO_3: TreeInput = { ...base, treeCount: 1000, averageAge: 50, averageDiameter: 50 };
