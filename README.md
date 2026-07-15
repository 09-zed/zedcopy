# Zedcopy

Plateforme SaaS pour e-commerçants et agences : analyse de boutiques Shopify,
recherche de produits gagnants, veille publicitaire, génération IA de fiches
produit / landing pages / copywriting, import Shopify et surveillance de
concurrents.

Ce dépôt contient la **fondation de production** de la plateforme (design
system, architecture, authentification, facturation, dashboard) ainsi que la
première fonctionnalité entièrement opérationnelle : l'**analyse de
boutique**. Les autres fonctionnalités sont modélisées en base de données et
scaffoldées dans l'UI, mais nécessitent des intégrations tierces
supplémentaires avant activation — voir [`ROADMAP.md`](./ROADMAP.md).

Pour le détail des choix d'architecture et les raisons derrière chacun, voir
[`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Stack

- **Frontend** : Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4, shadcn/ui, Framer Motion
- **Backend** : Supabase (Auth, Postgres, Storage), Prisma (schéma & client typé)
- **Paiement** : Stripe (abonnements, portail de facturation)
- **Cache** : Redis (Upstash, REST)
- **Emails** : Resend
- **IA** : OpenAI, Anthropic, Gemini (routeur multi-provider dans `lib/ai`)
- **Déploiement cible** : Vercel

## Démarrage

```bash
pnpm install
cp .env.example .env.local   # renseigner au minimum Supabase pour sortir du mode démo
pnpm dev
```

Sans variables d'environnement Supabase configurées, l'application démarre en
**mode démo** : le dashboard est accessible sans authentification avec des
données d'exemple, et la protection de route est désactivée (voir
`lib/supabase/middleware.ts` et `services/workspace.ts`). C'est volontaire :
cela permet de visualiser et développer l'interface sans dépendance
d'infrastructure, tout en gardant un comportement strictement protégé dès que
les clés réelles sont renseignées.

### Base de données

```bash
npx prisma migrate dev     # applique le schéma à votre Postgres Supabase
npx prisma generate        # régénère le client typé après une modification du schéma
```

### Scripts

| Commande        | Description                          |
| ---------------- | ------------------------------------ |
| `pnpm dev`        | Serveur de développement             |
| `pnpm build`       | Build de production                  |
| `pnpm lint`        | ESLint (flat config, next/core-web-vitals + next/typescript) |
| `npx tsc --noEmit` | Vérification des types               |

## Fonctionnalité opérationnelle : analyse de boutique

`features/store-analysis/` implémente une analyse réelle de boutique Shopify
à partir de son URL publique :

- Catalogue via `/products.json` et `/collections.json` (endpoints publics Shopify)
- Thème, devise, favicon, couleurs dominantes et typographies extraits du HTML public
- Détection de pixels Meta / TikTok / Google Analytics / GTM
- Détection d'applications tierces connues (Klaviyo, Yotpo, Loox, ReCharge...)
- Persistance en base, décompte de crédits IA, journal d'activité et alerte

Aucune donnée privée n'est utilisée : uniquement ce qu'un visiteur non
authentifié verrait en visitant la boutique.
