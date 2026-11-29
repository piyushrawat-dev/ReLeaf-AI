/**
 * POST /api/explain route handler (architecture.md §3, §6).
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/explain/route";
import { analyzeScenario } from "@/lib/calculations";
import { FALLBACK_MESSAGE } from "@/lib/ai/fallback";
import { SCENARIO_2 } from "../fixtures";

const post = (body: string) =>
  POST(
    new Request("http://localhost/api/explain", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  );

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/explain", () => {
  it("returns 200 success from the mock provider with engine numbers", async () => {
    vi.stubEnv("AI_PROVIDER", "mock");
    const analysis = analyzeScenario(SCENARIO_2);
    const res = await post(
      JSON.stringify({ input: SCENARIO_2, impact: analysis.impact, restoration: analysis.restoration }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.source).toBe("mock");
    expect(data.explanation.restoration_summary.initial_planting_requirement).toBe(625);
  });

  it("ignores client-sent numbers and uses the recomputed values", async () => {
    vi.stubEnv("AI_PROVIDER", "mock");
    const res = await post(
      JSON.stringify({
        input: SCENARIO_2,
        restoration: { restorationTarget: 1, initialPlantingRequirement: 2 },
      }),
    );
    const data = await res.json();
    expect(data.explanation.restoration_summary.target).toBe(500);
    expect(data.explanation.restoration_summary.initial_planting_requirement).toBe(625);
  });

  it("returns 400 for an invalid input", async () => {
    const res = await post(JSON.stringify({ input: { ...SCENARIO_2, treeCount: -50 } }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Please enter a positive number of trees.");
  });

  it("returns 400 when input is missing", async () => {
    const res = await post("{}");
    expect(res.status).toBe(400);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid JSON body." });
  });

  it("returns 200 fallback when watsonx has no credentials", async () => {
    vi.stubEnv("AI_PROVIDER", "watsonx");
    vi.stubEnv("AI_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await post(JSON.stringify({ input: SCENARIO_2 }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      success: false,
      source: "fallback",
      explanation: null,
      error: FALLBACK_MESSAGE,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 200 fallback for an unknown provider", async () => {
    vi.stubEnv("AI_PROVIDER", "nope");
    const res = await post(JSON.stringify({ input: SCENARIO_2 }));
    expect(res.status).toBe(200);
    expect((await res.json()).source).toBe("fallback");
  });
});
