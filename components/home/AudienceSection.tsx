/**
 * AudienceSection: who ReLeaf AI is for (PRD §6 target users) plus a
 * Responsible AI teaser (PRD §21) linking to /responsible-ai, the
 * "decision support, not a formal EIA" statement and SDG 15 / SDG 13 badges.
 */

import Link from "next/link";
import {
  ArrowRight,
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
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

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
  return (
    <section aria-labelledby="audience-title" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="audience-title"
          eyebrow="Who it is for"
          title="Built for the people who plan, question and care for trees"
        />

        <RevealGroup as="ul" stagger={0.1} className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map(({ icon: Icon, title, body }) => (
            <RevealItem
              as="li"
              key={title}
              className="group rounded-2xl border border-earth/15 bg-bg p-6 transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-mist text-primary transition-colors group-hover:bg-secondary/25"
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{body}</p>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Responsible AI teaser */}
        <Reveal className="mt-16">
          <div className="grid gap-10 overflow-hidden rounded-3xl border border-primary/10 bg-mist p-7 md:p-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-light">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Responsible AI
              </p>
              <h3 className="mt-3 text-2xl leading-tight text-primary md:text-3xl">
                Decision support, not a formal EIA
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/70">
                ReLeaf AI is a decision-support prototype, not an Environmental
                Impact Assessment. Its estimates help start a conversation; site
                surveys and qualified experts are still needed for formal decisions.
              </p>

              <ul className="mt-6 flex flex-wrap gap-3" aria-label="Sustainable Development Goals">
                {SDGS.map((sdg) => (
                  <li
                    key={sdg.number}
                    className="inline-flex items-center gap-2 rounded-xl border border-primary/10 bg-white py-1.5 pl-1.5 pr-3"
                  >
                    <span
                      aria-hidden="true"
                      className="metric-value flex h-8 w-8 items-center justify-center rounded-lg text-sm text-white"
                      style={{ backgroundColor: sdg.color }}
                    >
                      {sdg.number}
                    </span>
                    <span className="text-xs leading-tight">
                      <span className="block font-semibold text-primary">SDG {sdg.number}</span>
                      <span className="text-charcoal/60">{sdg.title}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/responsible-ai"
                className="group mt-8 inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-white px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
              >
                Read our Responsible AI approach
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>

            <RevealGroup as="ul" stagger={0.1} className="grid gap-4 sm:grid-cols-2">
              {PRINCIPLES.map(({ icon: Icon, title, body }) => (
                <RevealItem as="li" key={title} className="rounded-2xl bg-white p-5 shadow-soft">
                  <Icon className="h-5 w-5 text-primary-light" aria-hidden="true" />
                  <h4 className="mt-3 text-base text-primary">{title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal/65">{body}</p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
