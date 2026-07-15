import type { Metadata } from "next";
import { FileCode2 } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Générateur de fiches produit" };

export default function ProductGeneratorPage() {
  return (
    <RoadmapPlaceholder
      icon={FileCode2}
      title="Générateur IA de fiche produit"
      description="Collez un lien AliExpress, Amazon, Temu ou Shopify : l'IA récupère images et caractéristiques puis génère titre, description, FAQ et SEO."
      requirements={[
        "Clé API OpenAI et/ou Anthropic configurée (lib/ai est déjà prêt à les consommer)",
        "Extracteurs de contenu par marketplace (structure HTML propre à chaque site source)",
        "Système de crédits IA actif pour facturer chaque génération (CREDIT_COSTS.PRODUCT_SHEET_GENERATION)",
      ]}
    />
  );
}
