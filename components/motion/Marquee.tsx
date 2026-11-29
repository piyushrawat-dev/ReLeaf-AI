/**
 * Marquee: endlessly scrolling row of short items (keywords, SDG tags,
 * coefficient sources). design.md §7 (motion respects reduced motion).
 *
 * CSS-driven (.marquee-track in globals.css): the list is rendered twice and
 * the track slides by 50%, pausing on hover. A Pause/Play toggle button
 * stops the loop for keyboard and touch users (WCAG 2.2.2). The second
 * copy is aria-hidden so each item is announced once. Under
 * prefers-reduced-motion it renders a single static, wrapped list instead.
 *
 * Hydration: usePrefersReducedMotion() is false on the server and the
 * hydration pass, so both render the animated markup first.
 */

"use client";

import { useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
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
  const [paused, setPaused] = useState(false);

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
    <div className={`relative ${className}`}>
      <div
        className={`marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] ${
          paused ? "marquee-paused" : ""
        }`}
      >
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
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label="Pause scrolling band"
        className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
    </div>
  );
}
