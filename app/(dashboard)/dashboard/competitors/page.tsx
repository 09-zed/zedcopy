import type { Metadata } from "next";
import { Radar } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Surveillance de concurrents" };

export default function CompetitorsPage() {
  return (
    <RoadmapPlaceholder
      icon={Radar}
      title="Surveillance de concurrents"
      description="Ajoutez une boutique concurrente et recevez des alertes lorsqu'elle ajoute un produit, change de prix, de thème ou de collection."
      requirements={[
        "Job planifié (Upstash QStash) pour ré-analyser périodiquement chaque boutique surveillée",
        "Algorithme de diff entre deux CompetitorSnapshot pour détecter les changements",
        "La brique d'analyse de boutique (déjà fonctionnelle) sert de base à chaque snapshot",
      ]}
    />
  );
}
