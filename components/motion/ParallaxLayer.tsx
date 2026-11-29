/**
 * ParallaxLayer: shifts its children vertically as the layer scrolls
 * through the viewport, for depth in hero and section backdrops.
 * design.md §7: decorative motion only; never wrap numbers, disclaimers or
 * other content that must stay put. Disabled under prefers-reduced-motion.
 *
 * Hydration: usePrefersReducedMotion() returns false on the server and on the
 * hydration pass, so both render the same motion style; the client then
 * re-renders with the real preference.
 */

"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "./media";

interface ParallaxLayerProps {
  children?: ReactNode;
  className?: string;
  /**
   * Total travel in px across the scroll range. Positive values move the
   * layer slower than the page (background feel); negative values faster.
   */
  speed?: number;
  /** Mark purely decorative layers aria-hidden */
  decorative?: boolean;
}

export function ParallaxLayer({ children, className, speed = 80, decorative = false }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-speed / 2, speed / 2]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ y: reduced ? 0 : y }}
      aria-hidden={decorative || undefined}
    >
      {children}
    </motion.div>
  );
}
