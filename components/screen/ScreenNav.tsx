/**
 * ScreenNav: previous / next navigation between analysis screens.
 * design.md §4 flow: Input -> Impact -> Restoration -> Explanation ->
 * Responsible AI.
 *
 * Next is a solid primary button (or a bordered button with
 * nextVariant="quiet"); previous is a bordered button. The step position is
 * shown in the global header, not repeated here. Both buttons use the CSS
 * hover lift (.lift, design.md §7).
 */

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface NavTarget {
  href: string;
  label: string;
}

interface ScreenNavProps {
  back?: NavTarget;
  next?: NavTarget;
  /** Render next as a bordered button instead of the primary button */
  nextVariant?: "primary" | "quiet";
}

const BORDERED =
  "inline-flex items-center justify-center gap-2 rounded-md border border-charcoal/20 bg-white px-4 py-2.5 text-sm font-medium text-primary lift transition-colors duration-150 hover:border-primary";
const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white lift transition-colors duration-150 hover:bg-primary-light";

export function ScreenNav({ back, next, nextVariant = "primary" }: ScreenNavProps) {
  return (
    <nav
      aria-label="Previous and next screen"
      className="mt-12 flex flex-col-reverse gap-3 border-t border-charcoal/10 pt-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        {back && (
          <Link href={back.href} className={`${BORDERED} w-full sm:w-auto`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
      </div>
      <div>
        {next && (
          <Link href={next.href} className={`${nextVariant === "primary" ? PRIMARY : BORDERED} w-full sm:w-auto`}>
            {next.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </nav>
  );
}
