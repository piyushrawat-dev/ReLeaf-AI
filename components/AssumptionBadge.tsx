/**
 * AssumptionBadge — Reusable amber pill/callout
 * design.md §5: Always visible, never a dismissible toast.
 * 
 * Used on Screens 2-3 to display assumptions, caveats, and disclaimers.
 * Per design.md: non-dismissible, amber background.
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
        className="bg-amber-bg border border-amber/30 rounded-lg px-4 py-3 flex items-start gap-3"
        role="note"
        aria-label="Assumption or limitation"
      >
        <AlertTriangle
          className="w-4 h-4 text-amber shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="text-sm text-charcoal/80 leading-relaxed">{children}</p>
      </div>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 bg-amber-bg border border-amber/30 rounded-full px-3 py-1 text-xs font-medium text-amber"
      role="note"
      aria-label="Assumption"
    >
      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
      {children}
    </span>
  );
}
