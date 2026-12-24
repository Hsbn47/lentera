'use strict';
/* LENTERA — world generation: heightfield, roads, biomes, prop placement, colliders, map image. */
const WORLD = 1280, HN = 512, CELL = 2.5, HALF = 640, HS = HN + 1, SN = 1024;
const VOLC = { x: 70, z: -140, R: 215 };
const SPOT = {
  village: { x: -30, z: 246, r: 46, h: 4.6 }, terrace: { x: -118, z: -48, r: 11 }, grove: { x: 235, z: 45, r: 17 },
  tide: { x: 395, z: 300, r: 15, h: 3.2 }, sky: { x: -345, z: -260, r: 12, h: 45 }, great: { x: 70, z: -97, r: 19, h: 139 },
  kite: { x: -228, z: -160, r: 15, h: 60 }, farm: { x: -100, z: 118, r: 12 }, launch: { x: -292, z: -214, r: 7, h: 61 },
  turtle: { x: -450, z: 260, r: 8 }, wreck: { x: 440, z: -230, r: 8 }, overlook: { x: 165, z: 175, r: 9 }
};
const REGIONS = [
  { n: 'Teluk Lentera', s: 'The lantern bay', x: -30, z: 246, r: 75 }, { n: 'Sawah Tangga', s: 'Stairway of rice', x: -145, z: 25, r: 85 },
  { n: 'Bambu Berbisik', s: 'The whispering bamboo', x: 225, z: 50, r: 95 }, { n: 'Karang Angin', s: 'Cliffs of the wind', x: -240, z: -170, r: 85 },
  { n: 'Tiang Langit', s: 'The sky pillar', x: -345, z: -260, r: 30 }, { n: 'Atol Mutiara', s: 'The pearl atoll', x: 395, z: 300, r: 105 },
  { n: 'Mount Surya', s: 'The sleeping lantern', x: 70, z: -140, r: 130 }, { n: 'Turtle Rest', s: 'Where currents end', x: -450, z: 260, r: 70 },
  { n: 'Wreck of the Camar', s: 'She never made port', x: 440, z: -230, r: 85 }
];
const H = new Float32Array(HS * HS);
const W = { roads: [], props: [], solids: new Map(), plats: [], lamps: [], glow: [], seed: 7 };

const terrMask = (x, z) => smooth(1, .72, hyp((x + 150) / 88, (z - 30) / 88) + (fbm(x / 40 + 9, z / 40, 2) - .5) * .4);
const terrRaw = (x, z) => (7.5 + (112 - z) / 160 * 22 + (fbm(x / 55, z / 55 + 40, 3) - .5) * 13) / 2.1;
const jungleMask = (x, z) => smooth(1.15, .6, hyp((x - 225) / 115, (z - 50) / 110) + (fbm(x / 45, z / 45 + 7, 2) - .5) * .5);
const savannaMask = (x, z) => smooth(1.2, .7, hyp((x + 245) / 105, (z + 165) / 105) + (fbm(x / 45 + 5, z / 45, 2) - .5) * .4);
const volcMask = (x, z) => smooth(.86, .5, hyp(x - VOLC.x, z - VOLC.z) / VOLC.R + (fbm(x / 30, z / 30, 3) - .5) * .45);

