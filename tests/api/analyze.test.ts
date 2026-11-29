/**
 * POST /api/analyze route handler (architecture.md §3).
 */

import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/analyze/route";
import { SCENARIO_2 } from "../fixtures";

const post = (body: string) =>
  POST(
    new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  );

describe("POST /api/analyze", () => {
  it("returns 200 with an AnalysisResult for valid input", async () => {
    const res = await post(JSON.stringify(SCENARIO_2));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.input).toEqual(SCENARIO_2);
    expect(data.restoration.initialPlantingRequirement).toBe(625);
    expect(data.restoration.derivation).toBe("500 ÷ 0.80 = 625");
    expect(data.impact.biomass.total_kg).toBeGreaterThan(0);
    expect(data.considerations.locationSupported).toBe(true);
    expect(Array.isArray(data.warnings)).toBe(true);
    expect(data.stages).toHaveLength(4);
  });

  it("returns 400 with the PRD message for treeCount -50", async () => {
    const res = await post(JSON.stringify({ ...SCENARIO_2, treeCount: -50 }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Please enter a positive number of trees.");
    expect(data.issues).toEqual([
      { path: "treeCount", message: "Please enter a positive number of trees." },
    ]);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid JSON body." });
  });
});
