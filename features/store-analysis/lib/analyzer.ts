import "server-only";

import { withCache } from "@/lib/redis/client";
import {
  normalizeShopUrl,
  fetchStorefrontProducts,
  fetchStorefrontCollections,
  fetchHomepageHtml,
  type ShopifyProduct,
} from "@/features/store-analysis/lib/shopify-storefront";
import { detectFromHomepage } from "@/features/store-analysis/lib/detect";
import type {
  StoreAnalysisResult,
  AnalyzedProduct,
} from "@/features/store-analysis/lib/types";

function parseTags(tags: string[] | string): string[] {
  if (Array.isArray(tags)) return tags;
  if (!tags) return [];
  return tags.split(",").map((t) => t.trim()).filter(Boolean);
}

function toAnalyzedProduct(product: ShopifyProduct): AnalyzedProduct {
  const prices = product.variants.map((v) => parseFloat(v.price)).filter((p) => !isNaN(p));

  return {
    title: product.title,
    vendor: product.vendor || null,
    productType: product.product_type || null,
    tags: parseTags(product.tags).slice(0, 6),
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
    imageUrl: product.images[0]?.src ?? null,
  };
}

async function runAnalysis(rawUrl: string): Promise<StoreAnalysisResult> {
  const url = await normalizeShopUrl(rawUrl);
  const origin = url.origin;

  const [products, collections, html] = await Promise.all([
    fetchStorefrontProducts(origin),
    fetchStorefrontCollections(origin),
    fetchHomepageHtml(origin),
  ]);

  const detection = detectFromHomepage(html, origin);
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);

  return {
    domain: url.hostname,
    storeName: titleMatch ? titleMatch[1].trim() : null,
    faviconUrl: detection.faviconUrl,
    currency: detection.currency,
    theme: detection.theme,
    productCount: products.length,
    collectionCount: collections.length,
    detectedApps: detection.detectedApps,
    technologies: detection.technologies,
    metaPixelIds: detection.metaPixelIds,
    tiktokPixelIds: detection.tiktokPixelIds,
    googleAnalyticsIds: detection.googleAnalyticsIds,
    primaryColors: detection.primaryColors,
    fonts: detection.fonts,
    sampleProducts: products.slice(0, 12).map(toAnalyzedProduct),
    sampleCollections: collections.slice(0, 12).map((c) => ({
      title: c.title,
      handle: c.handle || null,
      imageUrl: c.image?.src ?? null,
    })),
  };
}

/**
 * Analyse complète d'une boutique Shopify à partir de son URL publique.
 * Résultat mis en cache 15 minutes par domaine pour éviter de solliciter
 * inutilement la boutique cible en cas de relances rapprochées.
 */
export async function analyzeStore(rawUrl: string): Promise<StoreAnalysisResult> {
  const url = await normalizeShopUrl(rawUrl);
  return withCache(`store-analysis:${url.hostname}`, 900, () => runAnalysis(rawUrl));
}
