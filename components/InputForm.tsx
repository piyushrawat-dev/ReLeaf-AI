/**
 * InputForm: Screen 1 form component
 * design.md §4 Screen 1, §5: controlled form, client-side validation matching FR-01
 *
 * Fields: State*, District*, Area Type, Tree Count*, Age*, Diameter*, Tree Type
 * (* = required per FR-01)
 *
 * UI redesign: two grouped section cards ("Location", "Tree information")
 * with icon headers, a segmented radio control for area type, unit suffixes
 * inside the inputs, a required-fields progress meter, and animated inline
 * validation messages. Validation still uses the shared Zod schema in
 * lib/validation/input-schema.ts and its exact error strings.
 *
 * Showcase redesign: glass section cards that glow while a field inside
 * them has focus, leading icon adornments, a "Fill example scenario"
 * button that pre-fills the PRD demo scenario without submitting, and an
 * `onValuesChange` callback that feeds the live Scenario preview on
 * /analyze (the preview never calculates anything).
 *
 * Inline validation on blur, not just on submit.
 * "Unknown / Mixed" tree type must not block submission.
 */

"use client";

import { useState, useCallback, useId, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { TreesIcon, MapPin, Leaf, AlertCircle, Building2, Wheat, Blend, ChevronDown, Map as MapIcon, Hourglass, Ruler, TreeDeciduous, Wand2 } from "lucide-react";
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

const REQUIRED_FIELDS: (keyof FormState)[] = ["state", "district", "treeCount", "averageAge", "averageDiameter"];

const AREA_ICONS = {
  urban: Building2,
  rural: Wheat,
  mixed: Blend,
} as const;

export function InputForm({ onSubmit, isLoading = false, onValuesChange }: InputFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_VALUES);
  const [filledNotice, setFilledNotice] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const prefersReducedMotion = useReducedMotion();
  const areaLabelId = useId();
  const areaButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const updateField = useCallback((field: keyof FormState, value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    onValuesChange?.(next);
    setFilledNotice("");
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }, [errors, form, onValuesChange]);

  // Pre-fills the PRD demo scenario. It never submits: the user reviews the
  // values and presses "Analyze Impact" as usual.
  const fillExample = useCallback(() => {
    setForm(DEMO_FORM_VALUES);
    setErrors({});
    setTouched({});
    onValuesChange?.(DEMO_FORM_VALUES);
    setFilledNotice("Example scenario filled in. Review the values, then press Analyze Impact.");
  }, [onValuesChange]);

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
  const filledCount = REQUIRED_FIELDS.filter((f) => form[f].trim() !== "").length;
  const progress = filledCount / REQUIRED_FIELDS.length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* ── Demo helper + required-field progress ── */}
      <div className="flex flex-col gap-3 rounded-2xl border border-secondary/25 bg-mist/70 p-3 sm:flex-row sm:items-center sm:justify-between sm:pl-4">
        <p className="text-sm text-charcoal/75">
          <span className="font-semibold text-primary">Short on time?</span> Load the Dehradun demo scenario.
        </p>
        <button
          type="button"
          onClick={fillExample}
          disabled={isLoading}
          className="group inline-flex items-center justify-center gap-2 rounded-xl border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold text-primary shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-glow disabled:opacity-60"
        >
          <Wand2 className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
          Fill example scenario
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{filledNotice}</p>

      <div className="flex items-center gap-3" aria-live="polite">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary/10" aria-hidden="true">
          <motion.div
            className="h-full origin-left rounded-full bg-linear-to-r from-secondary to-primary-light"
            initial={false}
            animate={{ scaleX: progress }}
            transition={prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 24 }}
          />
        </div>
        <span className="shrink-0 text-xs font-medium text-charcoal/65">
          {filledCount} of {REQUIRED_FIELDS.length} required fields
        </span>
      </div>

      {/* ── Location Section ── */}
      <fieldset className={FIELDSET_CLASSES}>
        <SectionLegend icon={<MapPin className="h-4 w-4" />} title="Location" hint="Where are the trees?" />
        <div className="clear-both grid gap-5 sm:grid-cols-2">
          {/* State */}
          <FormField id="state" label="State" required error={fieldError("state")}>
            <div className="relative">
              <LeadingIcon icon={MapIcon} />
              <select
                id="state"
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
                onBlur={() => handleBlur("state")}
                aria-invalid={Boolean(fieldError("state"))}
                aria-describedby={fieldError("state") ? "state-error" : undefined}
                className={controlClasses(fieldError("state"), "pl-10 pr-10 appearance-none cursor-pointer")}
              >
                <option value="">Select a state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" aria-hidden="true" />
            </div>
          </FormField>

          {/* District */}
          <FormField id="district" label="District / Location" required error={fieldError("district")}>
            <div className="relative">
            <LeadingIcon icon={MapPin} />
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
              className={controlClasses(fieldError("district"), "pl-10")}
            />
            </div>
          </FormField>

          {/* Area Type: segmented radio control (design.md Screen 1 wireframe) */}
          <div className="sm:col-span-2">
            <span id={areaLabelId} className="mb-1.5 block text-sm font-medium text-charcoal/80">
              Area Type
            </span>
            <div
              role="radiogroup"
              aria-labelledby={areaLabelId}
              className="grid grid-cols-3 gap-1 rounded-xl border border-earth/15 bg-sand/60 p-1"
            >
              {AREA_TYPES.map((type, index) => {
                const selected = form.areaType === type;
                const Icon = AREA_ICONS[type];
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
                    className={`relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-medium transition-colors ${
                      selected ? "text-white" : "text-charcoal/65 hover:text-primary"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="area-type-pill"
                        className="absolute inset-0 rounded-lg bg-primary shadow-soft"
                        transition={prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative h-4 w-4" aria-hidden="true" />
                    <span className="relative">{AREA_TYPE_LABELS[type]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </fieldset>

      {/* ── Tree Information Section ── */}
      <fieldset className={FIELDSET_CLASSES}>
        <SectionLegend icon={<TreesIcon className="h-4 w-4" />} title="Tree information" hint="Averages are fine" />
        <div className="clear-both grid gap-5 sm:grid-cols-2">
          {/* Number of trees */}
          <FormField id="treeCount" label="Number of Trees" required error={fieldError("treeCount")}>
            <SuffixInput suffix="trees" icon={TreesIcon}>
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
                className={controlClasses(fieldError("treeCount"), "pl-10 pr-16 metric-value font-normal")}
              />
            </SuffixInput>
          </FormField>

          {/* Average tree age */}
          <FormField id="averageAge" label="Average Tree Age" required error={fieldError("averageAge")}>
            <SuffixInput suffix="years" icon={Hourglass}>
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
                className={controlClasses(fieldError("averageAge"), "pl-10 pr-16 metric-value font-normal")}
              />
            </SuffixInput>
          </FormField>

          {/* Average trunk diameter */}
          <FormField id="averageDiameter" label="Average Trunk Diameter (DBH)" required error={fieldError("averageDiameter")}>
            <SuffixInput suffix="cm" icon={Ruler}>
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
                className={controlClasses(fieldError("averageDiameter"), "pl-10 pr-12 metric-value font-normal")}
              />
            </SuffixInput>
          </FormField>

          {/* Tree type/category */}
          <FormField id="treeType" label="Tree Type / Category" error={fieldError("treeType")}>
            <div className="relative">
              <LeadingIcon icon={TreeDeciduous} />
              <select
                id="treeType"
                value={form.treeType}
                onChange={(e) => updateField("treeType", e.target.value)}
                onBlur={() => handleBlur("treeType")}
                aria-invalid={Boolean(fieldError("treeType"))}
                aria-describedby={fieldError("treeType") ? "treeType-error" : undefined}
                className={controlClasses(fieldError("treeType"), "pl-10 pr-10 appearance-none cursor-pointer")}
              >
                {TREE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TREE_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" aria-hidden="true" />
            </div>
          </FormField>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-charcoal/65">
          Not sure of the species? Keep <span className="font-medium text-charcoal/70">Unknown / Mixed</span>.
          A general estimate is applied and clearly labelled.
        </p>
      </fieldset>

      {/* ── Submit Button ── */}
      <motion.button
        type="submit"
        disabled={isLoading}
        aria-busy={isLoading}
        whileHover={isLoading || prefersReducedMotion ? undefined : { y: -2 }}
        whileTap={isLoading || prefersReducedMotion ? undefined : { scale: 0.98 }}
        className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-4 text-base font-semibold transition-colors ${
          isLoading
            ? "cursor-not-allowed bg-primary/60 text-white/80"
            : "bg-primary text-white shadow-soft hover:bg-primary-light hover:shadow-lift"
        }`}
      >
        {/* Sheen */}
        {!isLoading && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/15 opacity-0 transition-all duration-700 group-hover:left-full group-hover:opacity-100"
          />
        )}
        {isLoading ? (
          <>
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
            Analyzing...
          </>
        ) : (
          <>
            <Leaf className="h-5 w-5 transition-transform group-hover:rotate-12" aria-hidden="true" />
            Analyze Impact
          </>
        )}
      </motion.button>
    </form>
  );
}

