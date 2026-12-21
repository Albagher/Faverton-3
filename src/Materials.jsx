import React, { useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as T from "three";

const scans = ["Wood003", "Rock001", "Bark001", "Grass004", "LeafSet010"];
const files = scans.flatMap((name) =>
  ["Color", "NormalGL", "Roughness"].map(
    (channel) => `/materials/${name}_1K-JPG_${channel}.webp`,
  ),
);
files.push("/materials/LeafSet010_1K-JPG_Opacity.webp");
const compactFiles = files.map((url) =>
  url.replace("/materials/", "/materials/mobile/"),
);
// Remove rejected Suspense entries before a new network attempt.
export function resetFarmAssets() {
  useGLTF.clear("/pavilion.glb");
  useLoader.clear(T.TextureLoader, compactFiles);
  useLoader.clear(T.TextureLoader, files);
}
export function useScans() {
  const compact = useThree((s) => s.gl.farmCompact);
  const loaded = useLoader(T.TextureLoader, compact ? compactFiles : files);
  return useMemo(() => {
    const maps = {};
    for (const [i, name] of scans.entries()) {
      const [map, normalMap, roughnessMap] = loaded.slice(3 * i, 3 * i + 3);
      map.colorSpace = T.SRGBColorSpace;
      for (const texture of [map, normalMap, roughnessMap]) {
        texture.wrapS = texture.wrapT = T.RepeatWrapping;
        texture.anisotropy = 4;
      }
      maps[name] = {
        map,
        normalMap,
        roughnessMap,
        normalScale: new T.Vector2(0.65, 0.65),
      };
    }
    maps.Wood003.roughness = 1.38;
    maps.LeafSet010.alphaMap = loaded.at(-1);
    return maps;
  }, [loaded]);
}

// Keep texture scale independent of the dimensions of each instanced beam or stone.
export function projectSurface(material, wood) {
  material.customProgramCacheKey = () => (wood ? "lumber" : "rock");
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>",
      `
     #include <uv_vertex>
     vec3 dimensions=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec3 p=position*dimensions;
     vec3 n=abs(normal);
     vec2 surface = n.y>max(n.x,n.z)?p.xz:n.x>n.z?p.zy:p.xy;
     vec2 scale = n.y>max(n.x,n.z)?dimensions.xz:n.x>n.z?dimensions.zy:dimensions.xy;
     ${wood ? "if(scale.x>scale.y)surface=surface.yx;surface*=vec2(1.05,.56);" : "surface*=1.6;"}
     surface+=instanceMatrix[3].xz*.73;
     vMapUv=surface;
     vNormalMapUv=surface;
     vRoughnessMapUv=surface;
   `,
    );
  };
}
export function Pavilion() {
  const { nodes } = useGLTF("/pavilion.glb");
  const { Wood003 } = useScans();
  const finishes = {
    Oak: { ...Wood003, color: "#f3dac7" },
    Walnut: { ...Wood003, color: "#92705a" },
    Linen: { color: "#77614a", roughness: 0.96 },
    Brass: { color: "#da974c", metalness: 0.8, roughness: 0.3 },
    Bronze: { color: "#40372f", metalness: 0.72, roughness: 0.43 },
  };
  return (
    <group>
      {Object.entries(finishes).map(([name, props]) => (
        <mesh
          key={name}
          geometry={nodes[name].geometry}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial {...props} />
        </mesh>
      ))}
    </group>
  );
}

// Local contact masks stay registered with the furniture in the pavilion GLB.
function contactMap(top) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.scale(200, 190);
  ctx.translate(2.56, 1.35);
  function shadow(x, z, w, d, opacity) {
    ctx.save();
    ctx.translate(x, z);
    ctx.scale(w, d);
    const grad = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 1);
    grad.addColorStop(0, "rgba(24,9,3," + opacity + ")");
    grad.addColorStop(1, "rgba(24,9,3,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  for (const x of [-1, 1]) {
    if (top) {
      for (const u of [-0.5, 0.5]) {
        shadow(x + u, 0, 0.32, 0.195, 0.46);
        shadow(x + u + 0.19, 0.04, 0.106, 0.08, 0.8);
      }
    } else {
      shadow(x, 0, 1.48, 1.21, 0.68);
      for (const leg of [-0.64, 0.64]) shadow(x + leg, 0, 0.127, 0.48, 0.8);
      for (const j of [-1, 0, 1])
        for (const side of [-1, 1]) {
          shadow(x + 0.58 * j, side * 0.586, 0.41, 0.42, 0.49);
          for (const a of [-0.155, 0.155])
            for (const b of [-0.137, 0.137])
              shadow(x + 0.58 * j + a, side * 0.586 + b, 0.083, 0.086, 0.76);
        }
    }
  }
  return new T.CanvasTexture(canvas);
}
export function Contacts() {
  const masks = useMemo(() => [contactMap(false), contactMap(true)], []);
  React.useEffect(() => () => masks.forEach((t) => t.dispose()), [masks]);
  return masks.map((map, i) => (
    <mesh
      key={i}
      position={[0, i ? 0.8785 : 0.286, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={-2}
    >
      <planeGeometry args={[5.12, 2.7]} />
      <meshBasicMaterial transparent map={map} depthWrite={false} />
    </mesh>
  ));
}
