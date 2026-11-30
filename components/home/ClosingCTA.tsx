/**
 * ClosingCTA: the Home page's single closing call to action.
 * design.md §2.1 (solid forest-green band, the one allowed on Home), §2.4
 * (seedling motif), §7 (Motion item 12: seedling grows once in view).
 *
 * Server Component on a flat bg-primary band: no gradient, glow or grain.
 * White heading and secondary-light body text meet AA on #1B4332. The h2
 * words rise in, the text and link fade up and the Seedling draws itself.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, SplitText } from "@/components/motion";
import { Seedling } from "@/components/home/Seedling";

export function ClosingCTA() {
  return (
    <section aria-labelledby="closing-cta-heading" className="bg-primary px-4 text-white sm:px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-8 py-14 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16 lg:py-20">
        <div className="min-w-0 max-w-2xl">
          <SplitText
            as="h2"
            id="closing-cta-heading"
            className="font-heading text-3xl leading-tight text-white sm:text-4xl"
            text="Plan the restoration before the trees come down"
          />
          <Reveal delay={0.2}>
            <p className="mt-4 text-base leading-relaxed text-secondary-light sm:text-lg">
              Describe the trees, review the estimated impact and leave with a
              planting number and a plain-language explanation.
            </p>
            <Link
              href="/analyze"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-primary lift transition-colors duration-150 hover:bg-mist"
            >
              Start an analysis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
        <Seedling className="mx-auto h-36 w-36 md:h-48 md:w-48" />
      </div>
    </section>
  );
}
