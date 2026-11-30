/**
 * HowItWorks (design.md §4 Home, §7 Motion item 5): scroll-to-step mapping,
 * real button label in the form mock, CSS-driven pinned/stacked layout, and
 * the reduced-motion branch rendered with both motion hooks mocked to true.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const reducedState = vi.hoisted(() => ({ value: false }));

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return { ...actual, useReducedMotion: () => reducedState.value };
});

vi.mock("@/components/motion/media", () => ({
  usePrefersReducedMotion: () => reducedState.value,
}));

import { HOW_IT_WORKS_STEPS, HowItWorks, activeStepFor } from "@/components/home/HowItWorks";
import { AnimatedNumber, Reveal } from "@/components/motion";

const ACTIVE_BADGE = "border-primary bg-primary text-white";
const count = (html: string, s: string) => html.split(s).length - 1;
const gridClass = (html: string) => html.match(/class="(mt-10 grid[^"]*)"/)?.[1];

afterEach(() => {
  reducedState.value = false;
});

describe("activeStepFor", () => {
  const n = HOW_IT_WORKS_STEPS.length;

  it("splits progress into equal bands, one per step", () => {
    expect(activeStepFor(0, n)).toBe(0);
    expect(activeStepFor(0.24, n)).toBe(0);
    expect(activeStepFor(0.25, n)).toBe(1);
    expect(activeStepFor(0.5, n)).toBe(2);
    expect(activeStepFor(0.99, n)).toBe(3);
  });

  it("clamps out-of-range and invalid progress", () => {
    expect(activeStepFor(1, n)).toBe(3);
    expect(activeStepFor(1.4, n)).toBe(3);
    expect(activeStepFor(-0.2, n)).toBe(0);
    expect(activeStepFor(Number.NaN, n)).toBe(0);
  });
});

describe("HowItWorks markup", () => {
  it("uses the real submit label in the form mock", () => {
    const html = renderToStaticMarkup(createElement(HowItWorks));
    expect(html).toContain("Analyze Impact");
    expect(html).not.toContain("Calculate impact");
  });

  it("highlights only the first step and starts the line at one step", () => {
    const html = renderToStaticMarkup(createElement(HowItWorks));
    expect(count(html, ACTIVE_BADGE)).toBe(1);
    expect(html).toContain("scaleY(0.25)");
  });

  it("drives the pinned layout from CSS, never from the motion preference", () => {
    const normal = renderToStaticMarkup(createElement(HowItWorks));
    reducedState.value = true;
    const reduced = renderToStaticMarkup(createElement(HowItWorks));
    expect(gridClass(normal)).toBeDefined();
    expect(gridClass(normal)).toContain("motion-safe:lg:grid-cols-");
    expect(gridClass(normal)).toContain("motion-reduce:max-w-3xl");
    expect(gridClass(reduced)).toBe(gridClass(normal));
    expect(reduced).toContain("hidden motion-safe:lg:block");
  });
});

describe("reduced motion", () => {
  it("marks every step active and shows the full line in HowItWorks", () => {
    reducedState.value = true;
    const html = renderToStaticMarkup(createElement(HowItWorks));
    expect(count(html, ACTIVE_BADGE)).toBe(HOW_IT_WORKS_STEPS.length);
    expect(html).not.toContain("scaleY(0.25)");
  });

  it("keeps the same start state and final values in the primitives", () => {
    const normalReveal = renderToStaticMarkup(createElement(Reveal, null, "Text"));
    const normalNumber = renderToStaticMarkup(createElement(AnimatedNumber, { value: 625, srSuffix: "saplings" }));
    reducedState.value = true;
    expect(renderToStaticMarkup(createElement(Reveal, null, "Text"))).toBe(normalReveal);
    const reducedNumber = renderToStaticMarkup(createElement(AnimatedNumber, { value: 625, srSuffix: "saplings" }));
    expect(reducedNumber).toBe(normalNumber);
    expect(reducedNumber).toContain('<span class="sr-only">625 saplings</span>');
  });
});
