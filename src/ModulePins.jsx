import { modules, positions } from "./modules.js";
import React from "react";

export default function ModulePins({
  active,
  setActive,
  fr,
  view,
  zone,
  label,
}) {
  const items = modules[zone].map((pair) => pair[Number(fr)]);
  const item = items[active];
  const points = positions[zone][view];
  const panel = React.useRef(null);
  const pins = React.useRef([]);
  // Prefer a free space next to the selected marker, keeping all four clickable.
  React.useLayoutEffect(() => {
    const box = panel.current;
    if (!box || view !== "map") return;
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
      className="modulePins"
      data-zone={zone}
      data-view={view}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      {view === "still" && item && (
        <img
          key={"still-" + active}
          className="detailStill"
          src={`/views/modules/${zone}-${active}.jpg`}
          alt={item[0]}
          onError={(e) => (e.currentTarget.hidden = true)}
        />
      )}
      <div role="group" aria-label={label}>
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
            aria-controls={active === i ? "module-info" : undefined}
            onClick={() => setActive(active === i ? null : i)}
          >
            <span>{name}</span>
            <b>0{i + 1}</b>
          </button>
        ))}
      </div>
      {item && (
        <article key={active} id="module-info" aria-live="polite" ref={panel}>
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
          {zone === "energy" && active === 0 && (
            <a href="#services">
              {fr ? "Estimation solaire" : "Solar estimate"} ↓
            </a>
          )}
          {zone === "energy" && active === 3 && (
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
