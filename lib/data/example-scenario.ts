/**
 * Illustrative example scenario for the Home page.
 * PRD §11 (Calculation Model), §12 (Restoration Model).
 *
 * The Home sections show worked figures for one fixed example. They are not
 * typed by hand: EXAMPLE_RESULT is computed by the same deterministic engine
 * that /api/analyze uses, so the example always matches the real formulas.
 * Screens that show a user's own results read the analysis store instead
 * (lib/state/analysis-store.ts) and never fall back to these numbers.
 */

import { analyzeScenario } from "@/lib/calculations";
import { TREE_TYPE_LABELS } from "@/lib/validation/input-schema";
import type { AnalysisResult, TreeInput } from "@/lib/types";

export const EXAMPLE_INPUT: TreeInput = {
  state: "Maharashtra",
  district: "Pune",
  areaType: "urban",
  treeCount: 500,
  averageAge: 25,
  averageDiameter: 35,
  treeType: "tropical_hardwood",
};

export const EXAMPLE_RESULT: AnalysisResult = analyzeScenario(EXAMPLE_INPUT);

/** One-line description of the example, e.g. for captions. */
export const EXAMPLE_DESCRIPTION = `${EXAMPLE_INPUT.treeCount.toLocaleString("en-IN")} ${TREE_TYPE_LABELS[EXAMPLE_INPUT.treeType].toLowerCase()} trees, about ${EXAMPLE_INPUT.averageAge} years old, with a ${EXAMPLE_INPUT.averageDiameter} cm average trunk diameter, in ${EXAMPLE_INPUT.areaType} ${EXAMPLE_INPUT.district}`;
