/**
 * API Route: /api/analyze
 * Architecture.md §3: deterministic calculation endpoint.
 *
 * Receives input, validates it with the shared Zod schema, calls the
 * calculation engine and returns an AnalysisResult as JSON.
 * No AI dependency. Same input always yields same output.
 */

import { treeInputSchema } from "@/lib/validation/input-schema";
import { analyzeScenario } from "@/lib/calculations";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = treeInputSchema.safeParse(body);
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

  return Response.json(analyzeScenario(parsed.data));
}
