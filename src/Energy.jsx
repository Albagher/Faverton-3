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

function Landscape({ index }) {
  return (
    <svg viewBox="0 0 160 68" aria-hidden="true">
      <defs>
        <linearGradient id={"sky" + index} x2="0" y2="1">
          <stop
            stopColor={["#df9462", "#548d99", "#80aab2", "#bd8966"][index]}
          />
          <stop offset=".76" stopColor="#ffe2a5" />
        </linearGradient>
      </defs>
      <path fill={"url(#sky" + index + ")"} d="M0 0H160V68H0Z" />
      <circle cx="126" cy="21" r="13" fill="#fff3c1" />
      <path fill="#737e61" d="M0 35L33 18L85 42L127 28L160 39V68H0Z" />
      <path fill="#315744" d="M0 40Q41 29 86 47T160 38V68H0Z" />
      <path fill="#183c34" d="M0 48Q40 67 160 44V68H0Z" />
      {index === 0 && (
        <g stroke="#c6dfd8">
          <path d="M37 40V61M91 40V58" strokeWidth="4" />
          <g transform="translate(36 20) skewX(-24)">
            <rect width="87" height="31" fill="#234260" strokeWidth="2" />
            <path
              strokeWidth=".8"
              d="M0 10H87M0 21H87M17 0V31M35 0V31M52 0V31M70 0V31"
            />
          </g>
        </g>
      )}
      {index === 1 && (
        <>
          <path
            fill="#589da2"
            d="M65 39Q106 43 47 50T21 68H156Q135 56 94 54T85 39Z"
          />
          <path stroke="#ffedc5" d="M75 46h13M57 54h20M90 61h27M47 64h16" />
          <g transform="translate(69 36)" stroke="#ffda92" fill="#24434a">
            <circle r="20" strokeWidth="3" />
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + 45 * i + ")"}
                d="M0 0Q-10 -9 0 -19L4 -16Z"
                fill="#82c7c1"
              />
            ))}
            <circle r="4" />
          </g>
        </>
      )}
      {index === 2 &&
        [42, 92].map((x, i) => (
          <g
            key={x}
            fill="#fff7df"
            transform={
              "translate(" +
              x +
              " " +
              (i ? 25 : 32) +
              ") scale(" +
              (i ? 1 : 0.65) +
              ")"
            }
          >
            <path d="M0 0L3 36H-3Z" />
            {[0, 120, 240].map((a) => (
              <path
                key={a}
                transform={"rotate(" + a + ")"}
                d="M0 1L-3 -8L1 -24L2 -7Z"
              />
            ))}
            <circle r="3" fill="#bc7c49" />
          </g>
        ))}
      {index === 3 && (
        <>
          <path
            stroke="#ffc777"
            strokeWidth="3"
            fill="none"
            d="M71 37V19H113V50"
          />
          <path
            fill="#142e29"
            stroke="#a7ca90"
            d="M19 54Q20 21 45 21H65Q87 21 88 54Z"
          />
          <path fill="#62945f" d="M24 50Q26 25 46 25H53Q39 29 38 50Z" />
          <rect x="98" y="37" width="31" height="21" rx="3" fill="#f3b35c" />
          <path fill="#23392c" d="M115 39L107 49H113L111 56L120 46H114Z" />
        </>
      )}
    </svg>
  );
}

export default function Energy({ fr }) {
  const [active, setActive] = useState(null);
  const items = systems.map((pair) => pair[Number(fr)]);
  const item = items[active];
  return (
    <section
      className="energy"
      aria-label={fr ? "Énergies renouvelables" : "Renewable energy"}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActive(null);
      }}
    >
      {item && (
        <article aria-live="polite">
          <button
            aria-label={fr ? "Fermer" : "Close"}
            onClick={() => setActive(null)}
          >
            ×
          </button>
          <h3>{item[0]}</h3>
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
      <div role="group" aria-label="Sources">
        {items.map(([name], i) => (
          <button
            key={i}
            aria-pressed={active === i}
            onClick={() => setActive(active === i ? null : i)}
          >
            <Landscape index={i} />
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}
