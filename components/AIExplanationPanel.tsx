/**
 * AIExplanationPanel — Screen 4 component
 * design.md §5: Renders structured JSON from PRD §16 schema; has loading/error states
 * 
 * Design requirements:
 * - Visually different from Screens 2-3 (tinted background, "AI-generated" badge)
 * - Loading: skeleton with "Generating explanation..."
 * - Error: "Explanation temporarily unavailable — calculated results above are unaffected."
 * - Must never block numeric dashboard
 */

import { Bot, Lightbulb, AlertCircle, Loader2 } from "lucide-react";
import type { AIExplanation } from "@/lib/types";

interface AIExplanationPanelProps {
  /** AI explanation data, null if not yet loaded */
  explanation: AIExplanation | null;
  /** Whether the AI call is in progress */
  isLoading: boolean;
  /** Error message if AI call failed */
  error?: string;
}

export function AIExplanationPanel({
  explanation,
  isLoading,
  error,
}: AIExplanationPanelProps) {
  // ── Loading State ──
  if (isLoading) {
    return (
      <div className="bg-secondary/5 rounded-2xl border border-secondary/20 p-8">
        <div className="flex items-center gap-3 mb-6">
          <Loader2 className="w-5 h-5 text-secondary animate-spin" />
          <span className="text-sm font-medium text-charcoal/60">
            Generating explanation...
          </span>
        </div>
        {/* Skeleton loader */}
        <div className="space-y-4 animate-pulse">
          <div className="h-6 bg-secondary/10 rounded w-3/4" />
          <div className="h-4 bg-secondary/10 rounded w-full" />
          <div className="h-4 bg-secondary/10 rounded w-5/6" />
          <div className="h-4 bg-secondary/10 rounded w-2/3" />
          <div className="mt-6 h-4 bg-secondary/10 rounded w-1/2" />
          <div className="h-4 bg-secondary/10 rounded w-full" />
          <div className="h-4 bg-secondary/10 rounded w-4/5" />
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error || (!explanation && !isLoading)) {
    return (
      <div className="bg-amber-bg/50 rounded-2xl border border-amber/20 p-8">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-charcoal mb-1">
              Explanation temporarily unavailable
            </p>
            <p className="text-sm text-charcoal/60">
              Your calculated results above are unaffected. The AI explanation
              service may be temporarily unavailable.
            </p>
            {error && (
              <p className="text-xs text-charcoal/40 mt-2 font-mono">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!explanation) return null;

  // ── Success State ──
  return (
    <div className="space-y-6">
      {/* AI-generated badge — design.md: visually distinguish from calc data */}
      <div className="bg-secondary/5 rounded-2xl border border-secondary/20 p-6 relative">
        <span className="absolute top-4 right-4 inline-flex items-center gap-1 bg-secondary/15 text-primary text-xs font-medium px-2.5 py-1 rounded-full">
          <Bot className="w-3 h-3" />
          AI-generated
        </span>

        {/* Impact Summary */}
        <div className="mb-6 pr-24">
          <h3 className="text-xl font-heading text-primary mb-2">
            {explanation.impact_summary.headline}
          </h3>
          <p className="text-charcoal/80 leading-relaxed">
            {explanation.impact_summary.explanation}
          </p>
        </div>

        {/* Key Impacts */}
        {explanation.impact_summary.key_impacts.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-charcoal/70 mb-3">
              Key Impacts
            </h4>
            <ul className="space-y-2">
              {explanation.impact_summary.key_impacts.map((impact, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-charcoal/70"
                >
                  <span className="text-primary mt-0.5 shrink-0">•</span>
                  {impact}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {explanation.recommendations.length > 0 && (
        <div className="bg-white rounded-xl border border-earth/15 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-amber" />
            <h4 className="text-sm font-semibold text-charcoal/70">
              Recommendations
            </h4>
          </div>
          <ul className="space-y-2">
            {explanation.recommendations.map((rec, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-charcoal/70"
              >
                <span className="text-secondary mt-0.5 shrink-0">{i + 1}.</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Assumptions & Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {explanation.assumptions.length > 0 && (
          <div className="bg-amber-bg/40 rounded-xl border border-amber/15 p-5">
            <h4 className="text-sm font-semibold text-charcoal/70 mb-3">
              Assumptions
            </h4>
            <ul className="space-y-1.5">
              {explanation.assumptions.map((a, i) => (
                <li key={i} className="text-xs text-charcoal/60 flex items-start gap-1.5">
                  <span className="text-amber mt-0.5 shrink-0">•</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}

        {explanation.limitations.length > 0 && (
          <div className="bg-amber-bg/40 rounded-xl border border-amber/15 p-5">
            <h4 className="text-sm font-semibold text-charcoal/70 mb-3">
              Limitations
            </h4>
            <ul className="space-y-1.5">
              {explanation.limitations.map((l, i) => (
                <li key={i} className="text-xs text-charcoal/60 flex items-start gap-1.5">
                  <span className="text-amber mt-0.5 shrink-0">•</span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
