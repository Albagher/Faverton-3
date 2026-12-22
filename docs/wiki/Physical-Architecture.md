# Physical architecture and 3D expansion / Architecture physique et extension 3D

Status: proposed, not construction approval. / Statut : proposition, sans autorisation de construction.

## English
Retain the five existing navigation areas and 17 interactive views. Add independently selectable facilities within them, without treating every resource node as a building.

| Existing area | Existing views | Proposed additions |
|---|---|---|
| Green Energy | Solar, hydro, wind, biogas | Energy hub, battery storage, EV charging, conditional compatible biogas generator |
| Sustainable Agriculture | Nursery, hydroponics, aquaponics | Orchard, saffron greenhouse, processing and packaging |
| Arts & Learning | Artist residencies, field workshops, family days | Farmer training and technology transfer centre, seminar hall, artist studio, cultural festival plaza, sustainable equipment showroom |
| Nature & Hospitality | Accommodation, coworking, dining, local products | Separate tiny-house and yurt views, local market, outdoor coworking |
| Circular Resources | Rainwater, irrigation, composting | Greywater treatment, separate blackwater sanitation, waste collection, digestate treatment |

### Implementation priorities
1. Energy hub
2. Water treatment and recycling centre
3. Farmer training and technology transfer centre
4. World Culture Festival plaza (24 proposed themed weekends annually)
5. Artist studio
6. Sustainable equipment showroom and advisory services
7. Processing and packaging centre
8. Local market
9. EV charging station
10. Specialist saffron greenhouse (conceptual)

Shared spaces: seminar and training rooms, gallery and studio where appropriate, processing and packaging. Digital services: online sales, reservations, impact dashboard and smart farm monitoring. Technical facilities need not be public buildings.

Preserve the 48-node, 118-edge resource graph and stable IDs. Map actual scene anchors before drawing directional animated flows for electricity, water, gas, nutrients, waste, products and knowledge. Keep conditional links dashed. HomeBiogas supplies cooking gas; electricity requires a separate compatible generator and feasibility validation. Keep rainwater, greywater and blackwater separate. Preserve bilingual navigation, accessibility, mobile and non-WebGL fallback. Do not invent capacities or imply operational status. No production deployment or main merge without approval.

## Français
Conserver les cinq espaces de navigation et les 17 vues interactives existantes. Ajouter des installations sélectionnables séparément sans assimiler chaque nœud de ressources à un bâtiment.

| Espace existant | Vues existantes | Ajouts proposés |
|---|---|---|
| Énergies vertes | Solaire, hydraulique, éolien, biogaz | Centre de gestion énergétique, batteries, recharge électrique, groupe électrogène biogaz compatible sous conditions |
| Agriculture durable | Pépinière, hydroponie, aquaponie | Verger, serre de safran, transformation et conditionnement |
| Arts et formation | Résidences d’artistes, ateliers agricoles, familles | Centre de formation et transfert technologique, salle de séminaire, atelier artistique, place du festival, showroom d’équipements durables |
| Nature et accueil | Hébergement, coworking, restauration, produits locaux | Vues distinctes des tiny houses et yourtes, marché local, coworking extérieur |
| Ressources circulaires | Eau pluviale, irrigation, compostage | Traitement des eaux grises, assainissement séparé des eaux noires, collecte des déchets, traitement du digestat |

### Priorités de réalisation
1. Centre de gestion énergétique
2. Centre de traitement et recyclage de l’eau
3. Centre de formation agricole et transfert technologique
4. Place du festival des cultures du monde (24 week-ends thématiques proposés par an)
5. Atelier artistique
6. Showroom d’équipements durables et conseil
7. Centre de transformation et conditionnement
8. Marché local
9. Station de recharge électrique
10. Serre spécialisée de safran (concept)

Espaces mutualisés : formation et séminaires, galerie et atelier selon les besoins, transformation et conditionnement. Services numériques : vente en ligne, réservations, tableau de bord d’impact et suivi agricole intelligent. Les installations techniques ne nécessitent pas toutes un bâtiment accessible au public.

Conserver le graphe de 48 nœuds et 118 liaisons et ses identifiants stables. Définir les ancrages réels de la scène avant d’afficher les flux animés directionnels d’électricité, d’eau, de gaz, de nutriments, de déchets, de produits et de connaissances. Représenter les flux conditionnels en pointillés. HomeBiogas fournit du gaz de cuisson ; la production électrique nécessite un générateur compatible séparé et une étude de faisabilité. Séparer les eaux pluviales, grises et noires. Préserver la navigation bilingue, l’accessibilité, le mobile et le mode sans WebGL. Ne pas inventer de capacités ni présenter les installations comme opérationnelles. Aucun déploiement en production ni fusion vers main sans accord.

References / Références: [Wiki](README.md), [Views / Vues](Modules.md), [Network / Réseau](Network.md), [Resource graph](../../RESOURCE_FLOWS.json).
