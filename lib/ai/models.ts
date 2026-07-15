/**
 * Identifiants de modèles centralisés — un seul endroit à mettre à jour
 * quand un fournisseur sort une nouvelle génération. Surchargeables par
 * variable d'environnement pour basculer sans redéploiement de code.
 */
export const AI_MODELS = {
  openai: process.env.OPENAI_MODEL || "gpt-4.1",
  anthropic: process.env.ANTHROPIC_MODEL || "claude-sonnet-5",
  gemini: process.env.GEMINI_MODEL || "gemini-2.5-flash",
} as const;
