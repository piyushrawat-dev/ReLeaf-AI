/**
 * Reveal primitives: fade + rise entrance when content scrolls into view.
 * design.md §7: motion is subtle and purposeful; every primitive checks
 * useReducedMotion() and, when motion is reduced, snaps to the visible state
 * on mount without animating.
 *
 * Hydration: the server cannot know the user's motion preference, so it
 * always renders the hidden start state (`opacity:0` + offset). Both branches
 * use that same `initial` so the client's first render produces identical
 * attributes; the reduced branch then jumps to visible with a zero-duration
 * transition.
 *
 * - <Reveal>      single element fade/rise (optional delay)
 * - <RevealGroup> parent that staggers its <RevealItem> children
 * - <RevealItem>  child of RevealGroup
 */

"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

type RevealTag = "div" | "section" | "li" | "ul" | "ol" | "article" | "header" | "span" | "p";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Delay before the entrance starts, in seconds */
  delay?: number;
  /** Vertical offset to rise from, in px */
  y?: number;
  /** Trigger on mount instead of on scroll into view */
  immediate?: boolean;
  as?: RevealTag;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  immediate = false,
  as = "div",
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = motion[as];
  const target = { opacity: 1, y: 0 };

  // Same `initial` as the animated branch (see file header), then snap to
  // visible on mount regardless of viewport.
  if (prefersReducedMotion) {
    return (
      <MotionTag className={className} initial={{ opacity: 0, y }} animate={target} transition={{ duration: 0 }}>
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate
        ? { animate: target }
        : { whileInView: target, viewport: { once: true, margin: "0px 0px -10% 0px" } })}
      transition={{ duration: 0.7, ease: EASE_OUT, delay }}
    >
      {children}
    </MotionTag>
  );
}

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  /** Seconds between each child entrance */
  stagger?: number;
  /** Delay before the first child, in seconds */
  delay?: number;
  immediate?: boolean;
  as?: RevealTag;
  /** Accessible name, e.g. for a list of chips */
  "aria-label"?: string;
}

const groupVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

const reducedItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  immediate = false,
  as = "div",
  "aria-label": ariaLabel,
}: RevealGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = motion[as];

  // Reduced motion: same "hidden" start as the server markup, then switch to
  // "visible" on mount with no stagger; RevealItems use zero-duration variants.
  if (prefersReducedMotion) {
    return (
      <MotionTag
        className={className}
        aria-label={ariaLabel}
        variants={groupVariants(0, 0)}
        initial="hidden"
        animate="visible"
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      aria-label={ariaLabel}
      variants={groupVariants(stagger, delay)}
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: { once: true, margin: "0px 0px -10% 0px" } })}
    >
      {children}
    </MotionTag>
  );
}

interface RevealItemProps {
  children: ReactNode;
  className?: string;
  as?: RevealTag;
}

export function RevealItem({ children, className, as = "div" }: RevealItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      variants={prefersReducedMotion ? reducedItemVariants : itemVariants}
    >
      {children}
    </MotionTag>
  );
}
