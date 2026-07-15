import Link from "next/link";
import { CheckIcon } from "lucide-react";

import { PLANS } from "@/lib/constants/plans";
import { FadeIn } from "@/components/marketing/fade-in";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PricingTeaser() {
  const plans = PLANS.filter((p) => p.tier !== "AGENCY");

  return (
    <section id="tarifs" className="mx-auto max-w-6xl px-6 py-24">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Un tarif pour chaque étape de croissance
        </h2>
        <p className="mt-4 text-muted-foreground">
          Commencez gratuitement, changez de plan à tout moment. Les agences
          disposent d&apos;une offre dédiée multi-clients.
        </p>
      </FadeIn>

      <div className="mt-14 grid gap-6 lg:grid-cols-4">
        {plans.map((plan, i) => (
          <FadeIn key={plan.tier} delay={i * 0.08}>
            <div
              className={cn(
                "flex h-full flex-col rounded-2xl border p-6",
                plan.highlight
                  ? "border-brand shadow-premium bg-card"
                  : "border-border bg-card",
              )}
            >
              {plan.highlight && (
                <Badge variant="brand" className="mb-3 w-fit">
                  Le plus populaire
                </Badge>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-3">
                <span className="text-3xl font-semibold tracking-tight">
                  {plan.monthlyPriceEur}€
                </span>
                <span className="text-sm text-muted-foreground"> /mois</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="mt-8"
                variant={plan.highlight ? "brand" : "outline"}
                asChild
              >
                <Link href="/sign-up">Commencer</Link>
              </Button>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
