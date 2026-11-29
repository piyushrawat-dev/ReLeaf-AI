/**
 * Hero: opening section of the Home page.
 * PRD §1-§3 (product summary), design.md §2 (forest palette, Fraunces).
 * Sits under the fixed transparent Home header, so it is dark and padded.
 * Copy enters with a short stagger; the illustration draws itself in.
 */

"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown, Sprout, Leaf } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { TreeIllustration } from "./TreeIllustration";

const { impact, restoration } = EXAMPLE_RESULT;

/** Floating chips around the illustration. Text is HTML, not SVG. Values come from the engine. */
const CHIPS = [
  {
    label: "Estimated CO₂e",
    value: `${impact.co2e.total_tonnes.toFixed(1)} t`,
    className: "left-0 top-[18%] sm:-left-4",
    delay: 2.2,
  },
  {
    label: "Planting estimate",
    value: `${restoration.initialPlantingRequirement.toLocaleString("en-IN")} trees`,
    className: "right-0 top-[48%] sm:-right-2",
    delay: 2.5,
  },
  {
    label: "Canopy (approx.)",
    value: `${impact.canopy.total_hectares.toFixed(1)} ha`,
    className: "bottom-[8%] left-[12%]",
    delay: 2.8,
  },
] as const;

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-title"
      className="bg-forest-gradient animate-gradient-drift relative isolate overflow-hidden pb-20 pt-28 text-white md:pb-28 md:pt-36"
    >
      {/* Decorative layers */}
      <div className="bg-grain absolute inset-0 -z-10" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="absolute -right-32 -top-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-secondary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 -left-24 -z-10 h-[24rem] w-[24rem] rounded-full bg-earth/10 blur-3xl"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <RevealGroup immediate stagger={0.12} delay={0.1} className="max-w-xl">
          <RevealItem>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-secondary-light">
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              Tree-removal impact and restoration planning
            </span>
          </RevealItem>

          <RevealItem>
            <h1
              id="hero-title"
              className="mt-6 text-4xl leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Measure the impact.{" "}
              <span className="text-leaf-gradient">Plan the restoration.</span>
            </h1>
          </RevealItem>

          <RevealItem>
            <p className="mt-6 text-lg leading-relaxed text-white/75">
              ReLeaf AI estimates what is lost when trees are cut down (stored
              carbon, CO₂ equivalent, future sequestration and canopy) and turns
              it into a restoration plan. AI then explains the numbers in plain
              language so you can make a better-informed decision.
            </p>
          </RevealItem>

          <RevealItem className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/analyze"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-6 py-3.5 font-semibold text-forest-deep shadow-glow transition-colors hover:bg-secondary-light focus-visible:outline-offset-4"
            >
              Start an analysis
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-offset-4"
            >
              How it works
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </RevealItem>

          <RevealItem>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
              {["Transparent formulas", "Restoration-first", "Not a formal EIA"].map(
                (item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <Leaf className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </RevealItem>
        </RevealGroup>

        {/* Illustration + floating example chips */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
          <TreeIllustration className="h-auto w-full" />
          {CHIPS.map((chip) => (
            <motion.div
              key={chip.label}
              className={`absolute ${chip.className}`}
              initial={reduced ? false : { opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: chip.delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <div
                className="animate-float-slow rounded-xl border border-white/15 bg-forest-night/70 px-3.5 py-2 shadow-lift backdrop-blur-md"
                style={{ animationDelay: `${chip.delay}s` }}
              >
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-white/55">
                  {chip.label}
                </p>
                <p className="metric-value text-base text-secondary-light">
                  {chip.value}
                </p>
              </div>
            </motion.div>
          ))}
          <p className="mt-2 text-center text-xs text-white/70">
            Illustrative example for {impact.treeCount.toLocaleString("en-IN")} trees, computed by the calculator. All values are estimates.
          </p>
        </div>
      </div>
    </section>
  );
}
