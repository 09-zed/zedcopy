import type { Metadata } from "next";
import { PenLine } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Copywriting IA" };

export default function CopywritingPage() {
  return (
    <RoadmapPlaceholder
      icon={PenLine}
      title="Copywriting IA"
      description="Emails, publicités Meta/TikTok/Google, hooks, scripts UGC, headlines et posts réseaux sociaux générés et adaptés à votre marque."
      requirements={[
        "Clé API IA configurée (le routeur multi-provider dans lib/ai/index.ts est déjà prêt)",
        "Profil de marque (ton, audience, positionnement) pour personnaliser les générations",
        "Système de crédits IA actif pour facturer chaque génération",
      ]}
    />
  );
}
