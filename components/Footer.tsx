/**
 * Footer — Global
 * design.md §5: Contains "Responsible AI" and disclaimer link.
 * 
 * Per design.md: "This tool is a decision-support prototype, not an EIA"
 * This disclaimer is hardcoded, never delegated to the LLM.
 */

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-earth/20 bg-white mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-charcoal/50">
        <p>
          This tool is a decision-support prototype, not an Environmental Impact
          Assessment.
        </p>
        <Link
          href="/responsible-ai"
          className="text-primary hover:text-primary-light underline underline-offset-2"
        >
          Responsible AI
        </Link>
      </div>
    </footer>
  );
}
