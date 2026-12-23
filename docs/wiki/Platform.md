# Fundraising sandbox · Collecte en mode test

[Wiki](README.md) · [API and schema / API et schéma](../API.md) · [Configuration](../../.env.example)

[Supabase Auth and protected routes · Connexion et accès protégés](Supabase.md)

## English

Choose **Support the Project** on the overview or inside Resource flows. Select one of 13 initiatives, then choose a one-time or monthly EUR test gift. The amount is validated on the server. Supporters are anonymous to the public by default. A verified account is optional and allows explicit name publication, withdrawal, preferences and payment history. Stripe still collects checkout details. A guest can download the first verified confirmation from the return page in the same tab for up to 24 hours. No tax certificates are issued.

**Sponsorship** and **Become an Investor** create separate contact records. The investor form includes a meeting request. No equity, payment or return is offered. **Transparency** shows approved campaign updates and expenditure. All published figures are sandbox examples derived from verified test events. No real targets or receipts have been provided. Test donations cannot count towards a real campaign.

### Run locally

1. Use Node 24, run `npm ci`, copy `.env.example` to `.env` and start `npm run dev`. Use the exact APP_ORIGIN without a trailing slash. In another terminal run `npm run api`. Without DATABASE_URL, the API uses temporary PGlite storage that disappears at shutdown.
2. For persistent tests provision a dedicated PostgreSQL database with verified TLS, including Supabase PostgreSQL if desired. Set DATABASE_URL and run `node --env-file=.env server/migrate.js` before starting the API. Only the server uses the database owner. The Vercel function requires an explicit sandbox configuration. Production is blocked.
3. For accounts configure Supabase email OTP with a numeric token template, rate limits, test addresses, project URL and publishable key. Sign in once. A trusted operator assigns roles directly in profiles using the verified UUID. Use a private investors bucket with browser access denied. Register a PDF key such as overview.pdf against a specific investor profile in documents. Keep the service key on the server. No investor files ship with the project.
4. Use Stripe test keys and enable the test billing portal. Configure a current Stripe event destination with snapshot events matching the installed SDK. Forward payment_intent.succeeded, payment_intent.payment_failed, invoice.paid, invoice.payment_failed, customer.subscription.deleted, refund.created, refund.updated and refund.failed to /api/webhook. Set its signing secret. Test duplicate deliveries and cancellations. Guests can use Stripe’s hosted test portal login if enabled separately. The in-app portal requires a linked account.
5. Schedule `npm run worker` on the persistent database. It limits Resend confirmations to TEST_RECIPIENT. Set a verified sender and test key. It purges contact and service requests after 12 months, throttle records after one day and sent notification rows after 30 days. Erasure requests require operator review, including Auth and processor records. Set legally reviewed accounting retention, notification retries and backup deletion policies before accepting real data.

### Administration and tests

Sign in via My account. Editors manage bilingual campaign copy and publication. Finance staff review test receipts, CSV in cents, monthly commitments, allocations, failures and refunds. Admins also review contacts, profiles, consent preferences, audit entries, service requests and sourced observations. Publishing applies to updates, allocations and figures. Titles and descriptions appear immediately. Approve only test content. Refunds after expenditure require review.

Run `npm test` and `npm run build`. With Vite running on localhost:5173, stop the local API and run `npm run test:e2e` with Chromium installed. Set CHROMIUM for a different executable. Ports 4242 and 4243 are loopback-only test services. This exercises the browser, database, HTTP and Stripe signature code with simulated identity and provider endpoints. Real test-account checkout, hosted OTP, private storage and email delivery remain separate acceptance checks.

## Français

Choisir **Soutenir le projet** depuis la ferme ou les flux. Sélectionner une des 13 initiatives puis un don test ponctuel ou mensuel en euros. Le serveur contrôle le montant. Le nom reste privé par défaut. Un compte vérifié permet la publication volontaire du nom, son retrait, la gestion des préférences et la consultation des paiements. Stripe recueille les coordonnées de paiement. Sans compte, télécharger la première confirmation vérifiée dans le même onglet au retour de Stripe pendant 24 heures au maximum. Aucun reçu fiscal.

