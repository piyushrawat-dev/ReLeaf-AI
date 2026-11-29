/**
 * ScrollProgress: thin leaf-gradient bar showing how far the page has been
 * scrolled. design.md §5 (global header), §7 (motion).
 *
 * The bar tracks scroll directly, which is not a motion trigger, but the
 * spring smoothing is dropped under prefers-reduced-motion. Starts at
 * scaleX(0) on server and client, so hydration matches. Decorative:
 * aria-hidden (step progress is announced by the step links instead).
 */

"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "./media";

interface ScrollProgressProps {
  className?: string;
}

export function ScrollProgress({ className = "" }: ScrollProgressProps) {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      className={`h-[3px] origin-left bg-linear-to-r from-secondary via-secondary-light to-amber ${className}`}
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  );
}
