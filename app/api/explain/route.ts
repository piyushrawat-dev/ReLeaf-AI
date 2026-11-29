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
 */

import { treeInputSchema } from "@/lib/validation/input-schema";
import { analyzeScenario } from "@/lib/calculations";
import { buildFallback, explainAnalysis, getProvider } from "@/lib/ai";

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

  const result = analyzeScenario(parsed.data);

  try {
    return Response.json(await explainAnalysis(result, getProvider()));
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return Response.json(buildFallback(message));
  }
}
