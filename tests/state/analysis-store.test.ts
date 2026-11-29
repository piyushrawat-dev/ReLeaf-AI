/**
 * Analysis store: sessionStorage persistence, shape validation and the
 * deduplicated /api/explain request (architecture.md §3, §7).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analyzeScenario } from "@/lib/calculations";
import {
  EXPLAIN_CLIENT_TIMEOUT_MS,
  EXPLAIN_UNREACHABLE_MESSAGE,
  STORAGE_KEY,
  __resetAnalysisStoreForTests,
  clearAnalysis,
  clearExplanation,
  getAnalysis,
  requestExplanation,
  setAnalysis,
  subscribe,
} from "@/lib/state/analysis-store";
import type { AIExplanationResult } from "@/lib/types";
import { SCENARIO_2 } from "../fixtures";

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

let store: MemoryStorage;

beforeEach(() => {
  store = new MemoryStorage();
  vi.stubGlobal("window", { sessionStorage: store });
  __resetAnalysisStoreForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const result = analyzeScenario(SCENARIO_2);

const okExplanation: AIExplanationResult = {
  success: true,
  explanation: null,
  source: "mock",
};

function jsonResponse(body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
}

describe("analysis store", () => {
  it("persists to sessionStorage and reads it back after a reload", () => {
    setAnalysis(result);
    expect(store.getItem(STORAGE_KEY)).toContain('"initialPlantingRequirement":625');

    __resetAnalysisStoreForTests(); // simulates a page reload
    expect(getAnalysis()?.result.restoration.initialPlantingRequirement).toBe(625);
  });

  it("returns a stable snapshot reference between changes", () => {
    setAnalysis(result);
    expect(getAnalysis()).toBe(getAnalysis());
  });

  it("discards corrupt JSON and shape mismatches", () => {
    store.setItem(STORAGE_KEY, "{not json");
    expect(getAnalysis()).toBeNull();
    expect(store.getItem(STORAGE_KEY)).toBeNull();

    __resetAnalysisStoreForTests();
    store.setItem(STORAGE_KEY, JSON.stringify({ id: 1, result: { input: {} } }));
    expect(getAnalysis()).toBeNull();
  });

  it("returns null without a browser", () => {
    vi.unstubAllGlobals();
    __resetAnalysisStoreForTests();
    expect(getAnalysis()).toBeNull();
  });

  it("notifies subscribers and clears", () => {
    const listener = vi.fn();
    subscribe(listener);
    setAnalysis(result);
    clearAnalysis();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(getAnalysis()).toBeNull();
    expect(store.getItem(STORAGE_KEY)).toBeNull();
  });

  it("drops the old explanation when a new analysis is saved", async () => {
    setAnalysis(result);
    requestExplanation(() => jsonResponse(okExplanation));
    await vi.waitFor(() => expect(getAnalysis()?.explanation?.success).toBe(true));

    setAnalysis(result);
    expect(getAnalysis()?.explanation).toBeUndefined();
  });
});

describe("requestExplanation", () => {
  it("posts input, impact and restoration once and stores the response", async () => {
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() =>
      jsonResponse(okExplanation),
    );
    setAnalysis(result);

    // StrictMode-style mount, unmount, remount shares one request.
    const release = requestExplanation(fetchMock as unknown as typeof fetch);
    release();
    requestExplanation(fetchMock as unknown as typeof fetch);

    await vi.waitFor(() => expect(getAnalysis()?.explanation).toEqual(okExplanation));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/explain");
    expect(JSON.parse(init.body as string)).toEqual({
      input: result.input,
      impact: result.impact,
      restoration: result.restoration,
    });
  });

  it("aborts when no screen needs the request anymore", () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const fetchMock = vi.fn((_url: string, init: RequestInit) => {
      signal = init.signal ?? undefined;
      return new Promise<Response>(() => {});
    });
    setAnalysis(result);
    const release = requestExplanation(fetchMock as unknown as typeof fetch);
    release();
    vi.advanceTimersByTime(200);
    expect(signal?.aborted).toBe(true);
  });

  it("gives up after the client timeout and stores the unreachable fallback", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const fetchMock = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          signal = init.signal ?? undefined;
          init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
    );
    setAnalysis(result);
    requestExplanation(fetchMock as unknown as typeof fetch);
    await vi.advanceTimersByTimeAsync(EXPLAIN_CLIENT_TIMEOUT_MS - 1);
    expect(signal?.aborted).toBe(false);
    expect(getAnalysis()?.explanation).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    expect(signal?.aborted).toBe(true);
    expect(getAnalysis()?.explanation?.error).toBe(EXPLAIN_UNREACHABLE_MESSAGE);
  });

  it("works in browsers without AbortSignal.any or AbortSignal.timeout", async () => {
    // Safari 16.4 to 17.3 lack AbortSignal.any (added in 17.4).
    vi.stubGlobal(
      "AbortSignal",
      Object.assign(function AbortSignalStub() {}, { any: undefined, timeout: undefined }),
    );
    setAnalysis(result);
    expect(() => requestExplanation(() => jsonResponse(okExplanation))).not.toThrow();
    await vi.waitFor(() => expect(getAnalysis()?.explanation).toEqual(okExplanation));
  });

  it("stores the fallback when fetch throws synchronously", async () => {
    setAnalysis(result);
    const throwing = (() => {
      throw new TypeError("boom");
    }) as unknown as typeof fetch;
    expect(() => requestExplanation(throwing)).not.toThrow();
    await vi.waitFor(() =>
      expect(getAnalysis()?.explanation?.error).toBe(EXPLAIN_UNREACHABLE_MESSAGE),
    );
  });

  it("stores a fallback result when the endpoint is unreachable, and can retry", async () => {
    setAnalysis(result);
    requestExplanation(() => Promise.reject(new TypeError("network")));
    await vi.waitFor(() => expect(getAnalysis()?.explanation?.success).toBe(false));
    expect(getAnalysis()?.explanation?.source).toBe("fallback");

    const id = getAnalysis()!.id;
    clearExplanation(id);
    expect(getAnalysis()?.explanation).toBeUndefined();
  });

  it("does nothing when an explanation already exists", async () => {
    setAnalysis(result);
    requestExplanation(() => jsonResponse(okExplanation));
    await vi.waitFor(() => expect(getAnalysis()?.explanation).toBeDefined());

    const fetchMock = vi.fn(() => jsonResponse(okExplanation));
    requestExplanation(fetchMock as unknown as typeof fetch);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
