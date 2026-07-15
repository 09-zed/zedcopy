# Architecture

Ce document explique les décisions structurantes de la plateforme : les
alternatives considérées, pourquoi tel choix a été retenu, et les
compromis assumés. Il est mis à jour à chaque décision architecturale
significative.

## 1. Monolithe modulaire plutôt que microservices

**Choix retenu** : un monolithe Next.js (App Router) déployé sur Vercel,
organisé en modules verticaux (`features/*`) plutôt qu'un découpage en
microservices.

**Alternatives considérées** :

- *Microservices* (un service par fonctionnalité — analyse, ad spy, IA...) :
  écarté à ce stade. Le coût opérationnel (orchestration, observabilité
  distribuée, latence inter-services) n'est justifié qu'à partir d'une
  échelle et d'équipes que ce produit n'a pas encore. Une majorité des
  fonctionnalités partagent le même modèle de données (organisation,
  crédits, alertes) — les séparer prématurément aurait multiplié la
  duplication sans bénéfice réel.
- *BFF séparé du frontend* : écarté. Next.js Server Actions + Route Handlers
  jouent déjà ce rôle sans couche réseau supplémentaire à maintenir.

**Compromis assumé** : un monolithe partage un même processus de déploiement
et de scaling. Si une fonctionnalité (ex. l'Ad Spy, à forte volumétrie de
scraping) devient un goulot d'étranglement isolé, elle pourra être extraite
en job/service dédié sans réécrire le reste — c'est précisément le rôle prévu
pour Upstash QStash (Feature 3, 8) : sortir le travail asynchrone lourd du
processus web dès qu'il le justifie, sans microservice complet.

## 2. Multi-tenant par Organisation, pas par Utilisateur

**Choix retenu** : toute donnée métier (`Store`, `Competitor`,
`AIGeneration`, crédits...) est rattachée à une `Organization`, elle-même
liée à des `User` via `Membership` (rôle `OWNER` / `ADMIN` / `MEMBER`).

**Pourquoi** : le cahier des charges cible autant les e-commerçants
individuels que les agences gérant plusieurs clients. Modéliser au niveau
utilisateur aurait rendu la collaboration à plusieurs et la facturation par
équipe impossibles à ajouter proprement plus tard (migration de données
lourde). Modéliser dès le départ au niveau organisation ne coûte rien de
plus pour un solo (une organisation à un seul membre) et évite une
migration de schéma majeure quand le multi-utilisateur sera activé.

## 3. Supabase (Auth/Storage/Postgres) + Prisma (schéma/typage)

**Alternatives considérées** :

- *Client Supabase seul, sans ORM* : plus léger, mais perd la sécurité de
  typage bout-en-bout et la gestion de migrations versionnées de Prisma.
  Les requêtes multi-tables (jointures, agrégations du dashboard) restent
  aussi plus verbeuses avec le client Supabase brut (PostgREST).
- *Drizzle ORM* : alternative sérieuse, plus proche du SQL et plus légère à
  l'exécution. Écarté pour rester sur l'outil le plus répandu et documenté
  au moment du démarrage du projet, avec le meilleur outillage de migration
  (`prisma migrate`). Un futur changement vers Drizzle resterait localisé
  (les services n'exposent que des fonctions typées, jamais le client
  Prisma directement aux composants).

**Compromis assumé** : Prisma introduit une couche supplémentaire et un
temps de cold-start sur serverless. Mitigé par `DATABASE_URL` pointant vers
le pooler PgBouncer de Supabase (`DIRECT_URL` réservée aux migrations), et
par le singleton `lib/prisma.ts` qui évite de recréer des connexions à
chaud en développement.

**Sécurité des données** : les requêtes Prisma s'exécutent avec les
identifiants applicatifs (pas la clé `service_role`, réservée à
`lib/supabase/admin.ts` pour les webhooks de confiance). Le filtrage par
`organizationId` est appliqué explicitement dans chaque requête de service
(`services/*`, `features/*/lib/persist.ts`) — **recommandation de
durcissement** : activer en complément le Row Level Security de Postgres
sur les tables exposées, en défense en profondeur, avant la mise en
production réelle (voir `ROADMAP.md`).

