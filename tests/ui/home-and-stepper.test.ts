/**
 * Home page and header step nav (design.md §4, §5, §6.5, §7): the single Home
 * h1 and its full text, the WorkedExample figures (final values in the SSR
 * HTML despite the count-up) and verbatim equivalence disclaimer, the How it
 * works steps, the planting equation and grid, the method chain, the closing
 * call to action and seedling no-JS hooks, the mobile
 * labels in the CalculationMethod table, the Home privacy wording, and the
 * ScenarioStepper aria-current marking with collapsed sr-only labels.
 * Rendered to static markup in Node; next/navigation is mocked.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ value: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

import HomePage from "@/app/page";
import { WorkedExample } from "@/components/home/WorkedExample";
import { CalculationMethod } from "@/components/home/CalculationMethod";
import { Limitations } from "@/components/home/Limitations";
import { HOW_IT_WORKS_STEPS } from "@/components/home/HowItWorks";
import { RestorationExample } from "@/components/home/RestorationExample";
import { CHAIN_NODES, MethodChain } from "@/components/home/MethodChain";
import { ClosingCTA } from "@/components/home/ClosingCTA";
import { PlantingGrid } from "@/components/restoration/PlantingGrid";
import { plantingGridScale } from "@/components/restoration/planting-grid";
import { ScenarioStepper, STEPS } from "@/components/ScenarioStepper";
import { DEFAULT_SURVIVAL_RATE } from "@/lib/calculations/constants";
import { EXAMPLE_INPUT, EXAMPLE_RESULT } from "@/lib/data/example-scenario";

const fmt = (n: number, digits: number) => n.toLocaleString("en-IN", { maximumFractionDigits: digits });

const EQUIVALENCE_DISCLAIMER =
  "This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed.";

describe("Home page", () => {
  it("renders exactly one h1", () => {
    const html = renderToStaticMarkup(createElement(HomePage));
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it("shows the equivalence disclaimer verbatim in the worked example", () => {
    const html = renderToStaticMarkup(createElement(WorkedExample));
    expect(html).toContain(EQUIVALENCE_DISCLAIMER);
  });

  it("shows the planting requirement and derivation from EXAMPLE_RESULT", () => {
    const html = renderToStaticMarkup(createElement(WorkedExample));
    const { restoration } = EXAMPLE_RESULT;
    expect(html).toContain(restoration.initialPlantingRequirement.toLocaleString("en-IN"));
    expect(html).toContain(restoration.derivation);
  });

  it("exposes the full h1 text and keeps the animated words aria-hidden", () => {
    const html = renderToStaticMarkup(createElement(HomePage));
    expect(html).toMatch(
      /<h1[^>]*><span class="sr-only">Estimate the impact of tree removal and plan the restoration<\/span><span aria-hidden="true"/,
    );
  });

  it("renders the worked-example figures at their final formatted values", () => {
    const html = renderToStaticMarkup(createElement(WorkedExample));
    const { impact } = EXAMPLE_RESULT;
    for (const [value, digits] of [
      [impact.carbon.total_tonnes, 1],
      [impact.co2e.total_tonnes, 1],
      [impact.sequestration.annualLossCO2e_tonnes, 1],
      [impact.canopy.total_hectares, 2],
    ] as const) {
      expect(html).toContain(`>${fmt(value, digits)}</span>`);
    }
  });

  it("lists the four How it works steps and keeps the anchor target", () => {
    const html = renderToStaticMarkup(createElement(HomePage));
    expect(HOW_IT_WORKS_STEPS.map((s) => s.title)).toEqual([
      "Describe the trees",
      "Calculate the impact",
      "Plan the restoration",
      "Read the explanation",
    ]);
    for (const step of HOW_IT_WORKS_STEPS) expect(html).toContain(`>${step.title}</h3>`);
    expect(html).toContain('id="how-it-works"');
  });

  it("states the planting equation from the example data", () => {
    const html = renderToStaticMarkup(createElement(RestorationExample));
    const { restoration } = EXAMPLE_RESULT;
    const requirement = restoration.initialPlantingRequirement.toLocaleString("en-IN");
    expect(html).toContain(
      `${EXAMPLE_INPUT.treeCount.toLocaleString("en-IN")} trees removed ÷ ${DEFAULT_SURVIVAL_RATE.toFixed(2)} expected survival = ${requirement} saplings to plant`,
    );
    expect(restoration.derivation).toBe(
      `${EXAMPLE_INPUT.treeCount.toLocaleString("en-IN")} ÷ ${DEFAULT_SURVIVAL_RATE.toFixed(2)} = ${requirement}`,
    );
    expect(html).toContain(`>${requirement}</span>`);
  });

  it("renders the same dot count whether the planting grid is animated or not", () => {
    const props = { requirement: 625, target: 500, survivalRate: 0.8 };
    const { totalDots } = plantingGridScale(625, 500);
    const animated = renderToStaticMarkup(createElement(PlantingGrid, { ...props, animated: true }));
    const still = renderToStaticMarkup(createElement(PlantingGrid, props));
    expect(animated.match(/aspect-square rounded-full/g)).toHaveLength(totalDots);
    expect(still.match(/aspect-square rounded-full/g)).toHaveLength(totalDots);
    expect(animated.match(/data-noscript-reveal/g)).toHaveLength(totalDots);
  });

  it("shows the method chain values from EXAMPLE_RESULT", () => {
    const html = renderToStaticMarkup(createElement(MethodChain));
    expect(CHAIN_NODES.map((n) => n.value)).toEqual([
      EXAMPLE_RESULT.impact.biomass.total_tonnes,
      EXAMPLE_RESULT.impact.carbon.total_tonnes,
      EXAMPLE_RESULT.impact.co2e.total_tonnes,
      EXAMPLE_RESULT.impact.sequestration.annualLossCO2e_tonnes,
    ]);
    for (const n of CHAIN_NODES) expect(html).toContain(`${n.label} ${fmt(n.value, 1)} ${n.unit}`);
  });

  it("has one closing call to action whose seedling is visible without JS", () => {
    const html = renderToStaticMarkup(createElement(ClosingCTA));
    expect(html).toContain('href="/analyze"');
    expect(html).toContain("bg-primary");
    expect(html).toContain("data-noscript-draw");
    expect(html.match(/data-noscript-reveal/g)?.length).toBe(3);
    const home = renderToStaticMarkup(createElement(HomePage));
    expect(home.match(/Start an analysis/g)).toHaveLength(2);
  });

  it("labels the formula and source cells for the mobile table layout", () => {
    const html = renderToStaticMarkup(createElement(CalculationMethod));
    // One "Formula" and one "Source" column header, plus a label in every row.
    expect(html.match(/>Formula</g)?.length).toBeGreaterThan(1);
    expect(html.match(/>Source</g)?.length).toBeGreaterThan(1);
  });

  it("states that inputs are sent to the server and the AI model", () => {
    const html = renderToStaticMarkup(createElement(Limitations));
    expect(html).toContain("inputs are sent to the server and the AI model");
    expect(html).not.toContain("Results stay in this browser tab");
  });
});

describe("ScenarioStepper", () => {
  it("marks only the current step with aria-current and spells out the position", () => {
    pathname.value = "/restoration";
    const html = renderToStaticMarkup(createElement(ScenarioStepper));
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="step"[^>]*>[\s\S]*?Restoration/);
    expect(html).toContain(`, step 3 of ${STEPS.length}`);
  });

  it("keeps sr-only labels for the collapsed steps", () => {
    pathname.value = "/impact";
    const html = renderToStaticMarkup(createElement(ScenarioStepper));
    for (const step of STEPS.filter((s) => s.href !== "/impact")) {
      expect(html).toContain(`sr-only lg:not-sr-only">${step.label}<`);
    }
  });

  it("marks no step on Home", () => {
    pathname.value = "/";
    const html = renderToStaticMarkup(createElement(ScenarioStepper));
    expect(html).not.toContain("aria-current");
  });
});
