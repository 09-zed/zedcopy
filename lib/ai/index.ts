import "server-only";
import type { AIGenerationKind, AIProvider } from "@prisma/client";

import { generateWithOpenAI } from "@/lib/ai/openai";
import { generateWithAnthropic } from "@/lib/ai/anthropic";
import { generateWithGemini } from "@/lib/ai/gemini";
import type { AIMessage, GenerateTextResult } from "@/lib/ai/types";

export type { AIMessage, GenerateTextResult } from "@/lib/ai/types";

/**
 * Provider par défaut pour chaque type de génération, choisi selon les
 * forces observées de chaque modèle plutôt qu'arbitrairement :
 * - Anthropic : rédaction longue, cohérence de ton (fiches produit, landing, audits).
 * - OpenAI : formats structurés courts, brainstorming créatif (hooks, angles, ads).
 * - Gemini : multimodal (à activer quand l'analyse d'images/vidéos publicitaires
 *   sera implémentée pour l'Ad Spy).
 *
 * Reste substituable par appelant via `params.provider`.
 */
const DEFAULT_PROVIDER_BY_KIND: Record<AIGenerationKind, AIProvider> = {
  PRODUCT_SHEET: "ANTHROPIC",
  LANDING_PAGE: "ANTHROPIC",
  COPYWRITING: "OPENAI",
  MARKETING_ANGLES: "OPENAI",
  HOOKS: "OPENAI",
  UGC_SCRIPT: "ANTHROPIC",
  LOGO: "OPENAI",
  BANNER: "OPENAI",
  AD_CREATIVE: "OPENAI",
  SEO_AUDIT: "ANTHROPIC",
  STORE_AUDIT: "ANTHROPIC",
  UX_SUGGESTIONS: "ANTHROPIC",
  CRO_OPTIMIZATION: "ANTHROPIC",
  AB_TEST: "OPENAI",
  BUNDLE_SUGGESTION: "OPENAI",
  COMPETITIVE_ANALYSIS: "ANTHROPIC",
  CHAT: "ANTHROPIC",
};

async function dispatch(
  provider: AIProvider,
  messages: AIMessage[],
  options?: { temperature?: number; maxTokens?: number },
): Promise<GenerateTextResult> {
  switch (provider) {
    case "OPENAI":
      return generateWithOpenAI(messages, options);
    case "ANTHROPIC":
      return generateWithAnthropic(messages, options);
    case "GEMINI":
      return generateWithGemini(messages, options);
  }
}

/**
 * Point d'entrée unique pour toute génération IA côté serveur.
 * Ne persiste PAS le résultat en base : les services appelants restent
 * responsables d'enregistrer l'`AIGeneration` et de débiter les crédits
 * (opération qui doit rester atomique avec la logique métier propre à
 * chaque fonctionnalité).
 */
export async function generateText(
  kind: AIGenerationKind,
  messages: AIMessage[],
  options?: { temperature?: number; maxTokens?: number; provider?: AIProvider },
): Promise<GenerateTextResult> {
  const provider = options?.provider ?? DEFAULT_PROVIDER_BY_KIND[kind];
  return dispatch(provider, messages, options);
}
