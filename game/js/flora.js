'use strict';
/* LENTERA: the plants of the isles. Each species is built from its own habit, so its outline alone tells you what it is. */
// Ketapang: flat storeys of leaf. Flamboyan: one wide parasol. Kamboja: bare forked arms with leaves only at the tips. Coconut: heavy hanging fronds.
const LEAFC = { deep: hexLin(0x1b2b1b), shade: hexLin(0x2c4326), leaf: hexLin(0x4c6432), sun: hexLin(0x7f8a45), dry: hexLin(0x9a7a45), turn: hexLin(0x8c3b22), bark: hexLin(0x6d5c49), pale: hexLin(0x94846c) };

function leafBlade(b, base, dir, up, L, W, c0, c1, sway) { // one folded leaf, seen from both sides
  const side = vnorm(vcross(dir, up)), P = (l, w, h, c, s) => b.vert(base[0] + dir[0] * l * L + side[0] * w * W + up[0] * h, base[1] + dir[1] * l * L + side[1] * w * W + up[1] * h, base[2] + dir[2] * l * L + side[2] * w * W + up[2] * h, up[0], up[1], up[2], c, s);
  const a = P(0, 0, 0, c0, sway), l = P(.58, 1, .10 * W, c1, sway * 1.3), t = P(1, 0, -.12 * L, c1, sway * 1.6), r = P(.58, -1, .10 * W, c1, sway * 1.3); b.tri(a, l, t); b.tri(a, t, r); b.tri(a, t, l); b.tri(a, r, t);
}
function leafPad(b, x, y, z, rad, high, n, o = {}) { // a storey of foliage: dark flat belly, ragged rim, leaves standing on it
  const R = b.R, seed = x * 3.1 + z * 5.7 + y * 1.3, rag = a => 1 + (vnoise(Math.cos(a) * 1.9 + seed + 40, Math.sin(a) * 1.9 + seed + 40) - .5) * .62, dk = o.dark || LEAFC.shade, lt = o.lite || LEAFC.leaf, hi = o.sun || LEAFC.sun, sw = o.sway || .05;
  b.weave().surf((u, v) => { const a = v * TAU, r = rad * rag(a) * Math.pow(u, .85); return [x + Math.sin(a) * r, y + high * (1 - Math.pow(u, 2.1)) - high * .16 * u + (vnoise(Math.sin(a) * r * 1.4 + 30, Math.cos(a) * r * 1.4 + 30) - .5) * high * .55, z + Math.cos(a) * r, sw]; }, o.rings || 3, o.seg || 9, (u, v) => mixc(mixc(dk, lt, .35 + .5 * vnoise(u * 5 + seed, v * 9)), hi, .22 * (1 - u)), 0);
  b.surf((u, v) => { const a = -v * TAU, r = rad * rag(a) * (1 - u); return [x + Math.sin(a) * r, y - high * .16 * (1 - u) - .02 + high * .12 * u, z + Math.cos(a) * r, sw]; }, 1, o.seg || 9, () => LEAFC.deep, 0);
  for (let i = 0; i < n; i++) { const a = R() * TAU, q = i < n * .62 ? R.r(.72, 1.02) : R.r(.12, .8), r = rad * rag(a) * q, lift = q > .7 ? R.r(-.18, .34) : R.r(.3, .9), dir = vnorm([Math.sin(a) + R.r(-.5, .5), lift, Math.cos(a) + R.r(-.5, .5)]), up = vnorm([-Math.sin(a) * lift * .6, 1, -Math.cos(a) * lift * .6]), L = (o.leaf || .5) * R.r(.75, 1.25), tone = R(), c = R() < (o.turn || 0) ? (o.turnc || LEAFC.turn) : mixc(lt, hi, tone * .75 * (q > .7 ? .8 : 1));
    leafBlade(b, [x + Math.sin(a) * r * .93, y + high * (1 - Math.pow(q, 2.1)) - high * .12 * q, z + Math.cos(a) * r * .93], dir, up, L, L * (o.wide || .27), mixc(dk, c, .45), c, sw + .02); }
}
function buildFlora(mk) {
  const C = hexLin, two = (name, f) => { mk(name, (b, R) => f(b, R, 0)); mk(name + '_l', (b, R) => f(b, R, 1)); };
  /* ketapang, the shade tree of every Indonesian beach */
  two('tree', (b, R, far) => {
    const top = 6.1, bend = t => [.22 * Math.sin(t * 3.1), t * top, .16 * Math.sin(t * 4.2 + 1)]; b.weave(far ? 0 : CLOTH.wood, .5, .4); b.tube(Array.from({ length: far ? 4 : 7 }, (_, i, n = far ? 3 : 6) => { const p = bend(i / n); return i ? p : [p[0], -.3, p[2]]; }), far ? [.30, .20, .14, .05] : [.40, .25, .20, .17, .13, .09, .04], far ? 5 : 8, t => mixc(LEAFC.bark, LEAFC.pale, t * .6));
    for (const [t, n, reach, a0, r] of [[.42, far ? 3 : 4, 2.15, .3, far ? 1.55 : 1.35], [.62, far ? 3 : 4, 1.75, 1.2, far ? 1.35 : 1.20], [.80, far ? 2 : 3, 1.15, .4, 1.05], [.98, 1, .08, 0, 1.05]]) for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + R.r(-.22, .22), d = reach * R.r(.78, 1.16), p = bend(t), x = p[0] + Math.sin(a) * d, z = p[2] + Math.cos(a) * d, y = p[1] + R.r(-.16, .22);
      if (!far && n > 1) { b.weave(CLOTH.wood, .5, .5); b.tube([[p[0], p[1] - .28, p[2]], [lerp(p[0], x, .5), y - .10, lerp(p[2], z, .5)], [x, y + .04, z]], [.085, .06, .025], 5, () => LEAFC.bark); } leafPad(b, x, y, z, r * R.r(.85, 1.15), .46, far ? 4 : 25, { seg: far ? 6 : 10, rings: far ? 2 : 3, leaf: far ? .8 : .56, wide: .30, turn: .05 }); } b.weave();
  });
  /* flamboyan: a parasol, flowering in patches */
  two('flame', (b, R, far) => {
    b.weave(far ? 0 : CLOTH.wood, .5, .4); b.tube([[0, -.3, 0], [.10, 1.1, .05], [-.05, 2.0, 0]], [.36, .24, .20], far ? 5 : 8, () => LEAFC.bark); const pads = [[0, 4.55, 0, 1.7]]; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R.r(-.2, .2), d = R.r(2.0, 2.7); pads.push([Math.sin(a) * d, R.r(3.55, 4.15), Math.cos(a) * d, R.r(1.25, 1.65)]); }
    for (const [x, y, z, r] of pads) { b.weave(far ? 0 : CLOTH.wood, .5, .5); b.tube([[-.05, 1.8, 0], [x * .42, lerp(2.0, y, .62), z * .42], [x, y + .02, z]], [.15, .09, .03], far ? 3 : 5, () => LEAFC.bark); leafPad(b, x, y, z, r, .40, far ? 5 : 40, { seg: far ? 6 : 10, rings: far ? 2 : 3, leaf: far ? .7 : .42, wide: .26, turn: .46, turnc: mixc(C(0x9e3a20), C(0xb5622c), R()), lite: LEAFC.leaf }); } b.weave();
  });
  /* kamboja: thick grey arms that fork by twos and threes, leaves and cream flowers only at the ends */
  two('frangipani', (b, R, far) => {
    const arm = (p, d, L, r, depth) => { const e = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]; b.weave(far ? 0 : CLOTH.stone, .3, .5); b.tube([p, [lerp(p[0], e[0], .5), lerp(p[1], e[1], .5) - L * .04, lerp(p[2], e[2], .5)], e], [r, r * .86, r * .76], far ? 4 : 7, () => LEAFC.pale); b.weave();
      if (depth) { const n = depth === 2 ? 3 : 2 + (R() < .5 ? 1 : 0), a0 = R() * TAU; for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, s = R.r(.62, .92); arm(e, vnorm([d[0] * .5 + Math.sin(a) * s, .62 + R() * .25, d[2] * .5 + Math.cos(a) * s]), L * R.r(.62, .8), r * .70, depth - 1); } return; }
      for (let k = 0; k < (far ? 6 : 12); k++) { const a = k * 2.39996, q = R.r(.05, .8), dir = vnorm([Math.sin(a), q, Math.cos(a)]), l = R.r(.42, .62) * (far ? 1.35 : 1), t = R(); leafBlade(b, e, dir, vnorm([-Math.sin(a) * q, 1, -Math.cos(a) * q]), l, l * (far ? .30 : .20), LEAFC.shade, mixc(LEAFC.leaf, LEAFC.sun, t * .7), .06); }
      if (!far) for (let k = 0; k < 4; k++) { const a = k * 1.7 + R(), c = [e[0] + Math.sin(a) * .13, e[1] + .17 + R() * .10, e[2] + Math.cos(a) * .13]; for (let i = 0; i < 5; i++) { const t = i / 5 * TAU + a; leafBlade(b, c, vnorm([Math.sin(t), .30, Math.cos(t)]), [0, 1, 0], .105, .042, C(0xc99a3a), C(0xe9dfc6), .06); } } };
    arm([0, -.2, 0], vnorm([.10, 1, .05]), 1.35, .19, 2);
  });
  /* undergrowth */
  mk('bush', (b, R) => { for (const [x, z, r, y] of [[0, 0, .72, .52], [.62, .22, .50, .30], [-.42, .46, .46, .26], [-.20, -.52, .42, .36]]) leafPad(b, x, y, z, r, .34, 26, { seg: 8, leaf: .36, wide: .24, dark: LEAFC.shade }); });
  mk('hibiscus', (b, R) => { for (const [x, z, r, y] of [[0, 0, .66, .62], [.50, .30, .44, .36], [-.46, .14, .44, .44]]) leafPad(b, x, y, z, r, .36, 24, { seg: 8, leaf: .30, wide: .34 }); for (let i = 0; i < 7; i++) { const a = i * 2.4 + R(), r = R.r(.35, .72), c = [Math.sin(a) * r, .62 + R() * .26, Math.cos(a) * r], n = vnorm([Math.sin(a), .8, Math.cos(a)]), u = vnorm(vcross(n, [0, 1, .2])), w = vcross(n, u); for (let k = 0; k < 5; k++) { const t = k / 5 * TAU, q = Math.cos(t), s = Math.sin(t); leafBlade(b, c, vnorm([u[0] * q + w[0] * s + n[0] * .35, u[1] * q + w[1] * s + n[1] * .35, u[2] * q + w[2] * s + n[2] * .35]), n, .15, .070, C(0x5c1712), C(0xa8402c), .06); } } });
  mk('fern', (b, R) => { for (let k = 0; k < 11; k++) { const a = k * 2.39996, L = R.r(.7, 1.15), up = R.r(.6, 1.2); b.push(aRY(a)); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const t = (i + 1) / 10, y = .06 + t * up - t * t * up * .95, l = .24 * Math.sin(PI * Math.pow(t, .7)) + .03; leafBlade(b, [0, y, t * L], vnorm([s, -.12, .45]), [0, 1, 0], l, .032, LEAFC.shade, mixc(LEAFC.leaf, LEAFC.sun, t * .7), t * .10); } b.pop(); } });
  /* boulders: worn round, split along one plane, moss on the shoulder that faces the rain */
  for (const [name, seed, sc] of [['rock1', 3, [1.12, .80, .95]], ['rock2', 11, [.92, 1.22, .84]], ['rock3', 27, [1.55, .52, 1.12]]]) mk(name, b => {
    const nu = 11, nv = 18, f = (u, v) => { const th = u * PI, a = v * TAU, d = [Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a)]; let r = 1 + (vnoise(d[0] * 1.3 + seed + 9, d[2] * 1.3 + d[1] * 1.6 + 9) - .5) * .62 + (vnoise(d[0] * 3.4 + seed + 30, d[2] * 3.4 - d[1] * 2.6 + 30) - .5) * .16; for (const [nx, ny, nz, k] of [[.72, .36, .60, .78], [-.55, .28, -.78, .82], [.10, .97, -.20, .80]]) { const q = d[0] * nx + d[1] * ny + d[2] * nz; if (q * r > k) r = lerp(r, k / q, .86); } return [d[0] * r * sc[0], d[1] * r * sc[1], d[2] * r * sc[2]]; };
    b.weave(CLOTH.stone, 4.5, 2.4); b.surf(f, nu, nv, (u, v) => { const p = f(u, v), moss = smooth(.35, .75, p[1] / sc[1] + (vnoise(p[0] * 2.5 + 20, p[2] * 2.5 + 20) - .5) * .9) * smooth(-.6, .5, p[0] - p[2]); return mixc(mixc(C(0x4a4640), C(0x837b6e), smooth(-.5, .9, p[1] + (vnoise(v * 14, u * 9) - .5) * .5)), C(0x4a5730), moss * .8); }, 0); b.weave();
  });
}
