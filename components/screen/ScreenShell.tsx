/**
 * ScreenShell: shared page shell for the five analysis screens.
 * design.md §1 (calculated numbers sit on bright "paper" report surfaces),
 * §2 (visual language), §7 (decorative motion, reduced motion respected),
 * §8 (no maps/GIS imagery).
 *
 * Provides the <main> landmark, a consistent max width and a light aurora
 * backdrop: slowly drifting mesh glows, a masked dot grid, faint grain, a few
 * pollen specks and swaying line-art leaves. All decoration is aria-hidden;
 * CSS loops stop under the global prefers-reduced-motion block and the
 * ParticleField is not rendered at all.
 */

import type { ReactNode } from "react";
import { ParticleField } from "@/components/motion/ParticleField";

type Accent = "leaf" | "ai" | "earth";

interface ScreenShellProps {
  children: ReactNode;
  /** Content max width: "narrow" is about 4xl, "wide" about 6xl */
  width?: "narrow" | "wide";
  /** Background accent: "leaf" (green glow), "ai" (cooler mist glow) or "earth" (warm sand) */
  accent?: Accent;
}

/** Three glow colours per accent: top centre, right, lower left */
const GLOW: Record<Accent, [string, string, string]> = {
  leaf: ["bg-secondary-light/60", "bg-amber-bg", "bg-secondary/20"],
  ai: ["bg-secondary/30", "bg-mist", "bg-primary-light/15"],
  earth: ["bg-sand", "bg-secondary-light/50", "bg-earth/15"],
};

function LeafLine({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M20 100C20 50 55 18 104 16c-2 49-34 84-84 84Z" />
      <path d="M20 100 78 42M44 76l-1-20M58 62l-1-18M44 76l20-1M58 62l18-1" />
    </svg>
  );
}

export function ScreenShell({ children, width = "narrow", accent = "leaf" }: ScreenShellProps) {
  const [glowA, glowB, glowC] = GLOW[accent];

  return (
    <main className="relative isolate flex-1 overflow-clip px-4 pb-16 pt-8 sm:px-6 md:pb-24 md:pt-12">
      <div aria-hidden="true" className="bg-aurora-light pointer-events-none absolute inset-0 -z-10">
        {/* Drifting mesh glows */}
        <div className={`aurora-blob animate-aurora -top-40 left-1/2 h-96 w-[52rem] max-w-[150vw] -translate-x-1/2 ${glowA}`} />
        <div className={`aurora-blob animate-aurora-slow -right-32 top-1/4 h-80 w-80 ${glowB}`} />
        <div className={`aurora-blob animate-aurora -left-40 top-2/3 h-96 w-96 ${glowC}`} />

        {/* Texture */}
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="bg-grain absolute inset-0 opacity-[0.04]" />

        {/* Pollen in the upper band only, so it never sits behind long reports */}
        <ParticleField variant="pollen" count={14} className="absolute inset-x-0 top-0 h-[28rem]" />

        {/* Line-art leaf accents */}
        <LeafLine className="animate-leaf-sway absolute -right-6 top-6 hidden h-40 w-40 origin-bottom-left text-primary/[0.08] md:block" />
        <LeafLine className="animate-float-slow absolute -left-10 top-[36rem] hidden h-28 w-28 -scale-x-100 text-primary/[0.06] lg:block" />
      </div>

      <div className={`mx-auto w-full ${width === "wide" ? "max-w-6xl" : "max-w-4xl"}`}>{children}</div>
    </main>
  );
}
