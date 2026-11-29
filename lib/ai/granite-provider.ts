/**
 * IBM Granite providers: architecture.md §6.3, §8.
 *
 * The only file in the codebase that makes vendor HTTP calls.
 *
 * - WatsonxProvider (AI_PROVIDER=watsonx): IBM watsonx.ai text chat API.
 *   API reference: https://cloud.ibm.com/apidocs/watsonx-ai (POST /ml/v1/text/chat,
 *   body { model_id, project_id | space_id, messages, max_completion_tokens,
 *   temperature, response_format }, response choices[0].message.content).
 *   Auth: IBM Cloud IAM token exchange,
 *   https://cloud.ibm.com/docs/account?topic=account-iamtoken_from_apikey
 * - GraniteProvider (AI_PROVIDER=granite): any OpenAI-compatible
 *   chat-completions endpoint serving a Granite model (for example Ollama or
 *   a hosted gateway).
 *
 * Errors are thrown with descriptive messages and are caught by
 * lib/ai/explain.ts, which returns the static fallback. The API key is never
 * logged or included in an error message.
 */

import type { AIProvider } from "./provider";

type Env = Record<string, string | undefined>;

/**
 * Per-request timeout. Worst case for watsonx is one IAM exchange plus two
 * chat attempts (the token is cached for the retry): 3 x 15 s = 45 s, which
 * stays under the route's maxDuration of 60 s.
 */
export const REQUEST_TIMEOUT_MS = 15_000;
export const IAM_TOKEN_URL = "https://iam.cloud.ibm.com/identity/token";
export const WATSONX_API_VERSION = "2025-02-11";
export const DEFAULT_WATSONX_MODEL = "ibm/granite-3-3-8b-instruct";
export const DEFAULT_GRANITE_MODEL = "granite3.3:8b";

const MAX_COMPLETION_TOKENS = 1200;
const TEMPERATURE = 0.2;

function required(env: Env, key: string, provider: string): string {
  const value = env[key]?.trim();
  if (!value) throw new Error(`${key} is required when AI_PROVIDER=${provider}.`);
  return value;
}

/**
 * IAM tokens are reused until this long before they expire (IBM issues
 * tokens valid for about an hour, reported in `expires_in` seconds).
 */
export const IAM_TOKEN_REFRESH_MARGIN_MS = 5 * 60_000;

/** Module-level IAM token cache, keyed by API key, shared across requests. */
const iamTokenCache = new Map<string, { token: string; expiresAt: number }>();

/** Test helper: clears the IAM token cache. */
export function __resetIamTokenCacheForTests() {
  iamTokenCache.clear();
}

const trimSlash = (url: string) => url.replace(/\/+$/, "");

function messages(systemPrompt: string, userPayload: object) {
  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: JSON.stringify(userPayload) },
  ];
}

async function postJson(url: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`AI request failed with HTTP ${res.status}.`);
  return res.json();
}

function contentOf(data: unknown): string {
  const content = (data as { choices?: { message?: { content?: unknown } }[] })
    ?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new Error("AI response did not contain message content.");
  }
  return content;
}

export class WatsonxProvider implements AIProvider {
  readonly name = "watsonx" as const;
  constructor(private readonly env: Env = process.env) {}

  /**
   * Returns a cached IAM bearer token, or exchanges the IBM Cloud API key for
   * a new one. A token without `expires_in` is used once and not cached.
   */
  private async iamToken(apiKey: string): Promise<string> {
    const cached = iamTokenCache.get(apiKey);
    if (cached && cached.expiresAt > Date.now()) return cached.token;
    iamTokenCache.delete(apiKey);

    const res = await fetch(IAM_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        grant_type: "urn:ibm:params:oauth:grant-type:apikey",
        apikey: apiKey,
      }).toString(),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`IBM Cloud IAM token request failed with HTTP ${res.status}.`);
    const data = (await res.json()) as { access_token?: unknown; expires_in?: unknown };
    if (typeof data.access_token !== "string" || !data.access_token) {
      throw new Error("IBM Cloud IAM response did not contain an access token.");
    }
    if (typeof data.expires_in === "number" && Number.isFinite(data.expires_in)) {
      const expiresAt = Date.now() + data.expires_in * 1000 - IAM_TOKEN_REFRESH_MARGIN_MS;
      if (expiresAt > Date.now()) {
        iamTokenCache.set(apiKey, { token: data.access_token, expiresAt });
      }
    }
    return data.access_token;
  }

  async generate(systemPrompt: string, userPayload: object): Promise<string> {
    const apiKey = required(this.env, "AI_API_KEY", "watsonx");
    const endpoint = trimSlash(required(this.env, "AI_ENDPOINT", "watsonx"));
    const projectId = required(this.env, "AI_PROJECT_ID", "watsonx");
    const modelId = this.env.AI_MODEL_ID?.trim() || DEFAULT_WATSONX_MODEL;

    const token = await this.iamToken(apiKey);
    let data: unknown;
    try {
      data = await postJson(
        `${endpoint}/ml/v1/text/chat?version=${WATSONX_API_VERSION}`,
        { Authorization: `Bearer ${token}` },
        {
          model_id: modelId,
          project_id: projectId,
          messages: messages(systemPrompt, userPayload),
          max_completion_tokens: MAX_COMPLETION_TOKENS,
          temperature: TEMPERATURE,
          response_format: { type: "json_object" },
        },
      );
    } catch (err) {
      // A failed chat call may mean a revoked or expired token: drop it so
      // the next request exchanges the key again.
      iamTokenCache.delete(apiKey);
      throw err;
    }
    return contentOf(data);
  }
}

export class GraniteProvider implements AIProvider {
  readonly name = "granite" as const;
  constructor(private readonly env: Env = process.env) {}

  async generate(systemPrompt: string, userPayload: object): Promise<string> {
    const endpoint = trimSlash(required(this.env, "AI_ENDPOINT", "granite"));
    const apiKey = this.env.AI_API_KEY?.trim();
    const modelId = this.env.AI_MODEL_ID?.trim() || DEFAULT_GRANITE_MODEL;

    const data = await postJson(
      `${endpoint}/chat/completions`,
      apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
      {
        model: modelId,
        messages: messages(systemPrompt, userPayload),
        max_tokens: MAX_COMPLETION_TOKENS,
        temperature: TEMPERATURE,
        response_format: { type: "json_object" },
      },
    );
    return contentOf(data);
  }
}
