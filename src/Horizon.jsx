import React, { useMemo } from "react";
import * as T from "three";

// Layered ridgelines beyond the navigable farm. Height mist fades each valley.
function ridge(layer) {
  const radius = 60 + layer * 20;
  const geo = new T.PlaneGeometry(1, 1, 640, 1);
  const p = geo.attributes.position,
    colors = [];
  const base = new T.Color(["#635659", "#937775", "#c39882"][layer]);
  const mist = new T.Color("#ffe1ba");
  for (let i = 0; i < p.count; i++) {
    const a = (2 * Math.PI * (i % 641)) / 640;
    const h =
      radius *
      (0.12 +
        layer * 0.065 +
        0.05 * Math.sin(5 * a + layer * 3) +
        0.036 * Math.sin(11 * a + layer) +
        0.02 * Math.cos(23 * a) +
        0.006 * Math.sin(117 * a));
    p.setXYZ(i, radius * Math.cos(a), i < 641 ? h : -6, radius * Math.sin(a));
    const c = base.clone().lerp(mist, i < 641 ? 0.24 + 0.09 * layer : 0.98);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return geo;
}
export function Horizon() {
  const hills = useMemo(() => [0, 1, 2].map(ridge), []);
  return (
    <>
      {hills.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshBasicMaterial vertexColors fog={false} side={T.DoubleSide} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[165, 48, 32]} />
        <shaderMaterial
          side={T.BackSide}
          depthWrite={false}
          vertexShader={`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec3 dir;
      void main(){
       vec3 ray=normalize(dir);
       vec3 sky=mix(vec3(1.,.64,.39),vec3(.16,.24,.34),smoothstep(.06,.68,ray.y));
       float haze=max(dot(ray,normalize(vec3(-1.,.38,-.55))),0.);
       sky+=vec3(1.,.56,.26)*(pow(haze,14.)+pow(haze,180.)*3.);
       gl_FragColor=vec4(sky,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`}
        />
      </mesh>
    </>
  );
}
