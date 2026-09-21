/**
 * Restoration calculation output types — maps to PRD §12 (Restoration Model)
 * All values are deterministic outputs from lib/calculations/restoration.ts
 */

export interface RestorationReport {
  /** Number of trees to restore (equals trees removed in MVP) */
  restorationTarget: number;
  /** Expected survival rate used (documented assumption, e.g. 0.80) */
  survivalRate: number;
  /** Survival-adjusted initial planting requirement: target / survivalRate */
  initialPlantingRequirement: number;
  /** Suggested restoration horizon description */
  restorationHorizon: string;
  /** Derivation string shown to user, e.g. "500 ÷ 0.80 = 625" */
  derivation: string;
}
