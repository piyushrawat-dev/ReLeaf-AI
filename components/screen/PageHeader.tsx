/**
 * PageHeader: static header for the analysis screens.
 * design.md §2.3 (Fraunces for h1, Inter body), §4 (one h1 per screen).
 *
 * Renders the page's only <h1> and an optional one-paragraph description,
 * plus an optional right-aligned slot for a badge. The step position lives
 * in the global header (ScenarioStepper), so there is no eyebrow here.
 * Server-compatible, no motion.
 */

import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  /** Right-aligned slot, e.g. an AssumptionBadge */
  aside?: ReactNode;
}

export function PageHeader({ title, description, aside }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-charcoal/10 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl text-primary md:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-base leading-relaxed text-charcoal/80">{description}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </header>
  );
}
