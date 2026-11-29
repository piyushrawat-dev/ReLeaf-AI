/**
 * SpotlightCard: card surface with a pointer-following radial highlight and
 * an optional subtle 3D tilt.
 * design.md §1 (numbers live on calm white cards: the effect is a soft glow
 * only, never moving the figures out of place), §7 (motion respects
 * prefers-reduced-motion).
 *
 * The highlight position is written to CSS variables (--mx / --my) on the
 * element, so pointer moves never re-render React. Tilt and spotlight are
 * skipped for coarse pointers (touch) and under reduced motion.
 *
 * Hydration: tilt starts at 0deg on both server and client; the media hooks
 * return false until after hydration.
 */

"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer, usePrefersReducedMotion } from "./media";

type SpotlightTag = "div" | "article" | "li" | "section";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  as?: SpotlightTag;
  /** Max tilt in degrees; 0 disables tilt */
  tilt?: number;
  /** Highlight color, any CSS color */
  spotlightColor?: string;
}

const SPRING = { stiffness: 220, damping: 22, mass: 0.6 };

export function SpotlightCard({
  children,
  className = "",
  as = "div",
  tilt = 0,
  spotlightColor,
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const interactive = finePointer && !reduced;

  const rotateX = useSpring(useMotionValue(0), SPRING);
  const rotateY = useSpring(useMotionValue(0), SPRING);
  const MotionTag = motion[as];

  function handleMove(event: PointerEvent<HTMLElement>) {
    const node = ref.current;
    if (!node || !interactive || event.pointerType !== "mouse") return;
    const rect = node.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    node.style.setProperty("--mx", `${x}px`);
    node.style.setProperty("--my", `${y}px`);
    if (tilt > 0) {
      rotateY.set(((x / rect.width) - 0.5) * 2 * tilt);
      rotateX.set(((y / rect.height) - 0.5) * -2 * tilt);
    }
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <MotionTag
      ref={ref as never}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`group/spotlight relative ${className}`}
      style={{
        rotateX: tilt > 0 ? rotateX : 0,
        rotateY: tilt > 0 ? rotateY : 0,
        transformPerspective: 1000,
        ...(spotlightColor ? { ["--spot-color" as string]: spotlightColor } : {}),
      }}
    >
      {interactive && (
        <span
          aria-hidden="true"
          className="spotlight-overlay pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
        />
      )}
      <div className="relative z-[1] h-full">{children}</div>
    </MotionTag>
  );
}
