/**
 * Home page: cinematic, scroll-driven showcase of what ReLeaf AI does.
 * PRD §1-§3 (summary, problem, goals), §6 (users), §11-§12 (calculation and
 * restoration models), §21 (Responsible AI). design.md §2 and §7.
 *
 * Server Component composing client sections from components/home/:
 * Hero (aurora, particles, parallax forest, animated tree, example stat
 * cards) -> ImpactMarquee (documented constants and example figures) ->
 * HowItWorks (sticky scrollytelling) -> CalculationPipeline (animated
 * formula flow) -> RestorationExample (equation, forest grid, equivalence
 * note, growth timeline) -> PrincipleSection (bento) -> AudienceSection
 * (audiences, Responsible AI, SDGs) -> FinalCTA.
 * Every example number comes from EXAMPLE_RESULT or a documented constant.
 * The Home header is a fixed overlay, so the page opens on the dark Hero.
 * The single h1 lives in Hero.
 */

import { Hero } from "@/components/home/Hero";
import { ImpactMarquee } from "@/components/home/ImpactMarquee";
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
      <ImpactMarquee />
      <HowItWorks />
      <CalculationPipeline />
      <RestorationExample />
      <PrincipleSection />
      <AudienceSection />
      <FinalCTA />
    </main>
  );
}
