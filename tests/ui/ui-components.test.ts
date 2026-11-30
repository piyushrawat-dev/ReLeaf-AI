/**
 * Screen components (design.md §4, §5, §6): planting grid dot capping and
 * legend, the AI explanation panel states (AI-generated badge, loading
 * status, verbatim fallback) and the restoration summary (derivation and
 * equivalence disclaimer). Rendered to static markup in Node; no DOM needed.
 * The static PageHeader is covered in tests/ui/chrome.test.ts.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MAX_GRID_DOTS, plantingGridScale } from "@/components/restoration/planting-grid";
import { PlantingGrid } from "@/components/restoration/PlantingGrid";
import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import { RestorationSummaryCard } from "@/components/RestorationSummaryCard";
import type { AIExplanation, RestorationReport } from "@/lib/types";

describe("plantingGridScale", () => {
  it("uses 1 dot = 5 trees for the PRD example (625 to plant, 500 target)", () => {
    expect(plantingGridScale(625, 500)).toEqual({ treesPerDot: 5, totalDots: 125, targetDots: 100 });
  });

  it("draws one dot per tree for small scenarios", () => {
    expect(plantingGridScale(13, 10)).toEqual({ treesPerDot: 1, totalDots: 13, targetDots: 10 });
  });

  it.each([1_000, 12_500, 1_000_000, 7_777_777])("never exceeds the dot cap for %i trees", (n) => {
    const { totalDots, targetDots, treesPerDot } = plantingGridScale(n, Math.floor(n * 0.8));
    expect(totalDots).toBeLessThanOrEqual(MAX_GRID_DOTS);
    expect(targetDots).toBeLessThanOrEqual(totalDots);
    expect(totalDots * treesPerDot).toBeGreaterThanOrEqual(n);
  });

  it("handles zero and a custom cap", () => {
    expect(plantingGridScale(0, 0).totalDots).toBe(0);
    expect(plantingGridScale(500, 500, 60)).toEqual({ treesPerDot: 10, totalDots: 50, targetDots: 50 });
  });

  it("renders the capped number of dots and a text legend", () => {
    const html = renderToStaticMarkup(
      createElement(PlantingGrid, { requirement: 625, target: 500, survivalRate: 0.8 }),
    );
    expect(html.match(/aspect-square/g)).toHaveLength(125);
    expect(html).toContain("1 dot = 5 trees");
    expect(html).toContain("80% survival");
  });
});

const EXPLANATION: AIExplanation = {
  impact_summary: {
    headline: "Removing 500 trees releases stored carbon",
    explanation: "The calculated figures show the carbon held in the trees.",
    key_impacts: ["Carbon stock is lost"],
  },
  restoration_summary: { target: 500, survival_assumption: 0.8, initial_planting_requirement: 625, horizon: "10 to 20 years" },
  recommendations: ["Plant native species"],
  assumptions: ["Average diameter applies to all trees"],
  limitations: ["No site survey data"],
};

describe("AIExplanationPanel", () => {
  it("labels the explanation as AI-generated and names the provider", () => {
    const html = renderToStaticMarkup(
      createElement(AIExplanationPanel, { explanation: EXPLANATION, isLoading: false, source: "mock" }),
    );
    expect(html).toContain("AI-generated");
    expect(html).toContain("bg-mist");
    expect(html).toContain("Removing 500 trees releases stored carbon");
    expect(html).toContain("Source: Demo provider");
  });

  it("shows a status message while loading", () => {
    const html = renderToStaticMarkup(createElement(AIExplanationPanel, { explanation: null, isLoading: true }));
    expect(html).toContain('role="status"');
    expect(html).toContain("Generating explanation...");
  });

  it("shows the fallback copy verbatim on error", () => {
    const html = renderToStaticMarkup(
      createElement(AIExplanationPanel, { explanation: null, isLoading: false, error: "timeout" }),
    );
    expect(html).toContain('role="status"');
    expect(html).toContain(
      "Explanation temporarily unavailable. Your calculated results above are unaffected.",
    );
  });
});

describe("RestorationSummaryCard", () => {
  it("shows the requirement with its derivation and the equivalence disclaimer", () => {
    const report = {
      restorationTarget: 500,
      survivalRate: 0.8,
      initialPlantingRequirement: 625,
      derivation: "500 ÷ 0.80 = 625",
      restorationHorizon: "Restoration is a multi-year process.",
    } as RestorationReport;
    const html = renderToStaticMarkup(createElement(RestorationSummaryCard, { report }));
    expect(html).toContain("625");
    expect(html).toContain("500 ÷ 0.80 = 625");
    expect(html.replace(/\s+/g, " ")).toContain(
      "This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed.",
    );
  });
});
