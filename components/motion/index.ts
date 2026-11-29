/**
 * Motion primitives: shared, reduced-motion-aware animation building blocks.
 * design.md §7 (Motion and Accessibility).
 * Import from "@/components/motion" in client or server components; each
 * primitive is itself a client component.
 */

export { Reveal, RevealGroup, RevealItem } from "./Reveal";
export { AnimatedNumber } from "./AnimatedNumber";
export { PageHeader } from "./PageHeader";
export { SplitText } from "./SplitText";
export { ParallaxLayer } from "./ParallaxLayer";
export { SpotlightCard } from "./SpotlightCard";
export { Magnetic } from "./Magnetic";
export { ScrollProgress } from "./ScrollProgress";
export { ParticleField } from "./ParticleField";
export { Marquee } from "./Marquee";
export { SmoothScroll } from "./SmoothScroll";
export { usePrefersReducedMotion, useFinePointer } from "./media";
