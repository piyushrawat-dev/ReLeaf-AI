/**
 * Home page: explains what ReLeaf AI does, fully animated.
 * PRD §1-§3 (summary, problem, goals), §6 (users), §11-§12 (calculation and
 * restoration models), §21 (Responsible AI). design.md §2 and §7.
 *
 * Server Component composing client sections from components/home/.
 * The Home header is a fixed transparent overlay, so the page opens with
 * the dark Hero (padded below the header). Single h1 lives in Hero.
 */

import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { CalculationPipeline } from "@/components/home/CalculationPipeline";
import { RestorationExample } from "@/components/home/RestorationExample";
import { PrincipleSection } from "@/components/home/PrincipleSection";
import { AudienceSection } from "@/components/home/AudienceSection";
import { FinalCTA } from "@/components/home/FinalCTA";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <HowItWorks />
      <CalculationPipeline />
      <RestorationExample />
      <PrincipleSection />
      <AudienceSection />
      <FinalCTA />
    </main>
  );
}
