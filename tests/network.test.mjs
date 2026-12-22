import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  anchor,
  byId,
  edges,
  facilities,
  networkCamera,
  nodeId,
  nodes,
  project,
  resources,
  resourceTypes,
  visibleEdges,
} from "../src/network.js";
import { Vector3 } from "three";

test("all graph endpoints have distinct finite world positions and bilingual labels", () => {
  assert.equal(nodes.length, 48);
  assert.equal(Object.keys(byId).length, 48);
  assert.equal(new Set(nodes.map((n) => String(n.anchor))).size, 48);
  for (const n of nodes) {
    assert.equal(anchor(n.id).length, 3);
    assert.ok(anchor(n.id).every(Number.isFinite));
    assert.ok(n.label.en && n.label.fr);
  }
  assert.equal(edges.length, 118);
  assert.equal(new Set(edges.map((e) => e.id)).size, 118);
  assert.equal(edges.filter((e) => e.status === "conditional").length, 26);
  for (const e of edges) {
    assert.ok(byId[e.source] && byId[e.target]);
    assert.equal(e.direction, "forward");
    assert.equal(e.color, resourceTypes[e.resource].color);
    assert.equal(e.quantity, null);
  }
});

test("filtering never leaks unrelated edges, even when a node is isolated", () => {
  assert.deepEqual(visibleEdges(resources, null), edges);
  assert.equal(resources.length, 10);
  assert.equal(new Set(resources.map((k) => resourceTypes[k].color)).size, 10);
  for (const id of [null, ...Object.keys(byId)]) {
    assert.deepEqual(visibleEdges([], id), []);
    for (const key of resources) {
      const expected = edges.filter(
        (e) =>
          e.resource === key && (!id || e.source === id || e.target === id),
      );
      assert.deepEqual(visibleEdges([key], id), expected);
      assert.equal(
        visibleEdges(
          resources.filter((k) => k !== key),
          id,
        ).length,
        visibleEdges(resources, id).length - expected.length,
      );
    }
  }
  assert.equal(visibleEdges(resources, "microalgae").length, 0);
  assert.deepEqual(
    visibleEdges(resources, "showroom"),
    visibleEdges(resources, "training"),
  );
});

test("wide, narrow and portrait lenses keep every graph point visible", () => {
  for (const ratio of [0.56, 0.89, 1.35, 2.4]) {
    const camera = networkCamera(ratio, null);
    for (const n of nodes) {
      const xy = project(camera, n.anchor);
      assert.ok(
        xy.every((v) => v > 0 && v < 1),
        n.id + " at " + ratio + " " + xy,
      );
    }
  }
});

test("ten independently selectable facilities have visible views and stills", () => {
  assert.equal(new Set(facilities.map((f) => f.id)).size, 10);
  assert.equal(new Set(facilities.map((f) => f.area)).size, 5);
  for (const f of facilities) {
    assert.ok(byId[nodeId(f.id)] && f.text.en && f.text.fr);
    const lens = networkCamera(1.25, f.id);
    const pos = new Vector3(...anchor(f.id)).project(lens);
    assert.ok(
      [pos.x, pos.y, pos.z].every((x) => Math.abs(x) < 1),
      f.id,
    );
    const image = readFileSync(
      new URL("../public/views/facilities/" + f.id + ".jpg", import.meta.url),
    );
    assert.equal(image.readUInt16BE(0), 0xffd8);
  }
});

test("no direct biogas electricity and no mixing of wastewater streams", () => {
  const outputs = (id) => edges.filter((e) => e.source === id);
  assert.ok(outputs("homebiogas").every((e) => e.resource !== "electricity"));
  assert.ok(
    outputs("gas").some(
      (e) => e.target === "generator" && e.status === "conditional",
    ),
  );
  assert.ok(outputs("generator").every((e) => e.status === "conditional"));
  assert.ok(
    outputs("black").every(
      (e) => e.target !== "treatment" && e.status === "conditional",
    ),
  );
  assert.notDeepEqual(anchor("rain"), anchor("grey"));
});
