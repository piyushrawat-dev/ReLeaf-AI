/**
 * Screen 3: Restoration Plan
 * PRD §17.3 Screen 3, design.md §4 Screen 3
 *
 * The flow ends on restoration, not damage (design.md §1). Shows the
 * animated target ÷ survival = planting requirement equation, the
 * ecological-equivalence callout, a seedling-to-tree horizon timeline and
 * location considerations. Reads PLACEHOLDER_RESTORATION and
 * PLACEHOLDER_CONSIDERATIONS from lib/data/placeholder.ts (phase 2 swaps in
 * real output with the same RestorationReport shape).
 */

import { Sprout } from "lucide-react";
import { RestorationSummaryCard } from "@/components/RestorationSummaryCard";
import { PageHeader } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { ScreenNav } from "@/components/screen/ScreenNav";
import {
  PLACEHOLDER_CONSIDERATIONS,
  PLACEHOLDER_RESTORATION,
} from "@/lib/data/placeholder";

export default function RestorationPage() {
  return (
    <ScreenShell width="wide" accent="earth">
      <PageHeader
        eyebrow="Step 3 of 5 · Restoration"
        icon={<Sprout className="h-3.5 w-3.5" />}
        title="Restoration Plan"
        subtitle="Preliminary restoration planting scenario"
      />

      <RestorationSummaryCard
        report={PLACEHOLDER_RESTORATION}
        locationConsiderations={PLACEHOLDER_CONSIDERATIONS}
      />

      <ScreenNav
        back={{ href: "/impact", label: "Back to Impact" }}
        next={{ href: "/explanation", label: "View AI Explanation" }}
      />
    </ScreenShell>
  );
}
