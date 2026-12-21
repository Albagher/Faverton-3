# Faverton • Interactive farm / Ferme interactive

## English

Use feature/frontend-3d. With Node 24, run `npm install --no-package-lock`, then `npm run dev`. Run `npm run build` for Vercel. No lockfile or test and lint scripts are provided. Test WebGL2 and the SVG map, both languages, five destinations, guided navigation, motion controls and scrolling at phone and desktop sizes.

The overview leads from the river and energy systems through cultivation and recycling to the workshop terrace and guest houses. Drag to orbit and pinch or scroll to zoom. Select a numbered marker or building to enter a chapter. Scroll through its camera path and use Overview to return.

Landscape.jsx batches original seeded geometry by shape and material. Local coordinates in each Estate are relative to the zone anchors in main.jsx. The river follows the terrain function. A time uniform moves ripples downstream and a localized disturbance suggests a wake. Rotation and water speed are illustrative, without fluid simulation. Lighting uses an outdoor HDR environment, a warm directional sun and atmospheric fog. See the material credits below. Waterotor and HomeBiogas are conceptual references only. Equipment and facilities are proposals, with no verified dimensions or performance.

## Français

Utiliser la branche feature/frontend-3d avec Node 24. Exécuter `npm install --no-package-lock`, puis `npm run dev`. Pour Vercel, lancer `npm run build`. Le dépôt ne fournit ni fichier de verrouillage ni scripts de test ou de lint. Vérifier WebGL2 et la carte SVG, les deux langues, les cinq destinations, la visite guidée, les animations et le défilement sur ordinateur et mobile.

La visite relie la rivière et les installations énergétiques aux cultures, au recyclage, à la terrasse de formation et aux hébergements. Faire glisser pour tourner, pincer ou utiliser la molette pour zoomer. Sélectionner un repère ou un bâtiment, puis faire défiler le chapitre. Le bouton Vue générale ramène à la ferme.

Landscape.jsx regroupe les géométries procédurales originales par forme et matériau. Les coordonnées de chaque Estate dépendent des points définis dans main.jsx. La rivière suit le relief. Le shader anime les rides vers l’aval et suggère un sillage localisé, sans simulation hydraulique. L’éclairage associe une carte HDR extérieure, un soleil chaud et de la brume. Les sources des matériaux figurent ci-dessous. Waterotor et HomeBiogas servent de références conceptuelles. Les équipements et bâtiments sont envisagés, sans dimensions ni performances validées.

SwiftShader and llvmpipe start in reduced motion to avoid saturating software WebGL. Use the motion toggle below the scene to enable animation. Hardware WebGL follows the operating system preference.

Avec SwiftShader et llvmpipe, les animations sont réduites par défaut pour limiter la charge du rendu logiciel. Le bouton sous la scène permet de les activer. Le rendu matériel suit les préférences du système.

## Golden hour / Heure dorée

Surfaces.js generates leaf cutouts, ground grain and a soft foundation shadow mask in the browser. The mask uses world coordinates. Update its footprints when moving buildings. A 512 × 512 Three.js Reflector renders the opposite bank and bridge. When the camera is stationary, the reflection updates at most ten times per second while the ripple shader runs on every animated frame. The sun direction in the water shader follows the directional light in main.jsx. Keep both in sync when changing the time of day.

Surfaces.js génère dans le navigateur les découpes du feuillage, le grain du sol et les ombres de contact. Les empreintes de ce masque sont en coordonnées monde et doivent suivre les déplacements des bâtiments. Un Reflector de Three.js de 512 × 512 pixels restitue la rive opposée et le pont. À caméra fixe, le reflet est recalculé au maximum dix fois par seconde et les rides évoluent à chaque image animée. En cas de changement d’heure, ajuster ensemble la direction du soleil dans le shader de l’eau et celle de la lumière dans main.jsx.

## Pavilion walk / Promenade au pavillon

Select **Walk the farm** in the 3D overview. Each button advances one stop, from the stone lane to the terrace and into the seminar room. Overview exits at any point. The illustrated map retains its original five destinations. The recording informed the palette and movement only. The custom geometry and lantern halos are combined with CC0 surface scans.

In **Visiter à pied**, chaque clic avance d’une étape, de l’allée pavée à la terrasse puis à la salle de formation. **Vue générale** permet de quitter la promenade à tout moment. La carte illustrée conserve ses cinq destinations. La vidéo a servi de référence pour les couleurs et les déplacements. La géométrie et les halos sont associés à des textures CC0.

Walk.js stores eye and target curves in world coordinates. Reduced motion skips interpolation. Run `node --test tests/walk.test.mjs` with Node 24 to check both modes and the doorway crossing.

