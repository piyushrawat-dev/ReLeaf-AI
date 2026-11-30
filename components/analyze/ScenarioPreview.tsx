/**
 * ScenarioPreview: live side card on /analyze that mirrors the form.
 * PRD §17.3 Screen 1, design.md §4 Screen 1, §7 (Motion item 10).
 *
 * Purely descriptive: it restates what the user typed (location, area type,
 * tree type, count, age, diameter) and draws a small tree-glyph grid for
 * the count (one glyph per several trees, capped by plantingGridScale). It
 * never calculates biomass, carbon or any other result; those come only
 * from POST /api/analyze after "Analyze Impact" is pressed.
 *
 * Flat white card with a 1px border. The glyphs are aria-hidden and every
 * value is also rendered as text; there is no live region, so typing is not
 * announced. New glyphs fade and scale in when the count grows and fade out
 * when it shrinks; instant under reduced motion.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MapPin } from "lucide-react";
import type { InputFormValues } from "@/components/InputForm";
import { plantingGridScale } from "@/components/restoration/planting-grid";
import { EASE_OUT } from "@/components/motion/Reveal";
import { AREA_TYPE_LABELS, TREE_TYPE_LABELS } from "@/lib/validation/input-schema";
import type { AreaType, TreeType } from "@/lib/types";

/** Glyph cap for the preview grid (smaller than the restoration grid). */
export const MAX_PREVIEW_GLYPHS = 60;

/** Positive whole number from a raw field, or null when blank or invalid. */
export function previewCount(raw: string): number | null {
  const n = Number(raw.trim());
  if (raw.trim() === "" || !Number.isFinite(n) || n <= 0) return null;
  return Math.floor(n);
}

function TreeGlyph() {
  return (
    <svg viewBox="0 0 16 20" className="h-full w-full">
      <path d="M8 19v-5" stroke="#7A5A3F" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 1 2.5 10h3L2 15h12l-3.5-5h3Z" fill="currentColor" />
    </svg>
  );
}

export function ScenarioPreview({ values }: { values: InputFormValues }) {
  const reduced = useReducedMotion();
  const count = previewCount(values.treeCount);
  const age = previewCount(values.averageAge);
  const diameter = previewCount(values.averageDiameter);
  const grid = count ? plantingGridScale(count, count, MAX_PREVIEW_GLYPHS) : null;
  const location = [values.district.trim(), values.state].filter(Boolean).join(", ");
  const areaLabel = AREA_TYPE_LABELS[values.areaType as AreaType] ?? values.areaType;
  const treeLabel = TREE_TYPE_LABELS[values.treeType as TreeType] ?? values.treeType;

  const rows = [
    { label: "Area type", value: areaLabel },
    { label: "Tree type", value: treeLabel },
    { label: "Average age", value: age ? `${age.toLocaleString("en-IN")} years` : "Not set" },
    { label: "Average DBH", value: diameter ? `${diameter.toLocaleString("en-IN")} cm` : "Not set" },
  ];

  return (
    <section aria-labelledby="preview-title" className="rounded-lg border border-charcoal/12 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="preview-title" className="font-body text-base font-semibold text-charcoal">
          Scenario preview
        </h2>
        <span className="text-xs text-charcoal/70">Updates as you type</span>
      </div>

      <p className="mt-3 flex items-start gap-2 text-sm font-medium leading-snug text-primary">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className={location ? "" : "font-normal text-charcoal/70"}>{location || "Location not set yet"}</span>
      </p>

      <div className="mt-4 rounded-md border border-charcoal/10 bg-bg p-4">
        <p className="flex items-baseline gap-2">
          <span className="metric-value text-2xl text-charcoal">{count ? count.toLocaleString("en-IN") : "0"}</span>
          <span className="text-sm text-charcoal/75">trees proposed for removal</span>
        </p>
        <div
          aria-hidden="true"
          className="mt-3 grid min-h-[2.75rem] grid-cols-[repeat(12,minmax(0,1fr))] gap-1 text-primary-light"
        >
          <AnimatePresence initial={false}>
            {grid &&
              Array.from({ length: grid.totalDots }, (_, i) => (
                <motion.span
                  key={i}
                  className="aspect-[4/5]"
                  initial={reduced ? false : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.15 } }}
                  transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT, delay: Math.min(i, 30) * 0.008 }}
                >
                  <TreeGlyph />
                </motion.span>
              ))}
          </AnimatePresence>
        </div>
        <p className="mt-2 text-xs text-charcoal/70">
          {grid
            ? `1 tree icon = ${grid.treesPerDot.toLocaleString("en-IN")} ${grid.treesPerDot === 1 ? "tree" : "trees"}`
            : "Enter a tree count to see it here."}
        </p>
      </div>

      <dl className="mt-4 divide-y divide-charcoal/10 border-y border-charcoal/10 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-charcoal/75">{row.label}</dt>
            <dd className={`text-right font-medium ${row.value === "Not set" ? "font-normal text-charcoal/70" : "text-charcoal"}`}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-xs leading-relaxed text-charcoal/70">
        Preview only. Nothing is calculated until you press Analyze Impact.
      </p>
    </section>
  );
}
