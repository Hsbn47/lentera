'use strict';
/* LENTERA: carved figures: sculpted bodies, hand-dyed clothes and natural poses for the people of the pier */
/* Built like wayang golek rod puppets: carved heads with painted faces, sloping shoulders, real hands, layered cloth. */

/* ---------- sculpting ---------- */
// A form is a stack of oval rings from top to bottom: [y, x, z, half width, depth in front, depth behind, squareness].
function ringForm(rings) {
  const n = rings.length - 1, at = (k, i) => { const r = rings[clamp(k, 0, n)]; return r[i] === undefined ? 1 : r[i]; };
  return (u, v) => {
    const f = clamp(u, 0, 1) * n, k = Math.min(n - 1, Math.floor(f)), t = f - k;
    const q = i => { const a = at(k - 1, i), b = at(k, i), c = at(k + 1, i), d = at(k + 2, i); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
    const a = v * TAU, s = Math.sin(a), c = Math.cos(a), e = q(6), soft = x => Math.sign(x) * Math.pow(Math.abs(x), e);
    return [q(1) + soft(s) * Math.max(q(3), .001), q(0), q(2) + soft(c) * Math.max(c > 0 ? q(4) : q(5), .001)];
  };
}
const behind = f => (u, v) => f(u, v + .5); // start each form at the back, so no seam runs down the front
const sculpt = (b, rings, nu = 14, nv = 16, paint) => b.surf(behind(ringForm(rings)), nu, nv, paint, 0);
// A band of cloth that follows a form: path(t) gives the place on the form, wide is the half width along u.
function wrapBand(b, form, path, wide, lift, n = 18, fold = 0) {
  b.surf((u, v) => { const [pu, pv] = path(u), s = (v - .5) * 2, p = form(pu + s * wide, pv), c = form(pu + s * wide, 0), m = form(pu + s * wide, .5), cx = (c[0] + m[0]) / 2, cz = (c[2] + m[2]) / 2, d = Math.hypot(p[0] - cx, p[2] - cz) || 1, l = lift * (1 - .55 * s * s) + fold * Math.sin(s * 7 + u * 5); return [p[0] + (p[0] - cx) / d * l, p[1], p[2] + (p[2] - cz) / d * l]; }, n, 6, undefined, 1);
}

/* ---------- heads ---------- */
const bump2 = (x, y, w, h) => Math.exp(-(x * x) / (w * w) - (y * y) / (h * h));
function headForm(k) { // k: { jaw, cheek, nose, wide, long }
  const w = k.wide || 1, base = ringForm([[.318, 0, -.014, .003, .003, .003], [.311, 0, -.014, .048, .046, .052], [.288, 0, -.014, .087 * w, .082, .094], [.250, 0, -.012, .110 * w, .104, .121], [.208, 0, -.010, .118 * w, .111, .126], [.166, 0, -.008, .117 * w, .108, .122], [.128, 0, -.006, .110 * w, .107, .110], [.090, 0, -.002, .093 * w * k.jaw, .103, .090], [.056, 0, .004, .069 * w * k.jaw, .092, .066], [.034, 0, .008, .046 * k.jaw, .072, .046], [.024, 0, .004, .028, .044, .036]]);
  return (u, v) => {
    const p = base(u, v); if (p[2] < 0) return p; const x = p[0], y = p[1], a = Math.abs(x), edge = smooth(0, .045, p[2]);
    const up = clamp((.170 - y) / .062, 0, 1), under = smooth(.085, .114, y), nw = lerp(.0095, .0125 * (k.nose || 1), up);
    let d = lerp(.003, .023, up * up * .6 + up * .4) * under * smooth(.202, .160, y) * Math.exp(-(x * x) / (nw * nw)); // nose
    d += .0085 * bump2(x, y - .1105, .0125, .0115) + .0085 * (k.nose || 1) * bump2(a - .0155, y - .1055, .0080, .0085); // tip and          // wings of the nose
    d -= .0105 * bump2(a - .045, y - .150, .024, .017);                          // eye sockets
    d += .0045 * bump2(a - .046, y - .180, .036, .012);                          // brow
    d += .0060 * (k.cheek || 1) * bump2(a - .064, y - .120, .028, .022);         // cheekbones
    d += .0085 * bump2(x, y - .086, .026, .0065) + .0080 * bump2(x, y - .075, .021, .006) - .004 * bump2(x, y - .0805, .026, .0025); // lips
    d += .0070 * bump2(x, y - .047, .022, .013);                                 // chin
    return [x, y, p[2] + d * edge];
  };
}
function buildHead(mk, name, face, k) {
  const f = headForm(k);
  mk('f_head_' + name, b => {
    b.weave(face, 1, 1); const n0 = b.n; const back = behind(f), dense = v => { const q = 2 * v - 1, m = Math.abs(q); return .5 + Math.sign(q) * m * (.42 + .58 * m) / 2; }; b.surf((u, v) => back(u, dense(v)), 66, 72, undefined, 0); // most columns go to the face
   
    for (let i = n0; i < b.n; i++) { const q = i * STRIDE; const x = b.v[q] * 10, z = b.v[q + 2]; b.v[q + 11] = z > .012 ? x : x + (x < 0 ? -1 : 1) * (.012 - z) * 20; b.v[q + 12] = b.v[q + 1] * 10; } // paint coordinates
    b.weave(CLOTH.skin, 3, 3); sculpt(b, [[.075, 0, -.020, .044, .042, .050], [.02, 0, -.020, .043, .042, .050], [-.03, 0, -.018, .049, .048, .056], [-.075, 0, -.016, .066, .058, .066]], 5, 14);
    for (const s of [-1, 1]) { b.push(aT(s * .112 * (k.wide || 1), .142, -.012), aRY(s * .35), aRZ(-s * .12)); sculpt(b, [[.036, 0, 0, .003, .008, .010], [.026, 0, 0, .009, .017, .020], [.004, 0, 0, .010, .015, .020], [-.018, 0, .002, .008, .011, .012], [-.031, 0, .004, .004, .006, .006]], 7, 10); b.pop(); }
    b.weave();
  });
  return f;
}
// Hair is a shell over the skull that stops at a drawn hairline; line(a) is the height of the hairline at angle a.
function hairShell(b, f, line, thick, seed = 1) {
  b.weave(CLOTH.hair, 1.2, 10); b.surf((u, w) => { const v = w + .5, a = v * TAU, y1 = line(a); let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; f(m, v)[1] > y1 ? lo = m : hi = m; } const p = f(u * lo, v), l = Math.hypot(p[0], p[1] - .19, p[2] + .012) || 1, t = thick * (1 - smooth(.80, 1, u) * .92) * (1 + .22 * Math.sin(a * 9 + seed + u * 3)); return [p[0] + p[0] / l * t, p[1] + (p[1] - .19) / l * t, p[2] + (p[2] + .012) / l * t]; }, 18, 48, undefined, 1); b.weave();
}

// Fine hairs that break the edge of the hairline and lie on the skin.
function wisps(b, f, line, o = {}) {
  const { n = 30, from = -1.15, to = 1.15, len = .009, r = .0016, drift = .024, seed = 3, lift = .0008 } = o, R = RNG(seed); b.weave(CLOTH.hair, 1, 2);
  for (let i = 0; i < n; i++) { const a0 = lerp(from, to, (i + R() * .8) / n), L = len * (.45 + .75 * R()), side = (Math.sign(a0) || 1) * drift * (.4 + R()), P = [];
    for (let k = 0; k < 4; k++) { const t = k / 3, a = a0 + side * t * t * 8, y = line(a0) + .010 - (L + .010) * t, v = a / TAU; let lo = 0, hi = 1; for (let j = 0; j < 12; j++) { const m = (lo + hi) / 2; f(m, v)[1] > y ? lo = m : hi = m; } const p = f(lo, v), l = Math.hypot(p[0], p[2] + .012) || 1, up = lift + r * (1 - t) + (k ? 0 : .003); P.push([p[0] + p[0] / l * up, y, p[2] + (p[2] + .012) / l * up]); } b.tube(P, [r * 1.15, r, r * .7, .0003], 4); } b.weave();
}
// Soft creases where a limb bends or a sash pulls: at = [place along the form, how far it reaches, depth in metres].
const crease = (form, at, k = 0) => (u, v) => { const p = form(u, v), a = v * TAU; let d = 0; for (const [c, w, h] of at) { const q = (u - c) / w; if (q > -1 && q < 1) d += h * (1 - q * q) * (Math.sin(u * 52 + Math.sin(a + k) * 1.9 + k) * .7 + Math.sin(u * 31 - Math.sin(a * 2 + k) * 1.6) * .5); } const l = Math.hypot(p[0], p[2]) || 1; p[0] *= 1 + d / l; p[2] *= 1 + d / l; return p; };

