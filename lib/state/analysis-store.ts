/**
 * Analysis store: keeps the latest analysis across screens in the browser.
 * architecture.md §3 (one-way data flow), §7 and §11 (no database, no auth).
 *
 * /analyze writes the AnalysisResult returned by POST /api/analyze; /impact,
 * /restoration and /explanation read it. The value lives in memory and in
 * sessionStorage, so it survives a reload but not a closed tab. Reads are
 * validated and anything that does not look like a stored analysis is
 * discarded.
 *
 * useAnalysis() is built on useSyncExternalStore with a server snapshot of
 * null, so server HTML and the first client render match (no hydration
 * mismatch). `ready` tells the caller whether the browser value has been read.
 *
 * requestExplanation() calls POST /api/explain at most once per analysis at a
 * time. Callers acquire/release interest; the request is aborted only when no
 * caller is left after a short grace period, so a React StrictMode remount
 * reuses the in-flight request instead of firing a second one.
 */

import { useSyncExternalStore } from "react";
import type { AIExplanationResult, AnalysisResult } from "@/lib/types";

export const STORAGE_KEY = "releaf:analysis:v1";

export interface StoredAnalysis {
  /** Identifies one analysis run (ms timestamp when it was saved) */
  id: number;
  result: AnalysisResult;
  /** Response of POST /api/explain for this result, once received */
  explanation?: AIExplanationResult;
}

/** Shown when /api/explain cannot be reached at all (network error, 5xx, timeout). */
export const EXPLAIN_UNREACHABLE_MESSAGE =
  "The AI explanation could not be reached. Your calculated results are complete and unaffected.";

/**
 * Client deadline for POST /api/explain. Longer than the server worst case
 * (about 30 s for Bedrock) and shorter than the route's maxDuration of 60 s. On timeout
 * the request is treated as unreachable and the fallback panel is shown.
 */
export const EXPLAIN_CLIENT_TIMEOUT_MS = 55_000;

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: StoredAnalysis | null = null;
let loaded = false;

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    // Access can throw when storage is disabled (privacy modes).
    return null;
  }
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Shallow shape check: enough to reject stale or foreign data. */
export function isStoredAnalysis(value: unknown): value is StoredAnalysis {
  if (!isObject(value) || typeof value.id !== "number") return false;
  const r = value.result;
  if (!isObject(r)) return false;
  if (!isObject(r.input) || typeof r.input.treeCount !== "number") return false;
  if (!isObject(r.impact) || !isObject(r.impact.co2e) || !isObject(r.impact.sequestration)) return false;
  if (!isObject(r.impact.canopy) || !isObject(r.impact.method)) return false;
  if (!isObject(r.restoration) || typeof r.restoration.initialPlantingRequirement !== "number") return false;
  if (!isObject(r.considerations) || !Array.isArray(r.considerations.items)) return false;
  if (!Array.isArray(r.warnings) || !Array.isArray(r.stages)) return false;
  if (value.explanation !== undefined) {
    const e = value.explanation;
    if (!isObject(e) || typeof e.success !== "boolean") return false;
  }
  return true;
}

function readStorage(): StoredAnalysis | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isStoredAnalysis(parsed)) return parsed;
  } catch {
    // Corrupt JSON falls through to removal.
  }
  try {
    s.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures; the in-memory value still works.
  }
  return null;
}

function writeStorage(value: StoredAnalysis | null) {
  const s = storage();
  if (!s) return;
  try {
    if (value) s.setItem(STORAGE_KEY, JSON.stringify(value));
    else s.removeItem(STORAGE_KEY);
  } catch {
    // Quota or privacy errors: keep the in-memory value only.
  }
}

function emit() {
  for (const l of listeners) l();
}

/** Current stored analysis, or null. Stable reference between changes. */
export function getAnalysis(): StoredAnalysis | null {
  if (!loaded) {
    cache = readStorage();
    loaded = true;
  }
  return cache;
}

/** Saves a new analysis result and drops any explanation of an older one. */
export function setAnalysis(result: AnalysisResult): StoredAnalysis {
  abortInflight();
  const id = Math.max(Date.now(), (cache?.id ?? 0) + 1);
  cache = { id, result };
  loaded = true;
  writeStorage(cache);
  emit();
  return cache;
}

/** Attaches an explanation to the analysis it was requested for. */
export function setExplanation(id: number, explanation: AIExplanationResult) {
  const current = getAnalysis();
  if (!current || current.id !== id) return;
  cache = { ...current, explanation };
  writeStorage(cache);
  emit();
}

