'use strict';
/* LENTERA: places every landmark: four shrines, the summit temple, farm, cliffs, shipwreck and road lamps */
function buildShrines({ take, gate }) {
  W.shrines = {};
  for (const [k, sc] of [['terrace', 1], ['grove', 1], ['tide', 1], ['sky', 1]]) {
    const s = SPOT[k], y = s.h; prop('shrine', s.x, s.z, { d: 1200, r: 8 }); stampAO(s.x, s.z, 7, .4); take(s.x, s.z, 9);
    addPlat({ x: s.x, z: s.z, r: 4.6, top: y + .4 }); addPlat({ x: s.x, z: s.z, r: 3.7, top: y + .8 }); addSolid({ x: s.x, z: s.z, r: .75, y1: y + 2.2 });
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) addSolid({ x: s.x + a * 2.05, z: s.z + b * 2.05, r: .26, y1: y + 5 });
    W.shrines[k] = { k, x: s.x, y: y + 2.15, z: s.z, lamp: lampAt(s.x, y + 2.9, s.z, { r: 22, i: 1.8, always: 1, size: 2.6 }) }; W.shrines[k].lamp.on = 0;
  }
  gate(SPOT.terrace.x - .5, SPOT.terrace.z + 13, 0, .85); gate(SPOT.grove.x - 14.5, SPOT.grove.z + 3.5, PI / 2 + .2, .9);
  { const s = SPOT.great, y = s.h; prop('temple', s.x, s.z - 5, { y, d: 2500, r: 14, c: 0 }); for (const [r, t] of [[8.4, .5], [7.2, 1.0], [6, 1.5]]) addPlat({ x: s.x, z: s.z - 5, r, top: y + t }); addSolid({ x: s.x, z: s.z - 5, r: 1.5, y1: y + 4 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12; addSolid({ x: s.x + Math.sin(a) * 4.9, z: s.z - 5 + Math.cos(a) * 4.9, r: .4, y1: y + 9 }); } W.great = { x: s.x, y: y + 6.4, z: s.z - 5, lamp: lampAt(s.x, y + 6.5, s.z - 5, { r: 45, i: 4, always: 1, size: 9 }) }; W.great.lamp.on = 0; take(s.x, s.z, 16); }
}
function buildOutposts({ R, take }) { // kite camp, rice farm, shipwreck, lookout, old banyans
  { const s = SPOT.kite; prop('house', s.x - 5, s.z - 9, { rot: .5, t: [.90, .95, 1], g: 1, r: 8, d: 900, box: [3.4, 2.5, 5] }); lampAt(s.x - 3.3, s.h + 2.6, s.z - 5.8, { r: 10 }); take(s.x - 5, s.z - 9, 9); for (let i = 0; i < 5; i++) { const x = s.x + 12 - i * 5.5, z = s.z + 13 - i * 1.5; prop('flagpole', x, z, { d: 420, t: DYES[i], rot: .6, c: .12, ch: 5 }); take(x, z, 2); } prop('kitestand', s.x + 6, s.z - 7, { rot: -.5, d: 300, c: .8, ch: 1.5 }); take(s.x + 6, s.z - 7, 3); }
  { const s = SPOT.farm; prop('house', s.x + 7, s.z + 8, { rot: -2.4, t: [1, .95, .7], g: 1, r: 8, d: 900, s: .95, box: [3.4, 2.5, 5] }); lampAt(s.x + 4.6, s.h + 2.6, s.z + 5.3, { r: 10 }); take(s.x + 7, s.z + 8, 9); prop('wheel', s.x - 8, s.z + 7, { rot: .7, d: 300, c: 1.4, ch: 3 }); take(s.x - 8, s.z + 7, 4); }
  for (const [x, z] of [[-185, 84], [-140, 60], [-205, 22], [-100, 30]]) prop('scarecrow', x, z, { rot: R() * 6, d: 260, t: R.pick([[.86, .72, .64], [.72, .80, .86], [.92, .86, .74]]) });
  W.gates = [[-190, 66], [-92, 62], [-186, 4]].map(([x, z]) => { const g = { x, z, open: 0 }; g.p = prop('sluice', x, z, { rot: R() * .6 - .3, d: 400, c: .9, ch: 2 }); take(x, z, 4); return g; });
  { const s = SPOT.wreck; prop('wreck', s.x - 26, s.z + 28, { y: Math.max(-.5, groundH(s.x - 26, s.z + 28) - .6), rot: .8, rz: .22, d: 900, r: 10, c: 2.4, ch: 4 }); }
  { const s = SPOT.overlook; prop('bale', s.x, s.z + 5, { rot: PI, d: 500, r: 6, g: 1 }); lampAt(s.x, s.h + 2.8, s.z + 5, { r: 10 }); take(s.x, s.z, 6); }
  prop('banyan', -48, 176, { d: 900, r: 14, c: 1.6, ch: 8, s: 1.15 }); stampAO(-48, 176, 14, .65); take(-48, 176, 13);
  for (const [x, z, a] of [[44, 118, 1.2]]) { prop('banyan', x - 14, z - 12, { d: 900, r: 14, c: 1.6, ch: 8, rot: a }); stampAO(x - 14, z - 12, 12, .65); take(x - 14, z - 12, 12); }
}
function buildRoadLamps({ V, free, take }) {
  for (const r of W.roads.slice(1)) for (let i = 14; i < r.p.length - 6; i += 13) { const [x, z] = r.p[i], [x2, z2] = r.p[i + 1], a = Math.atan2(x2 - x, z2 - z), s = (i / 13 | 0) % 2 ? 1 : -1, lx = x + Math.cos(a) * 3.1 * s, lz = z - Math.sin(a) * 3.1 * s; if (hyp(lx - V.x, lz - V.z) < 17 || !free(lx, lz, 3) || roadDist(lx, lz) < 2.4) continue; lampPost(lx, lz, a - s * PI / 2); take(lx, lz, 2); }
}
function buildProps() {
  const R = RNG(4242), V = SPOT.village, occ = new Map();
  const free = (x, z, d) => { const c = 8, a = Math.floor(x / c), b = Math.floor(z / c); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = occ.get((a + i) * 9999 + b + j); if (l) for (const o of l) if (hyp(o[0] - x, o[1] - z) < Math.max(d, o[2])) return false; } return true; };
  const take = (x, z, d) => { const k = Math.floor(x / 8) * 9999 + Math.floor(z / 8); if (!occ.has(k)) occ.set(k, []); occ.get(k).push([x, z, d]); };
  const gate = (x, z, rot, s = 1) => { for (const k of [-1, 1]) { const gx = x + Math.cos(rot) * 2.5 * k * s, gz = z - Math.sin(rot) * 2.5 * k * s; prop('gate', gx, gz, { rot: rot + (k > 0 ? 0 : PI), s, d: 900, r: 6, dy: -.2, c: 1.1, ch: 5 }); take(gx, gz, 4); stampAO(gx, gz, 4, .5); } };
  const okay = (x, z, d) => roadDist(x, z) > d + 1.6 && splAt(x, z, 0) < .1 && free(x, z, d);
  const scatter = (n, f) => { for (let i = 0; i < n; i++) f(R.r(-610, 610), R.r(-610, 610)); };
  const tr = (m, x, z, s, o = {}) => {
    if (m === 'palm') { // no two alike: height, lean and trunk curve come from the position
      const h = k => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.7) * 43758.5453; return v - Math.floor(v); };
      if (h(1) < .4) m = 'palmbent'; o = { sy: lerp(.72, 1.42, h(2)), rx: (h(3) - .5) * .34, rz: (h(4) - .5) * .34, ...o };
    }
    prop(m, x, z, { rot: R() * TAU, s, d: 1200, r: 7, dy: -.15, c: .38, ch: 7, ...o }); };
  const site = { V, R, free, take, gate, okay, scatter, tr };
  buildVillage(site); buildPier(site); buildGapura(site); buildSkyline(site); buildShrines(site); buildOutposts(site); buildRoadLamps(site); plantForests(site); plantVillageTrees(site); scatterUndergrowth(site);
}
