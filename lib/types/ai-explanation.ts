/**
 * AI explanation types — maps to PRD §16 (AI Output Schema)
 * These are the structured outputs from the AI layer
 */

export interface AIImpactSummary {
  headline: string;
  explanation: string;
  key_impacts: string[];
}

export interface AIRestorationSummary {
  target: number;
  survival_assumption: number;
  initial_planting_requirement: number;
  horizon: string;
}

/** Complete AI explanation response — PRD §16 schema */
export interface AIExplanation {
  impact_summary: AIImpactSummary;
  restoration_summary: AIRestorationSummary;
  recommendations: string[];
  assumptions: string[];
  limitations: string[];
}

/** Where an explanation came from; "fallback" means the static fallback */
export type AIExplanationSource = "mock" | "granite" | "watsonx" | "fallback";

/** Wrapper for AI response with status metadata */
export interface AIExplanationResult {
  success: boolean;
  explanation: AIExplanation | null;
  error?: string;
  /** Provider that produced the explanation, or "fallback" */
  source?: AIExplanationSource;
}
