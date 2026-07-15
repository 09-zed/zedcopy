# Feuille de route

État de chaque fonctionnalité du cahier des charges, et ce qui est
nécessaire pour l'activer. Le schéma de données (`prisma/schema.prisma`)
modélise déjà l'intégralité des fonctionnalités ci-dessous — aucune
migration majeure ne devrait être nécessaire pour les activer, seulement de
l'implémentation applicative et des intégrations tierces.

## Livré (cette phase)

- [x] Architecture enterprise, design system, dark/light mode
- [x] Authentification (email/mot de passe + Google OAuth), middleware de protection
- [x] Dashboard (shell, navigation, command palette, vue d'ensemble)
- [x] Gestion utilisateur & facturation : organisations, rôles, abonnements
      Stripe (checkout + portail), grand livre de crédits IA
- [x] **Feature 1 — Analyse de boutique Shopify** : entièrement fonctionnelle
      (catalogue, thème, couleurs, typographies, pixels, stack technique)

## Phase 2 — Générateurs IA (Features 4, 5, 6)

Pré-requis commun : au moins une clé API IA valide (`OPENAI_API_KEY` et/ou
`ANTHROPIC_API_KEY`). Le routeur multi-provider (`lib/ai/index.ts`) et le
modèle `AIGeneration` (journal + coût en crédits) sont déjà en place.

- [ ] Générateur de fiche produit (Feature 4) : extracteurs de contenu pour
      AliExpress/Amazon/Temu (structure HTML propre à chaque site — prévoir
      leur fragilité et un plan de maintenance), génération via
      `generateText("PRODUCT_SHEET", ...)`, persistance dans
      `GeneratedProductSheet`.
- [ ] Landing Page IA (Feature 5) : génération de sections structurées
      (JSON dans `LandingPage.sections`), éditeur d'agencement, rendu public.
- [ ] Copywriting IA (Feature 6) : formulaires par `CopyAssetType`, appel au
      routeur IA, persistance dans `CopywritingAsset`.

## Phase 3 — Import & surveillance (Features 7, 8)

- [ ] Import Shopify (Feature 7) : créer l'app Shopify Partner
      (`SHOPIFY_API_KEY`/`SECRET`), flux OAuth d'installation par boutique,
      chiffrement du token (`CREDENTIALS_ENCRYPTION_KEY`), job d'import
      (`ImportJob`) consommant l'API Admin Shopify (produits, collections,
      variantes, SEO, inventaire).
- [ ] Surveillance de concurrents (Feature 8) : job planifié (Upstash
      QStash, cron) ré-exécutant l'analyseur existant sur chaque
      `Competitor`, diff entre deux `CompetitorSnapshot`, création
      d'`CompetitorChangeEvent` + `Alert`. Réutilise directement le moteur
      d'analyse de la Feature 1 — aucune nouvelle brique de collecte à
      écrire.

## Phase 4 — Données tierces à volume (Features 2, 3)

Ces deux fonctionnalités dépendent de données que l'application ne peut pas
générer elle-même à partir d'une simple URL :

- [ ] Recherche de produits gagnants (Feature 2) : nécessite soit un
      partenariat/flux de données produit, soit un pipeline de collecte
      conforme aux CGU des plateformes sources, plus un modèle de scoring
      (`WinningProduct.aiScore`, `saturationScore`). Le modèle et les
      filtres (catégorie, pays, prix, croissance, plateforme) sont déjà
      définis en base.
- [ ] Ad Spy (Feature 3) : nécessite un accès à la Meta Ad Library API et
      aux API publicitaires TikTok/Pinterest (clés développeur approuvées
      par chaque plateforme). Modèle `AdCreative` déjà en place.

## Phase 5 — Fonctionnalités IA premium

Score de potentiel produit, génération d'angles marketing, hooks, scripts
UGC, logos, bannières, créatives publicitaires, audit SEO/boutique,
suggestions UX/CRO, A/B tests, bundles, analyse concurrentielle, chat
assistant : toutes modélisées via le journal transverse `AIGeneration`
(`AIGenerationKind`). Chacune s'implémente comme un nouveau prompt +
appel `generateText(kind, ...)` + persistance — pas de nouvelle
architecture requise, uniquement du prompt engineering et de l'UI, une
fois les Phases 2–4 en place pour fournir des données à analyser.

## Durcissement sécurité avant mise en production réelle

- [ ] Activer Row Level Security (RLS) Postgres sur toutes les tables
      exposées, en défense en profondeur du filtrage applicatif par
      `organizationId`.
- [ ] Épingler l'IP résolue lors du fetch de l'analyseur de boutique
      (protection anti DNS-rebinding complète — voir `ARCHITECTURE.md` §8).
- [ ] Vérification de signature sur le webhook Stripe avant tout traitement.
- [ ] Chiffrement applicatif effectif des tokens Shopify au repos.
- [ ] Rate limiting par organisation sur les endpoints coûteux (analyse,
      génération IA) — l'infrastructure Redis est déjà en place pour ça.