/* ---------- limbs shared by everyone ---------- */
function buildLimbs(mk) {
  const skin = b => b.col([1, 1, 1]).weave(CLOTH.skin, 3, 3);
  mk('f_armU', b => { skin(b); sculpt(b, [[.010, 0, 0, .004, .004, .004], [.000, 0, 0, .024, .026, .026], [-.024, 0, 0, .038, .040, .040], [-.064, 0, 0, .041, .044, .042], [-.130, 0, 0, .035, .038, .036], [-.195, 0, 0, .0295, .030, .031], [-.228, 0, 0, .0275, .0265, .0285], [-.246, 0, 0, .0255, .0245, .0275], [-.262, 0, 0, .014, .014, .016], [-.266, 0, 0, .003, .003, .003]], 17, 12); });
  mk('f_armL', b => { skin(b); sculpt(b, [[.025, 0, -.002, .004, .004, .004], [.020, 0, -.002, .015, .014, .018], [.004, 0, -.001, .0265, .0245, .0325], [-.016, 0, 0, .0285, .0275, .0310], [-.050, 0, .001, .0345, .0325, .0300], [-.095, 0, 0, .0310, .0280, .0275], [-.150, 0, 0, .0245, .021, .022], [-.205, 0, 0, .0215, .0165, .017], [-.236, 0, 0, .021, .015, .015], [-.246, 0, 0, .006, .006, .006]], 18, 12); });
  const hand = (b, sd, grip) => {
    skin(b); sculpt(b, [[.012, 0, 0, .008, .006, .006], [0, 0, 0, .020, .014, .014], [-.030, sd * .002, 0, .031, .015, .016], [-.062, sd * .001, 0, .037, .014, .016], [-.086, 0, 0, .036, .011, .013], [-.096, 0, 0, .010, .005, .006]], 9, 12);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0178, l = [.90, 1.03, 1, .82][sd > 0 ? 3 - i : i], P = grip ? [[x, -.084, -.004], [x, -.110, .010], [x, -.108, .040], [x, -.082, .053], [x, -.062, .047]] : [[x, -.084, 0], [x * 1.08, -.110 * l - .004, .006], [x * 1.10, -.136 * l, .017], [x * 1.08, -.156 * l, .034], [x * 1.08, -.160 * l, .039]]; b.tube(P, [.0098, .0100, .0092, .0082, .002], 7); }
    b.tube(grip ? [[sd * .020, -.022, .006], [sd * .040, -.050, .020], [sd * .036, -.076, .044], [sd * .010, -.088, .064], [sd * .002, -.090, .066]] : [[sd * .020, -.020, .004], [sd * .043, -.050, .016], [sd * .050, -.078, .028], [sd * .047, -.098, .037], [sd * .046, -.103, .039]], [.0125, .0125, .0108, .0088, .002], 7); b.weave();
  };
  for (const [n, sd] of [['R', -1], ['L', 1]]) { mk('f_grip' + n, b => hand(b, sd, 1)); mk('f_hand' + n, b => hand(b, sd, 0)); }
  mk('f_legU', b => { skin(b); sculpt(b, [[.03, 0, 0, .02, .02, .02], [0, 0, 0, .058, .062, .066], [-.10, 0, 0, .058, .060, .062], [-.22, 0, 0, .051, .053, .051], [-.34, 0, 0, .044, .047, .043], [-.40, 0, 0, .044, .050, .042], [-.43, 0, 0, .012, .012, .012]], 12, 14); });
  mk('f_legL', b => { skin(b); sculpt(b, [[.026, 0, 0, .012, .014, .010], [.004, 0, 0, .041, .047, .040], [-.040, 0, -.002, .042, .040, .048], [-.105, 0, -.006, .045, .034, .061], [-.170, 0, -.004, .040, .031, .054], [-.250, 0, 0, .029, .028, .036], [-.330, 0, .002, .0245, .026, .029], [-.375, 0, .004, .028, .028, .032], [-.400, 0, .004, .012, .012, .012]], 18, 14); });
  const foot = b => { b.push(aT(0, -.040, 0), aRX(PI / 2)); sculpt(b, [[.158, 0, .012, .012, .010, .006], [.146, 0, .009, .036, .019, .012], [.112, 0, .003, .045, .026, .021], [.060, 0, -.006, .039, .034, .034], [.010, 0, -.018, .032, .045, .046], [-.030, 0, -.010, .032, .036, .040], [-.056, 0, .002, .022, .024, .022], [-.062, 0, .004, .004, .004, .004]], 16, 14); b.pop(); };
  mk('f_foot', b => { skin(b); foot(b); for (let i = 0; i < 5; i++) { const x = (i - 2) * .0165; b.push(aT(x, -.054, .142 - Math.abs(i - 1.6) * .007)); b.ball(.0112, 7, 1, .85, 1.25); b.pop(); } b.weave(); });
  mk('f_sandal', b => { b.col(hexLin(0x5b3a22)).weave(CLOTH.wood, 9, 9); b.push(aT(0, -.074, 0), aRX(PI / 2)); sculpt(b, [[.180, 0, 0, .006, .007, .006], [.170, 0, 0, .040, .008, .008, .9], [.110, 0, 0, .051, .008, .008, .9], [.030, 0, 0, .040, .008, .008, .9], [-.050, 0, 0, .038, .008, .008, .9], [-.072, 0, 0, .006, .007, .006]], 12, 12); b.pop(); b.weave().col(hexLin(0x33201a)); for (const s of [-1, 1]) b.tube([[0, -.044, .118], [s * .030, -.026, .085], [s * .046, -.048, .040]], [.0065, .0075, .0065], 6); });
}

