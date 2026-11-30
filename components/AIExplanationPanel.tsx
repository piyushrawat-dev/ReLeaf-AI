/**
 * AIExplanationPanel: Screen 4 component
 * design.md §5: renders structured JSON from PRD §16 schema; has loading/error states
 *
 * Design requirements:
 * - Visually different from the white calculated cards on Screens 2-3:
 *   solid mint surface (bg-mist) with a left border in the secondary
 *   colour and a plain "AI-generated" text badge.
 * - Structured document layout, not a chat-bubble UI. Text renders as
 *   whole sections. When the explanation arrives the sections fade up in
 *   sequence (RevealGroup, design.md §7); the mint surface and badge do not
 *   animate. No typewriter, shimmer or glow. Loading and fallback states
 *   are static apart from the CSS spinner.
 * - Loading: CSS spinner with "Generating explanation..." (role="status")
 * - Error: "Explanation temporarily unavailable. Your calculated results above are unaffected."
 *   in an amber block (role="status")
 * - Must never block numeric dashboard
 * - Optional retry button in the error state and a source note naming the
 *   provider, so demo (mock) output is not mistaken for a live model
 */

"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion";
import type { AIExplanation, AIExplanationSource } from "@/lib/types";

interface AIExplanationPanelProps {
  /** AI explanation data, null if not yet loaded */
  explanation: AIExplanation | null;
  /** Whether the AI call is in progress */
  isLoading: boolean;
  /** Error message if AI call failed */
  error?: string;
  /** Provider that produced the explanation, shown as a small note */
  source?: AIExplanationSource;
  /** When set, the error state offers a "Try again" button */
  onRetry?: () => void;
}

const SOURCE_LABELS: Record<AIExplanationSource, string> = {
  mock: "Demo provider (sample text, not a live AI model)",
  bedrock: "Amazon Bedrock",
  fallback: "Static fallback",
};

/** AI surface: solid mint with a secondary left border. */
const AI_SURFACE = "rounded-lg border border-secondary/40 border-l-4 border-l-secondary bg-mist";

export function AIBadge() {
  return (
    <span className="inline-flex items-center rounded border border-primary/25 bg-white px-2 py-0.5 text-xs font-semibold text-primary">
      AI-generated
    </span>
  );
}

export function AIExplanationPanel({
  explanation,
  isLoading,
  error,
  source,
  onRetry,
}: AIExplanationPanelProps) {
  // ── Loading State ──
  if (isLoading) {
    return (
      <div className={`${AI_SURFACE} p-5 sm:p-6`} role="status" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-3 text-sm font-medium text-charcoal">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary" aria-hidden="true" />
            Generating explanation...
          </p>
          <AIBadge />
        </div>
        <p className="mt-2 text-sm text-charcoal/75">
          The AI model is reading the calculated results. The numbers do not change.
        </p>
      </div>
    );
  }

  // ── Error State ──
  if (error || (!explanation && !isLoading)) {
    return (
      <div className="rounded-lg border border-amber/40 border-l-4 border-l-amber bg-amber-bg p-5 sm:p-6" role="status">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-ink" aria-hidden="true" />
          <div>
            <p className="font-medium text-charcoal">
              Explanation temporarily unavailable. Your calculated results above are unaffected.
            </p>
            <p className="mt-1 text-sm text-charcoal/80">
              The AI explanation service may be temporarily unavailable. All
              numbers on the Impact and Restoration screens come from the
              calculator and are still valid.
            </p>
            {error && (
              <p className="mt-2 font-mono text-xs text-charcoal/75">
                {error}
              </p>
            )}
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-md border border-charcoal/20 bg-white px-3.5 py-2 text-sm font-medium text-primary transition-colors duration-150 hover:bg-mist"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!explanation) return null;

  const { impact_summary, recommendations, assumptions, limitations } = explanation;

  // ── Success State ──
  return (
    <RevealGroup
      as="article"
      immediate
      stagger={0.12}
      aria-labelledby="ai-headline"
      className={`${AI_SURFACE} space-y-7 p-5 sm:p-6 md:p-8`}
    >
      <RevealItem className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="ai-headline" className="max-w-3xl text-xl text-primary sm:text-2xl">
          {impact_summary.headline}
        </h2>
        <AIBadge />
      </RevealItem>

      <RevealItem as="p" className="max-w-3xl leading-relaxed text-charcoal/85">
        {impact_summary.explanation}
      </RevealItem>

      {impact_summary.key_impacts.length > 0 && (
        <RevealItem>
          <TextList id="ai-key-impacts" title="Key impacts" items={impact_summary.key_impacts} />
        </RevealItem>
      )}

      {recommendations.length > 0 && (
        <RevealItem>
          <TextList id="ai-recommendations" title="Recommendations" items={recommendations} ordered />
        </RevealItem>
      )}

      {(assumptions.length > 0 || limitations.length > 0) && (
        <RevealItem className="grid gap-6 md:grid-cols-2">
          {assumptions.length > 0 && (
            <TextList id="ai-assumptions" title="Assumptions" items={assumptions} />
          )}
          {limitations.length > 0 && (
            <TextList id="ai-limitations" title="Limitations" items={limitations} />
          )}
        </RevealItem>
      )}

      <RevealItem as="p" className="border-t border-secondary/30 pt-4 text-sm leading-relaxed text-charcoal/80">
        This text was written by an AI model from the calculated results. It may contain mistakes.
        The figures themselves come from the calculator, and the decision stays with you.
        {source && (
          <span className="mt-1 block font-medium text-charcoal">
            Source: {SOURCE_LABELS[source]}
          </span>
        )}
      </RevealItem>
    </RevealGroup>
  );
}

function TextList({ id, title, items, ordered = false }: { id: string; title: string; items: string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="mb-2 font-body text-base font-semibold text-charcoal">
        {title}
      </h3>
      <List
        className={`${ordered ? "list-decimal" : "list-disc"} space-y-1.5 pl-5 text-sm leading-relaxed text-charcoal/85 marker:text-charcoal/70`}
      >
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </List>
    </section>
  );
}
