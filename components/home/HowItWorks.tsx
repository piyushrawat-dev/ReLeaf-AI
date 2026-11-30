/**
 * HowItWorks: the four steps of an analysis as a plain ordered list.
 * PRD §5 (user flow), §11-§13; design.md §4 (screen flow), §7 (Home).
 *
 * Target of the Intro's "How it works" link (id="how-it-works").
 * Server Component, no motion.
 */

const STEPS = [
  {
    title: "Enter the site details",
    body: "Give the state, district, area type, tree count, average age, trunk diameter and tree type.",
  },
  {
    title: "Calculate the impact",
    body: "Documented formulas estimate biomass, stored carbon, CO₂ equivalent, lost annual sequestration and canopy area.",
  },
  {
    title: "Plan the restoration",
    body: "The planting requirement is adjusted for expected sapling survival and paired with location-aware considerations.",
  },
  {
    title: "Read the AI explanation",
    body: "An AI model summarises the calculated figures in plain language. It does not produce or change any number.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="border-b border-charcoal/10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl py-12 lg:py-14">
        <h2 id="how-it-works-heading" className="font-heading text-2xl text-primary sm:text-3xl">
          How it works
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t border-charcoal/15 pt-4">
              <p className="metric-value text-sm text-charcoal/70">{i + 1}</p>
              <h3 className="mt-1 font-body text-base font-semibold text-charcoal">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
