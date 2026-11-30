/**
 * Motion primitives: shared, reduced-motion-aware animation building blocks.
 * design.md §7 (Motion). Import from "@/components/motion" in client or
 * server components; each primitive is itself a client component.
 */

export { Reveal, RevealGroup, RevealItem } from "./Reveal";
export { SplitText } from "./SplitText";
export { AnimatedNumber } from "./AnimatedNumber";
export { usePrefersReducedMotion } from "./media";
