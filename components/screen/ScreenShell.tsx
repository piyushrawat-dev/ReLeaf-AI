/**
 * ScreenShell: shared page shell for the five analysis screens.
 * design.md §2 (visual language), §8 (no maps/GIS imagery).
 *
 * Provides the <main> landmark, a consistent max width and a soft ambient
 * background (masked dot grid, blurred leaf-tinted glows, a faint line-art
 * leaf). Decoration is aria-hidden and uses CSS animation only, which the
 * global prefers-reduced-motion block in globals.css disables.
 */

import type { ReactNode } from "react";

interface ScreenShellProps {
  children: ReactNode;
  /** Content max width: "narrow" ≈ 4xl, "wide" ≈ 6xl */
  width?: "narrow" | "wide";
  /** Background accent: "leaf" (green glow) or "ai" (cooler mist glow) */
  accent?: "leaf" | "ai" | "earth";
}

const GLOW: Record<NonNullable<ScreenShellProps["accent"]>, [string, string]> = {
  leaf: ["bg-secondary-light/50", "bg-amber-bg/80"],
  ai: ["bg-secondary/25", "bg-mist"],
  earth: ["bg-sand", "bg-secondary-light/40"],
};

export function ScreenShell({ children, width = "narrow", accent = "leaf" }: ScreenShellProps) {
  const [glowA, glowB] = GLOW[accent];

  return (
    <main className="relative isolate flex-1 overflow-hidden px-4 pb-16 pt-10 sm:px-6 md:pb-24 md:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        <div className={`absolute -top-32 left-1/2 h-80 w-[46rem] max-w-[140vw] -translate-x-1/2 rounded-full blur-3xl animate-float-slow ${glowA}`} />
        <div className={`absolute -right-24 top-1/3 h-72 w-72 rounded-full blur-3xl ${glowB}`} />
        {/* Faint line-art leaf accent */}
        <svg
          viewBox="0 0 120 120"
          className="absolute -right-6 top-6 hidden h-40 w-40 text-primary/[0.07] md:block animate-leaf-sway origin-bottom-left"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M20 100C20 50 55 18 104 16c-2 49-34 84-84 84Z" />
          <path d="M20 100 78 42M44 76l-1-20M58 62l-1-18M44 76l20-1M58 62l18-1" />
        </svg>
      </div>

      <div className={`mx-auto w-full ${width === "wide" ? "max-w-6xl" : "max-w-4xl"}`}>{children}</div>
    </main>
  );
}
