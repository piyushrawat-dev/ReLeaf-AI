/**
 * CarbonFlow: animated bar chart of Biomass -> Carbon stock -> CO₂e.
 * PRD §11.2-11.3, design.md §1 (numbers labelled "Estimated").
 *
 * Bars grow from the left once in view. Bar graphics are aria-hidden; every
 * value and conversion factor is also rendered as text, so the figure has a
 * full text equivalent. Static under prefers-reduced-motion.
 */

"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ImpactReport } from "@/lib/types";

interface CarbonFlowProps {
  report: ImpactReport;
}

export function CarbonFlow({ report }: CarbonFlowProps) {
  const prefersReducedMotion = useReducedMotion();
  const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 1 });

  const rows = [
    { label: "Biomass", value: report.biomass.total_tonnes, factor: null, bar: "bg-earth/70" },
    { label: "Carbon stock", value: report.carbon.total_tonnes, factor: `× ${report.carbon.carbonFraction}`, bar: "bg-primary-light" },
    { label: "CO₂ equivalent", value: report.co2e.total_tonnes, factor: "× 44/12", bar: "bg-linear-to-r from-secondary to-primary-light" },
  ];
  const max = Math.max(...rows.map((r) => r.value));

  return (
    <figure className="rounded-2xl border border-earth/15 bg-white/85 p-5 shadow-soft backdrop-blur-sm sm:p-6">
      <figcaption className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-heading text-lg font-semibold text-primary">From wood to carbon dioxide</span>
        <span className="text-xs font-semibold text-amber-ink">Estimated · tonnes</span>
      </figcaption>

      <ol className="space-y-4">
        {rows.map((row, i) => (
          <li key={row.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_5rem]">
            <span className="text-sm text-charcoal/70">
              {row.label}
              {row.factor && <span className="block font-mono text-[0.7rem] text-primary-light">{row.factor}</span>}
            </span>
            <div className="h-3 overflow-hidden rounded-full bg-primary/[0.06]" aria-hidden="true">
              <motion.div
                className={`h-full origin-left rounded-full ${row.bar}`}
                style={{ width: `${(row.value / max) * 100}%` }}
                data-noscript-reveal=""
                initial={{ scaleX: 0 }}
                {...(prefersReducedMotion
                  ? { animate: { scaleX: 1 }, transition: { duration: 0 } }
                  : {
                      whileInView: { scaleX: 1 },
                      viewport: { once: true, margin: "0px 0px -10% 0px" },
                      transition: { duration: 1.1, delay: 0.2 + i * 0.25, ease: [0.16, 1, 0.3, 1] },
                    })}
              />
            </div>
            <span className="metric-value col-start-2 text-sm text-charcoal sm:col-start-auto sm:text-right">
              {fmt(row.value)} t
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-5 text-xs leading-relaxed text-charcoal/65">
        Carbon is roughly 47% of dry biomass. Each tonne of carbon, once released, corresponds to about
        3.67 tonnes of CO₂ (the ratio of molecular weights, 44/12).
      </p>
    </figure>
  );
}