function rawHeight(x, z) {
  const n1 = fbm(x / 150 + 3, z / 150 + 8, 4) - .5, n2 = fbm(x / 62 + 30, z / 62, 4) - .5;
  const m = 1 - hyp(x / 352, (z + 8) / 335) + n1 * .55;
  let h = -17 + smooth(-.34, .03, m) * 16.4 + smooth(.0, .16, m) * 4.6 + smooth(.1, .5, m) * (9 + n2 * 24);
  const isle = (cx, cz, r, hh) => { const k = 1 - hyp(x - cx, z - cz) / r + n1 * .5 + n2 * .25; h = Math.max(h, -17 + smooth(-.65, .03, k) * 16.4 + smooth(0, .22, k) * 4 + smooth(.2, .9, k) * hh); };
  isle(-450, 260, 62, 9); isle(440, -230, 78, 14); isle(20, 455, 30, 5); isle(-150, 400, 24, 3); isle(330, 90, 40, 9); isle(520, 60, 34, 12);
  { const d = hyp(x - 395, z - 300), gap = smooth(.55, .2, Math.abs(angDiff(Math.atan2(z - 300, x - 395), -2.35))), k = Math.max(1 - Math.abs(d - 66) / 34 - gap * .75 + n2 * .5, 1 - d / 27);
    h = Math.max(h, -17 + smooth(-1.6, .05, k) * 16.2 + smooth(0, .4, k) * 4.4); }
  const cm = smooth(1, .74, hyp((x + 240) / 84, (z + 168) / 78) + n2 * .5 + n1 * .3);
  h = lerp(h, 59 + n2 * 9, cm);
  h = lerp(h, 45, smooth(1, .72, hyp(x + 345, z + 260) / 24 + n2 * .25));
  for (const [sx, sz, sr, sh] of [[-392, -196, 13, 30], [-300, -318, 12, 36], [-405, -262, 9, 20], [120, 372, 9, 15], [150, 392, 6, 9], [300, -330, 14, 26], [330, -300, 9, 17]])
    h = lerp(h, sh, smooth(1, .6, hyp(x - sx, z - sz) / sr + n2 * .5));
  const tm = terrMask(x, z);
  if (tm > 0) { const s = terrRaw(x, z), f = Math.floor(s); h = lerp(h, (f + smooth(.74, 1, s - f)) * 2.1, tm); }
  const vd = hyp(x - VOLC.x, z - VOLC.z) / VOLC.R;
  if (vd < 1) {
    let v = Math.pow(1 - vd, 1.7) * 190; const rim = Math.pow(.86, 1.7) * 190;
    const a = Math.atan2(z - VOLC.z, x - VOLC.x), rg = 1 - Math.abs(fbm(Math.cos(a) * 5 + 20, Math.sin(a) * 5 + vd * 2.2 + 20, 3) * 2 - 1);
    v += (rg - .72) * 26 * smooth(.14, .34, vd) * smooth(1, .7, vd);
    if (vd < .14) v = lerp(rim, rim - 40, smooth(.14, .07, vd));
    h += v * smooth(-.06, .14, m) * (1 - tm * .85) * (1 - cm);
  }
  return h;
}
const hAt = (i, j) => H[clamp(j, 0, HN) * HS + clamp(i, 0, HN)];
function groundH(x, z) {
  const u = (x + HALF) / CELL, v = (z + HALF) / CELL; if (u < 0 || v < 0 || u >= HN || v >= HN) return -17;
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * HS + i;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HS] * (1 - a) + H[k + HS + 1] * a) * b;
}
function groundN(x, z) { const e = 1.2; return vnorm([groundH(x - e, z) - groundH(x + e, z), 2 * e, groundH(x, z - e) - groundH(x, z + e)]); }
const slopeAt = (x, z) => groundN(x, z)[1];

function catmull(pts, step = 2.5) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], n = Math.max(2, Math.ceil(hyp(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, f = c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t); out.push([f(0), f(1)]); }
  }
  out.push(pts[pts.length - 1].slice()); return out;
}

/* ---- colliders ---- */
const SC = 16, sk = (x, z) => (Math.floor(x / SC) + 500) * 1000 + Math.floor(z / SC) + 500;
function addSolid(s) { // {x,z,r} circle or {x,z,rot,hw,hd} box; y1 top
  const R = s.r || Math.hypot(s.hw, s.hd);
  for (let a = Math.floor((s.x - R) / SC); a <= Math.floor((s.x + R) / SC); a++) for (let b = Math.floor((s.z - R) / SC); b <= Math.floor((s.z + R) / SC); b++) {
    const k = (a + 500) * 1000 + b + 500; if (!W.solids.has(k)) W.solids.set(k, []); W.solids.get(k).push(s);
  }
}
const addPlat = p => W.plats.push(p); // {x,z,r,top} or {x,z,rot,hw,hd,top,top2?}
function platformH(x, z, y) {
  let best = -99;
  for (const p of W.plats) {
    const dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue;
    let t = p.top;
    if (p.r) { if (dx * dx + dz * dz > p.r * p.r) continue; }
    else { const c = Math.cos(p.rot), s = Math.sin(p.rot), lx = c * dx - s * dz, lz = s * dx + c * dz; if (Math.abs(lx) > p.hw || Math.abs(lz) > p.hd) continue; if (p.top2 !== undefined) t = lerp(p.top, p.top2, (lz + p.hd) / (2 * p.hd)); }
    if (t <= y + .65 && t > best) best = t;
  }
  return best;
}
function pushOut(o, rad) {
  const l = W.solids.get(sk(o.x, o.z)); if (!l) return false; let hit = false;
  for (const s of l) {
    if (o.y > s.y1 - .25 || (s.y0 !== undefined && o.y + 1.5 < s.y0)) continue;
    const dx = o.x - s.x, dz = o.z - s.z;
    if (s.r) { const d = hyp(dx, dz), m = s.r + rad; if (d < m && d > .001) { o.x = s.x + dx / d * m; o.z = s.z + dz / d * m; hit = true; } }
    else {
      const c = Math.cos(s.rot), n = Math.sin(s.rot); let lx = c * dx - n * dz, lz = n * dx + c * dz; const ex = s.hw + rad, ez = s.hd + rad;
      if (Math.abs(lx) < ex && Math.abs(lz) < ez) { if (ex - Math.abs(lx) < ez - Math.abs(lz)) lx = Math.sign(lx) * ex; else lz = Math.sign(lz) * ez; o.x = s.x + c * lx + n * lz; o.z = s.z - n * lx + c * lz; hit = true; }
    }
  }
  return hit;
}

