/**
 * Planting grid scale: how many trees one rendered dot stands for.
 * PRD §12 (Restoration Model), design.md §2.4 (illustration) and §7
 * (performance: decorative visuals stay small).
 *
 * The planting grid on Home and on /restoration draws one dot per N trees so
 * the dot count never exceeds MAX_GRID_DOTS, however large the scenario is.
 * N is picked from a "nice" 1-2-5 sequence so the legend reads naturally
 * (1 dot = 5 trees, 1 dot = 50 trees). Pure function, no React.
 */

/** Upper bound on rendered dots, for performance. */
export const MAX_GRID_DOTS = 150;

export interface PlantingGridScale {
  /** Trees represented by one dot */
  treesPerDot: number;
  /** Dots for the whole planting requirement */
  totalDots: number;
  /** Dots that replace the trees removed (the restoration target) */
  targetDots: number;
}

/** Smallest value in the 1, 2, 5, 10, 20, 50, ... sequence that is >= n. */
function niceStep(n: number): number {
  let magnitude = 1;
  for (;;) {
    for (const m of [1, 2, 5]) {
      if (m * magnitude >= n) return m * magnitude;
    }
    magnitude *= 10;
  }
}

/**
 * Scale for a grid showing `requirement` trees to plant, of which `target`
 * replace the trees removed. Never returns more than `maxDots` dots.
 */
export function plantingGridScale(
  requirement: number,
  target: number,
  maxDots: number = MAX_GRID_DOTS,
): PlantingGridScale {
  const safeRequirement = Math.max(0, Math.ceil(requirement));
  const safeTarget = Math.min(Math.max(0, Math.ceil(target)), safeRequirement);
  if (safeRequirement === 0) return { treesPerDot: 1, totalDots: 0, targetDots: 0 };

  const treesPerDot = niceStep(safeRequirement / Math.max(1, maxDots));
  const totalDots = Math.ceil(safeRequirement / treesPerDot);
  const targetDots = Math.min(Math.ceil(safeTarget / treesPerDot), totalDots);
  return { treesPerDot, totalDots, targetDots };
}
