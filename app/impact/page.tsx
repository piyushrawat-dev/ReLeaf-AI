/**
 * Screen 2: Impact Dashboard
 * PRD §17.3 Screen 2, design.md §4 Screen 2
 *
 * Server page shell: the header renders on the server, the body
 * (components/impact/ImpactView.tsx) reads the AnalysisResult that /analyze
 * received from POST /api/analyze and saved in the browser session. Without
 * a saved analysis the body shows an empty state linking to /analyze.
 */

import { AssumptionBadge } from "@/components/AssumptionBadge";
import { PageHeader } from "@/components/screen/PageHeader";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ImpactView } from "@/components/impact/ImpactView";

export default function ImpactPage() {
  return (
    <ScreenShell>
      <PageHeader
        title="Impact dashboard"
        description="Estimated carbon, sequestration and canopy impact of the trees proposed for removal."
        aside={<AssumptionBadge>Model-based estimates</AssumptionBadge>}
      />
      <ImpactView />
    </ScreenShell>
  );
}