## 4. Authentification : Supabase Auth + cookies SSR

Pattern officiel `@supabase/ssr` : un client dédié pour le navigateur
(`lib/supabase/client.ts`), un pour les Server Components/Actions
(`lib/supabase/server.ts`), et un pour le webhook/admin
(`lib/supabase/admin.ts`). Le `middleware.ts` rafraîchit la session à
chaque requête et protège les routes `/dashboard/*`.

**OAuth Shopify ≠ méthode de connexion.** Le cahier des charges liste
« OAuth Shopify » sous Authentification, mais Shopify ne fournit pas
d'identité consommateur générique comme Google — son OAuth sert à
installer une app sur *une boutique précise* pour lui donner des accès
API. Le confondre avec la connexion utilisateur aurait forcé chaque
utilisateur à posséder une boutique Shopify pour créer un compte, ce qui
exclurait justement les agences analysant des boutiques tierces (Feature
1, 2, 3, 8). Architecture retenue : connexion par email/mot de passe ou
Google (Feature auth), et connexion Shopify séparée, propre à la Feature 7
(Import), rattachée à une organisation déjà authentifiée.

## 5. Mode démo sans infrastructure connectée

`services/workspace.ts` et `lib/supabase/middleware.ts` basculent en mode
démo (données d'exemple, pas de redirection d'auth) quand les variables
Supabase ne sont pas renseignées. Ce n'est pas un raccourci de
développement caché : c'est le comportement qui permet d'itérer sur
l'interface sans dépendance d'infrastructure, et il est explicitement
neutralisé dès que `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` sont présentes —
la protection de route redevient stricte automatiquement.

## 6. Système de crédits IA : grand livre transactionnel

`CreditBalance` (solde courant) + `CreditTransaction` (mouvements signés,
horodatés, avec motif et référence) plutôt qu'un simple compteur
décrémenté. Un compteur seul rend impossible l'audit ("pourquoi mon solde
a-t-il baissé ?") et complique la réconciliation en cas de bug ou de
remboursement. Chaque consommation de crédit (`persistAnalysis`, futurs
générateurs IA) est effectuée dans une transaction Prisma unique avec
l'écriture métier qu'elle facture, pour garantir qu'on ne peut jamais avoir
« le résultat sans le débit » ou l'inverse.

## 7. Routage multi-provider IA (OpenAI / Anthropic / Gemini)

