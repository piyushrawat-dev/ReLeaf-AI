/**
 * Analysis result type: the full deterministic output of /api/analyze.
 * architecture.md §3 (one-way data flow), PRD §11, §12, §13, §18.
 */

import type { TreeInput } from "./tree-input";
import type { ImpactReport } from "./impact-report";
import type { RestorationReport } from "./restoration-report";

/** One illustrative stage of the restoration horizon */
export interface RestorationStage {
  when: string;
  title: string;
  body: string;
}

/** Location-aware contextual considerations (PRD §13) */
export interface LocationConsiderations {
  /** Contextual, non-species-specific considerations */
  items: string[];
  /** False when the state is not in the supported list (PRD §18) */
  locationSupported: boolean;
}

/** Complete output of analyzeScenario */
export interface AnalysisResult {
  input: TreeInput;
  impact: ImpactReport;
  restoration: RestorationReport;
  considerations: LocationConsiderations;
  /** PRD §18 extreme-value warnings asking the user to verify inputs */
  warnings: string[];
  stages: RestorationStage[];
}
