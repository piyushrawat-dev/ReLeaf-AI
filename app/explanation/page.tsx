/**
 * Screen 4 — AI Explanation
 * PRD §17.3 Screen 4, design.md §4 Screen 4
 * 
 * Shows AI-generated explanation. Visually distinct from Screens 2-3.
 * Uses placeholder data — real AI connection in Stage 5.
 */

import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import Link from "next/link";
import type { AIExplanation } from "@/lib/types";

// Placeholder AI explanation for UI development
const PLACEHOLDER_EXPLANATION: AIExplanation = {
  impact_summary: {
    headline: "Significant Carbon and Ecosystem Impact",
    explanation:
      "The removal of 500 trees with an average age of 25 years represents a substantial loss of stored carbon and ongoing carbon sequestration capacity. These mature trees have accumulated significant biomass over decades, and their removal would release an estimated 901 tonnes of CO₂ equivalent into the atmosphere. Beyond carbon, the canopy loss affects local temperature regulation, water cycling, and habitat availability.",
    key_impacts: [
      "Estimated loss of 245.8 tonnes of stored carbon, equivalent to approximately 901 tonnes of CO₂.",
      "Annual carbon sequestration capacity reduced by an estimated 8.2 tonnes CO₂ per year.",
      "Canopy cover reduction of approximately 2.5 hectares, affecting local microclimate and habitat.",
      "Potential impacts on soil stability, water retention, and local biodiversity.",
    ],
  },
  restoration_summary: {
    target: 500,
    survival_assumption: 0.8,
    initial_planting_requirement: 625,
    horizon: "5–10 years with monitoring",
  },
  recommendations: [
    "Consider phased removal to minimize immediate ecological disruption.",
    "Prioritize locally native and climate-appropriate species for restoration plantings.",
    "Establish a monitoring program for the first 3–5 years to track survival rates and adjust planting as needed.",
    "Engage local forestry experts for species selection and site preparation.",
    "Consider supplementary restoration measures such as soil remediation and water management.",
  ],
  assumptions: [
    "Biomass estimates use simplified allometric equations that may not capture species-specific variation.",
    "Carbon fraction of 0.47 is a general estimate from IPCC guidelines.",
    "Survival rate of 80% is a planning assumption — actual rates vary with species, site, and maintenance.",
    "Sequestration calculations assume average growth rates for the specified tree category.",
  ],
  limitations: [
    "This is a simplified model estimate, not a professional Environmental Impact Assessment.",
    "Species-level ecological impacts are not modeled in this version.",
    "Local soil, water, and biodiversity impacts require site-specific ecological assessment.",
    "Climate projections and future environmental conditions are not incorporated.",
  ],
};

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
