/**
 * AssumptionBadge: amber pill / callout for assumptions and caveats.
 * design.md §5, §6: always visible, never a dismissible toast.
 *
 * Used on Screens 2-3. Text uses the darker amber-ink token (block copy in
 * charcoal) so it meets WCAG AA contrast on the amber-bg surface; the
 * brighter amber is used for borders only.
 *
 * - inline: small bordered text pill, no icon.
 * - block: amber block with a left border and one warning icon.
 */

import { AlertTriangle } from "lucide-react";

interface AssumptionBadgeProps {
  /** The assumption or caveat text to display */
  children: React.ReactNode;
  /** Optional variant for different contexts */
  variant?: "inline" | "block";
}

export function AssumptionBadge({ children, variant = "inline" }: AssumptionBadgeProps) {
  if (variant === "block") {
    return (
      <div
        className="flex items-start gap-3 rounded-md border border-amber/40 border-l-4 border-l-amber bg-amber-bg px-4 py-3"
        role="note"
        aria-label="Assumption or limitation"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-ink" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-charcoal/90">{children}</p>
      </div>
    );
  }

  return (
    <span
      className="inline-flex items-center rounded border border-amber/50 bg-amber-bg px-2 py-0.5 text-xs font-medium text-amber-ink"
      role="note"
      aria-label="Assumption"
    >
      {children}
    </span>
  );
}
