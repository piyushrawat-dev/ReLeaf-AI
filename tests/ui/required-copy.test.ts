/**
 * Required copy on the analysis screens (PRD §11.5, §18): the verbatim canopy
 * disclaimer in ImpactView, the unsupported-location message in
 * RestorationSummaryCard, and the InputForm "Fill example scenario" button
 * with its polite live region. Rendered to static markup in Node; the
 * analysis store is mocked so ImpactView renders a stored result.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";

vi.mock("@/lib/state/analysis-store", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/state/analysis-store")>();
  return {
    ...actual,
    useAnalysis: () => ({ data: { id: 1, result: EXAMPLE_RESULT }, ready: true }),
  };
});

import { ImpactView } from "@/components/impact/ImpactView";
import { RestorationSummaryCard } from "@/components/RestorationSummaryCard";
import { InputForm } from "@/components/InputForm";
import { CANOPY_DISCLAIMER, UNSUPPORTED_LOCATION_MESSAGE } from "@/lib/calculations/constants";

describe("ImpactView", () => {
  it("shows the canopy disclaimer verbatim", () => {
    const html = renderToStaticMarkup(createElement(ImpactView));
    expect(html).toContain(CANOPY_DISCLAIMER);
  });
});

describe("RestorationSummaryCard location considerations", () => {
  const { restoration } = EXAMPLE_RESULT;

  it("shows the unsupported-location message once when the location is unsupported", () => {
    const html = renderToStaticMarkup(
      createElement(RestorationSummaryCard, {
        report: restoration,
        locationUnsupported: true,
        locationConsiderations: [UNSUPPORTED_LOCATION_MESSAGE, "Check local soil conditions."],
      }),
    );
    expect(html.split(UNSUPPORTED_LOCATION_MESSAGE)).toHaveLength(2);
    expect(html).toContain("Check local soil conditions.");
  });

  it("omits the unsupported-location message for supported locations", () => {
    const html = renderToStaticMarkup(
      createElement(RestorationSummaryCard, { report: restoration, locationUnsupported: false }),
    );
    expect(html).not.toContain(UNSUPPORTED_LOCATION_MESSAGE);
  });
});

describe("InputForm demo helper", () => {
  it("renders the Fill example scenario button and a polite live region", () => {
    const html = renderToStaticMarkup(createElement(InputForm));
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>\s*Fill example scenario\s*<\/button>/);
    expect(html).toMatch(/role="status"[^>]*aria-live="polite"/);
  });
});
