/**
 * ScenarioStepper: global header and analysis step navigation
 * design.md §5: persistent nav across the 5 analysis screens, allows
 * back-navigation without losing the saved analysis (design.md §6 rule 2).
 * design.md §7: motion honours prefers-reduced-motion.
 *
 * Showcase design: a floating glass pill.
 * - Home (/): fixed over the dark hero (dark glass), switches to light glass
 *   on scroll. Section links with grow-in underlines and a magnetic
 *   "Start analysis" CTA with a rotating glow rim.
 * - Analysis screens: sticky light glass pill with the brand, Home link and
 *   the five step links. The active step carries a shared layoutId pill and
 *   its label stays visible on small screens; other steps collapse to icons.
 *   Connectors fill as steps are reached.
 * - Both variants show a thin scroll progress bar at the top of the viewport.
 *
 * The header gets view-transition-name "site-header" so it stays anchored
 * while page content transitions (app/template.tsx).
 * Motion: MotionConfig reducedMotion="user" plus explicit zero-duration
 * transitions from useReducedMotion().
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
import { Magnetic } from "@/components/motion/Magnetic";
import { ScrollProgress } from "@/components/motion/ScrollProgress";

export const STEPS = [
  { href: "/analyze", label: "Input", icon: ClipboardList },
  { href: "/impact", label: "Impact", icon: BarChart3 },
  { href: "/restoration", label: "Restoration", icon: Sprout },
  { href: "/explanation", label: "Explanation", icon: Bot },
  { href: "/responsible-ai", label: "Responsible AI", icon: Shield },
] as const;

const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;
const HEADER_STYLE = { viewTransitionName: "site-header" } as const;

export function ScenarioStepper() {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress className="fixed inset-x-0 top-0 z-[60]" />
      {pathname === "/" ? <HomeHeader /> : <StepsHeader pathname={pathname} />}
    </MotionConfig>
  );
}

/* ─── Home variant ─── */

const HOME_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "/responsible-ai", label: "Responsible AI" },
] as const;

function HomeHeader() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  return (
    <header style={HEADER_STYLE} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full py-2 pl-4 pr-2 transition-[background-color,box-shadow,border-color] duration-500 sm:pl-5 ${
          scrolled ? "glass-light shadow-lift" : "glass-dark shadow-[0_8px_32px_-12px_rgba(0,0,0,0.5)]"
        }`}
      >
        <Link href="/" aria-label="ReLeaf AI home" className="rounded-lg">
          <Logo tone={scrolled ? "dark" : "light"} animated />
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          {HOME_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`link-underline hidden px-2 py-1 text-sm font-medium sm:inline-flex ${
                scrolled ? "text-charcoal/75 hover:text-primary" : "text-white/80 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {/* Phones: the text links above are hidden, so keep Responsible AI reachable as an icon */}
          <Link
            href="/responsible-ai"
            aria-label="Responsible AI"
            title="Responsible AI"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors sm:hidden ${
              scrolled ? "text-charcoal/75 hover:bg-mist hover:text-primary" : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Shield className="h-4.5 w-4.5" aria-hidden="true" />
          </Link>
          <Magnetic strength={0.25}>
            <Link
              href="/analyze"
              className={`border-glow group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors ${
                scrolled
                  ? "bg-primary text-white hover:bg-primary-light"
                  : "bg-secondary text-forest-deep hover:bg-secondary-light"
              }`}
            >
              Start analysis
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Magnetic>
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

  return (
    <header style={HEADER_STYLE} className="sticky top-0 z-50 px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="glass-light relative mx-auto max-w-6xl overflow-hidden rounded-2xl shadow-soft sm:rounded-full">
        <div className="flex items-center gap-2 px-2.5 py-2 sm:gap-4 sm:px-4">
          {/* Brand */}
          <Link href="/" aria-label="ReLeaf AI home" className="shrink-0 rounded-lg">
            <span className="sm:hidden">
              <Logo showWordmark={false} animated />
            </span>
            <span className="hidden sm:inline">
              <Logo animated />
            </span>
          </Link>

          <Link
            href="/"
            aria-label="Home"
            className="link-underline hidden shrink-0 items-center gap-1.5 px-1 py-1 text-sm font-medium text-charcoal/70 hover:text-primary lg:inline-flex"
          >
            <House className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <div className="hidden h-6 w-px shrink-0 bg-earth/20 sm:block" aria-hidden="true" />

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
                        className="relative mx-0.5 h-0.5 w-2 shrink-0 overflow-hidden rounded-full bg-earth/20 sm:w-5 md:w-7"
                      >
                        <motion.span
                          className="absolute inset-0 origin-left bg-linear-to-r from-secondary to-primary-light"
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
                      className={`group relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                        isActive
                          ? "text-white"
                          : isPast
                            ? "text-primary hover:bg-primary/5"
                            : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="active-step-pill"
                          className="absolute inset-0 rounded-full bg-linear-to-r from-primary to-primary-light shadow-[0_6px_20px_-6px_rgba(27,67,50,0.6)]"
                          transition={prefersReducedMotion ? { duration: 0 } : SPRING}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <span
                          className={`flex h-4 w-4 items-center justify-center transition-transform duration-300 group-hover:-translate-y-px ${
                            isPast ? "text-primary-light" : ""
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className={isActive ? "hidden sm:inline" : "hidden md:inline"}>{step.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Step counter for wide screens */}
          {currentIndex >= 0 && (
            <p className="metric-value hidden shrink-0 rounded-full bg-mist px-3 py-1 text-xs text-primary-light lg:block">
              {currentIndex + 1}/{STEPS.length}
            </p>
          )}
        </div>

        {/* Mobile: current step spelled out under the icon row */}
        {currentIndex >= 0 && (
          <p className="flex items-center justify-center gap-2 border-t border-earth/10 px-3 pb-2 pt-1.5 text-xs font-medium text-charcoal/70 sm:hidden">
            <span className="metric-value text-primary-light">
              Step {currentIndex + 1} of {STEPS.length}
            </span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-earth/40" />
            <span className="text-primary">{STEPS[currentIndex].label}</span>
          </p>
        )}

        {/* Overall step progress along the pill's bottom edge */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5">
          <motion.div
            className="h-full origin-left bg-linear-to-r from-secondary to-primary-light"
            initial={false}
            animate={{ scaleX: progress }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>
    </header>
  );
}
