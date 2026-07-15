import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { publicEnv, serverEnv, assertConfigured } from "@/lib/env";

/**
 * Client Supabase avec la clé `service_role` : contourne les policies RLS.
 * Réservé aux Route Handlers de confiance (webhooks Stripe/Shopify, jobs
 * de fond). Ne jamais exposer côté client ni utiliser pour une requête
 * initiée par un utilisateur sans revalidation explicite des permissions.
 */
export function createAdminClient() {
  const config = {
    url: publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    serviceRoleKey: serverEnv.SUPABASE_SERVICE_ROLE_KEY,
  };
  assertConfigured(config, "Supabase admin client");

  return createSupabaseClient(config.url, config.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
