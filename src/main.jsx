import { Funding, SupportLink } from "./Support.jsx";
import Network from "./Network.jsx";
import { networkCamera, initialFocus } from "./network.js";
import { frameDetail } from "./Closeup.js";
import { Vector3 } from "three";
import ModulePins from "./ModulePins";
import { resetFarmAssets } from "./Materials.jsx";
import { StillTour, createFarmRenderer, NoWebGL } from "./Display.jsx";
import { Horizon } from "./Horizon.jsx";
import { enterStop, frameStop } from "./Walk.js";
import React, { useState, useEffect, useRef, Component } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import "./style.css";
import Landscape, { Estate } from "./Landscape.jsx";
import Services from "./Services.jsx";
const zones = [
  [
    "energy",
    "Green energy",
    "Énergies vertes",
    "Solar, wind, river energy and biogas.",
    "Solaire, éolien, hydraulique et biogaz.",
    [-7, 0, -4],
  ],
  [
    "farm",
    "Sustainable agriculture",
    "Agriculture durable",
    "Hydroponics and aquaponics.",
    "Hydroponie et aquaponie.",
    [6, 0, -4],
  ],
  [
    "culture",
    "Arts & learning",
    "Arts et formation",
    "Artist residencies and farmer workshops.",
    "Résidences artistiques et ateliers agricoles.",
    [-6, 0, 5],
  ],
  [
    "stay",
    "Nature & hospitality",
    "Nature et accueil",
    "Tourism, coworking and local food.",
    "Tourisme, coworking et produits locaux.",
    [6, 0, 5],
  ],
  [
    "cycle",
    "Circular resources",
    "Ressources circulaires",
    "Water reuse and organic waste recovery.",
    "Réutilisation de l’eau et valorisation des déchets.",
    [0, 0, 0],
  ],
];
function Scene({
  network,
  active,
  animateDetail,
  walk,
  selected,
  choose,
  motion,
  fr,
  progress,
  software,
}) {
  const path = useRef(),
    controls = useRef(),
    focused = useRef(false);
  const move = useRef(null);
  const lens = useRef(null);
  const saved = useRef(null);
  useFrame((state, dt) => {
    const { camera, size } = state;
    if (network && controls.current) {
      if (!saved.current)
        saved.current = {
          eye: camera.position.clone(),
          target: controls.current.target.clone(),
          fov: camera.fov,
        };
      const detail = network.detail ? network.id : null;
      const aspect = size.width / size.height;
      if (lens.current?.aspect !== aspect || lens.current?.detail !== detail) {
        const shot = networkCamera(aspect, detail);
        lens.current = { aspect, detail };
        move.current = null;
        camera.clearViewOffset();
        camera.fov = shot.fov;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        camera.position.copy(shot.position);
        controls.current.target.copy(
          shot
            .getWorldDirection(new Vector3())
            .multiplyScalar(5)
            .add(shot.position),
        );
        controls.current.update();
      }
      return;
    }
    if (saved.current && controls.current) {
      camera.position.copy(saved.current.eye);
      controls.current.target.copy(saved.current.target);
      camera.fov = saved.current.fov;
      camera.updateProjectionMatrix();
      controls.current.update();
      saved.current = lens.current = null;
    }
    if (
      move.current &&
      (!selected || walk >= 0 || move.current.zone !== selected[0])
    ) {
      move.current = null;
      camera.clearViewOffset();
    }
    if (!controls.current) return;
    const mobile = camera.aspect < 0.86;
    const fov =
      walk >= 0
        ? mobile
          ? 78
          : 60
        : mobile && !selected
          ? Math.min(79, (2 * Math.atan(0.328 / camera.aspect) * 180) / Math.PI)
          : 44;
    if (camera.fov !== fov) {
      camera.fov =
        motion && Math.abs(camera.fov - fov) > 0.05
          ? camera.fov + (fov - camera.fov) * (1 - Math.exp(-dt * 5))
          : fov;
      camera.updateProjectionMatrix();
    }
    if (walk >= 0) {
      if (path.current?.index !== walk)
        path.current = enterStop(camera, controls.current, walk);
      frameStop(camera, controls.current, path.current, dt, motion);
      focused.current = true;
      return;
    }
    path.current = null;
    if (!selected) {
      if (focused.current || camera.userData.mobile !== mobile) {
        const k = focused.current && motion ? 1 - Math.exp(-dt * 5) : 1;
        const target = mobile
          ? { x: 0, y: 30, z: 23 }
          : { x: 7, y: 13.4, z: 27 };
        controls.current.target.lerp({ x: 0, y: mobile ? 0 : 1.65, z: 0 }, k);
        camera.position.lerp(target, k);
        controls.current.update();
        if (Math.abs(camera.position.y - target.y) < 0.05)
          focused.current = false;
        camera.userData.mobile = mobile;
      }
      return;
    }
    focused.current = true;
    if (!motion) progress = 0;
    const p = selected[5],
      [start, sweep, height, dist] = [
        [0.35, 1.55, 9, 12],
        [2.5, -1.45, 7, 10],
        [1.08, -0.38, 10, 10],
        [2.15, -1.5, 7, 11],
        [0.15, 2.4, 11, 10],
      ][zones.indexOf(selected)],
      u = progress * progress * (3 - 2 * progress),
      a = start + u * sweep,
      r = dist + (6 - dist) * u;
    if (
      frameDetail(
        move,
        state,
        controls.current,
        selected,
        active,
        {
          eye: new Vector3(
            p[0] + Math.cos(start) * dist,
            height,
            p[2] + Math.sin(start) * dist,
          ),
          target: new Vector3(p[0], 0.8, p[2]),
        },
        animateDetail,
      )
    )
      return;
    const k = motion ? 1 - Math.exp(-dt * 3) : 1;
    camera.position.lerp(
      {
        x: p[0] + Math.cos(a) * r,
        y: height + (3.4 - height) * u,
        z: p[2] + Math.sin(a) * r,
      },
      k,
    );
    controls.current.target.lerp({ x: p[0], y: 0.8, z: p[2] }, k);
    controls.current.update();
  });
  return (
    <>
      <color attach="background" args={["#e7c9a0"]} />
      {walk < 0 && <fog attach="fog" args={["#ffdbad", 29, 59]} />}
      <Horizon />
      <ambientLight intensity={0.11} />
      <hemisphereLight args={["#d6e5ff", "#715c43", 1.14]} />
      <directionalLight
        position={[-16, 10, -14]}
        color="#ffcb88"
        intensity={4.5}
        castShadow
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-normalBias={0.023}
        shadow-bias={-0.0002}
        shadow-mapSize-width={software ? 1024 : 2048}
        shadow-mapSize-height={software ? 1024 : 2048}
      />
      <Landscape motion={motion} />
      {walk >= 0 && (
        <pointLight
          position={[-1.6, 1.15, 8.08]}
          intensity={1.8}
          distance={3.3}
          color="#ff9b39"
        />
      )}
      {walk >= 0 && <fog attach="fog" args={["#ffdbb1", 4, 25]} />}
      <pointLight
        position={[-6, 1.91, 5.1]}
        intensity={3.8}
        distance={4.6}
        color="#ffad54"
      />
      <pointLight
        position={[-5.8, 1.84, 7.23]}
        intensity={3}
        distance={3.5}
        color="#ffad54"
      />
      {zones.map((z) => (
        <group
          key={z[0]}
          position={z[5]}
          onClick={(e) => {
            e.stopPropagation();
            if (!network && walk < 0 && !selected) choose(z);
          }}
        >
          {!network && walk < 0 && !selected && (
            <Html position={[0, 2.7, 0]} zIndexRange={[4, 1]} center>
              <button
                className="hotspot"
                aria-label={z[fr ? 2 : 1]}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!network && walk < 0 && !selected) choose(z);
                }}
              >
                <b>0{zones.indexOf(z) + 1}</b>
                <span>{z[fr ? 2 : 1]}</span>
              </button>
            </Html>
          )}
          <Estate zone={z[0]} motion={motion} />
        </group>
      ))}
      <OrbitControls
        ref={controls}
        enabled={!network && !selected && walk < 0}
        enableDamping
        minDistance={network || walk >= 0 || selected ? 0.1 : 8}
        maxDistance={45}
        maxPolarAngle={walk >= 0 ? Math.PI : Math.PI / 2.2}
      />
    </>
  );
}
function Atlas({ fr, selected, select, motion, progress }) {
  const index = zones.indexOf(selected),
    [cx, cy] = [
      [27, 21],
      [74, 20],
      [28, 69],
      [75, 69],
      [50, 47],
    ][index] || [50, 50],
    zoom = selected ? 1.56 + (motion ? progress * 0.35 : 0) : 1;
  const pan = (v) => Math.max(100 - 100 * zoom, Math.min(0, 50 - v * zoom));
  const transition = motion
    ? "transform 1.15s cubic-bezier(.22,.7,.22,1)"
    : "none";
  return (
    <div style={{ position: "absolute", inset: 0, background: "#c5cf9f" }}>
      <style>
        {
          ".pin:hover,.pin:focus-visible{outline:3px solid #fff4bf;outline-offset:3px}.world .note{font-size:11px;background:#102b22ed;color:#fff4db;border-radius:6px;max-width:62%}.world .switch{position:absolute;bottom:12px;right:12px;z-index:6;background:#102b22;color:#ffe9b8;padding:8px 14px;border-radius:20px}.world .switch:hover{background:#35604b}"
        }
      </style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "0 0",
          transition,
          transform:
            "translate(" + pan(cx) + "%," + pan(cy) + "%) scale(" + zoom + ")",
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 800 520"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sun" x2="1" y2="1">
              <stop stopColor="#ffe59e" />
              <stop offset=".48" stopColor="#b5c882" />
              <stop offset="1" stopColor="#577951" />
            </linearGradient>
            <linearGradient id="stream">
              <stop stopColor="#316a70" />
              <stop offset=".6" stopColor="#70b5b4" />
              <stop offset="1" stopColor="#398687" />
            </linearGradient>
            <radialGradient id="crown" cx=".28" cy=".2" r=".8">
              <stop stopColor="#a1b95e" />
              <stop offset=".54" stopColor="#608749" />
              <stop offset="1" stopColor="#275439" />
            </radialGradient>
            <pattern
              id="soil"
              width="31"
              height="27"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M2 5l2 3 2-4M19 16l2 3 3-4"
                stroke="#344c28"
                opacity=".2"
                fill="none"
              />
            </pattern>
            <pattern
              id="crop"
              width="13"
              height="13"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(32)"
            >
              <path d="M0 0V13" stroke="#799567" strokeWidth="5" />
            </pattern>
            <g id="tree">
              <ellipse
                cx="6"
                cy="5"
                rx="13"
                ry="9"
                fill="#263e30"
                opacity=".23"
              />
              <circle r="11" fill="url(#crown)" />
              <circle cx="-3" cy="-3" r="8" fill="url(#crown)" />
            </g>
            <g id="house">
              <path d="M-39 15h78l12 12h-76Z" fill="#334730" opacity=".3" />
              <rect x="-39" y="-19" width="78" height="38" fill="#ae5d40" />
              <path d="M-39 0v-19h78V0Z" fill="#ebaa75" />
              <path d="M-39 0h78" stroke="#fff1ce" strokeWidth="2" />
            </g>
          </defs>
          <rect width="800" height="520" fill="url(#sun)" />
          <path
            opacity=".83"
            fill="#90aa71"
            d="M0 0H415L380 240L0 295ZM435 283L800 234V520H470Z"
          />
          <path
            fill="url(#crop)"
            d="M435 0H800V205L455 242ZM0 322L350 286L386 520H0Z"
          />
          <rect width="800" height="520" fill="url(#soil)" />
          {Array.from({ length: 36 }, (_, i) => (
            <use
              key={i}
              href="#tree"
              x={125 + (i % 12) * 20}
              y={12 + Math.floor(i / 12) * 19}
            />
          ))}
          {Array.from({ length: 28 }, (_, i) => (
            <use
              key={i}
              href="#tree"
              x={440 + (i % 14) * 20}
              y={287 + Math.floor(i / 14) * 19}
            />
          ))}
          <path
            fill="none"
            stroke="#f4e3ba"
            strokeWidth="16"
            d="M385 0Q382 236 400 260L448 520M0 290L800 221M215 100L400 260L595 96M205 365L400 260L601 370"
          />
          <path
            d="M60 -20C-35 132 180 165 73 313S81 450 54 550"
            fill="none"
            stroke="url(#stream)"
            strokeWidth="53"
          />
          <path
            d="M60 -20C-35 132 180 165 73 313S81 450 54 550"
            fill="none"
            stroke="#dcfff4"
            opacity=".56"
            strokeDasharray="9 38 24 56"
            strokeWidth="2"
          >
            {motion && (
              <animate
                attributeName="stroke-dashoffset"
                from="127"
                to="0"
                dur="8s"
                repeatCount="indefinite"
              />
            )}
          </path>
          <g transform="translate(103 282) rotate(15)">
            {Array.from({ length: 12 }, (_, i) => (
              <rect
                key={i}
                x={i * 6 - 36}
                y="-11"
                width="5.6"
                height="22"
                fill="#a16e42"
              />
            ))}
            <path d="M-36 -10h72M-36 10h72" stroke="#684631" strokeWidth="3" />
          </g>
          {[136, 324].map((x, i) => (
            <g transform={"translate(" + x + " " + (95 + i * 19) + ")"} key={x}>
              <path
                d="M0 0l26 22"
                stroke="#384c32"
                opacity=".35"
                strokeWidth="6"
              />
              <path d="M0 0v-28" stroke="#fcf5dd" strokeWidth="5" />
              <g transform="translate(0 -28)">
                <g>
                  {motion && (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0"
                      to="360"
                      dur={i ? "14s" : "11s"}
                      repeatCount="indefinite"
                    />
                  )}
                  {[0, 120, 240].map((a) => (
                    <path
                      key={a}
                      transform={"rotate(" + a + ")"}
                      d="M0 0L-3 -11L0 -29L2 -10Z"
                      fill="#fffbed"
                    />
                  ))}
                  <circle r="3" fill="#b87145" />
                </g>
              </g>
            </g>
          ))}
          {Array.from({ length: 39 }, (_, i) => (
            <use
              key={i}
              href="#tree"
              x={i < 16 ? 729 + 32 * Math.sin(i) : 126 + (i - 16) * 25}
              y={i < 16 ? 20 + i * 32 : 485 + 12 * Math.cos(i)}
            />
          ))}
          {[160, 204, 248].map((x) => (
            <g key={x} transform={"translate(" + x + " 89) rotate(-12)"}>
              <rect width="37" height="48" fill="#294965" />
              <path d="M18 0v48M0 16h37M0 32h37" stroke="#99c3cb" />
            </g>
          ))}
          {[520, 575, 630].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="61"
                width="44"
                height="81"
                rx="9"
                fill="#e1efe0"
                stroke="#739d88"
                strokeWidth="3"
              />
              <path
                d={"M" + (x + 22) + " 61v81"}
                stroke="#a2c6af"
                strokeWidth="8"
              />
            </g>
          ))}
          <use href="#house" x="206" y="350" />
          <use href="#house" x="266" y="375" />
          <use href="#house" x="560" y="350" />
          {[632, 675].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="366"
              r="19"
              fill="#fff1d2"
              stroke="#c9986c"
              strokeWidth="4"
            />
          ))}
          {[382, 418].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="243"
              r="16"
              fill="#639ca3"
              stroke="#f4e3ba"
              strokeWidth="4"
            />
          ))}
          {[632, 675].map((x) => (
            <g key={x} transform={"translate(" + x + " 366)"}>
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={i}
                  transform={"rotate(" + i * 45 + ")"}
                  d="M0 0L0 -18L12 -13Z"
                  fill="#dbb27e"
                  opacity=".45"
                />
              ))}
              <circle r="5" fill="#997451" />
            </g>
          ))}
          {[206, 266, 560].map((x, i) => (
            <g
              key={x}
              transform={"translate(" + x + " " + [350, 375, 350][i] + ")"}
            >
              <rect x="-39" y="18" width="78" height="12" fill="#f3d9ae" />
              {[-28, -14, 14, 28].map((a) => (
                <rect
                  key={a}
                  x={a - 3}
                  y="20"
                  width="6"
                  height="7"
                  fill="#315754"
                />
              ))}
              <rect x="-4" y="19" width="8" height="11" fill="#6c452e" />
            </g>
          ))}
        </svg>
      </div>
      {zones.map(
        (z, i) =>
          !selected && (
            <button
              className="pin"
              key={z[0]}
              onClick={() => select(z)}
              aria-pressed={selected === z}
              style={{
                position: "absolute",
                left: [28, 74, 28, 74, 50][i] + "%",
                top: [34, 34, 81, 81, 56][i] + "%",
                transform: "translate(-50%,-50%)",
                width: "max-content",
                maxWidth: "44%",
                fontSize: "clamp(12px,1vw,15px)",
                padding: "9px 12px",
                background: selected === z ? "#ffe0a2" : "#142d23",
                color: selected === z ? "#142d23" : "#fff8df",
                borderRadius: 22,
                boxShadow: "0 3px 9px #142d2333",
              }}
            >
              {z[fr ? 2 : 1]}
            </button>
          ),
      )}
    </div>
  );
}
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    this.props.onFailure(error instanceof NoWebGL ? "webgl" : "scene");
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const requestedLite =
  new URLSearchParams(location.search).get("quality") === "lite";
