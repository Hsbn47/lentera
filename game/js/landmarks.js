'use strict';
/* LENTERA: building the village, shrines, forests and other landmarks */
const DYES = [[.68, .17, .10], [.76, .45, .13], [.14, .16, .48], [.50, .10, .12], [.10, .30, .24]]; // brick, amber, indigo, maroon, paddy
function buildProps() {
  const R = RNG(4242), V = SPOT.village, occ = new Map();
  const free = (x, z, d) => { const c = 8, a = Math.floor(x / c), b = Math.floor(z / c); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = occ.get((a + i) * 9999 + b + j); if (l) for (const o of l) if (hyp(o[0] - x, o[1] - z) < Math.max(d, o[2])) return false; } return true; };
  const take = (x, z, d) => { const k = Math.floor(x / 8) * 9999 + Math.floor(z / 8); if (!occ.has(k)) occ.set(k, []); occ.get(k).push([x, z, d]); };
  /* --- village --- */
  W.houses = [];
  const roofs = [[1, .95, .9], [1.15, .82, .7], [.85, .85, 1], [1.05, 1, .85]];
  for (const [a, r, s] of [[.35, 31, 1], [.95, 33, 1.12], [1.62 + .5, 35, 1.05], [2.62, 32, 1.1], [3.66, 32, 1.05], [4.25, 33, 1.15], [5.05 + .3, 33, 1.0], [5.92, 31, 1.08]]) {
    const x = V.x + Math.sin(a) * r, z = V.z + Math.cos(a) * r, rot = Math.atan2(V.x - x, V.z - z); W.houses.push({ x, z, rot, s });
    prop('house', x, z, { rot, s, t: roofs[W.houses.length % 4], g: 1, r: 8, d: 900, dy: -.1, box: [3.4, 2.5, 5] }); stampAO(x, z, 8, .5); take(x, z, 9);
    const fx = x + Math.sin(rot) * 3.6 * s, fz = z + Math.cos(rot) * 3.6 * s; lampAt(fx, groundH(x, z) + 2.6 * s, fz, { r: 13, i: 1.2 }); for (const k of [-1, 1]) addSolid({ x: x + Math.cos(rot) * 5 * s * k, z: z - Math.sin(rot) * 5 * s * k, r: .2, y1: groundH(x, z) + 8 }); // roof prop posts
    if (R() < .8) { const q = rot + 1.2; prop(R.pick(['pots', 'crates', 'barrel']), x + Math.sin(q) * 4.6 * s, z + Math.cos(q) * 4.6 * s, { rot: R() * 6, c: .7, ch: 1.1, d: 160 }); }
    prop('flowerbed', x + Math.sin(rot - .75) * 4.7 * s, z + Math.cos(rot - .75) * 4.7 * s, { rot, d: 180 });
  }
  // hearth in plaza
  prop('hearth', V.x, V.z, { g: 1, d: 500, r: 4 }); addPlat({ x: V.x, z: V.z, r: 2.6, top: V.h + .35 }); addSolid({ x: V.x, z: V.z, r: 1.0, y1: V.h + 5 }); W.hearth = lampAt(V.x, V.h + 2.3, V.z, { r: 18, i: 1.4, always: 1, size: 1.8 }); take(V.x, V.z, 5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, x = V.x + Math.sin(a) * 14.5, z = V.z + Math.cos(a) * 14.5; prop('pole', x, z, { c: .15, ch: 4, d: 300 }); lanternString(V.x, V.h + 6.0, V.z, x, V.h + 4.9, z, 5); prop('flag', x, z, { y: V.h + 4.0, rot: a, d: 300, t: R.pick([[.66, .16, .10], [.72, .42, .12], [.14, .16, .46]]) }); take(x, z, 2); }
  prop('stall', V.x - 15, V.z - 9, { rot: 1.0, t: [.62, .16, .10], box: [1.7, .8, 2.6], d: 350, r: 4 }); prop('stall', V.x + 15, V.z - 9, { rot: -1.0, t: [.13, .16, .44], box: [1.7, .8, 2.6], d: 350, r: 4 }); take(V.x - 15, V.z - 9, 4); take(V.x + 15, V.z - 9, 4);
  lampAt(V.x - 14, V.h + 2.3, V.z - 8.4, { r: 9 }); lampAt(V.x + 14, V.h + 2.3, V.z - 8.4, { r: 9 });
  // gates north/south, penjor poles
  const gate = (x, z, rot, s = 1) => { for (const k of [-1, 1]) { const gx = x + Math.cos(rot) * 2.5 * k * s, gz = z - Math.sin(rot) * 2.5 * k * s; prop('gate', gx, gz, { rot: rot + (k > 0 ? 0 : PI), s, d: 900, r: 6, dy: -.2, c: 1.1, ch: 5 }); take(gx, gz, 4); stampAO(gx, gz, 4, .5); } };
  gate(V.x, V.z + 41, 0, 1.15); gate(V.x + 3.5, V.z - 41, 0, 1.0);
  for (const [dx, dz, r] of [[-5.5, 30, .4], [5.5, 30, -.4], [-5.5, 20, .4], [6, 20, -.4], [-4.5, -30, .4], [8, -30, -.4]]) { const x = V.x + dx, z = V.z + dz; prop('penjor', x, z, { rot: dx < 0 ? PI / 2 : -PI / 2, d: 500, c: .15, ch: 5, r: 7, g: 1 }); take(x, z, 2); }
  prop('bale', V.x + 24, V.z + 21, { rot: -2.2, d: 500, r: 6, g: 1 }); W.bale = { x: V.x + 24, z: V.z + 21 }; take(V.x + 24, V.z + 21, 6); lampAt(V.x + 24, V.h + 2.8, V.z + 21, { r: 10 }); addPlat({ x: V.x + 24, z: V.z + 21, rot: -2.2, hw: 2.3, hd: 1.8, top: V.h + .5 });
  // dock
  let dz = V.z + 45; while (groundH(V.x, dz) > .9) dz++; const D0 = dz - 3, DL = 34; W.dock = { x: V.x, z0: D0, z1: D0 + DL, y: 1.5 };
  for (let k = 0; k < DL / 4; k++) prop('dock', V.x, D0 + 2 + k * 4, { y: 1.5, d: 500, r: 4 });
  for (let k = 0; k < 3; k++) prop('dock', V.x + 6 + k * 4, D0 + DL - 5, { y: 1.5, rot: PI / 2, d: 500 });
  addPlat({ x: V.x, z: D0 + DL / 2, rot: 0, hw: 1.6, hd: DL / 2, top: 1.5 }); addPlat({ x: V.x + 8, z: D0 + DL - 5, rot: 0, hw: 8, hd: 1.6, top: 1.5 });
  for (const z of [D0 + 1, D0 + 12, D0 + 23]) { for (const sx of [-1.75, 1.75]) { prop('dockpost', V.x + sx, z, { y: 1.5, d: 300, g: 1 }); lampAt(V.x + sx, 3.25, z, { r: 10, size: .8 }); } }
  prop('crates', V.x + 13, D0 + DL - 6, { y: 1.5, rot: .4 }); prop('barrel', V.x + 11.4, D0 + DL - 6, { y: 1.5 }); prop('nets', V.x - 14, V.z + 50, { rot: .3, d: 250 });
  for (const [bx, bz, br, t] of [[V.x - 8, D0 + 9, .5, [.62, .16, .10]], [V.x - 17, D0 + 3, 1.0, [.13, .16, .46]], [V.x + 11, D0 + 8, -.5, [.75, .42, .12]]]) { prop('canoe', bx, bz, { y: Math.max(groundH(bx, bz) + .1, -.05), rot: br, t, d: 420, r: 4 }); }
  for (const [x, z, t] of [[-4.2, 50, 0], [4.4, 55, 1], [-4.4, 61, 2], [4.2, 67, 3], [-4.2, 72, 4]]) { prop('flagpole', V.x + x, V.z + z, { d: 420, rot: x < 0 ? PI : 0, t: DYES[t], c: .12, ch: 5, s: .95 }); take(V.x + x, V.z + z, 2.5); }
  for (const [x, z, t, s] of [[-13, 66, 0, 1.25], [-19, 60, 1, 1.1], [14, 64, 2, 1.25], [21, 68, 3, 1.1]]) { prop('umbrella', V.x + x, V.z + z, { d: 400, s, t: DYES[t], c: .15, ch: 2 }); take(V.x + x, V.z + z, 3); }
  for (const [x, z, r, t] of [[-10.5, 73, .9, [.75, .42, .12]], [12, 74, -.8, [.13, .16, .46]]]) prop('canoe', V.x + x, V.z + z, { dy: .28, rot: r, rz: .12, t, d: 420, c: 1, ch: 1 });
  for (const [x, z, m, s] of [[7.5, 70, 'crates', 1], [-6.5, 66, 'barrel', 1], [-9.2, 68, 'barrel', .9], [-19, 77, 'rock2', .8], [23, 77, 'rock1', .9], [-8.5, 56, 'hibiscus', 1.1], [9, 59, 'hibiscus', 1.2], [-9, 67, 'bush', .9], [10, 71, 'rock3', .9], [-14, 74, 'rock1', .8], [18, 58, 'bush', 1.1], [-24, 66, 'hibiscus', 1.2], [27, 61, 'hibiscus', 1.3], [7.5, 48, 'flowerbed', 1.2], [-7.5, 48, 'flowerbed', 1.2]]) prop(m, V.x + x, V.z + z, { s, rot: x, d: 260 });
  prop('umbrella', V.x - 12, V.z + 38, { d: 300, t: DYES[1], c: .15, ch: 2 }); prop('umbrella', V.x + 12.5, V.z + 37, { d: 300, t: DYES[0], c: .15, ch: 2 });
  /* --- tall silhouettes: arrival gate, shadow stage, beach tower, lantern masts --- */
  { const z = D0 - 2.5; prop('portal', V.x, z, { d: 1300, r: 12, g: 1, dy: -.3 }); for (const k of [-1, 1]) addSolid({ x: V.x + k * 3.7, z, r: 1.0, y1: groundH(V.x, z) + 9 }); for (const k of [-1, 1]) lampAt(V.x + k * 2.6, groundH(V.x, z) + 4.6, z, { r: 13, i: 1.2 }); lampAt(V.x, groundH(V.x, z) + 5, z, { r: 18, i: 1.4, size: 2 }); }
  { const x = V.x - 25.5, z = V.z + 3.5; prop('panggung', x, z, { rot: PI / 2, d: 900, r: 8, g: 1, box: [4, 2.2, 5] }); take(x, z, 6); stampAO(x, z, 6, .4); lampAt(x + 1.2, V.h + 3.4, z, { r: 13, i: 1.2, size: 1.4 }); }
  { const x = V.x - 31, z = V.z + 57; prop('menara', x, z, { rot: .4, d: 1300, r: 10, g: 1 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) addSolid({ x: x + a * 1.9, z: z + b * 1.9, r: .3, y1: groundH(x, z) + 7 }); take(x, z, 5); lampAt(x, groundH(x, z) + 8.5, z, { r: 20, i: 1.3, size: 2 }); }
  for (const [dx, dz, r] of [[-7.5, 25, 0], [7.5, 25, 0], [-7, 52, 0], [7, 52, 0], [-6.5, 66, 0], [6.5, 64, 0], [-17, 13, .8], [17.5, 12, -.8], [-10, -34, 0], [12, -34, 0]]) { const x = V.x + dx, z = V.z + dz; prop('talllamp', x, z, { rot: r, c: .3, ch: 9, d: 900, r: 6, g: 1 }); take(x, z, 2.5); for (const k of [-1, 1]) lampAt(x + Math.cos(r) * 1.8 * k, groundH(x, z) + 7.5, z - Math.sin(r) * 1.8 * k, { r: 15, i: .9, size: 1.6 }); }
  /* --- shrines --- */
  W.shrines = {};
  for (const [k, sc] of [['terrace', 1], ['grove', 1], ['tide', 1], ['sky', 1]]) {
    const s = SPOT[k], y = s.h; prop('shrine', s.x, s.z, { d: 1200, r: 8 }); stampAO(s.x, s.z, 7, .4); take(s.x, s.z, 9);
    addPlat({ x: s.x, z: s.z, r: 4.6, top: y + .4 }); addPlat({ x: s.x, z: s.z, r: 3.7, top: y + .8 }); addSolid({ x: s.x, z: s.z, r: .75, y1: y + 2.2 });
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) addSolid({ x: s.x + a * 2.05, z: s.z + b * 2.05, r: .26, y1: y + 5 });
    W.shrines[k] = { k, x: s.x, y: y + 2.15, z: s.z, lamp: lampAt(s.x, y + 2.9, s.z, { r: 22, i: 1.8, always: 1, size: 2.6 }) }; W.shrines[k].lamp.on = 0;
  }
  gate(SPOT.terrace.x - .5, SPOT.terrace.z + 13, 0, .85); gate(SPOT.grove.x - 14.5, SPOT.grove.z + 3.5, PI / 2 + .2, .9);
  { const s = SPOT.great, y = s.h; prop('temple', s.x, s.z - 5, { y, d: 2500, r: 14, c: 0 }); for (const [r, t] of [[8.4, .5], [7.2, 1.0], [6, 1.5]]) addPlat({ x: s.x, z: s.z - 5, r, top: y + t }); addSolid({ x: s.x, z: s.z - 5, r: 1.5, y1: y + 4 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12; addSolid({ x: s.x + Math.sin(a) * 4.9, z: s.z - 5 + Math.cos(a) * 4.9, r: .4, y1: y + 9 }); } W.great = { x: s.x, y: y + 6.4, z: s.z - 5, lamp: lampAt(s.x, y + 6.5, s.z - 5, { r: 45, i: 4, always: 1, size: 9 }) }; W.great.lamp.on = 0; take(s.x, s.z, 16); }
  /* --- landmarks --- */
  { const s = SPOT.kite; prop('house', s.x - 5, s.z - 9, { rot: .5, t: [.7, .9, 1], g: 1, r: 8, d: 900, box: [3.4, 2.5, 5] }); lampAt(s.x - 3.3, s.h + 2.6, s.z - 5.8, { r: 10 }); take(s.x - 5, s.z - 9, 9); for (let i = 0; i < 5; i++) { const x = s.x + 12 - i * 5.5, z = s.z + 13 - i * 1.5; prop('flagpole', x, z, { d: 420, t: DYES[i], rot: .6, c: .12, ch: 5 }); take(x, z, 2); } prop('kitestand', s.x + 6, s.z - 7, { rot: -.5, d: 300, c: .8, ch: 1.5 }); take(s.x + 6, s.z - 7, 3); }
  { const s = SPOT.farm; prop('house', s.x + 7, s.z + 8, { rot: -2.4, t: [1, .95, .7], g: 1, r: 8, d: 900, s: .95, box: [3.4, 2.5, 5] }); lampAt(s.x + 4.6, s.h + 2.6, s.z + 5.3, { r: 10 }); take(s.x + 7, s.z + 8, 9); prop('wheel', s.x - 8, s.z + 7, { rot: .7, d: 300, c: 1.4, ch: 3 }); take(s.x - 8, s.z + 7, 4); }
  for (const [x, z] of [[-185, 84], [-140, 60], [-205, 22], [-100, 30]]) prop('scarecrow', x, z, { rot: R() * 6, d: 260, t: R.pick([[1, .4, .3], [.4, .7, 1], [1, .85, .4]]) });
  W.gates = [[-190, 66], [-92, 62], [-186, 4]].map(([x, z]) => { const g = { x, z, open: 0 }; g.p = prop('sluice', x, z, { rot: R() * .6 - .3, d: 400, c: .9, ch: 2 }); take(x, z, 4); return g; });
  { const s = SPOT.wreck; prop('wreck', s.x - 26, s.z + 28, { y: Math.max(-.5, groundH(s.x - 26, s.z + 28) - .6), rot: .8, rz: .22, d: 900, r: 10, c: 2.4, ch: 4 }); }
  { const s = SPOT.overlook; prop('bale', s.x, s.z + 5, { rot: PI, d: 500, r: 6, g: 1 }); lampAt(s.x, s.h + 2.8, s.z + 5, { r: 10 }); take(s.x, s.z, 6); }
  prop('banyan', -48, 176, { d: 900, r: 14, c: 1.6, ch: 8, s: 1.15 }); stampAO(-48, 176, 14, .65); take(-48, 176, 13);
  for (const [x, z, a] of [[44, 118, 1.2]]) { prop('banyan', x - 14, z - 12, { d: 900, r: 14, c: 1.6, ch: 8, rot: a }); stampAO(x - 14, z - 12, 12, .65); take(x - 14, z - 12, 12); }
  /* --- lamp posts along roads --- */
  for (const r of W.roads.slice(1)) for (let i = 14; i < r.p.length - 6; i += 13) { const [x, z] = r.p[i], [x2, z2] = r.p[i + 1], a = Math.atan2(x2 - x, z2 - z), s = (i / 13 | 0) % 2 ? 1 : -1, lx = x + Math.cos(a) * 3.1 * s, lz = z - Math.sin(a) * 3.1 * s; if (hyp(lx - V.x, lz - V.z) < 17 || !free(lx, lz, 3) || roadDist(lx, lz) < 2.4) continue; lampPost(lx, lz, a - s * PI / 2); take(lx, lz, 2); }
  /* --- vegetation --- */
  const okay = (x, z, d) => roadDist(x, z) > d + 1.6 && splAt(x, z, 0) < .1 && free(x, z, d);
  const scatter = (n, f) => { for (let i = 0; i < n; i++) f(R.r(-610, 610), R.r(-610, 610)); };
  const tr = (m, x, z, s, o = {}) => { prop(m, x, z, { rot: R() * TAU, s, d: 1200, r: 7, dy: -.15, c: .38, ch: 7, ...o }); };
  scatter(9000, (x, z) => {
    const h = groundH(x, z); if (h < 1.1) return; const n = slopeAt(x, z), J = jungleMask(x, z), S = savannaMask(x, z), v = volcMask(x, z), inV = hyp(x - V.x, z - V.z), T = terrMask(x, z), g = .82 + R() * .3, tint = [g + R() * .12 - .06, g, g];
    if (inV < 27 || hyp(x - V.x, (z - V.z - 60) * .6) < 13) return;
    if (h < 4.6 && n > .86 && T < .3) { if (R() < .75 && okay(x, z, 5) && fbm(x / 30, z / 30, 2) > .42) { tr('palm', x, z, R.r(.85, 1.35), { t: tint }); stampAO(x, z, 4, .35); take(x, z, 5); } return; }
    if (n < .8) return;
    if (T > .5) { if (splAt(x, z, 1) > .1 || R() > .3 || !okay(x, z, 9)) return; tr(R() < .6 ? 'palm' : 'frangipani', x, z, R.r(.8, 1.1), { t: tint }); stampAO(x, z, 4, .3); take(x, z, 9); return; }
    if (v > .55) { if (R() < .1 && okay(x, z, 6)) { tr('deadtree', x, z, R.r(.7, 1.3)); take(x, z, 6); } return; }
    if (J > .5) { if (!okay(x, z, 4.2)) return; if (R() < .72) { tr('bamboo', x, z, R.r(.85, 1.3), { c: .7, t: tint }); stampAO(x, z, 5, .5); } else { tr('tree', x, z, R.r(.9, 1.3), { t: [.7, .85, .8] }); stampAO(x, z, 6, .5); } take(x, z, 4.4); return; }
    if (S > .5) { if (R() < .16 && okay(x, z, 12)) { tr('flame', x, z, R.r(.8, 1.15), { t: tint }); stampAO(x, z, 6, .4); take(x, z, 12); } return; }
    const dens = fbm(x / 48 + 60, z / 48, 3); if (dens < .47 || !okay(x, z, 6)) return; const k = R();
    if (k < .62) { tr('tree', x, z, R.r(.8, 1.3), { t: tint }); stampAO(x, z, 6, .5); } else if (k < .76) { tr('flame', x, z, R.r(.75, 1.05), { t: tint }); stampAO(x, z, 6, .5); } else if (k < .9) { tr('frangipani', x, z, R.r(.9, 1.3), { t: tint }); stampAO(x, z, 4, .4); } else { tr('palm', x, z, R.r(1, 1.4), { t: tint }); stampAO(x, z, 4, .4); }
    take(x, z, 6);
  });
  // framing palms + blossom trees near the start
  for (const [dx, dz, m, s] of [[-15, 47, 'palm', 1.3], [-20, 41, 'palm', 1.05], [17, 48, 'palm', 1.2], [22, 42, 'palm', 1.4], [-9.5, 35, 'frangipani', .9], [10, 33, 'frangipani', .95], [-24, 12, 'frangipani', 1.1], [27, -4, 'frangipani', 1.1], [-20, -24, 'tree', .95], [23, -25, 'flame', .9], [-31, -34, 'flame', 1], [34, 32, 'palm', 1.2], [-37, 28, 'palm', 1.3], [-16, 71, 'palm', 1.15], [-27, 74, 'palm', 1.35], [-31, 69, 'palm', 1.0], [17, 73, 'palm', 1.3], [29, 72, 'palm', 1.1], [34, 66, 'palm', 1.4]]) { const x = V.x + dx, z = V.z + dz; tr(m, x, z, s); stampAO(x, z, 4, .4); take(x, z, 4); }
  scatter(5200, (x, z) => {
    const h = groundH(x, z); if (h < -6) return; const n = slopeAt(x, z), v = volcMask(x, z), k = R(); if (hyp(x - V.x, z - V.z) < 36 && h > 0) return;
    if (n < .84 || v > .5 || h < 1) { if (R() < .3 && okay(x, z, 5)) { const s = R.r(.5, 2.2) * (h < 1 ? .8 : 1); prop(R.pick(['rock1', 'rock2', 'rock3']), x, z, { s, rot: R() * TAU, dy: -.35 * s, c: .95, ch: 1.3, d: 300 + s * 200, r: 2, t: v > .4 ? [.45, .4, .42] : [1, 1, 1] }); take(x, z, s * 2); } return; }
    if (terrMask(x, z) > .5 && splAt(x, z, 1) > .05) return; if (!okay(x, z, 2.2)) return;
    if (k < .42) prop('bush', x, z, { s: R.r(.6, 1.3), rot: R() * TAU, d: 240, dy: -.1, t: savannaMask(x, z) > .5 ? [1.5, 1.1, .6] : [1, 1, 1] }); else if (k < .72) prop('fern', x, z, { s: R.r(.7, 1.4), rot: R() * TAU, d: 140 }); else if (k < .86) prop('hibiscus', x, z, { s: R.r(.7, 1.2), rot: R() * TAU, d: 200, t: R.pick([[1, .3, .3], [1, .75, .3], [1, .5, .9]]) }); else { const s = R.r(.4, 1.3); prop(R.pick(['rock1', 'rock2', 'rock3']), x, z, { s, rot: R() * TAU, dy: -.3 * s, c: .95, ch: 1.3, d: 320, r: 2 }); } take(x, z, 2.2);
  });
  W.free = okay; W.take = take; W.R = R;
}

