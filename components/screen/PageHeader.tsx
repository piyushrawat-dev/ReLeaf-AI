/**
 * PageHeader: header for the analysis screens.
 * design.md §2.3 (Fraunces for h1, Inter body), §4 (one h1 per screen),
 * §7 (Motion: screen h1s use a single short fade-up, not the word rise).
 *
 * Renders the page's only <h1> and an optional one-paragraph description,
 * plus an optional right-aligned slot for a badge. The step position lives
 * in the global header (ScenarioStepper), so there is no eyebrow here.
 * On mount the title fades up and the description follows (Reveal,
 * immediate); reduced motion shows both at once and the <noscript> rule
 * shows them without JS. Server-compatible: Reveal is the only client part.
 */

import type { ReactNode } from "react";
import { Reveal } from "@/components/motion";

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
        <Reveal immediate y={12}>
          <h1 className="font-heading text-3xl text-primary md:text-4xl">{title}</h1>
        </Reveal>
        {description && (
          <Reveal immediate y={12} delay={0.08} as="p" className="mt-2 text-base leading-relaxed text-charcoal/80">
            {description}
          </Reveal>
        )}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </header>
  );
}