/* ---------- clothes ---------- */
// The top of a sleeve, set low so the line of the neck runs on over the shoulder into the arm.
const CAP = k => [[.034, .002, .002, .002], [.028, .021, .023, .024], [.010, .041, .045, .046], [-.024, .0525, .057, .056]].map(([y, w, f, r]) => [y * k, 0, 0, w * k, f * k, r * k]);
// Lurik is woven with its stripes along the body, so its cloth runs the other way from the rest.
function warp(b, n, make) { b.weave(CLOTH.lurik, 2, n); const n0 = b.n; make(); for (let i = n0; i < b.n; i++) { const q = i * STRIDE, x = b.v[q + 11]; b.v[q + 11] = b.v[q + 12]; b.v[q + 12] = x; } b.weave(); }
const DYE = { indigo: 0x25304f, soga: 0x4d2d1b, madder: 0x9a3322, cotton: 0xd8c7a2, turmeric: 0xb9842f, leaf: 0x46553a, jade: 0x3f7466, ink: 0x1d1a1c };
const TOP = k => { const w = k.w || 1, t = k.belly || 0, c = k.chest || 0; return [[.352, 0, -.022, .045, .044, .050], [.332, 0, -.022, .062 * w, .056, .062], [.306, 0, -.022, .108 * w, .066, .072], [.280, 0, -.022, .156 * w, .074, .080], [.236, 0, -.020, .176 * w, .092 + c * .4, .092], [.180, 0, -.014, .154 * w, .106 + c, .092], [.110, 0, -.006, .133 * w + t * .10, .100 + c * .4 + t * .55, .082], [.040, 0, 0, .116 * w + t * .22, .090 + t * .95, .078]]; };
function buildKain(b, o) { // a wrapped length of cloth: overlap, front pleats, uneven hem
  const { top = .115, low, w = 1, flare = .05, belly = 0, motif, su, sv, col, edge, folds = .012 } = o, H = top - low;
  const f = (u, v) => { const a = v * TAU + o.seam, y = top - u * (H + .055 * Math.cos(a - o.dip) * u), hip = Math.exp(-Math.pow((y - .0) / .13, 2)), r = .128 * w + .030 * hip * w + flare * u * u; const wrap = .020 * v * (.3 + u), pl = smooth(.0, .02, v) * smooth(.17, .10, v), fold = folds * u * (Math.sin(a * 5 + 1 + u * 1.5) * .6 + Math.sin(a * 11 + u * 2) * .4) + .0042 * Math.sin(u * 15 + a * 1.6 + Math.sin(a * 2) * 1.4) * hip * (1 - pl) * smooth(.05, .3, u) + pl * .019 * smooth(0, .5, u) * Math.sin(v * 122); const R = r + wrap + fold, s = Math.sin(a), c = Math.cos(a); return [s * R, y, c * R * (.84 + .14 * u) + (c > 0 ? belly * Math.exp(-Math.pow((y - .06) / .10, 2)) * c : 0) - .008]; };
  b.col(col).weave(motif, su, sv); b.surf(f, 22, 84, (u, v) => edge && (u > .955 || v > .985) ? edge : col, 1); b.weave(); return f;
}
function buildCloths(mk) {
  const C = hexLin, W1 = [1, 1, 1];
  /* Raya: lurik jacket crossed left over right, soga kain to the knee, one madder sling */
  const raya = ringForm([...TOP({ w: 1, chest: .004 }), [-.030, 0, 0, .114, .088, .082], [-.070, 0, 0, .108, .084, .080]]);
  mk('f_top_raya', b => {
    b.col(C(DYE.indigo)); warp(b, 30, () => b.surf(behind(crease(raya, [[.80, .24, .0034], [.36, .16, .0022]], 1)), 34, 44, undefined, 0)); b.weave(CLOTH.linen, 3, 1).col(C(DYE.cotton));
    wrapBand(b, raya, t => [lerp(.075, .80, Math.pow(t, .9)), lerp(.105, -.105, smooth(0, 1, t))], .025, .009, 24); wrapBand(b, raya, t => [lerp(.075, .46, t), lerp(-.110, .005, smooth(0, 1, t))], .025, .005, 14); wrapBand(b, raya, t => [.082, lerp(.10, .90, t)], .020, .008, 16);
    b.col(C(DYE.soga)).weave(CLOTH.linen, 3, 2); wrapBand(b, raya, t => [.905 + .012 * Math.sin(t * TAU), t], .040, .010, 40, .0022); b.push(aT(.085, .012, .088), aRZ(.25)); b.ball(.026, 9, 1, .8, .6); b.pop(); b.weave();
  });
  mk('f_kain_raya', b => { buildKain(b, { low: -.415, flare: .058, seam: -.55, dip: 2.4, motif: CLOTH.parang, su: 4.4, sv: 9, col: C(DYE.soga), edge: C(0x2a1a12) }); });
  mk('f_sling', b => { b.col(W1).weave(CLOTH.linen, 5, 2); wrapBand(b, raya, t => [lerp(.250, .86, smooth(0, 1, t)) - .03 * Math.sin(t * PI), lerp(.23, -.21, t)], .052, .021, 26, .0035); wrapBand(b, raya, t => [lerp(.250, .86, smooth(0, 1, t)) - .03 * Math.sin(t * PI), lerp(.23, .79, t)], .052, .021, 26, .0035); b.push(aT(-.128, .070, -.060)); b.ball(.032, 9, .8, 1, .9); b.pop(); b.weave(); });
  mk('f_tail', b => { b.col(W1).weave(CLOTH.linen, 1, 2); b.surf((u, v) => [(v - .5) * .115, -u * .125, Math.sin(v * 8) * .006], 4, 6, undefined, 1); b.weave(); });
  mk('f_tailend', b => { b.col(W1).weave(CLOTH.linen, 1, 2); b.surf((u, v) => [(v - .5) * .115, -u * .08, Math.sin(v * 8) * .006], 3, 6, (u) => u > .4 ? C(DYE.cotton) : W1, 1); b.weave(); for (let i = 0; i < 8; i++) b.tube([[(i / 7 - .5) * .108, -.078, 0], [(i / 7 - .5) * .112, -.128, .002]], [.0032, .0018], 4); });
  mk('f_sleeve_raya', b => { b.col(C(DYE.indigo)); warp(b, 9, () => b.surf(crease(ringForm([...CAP(1), [-.080, 0, 0, .054, .058, .056], [-.150, 0, 0, .057, .062, .060], [-.196, 0, 0, .062, .067, .065]]), [[.62, .40, .0030]], 2), 22, 18, u => u > .95 ? C(DYE.cotton) : C(DYE.indigo), 1)); });
  mk('f_gourd', b => { b.col(C(0x8a5a2a)).weave(CLOTH.linen, 3, 3); sculpt(b, [[.062, 0, 0, .004, .004, .004], [.058, 0, 0, .010, .010, .010], [.036, 0, 0, .011, .011, .011], [.018, 0, 0, .026, .026, .026], [-.004, 0, 0, .024, .024, .024], [-.026, 0, 0, .046, .046, .046], [-.060, 0, 0, .055, .055, .055], [-.092, 0, 0, .036, .036, .036], [-.102, 0, 0, .006, .006, .006]], 18, 14); b.weave().col(C(DYE.ink)).tube([[0, .058, 0], [.012, .110, .012], [0, .165, 0]], .0045, 5); b.col(C(DYE.madder)).tube(Array.from({ length: 11 }, (_, i) => [Math.sin(i / 10 * TAU) * .025, .006, Math.cos(i / 10 * TAU) * .025]), .0045, 5); });
  mk('f_caping', b => { // a plaited farmer's hat, worn low and a little to one side
    const R = .335, top = (r, a) => .150 * Math.pow(1 - r, 1.22) + .018 * (1 - r) - .012 * r + .006 * Math.sin(a * 3 + 1) * r;
    b.col(C(0xc09a5c)).weave(CLOTH.plait, 13, 56); b.surf((u, v) => { const a = v * TAU, r = .02 + u * .98; return [Math.sin(a) * r * R, top(r, a), Math.cos(a) * r * R]; }, 14, 60, (u) => mixc(C(0xa67d42), C(0xccaa6c), smooth(0, .8, u)), 0);
    b.col(C(0x7a5630)).weave(CLOTH.plait, 10, 40); b.surf((u, v) => { const a = -v * TAU, r = .02 + u * .97; return [Math.sin(a) * r * R, top(r, a) - .012, Math.cos(a) * r * R]; }, 8, 48, undefined, 0);
    b.weave(CLOTH.rope, 3, 40).col(C(0x6b4526)); b.tube(Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU; return [Math.sin(a) * R, top(1, a) - .004, Math.cos(a) * R]; }), .0085, 6); b.tube(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.sin(a) * R * .13, top(.13, a) + .003, Math.cos(a) * R * .13]; }), .007, 5); b.weave();
    b.col(C(0x5b3a22)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; b.tube([.12, .4, .7, .99].map(r => [Math.sin(a) * r * R, top(r, a) + .004, Math.cos(a) * r * R]), [.005, .0045, .004, .0035], 4); } b.push(aT(0, .166, 0)); b.lathe([[.030, -.012], [.022, .010], [.010, .022], [0, .036]], 10); b.pop();
    b.col(C(DYE.madder)).weave(CLOTH.linen, 3, 3); b.surf((u, v) => { const a = v * TAU, r = .355 + u * .095; return [Math.sin(a) * r * R, top(r, a) + .006, Math.cos(a) * r * R]; }, 2, 44, undefined, 0); b.weave();
  });
  /* Sekar: fitted turmeric kebaya, long indigo kain */
  const sekar = ringForm([...TOP({ w: .92, chest: .017 }), [-.030, 0, 0, .110, .086, .082], [-.070, 0, 0, .104, .082, .078]]);
  mk('f_top_sekar', b => {
    b.col(W1).weave(CLOTH.linen, 3, 3); b.surf(behind(crease(sekar, [[.84, .22, .0030], [.38, .15, .0020]], 4)), 36, 44, undefined, 0); b.weave();
  });
  mk('f_trim_sekar', b => {
    b.col(C(0xe6d6b0)).weave(CLOTH.tumpal, 26, 1);
    for (const s of [-1, 1]) wrapBand(b, sekar, t => [lerp(.092, .985, t), s * lerp(.115, .006, smooth(0, .42, t)) + s * .05 * smooth(.62, 1, t)], .013, .006, 34); b.weave(CLOTH.linen, 3, 3); b.col(C(0x7a2f24)); b.surf((u, v) => { const p = sekar(lerp(.122, .49, u), lerp(-.098, .098, v) * (1 - u)); return [p[0], p[1], p[2] + .004]; }, 8, 6, undefined, 1); b.weave();
    for (let i = 0; i < 3; i++) { const p = sekar(.60 + i * .085, 0); b.push(aT(p[0], p[1], p[2] + .012)).col(C(0xd8a040)); b.ball(.0085, 8, 1, 1, .6); b.pop(); } b.weave();
  });
  mk('f_sash_sekar', b => { b.col(W1).weave(CLOTH.linen, 3, 3); wrapBand(b, sekar, t => [lerp(.25, .83, smooth(0, 1, t)), lerp(-.23, -.79, t)], .040, .017, 24, .003); wrapBand(b, sekar, t => [lerp(.25, .83, smooth(0, 1, t)), lerp(-.23, .205, t)], .040, .017, 24, .003); b.weave(); });
  mk('f_kain_sekar', b => { buildKain(b, { low: -.745, flare: .034, w: .98, seam: .35, dip: 3.4, motif: CLOTH.kawung, su: 9, sv: 9, col: C(DYE.indigo), edge: C(0x6a4a2a), folds: .007 }); });
  mk('f_sleeve_sekar', b => { b.col(W1).weave(CLOTH.linen, 3, 3); b.surf(crease(ringForm([...CAP(.90), [-.080, 0, 0, .0465, .049, .047], [-.170, 0, 0, .040, .041, .041], [-.236, 0, 0, .0365, .036, .039], [-.258, 0, 0, .026, .026, .029], [-.268, 0, 0, .004, .004, .004]]), [[.86, .30, .0034], [.30, .18, .0018]], 1), 26, 16, undefined, 0); b.weave(); });
  mk('f_cuff_sekar', b => { b.col(W1).weave(CLOTH.linen, 3, 3); b.surf(crease(ringForm([[.030, 0, -.002, .004, .004, .004], [.022, 0, -.002, .022, .021, .025], [.002, 0, -.001, .0355, .034, .0405], [-.060, 0, 0, .038, .036, .037], [-.140, 0, 0, .033, .031, .032], [-.196, 0, 0, .035, .032, .033]]), [[.24, .26, .0032]], 3), 22, 16, (u) => u > .94 ? C(0xe6d6b0) : W1, 1); b.weave(); });
  /* Pak Made: open undyed shirt over a round belly, poleng cloth, udeng */
  const made = ringForm([...TOP({ w: 1.13, belly: .075 }), [-.030, 0, .004, .162, .172, .094], [-.090, 0, .002, .168, .165, .108], [-.140, 0, 0, .170, .150, .118], [-.146, 0, 0, .160, .140, .108]]);
  mk('f_top_made', b => {
    b.col([1, 1, 1]).weave(CLOTH.skin, 3, 3); b.surf((u, v) => { const p = made(u, v + .5); return [p[0] * .955, p[1], p[2] * .955]; }, 30, 36, undefined, 0);
  });
  mk('f_shirt_made', b => {
    b.col(C(0xb9aa86)).weave(CLOTH.linen, 3, 3); b.surf((u, v) => { const o = lerp(.052, .115, smooth(.05, .95, u)) * (1 + .1 * Math.sin(u * 9)), q = lerp(o, 1 - o * .72, v), p = made(u, q), k = 1.05 + .035 * u + .012 * Math.sin(q * 40 + u * 4) * u; return [p[0] * k, p[1], p[2] * k]; }, 28, 50, (u, v) => v < .035 || v > .965 || u > .96 ? C(0x7d6a48) : C(0xb9aa86), 1); b.weave();
  });
  mk('f_sleeve_made', b => { b.col(C(0xb9aa86)).weave(CLOTH.linen, 3, 3); b.surf(crease(ringForm([...CAP(1.16), [-.080, 0, 0, .063, .067, .065], [-.150, 0, 0, .067, .073, .071]]), [[.62, .40, .0036]], 5), 20, 18, u => u > .92 ? C(0x7d6a48) : C(0xb9aa86), 1); b.weave(); });
  mk('f_kain_made', b => { buildKain(b, { top: .10, low: -.56, w: 1.22, flare: .046, belly: .045, seam: -.25, dip: 1.2, motif: CLOTH.poleng, su: 13, sv: 26, col: C(0x8a8378), edge: C(DYE.madder) }); b.col(C(DYE.turmeric)).weave(CLOTH.linen, 3, 3); b.surf((u, v) => { const a = v * TAU, r = .166 + .010 * Math.sin(u * PI); return [Math.sin(a) * r, .100 - u * .070 + .006 * Math.sin(a * 2), Math.cos(a) * r * (Math.cos(a) > 0 ? 1.10 : .80) - .004]; }, 5, 40, undefined, 0); b.weave(); });
}
function buildHeadwear(mk, heads) {
  const C = hexLin, dark = C(0x1b1412);
  mk('f_hair_raya', b => { b.col(dark); hairShell(b, heads.raya, a => lerp(.232, .020, smooth(.25, .72, Math.abs(angDiff(a, 0)) / PI)) - .035 * bump2(Math.abs(angDiff(a, 0)) - 1.18, 0, .22, 1), .016); wisps(b, heads.raya, a => lerp(.232, .020, smooth(.25, .72, Math.abs(angDiff(a, 0)) / PI)) - .035 * bump2(Math.abs(angDiff(a, 0)) - 1.18, 0, .22, 1), {}); b.weave(CLOTH.hair, 1.2, 4); b.tube([[0, .085, -.118], [.008, .050, -.160], [.016, -.020, -.178], [.012, -.110, -.168], [.004, -.185, -.150], [0, -.215, -.142]], [.030, .036, .038, .030, .016, .002], 10); b.weave().col(C(DYE.madder)); b.push(aT(.002, .068, -.140), aRX(.9)); b.cyl(.036, .036, .018, 10); b.pop(); b.col(dark).weave(CLOTH.hair, 1, 4); for (const s of [-1, 1]) for (const [x, z, e, r] of [[0, 0, .092, .0072], [.004, .012, .120, .0056], [-.002, .022, .150, .0040]]) b.tube([[s * (.090 + x), .240, .046 + z], [s * (.107 + x), .205, .046 + z], [s * (.114 + x), lerp(.205, e, .55), .042 + z], [s * (.108 + x), e, .046 + z * 1.15]], [r, r * 1.05, r * .75, .0005], 5); b.weave(); b.col(C(DYE.soga)); for (const s of [-1, 1]) b.tube([[s * .118, .215, .004], [s * .110, .120, .016], [s * .070, .045, .040], [0, .018, .052]], .0042, 5); });
  mk('f_hair_sekar', b => { b.col(dark); hairShell(b, heads.sekar, a => lerp(.246, .030, smooth(.22, .70, Math.abs(angDiff(a, 0)) / PI)) + .010 * Math.cos(a * 2), .015, 3); wisps(b, heads.sekar, a => lerp(.246, .030, smooth(.22, .70, Math.abs(angDiff(a, 0)) / PI)) + .010 * Math.cos(a * 2), {}); b.weave(CLOTH.hair, 3, 6); b.push(aT(-.022, .110, -.170), aRX(.35)); b.ball(.070, 16, 1.18, .92, .72); b.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [Math.sin(a) * .052, Math.cos(a) * .040, -.036]; }), .015, 7); b.pop(); b.weave().col(C(0xb8862e)); b.tube([[-.115, .150, -.190], [.075, .085, -.205]], [.0045, .003], 5); b.ball(.001, 5);
    for (const [x, y, z, s, r] of [[-.112, .158, -.060, 1, .3], [-.122, .118, -.076, .78, 1.1]]) { b.push(aT(x, y, z), aRY(-PI / 2 - .25), aRZ(r), aS(s)); for (let k = 0; k < 5; k++) { b.push(aRZ(k / 5 * TAU)); b.surf((u, v) => { const q = Math.sin(PI * Math.pow(u, .75)) * .017, t = (v - .5) * 2; return [t * q + u * .006, u * .044, .006 + .010 * u * u + t * t * .003]; }, 6, 4, (u) => mixc(C(0xe8b64a), C(0xf0e8d6), smooth(.12, .55, u)), 1); b.pop(); } b.pop(); } });
  mk('f_hair_made', b => { b.col(C(0x5a524c)); hairShell(b, heads.made, a => lerp(.236, .045, smooth(.26, .66, Math.abs(angDiff(a, 0)) / PI)), .009, 5); });
  mk('f_udeng', b => { // Balinese head cloth: a wrapped band, a knot at the brow and one raised wing
    const f = heads.made; b.col(C(DYE.soga)).weave(CLOTH.parang, 1, 14); b.surf((u, v) => { const a = v * TAU, p = f(.40, v), y = lerp(.272 + .030 * Math.max(0, Math.sin(a - .5)), .208 - .006 * Math.cos(a), u), k = 1.13 + .06 * Math.sin(u * PI); return [p[0] * k, y, (p[2] + .012) * k - .012]; }, 8, 44, undefined, 1); b.weave(CLOTH.linen, 3, 3); b.surf((u, v) => { const a = v * TAU; return [Math.sin(a) * .112 * u, .284 + .026 * (1 - u * u) + .02 * u * Math.max(0, Math.sin(a - .5)), Math.cos(a) * .116 * u - .012]; }, 5, 24, undefined, 1);
    b.push(aT(.020, .246, .128)); b.ball(.019, 10, 1.25, .95, .7); b.pop(); for (const [dx, up, w, z] of [[.050, .052, .040, .006], [-.046, .030, .036, .010]]) b.surf((u, v) => { const q = Math.sin(PI * (.22 + u * .78)); return [.020 + dx * u + (v - .5) * w * q, .248 + up * u + (v - .5) * dx * .35 * q, .130 - z * u + Math.sin(v * 5 + u * 3) * .003]; }, 7, 5, undefined, 1); b.weave(); });
}
function buildLanternPole(mk) {
  const C = hexLin; // the lampkeeper's pole: bent bamboo, bound grip, an oiled-paper lamp on a cord
  mk('f_pole', b => { b.col(C(0x8d6b36)).weave(CLOTH.culm, 1, 3.1); b.tube([[0, -1.06, 0], [.004, -.50, .004], [0, .05, 0], [-.004, .52, -.004], [0, .80, .010], [0, .93, .060], [0, .985, .150], [0, .975, .235]], [.0175, .0170, .0165, .0150, .0135, .0120, .0105, .0085], 9); b.weave(CLOTH.rope, 2, 40).col(C(DYE.madder)); b.cyl(.0215, .0215, .17, 9, -.085); b.col(C(DYE.soga)).cyl(.020, .020, .030, 9, .72); b.weave().col(C(0x3a2a20)).cyl(.021, .017, .07, 9, -1.075); });
  mk('f_lamp', b => { b.col(C(DYE.ink)).tube([[0, 0, 0], [0, -.085, 0]], .0035, 4); b.col(C(0x4a2e1c)).weave(CLOTH.wood, 4, 4); b.lathe([[.0, -.080], [.030, -.088], [.074, -.122], [.070, -.130], [0, -.128]], 6); b.weave(CLOTH.paper, 1, 26); b.col([.92, .70, .42], 1); b.lathe([[.052, -.318], [.069, -.282], [.075, -.230], [.070, -.172], [.054, -.128]], 18); b.weave().col(C(0x4a2e1c)); b.cyl(.058, .050, .016, 12, -.334); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.tube([[Math.sin(a) * .056, -.128, Math.cos(a) * .056], [Math.sin(a) * .079, -.230, Math.cos(a) * .079], [Math.sin(a) * .055, -.322, Math.cos(a) * .055]], .0036, 4); } b.col(C(DYE.madder)); b.s = .02; b.tube([[0, -.334, 0], [0, -.400, 0]], [.006, .010], 5); b.s = 0; });
  mk('f_handlamp', b => { b.col(C(DYE.ink)).tube([[-.05, -.045, 0], [-.03, -.010, 0], [0, .004, 0], [.03, -.010, 0], [.05, -.045, 0]], .0036, 4); b.col(C(0x4a2e1c)).cyl(.052, .046, .018, 12, -.062); b.weave(CLOTH.paper, 1, 24); b.col([.92, .74, .48], 1); b.lathe(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [.050 + .066 * Math.sin(PI * t), -.300 + t * .240]; }), 20); b.weave().col(C(0x4a2e1c)).cyl(.046, .052, .018, 12, -.316); });
}
function buildFigures(mk) {
  const heads = { raya: buildHead(mk, 'raya', CLOTH.raya, { jaw: .98, cheek: 1, nose: 1 }), sekar: buildHead(mk, 'sekar', CLOTH.sekar, { jaw: .90, cheek: 1.1, nose: .88, wide: .97 }), made: buildHead(mk, 'made', CLOTH.made, { jaw: 1.20, cheek: 1.3, nose: 1.32, wide: 1.06 }) };
  buildLimbs(mk); buildCloths(mk); buildHeadwear(mk, heads); buildLanternPole(mk); buildVillagers(mk, heads);
}

