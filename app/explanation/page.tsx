/**
 * Screen 4: AI Explanation
 * PRD §17.3 Screen 4, design.md §4 Screen 4
 *
 * Server page shell; the body (components/explanation/ExplanationView.tsx)
 * requests the AI explanation for the saved analysis from POST /api/explain
 * and shows it in a panel that is visually distinct from the calculated
 * cards on Screens 2-3, with a legend that names the two sources.
 */

import { PageHeader } from "@/components/screen/PageHeader";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ExplanationView } from "@/components/explanation/ExplanationView";

export default function ExplanationPage() {
  return (
    <ScreenShell>
      <PageHeader
        title="What this means"
        description="A plain-language reading of your calculated results, written by AI. The numbers come from the formulas, not the AI."
      />
      <ExplanationView />
    </ScreenShell>
  );
}
