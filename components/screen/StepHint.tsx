/**
 * StepHint: "Step 2 of 5" progress hint with five mini dots, shown in
 * ScreenNav. design.md §4 (five-screen flow), §5 (step navigation).
 *
 * Reads the current route so screens do not have to pass their index.
 * Renders nothing outside the five analysis routes. Static markup (no
 * motion), so it is identical on server and client.
 */

"use client";

import { usePathname } from "next/navigation";
import { STEPS } from "@/components/ScenarioStepper";

export function StepHint() {
  const pathname = usePathname();
  const index = STEPS.findIndex((s) => s.href === pathname);
  if (index < 0) return null;

  return (
    <p className="flex items-center justify-center gap-3 text-xs font-medium text-charcoal/70">
      <span className="flex items-center gap-1" aria-hidden="true">
        {STEPS.map((step, i) => (
          <span
            key={step.href}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === index ? "w-5 bg-primary-light" : i < index ? "w-1.5 bg-secondary" : "w-1.5 bg-earth/30"
            }`}
          />
        ))}
      </span>
      <span className="metric-value">
        Step {index + 1} of {STEPS.length}
      </span>
    </p>
  );
}
