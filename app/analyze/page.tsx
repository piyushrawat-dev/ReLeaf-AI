/**
 * Screen 1: Input (moved from / to /analyze in the UI redesign)
 * PRD §17.3 Screen 1, design.md §4 Screen 1
 *
 * Centered single-column form with an animated header. Business logic
 * (POST /api/analyze and navigation to /impact) is connected in phase 2.
 */

"use client";

import { ClipboardList } from "lucide-react";
import { InputForm } from "@/components/InputForm";
import { PageHeader, Reveal } from "@/components/motion";
import type { TreeInput } from "@/lib/types";

export default function AnalyzePage() {
  const handleSubmit = (data: TreeInput) => {
    // Phase 2: will POST to /api/analyze and navigate to /impact
    console.log("Form submitted (phase 2 will connect this):", data);
  };

  return (
    <main className="relative flex-1 overflow-hidden px-4 py-10 md:py-14">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-secondary-light/50 blur-3xl animate-float-slow" />
      </div>

      <div className="mx-auto w-full max-w-xl">
        <PageHeader
          align="center"
          eyebrow="Step 1 of 5 · Input"
          icon={<ClipboardList className="h-3.5 w-3.5" />}
          title="Describe the trees proposed for removal"
          subtitle="Enter a few details. We estimate the environmental impact and build a restoration planting plan."
        />

        <Reveal delay={0.15} immediate>
          <div className="rounded-3xl border border-earth/15 bg-white/90 p-6 shadow-soft backdrop-blur-sm md:p-8">
            <InputForm onSubmit={handleSubmit} />
          </div>
        </Reveal>

        <Reveal delay={0.3} immediate className="mt-6 text-center">
          <p className="text-xs text-charcoal/50">
            Aligned with{" "}
            <span className="font-medium text-primary-light">SDG 15: Life on Land</span>
            {" "}and{" "}
            <span className="font-medium text-primary-light">SDG 13: Climate Action</span>
          </p>
        </Reveal>
      </div>
    </main>
  );
}
