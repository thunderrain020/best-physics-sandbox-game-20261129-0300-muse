// Live dashed load-path / trajectory & route guide with numbered anchor stops.
export function buildRoute(nodes, members, fromId, toId) {
  // Simple BFS over the member graph from a start node to a target node.
  const adj = new Map();
  for (const m of members) {
    if (m.broken) continue;
    if (!adj.has(m.a)) adj.set(m.a, []);
    if (!adj.has(m.b)) adj.set(m.b, []);
    adj.get(m.a).push(m.b);
    adj.get(m.b).push(m.a);
  }
  const prev = new Map([[fromId, null]]);
  const queue = [fromId];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur === toId) break;
    for (const nb of adj.get(cur) || []) {
      if (!prev.has(nb)) { prev.set(nb, cur); queue.push(nb); }
    }
  }
  if (!prev.has(toId)) return null;
  const path = [];
  let cur = toId;
  while (cur !== null) { path.unshift(cur); cur = prev.get(cur); }
  return path;
}

export function routeStops(path, nodes) {
  if (!path) return [];
  return path.map((id, i) => {
    const n = nodes.get(id);
    return n ? { i: i + 1, x: n.x, y: n.y } : null;
  }).filter(Boolean);
}

export function routeEstimate(path, nodes) {
  if (!path || path.length < 2) return { stops: 0, seconds: 0 };
  let dist = 0;
  for (let i = 1; i < path.length; i++) {
    const a = nodes.get(path[i - 1]), b = nodes.get(path[i]);
    if (a && b) dist += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return { stops: path.length, seconds: dist / 160 };
}

export function routeLabel(est) {
  return `ROUTE: ${est.stops} stops · ${est.seconds.toFixed(1)}s`;
}