`lib/ai/index.ts` route chaque type de génération vers le provider le plus
adapté (Anthropic pour la rédaction longue et cohérente — fiches produit,
landing pages, audits ; OpenAI pour les formats courts et le
brainstorming — hooks, angles ; Gemini réservé au multimodal, à activer
avec l'analyse d'images/vidéos publicitaires de l'Ad Spy). Chaque appelant
peut forcer un provider précis. Ce choix évite un couplage fort à un seul
fournisseur (risque de dépendance, de hausse tarifaire ou d'incident de
disponibilité) sans complexifier l'appelant, qui ne voit qu'une fonction
`generateText(kind, messages)`.

## 8. Analyse de boutique : HTTP + regex plutôt que navigateur headless

**Alternatives considérées** :

- *Playwright/Puppeteer headless* : capture fidèle du DOM après exécution
  JS, mais coût CPU/mémoire et latence largement supérieurs (plusieurs
  secondes par analyse, instance de navigateur à maintenir), pour un gain
  marginal ici : Shopify sert son catalogue via `/products.json` (JSON
  public, aucun rendu nécessaire) et les pixels de tracking sont quasi
  toujours injectés dans le HTML initial, pas ajoutés dynamiquement après
  hydratation.
- *Service tiers (Wappalyzer API, BuiltWith API)* : viable à terme pour
  enrichir la détection technologique, mais introduit une dépendance
  payante externe pour un besoin que des signatures HTML maison couvrent
  déjà à ~80 %.

**Choix retenu** : trois requêtes HTTP ciblées (`/products.json`,
`/collections.json`, `/`) et détection par expressions régulières
(`features/store-analysis/lib/detect.ts`) sur le HTML public — même
approche de principe que Wappalyzer/BuiltWith. Résultat en 1 à 3 secondes,
sans infrastructure de rendu à opérer.

**Limite connue** : un thème qui injecterait ses pixels de tracking
uniquement via un script chargé et exécuté après coup (rare en pratique
sur Shopify) ne serait pas détecté. Documenté comme limite acceptée plutôt
que masqué.

**Sécurité — SSRF** : cette fonctionnalité fait effectuer par le serveur une
requête vers une URL fournie par l'utilisateur — surface classique de
Server-Side Request Forgery. `normalizeShopUrl` résout le nom de domaine et
rejette toute IP privée, loopback, link-local ou de métadonnées cloud
(`169.254.169.254` inclus) avant d'autoriser la requête. **Limite
résiduelle assumée** : la vérification résout le DNS puis effectue la
requête séparément, ce qui laisse une fenêtre théorique de DNS rebinding
(un domaine public qui changerait de résolution entre les deux instants).
Un durcissement complet (épinglage de l'IP résolue pour la requête réelle
via un `dispatcher` undici personnalisé, ou filtrage au niveau réseau/
proxy sortant) est documenté comme prochaine étape de sécurité avant mise
en production à grande échelle plutôt qu'implémenté maintenant, pour ne
pas complexifier prématurément le chemin critique d'une fonctionnalité qui
sera de toute façon derrière une limite de débit (voir ci-dessous).

**Cache & coût** : chaque résultat est mis en cache 15 minutes par domaine
(`lib/redis/client.ts#withCache`) — évite de solliciter une boutique tierce
à chaque rafraîchissement de page et réduit la latence perçue en cas
d'analyses répétées.

## 9. Design system : Tailwind v4 + tokens OKLCH + shadcn/ui

Tokens de couleur en OKLCH (plutôt que HSL/HEX) pour un contraste
perceptuel cohérent entre le mode clair et sombre — deux thèmes générés
à partir des mêmes formules plutôt que deux palettes maintenues à la main.
Composants shadcn/ui écrits localement (`components/ui/*`) plutôt
qu'installés via le registre distant, pour un contrôle total du code et
zéro dépendance à la disponibilité du registre en CI/CD.

## Sécurité — synthèse

- Secrets serveur cloisonnés par le marqueur `server-only` (Stripe, IA,
  Resend, Supabase admin) : une tentative d'import depuis un Client
  Component échoue à la compilation plutôt qu'à l'exécution.
- Validation systématique des entrées utilisateur avec Zod (formulaires
  auth, analyse de boutique) avant tout traitement.
- Tokens Shopify stockés chiffrés (`ShopifyConnection.accessTokenCiphertext`
  — chiffrement applicatif à implémenter avec `CREDENTIALS_ENCRYPTION_KEY`
  avant activation de la Feature 7).
- Webhooks Stripe à vérifier par signature (`STRIPE_WEBHOOK_SECRET`) avant
  tout traitement — à implémenter avec le premier webhook réel (voir
  ROADMAP).
- SSRF mitigé sur la fonctionnalité d'analyse de boutique (voir §8).

## Performance & coût d'infrastructure

- Rendu statique par défaut pour les pages marketing (aucune donnée
  dynamique) ; rendu dynamique uniquement là où une session utilisateur ou
  des données organisation sont nécessaires.
- Redis (Upstash, facturation à la requête) en cache applicatif ciblé
  plutôt qu'un cache généralisé — coût proportionnel à l'usage réel, pas
  d'instance à provisionner en continu.
- Prisma + pooler PgBouncer : connexions Postgres bornées même sous forte
  concurrence serverless (chaque instance de fonction ne détient pas sa
  propre connexion directe).
