/**
 * Calculation Engine Constants
 *
 * Every coefficient and assumption used by the calculation engine lives here.
 * Each value carries either a published source or the label
 * "ReLeaf planning assumption" with a one-line rationale.
 *
 * References:
 * - PRD §11 (Calculation Model), §12 (Restoration Model), §18 (Edge Cases)
 * - architecture.md §3 (deterministic, framework-free engine)
 *
 * IMPORTANT: These are simplified model estimates for an MVP prototype.
 * They are not intended for professional forestry assessment.
 */

import type { TreeType } from "@/lib/types";

// ---------------------------------------------------------------------------
// Biomass (PRD §11.1)
// ---------------------------------------------------------------------------

/**
 * Chave et al. 2005, "Tree allometry and improved estimation of carbon stocks
 * and balance in tropical forests", Oecologia 145:87-99.
 * Moist-forest equation without height:
 *   AGB_kg = rho * exp(-1.499 + 2.148 ln(D) + 0.207 ln(D)^2 - 0.0281 ln(D)^3)
 * D = DBH in cm, rho = wood density in g/cm3.
 * Used for tropical_hardwood, tropical_softwood and unknown_mixed.
 */
export const CHAVE_2005_MOIST = {
  a: -1.499,
  b: 2.148,
  c: 0.207,
  d: -0.0281,
  citation: "Chave et al. 2005, Oecologia 145:87-99 (moist forest, no height)",
} as const;

/**
 * Jenkins et al. 2003, "National-scale biomass estimators for United States
 * tree species", Forest Science 49(1):12-35.
 *   AGB_kg = exp(b0 + b1 ln(D)), D = DBH in cm.
 * temperate_hardwood uses the mixed hardwood group; temperate_softwood uses
 * the pine group.
 */
export const JENKINS_2003 = {
  temperate_hardwood: { b0: -2.48, b1: 2.4835, group: "mixed hardwood" },
  temperate_softwood: { b0: -2.5356, b1: 2.4349, group: "pine" },
  citation: "Jenkins et al. 2003, Forest Science 49(1):12-35",
} as const;

/**
 * Komiyama et al. 2005, "Common allometric equations for estimating the tree
 * weight of mangroves", Journal of Tropical Ecology 21:471-477.
 *   AGB_kg = 0.251 * rho * D^2.46, D = DBH in cm, rho in g/cm3.
 */
export const KOMIYAMA_2005 = {
  coefficient: 0.251,
  exponent: 2.46,
  citation: "Komiyama et al. 2005, Journal of Tropical Ecology 21:471-477",
} as const;

/**
 * Wood density (g/cm3) per tree category, used by the Chave and Komiyama
 * equations. Jenkins equations embed density in their coefficients.
 *
 * - tropical_hardwood 0.65, tropical_softwood 0.45, mangrove 0.70:
 *   ReLeaf planning assumption. Representative values for broad categories;
 *   species-level values should come from the Global Wood Density Database
 *   (Zanne et al. 2009, Dryad, doi:10.5061/dryad.234).
 * - unknown_mixed 0.57: mean wood density for tropical Asia from Reyes et al.
 *   1992, "Wood densities of tropical tree species", USDA Forest Service
 *   Gen. Tech. Rep. SO-88. Used as a regional default when species is unknown.
 */
export const WOOD_DENSITY: Record<
  Exclude<TreeType, "temperate_hardwood" | "temperate_softwood">,
  number
> = {
  tropical_hardwood: 0.65,
  tropical_softwood: 0.45,
  mangrove: 0.7,
  unknown_mixed: 0.57,
};

// ---------------------------------------------------------------------------
// Carbon and CO2e (PRD §11.2, §11.3)
// ---------------------------------------------------------------------------

/**
 * Carbon fraction of above-ground biomass: 0.47.
 * IPCC 2006 Guidelines for National Greenhouse Gas Inventories, Vol. 4
 * (AFOLU), Ch. 4, Table 4.3 default value.
 */
export const CARBON_FRACTION = 0.47;

