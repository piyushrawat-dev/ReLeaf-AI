/**
 * Placeholder data: single source of sample values for UI development.
 * PRD §11 (Calculation Model), §12 (Restoration Model), §16 (AI Output Schema).
 *
 * PHASE 2 REPLACES THESE with real output from lib/calculations/ and the AI
 * layer (lib/ai/). Until then every screen reads its sample data from here so
 * the numbers stay consistent across Impact, Restoration, and Explanation.
 *
 * Scenario: 500 tropical hardwood trees, ~25 years old, urban Pune.
 * Values are internally consistent: carbon = biomass × 0.47,
 * CO₂e = carbon × 44/12, planting requirement = 500 ÷ 0.80.
 */

import type {
  AIExplanation,
  ImpactReport,
  RestorationReport,
  TreeInput,
} from "@/lib/types";

export const PLACEHOLDER_INPUT: TreeInput = {
  state: "Maharashtra",
  district: "Pune",
  areaType: "urban",
  treeCount: 500,
  averageAge: 25,
  averageDiameter: 35,
  treeType: "tropical_hardwood",
};

export const PLACEHOLDER_IMPACT: ImpactReport = {
  treeCount: 500,
  biomass: {
    perTree_kg: 1046,
    total_kg: 522_979,
    total_tonnes: 523.0,
  },
  carbon: {
    total_kg: 245_800,
    total_tonnes: 245.8,
    carbonFraction: 0.47,
  },
  co2e: {
    total_kg: 901_267,
    total_tonnes: 901.3,
  },
  sequestration: {
    annualLoss_kg: 8_200,
    annualLoss_tonnes: 8.2,
    sequestrationFactor: 0.0334,
  },
  canopy: {
    perTree_m2: 50,
    total_m2: 25_000,
    total_hectares: 2.5,
    isLowConfidence: true,
  },
};

export const PLACEHOLDER_RESTORATION: RestorationReport = {
  restorationTarget: 500,
  survivalRate: 0.8,
  initialPlantingRequirement: 625,
  restorationHorizon:
    "A multi-year restoration and monitoring period of approximately 5–10 years may be required; actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics.",
  derivation: "500 ÷ 0.80 = 625",
};

/**
 * Illustrative restoration stages, shared by the Restoration screen timeline
 * and the Home restoration example so both show the same schedule. The bands
 * match the ~5–10 year horizon in PLACEHOLDER_RESTORATION.restorationHorizon;
 * phase 2 should derive them from the restoration model output.
 */
export const RESTORATION_STAGES = [
  { when: "Year 0", title: "Planting", body: "Site preparation and planting of saplings." },
  { when: "Years 1–3", title: "Establishment", body: "Watering, protection and survival monitoring." },
  { when: "Years 3–5", title: "Young trees", body: "Replace losses; canopy begins to form." },
  { when: "Years 5–10+", title: "Maturing", body: "Benefits grow, but are not yet equivalent to mature trees." },
] as const;

export const PLACEHOLDER_CONSIDERATIONS: string[] = [
  "Urban context — consider water availability and maintenance access for planted saplings.",
  "Consider locally appropriate and native species for long-term ecosystem compatibility.",
  "Monitor planted trees for the first 2–3 years to ensure survival targets are met.",
];

export const PLACEHOLDER_EXPLANATION: AIExplanation = {
  impact_summary: {
    headline: "Significant Carbon and Ecosystem Impact",
    explanation:
      "The removal of 500 trees with an average age of 25 years represents a substantial loss of stored carbon and ongoing carbon sequestration capacity. These mature trees have accumulated significant biomass over decades, and their removal would release an estimated 901 tonnes of CO₂ equivalent into the atmosphere. Beyond carbon, the canopy loss affects local temperature regulation, water cycling, and habitat availability.",
    key_impacts: [
      "Estimated loss of 245.8 tonnes of stored carbon, equivalent to approximately 901 tonnes of CO₂.",
      "Annual carbon sequestration capacity reduced by an estimated 8.2 tonnes CO₂ per year.",
      "Canopy cover reduction of approximately 2.5 hectares, affecting local microclimate and habitat.",
      "Potential impacts on soil stability, water retention, and local biodiversity.",
    ],
  },
  restoration_summary: {
    target: 500,
    survival_assumption: 0.8,
    initial_planting_requirement: 625,
    horizon: "5–10 years with monitoring",
  },
  recommendations: [
    "Consider phased removal to minimize immediate ecological disruption.",
    "Prioritize locally native and climate-appropriate species for restoration plantings.",
    "Establish a monitoring program for the first 3–5 years to track survival rates and adjust planting as needed.",
    "Engage local forestry experts for species selection and site preparation.",
    "Consider supplementary restoration measures such as soil remediation and water management.",
  ],
  assumptions: [
    "Biomass estimates use simplified allometric equations that may not capture species-specific variation.",
    "Carbon fraction of 0.47 is a general estimate from IPCC guidelines.",
    "Survival rate of 80% is a planning assumption — actual rates vary with species, site, and maintenance.",
    "Sequestration calculations assume average growth rates for the specified tree category.",
  ],
  limitations: [
    "This is a simplified model estimate, not a professional Environmental Impact Assessment.",
    "Species-level ecological impacts are not modeled in this version.",
    "Local soil, water, and biodiversity impacts require site-specific ecological assessment.",
    "Climate projections and future environmental conditions are not incorporated.",
  ],
};
