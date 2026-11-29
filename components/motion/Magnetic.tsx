/**
 * Magnetic: wrapper that pulls its child (usually a primary CTA such as a
 * next/link) slightly toward the pointer, then springs back.
 * design.md §7: decorative micro-interaction; keyboard focus, tab order and
 * the link's accessible name are untouched because only a transform is
 * applied to a wrapping inline-block span. Disabled for touch / coarse
 * pointers and under prefers-reduced-motion.
 */

"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer, usePrefersReducedMotion } from "./media";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** Fraction of the pointer offset applied to the child (0 to 1) */
  strength?: number;
}

const SPRING = { stiffness: 260, damping: 18, mass: 0.5 };

export function Magnetic({ children, className = "", strength = 0.3 }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);

  function handleMove(event: PointerEvent<HTMLSpanElement>) {
    const node = ref.current;
    if (!node || reduced || !finePointer || event.pointerType !== "mouse") return;
    const rect = node.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.span
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      className={`inline-block ${className}`}
      style={{ x, y }}
    >
      {children}
    </motion.span>
  );
}
