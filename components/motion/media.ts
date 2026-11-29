/**
 * Hydration-safe media query hooks for the showcase motion primitives.
 * design.md §7 (Motion and Accessibility): animation is decorative and must
 * switch off under prefers-reduced-motion; pointer effects (tilt, magnetic)
 * only apply to fine pointers.
 *
 * Built on useSyncExternalStore with a server snapshot of `false`: the server
 * and the client's hydration pass render the same markup, then React
 * re-renders with the real browser value. This avoids attribute mismatches
 * that a plain matchMedia read during render would cause.
 */

"use client";

import { useSyncExternalStore } from "react";

function subscribeTo(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const subscribeReduced = subscribeTo(REDUCED_QUERY);
const subscribeFinePointer = subscribeTo(FINE_POINTER_QUERY);

const serverFalse = () => false;

/** True when the user asked for reduced motion. `false` on the server. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    serverFalse,
  );
}

/** True for a hovering, precise pointer (mouse / trackpad). `false` on the server. */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    subscribeFinePointer,
    () => window.matchMedia(FINE_POINTER_QUERY).matches,
    serverFalse,
  );
}
