/**
 * Calculation engine: PRD §11 chain, §12 restoration, §13 considerations,
 * §18 warnings, §19 scenarios 1-3, and determinism.
 */

import { describe, expect, it } from "vitest";
import {
  analyzeScenario,
  biomassPerTreeKg,
  calculateRestoration,
  plausibilityWarnings,
} from "@/lib/calculations";
import { SCENARIO_1, SCENARIO_2, SCENARIO_3 } from "../fixtures";

describe("carbon, CO2e and sequestration chain", () => {
  const { impact } = analyzeScenario(SCENARIO_2);
  const biomassKg = biomassPerTreeKg(35, "tropical_hardwood") * 500;
  const carbonKg = biomassKg * 0.47;

  it("carbon = biomass × 0.47", () => {
    expect(impact.carbon.carbonFraction).toBe(0.47);
    expect(impact.carbon.total_kg).toBe(Math.round(carbonKg));
  });

  it("CO2e = carbon × 44/12", () => {
    expect(impact.co2e.total_kg).toBe(Math.round((carbonKg * 44) / 12));
    expect(impact.co2e.total_tonnes).toBe(Math.round((carbonKg * 44) / 12 / 10) / 100);
  });

  it("sequestration is reported in carbon and in CO2e per year", () => {
    const seqC = carbonKg * 0.03;
    expect(impact.sequestration.sequestrationFactor).toBe(0.03);
    expect(impact.sequestration.annualLoss_kg).toBe(Math.round(seqC));
    expect(impact.sequestration.annualLossCO2e_kg).toBe(Math.round((seqC * 44) / 12));
    expect(impact.sequestration.annualLossCO2e_tonnes).toBe(
      Math.round((seqC * 44) / 12 / 10) / 100,
    );
  });

  it("canopy uses CD = 0.6 + 0.2 × DBH and is always low confidence", () => {
    const perTree = Math.PI * ((0.6 + 0.2 * 35) / 2) ** 2;
    expect(impact.canopy.perTree_m2).toBe(Math.round(perTree * 10) / 10);
    expect(impact.canopy.total_hectares).toBe(Math.round((perTree * 500) / 100) / 100);
    expect(impact.canopy.isLowConfidence).toBe(true);
  });
});

describe("PRD §19 scenarios 1 < 2 < 3", () => {
  const [r1, r2, r3] = [SCENARIO_1, SCENARIO_2, SCENARIO_3].map(analyzeScenario);
  const metrics = [
    (r: typeof r1) => r.impact.biomass.total_kg,
    (r: typeof r1) => r.impact.carbon.total_kg,
    (r: typeof r1) => r.impact.co2e.total_kg,
    (r: typeof r1) => r.impact.sequestration.annualLoss_kg,
    (r: typeof r1) => r.impact.sequestration.annualLossCO2e_kg,
    (r: typeof r1) => r.impact.canopy.total_m2,
    (r: typeof r1) => r.restoration.initialPlantingRequirement,
  ];

  it("every impact metric and the planting requirement strictly increase", () => {
    for (const m of metrics) {
      expect(m(r1)).toBeLessThan(m(r2));
      expect(m(r2)).toBeLessThan(m(r3));
    }
  });

  it("scenario 2 plants 625 with derivation 500 ÷ 0.80 = 625", () => {
    expect(r2.restoration.initialPlantingRequirement).toBe(625);
    expect(r2.restoration.derivation).toBe("500 ÷ 0.80 = 625");
  });
});

describe("restoration (PRD §12)", () => {
  it("500 / 0.80 = 625 exactly", () => {
    const r = calculateRestoration(500);
    expect(r.restorationTarget).toBe(500);
    expect(r.survivalRate).toBe(0.8);
    expect(r.initialPlantingRequirement).toBe(625);
  });

  it("rounds up partial trees: 101 / 0.80 = 127", () => {
    expect(calculateRestoration(101).initialPlantingRequirement).toBe(127);
    expect(calculateRestoration(101).derivation).toBe("101 ÷ 0.80 = 127");
  });

  it("includes the PRD §12.3 horizon caveat", () => {
    expect(calculateRestoration(1).restorationHorizon).toContain(
      "actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics.",
    );
  });
});

describe("location considerations (PRD §13, §18)", () => {
  it("supported state mentions district and state", () => {
    const { considerations } = analyzeScenario(SCENARIO_2);
    expect(considerations.locationSupported).toBe(true);
    expect(considerations.items.join(" ")).toContain("Dehradun, Uttarakhand");
  });

  it("unsupported state sets locationSupported false with the PRD sentence", () => {
    const { considerations } = analyzeScenario({ ...SCENARIO_2, state: "Atlantis" });
    expect(considerations.locationSupported).toBe(false);
    expect(considerations.items).toContain(
      "Location-specific recommendations are unavailable for this input.",
    );
  });
});

describe("plausibility warnings (PRD §18)", () => {
  it("no warnings for the PRD scenarios", () => {
    expect(plausibilityWarnings(SCENARIO_1)).toEqual([]);
    expect(plausibilityWarnings(SCENARIO_2)).toEqual([]);
    expect(plausibilityWarnings(SCENARIO_3)).toEqual([]);
  });

  it("flags extreme inputs without rejecting them", () => {
    expect(plausibilityWarnings({ ...SCENARIO_2, treeCount: 50_000 })).toHaveLength(1);
    expect(plausibilityWarnings({ ...SCENARIO_2, averageDiameter: 2 })).toHaveLength(1);
    expect(plausibilityWarnings({ ...SCENARIO_2, averageDiameter: 250, averageAge: 300 })).toHaveLength(2);
    expect(plausibilityWarnings({ ...SCENARIO_2, averageDiameter: 60, averageAge: 5 })).toHaveLength(1);
    expect(analyzeScenario({ ...SCENARIO_2, treeCount: 50_000 }).warnings).toHaveLength(1);
  });

  it("flags age 0 with a trunk above sapling size", () => {
    const growth = "The trunk diameter is unusually large for the stated age. Please verify the age and diameter.";
    expect(plausibilityWarnings({ ...SCENARIO_2, averageAge: 0, averageDiameter: 35 })).toEqual([growth]);
    expect(plausibilityWarnings({ ...SCENARIO_2, averageAge: 0, averageDiameter: 5 })).toEqual([]);
    expect(plausibilityWarnings({ ...SCENARIO_2, averageAge: 0, averageDiameter: 3 })).not.toContain(growth);
  });
});

describe("determinism", () => {
  it("same input yields deep-equal output", () => {
    expect(analyzeScenario(SCENARIO_2)).toEqual(analyzeScenario({ ...SCENARIO_2 }));
  });
});
