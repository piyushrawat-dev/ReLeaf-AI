/**
 * AI explanation pipeline: architecture.md §3, §6; PRD §15, §16.
 *
 * provider.generate() -> extract JSON -> validate against PRD §16 schema.
 * Malformed output is retried exactly once with a JSON-only reminder; a
 * second failure, a thrown error or a timeout returns the static fallback.
 * Restoration numbers are always overwritten with the deterministic engine
 * values: the LLM is never the source of truth for numbers (PRD §16).
 */

import type { AIExplanation, AIExplanationResult, AnalysisResult } from "@/lib/types";
import type { AIProvider } from "./provider";
import { aiExplanationSchema } from "./schema";
import { RETRY_REMINDER, SYSTEM_PROMPT, buildUserPayload } from "./prompt";
import { buildFallback } from "./fallback";

/** Pulls a JSON object out of model text (code fences, leading prose). */
export function extractJson(raw: string): unknown {
  let text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) text = fenced[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("No JSON object found in AI output.");
  return JSON.parse(text.slice(start, end + 1));
}

/** Parses and validates raw model text; returns null when malformed. */
export function parseExplanation(raw: string): AIExplanation | null {
  try {
    const parsed = aiExplanationSchema.safeParse(extractJson(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function explainAnalysis(
  result: AnalysisResult,
  provider: AIProvider,
): Promise<AIExplanationResult> {
  const payload = buildUserPayload(result);
  const prompts = [SYSTEM_PROMPT, `${SYSTEM_PROMPT}\n\n${RETRY_REMINDER}`];

  try {
    for (const prompt of prompts) {
      const explanation = parseExplanation(await provider.generate(prompt, payload));
      if (explanation) {
        explanation.restoration_summary = {
          ...explanation.restoration_summary,
          target: result.restoration.restorationTarget,
          survival_assumption: result.restoration.survivalRate,
          initial_planting_requirement: result.restoration.initialPlantingRequirement,
        };
        return { success: true, source: provider.name, explanation };
      }
    }
    return buildFallback(`${provider.name} returned malformed output twice`);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return buildFallback(`${provider.name} failed: ${message}`);
  }
}
