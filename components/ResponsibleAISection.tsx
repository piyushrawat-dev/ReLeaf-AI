/**
 * ResponsibleAISection — Screen 5 component
 * design.md §5: Static content component
 * PRD §21: Responsible AI Requirements
 * 
 * Content sourced directly from PRD §21 (Fairness, Transparency, Ethics,
 * Privacy, Human Oversight, Uncertainty).
 * Doubles as internship-deliverable evidence.
 */

import { Scale, Eye, Shield, Lock, Users, HelpCircle } from "lucide-react";

const SECTIONS = [
  {
    icon: Scale,
    title: "Fairness",
    content:
      "ReLeaf AI avoids assumptions that a single tree model applies equally to all species, regions, or ecosystems. The calculation engine uses documented coefficients that vary by tree type category, and clearly labels when a general estimate is being applied. Location context is used for recommendations but not to bias results toward any particular region.",
  },
  {
    icon: Eye,
    title: "Transparency",
    content:
      "All inputs, assumptions, calculation methods, and model limitations are visible to the user. Each metric card displays the formula used to produce its value. The distinction between deterministic calculations and AI-generated explanations is maintained visually and structurally throughout the application.",
  },
  {
    icon: Shield,
    title: "Ethics",
    content:
      "The system does not make unsupported claims about environmental compliance or automatically approve or reject development projects. It is explicitly designed as a decision-support prototype, not a regulatory tool or a substitute for professional ecological assessment.",
  },
  {
    icon: Lock,
    title: "Privacy",
    content:
      "ReLeaf AI does not require personal or sensitive information. Inputs are limited to location strings (state, district) and tree metrics (count, age, diameter, type). No user data is stored, tracked, or shared with third parties.",
  },
  {
    icon: Users,
    title: "Human Oversight",
    content:
      "This tool generates estimates for awareness and preliminary planning. Real-world decisions about tree removal, restoration, and environmental management should be reviewed by relevant environmental experts, forestry professionals, and appropriate authorities.",
  },
  {
    icon: HelpCircle,
    title: "Uncertainty",
    content:
      'All numerical outputs use language such as "Estimated," "Approximate," "Model-based," and "Based on assumptions." The system avoids terms like "Exact," "Guaranteed," "Completely compensated," or "Zero environmental impact." Estimates are based on simplified models and documented coefficients — they should not be mistaken for precise ecological measurements.',
  },
] as const;

export function ResponsibleAISection() {
  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-primary/5 rounded-xl border border-primary/15 p-6">
        <p className="text-charcoal/80 leading-relaxed">
          ReLeaf AI is built with responsible AI principles at its core. The
          system is designed as a transparent, decision-support prototype that
          prioritizes honesty about its capabilities and limitations over
          impressive-sounding but unsupported claims.
        </p>
      </div>

      {/* Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SECTIONS.map(({ icon: Icon, title, content }) => (
          <div
            key={title}
            className="bg-white rounded-xl border border-earth/15 shadow-sm p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <Icon className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-primary">{title}</h3>
            </div>
            <p className="text-sm text-charcoal/70 leading-relaxed">
              {content}
            </p>
          </div>
        ))}
      </div>

      {/* Architecture principle */}
      <div className="bg-amber-bg/40 rounded-xl border border-amber/15 p-6 text-center">
        <p className="text-sm font-medium text-charcoal/70 italic">
          &ldquo;The calculator produces the numbers. The AI explains the
          numbers. The user makes the decision.&rdquo;
        </p>
        <p className="text-xs text-charcoal/40 mt-2">
          — Core Product Principle, PRD §25
        </p>
      </div>
    </div>
  );
}
