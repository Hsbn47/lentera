'use strict';
/* LENTERA: island shape, regions, biome masks and ground height */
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

