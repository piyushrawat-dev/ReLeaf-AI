/**
 * AI output schema: PRD §16 (AI Output Schema), architecture.md §6.
 *
 * Every AI response is parsed and validated against this schema before it is
 * returned to the client. Anything that does not match is treated as a
 * malformed response (retried once, then replaced by the static fallback).
 */

import { z } from "zod";
import type { AIExplanation } from "@/lib/types";

const text = z.string().trim().min(1);
const textList = z.array(text);

export const aiExplanationSchema = z.object({
  impact_summary: z.object({
    headline: text,
    explanation: text,
    key_impacts: textList.min(1),
  }),
  restoration_summary: z.object({
    target: z.number().finite().nonnegative(),
    survival_assumption: z.number().finite().nonnegative(),
    initial_planting_requirement: z.number().finite().nonnegative(),
    horizon: text,
  }),
  recommendations: textList.min(1),
  assumptions: textList,
  limitations: textList.min(1),
});

export type AIExplanationSchema = z.infer<typeof aiExplanationSchema>;

// Compile-time check that the schema and the shared AIExplanation type agree.
type Assert<T extends true> = T;
export type SchemaMatchesType = Assert<
  AIExplanationSchema extends AIExplanation
    ? AIExplanation extends AIExplanationSchema
      ? true
      : false
    : false
>;
