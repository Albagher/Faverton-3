import React, { useEffect, useState } from "react";
import { WebGLRenderer } from "three";

export class NoWebGL extends Error {}

// Test the actual rendering canvas. A throwaway context can exhaust a browser's GPU budget.
export function createFarmRenderer(canvas, lightweight = false) {
  const small = lightweight || matchMedia("(max-width:760px)").matches;
  const options = {
    alpha: true,
    antialias: !small,
    powerPreference: "default",
  };
  let context;
  try {
    context = canvas.getContext("webgl2", options);
  } catch {}
  if (!context && options.antialias) {
    options.antialias = false;
    try {
      context = canvas.getContext("webgl2", options);
    } catch {}
  }
  if (!context) throw new NoWebGL("WebGL 2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context, ...options });
  let software = false;
  try {
    const info = context.getExtension("WEBGL_debug_renderer_info");
    software =
      !!info &&
      /swiftshader|llvmpipe|software rasterizer|microsoft basic render/i.test(
        context.getParameter(info.UNMASKED_RENDERER_WEBGL),
      );
  } catch {
    // Privacy settings can restrict the optional renderer name.
  }
  renderer.farmLite = lightweight;
  renderer.farmSoftware = software;
  renderer.farmCompact =
    software || small || !context.getExtension("EXT_color_buffer_float");
  return renderer;
}

const desktop = [
  [36.4, 31.9],
  [64.7, 35.6],
  [32, 51.7],
  [64.6, 57],
  [50, 41.8],
];
const portrait = [
  [24, 34],
  [76, 34],
  [21, 52],
  [79, 52],
  [50, 43],
];

export function StillTour({
  zones,
  walk,
  fr,
  select,
  selected,
  reason,
  retry,
  attempt,
}) {
  const t = (en, f) => (fr ? f : en);
  const [size, setSize] = useState(null);
  const [box, setBox] = useState(null);
  useEffect(() => {
    if (!box) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize(entry.contentRect),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, [box]);
  const ratio = size ? size.width / size.height : innerWidth / innerHeight;
  const tall = ratio < 0.87;
  const positions = tall ? portrait : desktop;
  const aspect = tall ? 0.5 : 1.6;
  const scaleX = Math.max(1, aspect / ratio),
    scaleY = Math.max(1, ratio / aspect);
  const index = zones.indexOf(selected);
  const [x, y] = positions[index] || [50, 50];
  const reasonText =
    reason === "webgl"
      ? t("WebGL 2 is unavailable.", "WebGL 2 est indisponible.")
      : reason === "lost"
        ? t(
            "The browser lost its graphics connection.",
            "Le navigateur a perdu le contexte graphique.",
          )
        : t(
            "The 3D scene failed to load.",
            "La scène 3D n’a pas pu être chargée.",
          );
  return (
    <div className="stillTour" ref={setBox}>
      <img
        src={`/views/${tall ? 480 : 1440}-${walk + 1}.jpg`}
        alt={t(
          "Rendered view of Faverton farm",
          "Vue pré-calculée de la ferme Faverton",
        )}
        style={{
          objectPosition: x + "% " + y + "%",
          transformOrigin: x + "% " + y + "%",
          transform: selected ? "scale(1.7)" : "none",
        }}
        onLoad={(e) => {
          e.currentTarget.hidden = false;
        }}
        onError={(e) => {
          e.currentTarget.hidden = true;
        }}
      />
      {walk < 0 &&
        !selected &&
        zones.map((zone, i) => {
          const [px, py] = positions[i];
          return (
            <button
              key={zone[0]}
              className="hotspot"
              aria-label={zone[fr ? 2 : 1]}
              onClick={() => select(zone)}
              style={{
                left: Math.min(92, Math.max(8, 50 + (px - 50) * scaleX)) + "%",
                top: Math.min(72, Math.max(24, 50 + (py - 50) * scaleY)) + "%",
              }}
            >
              <b>0{i + 1}</b>
              <span>{zone[fr ? 2 : 1]}</span>
            </button>
          );
        })}
      <div className="graphicsNotice">
        <span role="status">
          {t("Still tour", "Visite en images")} · {reasonText}{" "}
          {attempt > 0 &&
            reason === "webgl" &&
            t(
              "Check graphics acceleration in your browser settings, then relaunch.",
              "Activez l’accélération graphique dans votre navigateur et relancez-le.",
            )}
        </span>
        <button onClick={retry}>{t("Retry 3D", "Réessayer la 3D")}</button>
      </div>
    </div>
  );
}
