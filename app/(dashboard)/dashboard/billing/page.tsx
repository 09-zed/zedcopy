import type { Metadata } from "next";
import { CheckIcon, ZapIcon } from "lucide-react";

import { getWorkspaceContext } from "@/services/workspace";
import { PLANS, getPlan } from "@/lib/constants/plans";
import { createCheckoutSessionAction, createBillingPortalSessionAction } from "@/actions/billing";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Facturation" };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const { error, success } = await searchParams;
  const workspace = await getWorkspaceContext();
  const currentPlan = getPlan(workspace.plan);
  const usagePercent = Math.min(
    100,
    Math.round(
      ((workspace.monthlyCredits - workspace.creditBalance) /
        Math.max(workspace.monthlyCredits, 1)) *
        100,
    ),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Facturation</h1>
        <p className="text-sm text-muted-foreground">
          Gérez votre abonnement et vos crédits IA.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error === "demo_mode"
            ? "La facturation est désactivée en mode démonstration."
            : "Une erreur est survenue. Réessayez."}
        </p>
      )}
      {success && (
        <p className="rounded-lg border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">
          Abonnement mis à jour avec succès.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Plan actuel</CardTitle>
            <CardDescription>{currentPlan.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-3xl font-semibold tracking-tight">
              {currentPlan.monthlyPriceEur}€
              <span className="text-sm font-normal text-muted-foreground"> /mois</span>
            </p>
            <form action={createBillingPortalSessionAction}>
              <Button variant="outline" className="w-full" type="submit">
                Gérer l&apos;abonnement
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ZapIcon className="size-4 text-brand" />
              Crédits IA
            </CardTitle>
            <CardDescription>Renouvelés chaque mois</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight">
                {workspace.creditBalance.toLocaleString("fr-FR")}
              </span>
              <span className="text-sm text-muted-foreground">
                / {workspace.monthlyCredits.toLocaleString("fr-FR")}
              </span>
            </div>
            <Progress value={usagePercent} />
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Changer de plan</h2>
        <div className="grid gap-4 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <Card
              key={plan.tier}
              className={cn(
                plan.tier === workspace.plan && "border-brand",
              )}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  {plan.tier === workspace.plan && (
                    <Badge variant="brand">Actuel</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-2xl font-semibold tracking-tight">
                  {plan.monthlyPriceEur}€
                </p>
                <ul className="space-y-2">
                  {plan.features.slice(0, 3).map((f) => (
                    <li key={f} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <CheckIcon className="mt-0.5 size-3 shrink-0 text-brand" />
                      {f}
                    </li>
                  ))}
                </ul>
                {plan.tier !== workspace.plan && plan.stripePriceId && (
                  <form
                    action={createCheckoutSessionAction.bind(null, plan.tier)}
                  >
                    <Button className="w-full" variant="outline" type="submit">
                      Choisir
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
