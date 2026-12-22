import graph from "../RESOURCE_FLOWS.json" with { type: "json" };
import { PerspectiveCamera, Vector3 } from "three";

export const { nodes, edges, resourceTypes } = graph;
export const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
export const resources = Object.keys(resourceTypes);
export const facilities = [
  [
    "energy_hub",
    "energy",
    "Energy hub",
    "Centre énergétique",
    "The proposed switchboard would route generation to farm loads. Storage, export and charging depend on feasibility.",
    "Le tableau répartirait la production entre les usages de la ferme. Stockage, revente et recharge restent à étudier.",
  ],
  [
    "treatment",
    "cycle",
    "Water recycling",
    "Recyclage de l’eau",
    "Separate rain and greywater streams require quality checks before reuse. Blackwater has its own sanitation route.",
    "Les eaux pluviales et grises restent séparées et nécessitent des contrôles avant réemploi. Les eaux noires ont leur propre filière.",
  ],
  [
    "training",
    "culture",
    "Farmer training centre",
    "Centre de formation agricole",
    "Growers could compare techniques in the shared seminar pavilion and take practical lessons back to their farms.",
    "Dans le pavillon partagé, les agriculteurs pourraient comparer les techniques et les adapter à leur exploitation.",
  ],
  [
    "festival",
    "culture",
    "World Culture Festival plaza",
    "Place du Festival des cultures",
    "The proposed 24 themed weekends per year would bring together artists, local food and overnight stays. Dates are unconfirmed.",
    "Les 24 week-ends thématiques envisagés par an associeraient artistes, cuisine locale et hébergement. Dates à confirmer.",
  ],
  [
    "artists",
    "culture",
    "Artist studio",
    "Atelier artistique",
    "The residency cabin opens onto an outdoor studio for farm materials and exhibitions.",
    "La résidence donne sur un atelier extérieur consacré aux matériaux de la ferme et aux expositions.",
  ],
  [
    "showroom",
    "culture",
    "Equipment & advice",
    "Showroom et conseil",
    "Equipment demonstrations and advice share the training centre’s links, shown here under farmer training.",
    "Démonstrations et conseil partagent les flux du centre de formation agricole présentés ici.",
  ],
  [
    "processing",
    "farm",
    "Processing & packaging",
    "Transformation et conditionnement",
    "One centre, two stages. Follow the packaging link to see distribution channels.",
    "Un centre, deux étapes. Suivez le lien du conditionnement pour explorer les circuits de distribution.",
  ],
  [
    "market",
    "stay",
    "Local market",
    "Marché local",
    "Farm stalls offer a possible outlet for packaged produce.",
    "Les étals offriraient un débouché aux produits conditionnés.",
  ],
  [
    "ev",
    "energy",
    "EV charging",
    "Recharge électrique",
    "Charging depends on available power and connection approval.",
    "La recharge dépend de la puissance disponible et de la validation du raccordement.",
  ],
  [
    "saffron",
    "farm",
    "Saffron greenhouse",
    "Serre de safran",
    "A conceptual growing trial. Water and nutrient routes still need validation.",
    "Essai de culture à l’étude. Les circuits d’eau et de nutriments restent à valider.",
  ],
].map(([id, area, en, fr, about, description], i) => ({
  id,
  area,
  label: { en, fr },
  text: { en: about, fr: description },
  number: i + 1,
}));
// Module order follows modules.js. Nursery and irrigation have no dedicated graph nodes.
export const entryPoints = {
  energy: ["solar", "hydro", "wind", "homebiogas"],
  farm: [null, "hydroponics", "aquaponics"],
  culture: ["artists", "training", "family"],
  stay: ["yurts", "cowork", "restaurant", "shop"],
  cycle: ["rain", "storage", "compost"],
};
export function initialFocus(area, index) {
  if (!area) return "training";
  return entryPoints[area][index] ?? facilities.find((f) => f.area === area).id;
}
export const showroom = [-2.45, 1.1, 3.1];
export const nodeId = (id) => (id === "showroom" ? "training" : id);
export const anchor = (id) => (id === "showroom" ? showroom : byId[id].anchor);
export function visibleEdges(enabled, id) {
  const node = nodeId(id);
  return edges.filter(
    (e) =>
      enabled.includes(e.resource) &&
      (!node || e.source === node || e.target === node),
  );
}

// The drawing and the WebGL scene use the same lens and world coordinates.
export function networkCamera(aspect, detail) {
  const camera = new PerspectiveCamera(
    detail === "processing" ? 68 : 44,
    aspect,
    0.1,
    1000,
  );
  const target = new Vector3(...(detail ? anchor(detail) : [0, 0, 1]));
  if (detail === "festival") target.add(new Vector3(-1.75, 0.65, -0.95));
  if (detail === "processing") target.add(new Vector3(0.85, -0.37, 0));
  const eye = detail
    ? new Vector3(
        ...({
          energy_hub: [2.1, 1.7, 3.9],
          treatment: [0.55, 3.8, 3.6],
          training: [-0.68, 1.02, 3.85],
          festival: [1.9, 3.55, 5.6],
          artists: [0.23, 1.12, 2.96],
          showroom: [0.72, 1.21, 3.1],
          processing: [0.04, 0.48, 2.38],
          market: [1.65, 1.3, 3.5],
          ev: [1.6, 1.24, 2.5],
          saffron: [-0.54, 1.7, 4.1],
        }[detail] || [2, 2.6, 4]),
      ).multiplyScalar(Math.max(1, 0.9 / aspect))
    : new Vector3(0, 0.87, 0.493).multiplyScalar(Math.max(39, 46 / aspect));
  if (detail === "processing" && eye.z > 2.42) {
    eye.z = 2.42;
    camera.fov = 78;
    camera.updateProjectionMatrix();
  }
  camera.position.copy(target).add(eye);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return camera;
}

export function project(camera, point) {
  const p = new Vector3(...point).project(camera);
  return [(1 + p.x) / 2, (1 - p.y) / 2];
}
