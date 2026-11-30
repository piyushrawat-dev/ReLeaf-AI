/**
 * Root template: short cross-fade between routes.
 * design.md §3 (page changes), §7 (Motion).
 *
 * Uses React <ViewTransition> as described in
 * node_modules/next/dist/docs/01-app/02-guides/view-transitions.md. It only
 * animates client navigations, so the server HTML is never rendered in a
 * hidden start state, and browsers without the View Transitions API swap
 * pages instantly. The animation is opacity only (globals.css, `.page`
 * classes) and is switched off under prefers-reduced-motion.
 *
 * The template remounts on every navigation, so the `page` enter and exit
 * classes fire. The header and footer live in app/layout.tsx, outside this
 * wrapper: the header has its own view-transition-name and the root
 * snapshot (including the footer disclaimers) swaps without fading.
 */

import { ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
