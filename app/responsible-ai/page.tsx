/**
 * Screen 5 — Responsible AI
 * PRD §21, design.md §4 Screen 5
 * 
 * Static/mostly-static informational screen.
 * Content sourced directly from PRD §21.
 */

import { ResponsibleAISection } from "@/components/ResponsibleAISection";
import Link from "next/link";

export default function ResponsibleAIPage() {
  return (
    <main className="flex-1 px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading text-primary mb-2">
            Responsible AI in ReLeaf AI
          </h1>
          <p className="text-charcoal/60">
            How we approach transparency, fairness, and ethical AI use
          </p>
        </div>

        {/* Content */}
        <ResponsibleAISection />

        {/* Navigation */}
        <div className="flex justify-start mt-8">
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 text-primary hover:text-primary-light transition-colors text-sm font-medium"
          >
            <span aria-hidden="true">←</span>
            Start New Analysis
          </Link>
        </div>
      </div>
    </main>
  );
}
