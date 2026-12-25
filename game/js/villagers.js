'use strict';
/* LENTERA: the people of the island: what each one wears, carries and how they stand */

/* ---------- wardrobe ---------- */
// fig is the build of the body, cut the shape of the clothes. Dyes are plant dyes: indigo, soga brown, madder, turmeric, leaf.
const BROWN = { fair: hexLin(0xb98050), warm: hexLin(0xa46b3c), deep: hexLin(0x8d6343), old: hexLin(0x9c6e4c) };
const WARDROBE = {
  sari: { fig: 'sekar', head: 'sari', hair: 'sari', pose: 'elder', carry: 'cane', kain: 'soga', skin: BROWN.old, dye: { shirt: hexLin(0x4c2f45), sash: hexLin(0xb0823a) } },
  jati: { fig: 'made', dye: { shirt: [.34, .42, .60], kain: [1, .60, .40] } },
  tini: { fig: 'sekar', hair: 'cloth', pose: 'busy', kain: 'mega', skin: BROWN.warm, dye: { shirt: hexLin(0x7d4a3c), sash: hexLin(0xcbb68c), cloth: hexLin(0xa98a55) } },
  loka: { fig: 'made', kain: 'plaid', skin: BROWN.warm, dye: { shirt: [.22, .62, .92], kain: hexLin(0x6b2f3c), hat: [1.6, 1.15, .6] } },
  bima: { fig: 'raya', cut: 'lad', head: 'lad', hair: 'lad', pose: 'lad', kain: 'lad', big: 1.24, skin: BROWN.deep, dye: { shirt: hexLin(0x9d7a45), kain: hexLin(0x2f4a63) } },
  dewi: { fig: 'sekar', hair: 'long', pose: 'folded', kain: 'mega', skin: BROWN.fair, dye: { shirt: hexLin(0x84504b), sash: hexLin(0xc09445) } },
  tani: { fig: 'made', capped: 1, kain: 'plaid', skin: BROWN.deep, dye: { shirt: [1.1, 1.1, 1.05], kain: hexLin(0x5d5338) } },
  kirana: { fig: 'sekar', hair: 'long', pose: 'folded', kain: 'soga', skin: BROWN.warm, dye: { shirt: hexLin(0x4f6438), sash: hexLin(0xa8542a) } },
  ujang: { fig: 'made', capped: 1, dye: { shirt: [.62, .50, .36], kain: [.60, .74, .92] } },
  rini: { fig: 'sekar', pose: 'hip', carry: 'pannier', skin: BROWN.warm, dye: { shirt: hexLin(0x435a70), sash: hexLin(0xb0823a) } },
  joko: { fig: 'raya', cut: 'lad', head: 'lad', hair: 'lad', pose: 'lad', kain: 'lad', hat: 1, skin: BROWN.warm, dye: { shirt: hexLin(0x744637), kain: hexLin(0x4a4a34) } },
  wulan: { fig: 'sekar', pose: 'tower', carry: 'tower', kain: 'soga', skin: BROWN.fair, dye: { shirt: hexLin(0xcdbd98), sash: hexLin(0xb58a34) } },
  bagas: { fig: 'raya', cut: 'lad', head: 'lad', hair: 'lad', pose: 'yoke', carry: 'yoke', kain: 'lad', capped: 1, skin: BROWN.deep, dye: { shirt: hexLin(0x5a6552), kain: hexLin(0x6a3b25) } },
  laras: { fig: 'sekar', hair: 'cloth', pose: 'folded', skin: BROWN.deep, dye: { shirt: hexLin(0x5f4854), sash: hexLin(0xc0a878), cloth: hexLin(0xa27550) } },
  sekar: { fig: 'sekar', carry: 'lamp' }, made: { fig: 'made' }
};
const HERO = { fig: 'raya', hero: 1 };

// keep: this hand holds something and does not swing. grip: the fingers close. rod: the hand is closed round something upright.
Object.assign(STANCE, {
  elder: { feet: [[-.080, .030, -.30], [.082, -.010, .30]], sway: .010, tilt: -.020, turn: .05, lean: .27, hands: [[-.205, .845, .300], [.120, .960, .200]], keep: [1, 0], grip: [1, 0], rod: 1 },
  folded: { feet: [[-.066, -.012, -.16], [.072, .034, .24]], sway: -.022, tilt: .050, turn: .10, lean: .00, hands: [[-.012, .955, .225], [.040, .930, .240]] },
  busy: { feet: [[-.090, .020, -.20], [.090, -.014, .22]], sway: .008, tilt: -.015, turn: -.06, lean: .10, hands: [[-.150, 1.02, .270], [.130, 1.00, .280]] },
  hip: { feet: [[-.072, .036, -.20], [.074, -.016, .18]], sway: -.030, tilt: .070, turn: .06, lean: .00, hands: [[-.215, .835, .060], [.315, 1.010, .170]], keep: [0, 1] },
  tower: { feet: [[-.070, .010, -.16], [.070, .010, .16]], sway: .004, tilt: -.008, turn: .03, lean: -.03, hands: [[-.225, .820, .070], [.205, 1.560, .110]], keep: [0, 1] },
  yoke: { feet: [[-.088, .050, -.20], [.088, -.036, .24]], sway: .010, tilt: -.030, turn: -.05, lean: .06, hands: [[-.150, 1.330, .260], [.225, .800, .060]], keep: [1, 0], grip: [1, 0] },
  lad: { feet: [[-.086, -.016, -.30], [.104, .030, .36]], sway: -.026, tilt: .060, turn: .08, lean: -.02, hands: [[-.235, .795, .060], [.060, .985, -.170]] }
});

