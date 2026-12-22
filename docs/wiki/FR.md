# Faverton · Guide français

[Wiki](README.md) · [English](EN.md) · [Répertoire des vues](Modules.md) · [Réseau](Network.md)

Une personne pourrait dormir en yourte, participer à un atelier artistique et déguster les herbes de la ferme. Ces activités mobiliseraient les mêmes ressources en eau, en électricité et en personnel. Faverton les relie pour identifier les besoins communs avant de choisir un site ou une capacité d’accueil. La [ferme en Normandie](../fr/PROJECT_CONTEXT.md) reste à l’étude. Le site permet de visiter une maquette, sans attester de la mise en service des installations.

## Architecture

| Composante | Fonctionnement actuel | Références |
|---|---|---|
| Navigation | Vite compile une application React. Le visiteur choisit une langue, puis l’un des cinq espaces. Il peut sélectionner un repère numéroté ou suivre la visite guidée. | [Application](../../src/main.jsx) · [Dépendances](../../package.json) |
| Scène | React Three Fiber affiche le paysage, les bâtiments et les équipements conçus avec Three.js. La caméra cadre le sujet choisi à côté de sa fiche. | [Paysage](../../src/Landscape.jsx) · [Caméra](../../src/Closeup.js) · [Parcours](../../src/Walk.js) |
| Contenu | L’espace et le numéro local déterminent la fiche bilingue. Le plan et la visite en images utilisent le même contenu. Sans WebGL, une image enregistrée remplace le gros plan en temps réel. | [Fiches](../../src/modules.js) · [Repères](../../src/ModulePins.jsx) · [Affichage](../../src/Display.jsx) |
| Services | Le catalogue propose une estimation solaire indicative. Les réservations, paiements et comptes clients restent à développer. | [Services](../../src/Services.jsx) |

Les [17 vues](Modules.md) présentent les activités. Le [graphe de ressources](../../RESOURCE_FLOWS.json) décrit leurs dépendances. Par exemple, la fiche hébergement regroupe les mini-maisons et les yourtes. Chacune a ses propres rejets d’eaux usées. Attribuer tous les visiteurs aux deux types de logement doublerait les effectifs.

Le graphe compte 38 nœuds prévus, sept sous conditions et trois à l’étude. Ces derniers correspondent à l’aquaponie, au safran et aux microalgues. Les microalgues n’ont aucune liaison renseignée. Les 48 ancrages de scène sont vides. Le [répertoire](Modules.md) propose des correspondances à vérifier. Conserver les identifiants du graphe lors des traductions et des changements de numérotation.

## Flux de ressources

Chaque flèche va du fournisseur au destinataire. Un trait continu indique un flux prévu et des pointillés indiquent un flux sous conditions. Le statut de la liaison est indépendant de celui des deux nœuds. Aucune quantité n’est renseignée pour les 118 liaisons. Leur nombre ne permet donc pas de conclure à l’autonomie de la ferme.

```mermaid
flowchart LR
  solar[Panneaux solaires] --> hub[Gestion énergétique]
  hub --> kitchen[Restaurant]
  crops[Hydroponie] --> kitchen
  kitchen --> waste[Déchets organiques]
  waste -.-> digester[HomeBiogas]
  digester --> gas[Biogaz]
  gas --> kitchen
  gas -.-> generator[Groupe électrogène compatible]
  generator -.-> hub
```

- **Énergie.** Le solaire, l’éolien et la rivière alimenteraient le réseau interne. Comparer production et consommation sur une même période avant d’envisager stockage, revente ou recharge de véhicules. HomeBiogas fournit du gaz pour la cuisson. Produire de l’électricité exigerait un volume de gaz suffisant, un traitement et un groupe électrogène compatible.
- **Eau.** Séparer les eaux pluviales, grises et noires. Les filières envisagées pour la pluie et les eaux grises nécessitent chacune un traitement et des contrôles adaptés à l’usage avant stockage ou irrigation. L’assainissement des eaux noires reste à étudier. La liaison vers le digesteur représente une hypothèse et ne vaut pas autorisation de raccordement.
- **Aliments et nutriments.** Les récoltes peuvent alimenter la cuisine, la boutique ou la transformation. Le conditionnement relie les produits transformés aux circuits de distribution. Le compostage et la méthanisation sont deux voies possibles pour les résidus. Vérifier la qualité du digestat et les usages agricoles autorisés avant de le compter comme apport nutritif.
- **Visiteurs et formation.** Séjours, ateliers, restauration et événements accueilleraient le public. La formation tire aussi des connaissances des systèmes de production. Le [réseau](Network.md) distingue la transmission de savoirs de la fourniture d’électricité au même destinataire.

[Catalogue complet des entrées et sorties](../fr/MODULES.md)

## Modèle économique

Construire un [scénario](../fr/BUSINESS_MODEL.md) à partir des volumes vendus. Suivre récoltes par produit et canal de vente, nuitées par type de logement, repas servis, abonnements de coworking et places en atelier. Déduire les denrées utilisées en cuisine avant d’estimer les quantités disponibles en boutique. Les ventes de poisson et d’électricité ainsi que la recharge restent hypothétiques. Distinguer aides, investissements et financement participatif du chiffre d’affaires.

**Exemple de calcul.** Le [Festival des cultures du monde](../fr/CULTURAL_FESTIVAL.md) prévoit deux week-ends par mois, soit 24 par an, chacun consacré à un pays différent. Le dîner du vendredi, les trois repas du samedi et les deux repas du dimanche représentent six repas par personne pour deux nuits. Pour *N* participants au forfait, prévoir *6N* repas et *2N* nuitées individuelles. Comptabiliser le forfait une seule fois. Seuls les suppléments achetés séparément s’ajoutent aux recettes. Vérifier les capacités de cuisine et d’hébergement, les cachets artistiques, les effectifs et la collecte des déchets avant toute mise en vente. Pays, dates, tarifs et capacité restent à confirmer.

## Feuille de route

| Étape | Éléments à vérifier avant de poursuivre |
|---|---|
| 1 · Repérer les installations | Examiner chaque correspondance, renseigner un ancrage ou justifier son absence, puis tester la navigation. |
| 2 · Explorer les flux | Relier la scène au graphe. Tester les filtres indépendants, les particules directionnelles, les pointillés conditionnels, les entrées et sorties, la légende accessible, les animations réduites et la liste sans WebGL. |
| 3 · Préparer les services | Ajouter les services manquants et un calendrier avec pays, menu, artistes, dates et état des réservations. Indiquer les disponibilités uniquement après confirmation. |
| 4 · Valider la faisabilité | Documenter le bilan énergétique, le raccordement, la recharge, le générateur, les analyses d’eau, l’assainissement et le digestat. |
| 5 · Décider de la publication | Confronter la demande saisonnière aux besoins de personnel, aux coûts alimentaires et énergétiques et aux investissements. Recenser les autorisations, tester sur mobile et ordinateur et obtenir l’accord de mise en production. |

[Feuille de route initiale](../fr/ROADMAP.md) · [Retour au wiki](README.md)
