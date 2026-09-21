/**
 * API Route: /api/explain
 * Architecture.md §3 — AI explanation endpoint
 * 
 * Receives input + calculation results → calls AI provider → returns explanation.
 * Graceful fallback on failure — never blocks numeric results.
 * One-way data flow: /api/explain NEVER writes to or influences /api/analyze output.
 * 
 * Full implementation in Stage 5.
 */

import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Explain endpoint — implemented in Stage 5" },
    { status: 501 }
  );
}
