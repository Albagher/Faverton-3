import {addFacilities} from "./Facilities.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  canopy,
  meadow,
  riverMirror,
  riverGeometry,
  lanternHalo,
} from "./Surfaces.js";
import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { Environment } from "@react-three/drei";
import { useScans, projectSurface, Pavilion, Contacts } from "./Materials.jsx";

const sin = Math.sin,
  cos = Math.cos,
  pi = Math.PI;
const river = (z) => -12 + 1.6 * sin(z * 0.32);
const height = (x, z) =>
  Math.min(1, Math.max(0, (Math.max(Math.abs(x), Math.abs(z)) - 10) / 9)) *
    (1.6 * sin(x * 0.32) * cos(z * 0.32) + 1.8) *
    Math.min(1, Math.abs(x - river(z)) / 6) -
  0.38 * Math.max(0, Math.min(1, 2.1 - Math.abs(x - river(z))));
const wood = "#8b5135",
  cream = "#ffedcd",
  slate = "#344452",
  leaf = "#598232",
  steel = "#bbc7bb";
function build(zone, scans, lite) {
  let seed = 1234;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new T.Group(),
    batches = {},
    dummy = new T.Object3D();
  const shapes = {
    box: new T.BoxGeometry(),
    handle: new T.TorusGeometry(0.036, 0.008, 8, 24, Math.PI),
    stone: new RoundedBoxGeometry(1, 1, 1, 1, 0.095),
    maple: new T.PlaneGeometry(1, 1, 1, 2),
    crown: new T.PlaneGeometry(1, 1, 3, 3),
    round: new T.SphereGeometry(0.5, 8, 5),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 5),
    rock: new T.IcosahedronGeometry(0.5, 0),
  };
  // Bend foliage into shallow domes so each cluster catches light across its surface.
  const leaves = shapes.crown.attributes.position;
  for (let i = 0; i < leaves.count; i++) {
    leaves.setZ(i, 0.14 - 0.56 * (leaves.getX(i) ** 2 + leaves.getY(i) ** 2));
  }
  shapes.crown.computeVertexNormals();
  function add(type, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(rx, ry, rz, type === "post" ? "YXZ" : "XYZ");
    dummy.updateMatrix();
    const material =
      color === "#493529" || color === "#524032"
        ? "bark"
        : type === "maple"
          ? "maple"
          : color === wood
            ? "timber"
            : type === "crown"
              ? "crown"
              : ["glass", "solar", "light", "foliage"].includes(color)
                ? color
                : "base";
    const key = type + material;
    const batch = (batches[key] ??= { type, material, items: [] });
    batch.items.push([
      dummy.matrix.clone(),
      new T.Color(
        material === "timber"
          ? "#efdfd2"
          : material === "bark"
            ? "#b59a86"
            : material === "maple" ||
                material === "base" ||
                material === "crown"
              ? color
              : material === "foliage"
                ? [leaf, "#849b39", "#315d35", "#a5ad43"][
                    Math.floor(rand() * 4)
                  ]
                : "white",
      ),
    ]);
  }
  const box = (...a) => add("box", ...a),
    post = (...a) => add("post", ...a),
    ball = (...a) => add("round", ...a);
  // Give foreground branches their own seed so extra leaves never move the estate.
  let branchSeed = 24681;
  const next = () =>
    (branchSeed = (branchSeed * 16807) % 2147483647) / 2147483647;
  function tree(x, z, s) {
    // Retain the foreground frame without obscuring the lower farm at the arrival angle.
    if (z > 13 && x > -6 && x < 12) s *= 0.52;
    const y = height(x, z);
    const c = new T.Color(
      ["#b7341d", "#c65c20", "#3c5037", "#dd8b27", "#71251b", "#9a3020"][
        Math.floor(rand() * 6)
      ],
    );
    const spread = 0.77 + rand() * 0.45;
    post(x, y + s * 0.84, z, 0.135 * s, 1.68 * s, 0.135 * s, "#493529");
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 12) * s * 0.73 * spread;
      const u = x + r * sin(a),
        v = z + r * cos(a),
        h = y + s * (2.47 - i * 0.095 + rand() * 0.29);
      if (i > 7)
        add(
          "post",
          (x + u) / 2,
          y + s * 1.17,
          (z + v) / 2,
          0.068 * s,
          s * 1.19,
          0.068 * s,
          "#524032",
          Math.atan2(r, 0.88 * s),
          a,
          0,
        );
      const near = !lite && x > -12 && x < 10 && z > 1.8 && z < 12;
      if (near) {
        for (let l = 0; l < (x < 1 ? 9 : 4); l++) {
          const az = next() * pi * 2;
          const length = (0.37 + next() * 0.42) * s;
          const dx = sin(az) * length,
            dz = cos(az) * length;
          add(
            "post",
            u + dx * 0.5,
            h + 0.08 * s,
            v + dz * 0.5,
            0.006 * s,
            length * 0.88,
            0.006 * s,
            "#524032",
            pi * 0.42,
            az,
          );
          for (let k = 0; k < 8; k++) {
            const t = 0.28 + 0.1 * k;
            const width = (0.155 + next() * 0.142) * s;
            const color = c.clone().multiplyScalar(0.96 + next() * 0.94);
            add(
              "maple",
              u + dx * t + (0.5 - next()) * 0.18 * s,
              h + t * 0.19 * s + (0.5 - next()) * 0.24 * s,
              v + dz * t + (0.5 - next()) * 0.18 * s,
              width,
              width * 1.14,
              width,
              color,
              -0.25 - next() * 1.25,
              az,
              next() * pi * 2,
            );
          }
        }
      }
      const tint = c.clone().multiplyScalar(1.58 - i * 0.065 + rand() * 0.43);
      for (let j = 0; j < 3; j++)
        add(
          "crown",
          u,
          h,
          v,
          (near ? 0.87 : 1.24) * s * spread,
          (near ? 0.86 : 1.27) * s,
          s,
          tint,
          -0.28 - j * 0.48,
          a + j * 2.1,
          rand() * 3,
        );
    }
  }
  function cabin(x, z, s = 1) {
    const part = (u, y, v, w, h, d, c, a) =>
      box(x + s * u, y * s, z + s * v, w * s, h * s, d * s, c, a);
    part(0, 0.82, 0, 3, 1.64, 2, "#d7c6a5");
    part(0, 0.13, 0, 3.1, 0.26, 2.1, "#82796a");
    part(0, 2.54, 0, 3.62, 0.12, 0.15, "#29343a");
    for (const side of [-1, 1]) {
      part(0, 1.53, side * 1.18, 3.6, 0.105, 0.1, "#463830");
      part(side * 1.42, 0.78, 1.12, 0.058, 1.55, 0.058, "#57514b");
      for (let row = 0; row < 8; row++) {
        const d = row * 0.18;
        part(
          0,
          2.56 - d * 0.637,
          side * (0.04 + d * 0.771),
          3.54,
          0.035,
          0.038,
          "#242f39",
          side * 0.69,
        );
      }
      for (const win of [-0.5, 0.5]) {
        part(side * 1.51, 0.94, win, 0.04, 0.86, 0.61, slate);
        part(side * 1.54, 0.94, win, 0.045, 0.04, 0.61, cream);
        part(side * 1.54, 0.94, win, 0.045, 0.85, 0.04, cream);
      }
      part(side, 0.45, 1.09, 0.84, 0.065, 0.19, cream);
      for (const edge of [-1, 1])
        part(side + edge * 0.395, 0.87, 1.095, 0.12, 0.8, 0.07, "#33574e");
    }
    for (const j of [-1, 1]) {
      part(0, 2.05, 0.59 * j, 3.55, 0.14, 1.51, slate, j * 0.69);
      for (let i = -6; i <= 6; i++)
        part(i * 0.27, 2.11, 0.59 * j, 0.027, 0.05, 1.51, "#56616a", j * 0.69);
      for (let i = 0; i < 10; i++)
        part(1.48 * j, 1.65 + i * 0.08, 0, 0.05, 0.09, 2 - i * 0.19, wood);
      part(j, 0.85, 1.01, 0.65, 0.76, 0.06, slate);
      part(j, 0.85, 1.05, 0.04, 0.76, 0.05, cream);
      part(j, 0.85, 1.05, 0.65, 0.04, 0.05, cream);
    }
    for (let i = -2; i <= 2; i++)
      part(i * 0.735, 0.82, 1.04, 0.075, 1.64, 0.08, wood);
    part(0, 0.66, 1.02, 0.66, 1.32, 0.08, wood);
    part(1, 2.35, -0.35, 0.32, 1.15, 0.36, "#aa5132");
    part(0, 0.08, 1.45, 3.4, 0.16, 0.85, wood);
  }
  if (!zone) {
    const geo = new T.PlaneGeometry(108, 108, 162, 162);
    geo.rotateX(-pi / 2);
    const p = geo.attributes.position,
      colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      p.setY(i, height(x, z));
      const c = new T.Color(
        Math.abs(x - river(z)) < 1.95 ? "#927953" : "#73813f",
      ).multiplyScalar(
        0.87 + 0.16 * rand() + 0.14 * sin(x * 0.8) * sin(z * 0.85),
      );
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrain = new T.Mesh(geo, meadow(rand, scans.Grass004));
    terrain.receiveShadow = true;
    root.add(terrain);
    for (let i = 0; i < 360; i++) {
      const x = rand() * 74 - 37,
        z = rand() * 54 - 33;
      if (
        (z < -11 || Math.abs(x) > 14 || z > 13) &&
        Math.abs(x - river(z)) > 2.25
      )
        tree(x, z, 0.58 + rand() * 1.08);
    }
    for (const [x, z] of [
      [-9.4, 2.45],
      [-11.25, 8.95],
      [-1.28, 6.84],
      [1.1, 5.85],
      [12.7, 2],
      [11, 7],
      [-3, -6],
      [-.48, -9.8],
      [11.8, -10.6],
      [-8, -10],
      [-5, 2],
      [2, 3],
    ])
      tree(x, z, 0.95);
    for (let i = 0; i < 6800; i++) {
      const x = rand() * 42 - 21,
        z = rand() * 32 - 16,
        y = height(x, z),
        bank = Math.abs(x - river(z));
      if (
        (x < 1 && x > -10 && z > 7.5 && z < 9) ||
        bank < 1.62 ||
        Math.abs(z) < 0.75 ||
        Math.abs(x) < 0.75
      )
        continue;
      if (bank < 1.95 && i % 3 === 0)
        add(
          "rock",
          x,
          y + 0.05,
          z,
          0.3 + rand() * 0.5,
          0.35,
          0.55,
          "#847969",
          rand(),
          rand(),
        );
      else
        add(
          "cone",
          x,
          y + 0.065,
          z,
          0.04,
          bank < 2 ? 0.65 : 0.12 + rand() * 0.17,
          0.038,
          "foliage",
          rand() * 0.38,
        );
      if (i % 7 === 0 && z < 5)
        ball(x, y + 0.2, z, 0.085, 0.075, 0.09, i % 2 ? cream : "#ffba25");
    }
    for (let i = 0; i < 130; i++) {
      const z = rand() * 37 - 20,
        // Keep the pavilion and studio clear of roots and overhanging crowns.
        side = i % 2 && (z < 1.8 || z > 8.8) ? 1 : -1,
        x = river(z) + side * (2.2 + rand() * 0.76);
      if (Math.abs(z) < 1.2) continue;
      if (i % 11 === 0) tree(x, z, 0.55 + rand() * 0.52);
      else
        add(
          "crown",
          x,
          height(x, z) + 0.23,
          z,
          1.35,
          0.96,
          1,
          "#65813d",
          -0.7,
          rand() * 6,
        );
    }
    for (let i = 0; i < 26; i++)
      box(
        -14.65 + i * 0.21,
        0.19 + 0.16 * sin((i * pi) / 25),
        0,
        0.198,
        0.16,
        1.65,
        wood,
      );
    for (const j of [-1, 1]) {
      for (let i = 0; i <= 6; i++)
        post(-14.6 + i * 0.83, 0.61, j * 0.8, 0.1, 1, 0.1, wood);
      box(-12.1, 1, j * 0.8, 5.2, 0.09, 0.09, wood);
      for (let i = 0; i < 10; i++)
        post(j * (2 + i), 0.42, 9, 0.12, 0.84, 0.12, wood);
      for (const y of [0.29, 0.64]) box(j * 6.5, y, 9, 9, 0.09, 0.1, wood);
    }
    // Staggered limestone lane, garden edging and lanterns.
    for (let row = 0; row < 8; row++)
      for (let i = 0; i < 45; i++) {
        const x = 0.4 - i * 0.218 + (row % 2) * 0.109,
          z = 7.76 + row * 0.146;
        add(
          "stone",
          x,
          0.018,
          z,
          0.211,
          0.044 + rand() * 0.013,
          0.14,
          new T.Color("#86796c").multiplyScalar(0.57 + 0.65 * rand()),
          0,
          (rand() - 0.5) * 0.045,
        );
      }
    for (const z of [7.56, 9.17]) {
      for (let i = 0; i < 30; i++) {
        const x = -0.82 - i * 0.31;
        if (z < 8 && x < -3) continue;
        for (let j = 0; j < 2; j++)
          add(
            "stone",
            x + j * 0.15,
            0.096 + j * 0.165,
            z,
            0.299,
            0.157,
            0.32,
            new T.Color("#998877").multiplyScalar(0.6 + rand() * 0.78),
          );
        add(
          "crown",
          x,
          0.44,
          z,
          0.69,
          0.52,
          0.45,
          i % 4 ? "#73432c" : "#a32a13",
          -0.7,
          rand() * 4,
        );
      }
    }
    // Plant pockets behind the coping stones, with irregular boulders and maple seedlings.
    for (let i = 0; i < 120; i++) {
      const side = i % 2,
        x = -0.6 - next() * (side ? 2.36 : 8.4);
      const z = side ? 7.22 - next() * 0.73 : 9.33 + next() * 0.47;
      const scale = 0.18 + next() * 0.46;
      if (i % 3 === 0)
        add(
          "rock",
          x,
          scale * 0.33,
          z,
          scale,
          scale * 0.9,
          scale * 1.25,
          "#bcae91",
          next(),
          next(),
        );
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4,
          r = next() * 0.23;
        add(
          "maple",
          x + r * sin(a),
          0.28 + scale * 0.48 - r,
          z + r * cos(a),
          0.31,
          0.26,
          0.23,
          i % 4 ? "#778035" : "#a83f15",
          -0.4 - next(),
          a,
          next() * 2,
        );
      }
    }
    const halo = lanternHalo();
    for (const x of [-1.6, -4.5, -8.4]) {
      tree(x, 9.76, 1.14);
      for (const z of [7.47, 8.96]) {
        if (z < 8 && x === -4.5) continue;
        post(x, 0.52, z, 0.103, 1.04, 0.103, "#432d23");
        post(x, 1.11, z, 0.208, 0.32, 0.208, "light");
        const glow = new T.Sprite(halo);
        glow.position.set(x, 1.11, z);
        glow.scale.setScalar(1.02);
        root.add(glow);
        for (let band = 0; band < 6; band++)
          post(x, 0.965 + 0.056 * band, z, 0.215, 0.009, 0.215, "#63432c");
        add("cone", x, 1.34, z, 0.4, 0.15, 0.4, "#312924");
        for (let j = 0; j < 4; j++)
          post(
            x + 0.105 * cos((j * pi) / 2),
            1.11,
            z + 0.105 * sin((j * pi) / 2),
            0.019,
            0.34,
            0.019,
            slate,
          );
      }
    }
    for (let i = 0; i < 540; i++) {
      const x = -rand() * 9.3,
        z = 7.7 + rand() * 1.23;
      ball(
        x,
        0.054,
        z,
        0.022 + rand() * 0.065,
        0.009,
        0.029,
        i % 3 ? "#9b3217" : "#bc6d19",
      );
    }
    // A-frame swings and an open-air performance deck
    for (const x of [6.8, 9.3])
      for (const side of [-1, 1])
        box(x, 0.87, 10.7 + side * 0.36, 0.1, 1.93, 0.11, wood, side * 0.4);
    box(8.05, 1.74, 10.7, 2.85, 0.13, 0.14, wood);
    for (const x of [7.5, 8.6]) {
      box(x, 0.53, 10.7, 0.65, 0.08, 0.33, "#c8512a");
      for (const side of [-1, 1])
        post(x + side * 0.29, 1.13, 10.7, 0.025, 1.23, 0.025, slate);
    }
    post(-6, 0.28, 10.95, 3.8, 0.46, 3.8, wood);
    for (let i = 0; i < 8; i++) {
      const x = -6 + 1.76 * cos((i * pi) / 4),
        z = 10.95 + 1.76 * sin((i * pi) / 4);
      post(x, 1.41, z, 0.09, 2.32, 0.09, wood);
      ball(x, 2.35, z, 0.2, 0.2, 0.2, "light");
    }
    add("cone", -6, 2.88, 10.95, 4.24, 1.05, 4.24, "#c8ac83");
    for (let i = 0; i < 15; i++)
      tree(11.5 + (i % 3) * 1.35, -8 + Math.floor(i / 3) * 1.6, 0.52);
  }
  // Close-up details share the estate's instanced geometry and materials.
  function table(x, z, y, width, depth) {
    box(x, y - 0.035, z, width, 0.07, depth, wood);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(
          x + a * (width / 2 - 0.05),
          y / 2,
          z + b * (depth / 2 - 0.05),
          0.06,
          y - 0.06,
          0.06,
          slate,
        );
  }
  if (zone === "stay") {
    table(1.9, 1.76, 0.78, 1.05, 0.51);
    box(1.9, 0.796, 1.76, 0.38, 0.032, 0.25, steel);
    box(1.9, 0.93, 1.61, 0.38, 0.25, 0.02, slate, -0.16);
    box(1.9, 0.93, 1.624, 0.348, 0.218, 0.01, "#81b5be", -0.16);
    for (let i = 0; i < 5; i++)
      box(1.9, 0.816, 1.7 + i * 0.022, 0.32, 0.005, 0.015, slate);
    post(2.2, 0.846, 1.82, 0.095, 0.132, 0.095, cream);
    post(2.2, 0.913, 1.82, 0.082, 0.004, 0.082, "#321e12");
    table(-1.92, 1.7, 0.73, 1.22, 0.58);
    for (let i = 0; i < 6; i++) {
      const x = -2.39 + i * 0.18;
      post(x, 0.846, 1.62, 0.147, 0.228, 0.147, i % 2 ? "#b66826" : "#768442");
      post(x, 0.975, 1.62, 0.153, 0.033, 0.153, "#c79a51");
      post(x, 0.834, 1.62, 0.15, 0.085, 0.15, cream);
      ball(x, 0.82, 1.836, 0.157, 0.15, 0.156, i % 2 ? "#ca4524" : "#c89c33");
      post(x, 0.905, 1.836, 0.017, 0.05, 0.017, leaf);
    }
    for (const x of [-1, 0, 1])
      for (const side of [-1, 1]) {
        post(x + side * 0.19, 0.488, 2.74, 0.224, 0.018, 0.224, cream);
        for (let j = 0; j < 4; j++)
          ball(
            x + side * 0.19 + 0.044 * sin(j * 1.6),
            0.519,
            2.74 + 0.044 * cos(j * 1.6),
            0.072,
            0.048,
            0.075,
            j % 2 ? leaf : "#d05229",
          );
      }
  }
  if (zone === "culture") {
    // Easel in front of the artist's cabin.
    for (const a of [-1, 1])
      box(
        -3.85 + 0.22 * a,
        0.69,
        0.97,
        0.055,
        1.4,
        0.055,
        wood,
        0,
        0,
        a * 0.26,
      );
    box(-3.85, 0.99, 1, 0.81, 0.65, 0.05, cream);
    box(-3.85, 0.64, 1, 0.95, 0.055, 0.15, wood);
    box(-3.85, 1.106, 1.03, 0.73, 0.339, 0.01, "#97b5af");
    ball(-3.67, 1.17, 1.045, 0.13, 0.13, 0.015, "#ffd177");
    for (let j = 0; j < 5; j++)
      box(
        -3.85,
        0.744 + j * 0.053,
        1.04,
        0.73,
        0.058,
        0.018,
        ["#776135", "#b09855", "#c97c45", "#708645", "#43634d"][j],
      );
    table(-1.16, 2.11, 0.76, 1.13, 0.53);
    for (let i = 0; i < 5; i++) {
      const x = -1.55 + i * 0.19;
      post(x, 0.843, 2.12, 0.15, 0.163, 0.15, "#b4653d");
      post(x, 0.929, 2.12, 0.134, 0.012, 0.134, "#4c3522");
      post(x, 1, 2.12, 0.012, 0.16, 0.012, leaf);
      for (const a of [-1, 1])
        ball(x + a * 0.04, 1.035 + a * 0.022, 2.12, 0.095, 0.042, 0.065, leaf);
    }
  }
  if (zone === "farm") {
    post(2.7, 0.34, 3.04, 0.95, 0.68, 0.95, steel);
    post(2.7, 0.69, 3.04, 0.88, 0.025, 0.88, "#39848b");
    for (let i = 0; i < 5; i++) {
      const x = 2.7 + 0.26 * sin(i * 1.26),
        z = 3.04 + 0.26 * cos(i * 1.26);
      ball(x, 0.702, z, 0.157, 0.03, 0.063, "#ed9a46");
      ball(x - 0.084, 0.702, z, 0.052, 0.025, 0.085, "#df7734");
    }
    for (const x of [-0.57, 0.57])
      for (let i = 0; i < 3; i++)
        add(
          "post",
          x + (i - 1) * 0.201,
          0.57,
          0,
          0.15,
          5.68,
          0.15,
          cream,
          pi / 2,
        );
  }
  if (zone === "cycle") {
    for (let i = 0; i < 3; i++) {
      const z = 1.28 + i * 0.38;
      box(2.6, 0.096, z, 2.37, 0.19, 0.32, "#614329");
      box(2.6, 0.204, z, 2.4, 0.033, 0.033, slate);
      for (let j = 0; j < 9; j++) {
        const x = 1.54 + j * 0.26;
        ball(x, 0.283, z + 0.082, 0.189, 0.16, 0.139, leaf);
        box(x, 0.214, z, 0.05, 0.041, 0.045, "#348f9a");
      }
    }
    box(1.31, 0.21, 1.3, 0.065, 0.065, 1.85, slate);
    box(1.19, 0.21, 0.4, 0.29, 0.066, 0.066, slate);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 14; j++)
        ball(
          -3.7 + 0.34 * sin(j * 4),
          0.692,
          -1 + i * 0.84 + 0.25 * cos(j * 2.7),
          0.174,
          0.13,
          0.155,
          j % 3 ? "#805d39" : "#767332",
        );
  }
  if (zone === "energy") {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        const x = (i - 1.5) * 1.28,
          z = (j - 1) * 1.36;
        post(x, 0.42, z, 0.09, 0.84, 0.09, steel);
        box(x, 0.8, z, 1.26, 0.08, 1.16, steel, 0.42);
        for (let k = -1; k <= 1; k++)
          for (let l = -2; l <= 2; l++)
            box(
              x + k * 0.408,
              0.855 - l * 0.09,
              z + l * 0.201,
              0.394,
              0.021,
              0.212,
              "solar",
              0.42,
            );
      }
    for (let i = 0; i < 2; i++) {
      const x = 3.6 + i * 1.4;
      box(x, 0.42, -0.8, 1.24, 0.84, 2.4, "#314137");
      ball(x, 0.87, -0.8, 1.26, 1.02, 2.4, "#263833");
      for (let j = -2; j <= 2; j++)
        box(x, 0.51, -0.8 + j * 0.48, 1.29, 0.92, 0.05, steel);
      post(x, 0.84, 0.63, 0.24, 1.25, 0.24, steel);
      add("cone", x, 1.45, 0.63, 0.25, 0.36, 0.55, "#92ae40", pi);
    }
  }
  if (zone === "farm") {
    for (const x of [-2.7, 0, 2.7]) {
      for (let i = -4; i <= 4; i++)
        for (const j of [-1, 1]) {
          box(x + j * 1.14, 0.86, i * 0.72, 0.055, 1.72, 0.05, cream);
          box(
            x + j * 0.57,
            2.03,
            i * 0.72,
            1.34,
            0.055,
            0.05,
            cream,
            0,
            0,
            -j * 0.54,
          );
        }
      for (const j of [-1, 1]) {
        box(x + j * 1.14, 0.86, 0, 0.035, 1.72, 5.8, "glass");
        box(x + j * 0.57, 2.03, 0, 1.34, 0.045, 5.8, "glass", 0, 0, -j * 0.54);
        box(
          x + j * 0.57,
          0.32,
          0,
          0.7,
          0.5,
          5.68,
          x === 2.7 ? "#327e88" : wood,
        );
        for (let k = 0; k < 16; k++)
          ball(
            x + j * 0.57,
            0.68,
            -2.62 + k * 0.35,
            0.56,
            0.34,
            0.36,
            "foliage",
          );
      }
      box(x, 2.38, 0, 0.08, 0.08, 5.9, cream);
    }
    for (let i = 0; i < 7; i++) {
      box(i * 0.87 - 2.6, 0.1, 5, 0.75, 0.2, 2, wood);
      for (let j = 0; j < 19; j++)
        ball(
          i * 0.87 - 2.6,
          0.29,
          4.1 + j * 0.1,
          0.66,
          0.29,
          0.2,
          i % 2 ? "#9474bd" : leaf,
        );
    }
  }
  if (zone === "culture") {
    box(0, 0.13, 0.42, 5.8, 0.26, 4.15, wood);
    for (let i = 0; i < 32; i++)
      box(i * 0.18 - 2.8, 0.27, 1.9, 0.165, 0.04, 1.15, wood);
    for (const j of [-1, 1]) {
      if (j < 0) box(0, 1.24, -1.31, 5, 2, 0.04, "glass");
      else
        for (const side of [-1, 1])
          box(side * 1.5, 1.24, 1.31, 2, 2, 0.04, "glass");
      box(2.5 * j, 1.24, 0, 0.04, 2, 2.62, "glass");
      box(0, 2.185, j * 1.45, 5.25, 0.025, 0.042, "light");
    }
    // Open entrance with exposed rafters and a continuous timber floor.
    for (let i = -13; i <= 13; i++)
      box(i * 0.19, 0.273, 0, 0.184, 0.023, 2.64, wood);
    for (let i = -5; i <= 5; i++)
      box(i * 0.46, 2.19, 0, 0.087, 0.17, 2.75, wood);
    for (const x of [-1, 1]) {
      for (const v of [-0.5, 0.5]) {
        box(x + v, 0.891, 0, 0.29, 0.02, 0.22, cream);
        post(x + v + 0.19, 0.937, 0.04, 0.085, 0.12, 0.085, "#446558");
        post(x + v + 0.19, 0.996, 0.04, 0.072, 0.005, 0.072, "#332315");
        add(
          "handle",
          x + v + 0.228,
          0.937,
          0.04,
          1,
          1,
          1,
          "#446558",
          0,
          0,
          -pi / 2,
        );
        box(x + v, 0.903, 0.047, 0.175, 0.009, 0.012, "#ad642c");
        for (let j = 0; j < 6; j++)
          box(
            x + v - 0.04,
            0.902,
            -0.08 + j * 0.014,
            0.135,
            0.002,
            0.003,
            "#766453",
          );
      }
      for (const z of [-1.16, 1.16])
        box(x * 2.35, 0.76, z, 0.27, 0.95, 0.25, wood);
      for (let i = 0; i < 10; i++)
        box(x * 2.35, 0.44 + i * 0.066, -1.16, 0.33, 0.041, 0.33, slate);
    }
    for (let i = -1; i <= 1; i++) {
      post(i * 1.33, 2.01, 0, 0.016, 0.48, 0.016, slate);
      ball(i * 1.33, 1.78, 0, 0.36, 0.28, 0.36, "light");
      for (let j = -4; j <= 4; j++)
        post(
          i * 1.33,
          1.78 + j * 0.027,
          0,
          0.366 * Math.sqrt(1 - ((j * 0.027) / 0.14) ** 2),
          0.006,
          0.366 * Math.sqrt(1 - ((j * 0.027) / 0.14) ** 2),
          "#78442a",
        );
    }
    box(0, 2.43, 0, 5.86, 0.28, 3.55, wood);
    for (const j of [-1, 1]) {
      box(0, 2.56, j * 1.78, 5.92, 0.1, 0.055, slate);
      box(j * 2.93, 2.56, 0, 0.055, 0.1, 3.58, slate);
      for (let i = -9; i <= 9; i++)
        box(j * 2.69, 1.31, i * 0.155, 0.12, 2.02, 0.04, wood, 0, 0.18);
      for (let i = -2; i <= 2; i++)
        box(i * 1.12, 2.19, j * 1.51, 0.11, 0.15, 0.61, "#795032");
    }
    for (let i = -2; i <= 2; i++)
      box(0, 0.045 + i * 0.026 + 0.06, 2.74 - i * 0.15, 2.85, 0.13, 0.16, wood);

    box(0, 2.6, 0, 5.74, 0.11, 3.43, leaf);
    for (let i = 0; i < 1150; i++) {
      const x = rand() * 5.44 - 2.72,
        z = rand() * 3.16 - 1.58;
      const color = sin(x * 4) + cos(z * 6) > 0.4 ? "#849040" : "#527039";
      add(
        "crown",
        x,
        2.695,
        z,
        0.36,
        0.33,
        0.32,
        color,
        -0.65 - rand() * 0.8,
        rand() * 6,
        rand() * 3,
      );
      if (i % 13 === 0)
        ball(x, 2.814, z, 0.054, 0.047, 0.054, i % 2 ? "#dfb768" : "#ab7797");
    }
    for (const side of [-1, 1]) {
      box(2.12 * side, 0.49, 2.12, 1.14, 0.42, 0.4, wood);
      for (let j = 0; j < 20; j++)
        add(
          "crown",
          side * 2.12 + rand() - 0.5,
          0.8,
          2.12,
          0.43,
          0.48,
          0.3,
          "#6b8534",
          -rand(),
          rand() * 6,
        );
      for (const x of [-1.6, 0, 1.6]) {
        post(x, 2.04, side * 0.73, 0.018, 0.5, 0.018, slate);
        ball(x, 1.8, side * 0.73, 0.19, 0.18, 0.19, "light");
      }
    }
    cabin(-3.85, -0.35, 0.69);
  }
  if (zone === "stay") {
    cabin(0, 0, 1.21);
    cabin(4, -1, 0.75);
    for (const x of [-3.25, 3.1]) {
      post(x, 0.66, 2, 1.92, 1.32, 1.92, cream);
      for (const h of [0.12, 1.22]) post(x, h, 2, 1.99, 0.09, 1.99, "#795336");
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8;
        post(
          x + 0.959 * sin(a),
          0.69,
          2 + 0.959 * cos(a),
          0.033,
          1.22,
          0.033,
          "#b29166",
        );
      }

      add("cone", x, 1.62, 2, 2.14, 0.69, 2.14, "#dc9c53");
      post(x, 1.97, 2, 0.4, 0.12, 0.4, slate);
      box(x, 0.52, 2.94, 0.52, 1.04, 0.09, wood);
    }
    for (let i = -1; i <= 1; i++) {
      post(i, 0.43, 2.74, 0.73, 0.085, 0.73, wood);
      post(i, 0.99, 2.74, 0.048, 1.98, 0.048, cream);
      add("cone", i, 1.88, 2.74, 1.11, 0.34, 1.11, cream);
    }
  }
  if (zone === "cycle") {
    for (const x of [-0.85, 0.85]) {
      post(x, 0.53, 0, 1.52, 1.06, 1.52, steel);
      post(x, 1.07, 0, 1.39, 0.04, 1.39, "#38949e");
      for (let i = 0; i < 24; i++)
        post(
          x + 0.75 * cos((i * pi) / 12),
          0.55,
          0.75 * sin((i * pi) / 12),
          0.1,
          1.1,
          0.1,
          wood,
        );
    }
    for (let i = 0; i < 3; i++) {
      box(-3.7, 0.32, i * 0.84 - 1, 1, 0.64, 0.76, wood);
      box(-3.7, 0.66, i * 0.84 - 1, 0.88, 0.08, 0.65, "#593823");
    }
    for (let i = 0; i < 2; i++) {
      const x = 2.7 + i * 1.8;
      for (const j of [-1, 1])
        box(x + j * 0.69, 0.69, 0, 0.075, 1.38, 0.075, wood);
      box(x, 0.56, 0, 1.48, 0.9, 0.72, wood);
      for (let j = 0; j < 9; j++)
        box(
          x - 0.68 + j * 0.17,
          1.52,
          0,
          0.17,
          0.08,
          1.12,
          j % 2 ? cream : "#c54e30",
          0.23,
        );
      for (let j = 0; j < 28; j++)
        ball(
          x + rand() * 1.25 - 0.62,
          1.06,
          rand() * 0.52 - 0.26,
          0.14,
          0.15,
          0.14,
          i ? leaf : "#ec7427",
        );
    }
  }
  if (!zone) addFacilities({box,post,ball,add,wood,cream,slate,steel});
  const wind = { value: 0 };
  for (const { type, material, items } of Object.values(batches)) {
    const mat = new T.MeshStandardMaterial(
      {
        timber: scans.Wood003,
        bark: scans.Bark001,
        maple: { ...scans.LeafSet010, alphaTest: 0.47, side: T.DoubleSide },
        crown: type === "crown" ? canopy(rand) : undefined,
        glass: {
          color: "#598e94",
          roughness: 0.13,
          transparent: true,
          opacity: 0.29,
          side: T.DoubleSide,
          depthWrite: false,
        },
        solar: { color: "#173f72", metalness: 0.55, roughness: 0.22 },
        light: {
          color: "#b56c25",
          emissive: "#ff952a",
          emissiveIntensity: 2.3,
        },
      }[material],
    );
    if (type === "stone" || type === "rock") {
      Object.assign(mat, scans.Rock001);
      mat.color.setScalar(3.65);
      projectSurface(mat, false);
    }
    if (material === "timber") projectSurface(mat, true);
    if (material === "maple") {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.wind = wind;
        shader.vertexShader =
          "uniform float wind;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            `
          #include <begin_vertex>
          transformed.z+=.14*abs(position.x)+.075*sin(wind*1.2+instanceMatrix[3].x*4.)*(position.y+.5);
        `,
          );
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
          vec3 leafScan=texture2D(map,vMapUv).rgb;
          diffuseColor.rgb*=vec3(.23+2.25*leafScan.g);
        `,
        );
      };
    }
    if (material === "foliage" || material === "crown")
      mat.onBeforeCompile = (s) => {
        s.uniforms.wind = wind;
        s.vertexShader =
          "uniform float wind;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n transformed.x+=.055*(position.y+.5)*sin(wind+instanceMatrix[3].x);",
          );
      };
    const mesh = new T.InstancedMesh(shapes[type], mat, items.length);
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow =
      material !== "glass" && material !== "foliage" && material !== "maple";
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  root.userData.wind = wind;
  return root;
}
export function Estate({ zone, motion }) {
  const scans = useScans();
  const lite = useThree((s) => s.gl.farmLite);
  const model = useMemo(() => build(zone, scans, lite), [zone, scans, lite]);
  useFrame((_, dt) => {
    if (motion) model.userData.wind.value += dt * 1.7;
  });
  React.useEffect(
    () => () => {
      const resources = new Set();
      model.traverse((o) => {
        if (!o.isMesh && !o.isSprite) return;
        if (o.isInstancedMesh) o.dispose();
        if (o.isMesh) resources.add(o.geometry);
        resources.add(o.material);
        for (const texture of [
          o.material.map?.isCanvasTexture ? o.material.map : null,
          o.material.userData.noise,
          o.material.userData.shade,
        ])
          if (texture) resources.add(texture);
      });
      for (const resource of resources) resource.dispose();
    },
    [model],
  );
  return (
    <>
      <primitive object={model} />
      {zone === "culture" && (
        <>
          <Pavilion />
          <Contacts />
        </>
      )}
    </>
  );
}
function Rotor({ motion, x, z, water = false }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (motion)
      ref.current.rotation[water ? "x" : "z"] += dt * (water ? 1.6 : 0.62);
  });
  return (
    <group position={[x, water ? 0.03 : 4.7, z]}>
      {!water && (
        <mesh position={[0, -2.35, -0.18]} castShadow>
          <cylinderGeometry args={[0.067, 0.17, 4.7]} />
          <meshStandardMaterial color={cream} />
        </mesh>
      )}
      <group ref={ref}>
        <mesh rotation={[0, 0, pi / 2]}>
          <cylinderGeometry args={[0.17, 0.17, water ? 2 : 0.32]} />
          <meshStandardMaterial color={steel} />
        </mesh>
        {Array.from({ length: water ? 6 : 3 }, (_, i) => (
          <group
            key={i}
            rotation={water ? [(i * pi) / 3, 0, 0] : [0, 0, (i * 2 * pi) / 3]}
          >
            <mesh
              castShadow
              position={[0, water ? 0.25 : 1, 0]}
              rotation={water ? [0.47, 0, pi / 2] : [0, 0, 0.06]}
            >
              <cylinderGeometry
                args={
                  water
                    ? [0.16, 0.16, 1.56, 12, 1, true, 0, pi]
                    : [0.022, 0.135, 2, 8]
                }
              />
              <meshStandardMaterial
                side={T.DoubleSide}
                color={water ? "#d78730" : cream}
              />
            </mesh>
          </group>
        ))}
      </group>
      {water &&
        [-1, 1].map((j) => (
          <mesh key={j} position={[j * 0.95, 0, 0]}>
            <boxGeometry args={[0.24, 0.32, 1.88]} />
            <meshStandardMaterial color={slate} />
          </mesh>
        ))}
    </group>
  );
}
const lightRiver = riverGeometry(river);
function Stream({ motion, compact }) {
  const mirror = useMemo(() => riverMirror(river, compact), [compact]);
  useFrame((_, dt) => {
    if (motion) mirror.material.uniforms.flow.value += dt;
  });
  React.useEffect(
    () => () => {
      mirror.dispose();
      mirror.geometry.dispose();
    },
    [mirror],
  );
  return <primitive object={mirror} />;
}
export default function Landscape({ motion }) {
  const compact = useThree((s) => s.gl.farmCompact);
  const lite = useThree((s) => s.gl.farmLite);
  return (
    <>
      {compact ? (
        <hemisphereLight args={["#fff3dc", "#736852", 0.68]} />
      ) : (
        <Environment
          files="/materials/DayEnvironmentHDRI016_1K_HDR.exr"
          environmentIntensity={0.47}
        />
      )}
      <Estate motion={motion} />
      {lite ? (
        <mesh position={[0, -0.074, 0]} rotation={[-pi / 2, 0, 0]}>
          <primitive attach="geometry" object={lightRiver} />
          <meshStandardMaterial color="#388381" roughness={0.3} />
        </mesh>
      ) : (
        <Stream motion={motion} compact={compact} />
      )}
      <Rotor motion={motion} x={-9} z={-8} />
      <Rotor motion={motion} x={-4.9} z={-9} />
      <Rotor water motion={motion} x={river(-5)} z={-5} />
    </>
  );
}
