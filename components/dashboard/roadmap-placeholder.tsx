import type { LucideIcon } from "lucide-react";
import { ClockIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function RoadmapPlaceholder({
  icon: Icon,
  title,
  description,
  requirements,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  requirements: string[];
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        <Icon className="size-6" />
      </div>
      <Badge variant="outline" className="mt-6 gap-1.5">
        <ClockIcon className="size-3" />
        Prochaine phase de développement
      </Badge>
      <h1 className="mt-4 text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>

      <div className="mt-8 w-full rounded-xl border border-border bg-card p-5 text-left">
        <p className="text-xs font-medium text-muted-foreground">
          Pré-requis avant activation
        </p>
        <ul className="mt-3 space-y-2">
          {requirements.map((req) => (
            <li key={req} className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground" />
              {req}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
