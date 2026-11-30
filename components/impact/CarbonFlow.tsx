/**
 * CarbonFlow: static conversion table Biomass -> Carbon stock -> CO₂e.
 * PRD §11.2-11.3, design.md §1 (numbers labelled "Estimated").
 *
 * A three-row table showing each quantity, the step applied to the previous
 * row and the resulting value in tonnes. All factors and values come from
 * the ImpactReport, so the table always matches the metric cards above it.
 * No animation; renders the final values on first paint.
 */

import type { ImpactReport } from "@/lib/types";

interface CarbonFlowProps {
  report: ImpactReport;
}

const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 1 });

export function CarbonFlow({ report }: CarbonFlowProps) {
  const rows = [
    { label: "Above-ground biomass", step: "Allometric equation", value: report.biomass.total_tonnes },
    { label: "Carbon stock", step: `Biomass × ${report.carbon.carbonFraction}`, value: report.carbon.total_tonnes },
    { label: "CO₂ equivalent", step: "Carbon × 44/12", value: report.co2e.total_tonnes },
  ];

  return (
    <section aria-labelledby="carbon-chain-title" className="rounded-lg border border-charcoal/10 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="carbon-chain-title" className="font-body text-base font-semibold text-charcoal">
          From biomass to CO₂ equivalent
        </h2>
        <span className="text-xs font-semibold text-amber-ink">Estimated</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-charcoal/10 text-xs text-charcoal/70">
              <th scope="col" className="py-2 pr-4 font-medium">Quantity</th>
              <th scope="col" className="py-2 pr-4 font-medium">Step</th>
              <th scope="col" className="py-2 text-right font-medium">Tonnes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-charcoal/10 last:border-b-0">
                <th scope="row" className="py-2.5 pr-4 font-medium text-charcoal">{row.label}</th>
                <td className="py-2.5 pr-4 font-mono text-xs text-charcoal/80">{row.step}</td>
                <td className="metric-value py-2.5 text-right text-charcoal">{fmt(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
        Carbon is taken as {Math.round(report.carbon.carbonFraction * 100)}% of dry biomass. Each tonne of
        carbon corresponds to about {fmt(44 / 12)} tonnes of CO₂, the ratio of their molecular weights (44/12).
      </p>
    </section>
  );
}
