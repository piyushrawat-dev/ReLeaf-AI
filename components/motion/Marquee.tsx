/**
 * Marquee: endlessly scrolling row of short items (keywords, SDG tags,
 * coefficient sources). design.md §7 (motion respects reduced motion).
 *
 * CSS-driven (.marquee-track in globals.css): the list is rendered twice and
 * the track slides by 50%, pausing on hover and keyboard focus. The second
 * copy is aria-hidden so each item is announced once. Under
 * prefers-reduced-motion it renders a single static, wrapped list instead.
 *
 * Hydration: usePrefersReducedMotion() is false on the server and the
 * hydration pass, so both render the animated markup first.
 */

"use client";

import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "./media";

interface MarqueeProps {
  items: ReactNode[];
  className?: string;
  itemClassName?: string;
  /** Accessible name for the list */
  label?: string;
}

export function Marquee({ items, className = "", itemClassName = "", label }: MarqueeProps) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <div className={className}>
        <ul aria-label={label} className="flex flex-wrap justify-center gap-3">
          {items.map((item, i) => (
            <li key={i} className={itemClassName}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className={`marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] ${className}`}>
      <div className="marquee-track flex w-max">
        <ul aria-label={label} className="flex shrink-0 gap-3 pr-3">
          {items.map((item, i) => (
            <li key={i} className={itemClassName}>
              {item}
            </li>
          ))}
        </ul>
        <ul aria-hidden="true" className="flex shrink-0 gap-3 pr-3">
          {items.map((item, i) => (
            <li key={i} className={itemClassName}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
