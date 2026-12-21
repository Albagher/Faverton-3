import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
function asset(path) {
  return readFileSync(new URL("../public/" + path, import.meta.url));
}
test("pavilion exports all five architectural finishes with UVs and normals", () => {
  const data = asset("pavilion.glb");
  assert.equal(data.toString("ascii", 0, 4), "glTF");
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length);
  const scene = JSON.parse(
    data.toString("utf8", 20, 20 + data.readUInt32LE(12)),
  );
  for (const name of ["Oak", "Walnut", "Brass", "Bronze", "Linen"]) {
    const node = scene.nodes.find((n) => n.name === name);
    const attrs = scene.meshes[node.mesh].primitives[0].attributes;
    for (const a of ["POSITION", "NORMAL", "TEXCOORD_0"])
      assert.ok(scene.accessors[attrs[a]].count > 0);
  }
});
test("all PBR channels and the outdoor lighting map are present", () => {
  for (const id of [
    "Wood003",
    "Grass004",
    "Rock001",
    "Bark001",
    "LeafSet010",
  ]) {
    const maps = ["Color", "NormalGL", "Roughness"];
    if (id === "LeafSet010") maps.push("Opacity");
    for (const channel of maps) {
      for (const base of ["materials/", "materials/mobile/"]) {
        const data = asset(base + id + "_1K-JPG_" + channel + ".webp");
        assert.equal(data.toString("ascii", 8, 12), "WEBP");
        assert.equal(data.readUInt32LE(4) + 8, data.length);
      }
    }
  }
  assert.equal(
    asset("materials/DayEnvironmentHDRI016_1K_HDR.exr").readUInt32LE(0),
    20000630,
  );
});

test("every still-tour stop has a landscape and portrait render", () => {
  for (const width of [1440, 480])
    for (let i = 0; i < 4; i++) {
      const data = asset(`views/${width}-${i}.jpg`);
      assert.equal(data.readUInt16BE(0), 0xffd8);
      assert.equal(data.readUInt16BE(data.length - 2), 0xffd9);
    }
});