/* ---------- posing ---------- */
const JADE = hexLin(DYE.jade), MADDER = hexLin(DYE.madder);
const COMPLEXION = { raya: hexLin(0xa9713f), sekar: hexLin(0xb67c4c), made: hexLin(0x835a3c) };
const BONE = { hip: .85, thigh: .400, shin: .385, ankle: .080, upper: .240, fore: .225 };
function boneTo(a, b, front, s) { // matrix at a whose -y points to b
  const y = vnorm([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), x = vnorm(vcross(y, front)), z = vcross(x, y); return [x[0] * s, y[0] * s, z[0] * s, a[0], x[1] * s, y[1] * s, z[1] * s, a[1], x[2] * s, y[2] * s, z[2] * s, a[2]];
}
function bend(a, t, l1, l2, hint) { // two-bone reach: returns [joint, reached end]
  let d = [t[0] - a[0], t[1] - a[1], t[2] - a[2]], L = Math.hypot(...d) || .001; const m = (l1 + l2) * .995; if (L > m) { d = d.map(v => v * m / L); L = m; } const u = d.map(v => v / L), k = vdot(hint, u), h = vnorm(hint.map((v, i) => v - u[i] * k)), c = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), s = Math.sqrt(1 - c * c); return [a.map((v, i) => v + (u[i] * c + h[i] * s) * l1), a.map((v, i) => v + d[i])];
}
const aDir = (m, x, y, z) => vnorm([m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z]);
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// How each person stands when nobody is hurrying them. Feet are [x, z, turn]; hands are points in body space (right hand first).
const STANCE = {
  raya: { feet: [[-.078, -.020, -.28], [.098, .045, .34]], sway: -.024, tilt: .055, turn: .10, lean: -.02, hands: [[-.250, 1.075, .205], [.085, 1.085, .155]], palm: 1 },
  sekar: { feet: [[-.070, .035, -.22], [.070, -.020, .16]], sway: .022, tilt: -.050, turn: -.12, lean: .01, hands: [[-.030, .905, .285], [.115, 1.115, .300]] },
  sekarTalk: { feet: [[-.070, .035, -.22], [.070, -.020, .16]], sway: .022, tilt: -.050, turn: -.04, lean: .02, hands: [[-.175, 1.075, .255], [.255, .835, .090]] },
  made: { feet: [[-.096, .000, -.42], [.100, .016, .46]], sway: -.012, tilt: .020, turn: .04, lean: -.075, hands: [[-.045, .915, -.225], [.050, .945, -.235]] },
  madeTalk: { feet: [[-.096, .000, -.42], [.100, .016, .46]], sway: -.012, tilt: .020, turn: .06, lean: -.05, hands: [[-.235, 1.080, .270], [.050, .930, -.225]] }
};
const Swing = { x: 0, z: 0, vx: 0, vz: 0, px: 0, pz: 0, t: 0 }; // the lamp swings on its cord
function swingLamp(tip) {
  const dt = clamp(E.time - Swing.t, 0, .05); Swing.t = E.time; if (dt <= 0) return; const ax = clamp((tip[0] - Swing.px) / dt, -12, 12), az = clamp((tip[2] - Swing.pz) / dt, -12, 12); Swing.px = tip[0]; Swing.pz = tip[2];
  for (const [k, v, a] of [['x', 'vx', ax], ['z', 'vz', az]]) { Swing[v] += (-Swing[k] * 34 - Swing[v] * 2.6 - (a - (Swing['l' + k] || 0)) * 1.1 + Math.sin(E.time * 1.9 + (k === 'x' ? 0 : 2)) * .55) * dt; Swing[k] = clamp(Swing[k] + Swing[v] * dt, -.9, .9); Swing['l' + k] = a; }
}

