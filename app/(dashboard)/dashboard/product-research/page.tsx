import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Produits gagnants" };

export default function ProductResearchPage() {
  return (
    <RoadmapPlaceholder
      icon={Sparkles}
      title="Recherche de produits gagnants"
      description="Une base de milliers de produits avec score IA, saturation, croissance et marge estimée, filtrable par catégorie, pays et plateforme."
      requirements={[
        "Pipeline d'ingestion de données produit (partenariats fournisseurs ou scraping conforme aux CGU des plateformes sources)",
        "Modèle de scoring IA entraîné sur des signaux de tendance réels",
        "Volume de données suffisant pour une recherche pertinente (le schéma WinningProduct est déjà prêt en base)",
      ]}
    />
  );
}
