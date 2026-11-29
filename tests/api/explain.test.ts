/**
 * POST /api/explain route handler (architecture.md §3, §6).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/explain/route";
import { EXPLAIN_RATE_LIMIT, RATE_LIMIT_MESSAGE, explainRateLimiter } from "@/lib/rate-limit";
import { analyzeScenario } from "@/lib/calculations";
import { FALLBACK_MESSAGE } from "@/lib/ai/fallback";
import { SCENARIO_2 } from "../fixtures";

const post = (body: string, headers: Record<string, string> = {}) =>
  POST(
    new Request("http://localhost/api/explain", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body,
    }),
  );

beforeEach(() => {
  explainRateLimiter.reset();
});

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

  it("returns 200 fallback when bedrock has no AWS_REGION", async () => {
    vi.stubEnv("AI_PROVIDER", "bedrock");
    vi.stubEnv("AWS_REGION", "");
    vi.stubEnv("AWS_DEFAULT_REGION", "");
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

  it("returns 429 with a fallback body once a client exceeds the rate limit", async () => {
    vi.stubEnv("AI_PROVIDER", "mock");
    const body = JSON.stringify({ input: SCENARIO_2 });
    const ip = { "x-forwarded-for": "203.0.113.7, 10.0.0.1" };
    for (let i = 0; i < EXPLAIN_RATE_LIMIT; i++) {
      expect((await post(body, ip)).status).toBe(200);
    }
    const limited = await post(body, ip);
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(await limited.json()).toEqual({
      success: false,
      source: "fallback",
      explanation: null,
      error: RATE_LIMIT_MESSAGE,
    });

    // Other clients are unaffected; invalid bodies are rejected before the limiter.
    expect((await post(body, { "x-forwarded-for": "198.51.100.2" })).status).toBe(200);
    expect((await post("{not json", ip)).status).toBe(400);
  });
});
