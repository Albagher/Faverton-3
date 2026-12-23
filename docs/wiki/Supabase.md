# Supabase Auth · Accès Supabase

[Sandbox / Mode test](Platform.md) · [API](../API.md) · [Configuration](../../.env.example)

## English

Use a dedicated sandbox. Keep all settings in the server's environment. Auth is disabled on production along with the rest of the sandbox API.

1. Choose one database setup method. For an empty Supabase project, run `node tools/supabase-setup.mjs > setup.sql` from the repository after `npm ci`. The exporter tests the script on temporary PostgreSQL before printing it. Run the file once in the project's SQL Editor. For an existing Faverton installation, use `node --env-file=.env server/migrate.js` instead. Check the target database first. The migration synchronizes the farm graph.
2. Enable the Email provider and email signup in Supabase Auth. In the **Magic Link** and **Confirm signup** email templates include the numeric code placeholder `{{ .Token }}`. Use a 6–10 digit code. Configure delivery, expiration and rate limits. The client asks for a code rather than opening a link.
3. Set DATABASE_URL to the sandbox PostgreSQL connection with verified TLS, SUPABASE_URL to the matching HTTPS project origin without a trailing slash, and SUPABASE_ANON_KEY to the publishable key. Set FUNDRAISING_MODE=sandbox and APP_ORIGIN to the exact browser origin. No service key is needed for login. Use dedicated test addresses only.
4. Run `npm run api` and `npm run dev` in separate terminals. Open [Sign in](http://localhost:5173/#login). A first verified login creates an unprivileged donor profile. A database operator can assign the first admin after checking the exact Auth UUID. Never trust a role from a request, email or user metadata.
5. Check [My account](http://localhost:5173/#account) and [Administration](http://localhost:5173/#admin) in separate browser profiles. A member can see their own account and should be denied staff access. Test a valid code, an invalid one, page reload, sign-out and suspension. Run `npm run test:e2e` with Vite running and the API stopped for the local simulation.

The app issues its own 30-minute HttpOnly cookie. Logout revokes that browser session. A role change or suspension in Faverton revokes local sessions. A Supabase-only change may leave an existing local session valid until expiry, so also suspend access in Faverton for immediate revocation. Private data is authorized server-side on each request. Tab focus and periodic checks refresh the visible session.

## Français

Utiliser un projet de test dédié. La configuration reste côté serveur. Les services de test, y compris la connexion, restent désactivés en production.

1. Sur un projet vide, après `npm ci`, lancer `node tools/supabase-setup.mjs > setup.sql`. Le script teste le SQL en local. Exécuter le fichier une seule fois dans SQL Editor. Sur une installation Faverton existante, vérifier la base cible et utiliser plutôt `node --env-file=.env server/migrate.js`. Cette migration synchronise le graphe.
2. Activer le fournisseur Email et les inscriptions dans Supabase Auth. Insérer `{{ .Token }}` dans les modèles **Magic Link** et **Confirm signup**. Utiliser un code de 6 à 10 chiffres et configurer l’envoi, l’expiration et les limites.
3. Renseigner DATABASE_URL avec la connexion PostgreSQL de test sous TLS vérifié. Utiliser l’origine HTTPS du même projet sans barre finale pour SUPABASE_URL et sa clé publiable pour SUPABASE_ANON_KEY. Définir FUNDRAISING_MODE=sandbox et APP_ORIGIN selon l’origine exacte du navigateur. La connexion ne nécessite pas de clé de service.
4. Lancer `npm run api` et `npm run dev` dans deux terminaux. Ouvrir [Connexion](http://localhost:5173/#login). Le premier accès vérifié crée un profil de donateur. Seul un opérateur habilité attribue le premier accès administrateur après vérification de l’UUID Auth.
5. Tester [Mon compte](http://localhost:5173/#account) et [Administration](http://localhost:5173/#admin) dans deux profils distincts. Vérifier le refus d’accès administratif pour le membre, les codes valides et invalides, le rechargement, la déconnexion et la suspension. Pour la simulation locale, conserver Vite actif, arrêter l’API et lancer `npm run test:e2e`.

Le cookie HttpOnly de Faverton dure 30 minutes. Une déconnexion révoque la session du navigateur. Un changement de rôle ou une suspension dans Faverton révoque les sessions locales. Une modification dans Supabase seul peut laisser une session active jusqu’à expiration. Pour une révocation immédiate, suspendre également le compte dans Faverton. Chaque requête privée est contrôlée par le serveur.
