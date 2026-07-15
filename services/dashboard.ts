import "server-only";

import { prisma } from "@/lib/prisma";
import type { WorkspaceContext } from "@/services/workspace";

export interface DashboardOverview {
  trackedStores: number;
  savedProducts: number;
  shopifyImports: number;
  activeAlerts: number;
  recentAlerts: { id: string; title: string; message: string; createdAt: Date }[];
  recentActivity: { id: string; action: string; createdAt: Date }[];
}

const DEMO_OVERVIEW: DashboardOverview = {
  trackedStores: 6,
  savedProducts: 128,
  shopifyImports: 1,
  activeAlerts: 3,
  recentAlerts: [
    {
      id: "demo-1",
      title: "Nouveau produit détecté",
      message: "acme-thermo-mugs.myshopify.com a ajouté 3 nouveaux produits.",
      createdAt: new Date(Date.now() - 1000 * 60 * 45),
    },
    {
      id: "demo-2",
      title: "Changement de prix",
      message: "glowup-cosmetics.myshopify.com a baissé le prix de 4 produits.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    },
    {
      id: "demo-3",
      title: "Analyse terminée",
      message: "L'analyse de fitgear-pro.myshopify.com est disponible.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22),
    },
  ],
  recentActivity: [
    {
      id: "act-1",
      action: "Analyse de acme-thermo-mugs.myshopify.com",
      createdAt: new Date(Date.now() - 1000 * 60 * 30),
    },
    {
      id: "act-2",
      action: "Ajout du concurrent glowup-cosmetics.myshopify.com",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    },
  ],
};

export async function getDashboardOverview(
  workspace: WorkspaceContext,
): Promise<DashboardOverview> {
  if (workspace.isDemo) return DEMO_OVERVIEW;

  const organizationId = workspace.organizationId;

  const [trackedStores, savedProducts, shopifyImports, alerts] = await Promise.all([
    prisma.store.count({ where: { organizationId } }),
    prisma.product.count({ where: { store: { organizationId } } }),
    prisma.shopifyConnection.count({ where: { organizationId } }),
    prisma.alert.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const activity = await prisma.activityLog.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return {
    trackedStores,
    savedProducts,
    shopifyImports,
    activeAlerts: alerts.filter((a) => !a.isRead).length,
    recentAlerts: alerts.map((a) => ({
      id: a.id,
      title: a.title,
      message: a.message,
      createdAt: a.createdAt,
    })),
    recentActivity: activity.map((a) => ({
      id: a.id,
      action: a.action,
      createdAt: a.createdAt,
    })),
  };
}
