import "server-only";
import { Redis } from "@upstash/redis";

import { serverEnv } from "@/lib/env";

let _redis: Redis | null = null;

/**
 * Cache Redis (Upstash, REST-based — compatible edge runtime).
 * Utilisé pour : rate-limiting, cache de résultats d'analyse de boutique,
 * déduplication de jobs. Retourne `null` si non configuré : les appelants
 * doivent traiter le cache comme un accélérateur optionnel, jamais une
 * dépendance dure.
 */
export function getRedis(): Redis | null {
  if (_redis) return _redis;
  if (!serverEnv.UPSTASH_REDIS_REST_URL || !serverEnv.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }

  _redis = new Redis({
    url: serverEnv.UPSTASH_REDIS_REST_URL,
    token: serverEnv.UPSTASH_REDIS_REST_TOKEN,
  });

  return _redis;
}

/** Enveloppe un calcul coûteux avec un cache Redis à durée de vie courte. */
export async function withCache<T>(
  key: string,
  ttlSeconds: number,
  compute: () => Promise<T>,
): Promise<T> {
  const redis = getRedis();
  if (!redis) return compute();

  const cached = await redis.get<T>(key);
  if (cached !== null && cached !== undefined) return cached;

  const value = await compute();
  await redis.set(key, value, { ex: ttlSeconds });
  return value;
}
