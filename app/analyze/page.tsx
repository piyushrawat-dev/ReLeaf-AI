/**
 * Screen 1: Input (moved from / to /analyze in the UI redesign)
 * PRD §17.3 Screen 1, design.md §4 Screen 1
 *
 * Two-column layout on desktop: the grouped InputForm on the left and a
 * "What happens next" panel on the right (stacks below the form on mobile).
 * Business logic (POST /api/analyze and navigation to /impact) is connected
 * in phase 2; the submit handler is a console.log stub until then.
 */

"use client";

import { ClipboardList, Calculator, Sprout, Bot, ShieldCheck, Lock } from "lucide-react";
import { InputForm } from "@/components/InputForm";
import { PageHeader, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import type { TreeInput } from "@/lib/types";

const NEXT_STEPS = [
  {
    icon: Calculator,
    title: "Calculate the impact",
    body: "Biomass, carbon stock, CO₂e, annual sequestration loss and canopy loss, from documented formulas.",
  },
  {
    icon: Sprout,
    title: "Plan the restoration",
    body: "A survival-adjusted planting requirement with its derivation shown, plus a multi-year horizon.",
  },
  {
    icon: Bot,
    title: "Explain with AI",
    body: "Plain-language interpretation, assumptions and limitations. The AI never changes a number.",
    ai: true,
  },
];

export default function AnalyzePage() {
  const handleSubmit = (data: TreeInput) => {
    // Phase 2: will POST to /api/analyze and navigate to /impact
    console.log("Form submitted (phase 2 will connect this):", data);
  };

  return (
    <ScreenShell width="wide">
      <PageHeader
        eyebrow="Step 1 of 5 · Input"
        icon={<ClipboardList className="h-3.5 w-3.5" />}
        title="Describe the trees proposed for removal"
        subtitle="Enter a few details. We estimate the environmental impact and build a restoration planting plan."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <Reveal delay={0.15} immediate>
          <InputForm onSubmit={handleSubmit} />
        </Reveal>

        <aside aria-labelledby="next-steps-title" className="lg:sticky lg:top-28 lg:self-start">
          <Reveal delay={0.3} immediate>
            <div className="relative overflow-hidden rounded-2xl bg-forest-gradient p-6 text-white shadow-lift animate-gradient-drift">
              <div className="absolute inset-0 bg-grain" aria-hidden="true" />
              <h2 id="next-steps-title" className="relative text-lg text-white">
                What happens next
              </h2>
              <RevealGroup as="ol" delay={0.45} stagger={0.12} immediate className="relative mt-5 space-y-5">
                {NEXT_STEPS.map(({ icon: Icon, title, body, ai }, i) => (
                  <RevealItem as="li" key={title} className="flex gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        ai ? "bg-secondary/25 text-secondary-light" : "bg-white/10 text-secondary-light"
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        <span className="sr-only">Step {i + 2}: </span>
                        {title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/65">{body}</p>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </Reveal>

          <Reveal delay={0.5} immediate>
            <ul className="mt-4 space-y-3 rounded-2xl border border-earth/15 bg-white/80 p-5 text-xs leading-relaxed text-charcoal/60 backdrop-blur-sm">
              <li className="flex gap-2.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-light" aria-hidden="true" />
                No personal data needed. Inputs are location names and tree metrics only.
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-light" aria-hidden="true" />
                Decision support, not a formal Environmental Impact Assessment.
              </li>
            </ul>
            <p className="mt-4 text-center text-xs text-charcoal/50 lg:text-left">
              Aligned with{" "}
              <span className="font-medium text-primary-light">SDG 15: Life on Land</span>
              {" "}and{" "}
              <span className="font-medium text-primary-light">SDG 13: Climate Action</span>
            </p>
          </Reveal>
        </aside>
      </div>
    </ScreenShell>
  );
}
