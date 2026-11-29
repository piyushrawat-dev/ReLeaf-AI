/**
 * Screen 4: AI Explanation
 * PRD §17.3 Screen 4, design.md §4 Screen 4
 *
 * Shows the AI-generated explanation in a panel that is visually distinct
 * from the calculated cards on Screens 2-3, with a legend that names the
 * two sources. Reads PLACEHOLDER_EXPLANATION from lib/data/placeholder.ts;
 * phase 2 connects the real AI response (same AIExplanation shape).
 */

import { Bot, Calculator } from "lucide-react";
import { AIExplanationPanel } from "@/components/AIExplanationPanel";
import { PageHeader, Reveal } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ScreenNav } from "@/components/screen/ScreenNav";
import { PLACEHOLDER_EXPLANATION } from "@/lib/data/placeholder";

export default function ExplanationPage() {
  return (
    <ScreenShell accent="ai">
      <PageHeader
        eyebrow="Step 4 of 5 · Explanation"
        icon={<Bot className="h-3.5 w-3.5" />}
        title="What This Means"
        subtitle="AI-generated interpretation of your calculated results"
      />

      {/* Source legend: calculated vs AI-generated */}
      <Reveal immediate delay={0.15}>
        <ul aria-label="How to read this screen" className="mb-6 flex flex-wrap gap-3 text-xs text-charcoal/65">
          <li className="inline-flex items-center gap-2 rounded-full border border-earth/15 bg-white px-3 py-1.5">
            <Calculator className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Numbers: calculated by formulas
          </li>
          <li className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1.5">
            <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Words: written by AI
          </li>
        </ul>
      </Reveal>

      <AIExplanationPanel
        explanation={PLACEHOLDER_EXPLANATION}
        isLoading={false}
      />

      <ScreenNav
        back={{ href: "/restoration", label: "Back to Restoration Plan" }}
        next={{ href: "/responsible-ai", label: "Responsible AI" }}
        nextVariant="quiet"
      />
    </ScreenShell>
  );
}
