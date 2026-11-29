/**
 * AIExplanationPanel: Screen 4 component
 * design.md §5: renders structured JSON from PRD §16 schema; has loading/error states
 *
 * Design requirements:
 * - Visually different from calculated cards on Screens 2-3: leaf-tinted
 *   gradient surface, green border with soft glow, "AI-generated" badge.
 *   (components/home/PrincipleSection.tsx mirrors this styling.)
 * - Structured document layout, not a chat-bubble UI
 * - Sections reveal with a stagger (static under prefers-reduced-motion)
 * - Loading: skeleton with "Generating explanation..."
 * - Error: "Explanation temporarily unavailable — your calculated results above are unaffected."
 * - Must never block numeric dashboard
 * - Optional retry button in the error state and a source note naming the
 *   provider, so demo (mock) output is not mistaken for a live model
 */

"use client";

import { Bot, Lightbulb, AlertCircle, Loader2, ListChecks, Scale, Info, Sparkles, RotateCcw } from "lucide-react";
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
  granite: "IBM Granite",
  watsonx: "IBM watsonx.ai (Granite)",
  fallback: "Static fallback",
};

/** Shared AI surface classes: keep in sync with PrincipleSection's AI card */
const AI_SURFACE =
  "border border-secondary/30 bg-linear-to-br from-secondary/10 via-mist/80 to-white shadow-glow";

function AIBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-secondary/20 px-2.5 py-1 text-xs font-semibold text-primary">
      <Bot className="h-3 w-3" aria-hidden="true" />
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
      <div className={`rounded-3xl p-6 sm:p-8 ${AI_SURFACE}`} role="status" aria-live="polite">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary-light" aria-hidden="true" />
            <span className="text-sm font-medium text-charcoal/70">Generating explanation...</span>
          </div>
          <AIBadge />
        </div>
        {/* Skeleton loader */}
        <div className="animate-pulse space-y-4" aria-hidden="true">
          <div className="h-7 w-3/4 rounded-lg bg-secondary/20" />
          <div className="h-4 w-full rounded bg-secondary/15" />
          <div className="h-4 w-5/6 rounded bg-secondary/15" />
          <div className="h-4 w-2/3 rounded bg-secondary/15" />
          <div className="grid gap-3 pt-4 sm:grid-cols-2">
            <div className="h-20 rounded-xl bg-white/70" />
            <div className="h-20 rounded-xl bg-white/70" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error || (!explanation && !isLoading)) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-amber/40 bg-amber-bg p-6 sm:p-8" role="status">
        <span className="absolute inset-y-0 left-0 w-1 bg-amber" aria-hidden="true" />
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-ink" aria-hidden="true" />
          <div>
            <p className="font-medium text-charcoal">
              Explanation temporarily unavailable — your calculated results above are unaffected.
            </p>
            <p className="mt-1 text-sm text-charcoal/65">
              The AI explanation service may be temporarily unavailable. All
              numbers on the Impact and Restoration screens come from the
              calculator and are still valid.
            </p>
            {error && (
              <p className="mt-2 font-mono text-xs text-charcoal/65">
                {error}
              </p>
            )}
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-primary/15 bg-white px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary/30 hover:bg-mist"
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
    <article aria-labelledby="ai-headline" className={`relative overflow-hidden rounded-3xl ${AI_SURFACE}`}>
      {/* Decorative glow */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />

      <RevealGroup immediate delay={0.2} stagger={0.12} className="relative space-y-8 p-6 sm:p-8 md:p-10">
        {/* Header */}
        <RevealItem className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary/20 pb-5">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary-light">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Plain-language interpretation
          </p>
          <AIBadge />
        </RevealItem>

        {/* Impact Summary */}
        <RevealItem>
          <h2 id="ai-headline" className="text-2xl text-primary md:text-3xl">
            {impact_summary.headline}
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-charcoal/80">
            {impact_summary.explanation}
          </p>
        </RevealItem>

        {/* Key Impacts */}
        {impact_summary.key_impacts.length > 0 && (
          <RevealItem as="section">
            <SectionTitle id="ai-key-impacts" icon={<ListChecks className="h-4 w-4" />} title="Key Impacts" />
            <RevealGroup as="ul" stagger={0.08} className="grid gap-3 sm:grid-cols-2">
              {impact_summary.key_impacts.map((impact, i) => (
                <RevealItem
                  as="li"
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-white bg-white/70 p-4 text-sm leading-relaxed text-charcoal/75 backdrop-blur-sm"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-light" aria-hidden="true" />
                  {impact}
                </RevealItem>
              ))}
            </RevealGroup>
          </RevealItem>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <RevealItem as="section">
            <SectionTitle id="ai-recommendations" icon={<Lightbulb className="h-4 w-4" />} title="Recommendations" />
            <RevealGroup as="ol" stagger={0.08} className="space-y-2.5">
              {recommendations.map((rec, i) => (
                <RevealItem as="li" key={i} className="flex items-start gap-3 text-sm leading-relaxed text-charcoal/75">
                  <span className="metric-value flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[0.7rem] text-white" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{rec}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </RevealItem>
        )}

        {/* Assumptions & Limitations */}
        {(assumptions.length > 0 || limitations.length > 0) && (
          <RevealItem className="grid gap-4 md:grid-cols-2">
            {assumptions.length > 0 && (
              <CaveatList id="ai-assumptions" icon={<Info className="h-4 w-4" />} title="Assumptions" items={assumptions} />
            )}
            {limitations.length > 0 && (
              <CaveatList id="ai-limitations" icon={<Scale className="h-4 w-4" />} title="Limitations" items={limitations} />
            )}
          </RevealItem>
        )}

        <RevealItem as="p" className="border-t border-secondary/20 pt-5 text-xs leading-relaxed text-charcoal/65">
          This text was written by an AI model from the calculated results. It may contain mistakes.
          The figures themselves come from the calculator, and the decision stays with you.
          {source && (
            <span className="mt-1 block font-medium text-primary-light">
              Source: {SOURCE_LABELS[source]}
            </span>
          )}
        </RevealItem>
      </RevealGroup>
    </article>
  );
}

function SectionTitle({ id, icon, title }: { id: string; icon: React.ReactNode; title: string }) {
  return (
    <h3 id={id} className="mb-3 flex items-center gap-2 font-body text-sm font-semibold uppercase tracking-wider text-primary">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary/20" aria-hidden="true">
        {icon}
      </span>
      {title}
    </h3>
  );
}

function CaveatList({ id, icon, title, items }: { id: string; icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-amber/30 bg-amber-bg/80 p-5">
      <h3 id={id} className="mb-3 flex items-center gap-2 font-body text-sm font-semibold text-amber-ink">
        <span aria-hidden="true">{icon}</span>
        {title}
      </h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-charcoal/70">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-ink" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
