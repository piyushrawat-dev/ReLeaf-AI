/**
 * Screen 1: Input (moved from / to /analyze in the UI redesign)
 * PRD §17.3 Screen 1, design.md §4 Screen 1
 *
 * Two-column layout on desktop: the grouped InputForm on the left and, on
 * the right, a live Scenario preview that mirrors the form (no calculation)
 * plus a "What happens next" panel (both stack below the form on mobile).
 * While the request runs, CalculatingOverlay animates the pipeline stages
 * over the form; it is purely visual and never delays navigation.
 * On a valid submit the page POSTs the input to /api/analyze, saves the
 * returned AnalysisResult in the analysis store (sessionStorage, no
 * database) and navigates to /impact. A 400 shows the server's validation
 * message; a network or server failure shows a retry banner (PRD §18).
 * The danger color is used only for these errors.
 */

"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { ClipboardList, Calculator, Sprout, Bot, ShieldCheck, Lock, AlertCircle, RotateCcw } from "lucide-react";
import { InputForm, INITIAL_FORM_VALUES, type InputFormValues } from "@/components/InputForm";
import { ScenarioPreview } from "@/components/analyze/ScenarioPreview";
import { CalculatingOverlay } from "@/components/analyze/CalculatingOverlay";
import { PageHeader, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { setAnalysis } from "@/lib/state/analysis-store";
import type { AnalysisResult, TreeInput } from "@/lib/types";

const NEXT_STEPS = [
  {
    icon: Calculator,
    title: "Calculate the impact",
    body: "Biomass, carbon stock, CO₂e, annual sequestration loss and canopy loss, from documented formulas.",
  },
  {
    icon: Sprout,
    title: "Plan the restoration",
    body: "A survival-adjusted planting requirement with its derivation shown, plus a multi-year horizon.",
  },
  {
    icon: Bot,
    title: "Explain with AI",
    body: "Plain-language interpretation, assumptions and limitations. The AI never changes a number.",
    ai: true,
  },
];

const SERVER_ERROR_MESSAGE =
  "We could not calculate the results right now. Please check your connection and try again.";

interface SubmitError {
  message: string;
  /** Input to resend when the failure was not a validation error */
  retry?: TreeInput;
}

export default function AnalyzePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<SubmitError | null>(null);
  const [values, setValues] = useState<InputFormValues>(INITIAL_FORM_VALUES);

  const handleSubmit = async (data: TreeInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body: unknown = await res.json().catch(() => null);

      if (res.ok && body && typeof body === "object" && "impact" in body) {
        setAnalysis(body as AnalysisResult);
        router.push("/impact");
        return;
      }
      if (res.status === 400) {
        const message =
          body && typeof body === "object" && "error" in body && typeof body.error === "string"
            ? body.error
            : "Please check your inputs and try again.";
        setError({ message });
      } else {
        setError({ message: SERVER_ERROR_MESSAGE, retry: data });
      }
    } catch {
      setError({ message: SERVER_ERROR_MESSAGE, retry: data });
    }
    setIsLoading(false);
  };

  return (
    <ScreenShell width="wide">
      <PageHeader
        step={1}
        eyebrow="Input"
        icon={<ClipboardList className="h-3.5 w-3.5" />}
        title="Describe the trees proposed for removal"
        highlightWords={[5]}
        subtitle="Enter a few details. We estimate the environmental impact and build a restoration planting plan."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <div>
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-danger/40 bg-danger/5 p-4 text-sm text-charcoal"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
              <div className="flex-1">
                <p>{error.message}</p>
                {error.retry && (
                  <button
                    type="button"
                    onClick={() => error.retry && handleSubmit(error.retry)}
                    disabled={isLoading}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg border border-primary/15 bg-white px-3.5 py-2 text-sm font-medium text-primary transition-colors hover:bg-mist disabled:opacity-60"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Try again
                  </button>
                )}
              </div>
            </div>
          )}
          <Reveal delay={0.15} immediate>
            <div className="relative">
              <InputForm onSubmit={handleSubmit} isLoading={isLoading} onValuesChange={setValues} />
              <AnimatePresence>{isLoading && <CalculatingOverlay key="calculating" />}</AnimatePresence>
            </div>
          </Reveal>
        </div>

        <aside aria-label="Scenario preview and next steps" className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <Reveal delay={0.25} immediate>
            <ScenarioPreview values={values} />
          </Reveal>
          <Reveal delay={0.35} immediate>
            <div className="relative overflow-hidden rounded-3xl bg-forest-gradient p-6 text-white shadow-lift animate-gradient-drift">
              <div className="absolute inset-0 bg-grain" aria-hidden="true" />
              <h2 id="next-steps-title" className="relative text-lg text-white">
                What happens next
              </h2>
              <RevealGroup as="ol" delay={0.45} stagger={0.12} immediate className="relative mt-5 space-y-5">
                {NEXT_STEPS.map(({ icon: Icon, title, body, ai }, i) => (
                  <RevealItem as="li" key={title} className="flex gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        ai ? "bg-secondary/25 text-secondary-light" : "bg-white/10 text-secondary-light"
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        <span className="sr-only">Step {i + 2}: </span>
                        {title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/65">{body}</p>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </Reveal>

          <Reveal delay={0.5} immediate>
            <ul className="space-y-3 rounded-2xl border border-earth/15 bg-white/80 p-5 text-xs leading-relaxed text-charcoal/65 backdrop-blur-sm">
              <li className="flex gap-2.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-light" aria-hidden="true" />
                No personal data needed. Inputs are location names and tree metrics only.
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-light" aria-hidden="true" />
                Decision support, not a formal Environmental Impact Assessment.
              </li>
            </ul>
            <p className="mt-4 text-center text-xs text-charcoal/65 lg:text-left">
              Aligned with{" "}
              <span className="font-medium text-primary-light">SDG 15: Life on Land</span>
              {" "}and{" "}
              <span className="font-medium text-primary-light">SDG 13: Climate Action</span>
            </p>
          </Reveal>
        </aside>
      </div>
    </ScreenShell>
  );
}
