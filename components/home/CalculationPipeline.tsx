/**
 * CalculationPipeline: animated chain showing how the calculator gets from
 * tree inputs to impact metrics. PRD §11 (Calculation Model):
 * biomass -> carbon stock (× 0.47) -> CO₂e (× 44/12) -> annual
 * sequestration loss -> canopy loss. design.md §1: every value is labelled
 * as an example estimate; formulas use IBM Plex Mono. Values and factors
 * come from EXAMPLE_RESULT, computed by the real calculation engine.
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import { TreeDeciduous, Atom, CloudFog, TrendingDown, Trees, type LucideIcon } from "lucide-react";
import { AnimatedNumber, RevealGroup, RevealItem } from "@/components/motion";
import { EXAMPLE_DESCRIPTION, EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { SectionHeading } from "./SectionHeading";

interface Stage {
  icon: LucideIcon;
  title: string;
  formula: string;
  value: number;
  unit: string;
  caption: string;
}

const { impact } = EXAMPLE_RESULT;

const STAGES: Stage[] = [
  {
    icon: TreeDeciduous,
    title: "Biomass",
    formula: "f(diameter, age, type)",
    value: impact.biomass.total_tonnes,
    unit: "t",
    caption: "Allometric equations estimate how much living wood the trees hold.",
  },
  {
    icon: Atom,
    title: "Carbon stock",
    formula: `biomass × ${impact.carbon.carbonFraction}`,
    value: impact.carbon.total_tonnes,
    unit: "t C",
    caption: "Roughly half of dry wood is carbon, using a documented carbon fraction.",
  },
  {
    icon: CloudFog,
    title: "CO₂ equivalent",
    formula: "carbon × 44/12",
    value: impact.co2e.total_tonnes,
    unit: "t CO₂e",
    caption: "Converts stored carbon into the CO₂ it represents in the atmosphere.",
  },
  {
    icon: TrendingDown,
    title: "Sequestration loss",
    formula: `carbon × ${impact.sequestration.sequestrationFactor} × 44/12`,
    value: impact.sequestration.annualLossCO2e_tonnes,
    unit: "t CO₂e / yr",
    caption: "The carbon these trees would have kept absorbing every year.",
  },
  {
    icon: Trees,
    title: "Canopy loss",
    formula: "count × crown area",
    value: impact.canopy.total_hectares,
    unit: "ha",
    caption: "Approximate shade cover lost. Shown as a low-confidence estimate.",
  },
];

function Connector({ index }: { index: number }) {
  const reduced = useReducedMotion();
  return (
    <svg
      viewBox="0 0 40 12"
      className="h-3 w-10 shrink-0 rotate-90 text-secondary xl:rotate-0"
      aria-hidden="true"
      fill="none"
    >
      <motion.path
        d="M1 6h34m-5-4 5 4-5 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ delay: 0.3 + index * 0.18, duration: 0.6 }}
      />
    </svg>
  );
}

export function CalculationPipeline() {
  return (
    <section
      aria-labelledby="pipeline-title"
      className="relative isolate overflow-hidden bg-forest-deep py-20 text-white md:py-28"
    >
      <div className="bg-grain absolute inset-0 -z-10" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 -z-10 h-72 w-[60rem] -translate-x-1/2 rounded-full bg-secondary/10 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="pipeline-title"
          tone="dark"
          eyebrow="The calculation model"
          title="Every number comes from a formula you can read"
          intro="The calculator, not the AI, produces the figures. Each step builds on the one before it, and each uses a documented constant, so results can be checked and questioned."
        />

        <RevealGroup
          as="ol"
          stagger={0.18}
          className="mt-14 flex flex-col items-center gap-3 xl:flex-row xl:items-stretch"
        >
          {STAGES.map((stage, i) => {
            const Icon = stage.icon;
            return (
              <RevealItem
                as="li"
                key={stage.title}
                className="flex w-full max-w-sm flex-col items-center gap-3 xl:max-w-none xl:flex-1 xl:flex-row"
              >
                <div className="flex h-full w-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition-colors hover:border-secondary/40 hover:bg-white/[0.07]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/15 text-secondary" aria-hidden="true">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="text-base text-white">{stage.title}</h3>
                  </div>
                  <code className="mt-4 inline-block self-start rounded-md border border-secondary/20 bg-forest-night/60 px-2 py-1 font-mono text-[0.7rem] text-secondary-light">
                    {stage.formula}
                  </code>
                  <p className="mt-4 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-white/70">
                    Example estimate
                  </p>
                  <p className="text-2xl text-white">
                    <AnimatedNumber
                      value={stage.value}
                      decimals={1}
                      className="metric-value"
                      srSuffix={stage.unit}
                    />{" "}
                    <span className="text-sm font-medium text-white/55" aria-hidden="true">
                      {stage.unit}
                    </span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-white/60">{stage.caption}</p>
                </div>
                {i < STAGES.length - 1 && <Connector index={i} />}
              </RevealItem>
            );
          })}
        </RevealGroup>

        <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-white/50">
          Illustrative example for {EXAMPLE_DESCRIPTION}, computed by the same
          calculator you use. Simplified model estimates, not field measurements.
        </p>
      </div>
    </section>
  );
}
