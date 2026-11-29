/**
 * Footer: global
 * design.md §5: contains the "Responsible AI" link and the EIA disclaimer.
 *
 * The disclaimer "This tool is a decision-support prototype, not an
 * Environmental Impact Assessment." is hardcoded static copy, always visible,
 * and never delegated to the LLM (design.md §6).
 */

import Link from "next/link";
import { Info } from "lucide-react";
import { Logo } from "@/components/Logo";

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

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-forest-deep text-white/80">
      {/* Decorative top edge */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-secondary/50 to-transparent"
      />
      <div aria-hidden="true" className="bg-grain absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link href="/" aria-label="ReLeaf AI home" className="inline-block rounded-lg">
              <Logo tone="light" />
            </Link>
            <p className="mt-4 font-heading text-xl text-white">
              Measure the impact. Plan the restoration.
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
              Estimates the ecological impact of tree removal and turns it into a
              survival-adjusted restoration planting plan.
            </p>

            {/* SDG badges */}
            <ul className="mt-6 flex flex-wrap gap-3" aria-label="Sustainable Development Goals">
              {SDGS.map((sdg) => (
                <li
                  key={sdg.number}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3"
                >
                  <span
                    className="metric-value flex h-8 w-8 items-center justify-center rounded-lg text-sm text-white"
                    style={{ backgroundColor: sdg.color }}
                    aria-hidden="true"
                  >
                    {sdg.number}
                  </span>
                  <span className="text-xs leading-tight">
                    <span className="block font-semibold text-white">SDG {sdg.number}</span>
                    <span className="text-white/60">{sdg.title}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Link columns */}
          <nav aria-label="Analysis" className="md:col-span-3 md:col-start-7">
            <h2 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
              Analysis
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ANALYSIS_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="About" className="md:col-span-3">
            <h2 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
              About
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ABOUT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Disclaimer: hardcoded, non-dismissible (design.md §6) */}
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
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
