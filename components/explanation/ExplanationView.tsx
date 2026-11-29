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
 * Showcase redesign: the numbers / words legend chips stagger in and the
 * words chip carries a pulsing dot, echoing the AI surface below.
 */

"use client";

import { useEffect } from "react";
import { Bot, Calculator } from "lucide-react";
import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import { RevealGroup, RevealItem } from "@/components/motion";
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
      <RevealGroup
        as="ul"
        immediate
        delay={0.3}
        stagger={0.12}
        aria-label="How to read this screen"
        className="mb-6 flex flex-wrap gap-3 text-xs font-medium text-charcoal/75"
      >
        <RevealItem as="li" className="inline-flex items-center gap-2 rounded-full border border-earth/15 bg-white px-3.5 py-2 shadow-soft">
          <Calculator className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Numbers: calculated by formulas
        </RevealItem>
        <RevealItem as="li" className="inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-linear-to-r from-secondary/15 to-mist px-3.5 py-2 shadow-soft">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="animate-pulse-ring absolute inset-0 rounded-full bg-secondary" />
            <span className="relative h-2 w-2 rounded-full bg-primary-light" />
          </span>
          <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Words: written by AI
        </RevealItem>
      </RevealGroup>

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
