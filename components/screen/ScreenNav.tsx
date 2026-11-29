/**
 * ScreenNav: previous / next navigation between analysis screens.
 * design.md §4 flow: Input -> Impact -> Restoration -> Explanation ->
 * Responsible AI. The primary (next) action is a solid forest button; the
 * back action is a quiet text button. Arrows nudge on hover (CSS only).
 */

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion";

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

export function ScreenNav({ back, next, nextVariant = "primary" }: ScreenNavProps) {
  return (
    <Reveal
      as="div"
      className="mt-12 flex flex-col-reverse gap-4 border-t border-earth/15 pt-8 sm:flex-row sm:items-center sm:justify-between"
    >
      {back ? (
        <Link
          href={back.href}
          className="group inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-mist sm:justify-start"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          {back.label}
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}

      {next &&
        (nextVariant === "primary" ? (
          <Link
            href={next.href}
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-primary-light hover:shadow-lift"
          >
            {next.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href={next.href}
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-primary/15 bg-white px-5 py-3 text-sm font-medium text-primary transition-colors hover:border-primary/30 hover:bg-mist"
          >
            {next.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        ))}
    </Reveal>
  );
}