Walk.js définit les trajectoires de la caméra et du point visé en coordonnées monde. Le mode à animations réduites passe directement à chaque étape. Avec Node 24, lancer `node --test tests/walk.test.mjs` pour contrôler les deux modes et le franchissement de la porte.

## Materials and model / Matériaux et modèle

The custom Blender model contains the structural timber frame, sliding doors, joints, metal fasteners, chairs and tables. Run `blender -b -t 2 --factory-startup -P tools/pavilion.py` from the repository root with Blender 4.3 to rebuild public/pavilion.glb. Its origin is the centre of the culture zone. The front opening faces +Z. Landscape.jsx supplies the glazing, living roof and terrace. Materials.jsx assigns finishes by node name and projects textures for instanced elements. Run `node --test tests/*.test.mjs` to validate the exported geometry, maps and camera paths.

Le modèle Blender comprend l’ossature, les portes coulissantes, les assemblages, les fixations, les chaises et les tables. Depuis la racine du dépôt, exécuter `blender -b -t 2 --factory-startup -P tools/pavilion.py` avec Blender 4.3 pour reconstruire public/pavilion.glb. L’origine est le centre de la zone culturelle et l’entrée fait face à +Z. Landscape.jsx ajoute le vitrage, la toiture végétalisée et la terrasse. Materials.jsx attribue les finitions par nom de nœud et projette les textures des instances. Vérifier la géométrie, les textures et les trajectoires avec `node --test tests/*.test.mjs`.

### Sources · [ambientCG](https://ambientcg.com/) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

- [Wood003](https://ambientcg.com/a/Wood003) · Timber and furniture / Bois et mobilier
- [Rock001](https://ambientcg.com/a/Rock001) · Stonework / Maçonnerie
- [Bark001](https://ambientcg.com/a/Bark001) · Trunks and branches / Troncs et branches
- [Grass004](https://ambientcg.com/a/Grass004) · Meadow / Prairie
- [LeafSet010](https://ambientcg.com/a/LeafSet010) · Maple foliage / Feuillage des érables
- [DayEnvironmentHDRI016](https://ambientcg.com/a/DayEnvironmentHDRI016) · Reflections and indirect lighting / Reflets et lumière indirecte

The [Zuujis CC0 mirror](https://github.com/zuujis-cc0) supplied the 1K originals. Run `bash tools/pack-materials.sh` with ImageMagick, curl and sha256sum to check the original files against tools/materials.sha256.txt and encode the runtime WebP textures. Only the color maps use sRGB. Normals follow OpenGL conventions. The EXR is unmodified. No network request to the source hosts is required at runtime.

Le [miroir Zuujis CC0](https://github.com/zuujis-cc0) fournit les originaux 1K. La commande `bash tools/pack-materials.sh` utilise ImageMagick, curl et sha256sum pour vérifier les empreintes des fichiers sources et produire les textures WebP. Seules les couleurs utilisent sRGB. Les normales suivent la convention OpenGL. Le fichier EXR est inchangé. Le site sert ces ressources localement.

## Graphics recovery / Récupération de l’affichage

The site requests WebGL 2 directly on the scene canvas. Small viewports, software rendering, missing float render targets and manual retries use the lighter profile with 512px maps, a 256px reflection and no EXR. When WebGL is unavailable, the context is lost or the scene fails to load, the notice explains which event occurred. Retry 3D creates a fresh renderer. The still tour uses local screenshots of the same four views with the site interface hidden. It retains destination navigation and the Map switch. Orbit and continuous camera motion need working WebGL 2.

Le site demande WebGL 2 directement sur le canevas de la scène. Les petits écrans, le rendu logiciel, les navigateurs sans cible flottante et les nouvelles tentatives utilisent des textures de 512 px, un reflet de 256 px et aucun fichier EXR. Un message distingue l’absence de WebGL, la perte du contexte et un échec du chargement. Réessayer la 3D relance le moteur. La visite en images utilise quatre vues locales du site sans interface et conserve les destinations et la carte. La rotation libre et les mouvements continus nécessitent WebGL 2.

Open `/?quality=lite` to start the interactive scene with reduced GPU load. This preset and Retry 3D use compact maps, no multisampling or shadow maps, a single-pass river and on-demand rendering by default. Orbit, zoom and walkthrough stops remain available. Neither mode can enable WebGL when the browser has disabled it.

Ouvrir `/?quality=lite` pour limiter la charge graphique. Ce réglage et Réessayer la 3D utilisent les textures compactes, sans anticrénelage multisample ni cartes d’ombres, avec une rivière en une passe et un rendu à la demande par défaut. La rotation, le zoom et les étapes de la visite restent disponibles. WebGL doit être autorisé par le navigateur.
