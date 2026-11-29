/**
 * Screen 5: Responsible AI
 * PRD §21, design.md §4 Screen 5
 *
 * Static informational screen with an animated grid of principle cards.
 * Content sourced directly from PRD §21. "Start New Analysis" -> /analyze.
 */

import { ShieldCheck } from "lucide-react";
import { ResponsibleAISection } from "@/components/ResponsibleAISection";
import { PageHeader } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ScreenNav } from "@/components/screen/ScreenNav";

export default function ResponsibleAIPage() {
  return (
    <ScreenShell width="wide">
      <PageHeader
        step={5}
        eyebrow="Responsible AI"
        icon={<ShieldCheck className="h-3.5 w-3.5" />}
        title="Responsible AI in ReLeaf AI"
        subtitle="How we approach transparency, fairness, and ethical AI use"
      />

      <ResponsibleAISection />

      <ScreenNav
        back={{ href: "/explanation", label: "Back to AI Explanation" }}
        next={{ href: "/analyze", label: "Start New Analysis" }}
      />
    </ScreenShell>
  );
}