**Mécénat** et **Devenir investisseur** créent deux types de contacts distincts. Un investisseur peut demander un rendez-vous. Aucune vente de titres, transaction ou promesse de rendement. **Transparence** affiche les actualités et dépenses approuvées. Les montants issus des événements vérifiés restent des données de test. Aucun objectif réel ni encaissement réel n’a été communiqué.

### Installation et exploitation

1. Avec Node 24, lancer `npm ci`, copier `.env.example` dans `.env`, puis lancer `npm run dev` et `npm run api` dans deux terminaux. Respecter APP_ORIGIN sans barre finale. Sans DATABASE_URL, les données PGlite disparaissent à l’arrêt.
2. Pour conserver les essais, utiliser une base PostgreSQL dédiée avec TLS vérifié, éventuellement chez Supabase. Lancer `node --env-file=.env server/migrate.js` avant l’API. Seul le serveur utilise le rôle propriétaire. La fonction Vercel exige le mode test et refuse la production.
3. Configurer Supabase Auth par code numérique envoyé par courriel, avec limitation des envois et clé publique. Après connexion, un opérateur habilité attribue les rôles dans profiles par UUID vérifié. Réserver les PDF au compartiment privé investors, sans accès direct. Associer chaque fichier au profil autorisé dans documents. Garder la clé de service sur le serveur.
4. Configurer Stripe en mode test, son portail et les événements indiqués dans la section anglaise vers /api/webhook. Renseigner le secret de signature. Vérifier les doublons et les annulations. La gestion intégrée des abonnements exige un compte associé. Pour les visiteurs sans compte, configurer séparément la connexion au portail Stripe.
5. Planifier `npm run worker` avec une base persistante. Les confirmations Resend sont limitées à TEST_RECIPIENT. Purge des demandes après douze mois, des compteurs après un jour et des notifications envoyées après trente jours. Les demandes d’effacement nécessitent une intervention incluant les prestataires et les sauvegardes. Faire valider les durées comptables.

Depuis Mon compte, les éditeurs gèrent les textes bilingues et la publication. Les titres et descriptions sont publics dès l’enregistrement. La finance suit les paiements, remboursements, dépenses, engagements mensuels et exports en centimes. L’administrateur suit également les contacts, profils, demandes, relevés et journaux. Contrôler tout remboursement postérieur à une dépense.

Lancer `npm test` et `npm run build`. Avec Vite sur localhost:5173, arrêter l’API puis lancer `npm run test:e2e` avec Chromium. Les services locaux sur les ports 4242 et 4243 simulent les prestataires. Vérifier séparément le paiement Stripe de test, la connexion Supabase, le stockage privé et les courriels hébergés.

## Calendar and farm shop / Calendrier et boutique

Use **My account** to sign in by email and edit your profile. The app session lasts 30 minutes and survives refresh. Sign out on shared devices. **Administration → Manage users** can suspend a member or change a non-admin role. A trusted database operator must provision the first administrator. Keep the Supabase identity and application access settings aligned.

In **Inventory and calendar**, enter a unique product code or a consistent code for each bookable resource. A resource cannot have overlapping slots. Enter dates in UTC. Customers see Paris time. Publish only test offers. Quantity means remaining stock or places, excluding pending and confirmed orders. Existing requests for information remain separate. Use **Bookings and orders** to review each new submission. Complete services only after their end. No stock, dates or prices are seeded.

Dans **Mon compte**, se connecter par code envoyé par courriel et modifier le profil. La session dure 30 minutes et persiste après actualisation. Se déconnecter sur un appareil partagé. **Administration → Gérer les utilisateurs** permet de suspendre un membre ou de modifier son rôle hors administration. L’opérateur de la base crée le premier administrateur. Vérifier également les droits dans Supabase.

Dans **Stocks et calendrier**, choisir un code unique par produit ou un code stable par ressource réservable. Les créneaux d’une même ressource ne peuvent se chevaucher. Saisir les horaires en UTC, affichés au public à l’heure de Paris. Publier uniquement des offres de test. Saisir la quantité restante après déduction des demandes en attente et confirmées. Les demandes de renseignements restent distinctes. Dans **Réservations et commandes**, examiner les demandes et terminer les services après leur fin. Aucun stock, date ou prix prédéfini.
