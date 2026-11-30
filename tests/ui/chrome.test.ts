/**
 * Shared chrome (design.md §4, §5, §6): the static PageHeader, the footer
 * disclaimers and MetricCard's final-value rendering. Rendered to static
 * markup in Node; no DOM needed.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageHeader } from "@/components/screen/PageHeader";
import { Footer } from "@/components/Footer";
import { MetricCard } from "@/components/MetricCard";

describe("PageHeader", () => {
  it("renders one h1 and the description without a step eyebrow", () => {
    const html = renderToStaticMarkup(
      createElement(PageHeader, { title: "Restoration plan", description: "A preliminary planting requirement." }),
    );
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(">Restoration plan</h1>");
    expect(html).toContain("A preliminary planting requirement.");
    expect(html).not.toContain("Step ");
  });
});

describe("Footer", () => {
  it("contains both footer disclaimers verbatim", () => {
    const html = renderToStaticMarkup(createElement(Footer));
    expect(html).toContain(
      "This tool is a decision-support prototype, not an Environmental Impact Assessment.",
    );
    expect(html).toContain("All figures are estimates.");
  });
});

describe("MetricCard", () => {
  it("renders the final value immediately with its unit and confidence note", () => {
    const html = renderToStaticMarkup(
      createElement(MetricCard, {
        label: "Estimated CO₂ equivalent",
        value: 1234.5,
        unit: "tonnes CO₂e",
        confidenceNote: "Estimated · Model-based",
        formulaTooltip: "CO₂e = Carbon × (44/12)",
      }),
    );
    expect(html).toContain("1,234.5");
    expect(html).toContain("tonnes CO₂e");
    expect(html).toContain("Estimated · Model-based");
    expect(html).toContain('aria-expanded="false"');
  });
});
