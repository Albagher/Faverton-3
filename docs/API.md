# Sandbox API and database / API et base de test

Vite proxies /api to the local Node server. On Vercel the entry is [api/[action].js](../api/%5Baction%5D.js). Use same-origin JSON POST, except Stripe sends raw signed bytes. GET responses are private and uncached. The browser uses an HttpOnly session. API clients can also supply a Supabase bearer token. The server verifies it via Auth and reads the role from PostgreSQL. Errors expose a numeric status only. Typical errors are 400 for invalid input, 401 for missing authentication, 403 for denied access, 409 for conflicting state, 429 for throttling and 503 for disabled services.

Vite transmet /api à Node. Les écritures JSON exigent la même origine, sauf les événements Stripe signés. Les réponses privées ne sont pas mises en cache. Le navigateur utilise une session HttpOnly. Les clients API peuvent également utiliser un jeton Supabase (Bearer). Le serveur vérifie le jeton avec Auth puis lit le rôle en base. Les erreurs ne renvoient que le code HTTP.

| Route under /api | Access / Accès | Contract / Contrat |
|---|---|---|
| GET public | All / Tous | Campaign catalogue, approved test figures, recognition, available login method, optional own profile / Catalogue, chiffres de test publiés, noms consentis et profil courant |
| POST checkout | Guest or member / Visiteur ou membre | UUID key, campaign, integer amount in EUR cents (100–1000000), frequency once or monthly, lang en/fr, consent "on". Signed-in members can add recognize "on" and name. Returns hosted URL and receipt capability / Montant en centimes, consentement requis, nom public facultatif avec compte |
| POST receipt | Checkout session holder / Détenteur de la session | receipt from checkout in same tab, valid 24 hours from creation. Returns first verified amount and date without contact details / Première confirmation sans coordonnées |
| POST webhook | Stripe | Stripe-Signature, test events only / Événements de test signés |
| POST leads | All / Tous | channel invest or sponsor, campaign, name, email, message, lang, consent "on", optional meeting "on" for investors / Demande de contact sans paiement |
| GET history | Member / Membre | Own payments, requests and authorized document titles / Paiements, demandes et documents autorisés |
| POST preferences | Member / Membre | Boolean updates, withdraw, erase / Actualités, retrait du nom, demande d’effacement |
| POST portal | Owner / Titulaire | Donation UUID → Stripe test customer portal / Gestion de l’abonnement |
| POST document | Investor or admin + owner / Investisseur ou administrateur titulaire | Integer id → private PDF URL for 60 seconds / URL temporaire |
| GET dashboard | Staff / Équipe | Role-filtered report / Rapport selon le rôle |
| POST campaign | Editor or admin / Éditeur ou admin | id, en, fr, image under /views, optional HTTPS video, bilingual description and update objects, target cents or null, published boolean. Text is public immediately. Publication controls figures, expenditure and updates / Texte public immédiatement, chiffres, dépenses et actualités sous contrôle |
| POST allocation | Finance or admin | campaign, amount in cents, note with en/fr. Cannot exceed current net balance / Dépense plafonnée au solde net disponible |
| POST reconcile, refund | Finance or admin | PaymentIntent id. Refresh recorded payment or request full test refund / Vérification ou remboursement intégral |
| POST lead-status | Admin | id, status new/contacted/closed / Suivi des contacts |
| POST request | Member / Membre | item tiny/yurts/herbs/teas/workshop/community, quantity 1–20, requested date YYYY-MM-DD / Demande sans engagement |
| POST review | Admin | id, status review/closed / Suivi des demandes |

## Schema / Schéma

[001](../server/001.sql) · [002](../server/002.sql) · [Migration runner](../server/db.js) · [Validation](../server/service.js)

