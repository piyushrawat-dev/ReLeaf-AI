/**
 * FinalCTA: closing call to action on a deep forest band with a slow
 * gradient drift and swaying leaves (CSS animations, disabled by the
 * global prefers-reduced-motion block).
 */

import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { Reveal } from "@/components/motion";

const LEAVES = [
  { className: "left-[8%] top-[22%] h-8 w-8", delay: "0s" },
  { className: "left-[18%] bottom-[18%] h-5 w-5", delay: "1.2s" },
  { className: "right-[10%] top-[30%] h-10 w-10", delay: "0.6s" },
  { className: "right-[22%] bottom-[16%] h-6 w-6", delay: "2s" },
];

export function FinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-title"
      className="bg-forest-gradient animate-gradient-drift relative isolate overflow-hidden py-20 text-white md:py-28"
    >
      <div className="bg-grain absolute inset-0 -z-10" aria-hidden="true" />
      {LEAVES.map((leaf) => (
        <Leaf
          key={leaf.className}
          aria-hidden="true"
          className={`animate-leaf-sway absolute -z-10 text-secondary/30 ${leaf.className}`}
          style={{ animationDelay: leaf.delay }}
        />
      ))}

      <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 id="final-cta-title" className="text-3xl leading-tight tracking-tight text-white md:text-5xl">
          Before the first tree comes down,{" "}
          <span className="text-leaf-gradient">plan how it grows back.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/70">
          Describe the trees, see the estimated impact and leave with a
          restoration plan.
        </p>
        <Link
          href="/analyze"
          className="group mt-9 inline-flex items-center gap-2 rounded-xl bg-secondary px-7 py-4 font-semibold text-forest-deep shadow-glow transition-colors hover:bg-secondary-light focus-visible:outline-offset-4"
        >
          Start an analysis
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  );
}
