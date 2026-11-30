/**
 * SplitText: heading whose words rise into place one after another, once.
 * design.md §2.3 (Fraunces headings), §7 (Motion: word rise for the Home h1
 * and Home section h2s only; no highlighted words; reduced motion shows the
 * final heading).
 *
 * Accessibility: the full sentence is rendered once as visually hidden text,
 * and the animated word spans are aria-hidden, so screen readers read the
 * heading as one sentence.
 *
 * Hydration and no-JS: same contract as <Reveal>. The server renders the
 * start state (inline `opacity:0` plus offset), which the <noscript> rule in
 * app/layout.tsx forces visible when JavaScript is off.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE_OUT } from "./Reveal";

type SplitTag = "h1" | "h2" | "h3" | "p" | "span";

interface SplitTextProps {
  text: string;
  as?: SplitTag;
  className?: string;
  /** Seconds between each word */
  stagger?: number;
  /** Delay before the first word, in seconds */
  delay?: number;
  /** Play on mount instead of when scrolled into view */
  immediate?: boolean;
  id?: string;
}

const containerVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const wordVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};

const reducedWordVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

export function SplitText({
  text,
  as = "span",
  className,
  stagger = 0.06,
  delay = 0,
  immediate = false,
  id,
}: SplitTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;
  const words = text.split(/\s+/).filter(Boolean);

  const trigger =
    prefersReducedMotion || immediate
      ? { animate: "visible" }
      : { whileInView: "visible", viewport: { once: true, amount: 0.3 } };

  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        className="inline"
        variants={containerVariants(prefersReducedMotion ? 0 : stagger, prefersReducedMotion ? 0 : delay)}
        initial="hidden"
        {...trigger}
      >
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <motion.span
              variants={prefersReducedMotion ? reducedWordVariants : wordVariants}
              className="inline-block"
            >
              {word}
            </motion.span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
