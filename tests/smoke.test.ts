/**
 * Smoke test: confirms Vitest runs and the '@' alias resolves to the repo root.
 * Uses the shared input schema from lib/validation (PRD FR-01).
 */

import { describe, expect, it } from "vitest";
import { treeInputSchema } from "@/lib/validation/input-schema";

describe("test runner smoke test", () => {
  it("parses a valid tree input through the '@' alias", () => {
    const result = treeInputSchema.safeParse({
      state: "Uttarakhand",
      district: "Dehradun",
      areaType: "urban",
      treeCount: 500,
      averageAge: 25,
      averageDiameter: 35,
      treeType: "tropical_hardwood",
    });

    expect(result.success).toBe(true);
  });
});
