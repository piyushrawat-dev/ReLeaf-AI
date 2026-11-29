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

/** Default hard cap on tracked client keys. */
export const DEFAULT_MAX_KEYS = 10_000;

/**
 * Every window has the same length and a key is re-inserted whenever its
 * window restarts, so the Map's insertion order is also resetAt order. That
 * keeps both steps below O(1) amortized per request:
 * - expired windows are removed from the front until the first live one;
 * - past maxKeys live entries, the oldest is evicted (that client's count
 *   restarts, which favours availability over strictness under a key flood).
 * The ordering only holds while Date.now() never goes backwards, so check()
 * also expires a stale entry on access instead of relying on pruning alone.
 */
export function createRateLimiter(
  limit: number,
  windowMs: number,
  maxKeys: number = DEFAULT_MAX_KEYS,
) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  function pruneExpired(now: number) {
    for (const [key, entry] of windows) {
      if (entry.resetAt > now) break;
      windows.delete(key);
    }
  }

  return {
    check(key: string, now: number = Date.now()): RateLimitResult {
      pruneExpired(now);

      let entry = windows.get(key);
      if (entry && entry.resetAt <= now) {
        // Expired but not pruned: only possible if the clock stepped back and
        // a newer entry sits in front. Drop it so the key restarts fresh.
        windows.delete(key);
        entry = undefined;
      }
      if (!entry) {
        while (windows.size >= maxKeys) {
          const oldest = windows.keys().next().value;
          if (oldest === undefined) break;
          windows.delete(oldest);
        }
        entry = { count: 0, resetAt: now + windowMs };
        windows.set(key, entry);
      }
      entry.count += 1;
      return {
        allowed: entry.count <= limit,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    },
    /** Number of tracked client keys (for tests and diagnostics). */
    size() {
      return windows.size;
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
