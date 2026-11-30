/**
 * AnimatedNumber: counts up to a calculated value once it scrolls into view.
 * design.md §2.3 (numbers in IBM Plex Mono; pair with .metric-value), §7
 * (Motion: short count-up, about 0.9s, that ends on the exact value).
 *
 * The final value is formatted with the same en-IN grouping and
 * maximumFractionDigits rule the static screens use (toLocaleString), so
 * the last frame equals the static figure. The server HTML, the no-JS page
 * and the visually hidden screen-reader copy always contain that final
 * value; only the aria-hidden digits animate. Under reduced motion the
 * final value is shown immediately.
 */

"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { EASE_OUT } from "./Reveal";

interface AnimatedNumberProps {
  /** Final numeric value to display */
  value: number;
  /** Maximum fraction digits, as in the static formatter (default 3) */
  maximumFractionDigits?: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Optional unit appended to the screen-reader text, e.g. "tonnes CO₂e" */
  srSuffix?: string;
  className?: string;
}

/** The formatter used by the static UI: en-IN grouping, capped decimals. */
export function formatFigure(value: number, maximumFractionDigits = 3): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits });
}

export function AnimatedNumber({
  value,
  maximumFractionDigits = 3,
  duration = 0.9,
  srSuffix,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReducedMotion = useReducedMotion();
  const finalText = formatFigure(value, maximumFractionDigits);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (prefersReducedMotion) {
      node.textContent = finalText;
      return;
    }
    if (!inView) {
      node.textContent = formatFigure(0, maximumFractionDigits);
      return;
    }

    // Intermediate frames keep the final value's decimal count so the width
    // stays steady; the last frame is the exact static string.
    const fractionDigits = finalText.split(".")[1]?.length ?? 0;
    const controls = animate(0, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        node.textContent = latest.toLocaleString("en-IN", {
          minimumFractionDigits: fractionDigits,
          maximumFractionDigits: fractionDigits,
        });
      },
      onComplete: () => {
        node.textContent = finalText;
      },
    });
    return () => {
      controls.stop();
      node.textContent = finalText;
    };
  }, [inView, prefersReducedMotion, value, duration, finalText, maximumFractionDigits]);

  return (
    <span className={className}>
      {/* Keyed by the value so React never reconciles a text node this
          component has rewritten. */}
      <span key={finalText} ref={ref} aria-hidden="true">
        {finalText}
      </span>
      <span className="sr-only">{srSuffix ? `${finalText} ${srSuffix}` : finalText}</span>
    </span>
  );
}
