'use strict';
/* LENTERA: finds the way along real roads to the tracked quest, for the map and minimap */
const Route = { nodes: [], links: [], path: [], goal: null, wait: 0 };

function buildRoadNetwork() {
  const { nodes, links } = Route, join = (a, b, cost) => { links[a].push([b, cost]); links[b].push([a, cost]); };
  for (const road of W.roads) {
    let before = -1;
    for (let i = 0; i < road.p.length; i += i === road.p.length - 1 ? 1 : Math.min(4, road.p.length - 1 - i)) {
      const [x, z] = road.p[i], here = nodes.length;
      nodes.push([x, z]); links.push([]);
      if (before >= 0) join(before, here, hyp(x - nodes[before][0], z - nodes[before][1]));
      for (let k = 0; k < here - 1; k++) { const gap = hyp(x - nodes[k][0], z - nodes[k][1]); if (gap < 9) join(k, here, gap); }
      before = here;
    }
  }
}

// Leaving the road costs more than following it, so the line keeps to paths where they help.
function findRoute(from, to) {
  const { nodes, links } = Route, OFFROAD = 1.7, n = nodes.length, direct = hyp(to.x - from.x, to.z - from.z) * OFFROAD;
  const cost = nodes.map(p => hyp(p[0] - from.x, p[1] - from.z) * OFFROAD), back = new Int16Array(n).fill(-1), done = new Uint8Array(n);
  let best = direct, exit = -1;
  for (let round = 0; round < n; round++) {
    let a = -1;
    for (let k = 0; k < n; k++) if (!done[k] && (a < 0 || cost[k] < cost[a])) a = k;
    if (cost[a] >= best) break;
    done[a] = 1;
    const finish = cost[a] + hyp(nodes[a][0] - to.x, nodes[a][1] - to.z) * OFFROAD;
    if (finish < best) { best = finish; exit = a; }
    for (const [b, step] of links[a]) if (cost[a] + step < cost[b]) { cost[b] = cost[a] + step; back[b] = a; }
  }
  const path = [[to.x, to.z]];
  for (let k = exit; k >= 0; k = back[k]) path.push(nodes[k]);
  path.push([from.x, from.z]);
  return path.reverse();
}

function updateRoute(dt, goal) {
  Route.wait -= dt;
  if (goal !== Route.goal) { Route.goal = goal; Route.wait = 0; } // a new goal never waits its turn
  if (!goal) { Route.path = []; return; }
  if (Route.wait > 0) return;
  Route.wait = .5;
  if (!Route.nodes.length) buildRoadNetwork();
  const free = P.mode === 'boat' || P.mode === 'glide';
  Route.path = free ? [[P.x, P.z], [goal.x, goal.z]] : findRoute(P, goal);
}

function drawRoute(g, toMap, width) {
  if (Route.path.length < 2) return;
  g.save(); g.lineCap = g.lineJoin = 'round';
  for (const [color, w] of [['rgba(42,24,38,.85)', width * 1.9], ['#ffd23a', width]]) {
    g.strokeStyle = color; g.lineWidth = w; g.setLineDash([width * 1.6, width * 2.3]); g.beginPath();
    for (const p of Route.path) g.lineTo(...toMap(p[0], p[1]));
    g.stroke();
  }
  g.restore();
}
