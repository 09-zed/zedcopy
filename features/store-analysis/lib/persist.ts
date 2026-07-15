import "server-only";

import { prisma } from "@/lib/prisma";
import { CREDIT_COSTS } from "@/lib/constants/plans";
import type { StoreAnalysisResult } from "@/features/store-analysis/lib/types";

/**
 * Persiste le résultat d'une analyse, débite les crédits IA et journalise
 * l'activité — dans une seule transaction pour garantir la cohérence entre
 * "l'analyse existe" et "les crédits ont été décomptés".
 */
export async function persistAnalysis(
  organizationId: string,
  sourceUrl: string,
  result: StoreAnalysisResult,
) {
  return prisma.$transaction(async (tx) => {
    const store = await tx.store.upsert({
      where: { organizationId_domain: { organizationId, domain: result.domain } },
      create: {
        organizationId,
        url: sourceUrl,
        domain: result.domain,
        name: result.storeName,
        faviconUrl: result.faviconUrl,
      },
      update: {
        name: result.storeName,
        faviconUrl: result.faviconUrl,
      },
    });

    const analysis = await tx.storeAnalysis.create({
      data: {
        storeId: store.id,
        status: "COMPLETED",
        productCount: result.productCount,
        collectionCount: result.collectionCount,
        theme: result.theme,
        detectedApps: result.detectedApps,
        technologies: result.technologies,
        metaPixelIds: result.metaPixelIds,
        tiktokPixelIds: result.tiktokPixelIds,
        googleAnalyticsIds: result.googleAnalyticsIds,
        primaryColors: result.primaryColors,
        fonts: result.fonts,
        currency: result.currency,
        completedAt: new Date(),
      },
    });

    const creditBalance = await tx.creditBalance.update({
      where: { organizationId },
      data: {
        balance: { decrement: CREDIT_COSTS.STORE_ANALYSIS },
        lifetimeUsed: { increment: CREDIT_COSTS.STORE_ANALYSIS },
      },
    });

    await tx.creditTransaction.create({
      data: {
        creditBalanceId: creditBalance.id,
        amount: -CREDIT_COSTS.STORE_ANALYSIS,
        reason: "store_analysis",
        referenceId: analysis.id,
      },
    });

    await tx.alert.create({
      data: {
        organizationId,
        type: "ANALYSIS_COMPLETE",
        title: "Analyse terminée",
        message: `L'analyse de ${result.domain} est disponible.`,
        link: "/dashboard/store-analysis",
      },
    });

    await tx.activityLog.create({
      data: {
        organizationId,
        action: `Analyse de ${result.domain}`,
      },
    });

    return { store, analysis };
  });
}
