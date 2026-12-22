import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { destination, shots, glide, frameDetail } from "../src/Closeup.js";
import { modules } from "../src/modules.js";
import { readFileSync } from "node:fs";

for (const [zone, items] of Object.entries(modules)) {
  test(
    zone + " has a distinct camera and offline image for each selection",
    () => {
      assert.equal(shots[zone].length, items.length);
      const points = new Set();
      items.forEach((_, i) => {
        const img = readFileSync(
          new URL(
            "../public/views/modules/" + zone + "-" + i + ".jpg",
            import.meta.url,
          ),
        );
        assert.equal(img.readUInt16BE(0), 0xffd8);
        const { eye, target } = destination(zone, i, [0, 0, 0], 16 / 9);
        points.add(target.toArray().join(","));
        assert.ok(eye.y > target.y && eye.distanceTo(target) > 0.5);
        const portrait = destination(zone, i, [0, 0, 0], 0.5);
        assert.ok(portrait.eye.distanceTo(target) > eye.distanceTo(target));
      });
      assert.equal(points.size, items.length);
    },
  );
}
test("easing preserves endpoints and lifts the midpoint", () => {
  const from = new Vector3(1, 2, 3),
    to = new Vector3(6, 5, 4),
    out = new Vector3();
  glide(out, from, to, 0, 2);
  assert.deepEqual(out, from);
  glide(out, from, to, 0.5, 2);
  assert.equal(out.y, 5.5);
  glide(out, from, to, 1, 2);
  assert.deepEqual(out, to);
});
test("retargeting starts from the current pose, reduced motion and return resolve exactly", () => {
  const camera = new PerspectiveCamera(44, 1.6, 0.1, 80);
  camera.position.set(6, 8, 7);
  const overview = { eye: camera.position.clone(), target: new Vector3() };
  const controls = { target: new Vector3(), update() {} };
  const state = { camera, size: { width: 1280, height: 800 }, invalidate() {} };
  const ref = { current: null };
  const select = (index, animate) =>
    frameDetail(
      ref,
      state,
      controls,
      ["stay", 0, 0, 0, 0, [0, 0, 0]],
      index,
      overview,
      animate,
    );
  select(0, true);
  ref.current.start -= 700;
  select(0, true);
  const midway = camera.position.clone();
  select(2, true);
  assert.deepEqual(ref.current.eye, midway);
  select(2, false);
  assert.deepEqual(controls.target, ref.current.end.target);
  select(null, false);
  assert.ok(camera.position.distanceTo(overview.eye) < 1e-8);
  assert.equal(camera.view.enabled, false);
  assert.equal(ref.current, null);
});
