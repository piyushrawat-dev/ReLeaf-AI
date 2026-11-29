/**
 * SmoothScroll: inertial smooth scrolling with Lenis for the showcase build.
 * design.md §7 (motion is optional polish; prefers-reduced-motion users keep
 * native scrolling).
 *
 * - Starts Lenis only when prefers-reduced-motion is not set, and stops /
 *   restarts it if the preference changes while the page is open.
 * - In-page hash links (e.g. "#how-it-works") are handled by Lenis `anchors`
 *   with an offset that clears the floating header.
 * - Clicking an internal link stops leftover inertia so Next.js route
 *   changes land at the top of the new page.
 * - Destroys the instance on unmount.
 *
 * Renders nothing, so it cannot affect hydration.
 */

"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export function SmoothScroll() {
  useEffect(() => {
    const mql = window.matchMedia(REDUCED_QUERY);
    let lenis: Lenis | null = null;

    const startLenis = () => {
      if (lenis || mql.matches) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        anchors: { offset: -96 },
        stopInertiaOnNavigate: true,
      });
    };

    const stopLenis = () => {
      lenis?.destroy();
      lenis = null;
    };

    const onPreferenceChange = () => (mql.matches ? stopLenis() : startLenis());

    startLenis();
    mql.addEventListener("change", onPreferenceChange);

    return () => {
      mql.removeEventListener("change", onPreferenceChange);
      stopLenis();
    };
  }, []);

  return null;
}