/* ---------- small habits ---------- */
// Now and then a person at rest does one of these: which hand, where it goes, what the head and eyes do, and for how long.
const HABIT = {
  raya: [{ hand: 1, to: [.212, 1.500, .205], len: 2.8, nod: .06, look: .10, gy: -.4 }, { nod: -.20, look: .34, gx: .5, gy: .9, len: 3.4 }, { hand: 1, to: [-.045, 1.165, .165], len: 2.4, nod: .16, look: -.06, gy: -.8 }],
  sekar: [{ hand: 1, to: [.075, 1.225, .315], len: 3.6, nod: .10, look: .16, gx: .3, gy: -.3 }, { hand: 0, to: [-.205, 1.335, -.005], len: 2.6, nod: .08, look: -.10, gy: -.5 }],
  made: [{ hand: 0, to: [-.075, 1.215, .190], len: 3.2, nod: .10, look: .10, gx: .4 }, { len: 2.6, nod: -.10, look: .22, gx: .5, gy: .7, lean: -.03 }],
  elder: [{ hand: 1, to: [.055, 1.085, .175], len: 3.0, nod: .12, look: .06, gy: -.3 }, { len: 2.8, nod: .10, look: -.20, gx: -.5 }],
  folded: [{ hand: 0, to: [-.205, 1.335, -.005], len: 2.6, nod: .06, look: -.12, gy: -.5 }, { len: 3.0, nod: -.05, look: .26, gx: .7, gy: .3 }],
  busy: [{ len: 2.6, nod: -.12, look: .24, gx: .6, gy: .4 }],
  hip: [{ hand: 0, to: [-.165, 1.470, .130], len: 2.4, nod: .06, look: -.10 }, { len: 2.6, nod: .18, look: .34, gx: .6, gy: -.6 }],
  tower: [{ len: 2.6, look: .16, gx: .7 }, { len: 2.4, look: -.14, gx: -.7 }],
  yoke: [{ hand: 1, to: [.165, 1.470, .130], len: 2.6, nod: .08, look: .08 }],
  lad: [{ hand: 0, to: [-.175, 1.395, .070], len: 2.4, nod: .10, look: -.12, gy: .4 }, { len: 2.2, nod: -.08, look: .28, gx: .8, gy: .5, lean: -.02 }]
};

