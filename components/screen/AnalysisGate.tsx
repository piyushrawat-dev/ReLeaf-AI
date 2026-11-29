/**
 * AnalysisGate: renders a results screen only when an analysis exists.
 * architecture.md §3 (one-way data flow): /impact, /restoration and
 * /explanation read the AnalysisResult saved by /analyze from the analysis
 * store (sessionStorage). They never fall back to example numbers.
 *
 * - Server render and hydration: a neutral "Loading your analysis" status,
 *   because sessionStorage is only readable in the browser.
 * - No stored analysis: a friendly empty state linking to /analyze.
 * - Otherwise: children(data).
 */

"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList, Loader2 } from "lucide-react";
import { useAnalysis, type StoredAnalysis } from "@/lib/state/analysis-store";

interface AnalysisGateProps {
  /** What the screen shows once an analysis exists, e.g. "impact estimates" */
  subject: string;
  children: (data: StoredAnalysis) => React.ReactNode;
}

export function AnalysisGate({ subject, children }: AnalysisGateProps) {
  const { data, ready } = useAnalysis();

  if (!ready) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-3 rounded-2xl border border-earth/15 bg-white/80 p-10 text-sm text-charcoal/65"
      >
        <Loader2 className="h-4 w-4 animate-spin text-primary-light" aria-hidden="true" />
        Loading your analysis...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-primary/20 bg-white/80 px-6 py-14 text-center shadow-soft">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-primary"
          aria-hidden="true"
        >
          <ClipboardList className="h-5 w-5" />
        </span>
        <h2 className="mt-5 text-2xl text-primary">No analysis yet</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal/65">
          Describe the trees proposed for removal first. Your {subject} will
          appear here once the calculator has run.
        </p>
        <Link
          href="/analyze"
          className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-primary-light hover:shadow-lift"
        >
          Start an analysis
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return <>{children(data)}</>;
}
