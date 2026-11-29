/**
 * Shared motion helpers for the Home page sections.
 * design.md §7 (Motion and Accessibility): entrances use one easing curve;
 * under prefers-reduced-motion every transition collapses to zero duration
 * so elements land on their final state without animating.
 *
 * Hydration contract (same as components/motion/Reveal.tsx): callers always
 * pass the same `initial` on server and client and only swap the transition,
 * so the server HTML and the first client render match.
 */

import type { Transition } from "motion/react";

export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Viewport options for one-shot scroll-triggered entrances. */
export const IN_VIEW = { once: true, margin: "0px 0px -10% 0px" } as const;

/** Returns `transition`, or an instant transition when motion is reduced. */
export function tx(reduced: boolean | null, transition: Transition): Transition {
  return reduced ? { duration: 0 } : transition;
}
