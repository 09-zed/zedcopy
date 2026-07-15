import type { Metadata } from "next";
import { Megaphone } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Ad Spy" };

export default function AdSpyPage() {
  return (
    <RoadmapPlaceholder
      icon={Megaphone}
      title="Ad Spy — Meta, TikTok, Pinterest"
      description="Retrouvez les publicités actives des marques que vous suivez : créatives, textes, CTA et vues estimées."
      requirements={[
        "Accès à la Meta Ad Library API (clé développeur Meta approuvée)",
        "Accès aux API publicitaires TikTok for Business et Pinterest",
        "Infrastructure de rafraîchissement périodique (jobs Upstash QStash) pour maintenir les données à jour",
      ]}
    />
  );
}