/* ---------- heads and hair ---------- */
function buildVillagers(mk, heads) {
  const C = hexLin, W1 = [1, 1, 1], dark = C(0x1b1412), women = heads.sekar;
  heads.sari = buildHead(mk, 'sari', CLOTH.sari, { jaw: .96, cheek: 1.5, nose: 1.0, wide: .97 }); heads.lad = buildHead(mk, 'lad', CLOTH.raya, { jaw: 1.10, cheek: .9, nose: 1.12, wide: 1.02 });
  const line = (front, back) => a => lerp(front, back, smooth(.22, .70, Math.abs(angDiff(a, 0)) / PI)) + .010 * Math.cos(a * 2);
  mk('f_hair_sari', b => { b.col(C(0x8d857b)); hairShell(b, heads.sari, line(.250, .030), .013, 2); wisps(b, heads.sari, line(.250, .030), { seed: 8 }); b.weave(CLOTH.hair, 3, 6); b.push(aT(0, .150, -.158), aRX(.2)); b.ball(.056, 14, 1.15, .95, .74); b.pop(); b.weave().col(C(DYE.soga)).tube([[-.090, .185, -.180], [.090, .120, -.185]], [.0045, .003], 5); });
  mk('f_hair_long', b => { b.col(dark); hairShell(b, women, line(.244, .030), .016, 4); wisps(b, women, line(.244, .030), { seed: 5 }); b.weave(CLOTH.hair, 1.2, 5); const plait = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [.018 * Math.sin(t * 5) - .02, lerp(.090, -.330, t), -.118 - .058 * Math.sin(Math.min(1, t * 3) * PI / 2) + .030 * t]; }); b.tube(plait, plait.map((_, i) => i > 13 ? .004 : (.034 - .012 * i / 14) * (1 + .20 * Math.sin(i * 2.4))), 9); b.weave(CLOTH.linen, 3, 3).col(C(DYE.madder)); b.push(aT(plait[12][0], plait[12][1], plait[12][2])); b.ball(.026, 8, 1, .7, 1); b.pop(); b.weave(); });
  mk('f_hair_lad', b => { b.col(dark); hairShell(b, heads.lad, a => lerp(.236, .070, smooth(.24, .62, Math.abs(angDiff(a, 0)) / PI)) + .012 * Math.sin(a * 5), .017, 7); const brow = a => lerp(.236, .070, smooth(.24, .62, Math.abs(angDiff(a, 0)) / PI)) + .012 * Math.sin(a * 5); wisps(b, heads.lad, a => brow(a) + .012, { n: 17, from: -1.15, to: 1.15, len: .040, r: .0088, drift: .010, seed: 4, lift: .004 }); wisps(b, heads.lad, brow, { seed: 9 }); b.weave(); });
  mk('f_hair_cloth', b => { b.col(dark); hairShell(b, women, line(.232, .050), .010, 3); b.col(W1).weave(CLOTH.linen, 3, 3); b.surf((u, v) => { const a = v * TAU, back = .5 - .5 * Math.cos(a), low = lerp(.262, .085, smooth(.15, .85, back)), top = women(.001, v); let lo = 0, hi = 1; for (let i = 0; i < 11; i++) { const m = (lo + hi) / 2; women(m, v)[1] > low ? lo = m : hi = m; } const p = women(Math.max(.002, u * lo), v), l = Math.hypot(p[0], p[1] - .19, p[2] + .012) || 1, t = .022 + .004 * Math.sin(a * 6 + u * 9) * u; return [p[0] + p[0] / l * t, p[1] + (p[1] - .19) / l * t, p[2] + (p[2] + .012) / l * t + (top ? 0 : 0)]; }, 14, 44, undefined, 1); b.push(aT(0, .105, -.150)); b.ball(.030, 9, 1.3, .8, .8); b.pop(); for (const s of [-1, 1]) b.surf((u, v) => [s * (.012 + u * .050) + (v - .5) * .040, .100 - u * .110, -.160 - u * .012 + Math.sin(v * 5) * .004], 6, 4, undefined, 1); b.weave(); });

  /* ---------- clothes ---------- */
  const kain = (n, o) => mk('f_kain_' + n, b => { b.push(aS(1, 1, o.deep || 1)); buildKain(b, o); b.pop(); });
  kain('soga', { low: -.745, flare: .034, w: .98, seam: .35, dip: 3.4, motif: CLOTH.parang, su: 5.2, sv: 13, col: C(DYE.soga), edge: C(0x2a1a12), folds: .007 });
  kain('mega', { low: -.735, flare: .036, w: .99, seam: -.30, dip: 2.6, motif: CLOTH.mendung, su: 7, sv: 8, col: C(0x23405a), edge: C(0x6a4a2a), folds: .008 });
  kain('plaid', { top: .10, low: -.60, w: 1.22, flare: .050, belly: .045, seam: -.25, dip: 1.2, motif: CLOTH.lurik, su: 9, sv: 1, col: W1, edge: [.30, .28, .26], folds: .012 });
  kain('lad', { deep: 1.28, low: -.500, flare: .060, w: 1.0, seam: .30, dip: 2.0, motif: CLOTH.lurik, su: 9, sv: 1, col: W1, edge: [.30, .28, .26], folds: .012 });
  const lad = ringForm([...TOP({ w: 1.02 }), [-.030, 0, 0, .116, .090, .084], [-.070, 0, 0, .110, .086, .082]]);
  mk('f_top_lad', b => { b.col(W1).weave(CLOTH.linen, 3, 3); b.surf(behind(crease(lad, [[.80, .24, .0036], [.36, .16, .0024]], 6)), 32, 40, undefined, 0); b.col([.40, .37, .35]); wrapBand(b, lad, t => [lerp(.092, .51, t), .010 * (1 - t)], .016, .005, 14); wrapBand(b, lad, t => [.080, lerp(.02, .98, t)], .014, .007, 18); b.weave(); });
  mk('f_sleeve_lad', b => { b.col(W1).weave(CLOTH.linen, 3, 3); b.surf(crease(ringForm([...CAP(1.02), [-.080, 0, 0, .055, .059, .057], [-.170, 0, 0, .060, .064, .062]]), [[.62, .40, .0030]], 3), 20, 16, u => u > .94 ? [.45, .42, .40] : W1, 1); b.weave(); });

  /* ---------- things they carry ---------- */
  mk('f_cane', b => { b.col(C(0x5b3a22)).weave(CLOTH.wood, 4, 4); b.tube([[.028, .055, -.050], [.020, .076, -.020], [0, .070, .012], [-.006, .020, .016], [.004, -.30, .004], [-.006, -.60, .010], [0, -.830, 0]], [.013, .017, .018, .017, .014, .013, .010], 8); b.weave(); });
  mk('f_pannier', b => { b.col(C(0xa98548)).weave(CLOTH.plait, 30, 8); b.lathe([[0, 0], [.13, 0], [.20, .09], [.225, .16]], 22); b.surf((u, v) => { const a = -v * TAU, r = .215 - u * .20; return [Math.sin(a) * r, .150 - u * .02, Math.cos(a) * r]; }, 2, 20, () => C(0x4a3a22), 0); b.weave(CLOTH.rope, 1, 26).col(C(0x6b4a26)); b.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [Math.sin(a) * .225, .162, Math.cos(a) * .225]; }), .011, 6); b.weave(); const R = RNG(5); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .035 + .13 * Math.sqrt(i / 9); b.push(aT(Math.sin(a) * r, .185 + R() * .03, Math.cos(a) * r), aRZ(R() * 2), aRX(R())); b.col(C([0x9c4a2a, 0xb88a34, 0x5e6e34][i % 3])).weave(CLOTH.linen, 3, 3); b.ball(.042 + R() * .012, 9, 1, i % 3 ? 1.5 : 1, 1); b.pop(); } b.weave(); });
  mk('f_tower', b => { // gebogan: a temple offering of fruit and rice cakes, stacked on a turned bowl
    b.col(C(0x7a4a24)).weave(CLOTH.wood, 5, 5); b.lathe([[0, .0], [.075, 0], [.062, .022], [.040, .040], [.120, .075], [.168, .092], [.165, .102], [0, .100]], 24); b.weave(); const tint = [0x9c3a24, 0xb98a30, 0x6d7a34, 0xa8582a, 0xd0bd90];
    for (let k = 0; k < 5; k++) { const n = [11, 10, 8, 7, 5][k], R = [.124, .110, .090, .070, .046][k], y = .135 + k * .064; b.col(C(tint[k])).weave(CLOTH.linen, 3, 3); for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * TAU; b.push(aT(Math.sin(a) * R, y, Math.cos(a) * R)); b.ball(k === 4 ? .026 : .034, 8, 1, .95, 1); b.pop(); } b.col(C(0x5d4a2c)); b.push(aT(0, y, 0)); b.cyl(R, R * .9, .06, 12, -.03); b.pop(); } b.weave();
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, w = i % 2 ? .20 : .14; b.surf((u, v) => { const s = Math.sin(PI * (.12 + u * .88)) * .022, c = (v - .5) * 2; return [Math.sin(a) * (.030 + u * w * .55) + Math.cos(a) * c * s, .430 + u * w - u * u * .05, Math.cos(a) * (.030 + u * w * .55) - Math.sin(a) * c * s]; }, 5, 3, () => C(i % 2 ? 0xc7b166 : 0x8f8a3e), 1); } b.push(aT(0, .475, 0)); b.col(C(0xe6d8bc)).ball(.030, 9, 1, .8, 1); b.pop(); });
  mk('f_yoke', b => { // pikulan: a springy bamboo pole with a basket at each end
    b.col(C(0x8d6b36)).weave(CLOTH.culm, 1, 3); b.tube([-.82, -.45, 0, .45, .82].map(z => [0, -.10 * z * z, z]), [.015, .020, .023, .020, .015], 8); b.weave();
    for (const e of [-1, 1]) { b.push(aT(0, -.070, e * .78)); b.col(C(0x6b4a26)).weave(CLOTH.rope, 2, 30); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .78; b.tube([[0, .0, 0], [Math.sin(a) * .16, -.50, Math.cos(a) * .16]], .0045, 4); } b.pop(); b.push(aT(0, -.76, e * .78)); b.col(C(0x9c7c46)).weave(CLOTH.plait, 30, 9); b.lathe([[0, 0], [.13, 0], [.185, .10], [.195, .20]], 20); b.surf((u, v) => { const a = -v * TAU, r = .188 - u * .17; return [Math.sin(a) * r, .185, Math.cos(a) * r]; }, 2, 18, () => C(0x4a3a22), 0); b.weave(); const R = RNG(e + 9); for (let i = 0; i < 6; i++) { const a = i * 2.4, r = i ? .095 : 0; b.push(aT(Math.sin(a) * r, .215 + R() * .02, Math.cos(a) * r)); b.col(C(e > 0 ? 0x6b4a2c : 0x59692e)).weave(CLOTH.linen, 3, 3); b.ball(.064, 9, 1, .95, 1); b.pop(); } b.weave(); b.pop(); } });
}
