import { anchor } from "./network.js";

// World-space installations use the same material/geometry batches as the terrain.
export function addFacilities({
  box,
  post,
  ball,
  add,
  wood,
  cream,
  slate,
  steel,
}) {
  const green = "#21564d",
    gold = "#edaa42",
    ink = "#203439",
    blue = "#4da4aa";
  function pad(x, z, w, d) {
    box(x, 0.05, z, w, 0.1, d, "#bcaf96");
  }
  function canopy(x, z, w, d, y) {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(
          x + a * (w / 2 - 0.16),
          y / 2,
          z + b * (d / 2 - 0.15),
          0.085,
          y,
          0.085,
          wood,
        );
    box(x, y, z, w, 0.11, d, slate, -0.09);
    box(x, y + 0.045, z + d / 2, w, 0.09, 0.07, wood);
    box(x, y - 0.15, z + d * 0.36, w - 0.34, 0.025, 0.04, "light");
  }
  function consoleBox(x, z, color) {
    box(x, 0.8, z, 0.64, 1.42, 0.51, color);
    box(x, 1.2, z + 0.263, 0.49, 0.33, 0.02, ink);
    for (let i = 0; i < 4; i++)
      box(
        x - 0.15 + i * 0.095,
        1.18,
        z + 0.28,
        0.048,
        0.045 + i * 0.039,
        0.011,
        i === 3 ? gold : "light",
      );
    for (let i = 0; i < 6; i++)
      box(x, 0.28 + 0.075 * i, z + 0.26, 0.42, 0.026, 0.015, slate);
  }
  {
    const [x, , z] = anchor("energy_hub");
    pad(x, z, 2.4, 1.28);
    canopy(x, z, 2.6, 1.47, 1.82);
    for (const i of [-1, 0, 1])
      consoleBox(x + i * 0.72, z, i === 0 ? green : cream);
    const [gx, , gz] = anchor("generator");
    box(gx, 0.48, gz, 1.15, 0.85, 0.85, gold);
    for (let i = 0; i < 7; i++)
      box(gx, 0.24 + 0.07 * i, gz + 0.43, 0.7, 0.035, 0.02, ink);
  }
  {
    const [x, , z] = anchor("treatment");
    pad(x, z, 3.55, 1.88);
    for (const [i, tone] of [
      [-1, blue],
      [1, "#697988"],
    ]) {
      const cx = x + 0.83 * i;
      post(cx, 0.52, z, 1.46, 1, 1.46, steel);
      post(cx, 1.04, z, 1.34, 0.06, 1.34, tone);
      for (let j = 0; j < 3; j++)
        post(cx, 0.24 + j * 0.32, z, 1.5, 0.053, 1.5, slate);
      post(cx, 1.21, z - 0.51, 0.095, 0.64, 0.095, tone);
      box(cx, 1.5, z - 0.27, 0.095, 0.095, 0.55, tone);
    }
    const [sx, , sz] = anchor("sanitation");
    post(sx, 0.49, sz, 1.28, 0.92, 1.28, slate);
    post(sx, 0.96, sz, 1.36, 0.1, 1.36, steel);
    post(sx, 1.055, sz, 0.54, 0.09, 0.54, ink);
    for (const id of [
      "grey",
      "black",
      "waste",
      "digestate",
      "fish_feed",
      "microalgae",
    ]) {
      const [a, , b] = anchor(id);
      post(
        a,
        0.32,
        b,
        0.66,
        0.6,
        0.66,
        id === "grey" ? steel : id === "black" ? ink : green,
      );
      post(a, 0.65, b, 0.69, 0.07, 0.69, id === "microalgae" ? blue : slate);
    }
  }
  {
    const [x, , z] = anchor("ev");
    pad(x + 0.2, z, 1.9, 1.76);
    consoleBox(x, z, cream);
    box(x, 1.51, z, 0.64, 0.08, 0.54, green);
    for (let i = 0; i < 17; i++) {
      const a = (i / 16) * Math.PI;
      ball(
        x + 0.45 + 0.195 * Math.cos(a),
        1.1 - 0.79 * Math.sin(a),
        z + 0.12,
        0.064,
        0.175,
        0.064,
        ink,
      );
    }
    box(x + 0.62, 1.16, z + 0.12, 0.14, 0.33, 0.15, green, 0.15);
    for (const s of [-1, 1])
      post(x + s * 0.77, 0.35, z + 0.57, 0.105, 0.65, 0.105, gold);
  }
  {
    const [x, , z] = anchor("processing");
    pad(x + 0.85, z, 4.4, 2.55);
    canopy(x + 0.85, z, 4.56, 2.68, 2.24);
    box(x + 0.85, 1.1, z - 1, 4.1, 2.07, 0.1, green);
    for (const i of [-1, 1])
      box(x + 0.85 + i * 2.03, 1.04, z, 0.09, 1.95, 2, wood);
    for (let j = 0; j < 2; j++) {
      post(x - 0.4 + j * 0.88, 0.87, z, 0.71, 1.54, 0.71, steel);
      post(x - 0.4 + j * 0.88, 1.65, z, 0.55, 0.09, 0.55, slate);
    }
    box(x + 1.94, 0.52, z, 1.64, 0.89, 0.92, wood);
    for (let i = 0; i < 5; i++)
      box(x + 1.36 + 0.29 * i, 1.11, z, 0.27, 0.3, 0.45, i % 2 ? gold : cream);
  }
  {
    const [x, , z] = anchor("saffron");
    pad(x, z, 2.65, 2.6);
    for (const s of [-1, 1]) {
      box(x + s * 1.25, 0.78, z, 0.04, 1.54, 2.5, "glass");
      box(x + s * 0.64, 1.82, z, 1.44, 0.04, 2.6, "glass", 0, 0, -s * 0.44);
      for (let j = -2; j <= 2; j++) {
        box(x + s * 1.25, 0.78, z + j * 0.625, 0.043, 1.54, 0.043, cream);
        box(
          x + s * 0.64,
          1.82,
          z + j * 0.625,
          1.44,
          0.05,
          0.05,
          cream,
          0,
          0,
          -s * 0.44,
        );
      }
      for (let r = 0; r < 2; r++) {
        const u = x + s * (0.41 + r * 0.49);
        box(u, 0.29, z, 0.45, 0.4, 2.38, wood);
        for (let j = 0; j < 11; j++) {
          const v = z - 1 + j * 0.2;
          ball(u, 0.57, v, 0.42, 0.25, 0.23, "#627336");
          for (let k = -1; k <= 1; k++)
            ball(
              u + 0.103 * k,
              0.72,
              v,
              0.132,
              0.18,
              0.13,
              k ? "#9864bd" : "#c89ae0",
            );
          ball(u, 0.826, v, 0.047, 0.07, 0.045, "#f08622");
        }
      }
    }
  }
  {
    const [x, , z] = anchor("showroom");
    pad(x, z, 2.82, 1.65);
    canopy(x, z, 2.9, 1.8, 1.95);
    box(x, 0.56, z, 2.35, 0.93, 0.59, wood);
    box(x - 0.49, 1.28, z, 0.92, 0.05, 0.79, "solar", 0.72);
    for (let j = -1; j < 2; j++)
      box(x - 0.49 + j * 0.23, 1.3, z, 0.015, 0.066, 0.79, cream, 0.72);
    post(x + 0.56, 1.28, z, 0.51, 0.49, 0.51, steel);
    post(x + 0.56, 1.53, z, 0.45, 0.06, 0.45, blue);
  }
  // Extend shared spaces: teaching board, studio racks, event seating and market crates.
  box(-5.4, 1.42, 3.82, 1.65, 0.92, 0.07, wood);
  box(-5.4, 1.42, 3.865, 1.55, 0.82, 0.024, green);
  for (let i = 0; i < 5; i++)
    box(
      -5.91 + i * 0.22,
      1.28 + i * 0.035,
      3.89,
      0.12,
      0.19 + i * 0.07,
      0.014,
      cream,
    );
  for (let i = 0; i < 3; i++)
    box(
      -10.64 + i * 0.12,
      0.63,
      5.75,
      0.07,
      0.9,
      0.51,
      [wood, cream, green][i],
      0,
      0,
      -0.12,
    );
  for (const s of [-1, 1]) {
    const x = -6 + 2.32 * s;
    for (let i = -1; i <= 1; i++)
      box(x, 0.25, 11 + i * 0.94, 0.47, 0.42, 0.84, wood);
    post(x, 1.25, 12.58, 0.075, 2.5, 0.075, slate);
    for (let i = 0; i < 4; i++)
      box(
        x + s * (i + 0.5) * 0.17,
        2.18,
        12.58,
        0.17,
        0.48,
        0.038,
        [gold, green, cream, "#b45141"][i],
      );
  }
  // Flagstones and a festoon of lanterns across the performance deck.
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 7; j++) {
      box(
        -8.5 + i * 0.5,
        0.087,
        9.95 + j * 0.445,
        0.49,
        0.1,
        0.435,
        (i + j) % 3 ? "#c2af93" : "#d8c6a9",
      );
    }
  for (let i = -9; i <= 9; i++) {
    const y = 2.07 + 0.0046 * i * i;
    box(-6 + i * 0.24, y, 12.58, 0.25, 0.016, 0.018, slate, 0, 0, i * 0.038);
    if (i % 2 === 0)
      ball(-6 + i * 0.24, y - 0.083, 12.58, 0.13, 0.16, 0.13, "light");
    else
      add(
        "cone",
        -6 + i * 0.24,
        y - 0.116,
        12.58,
        0.18,
        0.24,
        0.055,
        [gold, green, cream, "#b45141"][((i + 9) / 2) % 4],
        Math.PI,
      );
  }
  for (const x of [2.7, 4.5])
    for (let i = 0; i < 3; i++)
      box(x - 0.47 + i * 0.47, 0.45, 0.43, 0.42, 0.22, 0.21, wood);
}