/* ---- props ---- */
const PROP = {}; // name -> {r cull radius, d draw distance, col [radius,height]}
function prop(m, x, z, o = {}) {
  const y = (o.y !== undefined ? o.y : groundH(x, z) + (o.dy || 0)), s = o.s || 1; let t = o.t || [1, 1, 1]; if (/^(flag|flagpole|umbrella|canoe|stall|scarecrow)$/.test(m)) t = t.map(v => Math.pow(v, 2.1));
  const p = { m, x, y, z, s, rot: o.rot || 0, g: o.g || 0, data: new Float32Array(16), d: (o.d || 420), r: (o.r || 4) * s };
  p.data.set(aTRS(x, y, z, o.rx || 0, p.rot, o.rz || 0, s * (o.sx || 1), s * (o.sy || 1), s)); p.data[12] = t[0]; p.data[13] = t[1]; p.data[14] = t[2]; p.data[15] = o.e || 0;
  W.props.push(p);
  if (o.c) addSolid({ x, z, r: o.c * s, y1: y + (o.ch || 6) * s });
  if (o.box) addSolid({ x, z, rot: p.rot, hw: o.box[0] * s, hd: o.box[1] * s, y1: y + o.box[2] * s });
  return p;
}
function setPropMatrix(p, m) { p.data.set(m); p.x = m[3]; p.y = m[7]; p.z = m[11]; }
const lampAt = (x, y, z, o = {}) => { const l = { x, y, z, r: o.r || 13, c: o.c || [1, .55, .2], i: o.i || 1, size: o.size || 1, always: o.always || 0, on: 1 }; W.lamps.push(l); return l; };
function lampPost(x, z, rot = 0) {
  prop('lamppost', x, z, { rot, c: .18, ch: 3, g: 1, d: 260, r: 3 });
  const y = groundH(x, z); lampAt(x + Math.sin(rot) * .62, y + 2.35, z + Math.cos(rot) * .62);
}
function lanternString(ax, ay, az, bx, by, bz, n) {
  const pt = t => [lerp(ax, bx, t), lerp(ay, by, t) - Math.sin(t * PI) * hyp(bx - ax, bz - az) * .13, lerp(az, bz, t)], cols = [[1, .32, .12], [1, .62, .15], [.25, .8, .75], [1, .4, .5]];
  let prev = pt(0); const N = n * 2;
  for (let i = 1; i <= N; i++) {
    const p = pt(i / N), L = Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]), yaw = Math.atan2(p[0] - prev[0], p[2] - prev[2]), pit = -Math.asin((p[1] - prev[1]) / L);
    const q = prop('rope', prev[0], prev[2], { y: prev[1], d: 140 }); setPropMatrix(q, aTRS(prev[0], prev[1], prev[2], pit, yaw, 0, 1, 1, L));
    if (i % 2) { const c = cols[(i >> 1) % 4]; prop('lantern', p[0], p[2], { y: p[1] - .42, s: .9, t: c, g: 1, d: 220 }); W.glow.push({ x: p[0], y: p[1] - .4, z: p[2], c, s: 1.1 }); }
    prev = p;
  }
}

