import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

import { StoreAnalysisError } from "@/features/store-analysis/lib/types";

/**
 * Ces trois endpoints (`/products.json`, `/collections.json`, `/`) sont
 * publiquement servis par toute boutique Shopify au thème par défaut — les
 * mêmes données que celles visibles par n'importe quel visiteur non
 * authentifié. Aucune clé API, aucun scraping de zones privées.
 */
const USER_AGENT =
  "ZedcopyBot/1.0 (+https://zedcopy.app/about-bot; analyse de boutique publique)";
const TIMEOUT_MS = 8000;

// Plages d'adresses privées, loopback, link-local et métadonnées cloud —
// rejetées pour empêcher qu'une URL fournie par l'utilisateur ne fasse
// requêter le serveur vers son propre réseau interne (SSRF). L'IP est
// résolue puis validée avant toute requête, ce qui couvre aussi les
// domaines publics qui pointent vers une IP privée.
function isPrivateOrReservedIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 127) return true; // loopback
    if (a === 10) return true; // RFC1918
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
    if (a === 192 && b === 168) return true; // RFC1918
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 0) return true;
    return false;
  }

  const normalized = ip.toLowerCase();
  if (normalized === "::1") return true; // loopback
  if (normalized.startsWith("fe80:")) return true; // link-local
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // unique local (fc00::/7)
  if (normalized.startsWith("::ffff:")) {
    return isPrivateOrReservedIp(normalized.replace("::ffff:", ""));
  }
  return false;
}

async function assertPublicHostname(hostname: string): Promise<void> {
  if (hostname === "localhost") {
    throw new StoreAnalysisError("Cette adresse n'est pas autorisée");
  }

  if (isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new StoreAnalysisError("Cette adresse n'est pas autorisée");
    }
    return;
  }

  let addresses: { address: string }[];
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new StoreAnalysisError("Impossible de résoudre ce nom de domaine");
  }

  if (addresses.length === 0 || addresses.some((a) => isPrivateOrReservedIp(a.address))) {
    throw new StoreAnalysisError("Cette adresse n'est pas autorisée");
  }
}

export async function normalizeShopUrl(input: string): Promise<URL> {
  const trimmed = input.trim().replace(/\s+/g, "");
  if (!trimmed) throw new StoreAnalysisError("URL de boutique manquante");

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    throw new StoreAnalysisError("URL invalide");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new StoreAnalysisError("Seules les URL http(s) sont autorisées");
  }

  if (!url.hostname.includes(".")) {
    throw new StoreAnalysisError("Nom de domaine invalide");
  }

  await assertPublicHostname(url.hostname);

  return url;
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    return await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/json" },
      signal: controller.signal,
      redirect: "follow",
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new StoreAnalysisError("La boutique met trop de temps à répondre");
    }
    throw new StoreAnalysisError("Impossible de contacter cette boutique");
  } finally {
    clearTimeout(timeout);
  }
}

export interface ShopifyProductVariant {
  price: string;
}

export interface ShopifyProduct {
  title: string;
  vendor: string;
  product_type: string;
  tags: string[] | string;
  images: { src: string }[];
  variants: ShopifyProductVariant[];
}

export interface ShopifyCollection {
  title: string;
  handle: string;
  image: { src: string } | null;
}

export async function fetchStorefrontProducts(
  origin: string,
): Promise<ShopifyProduct[]> {
  const response = await fetchWithTimeout(`${origin}/products.json?limit=250`);

  if (!response.ok) {
    throw new StoreAnalysisError(
      "Cette boutique ne semble pas être une boutique Shopify accessible publiquement",
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new StoreAnalysisError(
      "Cette boutique ne semble pas être une boutique Shopify",
    );
  }

  const data = (await response.json()) as { products?: ShopifyProduct[] };
  return data.products ?? [];
}

export async function fetchStorefrontCollections(
  origin: string,
): Promise<ShopifyCollection[]> {
  try {
    const response = await fetchWithTimeout(`${origin}/collections.json?limit=250`);
    if (!response.ok) return [];
    const data = (await response.json()) as { collections?: ShopifyCollection[] };
    return data.collections ?? [];
  } catch {
    return [];
  }
}

export async function fetchHomepageHtml(origin: string): Promise<string> {
  const response = await fetchWithTimeout(origin);
  if (!response.ok) {
    throw new StoreAnalysisError("Impossible de charger la page d'accueil de la boutique");
  }
  return response.text();
}
