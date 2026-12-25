'use strict';
/* LENTERA: Nusantara buildings: saddle roofs, joglo roofs, split gates, bamboo towers, tall lanterns */
const TIMBER = hexLin(0x3a2016), REDWOOD = hexLin(0x74301a), BRICKRED = hexLin(0x94583a), GILT = hexLin(0xe39a26), IJUK = hexLin(0x33251f), RUST = hexLin(0x7c3018), ANDESITE = hexLin(0x625c62), CANE = hexLin(0xb58a3e), GLOW = [1, .50, .15];

// Tongkonan roof: the ridge runs along x, sags in the middle and rears up at both ends.
function saddleRoof(b, o) {
  const { half, over, depth, ridge, eave, rise, nu = 22, nv = 6 } = o, ridgeY = k => ridge + rise * Math.pow(Math.abs(k), 2.5);
  for (const side of [0, PI]) {
    b.push(aRY(side)).weave(CLOTH.thatch, 26, 9);
    b.surf((u, v) => { const k = u * 2 - 1, a = Math.abs(k); return [k * (half + over * Math.pow(1 - v, 1.15)), lerp(ridgeY(k), eave + .75 * a * a * a, Math.pow(v, .72)), v * depth * (1 - .38 * Math.pow(a, 4))]; }, nu, nv, (u, v) => v > .97 ? GILT : Math.abs(u - .5) > .47 ? RUST : mixc(IJUK, RUST, v * v * .75));
    b.weave().pop();
  }
  if (o.plain) return;
  const reach = half + over, line = Array.from({ length: 17 }, (_, i) => { const k = i / 8 - 1; return [k * reach, ridgeY(k) + .05, 0]; });
  b.col(GILT).tube(line, line.map((_, i) => .10 + .05 * Math.abs(i / 8 - 1)), 6);
  for (const s of [-1, 1]) b.tube([[s * reach, ridgeY(1), 0], [s * (reach + .45), ridgeY(1) + .75, 0], [s * (reach + .35), ridgeY(1) + 1.45, 0]], [.15, .10, .02], 6);
}

// Joglo and meru roofs: steep in the middle, flaring to eaves whose corners curl upward.
function curledRoof(b, y, r, h, curl, sides = 4, c1 = IJUK, c2 = RUST, top = .16) {
  const A = Math.cos(PI / sides), B = Math.sin(PI / sides), at = (s, v) => { const c = Math.pow(Math.abs(s), 3) * v * v, q = r * lerp(top, 1, Math.pow(v, 1.45)) * (1 + .13 * c); return [s * q * B, y + h * Math.pow(1 - v, 1.75) + curl * c, q * A]; };
  for (let k = 0; k < sides; k++) {
    b.push(aRY(k / sides * TAU)).weave(CLOTH.thatch, 10, 6); b.surf((u, v) => at(u * 2 - 1, v), 10, 6, (u, v) => v > .97 ? GILT : mixc(c1, c2, v * v * .8)); b.weave();
    const hip = Array.from({ length: 7 }, (_, i) => { const p = at(1, i / 6); return [p[0], p[1] + .05, p[2]]; }), e = hip[6], q = Math.hypot(e[0], e[2]) || 1; hip.push([e[0] + e[0] / q * r * .07, e[1] + r * .10, e[2] + e[2] / q * r * .07], [e[0] + e[0] / q * r * .06, e[1] + r * .19, e[2] + e[2] / q * r * .06]);
    b.col(GILT).tube(hip, hip.map((_, i) => i === 8 ? .015 : .035 + r * .012), 5); b.pop();
  }
}
const spire = (b, y, s = 1) => { b.col(GILT).push(aT(0, y, 0), aS(s)); b.lathe([[.18, 0], [.30, .22], [.10, .42], [.20, .62], [.06, .8], [0, 1.6]], 8); b.pop(); };
const lanternRibs = (r, h, n) => { const p = []; for (let k = 0; k <= n; k++) { const t = k / n; p.push([Math.pow(Math.sin(PI * (t * .8 + .1)), .7) * r, t * h]); if (k < n) p.push([Math.pow(Math.sin(PI * ((t + .5 / n) * .8 + .1)), .7) * r * 1.045, (t + .5 / n) * h]); } return p; };
function hungLantern(b, x, y, z, r, h) { b.push(aT(x, y - h, z)); b.col(GLOW, 1.15).lathe(lanternRibs(r, h, 5), 10); b.col(TIMBER).cyl(r * .55, r * .55, h * .09, 8, -h * .06).cyl(r * .6, r * .4, h * .12, 8, h * .96); b.s = .08; b.col(0xb02c18).box(r * .2, h * .5, r * .2, 0, -h * .55, 0); b.s = 0; b.pop(); }

