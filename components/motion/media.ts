/**
 * Hydration-safe prefers-reduced-motion hook for components that render
 * different markup (not just different animation) under reduced motion.
 * design.md §7 (Motion): every animation has a final, motionless state that
 * is used when the user asks for reduced motion.
 *
 * The motion primitives themselves use motion's useReducedMotion() and keep
 * the same `initial` in both branches, so their markup never differs. This
 * hook is for callers that branch on the preference: it is built on
 * useSyncExternalStore with a server snapshot of `false`, so the server and
 * the client's hydration pass agree, then React re-renders with the real
 * browser value.
 */

"use client";

import { useSyncExternalStore } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** True when the user asked for reduced motion. `false` on the server. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}
