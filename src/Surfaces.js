import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// Cutout clusters preserve leaf-scale silhouettes without a mesh per leaf.
export function canopy(rand) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  for (let i = 0; i < 80; i++) {
    const angle = i * 2.4,
      r = Math.sqrt(rand()) * 95;
    const x = 128 + r * Math.sin(angle),
      y = 128 + r * Math.cos(angle);
    const shade = 70 + rand() * 120;
    for (let j = 0; j < 90; j++) {
      const a = rand() * 6.28,
        d = Math.sqrt(rand()) * 29;
      const light = Math.floor(shade + rand() * 65);
      ctx.fillStyle = "rgb(" + light + "," + light + "," + light + ")";
      ctx.beginPath();
      ctx.ellipse(
        x + d * Math.cos(a),
        y + d * Math.sin(a),
        2 + rand() * 4,
        1 + rand() * 2,
        a,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  const map = new T.CanvasTexture(canvas);
  return { map, alphaTest: 0.39, side: T.DoubleSide, roughness: 0.91 };
}

export function meadow(rand) {
  // Bake soft contact shading in ground coordinates, including the main foundations.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.filter = "blur(12px)";
  ctx.fillStyle = "rgba(0,0,0,.68)";
  for (const [x, z, w, d] of [
    [-6, 5.4, 6.45, 4.7],
    [6, 5, 4.5, 3.55],
    [10, 4, 2.95, 2.3],
    [2.75, 7, 2.4, 2.4],
    [9.1, 7, 2.4, 2.4],
    [0, 0, 3.45, 2],
    [-7, -4, 5.5, 4.4],
    [6, -4, 8.35, 6.28],
    [-2.8, -4.5, 3.2, 3.4],
    [3.6, 0, 3.55, 1.4],
  ]) {
    ctx.fillRect(
      512 + 32 * (x - w / 2),
      512 + 32 * (z - d / 2),
      32 * w,
      32 * d,
    );
  }
  const shade = new T.CanvasTexture(canvas);
  shade.flipY = false;
  const n = 512,
    pixels = new Uint8Array(n * n);
  for (let i = 0; i < pixels.length; i++) pixels[i] = rand() * 256;
  const noise = new T.DataTexture(pixels, n, n, T.RedFormat);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.magFilter = T.LinearFilter;
  noise.minFilter = T.LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  mat.userData.noise = noise;
  mat.userData.shade = shade;
  mat.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: noise };
    s.uniforms.shade = { value: shade };
    s.vertexShader =
      "varying vec2 field;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nfield=position.xz;",
      );
    s.fragmentShader =
      "varying vec2 field; uniform sampler2D grain,shade;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float fleck=texture2D(grain,field*.122).r;
      float tuft=texture2D(grain,field*.021).r;
      float patchiness=texture2D(grain,field*.0028).r;
      float road=min(abs(field.y-.42*sin(field.x*.58)),abs(field.x-.38*sin(field.y*.72)));
      float lane=abs(abs(field.y)-2.8-.34*cos(field.x*.72));
      if(abs(field.x)<10.)road=min(road,lane+.19);
      float verge=road+.12*(tuft-.5)+.07*(fleck-.5);
      vec3 grass=diffuseColor.rgb*(.55+.6*patchiness+.34*tuft)*mix(vec3(.68,.85,.82),vec3(1.37,1.08,.93),patchiness);
      vec3 gravel=vec3(.52,.362,.202)*(.72+.38*tuft+.25*patchiness);
      diffuseColor.rgb=mix(gravel,grass,smoothstep(.48,.69,verge))*(.62+.76*fleck)*texture2D(shade,field/32.+.5).r;
    `,
      );
  };
  return mat;
}

export function riverMirror(river) {
  // Reflector expects the reflecting plane in local XY, with its normal along +Z.
  const geo = new T.PlaneGeometry(3.55, 108, 1, 432);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + river(-p.getY(i)));
  const mirror = new Reflector(geo, {
    textureWidth: 512,
    textureHeight: 512,
    multisample: 0,
    clipBias: 0.0001,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = -0.074;
  // Reuse a stationary reflection between updates while the ripple shader keeps moving.
  const reflect = mirror.onBeforeRender;
  const view = new T.Matrix4(),
    projection = new T.Matrix4();
  let last = -Infinity;
  mirror.onBeforeRender = (renderer, scene, camera) => {
    const now = performance.now();
    if (
      now - last < 100 &&
      view.equals(camera.matrixWorld) &&
      projection.equals(camera.projectionMatrix)
    )
      return;
    view.copy(camera.matrixWorld);
    projection.copy(camera.projectionMatrix);
    last = now;
    reflect.call(mirror, renderer, scene, camera);
  };
  const mat = mirror.material;
  mat.transparent = true;
  mat.uniforms.flow = { value: 0 };
  mat.vertexShader =
    "varying vec3 worldP;\n" +
    mat.vertexShader.replace(
      "void main() {",
      "void main() { worldP=(modelMatrix*vec4(position,1.)).xyz;",
    );
  mat.fragmentShader = `
    varying vec3 worldP;
    varying vec4 vUv;
    uniform sampler2D tDiffuse;
    uniform float flow;
    void main(){
      vec2 p=worldP.xz;
      float wake=exp(-length((p-vec2(-13.55,-4.3))*vec2(1.,.55)));
      p.y-=flow*.72;
      float r=sin(28.*p.y+3.*sin(7.*p.x+4.*p.y))+sin(p.y*49.+4.*cos(8.*p.x+p.y));
      vec2 slope=vec2(sin(14.*p.x+8.*p.y)+sin(43.*p.x+p.y),r)*(.048+.09*wake);
      vec3 reflection=texture2D(tDiffuse,vUv.xy/vUv.w+slope*.056).rgb;
      vec3 eye=normalize(cameraPosition-worldP);
      vec3 normal=normalize(vec3(slope.x,1.,slope.y));
      float fresnel=pow(1.-clamp(dot(eye,normal),0.,1.),4.);
      float spark=pow(max(0.,dot(normal,normalize(eye+normalize(vec3(-16.,10.,-14.))))),510.);
      reflection=reflection/(1.+reflection)*vec3(.69,.86,.98);
      vec3 water=mix(vec3(.009,.079,.077),reflection,.28+.61*fresnel);
      water+=vec3(1.,.64,.27)*spark*1.35+vec3(.53,.67,.63)*wake*smoothstep(1.1,2.,r);
      gl_FragColor=vec4(water,.89);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  return mirror;
}

// Grain runs along the longest local axis of each beam or plank.
export function timber(mat) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 plank;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 point=position*dims;
      plank=dims.x>max(dims.y,dims.z)?point:(dims.y>dims.z?point.yxz:point.zyx);
      plank+=instanceMatrix[3].xyz;
    `,
      );
    s.fragmentShader =
      "varying vec3 plank;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float ring=length(plank.yz+vec2(.01*sin(plank.x*4.),.023*sin(plank.x*2.)));
      float cuts=sin(ring*178.+sin(39.*ring)*2.5);
      float board=.86+.11*sin(plank.y*15.+plank.z*9.);
      diffuseColor.rgb*=board+cuts*.115/(1.+200.*fwidth(ring));
    `,
      );
  };
}

// A small, depth-tested halo shares one texture across the lanterns.
export function lanternHalo() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "rgba(255,172,78,.75)");
  gradient.addColorStop(0.33, "rgba(255,134,41,.24)");
  gradient.addColorStop(1, "rgba(255,112,26,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  return new T.SpriteMaterial({
    map: new T.CanvasTexture(canvas),
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

export function limestone(mat) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 stone;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n stone=(instanceMatrix*vec4(position,1.)).xyz;",
      );
    s.fragmentShader =
      "varying vec3 stone;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec2 uv=stone.xz+stone.y;
      float grain=fract(sin(dot(floor(uv*380.),vec2(12.9898,78.233)))*43758.5453);
      float vein=sin(uv.x*56.+uv.y*34.+sin(uv.y*61.)*.75);
      diffuseColor.rgb*=.79+.1*vein+.34*grain;
    `,
      );
  };
}
