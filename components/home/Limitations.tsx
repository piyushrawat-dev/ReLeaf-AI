/**
 * Limitations: what the tool does not do, who it is for, and what happens
 * to the inputs.
 * PRD §6 (users), §19 (limitations), §21 (Responsible AI);
 * design.md §6.5 (disclaimers), §7 (Home).
 *
 * Server Component. Motion (design.md §7): the h2 words rise in and the
 * bullets stagger in. The closing call to action is ClosingCTA.
 */

import Link from "next/link";
import { Reveal, RevealGroup, RevealItem, SplitText } from "@/components/motion";

const LIMITS = [
  "All figures are model estimates for comparing scenarios. The tool is not an Environmental Impact Assessment.",
  "The AI model explains the calculated results. It never computes or changes a number.",
  "The formulas use broad tree categories, not species-level data or a site survey.",
  "Canopy area is approximate and can vary widely with species, crown shape, age and site conditions.",
];

export function Limitations() {
  return (
    <section aria-labelledby="limitations-heading" className="px-4 sm:px-6">
      <div className="mx-auto max-w-6xl py-14 lg:py-20">
        <SplitText
          as="h2"
          id="limitations-heading"
          className="font-heading text-2xl text-primary sm:text-3xl"
          text="Limitations and responsible use"
        />
        <RevealGroup
          as="ul"
          className="mt-6 max-w-3xl list-disc space-y-2 pl-5 text-base leading-relaxed text-charcoal/80 marker:text-charcoal/50"
        >
          {LIMITS.map((item) => (
            <RevealItem as="li" key={item}>
              {item}
            </RevealItem>
          ))}
        </RevealGroup>
        <Reveal>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-charcoal/80">
            ReLeaf AI is meant for sustainability planners, NGOs, campus teams and
            community users who need a first estimate before seeking expert review.
            It supports SDG 13 (climate action) and SDG 15 (life on land).{" "}
            <Link href="/responsible-ai" className="font-medium text-primary underline underline-offset-2 hover:text-primary-light">
              Read how AI is used responsibly
            </Link>
            .
          </p>

          <p className="mt-6 max-w-3xl border-t border-charcoal/10 pt-6 text-sm leading-relaxed text-charcoal/80">
            No account or personal information is needed. Results are kept in this browser tab; inputs are sent to the server and the AI model to produce them.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
