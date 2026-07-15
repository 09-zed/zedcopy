import { createBrowserClient } from "@supabase/ssr";

import { publicEnv } from "@/lib/env";

/**
 * Client Supabase pour les Client Components. À instancier à l'usage
 * (jamais en module-scope partagé) pour rester compatible avec le
 * rendu concurrent de React.
 */
export function createClient() {
  return createBrowserClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL ?? "",
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  );
}
