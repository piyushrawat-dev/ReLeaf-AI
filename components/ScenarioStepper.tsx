/**
 * ScenarioStepper: global header and analysis step navigation
 * design.md §5: persistent nav across the 5 analysis screens, allows
 * back-navigation without losing the saved analysis (design.md §6 rule 2).
 *
 * Two variants:
 * - Home (/): transparent overlay on top of the dark hero, turns solid on
 *   scroll, shows a primary "Start analysis" CTA.
 * - Analysis screens: solid header with brand, Home link, animated step
 *   indicator (shared layoutId pill), connector progress and a thin
 *   overall progress bar. Steps collapse to icon-only links on small screens.
 *
 * Motion honours prefers-reduced-motion via MotionConfig reducedMotion="user"
 * and explicit zero-duration transitions from useReducedMotion().
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  MotionConfig,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  ClipboardList,
  House,
  Shield,
  Sprout,
} from "lucide-react";
import { Logo } from "@/components/Logo";

export const STEPS = [
  { href: "/analyze", label: "Input", icon: ClipboardList },
  { href: "/impact", label: "Impact", icon: BarChart3 },
  { href: "/restoration", label: "Restoration", icon: Sprout },
  { href: "/explanation", label: "Explanation", icon: Bot },
  { href: "/responsible-ai", label: "Responsible AI", icon: Shield },
] as const;

const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

export function ScenarioStepper() {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      {pathname === "/" ? <HomeHeader /> : <StepsHeader pathname={pathname} />}
    </MotionConfig>
  );
}

/* ─── Home variant ─── */

function HomeHeader() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-b border-earth/15 bg-white/85 shadow-soft backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6"
      >
        <Link href="/" aria-label="ReLeaf AI home" className="rounded-lg">
          <Logo tone={scrolled ? "dark" : "light"} />
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/responsible-ai"
            className={`hidden rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:inline-flex ${
              scrolled
                ? "text-charcoal/70 hover:bg-primary/5 hover:text-primary"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            Responsible AI
          </Link>
          <Link
            href="/analyze"
            className={`group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition-colors ${
              scrolled
                ? "bg-primary text-white hover:bg-primary-light"
                : "bg-secondary text-forest-deep hover:bg-secondary-light"
            }`}
          >
            Start analysis
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </nav>
    </header>
  );
}

/* ─── Analysis screens variant ─── */

function StepsHeader({ pathname }: { pathname: string }) {
  const prefersReducedMotion = useReducedMotion();
  const currentIndex = STEPS.findIndex((s) => s.href === pathname);
  const progress = currentIndex < 0 ? 0 : (currentIndex + 1) / STEPS.length;
  const current = currentIndex >= 0 ? STEPS[currentIndex] : null;

  return (
    <header className="sticky top-0 z-50 border-b border-earth/15 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
        {/* Brand */}
        <Link href="/" aria-label="ReLeaf AI home" className="shrink-0 rounded-lg">
          <Logo showWordmark={false} className="sm:hidden" />
          <Logo className="hidden sm:inline-flex" />
        </Link>

        <Link
          href="/"
          aria-label="Home"
          className="hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-charcoal/65 transition-colors hover:bg-primary/5 hover:text-primary lg:inline-flex"
        >
          <House className="h-4 w-4" aria-hidden="true" />
          <span>Home</span>
        </Link>

        <div className="h-6 w-px shrink-0 bg-earth/15" aria-hidden="true" />

        {/* Steps */}
        <nav aria-label="Analysis steps" className="min-w-0 flex-1">
          <ol className="flex items-center justify-between gap-0 sm:justify-start">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = i === currentIndex;
              const isPast = currentIndex >= 0 && i < currentIndex;
              const reached = currentIndex >= 0 && i <= currentIndex;

              return (
                <li key={step.href} className="flex items-center">
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className="relative mx-0.5 h-px w-3 shrink-0 overflow-hidden bg-earth/20 sm:w-6 md:w-8"
                    >
                      <motion.span
                        className="absolute inset-0 origin-left bg-primary/60"
                        initial={false}
                        animate={{ scaleX: reached ? 1 : 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.45, ease: "easeOut", delay: reached ? 0.05 * i : 0 }
                        }
                      />
                    </span>
                  )}

                  <Link
                    href={step.href}
                    aria-label={step.label}
                    aria-current={isActive ? "step" : undefined}
                    className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                      isActive
                        ? "text-white"
                        : isPast
                          ? "text-primary hover:bg-primary/5"
                          : "text-charcoal/65 hover:bg-charcoal/5 hover:text-charcoal"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-step-pill"
                        className="absolute inset-0 rounded-full bg-primary shadow-sm"
                        transition={prefersReducedMotion ? { duration: 0 } : SPRING}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <span
                        className={`flex h-4 w-4 items-center justify-center ${
                          isPast ? "text-primary-light" : ""
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="hidden md:inline">{step.label}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Compact current-step label for small screens */}
        {current && (
          <p className="hidden shrink-0 text-xs font-medium text-charcoal/65 sm:block md:hidden">
            {currentIndex + 1}/{STEPS.length} · {current.label}
          </p>
        )}
      </div>

      {/* Overall progress bar */}
      <div aria-hidden="true" className="h-0.5 w-full bg-transparent">
        <motion.div
          className="h-full origin-left bg-linear-to-r from-secondary to-primary-light"
          initial={false}
          animate={{ scaleX: progress }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </header>
  );
}