/* ---------- signs of life ---------- */
// Everything here follows from the clock and a seed; only talking and resting are remembered, so they can ease in and out.
const LIFE = new Map(), MOOD = { raya: .42, sekar: .50, made: .40, sari: .65, lad: .65 };
const dice = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const face = (gx, gy, shut, grin, say, brow) => { const q = (v, n) => Math.round(clamp(v, 0, 1) * n); return q(gx * .5 + .5, 30) + 32 * (q(gy * .5 + .5, 6) + 8 * (q(shut, 7) + 8 * (q(grin, 7) + 8 * (q(say, 7) + 8 * q(brow * .5 + .5, 6))))); };
function aliveness(key, pose, seed, t, { talk: talking, wave, job }, still) {
  let L = LIFE.get(key); if (!L) LIFE.set(key, L = { t: E.time, talk: 0, rest: 0, wave: 0, work: job ? 1 : 0, w: 0 }); const dt = clamp(E.time - L.t, 0, .1), s = seed * 7.3 + 1; L.t = E.time;
  for (const [k, on] of [['talk', talking], ['wave', wave && t % 8 < 3], ['work', job && !talking]]) L[k] = clamp(L[k] + (on ? dt : -dt) * 2.2, 0, 1); const ease = x => x * x * (3 - 2 * x), tk = ease(L.talk); L.rest = still > .97 && !talking ? L.rest + dt : 0;
  /* the eyes jump to something new, then the head follows part of the way */
  const c = t / 2.3 + dice(s), n = Math.floor(c), q = (c - n) * 2.3, calm = lerp(1, .30, tk), spot = k => dice(k * 1.7 + s) < .42 ? [0, 0] : [(dice(k * 2.3 + s) * 2 - 1) * .8 * calm, (dice(k * 3.1 + s) - .55) * 1.1 * calm], a = spot(n - 1), b = spot(n), jump = smooth(0, .07, q), turn = smooth(.05, 1.0, q), hx = lerp(a[0], b[0], turn), hy = lerp(a[1], b[1], turn);
  let gx = (lerp(a[0], b[0], jump) - hx * .45) * still, gy = (lerp(a[1], b[1], jump) - hy * .45) * still, look = hx * .17 * still, nod = -hy * .07 * still, lean = 0;
  /* blinks come at uneven intervals, sometimes twice */
  const bc = t / 3.3 + dice(s + 5), bn = Math.floor(bc), bq = (bc - bn) * 3.3 - dice(bn + s) * 2.4, lid = x => x > 0 && x < .22 ? Math.pow(Math.sin(x / .22 * PI), .7) : 0, shut = Math.max(lid(bq), dice(bn * 1.3 + s) > .8 ? lid(bq - .32) : 0);
  /* weight goes from one leg to the other */
  const wc = t / 12 + dice(s + 2), wf = wc - Math.floor(wc), shift = smooth(0, .13, wf) * smooth(.64, .51, wf);
  /* a small habit once in a while */
  const list = HABIT[pose], T = 13, gt = L.rest - 3 - dice(s + 9) * 5; if (list && gt > 0 && !(L.w > 0 && L.stop)) { const i = Math.floor(gt / T), at = gt - i * T; L.g = list[(i + Math.floor(seed)) % list.length]; L.w = smooth(0, .8, at) * smooth(L.g.len, L.g.len - .8, at); L.stop = 0; } else { L.stop = 1; L.w = Math.max(0, L.w - dt * 2.4); } const g = L.g, w = L.w; // an interrupted habit eases out
  if (w > 0) { look = lerp(look, g.look || 0, w); nod = lerp(nod, g.nod || 0, w); lean = (g.lean || 0) * w; gx = lerp(gx, g.gx || 0, w); gy = lerp(gy, g.gy || 0, w); }
  const word = tk > .4 && Math.sin(t * 1.9) > -.72 ? clamp(.42 + .5 * Math.sin(t * 15) + .42 * Math.sin(t * 9.3), 0, 1) * tk : 0;
  return { talk: tk, wave: ease(L.wave), work: ease(L.work), shift, look, nod, lean, hand: g && g.hand !== undefined ? g.hand : -1, to: g && g.to, w, gx, gy, shut, word, brow: tk * .7 * Math.max(0, Math.sin(t * 1.15)) + gy * .35 };
}

