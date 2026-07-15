import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";

import { RoadmapPlaceholder } from "@/components/dashboard/roadmap-placeholder";

export const metadata: Metadata = { title: "Import Shopify" };

export default function ShopifyImportPage() {
  return (
    <RoadmapPlaceholder
      icon={ShoppingBag}
      title="Import Shopify (OAuth)"
      description="Connectez votre boutique Shopify pour importer automatiquement produits, images, collections, variantes, SEO et inventaire."
      requirements={[
        "Application Shopify Partner enregistrée (clé et secret API — SHOPIFY_API_KEY / SHOPIFY_API_SECRET)",
        "Validation de la révision de scopes par Shopify (read_products, read_inventory, read_collections)",
        "Le modèle ShopifyConnection + ImportJob est déjà en place côté base de données",
      ]}
    />
  );
}
