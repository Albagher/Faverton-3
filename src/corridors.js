// Screen-space lanes stay legible at any camera aspect. Draw each crossing
// with an insulating halo so it cannot be mistaken for a junction.
export function corridors(points, edges, w, h) {
  const result = {},
    used = [[], []],
    sites = Object.entries(points);
  const lane = Math.max(4, Math.min(10, Math.min(w, h) / 65));
  for (const e of edges) {
    const a = points[e.source],
      b = points[e.target];
    let best = Infinity,
      route;
    const obstacles = sites
      .filter(([id]) => id !== e.source && id !== e.target)
      .map(([, p]) => p);
    function consider(list) {
      const segments = [];
      let cost = 0;
      for (let i = 1; i < list.length; i++) {
        const p = list[i - 1],
          q = list[i],
          d = +(p[0] === q[0]),
          k = 1 - d;
        const lo = Math.min(p[d], q[d]),
          hi = Math.max(p[d], q[d]),
          line = p[k];
        if (hi === lo) continue;
        cost += hi - lo + 12;
        for (const o of obstacles)
          if (
            Math.abs(o[k] - line) < lane * 1.6 &&
            o[d] > lo - lane &&
            o[d] < hi + lane
          )
            cost += 450;
        for (const [x, y, z] of used[d])
          if (Math.abs(line - z) < lane * 0.8)
            cost += Math.max(0, Math.min(y, hi) - Math.max(x, lo)) * 6;
        for (const [x, y, z] of used[k])
          if (z > lo && z < hi && line > x && line < y) cost += 15;
        if (cost >= best) return;
        segments.push([lo, hi, line, d, p, q]);
      }
      if (segments.length) {
        best = cost;
        route = segments;
      }
    }
    for (const d of [0, 1]) {
      const turn = (x, p) => (d ? [p[0], x] : [x, p[1]]);
      consider([a, turn(b[d], a), b]);
      for (let x = lane; x < (d ? h : w); x += lane)
        consider([a, turn(x, a), turn(x, b), b]);
    }
    if (!route) continue;
    for (const s of route) used[s[3]].push(s);
    const [, , , , p, q] = route.reduce((s, t) =>
      s[1] - s[0] > t[1] - t[0] ? s : t,
    );
    result[e.id] = {
      path:
        "M" + a.join(" ") + route.map((s) => " L" + s[5].join(" ")).join(""),
      len: route.reduce((n, s) => n + s[1] - s[0], 0),
      arrow:
        "translate(" +
        (p[0] + q[0]) / 2 +
        " " +
        (p[1] + q[1]) / 2 +
        ") rotate(" +
        (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI +
        ")",
    };
  }
  return result;
}
