/**
 * Footer: global
 * design.md §5: contains the "Responsible AI" link and the EIA disclaimer.
 * design.md §2 (forest palette, line-art nature motifs), §7 (decorative
 * motion is CSS / canvas only and stops under prefers-reduced-motion).
 *
 * Showcase design: dark forest-night footer with a drifting canopy
 * silhouette along the top edge, a few fireflies, link columns, SDG 13 / 15
 * badges and a large outlined "ReLeaf" wordmark.
 *
 * The disclaimer "This tool is a decision-support prototype, not an
 * Environmental Impact Assessment." and "All figures are estimates." are
 * hardcoded static copy, always visible, never delegated to the LLM and never
 * placed inside a motion / reveal wrapper (design.md §6).
 */

import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ParticleField } from "@/components/motion/ParticleField";

const ANALYSIS_LINKS = [
  { href: "/analyze", label: "Analyze" },
  { href: "/impact", label: "Impact Dashboard" },
  { href: "/restoration", label: "Restoration Plan" },
  { href: "/explanation", label: "AI Explanation" },
] as const;

const ABOUT_LINKS = [
  { href: "/", label: "Home" },
  { href: "/responsible-ai", label: "Responsible AI" },
] as const;

const SDGS = [
  { number: 15, title: "Life on Land", color: "#56C02B" },
  { number: 13, title: "Climate Action", color: "#3F7E44" },
] as const;

/** One tile of rolling tree crowns; drawn twice side by side so the drift loops seamlessly. */
const CANOPY_BACK =
  "M0 60 C40 20 80 22 110 44 C140 10 200 8 230 40 C260 18 300 20 330 46 C360 14 420 12 450 42 C480 22 520 24 550 48 C580 16 640 14 670 40 C700 20 740 22 770 46 C790 30 800 36 800 40 V80 H0 Z";
const CANOPY_FRONT =
  "M0 70 C30 44 70 40 100 58 C130 30 180 30 210 56 C240 38 280 36 310 60 C340 32 390 30 420 58 C450 40 500 40 530 62 C560 34 610 32 640 58 C670 42 720 40 750 62 C770 50 790 52 800 58 V80 H0 Z";

function CanopyLayer({ d, className, duration }: { d: string; className: string; duration: string }) {
  return (
    <div
      className={`animate-wave-drift absolute inset-x-0 bottom-0 flex w-[200%] ${className}`}
      style={{ animationDuration: duration }}
    >
      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 0 800 80" preserveAspectRatio="none" className="h-full w-1/2" fill="currentColor">
          <path d={d} />
        </svg>
      ))}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-forest-night text-white/80">
      {/* Canopy edge (decorative) */}
      <div aria-hidden="true" className="relative h-16 overflow-hidden bg-forest-deep md:h-20">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-secondary/50 to-transparent" />
        <CanopyLayer d={CANOPY_BACK} className="h-14 text-primary/70 md:h-16" duration="42s" />
        <CanopyLayer d={CANOPY_FRONT} className="h-10 text-forest-night md:h-12" duration="26s" />
      </div>

      {/* Ambient layers (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 top-16 md:top-20">
        <div className="aurora-blob animate-aurora-slow -left-32 top-10 h-72 w-72 bg-secondary/15" />
        <div className="aurora-blob animate-aurora -right-24 bottom-24 h-80 w-80 bg-amber/10" />
        <ParticleField count={16} />
        <div className="bg-grain absolute inset-0" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 md:pt-14">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link href="/" aria-label="ReLeaf AI home" className="inline-block rounded-lg">
              <Logo tone="light" />
            </Link>
            <p className="mt-5 font-heading text-2xl leading-snug text-white">
              Measure the impact.{" "}
              <span className="text-aurora-gradient">Plan the restoration.</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
              Estimates the ecological impact of tree removal and turns it into a
              survival-adjusted restoration planting plan.
            </p>

            {/* SDG badges */}
            <ul className="mt-6 flex flex-wrap gap-3" aria-label="Sustainable Development Goals">
              {SDGS.map((sdg) => (
                <li
                  key={sdg.number}
                  className="group inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3.5 transition-colors hover:border-secondary/40 hover:bg-white/10"
                >
                  <span
                    className="metric-value flex h-9 w-9 items-center justify-center rounded-xl text-sm text-white shadow-[0_0_0_3px_rgba(255,255,255,0.06)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
                    style={{ backgroundColor: sdg.color }}
                    aria-hidden="true"
                  >
                    {sdg.number}
                  </span>
                  <span className="text-xs leading-tight">
                    <span className="block font-semibold text-white">SDG {sdg.number}</span>
                    <span className="text-white/70">{sdg.title}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Link columns */}
          <nav aria-label="Analysis" className="md:col-span-3 md:col-start-7">
            <h2 className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              Analysis
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {ANALYSIS_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-underline group inline-flex items-center gap-1 text-white/75 hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="About" className="md:col-span-3">
            <h2 className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              About
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {ABOUT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-underline group inline-flex items-center gap-1 text-white/75 hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Oversized outlined wordmark (decorative) */}
        <p
          aria-hidden="true"
          className="text-outline-leaf pointer-events-none mt-12 select-none text-center font-heading text-[22vw] font-semibold leading-[0.8] tracking-tighter md:text-[13rem]"
        >
          ReLeaf
        </p>

        {/* Disclaimer: hardcoded, static, non-dismissible (design.md §6) */}
        <div className="relative mt-6 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" aria-hidden="true" />
            <span>
              This tool is a decision-support prototype, not an Environmental Impact
              Assessment.
            </span>
          </p>
          <p className="shrink-0">
            All figures are estimates.{" "}
            <Link
              href="/responsible-ai"
              className="text-secondary underline underline-offset-2 hover:text-secondary-light"
            >
              How we use AI
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
