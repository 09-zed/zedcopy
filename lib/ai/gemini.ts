import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { serverEnv, assertConfigured } from "@/lib/env";
import { AI_MODELS } from "@/lib/ai/models";
import type { AIMessage, GenerateTextResult } from "@/lib/ai/types";

let _client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (_client) return _client;
  const config = { apiKey: serverEnv.GEMINI_API_KEY };
  assertConfigured(config, "Gemini");
  _client = new GoogleGenerativeAI(config.apiKey);
  return _client;
}

export async function generateWithGemini(
  messages: AIMessage[],
  options?: { temperature?: number; maxTokens?: number },
): Promise<GenerateTextResult> {
  const model = getClient().getGenerativeModel({
    model: AI_MODELS.gemini,
    systemInstruction: messages.find((m) => m.role === "system")?.content,
  });

  const conversation = messages.filter((m) => m.role !== "system");
  const history = conversation.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: m.content }],
  }));
  const last = conversation.at(-1)?.content ?? "";

  const chat = model.startChat({
    history,
    generationConfig: {
      temperature: options?.temperature ?? 0.7,
      maxOutputTokens: options?.maxTokens ?? 2000,
    },
  });

  const result = await chat.sendMessage(last);
  const usage = result.response.usageMetadata;

  return {
    text: result.response.text(),
    provider: "GEMINI",
    model: AI_MODELS.gemini,
    inputTokens: usage?.promptTokenCount ?? null,
    outputTokens: usage?.candidatesTokenCount ?? null,
  };
}
