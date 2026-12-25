'use strict';
/* LENTERA: Nusantara buildings: saddle roofs, joglo roofs, split gates, bamboo towers, tall lanterns */
const TIMBER = hexLin(0x6a5342), REDWOOD = hexLin(0x71503e), BRICKRED = hexLin(0x785a4a), GILT = hexLin(0x94713f), IJUK = hexLin(0x33291f), RUST = hexLin(0x5a4433), ANDESITE = hexLin(0x716c62), CANE = hexLin(0x8f7a50), GLOW = [1, .50, .15], WALL = hexLin(0xbda272), DYED = hexLin(0x7a2f24), BARKED = hexLin(0x6a5844);

// Tongkonan roof: the ridge runs along x, sags in the middle and rears up at both ends.
function saddleRoof(b, o) {
  const { half, over, depth, ridge, eave, rise, nu = 22, nv = 6 } = o, ridgeY = k => ridge + rise * Math.pow(Math.abs(k), 2.5);
  for (const side of [0, PI]) {
    b.push(aRY(side)).weave(CLOTH.fibre, 21, 5);
    b.surf((u, v) => { const k = u * 2 - 1, a = Math.abs(k); return [k * (half + over * Math.pow(1 - v, 1.15)), lerp(ridgeY(k), eave + .75 * a * a * a, Math.pow(v, .72)), v * depth * (1 - .38 * Math.pow(a, 4))]; }, nu, nv, (u, v) => v > .97 ? IJUK : mixc(IJUK, RUST, .3 + .5 * vnoise(u * 9, v * 4)));
    b.weave().pop();
  }
  if (o.plain) return;
  const reach = half + over, line = Array.from({ length: 17 }, (_, i) => { const k = i / 8 - 1; return [k * reach, ridgeY(k) + .05, 0]; });
  b.col(GILT).tube(line, line.map((_, i) => .10 + .05 * Math.abs(i / 8 - 1)), 6);
  for (const s of [-1, 1]) b.tube([[s * reach, ridgeY(1), 0], [s * (reach + .45), ridgeY(1) + .75, 0], [s * (reach + .35), ridgeY(1) + 1.45, 0]], [.15, .10, .02], 6);
}

// Meru and joglo roofs: storeys of palm fibre, cut thick and square at the eaves, nearly straight from ridge to rim.
function meruRoof(b, y, r, h, sides = 4, top = .16, thick = .26) {
  const A = Math.cos(PI / sides), B = Math.sin(PI / sides), dark = hexLin(0x352c24), lite = hexLin(0x665442);
  const at = (s, v, drop = 0, inset = 1) => { const c = Math.pow(Math.abs(s), 4) * v * v, q = r * inset * lerp(top, 1, Math.pow(v, 1.12)) * (1 - .035 * Math.pow(Math.abs(s), 6)); return [s * q * B, y + h * (1 - v) - .10 * h * Math.sin(v * PI) + r * .035 * c - drop + (v > .98 ? (vnoise(s * 9 + r, y) - .5) * r * .022 : 0), q * A]; };
  for (let k = 0; k < sides; k++) {
    b.push(aRY(k / sides * TAU)); b.col(dark).weave(CLOTH.fibre, 2.2 * r, 1.5 * r); b.surf((u, v) => at(u * 2 - 1, v), 12, 7, (u, v) => mixc(dark, lite, .18 + .62 * vnoise(u * 7 + k * 5 + y, v * 4)), 0);
    b.weave(CLOTH.fibre, 2.2 * r, 1.2); b.surf((u, v) => mix3(at(u * 2 - 1, 1), at(u * 2 - 1, .985, thick * (1 + .10 * Math.sin(u * 40)), .965), v), 24, 1, () => hexLin(0x2a221b), 0); b.weave(CLOTH.wood, 3, 3); b.surf((u, v) => at(u * 2 - 1, .985 * (1 - v), thick, .965), 8, 3, () => hexLin(0x3a2a1f), 0);
    b.weave(CLOTH.culm, 1, 2).col(hexLin(0x5d4a30)); const hip = Array.from({ length: 6 }, (_, i) => { const p = at(1, i / 5); return [p[0], p[1] + .02, p[2]]; }); b.tube(hip, r * .012 + .03, 6); const e = hip[5], q = Math.hypot(e[0], e[2]) || 1, f = [e[0] / q, e[2] / q]; b.weave(CLOTH.wood, 5, 5).col(REDWOOD); b.tube([[e[0] - f[0] * .2, e[1] - .02, e[2] - f[1] * .2], [e[0] + f[0] * r * .05, e[1] + r * .015, e[2] + f[1] * r * .05], [e[0] + f[0] * r * .085, e[1] + r * .075, e[2] + f[1] * r * .085]], [.05 + r * .008, .04 + r * .007, .012], 6); b.weave().pop();
  }
}
const spire = (b, y, s = 1) => { b.col(GILT).push(aT(0, y, 0), aS(s)); b.lathe([[.18, 0], [.30, .22], [.10, .42], [.20, .62], [.06, .8], [0, 1.6]], 8); b.pop(); };
function hungLantern(b, x, y, z, r, h) { b.push(aT(x, y, z)); paperLamp(b, r * .86, h * .92, .8); b.pop(); }
function shutter(b, w, h, x, y, z, side = 0) { b.push(aT(x, y, z), aRY(side)); b.col(TIMBER).box(w + .16, .09, .12, 0, h, 0).box(w + .16, .09, .12, 0, -.09, 0).box(.09, h, .12, -w / 2, 0, 0).box(.09, h, .12, w / 2, 0, 0).box(.05, h, .10, 0, 0, 0); b.weave(CLOTH.louvre, 1, 11).col(GLOW, 1).box(w, h, .05); b.weave().pop(); } // slatted window, lit from inside after dark

