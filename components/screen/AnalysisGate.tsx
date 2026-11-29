/**
 * AnalysisGate: renders a results screen only when an analysis exists.
 * architecture.md §3 (one-way data flow): /impact, /restoration and
 * /explanation read the AnalysisResult saved by /analyze from the analysis
 * store (sessionStorage). They never fall back to example numbers.
 * design.md §4 "Shared states for Screens 2 to 4", §7 (motion).
 *
 * - Server render and hydration: a neutral "Loading your analysis..." status
 *   with a growing seedling and orbiting leaves (CSS only, aria-hidden,
 *   stopped by the global prefers-reduced-motion block), because
 *   sessionStorage is only readable in the browser.
 * - No stored analysis: a friendly empty state linking to /analyze.
 * - Otherwise: children(data).
 */

"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList, Sprout } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { useAnalysis, type StoredAnalysis } from "@/lib/state/analysis-store";

interface AnalysisGateProps {
  /** What the screen shows once an analysis exists, e.g. "impact estimates" */
  subject: string;
  children: (data: StoredAnalysis) => React.ReactNode;
}

/** Seedling that grows from the soil while two leaves orbit it. Decorative. */
function GrowingSeedling() {
  return (
    <span className="relative flex h-20 w-20 items-center justify-center" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-mist" />
      <span className="absolute inset-1 rounded-full border border-dashed border-primary/20" />
      {/* Orbiting leaves */}
      <span className="animate-orbit absolute inset-0">
        <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-[0_70%_0_70%] bg-secondary" />
        <span className="absolute bottom-1 left-2 h-2 w-2 rounded-[70%_0_70%_0] bg-secondary-light" />
      </span>
      <svg viewBox="0 0 40 40" className="relative h-10 w-10" fill="none">
        <path d="M8 34h24" stroke="var(--color-earth)" strokeWidth="2" strokeLinecap="round" />
        <g className="animate-seedling-grow" style={{ transformOrigin: "20px 34px" }}>
          <path d="M20 34V18" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 24c-5 0-8-3-8-8 5 0 8 3 8 8Z" fill="var(--color-secondary)" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M20 20c0-6 3.5-9.5 9-9.5 0 6-3.5 9.5-9 9.5Z" fill="var(--color-secondary-light)" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </svg>
    </span>
  );
}

export function AnalysisGate({ subject, children }: AnalysisGateProps) {
  const { data, ready } = useAnalysis();

  if (!ready) {
    return (
      <div className="relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl border border-earth/15 bg-white/85 p-12 shadow-soft">
        <span aria-hidden="true" className="bg-shimmer pointer-events-none absolute inset-0 opacity-60" />
        <GrowingSeedling />
        <p role="status" className="relative text-sm font-medium text-charcoal/70">
          Loading your analysis...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="relative isolate flex flex-col items-center overflow-hidden rounded-3xl border border-primary/15 bg-white/85 px-6 py-16 text-center shadow-lift">
        {/* Decorative glow and sprout watermark */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="aurora-blob animate-aurora left-1/2 top-0 h-56 w-[28rem] max-w-full -translate-x-1/2 bg-secondary-light/50" />
          <Sprout className="absolute -bottom-6 -right-6 h-40 w-40 text-primary/[0.05]" />
        </div>

        <span className="relative flex h-14 w-14 items-center justify-center" aria-hidden="true">
          <span className="animate-pulse-ring absolute inset-0 rounded-2xl bg-secondary/40" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-mist to-secondary-light text-primary shadow-soft">
            <ClipboardList className="h-6 w-6" />
          </span>
        </span>
        <h2 className="mt-6 text-2xl text-primary md:text-3xl">No analysis yet</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal/70">
          Describe the trees proposed for removal first. Your {subject} will
          appear here once the calculator has run.
        </p>
        <Magnetic strength={0.2} className="mt-8">
          <Link
            href="/analyze"
            className="border-glow group inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-primary to-primary-light px-6 py-3.5 font-semibold text-white shadow-soft transition-shadow duration-300 hover:shadow-glow"
          >
            Start an analysis
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Magnetic>
      </div>
    );
  }

  return <>{children(data)}</>;
}
