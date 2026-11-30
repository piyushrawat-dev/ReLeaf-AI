/**
 * GrowthTimeline: restoration horizon as a static ordered list.
 * PRD §12.3 (restoration is a multi-year process with monitoring),
 * design.md §4 Screen 3.
 *
 * Each stage is one list item with its time span, title and one sentence.
 * Works for any number of stages; `stages` defaults to the engine's
 * RESTORATION_STAGES and the Restoration screen passes the stages returned
 * by /api/analyze. No icons and no animation.
 */

import { RESTORATION_STAGES } from "@/lib/calculations/constants";

export interface GrowthStage {
  when: string;
  title: string;
  body: string;
}

interface GrowthTimelineProps {
  stages?: readonly GrowthStage[];
}

export function GrowthTimeline({ stages = RESTORATION_STAGES }: GrowthTimelineProps) {
  return (
    <ol className="divide-y divide-charcoal/10 border-y border-charcoal/10">
      {stages.map((stage) => (
        <li key={stage.title} className="grid gap-1 py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
          <p className="metric-value text-sm text-charcoal/70">{stage.when}</p>
          <div>
            <p className="text-sm font-semibold text-charcoal">{stage.title}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-charcoal/80">{stage.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
