import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Search,
  Radar,
  Megaphone,
  Sparkles,
  FileCode2,
  PenSquare,
  ShoppingBag,
  CreditCard,
  Settings,
} from "lucide-react";

export type FeatureStatus = "live" | "beta" | "roadmap";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  status: FeatureStatus;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Vue d'ensemble",
    href: "/dashboard",
    icon: LayoutDashboard,
    status: "live",
    description: "Statistiques, activité et alertes",
  },
  {
    title: "Analyse de boutique",
    href: "/dashboard/store-analysis",
    icon: Search,
    status: "live",
    description: "Produits, thème, pixels, technologies d'une boutique Shopify",
  },
  {
    title: "Produits gagnants",
    href: "/dashboard/product-research",
    icon: Sparkles,
    status: "roadmap",
    description: "Base de produits tendances avec score IA",
  },
  {
    title: "Ad Spy",
    href: "/dashboard/ad-spy",
    icon: Megaphone,
    status: "roadmap",
    description: "Publicités Meta, TikTok et Pinterest des marques",
  },
  {
    title: "Générateur de fiches produit",
    href: "/dashboard/product-generator",
    icon: FileCode2,
    status: "roadmap",
    description: "Fiche produit optimisée générée par IA",
  },
  {
    title: "Landing Page IA",
    href: "/dashboard/landing-generator",
    icon: PenSquare,
    status: "roadmap",
    description: "Page de vente complète générée automatiquement",
  },
  {
    title: "Copywriting IA",
    href: "/dashboard/copywriting",
    icon: PenSquare,
    status: "roadmap",
    description: "Emails, ads, hooks, scripts UGC",
  },
  {
    title: "Import Shopify",
    href: "/dashboard/shopify-import",
    icon: ShoppingBag,
    status: "roadmap",
    description: "Connexion OAuth et import de catalogue",
  },
  {
    title: "Concurrents",
    href: "/dashboard/competitors",
    icon: Radar,
    status: "roadmap",
    description: "Surveillance et historique des changements",
  },
];

export const SECONDARY_NAV_ITEMS: NavItem[] = [
  {
    title: "Facturation",
    href: "/dashboard/billing",
    icon: CreditCard,
    status: "live",
    description: "Abonnement, crédits, factures",
  },
  {
    title: "Paramètres",
    href: "/dashboard/settings",
    icon: Settings,
    status: "live",
    description: "Organisation, membres, préférences",
  },
];

export const FEATURE_STATUS_LABEL: Record<FeatureStatus, string> = {
  live: "Disponible",
  beta: "Bêta",
  roadmap: "Bientôt",
};
