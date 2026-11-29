/**
 * Fixed-window, in-memory rate limiter for API routes: architecture.md §8.
 *
 * Basic protection for /api/explain, which can trigger paid LLM calls. State
 * lives in the server process, so the limit applies per instance and resets
 * on restart. A public deployment with several instances needs a shared
 * limiter (for example at the edge or in a key-value store) instead.
 */

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the current window resets (for Retry-After). */
  retryAfterSeconds: number;
}

/** Entries kept before expired windows are pruned, bounding memory use. */
const PRUNE_THRESHOLD = 1000;

export function createRateLimiter(limit: number, windowMs: number) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  function prune(now: number) {
    for (const [key, entry] of windows) {
      if (entry.resetAt <= now) windows.delete(key);
    }
  }

  return {
    check(key: string, now: number = Date.now()): RateLimitResult {
      if (windows.size >= PRUNE_THRESHOLD) prune(now);

      let entry = windows.get(key);
      if (!entry || entry.resetAt <= now) {
        entry = { count: 0, resetAt: now + windowMs };
        windows.set(key, entry);
      }
      entry.count += 1;
      return {
        allowed: entry.count <= limit,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    },
    reset() {
      windows.clear();
    },
  };
}

/**
 * Client key from proxy headers. The first X-Forwarded-For entry is set by
 * the hosting proxy; requests with no header share one "unknown" bucket.
 */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** /api/explain requests allowed per client IP per minute. */
export const EXPLAIN_RATE_LIMIT = 10;

/** Shown by the Explanation screen when /api/explain returns 429. */
export const RATE_LIMIT_MESSAGE =
  "Too many AI explanation requests. Please wait a minute and try again. Your calculated results are complete and unaffected.";

/** Shared limiter for /api/explain (one per server process). */
export const explainRateLimiter = createRateLimiter(EXPLAIN_RATE_LIMIT, 60_000);