function buildHeight() {
  for (let j = 0; j < HS; j++) for (let i = 0; i < HS; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF, e = Math.max(Math.abs(x), Math.abs(z));
    H[j * HS + i] = e > 600 ? -17 : lerp(rawHeight(x, z), -17, smooth(560, 600, e));
  }
  for (const k in SPOT) { // flat pads
    const s = SPOT[k]; if (s.h === undefined) s.h = groundH(s.x, s.z);
    const R = s.r * 2 + 6;
    for (let j = Math.floor((s.z - R + HALF) / CELL); j <= (s.z + R + HALF) / CELL; j++) for (let i = Math.floor((s.x - R + HALF) / CELL); i <= (s.x + R + HALF) / CELL; i++) {
      const d = hyp(i * CELL - HALF - s.x, j * CELL - HALF - s.z), q = j * HS + i; H[q] = lerp(H[q], s.h, 1 - smooth(s.r, s.r * (k === 'great' || k === 'sky' ? 1.45 : 1.75) + 3, d));
    }
  }
  const T = SPOT, spiral = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = PI / 2 - t * TAU, r = lerp(196, 50, Math.pow(t, .9)); spiral.push([VOLC.x + Math.cos(a) * r, VOLC.z + Math.sin(a) * r]); }
  spiral.push([T.great.x, T.great.z + 6]);
  let zs = 291; while (groundH(-30, zs) > .9) zs++;
  W.roads = [
    [[-30, 246], [-30, 270], [-30, zs]],
    [[-30, 246], [-26, 200], [-20, 152], [-62, 128], [-100, 118], [-140, 92], [-172, 58], [-150, 28], [-118, 2], [-122, -26], [-118, -48]],
    [[-122, -26], [-160, -62], [-178, -98], [-200, -132], [-228, -160], [-262, -192], [-292, -214]],
    [[-20, 152], [40, 142], [96, 128], [150, 92], [190, 58], [235, 45]],
    [[40, 142], [62, 100], ...spiral],
    [[96, 128], [130, 158], [165, 175]]
  ].map(p => ({ p: catmull(p) }));
  for (const r of W.roads) {
    const n = r.p.length; let h = r.p.map(p => Math.max(1.6, groundH(p[0], p[1]))); const len = r.p.map((p, i) => i ? hyp(p[0] - r.p[i - 1][0], p[1] - r.p[i - 1][1]) : 1);
    for (let it = 0; it < 6000; it++) { let mg = 0; const q = h.slice(); for (let i = 1; i < n - 1; i++) { q[i] = (h[i - 1] + h[i] * 2 + h[i + 1]) / 4; mg = Math.max(mg, Math.abs(h[i] - h[i - 1]) / Math.max(.5, len[i])); } h = q; if (it > 14 && mg < .36) break; }
    r.h = h; const best = new Map();
    for (let k = 0; k < n; k++) { const [x, z] = r.p[k];
      for (let j = Math.ceil((z - 11 + HALF) / CELL); j <= (z + 11 + HALF) / CELL; j++) for (let i = Math.ceil((x - 11 + HALF) / CELL); i <= (x + 11 + HALF) / CELL; i++) {
        const d = hyp(i * CELL - HALF - x, j * CELL - HALF - z); if (d > 11) continue; const q = j * HS + i, b = best.get(q); if (!b || d < b[0]) best.set(q, [d, h[k]]);
      } }
    for (const [q, [d, hh]] of best) H[q] = lerp(H[q], hh, 1 - smooth(3.4, 10.5, d));
  }
  for (const k of ['great', 'sky', 'launch']) { const s = SPOT[k]; for (let j = 0; j < HS; j++) for (let i = 0; i < HS; i++) { const d = hyp(i * CELL - HALF - s.x, j * CELL - HALF - s.z); if (d < s.r + 4) H[j * HS + i] = lerp(H[j * HS + i], s.h, 1 - smooth(s.r - 1, s.r + 4, d)); } }
}

