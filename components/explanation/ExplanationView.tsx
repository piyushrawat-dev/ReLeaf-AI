/**
 * ExplanationView: body of Screen 4 (AI Explanation).
 * PRD §14-§16, §17.3 Screen 4; architecture.md §3, §6 (the AI explains the
 * calculated results and never blocks or changes them).
 *
 * On mount, when the saved analysis has no explanation yet, the analysis
 * store calls POST /api/explain with { input, impact, restoration } and
 * saves the response. The request is aborted when the screen unmounts and is
 * shared across a StrictMode remount, so it is not sent twice. Loading,
 * success and fallback states render in AIExplanationPanel; the fallback
 * offers a retry. Navigation is never blocked.
 *
 * A static legend above the panel tells readers which content is
 * calculated (white cards) and which is written by AI (mint panel). When
 * the explanation arrives its sections fade up in sequence inside the
 * panel (design.md §7); the legend and the fallback text never animate.
 */

"use client";

import { useEffect } from "react";
import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import { AnalysisGate } from "@/components/screen/AnalysisGate";
import { ScreenNav } from "@/components/screen/ScreenNav";
import {
  clearExplanation,
  requestExplanation,
  type StoredAnalysis,
} from "@/lib/state/analysis-store";

export function ExplanationView() {
  return (
    <>
      {/* Source legend: calculated vs AI-generated */}
      <ul
        aria-label="How to read this screen"
        className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal/80"
      >
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-charcoal/30 bg-white" aria-hidden="true" />
          Numbers: calculated by formulas
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border-l-4 border-secondary bg-mist" aria-hidden="true" />
          Words: written by AI
        </li>
      </ul>

      <AnalysisGate subject="AI explanation">
        {(data) => <Explanation data={data} />}
      </AnalysisGate>

      <ScreenNav
        back={{ href: "/restoration", label: "Back to restoration plan" }}
        next={{ href: "/responsible-ai", label: "Responsible AI" }}
        nextVariant="quiet"
      />
    </>
  );
}

function Explanation({ data }: { data: StoredAnalysis }) {
  const { id, explanation } = data;
  const needsExplanation = !explanation;

  useEffect(() => {
    if (!needsExplanation) return;
    // Returns a release function: aborts the request if nobody needs it.
    return requestExplanation();
  }, [id, needsExplanation]);

  if (!explanation) {
    return <AIExplanationPanel explanation={null} isLoading />;
  }

  if (!explanation.success || !explanation.explanation) {
    return (
      <AIExplanationPanel
        explanation={null}
        isLoading={false}
        error={explanation.error}
        onRetry={() => clearExplanation(id)}
      />
    );
  }

  return (
    <AIExplanationPanel
      explanation={explanation.explanation}
      isLoading={false}
      source={explanation.source}
    />
  );
}
