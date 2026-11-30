/**
 * PlantingGrid: dot grid picturing a planting requirement.
 * PRD §12 (initial planting requirement = target ÷ survival rate),
 * design.md §2.4 (illustration).
 *
 * One dot stands for several trees (plantingGridScale caps the dot count).
 * Green dots replace the trees removed; amber dots are the extra saplings
 * that cover expected losses. The grid is aria-hidden; the legend carries
 * the same numbers as text. Static by default; with `animated` the dots fill
 * in staggered rows once in view (PlantingDots, design.md §7). Used on Home
 * and on the /restoration screen.
 */

import { plantingGridScale } from "./planting-grid";
import { PlantingDots } from "./PlantingDots";

interface PlantingGridProps {
  /** Initial planting requirement (trees) */
  requirement: number;
  /** Restoration target (trees removed) */
  target: number;
  /** Expected survival rate, 0 to 1 */
  survivalRate: number;
  /** Heading level for the grid title */
  headingLevel?: "h2" | "h3";
  className?: string;
  /** Fill the dots in staggered rows when the grid scrolls into view */
  animated?: boolean;
}

const DOT_GRID =
  "mt-5 grid max-w-3xl grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(25,minmax(0,1fr))] sm:gap-2";

const fmt = (n: number) => n.toLocaleString("en-IN");

export function PlantingGrid({
  requirement,
  target,
  survivalRate,
  headingLevel = "h3",
  className = "",
  animated = false,
}: PlantingGridProps) {
  const { treesPerDot, totalDots, targetDots } = plantingGridScale(requirement, target);
  const extraTrees = Math.max(0, requirement - target);
  const Heading = headingLevel;

  return (
    <section className={`rounded-lg border border-charcoal/10 bg-white p-5 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Heading className="font-body text-base font-semibold text-charcoal">
          Scale of the planting requirement
        </Heading>
        <p className="metric-value text-xs text-charcoal/70">
          1 dot = {fmt(treesPerDot)} {treesPerDot === 1 ? "tree" : "trees"}
        </p>
      </div>
      {animated ? (
        <PlantingDots totalDots={totalDots} targetDots={targetDots} className={DOT_GRID} />
      ) : (
        <div aria-hidden="true" className={DOT_GRID}>
          {Array.from({ length: totalDots }, (_, i) => (
            <span
              key={i}
              className={`aspect-square rounded-full ${i < targetDots ? "bg-primary-light" : "bg-amber"}`}
            />
          ))}
        </div>
      )}
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal/80">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-primary-light" aria-hidden="true" />
          <span className="metric-value text-charcoal">{fmt(target)}</span> replace the trees removed
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-amber" aria-hidden="true" />
          <span className="metric-value text-charcoal">{fmt(extraTrees)}</span> extra to cover expected sapling losses (
          {Math.round(survivalRate * 100)}% survival)
        </li>
      </ul>
    </section>
  );
}
