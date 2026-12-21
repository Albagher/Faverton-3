import { CatmullRomCurve3, Vector3 } from "three";

// Each stop defines an eye and a point of interest. Both travel through the scene.
const stops = [
  [
    [0.16, 1.32, 8.52],
    [-5.5, 1.15, 7.56],
  ],
  [
    [-5.73, 1.33, 8.62],
    [-6, 1.26, 5.25],
  ],
  [
    [-6, 1.38, 5.93],
    [-7.44, 1.13, 4.76],
  ],
];
export function enterStop(camera, controls, index) {
  const [eye, aim] = stops[index];
  const via =
    index === 0
      ? [
          [1, 8, 14],
          [0.64, 2.4, 10.7],
        ]
      : index === 1
        ? [[-3.4, 1.25, 8.36]]
        : [
            [-6, 1.4, 7.4],
            [-6, 1.4, 6.45],
          ];
  return {
    index,
    elapsed: 0,
    eye: new CatmullRomCurve3([
      camera.position.clone(),
      ...via.map((p) => new Vector3(...p)),
      new Vector3(...eye),
    ]),
    aim: new CatmullRomCurve3([controls.target.clone(), new Vector3(...aim)]),
  };
}
export function frameStop(camera, controls, path, dt, motion) {
  path.elapsed += dt;
  const t = motion
    ? Math.min(1, path.elapsed / [2.7, 2.3, 1.9][path.index])
    : 1;
  const ease = t * t * (3 - 2 * t);
  path.eye.getPoint(ease, camera.position);
  path.aim.getPoint(ease, controls.target);
  controls.update();
}
