import type { PlanTier } from "@prisma/client";

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  monthlyPriceEur: number;
  stripePriceId: string | null;
  monthlyCredits: number;
  trackedCompetitors: number;
  seats: number;
  highlight?: boolean;
  features: string[];
}

/**
 * Grille tarifaire. Les `stripePriceId` sont lus depuis l'env à l'usage
 * (voir `getStripePriceId`) : cette table ne porte que la présentation et
 * les quotas, jamais de secrets.
 */
export const PLANS: PlanDefinition[] = [
  {
    tier: "FREE",
    name: "Essai gratuit",
    monthlyPriceEur: 0,
    stripePriceId: null,
    monthlyCredits: 50,
    trackedCompetitors: 1,
    seats: 1,
    features: [
      "1 analyse de boutique complète",
      "50 crédits IA / mois",
      "1 concurrent surveillé",
      "Recherche de produits (accès limité)",
    ],
  },
  {
    tier: "STARTER",
    name: "Starter",
    monthlyPriceEur: 29,
    stripePriceId: "STRIPE_PRICE_STARTER",
    monthlyCredits: 500,
    trackedCompetitors: 5,
    seats: 1,
    features: [
      "Analyses de boutiques illimitées",
      "500 crédits IA / mois",
      "5 concurrents surveillés",
      "Générateur de fiches produits",
      "Copywriting IA",
    ],
  },
  {
    tier: "GROWTH",
    name: "Growth",
    monthlyPriceEur: 79,
    stripePriceId: "STRIPE_PRICE_GROWTH",
    monthlyCredits: 2000,
    trackedCompetitors: 20,
    seats: 3,
    highlight: true,
    features: [
      "Tout Starter, plus :",
      "2000 crédits IA / mois",
      "20 concurrents surveillés",
      "Ad Spy (Meta, TikTok, Pinterest)",
      "Landing pages IA illimitées",
      "Import Shopify (OAuth)",
    ],
  },
  {
    tier: "SCALE",
    name: "Scale",
    monthlyPriceEur: 199,
    stripePriceId: "STRIPE_PRICE_SCALE",
    monthlyCredits: 6000,
    trackedCompetitors: 75,
    seats: 5,
    features: [
      "Tout Growth, plus :",
      "6000 crédits IA / mois",
      "75 concurrents surveillés",
      "Audit de boutique automatisé",
      "Support prioritaire",
    ],
  },
  {
    tier: "AGENCY",
    name: "Agence",
    monthlyPriceEur: 499,
    stripePriceId: "STRIPE_PRICE_AGENCY",
    monthlyCredits: 20000,
    trackedCompetitors: 300,
    seats: 15,
    features: [
      "Tout Scale, plus :",
      "20000 crédits IA / mois",
      "300 concurrents surveillés",
      "Multi-clients & rôles avancés",
      "Account manager dédié",
    ],
  },
];

export function getPlan(tier: PlanTier): PlanDefinition {
  const plan = PLANS.find((p) => p.tier === tier);
  if (!plan) throw new Error(`Plan inconnu: ${tier}`);
  return plan;
}

/** Coût en crédits par type d'action IA — centralisé pour rester cohérent partout. */
export const CREDIT_COSTS = {
  STORE_ANALYSIS: 5,
  PRODUCT_SHEET_GENERATION: 10,
  LANDING_PAGE_GENERATION: 20,
  COPYWRITING_ASSET: 3,
  MARKETING_ANGLES: 5,
  HOOKS_BATCH: 3,
  UGC_SCRIPT: 5,
  LOGO_GENERATION: 15,
  BANNER_GENERATION: 10,
  AD_CREATIVE_GENERATION: 15,
  SEO_AUDIT: 8,
  STORE_AUDIT: 12,
  UX_SUGGESTIONS: 8,
  CRO_OPTIMIZATION: 8,
  AB_TEST_SUGGESTION: 6,
  BUNDLE_SUGGESTION: 6,
  COMPETITIVE_ANALYSIS: 10,
  CHAT_MESSAGE: 1,
} as const;