/** Removes the explanation so it can be requested again (retry). */
export function clearExplanation(id: number) {
  const current = getAnalysis();
  if (!current || current.id !== id || !current.explanation) return;
  cache = { id: current.id, result: current.result };
  writeStorage(cache);
  emit();
}

export function clearAnalysis() {
  abortInflight();
  cache = null;
  loaded = true;
  writeStorage(null);
  emit();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getServerSnapshot = () => null;
const subscribeNothing = () => () => {};

/**
 * React hook: the stored analysis (null when none) and whether the browser
 * value has been read yet. `ready` is false on the server and during
 * hydration, so screens can avoid flashing an empty state.
 */
export function useAnalysis(): { data: StoredAnalysis | null; ready: boolean } {
  const data = useSyncExternalStore(subscribe, getAnalysis, getServerSnapshot);
  const ready = useSyncExternalStore(subscribeNothing, () => true, () => false);
  return { data, ready };
}

// ---------------------------------------------------------------------------
// Explanation request (POST /api/explain), deduplicated per analysis id
// ---------------------------------------------------------------------------

interface Inflight {
  id: number;
  controller: AbortController;
  users: number;
  abortTimer?: ReturnType<typeof setTimeout>;
  /** Client deadline timer (EXPLAIN_CLIENT_TIMEOUT_MS). */
  deadlineTimer?: ReturnType<typeof setTimeout>;
  /** True when the deadline, not a caller, aborted the request. */
  timedOut: boolean;
}

let inflight: Inflight | null = null;

function abortInflight() {
  if (!inflight) return;
  clearTimeout(inflight.abortTimer);
  clearTimeout(inflight.deadlineTimer);
  inflight.controller.abort();
  inflight = null;
}

/**
 * Starts (or joins) the explanation request for the current analysis when it
 * has no explanation yet. Returns a release function for effect cleanup.
 * The numeric screens never call this, so they never wait on the AI.
 */
export function requestExplanation(fetchImpl: typeof fetch = fetch): () => void {
  const current = getAnalysis();
  if (!current || current.explanation) return () => {};

  if (inflight && inflight.id !== current.id) abortInflight();

  if (!inflight) {
    const controller = new AbortController();
    const entry: Inflight = { id: current.id, controller, users: 0, timedOut: false };
    inflight = entry;
    const { input, impact, restoration } = current.result;

    // A plain timer instead of AbortSignal.any/AbortSignal.timeout, which
    // are missing on Safari before 17.4 (Next 16 targets Safari 16.4).
    entry.deadlineTimer = setTimeout(() => {
      entry.timedOut = true;
      controller.abort();
    }, EXPLAIN_CLIENT_TIMEOUT_MS);

    // A synchronous throw from fetchImpl also ends in the fallback.
    let request: Promise<Response>;
    try {
      request = fetchImpl("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, impact, restoration }),
        signal: controller.signal,
      });
    } catch (error) {
      request = Promise.reject(error);
    }

    request
      .then(async (res) => {
        const body: unknown = await res.json().catch(() => null);
        if (isObject(body) && typeof body.success === "boolean") {
          return body as unknown as AIExplanationResult;
        }
        return unreachable();
      })
      .catch((): AIExplanationResult => unreachable())
      .then((result) => {
        clearTimeout(entry.deadlineTimer);
        // Aborted by a caller (no screen left, new analysis): drop the result.
        // Aborted by the deadline: store the unreachable fallback.
        if (controller.signal.aborted && !entry.timedOut) return;
        if (inflight === entry) inflight = null;
        setExplanation(entry.id, result);
      });
  }

  const entry = inflight;
  entry.users += 1;
  clearTimeout(entry.abortTimer);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    entry.users -= 1;
    if (entry.users > 0 || inflight !== entry) return;
    // Grace period lets a StrictMode remount re-join before aborting.
    entry.abortTimer = setTimeout(() => {
      if (inflight === entry && entry.users === 0) abortInflight();
    }, 100);
  };
}

function unreachable(): AIExplanationResult {
  return {
    success: false,
    explanation: null,
    error: EXPLAIN_UNREACHABLE_MESSAGE,
    source: "fallback",
  };
}

/** Test helper: resets module state between tests. */
export function __resetAnalysisStoreForTests() {
  abortInflight();
  cache = null;
  loaded = false;
  listeners.clear();
}
