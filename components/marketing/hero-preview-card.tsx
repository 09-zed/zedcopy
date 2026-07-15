import { TrendingUpIcon, ShieldCheckIcon, ZapIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const BARS = [38, 52, 45, 68, 61, 74, 82, 70, 88, 95, 90, 100];

const STATS = [
  { label: "Score IA", value: "92", icon: ZapIcon },
  { label: "Saturation", value: "Faible", icon: ShieldCheckIcon },
  { label: "Croissance 30j", value: "+184%", icon: TrendingUpIcon },
];

export function HeroPreviewCard() {
  return (
    <div className="glass shadow-premium mx-auto max-w-4xl rounded-2xl p-2">
      <div className="rounded-xl border border-border/60 bg-card/60 p-6 text-left sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Analyse en direct
            </p>
            <p className="mt-1 font-mono text-sm">acme-thermo-mugs.myshopify.com</p>
          </div>
          <Badge variant="success">Analyse terminée</Badge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border/60 bg-background/40 p-4"
            >
              <stat.icon className="size-4 text-brand" />
              <p className="mt-3 text-2xl font-semibold tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-border/60 bg-background/40 p-4">
          <p className="text-xs text-muted-foreground">Évolution des ventes estimées</p>
          <div className="mt-4 flex h-24 items-end gap-1.5">
            {BARS.map((height, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-brand/40 to-brand"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
