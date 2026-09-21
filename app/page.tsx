/**
 * Screen 1 — Landing / Input
 * PRD §17.3 Screen 1, design.md §4 Screen 1
 * 
 * Centered single-column form, generous whitespace, hero tagline at top.
 * Business logic connection happens in Stage 4.
 */

"use client";

import { InputForm } from "@/components/InputForm";
import type { TreeInput } from "@/lib/types";

export default function HomePage() {
  const handleSubmit = (data: TreeInput) => {
    // Stage 4: will POST to /api/analyze and navigate to /impact
    console.log("Form submitted (Stage 4 will connect this):", data);
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-start px-4 py-8 md:py-12">
      <div className="w-full max-w-xl">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-heading text-primary mb-3 leading-tight">
            ReLeaf AI
          </h1>
          <p className="text-lg text-charcoal/60 font-body">
            Measure the impact. Plan the restoration.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-earth/15 p-6 md:p-8">
          <InputForm onSubmit={handleSubmit} />
        </div>

        {/* SDG Alignment note */}
        <div className="mt-6 text-center">
          <p className="text-xs text-charcoal/40">
            Aligned with{" "}
            <span className="font-medium">SDG 15 — Life on Land</span>
            {" "}and{" "}
            <span className="font-medium">SDG 13 — Climate Action</span>
          </p>
        </div>
      </div>
    </main>
  );
}
