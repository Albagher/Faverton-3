import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { enterStop, frameStop } from "../src/Walk.js";

for (const motion of [true, false]) {
  test(
    motion
      ? "Glide down the lane and through the doorway"
      : "Jump directly to each stop",
    () => {
      const camera = { position: new Vector3(7, 18, 26) };
      const controls = { target: new Vector3(), update() {} };
      const expected = [
        [0.16, 1.32, 8.52],
        [-5.73, 1.33, 8.62],
        [-6, 1.38, 5.93],
      ];
      let crossed = false;
      for (let i = 0; i < 3; i++) {
        const path = enterStop(camera, controls, i);
        const previous = new Vector3();
        for (let n = 0; n < (motion ? 180 : 1); n++) {
          previous.copy(camera.position);
          frameStop(camera, controls, path, 1 / 60, motion);
          const { x, y, z } = camera.position;
          assert.ok(y > 1 && controls.target.distanceTo(camera.position) > 1);
          if (motion) assert.ok(previous.distanceTo(camera.position) < 0.6);
          if (i === 2 && Math.abs(z - 6.38) < 0.09) {
            assert.ok(Math.abs(x + 6) < 0.43 && y < 2.1);
            crossed = true;
          }
        }
        assert.ok(
          camera.position.distanceTo(new Vector3(...expected[i])) < 1e-6,
        );
      }
      if (motion) assert.ok(crossed);
    },
  );
}
