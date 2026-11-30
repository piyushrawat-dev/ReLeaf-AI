/**
 * Motion primitives (design.md §7): server markup keeps headings readable,
 * count-ups contain their exact final value, reveals render their children,
 * and the logo draw is opt-in. Rendered to static markup in Node; no DOM.
 */

import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as motionExports from "@/components/motion";
import { AnimatedNumber, Reveal, RevealGroup, RevealItem, SplitText } from "@/components/motion";
import { formatFigure } from "@/components/motion/AnimatedNumber";
import { Logo } from "@/components/Logo";

describe("components/motion exports", () => {
  it("exports only the calm primitives and the reduced-motion hook", () => {
    expect(Object.keys(motionExports).sort()).toEqual(
      ["AnimatedNumber", "Reveal", "RevealGroup", "RevealItem", "SplitText", "usePrefersReducedMotion"].sort(),
    );
  });
});

describe("SplitText", () => {
  it("exposes the full heading once to screen readers and hides the split words", () => {
    const html = renderToStaticMarkup(
      createElement(SplitText, { as: "h1", text: "Estimate the impact before trees come down" }),
    );
    expect(html.startsWith("<h1")).toBe(true);
    expect(html).toContain('<span class="sr-only">Estimate the impact before trees come down</span>');
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/class="inline-block"/g)).toHaveLength(7);
  });

  it("renders the start state the noscript rule can reveal", () => {
    const html = renderToStaticMarkup(createElement(SplitText, { text: "Plan the restoration" }));
    expect(html).toContain("opacity:0");
  });
});

describe("AnimatedNumber", () => {
  it("contains the exact final formatted value in SSR output and accessible text", () => {
    const html = renderToStaticMarkup(
      createElement(AnimatedNumber, { value: 1234.5678, maximumFractionDigits: 2, srSuffix: "tonnes CO₂e" }),
    );
    expect(html).toContain('<span aria-hidden="true">1,234.57</span>');
    expect(html).toContain('<span class="sr-only">1,234.57 tonnes CO₂e</span>');
  });

  it("uses en-IN grouping like the static screens", () => {
    expect(formatFigure(625)).toBe("625");
    expect(formatFigure(1234567.891)).toBe((1234567.891).toLocaleString("en-IN", { maximumFractionDigits: 3 }));
    const html = renderToStaticMarkup(createElement(AnimatedNumber, { value: 1234567 }));
    expect(html).toContain("12,34,567");
  });
});

describe("Reveal", () => {
  it("renders its children inside the chosen tag", () => {
    const html = renderToStaticMarkup(createElement(
        Reveal,
        { as: "section" } as ComponentProps<typeof Reveal>,
        createElement("p", null, "Body copy"),
      ));
    expect(html.startsWith("<section")).toBe(true);
    expect(html).toContain("<p>Body copy</p>");
  });

  it("renders every RevealItem child of a RevealGroup", () => {
    const html = renderToStaticMarkup(
      createElement(
        RevealGroup,
        { as: "ul", "aria-label": "Steps" } as ComponentProps<typeof RevealGroup>,
        createElement(RevealItem, { as: "li" } as ComponentProps<typeof RevealItem>, "One"),
        createElement(RevealItem, { as: "li" } as ComponentProps<typeof RevealItem>, "Two"),
      ),
    );
    expect(html).toContain('aria-label="Steps"');
    expect(html).toContain(">One</li>");
    expect(html).toContain(">Two</li>");
  });
});

describe("Logo", () => {
  it("draws only when animated is set (header), stays static elsewhere (footer)", () => {
    expect(renderToStaticMarkup(createElement(Logo, { animated: true }))).toContain("logo-animated");
    const plain = renderToStaticMarkup(createElement(Logo));
    expect(plain).not.toContain("logo-animated");
    expect(plain).toContain("ReLeaf AI");
  });
});
