import test from "node:test";
import assert from "node:assert/strict";
import { modules, positions } from "../src/modules.js";

for (const [zone, count] of Object.entries({
  energy: 4,
  farm: 3,
  culture: 3,
  stay: 4,
  cycle: 3,
})) {
  test(zone + " has bilingual modules and distinct pins in every view", () => {
    assert.equal(modules[zone].length, count);
    for (const pair of modules[zone]) {
      assert.equal(pair.length, 2);
      for (const [name, flow, description] of pair) {
        assert.ok(name && flow.includes("|") && description);
      }
    }
    for (const view of ["farm", "map", "still"]) {
      const points = positions[zone][view];
      assert.equal(points.length, count);
      assert.equal(new Set(points.map(String)).size, count);
      for (const [x, y] of points)
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100);
    }
  });
}
