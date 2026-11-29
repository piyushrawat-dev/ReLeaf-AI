/**
 * Home page (temporary placeholder)
 * The input form moved to /analyze. FEAT-002 replaces this file with the
 * fully animated Home page explaining what ReLeaf AI does.
 *
 * The Home header variant is a fixed transparent overlay with light text,
 * so this page starts with a dark forest section padded below the header.
 */

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">
      <section className="bg-forest-gradient flex flex-1 flex-col items-center justify-center px-4 pb-20 pt-32 text-center">
        <h1 className="mb-3 text-4xl leading-tight text-white md:text-5xl">
          ReLeaf AI
        </h1>
        <p className="mb-8 text-lg text-white/70">
          Measure the impact. Plan the restoration.
        </p>
        <Link
          href="/analyze"
          className="inline-flex items-center gap-2 rounded-xl bg-secondary px-6 py-3 font-semibold text-forest-deep shadow-sm transition-colors hover:bg-secondary-light"
        >
          Start analysis
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
