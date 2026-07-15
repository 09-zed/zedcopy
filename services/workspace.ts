import "server-only";
import { cache } from "react";
import type { PlanTier } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import { slugify } from "@/lib/slug";
import { getPlan } from "@/lib/constants/plans";

export interface WorkspaceContext {
  isDemo: boolean;
  userId: string;
  fullName: string;
  email: string;
  organizationId: string;
  organizationName: string;
  plan: PlanTier;
  creditBalance: number;
  monthlyCredits: number;
}

const DEMO_WORKSPACE: WorkspaceContext = {
  isDemo: true,
  userId: "demo-user",
  fullName: "Compte de démonstration",
  email: "demo@zedcopy.app",
  organizationId: "demo-org",
  organizationName: "Zedcopy Demo",
  plan: "GROWTH",
  creditBalance: 1240,
  monthlyCredits: 2000,
};

/**
 * Crée l'organisation, l'appartenance (OWNER), l'abonnement d'essai et le
 * solde de crédits initial pour un nouvel utilisateur. Idempotent : si
 * l'utilisateur a déjà une organisation, la retourne telle quelle.
 */
async function ensureOrganizationForUser(
  userId: string,
  email: string,
  fullName: string,
) {
  const existing = await prisma.membership.findFirst({
    where: { userId },
    include: { organization: { include: { creditBalance: true, subscription: true } } },
  });

  if (existing) return existing.organization;

  const freePlan = getPlan("FREE");
  const baseSlug = slugify(fullName || email.split("@")[0] || "workspace");

  return prisma.$transaction(async (tx) => {
    await tx.user.upsert({
      where: { id: userId },
      create: { id: userId, email, fullName },
      update: { email, fullName },
    });

    const organization = await tx.organization.create({
      data: {
        name: fullName ? `${fullName}` : email,
        slug: `${baseSlug}-${userId.slice(0, 6)}`,
        memberships: { create: { userId, role: "OWNER" } },
        subscription: {
          create: {
            stripeCustomerId: `pending_${userId}`,
            plan: "FREE",
            status: "TRIALING",
            trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          },
        },
        creditBalance: {
          create: {
            balance: freePlan.monthlyCredits,
            lifetimeGranted: freePlan.monthlyCredits,
          },
        },
      },
      include: { creditBalance: true, subscription: true },
    });

    return organization;
  });
}

/**
 * Contexte de l'espace de travail courant, pour toutes les pages du
 * dashboard. Bascule en mode démo si Supabase n'est pas configuré dans cet
 * environnement — le middleware ne protège alors plus `/dashboard` non plus
 * (voir `lib/supabase/middleware.ts`), les deux mécanismes sont cohérents.
 */
export const getWorkspaceContext = cache(async (): Promise<WorkspaceContext> => {
  if (!publicEnv.NEXT_PUBLIC_SUPABASE_URL || !publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return DEMO_WORKSPACE;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return DEMO_WORKSPACE;

  const fullName = (user.user_metadata?.full_name as string | undefined) ?? "";
  const organization = await ensureOrganizationForUser(
    user.id,
    user.email ?? "",
    fullName,
  );

  return {
    isDemo: false,
    userId: user.id,
    fullName: fullName || user.email || "Utilisateur",
    email: user.email ?? "",
    organizationId: organization.id,
    organizationName: organization.name,
    plan: organization.subscription?.plan ?? "FREE",
    creditBalance: organization.creditBalance?.balance ?? 0,
    monthlyCredits: getPlan(organization.subscription?.plan ?? "FREE").monthlyCredits,
  };
});
