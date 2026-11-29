/**
 * Screen 3: Restoration Plan
 * PRD §17.3 Screen 3, design.md §4 Screen 3
 *
 * The flow ends on restoration, not damage (design.md §1). Server page
 * shell; the body (components/restoration/RestorationView.tsx) shows the
 * saved analysis: target ÷ survival = planting requirement, the
 * ecological-equivalence callout, the horizon timeline and location
 * considerations. Without a saved analysis it shows an empty state.
 */

import { Sprout } from "lucide-react";
import { PageHeader } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { RestorationView } from "@/components/restoration/RestorationView";

export default function RestorationPage() {
  return (
    <ScreenShell width="wide" accent="earth">
      <PageHeader
        step={3}
        eyebrow="Restoration"
        icon={<Sprout className="h-3.5 w-3.5" />}
        title="Restoration Plan"
        subtitle="Preliminary restoration planting scenario"
      />
      <RestorationView />
    </ScreenShell>
  );
}
