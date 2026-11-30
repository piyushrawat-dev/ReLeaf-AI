/**
 * Intro: the Home page's opening section and its only h1.
 * PRD §1 (summary), §3 (goals); design.md §2.3 (typography), §7 (Home).
 *
 * Left column: heading, a short statement of what the tool calculates and
 * the two entry links. Right column: the worked example with real figures.
 * Stacks on small screens. Server Component; the shared button classes
 * below use the CSS hover lift (.lift, design.md §7).
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WorkedExample } from "@/components/home/WorkedExample";

export const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white lift transition-colors duration-150 hover:bg-primary-light";
export const BORDERED_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-md border border-charcoal/20 bg-white px-5 py-2.5 text-sm font-medium text-primary lift transition-colors duration-150 hover:border-primary";

export function Intro() {
  return (
    <section aria-labelledby="intro-heading" className="border-b border-charcoal/10 px-4 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 py-12 lg:grid-cols-[1fr_28rem] lg:items-start lg:gap-16 lg:py-16">
        <div className="max-w-xl">
          <h1 id="intro-heading" className="font-heading text-4xl leading-tight text-primary lg:text-5xl">
            Estimate the impact of tree removal and plan the restoration
          </h1>
          <p className="mt-5 text-base leading-relaxed text-charcoal/80 sm:text-lg">
            ReLeaf AI takes the number, size, age and type of trees proposed for
            removal and calculates the stored carbon, its CO₂ equivalent, the
            annual sequestration that would be lost and the approximate canopy
            area. It then works out how many saplings to plant, and an AI model
            explains the calculated results in plain language.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/analyze" className={PRIMARY_BUTTON}>
              Start an analysis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="#how-it-works" className={BORDERED_BUTTON}>
              How it works
            </Link>
          </div>
        </div>
        <WorkedExample />
      </div>
    </section>
  );
}
