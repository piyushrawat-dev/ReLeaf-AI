/**
 * Required copy (PRD §11.5, §12.4, §18; design.md §6.5): the verbatim
 * equivalence disclaimer on Home and in RestorationSummaryCard, the
 * verbatim canopy disclaimer in ImpactView and the unsupported-location
 * message in RestorationSummaryCard, each static and outside every motion
 * start state (no opacity:0 or aria-hidden ancestor), and the InputForm
 * "Fill example scenario" button with its polite live region. Rendered to static markup in Node; the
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
import HomePage from "@/app/page";
import { CANOPY_DISCLAIMER, UNSUPPORTED_LOCATION_MESSAGE } from "@/lib/calculations/constants";

const EQUIVALENCE_DISCLAIMER =
  "This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed.";

const VOID_TAGS = new Set(["area", "br", "col", "hr", "img", "input", "link", "meta", "path", "source", "wbr"]);

/** Opening tags of the elements that enclose the text at `index` in `html`. */
function ancestorsAt(html: string, index: number): string[] {
  const stack: string[] = [];
  for (const match of html.slice(0, index).matchAll(/<\/?([a-zA-Z0-9]+)[^>]*?(\/?)>/g)) {
    const [tag, name, selfClosing] = match;
    if (tag.startsWith("</")) stack.pop();
    else if (!selfClosing && !VOID_TAGS.has(name.toLowerCase())) stack.push(tag);
  }
  return stack;
}

/** Asserts `text` occurs in `html` and no occurrence sits in a hidden motion start state. */
function expectStaticCopy(html: string, text: string) {
  let from = 0;
  let found = 0;
  for (;;) {
    const at = html.indexOf(text, from);
    if (at === -1) break;
    found += 1;
    for (const open of ancestorsAt(html, at)) {
      expect(open).not.toMatch(/opacity:\s*0/);
      expect(open).not.toContain("aria-hidden");
    }
    from = at + 1;
  }
  expect(found).toBeGreaterThan(0);
}

describe("Home page equivalence disclaimer", () => {
  const html = renderToStaticMarkup(createElement(HomePage));

  it("appears verbatim", () => {
    expect(html).toContain(EQUIVALENCE_DISCLAIMER);
  });

  it("is never inside a hidden motion start state", () => {
    expectStaticCopy(html, EQUIVALENCE_DISCLAIMER);
  });
});

describe("ImpactView", () => {
  it("shows the canopy disclaimer verbatim", () => {
    const html = renderToStaticMarkup(createElement(ImpactView));
    expect(html).toContain(CANOPY_DISCLAIMER);
  });

  it("keeps the canopy disclaimer outside every motion start state", () => {
    expectStaticCopy(renderToStaticMarkup(createElement(ImpactView)), CANOPY_DISCLAIMER);
  });
});

describe("RestorationSummaryCard static disclaimers", () => {
  it("keeps the equivalence disclaimer and unsupported-location message outside motion start states", () => {
    const html = renderToStaticMarkup(
      createElement(RestorationSummaryCard, {
        report: EXAMPLE_RESULT.restoration,
        locationUnsupported: true,
        locationConsiderations: [UNSUPPORTED_LOCATION_MESSAGE],
      }),
    ).replace(/\s+/g, " ");
    expectStaticCopy(html, EQUIVALENCE_DISCLAIMER);
    expectStaticCopy(html, UNSUPPORTED_LOCATION_MESSAGE);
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
