/**
 * InputForm: Screen 1 form component
 * design.md §4 Screen 1, §5: controlled form, client-side validation matching FR-01
 *
 * Fields: State*, District*, Area Type, Tree Count*, Age*, Diameter*, Tree Type
 * (* = required per FR-01)
 *
 * Layout: two fieldsets ("Location", "Trees") inside one white bordered
 * panel, labels above inputs, unit suffixes inside numeric inputs and a
 * segmented radio control for area type. Inline errors are tied to their
 * field with aria-describedby; the danger colour is used only for errors.
 * Validation uses the shared Zod schema in lib/validation/input-schema.ts
 * and its exact error strings, on blur and on submit.
 *
 * "Fill example scenario" pre-fills the PRD demo scenario without
 * submitting and announces it in a polite live region. While a request is
 * in flight the submit button is disabled and shows a CSS spinner with
 * "Calculating...". The form itself has no JS animation; optional
 * onValuesChange reports every value change so /analyze can drive the live
 * ScenarioPreview (design.md §7 item 10). Validation and submit are
 * unaffected by it.
 *
 * "Unknown / Mixed" tree type must not block submission.
 */

"use client";

import { useState, useCallback, useEffect, useId, useRef } from "react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { treeInputSchema, TREE_TYPES, TREE_TYPE_LABELS, AREA_TYPES, AREA_TYPE_LABELS, MAX_LOCATION_LENGTH } from "@/lib/validation/input-schema";
import { INDIAN_STATES } from "@/lib/data/indian-states";
import type { TreeInput } from "@/lib/types";

interface InputFormProps {
  /** Called when form is submitted with valid data */
  onSubmit?: (data: TreeInput) => void;
  /** Whether the form is currently submitting */
  isLoading?: boolean;
  /** Called with the raw field values whenever they change (live preview) */
  onValuesChange?: (values: InputFormValues) => void;
}

/** Form field state (string values for controlled inputs) */
export interface InputFormValues {
  state: string;
  district: string;
  areaType: string;
  treeCount: string;
  averageAge: string;
  averageDiameter: string;
  treeType: string;
}

type FormState = InputFormValues;

export const INITIAL_FORM_VALUES: FormState = {
  state: "",
  district: "",
  areaType: "urban",
  treeCount: "",
  averageAge: "",
  averageDiameter: "",
  treeType: "unknown_mixed",
};

/** PRD demo scenario used by "Fill example scenario" (the user still submits). */
export const DEMO_FORM_VALUES: FormState = {
  state: "Uttarakhand",
  district: "Dehradun",
  areaType: "urban",
  treeCount: "500",
  averageAge: "25",
  averageDiameter: "35",
  treeType: "tropical_hardwood",
};

