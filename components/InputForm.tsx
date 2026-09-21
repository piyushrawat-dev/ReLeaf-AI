/**
 * InputForm — Screen 1 form component
 * design.md §4 Screen 1, §5: Controlled form, client-side validation matching FR-01
 * 
 * Fields: State*, District*, Area Type, Tree Count*, Age*, Diameter*, Tree Type
 * (* = required per FR-01)
 * 
 * Inline validation on blur, not just on submit.
 * "Unknown / Mixed" tree type must not block submission.
 * "Analyze Impact" button disabled until required fields are valid.
 */

"use client";

import { useState, useCallback } from "react";
import { TreesIcon, MapPin, Ruler, Calendar, Leaf } from "lucide-react";
import { treeInputSchema, TREE_TYPES, TREE_TYPE_LABELS, AREA_TYPES, AREA_TYPE_LABELS } from "@/lib/validation/input-schema";
import { INDIAN_STATES } from "@/lib/data/indian-states";
import type { TreeInput } from "@/lib/types";

interface InputFormProps {
  /** Called when form is submitted with valid data */
  onSubmit?: (data: TreeInput) => void;
  /** Whether the form is currently submitting */
  isLoading?: boolean;
}

/** Form field state (string values for controlled inputs) */
interface FormState {
  state: string;
  district: string;
  areaType: string;
  treeCount: string;
  averageAge: string;
  averageDiameter: string;
  treeType: string;
}

const INITIAL_STATE: FormState = {
  state: "",
  district: "",
  areaType: "urban",
  treeCount: "",
  averageAge: "",
  averageDiameter: "",
  treeType: "unknown_mixed",
};

