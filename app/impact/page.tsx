/**
 * Screen 2: Impact Dashboard
 * PRD §17.3 Screen 2, design.md §4 Screen 2
 *
 * Server page shell: the header renders on the server, the body
 * (components/impact/ImpactView.tsx) reads the AnalysisResult that /analyze
 * received from POST /api/analyze and saved in the browser session. Without
 * a saved analysis the body shows an empty state linking to /analyze.
 */

import { BarChart3 } from "lucide-react";
import { AssumptionBadge } from "@/components/AssumptionBadge";
import { PageHeader } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ImpactView } from "@/components/impact/ImpactView";

export default function ImpactPage() {
  return (
    <ScreenShell>
      <PageHeader
        step={2}
        eyebrow="Impact"
        icon={<BarChart3 className="h-3.5 w-3.5" />}
        title="Impact Dashboard"
        subtitle="Estimated environmental impact of tree removal"
        aside={<AssumptionBadge>Model-based estimates</AssumptionBadge>}
      />
      <ImpactView />
    </ScreenShell>
  );
}
