# Resource flows · Flux de ressources

[English](#english) · [Français](#français) · [48 nodes / nœuds · 118 links / liaisons](Network.md)

## English

Open **Resource flows** from the overview or an area. The overview starts at the training centre. Select **All sites** for the whole network, or choose **Facility or node** to hide unrelated routes. Follow an input upstream or an output downstream by selecting its row. For example, choose the energy hub and follow its electricity output to farmer training. **Back** or Escape returns to the farm.

Expand **Filters & legend** on a phone. Choose **None**, then enable electricity and biogas to trace the proposed conversion chain. HomeBiogas supplies gas. Electricity generation requires a compatible generator. The 26 dashed links require validation. Solid lines represent plans. Arrowheads show direction even when paused. Particle speed conveys no quantity. Reduced motion starts paused.

Use **Inspect in 3D** at the ten numbered facilities below. Without WebGL, **View image** opens a rendered still. The diagram, filters and keyboard-accessible lists remain available.

| Facility | Installation | Graph ID / Identifiant |
|---|---|---|
| Energy hub | Pôle énergétique | `energy_hub` |
| Water treatment and recycling | Traitement et recyclage de l’eau | `treatment` |
| Farmer training and technology transfer | Formation agricole et transfert de technologies | `training` |
| World Culture Festival plaza | Place du festival des cultures du monde | `festival` |
| Artist studio | Atelier d’artiste | `artists` |
| Equipment showroom and advice | Exposition de matériel et conseil | `training` (shared / partagé) |
| Processing and packaging | Transformation et conditionnement | `processing`, `packaging` |
| Local market | Marché local | `market` |
| EV charging | Recharge électrique | `ev` |
| Saffron greenhouse | Serre de safran | `saffron` |

[RESOURCE_FLOWS.json](../../RESOURCE_FLOWS.json) supplies the labels, colours, routes and 48 scene coordinates. These are illustrative positions. External services use reference points. The showroom has its own view and shows training links because it lacks a separate node. Switch to packaging to trace distribution. Microalgae has no recorded links. Keep rainwater, greywater and blackwater separate. Validate reuse and digestate quality before agricultural use.

## Français

Ouvrir **Flux de ressources** depuis la vue générale ou un espace. La vue générale commence au centre de formation. **Tous les sites** affiche le réseau entier. Choisir une **Installation ou nœud** pour isoler ses flux. Sélectionner une entrée pour remonter à la source ou une sortie pour rejoindre sa destination. Par exemple, suivre la sortie électrique du pôle énergétique vers la formation agricole. **Retour** ou Échap ramène à la ferme.

Sur téléphone, ouvrir **Filtres et légende**. Choisir **Aucune**, puis activer l’électricité et le biogaz pour suivre la conversion envisagée. HomeBiogas fournit du gaz. La production électrique exige un générateur compatible. Les 26 liaisons en pointillés restent à valider. Les traits pleins indiquent les flux prévus. Les flèches restent visibles en pause. La vitesse ne représente aucun débit. Si la réduction des animations est activée, la lecture démarre en pause.

Pour les dix installations du tableau, choisir **Voir en 3D**. Sans WebGL, **Voir l’image** ouvre une vue fixe. Le schéma, les filtres et les listes accessibles au clavier restent disponibles.

[RESOURCE_FLOWS.json](../../RESOURCE_FLOWS.json) fournit les libellés, les couleurs, les liaisons et les 48 positions indicatives. Des repères représentent les services externes. La salle d’exposition dispose de sa propre vue et reprend les flux de la formation faute de nœud distinct. Passer au conditionnement pour suivre la distribution. Les microalgues restent sans liaison. Séparer eaux pluviales, grises et noires. Valider la réutilisation de l’eau et la qualité du digestat avant tout usage agricole.

## Routing / Tracé

The [router](../../src/corridors.js) scores right-angle lanes by distance, bends, marker proximity, overlap and crossings. A dark separator shows which line passes above another. This is a projected diagram. Marker clearance approximates building footprints. Thick strokes indicate physical resources and thin strokes indicate knowledge, visitors or services. Focus or hover a list entry to isolate it. Choose **Support the Project** to see the related initiative.

Le [tracé](../../src/corridors.js) privilégie les parcours orthogonaux courts et pénalise les virages, les obstacles, les superpositions et les croisements. Un contour sombre sépare les niveaux aux croisements. Les repères donnent une approximation de l’emprise des bâtiments. Traits épais pour les ressources physiques, fins pour les connaissances, visites et services. Survoler une liaison ou la sélectionner au clavier pour l’isoler. Choisir **Soutenir le projet** pour découvrir l’initiative correspondante.