export function InputForm({ onSubmit, isLoading = false }: InputFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});

  const updateField = useCallback((field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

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

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* ── Location Section ── */}
      <fieldset>
        <legend className="flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider mb-4">
          <MapPin className="w-4 h-4" />
          Location
        </legend>
        <div className="space-y-4">
          {/* State */}
          <FormField
            id="state"
            label="State"
            required
            error={touched.state ? errors.state : undefined}
          >
            <select
              id="state"
              value={form.state}
              onChange={(e) => updateField("state", e.target.value)}
              onBlur={() => handleBlur("state")}
              className={selectClasses(touched.state ? errors.state : undefined)}
            >
              <option value="">Select a state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </FormField>

          {/* District */}
          <FormField
            id="district"
            label="District / Location"
            required
            error={touched.district ? errors.district : undefined}
          >
            <input
              id="district"
              type="text"
              placeholder="e.g. Dehradun"
              value={form.district}
              onChange={(e) => updateField("district", e.target.value)}
              onBlur={() => handleBlur("district")}
              className={inputClasses(touched.district ? errors.district : undefined)}
            />
          </FormField>

          {/* Area Type — from design.md Screen 1 wireframe */}
          <FormField
            id="areaType"
            label="Area Type"
          >
            <div className="flex gap-2">
              {AREA_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateField("areaType", type)}
                  className={`
                    flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all border
                    ${form.areaType === type
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-charcoal/60 border-earth/20 hover:border-primary/30 hover:text-primary"
                    }
                  `}
                >
                  {AREA_TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          </FormField>
        </div>
      </fieldset>

      {/* ── Tree Information Section ── */}
      <fieldset>
        <legend className="flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider mb-4">
          <TreesIcon className="w-4 h-4" />
          Tree Information
        </legend>
        <div className="space-y-4">
          {/* Number of trees */}
          <FormField
            id="treeCount"
            label="Number of Trees"
            required
            error={touched.treeCount ? errors.treeCount : undefined}
          >
            <input
              id="treeCount"
              type="number"
              placeholder="e.g. 500"
              min={1}
              value={form.treeCount}
              onChange={(e) => updateField("treeCount", e.target.value)}
              onBlur={() => handleBlur("treeCount")}
              className={inputClasses(touched.treeCount ? errors.treeCount : undefined)}
            />
          </FormField>

          {/* Average tree age */}
          <FormField
            id="averageAge"
            label="Average Tree Age"
            required
            suffix="years"
            error={touched.averageAge ? errors.averageAge : undefined}
          >
            <input
              id="averageAge"
              type="number"
              placeholder="e.g. 25"
              min={0}
              value={form.averageAge}
              onChange={(e) => updateField("averageAge", e.target.value)}
              onBlur={() => handleBlur("averageAge")}
              className={inputClasses(touched.averageAge ? errors.averageAge : undefined)}
            />
          </FormField>

          {/* Average trunk diameter */}
          <FormField
            id="averageDiameter"
            label="Average Trunk Diameter (DBH)"
            required
            suffix="cm"
            error={touched.averageDiameter ? errors.averageDiameter : undefined}
          >
            <input
              id="averageDiameter"
              type="number"
              placeholder="e.g. 35"
              min={1}
              value={form.averageDiameter}
              onChange={(e) => updateField("averageDiameter", e.target.value)}
              onBlur={() => handleBlur("averageDiameter")}
              className={inputClasses(touched.averageDiameter ? errors.averageDiameter : undefined)}
            />
          </FormField>

          {/* Tree type/category */}
          <FormField
            id="treeType"
            label="Tree Type / Category"
            error={touched.treeType ? errors.treeType : undefined}
          >
            <select
              id="treeType"
              value={form.treeType}
              onChange={(e) => updateField("treeType", e.target.value)}
              onBlur={() => handleBlur("treeType")}
              className={selectClasses(touched.treeType ? errors.treeType : undefined)}
            >
              {TREE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {TREE_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      </fieldset>

      {/* ── Submit Button ── */}
      <button
        type="submit"
        disabled={isLoading}
        className={`
          w-full py-3.5 px-6 rounded-xl text-base font-semibold transition-all
          flex items-center justify-center gap-2
          ${isLoading
            ? "bg-primary/50 text-white/70 cursor-not-allowed"
            : "bg-primary text-white hover:bg-primary-light active:scale-[0.98] shadow-sm hover:shadow-md"
          }
        `}
      >
        {isLoading ? (
          <>
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Leaf className="w-5 h-5" />
            Analyze Impact
          </>
        )}
      </button>
    </form>
  );
}

// ─── Sub-components ───

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  suffix?: string;
  error?: string;
  children: React.ReactNode;
}

function FormField({ id, label, required, suffix, error, children }: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-charcoal/80 mb-1.5"
      >
        {label}
        {required && <span className="text-danger ml-0.5">*</span>}
        {suffix && (
          <span className="text-charcoal/40 font-normal ml-1">({suffix})</span>
        )}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-danger flex items-center gap-1" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Helpers ───

function parseFormToInput(form: FormState) {
  return {
    state: form.state,
    district: form.district,
    areaType: form.areaType || "urban",
    treeCount: form.treeCount ? Number(form.treeCount) : undefined,
    averageAge: form.averageAge ? Number(form.averageAge) : undefined,
    averageDiameter: form.averageDiameter ? Number(form.averageDiameter) : undefined,
    treeType: form.treeType || "unknown_mixed",
  };
}

function inputClasses(error?: string) {
  return `
    w-full px-4 py-2.5 rounded-lg border text-sm transition-colors
    bg-white text-charcoal placeholder:text-charcoal/30
    focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary
    ${error
      ? "border-danger/50 focus:ring-danger/30 focus:border-danger"
      : "border-earth/20 hover:border-earth/40"
    }
  `;
}

function selectClasses(error?: string) {
  return `
    w-full px-4 py-2.5 rounded-lg border text-sm transition-colors appearance-none
    bg-white text-charcoal cursor-pointer
    focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary
    bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2322262B%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')]
    bg-no-repeat bg-[right_0.75rem_center] bg-[length:1rem]
    ${error
      ? "border-danger/50 focus:ring-danger/30 focus:border-danger"
      : "border-earth/20 hover:border-earth/40"
    }
  `;
}
