import { test } from "node:test";
import assert from "node:assert/strict";
import {
  nodes,
  edges,
  project,
  networkCamera,
  anchor,
} from "../src/network.js";
import { corridors } from "../src/corridors.js";
for (const [w, h] of [
  [390, 368],
  [980, 800],
])
  test("Orthogonal routes " + w, () => {
    const camera = networkCamera(w / h);
    const points = Object.fromEntries(
      nodes.map((n) => {
        const [x, y] = project(camera, anchor(n.id));
        return [n.id, [x * w, y * h]];
      }),
    );
    const paths = corridors(points, edges, w, h);
    assert.equal(Object.keys(paths).length, 118);
    for (const e of edges) {
      const p = paths[e.id].path
        .slice(1)
        .split(" L")
        .map((s) => s.split(" ").map(Number));
      assert.deepEqual(p[0], points[e.source]);
      assert.deepEqual(p.at(-1), points[e.target]);
      p.slice(1).forEach(([x, y], i) => assert(x === p[i][0] || y === p[i][1]));
    }
  });
