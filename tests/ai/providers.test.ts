/**
 * Provider selection and the Bedrock provider (the client is faked; no network).
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { getProvider } from "@/lib/ai/provider";
import { MockProvider } from "@/lib/ai/mock-provider";
import {
  BedrockProvider,
  DEFAULT_BEDROCK_MODEL,
  __resetBedrockClientCacheForTests,
  bedrockClientFor,
} from "@/lib/ai/bedrock-provider";

const env = { AWS_REGION: "us-east-1" };

const reply = (...texts: string[]) => ({
  output: { message: { role: "assistant", content: texts.map((text) => ({ text })) } },
  stopReason: "end_turn",
});

function fakeClient(...results: unknown[]) {
  const send = vi.fn(async (_command: ConverseCommand, _options?: { abortSignal?: AbortSignal }) => {
    void _command;
    void _options;
    const next = results.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  return { client: { send }, send };
}

afterEach(() => {
  __resetBedrockClientCacheForTests();
});

describe("getProvider", () => {
  it("defaults to mock when AI_PROVIDER is unset or empty", () => {
    expect(getProvider({}).name).toBe("mock");
    expect(getProvider({ AI_PROVIDER: "" }).name).toBe("mock");
    expect(getProvider({ AI_PROVIDER: "mock" })).toBeInstanceOf(MockProvider);
  });

  it("selects bedrock case-insensitively", () => {
    expect(getProvider({ AI_PROVIDER: "bedrock" })).toBeInstanceOf(BedrockProvider);
    expect(getProvider({ AI_PROVIDER: " Bedrock " })).toBeInstanceOf(BedrockProvider);
  });

  it.each(["openai", "watsonx", "granite"])("throws on the unknown provider %s", (name) => {
    expect(() => getProvider({ AI_PROVIDER: name })).toThrow(/Unknown AI_PROVIDER/);
  });
});

describe("BedrockProvider", () => {
  it("sends a Converse request with the default model and returns the text", async () => {
    const { client, send } = fakeClient(reply('{"ok":true}'));
    const out = await new BedrockProvider(env, client).generate("SYS", { a: 1 });
    expect(out).toBe('{"ok":true}');
    expect(send).toHaveBeenCalledTimes(1);

    const [command, options] = send.mock.calls[0];
    expect(command).toBeInstanceOf(ConverseCommand);
    expect(command.input.modelId).toBe(DEFAULT_BEDROCK_MODEL);
    expect(command.input.system).toEqual([{ text: "SYS" }]);
    expect(command.input.messages).toEqual([{ role: "user", content: [{ text: '{"a":1}' }] }]);
    expect(command.input.inferenceConfig?.temperature).toBeLessThanOrEqual(0.3);
    expect(command.input.inferenceConfig?.maxTokens).toBeGreaterThan(0);
    expect(options?.abortSignal).toBeInstanceOf(AbortSignal);
    expect(options?.abortSignal?.aborted).toBe(false);
  });

  it("uses AI_MODEL_ID when set", async () => {
    const { client, send } = fakeClient(reply("x"));
    await new BedrockProvider(
      { ...env, AI_MODEL_ID: "us.anthropic.claude-3-5-haiku-20241022-v1:0" },
      client,
    ).generate("S", {});
    expect(send.mock.calls[0][0].input.modelId).toBe("us.anthropic.claude-3-5-haiku-20241022-v1:0");
  });

  it("accepts AWS_DEFAULT_REGION when AWS_REGION is unset", async () => {
    const { client } = fakeClient(reply("x"));
    await expect(
      new BedrockProvider({ AWS_DEFAULT_REGION: "eu-west-1" }, client).generate("S", {}),
    ).resolves.toBe("x");
  });

  it("throws without calling send when AWS_REGION is missing", async () => {
    const { client, send } = fakeClient(reply("x"));
    await expect(
      new BedrockProvider({ AWS_REGION: "", AWS_DEFAULT_REGION: "" }, client).generate("S", {}),
    ).rejects.toThrow("AWS_REGION is required when AI_PROVIDER=bedrock.");
    expect(send).not.toHaveBeenCalled();
  });

  it("concatenates multiple text blocks", async () => {
    const { client } = fakeClient(reply('{"a":', "1}"));
    await expect(new BedrockProvider(env, client).generate("S", {})).resolves.toBe('{"a":1}');
  });

  it.each([
    ["no content blocks", reply()],
    ["blank text", reply("  ")],
    ["no output", {}],
  ])("throws when the response has %s", async (_label, response) => {
    const { client } = fakeClient(response);
    await expect(new BedrockProvider(env, client).generate("S", {})).rejects.toThrow(/content/);
  });

  it("wraps SDK errors with the error name and HTTP status only", async () => {
    const sdkError = Object.assign(new Error("denied for AKIASECRETKEY"), {
      name: "AccessDeniedException",
      $metadata: { httpStatusCode: 403 },
    });
    const { client } = fakeClient(sdkError);
    const err = await new BedrockProvider(env, client).generate("S", {}).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain("AccessDeniedException");
    expect((err as Error).message).toContain("403");
    expect((err as Error).message).not.toContain("AKIASECRETKEY");
  });

  it("wraps errors without HTTP metadata, such as a timeout abort", async () => {
    const abort = Object.assign(new Error("aborted"), { name: "TimeoutError" });
    const { client } = fakeClient(abort);
    await expect(new BedrockProvider(env, client).generate("S", {})).rejects.toThrow(
      "Bedrock request failed: TimeoutError.",
    );
  });
});

describe("bedrockClientFor", () => {
  it("lazily creates one client per region with SDK retries disabled", async () => {
    const a = bedrockClientFor("us-east-1");
    expect(a).toBeInstanceOf(BedrockRuntimeClient);
    expect(bedrockClientFor("us-east-1")).toBe(a);
    expect(bedrockClientFor("eu-west-1")).not.toBe(a);
    expect(await a.config.region()).toBe("us-east-1");
    expect(await a.config.maxAttempts()).toBe(1);
  });
});
