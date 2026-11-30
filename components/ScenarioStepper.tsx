/**
 * ScenarioStepper: global header and analysis step navigation.
 * design.md §5: persistent nav across the five analysis screens, allows
 * back-navigation without losing the saved analysis (design.md §6 rule 2).
 *
 * One header for every route, Home included: a solid white bar with a 1px
 * bottom border, the logo on the left and the numbered five-step nav on
 * the right. The current step is marked with aria-current="step",
 * a filled number and an underlined, bold label (not colour alone), and
 * "Step N of 5" is spelled out as text. On small screens only the current
 * step keeps its label; the others collapse to their numbers.
 *
 * Motion (design.md §7): the logo draws itself once on first load (the
 * header lives in the root layout, so it does not replay on navigation);
 * once the page scrolls, the soft shadow token appears under the border.
 * The bar stays solid white: no blur, no transparency. It carries the
 * `site-header` view-transition-name so the page cross-fade leaves it still.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Logo } from "@/components/Logo";

export const STEPS = [
  { href: "/analyze", label: "Input" },
  { href: "/impact", label: "Impact" },
  { href: "/restoration", label: "Restoration" },
  { href: "/explanation", label: "Explanation" },
  { href: "/responsible-ai", label: "Responsible AI" },
] as const;

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** True once the page has scrolled a few pixels. `false` on the server. */
function useScrolled(): boolean {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 4,
    () => false,
  );
}

export function ScenarioStepper() {
  const pathname = usePathname();
  const currentIndex = STEPS.findIndex((s) => s.href === pathname);
  const scrolled = useScrolled();

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={`sticky top-0 z-40 border-b border-charcoal/10 bg-white px-4 transition-shadow duration-200 sm:px-6 ${
        scrolled ? "shadow-soft" : ""
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link href="/" aria-label="ReLeaf AI home" className="shrink-0 rounded">
          <Logo animated />
        </Link>

        {currentIndex >= 0 && (
          <p className="text-sm text-charcoal/70 lg:hidden">
            Step <span className="metric-value">{currentIndex + 1}</span> of{" "}
            <span className="metric-value">{STEPS.length}</span>
          </p>
        )}

        <nav aria-label="Analysis steps" className="w-full overflow-x-auto lg:w-auto">
          <ol className="flex items-center gap-1 sm:gap-2">
            {STEPS.map((step, i) => {
              const isActive = i === currentIndex;
              return (
                <li key={step.href} className="shrink-0">
                  <Link
                    href={step.href}
                    aria-current={isActive ? "step" : undefined}
                    className={`group flex items-center gap-2 rounded px-2 py-1.5 text-sm transition-colors duration-150 ${
                      isActive ? "font-semibold text-primary" : "text-charcoal/70 hover:text-primary"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`metric-value flex h-6 w-6 items-center justify-center rounded-full border text-xs ${
                        isActive
                          ? "border-primary bg-primary text-white"
                          : "border-charcoal/20 text-charcoal/70 group-hover:border-primary"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={
                        isActive
                          ? "underline decoration-2 underline-offset-[6px]"
                          : "sr-only lg:not-sr-only"
                      }
                    >
                      {step.label}
                    </span>
                    {isActive && (
                      <span className="sr-only">
                        , step {i + 1} of {STEPS.length}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
