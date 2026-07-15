import "server-only";
import Stripe from "stripe";

import { serverEnv, assertConfigured } from "@/lib/env";

let _stripe: Stripe | null = null;

/** Instance Stripe paresseuse : n'échoue que si un flux de paiement est réellement déclenché. */
export function getStripe(): Stripe {
  if (_stripe) return _stripe;

  const config = { secretKey: serverEnv.STRIPE_SECRET_KEY };
  assertConfigured(config, "Stripe");

  _stripe = new Stripe(config.secretKey, {
    apiVersion: "2026-06-24.dahlia",
    typescript: true,
  });

  return _stripe;
}
