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
 */

"use client";

import { useEffect } from "react";
import { Bot, Calculator } from "lucide-react";
import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import { Reveal } from "@/components/motion";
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
      <Reveal immediate delay={0.15}>
        <ul aria-label="How to read this screen" className="mb-6 flex flex-wrap gap-3 text-xs text-charcoal/65">
          <li className="inline-flex items-center gap-2 rounded-full border border-earth/15 bg-white px-3 py-1.5">
            <Calculator className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Numbers: calculated by formulas
          </li>
          <li className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1.5">
            <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Words: written by AI
          </li>
        </ul>
      </Reveal>

      <AnalysisGate subject="AI explanation">
        {(data) => <Explanation data={data} />}
      </AnalysisGate>

      <ScreenNav
        back={{ href: "/restoration", label: "Back to Restoration Plan" }}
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
