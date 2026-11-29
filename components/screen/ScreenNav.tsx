/**
 * ScreenNav: previous / next navigation between analysis screens.
 * design.md §4 flow: Input -> Impact -> Restoration -> Explanation ->
 * Responsible AI. design.md §7: motion respects prefers-reduced-motion.
 *
 * The primary (next) action is a forest gradient button with a rotating
 * glow rim, wrapped in <Magnetic>; its arrow slides through on hover. The
 * back action is a quiet text button. A "Step N of 5" hint sits between
 * them.
 */

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Magnetic, Reveal } from "@/components/motion";
import { StepHint } from "@/components/screen/StepHint";

interface NavTarget {
  href: string;
  label: string;
}

interface ScreenNavProps {
  back?: NavTarget;
  next?: NavTarget;
  /** Render next as a quiet link instead of the primary button */
  nextVariant?: "primary" | "quiet";
}

/** Arrow that exits right and re-enters from the left on hover */
function SlideArrow() {
  return (
    <span className="relative inline-flex h-4 w-4 overflow-hidden" aria-hidden="true">
      <ArrowRight className="absolute inset-0 h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-full" />
      <ArrowRight className="absolute inset-0 h-4 w-4 -translate-x-full transition-transform duration-300 ease-out group-hover:translate-x-0" />
    </span>
  );
}

export function ScreenNav({ back, next, nextVariant = "primary" }: ScreenNavProps) {
  return (
    <Reveal
      as="div"
      className="mt-12 grid gap-4 border-t border-earth/15 pt-8 sm:grid-cols-[1fr_auto_1fr] sm:items-center"
    >
      <div className="order-3 flex justify-center sm:order-1 sm:justify-start">
        {back && (
          <Link
            href={back.href}
            className="group inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-mist"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden="true" />
            <span className="link-underline">{back.label}</span>
          </Link>
        )}
      </div>

      <div className="order-2">
        <StepHint />
      </div>

      <div className="order-1 flex justify-center sm:order-3 sm:justify-end">
        {next &&
          (nextVariant === "primary" ? (
            <Magnetic strength={0.2}>
              <Link
                href={next.href}
                className="border-glow group inline-flex items-center justify-center gap-2.5 rounded-xl bg-linear-to-r from-primary to-primary-light px-6 py-3.5 font-semibold text-white shadow-soft transition-shadow duration-300 hover:shadow-glow"
              >
                {next.label}
                <SlideArrow />
              </Link>
            </Magnetic>
          ) : (
            <Link
              href={next.href}
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-primary/15 bg-white px-5 py-3 text-sm font-medium text-primary transition-colors hover:border-primary/30 hover:bg-mist"
            >
              {next.label}
              <SlideArrow />
            </Link>
          ))}
      </div>
    </Reveal>
  );
}
