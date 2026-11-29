/**
 * ScenarioPreview: live side card on /analyze that mirrors the form.
 * PRD §17.3 Screen 1, design.md §4 Screen 1, §7 (motion).
 *
 * Purely descriptive: it restates what the user typed (location, area type,
 * tree type, count, age, diameter) and draws a small tree grid for the count
 * (one glyph per several trees, capped by plantingGridScale). It never
 * calculates biomass, carbon or any other result; those come only from
 * POST /api/analyze after "Analyze Impact" is pressed.
 *
 * The tree glyphs are aria-hidden; every value is also rendered as text.
 * New glyphs pop in when the count grows; static under reduced motion.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MapPin, Eye } from "lucide-react";
import type { InputFormValues } from "@/components/InputForm";
import { plantingGridScale } from "@/components/restoration/planting-grid";
import { AREA_TYPE_LABELS, TREE_TYPE_LABELS } from "@/lib/validation/input-schema";
import type { AreaType, TreeType } from "@/lib/types";

/** Glyph cap for the preview grid (smaller than the restoration grid). */
const MAX_PREVIEW_GLYPHS = 60;

/** Positive whole number from a raw field, or null when blank or invalid. */
export function previewCount(raw: string): number | null {
  const n = Number(raw.trim());
  if (raw.trim() === "" || !Number.isFinite(n) || n <= 0) return null;
  return Math.floor(n);
}

function TreeGlyph() {
  return (
    <svg viewBox="0 0 16 20" className="h-full w-full">
      <path d="M8 19v-5" stroke="#B08968" strokeWidth="1.6" strokeLinecap="round" />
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
    <section aria-labelledby="preview-title" className="glass-light relative overflow-hidden rounded-3xl p-5 shadow-lift sm:p-6">
      <div aria-hidden="true" className="aurora-blob animate-aurora -right-16 -top-16 h-40 w-40 bg-secondary-light/70" />
      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <h2 id="preview-title" className="font-body text-sm font-semibold uppercase tracking-[0.14em] text-primary-light">
            Scenario preview
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[0.7rem] font-medium text-charcoal/65">
            <Eye className="h-3 w-3" aria-hidden="true" />
            Live
          </span>
        </div>

        <p className="mt-4 flex items-start gap-2 font-heading text-lg leading-snug text-primary">
          <MapPin className="mt-1 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
          <span className={location ? "" : "text-charcoal/50"}>{location || "Location not set yet"}</span>
        </p>

        {/* Tree count visual */}
        <div className="mt-5 rounded-2xl border border-earth/10 bg-white/80 p-4">
          <p className="flex items-baseline gap-2">
            <span className="metric-value text-3xl text-charcoal">{count ? count.toLocaleString("en-IN") : "0"}</span>
            <span className="text-sm text-charcoal/65">trees proposed for removal</span>
          </p>
          <div aria-hidden="true" className="mt-3 grid min-h-[3.25rem] grid-cols-[repeat(12,minmax(0,1fr))] gap-1 text-primary-light">
            <AnimatePresence initial={false}>
              {grid &&
                Array.from({ length: grid.totalDots }, (_, i) => (
                  <motion.span
                    key={i}
                    className="aspect-[4/5]"
                    initial={reduced ? false : { opacity: 0, scale: 0, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0 }}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 22, delay: Math.min(i, 30) * 0.008 }}
                  >
                    <TreeGlyph />
                  </motion.span>
                ))}
            </AnimatePresence>
          </div>
          <p className="mt-2 text-xs text-charcoal/65">
            {grid
              ? `1 tree icon = ${grid.treesPerDot.toLocaleString("en-IN")} ${grid.treesPerDot === 1 ? "tree" : "trees"}`
              : "Enter a tree count to see it here."}
          </p>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2">
          {rows.map((row) => (
            <div key={row.label} className="rounded-xl bg-white/70 px-3 py-2.5">
              <dt className="text-[0.7rem] font-medium uppercase tracking-wider text-charcoal/60">{row.label}</dt>
              <dd className={`mt-0.5 text-sm font-medium ${row.value === "Not set" ? "text-charcoal/50" : "text-charcoal"}`}>
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-charcoal/65">
          Preview only. Nothing is calculated until you press Analyze Impact.
        </p>
      </div>
    </section>
  );
}