function App() {
  const [map, setMap] = useState(false);
  const [failure, setFailure] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const lite = requestedLite || attempt > 0;
  const [compact, setCompact] = useState(
    () => matchMedia("(max-width:760px)").matches,
  );
  const [ready, setReady] = useState(false);
  const [software, setSoftware] = useState(false);
  const [motionOverride, setMotion] = useState(null);
  const motion =
    motionOverride ??
    ((ready || map) &&
      !software &&
      !lite &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const retry = () => {
    if (failure === "scene") resetFarmAssets();
    setAttempt((i) => i + 1);
    setReady(false);
    setFailure(null);
  };
  const fail = (reason) => {
    setReady(false);
    setFailure(reason);
  };
  const world = useRef();
  useEffect(() => {
    const el = world.current;
    const lost = (e) => {
      if (!el.contains(e.target)) return;
      e.preventDefault();
      fail("lost");
    };
    el.addEventListener("webglcontextlost", lost, true);
    return () => el.removeEventListener("webglcontextlost", lost, true);
  }, []);
  const [network, setNetwork] = useState(null);
  const launch = useRef(null);
  const [active, setActive] = useState(null);
  const [walk, setWalk] = useState(-1);
  const [fr, setFr] = useState(false),
    [selected, choose] = useState(null),
    [tour, setTour] = useState(false);
  useEffect(() => {
    document.documentElement.lang = fr ? "fr" : "en";
  }, [fr]);
  const [progress, setProgress] = useState(0);
  const story = useRef();
  useEffect(() => {
    const update = () => {
      if (!story.current) return;
      const b = story.current.getBoundingClientRect();
      setProgress(Math.max(0, Math.min(1, -b.top / Math.max(1, innerHeight))));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [selected]);
  const select = (z) => {
    setWalk(-1);
    setActive(null);
    choose(z);
    setProgress(0);
    requestAnimationFrame(() =>
      story.current?.scrollIntoView({ behavior: motion ? "smooth" : "auto" }),
    );
  };
  const t = (en, f) => (fr ? f : en);
  return (
    <>
      <header hidden={!!network || !!selected || walk >= 0}>
        <a href="/" className="brand">
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="20" cy="20" r="18" />
            <path d="M3 17Q21 17 30 34M3 22Q18 22 25 37M5 28Q14 28 18 38M17 20Q25 16 37 16M23 25Q30 21 38 21M27 29Q31 26 37 26" />
            <circle cx="20" cy="11" r="4" fill="currentColor" />
          </svg>
          Faverton
        </a>
        <small>GREEN FARMHOUSE</small>
        <SupportLink fr={fr} />
        <button
          onClick={() => {
            setTour(true);
            select(zones[0]);
          }}
        >
          ▷ &nbsp;{t("Guided tour", "Visite guidée")}
        </button>
        <button onClick={() => setFr(!fr)}>
          {fr ? "English" : "Français"}
        </button>
      </header>
      <main>
        <section
          className="intro"
          hidden={!!network || !!selected || walk >= 0 || map}
        >
          <p className="eyebrow">
            {t("Normandy, France", "Normandie, France")}
          </p>
          <h1>
            {t(
              <>
                A living <em>ecosystem.</em>
              </>,
              <>
                Un écosystème <em>vivant.</em>
              </>,
            )}
          </h1>
          <SupportLink fr={fr} />
          <p>
            {t(
              "Explore a proposed farm where nature, technology and community meet.",
              "Explorez un projet de ferme où nature, technologie et communauté se rencontrent.",
            )}
          </p>
        </section>
        <section ref={story} className={selected ? "story active" : "story"}>
          <div className="explore">
            <div className={network ? "world networking" : "world"} ref={world}>
              {walk < 0 && !network && (
                <button
                  ref={launch}
                  className={"openNet" + (selected ? " inArea" : "")}
                  onClick={() => {
                    setNetwork({
                      id: initialFocus(selected?.[0], active),
                      detail: false,
                    });
                    world.current.scrollIntoView({ block: "start" });
                  }}
                >
                  ⇄ {t("Resource flows", "Flux de ressources")}
                </button>
              )}
              {!network && walk < 0 && (
                <button
                  className="switch"
                  style={{
                    position: "absolute",
                    bottom: 12,
                    right: 12,
                    zIndex: 6,
                    background: "#14241d",
                    color: "#ffe5ae",
                  }}
                  onClick={() => {
                    setReady(false);
                    setMap(!map);
                  }}
                >
                  {map
                    ? failure
                      ? t("Farm", "Ferme")
                      : "3D"
                    : t("Map", "Carte")}
                </button>
              )}
              <div className="farmViewport">
                {map && !network ? (
                  <Atlas
                    motion={motion}
                    progress={progress}
                    fr={fr}
                    selected={selected}
                    select={select}
                  />
                ) : failure ? (
                  !network && (
                    <StillTour
                      zones={zones}
                      selected={selected}
                      walk={walk}
                      fr={fr}
                      select={select}
                      reason={failure}
                      retry={retry}
                      attempt={attempt}
                    />
                  )
                ) : (
                  <Boundary key={attempt} onFailure={fail}>
                    {!ready && (
                      <div className="sceneLoading" role="status">
                        {t("Loading 3D…", "Chargement 3D…")}
                      </div>
                    )}
                    <Canvas
                      frameloop={motion && !network ? "always" : "demand"}
                      gl={(canvas) => createFarmRenderer(canvas, lite)}
                      onCreated={({ gl }) => {
                        setCompact(gl.farmCompact);
                        setSoftware(gl.farmSoftware);
                        setReady(true);
                      }}
                      shadows={!lite}
                      camera={{ position: [4, 21, 26], fov: 44 }}
                      dpr={
                        lite
                          ? Math.min(
                              1,
                              1440 / Math.max(innerWidth, innerHeight),
                            )
                          : compact
                            ? 1
                            : [1, 1.5]
                      }
                    >
                      <Scene
                        network={network}
                        active={active}
                        animateDetail={
                          motionOverride ??
                          !matchMedia("(prefers-reduced-motion: reduce)")
                            .matches
                        }
                        software={compact}
                        walk={walk}
                        selected={selected}
                        choose={select}
                        motion={motion && !network}
                        fr={fr}
                        progress={progress}
                      />
                    </Canvas>
                  </Boundary>
                )}
              </div>
              {network ? (
                <Network
                  network={network}
                  setNetwork={setNetwork}
                  zones={zones}
                  flat={!!failure}
                  fr={fr}
                  setFr={setFr}
                  reduce={
                    motionOverride === false ||
                    matchMedia("(prefers-reduced-motion: reduce)").matches
                  }
                  close={() => {
                    setNetwork(null);
                    requestAnimationFrame(() =>
                      launch.current?.focus({ preventScroll: true }),
                    );
                  }}
                />
              ) : (
                <>
                  {selected && (
                    <button
                      style={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        zIndex: 5,
                        background: "#14241d",
                        color: "white",
                      }}
                      onClick={() => {
                        setTour(false);
                        select(null);
                      }}
                    >
                      ← {t("Overview", "Vue générale")}
                    </button>
                  )}
                  {selected && tour && (
                    <button
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        zIndex: 5,
                        background: "#14241d",
                        color: "white",
                      }}
                      onClick={() => {
                        const next = zones[zones.indexOf(selected) + 1];
                        if (!next) setTour(false);
                        select(next || null);
                      }}
                    >
                      {t("Next", "Suite")} →
                    </button>
                  )}
                  {!map && !selected && (
                    <>
                      {walk >= 0 && (
                        <button
                          className="walkBack"
                          onClick={() => setWalk(-1)}
                        >
                          ← {t("Overview", "Vue générale")}
                        </button>
                      )}
                      <button
                        className="walk"
                        onClick={() => setWalk(walk === 2 ? -1 : walk + 1)}
                      >
                        {t(
                          [
                            "Walk the farm",
                            "Walk to the pavilion",
                            "Step inside",
                            "Return to the farm",
                          ][walk + 1],
                          [
                            "Visiter à pied",
                            "Aller au pavillon",
                            "Entrer",
                            "Retour à la ferme",
                          ][walk + 1],
                        )}{" "}
                        <span>→</span>
                      </button>
                    </>
                  )}
                  {!selected && walk < 0 && (
                    <button
                      className="areas"
                      onClick={() =>
                        document.querySelector("aside").scrollIntoView({
                          behavior: motion ? "smooth" : "auto",
                        })
                      }
                    >
                      ☰ &nbsp; {t("Explore areas", "Explorer les espaces")}
                    </button>
                  )}
                  {selected && (
                    <ModulePins
                      active={active}
                      setActive={setActive}
                      key={selected[0]}
                      zone={selected[0]}
                      label={selected[fr ? 2 : 1]}
                      fr={fr}
                      view={map ? "map" : failure ? "still" : "farm"}
                    />
                  )}
                  <span className="note" hidden={walk >= 0}>
                    {t(
                      "Concept model · not a site plan",
                      "Maquette conceptuelle · non contractuelle",
                    )}
                  </span>
                </>
              )}
            </div>
            <aside hidden={!!network}>
              <div className="controls">
                <button
                  onClick={() => {
                    setTour(!tour);
                    select(tour ? null : zones[0]);
                  }}
                >
                  {tour
                    ? t("End tour", "Quitter la visite")
                    : t("Guided tour", "Visite guidée")}
                </button>
                <button
                  onClick={() => setMotion(!motion)}
                  aria-pressed={!motion}
                >
                  {t("Reduce motion", "Réduire les animations")}
                </button>
              </div>
              <h2>
                {selected
                  ? selected[fr ? 2 : 1]
                  : t(
                      "Choose your destination",
                      "Choisissez votre destination",
                    )}
              </h2>
              {selected && <p>{selected[fr ? 4 : 3]}</p>}
              {tour && selected && (
                <button
                  onClick={() => {
                    const i = zones.indexOf(selected);
                    if (i === zones.length - 1) {
                      setTour(false);
                      select(null);
                    } else select(zones[i + 1]);
                  }}
                >
                  {t("Next stop", "Étape suivante")}
                </button>
              )}
              <nav aria-label={t("Farm areas", "Espaces de la ferme")}>
                {zones.map((z) => (
                  <button
                    key={z[0]}
                    aria-pressed={selected === z}
                    onClick={() => select(z)}
                  >
                    {z[fr ? 2 : 1]} <span>↗</span>
                  </button>
                ))}
              </nav>
              <button
                onClick={() => {
                  select(null);
                  setTour(false);
                }}
              >
                {t("Overview", "Vue générale")}
              </button>
            </aside>
          </div>
        </section>
        <Funding fr={fr} setFr={setFr} />
        <Services fr={fr} selected={selected} />
      </main>
      <footer>
        Faverton 3 · {t("Concept prototype", "Prototype conceptuel")}
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
