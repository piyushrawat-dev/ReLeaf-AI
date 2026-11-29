/**
 * FinalCTA: closing call to action on an aurora forest-night band.
 * design.md §2.4 (seedling-to-tree motif), §7 (motion respects reduced
 * motion). A seedling grows into a tree as the section scrolls into view
 * (scroll-linked pathLength and scale), fireflies drift behind the copy and
 * the primary CTA is magnetic with an animated glow border.
 * Reduced motion: the tree is shown fully grown and particles are off.
 * The server renders the scroll start values, which the client's first
 * render repeats, so hydration matches.
 */

"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Magnetic, ParticleField, Reveal, SplitText, usePrefersReducedMotion } from "@/components/motion";

/** Crown clusters for the grown tree: [cx, cy, r, fill] */
const CROWN: [number, number, number, string][] = [
  [100, 92, 46, "#1B4332"],
  [70, 110, 32, "#2D6A4F"],
  [132, 108, 34, "#2D6A4F"],
  [88, 72, 28, "#40916C"],
  [116, 70, 26, "#52B788"],
  [100, 54, 22, "#74C69D"],
];

function GrowingTree() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  const trunk = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const crown = useTransform(scrollYProgress, [0.35, 1], [0, 1]);
  const seedling = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const full = useMotionValue(1);

  return (
    <div ref={ref} aria-hidden="true">
      <svg viewBox="0 0 200 220" className="mx-auto h-40 w-40 md:h-52 md:w-52" fill="none">
        <defs>
          <radialGradient id="cta-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#74C69D" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#74C69D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="110" r="100" fill="url(#cta-glow)" />
        <path d="M30 206H170" stroke="#74C69D" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
  
        {/* Seedling fades as the trunk takes over */}
        <motion.g style={{ opacity: reduced ? 0 : seedling }}>
          <path d="M100 206v-16" stroke="#B7E4C7" strokeWidth="2" strokeLinecap="round" />
          <path d="M100 194c-7 0-11-4-11-11 7 0 11 4 11 11Z" fill="#74C69D" />
          <path d="M100 190c0-8 5-13 12-13 0 8-5 13-12 13Z" fill="#B7E4C7" />
        </motion.g>
  
        <motion.path
          d="M100 206V110M100 160c-14-6-26-18-32-34M100 146c14-8 26-20 30-36"
          stroke="#B08968"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ pathLength: reduced ? full : trunk }}
        />
        <motion.g style={{ scale: reduced ? 1 : crown, opacity: reduced ? 1 : crown, transformOrigin: "100px 130px" }}>
          {CROWN.map(([cx, cy, r, fill]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
          <circle cx="90" cy="60" r="6" fill="#D8F3DC" opacity="0.5" />
          <circle cx="122" cy="82" r="5" fill="#D8F3DC" opacity="0.4" />
        </motion.g>
      </svg>
    </div>
  );
}

export function FinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-title"
      className="bg-aurora relative isolate overflow-hidden py-24 text-white md:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="aurora-blob animate-aurora -left-24 top-0 h-96 w-96 bg-secondary/20" />
        <div className="aurora-blob animate-aurora-slow -right-24 bottom-0 h-96 w-96 bg-amber/10" />
        <div className="bg-grain absolute inset-0" />
      </div>
      <ParticleField className="pointer-events-none absolute inset-0 -z-10" count={24} variant="firefly" />

      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <GrowingTree />
        <h2 id="final-cta-title" className="mt-6 text-4xl leading-[1.08] tracking-tight text-white md:text-6xl">
          <SplitText
            text="Before the first tree comes down, plan how it grows back."
            stagger={0.06}
            highlightWords={[6, 7, 8, 9, 10]}
            highlightClassName="text-aurora-gradient"
          />
        </h2>
        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            Describe the trees, see the estimated impact and leave with a
            restoration plan.
          </p>
          <Magnetic strength={0.3} className="mt-10">
            <Link
              href="/analyze"
              className="border-glow group inline-flex items-center gap-2 rounded-2xl bg-secondary px-8 py-4 text-lg font-semibold text-forest-deep shadow-glow transition-colors hover:bg-secondary-light focus-visible:outline-offset-4"
            >
              Start an analysis
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}
