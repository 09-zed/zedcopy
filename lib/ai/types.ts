import type { AIProvider } from "@prisma/client";

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GenerateTextParams {
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
  /** Force un provider précis ; sinon le routeur choisit selon le type de tâche. */
  provider?: AIProvider;
}

export interface GenerateTextResult {
  text: string;
  provider: AIProvider;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
}
