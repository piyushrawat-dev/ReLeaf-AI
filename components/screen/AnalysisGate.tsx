/**
 * AnalysisGate: renders a results screen only when an analysis exists.
 * architecture.md §3 (one-way data flow): /impact, /restoration and
 * /explanation read the AnalysisResult saved by /analyze from the analysis
 * store (sessionStorage). They never fall back to example numbers.
 * design.md §4 "Shared states for Screens 2 to 4".
 *
 * - Server render and hydration: a short "Loading your analysis..." status
 *   with a small CSS spinner, because sessionStorage is only readable in
 *   the browser.
 * - No stored analysis: a bordered panel with one sentence and a link to
 *   /analyze.
 * - Otherwise: children(data).
 */

"use client";

import Link from "next/link";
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
      <div role="status" className="flex items-center gap-3 py-8 text-sm text-charcoal/75">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary"
        />
        Loading your analysis...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-charcoal/10 bg-white p-6">
        <h2 className="text-xl text-primary">No analysis yet</h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
          Enter the details of the trees proposed for removal first. Your {subject} will appear here
          after the calculation runs.
        </p>
        <Link
          href="/analyze"
          className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white lift transition-colors duration-150 hover:bg-primary-light"
        >
          Go to input
        </Link>
      </div>
    );
  }

  return <>{children(data)}</>;
}
