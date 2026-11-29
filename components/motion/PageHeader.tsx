/**
 * PageHeader: shared screen header (eyebrow + title + subtitle).
 * design.md §2.3: Fraunces headings, Inter body. design.md §4: each
 * analysis screen shows its place in the five-step flow. design.md §7:
 * motion is short and purposeful, static under prefers-reduced-motion.
 *
 * - Eyebrow: a pill with a numbered step badge (when `step` is set), the
 *   eyebrow text and an accent line that draws in from the left.
 * - Title: the page's only <h1>, rendered with <SplitText> so the words rise
 *   out of a mask. The full title stays in the accessibility tree once
 *   (SplitText renders it as visually hidden text).
 * - Subtitle and aside fade in after the title.
 *
 * Hydration: built on RevealGroup / SplitText / motion `initial` states that
 * are identical on server and client (see Reveal.tsx).
 */

"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RevealGroup, RevealItem } from "./Reveal";
import { SplitText } from "./SplitText";

/** Number of screens in the analysis flow (design.md §3). */
const TOTAL_STEPS = 5;

interface PageHeaderProps {
  /** Small uppercase label above the title, e.g. "Input" */
  eyebrow?: string;
  /** Position in the five-step flow; renders "Step N of 5" with a badge */
  step?: number;
  /** Page title (plain text so it can be split into animated words) */
  title: string;
  /** Zero-based word indexes of the title to render in the leaf gradient */
  highlightWords?: number[];
  subtitle?: ReactNode;
  /** Optional icon shown in the eyebrow row */
  icon?: ReactNode;
  /** Right-aligned slot for badges or actions */
  aside?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function PageHeader({
  eyebrow,
  step,
  title,
  highlightWords,
  subtitle,
  icon,
  aside,
  align = "left",
  className = "",
}: PageHeaderProps) {
  const centered = align === "center";
  const reduced = useReducedMotion();
  const eyebrowText = [step ? `Step ${step} of ${TOTAL_STEPS}` : null, eyebrow].filter(Boolean).join(" · ");

  return (
    <RevealGroup
      as="header"
      immediate
      className={`mb-8 md:mb-10 flex flex-col gap-4 ${
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      } ${className}`}
    >
      <div className="max-w-2xl">
        {(eyebrow || step) && (
          <RevealItem className={`mb-4 flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/80 py-1 pl-1 pr-3 text-xs font-semibold uppercase tracking-[0.14em] text-primary-light shadow-soft backdrop-blur-sm">
              {step ? (
                <span className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
                  <span className="animate-pulse-ring absolute inset-0 rounded-full bg-secondary/40" />
                  <span className="metric-value relative flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-primary to-primary-light text-[0.7rem] text-white">
                    {step}
                  </span>
                </span>
              ) : (
                icon && <span className="ml-2 inline-flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">{icon}</span>
              )}
              {step && icon && (
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">
                  {icon}
                </span>
              )}
              <span>{eyebrowText}</span>
            </span>
            {!centered && (
              <motion.span
                aria-hidden="true"
                data-noscript-reveal=""
                className="hidden h-px w-16 origin-left bg-linear-to-r from-secondary to-transparent sm:block"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduced ? { duration: 0 } : { duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </RevealItem>
        )}
        <SplitText
          as="h1"
          text={title}
          immediate
          delay={0.1}
          highlightWords={highlightWords}
          highlightClassName="text-leaf-ink-gradient"
          className="font-heading text-3xl leading-tight tracking-tight text-primary md:text-4xl lg:text-[2.75rem]"
        />
        {subtitle && (
          <RevealItem>
            <p className="mt-3 text-base leading-relaxed text-charcoal/70 md:text-lg">
              {subtitle}
            </p>
          </RevealItem>
        )}
      </div>
      {aside && <RevealItem className="shrink-0">{aside}</RevealItem>}
    </RevealGroup>
  );
}
