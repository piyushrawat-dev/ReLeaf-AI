/**
 * WorkedExample: one fixed scenario with its calculated figures.
 * PRD §11 (Calculation Model), §12 (Restoration Model), §12.4 and
 * design.md §6.5 (equivalence disclaimer, static and always visible).
 *
 * Every value comes from EXAMPLE_RESULT, which the same deterministic engine
 * as /api/analyze computes from EXAMPLE_INPUT. Nothing is typed by hand.
 * Server Component: numbers render at their final value, no motion.
 */

import { EXAMPLE_DESCRIPTION, EXAMPLE_RESULT } from "@/lib/data/example-scenario";

function format(value: number, maxDecimals: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: maxDecimals });
}

export function WorkedExample() {
  const { impact, restoration } = EXAMPLE_RESULT;
  const survivalPercent = Math.round(restoration.survivalRate * 100);

  const rows = [
    { label: "Stored carbon", value: format(impact.carbon.total_tonnes, 1), unit: "t C" },
    { label: "CO₂ equivalent", value: format(impact.co2e.total_tonnes, 1), unit: "t CO₂e" },
    {
      label: "Annual sequestration lost",
      value: format(impact.sequestration.annualLossCO2e_tonnes, 1),
      unit: "t CO₂e per year",
    },
    { label: "Canopy area lost (approx.)", value: format(impact.canopy.total_hectares, 2), unit: "ha" },
  ];

  return (
    <section
      aria-labelledby="worked-example-heading"
      className="rounded-lg border border-charcoal/10 bg-white p-6"
    >
      <h2 id="worked-example-heading" className="font-heading text-xl text-primary">
        Worked example
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
        {EXAMPLE_DESCRIPTION}.
      </p>

      <dl className="mt-5 divide-y divide-charcoal/10 border-y border-charcoal/10">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-sm text-charcoal/80">{row.label}</dt>
            <dd className="shrink-0 whitespace-nowrap text-right">
              <span className="metric-value text-base text-charcoal">{row.value}</span>{" "}
              <span className="text-xs text-charcoal/70">{row.unit}</span>
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-sm text-charcoal/80">
            Trees to plant
            <span className="block text-xs text-charcoal/70">
              At {survivalPercent}% expected survival ({restoration.derivation})
            </span>
          </dt>
          <dd className="shrink-0 whitespace-nowrap text-right">
            <span className="metric-value text-base font-semibold text-primary">
              {restoration.initialPlantingRequirement.toLocaleString("en-IN")}
            </span>{" "}
            <span className="text-xs text-charcoal/70">saplings</span>
          </dd>
        </div>
      </dl>

      <p className="mt-4 rounded-md border border-amber/40 bg-amber-bg px-3 py-2.5 text-sm leading-relaxed text-amber-ink">
        This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed.
      </p>
      <p className="mt-3 text-xs text-charcoal/70">
        Illustrative example computed by the calculator. All values are estimates.
      </p>
    </section>
  );
}
