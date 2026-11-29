/**
 * Input Validation Schema — shared between client and API
 * Maps to PRD FR-01 validation rules
 * 
 * Per architecture.md §4: single Zod schema shared by client-side 
 * form validation and server-side API validation to eliminate drift.
 */

import { z } from "zod";

/** Valid tree type categories */
export const TREE_TYPES = [
  "tropical_hardwood",
  "tropical_softwood",
  "temperate_hardwood",
  "temperate_softwood",
  "mangrove",
  "unknown_mixed",
] as const;

/** Human-readable labels for tree types */
export const TREE_TYPE_LABELS: Record<typeof TREE_TYPES[number], string> = {
  tropical_hardwood: "Tropical Hardwood",
  tropical_softwood: "Tropical Softwood",
  temperate_hardwood: "Temperate Hardwood",
  temperate_softwood: "Temperate Softwood",
  mangrove: "Mangrove",
  unknown_mixed: "Unknown / Mixed",
};

/** Valid area types from design.md Screen 1 */
export const AREA_TYPES = ["urban", "rural", "mixed"] as const;

export const AREA_TYPE_LABELS: Record<typeof AREA_TYPES[number], string> = {
  urban: "Urban",
  rural: "Rural",
  mixed: "Mixed",
};

/**
 * Zod schema for tree removal input — FR-01 validation rules
 * 
 * - Tree count must be a positive number
 * - Age must be non-negative
 * - Diameter must be positive
 * - Required location fields must not be empty
 * - Numeric inputs have reasonable bounds
 */
/** PRD §18 copy for missing tree characteristics (age, diameter). */
export const MISSING_TREE_INFO_MESSAGE =
  "Additional tree information is required for a more meaningful estimate.";

/** PRD §18 copy for an invalid tree count. */
export const INVALID_TREE_COUNT_MESSAGE = "Please enter a positive number of trees.";

/** True for values a form or client sends when a numeric field is left blank. */
function isMissing(input: unknown): boolean {
  return (
    input === undefined ||
    input === null ||
    (typeof input === "string" && input.trim() === "") ||
    (typeof input === "number" && Number.isNaN(input))
  );
}

/** Type-error message: PRD §18 copy when missing, field-specific copy otherwise. */
function numberError(missingMessage: string, invalidMessage: string) {
  return (issue: { input?: unknown }) =>
    isMissing(issue.input) ? missingMessage : invalidMessage;
}

/**
 * Maximum length of the free-text location fields. These strings reach the
 * AI prompt, so the cap bounds prompt size and cost.
 */
export const MAX_LOCATION_LENGTH = 100;

export const treeInputSchema = z.object({
  state: z
    .string()
    .trim()
    .min(1, "Please select a state.")
    .max(MAX_LOCATION_LENGTH, `State must be at most ${MAX_LOCATION_LENGTH} characters.`),

  district: z
    .string()
    .trim()
    .min(1, "Please enter a district or location.")
    .max(MAX_LOCATION_LENGTH, `District must be at most ${MAX_LOCATION_LENGTH} characters.`),

  areaType: z
    .enum(AREA_TYPES, {
      message: "Please select an area type.",
    }),

  treeCount: z
    .number({
      error: numberError(INVALID_TREE_COUNT_MESSAGE, "Please enter a valid number of trees."),
    })
    .int("Please enter a whole number of trees.")
    .positive(INVALID_TREE_COUNT_MESSAGE)
    .max(100000, "This is a very large number of trees. Please verify your entry."),

  averageAge: z
    .number({
      error: numberError(MISSING_TREE_INFO_MESSAGE, "Please enter a valid tree age."),
    })
    .nonnegative("Age must be zero or greater.")
    .max(500, "This is an unusually high age. Please verify your entry."),

  averageDiameter: z
    .number({
      error: numberError(MISSING_TREE_INFO_MESSAGE, "Please enter a valid trunk diameter."),
    })
    .positive("Diameter must be a positive number.")
    .max(500, "This is an unusually large diameter. Please verify your entry."),

  treeType: z
    .enum(TREE_TYPES, {
      message: "Please select a tree type.",
    }),
});

/** Inferred type from the schema */
export type TreeInputSchema = z.infer<typeof treeInputSchema>;
