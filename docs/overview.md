# Faverton • Interactive farm / Ferme interactive

## English

Use feature/frontend-3d. With Node 24, run `npm install --no-package-lock`, then `npm run dev`. Run `npm run build` for Vercel. No lockfile or test and lint scripts are provided. Test WebGL2 and the SVG map, both languages, five destinations, guided navigation, motion controls and scrolling at phone and desktop sizes.

The overview leads from the river and energy systems through cultivation and recycling to the workshop terrace and guest houses. Drag to orbit and pinch or scroll to zoom. Select a numbered marker or building to enter a chapter. Scroll through its camera path and use Overview to return.

Landscape.jsx batches original seeded geometry by shape and material. Local coordinates in each Estate are relative to the zone anchors in main.jsx. The river follows the terrain function. A time uniform moves ripples downstream and a localized disturbance suggests a wake. Rotation and water speed are illustrative, without fluid simulation. Lighting uses the Three.js RoomEnvironment (MIT), a warm directional sun and atmospheric fog. No third-party photos or models are included. Waterotor and HomeBiogas are conceptual references only. Equipment and facilities are proposals, with no verified dimensions or performance.

## Français

Utiliser la branche feature/frontend-3d avec Node 24. Exécuter `npm install --no-package-lock`, puis `npm run dev`. Pour Vercel, lancer `npm run build`. Le dépôt ne fournit ni fichier de verrouillage ni scripts de test ou de lint. Vérifier WebGL2 et la carte SVG, les deux langues, les cinq destinations, la visite guidée, les animations et le défilement sur ordinateur et mobile.

La visite relie la rivière et les installations énergétiques aux cultures, au recyclage, à la terrasse de formation et aux hébergements. Faire glisser pour tourner, pincer ou utiliser la molette pour zoomer. Sélectionner un repère ou un bâtiment, puis faire défiler le chapitre. Le bouton Vue générale ramène à la ferme.

Landscape.jsx regroupe les géométries procédurales originales par forme et matériau. Les coordonnées de chaque Estate dépendent des points définis dans main.jsx. La rivière suit le relief. Le shader anime les rides vers l’aval et suggère un sillage localisé, sans simulation hydraulique. L’éclairage associe RoomEnvironment de Three.js (MIT), un soleil chaud et de la brume. Aucune photo ni maquette externe. Waterotor et HomeBiogas servent de références conceptuelles. Les équipements et bâtiments sont envisagés, sans dimensions ni performances validées.

SwiftShader and llvmpipe start in reduced motion to avoid saturating software WebGL. Use the motion toggle below the scene to enable animation. Hardware WebGL follows the operating system preference.

Avec SwiftShader et llvmpipe, les animations sont réduites par défaut pour limiter la charge du rendu logiciel. Le bouton sous la scène permet de les activer. Le rendu matériel suit les préférences du système.

## Golden hour / Heure dorée

Surfaces.js generates leaf cutouts, ground grain and a soft foundation shadow mask in the browser. The mask uses world coordinates. Update its footprints when moving buildings. A 512 × 512 Three.js Reflector renders the opposite bank and bridge. When the camera is stationary, the reflection updates at most ten times per second while the ripple shader runs on every animated frame. The sun direction in the water shader follows the directional light in main.jsx. Keep both in sync when changing the time of day.

Surfaces.js génère dans le navigateur les découpes du feuillage, le grain du sol et les ombres de contact. Les empreintes de ce masque sont en coordonnées monde et doivent suivre les déplacements des bâtiments. Un Reflector de Three.js de 512 × 512 pixels restitue la rive opposée et le pont. À caméra fixe, le reflet est recalculé au maximum dix fois par seconde et les rides évoluent à chaque image animée. En cas de changement d’heure, ajuster ensemble la direction du soleil dans le shader de l’eau et celle de la lumière dans main.jsx.

## Pavilion walk / Promenade au pavillon

Select **Walk the farm** in the 3D overview. Each button advances one stop, from the stone lane to the terrace and into the seminar room. Overview exits at any point. The illustrated map retains its original five destinations. The recording informed the palette and movement only. All new geometry, leaf textures, lantern halos and surface details are generated locally.

In **Visiter à pied**, chaque clic avance d’une étape, de l’allée pavée à la terrasse puis à la salle de formation. **Vue générale** permet de quitter la promenade à tout moment. La carte illustrée conserve ses cinq destinations. La vidéo a servi de référence pour les couleurs et les déplacements. La géométrie, les textures des feuilles, les halos et les détails de surface sont générés localement.

Walk.js stores eye and target curves in world coordinates. Reduced motion skips interpolation. Run `node --test tests/walk.test.mjs` with Node 24 to check both modes and the doorway crossing.

Walk.js définit les trajectoires de la caméra et du point visé en coordonnées monde. Le mode à animations réduites passe directement à chaque étape. Avec Node 24, lancer `node --test tests/walk.test.mjs` pour contrôler les deux modes et le franchissement de la porte.