function buildArchitecture(mk) {
  /* village house: a tongkonan on stilts */
  mk('house', b => {
    b.col(TIMBER); for (const x of [-2.8, -.95, .95, 2.8]) for (const z of [-2, 0, 2]) b.push(aT(x, -.6, z)).cyl(.17, .15, 2.1, 7).pop();
    b.col(ANDESITE); for (const x of [-2.8, 2.8]) for (const z of [-2, 2]) b.box(.6, .3, .6, x, -.1, z, .8);
    b.col(TIMBER).box(7, .22, 5.6, 0, 1.1, .3).box(5.7, .2, 4.2, 0, 3.35, -.2);
    b.col([.8, .8, .8]).weave(CLOTH.carved, 1.42).box(5.6, 2.1, 3.9, 0, 1.3, -.2).weave();
    b.col(TIMBER); for (const x of [-2.8, -.72, .72, 2.8]) b.box(.2, 2.2, .2, x, 1.3, 1.78).box(.2, 2.2, .2, x, 1.3, -2.18); b.box(5.9, .2, .24, 0, 1.3, 1.78).box(5.9, .2, .24, 0, 3.2, 1.78);
    b.col(TIMBER).box(1.2, 1.8, .14, 0, 1.32, 1.8); b.col(GLOW, 1.1).box(.86, 1.5, .1, 0, 1.4, 1.86); b.col(TIMBER).box(.07, 1.5, .14, 0, 1.4, 1.87).box(.86, .07, .14, 0, 2.1, 1.87);
    for (const x of [-1.76, 1.76]) { b.col(TIMBER).box(1.1, .95, .1, x, 1.95, 1.8); b.col(GLOW, 1).box(.86, .74, .1, x, 2.05, 1.84); b.col(TIMBER).box(.07, .8, .12, x, 2.02, 1.86).box(.9, .07, .12, x, 2.4, 1.86); }
    b.col(GLOW, 1).box(.06, .7, .9, 2.83, 2.05, -.3).box(.06, .7, .9, -2.83, 2.05, -.3);
    b.col(REDWOOD); for (const x of [-3.35, -1.1, 1.1, 3.35]) b.box(.13, .85, .13, x, 1.32, 2.95); b.box(2.35, .1, .14, -2.2, 2.05, 2.95).box(2.35, .1, .14, 2.2, 2.05, 2.95); b.col(TIMBER); for (let k = 0; k < 4; k++) b.box(1.5, .14, .36, 0, .1 + k * .27, 4.35 - k * .34);
    saddleRoof(b, { half: 2.9, over: 3.1, depth: 3.5, ridge: 5.25, eave: 3.0, rise: 3.7 });
    for (const s of [-1, 1]) { // painted gables and the tall posts that carry the prows
      b.col([.9, .9, .9]).weave(CLOTH.carved, 1.5); b.face(s > 0 ? [[2.95, 3.3, 2.0], [2.95, 3.3, -2.2], [2.95, 5.7, 0]] : [[-2.95, 3.3, -2.2], [-2.95, 3.3, 2.0], [-2.95, 5.7, 0]]); b.weave();
      b.col(REDWOOD).push(aT(s * 5.0, -.5, 0), aRZ(-s * .03)).cyl(.17, .13, 7.7, 7).pop(); b.col(GILT); for (const y of [2.2, 3.4, 4.6]) b.push(aT(s * (5.0 + y * .03), y, 0)).cyl(.2, .2, .12, 7).pop(); b.col(TIMBER).box(2.1, .14, .14, s * 3.95, 3.7, 0);
    }
    b.col(GILT); for (let k = 0; k < 3; k++) { const w = .75 - k * .13, y = 3.55 - k * .4; b.tube([[-w, y + .5, 2.25], [-w * .72, y + .1, 2.2], [0, y, 2.15], [w * .72, y + .1, 2.2], [w, y + .5, 2.25]], [.015, .05, .07, .05, .015], 6); } // buffalo horns over the door
    hungLantern(b, -1.35, 3.0, 2.95, .24, .55); hungLantern(b, 1.35, 3.0, 2.95, .24, .55); b.shadeY(-.2, 1.6, .55);
  });
  mk('house_l', b => { b.col(hexLin(0x4a2015)).box(5.6, 2.3, 4, 0, 1.1, -.2); b.col(TIMBER).box(5, 1.3, 3.4, 0, -.2, 0); b.col(GLOW, 1); for (const x of [-1.76, 0, 1.76]) b.box(.86, .8, .06, x, 2.0, 1.85); saddleRoof(b, { half: 2.9, over: 3.1, depth: 3.5, ridge: 5.25, eave: 3.0, rise: 3.7, nu: 12, nv: 2, plain: 1 }); for (const s of [-1, 1]) { b.col(REDWOOD).box(.3, 7.4, .3, s * 5, -.5, 0); b.face(s > 0 ? [[2.95, 3.3, 2], [2.95, 3.3, -2.2], [2.95, 5.7, 0]] : [[-2.95, 3.3, -2.2], [-2.95, 3.3, 2], [-2.95, 5.7, 0]], REDWOOD, 1); } });

  const posts = (b, d, y0, y1, w) => { for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { b.col(ANDESITE).box(w * 2, .5, w * 2, x * d, y0, z * d, .8); b.col(REDWOOD).box(w, y1 - y0 - .5, w, x * d, y0 + .5, z * d); b.col(GILT).box(w * 1.35, .14, w * 1.35, x * d, y1 - .2, z * d).box(w * 1.2, .1, w * 1.2, x * d, y0 + 1.1, z * d); } };
  const beams = (b, d, y, w = .22) => { b.col(TIMBER).box(d * 2 + .8, w, w, 0, y, d).box(d * 2 + .8, w, w, 0, y, -d).box(w, w, d * 2 + .8, d, y, 0).box(w, w, d * 2 + .8, -d, y, 0); };
  mk('shrine', b => {
    b.col(ANDESITE).cyl(5, 4.6, .9, 16, -.5).cyl(4, 3.7, .4, 16, .4); b.col(GILT); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.push(aT(Math.sin(a) * 4.15, .4, Math.cos(a) * 4.15)).box(.3, .16, .3).pop(); }
    posts(b, 2.05, .8, 4.3, .34); beams(b, 2.05, 4.25);
    curledRoof(b, 4.4, 4.9, 2.3, 1.3); b.col(REDWOOD).box(1.7, .9, 1.7, 0, 6.2, 0); curledRoof(b, 6.9, 3.5, 2.0, 1.05); b.col(REDWOOD).box(1.2, .8, 1.2, 0, 8.4, 0); curledRoof(b, 9.0, 2.4, 2.3, .8); spire(b, 11.2, 1.1);
    b.col(ANDESITE).lathe([[.85, .8], [.7, 1], [.42, 1.25], [.4, 1.6], [.75, 1.9], [.95, 2.15], [.8, 2.15], [.5, 2.0], [0, 1.98]], 12); b.col(GILT).push(aT(0, 2.12, 0)); b.lathe([[.95, 0], [.99, .06], [.95, .12]], 14); b.pop(); b.shadeY(-.4, 1.2, .7);
  });
  mk('temple', b => {
    b.col(ANDESITE).cyl(9, 8.4, 2.5, 6, -2).cyl(7.6, 7.2, .5, 6, .5).cyl(6.4, 6, .5, 6, 1); b.col(GILT).cyl(6.1, 6.05, .06, 6, 1.46);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12; b.push(aT(Math.sin(a) * 4.9, 1.5, Math.cos(a) * 4.9), aRY(a)); b.col(BRICKRED).box(1.1, .8, 1.1, 0, 0, 0, .8); b.col(REDWOOD).cyl(.34, .3, 8.2, 8, .8); b.col(GILT).box(.9, .25, .9, 0, 8.8, 0).cyl(.42, .42, .15, 8, 3).cyl(.42, .42, .15, 8, 6.5); b.pop(); }
    curledRoof(b, 10.6, 9.4, 3.8, 2.4, 6); b.col(REDWOOD).cyl(2.4, 2.4, 1.4, 6, 13.6); curledRoof(b, 14.8, 6.6, 3.2, 1.9, 6); b.col(REDWOOD).cyl(1.6, 1.6, 1.4, 6, 17.2); curledRoof(b, 18.4, 4.4, 4.2, 1.5, 6); spire(b, 22.4, 2.6);
    b.col(TIMBER).cyl(.12, .12, 2, 6, 9.2); b.col(ANDESITE).cyl(1.5, 1.1, 1.2, 8, 1.5); b.shadeY(-1.5, 1.5, .7);
  });
  mk('hearth', b => { b.col(ANDESITE).cyl(3, 2.7, .6, 12, -.25); b.col(BRICKRED).cyl(1.3, 1.05, .7, 8, .35); b.col(ANDESITE).lathe([[.6, 1.05], [.4, 1.3], [.5, 1.6], [1.05, 1.95], [1.1, 2.1], [.9, 2.1], [0, 1.9]], 10); posts(b, 1.15, .35, 4.6, .2); beams(b, 1.15, 4.5, .16); curledRoof(b, 4.65, 2.9, 1.7, .9); b.col(REDWOOD).box(.9, .6, .9, 0, 6.0, 0); curledRoof(b, 6.45, 2.0, 1.9, .75); spire(b, 8.3, .9); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) hungLantern(b, x * 1.62, 4.35, z * 1.62, .2, .5); });
  mk('bale', b => { b.col(ANDESITE).box(5.2, .8, 4.2, 0, -.4, 0, .95); b.col(TIMBER).box(4.6, .14, 3.6, 0, .4, 0); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { b.col(REDWOOD).box(.2, 2.8, .2, x * 2, .5, z * 1.5); b.col(GILT).box(.28, .12, .28, x * 2, 3.1, z * 1.5); } b.push(aS(1.12, 1, .92)); curledRoof(b, 3.1, 4.0, 2.7, 1.1, 4, IJUK, RUST, .3); b.pop(); b.col(GILT).box(1.9, .16, .16, 0, 5.75, 0); spire(b, 5.7, .7); b.col([.42, .06, .03]).weave(CLOTH.parang, 2.4).box(1.3, .16, 2, -.9, .54, 0).weave(); b.col(GILT).box(1.1, .2, .5, -.9, .6, -.7); hungLantern(b, 0, 3.1, 0, .34, .8); });

  /* candi bentar: one half of a split gate, flat on its inner face */
  mk('gate', b => {
    let y = 0; const steps = [[2.7, 1.2, 2.0], [2.3, .4, 1.65], [2.0, 2.2, 1.4], [2.35, .35, 1.7], [1.8, 1.5, 1.2], [2.1, .32, 1.45], [1.45, 1.2, .95], [1.7, .28, 1.15], [1.05, .95, .7], [1.25, .24, .88], [.65, .85, .46], [.8, .2, .6]];
    steps.forEach(([w, h, d], i) => { const cap = i % 2; b.col(cap ? ANDESITE : BRICKRED).weave(cap ? 0 : CLOTH.brick, 1.6, 3.4).box(w, h, d, -1.1 + w / 2, y, 0, cap ? 1.06 : .97, cap ? 1.06 : .97).weave();
      if (cap) { const x = -1.1 + w; b.col(GILT).tube([[x - .1, y + h, 0], [x + .28, y + h + .12, 0], [x + .46, y + h + .5, 0], [x + .22, y + h + .82, 0]], [.13, .12, .09, .01], 6); for (const s of [-1, 1]) b.col(ANDESITE).push(aT(x - .2, y + h, s * (d / 2 - .1)), aRX(s * .25)).box(.26, .62, .2, 0, 0, 0, .1).pop(); } y += h; });
    spire(b, y, 1); b.col([.9, .9, .9]).weave(CLOTH.carved, 1.1).box(1.1, 1.5, .1, -.1, 1.9, .72).box(1.1, 1.5, .1, -.1, 1.9, -.72).weave();
    for (const s of [-1, 1]) { b.col(GLOW, 1.2).box(.42, .5, .1, -.2, .35, s * .98); b.col(GILT).box(.56, .08, .16, -.2, .86, s * .98); hungLantern(b, -.75, 5.0, s * 1.02, .22, .5); } b.shadeY(-.3, 1.8, .6);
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
    b.col(TIMBER).box(4.2, .22, 4.2, 0, 6.9, 0); b.col([.05, .05, .22]).weave(CLOTH.kawung, 2.2); for (const s of [-1, 1]) b.box(3.9, .8, .07, 0, 7.15, s * 1.95).box(.07, .8, 3.9, s * 1.95, 7.15, 0); b.weave(); curledRoof(b, 9.4, 3.7, 2.6, 1.3); spire(b, 11.9, 1); hungLantern(b, 0, 9.3, 0, .5, 1.15); for (const s of [-1, 1]) hungLantern(b, s * 2.35, 9.2, s * 2.35, .26, .6);
  });
  /* tall lantern mast */
  mk('talllamp', b => {
    b.col(ANDESITE).box(1.1, .6, 1.1, 0, -.15, 0, .75); b.col(REDWOOD).cyl(.19, .11, 9.6, 8, .4); b.col(GILT); for (const y of [1.6, 4.2, 6.8]) b.cyl(.22, .22, .14, 8, y); spire(b, 10, .8);
    for (const s of [-1, 1]) { b.col(TIMBER).tube([[0, 7.4, 0], [s * .7, 8.3, 0], [s * 1.5, 8.5, 0], [s * 1.85, 8.0, 0]], [.09, .08, .06, .04], 6); hungLantern(b, s * 1.8, 8.0, 0, .46, 1.05); } b.col([.36, .05, .02]).weave(CLOTH.mendung, 2.2, 5); b.surf((u, v) => [-.36 + v * .72, 6.6 - u * 3.8, .24, u * .10], 8, 2); b.weave();
  });
  mk('pole', b => { b.col(REDWOOD).cyl(.13, .09, 5.0, 7); b.col(GILT).cyl(.17, .17, .12, 7, 4.0).cyl(.17, .17, .1, 7, 1.2); spire(b, 5, .42); b.col(ANDESITE).cyl(.34, .26, .4, 7, -.05); });
  mk('flag', b => { b.col([1, 1, 1]).weave(CLOTH.parang, 1.6, 3.4); b.surf((u, v) => [v * .8 + Math.sin(u * 5) * .04, -u * 2.2 * (1 - .25 * v), .1, .12 * v + u * .12], 8, 3); b.weave(); });
  mk('flagpole', b => { b.col(CANE).tube([[0, 0, 0], [0, 4.5, 0], [.15, 7.2, 0], [.75, 8.8, 0]], [.09, .07, .05, .015], 6); b.col([1, 1, 1]).weave(CLOTH.mendung, 7, 1.6); b.surf((u, v) => [.06 + v * (1.35 - u * .55) + (u < .12 ? (.12 - u) * 1.2 : 0), 7.7 - u * 6.0, 0, .22 * v + .02], 14, 4, (u, v) => v > .9 || v < .1 ? GILT : [1, 1, 1]); b.weave(); });
  mk('sail', b => { // crab-claw sail dyed with storm clouds
    const at = (u, v) => { const w = Math.pow(Math.sin(PI * clamp(u * .86 + .14, 0, 1)), .7); return [Math.sin(v * PI) * .6 * (1 - u * .4), .9 + u * 5.0 + v * .9 * w - .4 * v, .15 - v * 3.2 * w, .02 * v]; };
    b.col(hexLin(0x8f2314)).weave(CLOTH.mendung, 6.0, 4.0); b.surf(at, 14, 8, (u, v) => v > .93 || u < .05 ? GILT : hexLin(0x8f2314)); b.weave(); b.col(CANE); b.tube(Array.from({ length: 8 }, (_, i) => at(i / 7, 1)), .05, 5); b.tube([[0, .9, .15], [0, 6.1, .15]], .05, 5);
  });
  mk('stall', b => { b.col(CANE); for (const [x, z] of [[-1.6, -.8], [1.6, -.8], [-1.6, .8], [1.6, .8]]) b.push(aT(x, 0, z)).cyl(.09, .08, z > 0 ? 2.5 : 3, 6).pop(); b.col([.30, .05, .02]).weave(CLOTH.carved, 1.1).box(3.4, .9, .9, 0, 0, .45).weave(); b.col(TIMBER).box(3.6, .1, 1.1, 0, .9, .45); b.col([1, 1, 1]).weave(CLOTH.parang, 7, 4); b.surf((u, v) => [(u - .5) * 4.4, 3.15 - v * .8 - Math.sin(v * PI) * .18 + Math.pow(Math.abs(u - .5) * 2, 3) * .45, -1.1 + v * 2.7, v * .02], 12, 4); b.weave(CLOTH.tumpal, 9, 1); b.surf((u, v) => [(u - .5) * 4.4, 2.35 - v * .38 + Math.pow(Math.abs(u - .5) * 2, 3) * .45, 1.61, v * .05], 12, 1, () => [.9, .9, .9]); b.weave(); const fr = [0xd8541a, 0xf0a81e, 0x5c9a2c, 0xc0301c]; for (let k = 0; k < 4; k++) { b.col(TIMBER).box(.7, .14, .7, -1.25 + k * .84, 1, .45); b.col(fr[k]); for (let i = 0; i < 7; i++) b.push(aT(-1.25 + k * .84 + Math.cos(i) * .2 * (i > 0), 1.2 + (i === 0 ? .1 : 0), .45 + Math.sin(i) * .2 * (i > 0))).ball(.12, 6).pop(); } hungLantern(b, -1.55, 2.4, 1.2, .22, .5); hungLantern(b, 1.55, 2.4, 1.2, .22, .5); });

  /* the lantern that hangs in the sky in place of a moon (unit height, scaled up when drawn) */
  /* the Sky Lantern: a dark frame plus four paper tiers that light separately */
  const skyRadius = t => Math.pow(Math.sin(PI * (t * .8 + .1)), .7) * .46;
  for (let tier = 0; tier < 4; tier++) mk('moontier' + tier, b => {
    const p = []; for (let k = 0; k <= 4; k++) { const t = (tier + k / 4) / 4; p.push([skyRadius(t) * (k % 2 ? 1.04 : 1), t - .5]); }
    b.weave(CLOTH.mendung, 9, 1.5).col([.95, .30, .045], 1); b.lathe(p, 36); b.weave();
  });
  mk('moonframe', b => {
    const dark = [.055, .018, .012], gold = [1, .52, .12]; b.col(dark, .02).cyl(.30, .26, .05, 24, -.55).cyl(.22, .17, .06, 24, .49).cyl(.12, .02, .10, 16, .55); b.col(gold, .7).cyl(.31, .31, .012, 24, -.51).cyl(.23, .23, .012, 24, .485);
    for (const t of [.25, .5, .75]) { const r = skyRadius(t) * 1.045; b.col(gold, .8).cyl(r, r, .011, 36, t - .5055); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, p = []; for (let i = 0; i <= 10; i++) { const t = i / 10, r = Math.pow(Math.sin(PI * (t * .8 + .1)), .7) * .472; p.push([Math.sin(a) * r, t - .5, Math.cos(a) * r]); } b.col(dark, .03).tube(p, .006, 4); }
    b.col(gold, .8).push(aT(0, -.62, 0)).ball(.05, 10).pop(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; b.col([.75, .10, .03], .7).tube([[0, -.62, 0], [Math.sin(a) * .035, -.75, Math.cos(a) * .035], [Math.sin(a) * .055, -1.0, Math.cos(a) * .055]], [.012, .010, .003], 4); }
    b.col(dark, .05).tube([[0, .64, 0], [0, 1.6, 0], [0, 4, 0]], .007, 5);
  });
}
