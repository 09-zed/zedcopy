import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  StoreIcon,
  PackageIcon,
  ShoppingBagIcon,
  BellIcon,
  ArrowRightIcon,
  ActivityIcon,
} from "lucide-react";

import { getWorkspaceContext } from "@/services/workspace";
import { getDashboardOverview } from "@/services/dashboard";
import { StatCard } from "@/components/dashboard/stat-card";
import { CreditsUsageChart } from "@/components/dashboard/credits-usage-chart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const workspace = await getWorkspaceContext();
  const overview = await getDashboardOverview(workspace);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Bonjour, {workspace.fullName.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Voici ce qui se passe sur votre espace de travail.
          </p>
        </div>
        <Button variant="brand" asChild>
          <Link href="/dashboard/store-analysis">
            Analyser une boutique
            <ArrowRightIcon />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Boutiques suivies"
          value={String(overview.trackedStores)}
          icon={StoreIcon}
        />
        <StatCard
          label="Produits enregistrés"
          value={overview.savedProducts.toLocaleString("fr-FR")}
          icon={PackageIcon}
        />
        <StatCard
          label="Imports Shopify"
          value={String(overview.shopifyImports)}
          icon={ShoppingBagIcon}
        />
        <StatCard
          label="Alertes actives"
          value={String(overview.activeAlerts)}
          icon={BellIcon}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Consommation de crédits IA</CardTitle>
            <CardDescription>7 derniers jours</CardDescription>
          </CardHeader>
          <CardContent>
            <CreditsUsageChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertes récentes</CardTitle>
            <CardDescription>Changements détectés chez vos concurrents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {overview.recentAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucune alerte pour le moment.
              </p>
            ) : (
              overview.recentAlerts.map((alert) => (
                <div key={alert.id} className="flex gap-3 text-sm">
                  <BellIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                  <div className="min-w-0">
                    <p className="font-medium">{alert.title}</p>
                    <p className="truncate text-muted-foreground">{alert.message}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDistanceToNow(alert.createdAt, {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ActivityIcon className="size-4" />
            Activité récente
          </CardTitle>
        </CardHeader>
        <CardContent>
          {overview.recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune activité récente. Lancez votre première analyse pour
              commencer.
            </p>
          ) : (
            <ul className="space-y-3">
              {overview.recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span>{item.action}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(item.createdAt, {
                      addSuffix: true,
                      locale: fr,
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
