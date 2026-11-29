/**
 * CarbonFlow: animated flow diagram Biomass -> Carbon stock -> CO₂e.
 * PRD §11.2-11.3, design.md §1 (numbers labelled "Estimated"), §7 (motion).
 *
 * Three nodes, each with a column that grows to the node's share of the
 * largest value, joined by connectors whose dashes stream left to right
 * (top to bottom on mobile) with the conversion factor on a chip. The
 * columns and connectors are aria-hidden; every value and factor is also
 * rendered as text inside the nodes, so the figure has a full text
 * equivalent. Static under prefers-reduced-motion (CSS streams stop through
 * the global reduced-motion block; columns render at full height).
 */

"use client";

import { Fragment } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedNumber } from "@/components/motion";
import type { ImpactReport } from "@/lib/types";

interface CarbonFlowProps {
  report: ImpactReport;
}

function Connector({ factor }: { factor: string }) {
  return (
    <div aria-hidden="true" className="flex flex-col items-center justify-center gap-1.5 py-1 md:py-0">
      <span className="metric-value rounded-full border border-secondary/40 bg-mist px-2.5 py-1 text-xs text-primary-light">
        {factor}
      </span>
      <svg viewBox="0 0 64 16" className="h-4 w-16 rotate-90 md:rotate-0" fill="none">
        <path d="M2 8h54" stroke="var(--color-secondary)" strokeWidth="2" strokeLinecap="round" className="flow-stream" />
        <path d="M54 3l6 5-6 5" stroke="var(--color-primary-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function CarbonFlow({ report }: CarbonFlowProps) {
  const prefersReducedMotion = useReducedMotion();

  const nodes = [
    {
      label: "Biomass",
      note: "Dry above-ground wood",
      value: report.biomass.total_tonnes,
      factor: null,
      bar: "from-earth/60 to-earth",
    },
    {
      label: "Carbon stock",
      note: `Biomass × ${report.carbon.carbonFraction}`,
      value: report.carbon.total_tonnes,
      factor: `× ${report.carbon.carbonFraction}`,
      bar: "from-primary-light/70 to-primary-light",
    },
    {
      label: "CO₂ equivalent",
      note: "Carbon × 44/12",
      value: report.co2e.total_tonnes,
      factor: "× 44/12",
      bar: "from-secondary to-primary-light",
    },
  ];
  const max = Math.max(...nodes.map((n) => n.value), 1);

  return (
    <figure className="relative overflow-hidden rounded-3xl border border-earth/15 bg-white/90 p-5 shadow-soft backdrop-blur-sm sm:p-7">
      <div aria-hidden="true" className="bg-dot-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <figcaption className="relative mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-heading text-xl font-semibold text-primary">From wood to carbon dioxide</span>
        <span className="text-xs font-semibold text-amber-ink">Estimated · tonnes</span>
      </figcaption>

      <div className="relative grid gap-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:gap-3">
        {nodes.map((node, i) => (
          <Fragment key={node.label}>
            {node.factor && <Connector factor={node.factor} />}
            <div className="flex items-end gap-4 rounded-2xl border border-earth/10 bg-white p-4 shadow-soft md:flex-col md:items-stretch">
              {/* Column: height = share of the largest value */}
              <div aria-hidden="true" className="flex h-24 w-10 shrink-0 items-end rounded-xl bg-primary/[0.05] p-1 md:h-36 md:w-full">
                <motion.div
                  data-noscript-reveal=""
                  className={`w-full origin-bottom rounded-lg bg-linear-to-t ${node.bar}`}
                  style={{ height: `${Math.max(6, (node.value / max) * 100)}%` }}
                  initial={{ scaleY: 0 }}
                  {...(prefersReducedMotion
                    ? { animate: { scaleY: 1 }, transition: { duration: 0 } }
                    : {
                        whileInView: { scaleY: 1 },
                        viewport: { once: true, margin: "0px 0px -10% 0px" },
                        transition: { duration: 1.1, delay: 0.2 + i * 0.35, ease: [0.16, 1, 0.3, 1] },
                      })}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-charcoal/75">{node.label}</p>
                <p className="mt-0.5 flex items-baseline gap-1.5">
                  <AnimatedNumber value={node.value} decimals={1} srSuffix="tonnes" className="metric-value text-2xl text-charcoal" />
                  <span className="text-xs text-charcoal/65" aria-hidden="true">t</span>
                </p>
                <p className="font-mono text-[0.7rem] text-primary-light">{node.note}</p>
              </div>
            </div>
          </Fragment>
        ))}
      </div>

      <p className="relative mt-6 text-xs leading-relaxed text-charcoal/65">
        Carbon is roughly 47% of dry biomass. Each tonne of carbon, once released, corresponds to about
        3.67 tonnes of CO₂ (the ratio of molecular weights, 44/12).
      </p>
    </figure>
  );
}
