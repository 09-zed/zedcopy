import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

import { publicEnv } from "@/lib/env";

/**
 * Client Supabase pour Server Components, Server Actions et Route Handlers.
 * Doit être recréé à chaque requête (jamais mis en cache) car il est lié
 * au cookie store de la requête courante.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL ?? "",
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // `setAll` appelé depuis un Server Component : ignoré sans risque
            // car le middleware se charge du rafraîchissement de session.
          }
        },
      },
    },
  );
}
