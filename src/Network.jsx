import { corridors } from "./corridors.js";
import { SupportLink } from "./Support.jsx";
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  anchor,
  byId,
  facilities,
  networkCamera,
  nodeId,
  nodes,
  project,
  resources,
  resourceTypes,
  visibleEdges,
} from "./network.js";
import "./network.css";

const directions = ["source", "target"];
const statusText = {
  planned: { en: "Planned", fr: "Prévu" },
  conditional: { en: "Conditional", fr: "Sous conditions" },
  conceptual: { en: "Concept", fr: "À l’étude" },
};
const notes = {
  homebiogas: [
    "Cooking gas only. Electricity needs a separate compatible generator and validation.",
    "Gaz de cuisson. La production électrique exige un générateur compatible distinct et une validation.",
  ],
  black: [
    "Keep blackwater separate. The proposed digester route needs sanitation approval.",
    "Séparer les eaux noires. La voie vers le digesteur exige une validation sanitaire.",
  ],
  digestate: [
    "Check digestate quality and permitted uses before reuse.",
    "Vérifier la qualité du digestat et les usages autorisés avant réemploi.",
  ],
  grey: [
    "Separate from rain and blackwater. Validate treatment and reuse.",
    "Séparer des eaux pluviales et noires. Valider le traitement et le réemploi.",
  ],
};
function Shape({ edge, geometry, animate }) {
  if (!geometry) return null;
  const { path, len, arrow } = geometry;
  const indirect = ["knowledge", "visitors", "services"].includes(
    edge.resource,
  );
  const color = resourceTypes[edge.resource].color;
  return (
    <g data-edge={edge.id}>
      <path
        d={path}
        fill="none"
        stroke="#092822"
        strokeWidth={indirect ? 4 : 6}
        opacity=".84"
      />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={indirect ? 1.35 : 2.8}
        strokeDasharray={edge.status === "conditional" ? "6 5" : undefined}
      />
      <path
        d={indirect ? "M-6 -5 L6 0 L-6 5 L-2 0 Z" : "M-5 -4 L5 0 L-5 4 Z"}
        transform={arrow}
        fill={color}
        stroke="#132b25"
        strokeWidth=".7"
      />
      {animate && (
        <circle r="3.35" fill={color} stroke="#fff" strokeWidth="1.1">
          <animateMotion
            path={path}
            dur={Math.min(5, 1.9 + len / 180) + "s"}
            repeatCount="indefinite"
          />
        </circle>
      )}
    </g>
  );
}
const Diagram = React.memo(function Diagram({
  trace,
  routes,
  focus,
  animate,
  flat,
  lang,
  choose,
}) {
  const layer = useRef();
  const [size, resize] = useState([1, 1]);
  useLayoutEffect(() => {
    const o = new ResizeObserver(([entry]) =>
      resize([entry.contentRect.width, entry.contentRect.height]),
    );
    o.observe(layer.current);
    return () => o.disconnect();
  }, []);
  const [w, h] = size;
  const points = useMemo(() => {
    const camera = networkCamera(w / h);
    return Object.fromEntries(
      [...nodes, { id: "showroom" }].map(({ id }) => {
        const [x, y] = project(camera, anchor(id));
        return [id, [x * w, y * h]];
      }),
    );
  }, [w, h]);
  const paths = useMemo(
    () => corridors(points, routes, w, h),
    [points, routes, w, h],
  );
  const linked = new Set(routes.flatMap((e) => [e.source, e.target]));

  const pins = facilities.filter(
    (f) => !focus || f.id === focus || linked.has(f.id),
  );
  const isPin = (id) => pins.some((p) => p.id === id);
  return (
    <div ref={layer} className={"routes" + (flat ? " schematic" : "")}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="100%"
        aria-hidden="true"
      >
        {flat && (
          <g opacity=".36">
            <path
              d={`M${w * 0.17},0 q${-w * 0.1},${h * 0.32} 0,${h * 0.62} t0,${h * 0.45}`}
              stroke="#488690"
              strokeWidth={w * 0.048}
              fill="none"
            />
            {nodes.map((n) => (
              <circle
                key={n.id}
                cx={points[n.id][0]}
                cy={points[n.id][1]}
                r="3"
                fill="#dddac1"
              />
            ))}
          </g>
        )}
        <g opacity={focus ? 1 : 0.82}>
          {routes.map((e) => (
            <g key={e.id} opacity={trace && trace !== e.id ? 0.12 : 1}>
              <Shape geometry={paths[e.id]} edge={e} animate={animate} />
            </g>
          ))}
        </g>
      </svg>
      {[
        ...new Set([
          ...linked,
          ...pins.map((p) => p.id),
          ...(focus ? [focus] : []),
        ]),
      ].map((id) => {
        const facility = facilities.find((f) => f.id === id);
        const title = (facility || byId[id]).label[lang];
        const incoming =
          focus && id !== nodeId(focus) && routes.some((e) => e.source === id);
        const outgoing =
          focus && id !== nodeId(focus) && routes.some((e) => e.target === id);
        return (
          <button
            key={id}
            type="button"
            className={
              "place " +
              (isPin(id) || focus === id ? "major " : "") +
              (incoming ? "incoming " : "") +
              (outgoing ? "outgoing" : "")
            }
            title={title}
            aria-label={title}
            aria-pressed={focus === id}
            style={{ left: points[id][0], top: points[id][1] }}
            onClick={() => choose(id)}
          >
            {facility?.number || (focus === id ? "●" : "")}
          </button>
        );
      })}
    </div>
  );
});

