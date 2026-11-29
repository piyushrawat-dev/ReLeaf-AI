/**
 * SectionHeading: eyebrow + h2 + intro used by every Home page section.
 * design.md §2.3: Fraunces headings, Inter body. Reveals on scroll.
 */

import type { ReactNode } from "react";
import { RevealGroup, RevealItem } from "@/components/motion";

interface SectionHeadingProps {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  tone = "light",
  align = "center",
  className = "",
}: SectionHeadingProps) {
  const onDark = tone === "dark";
  const centered = align === "center";

  return (
    <RevealGroup
      className={`max-w-2xl ${centered ? "mx-auto text-center" : ""} ${className}`}
    >
      <RevealItem>
        <p
          className={`text-xs font-semibold uppercase tracking-[0.18em] ${
            onDark ? "text-secondary" : "text-primary-light"
          }`}
        >
          {eyebrow}
        </p>
      </RevealItem>
      <RevealItem>
        <h2
          id={id}
          className={`mt-3 text-3xl leading-tight tracking-tight md:text-4xl ${
            onDark ? "text-white" : "text-primary"
          }`}
        >
          {title}
        </h2>
      </RevealItem>
      {intro && (
        <RevealItem>
          <p
            className={`mt-4 text-base leading-relaxed md:text-lg ${
              onDark ? "text-white/70" : "text-charcoal/65"
            }`}
          >
            {intro}
          </p>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
