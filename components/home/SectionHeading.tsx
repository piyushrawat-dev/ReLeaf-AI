/**
 * SectionHeading: eyebrow + h2 + intro used by every Home page section.
 * design.md §2.3 (Fraunces headings, Inter body), §7 (subtle motion).
 * The eyebrow line draws in, the h2 rises word by word (SplitText, full text
 * kept for screen readers) and the intro fades up. Reduced motion lands on
 * the final state; the server renders the hidden start state like <Reveal>.
 */

"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Reveal, SplitText } from "@/components/motion";
import { EASE_OUT, IN_VIEW, tx } from "./home-motion";

interface SectionHeadingProps {
  id?: string;
  eyebrow: string;
  title: string;
  /** Zero-based word indexes of `title` rendered in the accent gradient */
  highlightWords?: number[];
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  highlightWords = [],
  intro,
  tone = "light",
  align = "center",
  className = "",
}: SectionHeadingProps) {
  const reduced = useReducedMotion();
  const onDark = tone === "dark";
  const centered = align === "center";

  return (
    <div className={`max-w-2xl ${centered ? "mx-auto text-center" : ""} ${className}`}>
      <p
        className={`inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] ${
          onDark ? "text-secondary" : "text-primary-light"
        }`}
      >
        <motion.span
          aria-hidden="true"
          className={`h-px w-8 origin-left ${onDark ? "bg-secondary" : "bg-primary-light"}`}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={IN_VIEW}
          transition={tx(reduced, { duration: 0.8, ease: EASE_OUT })}
        />
        {eyebrow}
        {centered && (
          <motion.span
            aria-hidden="true"
            className={`h-px w-8 origin-right ${onDark ? "bg-secondary" : "bg-primary-light"}`}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={IN_VIEW}
            transition={tx(reduced, { duration: 0.8, ease: EASE_OUT })}
          />
        )}
      </p>
      <h2
        id={id}
        className={`mt-4 text-3xl leading-[1.1] tracking-tight md:text-5xl ${
          onDark ? "text-white" : "text-primary"
        }`}
      >
        <SplitText
          text={title}
          stagger={0.05}
          highlightWords={highlightWords}
          highlightClassName={onDark ? "text-aurora-gradient" : "text-leaf-ink-gradient"}
        />
      </h2>
      {intro && (
        <Reveal delay={0.25}>
          <p
            className={`mt-5 text-base leading-relaxed md:text-lg ${
              onDark ? "text-white/70" : "text-charcoal/70"
            }`}
          >
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  );
}
