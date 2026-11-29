/**
 * Amazon Bedrock provider: architecture.md §6.3, §8.
 *
 * The only file in the codebase that calls a model vendor. Uses the Bedrock
 * Runtime Converse API through @aws-sdk/client-bedrock-runtime, so any
 * Converse-capable model works (Amazon Nova, Anthropic Claude, Meta Llama,
 * Mistral and others) by changing AI_MODEL_ID.
 * API reference: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html
 *
 * Configuration (AI_PROVIDER=bedrock):
 * - AWS_REGION (or AWS_DEFAULT_REGION): required.
 * - AI_MODEL_ID: optional model ID, inference profile ID or ARN.
 *   Defaults to DEFAULT_BEDROCK_MODEL.
 * - Credentials come from the default AWS credential provider chain
 *   (environment variables, shared config/profile, or an attached IAM role).
 *   This file never reads, logs or returns credentials. The caller needs the
 *   bedrock:InvokeModel permission on the model (and inference profile) ARN.
 *
 * Errors are thrown with descriptive messages and are caught by
 * lib/ai/explain.ts, which returns the static fallback.
 */

import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import type { AIProvider } from "./provider";

type Env = Record<string, string | undefined>;

/** Minimal client surface used here, so tests can inject a fake client. */
export interface BedrockClientLike {
  send(command: ConverseCommand, options?: { abortSignal?: AbortSignal }): Promise<unknown>;
}

/**
 * Per-request timeout. The client is created with maxAttempts 1, so the
 * worst case is two Converse attempts (explain.ts retries once):
 * 2 x 15 s = 30 s, which stays under the route's maxDuration of 60 s.
 */
export const REQUEST_TIMEOUT_MS = 15_000;
export const DEFAULT_BEDROCK_MODEL = "amazon.nova-lite-v1:0";

const MAX_TOKENS = 1200;
const TEMPERATURE = 0.2;

/** Module-level client cache, one client per region, shared across requests. */
const clientCache = new Map<string, BedrockRuntimeClient>();

/** Test helper: clears the client cache. */
export function __resetBedrockClientCacheForTests() {
  clientCache.clear();
}

/** Returns the cached client for a region, creating it on first use. */
export function bedrockClientFor(region: string): BedrockRuntimeClient {
  let client = clientCache.get(region);
  if (!client) {
    // maxAttempts 1 disables SDK internal retries; explain.ts owns the retry.
    client = new BedrockRuntimeClient({ region, maxAttempts: 1 });
    clientCache.set(region, client);
  }
  return client;
}

function describeError(err: unknown): string {
  const name = err instanceof Error ? err.name : "unknown error";
  const status = (err as { $metadata?: { httpStatusCode?: unknown } } | null)?.$metadata
    ?.httpStatusCode;
  return typeof status === "number"
    ? `Bedrock request failed: ${name} (HTTP ${status}).`
    : `Bedrock request failed: ${name}.`;
}

function textOf(response: unknown): string {
  const content = (response as { output?: { message?: { content?: unknown } } } | null)?.output
    ?.message?.content;
  const text = Array.isArray(content)
    ? content
        .map((block) => (typeof block?.text === "string" ? block.text : ""))
        .join("")
    : "";
  if (text.trim() === "") throw new Error("AI response did not contain message content.");
  return text;
}

export class BedrockProvider implements AIProvider {
  readonly name = "bedrock" as const;
  constructor(
    private readonly env: Env = process.env,
    private readonly client?: BedrockClientLike,
  ) {}

  async generate(systemPrompt: string, userPayload: object): Promise<string> {
    const region = this.env.AWS_REGION?.trim() || this.env.AWS_DEFAULT_REGION?.trim();
    if (!region) throw new Error("AWS_REGION is required when AI_PROVIDER=bedrock.");
    const modelId = this.env.AI_MODEL_ID?.trim() || DEFAULT_BEDROCK_MODEL;

    const command = new ConverseCommand({
      modelId,
      system: [{ text: systemPrompt }],
      messages: [{ role: "user", content: [{ text: JSON.stringify(userPayload) }] }],
      inferenceConfig: { maxTokens: MAX_TOKENS, temperature: TEMPERATURE },
    });

    let response: unknown;
    try {
      response = await (this.client ?? bedrockClientFor(region)).send(command, {
        abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      throw new Error(describeError(err));
    }
    return textOf(response);
  }
}
