/**
 * ScenarioStepper — Global Navigation
 * design.md §5: Persistent nav across 5 screens, allows back-navigation
 * without losing entered data (design.md §6 rule #1).
 * 
 * Linear flow with step indicators and connecting lines.
 * Screen 5 (Responsible AI) also accessible from Footer.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileInput, BarChart3, Sprout, Bot, Shield } from "lucide-react";

const STEPS = [
  { href: "/", label: "Input", icon: FileInput },
  { href: "/impact", label: "Impact", icon: BarChart3 },
  { href: "/restoration", label: "Restoration", icon: Sprout },
  { href: "/explanation", label: "Explanation", icon: Bot },
  { href: "/responsible-ai", label: "Responsible AI", icon: Shield },
] as const;

export function ScenarioStepper() {
  const pathname = usePathname();
  const currentIndex = STEPS.findIndex((s) => s.href === pathname);

  return (
    <nav
      aria-label="Analysis steps"
      className="bg-white/90 backdrop-blur-sm border-b border-earth/15 sticky top-0 z-50"
    >
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="font-heading text-primary text-lg font-semibold shrink-0 flex items-center gap-1.5"
        >
          <span className="text-xl" aria-hidden="true">🌳</span>
          <span className="hidden sm:inline">ReLeaf AI</span>
        </Link>

        {/* Divider */}
        <div className="w-px h-6 bg-earth/15 shrink-0" />

        {/* Steps */}
        <div className="flex items-center gap-0 overflow-x-auto flex-1 min-w-0">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isActive = pathname === step.href;
            const isPast = i < currentIndex;

            return (
              <div key={step.href} className="flex items-center">
                {/* Connector line */}
                {i > 0 && (
                  <div
                    className={`w-4 sm:w-8 h-px mx-0 shrink-0 ${
                      i <= currentIndex ? "bg-primary/40" : "bg-earth/15"
                    }`}
                  />
                )}

                {/* Step */}
                <Link
                  href={step.href}
                  className={`
                    flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm 
                    font-medium transition-all whitespace-nowrap shrink-0
                    ${isActive
                      ? "bg-primary text-white shadow-sm"
                      : isPast
                        ? "text-primary hover:bg-primary/5"
                        : "text-charcoal/40 hover:text-charcoal/60 hover:bg-charcoal/5"
                    }
                  `}
                  aria-current={isActive ? "step" : undefined}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">{step.label}</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
