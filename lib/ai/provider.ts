/**
 * AI Provider Interface: architecture.md §6.3, §8.
 *
 * Consumers depend only on AIProvider, so swapping the model vendor is a
 * configuration change (AI_PROVIDER) and never touches route handlers.
 *
 * Deviation from architecture.md §6.3: generate() returns the raw model text
 * instead of an AIExplanationResult. JSON extraction, schema validation, the
 * single retry and the fallback live once in lib/ai/explain.ts, so every
 * provider gets identical validation and providers stay thin HTTP adapters.
 */

import { MockProvider } from "./mock-provider";
import { GraniteProvider, WatsonxProvider } from "./granite-provider";

export type ProviderName = "mock" | "granite" | "watsonx";

export interface AIProvider {
  readonly name: ProviderName;
  /** Returns the raw text produced by the model. */
  generate(systemPrompt: string, userPayload: object): Promise<string>;
}

export const PROVIDER_NAMES: readonly ProviderName[] = ["mock", "granite", "watsonx"];

type Env = Record<string, string | undefined>;

/**
 * Selects a provider from AI_PROVIDER. Unset or empty means "mock".
 * An unknown value throws; callers catch it and return the fallback, so a
 * typo in configuration is visible instead of silently serving mock text.
 * Missing credentials are reported later, when generate() is called.
 */
export function getProvider(env: Env = process.env): AIProvider {
  const name = (env.AI_PROVIDER ?? "").trim().toLowerCase() || "mock";
  switch (name) {
    case "mock":
      return new MockProvider();
    case "granite":
      return new GraniteProvider(env);
    case "watsonx":
      return new WatsonxProvider(env);
    default:
      throw new Error(
        `Unknown AI_PROVIDER "${name}". Expected one of: ${PROVIDER_NAMES.join(", ")}.`,
      );
  }
}
