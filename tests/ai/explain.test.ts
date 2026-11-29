/**
 * Explain pipeline: retry once, fallback, deterministic number overwrite.
 */

import { describe, expect, it, vi } from "vitest";
import { analyzeScenario } from "@/lib/calculations";
import { explainAnalysis, extractJson } from "@/lib/ai/explain";
import { buildMockExplanation } from "@/lib/ai/mock-provider";
import { buildUserPayload, RETRY_REMINDER, SYSTEM_PROMPT } from "@/lib/ai/prompt";
import { FALLBACK_MESSAGE } from "@/lib/ai/fallback";
import type { AIProvider } from "@/lib/ai/provider";
import { SCENARIO_2 } from "../fixtures";

const result = analyzeScenario(SCENARIO_2);
const validJson = JSON.stringify(buildMockExplanation(buildUserPayload(result)));

function fakeProvider(...outputs: (string | Error)[]) {
  const generate = vi.fn(async (_systemPrompt: string, _payload: object) => {
    void _systemPrompt;
    void _payload;
    const next = outputs.shift();
    if (next instanceof Error) throw next;
    return next ?? "";
  });
  const provider: AIProvider = { name: "granite", generate };
  return { provider, generate };
}

describe("explainAnalysis", () => {
  it("succeeds on the first valid response with one call", async () => {
    const { provider, generate } = fakeProvider(validJson);
    const res = await explainAnalysis(result, provider);
    expect(res.success).toBe(true);
    expect(res.source).toBe("granite");
    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate.mock.calls[0][0]).toBe(SYSTEM_PROMPT);
  });

  it("retries once after malformed JSON and then succeeds (2 calls)", async () => {
    const { provider, generate } = fakeProvider("not json at all", validJson);
    const res = await explainAnalysis(result, provider);
    expect(res.success).toBe(true);
    expect(generate).toHaveBeenCalledTimes(2);
    expect(generate.mock.calls[1][0]).toContain(RETRY_REMINDER);
  });

  it("falls back after malformed output twice (2 calls)", async () => {
    const { provider, generate } = fakeProvider("{bad", JSON.stringify({ impact_summary: {} }));
    const res = await explainAnalysis(result, provider);
    expect(res).toEqual({ success: false, source: "fallback", explanation: null, error: FALLBACK_MESSAGE });
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it("falls back when the provider throws", async () => {
    const { provider, generate } = fakeProvider(new Error("timeout"));
    const res = await explainAnalysis(result, provider);
    expect(res.success).toBe(false);
    expect(res.source).toBe("fallback");
    expect(res.explanation).toBeNull();
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it("overwrites LLM restoration numbers with engine values", async () => {
    const wrong = JSON.parse(validJson);
    wrong.restoration_summary = {
      target: 1,
      survival_assumption: 0.5,
      initial_planting_requirement: 9999,
      horizon: "Model horizon text",
    };
    const { provider } = fakeProvider(JSON.stringify(wrong));
    const res = await explainAnalysis(result, provider);
    expect(res.explanation?.restoration_summary).toEqual({
      target: 500,
      survival_assumption: 0.8,
      initial_planting_requirement: 625,
      horizon: "Model horizon text",
    });
  });

  it("parses fenced ```json output", async () => {
    const { provider, generate } = fakeProvider("Here you go:\n```json\n" + validJson + "\n```\n");
    const res = await explainAnalysis(result, provider);
    expect(res.success).toBe(true);
    expect(generate).toHaveBeenCalledTimes(1);
  });
});

describe("extractJson", () => {
  it("takes the first { to the last }", () => {
    expect(extractJson('prefix {"a":{"b":1}} suffix')).toEqual({ a: { b: 1 } });
  });
  it("throws when no object is present", () => {
    expect(() => extractJson("nothing here")).toThrow();
  });
});
