/**
 * Static AI fallback: architecture.md §3, §6 (graceful degradation).
 *
 * Returned whenever the AI layer fails for any reason. It never contains
 * numbers, so it can never contradict or replace the calculated results.
 */

import type { AIExplanationResult } from "@/lib/types";

export const FALLBACK_MESSAGE =
  "The AI explanation is unavailable right now. Your calculated results above are complete and unaffected.";

export const FALLBACK_RESULT: Readonly<AIExplanationResult> = Object.freeze({
  success: false,
  source: "fallback",
  explanation: null,
  error: FALLBACK_MESSAGE,
});

/**
 * Builds the fallback payload. The reason is for server diagnostics only and
 * is not sent to the client.
 */
export function buildFallback(reason?: string): AIExplanationResult {
  if (reason) console.warn(`[ai] explanation fallback: ${reason}`);
  return { ...FALLBACK_RESULT };
}