let SPL, BIO, NRM; // splat: path, paddy, sand, occlusion | biome: volcanic, jungle, savanna, -
function roadDist(x, z) { const v = W.rd[(clamp((z + HALF) / 1.25 | 0, 0, SN - 1)) * SN + clamp((x + HALF) / 1.25 | 0, 0, SN - 1)]; return v === 0 ? 99 : 20 - v; }
function buildSplat() {
  const P = WORLD / SN; W.rd = new Float32Array(SN * SN); SPL = new Uint8Array(SN * SN * 4); BIO = new Uint8Array(256 * 256 * 4);
  for (const r of W.roads) for (const [x, z] of r.p) { const cx = (x + HALF) / P, cz = (z + HALF) / P; for (let j = Math.floor(cz - 8); j <= cz + 8; j++) for (let i = Math.floor(cx - 8); i <= cx + 8; i++) { const d = hyp((i + .5 - cx) * P, (j + .5 - cz) * P); if (d < 10) { const q = j * SN + i; W.rd[q] = Math.max(W.rd[q], 20 - d); } } }
  for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
    const q = j * SN + i; let p = W.rd[q] ? smooth(2.5, 1.2, 20 - W.rd[q] - 0) : 0; SPL[q * 4] = p * 255; SPL[q * 4 + 3] = 255;
  }
  const pads = [['village', 14, 1], ['terrace', 7, 1], ['grove', 9, 1], ['tide', 7, .8], ['sky', 7, 1], ['great', 17, 1], ['kite', 7, .8], ['farm', 6, .9], ['launch', 4, .8], ['overlook', 5, .8]];
  for (const [k, r, a] of pads) { const s = SPOT[k], cx = (s.x + HALF) / P, cz = (s.z + HALF) / P, R = r / P + 5; for (let j = Math.floor(cz - R); j < cz + R; j++) for (let i = Math.floor(cx - R); i < cx + R; i++) { const d = hyp(i + .5 - cx, j + .5 - cz) * P + (vnoise(i * .4, j * .4) - .5) * 3, q = (j * SN + i) * 4; SPL[q] = Math.max(SPL[q], smooth(r + 1.5, r - 1.5, d) * a * 255); } }
  for (let j = Math.floor((-70 + HALF) / P); j < (140 + HALF) / P; j++) for (let i = Math.floor((-255 + HALF) / P); i < (-45 + HALF) / P; i++) {
    const x = (i + .5) * P - HALF, z = (j + .5) * P - HALF, tm = terrMask(x, z); if (tm < .75) continue; const s = terrRaw(x, z), f = s - Math.floor(s), rd = roadDist(x, z);
    if (hyp(x - SPOT.terrace.x, z - SPOT.terrace.z) < 19 || hyp(x - SPOT.farm.x, z - SPOT.farm.z) < 17) continue;
    SPL[(j * SN + i) * 4 + 1] = 255 * smooth(.68, .6, f) * smooth(.02, .09, f) * smooth(.75, .9, tm) * smooth(7, 9, rd);
  }
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const x = (i + .5) * 5 - HALF, z = (j + .5) * 5 - HALF, q = (j * 256 + i) * 4; BIO[q] = volcMask(x, z) * 255; BIO[q + 1] = jungleMask(x, z) * 255; BIO[q + 2] = savannaMask(x, z) * 255; BIO[q + 3] = 255; }
}
function stampAO(x, z, r, a) {
  const P = WORLD / SN, cx = (x + HALF) / P, cz = (z + HALF) / P, R = r / P;
  for (let j = Math.max(0, Math.floor(cz - R)); j < Math.min(SN, cz + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i < Math.min(SN, cx + R); i++) { const d = hyp(i + .5 - cx, j + .5 - cz) / R; if (d < 1) { const q = (j * SN + i) * 4 + 3; SPL[q] *= 1 - a * (1 - d * d); } }
}
const splAt = (x, z, c) => SPL[(clamp((z + HALF) / 1.25 | 0, 0, SN - 1) * SN + clamp((x + HALF) / 1.25 | 0, 0, SN - 1)) * 4 + c] / 255;

function buildProps() {
  const R = RNG(4242), V = SPOT.village, occ = new Map();
  const free = (x, z, d) => { const c = 8, a = Math.floor(x / c), b = Math.floor(z / c); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = occ.get((a + i) * 9999 + b + j); if (l) for (const o of l) if (hyp(o[0] - x, o[1] - z) < Math.max(d, o[2])) return false; } return true; };
  const take = (x, z, d) => { const k = Math.floor(x / 8) * 9999 + Math.floor(z / 8); if (!occ.has(k)) occ.set(k, []); occ.get(k).push([x, z, d]); };
  /* --- village --- */
  W.houses = [];
  const roofs = [[1, .86, .7], [.95, .62, .45], [1, 1, .9], [.85, .72, .8]];
  for (const [a, r, s] of [[.35, 31, 1], [.95, 33, 1.12], [1.62 + .5, 35, 1.05], [2.62, 32, 1.1], [3.66, 32, 1.05], [4.25, 33, 1.15], [5.05 + .3, 33, 1.0], [5.92, 31, 1.08]]) {
    const x = V.x + Math.sin(a) * r, z = V.z + Math.cos(a) * r, rot = Math.atan2(V.x - x, V.z - z); W.houses.push({ x, z, rot, s });
    prop('house', x, z, { rot, s, t: roofs[W.houses.length % 4], g: 1, r: 8, d: 900, dy: -.1, box: [3.4, 2.5, 5] }); stampAO(x, z, 8, .5); take(x, z, 9);
    const fx = x + Math.sin(rot) * 3.6 * s, fz = z + Math.cos(rot) * 3.6 * s; lampAt(fx, groundH(x, z) + 2.6 * s, fz, { r: 11 });
    if (R() < .8) { const q = rot + 1.2; prop(R.pick(['pots', 'crates', 'barrel']), x + Math.sin(q) * 4.6 * s, z + Math.cos(q) * 4.6 * s, { rot: R() * 6, c: .7, ch: 1.1, d: 160 }); }
    prop('flowerbed', x + Math.sin(rot - .75) * 4.7 * s, z + Math.cos(rot - .75) * 4.7 * s, { rot, d: 180 });
  }
  // hearth in plaza
  prop('hearth', V.x, V.z, { g: 1, d: 500, r: 4 }); addPlat({ x: V.x, z: V.z, r: 2.6, top: V.h + .35 }); addSolid({ x: V.x, z: V.z, r: 1.0, y1: V.h + 5 }); W.hearth = lampAt(V.x, V.h + 2.3, V.z, { r: 18, i: 1.4, always: 1, size: 1.8 }); take(V.x, V.z, 5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, x = V.x + Math.sin(a) * 14.5, z = V.z + Math.cos(a) * 14.5; prop('pole', x, z, { c: .15, ch: 4, d: 300 }); lanternString(V.x, V.h + 5.6, V.z, x, V.h + 4.2, z, 5); prop('flag', x, z, { y: V.h + 3.4, rot: a, d: 300, t: R.pick([[1, .3, .15], [1, .75, .2], [.15, .7, .65]]) }); take(x, z, 2); }
  prop('stall', V.x - 15, V.z - 9, { rot: 1.0, t: [1, .35, .2], box: [1.7, .8, 2.6], d: 350, r: 4 }); prop('stall', V.x + 15, V.z - 9, { rot: -1.0, t: [.2, .75, .7], box: [1.7, .8, 2.6], d: 350, r: 4 }); take(V.x - 15, V.z - 9, 4); take(V.x + 15, V.z - 9, 4);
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
  for (const [bx, bz, br, t] of [[V.x - 8, D0 + 9, .5, [.9, .3, .2]], [V.x - 17, D0 + 3, 1.0, [.2, .6, .75]], [V.x + 11, D0 + 8, -.5, [1, .75, .25]]]) { prop('canoe', bx, bz, { y: Math.max(groundH(bx, bz) + .1, -.05), rot: br, t, d: 420, r: 4 }); }
  for (const [x, z, t] of [[-4.2, 50, 0], [4.4, 55, 1], [-4.4, 61, 2], [4.2, 67, 3], [-4.2, 72, 4]]) { prop('flagpole', V.x + x, V.z + z, { d: 420, rot: x < 0 ? PI : 0, t: [[1, .3, .15], [1, .75, .2], [.15, .7, .65], [1, .5, .6], [.4, .55, 1]][t], c: .12, ch: 5, s: .85 }); take(V.x + x, V.z + z, 2.5); }
  for (const [x, z, t, s] of [[-13, 66, 0, 1.25], [-19, 60, 1, 1.1], [14, 64, 2, 1.25], [21, 68, 3, 1.1]]) { prop('umbrella', V.x + x, V.z + z, { d: 400, s, t: [[1, .35, .25], [.25, .8, .78], [1, .78, .22], [1, .5, .65]][t], c: .15, ch: 2 }); take(V.x + x, V.z + z, 3); }
  for (const [x, z, r, t] of [[-10.5, 73, .9, [.95, .55, .15]], [12, 74, -.8, [.25, .75, .7]]]) prop('canoe', V.x + x, V.z + z, { dy: .28, rot: r, rz: .12, t, d: 420, c: 1, ch: 1 });
  for (const [x, z, m, s] of [[7.5, 70, 'crates', 1], [-6.5, 66, 'barrel', 1], [-7.6, 67, 'barrel', .9], [-19, 77, 'rock2', .8], [23, 77, 'rock1', .9], [-8.5, 56, 'hibiscus', 1.1], [9, 59, 'hibiscus', 1.2], [-9, 67, 'bush', .9], [10, 71, 'rock3', .9], [-14, 74, 'rock1', .8], [18, 58, 'bush', 1.1], [-24, 66, 'hibiscus', 1.2], [27, 61, 'hibiscus', 1.3], [7.5, 48, 'flowerbed', 1.2], [-7.5, 48, 'flowerbed', 1.2]]) prop(m, V.x + x, V.z + z, { s, rot: x, d: 260 });
  prop('umbrella', V.x - 12, V.z + 38, { d: 300, t: [1, .8, .25], c: .15, ch: 2 }); prop('umbrella', V.x + 12.5, V.z + 37, { d: 300, t: [1, .35, .3], c: .15, ch: 2 });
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
  { const s = SPOT.kite; prop('house', s.x - 5, s.z - 9, { rot: .5, t: [.7, .9, 1], g: 1, r: 8, d: 900, box: [3.4, 2.5, 5] }); lampAt(s.x - 3.3, s.h + 2.6, s.z - 5.8, { r: 10 }); take(s.x - 5, s.z - 9, 9); for (let i = 0; i < 5; i++) { const x = s.x + 12 - i * 5.5, z = s.z + 13 - i * 1.5; prop('flagpole', x, z, { d: 420, t: [[1, .3, .15], [1, .75, .2], [.15, .7, .65], [1, .5, .6], [.4, .55, 1]][i], rot: .6, c: .12, ch: 5 }); take(x, z, 2); } prop('kitestand', s.x + 6, s.z - 7, { rot: -.5, d: 300, c: .8, ch: 1.5 }); take(s.x + 6, s.z - 7, 3); }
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

let MAPC; // baked map canvas
function buildMap() {
  MAPC = document.createElement('canvas'); MAPC.width = MAPC.height = 640; const g = MAPC.getContext('2d'), im = g.createImageData(640, 640), d = im.data;
  for (let j = 0; j < 640; j++) for (let i = 0; i < 640; i++) {
    const x = (i + .5) * 2 - HALF, z = (j + .5) * 2 - HALF, h = groundH(x, z); let c;
    if (h < 0) { const t = clamp(-h / 13, 0, 1); c = [lerp(104, 28, Math.sqrt(t)), lerp(206, 104, Math.sqrt(t)), lerp(200, 140, Math.sqrt(t))]; if (h > -.7) c = [225, 240, 225]; }
    else {
      const n = groundN(x, z), q = ((j / 2.5 | 0) * 256 + (i / 2.5 | 0)) * 4, v = BIO[q] / 255, J = BIO[q + 1] / 255, S = BIO[q + 2] / 255; c = [122, 176, 82];
      const mx = (b, t) => c = [lerp(c[0], b[0], t), lerp(c[1], b[1], t), lerp(c[2], b[2], t)]; mx([62, 138, 78], J); mx([206, 178, 92], S); mx([104, 88, 92], v); mx([240, 220, 160], smooth(2.6, 1.6, h)); if (n[1] < .8) mx([140, 124, 106], .6);
      mx([120, 196, 190], splAt(x, z, 1) * .8); mx([238, 214, 158], splAt(x, z, 0)); const l = .72 + .5 * clamp(-n[0] * .8 - n[2] * .8 + .55, 0, 1); c = c.map(a => a * l * lerp(.75, 1, splAt(x, z, 3)));
      if (hyp(x - VOLC.x, z - VOLC.z) < 17) c = [255, 120, 40];
    }
    const q = (j * 640 + i) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
