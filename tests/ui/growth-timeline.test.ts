/**
 * GrowthTimeline lays out any number of stages (design.md §2.4, PRD §12.3).
 * Rendered to static markup in Node; no DOM needed.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GrowthTimeline, plantScale } from "@/components/restoration/GrowthTimeline";

const makeStages = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ when: `Year ${i}`, title: `Stage ${i}`, body: `Body ${i}` }));

describe("plantScale", () => {
  it("interpolates from 0.45 to 1", () => {
    expect(plantScale(0, 4)).toBeCloseTo(0.45);
    expect(plantScale(3, 4)).toBe(1);
    expect(plantScale(2, 5)).toBeCloseTo(0.725);
    expect(plantScale(0, 1)).toBe(1);
  });
});

describe("GrowthTimeline", () => {
  it.each([1, 3, 5])("renders %i stages with matching grid columns", (n) => {
    const html = renderToStaticMarkup(createElement(GrowthTimeline, { stages: makeStages(n) }));
    expect(html.match(/<li/g)).toHaveLength(n);
    expect(html).toContain(`--timeline-cols:repeat(${n}, minmax(0, 1fr))`);
    expect(html).toContain(`Stage ${n - 1}`);
  });
});
