/**
 * Footer: global, on every route.
 * design.md §5: contains the Responsible AI link and the EIA disclaimer.
 * design.md §6: the disclaimers "This tool is a decision-support prototype,
 * not an Environmental Impact Assessment." and "All figures are estimates."
 * are hardcoded static copy, always visible, never delegated to the LLM.
 *
 * Compact sand footer with a top border: one product line, plain links and
 * the two disclaimers. Server Component, no motion.
 */

import Link from "next/link";
import { Logo } from "@/components/Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/analyze", label: "Start analysis" },
  { href: "/responsible-ai", label: "Responsible AI" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-charcoal/10 bg-sand px-4 sm:px-6">
      <div className="mx-auto max-w-6xl py-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <Logo />
            <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
              Estimates the environmental impact of removing trees and the number
              of saplings needed to restore it. Aligned with SDG 13 and SDG 15.
            </p>
          </div>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-underline text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Disclaimers: hardcoded, static, non-dismissible (design.md §6) */}
        <div className="mt-6 space-y-1 border-t border-charcoal/10 pt-4 text-xs leading-relaxed text-charcoal/75">
          <p>This tool is a decision-support prototype, not an Environmental Impact Assessment.</p>
          <p>All figures are estimates.</p>
        </div>
      </div>
    </footer>
  );
}
