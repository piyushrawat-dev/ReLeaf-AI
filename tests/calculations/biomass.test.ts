/**
 * Biomass equations (PRD §11.1) against independently written formulas.
 */

import { describe, expect, it } from "vitest";
import { biomassMethod, biomassPerTreeKg } from "@/lib/calculations";
import { TREE_TYPES } from "@/lib/validation/input-schema";

const D = 35;
const lnD = Math.log(D);
const chave = (rho: number) =>
  rho * Math.exp(-1.499 + 2.148 * lnD + 0.207 * lnD ** 2 - 0.0281 * lnD ** 3);

describe("biomassPerTreeKg at D = 35 cm", () => {
  it("tropical hardwood uses Chave 2005 moist with rho 0.65", () => {
    expect(biomassPerTreeKg(D, "tropical_hardwood")).toBeCloseTo(chave(0.65), 6);
  });

  it("matches a hand-checked literal for tropical hardwood (about 1165 kg)", () => {
    expect(biomassPerTreeKg(D, "tropical_hardwood")).toBeGreaterThan(1160);
    expect(biomassPerTreeKg(D, "tropical_hardwood")).toBeLessThan(1170);
  });

  it("tropical softwood uses rho 0.45", () => {
    expect(biomassPerTreeKg(D, "tropical_softwood")).toBeCloseTo(chave(0.45), 6);
  });

  it("unknown/mixed uses rho 0.57", () => {
    expect(biomassPerTreeKg(D, "unknown_mixed")).toBeCloseTo(chave(0.57), 6);
  });

  it("temperate hardwood uses Jenkins 2003 mixed hardwood", () => {
    expect(biomassPerTreeKg(D, "temperate_hardwood")).toBeCloseTo(
      Math.exp(-2.48 + 2.4835 * lnD),
      6,
    );
  });

  it("matches a hand-checked literal for temperate hardwood (about 572 kg)", () => {
    expect(Math.round(biomassPerTreeKg(D, "temperate_hardwood"))).toBeGreaterThanOrEqual(570);
    expect(Math.round(biomassPerTreeKg(D, "temperate_hardwood"))).toBeLessThanOrEqual(574);
  });

  it("temperate softwood uses Jenkins 2003 pine", () => {
    expect(biomassPerTreeKg(D, "temperate_softwood")).toBeCloseTo(
      Math.exp(-2.5356 + 2.4349 * lnD),
      6,
    );
  });

  it("mangrove uses Komiyama 2005 with rho 0.70", () => {
    expect(biomassPerTreeKg(D, "mangrove")).toBeCloseTo(0.251 * 0.7 * D ** 2.46, 6);
  });

  it("returns method metadata with a source for every tree type", () => {
    for (const t of TREE_TYPES) {
      const m = biomassMethod(t);
      expect(m.source.length).toBeGreaterThan(0);
      expect(m.biomassEquation.length).toBeGreaterThan(0);
    }
    expect(biomassMethod("temperate_hardwood").woodDensity).toBeNull();
    expect(biomassMethod("tropical_hardwood").woodDensity).toBe(0.65);
  });
});
