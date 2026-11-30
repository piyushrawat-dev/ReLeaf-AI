/**
 * Reveal primitives: a short fade and small rise when content scrolls into
 * view, played once.
 * design.md §7 (Motion): transform and opacity only, at most 24px, ease-out,
 * once; reduced motion shows the final state without animating; required
 * disclaimers are never wrapped in these primitives.
 *
 * Hydration and no-JS: the server cannot know the motion preference, so it
 * always renders the start state (inline `opacity:0` plus offset). Both
 * branches use the same `initial`, so the client's first render matches;
 * the reduced branch then snaps to visible with a zero-duration transition.
 * If JavaScript never runs, the <noscript> rule in app/layout.tsx forces
 * that start state visible.
 *
 * - <Reveal>      one element
 * - <RevealGroup> parent that staggers its <RevealItem> children
 * - <RevealItem>  child of RevealGroup
 */

"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DURATION = 0.55;
const RISE = 16;
const VIEWPORT = { once: true, amount: 0.25 } as const;

type RevealTag = "div" | "section" | "li" | "ul" | "ol" | "article" | "header" | "span" | "p" | "tbody" | "tr";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Delay before the entrance starts, in seconds */
  delay?: number;
  /** Vertical offset to rise from, in px (clamped to 24) */
  y?: number;
  /** Play on mount instead of on scroll into view */
  immediate?: boolean;
  as?: RevealTag;
  /** Accessible name reference, e.g. for a section */
  "aria-labelledby"?: string;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = RISE,
  immediate = false,
  as = "div",
  "aria-labelledby": labelledBy,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = motion[as];
  const initial = { opacity: 0, y: Math.min(y, 24) };
  const target = { opacity: 1, y: 0 };

  if (prefersReducedMotion) {
    return (
      <MotionTag
        className={className}
        aria-labelledby={labelledBy}
        initial={initial}
        animate={target}
        transition={{ duration: 0 }}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      aria-labelledby={labelledBy}
      initial={initial}
      {...(immediate ? { animate: target } : { whileInView: target, viewport: VIEWPORT })}
      transition={{ duration: DURATION, ease: EASE_OUT, delay }}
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
  /** Accessible name, e.g. for a list */
  "aria-label"?: string;
  /** Accessible name reference, e.g. for an article */
  "aria-labelledby"?: string;
}

const groupVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const itemVariants: Variants = {
  hidden: { opacity: 0, y: RISE },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION, ease: EASE_OUT } },
};

const reducedItemVariants: Variants = {
  hidden: { opacity: 0, y: RISE },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
};

export function RevealGroup({
  children,
  className,
  stagger = 0.07,
  delay = 0,
  immediate = false,
  as = "div",
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
}: RevealGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = motion[as];

  if (prefersReducedMotion) {
    return (
      <MotionTag
        className={className}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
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
      aria-labelledby={labelledBy}
      variants={groupVariants(stagger, delay)}
      initial="hidden"
      {...(immediate ? { animate: "visible" } : { whileInView: "visible", viewport: VIEWPORT })}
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
    <MotionTag className={className} variants={prefersReducedMotion ? reducedItemVariants : itemVariants}>
      {children}
    </MotionTag>
  );
}