export function InputForm({ onSubmit, isLoading = false, onValuesChange }: InputFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_VALUES);

  // Mirror the values to the parent (live preview only; read-only use).
  useEffect(() => {
    onValuesChange?.(form);
  }, [form, onValuesChange]);
  const [filledNotice, setFilledNotice] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const areaLabelId = useId();
  const areaButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const updateField = useCallback((field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFilledNotice("");
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  // Pre-fills the PRD demo scenario. It never submits: the user reviews the
  // values and presses "Analyze Impact" as usual.
  const fillExample = useCallback(() => {
    setForm(DEMO_FORM_VALUES);
    setErrors({});
    setTouched({});
    setFilledNotice("Example scenario filled in. Review the values, then press Analyze Impact.");
  }, []);

  const handleBlur = useCallback((field: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    // Validate single field on blur
    const parsed = parseFormToInput(form);
    const result = treeInputSchema.safeParse(parsed);
    if (!result.success) {
      const fieldError = result.error.issues.find(
        (issue) => issue.path[0] === field
      );
      if (fieldError) {
        setErrors((prev) => ({ ...prev, [field]: fieldError.message }));
      } else {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    } else {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }, [form]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      // Mark all fields as touched
      const allTouched: Record<string, boolean> = {};
      Object.keys(form).forEach((k) => (allTouched[k] = true));
      setTouched(allTouched);

      const parsed = parseFormToInput(form);
      const result = treeInputSchema.safeParse(parsed);

      if (!result.success) {
        const newErrors: Partial<Record<keyof FormState, string>> = {};
        result.error.issues.forEach((issue) => {
          const field = issue.path[0] as keyof FormState;
          if (!newErrors[field]) {
            newErrors[field] = issue.message;
          }
        });
        setErrors(newErrors);
        return;
      }

      setErrors({});
      onSubmit?.(result.data);
    },
    [form, onSubmit]
  );

  // WAI-ARIA radio group pattern: one tab stop (roving tabindex), arrow keys
  // move and select, Home/End jump to the first/last option.
  const handleAreaKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = AREA_TYPES.length - 1;
    let next: number;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    e.preventDefault();
    updateField("areaType", AREA_TYPES[next]);
    areaButtonRefs.current[next]?.focus();
  };

  const fieldError = (field: keyof FormState) => (touched[field] ? errors[field] : undefined);

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-lg border border-charcoal/12 bg-white">
      {/* Demo helper */}
      <div className="flex flex-col gap-3 border-b border-charcoal/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-charcoal/80">
          For a quick demonstration, load the Dehradun example from the project brief.
        </p>
        <button
          type="button"
          onClick={fillExample}
          disabled={isLoading}
          className="inline-flex shrink-0 items-center justify-center rounded-md border border-charcoal/20 bg-white px-3.5 py-2 text-sm font-medium text-primary transition-colors duration-150 hover:border-primary/40 hover:bg-mist disabled:opacity-60"
        >
          Fill example scenario
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{filledNotice}</p>

      <div className="space-y-8 px-5 py-6 sm:px-6">
        {/* Location */}
        <fieldset>
          <Legend title="Location" />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="state" label="State" required error={fieldError("state")}>
              <div className="relative">
                <select
                  id="state"
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  onBlur={() => handleBlur("state")}
                  aria-invalid={Boolean(fieldError("state"))}
                  aria-describedby={fieldError("state") ? "state-error" : undefined}
                  className={controlClasses(fieldError("state"), "pr-10 appearance-none cursor-pointer")}
                >
                  <option value="">Select a state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" aria-hidden="true" />
              </div>
            </FormField>

            <FormField id="district" label="District / location" required error={fieldError("district")}>
              <input
                id="district"
                type="text"
                placeholder="e.g. Dehradun"
                maxLength={MAX_LOCATION_LENGTH}
                value={form.district}
                onChange={(e) => updateField("district", e.target.value)}
                onBlur={() => handleBlur("district")}
                aria-invalid={Boolean(fieldError("district"))}
                aria-describedby={fieldError("district") ? "district-error" : undefined}
                className={controlClasses(fieldError("district"))}
              />
            </FormField>

            {/* Area type: segmented radio control (design.md Screen 1) */}
            <div className="sm:col-span-2">
              <span id={areaLabelId} className="mb-1.5 block text-sm font-medium text-charcoal">
                Area type
              </span>
              <div
                role="radiogroup"
                aria-labelledby={areaLabelId}
                className="grid grid-cols-3 overflow-hidden rounded-md border border-charcoal/20"
              >
                {AREA_TYPES.map((type, index) => {
                  const selected = form.areaType === type;
                  const focusable = selected || (!AREA_TYPES.some((t) => t === form.areaType) && index === 0);
                  return (
                    <button
                      key={type}
                      ref={(el) => {
                        areaButtonRefs.current[index] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={focusable ? 0 : -1}
                      onClick={() => updateField("areaType", type)}
                      onKeyDown={(e) => handleAreaKeyDown(e, index)}
                      className={`px-2 py-2.5 text-sm font-medium transition-colors duration-150 ${
                        index > 0 ? "border-l border-charcoal/20" : ""
                      } ${selected ? "bg-primary text-white" : "bg-white text-charcoal/80 hover:bg-mist"}`}
                    >
                      {AREA_TYPE_LABELS[type]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </fieldset>

        {/* Trees */}
        <fieldset>
          <Legend title="Trees" hint="Averages across the trees to be removed are fine." />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="treeCount" label="Number of trees" required error={fieldError("treeCount")}>
              <SuffixInput suffix="trees">
                <input
                  id="treeCount"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 500"
                  min={1}
                  value={form.treeCount}
                  onChange={(e) => updateField("treeCount", e.target.value)}
                  onBlur={() => handleBlur("treeCount")}
                  aria-invalid={Boolean(fieldError("treeCount"))}
                  aria-describedby={fieldError("treeCount") ? "treeCount-error" : undefined}
                  className={controlClasses(fieldError("treeCount"), "pr-16 metric-value font-normal")}
                />
              </SuffixInput>
            </FormField>

            <FormField id="averageAge" label="Average tree age" required error={fieldError("averageAge")}>
              <SuffixInput suffix="years">
                <input
                  id="averageAge"
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 25"
                  min={0}
                  value={form.averageAge}
                  onChange={(e) => updateField("averageAge", e.target.value)}
                  onBlur={() => handleBlur("averageAge")}
                  aria-invalid={Boolean(fieldError("averageAge"))}
                  aria-describedby={fieldError("averageAge") ? "averageAge-error" : undefined}
                  className={controlClasses(fieldError("averageAge"), "pr-16 metric-value font-normal")}
                />
              </SuffixInput>
            </FormField>

            <FormField id="averageDiameter" label="Average trunk diameter (DBH)" required error={fieldError("averageDiameter")}>
              <SuffixInput suffix="cm">
                <input
                  id="averageDiameter"
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 35"
                  min={1}
                  value={form.averageDiameter}
                  onChange={(e) => updateField("averageDiameter", e.target.value)}
                  onBlur={() => handleBlur("averageDiameter")}
                  aria-invalid={Boolean(fieldError("averageDiameter"))}
                  aria-describedby={fieldError("averageDiameter") ? "averageDiameter-error" : undefined}
                  className={controlClasses(fieldError("averageDiameter"), "pr-12 metric-value font-normal")}
                />
              </SuffixInput>
            </FormField>

            <FormField id="treeType" label="Tree type / category" error={fieldError("treeType")}>
              <div className="relative">
                <select
                  id="treeType"
                  value={form.treeType}
                  onChange={(e) => updateField("treeType", e.target.value)}
                  onBlur={() => handleBlur("treeType")}
                  aria-invalid={Boolean(fieldError("treeType"))}
                  aria-describedby={fieldError("treeType") ? "treeType-error" : undefined}
                  className={controlClasses(fieldError("treeType"), "pr-10 appearance-none cursor-pointer")}
                >
                  {TREE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {TREE_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" aria-hidden="true" />
              </div>
            </FormField>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            If the species is not known, keep Unknown / Mixed. A general estimate is applied and labelled as such.
          </p>
        </fieldset>
      </div>

      {/* Submit */}
      <div className="border-t border-charcoal/10 px-5 py-4 sm:px-6">
        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white lift transition-colors duration-150 hover:bg-primary-light disabled:cursor-not-allowed disabled:bg-primary/70 sm:w-auto"
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              Calculating...
            </>
          ) : (
            "Analyze Impact"
          )}
        </button>
      </div>
    </form>
  );
}

// ─── Sub-components ───

function Legend({ title, hint }: { title: string; hint?: string }) {
  return (
    <legend className="mb-4 w-full">
      <span className="block font-body text-base font-semibold text-charcoal">{title}</span>
      {hint && <span className="mt-0.5 block text-sm text-charcoal/75">{hint}</span>}
    </legend>
  );
}

function SuffixInput({ suffix, children }: { suffix: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-charcoal/70" aria-hidden="true">
        {suffix}
      </span>
    </div>
  );
}

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}

function FormField({ id, label, required, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-charcoal">
        {label}
        {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Helpers ───

/**
 * Blank (or whitespace-only) numeric fields become undefined so the schema
 * reports them as missing (PRD §18). Number("") and Number(" ") are 0, which
 * would otherwise let an empty age pass silently.
 */
function parseNumberField(value: string): number | undefined {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : Number(trimmed);
}

function parseFormToInput(form: FormState) {
  return {
    state: form.state,
    district: form.district,
    areaType: form.areaType || "urban",
    treeCount: parseNumberField(form.treeCount),
    averageAge: parseNumberField(form.averageAge),
    averageDiameter: parseNumberField(form.averageDiameter),
    treeType: form.treeType || "unknown_mixed",
  };
}

function controlClasses(error?: string, extra = "") {
  return `w-full rounded-md border bg-white px-3 py-2.5 text-sm text-charcoal transition-colors duration-150 placeholder:text-charcoal/45
    focus:outline-none focus:ring-2
    ${error
      ? "border-danger focus:ring-danger/30"
      : "border-charcoal/25 hover:border-charcoal/40 focus:border-secondary focus:ring-secondary/30"
    } ${extra}`;
}
