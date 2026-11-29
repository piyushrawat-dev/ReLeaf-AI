/**
 * Screen 4: AI Explanation
 * PRD §17.3 Screen 4, design.md §4 Screen 4
 *
 * Server page shell; the body (components/explanation/ExplanationView.tsx)
 * requests the AI explanation for the saved analysis from POST /api/explain
 * and shows it in a panel that is visually distinct from the calculated
 * cards on Screens 2-3, with a legend that names the two sources.
 */

import { Bot } from "lucide-react";
import { PageHeader } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ExplanationView } from "@/components/explanation/ExplanationView";

export default function ExplanationPage() {
  return (
    <ScreenShell accent="ai">
      <PageHeader
        step={4}
        eyebrow="Explanation"
        icon={<Bot className="h-3.5 w-3.5" />}
        title="What This Means"
        subtitle="AI-generated interpretation of your calculated results"
      />
      <ExplanationView />
    </ScreenShell>
  );
}
