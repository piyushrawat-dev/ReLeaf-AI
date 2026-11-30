/**
 * ScreenShell: shared page shell for the five analysis screens.
 * design.md §1 (calculated numbers sit on plain report surfaces), §2
 * (visual language), §8 (no maps/GIS imagery).
 *
 * Provides the <main> landmark with consistent padding and a max width on
 * the plain page background. No decoration.
 */

import type { ReactNode } from "react";

interface ScreenShellProps {
  children: ReactNode;
  /** Content max width: "narrow" is about 4xl, "wide" about 6xl */
  width?: "narrow" | "wide";
}

export function ScreenShell({ children, width = "narrow" }: ScreenShellProps) {
  return (
    <main className="flex-1 px-4 pb-16 pt-8 sm:px-6 md:pb-20 md:pt-10">
      <div className={`mx-auto w-full ${width === "wide" ? "max-w-6xl" : "max-w-4xl"}`}>{children}</div>
    </main>
  );
}
