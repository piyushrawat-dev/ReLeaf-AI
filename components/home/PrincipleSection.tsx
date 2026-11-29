/**
 * PrincipleSection: "Calculator vs AI" core principle (PRD §14, §21).
 * design.md §1: calculated numbers and AI text must look different. The AI
 * card reuses the explanation-screen styling (tinted panel + "AI-generated"
 * badge) so the distinction is learned here before the user meets it.
 */

import { Bot, Calculator, UserCheck } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { SectionHeading } from "./SectionHeading";

/** Illustrative example value computed by the calculation engine. */
const CO2E_TONNES = EXAMPLE_RESULT.impact.co2e.total_tonnes;

export function PrincipleSection() {
  return (
    <section aria-labelledby="principle-title" className="bg-bg py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="principle-title"
          eyebrow="Our core principle"
          title="Clear roles for the calculator, the AI and you"
          intro="ReLeaf AI keeps the maths and the language model separate, so an AI explanation can never quietly change a number."
        />

        <RevealGroup stagger={0.15} className="mt-14 grid gap-5 md:grid-cols-3">
          {/* Calculator card: solid white data styling */}
          <RevealItem as="article" className="flex flex-col rounded-2xl border border-earth/15 bg-white p-7 shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white" aria-hidden="true">
              <Calculator className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-xl text-primary">The calculator produces the numbers.</h3>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/65">
              Deterministic formulas with documented constants. The same inputs
              always give the same estimates.
            </p>
            <div className="mt-6 rounded-xl border border-primary/10 bg-mist/60 px-4 py-3">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-charcoal/65">
                Example · Estimated CO₂e
              </p>
              <p className="metric-value text-xl text-primary">{CO2E_TONNES.toFixed(1)} t</p>
            </div>
          </RevealItem>

          {/* AI card: same tint + badge as AIExplanationPanel */}
          <RevealItem as="article" className="relative flex flex-col rounded-2xl border border-secondary/30 bg-linear-to-br from-secondary/10 via-mist/80 to-white p-7 shadow-glow">
            <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-secondary/20 px-2.5 py-1 text-xs font-semibold text-primary">
              <Bot className="h-3 w-3" aria-hidden="true" />
              AI-generated
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/20 text-primary" aria-hidden="true">
              <Bot className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-xl text-primary">The AI explains the numbers.</h3>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/65">
              It turns results into plain language, adds local context and
              lists assumptions and limitations. It does not calculate.
            </p>
            <p className="mt-6 rounded-xl border border-secondary/20 bg-white/60 px-4 py-3 text-sm italic leading-relaxed text-charcoal/75">
              &ldquo;Removing these trees would release an estimated {Math.round(CO2E_TONNES)} tonnes of
              CO₂ equivalent and reduce local shade&hellip;&rdquo;
            </p>
          </RevealItem>

          {/* Human card */}
          <RevealItem as="article" className="flex flex-col rounded-2xl border border-earth/20 bg-sand/70 p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-earth text-white" aria-hidden="true">
              <UserCheck className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-xl text-primary">The user makes the decision.</h3>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/65">
              ReLeaf AI supports a decision; it does not make one. Planners,
              communities and experts stay in charge of what happens next.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-charcoal/70">
              {["Review the assumptions", "Consult local experts", "Decide and monitor"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-earth" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
