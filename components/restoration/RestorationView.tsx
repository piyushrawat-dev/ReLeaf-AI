/**
 * RestorationView: body of Screen 3 (Restoration Plan).
 * PRD §12 (Restoration Model), §13 (location considerations), §18,
 * design.md §4 Screen 3.
 *
 * Passes the saved AnalysisResult to RestorationSummaryCard: the restoration
 * report, the engine's location considerations, the unsupported-location
 * flag and the restoration stages.
 */

"use client";

import { RestorationSummaryCard } from "@/components/RestorationSummaryCard";
import { AnalysisGate } from "@/components/screen/AnalysisGate";
import { ScreenNav } from "@/components/screen/ScreenNav";

export function RestorationView() {
  return (
    <AnalysisGate subject="restoration plan">
      {({ result }) => (
        <>
          <RestorationSummaryCard
            report={result.restoration}
            locationConsiderations={result.considerations.items}
            locationUnsupported={!result.considerations.locationSupported}
            stages={result.stages}
          />
          <ScreenNav
            back={{ href: "/impact", label: "Back to impact" }}
            next={{ href: "/explanation", label: "Read the explanation" }}
          />
        </>
      )}
    </AnalysisGate>
  );
}