/** Molecular mass ratio of CO2 to C (44/12), PRD §11.3. */
export const CO2_PER_C = 44 / 12;

// ---------------------------------------------------------------------------
// Annual sequestration (PRD §11.4)
// ---------------------------------------------------------------------------

/**
 * Annual carbon uptake as a fraction of standing carbon stock: 0.03 per year.
 * ReLeaf planning assumption: a single simplified rate for comparing
 * scenarios. It is NOT universally applicable (PRD §11.4); real rates vary
 * with species, age, site and climate.
 */
export const SEQUESTRATION_FACTOR = 0.03;

// ---------------------------------------------------------------------------
// Canopy (PRD §11.5)
// ---------------------------------------------------------------------------

/**
 * Crown diameter model: CD_m = intercept + slope * DBH_cm.
 * ReLeaf planning assumption: a linear DBH to crown-diameter relation for
 * broad categories, with no crown overlap correction. Always low confidence.
 */
export const CROWN_DIAMETER_MODEL = {
  intercept_m: 0.6,
  slope_m_per_cm: 0.2,
} as const;

/** PRD §11.5 canopy disclaimer, shown verbatim. */
export const CANOPY_DISCLAIMER =
  "Canopy impact is an approximate model estimate and may vary significantly with species, crown shape, age, and site conditions.";

/** Unit conversions. */
export const KG_PER_TONNE = 1000;
export const M2_PER_HECTARE = 10_000;

// ---------------------------------------------------------------------------
// Restoration (PRD §12)
// ---------------------------------------------------------------------------

/**
 * Expected sapling survival rate: 0.80.
 * ReLeaf planning assumption taken from the PRD §12.2 example; actual
 * survival varies with species, site and maintenance.
 */
export const DEFAULT_SURVIVAL_RATE = 0.8;

/**
 * Tolerance applied before Math.ceil so floating-point noise (for example
 * 500 / 0.8 = 625.0000000000001) does not add a phantom extra tree.
 */
export const CEIL_EPSILON = 1e-9;

/**
 * Restoration horizon text: PRD §12.3 wording plus a 5–10 year planning band
 * (ReLeaf planning assumption, not a guaranteed recovery period).
 */
export const RESTORATION_HORIZON_TEXT =
  "A multi-year restoration and monitoring period of approximately 5–10 years may be required; actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics.";

/**
 * Illustrative restoration stages, matching the 5–10 year planning band.
 * ReLeaf planning assumption; shared by the Restoration screen timeline and
 * the Home restoration example.
 */
export const RESTORATION_STAGES = [
  { when: "Year 0", title: "Planting", body: "Site preparation and planting of saplings." },
  { when: "Years 1–3", title: "Establishment", body: "Watering, protection and survival monitoring." },
  { when: "Years 3–5", title: "Young trees", body: "Replace losses; canopy begins to form." },
  { when: "Years 5–10+", title: "Maturing", body: "Benefits grow, but are not yet equivalent to mature trees." },
] as const;

// ---------------------------------------------------------------------------
// Edge cases (PRD §18)
// ---------------------------------------------------------------------------

/** PRD §18 unsupported-location sentence, shown verbatim. */
export const UNSUPPORTED_LOCATION_MESSAGE =
  "Location-specific recommendations are unavailable for this input.";

/**
 * Plausibility thresholds for PRD §18 "extreme values" soft warnings.
 * ReLeaf planning assumption: bounds outside which inputs are unusual enough
 * to ask the user to verify them. They warn; they never reject.
 */
export const PLAUSIBILITY_THRESHOLDS = {
  /** Tree counts above this are unusually large for a single proposal. */
  maxTreeCount: 10_000,
  /** DBH below this (cm) is sapling-sized; allometric equations fit poorly. */
  minDiameter_cm: 5,
  /** DBH above this (cm) is exceptional and outside typical equation ranges. */
  maxDiameter_cm: 200,
  /** Average ages above this (years) are unusual for most stands. */
  maxAge_years: 200,
  /** Implied mean radial growth (DBH / age, cm per year) above this is implausible. */
  maxDiameterGrowth_cm_per_year: 5,
} as const;
