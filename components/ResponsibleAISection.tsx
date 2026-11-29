/**
 * ResponsibleAISection: Screen 5 component
 * design.md §5: static content component
 * PRD §21: Responsible AI Requirements
 *
 * Content sourced directly from PRD §21 (Fairness, Transparency, Ethics,
 * Privacy, Human Oversight, Uncertainty); copy is unchanged.
 * Showcase redesign: a dark hero band with the intro text and a "who does
 * what" flow (Calculator -> AI -> Human) whose connectors stream, then the
 * six principles as SpotlightCards in a bento grid with icon tiles that pop
 * in and bob on hover. The "Start New Analysis" magnetic CTA is the page's
 * ScreenNav. Server component: the motion pieces are client primitives.
 * Doubles as internship-deliverable evidence.
 */

import { Scale, Eye, Shield, Lock, Users, HelpCircle, Calculator, Bot, UserCheck } from "lucide-react";
import { Reveal, RevealGroup, RevealItem, SpotlightCard } from "@/components/motion";
import { ParticleField } from "@/components/motion/ParticleField";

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
      'All numerical outputs use language such as "Estimated," "Approximate," "Model-based," and "Based on assumptions." The system avoids terms like "Exact," "Guaranteed," "Completely compensated," or "Zero environmental impact." Estimates are based on simplified models and documented coefficients; they should not be mistaken for precise ecological measurements.',
  },
] as const;

const PRINCIPLE = [
  { icon: Calculator, role: "Calculator", text: "The calculator produces the numbers." },
  { icon: Bot, role: "AI", text: "The AI explains the numbers." },
  { icon: UserCheck, role: "Human", text: "The user makes the decision." },
] as const;

/** Bento layout: these card indexes span two columns on large screens. */
const WIDE = new Set([0, 3, 5]);

function FlowArrow() {
  return (
    <svg viewBox="0 0 48 16" className="h-4 w-12 rotate-90 md:rotate-0" fill="none" aria-hidden="true">
      <path d="M2 8h38" stroke="var(--color-secondary)" strokeWidth="2" strokeLinecap="round" className="flow-stream" />
      <path d="M38 3l6 5-6 5" stroke="var(--color-secondary-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


export function ResponsibleAISection() {
  return (
    <div className="space-y-8">
      {/* Hero: intro + who does what */}
      <Reveal immediate delay={0.25}>
        <section aria-labelledby="principle-title" className="bg-aurora relative overflow-hidden rounded-3xl p-6 text-white shadow-lift md:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="aurora-blob animate-aurora -left-20 -top-24 h-72 w-72 bg-secondary/25" />
            <div className="aurora-blob animate-aurora-slow -bottom-24 right-0 h-64 w-96 bg-amber/10" />
            <div className="bg-grain absolute inset-0" />
            <ParticleField variant="firefly" count={12} className="absolute inset-0" />
          </div>
          <div className="relative">
            <h2 id="principle-title" className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-secondary-light">
              Core product principle
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/85 md:text-lg">
              ReLeaf AI is built with responsible AI principles at its core. The
              system is designed as a transparent, decision-support prototype that
              prioritizes honesty about its capabilities and limitations over
              impressive-sounding but unsupported claims.
            </p>

            <figure className="mt-8">
              <blockquote>
                <p className="sr-only">
                  &ldquo;The calculator produces the numbers. The AI explains the
                  numbers. The user makes the decision.&rdquo;
                </p>
                <div aria-hidden="true">
                <RevealGroup as="ol" delay={0.5} stagger={0.2} immediate className="grid gap-2 md:grid-cols-3 md:gap-3">
                  {PRINCIPLE.map(({ icon: Icon, role, text }, i) => (
                    <RevealItem as="li" key={text} className="flex flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-3">
                      {i > 0 && (
                        <span className="flex shrink-0 justify-center">
                          <FlowArrow />
                        </span>
                      )}
                      <span className="glass-dark group flex flex-1 items-center gap-3 rounded-2xl p-4 transition-colors duration-300 hover:border-secondary/40">
                        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-secondary-light">
                          <span className="animate-pulse-ring absolute inset-0 rounded-xl bg-secondary/25" style={{ animationDelay: `${i * 0.6}s` }} />
                          <Icon className="icon-bob relative h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary-light">{role}</span>
                          <span className="font-heading text-base leading-snug text-white md:text-lg">{text}</span>
                        </span>
                      </span>
                    </RevealItem>
                  ))}
                </RevealGroup>
                </div>
              </blockquote>
              <figcaption className="mt-5 text-xs text-white/60">Core Product Principle, PRD §25</figcaption>
            </figure>
          </div>
        </section>
      </Reveal>

      {/* Principle cards: bento grid */}
      <RevealGroup stagger={0.1} className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map(({ icon: Icon, title, tile, content }, i) => (
          <RevealItem key={title} className={WIDE.has(i) ? "lg:col-span-2" : ""}>
            <SpotlightCard
              as="article"
              tilt={3}
              className="group h-full rounded-3xl border border-earth/15 bg-white shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-secondary/40 hover:shadow-lift"
            >
              <div className="flex h-full flex-col p-6 md:p-7">
                <div className="mb-5 flex items-center justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-soft transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${tile}`}
                    aria-hidden="true"
                  >
                    <Icon className="icon-bob h-5 w-5" />
                  </span>
                  <span className="metric-value text-sm text-charcoal/40" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mb-2 text-xl text-primary">{title}</h3>
                <p className="text-sm leading-relaxed text-charcoal/75">{content}</p>
                <span aria-hidden="true" className="mt-auto block h-0.5 w-12 origin-left translate-y-3 rounded-full bg-linear-to-r from-secondary to-primary-light transition-all duration-500 group-hover:w-24" />
              </div>
            </SpotlightCard>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}
