/**
 * Impact calculation output types — maps to PRD §11 (Calculation Model)
 * All values are deterministic outputs from lib/calculations/
 */

export interface BiomassResult {
  /** Estimated above-ground biomass in kg per tree */
  perTree_kg: number;
  /** Total estimated biomass for all trees in kg */
  total_kg: number;
  /** Total estimated biomass in tonnes */
  total_tonnes: number;
}

export interface CarbonResult {
  /** Estimated carbon stock in kg */
  total_kg: number;
  /** Estimated carbon stock in tonnes */
  total_tonnes: number;
  /** Carbon fraction used (documented assumption) */
  carbonFraction: number;
}

export interface CO2eResult {
  /** Estimated CO₂-equivalent in kg */
  total_kg: number;
  /** Estimated CO₂-equivalent in tonnes */
  total_tonnes: number;
}

export interface SequestrationResult {
  /** Estimated annual sequestration loss in kg of carbon (C) per year */
  annualLoss_kg: number;
  /** Estimated annual sequestration loss in tonnes of carbon (C) per year */
  annualLoss_tonnes: number;
  /** Estimated annual sequestration loss in kg CO₂e per year (carbon × 44/12) */
  annualLossCO2e_kg: number;
  /** Estimated annual sequestration loss in tonnes CO₂e per year (carbon × 44/12) */
  annualLossCO2e_tonnes: number;
  /** Sequestration factor used (documented assumption) */
  sequestrationFactor: number;
}

export interface CanopyResult {
  /** Estimated canopy area per tree in m² */
  perTree_m2: number;
  /** Total estimated canopy loss in m² */
  total_m2: number;
  /** Total estimated canopy loss in hectares */
  total_hectares: number;
  /** Whether this estimate is low-confidence (triggers PRD §11.5 disclaimer) */
  isLowConfidence: boolean;
}

/** Biomass method metadata shown for transparency (PRD §11.1) */
export interface BiomassMethod {
  /** Equation used, e.g. "AGB = ρ × exp(-1.499 + 2.148 ln D + ...)" */
  biomassEquation: string;
  /** Wood density in g/cm³, or null when the equation does not use one */
  woodDensity: number | null;
  /** Citation for the equation */
  source: string;
}

/** Complete impact report from the calculation engine */
export interface ImpactReport {
  /** Input parameters used for this calculation */
  treeCount: number;
  biomass: BiomassResult;
  carbon: CarbonResult;
  co2e: CO2eResult;
  sequestration: SequestrationResult;
  canopy: CanopyResult;
  /** Biomass method used for this tree type */
  method: BiomassMethod;
}
