/**
 * Screen 1: Input (/analyze)
 * PRD §17.3 Screen 1, design.md §4 Screen 1
 *
 * Two-column layout on desktop: the InputForm panel on the left; on the
 * right the live ScenarioPreview (mirrors the form values as they change)
 * above a short "What happens next" note (stacked below the form on
 * mobile). While the request runs the submit button shows "Calculating...",
 * the page's persistent role="status" message is announced and the
 * CalculatingPanel steps through the pipeline stages over the form
 * (design.md §7 item 9); nothing delays navigation.
 * On a valid submit the page POSTs the input to /api/analyze, saves the
 * returned AnalysisResult in the analysis store (sessionStorage, no
 * database) and navigates to /impact. A 400 shows the server's validation
 * message; a network or server failure shows a retry banner (PRD §18).
 * The danger colour is used only for these errors.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { InputForm, INITIAL_FORM_VALUES, type InputFormValues } from "@/components/InputForm";
import { CalculatingPanel } from "@/components/analyze/CalculatingPanel";
import { ScenarioPreview } from "@/components/analyze/ScenarioPreview";
import { Reveal } from "@/components/motion";
import { PageHeader } from "@/components/screen/PageHeader";
import { ScreenShell } from "@/components/screen/ScreenShell";
import { setAnalysis } from "@/lib/state/analysis-store";
import type { AnalysisResult, TreeInput } from "@/lib/types";

const NEXT_STEPS = [
  {
    title: "Impact",
    body: "Biomass, carbon stock, CO₂ equivalent, annual sequestration loss and canopy loss, from documented formulas.",
  },
  {
    title: "Restoration",
    body: "A survival-adjusted planting requirement with its derivation, and a multi-year horizon.",
  },
  {
    title: "Explanation",
    body: "A plain-language reading of the results, written by an AI model. The AI does not change any number.",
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
        title="Describe the trees proposed for removal"
        description="Enter the location and a few tree measurements. The calculator estimates the environmental impact and a restoration planting requirement."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <div>
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-lg border border-danger/40 bg-danger/5 p-4 text-sm text-charcoal"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
              <div className="flex-1">
                <p>{error.message}</p>
                {error.retry && (
                  <button
                    type="button"
                    onClick={() => error.retry && handleSubmit(error.retry)}
                    disabled={isLoading}
                    className="mt-3 inline-flex items-center gap-2 rounded-md border border-charcoal/20 bg-white px-3 py-1.5 text-sm font-medium text-primary transition-colors duration-150 hover:bg-mist disabled:opacity-60"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Try again
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="relative">
            <InputForm onSubmit={handleSubmit} isLoading={isLoading} onValuesChange={setValues} />
            <AnimatePresence>{isLoading && <CalculatingPanel key="calculating" />}</AnimatePresence>
          </div>
          <p role="status" className="mt-3 text-sm text-charcoal/75">
            {isLoading ? "Calculating the estimates. This usually takes a moment." : ""}
          </p>
        </div>

        <aside aria-label="Scenario preview and next steps" className="space-y-4 lg:self-start">
          <Reveal immediate delay={0.15}>
            <ScenarioPreview values={values} />
          </Reveal>
          <Reveal immediate delay={0.25} className="rounded-lg border border-charcoal/12 bg-white p-5">
            <h2 id="next-steps-title" className="font-body text-base font-semibold text-charcoal">
              What happens next
            </h2>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed text-charcoal/80">
              {NEXT_STEPS.map(({ title, body }, i) => (
                <li key={title} className="flex gap-3">
                  <span className="metric-value w-4 shrink-0 text-charcoal/70">{i + 2}.</span>
                  <span>
                    <span className="font-medium text-charcoal">{title}.</span> {body}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-charcoal/10 pt-4 text-sm leading-relaxed text-charcoal/75">
              No personal data is needed. Inputs are location names and tree measurements only, and results are kept in this browser tab.
            </p>
          </Reveal>
        </aside>
      </div>
    </ScreenShell>
  );
}
