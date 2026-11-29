/**
 * HowItWorks: the four-step ReLeaf AI flow (PRD §9 user flow, §17 screens).
 * A vertical progress line fills as the user scrolls through the steps
 * (useScroll). Under prefers-reduced-motion the line is shown fully drawn
 * and steps render statically. The line always receives the same
 * MotionValue, so server HTML and the first client render match; reduced
 * motion only changes the value it is driven to after mount.
 */

"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll } from "motion/react";
import { ClipboardList, Calculator, Sprout, Bot, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

interface Step {
  icon: LucideIcon;
  title: string;
  body: string;
  detail: string[];
  ai?: boolean;
}

const STEPS: Step[] = [
  {
    icon: ClipboardList,
    title: "Describe the trees",
    body: "Tell us where the trees are and what they are like. No GIS or field survey data needed.",
    detail: ["Indian state and district", "Urban, rural or mixed area", "Count, average age, trunk diameter, tree type"],
  },
  {
    icon: Calculator,
    title: "Calculate the impact",
    body: "Transparent, documented formulas estimate biomass, stored carbon, CO₂ equivalent, annual sequestration loss and canopy loss.",
    detail: ["Allometric biomass estimate", "Every number labelled as an estimate", "Assumptions shown next to results"],
  },
  {
    icon: Sprout,
    title: "Plan the restoration",
    body: "The tool turns the loss into a planting requirement, adjusted for the share of saplings expected to survive.",
    detail: ["Restoration target", "Survival-adjusted planting number", "Multi-year restoration horizon"],
  },
  {
    icon: Bot,
    title: "Understand with AI",
    body: "AI explains what the calculated numbers mean for your location, with recommendations, assumptions and limitations.",
    detail: ["Plain-language summary", "Context-aware recommendations", "Never changes the numbers"],
    ai: true,
  },
];

export function HowItWorks() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 55%"],
  });
  const lineScale = useMotionValue(0);

  useEffect(() => {
    if (reduced) {
      lineScale.set(1);
      return;
    }
    lineScale.set(scrollYProgress.get());
    return scrollYProgress.on("change", (v) => lineScale.set(v));
  }, [reduced, lineScale, scrollYProgress]);

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="relative scroll-mt-20 overflow-clip bg-bg py-20 md:py-28"
    >
      <div className="bg-dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            id="how-it-works-title"
            eyebrow="How it works"
            title="From a few inputs to a restoration plan in four steps"
            intro="ReLeaf AI is a guided flow. You describe the trees planned for removal, the calculator estimates the ecological impact, and the result always ends on what it takes to restore."
            align="left"
          />
        </div>

        <ol ref={listRef} className="relative space-y-6">
          {/* Track + scroll-linked progress line */}
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-6 top-6 w-px bg-primary/10"
          />
          <motion.span
            aria-hidden="true"
            data-noscript-reveal=""
            className="absolute bottom-6 left-6 top-6 w-px origin-top bg-linear-to-b from-secondary to-primary-light"
            style={{ scaleY: lineScale }}
          />

          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal as="li" key={step.title} delay={i * 0.05} className="relative pl-16">
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-soft ${
                    step.ai
                      ? "border-secondary/30 bg-secondary/15 text-primary"
                      : "border-primary/10 bg-white text-primary"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div
                  className={`rounded-2xl border p-6 shadow-soft transition-shadow hover:shadow-lift ${
                    step.ai ? "border-secondary/25 bg-secondary/5" : "border-earth/15 bg-white"
                  }`}
                >
                  <p className="metric-value text-xs text-primary-light/70">
                    Step {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-1 text-xl text-primary">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{step.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {step.detail.map((d) => (
                      <li
                        key={d}
                        className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary-light"
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
