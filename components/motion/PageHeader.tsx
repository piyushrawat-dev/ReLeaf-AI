/**
 * PageHeader: shared screen header (eyebrow + title + subtitle).
 * design.md §2.3: Fraunces headings, Inter body. Entrance animation is a
 * short staggered fade/rise; static under prefers-reduced-motion.
 */

"use client";

import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "./Reveal";

interface PageHeaderProps {
  /** Small uppercase label above the title, e.g. "Step 2 of 5" */
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Optional icon shown in the eyebrow row */
  icon?: ReactNode;
  /** Right-aligned slot for badges or actions */
  aside?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  icon,
  aside,
  align = "left",
  className = "",
}: PageHeaderProps) {
  const centered = align === "center";

  return (
    <RevealGroup
      as="header"
      immediate
      className={`mb-8 md:mb-10 flex flex-col gap-4 ${
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      } ${className}`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <RevealItem
            className={`mb-3 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary-light ${
              centered ? "mx-auto" : ""
            }`}
          >
            {icon && (
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">
                {icon}
              </span>
            )}
            {eyebrow}
          </RevealItem>
        )}
        <RevealItem>
          <h1 className="text-3xl md:text-4xl lg:text-[2.75rem] font-heading text-primary leading-tight tracking-tight">
            {title}
          </h1>
        </RevealItem>
        {subtitle && (
          <RevealItem>
            <p className="mt-3 text-base md:text-lg text-charcoal/65 leading-relaxed">
              {subtitle}
            </p>
          </RevealItem>
        )}
      </div>
      {aside && <RevealItem className="shrink-0">{aside}</RevealItem>}
    </RevealGroup>
  );
}
