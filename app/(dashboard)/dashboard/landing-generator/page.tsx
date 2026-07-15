import type { Metadata } from "next";
import { PenSquare } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Landing Page IA" };

export default function LandingGeneratorPage() {
  return (
    <RoadmapPlaceholder
      icon={PenSquare}
      title="Landing Page IA"
      description="Générez automatiquement une landing page complète — hero, bénéfices, avant/après, preuves sociales, FAQ et CTA — prête à publier."
      requirements={[
        "Clé API IA configurée pour la génération de contenu",
        "Éditeur de sections drag-and-drop (le modèle LandingPage.sections en JSON est déjà en place)",
        "Rendu public des pages générées (route dynamique + hébergement d'images)",
      ]}
    />
  );
}