// ─── Sub-components ───

function SectionLegend({ icon, title, hint }: { icon: React.ReactNode; title: string; hint: string }) {
  return (
    <legend className="float-left mb-5 w-full">
      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mist text-primary" aria-hidden="true">
            {icon}
          </span>
          <span className="font-heading text-lg font-semibold text-primary">{title}</span>
        </span>
        <span className="text-xs text-charcoal/65">{hint}</span>
      </span>
    </legend>
  );
}

const FIELDSET_CLASSES =
  "glass-light rounded-2xl p-5 shadow-soft transition-[box-shadow,border-color] duration-300 focus-within:border-secondary/60 focus-within:shadow-glow sm:p-6";

type IconType = React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;

/** Decorative icon inside the left edge of a control; turns green on focus. */
function LeadingIcon({ icon: Icon }: { icon: IconType }) {
  return (
    <span className="pointer-events-none absolute left-3.5 top-1/2 z-[1] -translate-y-1/2 text-charcoal/40 transition-colors duration-200 [:focus-within>&]:text-primary-light" aria-hidden="true">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

function SuffixInput({ suffix, icon, children }: { suffix: string; icon?: IconType; children: React.ReactNode }) {
  return (
    <div className="relative">
      {icon && <LeadingIcon icon={icon} />}
      {children}
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-charcoal/65" aria-hidden="true">
        {suffix}
      </span>
    </div>
  );
}

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  suffix?: string;
  error?: string;
  children: React.ReactNode;
}

function FormField({ id, label, required, suffix, error, children }: FormFieldProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-charcoal/80"
      >
        {label}
        {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
        {required && <span className="sr-only"> (required)</span>}
        {suffix && (
          <span className="ml-1 font-normal text-charcoal/65">({suffix})</span>
        )}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key={error}
            id={`${id}-error`}
            role="alert"
            className="flex items-center gap-1.5 overflow-hidden text-xs text-danger"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0, marginTop: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", marginTop: 6, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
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
  return `w-full rounded-xl border bg-bg/60 px-4 py-3 text-sm text-charcoal transition-all placeholder:text-charcoal/35
    focus:bg-white focus:outline-none focus:ring-4
    ${error
      ? "border-danger/60 focus:border-danger focus:ring-danger/15"
      : "border-earth/20 hover:border-earth/40 focus:border-secondary focus:ring-secondary/20"
    } ${extra}`;
}
