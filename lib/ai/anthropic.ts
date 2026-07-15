import "server-only";
import Anthropic from "@anthropic-ai/sdk";

import { serverEnv, assertConfigured } from "@/lib/env";
import { AI_MODELS } from "@/lib/ai/models";
import type { AIMessage, GenerateTextResult } from "@/lib/ai/types";

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (_client) return _client;
  assertConfigured({ apiKey: serverEnv.ANTHROPIC_API_KEY }, "Anthropic");
  _client = new Anthropic({ apiKey: serverEnv.ANTHROPIC_API_KEY });
  return _client;
}

export async function generateWithAnthropic(
  messages: AIMessage[],
  options?: { temperature?: number; maxTokens?: number },
): Promise<GenerateTextResult> {
  const client = getClient();
  const model = AI_MODELS.anthropic;

  const system = messages.find((m) => m.role === "system")?.content;
  const conversation = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  const response = await client.messages.create({
    model,
    system,
    messages: conversation,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2000,
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");

  return {
    text,
    provider: "ANTHROPIC",
    model,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  };
}
