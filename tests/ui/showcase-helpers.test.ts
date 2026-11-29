/**
 * Showcase UI helpers (design.md §4, §7): planting grid dot capping, the
 * Scenario preview count parser, SplitText's screen-reader copy and the
 * PageHeader step eyebrow and the Marquee pause control. Rendered to static markup in Node; no DOM needed.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MAX_GRID_DOTS, plantingGridScale } from "@/components/restoration/planting-grid";
import { PlantingGrid } from "@/components/restoration/PlantingGrid";
import { previewCount } from "@/components/analyze/ScenarioPreview";
import { SplitText } from "@/components/motion/SplitText";
import { PageHeader } from "@/components/motion/PageHeader";
import { Marquee } from "@/components/motion/Marquee";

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

describe("previewCount", () => {
  it("parses positive numbers and rejects blanks or invalid values", () => {
    expect(previewCount("500")).toBe(500);
    expect(previewCount(" 12.7 ")).toBe(12);
    expect(previewCount("")).toBeNull();
    expect(previewCount("0")).toBeNull();
    expect(previewCount("-4")).toBeNull();
    expect(previewCount("abc")).toBeNull();
  });
});

describe("SplitText", () => {
  it("keeps the full sentence once for screen readers and hides the split copy", () => {
    const html = renderToStaticMarkup(createElement(SplitText, { as: "h2", text: "Plan the restoration" }));
    expect(html).toContain('<span class="sr-only">Plan the restoration</span>');
    expect(html).toContain('aria-hidden="true"');
    expect(html.startsWith("<h2")).toBe(true);
  });
});

describe("PageHeader", () => {
  it("renders one h1 and the step eyebrow", () => {
    const html = renderToStaticMarkup(
      createElement(PageHeader, { step: 3, eyebrow: "Restoration", title: "Restoration Plan" }),
    );
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Step 3 of 5 · Restoration");
    expect(html).toContain('<span class="sr-only">Restoration Plan</span>');
  });
});

describe("Marquee", () => {
  it("renders a keyboard-reachable pause toggle (WCAG 2.2.2) and announces items once", () => {
    const html = renderToStaticMarkup(createElement(Marquee, { items: ["A", "B"], label: "Facts" }));
    expect(html).toMatch(/<button[^>]*type="button"[^>]*aria-pressed="false"[^>]*aria-label="Pause scrolling band"/);
    expect(html.match(/aria-label="Facts"/g)).toHaveLength(1);
  });
});
