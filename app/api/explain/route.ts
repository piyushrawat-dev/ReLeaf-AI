/**
 * API Route: /api/explain
 * architecture.md §3, §6: AI explanation endpoint.
 *
 * Body: { input: TreeInput, impact?, restoration? }. The input is validated
 * with the shared Zod schema and the numbers are recomputed server-side with
 * analyzeScenario; any client-sent impact or restoration is ignored, so the
 * explanation always describes the deterministic results.
 *
 * Invalid bodies return 400. For a valid body the response is always 200
 * with an AIExplanationResult (success, or the static fallback), so the
 * client can render gracefully. One-way data flow: this endpoint never
 * writes to or influences /api/analyze output.
 *
 * Valid requests are rate limited per client IP (EXPLAIN_RATE_LIMIT per
 * minute, in memory per server instance). Over the limit the route returns
 * 429 with a fallback-shaped body, so the client shows a fallback panel.
 */

import { treeInputSchema } from "@/lib/validation/input-schema";
import { analyzeScenario } from "@/lib/calculations";
import { buildFallback, explainAnalysis, getProvider } from "@/lib/ai";
import { RATE_LIMIT_MESSAGE, clientKey, explainRateLimiter } from "@/lib/rate-limit";
import type { AIExplanationResult } from "@/lib/types";

/**
 * Upper bound for the whole request (seconds). The Bedrock worst case is
 * two Converse attempts of 15 s each, about 30 s (see REQUEST_TIMEOUT_MS in
 * lib/ai/bedrock-provider.ts).
 */
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawInput =
    body !== null && typeof body === "object" ? (body as { input?: unknown }).input : undefined;
  if (rawInput === undefined) {
    return Response.json({ error: "Request body must include an input object." }, { status: 400 });
  }

  const parsed = treeInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.map(String).join("."),
      message: issue.message,
    }));
    return Response.json(
      { error: issues[0]?.message ?? "Invalid input.", issues },
      { status: 400 },
    );
  }

  const limit = explainRateLimiter.check(clientKey(request));
  if (!limit.allowed) {
    const body: AIExplanationResult = {
      success: false,
      source: "fallback",
      explanation: null,
      error: RATE_LIMIT_MESSAGE,
    };
    return Response.json(body, {
      status: 429,
      headers: { "Retry-After": String(limit.retryAfterSeconds) },
    });
  }

  const result = analyzeScenario(parsed.data);

  try {
    return Response.json(await explainAnalysis(result, getProvider()));
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return Response.json(buildFallback(message));
  }
}
