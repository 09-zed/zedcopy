import {
  Search,
  Sparkles,
  Megaphone,
  FileCode2,
  PenSquare,
  Mail,
  ShoppingBag,
  Radar,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";

import { FadeIn } from "@/components/marketing/fade-in";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: Search,
    title: "Analyse complète de boutique",
    description:
      "Collez une URL Shopify : produits, thème, couleurs, typographies, pixels Meta/TikTok, Google Analytics et stack technique détectés en un instant.",
  },
  {
    icon: Sparkles,
    title: "Produits gagnants",
    description:
      "Une base de milliers de produits avec score IA, saturation, croissance et marge estimée. Filtrez par catégorie, pays, prix et tendance.",
  },
  {
    icon: Megaphone,
    title: "Ad Spy multi-plateformes",
    description:
      "Retrouvez les publicités Meta, TikTok et Pinterest des boutiques que vous suivez : créatives, textes, CTA et vues estimées.",
  },
  {
    icon: FileCode2,
    title: "Fiches produit générées par IA",
    description:
      "Depuis AliExpress, Amazon, Temu ou Shopify : titre, description, bénéfices, FAQ et SEO générés automatiquement.",
  },
  {
    icon: PenSquare,
    title: "Landing pages IA",
    description:
      "Hero, bénéfices, avant/après, preuves sociales, FAQ et CTA — une landing page complète et responsive en un clic.",
  },
  {
    icon: Mail,
    title: "Copywriting IA",
    description:
      "Emails, publicités Meta/TikTok/Google, hooks, scripts UGC et posts réseaux sociaux, rédigés et adaptés à votre marque.",
  },
  {
    icon: ShoppingBag,
    title: "Import Shopify natif",
    description:
      "Connexion OAuth à votre boutique : produits, images, collections, variantes, SEO et inventaire importés automatiquement.",
  },
  {
    icon: Radar,
    title: "Surveillance de concurrents",
    description:
      "Alertes en temps réel : nouveau produit, changement de prix, nouveau thème ou nouvelle collection, avec historique complet.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard unifié",
    description:
      "Boutiques suivies, produits enregistrés, crédits IA, alertes et activité récente — toute votre activité en un coup d'œil.",
  },
  {
    icon: Users,
    title: "Gestion d'équipe & facturation",
    description:
      "Rôles, permissions, abonnements Stripe, essai gratuit et gestion des crédits — pensé pour les solopreneurs comme pour les agences.",
  },
];

export function FeaturesGrid() {
  return (
    <section id="fonctionnalites" className="mx-auto max-w-6xl px-6 py-24">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Tout ce qu&apos;il faut pour scaler, dans un seul outil
        </h2>
        <p className="mt-4 text-muted-foreground">
          De la recherche de produit à la publicité, en passant par la
          surveillance de la concurrence — sans jongler entre dix onglets.
        </p>
      </FadeIn>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, i) => (
          <FadeIn key={feature.title} delay={(i % 3) * 0.08}>
            <div className="group h-full rounded-2xl border border-border bg-card p-6 transition-colors hover:border-brand/40">
              <div className="flex size-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <feature.icon className="size-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