- **profiles** links a confirmed Supabase UUID to one local role and preferences. **documents** maps a single owner to a private object. Only a trusted database operator can appoint administrators or register PDFs. / Un rôle par compte vérifié. Nomination des administrateurs et attribution des PDF réservée à l’opérateur de la base.
- **nodes**, **relationships**, **facilities** mirror the conceptual graph. Rerunning migrations upserts source IDs without removing older data. **observations** stores dated readings with source, unit and node for admin review. No synthetic measurements. / Le graphe est synchronisé par identifiant. Les relevés administratifs sont datés et sourcés.
- **campaigns** stores bilingual JSON and targets. **donations** stores checkout intent and optional subscription. **payments** is keyed by PaymentIntent. **refunds** tracks provider refund IDs. **allocations** records expenditures. All values use integer EUR cents. Net raised equals captured amounts less refunds. Active monthly commitments are separate from receipts. / Les dons et abonnements sont distincts des encaissements nets et des dépenses. Tous les montants sont en centimes.
- **events** deduplicates provider events transactionally. **audit** records staff actions. **notifications** queues confirmations. **limits** counts bursts. **leads** separates investor and sponsor inquiries. **requests** tracks service interest. / Déduplication transactionnelle des événements, journal des actions, file des confirmations, limitation des demandes et séparation des contacts.
- RLS is enabled without browser policies. Use a dedicated test database and trusted server connection with table-owner permissions. Never connect the browser to the database owner. / Sécurité par ligne sans politique d’accès direct. Seul le serveur utilise le rôle propriétaire de la base de test.

## Accounts, calendar and farm shop / Comptes, calendrier et boutique

[Migration 003](../server/003.sql) · [Business rules / Règles](../server/commerce.js) · [Session lifecycle / Sessions](../server/sessions.js)

All actions below use same-origin JSON POST under /api. No live orders or charges. / Toutes les actions ci-dessous utilisent POST JSON de même origine sous /api. Aucune vente ni facturation réelle.

| Action | Access / Accès | Contract / Contrat |
|---|---|---|
| otp | Public | POST email for a Supabase code. / Envoyer un code Supabase par courriel. |
| login | Verified email / Courriel vérifié | POST email and token, or use a Supabase bearer token. Issues a 30-minute HttpOnly cookie. / Envoyer email et token ou un jeton Supabase. Cookie HttpOnly de 30 minutes. |
| logout | Current browser / Navigateur actuel | Revoke the current application cookie and session. / Révoquer la session locale et son cookie. |
| profile | Member / Membre | displayName, 1–80 characters / caractères |
| access | Admin | id, role (donor, investor, editor, finance), suspended boolean. Revokes application sessions. No modifying administrators or yourself. / Ferme les sessions. Impossible de modifier les administrateurs ou son propre compte. |
| offer | Admin | kind (service or product), code, label {en,fr}, price in EUR cents, available, listed. Services require starts and ends in UTC. / Prix en centimes et quantité restante. Créneaux en UTC obligatoires pour les services. |
| inventory | Admin | id, version, label, price, available, listed. Reload on conflict. / Recharger après conflit de version. |
| place | Member / Membre | UUID key, kind and lines [{offer, quantity, price}]. Reuse the key for identical retries. One service or up to 30 products, 1–20 units per line. / Même clé pour une nouvelle tentative identique. Un service ou 30 produits maximum, 1 à 20 unités par ligne. |
| transition | Owner or admin / Titulaire ou admin | key and state. Admin confirms or completes. Owner may cancel an open order or a future reservation. / Le gestionnaire confirme ou termine. Le titulaire peut annuler une commande ouverte ou une réservation future. |

GET public returns listed offers and future slots. GET history returns the member’s purchases. GET dashboard includes all listings, orders and bookings only for administrators. A pending purchase reserves capacity immediately. Cancellation restores it once. Payment is outside this workflow. No automatic expiry of pending purchases is configured.

GET public renvoie les offres publiées et les créneaux futurs. GET history fournit les achats du membre. Seuls les administrateurs voient l’ensemble des commandes et réservations dans GET dashboard. La demande réserve immédiatement le stock ou la capacité. L’annulation le restitue une seule fois. Aucun paiement ni délai d’expiration automatique des demandes.

[Supabase setup / Configuration Supabase](wiki/Supabase.md) · [Direct access restrictions / Restrictions des accès directs](../server/004.sql)

GET /api/session returns the current profile or null. Private APIs check the role in PostgreSQL on every request. Authentication failures use HTTP 401 and insufficient permissions use 403.

GET /api/session renvoie le profil courant ou null. Les routes privées vérifient le rôle dans PostgreSQL à chaque requête. Une authentification absente donne 401 et des droits insuffisants donnent 403.