const NO_SHADOW = /_(hair|hand|grip|sandal|gourd|cuff|udeng|trim|sash)/;
function figure(o) {
  const wear = o.pal, who = wear.fig, hero = wear.hero, cut = wear.cut || who, mask = wear.head || who, pose = wear.pose || who, tint = wear.skin || COMPLEXION[who], s = o.s || 1, t = E.time + (o.seed || 0), sp = o.spd || 0, ph = o.ph || 0, go = clamp(sp / 3.2, 0, 1), run = smooth(5.2, 9, sp), B = BONE, one = [1, 1, 1], dye = wear.dye || {}, shirt = dye.shirt || (who === 'sekar' ? JADE : one);
  const flying = o.glide, free = !(o.air || o.glide || o.swim || o.sit || o.roll), still = (1 - go) * (free && !(o.atk > 0) ? 1 : 0), breath = Math.sin(t * 1.5 - .5 * Math.sin(t * 1.5)), life = aliveness(wear, pose, o.seed || 0, t, o, still), tk = life.talk;
  const rest = STANCE[pose], say = STANCE[pose + 'Talk'], keep = rest.keep || [0, 0], sf = keep[0] || keep[1] ? lerp(.45, 1, life.shift) : lerp(-.60, 1, life.shift), mixS = k => lerp(rest[k], say ? say[k] : rest[k], tk), st = { feet: rest.feet, grip: rest.grip, rod: rest.rod, sway: mixS('sway') * sf, tilt: mixS('tilt') * sf, turn: mixS('turn'), lean: mixS('lean') + life.lean * still, hands: rest.hands.map((h, i) => say ? mix3(h, say.hands[i], tk) : h) };
  const away = Math.hypot(o.x - Cam.eye[0], o.y - Cam.eye[1], o.z - Cam.eye[2]), lod = away > 11 ? '_l' : '', shade = away < 45; // past eleven metres a lighter model looks the same
  const D = (n, m, c = one, e = 0) => { if (!BATCH[n + '_l']) return draw(n, m, c[0], c[1], c[2], e); draw(n + lod, m, c[0], c[1], c[2], e, 0); if (shade && !NO_SHADOW.test(n)) castShadow(n + '_l', m); };
  contactShade(o.x, o.y, o.z, .44 * s, !free);
  /* where the hips are */
  let root = aTRS(o.x, o.y, o.z, 0, o.yaw, o.bank || 0, s), hy = B.hip + (who === 'raya' ? .012 : -.012) * (1 - go) - go * .032 - run * .035, lean = lerp(st.lean, .05 + run * .20 + (pose === 'elder' ? .22 : 0), go) + (o.lean || 0);
  if (o.roll) { root = aMul(aT(o.x, o.y + .55 * s, o.z), aMul(aRY(o.yaw), aMul(aRX(o.roll * TAU), aT(0, -.55 * s, 0)))); hy = .52; lean = .9; }
  if (flying) { root = aMul(aT(o.x, o.y + 1.15, o.z), aMul(aRY(o.yaw), aMul(aRZ(o.bank || 0), aMul(aRX(.62), aT(0, -1.15, 0))))); lean = .10; }
  if (o.swim) { root = aMul(aT(o.x, o.y + .78, o.z), aMul(aRY(o.yaw), aMul(aRZ(Math.sin(ph) * .10), aMul(aRX(1.18), aT(0, -1.0, 0))))); lean = -.12; }
  if (o.sit) hy = (o.sitH || .4) + .10;
  const step = (ph / TAU) % 1, bounce = Math.abs(Math.sin(ph)) * (.022 + .035 * run) * go, sway = lerp(st.sway, Math.cos(ph) * .020, go), tilt = lerp(st.tilt, Math.cos(ph) * .045, go), twist = lerp(st.turn, Math.sin(ph) * (.12 + .14 * run), go);
  const pel = aMul(root, aTRS(sway * (free ? 1 : 0), hy + bounce - .004 * still * Math.sin(life.shift * PI), 0, 0, twist * .7, tilt)), chest = aMul(pel, aTRS(0, B.hip * .14, 0, lean - breath * .010 * still, -twist * 1.5, -tilt * 1.55)), air = breath * (.35 + .65 * still) * (1 + run), torso = aMul(chest, aTRS(0, .002 * air, .002 * air, 0, 0, 0, 1 + .008 * air, 1 + .003 * air, 1 + .026 * air)); // the ribs fill, the hips stay
  /* head */
  const nod = (o.nod || 0) - lean * .75 - (o.swim ? .75 : 0) - (flying ? .45 : 0) + life.nod + tk * Math.sin(t * 2.3) * .05, look = (o.look || 0) + twist * .8 + life.look, head = aMul(chest, aTRS(0, .338 + .003 * air, -.004, nod, look, tilt * .7 - life.look * .22 + tk * Math.sin(t * 1.3) * .035, wear.big || 1));
  D('f_head_' + mask, head, tint, face(life.gx, life.gy, life.shut, MOOD[mask] + tk * .20 + life.wave * .3 - (o.atk > 0 ? .3 : 0), life.word, o.atk > 0 ? -.7 : life.brow)); D('f_hair_' + (wear.hair || who), head, dye.cloth);
  /* clothes on the body */
  D('f_top_' + cut, torso, who === 'made' ? tint : shirt); if (who === 'made') D('f_shirt_made', torso, shirt); if (who === 'sekar') { D('f_trim_sekar', torso); D('f_sash_sekar', torso, dye.sash || MADDER); }
  if (wear.capped) D('f_caping', aMul(head, aTRS(0, .216, -.024, -.12, 0, .05))); else if (who === 'made' || wear.hat) D('f_udeng', head, dye.hat);
  const stride = go * Math.abs(Math.cos(ph)) * (who === 'raya' ? .34 + run * .30 : .16), kain = aMul(pel, o.sit ? aTRS(0, .02, .05, -1.02, 0, 0, 1.16, .84, 1.42) : flying || o.air ? aTRS(0, 0, -.01, .16, 0, 0, 1, 1, 1.12) : aTRS(0, 0, who === 'raya' ? .010 : 0, -.02 * go, 0, Math.sin(ph) * .03 * go - tilt * .75, 1 + go * .05, 1, (who === 'raya' ? 1.15 : 1) + stride)); D('f_kain_' + (wear.kain || who), kain, dye.kain);
  if (hero) {
    D('f_sling', torso, hexLin(DYE.madder)); D('f_caping', aMul(head, aTRS(.004, .222, -.030, -.19, .4, -.075))); D('f_gourd', aMul(pel, aTRS(.150, -.010, -.050, Math.sin(ph) * .20 * go, .3, .10 + Math.sin(ph) * .08 * go)));
    let m = aMul(chest, aTRS(-.135, .045, -.072, 0, .55, 0)); const fl = clamp(.05 + go * .42 + run * .45 + (o.air ? .7 : 0) + (flying ? .55 : 0), 0, 1.35), wind = .05 + E.wind * .05; for (let k = 0; k < 4; k++) { m = aMul(m, aRX(fl * (k ? .20 : .62) + Math.sin(t * (2.2 + fl * 4) - k * 1.0) * (wind + .07 * fl))); if (k === 3) D('f_tailend', m, hexLin(DYE.madder)); else D('f_tail', m, hexLin(DYE.madder)); m = aMul(m, aT(0, -.123, 0)); }
  }
  /* legs */
  const lad = cut === 'lad'; // a boy's kain is long: his thighs never show
  const R3 = (x, y, z) => aPt(root, x, y, z), fwd = aDir(root, 0, 0, 1);
  for (const [i, sd] of [[0, -1], [1, 1]]) {
    const c = (step + i * .5) % 1, hold = lerp(.60, .40, run), A = (who === 'raya' ? .30 : .20) + .16 * run; let z, y = 0, pitch = 0, turn = lerp(st.feet[i][2], sd * .10, go), x = lerp(st.feet[i][0], sd * .075, go);
    if (c < hold) { z = A * (1 - 2 * c / hold); pitch = -.30 * smooth(.16, 0, c / hold) + .55 * smooth(.62, 1, c / hold); y = .07 * smooth(.62, 1, c / hold); } else { const w = (c - hold) / (1 - hold); z = -A + 2 * A * smooth(0, 1, w); y = (.09 + .17 * run) * Math.sin(PI * w) + .07 * (1 - w); pitch = lerp(.75, -.30, w); }
    z = lerp(st.feet[i][1], z, go); y *= go; pitch *= go; let ank = [x, B.ankle + y, z], knee = [sd * .05 + turn * .16, .05, 1];
    if (o.air) { ank = [sd * .10, sd > 0 ? .34 : .16, sd > 0 ? .10 : -.26]; pitch = .5; } if (flying) { ank = [sd * .075, .10 + Math.sin(t * 1.7 + sd) * .02, -.10]; pitch = .9; } if (o.sit) { ank = [sd * .13, hy - .34, .42]; pitch = -.1; } if (o.swim) { ank = [sd * .10, .12, Math.sin(t * 9 + sd * 1.6) * .16]; pitch = 1.1; } if (o.roll) { ank = [sd * .10, .26, .22]; }
    const hip = aPt(pel, sd * .074, -.02, 0), [kn, an] = bend(hip, R3(...ank), B.thigh * s, B.shin * s, aDir(root, ...knee)), kf = aDir(root, turn * .8, .02, 1);
    if (who === 'raya' && !lad || o.sit || o.air || flying) D('f_legU', boneTo(hip, kn, kf, s), tint); if (who !== 'sekar') D('f_legL', boneTo((who === 'made' || lad) && !o.sit ? mix3(mix3(hip, an, .52), kn, lad ? go * .5 : 0) : kn, an, kf, s), tint); const ft = aMul(aMul(root, aRY(turn)), aRX(pitch)); ft[3] = an[0]; ft[7] = an[1]; ft[11] = an[2]; D('f_foot', ft, tint); if (who !== 'sekar') D('f_sandal', ft);
  }
  /* arms */
  const w = who === 'made' ? 1.13 : who === 'sekar' ? .92 : 1, pole = o.hold === 'staff', hands = st.hands.map(h => h.slice()), tw = Math.sin(ph); let dir = [-.05, 1, .035], grip = [0, 0];
  if (!keep[1]) hands[1] = mix3(hands[1], [.235 - .05 * run, .80 + .16 * run + .05 * tw * tw, .06 - tw * (.24 + .10 * run)], go); if (!hero && !keep[0]) hands[0] = mix3(hands[0], [-.235 + .05 * run, .80 + .16 * run, .06 + tw * (.24 + .10 * run)], go);
  if (st.grip) grip = st.grip.slice(); if (wear.carry === 'lamp') { grip[1] = 1; hands[1][1] += Math.sin(t * .9) * .006; } if (tk > .01 && !hero && !keep[0]) { if (who !== 'made') hands[0] = mix3(hands[0], [-.190, 1.060, .265], .8 * tk); hands[0][1] += Math.sin(t * 2.0) * .028 * tk; hands[0][0] -= Math.max(0, Math.sin(t * 1.15)) * .035 * tk; }
  const busyHand = life.w > 0 && !keep[life.hand] ? life.hand : -1, hw = life.w * still; if (busyHand >= 0) { const h = hands[busyHand] = mix3(hands[busyHand], life.to, hw), out = 4 * hw * (1 - hw); h[0] += (busyHand ? .07 : -.07) * out; h[2] += .13 * out; } // the hand swings out round the shoulder if (life.wave > .01 && !keep[1]) hands[1] = mix3(hands[1], [.285 + Math.sin(t * 7) * .045, 1.360, .150], life.wave);
  if (pole) { grip[0] = 1; hands[0] = mix3(hands[0], [-.215 + .03 * run, 1.02 + .05 * run + .012 * Math.sin(ph * 2), .185 + tw * .030], go); dir = mix3(dir, [-.24, 1, -.52 - run * .55], go); if (!free || flying) dir = [-.25, 1, -.4]; }
  if (o.air) { hands[0] = [-.30, 1.18, .16]; hands[1] = [.36, 1.22, .06]; } if (o.roll) { hands[0] = [-.16, .62, .30]; hands[1] = [.16, .62, .30]; }
  const work = life.work * still; if (work > .01) { const k = Math.pow(Math.abs(Math.sin(t * 2.4)), 1.6); hands[0] = mix3(hands[0], [-.10, 1.00 + .26 * k, .27 - .05 * k], work); hands[1] = mix3(hands[1], [.13, 1.00, .28], work); } // busy hands
  if (o.sit) { hands[0] = [-.20, hy + .16, .30]; hands[1] = [.20, hy + .16, .30]; } if (o.swim) { hands[0] = [-.26, 1.25 + Math.sin(ph) * .32, .12 + Math.cos(ph) * .22]; hands[1] = [.26, 1.25 - Math.sin(ph) * .32, .12 - Math.cos(ph) * .22]; }
  if (o.atk > 0 && pole) { const k = smooth(.08, .62, 1 - o.atk), f = o.combo % 2 ? -1 : 1, a = lerp(-1.55, 1.25, k) * f; hands[0] = [-.06 + Math.sin(a) * .30, 1.10 + .10 * (1 - k), .20 + Math.cos(a) * .20]; hands[1] = [.10 + Math.sin(a) * .20, 1.04, .26]; dir = [Math.sin(a) * 1.2, .28 + .5 * (1 - k), Math.cos(a) * 1.2]; }
  const hold = {}; for (const [i, sd] of [[0, -1], [1, 1]]) {
    const sh = aPt(chest, sd * (.148 * w + .0015 * air), .240 + .004 * air + clamp((hands[i][1] - 1.16) * .12, 0, .045), -.020); let goal = R3(...hands[i]); if (flying) goal = aPt(aTRS(o.x, o.y + 2.0, o.z, -.06, o.yaw, o.bank || 0, 1), sd * .46, -.30, .18);
    const back = pose === 'made' ? (1 - go) * (i ? 1 : 1 - Math.max(tk, busyHand === 0 ? hw : 0)) : 0, [el, wr] = bend(sh, goal, B.upper * s, B.fore * s, aDir(root, sd * lerp(.75, 1, back), lerp(-.55, .1, back), lerp(-.55, -.25, back))), front = aDir(root, sd * .5, .25, 1), sl = 'f_sleeve_' + cut, side = i ? 'L' : 'R';
    D('f_armU', boneTo(sh, el, front, s), tint); D(sl, boneTo(sh, el, front, s), shirt); D('f_armL', boneTo(el, wr, front, s), tint); if (who === 'sekar') D('f_cuff_sekar', boneTo(el, wr, front, s), shirt);
    const fore = vnorm([wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]]); let axis; if (grip[i] && (hero || st.rod) || flying) { axis = flying ? aDir(root, 1, 0, 0) : aDir(root, ...dir).map(v => -v); } else if (grip[i]) axis = aDir(root, 1, 0, .2); else axis = i ? aDir(root, 0, -.1, 1) : aDir(root, 0, .1, -1);
    if (!grip[i] && i === 1 && hero) axis = vnorm(mix3(axis, aDir(root, -.35, .95, .1), still)); if (!grip[i] && i === 0 && !hero) axis = vnorm(mix3(axis, aDir(root, -.75, -.1, -.6), tk)); if (busyHand === i && !grip[i]) axis = vnorm(mix3(axis, aDir(root, -.9, .1, sd * .25), hw)); if (i === 1 && life.wave > .01 && !grip[1]) axis = vnorm(mix3(axis, aDir(root, 1, 0, -.1), life.wave));
    const y = fore.map(v => -v), z = vnorm(vcross(axis, y)), x = grip[i] || flying ? axis : vcross(y, z), y2 = grip[i] || flying ? vcross(z, x) : y, m = [x[0] * s, y2[0] * s, z[0] * s, wr[0], x[1] * s, y2[1] * s, z[1] * s, wr[1], x[2] * s, y2[2] * s, z[2] * s, wr[2]]; D((grip[i] || flying ? 'f_grip' : 'f_hand') + side, m, tint); hold[side] = m;
  }
  /* what they carry */
  const upright = (n, p, k = 1) => D(n, aTRS(p[0], p[1], p[2], 0, o.yaw, 0, s * k));
  if (wear.carry === 'cane') { const g = aPt(hold.R, 0, -.085, .028); upright('f_cane', [g[0], Math.max(g[1], o.y + .81 * s), g[2]], (g[1] - o.y) / s / .83); }
  if (wear.carry === 'tower') upright('f_tower', aPt(head, 0, .312, -.014));
  if (wear.carry === 'pannier') D('f_pannier', aMul(pel, aTRS(.262, .075, .060, 0, .4, -.10)));
  if (wear.carry === 'yoke') { const q = aPt(chest, -.118, .318, -.015); D('f_yoke', aTRS(q[0], q[1] + Math.abs(Math.sin(ph)) * .02 * go, q[2], Math.sin(ph * 2) * .03 * go, o.yaw - .10, 0, s)); }
  if (wear.carry === 'lamp') { const q = aPt(hold.L, 0, -.090, .026), m = aTRS(q[0], q[1], q[2], Math.sin(t * 1.3) * .05, o.yaw, Math.sin(t * 1.1) * .06, s); D('f_handlamp', m, one, .75); return null; }
  if (o.hold === 'ladle') { const g = aPt(hold.R, 0, -.085, .028); D('ladle', aTRS(g[0], g[1], g[2], .9, o.yaw, .3, .62)); }
  if (o.hold === 'rod') { const g = aPt(hold.R, 0, -.085, .028), tip = aPt(aTRS(g[0], g[1], g[2], .95 + Math.sin(t * .8) * .015, o.yaw, 0, 1), 0, 2.4, 0); D('rod', aTRS(g[0], g[1], g[2], .95 + Math.sin(t * .8) * .015, o.yaw, 0, 1)); draw('lampline', aTRS(tip[0], tip[1], tip[2], PI / 2, 0, 0, .35, .35, tip[1] + .3), 1, 1, 1, 0); }
  if (!pole) return null;
  const g = aPt(hold.R, 0, -.085, .028), up = aDir(root, ...dir), tipF = flying || !free ? aDir(root, 0, 0, -1) : go > .5 ? aDir(root, .2, -.4, -1) : aDir(root, -.25, 0, 1), z = vnorm(tipF.map((v, i) => v - up[i] * vdot(tipF, up))), x = vcross(up, z), base = go < .5 && free && !(o.atk > 0) ? g[1] - (o.y + 1.075 * s * up[1]) : 0;
  const pm = [x[0] * s, up[0] * s, z[0] * s, g[0] - up[0] * base, x[1] * s, up[1] * s, z[1] * s, g[1] - up[1] * base, x[2] * s, up[2] * s, z[2] * s, g[2] - up[2] * base]; D('f_pole', pm);
  const tip = aPt(pm, 0, .972, .232); swingLamp(tip); const lm = aMul(aT(...tip), aMul(aRZ(Swing.x), aMul(aRX(-Swing.z), aMul(aRY(o.yaw), aS(s))))); D('f_lamp', lm, one, .85 + .25 * E.night); return aPt(lm, 0, -.23, 0);
}
