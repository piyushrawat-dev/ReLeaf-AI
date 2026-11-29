/**
 * SplitText: headline reveal that lifts each word (or character) out of a
 * clipping mask in a short stagger.
 * design.md §2.3 (Fraunces display headings), §7 (subtle, purposeful motion,
 * prefers-reduced-motion respected).
 *
 * Accessibility: the full sentence is rendered once as visually hidden text;
 * the animated, split copy is aria-hidden so screen readers never hear it
 * letter by letter.
 *
 * Hydration: same contract as <Reveal>. The server always renders the hidden
 * start state (`opacity:0` + offset, which the <noscript> rule in
 * app/layout.tsx forces visible). The reduced-motion branch uses the same
 * `initial` and then snaps to visible with a zero-duration transition.
 */

"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

type SplitTag = "h1" | "h2" | "h3" | "p" | "span" | "div";

interface SplitTextProps {
  text: string;
  as?: SplitTag;
  className?: string;
  /** Split granularity */
  by?: "word" | "char";
  /** Seconds between each segment */
  stagger?: number;
  /** Delay before the first segment, in seconds */
  delay?: number;
  /** Play on mount instead of when scrolled into view */
  immediate?: boolean;
  /** Zero-based word indexes that receive `highlightClassName` */
  highlightWords?: number[];
  highlightClassName?: string;
}

const containerVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const segmentVariants: Variants = {
  hidden: { opacity: 0, y: "105%", rotate: 4 },
  visible: { opacity: 1, y: "0%", rotate: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

const reducedSegmentVariants: Variants = {
  hidden: { opacity: 0, y: "105%", rotate: 4 },
  visible: { opacity: 1, y: "0%", rotate: 0, transition: { duration: 0 } },
};

export function SplitText({
  text,
  as = "span",
  className,
  by = "word",
  stagger,
  delay = 0,
  immediate = false,
  highlightWords = [],
  highlightClassName = "",
}: SplitTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;
  const words = text.split(/\s+/).filter(Boolean);
  const step = stagger ?? (by === "char" ? 0.025 : 0.07);
  const variants = prefersReducedMotion ? reducedSegmentVariants : segmentVariants;

  const trigger = prefersReducedMotion
    ? { animate: "visible" }
    : immediate
      ? { animate: "visible" }
      : { whileInView: "visible", viewport: { once: true, margin: "0px 0px -10% 0px" } };

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        className="inline"
        variants={containerVariants(prefersReducedMotion ? 0 : step, prefersReducedMotion ? 0 : delay)}
        initial="hidden"
        {...trigger}
      >
        {words.map((word, wi) => {
          const highlight = highlightWords.includes(wi) ? highlightClassName : "";
          return (
            <span key={`${word}-${wi}`}>
              {/* Mask: clip the rising segment; padding keeps descenders visible */}
              <span className="inline-flex overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                {by === "char" ? (
                  Array.from(word).map((ch, ci) => (
                    <motion.span key={ci} variants={variants} className={`inline-block will-change-transform ${highlight}`}>
                      {ch}
                    </motion.span>
                  ))
                ) : (
                  <motion.span variants={variants} className={`inline-block will-change-transform ${highlight}`}>
                    {word}
                  </motion.span>
                )}
              </span>
              {wi < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}
