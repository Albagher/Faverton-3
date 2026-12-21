import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useThree } from "@react-three/fiber";

const sin = Math.sin,
  cos = Math.cos,
  pi = Math.PI;
const river = (z) => -12 + 1.6 * sin(z * 0.32);
const height = (x, z) =>
  Math.min(1, Math.max(0, (Math.max(Math.abs(x), Math.abs(z)) - 10) / 9)) *
    (1.6 * sin(x * 0.32) * cos(z * 0.32) + 1.8) *
    Math.min(1, Math.abs(x - river(z)) / 6) -
  0.38 * Math.max(0, Math.min(1, 2.1 - Math.abs(x - river(z))));
const wood = "#ac683e",
  cream = "#ffedcd",
  slate = "#344452",
  leaf = "#598232",
  steel = "#bbc7bb";
function build(zone) {
  let seed = 1234;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new T.Group(),
    batches = {},
    dummy = new T.Object3D();
  const shapes = {
    box: new T.BoxGeometry(),
    round: new T.SphereGeometry(0.5, 8, 5),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 5),
    rock: new T.IcosahedronGeometry(0.5, 0),
  };
  function add(type, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(rx, ry, rz);
    dummy.updateMatrix();
    const material = ["glass", "solar", "light", "foliage"].includes(color)
      ? color
      : "base";
    const key = type + material;
    const batch = (batches[key] ??= { type, material, items: [] });
    batch.items.push([
      dummy.matrix.clone(),
      new T.Color(
        material === "base"
          ? color
          : material === "foliage"
            ? [leaf, "#849b39", "#315d35", "#a5ad43"][Math.floor(rand() * 4)]
            : "white",
      ),
    ]);
  }
  const box = (...a) => add("box", ...a),
    post = (...a) => add("post", ...a),
    ball = (...a) => add("round", ...a);
  function tree(x, z, s) {
    const y = height(x, z);
    post(x, y + s * 0.63, z, 0.18 * s, 1.26 * s, 0.18 * s, "#704431");
    const c = [
      "#457333",
      "#77932f",
      "#285632",
      "#8d9935",
      "#42632e",
      "#ab772d",
    ][Math.floor(rand() * 6)];
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 11) * 0.66 * s;
      ball(
        x + r * sin(a),
        y + s * (2.25 - i * 0.08 + rand() * 0.32),
        z + r * cos(a),
        s * 0.9,
        s * (0.8 + rand() * 0.5),
        s * 0.86,
        new T.Color(c).multiplyScalar(0.7 + rand() * 0.55),
      );
    }
  }
  function cabin(x, z, s = 1) {
    const part = (u, y, v, w, h, d, c, a) =>
      box(x + s * u, y * s, z + s * v, w * s, h * s, d * s, c, a);
    part(0, 0.82, 0, 3, 1.64, 2, cream);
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
        Math.abs(x - river(z)) < 1.95 ? "#927953" : "#95aa50",
      ).multiplyScalar(
        0.87 + 0.16 * rand() + 0.14 * sin(x * 0.8) * sin(z * 0.85),
      );
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrain = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true }),
    );
    terrain.receiveShadow = true;
    root.add(terrain);
    for (let i = 0; i < 360; i++) {
      const x = rand() * 74 - 37,
        z = rand() * 54 - 33;
      if (
        (z < -11 || Math.abs(x) > 14 || z > 13) &&
        Math.abs(x - river(z)) > 2.25
      )
        tree(x, z, 0.58 + rand() * 1.25);
    }
    for (const [x, z] of [
      [-9, 3],
      [-9, 7],
      [-4, 8],
      [3, 7],
      [10, 2],
      [11, 7],
      [-3, -6],
      [2, -8],
      [9, -9],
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
      if (bank < 1.62 || Math.abs(z) < 0.75 || Math.abs(x) < 0.75) continue;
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
          0.085,
          bank < 2 ? 0.65 : 0.12 + rand() * 0.17,
          0.08,
          "foliage",
          rand() * 0.38,
        );
      if (i % 7 === 0)
        ball(x, y + 0.2, z, 0.085, 0.075, 0.09, i % 2 ? cream : "#ffba25");
    }
    for (let i = -200; i <= 200; i++) {
      const t = i * 0.1;
      if (Math.abs(t - river(0)) > 1.8)
        post(
          t,
          height(t, 0) + 0.016,
          0.42 * sin(t * 0.58),
          1.25,
          0.035,
          1.25,
          "#dfbf86",
        );
      post(
        0.38 * sin(t * 0.72),
        height(0, t) + 0.015,
        t,
        1.22,
        0.035,
        1.22,
        "#dfbf86",
      );
      if (Math.abs(t) < 10)
        for (const j of [-1, 1])
          post(
            t,
            0.012,
            j * (2.8 + 0.34 * cos(t * 0.72)),
            0.85,
            0.032,
            0.85,
            "#e1bd87",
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
    add("cone", -6, 2.88, 10.95, 4.24, 0.8, 4.24, cream);
    for (let i = 0; i < 15; i++)
      tree(11.5 + (i % 3) * 1.35, -8 + Math.floor(i / 3) * 1.6, 0.52);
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
      box(i * 0.18 - 2.8, 0.27, 1.9, 0.165, 0.04, 1.15, "#d39b61");
    for (const j of [-1, 1]) {
      box(0, 1.24, j * 1.31, 5, 2, 0.04, "glass");
      box(2.5 * j, 1.24, 0, 0.04, 2, 2.62, "glass");
      for (let i = -5; i <= 5; i++)
        box(i * 0.5, 1.3, 1.38 * j, 0.09, 2.15, 0.12, wood);
      for (let i = -3; i <= 3; i++)
        box(2.55 * j, 1.3, i * 0.42, 0.09, 2.15, 0.1, wood);
      box(0, 2.23, j * 1.47, 5.5, 0.07, 0.07, "light");
      box(j, 0.84, 0, 1.66, 0.08, 0.58, wood);
      for (let i = -1; i <= 1; i++)
        for (const v of [-1, 1]) {
          box(j + i * 0.58, 0.56, v * 0.58, 0.39, 0.45, 0.36, slate);
          box(j + i * 0.58, 0.84, v * 0.74, 0.39, 0.46, 0.05, wood);
        }
    }
    box(0, 1.44, -1.23, 2, 1.05, 0.06, cream);
    box(0, 2.43, 0, 5.86, 0.28, 3.55, wood);
    box(0, 2.6, 0, 5.74, 0.11, 3.43, leaf);
    for (let i = 0; i < 740; i++)
      ball(
        rand() * 5.6 - 2.8,
        2.68,
        rand() * 3.24 - 1.62,
        0.24,
        0.08 + rand() * 0.19,
        0.22,
        "foliage",
      );
    cabin(-3.85, -0.35, 0.69);
    for (let i = 0; i < 3; i++)
      box(3.38, 0.22 + i * 0.2, -1, 0.88, 0.13, 1.4, wood);
  }
  if (zone === "stay") {
    cabin(0, 0, 1.21);
    cabin(4, -1, 0.75);
    for (const x of [-3.25, 3.1]) {
      post(x, 0.66, 2, 1.92, 1.32, 1.92, cream);
      add("cone", x, 1.62, 2, 2.14, 0.69, 2.14, "#dc9c53");
      post(x, 1.97, 2, 0.4, 0.12, 0.4, slate);
      box(x, 0.52, 2.94, 0.52, 1.04, 0.09, wood);
    }
    for (let i = -1; i <= 1; i++) {
      post(i, 0.43, 2.74, 0.73, 0.85, 0.73, wood);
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
  const wind = { value: 0 };
  for (const { type, material, items } of Object.values(batches)) {
    const mat = new T.MeshStandardMaterial(
      {
        glass: {
          color: "#95cdda",
          roughness: 0.13,
          transparent: true,
          opacity: 0.43,
          side: T.DoubleSide,
          depthWrite: false,
        },
        solar: { color: "#173f72", metalness: 0.55, roughness: 0.22 },
        light: { emissive: "#ffbc52", emissiveIntensity: 3 },
      }[material],
    );
    if (material === "foliage")
      mat.onBeforeCompile = (s) => {
        s.uniforms.wind = wind;
        s.vertexShader =
          "uniform float wind;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n transformed.x+=.22*(position.y+.5)*sin(wind+instanceMatrix[3].x);",
          );
      };
    const mesh = new T.InstancedMesh(shapes[type], mat, items.length);
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = material !== "glass" && material !== "foliage";
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  root.userData.wind = wind;
  return root;
}
export function Estate({ zone, motion }) {
  const model = useMemo(() => build(zone), [zone]);
  useFrame((_, dt) => {
    if (motion) model.userData.wind.value += dt * 1.7;
  });
  return <primitive object={model} />;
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
function Stream({ motion }) {
  const { geo, mat } = useMemo(() => {
    const geo = new T.PlaneGeometry(3.43, 120, 14, 480);
    geo.rotateX(-pi / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + river(p.getZ(i)));
    const mat = new T.MeshPhysicalMaterial({
      color: "#298d94",
      roughness: 0.16,
      metalness: 0.27,
      transparent: true,
      opacity: 0.88,
      clearcoat: 0.65,
    });
    const clock = (mat.userData.clock = { value: 0 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.flow = clock;
      s.vertexShader =
        "varying vec3 worldP;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nworldP=position;",
        );
      s.fragmentShader =
        "varying vec3 worldP;uniform float flow;\n" +
        s.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          `
vec2 p=worldP.xz;
float wake=exp(-length((p-vec2(-13.55,-4.3))*vec2(1.,.55)));
p.y-=flow*.72;
float r=sin(28.*p.y+3.*sin(7.*p.x+4.*p.y))+sin(p.y*49.+4.*cos(8.*p.x+p.y));
normal=normalize(normal+vec3(.09*sin(9.*p.x+5.*p.y),r*(.09+.18*wake),0.));
diffuseColor.rgb+=vec3(.6,.87,.82)*smoothstep(1.87-wake,2.,r);
`,
        );
    };
    return { geo, mat };
  }, []);
  useFrame((_, dt) => {
    if (motion) mat.userData.clock.value += dt;
  });
  return <mesh position={[0, -0.074, 0]} geometry={geo} material={mat} />;
}
export default function Landscape({ motion }) {
  const { gl, scene } = useThree();
  React.useEffect(() => {
    const gen = new T.PMREMGenerator(gl),
      room = new RoomEnvironment(),
      env = gen.fromScene(room, 0.05);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.25;
    room.dispose();
    gen.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <Estate motion={motion} />
      <Stream motion={motion} />
      <Rotor motion={motion} x={-9} z={-8} />
      <Rotor motion={motion} x={-4.9} z={-9} />
      <Rotor water motion={motion} x={river(-5)} z={-5} />
    </>
  );
}
