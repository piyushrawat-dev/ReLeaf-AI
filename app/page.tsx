/**
 * Home page: a short, factual overview of ReLeaf AI with purposeful motion.
 * PRD §1-§3 (summary, problem, goals), §6 (users), §11-§12 (calculation and
 * restoration models), §21 (Responsible AI). design.md §2, §4 (Home), §7.
 *
 * Server Component composing the sections in components/home/:
 * Intro (the single h1 with a word rise, entry links and the worked example
 * whose figures from EXAMPLE_RESULT count up) -> HowItWorks (four steps
 * with a sticky product window on desktop) -> RestorationExample (animated
 * planting equation and filling grid) -> CalculationMethod (drawn chain and
 * the formula table with sources from constants.ts) -> Limitations ->
 * ClosingCTA (solid green band with a growing seedling). Animated parts
 * are small client components; required disclaimers stay static.
 */

import { Intro } from "@/components/home/Intro";
import { HowItWorks } from "@/components/home/HowItWorks";
import { RestorationExample } from "@/components/home/RestorationExample";
import { CalculationMethod } from "@/components/home/CalculationMethod";
import { Limitations } from "@/components/home/Limitations";
import { ClosingCTA } from "@/components/home/ClosingCTA";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Intro />
      <HowItWorks />
      <RestorationExample />
      <CalculationMethod />
      <Limitations />
      <ClosingCTA />
    </main>
  );
}
