/**
 * Root template: page transition between routes.
 * design.md §7 (Motion and Accessibility).
 *
 * Uses React <ViewTransition> (supported by the App Router's bundled React,
 * see node_modules/next/dist/docs/01-app/02-guides/view-transitions.md).
 * Chosen over a motion fade wrapper because:
 * - it only animates on client navigations, so the server HTML is never
 *   rendered in a hidden start state (no hydration or no-JS risk);
 * - browsers without View Transitions simply swap pages instantly;
 * - prefers-reduced-motion is handled in CSS (globals.css).
 *
 * The template remounts on every navigation, so the `page` enter / exit
 * classes fire. The header and footer live in app/layout.tsx, outside this
 * wrapper: the header is anchored with its own view-transition-name and the
 * root snapshot (including the footer disclaimer) swaps without fading.
 */

import { ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
