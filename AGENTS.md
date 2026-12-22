# Codex instructions / Instructions Codex
Read docs/en or docs/fr and RESOURCE_FLOWS.json before changes. / Lire les documents et le graphe avant modification.
Use the graph as the conceptual source of truth; preserve stable IDs and bilingual labels. / Conserver les identifiants et libellés bilingues.
Inspect the existing scene; map anchors rather than rebuilding. / Réutiliser la scène existante.
Work on feature/frontend-3d only after confirming branch; never merge or deploy production without approval. / Ne pas fusionner ni déployer en production sans accord.
Show directional particles, independent filters, selected-node inputs/outputs, dashed conditional links, accessible legend, mobile and non-WebGL fallback. / Afficher flux directionnels, filtres, détails, pointillés conditionnels et alternative accessible.
Never invent measurements or claim operational status. HomeBiogas (https://www.homebiogas.com) supplies gas, not direct electricity; a compatible generator is conditional. Use official imagery only when permitted. Separate greywater, blackwater and rainwater; validate reuse and digestate. / Ne pas inventer de mesures ; valider générateur, assainissement, réutilisation et digestat.
Run existing tests and report changes and limitations. / Exécuter les tests et signaler les limites.

## Fundraising sandbox / Collecte en mode test
- Use Node 22.12+ or 24, npm ci, npm test and npm run build. Run npm run test:e2e against local Vite with ports 4242 and 4243 free. / Tester avec Vite local et les ports 4242 et 4243 libres.
- Keep provider secrets server-only. Preserve raw webhook bytes, replay checks, role checks and RLS. Never place private documents under public/. / Garder les secrets côté serveur, les contrôles de signature, de rôle et de rejeu ainsi que la sécurité par ligne. Aucun document privé dans public/.
- Use fictitious sandbox data only. Keep donations separate from commercial requests and investments. Never enable live payments, promise returns or issue tax receipts. / Utiliser des données fictives. Séparer dons, commerce et investissement. Aucun paiement réel, rendement promis ou reçu fiscal.
- See docs/wiki/Platform.md for migrations, roles, privacy and testing. / Consulter ce guide avant toute migration ou modification des accès.
