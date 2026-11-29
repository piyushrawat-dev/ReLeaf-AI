/**
 * AudienceSection: who ReLeaf AI is for (PRD §6 target users) plus a
 * Responsible AI panel (PRD §21) whose points link to /responsible-ai, the
 * "decision-support prototype, not an Environmental Impact Assessment"
 * statement (static, outside every motion wrapper, design.md §6) and
 * animated SDG 15 / SDG 13 badges.
 * Audience cards tilt toward the pointer (SpotlightCard; off for touch and
 * reduced motion). SDG badges pop in once; reduced motion shows them as is.
 */

"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Eye,
  GraduationCap,
  HandHeart,
  Lock,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Magnetic, ParticleField, RevealGroup, RevealItem, SpotlightCard } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";
import { IN_VIEW, tx } from "./home-motion";

const AUDIENCES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Building2,
    title: "Sustainability planners",
    body: "Compare scenarios early and bring restoration into the plan before work begins.",
  },
  {
    icon: HandHeart,
    title: "NGOs",
    body: "Communicate the impact of proposed tree removal with clear, cited estimates.",
  },
  {
    icon: GraduationCap,
    title: "Campus teams",
    body: "Students and administrators exploring removal, plantation and green-cover projects.",
  },
  {
    icon: Users,
    title: "Community users",
    body: "Residents who want to understand what losing local trees means, without jargon.",
  },
];

const PRINCIPLES: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Eye, title: "Transparency", body: "Formulas, constants and assumptions are shown, not hidden." },
  { icon: Scale, title: "Uncertainty", body: "Every figure is an estimate and labelled as one." },
  { icon: UserCheck, title: "Human oversight", body: "People make the decision; the tool supports it." },
  { icon: Lock, title: "Privacy", body: "No personal or sensitive information is needed to run an analysis." },
];

const SDGS = [
  { number: 15, title: "Life on Land", color: "#56C02B" },
  { number: 13, title: "Climate Action", color: "#3F7E44" },
] as const;

export function AudienceSection() {
  const reduced = useReducedMotion();

  return (
    <section aria-labelledby="audience-title" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="audience-title"
          eyebrow="Who it is for"
          title="Built for the people who plan, question and care for trees"
          highlightWords={[8, 9, 10]}
        />

        <RevealGroup as="ul" stagger={0.1} className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map(({ icon: Icon, title, body }, i) => (
            <RevealItem as="li" key={title}>
              <SpotlightCard
                tilt={8}
                className="group h-full rounded-3xl border border-earth/15 bg-bg p-6 shadow-soft transition-shadow hover:shadow-lift"
                spotlightColor="rgba(116, 198, 157, 0.22)"
              >
                <p className="metric-value text-xs text-charcoal/65">{String(i + 1).padStart(2, "0")}</p>
                <span
                  aria-hidden="true"
                  className="mt-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg text-primary">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{body}</p>
              </SpotlightCard>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Responsible AI panel */}
        <div className="bg-aurora relative isolate mt-20 overflow-hidden rounded-[2rem] p-7 text-white md:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="aurora-blob animate-aurora -right-20 -top-20 h-80 w-80 bg-secondary/25" />
            <div className="bg-grain absolute inset-0" />
          </div>
          <ParticleField className="pointer-events-none absolute inset-0 -z-10" count={14} variant="firefly" />

          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Responsible AI
              </p>
              <h3 className="mt-3 text-3xl leading-tight text-white md:text-4xl">
                Decision support, <span className="text-aurora-gradient">not a formal EIA</span>
              </h3>
              {/* Static statement (design.md §6): not inside a motion wrapper */}
              <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
                ReLeaf AI is a decision-support prototype, not an Environmental
                Impact Assessment. Its estimates help start a conversation; site
                surveys and qualified experts are still needed for formal decisions.
              </p>

              <ul className="mt-7 flex flex-wrap gap-3" aria-label="Sustainable Development Goals">
                {SDGS.map((sdg, i) => (
                  <motion.li
                    key={sdg.number}
                    className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 py-2 pl-2 pr-4 backdrop-blur-sm"
                    initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
                    whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                    whileHover={reduced ? undefined : { y: -3, scale: 1.04 }}
                    viewport={IN_VIEW}
                    transition={tx(reduced, { delay: 0.2 + i * 0.15, type: "spring", stiffness: 260, damping: 16 })}
                  >
                    <span
                      aria-hidden="true"
                      className="metric-value relative flex h-10 w-10 items-center justify-center rounded-xl text-base text-white"
                      style={{ backgroundColor: sdg.color }}
                    >
                      <span className="animate-pulse-ring absolute inset-0 rounded-xl" style={{ boxShadow: `0 0 0 2px ${sdg.color}` }} />
                      {sdg.number}
                    </span>
                    <span className="text-xs leading-tight">
                      <span className="block font-semibold text-white">SDG {sdg.number}</span>
                      <span className="text-white/70">{sdg.title}</span>
                    </span>
                  </motion.li>
                ))}
              </ul>

              <Magnetic strength={0.2} className="mt-8">
                <Link
                  href="/responsible-ai"
                  className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary-light"
                >
                  Read our Responsible AI approach
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Magnetic>
            </div>

            <RevealGroup as="ul" stagger={0.1} className="grid gap-4 sm:grid-cols-2">
              {PRINCIPLES.map(({ icon: Icon, title, body }) => (
                <RevealItem as="li" key={title}>
                  <Link
                    href="/responsible-ai"
                    className="glass-dark group flex h-full flex-col rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1"
                  >
                    <span className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-secondary" aria-hidden="true" />
                      <ArrowUpRight
                        className="h-4 w-4 text-white/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-secondary"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-3 font-heading text-base font-semibold text-white">{title}</span>
                    <span className="mt-1 text-sm leading-relaxed text-white/70">{body}</span>
                  </Link>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
