/**
 * AI layer public surface: architecture.md §6.
 * Route handlers import from here only.
 */

export { getProvider, PROVIDER_NAMES } from "./provider";
export type { AIProvider, ProviderName } from "./provider";
export { explainAnalysis, extractJson, parseExplanation } from "./explain";
export { buildFallback, FALLBACK_MESSAGE, FALLBACK_RESULT } from "./fallback";
export { SYSTEM_PROMPT, PRD_SYSTEM_PROMPT, RETRY_REMINDER, buildUserPayload } from "./prompt";
export { aiExplanationSchema } from "./schema";
