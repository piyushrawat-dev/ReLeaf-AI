/**
 * Animated analysis screens (design.md §4 Screens 1 to 5, §7 Motion): the
 * /analyze calculating panel and live scenario preview, count-ups that keep
 * the exact final value in server HTML, the carbon chain and growing
 * timeline semantics and no-JS hooks, the screen header fade and the
 * staggered AI sections. Rendered to static markup in Node; no DOM.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CalculatingPanel, PIPELINE_STAGES, CALCULATING_MESSAGE } from "@/components/analyze/CalculatingPanel";
import { MAX_PREVIEW_GLYPHS, ScenarioPreview, previewCount } from "@/components/analyze/ScenarioPreview";
import { DEMO_FORM_VALUES, INITIAL_FORM_VALUES } from "@/components/InputForm";
import { MetricCard } from "@/components/MetricCard";
import { RestorationSummaryCard } from "@/components/RestorationSummaryCard";
import { CarbonFlow } from "@/components/impact/CarbonFlow";
import { GrowthTimeline } from "@/components/restoration/GrowthTimeline";
import { PageHeader } from "@/components/screen/PageHeader";
import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import { ResponsibleAISection } from "@/components/ResponsibleAISection";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import type { AIExplanation } from "@/lib/types";

const countGlyphs = (html: string) => (html.match(/viewBox="0 0 16 20"/g) ?? []).length;

describe("CalculatingPanel", () => {
  const html = renderToStaticMarkup(createElement(CalculatingPanel));

  it("lists every real pipeline stage in an aria-hidden list", () => {
    expect(PIPELINE_STAGES).toEqual(["Biomass", "Carbon", "CO₂e", "Sequestration", "Canopy", "Restoration"]);
    expect(html).toMatch(/<ol aria-hidden="true"/);
    for (const stage of PIPELINE_STAGES) expect(html).toContain(`${stage}</li>`);
  });

  it("starts on the first stage with a visible message and no second live region", () => {
    expect(html).toContain(CALCULATING_MESSAGE);
    expect(html.match(/data-stage-state="active"/g)).toHaveLength(1);
    expect(html).not.toContain('role="status"');
  });

  it("uses no dark backdrop or blur", () => {
    expect(html).not.toMatch(/backdrop-blur|forest-night|bg-black/);
  });
});

describe("ScenarioPreview", () => {
  it("parses positive whole counts and rejects blanks and invalid values", () => {
    expect(previewCount("500")).toBe(500);
    expect(previewCount(" 12.9 ")).toBe(12);
    expect(previewCount("")).toBeNull();
    expect(previewCount("0")).toBeNull();
    expect(previewCount("-3")).toBeNull();
    expect(previewCount("abc")).toBeNull();
  });

  it("restates the demo scenario as text and draws its tree glyphs", () => {
    const html = renderToStaticMarkup(createElement(ScenarioPreview, { values: DEMO_FORM_VALUES }));
    expect(html).toContain("Dehradun, Uttarakhand");
    expect(html).toContain("Urban");
    expect(html).toContain("25 years");
    expect(html).toContain("35 cm");
    expect(html).toContain("1 tree icon = 10 trees");
    expect(countGlyphs(html)).toBe(50);
    expect(html).not.toContain("aria-live");
  });

  it("caps the glyphs for large counts", () => {
    const html = renderToStaticMarkup(
      createElement(ScenarioPreview, { values: { ...DEMO_FORM_VALUES, treeCount: "1000000" } }),
    );
    expect(countGlyphs(html)).toBeLessThanOrEqual(MAX_PREVIEW_GLYPHS);
    expect(html).toContain("10,00,000");
  });

  it("shows placeholders before anything is entered", () => {
    const html = renderToStaticMarkup(createElement(ScenarioPreview, { values: INITIAL_FORM_VALUES }));
    expect(html).toContain("Location not set yet");
    expect(html).toContain("Enter a tree count to see it here.");
    expect(countGlyphs(html)).toBe(0);
  });
});

describe("MetricCard count-up", () => {
  it("contains the exact final value in SSR and accessible text", () => {
    const html = renderToStaticMarkup(
      createElement(MetricCard, { label: "Estimated carbon impact", value: 12345.6789, unit: "tonnes carbon" }),
    );
    expect(html).toContain('<span aria-hidden="true">12,345.679</span>');
    expect(html).toContain('<span class="sr-only">12,345.679 tonnes carbon</span>');
  });

  it("renders the formula panel only when expanded", () => {
    const html = renderToStaticMarkup(
      createElement(MetricCard, { label: "CO₂e", value: 1, unit: "t", formulaTooltip: "CO₂e = Carbon × (44/12)" }),
    );
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("CO₂e = Carbon × (44/12)");
  });
});

describe("RestorationSummaryCard motion", () => {
  const html = renderToStaticMarkup(createElement(RestorationSummaryCard, { report: EXAMPLE_RESULT.restoration }));

  it("contains the exact planting requirement and the derivation string", () => {
    const { initialPlantingRequirement, derivation } = EXAMPLE_RESULT.restoration;
    const figure = initialPlantingRequirement.toLocaleString("en-IN");
    expect(html).toContain(`<span class="sr-only">${figure} saplings</span>`);
    expect(html).toContain(derivation);
  });

  it("includes the animated equation and the animated planting grid", () => {
    expect(html).toContain("trees removed ÷ 0.80 expected survival = 625 saplings to plant");
    expect(html).toContain("data-noscript-reveal");
  });
});

describe("CarbonFlow", () => {
  const html = renderToStaticMarkup(createElement(CarbonFlow, { report: EXAMPLE_RESULT.impact }));

  it("keeps an ordered list of the three steps with their values as text", () => {
    expect(html.match(/<li/g)).toHaveLength(3);
    const co2e = EXAMPLE_RESULT.impact.co2e.total_tonnes.toLocaleString("en-IN", { maximumFractionDigits: 1 });
    expect(html).toContain(`<span class="sr-only">${co2e} tonnes</span>`);
    expect(html).toContain("Carbon × 44/12");
  });

  it("draws two solid connectors per gap that no-JS can reveal", () => {
    expect(html.match(/data-noscript-reveal/g)).toHaveLength(4);
    expect(html).not.toMatch(/gradient|blur|shadow-glow/);
  });
});

describe("GrowthTimeline motion hooks", () => {
  it("renders a marker per stage and a line segment between stages", () => {
    const stages = Array.from({ length: 4 }, (_, i) => ({ when: `Year ${i}`, title: `Stage ${i}`, body: `Body ${i}` }));
    const html = renderToStaticMarkup(createElement(GrowthTimeline, { stages }));
    expect(html.match(/data-noscript-reveal/g)).toHaveLength(4 + 3);
    expect(html.match(/origin-top/g)).toHaveLength(3);
  });
});

describe("PageHeader fade", () => {
  it("keeps one plain h1 inside a single fade wrapper", () => {
    const html = renderToStaticMarkup(createElement(PageHeader, { title: "Impact", description: "Estimates." }));
    expect(html).toMatch(/<div style="opacity:0;[^"]*"><h1[^>]*>Impact<\/h1><\/div>/);
    expect(html).not.toContain('class="inline-block"');
  });
});

describe("AIExplanationPanel sections", () => {
  const explanation: AIExplanation = {
    impact_summary: { headline: "Headline", explanation: "Body", key_impacts: ["One"] },
    restoration_summary: { target: 500, survival_assumption: 0.8, initial_planting_requirement: 625, horizon: "10 to 20 years" },
    recommendations: ["Plant"],
    assumptions: ["Assume"],
    limitations: ["Limit"],
  };

  it("staggers the sections inside one named article", () => {
    const html = renderToStaticMarkup(
      createElement(AIExplanationPanel, { explanation, isLoading: false, source: "mock" }),
    );
    expect(html).toMatch(/^<article[^>]*aria-labelledby="ai-headline"/);
    expect(html.match(/opacity:0/g)?.length).toBeGreaterThanOrEqual(5);
    expect(html).toContain("AI-generated");
  });

  it("keeps the fallback text static", () => {
    const html = renderToStaticMarkup(createElement(AIExplanationPanel, { explanation: null, isLoading: false }));
    expect(html).toContain("Explanation temporarily unavailable. Your calculated results above are unaffected.");
    expect(html).not.toContain("opacity:0");
  });
});

describe("ResponsibleAISection reveals", () => {
  it("keeps the principle list and every section named", () => {
    const html = renderToStaticMarkup(createElement(ResponsibleAISection));
    expect(html.match(/<ol/g)).toHaveLength(1);
    expect(html.match(/<li/g)).toHaveLength(3);
    expect(html.match(/<section aria-labelledby="rai-/g)).toHaveLength(6);
  });
});
