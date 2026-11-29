/**
 * Hero: full-viewport opening section of the Home page.
 * PRD §1-§3 (product summary), design.md §2 (forest palette, Fraunces),
 * §7 (motion respects prefers-reduced-motion).
 *
 * Layers, back to front: aurora gradient with drifting glow blobs, firefly
 * particles, three forest silhouette bands that move at different speeds as
 * the page scrolls (parallax), then the copy and the animated tree. The
 * headline rises word by word (SplitText keeps the full sentence for screen
 * readers inside the single h1#hero-title). Example stat cards count up to
 * values computed by the calculation engine (EXAMPLE_RESULT); their mini
 * charts are drawn from the same values. All decoration is aria-hidden.
 */

"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ChevronDown, Leaf, Sprout } from "lucide-react";
import {
  AnimatedNumber,
  Magnetic,
  ParticleField,
  RevealGroup,
  RevealItem,
  SplitText,
  usePrefersReducedMotion,
} from "@/components/motion";
import { EXAMPLE_RESULT } from "@/lib/data/example-scenario";
import { TreeIllustration } from "./TreeIllustration";
import { EASE_OUT, tx } from "./home-motion";

const { impact, restoration } = EXAMPLE_RESULT;

/**
 * Years shown in the sparkline: cumulative foregone sequestration from year 0
 * to the upper end of the 5-10 year restoration horizon (RESTORATION_HORIZON_TEXT).
 */
const SPARK_YEARS = 10;

const TRUST_POINTS = ["Transparent formulas", "Restoration-first", "Not a formal EIA"];

/* ─── Forest silhouettes ─── */

const FAR_RIDGE =
  "M0 120 L0 70 Q60 40 120 62 T240 52 T360 64 T480 40 T600 58 T720 44 T840 60 T960 38 T1080 56 T1200 46 T1320 60 T1440 50 L1440 120 Z";

/** Simple conifer row: repeated triangles along the bottom edge. */
function treeRow(count: number, width: number, base: number, height: number, seed: number): string {
  const step = width / count;
  let d = `M0 ${base}`;
  for (let i = 0; i < count; i++) {
    const x = i * step;
    // Deterministic height variation so server and client paths match
    const h = height * (0.65 + (((i * 7 + seed) % 5) / 5) * 0.5);
    d += ` L${x + step * 0.1} ${base} L${x + step / 2} ${base - h} L${x + step * 0.9} ${base}`;
  }
  return `${d} L${width} ${base} L${width} 160 L0 160 Z`;
}

const MID_ROW = treeRow(36, 1440, 150, 70, 3);
const NEAR_ROW = treeRow(22, 1440, 160, 110, 1);

