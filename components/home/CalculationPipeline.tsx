/**
 * CalculationPipeline: animated flow showing how the calculator gets from
 * tree inputs to impact metrics. PRD §11 (Calculation Model):
 * biomass -> carbon stock (× 0.47) -> CO₂e (× 44/12) -> annual
 * sequestration loss -> canopy loss. design.md §1: every value is labelled
 * as an example estimate; formulas use IBM Plex Mono.
 *
 * Five glowing nodes sit on an SVG connector that draws in (pathLength) when
 * the section scrolls into view; a light pulse then travels along it, from
 * input to output. Horizontal on xl screens, vertical below. Each node card
 * is a SpotlightCard with the formula and the example value counting up.
 * Values and factors come from EXAMPLE_RESULT (the real calculation engine).
 * Reduced motion: connector fully drawn, no travelling pulse, numbers final.
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import { Atom, CloudFog, TreeDeciduous, TrendingDown, Trees, type LucideIcon } from "lucide-react";
import { AnimatedNumber, ParticleField, RevealGroup, RevealItem, SpotlightCard } from "@/components/motion";
import { EXAMPLE_DESCRIPTION, EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { SectionHeading } from "./SectionHeading";
import { EASE_OUT, IN_VIEW, tx } from "./home-motion";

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

/**
 * Connector line with a travelling pulse. `axis` x spans the node centres of
 * a 5-column grid (10% to 90%); axis y runs down the node column.
 */
function Connector({ axis }: { axis: "x" | "y" }) {
  const reduced = useReducedMotion();
  const horizontal = axis === "x";
  return (
    <div
      aria-hidden="true"
      className={
        horizontal
          ? "pointer-events-none absolute left-[10%] right-[10%] top-7 hidden h-px xl:block"
          : "pointer-events-none absolute bottom-10 left-7 top-10 w-px xl:hidden"
      }
    >
      <svg
        viewBox={horizontal ? "0 0 100 2" : "0 0 2 100"}
        preserveAspectRatio="none"
        className={`absolute overflow-visible ${horizontal ? "inset-x-0 -top-px h-[3px] w-full" : "inset-y-0 -left-px h-full w-[3px]"}`}
        fill="none"
      >
        <path
          d={horizontal ? "M0 1H100" : "M1 0V100"}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2"
        />
        <motion.path
          d={horizontal ? "M0 1H100" : "M1 0V100"}
          stroke="#74C69D"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={IN_VIEW}
          transition={tx(reduced, { duration: 1.8, ease: EASE_OUT, delay: 0.3 })}
        />
      </svg>
      {/* Travelling pulse: the wrapper spans the line, so 0% to 100% of its own size covers it */}
      <motion.div
        className="absolute inset-0"
        initial={horizontal ? { x: "0%", opacity: 0 } : { y: "0%", opacity: 0 }}
        animate={
          reduced
            ? { opacity: 0 }
            : horizontal
              ? { x: ["0%", "100%"], opacity: [0, 1, 1, 0] }
              : { y: ["0%", "100%"], opacity: [0, 1, 1, 0] }
        }
        transition={reduced ? { duration: 0 } : { duration: 3.6, delay: 2, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" }}
      >
        <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-secondary-light shadow-[0_0_16px_6px_rgba(116,198,157,0.65)]" />
      </motion.div>
    </div>
  );
}

export function CalculationPipeline() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="pipeline-title"
      className="bg-aurora relative isolate overflow-hidden py-24 text-white md:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="aurora-blob animate-aurora-slow left-1/2 top-0 h-80 w-[50rem] -translate-x-1/2 bg-secondary/15" />
        <div className="bg-grain absolute inset-0" />
      </div>
      <ParticleField className="pointer-events-none absolute inset-0 -z-10" count={18} variant="firefly" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="pipeline-title"
          tone="dark"
          eyebrow="The calculation model"
          title="Every number comes from a formula you can read"
          highlightWords={[5, 6, 7, 8]}
          intro="The calculator, not the AI, produces the figures. Each step builds on the one before it and uses a documented constant, so results can be checked and questioned."
        />

        <div className="relative mt-16">
          <Connector axis="x" />
          <Connector axis="y" />

          <RevealGroup as="ol" stagger={0.18} className="relative grid gap-6 xl:grid-cols-5 xl:gap-4">
            {STAGES.map((stage, i) => {
              const Icon = stage.icon;
              return (
                <RevealItem
                  as="li"
                  key={stage.title}
                  className="grid grid-cols-[3.5rem_1fr] items-start gap-4 xl:flex xl:flex-col xl:items-center xl:gap-5"
                >
                  {/* Node on the connector */}
                  <span
                    aria-hidden="true"
                    className="relative flex h-14 w-14 items-center justify-center rounded-full border border-secondary/40 bg-forest-night text-secondary shadow-[0_0_30px_rgba(116,198,157,0.25)]"
                  >
                    <motion.span
                      className="absolute inset-0 rounded-full border border-secondary/50"
                      initial={{ scale: 1, opacity: 0 }}
                      animate={reduced ? { opacity: 0 } : { scale: [1, 1.5], opacity: [0.6, 0] }}
                      transition={
                        reduced ? { duration: 0 } : { duration: 2.4, delay: 2 + i * 0.7, repeat: Infinity, repeatDelay: 1.2 }
                      }
                    />
                    <Icon className="h-5 w-5" />
                    <span className="metric-value absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-[0.6rem] text-forest-deep">
                      {i + 1}
                    </span>
                  </span>

                  <SpotlightCard
                    tilt={4}
                    className="glass-dark h-full w-full rounded-2xl p-5"
                  >
                    <h3 className="text-base text-white">{stage.title}</h3>
                    <code className="mt-3 inline-block rounded-md border border-secondary/25 bg-forest-night/70 px-2 py-1 font-mono text-[0.7rem] text-secondary-light">
                      {stage.formula}
                    </code>
                    <p className="mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white/65">
                      Example estimate
                    </p>
                    <p className="text-2xl text-white">
                      <AnimatedNumber value={stage.value} decimals={1} className="metric-value" srSuffix={stage.unit} />{" "}
                      <span className="text-sm font-medium text-white/60" aria-hidden="true">
                        {stage.unit}
                      </span>
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-white/65">{stage.caption}</p>
                  </SpotlightCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>

        <p className="mx-auto mt-12 max-w-2xl text-center text-xs text-white/60">
          Illustrative example for {EXAMPLE_DESCRIPTION}, computed by the same
          calculator you use. Simplified model estimates, not field measurements.
        </p>
      </div>
    </section>
  );
}
