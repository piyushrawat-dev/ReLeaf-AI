/**
 * CalculationMethod: the formula chain from biomass to planting requirement.
 * PRD §11.1-§11.5 (impact model), §12 (restoration model);
 * design.md §7 (Home), §6.5 (estimate labelling).
 *
 * Coefficients and the allometric citations are imported from
 * lib/calculations/constants.ts. The remaining source notes are written here
 * and mirror the comments in that file, so update both together.
 * Server Component. Motion (design.md §7): the h2 words rise in, the worked
 * example chain above the table draws step by step (MethodChain) and the
 * table rows stagger in. The restoration horizon sentence is static.
 */

import { RevealGroup, RevealItem, SplitText } from "@/components/motion";
import { MethodChain } from "@/components/home/MethodChain";

import {
  CARBON_FRACTION,
  CHAVE_2005_MOIST,
  CO2_PER_C,
  CROWN_DIAMETER_MODEL,
  DEFAULT_SURVIVAL_RATE,
  JENKINS_2003,
  KOMIYAMA_2005,
  RESTORATION_HORIZON_TEXT,
  SEQUESTRATION_FACTOR,
} from "@/lib/calculations/constants";

const ROWS = [
  {
    quantity: "Above-ground biomass",
    formula: "Allometric equation of trunk diameter, chosen by tree type",
    source: `${CHAVE_2005_MOIST.citation}; ${JENKINS_2003.citation}; ${KOMIYAMA_2005.citation}`,
  },
  {
    quantity: "Stored carbon",
    formula: `Biomass × ${CARBON_FRACTION}`,
    source: "IPCC 2006 Guidelines, Vol. 4, Table 4.3 default carbon fraction",
  },
  {
    quantity: "CO₂ equivalent",
    formula: `Carbon × 44/12 (${CO2_PER_C.toFixed(3)})`,
    source: "Molecular mass ratio of CO₂ to carbon",
  },
  {
    quantity: "Annual sequestration lost",
    formula: `Carbon × ${SEQUESTRATION_FACTOR} per year, converted to CO₂e`,
    source: "ReLeaf planning assumption; real rates vary with species, age and site",
  },
  {
    quantity: "Canopy area",
    formula: `Crown diameter = ${CROWN_DIAMETER_MODEL.intercept_m} m + ${CROWN_DIAMETER_MODEL.slope_m_per_cm} × diameter (cm); area = π × (crown diameter / 2)² per tree`,
    source: "ReLeaf planning assumption; approximate, no crown overlap correction",
  },
  {
    quantity: "Trees to plant",
    formula: `Trees removed ÷ ${DEFAULT_SURVIVAL_RATE.toFixed(2)} expected survival, rounded up`,
    source: "ReLeaf planning assumption based on the PRD example survival rate",
  },
];

export function CalculationMethod() {
  return (
    <section aria-labelledby="method-heading" className="border-b border-charcoal/10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl py-14 lg:py-20">
        <SplitText
          as="h2"
          id="method-heading"
          className="font-heading text-2xl text-primary sm:text-3xl"
          text="Calculation method"
        />
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal/80">
          Each figure is computed by a fixed formula from the inputs. The same
          inputs always give the same results. For the worked example:
        </p>

        <MethodChain />

        <div className="mt-8 overflow-hidden rounded-lg border border-charcoal/10 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="hidden bg-sand/60 text-charcoal md:table-header-group">
              <tr>
                <th scope="col" className="w-48 px-4 py-3 font-semibold">Quantity</th>
                <th scope="col" className="px-4 py-3 font-semibold">Formula</th>
                <th scope="col" className="w-80 px-4 py-3 font-semibold">Source</th>
              </tr>
            </thead>
            <RevealGroup as="tbody" stagger={0.06} className="divide-y divide-charcoal/10">
              {ROWS.map((row) => (
                <RevealItem as="tr" key={row.quantity} className="block px-4 py-3 md:table-row md:p-0">
                  <th scope="row" className="block font-semibold text-charcoal md:table-cell md:px-4 md:py-3 md:align-top">
                    {row.quantity}
                  </th>
                  <td className="mt-1 block text-charcoal md:mt-0 md:table-cell md:px-4 md:py-3 md:align-top">
                    <span className="block text-xs font-semibold text-charcoal/70 md:hidden">Formula</span>
                    {row.formula}
                  </td>
                  <td className="mt-1 block text-xs leading-relaxed text-charcoal/70 md:mt-0 md:table-cell md:px-4 md:py-3 md:align-top">
                    <span className="block font-semibold md:hidden">Source</span>
                    {row.source}
                  </td>
                </RevealItem>
              ))}
            </RevealGroup>
          </table>
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-charcoal/80">
          {RESTORATION_HORIZON_TEXT}
        </p>
      </div>
    </section>
  );
}
