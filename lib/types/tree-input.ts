/**
 * Tree input types — maps to PRD §8 (Level 1 Inputs) and FR-01
 */

/** Broad tree categories with distinct allometric coefficients */
export type TreeType =
  | "tropical_hardwood"
  | "tropical_softwood"
  | "temperate_hardwood"
  | "temperate_softwood"
  | "mangrove"
  | "unknown_mixed";

/** Area type context from design.md Screen 1 wireframe */
export type AreaType = "urban" | "rural" | "mixed";

/** Complete input shape for the analysis */
export interface TreeInput {
  /** Indian state name */
  state: string;
  /** District or location name */
  district: string;
  /** Area type for contextual recommendations */
  areaType: AreaType;
  /** Number of trees proposed for removal (positive integer) */
  treeCount: number;
  /** Average tree age in years (non-negative) */
  averageAge: number;
  /** Average trunk diameter at breast height in cm (positive) */
  averageDiameter: number;
  /** Tree type/category */
  treeType: TreeType;
}
