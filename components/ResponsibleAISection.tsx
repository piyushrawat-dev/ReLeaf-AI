/**
 * ResponsibleAISection: Screen 5 component
 * design.md §5: content component (fixed copy, scroll reveals only)
 * PRD §21: Responsible AI Requirements, PRD §25: Core Product Principle
 *
 * Content sourced directly from PRD §21 (Fairness, Transparency, Ethics,
 * Privacy, Human Oversight, Uncertainty); copy is unchanged. Plain document
 * layout: an intro paragraph, the core product principle as a short list,
 * then one h2 section with a paragraph per principle. Server Component
 * with no icons; the motion parts are the client Reveal primitives
 * (design.md §7): the core-principle rows stagger in and each principle
 * section fades up as it scrolls into view. Doubles as
 * internship-deliverable evidence.
 */

import { Reveal, RevealGroup, RevealItem } from "@/components/motion";

const SECTIONS = [
  {
    id: "fairness",
    title: "Fairness",
    content:
      "ReLeaf AI avoids assumptions that a single tree model applies equally to all species, regions, or ecosystems. The calculation engine uses documented coefficients that vary by tree type category, and clearly labels when a general estimate is being applied. Location context is used for recommendations but not to bias results toward any particular region.",
  },
  {
    id: "transparency",
    title: "Transparency",
    content:
      "All inputs, assumptions, calculation methods, and model limitations are visible to the user. Each metric card displays the formula used to produce its value. The distinction between deterministic calculations and AI-generated explanations is maintained visually and structurally throughout the application.",
  },
  {
    id: "ethics",
    title: "Ethics",
    content:
      "The system does not make unsupported claims about environmental compliance or automatically approve or reject development projects. It is explicitly designed as a decision-support prototype, not a regulatory tool or a substitute for professional ecological assessment.",
  },
  {
    id: "privacy",
    title: "Privacy",
    content:
      "ReLeaf AI does not require personal or sensitive information. Inputs are limited to location strings (state, district) and tree metrics (count, age, diameter, type). No user data is stored, tracked, or shared with third parties.",
  },
  {
    id: "human-oversight",
    title: "Human oversight",
    content:
      "This tool generates estimates for awareness and preliminary planning. Real-world decisions about tree removal, restoration, and environmental management should be reviewed by relevant environmental experts, forestry professionals, and appropriate authorities.",
  },
  {
    id: "uncertainty",
    title: "Uncertainty",
    content:
      'All numerical outputs use language such as "Estimated," "Approximate," "Model-based," and "Based on assumptions." The system avoids terms like "Exact," "Guaranteed," "Completely compensated," or "Zero environmental impact." Estimates are based on simplified models and documented coefficients; they should not be mistaken for precise ecological measurements.',
  },
] as const;

const PRINCIPLE = [
  { role: "Calculator", text: "The calculator produces the numbers." },
  { role: "AI", text: "The AI explains the numbers." },
  { role: "Human", text: "The user makes the decision." },
] as const;

export function ResponsibleAISection() {
  return (
    <div className="max-w-3xl space-y-10">
      <section aria-labelledby="principle-title">
        <h2 id="principle-title" className="text-2xl text-primary">
          Core product principle
        </h2>
        <p className="mt-3 leading-relaxed text-charcoal/85">
          ReLeaf AI is built with responsible AI principles at its core. The
          system is designed as a transparent, decision-support prototype that
          prioritizes honesty about its capabilities and limitations over
          impressive-sounding but unsupported claims.
        </p>
        <RevealGroup
          as="ol"
          immediate
          delay={0.15}
          stagger={0.12}
          className="mt-4 divide-y divide-charcoal/10 rounded-lg border border-charcoal/10 bg-white"
        >
          {PRINCIPLE.map(({ role, text }) => (
            <RevealItem
              as="li"
              key={role}
              className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4"
            >
              <span className="font-semibold text-charcoal">{role}</span>
              <span className="text-charcoal/85">{text}</span>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="mt-2 text-xs text-charcoal/70">Core Product Principle, PRD §25</p>
      </section>

      {SECTIONS.map(({ id, title, content }) => (
        <Reveal as="section" key={id} aria-labelledby={`rai-${id}`}>
          <h2 id={`rai-${id}`} className="text-2xl text-primary">{title}</h2>
          <p className="mt-3 leading-relaxed text-charcoal/85">{content}</p>
        </Reveal>
      ))}
    </div>
  );
}
