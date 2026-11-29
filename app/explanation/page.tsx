/**
 * Screen 4 — AI Explanation
 * PRD §17.3 Screen 4, design.md §4 Screen 4
 * 
 * Shows AI-generated explanation. Visually distinct from Screens 2-3.
 * Uses placeholder data — real AI connection in Stage 5.
 */

import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import Link from "next/link";
import { PLACEHOLDER_EXPLANATION } from "@/lib/data/placeholder";

export default function ExplanationPage() {
  return (
    <main className="flex-1 px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading text-primary mb-2">
            What This Means
          </h1>
          <p className="text-charcoal/60">
            AI-generated interpretation of your calculated results
          </p>
        </div>

        {/* AI Explanation Panel */}
        <AIExplanationPanel
          explanation={PLACEHOLDER_EXPLANATION}
          isLoading={false}
        />

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <Link
            href="/restoration"
            className="inline-flex items-center gap-2 text-primary hover:text-primary-light transition-colors text-sm font-medium"
          >
            <span aria-hidden="true">←</span>
            Back to Restoration Plan
          </Link>
          <Link
            href="/responsible-ai"
            className="inline-flex items-center gap-2 text-primary hover:text-primary-light transition-colors text-sm font-medium"
          >
            Responsible AI
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
