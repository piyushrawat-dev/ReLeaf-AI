/**
 * Home page and header step nav (design.md §5, §6.5, §7): the single Home h1,
 * the WorkedExample figures and verbatim equivalence disclaimer, the mobile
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
import { ScenarioStepper, STEPS } from "@/components/ScenarioStepper";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";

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