function ForestSilhouettes({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const far = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const mid = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const near = useTransform(scrollYProgress, [0, 1], [0, 150]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-56 overflow-hidden md:h-72">
      <motion.svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-16 h-28 w-full md:bottom-24 md:h-36"
        style={{ y: reduced ? 0 : far }}
      >
        <path d={FAR_RIDGE} fill="#2D6A4F" opacity="0.35" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-6 h-32 w-full md:h-44"
        style={{ y: reduced ? 0 : mid }}
      >
        <path d={MID_ROW} fill="#1B4332" opacity="0.7" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-2 h-36 w-full md:h-52"
        style={{ y: reduced ? 0 : near }}
      >
        <path d={NEAR_ROW} fill="#081A13" />
      </motion.svg>
      {/* Fade into the marquee band below */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-forest-night" />
    </div>
  );
}

/* ─── Example stat cards ─── */

/** Cumulative CO2e not absorbed over the years, as a normalised sparkline path. */
function sparklinePath(): string {
  const annual = impact.sequestration.annualLossCO2e_tonnes;
  const max = annual * SPARK_YEARS;
  const points = Array.from({ length: SPARK_YEARS + 1 }, (_, year) => {
    const x = (year / SPARK_YEARS) * 100;
    const y = 30 - ((annual * year) / max) * 26;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join(" L")}`;
}

const SPARKLINE = sparklinePath();

function Sparkline({ delay }: { delay: number }) {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 100 32" className="mt-2 h-8 w-full" aria-hidden="true" fill="none">
      <motion.path
        d={SPARKLINE}
        stroke="#74C69D"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={tx(reduced, { delay, duration: 1.4, ease: EASE_OUT })}
      />
      <motion.circle
        cx="100"
        cy="4"
        r="3"
        fill="#B7E4C7"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={tx(reduced, { delay: delay + 1.2, duration: 0.3 })}
      />
    </svg>
  );
}

function SurvivalRing({ delay }: { delay: number }) {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 36 36" className="h-11 w-11 shrink-0 -rotate-90" aria-hidden="true" fill="none">
      <circle cx="18" cy="18" r="15" stroke="rgba(255,255,255,0.12)" strokeWidth="3.5" />
      <motion.circle
        cx="18"
        cy="18"
        r="15"
        stroke="#74C69D"
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: restoration.survivalRate }}
        transition={tx(reduced, { delay, duration: 1.4, ease: EASE_OUT })}
      />
    </svg>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  decimals: number;
  unit: string;
  className: string;
  delay: number;
  children?: ReactNode;
}

function StatCard({ label, value, decimals, unit, className, delay, children }: StatCardProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ opacity: 0, scale: 0.9, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={tx(reduced, { delay, duration: 0.7, ease: EASE_OUT })}
    >
      <div
        className="glass-dark animate-float-slow w-40 rounded-2xl px-4 py-3 shadow-lift sm:w-44"
        style={{ animationDelay: `${delay}s` }}
      >
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white/60">{label}</p>
        <p className="mt-0.5 text-lg text-secondary-light">
          <AnimatedNumber value={value} decimals={decimals} duration={1.8} className="metric-value" srSuffix={unit} />{" "}
          <span className="text-xs text-white/60" aria-hidden="true">
            {unit}
          </span>
        </p>
        {children}
      </div>
    </motion.div>
  );
}

/* ─── Hero ─── */

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="bg-aurora relative isolate flex min-h-svh flex-col justify-center overflow-hidden pb-36 pt-28 text-white md:pb-44 md:pt-32"
    >
      {/* Decorative backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <div className="aurora-blob animate-aurora -left-32 -top-24 h-[30rem] w-[30rem] bg-secondary/25" />
        <div className="aurora-blob animate-aurora-slow -right-40 top-10 h-[34rem] w-[34rem] bg-primary-light/50" />
        <div className="aurora-blob animate-aurora left-1/3 bottom-0 h-[22rem] w-[22rem] bg-amber/10" />
        <div className="bg-grain absolute inset-0" />
      </div>
      <ParticleField className="pointer-events-none absolute inset-0 -z-10" count={30} variant="firefly" />
      <ForestSilhouettes sectionRef={sectionRef} />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.08fr_1fr] lg:gap-8">
        <div className="max-w-xl">
          <RevealGroup immediate stagger={0.12} delay={0.05}>
            <RevealItem>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-secondary-light backdrop-blur-sm">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-secondary" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary" />
                </span>
                <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                Tree-removal impact and restoration planning
              </span>
            </RevealItem>
          </RevealGroup>

          <h1
            id="hero-title"
            className="mt-6 text-[2.6rem] leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            <SplitText
              text="Measure the impact. Plan the restoration."
              immediate
              delay={0.25}
              stagger={0.09}
              highlightWords={[3, 4, 5]}
              highlightClassName="text-aurora-gradient"
            />
          </h1>

          <RevealGroup immediate stagger={0.12} delay={0.8}>
            <RevealItem>
              <p className="mt-6 text-lg leading-relaxed text-white/75">
                ReLeaf AI estimates what is lost when trees are cut down (stored
                carbon, CO₂ equivalent, future sequestration and canopy) and turns
                it into a restoration plan. AI then explains the numbers in plain
                language so you can make a better-informed decision.
              </p>
            </RevealItem>

            <RevealItem className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Magnetic strength={0.25}>
                <Link
                  href="/analyze"
                  className="border-glow group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-7 py-4 font-semibold text-forest-deep shadow-glow transition-colors hover:bg-secondary-light focus-visible:outline-offset-4 sm:w-auto"
                >
                  Start an analysis
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Magnetic>
              <a
                href="#how-it-works"
                className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-4 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10 focus-visible:outline-offset-4"
              >
                How it works
                <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
            </RevealItem>

            <RevealItem>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
                {TRUST_POINTS.map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <Leaf className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </RevealItem>
          </RevealGroup>
        </div>

        {/* Illustration + example stat cards */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
          <div className="relative">
            <TreeIllustration className="h-auto w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.35)]" />
            <StatCard
              label="Estimated CO₂e"
              value={impact.co2e.total_tonnes}
              decimals={1}
              unit="t"
              className="-left-2 top-[4%] sm:-left-10"
              delay={1.9}
            >
              <Sparkline delay={2.3} />
              <p className="text-[0.6rem] text-white/50">Foregone uptake, {SPARK_YEARS} yrs</p>
            </StatCard>
            <StatCard
              label="Planting estimate"
              value={restoration.initialPlantingRequirement}
              decimals={0}
              unit="trees"
              className="-right-2 top-[40%] sm:-right-8"
              delay={2.2}
            >
              <div className="mt-2 flex items-center gap-2">
                <SurvivalRing delay={2.6} />
                <p className="text-[0.62rem] leading-tight text-white/60">
                  <span className="metric-value text-secondary-light">{Math.round(restoration.survivalRate * 100)}%</span>{" "}
                  expected survival
                </p>
              </div>
            </StatCard>
            <StatCard
              label="Canopy (approx.)"
              value={impact.canopy.total_hectares}
              decimals={1}
              unit="ha"
              className="bottom-[2%] left-[6%]"
              delay={2.5}
            />
          </div>
          <p className="mt-4 text-center text-xs text-white/70">
            Illustrative example for {impact.treeCount.toLocaleString("en-IN")} trees, computed by the calculator. All values are estimates.
          </p>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.a
        href="#how-it-works"
        aria-label="Scroll to How it works"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={tx(reduced, { delay: 2.8, duration: 0.8 })}
      >
        <span aria-hidden="true">Scroll</span>
        <span aria-hidden="true" className="flex h-9 w-5 justify-center rounded-full border border-white/30 pt-1.5">
          <motion.span
            className="h-2 w-0.5 rounded-full bg-secondary"
            initial={{ y: 0, opacity: 1 }}
            animate={reduced ? { y: 0, opacity: 1 } : { y: [0, 12, 0], opacity: [1, 0.2, 1] }}
            transition={reduced ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.a>
    </section>
  );
}
