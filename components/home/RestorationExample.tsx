/**
 * RestorationExample: how the worked example turns trees removed into
 * saplings to plant.
 * PRD §12 (Restoration Model), §12.4 and design.md §6.5 (equivalence
 * disclaimer), §7 (Motion item 6: animated equation and filling grid).
 *
 * Server Component. The h2 words rise in, the equation terms appear in
 * sequence and the result counts up (PlantingEquation), and the planting
 * grid fills in staggered rows (PlantingGrid animated). Every number comes
 * from EXAMPLE_INPUT, EXAMPLE_RESULT and DEFAULT_SURVIVAL_RATE. The amber
 * equivalence disclaimer is static, outside every motion wrapper.
 */

import { Reveal, SplitText } from "@/components/motion";
import { PlantingEquation } from "@/components/restoration/PlantingEquation";
import { PlantingGrid } from "@/components/restoration/PlantingGrid";
import { DEFAULT_SURVIVAL_RATE } from "@/lib/calculations/constants";
import { EXAMPLE_INPUT, EXAMPLE_RESULT } from "@/lib/data/example-scenario";

export function RestorationExample() {
  const { restoration } = EXAMPLE_RESULT;
  const survivalPercent = Math.round(DEFAULT_SURVIVAL_RATE * 100);
  const extra = restoration.initialPlantingRequirement - EXAMPLE_INPUT.treeCount;

  return (
    <section aria-labelledby="restoration-example-heading" className="border-b border-charcoal/10 bg-white px-4 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:py-20">
        <div className="min-w-0">
          <SplitText
            as="h2"
            id="restoration-example-heading"
            className="font-heading text-2xl text-primary sm:text-3xl"
            text="From trees removed to saplings planted"
          />
          <Reveal>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-charcoal/80">
              Not every sapling survives. With {survivalPercent}% expected survival,
              replacing the {EXAMPLE_INPUT.treeCount.toLocaleString("en-IN")} trees in
              the worked example means planting{" "}
              {restoration.initialPlantingRequirement.toLocaleString("en-IN")}, which
              includes {extra.toLocaleString("en-IN")} extra saplings to cover
              expected losses.
            </p>
          </Reveal>
          <PlantingEquation
            className="mt-8"
            target={EXAMPLE_INPUT.treeCount}
            survivalRate={DEFAULT_SURVIVAL_RATE}
            requirement={restoration.initialPlantingRequirement}
          />
          <p className="mt-6 max-w-xl rounded-md border border-amber/40 bg-amber-bg px-3 py-2.5 text-sm leading-relaxed text-amber-ink">
            This planting number is a planning estimate. It does not mean these trees are immediately ecologically equivalent to the mature trees removed.
          </p>
        </div>
        <PlantingGrid
          animated
          className="min-w-0"
          requirement={restoration.initialPlantingRequirement}
          target={restoration.restorationTarget}
          survivalRate={restoration.survivalRate}
        />
      </div>
    </section>
  );
}
