/**
 * PRD §15 prompt and PRD §16 schema.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyzeScenario } from "@/lib/calculations";
import { aiExplanationSchema } from "@/lib/ai/schema";
import {
  PRD_SYSTEM_PROMPT,
  RETRY_REMINDER,
  SYSTEM_PROMPT,
  buildUserPayload,
} from "@/lib/ai/prompt";
import { buildMockExplanation } from "@/lib/ai/mock-provider";
import { SCENARIO_2 } from "../fixtures";

const PRD_LINES = [
  "You are ReLeaf AI, an environmental",
  "decision-support assistant.",
  "1. Explain the estimated environmental impact.",
  "2. Explain the meaning of each metric.",
  "3. Generate a preliminary restoration-oriented plan.",
  "4. Consider the provided location context.",
  "5. Explain assumptions and uncertainty.",
  "6. Recommend consideration of locally appropriate/native",
  "   vegetation where supported by local ecological guidance.",
  "7. Never claim that planting a specific number of young trees",
  "   immediately replaces the ecological functions of mature trees.",
  "8. Never present estimates as an official Environmental Impact",
  "   Assessment.",
  "9. Do not invent scientific values or unsupported local facts.",
  "10. Clearly state when information is insufficient.",
  "- impact_summary",
  "- restoration_summary",
  "- recommendations",
  "- assumptions",
  "- limitations",
];

describe("SYSTEM_PROMPT", () => {
  it("contains each PRD §15 line verbatim", () => {
    for (const line of PRD_LINES) expect(SYSTEM_PROMPT).toContain(line);
  });

  it("matches the PRD §15 block in docs/PRD.md exactly", () => {
    const prd = readFileSync("docs/PRD.md", "utf8");
    const section = prd.slice(prd.indexOf("# 15. AI Prompt Specification"));
    const block = section.match(/``` text\n([\s\S]*?)\n```/);
    expect(block).not.toBeNull();
    expect(PRD_SYSTEM_PROMPT).toBe(block![1]);
    expect(SYSTEM_PROMPT.startsWith(PRD_SYSTEM_PROMPT)).toBe(true);
  });

  it("asks for JSON only and forbids recalculation", () => {
    expect(SYSTEM_PROMPT).toMatch(/JSON object only/);
    expect(SYSTEM_PROMPT).toMatch(/Do not recalculate/);
    expect(RETRY_REMINDER).toMatch(/^Return valid JSON only/);
  });
});

describe("buildUserPayload", () => {
  it("interpolates the PRD §15 inputs from the deterministic result", () => {
    const p = buildUserPayload(analyzeScenario(SCENARIO_2));
    expect(p.location).toMatchObject({ state: "Uttarakhand", district: "Dehradun", areaType: "urban" });
    expect(p.treeCount).toBe(500);
    expect(p.age).toBe(25);
    expect(p.diameter).toBe(35);
    expect(p.treeType).toBe("Tropical Hardwood");
    expect(p.restorationEstimates.initial_planting_requirement).toBe(625);
    expect(p.calculatedMetrics.co2e_tonnes).toBeGreaterThan(0);
    expect(Array.isArray(p.considerations)).toBe(true);
    expect(Array.isArray(p.warnings)).toBe(true);
  });
});

describe("aiExplanationSchema", () => {
  const valid = buildMockExplanation(buildUserPayload(analyzeScenario(SCENARIO_2)));

  it("accepts the mock provider output", () => {
    expect(aiExplanationSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects missing fields", () => {
    const { limitations: _l, ...noLimitations } = valid;
    void _l;
    expect(aiExplanationSchema.safeParse(noLimitations).success).toBe(false);
    const noHeadline = {
      ...valid,
      impact_summary: { ...valid.impact_summary, headline: "" },
    };
    expect(aiExplanationSchema.safeParse(noHeadline).success).toBe(false);
    expect(aiExplanationSchema.safeParse({ ...valid, recommendations: [] }).success).toBe(false);
    const badNumber = {
      ...valid,
      restoration_summary: { ...valid.restoration_summary, target: "500" },
    };
    expect(aiExplanationSchema.safeParse(badNumber).success).toBe(false);
  });

  it("mock output follows PRD §15 constraints", () => {
    expect(valid.limitations.join(" ")).toContain("not an official Environmental Impact Assessment");
    expect(valid.recommendations.join(" ")).toMatch(/locally appropriate or native/);
    expect(valid.restoration_summary.initial_planting_requirement).toBe(625);
  });
});
