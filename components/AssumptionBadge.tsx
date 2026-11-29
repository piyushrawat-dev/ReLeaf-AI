/**
 * AssumptionBadge: reusable amber pill / callout for assumptions and caveats.
 * design.md §5, §6: always visible, never a dismissible toast.
 *
 * Used on Screens 2-3. Text and icons use the darker amber-ink token so the
 * copy meets WCAG AA contrast on the amber-bg surface; the brighter amber is
 * kept for borders and the accent stripe only.
 */

import { AlertTriangle } from "lucide-react";

interface AssumptionBadgeProps {
  /** The assumption or caveat text to display */
  children: React.ReactNode;
  /** Optional variant for different contexts */
  variant?: "inline" | "block";
}

export function AssumptionBadge({
  children,
  variant = "inline",
}: AssumptionBadgeProps) {
  if (variant === "block") {
    return (
      <div
        className="relative flex items-start gap-3 overflow-hidden rounded-xl border border-amber/40 bg-amber-bg py-3.5 pl-5 pr-4"
        role="note"
        aria-label="Assumption or limitation"
      >
        <span className="absolute inset-y-0 left-0 w-1 bg-amber" aria-hidden="true" />
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber/15" aria-hidden="true">
          <AlertTriangle className="h-4 w-4 text-amber-ink" />
        </span>
        <p className="text-sm leading-relaxed text-charcoal/85">{children}</p>
      </div>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber-bg px-3 py-1 text-xs font-semibold text-amber-ink"
      role="note"
      aria-label="Assumption"
    >
      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
      {children}
    </span>
  );
}
