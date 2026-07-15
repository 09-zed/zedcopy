import { z } from "zod";

/**
 * Validation typée des variables d'environnement.
 *
 * Toutes les clés sont optionnelles au niveau du schéma : une plateforme
 * multi-fonctionnalités comme celle-ci doit pouvoir démarrer (build, pages
 * marketing, auth) même si certaines intégrations (Stripe, IA, Resend...)
 * ne sont pas encore configurées dans cet environnement. Chaque service
 * vérifie lui-même, au moment de l'utiliser, que ses propres clés sont
 * présentes (voir `assertConfigured` ci-dessous) — on échoue tard et
 * précisément plutôt que tôt et globalement.
 */
const serverSchema = z.object({
  DATABASE_URL: z.string().optional(),
  DIRECT_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  QSTASH_TOKEN: z.string().optional(),
  QSTASH_CURRENT_SIGNING_KEY: z.string().optional(),
  QSTASH_NEXT_SIGNING_KEY: z.string().optional(),
  SHOPIFY_API_KEY: z.string().optional(),
  SHOPIFY_API_SECRET: z.string().optional(),
  CREDENTIALS_ENCRYPTION_KEY: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().optional(),
});

// Références explicites à `process.env.NEXT_PUBLIC_*` (littérales) pour que
// Next.js puisse les remplacer statiquement dans le bundle client.
export const publicEnv = clientSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
});

/** Ne jamais importer côté client : contient des secrets serveur. */
export const serverEnv = serverSchema.parse(process.env);

/**
 * Garde-fou pour les services optionnels : lève une erreur explicite et
 * exploitable au lieu d'un crash silencieux plus loin dans la pile.
 */
export function assertConfigured<T extends Record<string, unknown>>(
  values: T,
  serviceName: string,
): asserts values is { [K in keyof T]: NonNullable<T[K]> } {
  const missing = Object.entries(values)
    .filter(([, v]) => v === undefined || v === null || v === "")
    .map(([k]) => k);

  if (missing.length > 0) {
    throw new Error(
      `${serviceName} n'est pas configuré : variable(s) d'environnement manquante(s) — ${missing.join(", ")}`,
    );
  }
}
