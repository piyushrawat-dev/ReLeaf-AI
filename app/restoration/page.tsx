/**
 * Screen 3 — Restoration Plan
 * PRD §17.3 Screen 3, design.md §4 Screen 3
 * 
 * Shows restoration target, survival adjustment, planting requirement.
 * Uses placeholder data — real data connection in Stage 4.
 */

import { RestorationSummaryCard } from "@/components/RestorationSummaryCard";
import Link from "next/link";
import type { RestorationReport } from "@/lib/types";

// Placeholder data for UI development
const PLACEHOLDER_REPORT: RestorationReport = {
  restorationTarget: 500,
  survivalRate: 0.8,
  initialPlantingRequirement: 625,
  restorationHorizon:
    "A multi-year restoration and monitoring period of approximately 5–10 years may be required; actual recovery depends on species, site conditions, survival, growth, and ecosystem characteristics.",
  derivation: "500 ÷ 0.80 = 625",
};

const PLACEHOLDER_CONSIDERATIONS = [
  "Urban context — consider water availability and maintenance access for planted saplings.",
  "Consider locally appropriate and native species for long-term ecosystem compatibility.",
  "Monitor planted trees for the first 2–3 years to ensure survival targets are met.",
];

export default function RestorationPage() {
  return (
    <main className="flex-1 px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading text-primary mb-2">
            Restoration Plan
          </h1>
          <p className="text-charcoal/60">
            Preliminary restoration planting scenario
          </p>
        </div>

        {/* Restoration Summary */}
        <RestorationSummaryCard
          report={PLACEHOLDER_REPORT}
          locationConsiderations={PLACEHOLDER_CONSIDERATIONS}
        />

        {/* Navigation CTAs */}
        <div className="flex justify-between items-center mt-8">
          <Link
            href="/impact"
            className="inline-flex items-center gap-2 text-primary hover:text-primary-light transition-colors text-sm font-medium"
          >
            <span aria-hidden="true">←</span>
            Back to Impact
          </Link>
          <Link
            href="/explanation"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-light transition-colors shadow-sm hover:shadow-md"
          >
            View AI Explanation
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
