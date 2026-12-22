import { Vector3 } from "three";

// Local subject centre and eye offset, ordered as in modules.js.
export const shots = {
  energy: [
    [
      [0, 0.78, 0],
      [3, 3.2, 5],
    ],
    [
      [-5 + 1.6 * Math.sin(-1.6), 0.07, -1],
      [1.45, 1.26, 2.1],
    ],
    [
      [-2, 4.35, -4],
      [2.5, 1.1, 6.8],
    ],
    [
      [4.25, 0.78, -0.65],
      [2.8, 1.85, 3.4],
    ],
  ],
  farm: [
    [
      [0, 0.32, 5],
      [-2.2, 2.1, 2.7],
    ],
    [
      [0, 0.76, 1.6],
      [0.14, 0.91, 2.8],
    ],
    [
      [2.7, 0.76, 2.55],
      [0.55, 1.26, 1.95],
    ],
  ],
  culture: [
    [
      [-3.85, 1, 0.15],
      [1.55, 1.25, 3.6],
    ],
    [
      [0, 0.94, 0],
      [0.18, 0.52, 2.55],
    ],
    [
      [-1.16, 0.85, 2.11],
      [0.65, 0.78, 1.31],
    ],
  ],
  stay: [
    [
      [-3.25, 0.91, 2],
      [1.46, 1.52, 3.6],
    ],
    [
      [1.9, 0.89, 1.76],
      [0.24, 0.48, 1.03],
    ],
    [
      [0, 0.8, 2.74],
      [1.05, 1.35, 2.45],
    ],
    [
      [-1.92, 0.84, 1.71],
      [0.43, 0.57, 1.23],
    ],
  ],
  cycle: [
    [
      [0, 0.8, 0],
      [2.95, 2.47, 2.75],
    ],
    [
      [2.6, 0.24, 1.6],
      [1.55, 1.61, 1.75],
    ],
    [
      [-3.7, 0.43, 0],
      [2.37, 1.52, 1.1],
    ],
  ],
};

export function destination(zone, index, origin, aspect) {
  const [subject, offset] = shots[zone][index];
  const target = new Vector3(...origin).add(new Vector3(...subject));
  const eye = new Vector3(...offset)
    .multiplyScalar(Math.min(1.6, Math.max(1, 0.79 / aspect)))
    .add(target);
  return { eye, target };
}

// A lifted arc keeps the middle of the move above the foreground.
export function glide(out, from, to, t, lift = 0) {
  const u = t * t * t * (10 + t * (-15 + 6 * t));
  out.lerpVectors(from, to, u);
  out.y += 4 * lift * u * (1 - u);
  return u;
}

export function frameDetail(
  ref,
  state,
  controls,
  zone,
  index,
  overview,
  animate,
) {
  const { camera, size, invalidate } = state;
  const key = [zone[0], index, size.width, size.height].join("/");
  const open = index !== null;
  if (!open && !ref.current) return false;
  if (ref.current?.key !== key) {
    const stacked = size.width <= 900 && size.height > 540;
    const end = open
      ? destination(zone[0], index, zone[5], camera.aspect)
      : overview;
    ref.current = {
      key,
      zone: zone[0],
      start: performance.now(),
      eye: camera.position.clone(),
      target: controls.target.clone(),
      shift: camera.view?.enabled
        ? [
            camera.view.offsetX / camera.view.fullWidth,
            camera.view.offsetY / camera.view.fullHeight,
          ]
        : [0, 0],
      end,
      offset: open
        ? stacked
          ? [0, 0.105]
          : [Math.min(0.2, 190 / size.width), -0.03]
        : [0, 0],
      lift: Math.min(4, camera.position.distanceTo(end.eye) * 0.36),
    };
  }
  const move = ref.current;
  const t = animate ? Math.min(1, (performance.now() - move.start) / 1550) : 1;
  const u = glide(camera.position, move.eye, move.end.eye, t, move.lift);
  glide(controls.target, move.target, move.end.target, t);
  const [x, y] = move.offset.map(
    (v, i) => move.shift[i] + (v - move.shift[i]) * u,
  );
  camera.setViewOffset(
    size.width,
    size.height,
    x * size.width,
    y * size.height,
    size.width,
    size.height,
  );
  controls.update();
  if (t < 1) invalidate();
  else if (!open) {
    camera.clearViewOffset();
    ref.current = null;
  }
  return true;
}
