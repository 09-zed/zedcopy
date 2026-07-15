import "server-only";
import OpenAI from "openai";

import { serverEnv, assertConfigured } from "@/lib/env";
import { AI_MODELS } from "@/lib/ai/models";
import type { AIMessage, GenerateTextResult } from "@/lib/ai/types";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (_client) return _client;
  assertConfigured({ apiKey: serverEnv.OPENAI_API_KEY }, "OpenAI");
  _client = new OpenAI({ apiKey: serverEnv.OPENAI_API_KEY });
  return _client;
}

export async function generateWithOpenAI(
  messages: AIMessage[],
  options?: { temperature?: number; maxTokens?: number },
): Promise<GenerateTextResult> {
  const client = getClient();
  const model = AI_MODELS.openai;

  const response = await client.chat.completions.create({
    model,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2000,
  });

  return {
    text: response.choices[0]?.message?.content ?? "",
    provider: "OPENAI",
    model,
    inputTokens: response.usage?.prompt_tokens ?? null,
    outputTokens: response.usage?.completion_tokens ?? null,
  };
}
