/**
 * Fixed-window rate limiter and client key extraction (architecture.md §8).
 */

import { describe, expect, it } from "vitest";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit per window, then reports Retry-After", () => {
    const limiter = createRateLimiter(2, 60_000);
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("a", 1_000).allowed).toBe(true);
    const third = limiter.check("a", 15_500);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBe(45);
    // Other keys have their own window.
    expect(limiter.check("b", 15_500).allowed).toBe(true);
  });

  it("starts a new window once the old one expires", () => {
    const limiter = createRateLimiter(1, 60_000);
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("a", 59_999).allowed).toBe(false);
    expect(limiter.check("a", 60_000).allowed).toBe(true);
  });

  it("removes expired windows", () => {
    const limiter = createRateLimiter(1, 60_000);
    for (let i = 0; i < 5; i++) limiter.check(`k${i}`, i);
    expect(limiter.size()).toBe(5);
    limiter.check("later", 120_000);
    expect(limiter.size()).toBe(1);
  });

  it("expires a window that pruning missed after a backwards clock step", () => {
    const limiter = createRateLimiter(1, 60_000);
    // "front" is inserted first with a later resetAt, then the clock steps back.
    expect(limiter.check("front", 50_000).allowed).toBe(true);
    expect(limiter.check("a", 0).allowed).toBe(true);
    // At 60 s "a" has expired but sits behind the still-live "front" entry.
    expect(limiter.check("a", 60_000).allowed).toBe(true);
    expect(limiter.check("a", 60_001).allowed).toBe(false);
  });

  it("caps tracked keys under a flood of distinct live keys", () => {
    const limiter = createRateLimiter(1, 60_000, 100);
    for (let i = 0; i < 1_000; i++) limiter.check(`spoofed-${i}`, i);
    expect(limiter.size()).toBe(100);
    // The newest keys are kept, so they are still limited.
    expect(limiter.check("spoofed-999", 1_000).allowed).toBe(false);
  });
});

describe("clientKey", () => {
  const req = (headers: Record<string, string>) =>
    new Request("http://localhost/api/explain", { headers });

  it("prefers the first X-Forwarded-For entry", () => {
    expect(clientKey(req({ "x-forwarded-for": " 1.2.3.4 , 5.6.7.8", "x-real-ip": "9.9.9.9" }))).toBe(
      "1.2.3.4",
    );
  });

  it("falls back to X-Real-IP, then a shared bucket", () => {
    expect(clientKey(req({ "x-real-ip": " 9.9.9.9 " }))).toBe("9.9.9.9");
    expect(clientKey(req({}))).toBe("unknown");
  });
});