function buildArchitecture(mk) {
  /* village house: a tongkonan on stilts, plaited walls in a timber frame under a heavy palm-fibre roof */
  const gable = (b, s) => { b.col([.9, .9, .9]).weave(CLOTH.carved, 1.3); b.face(s > 0 ? [[2.95, 3.3, 2.0], [2.95, 3.3, -2.2], [2.95, 5.4, 0]] : [[-2.95, 3.3, -2.2], [-2.95, 3.3, 2.0], [-2.95, 5.4, 0]]); b.weave(); };
  mk('house', (b, R) => {
    for (const x of [-2.75, -.95, .95, 2.75]) for (const z of [-2, 0, 2]) { b.col(ANDESITE).push(aT(x, -.55, z), aRY(R() * 3)).cyl(.34, .27, .62, 7).pop(); b.col(TIMBER).push(aT(x, 0, z), aRZ(R.r(-.03, .03))).cyl(.15, .14, 1.2, 9).pop(); }
    b.col(TIMBER); for (const z of [-2, 2]) b.box(6.6, .16, .2, 0, .98, z); b.box(7, .12, 5.7, 0, 1.14, .35); b.col(REDWOOD); b.box(7.1, .20, .10, 0, 1.10, 3.22).box(.1, .20, 5.6, 3.52, 1.10, .35).box(.1, .20, 5.6, -3.52, 1.10, .35);
    b.weave(CLOTH.plait, 6.5, 6.5).col(WALL); b.box(5.5, 1.95, 3.8, 0, 1.3, -.2); b.weave(CLOTH.carved, 2.1).col([.9, .9, .9]); b.box(5.56, .47, 3.86, 0, 1.27, -.2); b.weave();
    b.col(TIMBER); for (const x of [-2.8, -.78, .78, 2.8]) b.box(.17, 2.2, .17, x, 1.27, 1.74).box(.17, 2.2, .17, x, 1.27, -2.14); b.box(6.0, .15, .2, 0, 1.74, 1.75).box(6.2, .22, .26, 0, 3.24, 1.78).box(6.2, .22, .26, 0, 3.24, -2.18); for (const s of [-1, 1]) b.box(.18, .15, 3.9, s * 2.8, 1.74, -.2).box(.2, .22, 4.6, s * 2.82, 3.24, -.2);
    b.col(REDWOOD).box(1.34, 1.72, .08, 0, 1.3, 1.78); b.col(TIMBER); for (const x of [-.32, .32]) for (const [y, h] of [[1.42, .5], [2.06, .82]]) b.box(.46, h, .05, x, y, 1.83); b.box(.05, 1.7, .08, 0, 1.31, 1.83).box(1.7, .16, .22, 0, 3.02, 1.82);
    for (const x of [-1.78, 1.78]) shutter(b, .92, .80, x, 2.08, 1.74); for (const s of [-1, 1]) shutter(b, .90, .70, s * 2.79, 2.12, -.25, PI / 2);
    b.col(TIMBER); for (const s of [-1, 1]) { for (const x of [1.05, 3.4]) b.box(.12, .98, .12, s * x, 1.2, 3.05); b.box(2.5, .09, .12, s * 2.2, 2.04, 3.05).box(2.4, .07, .08, s * 2.2, 1.46, 3.05); for (let i = 0; i < 9; i++) b.box(.045, .54, .045, s * (1.28 + i * .235), 1.52, 3.05); }
    b.col(REDWOOD); for (const s of [-1, 1]) b.push(aT(s * .72, .66, 3.88), aRX(.78)).box(.10, 1.9, .20, 0, -.95, 0).pop(); b.col(TIMBER); for (let k = 0; k < 5; k++) b.box(1.42, .07, .30, 0, .05 + k * .235, 4.45 - k * .27);
    b.push(aT(0, 0, 0)); thatchRoof(b, { half: 3.0, over: 2.9, depth: 3.35, ridge: 5.35, rise: 3.1, drop: 2.0, nu: 34, nv: 7, dark: 0x4b3e31, lite: 0x7d684c }); b.pop();
    for (const s of [-1, 1]) { gable(b, s); b.col(TIMBER); b.tube([[s * 4.7, -.6, 0], [s * 4.78, 3.2, 0], [s * 4.88, 6.9, 0]], [.17, .15, .12], 9); b.tube([[s * 2.9, 3.5, 0], [s * 4.82, 4.1, 0]], .075, 6); b.col(DYED).weave(CLOTH.linen, 3, 3); b.push(aT(s * 4.80, 3.9, 0)); b.cyl(.185, .185, .34, 9); b.pop(); b.weave(); }
    b.col(hexLin(0x3a3028)); for (let k = 0; k < 3; k++) { const w = .66 - k * .12, y = 3.66 - k * .30; b.tube([[-w, y + .42, 2.02], [-w * .76, y + .10, 1.98], [0, y, 1.94], [w * .76, y + .10, 1.98], [w, y + .42, 2.02]], [.010, .038, .052, .038, .010], 7); } // buffalo horns over the door
    for (let i = 0; i < 11; i++) { const row = i < 5 ? 0 : i < 9 ? 1 : 2, k = i - [0, 5, 9][row]; b.push(aT(-2.05 + k * .24 + row * .12, .10 + row * .20, 1.1 + R() * .1), aRX(PI / 2)); b.col(BARKED).weave(CLOTH.linen, 3, 3); b.cyl(.11, .10, 1.3 + R() * .2, 8, -.7); b.pop(); } b.weave(); // firewood kept dry under the floor
    hungLantern(b, 1.02, 3.18, 3.0, .24, .55); b.shadeY(-.3, 1.5, .62);
  });
  mk('house_l', b => { b.weave(CLOTH.plait, 6.5, 6.5).col(WALL); b.box(5.6, 1.6, 3.9, 0, 1.7, -.2); b.weave(CLOTH.carved, 2.1).col([.9, .9, .9]); b.box(5.7, .45, 4, 0, 1.27, -.2); b.weave(); b.col(TIMBER).box(7, .16, 5.7, 0, 1.12, .35); for (const x of [-2.75, 0, 2.75]) for (const z of [-2, 2]) b.box(.26, 1.6, .26, x, -.5, z); b.box(6.2, .22, 4.4, 0, 3.24, -.2).box(6.8, .1, .12, 0, 2.04, 3.05); b.col(REDWOOD).box(1.3, 1.7, .08, 0, 1.3, 1.8); b.weave(CLOTH.louvre, 1, 11).col(GLOW, 1); for (const x of [-1.78, 1.78]) b.box(.92, .8, .06, x, 2.08, 1.78); b.weave(); thatchRoof(b, { half: 3.0, over: 2.9, depth: 3.35, ridge: 5.35, rise: 3.1, drop: 2.0, nu: 12, nv: 3, dark: 0x4b3e31, lite: 0x7d684c }); for (const s of [-1, 1]) { gable(b, s); b.col(TIMBER).tube([[s * 4.7, -.6, 0], [s * 4.88, 6.9, 0]], .15, 5); } b.shadeY(-.3, 1.5, .62); });

  const posts = (b, d, y0, y1, w) => { for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { b.col(ANDESITE).box(w * 2, .5, w * 2, x * d, y0, z * d, .8); b.col(REDWOOD).box(w, y1 - y0 - .5, w, x * d, y0 + .5, z * d); b.col(GILT).box(w * 1.35, .14, w * 1.35, x * d, y1 - .2, z * d).box(w * 1.2, .1, w * 1.2, x * d, y0 + 1.1, z * d); } };
  const beams = (b, d, y, w = .22) => { b.col(TIMBER).box(d * 2 + .8, w, w, 0, y, d).box(d * 2 + .8, w, w, 0, y, -d).box(w, w, d * 2 + .8, d, y, 0).box(w, w, d * 2 + .8, -d, y, 0); };
  mk('shrine', b => {
    b.col(ANDESITE).cyl(5, 4.6, .9, 16, -.5).cyl(4, 3.7, .4, 16, .4); b.col(GILT); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.push(aT(Math.sin(a) * 4.15, .4, Math.cos(a) * 4.15)).box(.3, .16, .3).pop(); }
    posts(b, 2.05, .8, 4.3, .34); beams(b, 2.05, 4.25);
    meruRoof(b, 4.55, 4.7, 1.75, 4, .30, .34); b.col(REDWOOD).box(1.75, 1.1, 1.75, 0, 5.8, 0); meruRoof(b, 6.75, 3.5, 1.4, 4, .30, .28); b.col(REDWOOD).box(1.25, .9, 1.25, 0, 7.8, 0); meruRoof(b, 8.6, 2.55, 1.15, 4, .28, .24); b.col(REDWOOD).box(.85, .7, .85, 0, 9.5, 0); meruRoof(b, 10.1, 1.75, 1.35, 4, .10, .2); spire(b, 11.35, .8);
    b.col(ANDESITE).lathe([[.85, .8], [.7, 1], [.42, 1.25], [.4, 1.6], [.75, 1.9], [.95, 2.15], [.8, 2.15], [.5, 2.0], [0, 1.98]], 12); b.col(GILT).push(aT(0, 2.12, 0)); b.lathe([[.95, 0], [.99, .06], [.95, .12]], 14); b.pop(); b.shadeY(-.4, 1.2, .7);
  });
  mk('temple', b => {
    b.col(ANDESITE).cyl(9, 8.4, 2.5, 6, -2).cyl(7.6, 7.2, .5, 6, .5).cyl(6.4, 6, .5, 6, 1); b.col(GILT).cyl(6.1, 6.05, .06, 6, 1.46);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12; b.push(aT(Math.sin(a) * 4.9, 1.5, Math.cos(a) * 4.9), aRY(a)); b.col(BRICKRED).box(1.1, .8, 1.1, 0, 0, 0, .8); b.col(REDWOOD).cyl(.34, .3, 8.2, 8, .8); b.col(GILT).box(.9, .25, .9, 0, 8.8, 0).cyl(.42, .42, .15, 8, 3).cyl(.42, .42, .15, 8, 6.5); b.pop(); }
    [[9.9, 9.0, 3.2, .30], [13.6, 7.2, 2.5, .30], [16.6, 5.7, 2.1, .30], [19.1, 4.4, 1.8, .28], [21.3, 3.2, 2.4, .08]].forEach(([y, r, h, k], i) => { meruRoof(b, y, r, h, 6, k, .30 + r * .045); if (i < 4) b.col(REDWOOD).cyl(r * .27, r * .26, h * .75, 6, y + h * .72); }); spire(b, 23.5, 2.1);
    b.col(TIMBER).cyl(.12, .12, 2, 6, 9.2); b.col(ANDESITE).cyl(1.5, 1.1, 1.2, 8, 1.5); b.shadeY(-1.5, 1.5, .7);
  });
  mk('hearth', b => { b.col(ANDESITE).cyl(3, 2.7, .6, 12, -.25); b.col(BRICKRED).cyl(1.3, 1.05, .7, 8, .35); b.col(ANDESITE).lathe([[.6, 1.05], [.4, 1.3], [.5, 1.6], [1.05, 1.95], [1.1, 2.1], [.9, 2.1], [0, 1.9]], 10); posts(b, 1.15, .35, 4.6, .2); beams(b, 1.15, 4.5, .16); meruRoof(b, 4.75, 2.85, 1.25, 4, .30, .24); b.col(REDWOOD).box(1.05, .7, 1.05, 0, 5.75, 0); meruRoof(b, 6.35, 2.0, 1.45, 4, .10, .2); spire(b, 7.7, .75); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) hungLantern(b, x * 1.62, 4.35, z * 1.62, .2, .5); });
  mk('bale', b => { b.col(ANDESITE).box(5.2, .8, 4.2, 0, -.4, 0, .95); b.col(TIMBER).box(4.6, .14, 3.6, 0, .4, 0); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { b.col(REDWOOD).box(.2, 2.8, .2, x * 2, .5, z * 1.5); b.col(GILT).box(.28, .12, .28, x * 2, 3.1, z * 1.5); } b.push(aS(1.12, 1, .92)); meruRoof(b, 3.3, 4.0, 2.2, 4, .26, .30); b.pop(); b.col(REDWOOD).box(1.5, .16, .22, 0, 5.40, 0); b.col(hexLin(0x6b3a2a)).weave(CLOTH.parang, 2.4).box(1.3, .16, 2, -.9, .54, 0).weave(); b.col(GILT).box(1.1, .2, .5, -.9, .6, -.7); hungLantern(b, 0, 3.1, 0, .34, .8); });

  /* candi bentar: one half of a split gate, flat on its inner face */
  mk('gate', b => {
    let y = 0; const steps = [[2.7, 1.2, 2.0], [2.3, .4, 1.65], [2.0, 2.2, 1.4], [2.35, .35, 1.7], [1.8, 1.5, 1.2], [2.1, .32, 1.45], [1.45, 1.2, .95], [1.7, .28, 1.15], [1.05, .95, .7], [1.25, .24, .88], [.65, .85, .46], [.8, .2, .6]];
    steps.forEach(([w, h, d], i) => { const cap = i % 2; b.col(cap ? ANDESITE : BRICKRED).box(w, h, d, -1.1 + w / 2, y, 0, cap ? 1.06 : .97, cap ? 1.06 : .97).weave();
      if (cap) { const x = -1.1 + w; b.col(ANDESITE).push(aT(x + .02, y + h - .02, 0), aRZ(-.20)).box(.24, .52, d * .5, 0, 0, 0, .12, .5).pop(); for (const s of [-1, 1]) b.col(ANDESITE).push(aT(x - .2, y + h, s * (d / 2 - .1)), aRX(s * .25)).box(.26, .62, .2, 0, 0, 0, .1).pop(); } y += h; });
    spire(b, y, 1); b.col([.9, .9, .9]).weave(CLOTH.carved, 1.1).box(1.1, 1.5, .1, -.1, 1.9, .72).box(1.1, 1.5, .1, -.1, 1.9, -.72).weave();
    for (const s of [-1, 1]) { hungLantern(b, -.75, 5.0, s * 1.02, .22, .5); } b.shadeY(-.3, 1.8, .6);
  });
  /* gapura over the head of the pier */
  mk('portal', b => {
    for (const s of [-1, 1]) { b.push(aT(s * 3.7, 0, 0)); b.col(ANDESITE).box(2.1, 1.1, 2.1, 0, -.5, 0, .92); b.col(BRICKRED).weave(CLOTH.brick, 1.6, 3.4).box(1.6, 5.4, 1.6, 0, .6, 0, .92).weave(); b.col(ANDESITE).box(1.95, .3, 1.95, 0, 2.2, 0).box(1.9, .3, 1.9, 0, 5.2, 0); b.col([.9, .9, .9]).weave(CLOTH.carved, 1).box(1.05, 2.0, 1.72, 0, 2.8, 0).weave(); b.col(GILT).tube([[s * .8, 5.5, 0], [s * 1.5, 5.7, 0], [s * 1.9, 6.4, 0], [s * 1.4, 7.1, 0]], [.2, .18, .13, .02], 7); hungLantern(b, -s * 1.15, 5.2, 0, .3, .75); b.pop(); }
    b.col(TIMBER).box(9.4, .45, .7, 0, 6.0, 0).box(8.2, .3, .5, 0, 6.9, 0); b.col([.9, .9, .9]).weave(CLOTH.carved, 1.7).box(5.6, .55, .4, 0, 6.4, 0).weave();
    b.push(aT(0, 7.1, 0)); saddleRoof(b, { half: 3.6, over: 2.9, depth: 2.3, ridge: 2.1, eave: 0, rise: 3.1 }); b.pop(); spire(b, 9.2, 1.1); hungLantern(b, 0, 6.0, 0, .75, 1.7);
  });
  /* bamboo stage with a lit shadow-play screen */
  mk('panggung', b => {
    b.col(CANE); for (const x of [-3.6, -1.2, 1.2, 3.6]) for (const z of [-1.8, 1.8]) b.push(aT(x, -.6, z)).cyl(.13, .12, 2.0, 7).pop(); for (let i = 0; i < 21; i++) b.push(aT(-3.9 + i * .39, 1.4, -2.2), aRX(PI / 2)).col(mixc(CANE, TIMBER, (i % 3) * .22)).cyl(.17, .17, 4.4, 6).pop();
    b.col(CANE); for (const s of [-1, 1]) { b.tube([[s * 3.6, 1.4, -1.6], [s * 3.7, 4.2, -1.6], [s * 4.1, 6.4, -1.5], [s * 5.0, 7.7, -1.2]], [.15, .13, .10, .03], 7); b.tube([[s * 3.6, 1.4, 1.8], [s * 3.6, 4.6, 1.8]], .11, 6); b.tube([[s * 3.2, .1, 1.95], [s * 1.6, 1.3, 1.95]], .07, 5); } b.tube([[-3.8, 4.7, -1.6], [3.8, 4.7, -1.6]], .12, 6); b.tube([[-3.8, 1.75, -1.6], [3.8, 1.75, -1.6]], .12, 6);
    b.col([1, .60, .24], .62).box(6.6, 2.75, .05, 0, 1.9, -1.62); b.col([.30, .03, .02]).weave(CLOTH.tumpal, 1.6, 1.8).box(7.2, .5, .1, 0, 1.4, -1.5).box(7.2, .5, .1, 0, 4.45, -1.5).weave();
    b.push(aT(0, 1.95, -1.5), aS(.30)); cutLeather(b, KAYON, .12); b.pop(); b.push(aT(-1.95, 2.95, -1.5), aS(1.75)); cutLeather(b, OGRE, .03); b.pop(); b.push(aT(1.95, 3.15, -1.5), aRY(PI), aS(1.35)); cutLeather(b, KNIGHT, .03); b.pop();
    b.push(aT(0, 0, -.2)); saddleRoof(b, { half: 3.4, over: 2.2, depth: 2.5, ridge: 6.1, eave: 4.9, rise: 2.5, nu: 14 }); b.pop(); b.col(CANE); for (let k = 0; k < 4; k++) b.box(1.5, .12, .34, 2.4, .15 + k * .33, 3.4 - k * .36); hungLantern(b, -2.9, 4.7, 1.9, .3, .7); hungLantern(b, 2.9, 4.7, 1.9, .3, .7);
  });
  /* bamboo lookout on the beach */
  mk('menara', b => {
    const leg = (x, z) => t => [x * lerp(1.9, 1.05, t), t * 10 - .5, z * lerp(1.9, 1.05, t)], L = [leg(1, 1), leg(1, -1), leg(-1, -1), leg(-1, 1)]; b.col(CANE);
    for (const f of L) b.tube([f(0), f(.5), f(1)], [.16, .14, .12], 7); for (let k = 0; k < 4; k++) { const a = L[k], c = L[(k + 1) % 4]; for (let q = 0; q < 3; q++) { b.tube([a(q * .28 + .06), c(q * .28 + .34)], .07, 5); b.tube([c(q * .28 + .06), a(q * .28 + .34)], .07, 5); } b.tube([a(.62), c(.62)], .1, 5); }
    b.col(TIMBER).box(4.2, .22, 4.2, 0, 6.9, 0); b.col(hexLin(0x33475c)).weave(CLOTH.kawung, 2.2); for (const s of [-1, 1]) b.box(3.9, .8, .07, 0, 7.15, s * 1.95).box(.07, .8, 3.9, s * 1.95, 7.15, 0); b.weave(); meruRoof(b, 9.5, 3.6, 2.3, 4, .10, .28); spire(b, 11.7, .8); hungLantern(b, 0, 9.3, 0, .5, 1.15); for (const s of [-1, 1]) hungLantern(b, s * 2.35, 9.2, s * 2.35, .26, .6);
  });
  /* tall lantern mast */
  mk('talllamp', b => {
    b.col(ANDESITE).box(1.1, .6, 1.1, 0, -.15, 0, .75); b.col(REDWOOD).cyl(.19, .11, 9.6, 8, .4); b.col(DYED).weave(CLOTH.linen, 3, 3); b.cyl(.205, .20, .42, 9, 1.5); b.weave();
    for (const s of [1]) { b.col(TIMBER).tube([[0, 7.4, 0], [s * .7, 8.3, 0], [s * 1.5, 8.5, 0], [s * 1.85, 8.0, 0]], [.09, .08, .06, .04], 6); hungLantern(b, s * 1.8, 8.0, 0, .46, 1.05); } 
  });
  mk('pole', b => { b.col(REDWOOD).cyl(.13, .09, 5.0, 7); b.col(GILT).cyl(.17, .17, .12, 7, 4.0).cyl(.17, .17, .1, 7, 1.2); spire(b, 5, .42); b.col(ANDESITE).cyl(.34, .26, .4, 7, -.05); });
  mk('flag', b => { b.col([1, 1, 1]).weave(CLOTH.parang, 1.6, 3.4); b.surf((u, v) => [v * .8 + Math.sin(u * 5) * .04, -u * 2.2 * (1 - .25 * v), .1, .12 * v + u * .12], 8, 3); b.weave(); });
  mk('flagpole', b => { b.col(CANE).tube([[0, 0, 0], [0, 4.5, 0], [.15, 7.2, 0], [.75, 8.8, 0]], [.09, .07, .05, .015], 6); b.col([1, 1, 1]).weave(CLOTH.mendung, 7, 1.6); b.surf((u, v) => [.06 + v * (1.35 - u * .55) + (u < .12 ? (.12 - u) * 1.2 : 0), 7.7 - u * 6.0, 0, .22 * v + .02], 14, 4, (u, v) => v > .9 || v < .1 ? GILT : [1, 1, 1]); b.weave(); });
  mk('sail', b => { // crab-claw sail dyed with storm clouds
    const at = (u, v) => { const w = Math.pow(Math.sin(PI * clamp(u * .86 + .14, 0, 1)), .7); return [Math.sin(v * PI) * .6 * (1 - u * .4), .9 + u * 5.0 + v * .9 * w - .4 * v, .15 - v * 3.2 * w, .02 * v]; };
    b.col(hexLin(0x7c3528)).weave(CLOTH.mendung, 6.0, 4.0); b.surf(at, 14, 8, (u, v) => v > .93 || u < .05 ? GILT : hexLin(0x7c3528)); b.weave(); b.col(CANE); b.tube(Array.from({ length: 8 }, (_, i) => at(i / 7, 1)), .05, 5); b.tube([[0, .9, .15], [0, 6.1, .15]], .05, 5);
  });
  for (const [name, cloth] of [['stall', 0x8c4a36], ['stall2', 0x3f5470]]) mk(name, (b, R) => { // market stall: bamboo frame, sagging cloth awning, produce in plaited trays
    b.col(CANE); for (const [x, z] of [[-1.6, -.8], [1.6, -.8], [-1.6, .8], [1.6, .8]]) b.tube([[x, -.1, z], [x * 1.01, 1.4, z], [x * .99, z > 0 ? 2.45 : 3, z * 1.03]], [.06, .055, .05], 8); b.tube([[-1.8, 2.42, .82], [1.8, 2.40, .82]], .045, 6); b.tube([[-1.8, 2.96, -.82], [1.8, 2.98, -.82]], .045, 6); b.tube([[-1.7, .52, .92], [1.7, .52, .92]], .04, 6);
    b.weave(CLOTH.plait, 6, 6).col(WALL); b.box(3.3, .78, .06, 0, .06, .88); b.weave(); b.col(TIMBER); for (let i = 0; i < 5; i++) b.box(3.5, .05, .20, 0, .88 + (i % 2) * .006, .02 + i * .225);
    const dyed = hexLin(cloth), pale = hexLin(0xc4b590); b.col(dyed).weave(CLOTH.linen, 4, 4); const top = (u, v) => [(u - .5) * 4.2, 3.10 - v * .72 - Math.sin(v * PI) * .16 + Math.pow(Math.abs(u - .5) * 2, 3) * .22 - .05 * Math.sin(u * PI * 4) * v, -1.05 + v * 2.5, v * .02]; b.surf(top, 16, 6, (u, v) => (u * 7 | 0) % 2 ? pale : dyed); b.surf((u, v) => { const p = top(u, 1); return [p[0], p[1] - v * (.24 + .05 * Math.sin(u * PI * 14)), p[2] + .01, v * .05]; }, 28, 2, (u) => (u * 7 | 0) % 2 ? pale : dyed); b.weave();
    const kinds = [[0x8a5a2e, .10, 1.1, 5], [0x6c7a38, .07, 1.5, 8], [0xa8742c, .085, 1, 7], [0x7c3324, .06, 1.2, 10]]; kinds.forEach(([c, r, tall, n], k) => { const x = -1.22 + k * .82, z = .46 + (k % 2) * .06; b.push(aT(x, .93, z)); b.weave(CLOTH.plait, 24, 8).col(hexLin(0x9c7c46)); b.lathe([[0, 0], [.22, 0], [.31, .13]], 18); b.lathe([[.30, .13], [.20, .06], [0, .05]], 18); b.weave(CLOTH.linen, 3, 3).col(hexLin(c)); for (let i = 0; i < n; i++) { const a = i * 2.4, q = .21 * Math.sqrt(i / n); b.push(aT(Math.sin(a) * q, .10 + r * .7 + (.2 - q) * .3, Math.cos(a) * q), aRZ(R.r(-.5, .5)), aRX(R.r(-.5, .5))); b.ball(r, 10, 1, tall, 1); b.pop(); } b.weave(); b.pop(); });
    hungLantern(b, -1.45, 2.36, 1.0, .2, .46); });

  /* the lantern that hangs in the sky in place of a moon (unit height, scaled up when drawn) */
  /* the Sky Lantern: a dark frame plus four paper tiers that light separately */
  const skyRadius = t => Math.pow(Math.sin(PI * (t * .84 + .08)), .62) * .60;
  for (let tier = 0; tier < 4; tier++) mk('moontier' + tier, b => {
    const p = []; for (let k = 0; k <= 8; k++) { const t = (tier + k / 8) / 4; p.push([skyRadius(t) * (k % 2 ? 1.018 : 1), t - .5]); }
    b.weave(CLOTH.mendung, 9, 1.5).col([.95, .30, .045], 1); b.lathe(p, 48); b.weave();
  });
  mk('moonframe', b => {
    const dark = [.055, .022, .014], r0 = skyRadius(0), r1 = skyRadius(1); b.col(dark, .02).cyl(r0 * 1.02, r0 * .92, .045, 32, -.54).cyl(r1 * 1.02, r1 * .86, .05, 32, .49).cyl(r1 * .40, r1 * .14, .10, 20, .54);
    for (const t of [.25, .5, .75]) { const r = skyRadius(t) * 1.012; b.col([.60, .25, .08], .25).cyl(r, r, .009, 48, t - .5045); }
    b.col(dark, .02).push(aT(0, -.60, 0)).ball(.035, 10).pop(); b.col([.34, .06, .03], .2).tube([[0, -.62, 0], [0, -.72, 0], [0, -.98, 0]], [.020, .034, .052], 8);
  });
}
