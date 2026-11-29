/**
 * PrincipleSection: "Calculator vs AI vs you" core principle (PRD §14, §21)
 * as a bento grid of SpotlightCards.
 * design.md §1: calculated numbers and AI text must look different. The
 * calculator card is a white data card with a mono figure; the AI card keeps
 * the explanation-screen styling (mint tinted panel, "AI-generated" badge,
 * shimmer) so the distinction is learned here before the user meets it.
 * Icons carry small looping animations that stop under reduced motion.
 */

"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type TargetAndTransition } from "motion/react";
import { Bot, Calculator, Check, UserCheck } from "lucide-react";
import { AnimatedNumber, RevealGroup, RevealItem, SpotlightCard } from "@/components/motion";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { SectionHeading } from "./SectionHeading";
import { EASE_OUT, IN_VIEW, tx } from "./home-motion";

/** Illustrative example values computed by the calculation engine. */
const { impact } = EXAMPLE_RESULT;
const CO2E_TONNES = impact.co2e.total_tonnes;

const DECISION_STEPS = ["Review the assumptions", "Consult local experts", "Decide and monitor"];

function IconBadge({ children, className, loop }: { children: ReactNode; className: string; loop: TargetAndTransition }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${className}`}
      initial={{ rotate: 0, scale: 1, y: 0 }}
      animate={reduced ? { rotate: 0, scale: 1, y: 0 } : loop}
      transition={reduced ? { duration: 0 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.span>
  );
}

export function PrincipleSection() {
  const reduced = useReducedMotion();

  return (
    <section aria-labelledby="principle-title" className="bg-bg relative py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="principle-title"
          eyebrow="Our core principle"
          title="Clear roles for the calculator, the AI and you"
          highlightWords={[4, 5, 6, 7, 8]}
          intro="ReLeaf AI keeps the maths and the language model separate, so an AI explanation can never quietly change a number."
        />

        <RevealGroup stagger={0.15} className="mt-14 grid gap-5 md:grid-cols-5 md:grid-rows-[auto_auto]">
          {/* Calculator card: solid white data styling */}
          <RevealItem className="md:col-span-2">
            <SpotlightCard
              as="article"
              tilt={4}
              className="h-full rounded-3xl border border-earth/15 bg-white p-7 shadow-soft"
              spotlightColor="rgba(27, 67, 50, 0.08)"
            >
              <IconBadge className="bg-primary text-white" loop={{ rotate: [0, -8, 8, 0] }}>
                <Calculator className="h-5 w-5" />
              </IconBadge>
              <h3 className="mt-5 text-xl text-primary">The calculator produces the numbers.</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
                Deterministic formulas with documented constants. The same inputs
                always give the same estimates.
              </p>
              <div className="mt-6 rounded-2xl border border-primary/10 bg-mist/60 px-4 py-3">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-charcoal/65">
                  Example · Estimated CO₂e
                </p>
                <p className="text-2xl text-primary">
                  <AnimatedNumber value={CO2E_TONNES} decimals={1} className="metric-value" srSuffix="tonnes" />{" "}
                  <span className="text-sm text-charcoal/60" aria-hidden="true">t</span>
                </p>
                <p className="metric-value mt-1 text-[0.7rem] text-primary-light">
                  carbon × 44/12 · carbon = biomass × {impact.carbon.carbonFraction}
                </p>
              </div>
            </SpotlightCard>
          </RevealItem>

          {/* AI card: same tint + badge as AIExplanationPanel, tall in the bento */}
          <RevealItem className="md:col-span-3 md:row-span-2">
            <SpotlightCard
              as="article"
              tilt={3}
              className="h-full overflow-hidden rounded-3xl border border-secondary/30 bg-linear-to-br from-secondary/15 via-mist/80 to-white p-7 shadow-glow md:p-9"
              spotlightColor="rgba(116, 198, 157, 0.25)"
            >
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-secondary/20 blur-3xl" />
              <div className="flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                  <IconBadge className="bg-secondary/25 text-primary" loop={{ y: [0, -4, 0], scale: [1, 1.06, 1] }}>
                    <Bot className="h-5 w-5" />
                  </IconBadge>
                  <span className="relative inline-flex items-center gap-1 overflow-hidden rounded-full bg-secondary/25 px-3 py-1 text-xs font-semibold text-primary">
                    <span aria-hidden="true" className="bg-shimmer absolute inset-0" />
                    <Bot className="relative h-3 w-3" aria-hidden="true" />
                    <span className="relative">AI-generated</span>
                  </span>
                </div>
                <h3 className="mt-5 text-2xl text-primary md:text-3xl">The AI explains the numbers.</h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-charcoal/70 md:text-base">
                  It turns results into plain language, adds local context and
                  lists assumptions and limitations. It does not calculate.
                </p>

                <div className="mt-8 rounded-2xl border border-secondary/25 bg-white/70 p-5 backdrop-blur-sm">
                  <p className="text-sm italic leading-relaxed text-charcoal/80 md:text-base">
                    &ldquo;Removing these trees would release an estimated {Math.round(CO2E_TONNES).toLocaleString("en-IN")} tonnes
                    of CO₂ equivalent and reduce local shade&hellip;&rdquo;
                  </p>
                  <div aria-hidden="true" className="mt-5 space-y-2">
                    {["w-full", "w-5/6", "w-3/5"].map((w, i) => (
                      <motion.div
                        key={w}
                        className={`relative h-2.5 overflow-hidden rounded-full bg-secondary/20 ${w}`}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={IN_VIEW}
                        style={{ transformOrigin: "left" }}
                        transition={tx(reduced, { delay: 0.4 + i * 0.15, duration: 0.8, ease: EASE_OUT })}
                      >
                        <span className="bg-shimmer absolute inset-0" />
                      </motion.div>
                    ))}
                  </div>
                </div>
                <ul className="mt-auto flex flex-wrap gap-2 pt-6 text-xs font-medium text-primary-light">
                  {["Summary", "Recommendations", "Assumptions", "Limitations"].map((tag) => (
                    <li key={tag} className="rounded-full border border-secondary/30 bg-white/60 px-3 py-1">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </SpotlightCard>
          </RevealItem>

          {/* Human card */}
          <RevealItem className="md:col-span-2">
            <SpotlightCard
              as="article"
              tilt={4}
              className="h-full rounded-3xl border border-earth/20 bg-sand/70 p-7"
              spotlightColor="rgba(176, 137, 104, 0.15)"
            >
              <IconBadge className="bg-earth text-white" loop={{ scale: [1, 1.08, 1] }}>
                <UserCheck className="h-5 w-5" />
              </IconBadge>
              <h3 className="mt-5 text-xl text-primary">The user makes the decision.</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
                ReLeaf AI supports a decision; it does not make one. Planners,
                communities and experts stay in charge of what happens next.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-charcoal/75">
                {DECISION_STEPS.map((item, i) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <motion.span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-earth text-white"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={IN_VIEW}
                      transition={tx(reduced, { delay: 0.3 + i * 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] })}
                    >
                      <Check className="h-3 w-3" />
                    </motion.span>
                    {item}
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
