"use server";

import { redirect } from "next/navigation";

import { getStripe } from "@/lib/stripe/client";
import { getWorkspaceContext } from "@/services/workspace";
import { publicEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { getPlan } from "@/lib/constants/plans";
import type { PlanTier } from "@prisma/client";

export async function createCheckoutSessionAction(tier: PlanTier) {
  const workspace = await getWorkspaceContext();
  if (workspace.isDemo) {
    redirect("/dashboard/billing?error=demo_mode");
  }

  const plan = getPlan(tier);
  if (!plan.stripePriceId) {
    redirect("/dashboard/billing?error=invalid_plan");
  }

  const stripe = getStripe();

  const subscription = await prisma.subscription.findUnique({
    where: { organizationId: workspace.organizationId },
  });

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: subscription?.stripeCustomerId?.startsWith("pending_")
      ? undefined
      : subscription?.stripeCustomerId,
    customer_email: subscription?.stripeCustomerId?.startsWith("pending_")
      ? workspace.email
      : undefined,
    line_items: [{ price: process.env[plan.stripePriceId] ?? plan.stripePriceId, quantity: 1 }],
    success_url: `${publicEnv.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=true`,
    cancel_url: `${publicEnv.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
    client_reference_id: workspace.organizationId,
    metadata: { organizationId: workspace.organizationId, plan: tier },
  });

  if (!session.url) {
    redirect("/dashboard/billing?error=checkout_failed");
  }

  redirect(session.url);
}

export async function createBillingPortalSessionAction() {
  const workspace = await getWorkspaceContext();
  if (workspace.isDemo) {
    redirect("/dashboard/billing?error=demo_mode");
  }

  const stripe = getStripe();
  const subscription = await prisma.subscription.findUnique({
    where: { organizationId: workspace.organizationId },
  });

  if (!subscription || subscription.stripeCustomerId.startsWith("pending_")) {
    redirect("/dashboard/billing?error=no_subscription");
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: `${publicEnv.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
  });

  redirect(session.url);
}
