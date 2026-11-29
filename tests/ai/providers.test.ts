/**
 * Provider selection and HTTP providers (fetch is mocked; no network).
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { getProvider } from "@/lib/ai/provider";
import { MockProvider } from "@/lib/ai/mock-provider";
import {
  DEFAULT_WATSONX_MODEL,
  GraniteProvider,
  IAM_TOKEN_URL,
  WATSONX_API_VERSION,
  WatsonxProvider,
} from "@/lib/ai/granite-provider";

const reply = (content: string) => ({ choices: [{ message: { role: "assistant", content } }] });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getProvider", () => {
  it("defaults to mock when AI_PROVIDER is unset or empty", () => {
    expect(getProvider({}).name).toBe("mock");
    expect(getProvider({ AI_PROVIDER: "" }).name).toBe("mock");
    expect(getProvider({ AI_PROVIDER: "mock" })).toBeInstanceOf(MockProvider);
  });

  it("selects granite and watsonx", () => {
    expect(getProvider({ AI_PROVIDER: "granite" })).toBeInstanceOf(GraniteProvider);
    expect(getProvider({ AI_PROVIDER: "WatsonX" })).toBeInstanceOf(WatsonxProvider);
  });

  it("throws on an unknown provider", () => {
    expect(() => getProvider({ AI_PROVIDER: "openai" })).toThrow(/Unknown AI_PROVIDER/);
  });
});

describe("WatsonxProvider", () => {
  const env = {
    AI_API_KEY: "secret-key",
    AI_ENDPOINT: "https://us-south.ml.cloud.ibm.com/",
    AI_PROJECT_ID: "proj-123",
  };

  it("exchanges the API key for an IAM token and calls text/chat", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ access_token: "iam-token" }))
      .mockResolvedValueOnce(json(reply('{"ok":true}')));
    vi.stubGlobal("fetch", fetchMock);

    const out = await new WatsonxProvider(env).generate("SYS", { a: 1 });
    expect(out).toBe('{"ok":true}');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [iamUrl, iamInit] = fetchMock.mock.calls[0];
    expect(iamUrl).toBe(IAM_TOKEN_URL);
    expect(iamInit.method).toBe("POST");
    expect(iamInit.headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
    const form = new URLSearchParams(iamInit.body);
    expect(form.get("grant_type")).toBe("urn:ibm:params:oauth:grant-type:apikey");
    expect(form.get("apikey")).toBe("secret-key");

    const [chatUrl, chatInit] = fetchMock.mock.calls[1];
    expect(chatUrl).toBe(
      `https://us-south.ml.cloud.ibm.com/ml/v1/text/chat?version=${WATSONX_API_VERSION}`,
    );
    expect(chatInit.headers.Authorization).toBe("Bearer iam-token");
    expect(chatInit.signal).toBeInstanceOf(AbortSignal);
    const body = JSON.parse(chatInit.body);
    expect(body.model_id).toBe(DEFAULT_WATSONX_MODEL);
    expect(body.project_id).toBe("proj-123");
    expect(body.messages).toEqual([
      { role: "system", content: "SYS" },
      { role: "user", content: '{"a":1}' },
    ]);
    expect(body.temperature).toBeLessThanOrEqual(0.3);
    expect(body.max_completion_tokens).toBeGreaterThan(0);
  });

  it("uses AI_MODEL_ID when set", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ access_token: "t" }))
      .mockResolvedValueOnce(json(reply("x")));
    vi.stubGlobal("fetch", fetchMock);
    await new WatsonxProvider({ ...env, AI_MODEL_ID: "ibm/granite-custom" }).generate("S", {});
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).model_id).toBe("ibm/granite-custom");
  });

  it.each(["AI_API_KEY", "AI_ENDPOINT", "AI_PROJECT_ID"])(
    "throws without calling fetch when %s is missing",
    async (key) => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      await expect(
        new WatsonxProvider({ ...env, [key]: "" }).generate("S", {}),
      ).rejects.toThrow(key);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("throws on HTTP errors without leaking the key", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json({ error: "no" }, 401)));
    const err = await new WatsonxProvider(env).generate("S", {}).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toMatch(/401/);
    expect((err as Error).message).not.toContain("secret-key");
  });
});

describe("GraniteProvider", () => {
  it("POSTs to an OpenAI-compatible /chat/completions endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(json(reply("hello")));
    vi.stubGlobal("fetch", fetchMock);

    const out = await new GraniteProvider({
      AI_ENDPOINT: "http://localhost:11434/v1/",
      AI_API_KEY: "k",
      AI_MODEL_ID: "granite3.3:8b",
    }).generate("SYS", { b: 2 });

    expect(out).toBe("hello");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:11434/v1/chat/completions");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer k");
    expect(init.headers["Content-Type"]).toBe("application/json");
    const body = JSON.parse(init.body);
    expect(body.model).toBe("granite3.3:8b");
    expect(body.messages[0]).toEqual({ role: "system", content: "SYS" });
    expect(body.messages[1]).toEqual({ role: "user", content: '{"b":2}' });
  });

  it("omits Authorization when no key is set", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(json(reply("x")));
    vi.stubGlobal("fetch", fetchMock);
    await new GraniteProvider({ AI_ENDPOINT: "http://h/v1" }).generate("S", {});
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("throws when AI_ENDPOINT is missing", async () => {
    await expect(new GraniteProvider({}).generate("S", {})).rejects.toThrow("AI_ENDPOINT");
  });

  it("throws when the response has no content", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json({ choices: [] })));
    await expect(
      new GraniteProvider({ AI_ENDPOINT: "http://h/v1" }).generate("S", {}),
    ).rejects.toThrow(/content/);
  });
});
