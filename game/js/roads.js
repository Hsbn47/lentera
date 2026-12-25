'use strict';
/* LENTERA: carving roads, paddies and biome paint into the terrain */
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

