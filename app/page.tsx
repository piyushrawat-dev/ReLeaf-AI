/**
 * Home page: a short, factual overview of ReLeaf AI.
 * PRD §1-§3 (summary, problem, goals), §6 (users), §11-§12 (calculation and
 * restoration models), §21 (Responsible AI). design.md §2 and §7.
 *
 * Server Component composing static sections from components/home/:
 * Intro (the single h1, entry links and the worked example with figures
 * from EXAMPLE_RESULT) -> HowItWorks (four steps) -> CalculationMethod
 * (formula chain with sources from constants.ts) -> Limitations (limits,
 * audience and closing link). No client JavaScript and no motion.
 */

import { Intro } from "@/components/home/Intro";
import { HowItWorks } from "@/components/home/HowItWorks";
import { CalculationMethod } from "@/components/home/CalculationMethod";
import { Limitations } from "@/components/home/Limitations";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Intro />
      <HowItWorks />
      <CalculationMethod />
      <Limitations />
    </main>
  );
}