export default function Network({
  network,
  setNetwork,
  flat,
  fr,
  setFr,
  zones,
  reduce,
  close,
}) {
  const lang = fr ? "fr" : "en",
    t = (en, french) => (fr ? french : en);
  const [enabled, enable] = useState(resources);
  const [paused, pause] = useState(reduce);
  const [shown, show] = useState(
    () => !matchMedia("(max-width:850px), (max-height:650px)").matches,
  );
  const { id, detail } = network;
  const focus = nodeId(id);
  const node = byId[focus],
    facility = facilities.find((f) => f.id === id);
  const [trace, highlight] = useState(null);
  const routes = useMemo(() => visibleEdges(enabled, id), [enabled, id]);
  const total = useMemo(() => visibleEdges(resources, id), [id]);
  const exit = useRef(),
    body = useRef();
  useEffect(() => {
    exit.current.focus({ preventScroll: true });
  }, []);
  const choose = React.useCallback(
    (next) => {
      setNetwork({ id: next || null, detail: false });
      body.current?.scrollTo(0, 0);
    },
    [setNetwork],
  );
  const inspect = detail;
  const placeName = (facility || node)?.label[lang];
  const grouped = zones.map((z) => [
    z,
    facilities.filter((f) => f.area === z[0]),
  ]);
  const stats = t("links", "liaisons");
  const label = (r) => resourceTypes[r].label[lang];
  const color = (r) => resourceTypes[r].color;
  const event = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (inspect) choose(id);
      else if (id) choose(null);
      else close();
    }
  };
  return (
    <section
      className="net"
      aria-label={t("Resource flows", "Flux de ressources")}
      onKeyDown={event}
    >
      <div className="networkStage">
        {inspect && flat && (
          <img
            className="stillFacility"
            src={`/views/facilities/${id}.jpg`}
            alt={placeName}
          />
        )}
        {!inspect && (
          <Diagram
            trace={routes.some((e) => e.id === trace) ? trace : null}
            routes={routes}
            focus={id}
            animate={!paused}
            flat={flat}
            lang={lang}
            choose={choose}
          />
        )}
        <button ref={exit} className="netExit" onClick={close}>
          ← {t("Back", "Retour")}
        </button>
        <button className="netLang" onClick={() => setFr(!fr)}>
          {fr ? "English" : "Français"}
        </button>
        <div className="netCaption">
          <small>
            {flat
              ? inspect
                ? t("Rendered view", "Vue pré-calculée")
                : t("Diagram", "Schéma")
              : inspect
                ? t("3D detail", "Détail 3D")
                : t("Concept network", "Réseau proposé")}
          </small>
          <strong>
            {placeName || t("All facilities", "Toutes les installations")}
          </strong>
          {id && (
            <button onClick={() => choose(null)}>
              {t("All sites", "Tous les sites")} ×
            </button>
          )}
        </div>
      </div>
      <div className="networkTools">
        <div className="netHead">
          <div>
            <small>FAVERTON / {t("CONCEPT", "PROJET")}</small>
            <h2>{t("Resource flows", "Flux de ressources")}</h2>
          </div>
          <button
            disabled={inspect}
            onClick={() => pause(!paused)}
            aria-pressed={paused}
          >
            {paused ? t("Play", "Animer") : t("Pause", "Pause")}
          </button>
        </div>
        <label className="picker">
          {t("Facility or node", "Installation ou nœud")}
          <select value={id || ""} onChange={(e) => choose(e.target.value)}>
            <option value="">{t("All sites", "Tous les sites")}</option>
            {grouped.map(([z, list]) => (
              <optgroup key={z[0]} label={z[fr ? 2 : 1]}>
                {list.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.number} · {f.label[lang]}
                  </option>
                ))}
              </optgroup>
            ))}
            <optgroup
              label={t("Other network nodes", "Autres nœuds du réseau")}
            >
              {nodes
                .filter((n) => !facilities.some((f) => f.id === n.id))
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label[lang]}
                  </option>
                ))}
            </optgroup>
          </select>
        </label>
        <div className="netScroll" ref={body}>
          <div className="netRow">
            <button
              aria-expanded={shown}
              aria-controls="legend"
              onClick={() => show(!shown)}
            >
              {shown ? "− " : "+ "}
              {t("Filters & legend", "Filtres et légende")}
            </button>
            <output aria-live="polite">
              {routes.length} / {total.length} {stats}
            </output>
          </div>
          <div id="legend" hidden={!shown}>
            <div className="netRow">
              <button onClick={() => enable(resources)}>
                {t("All resources", "Toutes les ressources")}
              </button>
              <button onClick={() => enable([])}>{t("None", "Aucune")}</button>
            </div>
            <div className="netFilters">
              {resources.map((r) => (
                <label key={r}>
                  <input
                    type="checkbox"
                    checked={enabled.includes(r)}
                    onChange={() =>
                      enable((prev) =>
                        prev.includes(r)
                          ? prev.filter((v) => v !== r)
                          : [...prev, r],
                      )
                    }
                  />
                  <i style={{ background: color(r) }} />
                  {label(r)}
                </label>
              ))}
            </div>
            <div className="lineKey">
              <span className="fromKey">{t("Inputs", "Entrées")}</span>
              <span className="toKey">{t("Outputs", "Sorties")}</span>
            </div>
            <div className="lineKey">
              <span>
                {t(
                  "Thick · physical / thin · knowledge, visits & services",
                  "Épais · physique / fin · savoir, visites et services",
                )}
              </span>
              <span>━━ {t("Planned", "Prévu")}</span>
              <span>┄┄ {t("Conditional", "Sous conditions")}</span>
            </div>
            <p>
              {t(
                "Arrows follow the resource. Dashes require validation. Motion does not measure volume.",
                "Les flèches suivent la ressource. Les pointillés indiquent une condition à valider. Le mouvement ne mesure pas le volume.",
              )}
            </p>
          </div>
          {id && (
            <div className="netInfo" aria-live="polite">
              <small>
                {statusText[node.status][lang]} · {node.label[lang]}
              </small>
              <h3>{placeName}</h3>
              <SupportLink fr={fr} id={id} />
              {facility && <p>{facility.text[lang]}</p>}
              {notes[id] && <p>{notes[id][Number(fr)]}</p>}
              {facility && (
                <button
                  className="inspect"
                  onClick={() => setNetwork({ id, detail: !detail })}
                >
                  {inspect
                    ? t("Show routes", "Voir les flux")
                    : flat
                      ? t("View image", "Voir l’image")
                      : t("Inspect in 3D", "Voir en 3D")}{" "}
                </button>
              )}
              {id === "processing" && (
                <button onClick={() => choose("packaging")}>
                  {byId.packaging.label[lang]} →
                </button>
              )}
              {!total.length ? (
                <p>
                  {t("No connections recorded.", "Aucune liaison renseignée.")}
                </p>
              ) : !routes.length ? (
                <p>
                  {t(
                    "Filters hide all connections.",
                    "Les filtres masquent toutes les liaisons.",
                  )}
                </p>
              ) : null}
            </div>
          )}
          {(!id || total.length > 0) &&
            directions.slice(0, id ? 2 : 1).map((field, index) => {
              const list = id
                ? routes.filter((e) => e[directions[1 - index]] === focus)
                : routes;
              return (
                <div
                  key={field}
                  className={"netList " + (index ? "outputs" : "inputs")}
                >
                  <h4>
                    {!id
                      ? t("Connections", "Liaisons")
                      : index
                        ? t("Outputs", "Sorties")
                        : t("Inputs", "Entrées")}{" "}
                    · {list.length}
                  </h4>
                  {list.map((e) => (
                    <button
                      key={e.id}
                      onMouseEnter={() => highlight(e.id)}
                      onMouseLeave={() => highlight(null)}
                      onFocus={() => highlight(e.id)}
                      onBlur={() => highlight(null)}
                      onClick={() => {
                        highlight(null);
                        choose(id ? e[field] : e.target);
                      }}
                    >
                      <i style={{ background: color(e.resource) }} />
                      <span>
                        {byId[e.source].label[lang]} →{" "}
                        {byId[e.target].label[lang]}
                        <small>
                          {label(e.resource)} · {statusText[e.status][lang]}
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
          <h4>{t("Facilities by area", "Installations par espace")}</h4>
          {grouped.map(([z, list]) => (
            <div key={z[0]} className="netGroup">
              <small>{z[fr ? 2 : 1]}</small>
              {list.map((f) => (
                <button
                  key={f.id}
                  aria-pressed={id === f.id}
                  onClick={() => choose(f.id)}
                >
                  {f.number} · {f.label[lang]}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
