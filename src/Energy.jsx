import React, { useState } from "react";

const systems = [
  [
    [
      "Solar panels",
      "Sunlight|PV cells|Inverter|AC power",
      "Panels produce direct current. An inverter converts it into electricity for the farm. Shade and roof orientation affect the yield.",
    ],
    [
      "Panneaux solaires",
      "Soleil|Cellules PV|Onduleur|Courant alternatif",
      "Les panneaux produisent du courant continu. Un onduleur le convertit pour la ferme. L’ombre et l’orientation du toit influencent le rendement.",
    ],
  ],
  [
    [
      "Hydroelectric",
      "River flow|Turbine|Generator|Power",
      "The current spins a submerged turbine connected to a generator. Seasonal flow and fish passage must be assessed before choosing a site.",
    ],
    [
      "Hydroélectricité",
      "Courant|Hydrolienne|Alternateur|Électricité",
      "Le courant entraîne une hydrolienne reliée à un alternateur. Le choix du site dépend du débit saisonnier et du passage des poissons.",
    ],
  ],
  [
    [
      "Wind turbines",
      "Wind|Rotor|Generator|Power",
      "Wind turns the blades and drives a generator. Measuring wind at hub height helps identify places sheltered by trees or buildings.",
    ],
    [
      "Éoliennes",
      "Vent|Rotor|Alternateur|Électricité",
      "Le vent fait tourner les pales et entraîne un alternateur. Les mesures à hauteur du moyeu révèlent les zones abritées par les arbres ou les bâtiments.",
    ],
  ],
  [
    [
      "Biogas",
      "Food waste|Digester|Biogas|Cooking",
      "A HomeBiogas digester produces cooking gas and digestate. Generating electricity would require enough gas, gas treatment and a separate compatible generator.",
      "Treated gas|Generator|Electricity",
    ],
    [
      "Biogaz",
      "Déchets alimentaires|Digesteur|Biogaz|Cuisson",
      "Un digesteur HomeBiogas produit du gaz de cuisson et du digestat. Pour produire de l’électricité, il faudrait assez de gaz, un traitement et un groupe électrogène compatible.",
      "Gaz traité|Groupe électrogène|Électricité",
    ],
  ],
];

// Marker centres in the three energy views, in percent.
const anchors = {
  farm: [
    [48, 43],
    [34, 23],
    [76, 26],
    [63, 68],
  ],
  map: [
    [43, 24],
    [17, 47],
    [64, 21],
    [69, 66],
  ],
  still: [
    [39, 43],
    [17, 48],
    [29, 27],
    [54, 51],
  ],
};

export default function Energy({ fr, view }) {
  const [active, setActive] = useState(null);
  const items = systems.map((pair) => pair[Number(fr)]);
  const item = items[active];
  const points = anchors[view];
  const panel = React.useRef(null);
  const pins = React.useRef([]);
  // Prefer a free space next to the selected marker, keeping all four clickable.
  React.useLayoutEffect(() => {
    const box = panel.current;
    if (!box) return;
    function place() {
      const area = box.parentElement.getBoundingClientRect();
      const bounds = pins.current.map((pin) => pin.getBoundingClientRect());
      const pin = bounds[active];
      const w = box.offsetWidth,
        h = box.offsetHeight;
      const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
      const cx = pin.left + pin.width / 2 - area.left;
      const cy = pin.top + pin.height / 2 - area.top;
      let best = Infinity;
      for (const x of [
        pin.right - area.left + 18,
        pin.left - area.left - w - 18,
        cx - w / 2,
        16,
        area.width - w - 16,
      ]) {
        for (const y of [
          cy - h / 2,
          cy + 74,
          cy - h - 52,
          68,
          area.height - h - 86,
        ]) {
          const left = clamp(x, 16, area.width - w - 16),
            top = clamp(y, 68, area.height - h - 86);
          const overlap = bounds.filter(
            (r) =>
              r.right - area.left + 8 > left &&
              r.left - area.left - 8 < left + w &&
              r.bottom - area.top + 14 > top &&
              r.top - area.top - 8 < top + h,
          );
          const score =
            overlap.length * 10000 +
            Math.hypot(left + w / 2 - cx, top + h / 2 - cy);
          if (score < best) {
            best = score;
            box.style.setProperty("--left", left + "px");
            box.style.setProperty("--top", top + "px");
          }
        }
      }
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(box);
    observer.observe(box.parentElement);
    return () => observer.disconnect();
  }, [active, view, fr]);
  function close() {
    pins.current[active]?.focus({ preventScroll: true });
    setActive(null);
  }
  return (
    <section
      className="energy"
      data-view={view}
      aria-label={fr ? "Énergies renouvelables" : "Renewable energy"}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div role="group" aria-label="Sources">
        {items.map(([name], i) => (
          <button
            key={i}
            className="hotspot"
            ref={(el) => (pins.current[i] = el)}
            style={{
              "--x": points[i][0] + "%",
              left: points[i][0] + "%",
              top: points[i][1] + "%",
            }}
            aria-expanded={active === i}
            aria-controls={active === i ? "energy-info" : undefined}
            onClick={() => setActive(active === i ? null : i)}
          >
            <span>{name}</span>
            <b>0{i + 1}</b>
          </button>
        ))}
      </div>
      {item && (
        <article key={active} id="energy-info" aria-live="polite" ref={panel}>
          <button aria-label={fr ? "Fermer" : "Close"} onClick={close}>
            ×
          </button>
          <h3>
            0{active + 1} · {item[0]}
          </h3>
          {[item[1], item[3]].filter(Boolean).map((row) => (
            <div key={row}>
              {row.split("|").map((step) => (
                <span key={step}>{step}</span>
              ))}
            </div>
          ))}
          <p>{item[2]}</p>
          {active === 0 && (
            <a href="#services">
              {fr ? "Estimation solaire" : "Solar estimate"} ↓
            </a>
          )}
          {active === 3 && (
            <a
              href="https://www.homebiogas.com/"
              target="_blank"
              rel="noreferrer"
            >
              HomeBiogas ↗
            </a>
          )}
        </article>
      )}
    </section>
  );
}
