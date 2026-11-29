/**
 * ResponsibleAISection: Screen 5 component
 * design.md §5: static content component
 * PRD §21: Responsible AI Requirements
 *
 * Content sourced directly from PRD §21 (Fairness, Transparency, Ethics,
 * Privacy, Human Oversight, Uncertainty); copy is unchanged.
 * UI redesign: intro panel, an animated (staggered) grid of numbered
 * principle cards with colored icon tiles, and the core product principle
 * shown as a three-part band. Doubles as internship-deliverable evidence.
 */

import { Scale, Eye, Shield, Lock, Users, HelpCircle, Calculator, Bot, UserCheck } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";

const SECTIONS = [
  {
    icon: Scale,
    title: "Fairness",
    tile: "bg-mist text-primary",
    content:
      "ReLeaf AI avoids assumptions that a single tree model applies equally to all species, regions, or ecosystems. The calculation engine uses documented coefficients that vary by tree type category, and clearly labels when a general estimate is being applied. Location context is used for recommendations but not to bias results toward any particular region.",
  },
  {
    icon: Eye,
    title: "Transparency",
    tile: "bg-secondary/20 text-primary",
    content:
      "All inputs, assumptions, calculation methods, and model limitations are visible to the user. Each metric card displays the formula used to produce its value. The distinction between deterministic calculations and AI-generated explanations is maintained visually and structurally throughout the application.",
  },
  {
    icon: Shield,
    title: "Ethics",
    tile: "bg-sand text-earth",
    content:
      "The system does not make unsupported claims about environmental compliance or automatically approve or reject development projects. It is explicitly designed as a decision-support prototype, not a regulatory tool or a substitute for professional ecological assessment.",
  },
  {
    icon: Lock,
    title: "Privacy",
    tile: "bg-primary text-white",
    content:
      "ReLeaf AI does not require personal or sensitive information. Inputs are limited to location strings (state, district) and tree metrics (count, age, diameter, type). No user data is stored, tracked, or shared with third parties.",
  },
  {
    icon: Users,
    title: "Human Oversight",
    tile: "bg-earth text-white",
    content:
      "This tool generates estimates for awareness and preliminary planning. Real-world decisions about tree removal, restoration, and environmental management should be reviewed by relevant environmental experts, forestry professionals, and appropriate authorities.",
  },
  {
    icon: HelpCircle,
    title: "Uncertainty",
    tile: "bg-amber-bg text-amber-ink",
    content:
      'All numerical outputs use language such as "Estimated," "Approximate," "Model-based," and "Based on assumptions." The system avoids terms like "Exact," "Guaranteed," "Completely compensated," or "Zero environmental impact." Estimates are based on simplified models and documented coefficients — they should not be mistaken for precise ecological measurements.',
  },
] as const;

const PRINCIPLE = [
  { icon: Calculator, text: "The calculator produces the numbers." },
  { icon: Bot, text: "The AI explains the numbers." },
  { icon: UserCheck, text: "The user makes the decision." },
] as const;

export function ResponsibleAISection() {
  return (
    <div className="space-y-8">
      {/* Intro */}
      <Reveal immediate delay={0.2}>
        <div className="relative overflow-hidden rounded-2xl border border-primary/10 bg-white/85 p-6 shadow-soft backdrop-blur-sm md:p-8">
          <span className="absolute inset-y-0 left-0 w-1 bg-linear-to-b from-secondary to-primary-light" aria-hidden="true" />
          <p className="text-base leading-relaxed text-charcoal/80 md:text-lg">
            ReLeaf AI is built with responsible AI principles at its core. The
            system is designed as a transparent, decision-support prototype that
            prioritizes honesty about its capabilities and limitations over
            impressive-sounding but unsupported claims.
          </p>
        </div>
      </Reveal>

      {/* Principle cards */}
      <RevealGroup immediate delay={0.35} stagger={0.1} className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map(({ icon: Icon, title, tile, content }, i) => (
          <RevealItem
            as="article"
            key={title}
            className="group relative flex flex-col rounded-2xl border border-earth/15 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-secondary/40 hover:shadow-lift"
          >
            <div className="mb-4 flex items-center justify-between">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${tile}`}
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="metric-value text-xs text-charcoal/35" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mb-2 text-lg text-primary">{title}</h3>
            <p className="text-sm leading-relaxed text-charcoal/70">{content}</p>
          </RevealItem>
        ))}
      </RevealGroup>

      {/* Architecture principle */}
      <Reveal>
        <figure className="relative overflow-hidden rounded-3xl bg-forest-gradient p-6 text-white shadow-lift animate-gradient-drift md:p-10">
          <div className="absolute inset-0 bg-grain" aria-hidden="true" />
          <blockquote className="relative">
            <p className="sr-only">
              &ldquo;The calculator produces the numbers. The AI explains the
              numbers. The user makes the decision.&rdquo;
            </p>
            <ol className="grid gap-4 md:grid-cols-3" aria-hidden="true">
              {PRINCIPLE.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-secondary-light">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-heading text-base leading-snug text-white md:text-lg">{text}</span>
                </li>
              ))}
            </ol>
          </blockquote>
          <figcaption className="relative mt-5 text-xs text-white/55">
            Core Product Principle, PRD §25
          </figcaption>
        </figure>
      </Reveal>
    </div>
  );
}
