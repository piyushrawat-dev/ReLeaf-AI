/**
 * AnimatedNumber: counts up to a calculated value once it scrolls into view.
 * design.md §2.3: numbers render in IBM Plex Mono (pair with .metric-value).
 * design.md §7: respects prefers-reduced-motion by rendering the final value
 * immediately. Screen readers always get the final value through a
 * visually hidden copy; the animated digits are aria-hidden.
 */

"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

interface AnimatedNumberProps {
  /** Final numeric value to display */
  value: number;
  /** Fraction digits to show (defaults to the precision of `value`, max 3) */
  decimals?: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Locale used for grouping separators (matches MetricCard) */
  locale?: string;
  /** Optional unit appended to the screen-reader text, e.g. "tonnes CO₂e" */
  srSuffix?: string;
  className?: string;
}

function inferDecimals(value: number): number {
  const [, fraction = ""] = String(value).split(".");
  return Math.min(fraction.length, 3);
}

export function AnimatedNumber({
  value,
  decimals,
  duration = 1.4,
  locale = "en-IN",
  srSuffix,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const prefersReducedMotion = useReducedMotion();

  const digits = decimals ?? inferDecimals(value);
  const finalText = new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const format = (n: number) =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(n);

    if (prefersReducedMotion) {
      node.textContent = format(value);
      return;
    }
    if (!inView) {
      // Prepare the count-up start state once JS is running.
      node.textContent = format(0);
      return;
    }

    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = format(latest);
      },
    });
    return () => controls.stop();
  }, [inView, prefersReducedMotion, value, duration, locale, digits]);

  return (
    <span className={className}>
      {/* SSR / no-JS render shows the final value */}
      <span ref={ref} aria-hidden="true">
        {finalText}
      </span>
      <span className="sr-only">
        {srSuffix ? `${finalText} ${srSuffix}` : finalText}
      </span>
    </span>
  );
}
