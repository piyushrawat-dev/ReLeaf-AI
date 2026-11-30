/**
 * Limitations: what the tool does not do, who it is for, and the closing
 * call to action.
 * PRD §6 (users), §19 (limitations), §21 (Responsible AI);
 * design.md §6.5 (disclaimers), §7 (Home).
 *
 * Server Component, no motion.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRIMARY_BUTTON } from "@/components/home/Intro";

const LIMITS = [
  "All figures are model estimates for comparing scenarios. The tool is not an Environmental Impact Assessment.",
  "The AI model explains the calculated results. It never computes or changes a number.",
  "The formulas use broad tree categories, not species-level data or a site survey.",
  "Canopy area is approximate and can vary widely with species, crown shape, age and site conditions.",
];

export function Limitations() {
  return (
    <section aria-labelledby="limitations-heading" className="px-4 sm:px-6">
      <div className="mx-auto max-w-6xl py-12 lg:py-14">
        <h2 id="limitations-heading" className="font-heading text-2xl text-primary sm:text-3xl">
          Limitations and responsible use
        </h2>
        <ul className="mt-6 max-w-3xl list-disc space-y-2 pl-5 text-base leading-relaxed text-charcoal/80 marker:text-charcoal/50">
          {LIMITS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-charcoal/80">
          ReLeaf AI is meant for sustainability planners, NGOs, campus teams and
          community users who need a first estimate before seeking expert review.
          It supports SDG 13 (climate action) and SDG 15 (life on land).{" "}
          <Link href="/responsible-ai" className="font-medium text-primary underline underline-offset-2 hover:text-primary-light">
            Read how AI is used responsibly
          </Link>
          .
        </p>

        <div className="mt-10 flex flex-col gap-4 border-t border-charcoal/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-charcoal">
            No account or personal information is needed. Results are kept in this browser tab; inputs are sent to the server and the AI model to produce them.
          </p>
          <Link href="/analyze" className={PRIMARY_BUTTON}>
            Start an analysis
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
