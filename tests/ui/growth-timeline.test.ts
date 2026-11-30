/**
 * GrowthTimeline lists any number of stages in order (design.md §4 Screen 3,
 * PRD §12.3). Rendered to static markup in Node; no DOM needed.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GrowthTimeline } from "@/components/restoration/GrowthTimeline";
import { RESTORATION_STAGES } from "@/lib/calculations/constants";

const makeStages = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ when: `Year ${i}`, title: `Stage ${i}`, body: `Body ${i}` }));

describe("GrowthTimeline", () => {
  it.each([1, 3, 5])("renders %i stages as an ordered list", (n) => {
    const html = renderToStaticMarkup(createElement(GrowthTimeline, { stages: makeStages(n) }));
    expect(html.startsWith("<ol")).toBe(true);
    expect(html.match(/<li/g)).toHaveLength(n);
    expect(html.indexOf("Stage 0")).toBeLessThan(html.indexOf(`Body ${n - 1}`));
    expect(html).toContain(`Year ${n - 1}`);
  });

  it("defaults to the engine's restoration stages", () => {
    const html = renderToStaticMarkup(createElement(GrowthTimeline));
    expect(html.match(/<li/g)).toHaveLength(RESTORATION_STAGES.length);
    for (const stage of RESTORATION_STAGES) expect(html).toContain(stage.title);
  });
});
