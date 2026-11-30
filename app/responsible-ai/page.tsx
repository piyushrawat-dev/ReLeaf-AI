/**
 * Screen 5: Responsible AI
 * PRD §21, design.md §4 Screen 5
 *
 * Informational screen listing the responsible AI principles; the copy is
 * fixed and the sections reveal on scroll (ResponsibleAISection).
 * Content sourced directly from PRD §21. "Start a new analysis" links to /analyze.
 */

import { ResponsibleAISection } from "@/components/ResponsibleAISection";
import { PageHeader } from "@/components/screen/PageHeader";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ScreenNav } from "@/components/screen/ScreenNav";

export default function ResponsibleAIPage() {
  return (
    <ScreenShell width="wide">
      <PageHeader
        title="Responsible AI in ReLeaf AI"
        description="How the tool separates calculated figures from AI-written text, and where its limits are."
      />

      <ResponsibleAISection />

      <ScreenNav
        back={{ href: "/explanation", label: "Back to explanation" }}
        next={{ href: "/analyze", label: "Start a new analysis" }}
      />
    </ScreenShell>
  );
}
