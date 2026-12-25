'use strict';
/* LENTERA: the animals of the island, each one lofted along its spine: buffalo, goats, hens, gulls and the old turtle */

// A body is a row of cross-sections along z: [z, y, half width, height above, depth below]. The skin is drawn smoothly through them.
function loft(b, rings, nu, nv, cf, squash = .92) {
  const n = rings.length - 1, at = (t, k) => { const i = Math.min(n - 1, Math.floor(t)), f = t - i, p = j => rings[clamp(j, 0, n)][k], a = p(i - 1), q = p(i), r = p(i + 1), d = p(i + 2); return .5 * (2 * q + (r - a) * f + (2 * a - 5 * q + 4 * r - d) * f * f + (3 * q - a - 3 * r + d) * f * f * f); };
  b.surf((u, v) => { const t = u * n, a = v * TAU, s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.pow(Math.abs(s), squash) * Math.max(0, at(t, 2)), at(t, 1) + c * Math.max(0, at(t, c > 0 ? 3 : 4)), at(t, 0)]; }, nu, nv, cf, 0);
}
function eyeball(b, x, y, z, r, iris) { b.weave().col(hexLin(iris)); b.push(aT(x, y, z)); b.ball(r, 12); b.pop(); b.col([.008, .006, .006]); b.push(aT(x * 1.05, y, z + r * .30)); b.ball(r * .82, 10); b.pop(); }

function buildAnimals(mk) {
  const C = hexLin, both = [-1, 1];
  const hide = (dark, lite, fr) => (u, v) => mixc(C(dark), C(lite), clamp(.55 - .45 * Math.cos(v * TAU) + (vnoise(u * fr + 9, Math.abs(v - .5) * fr + 4) - .5) * .7, 0, 1));

  // Legs hang from the hip: [y, half width, half depth, how far forward, colour], top to bottom.
  const leg = (b, rows, seg) => { const n = rows.length - 1; b.surf((u, v) => { const t = u * n, k = Math.min(n - 1, Math.floor(t)), f = smooth(0, 1, t - k), q = i => lerp(rows[k][i], rows[k + 1][i], f), a = -v * TAU; return [Math.sin(a) * q(1), lerp(rows[k][0], rows[k + 1][0], t - k), q(3) + Math.cos(a) * q(2)]; }, n * 3, seg, u => { const t = u * n, k = Math.min(n - 1, Math.floor(t)); return mixc(rows[k][4], rows[k + 1][4], t - k); }, 0); };

  /* water buffalo: heavy barrel, low head, horns in one long crescent */
  mk('buffalo', b => {
    b.push(aT(0, .15, 0)); b.weave(CLOTH.skin, 2, 2);
    loft(b, [[-1.18, 1.00, 0, 0, 0], [-1.12, 1.00, .24, .20, .30], [-.90, .98, .43, .33, .42], [-.50, .95, .50, .30, .46], [0, .93, .55, .32, .53], [.42, .95, .51, .40, .50], [.74, .99, .42, .42, .47], [1.02, 1.00, .31, .32, .40], [1.26, 1.00, .25, .25, .32], [1.42, .97, .16, .16, .20], [1.46, .96, 0, 0, 0]], 32, 28, hide(0x3f383b, 0x75675f, 7));
    b.push(aT(0, 1.02, 1.28), aRX(.50)); loft(b, [[-.20, 0, 0, 0, 0], [-.14, 0, .18, .17, .20], [.06, .02, .205, .175, .215], [.24, .01, .175, .140, .190], [.40, 0, .150, .110, .150], [.52, 0, .168, .112, .140], [.61, -.01, .150, .090, .115], [.655, -.015, .07, .04, .06], [.665, -.015, 0, 0, 0]], 22, 20, (u, v) => u > .84 ? C(0x2c2728) : hide(0x453d3f, 0x6d605a, 5)(u, v));
    const horn = (t) => mixc(C(0x6d655a), C(0x262220), smooth(.35, 1, t)); for (const s of both) {
      b.weave(CLOTH.culm, 1, 5); b.tube([[s * .10, .14, -.02], [s * .30, .15, -.07], [s * .56, .10, -.20], [s * .78, .02, -.42], [s * .88, -.03, -.70], [s * .84, -.02, -.96], [s * .72, .05, -1.14]], [.088, .088, .078, .063, .046, .026, .004], 10, horn);
      b.weave(CLOTH.skin, 2, 2).col(C(0x4a4143)); b.surf((u, v) => { const w = Math.sin(PI * Math.pow(u, .7)) * .085; return [s * (.17 + u * .30), -.01 - u * .09 + Math.abs(v - .5) * .05, -.02 - u * .08 + (v - .5) * 2 * w]; }, 6, 4, undefined, 1); eyeball(b, s * .180, .060, .14, .028, 0x3a2414); b.col([.012, .010, .010]); b.push(aT(s * .070, .020, .635)); b.ball(.027, 8, 1.2, .8, .5); b.pop();
    } b.pop();
    b.weave(CLOTH.skin, 2, 2).col(C(0x463e40)); b.tube([[0, 1.16, -1.10], [0, 1.00, -1.25], [.02, .70, -1.26], [.03, .52, -1.23]], [.045, .035, .022, .018], 7); b.weave(CLOTH.hair, 1, 3).col(C(0x231d1c)); b.tube([[.03, .54, -1.23], [.035, .44, -1.23], [.03, .30, -1.21]], [.020, .045, .004], 7); b.weave(); b.pop();
  });
  mk('hoof', b => { b.weave(CLOTH.skin, 2, 2); const h = C(0x5a4f4d), d = C(0x4a4143), mud = C(0x7d6a50), k = C(0x211c1b); leg(b, [[.42, .02, .06, -.02, h], [.30, .12, .24, -.02, h], [.10, .155, .25, -.01, h], [-.08, .130, .175, 0, d], [-.22, .095, .115, .015, d], [-.34, .096, .108, .025, d], [-.46, .070, .078, .005, mud], [-.58, .082, .086, .010, mud], [-.60, .098, .112, .025, k], [-.70, .108, .125, .03, k]].map(([y, ...q]) => [y < 0 ? y * 1.23 : y, ...q]), 16); b.weave(); });

  /* kacang goat: small, short horns, drooping ears, a beard */
  mk('goat', b => {
    const coat = (u, v) => mixc(C(0xd9ccb4), C(0x6f5138), smooth(.47, .56, vnoise(u * 3.4 + 2, Math.abs(v - .5) * 3.2 + 7))); b.weave(CLOTH.hair, .5, 2.4);
    loft(b, [[-.52, .68, 0, 0, 0], [-.48, .67, .11, .09, .12], [-.28, .64, .18, .12, .17], [0, .62, .20, .14, .21], [.24, .64, .17, .15, .18], [.40, .70, .115, .15, .15], [.53, .82, .082, .10, .12], [.60, .94, .070, .08, .09], [.62, 1.0, 0, 0, 0]], 26, 20, coat);
    b.push(aT(0, .99, .56), aRX(.55)); loft(b, [[-.09, 0, 0, 0, 0], [-.07, 0, .060, .065, .06], [.03, .01, .082, .070, .07], [.14, 0, .062, .050, .058], [.24, -.008, .044, .035, .042], [.30, -.01, .038, .028, .032], [.325, -.012, 0, 0, 0]], 16, 14, (u, v) => u > .86 ? C(0x4a3a34) : coat(u * .5 + .4, v));
    for (const s of both) { b.weave(CLOTH.culm, 1, 9); b.tube([[s * .035, .055, -.01], [s * .055, .150, -.05], [s * .075, .205, -.13], [s * .085, .200, -.21]], [.026, .022, .015, .003], 8, () => C(0x57493a)); b.weave(CLOTH.skin, 2, 2).col(C(0x7a5c44)); b.surf((u, v) => { const w = Math.sin(PI * Math.pow(u, .75)) * .036; return [s * (.070 + u * .075), .015 - u * u * .13, -.03 + (v - .5) * 2 * w]; }, 6, 3, undefined, 1); eyeball(b, s * .073, .025, .075, .013, 0xb08a3c); } b.weave(CLOTH.hair, 1, 3).col(C(0xcfc2aa)); b.tube([[0, -.045, .25], [0, -.10, .25], [0, -.17, .23]], [.020, .022, .002], 7); b.pop();
    b.col(C(0x6f5138)); b.tube([[0, .74, -.49], [0, .82, -.55], [0, .86, -.60]], [.030, .032, .004], 7); b.weave();
  });
  mk('goatleg', b => { b.weave(CLOTH.hair, .5, 2.4); const h = C(0xc4b498), k = C(0x2f2722); leg(b, [[.20, .01, .03, 0, h], [.12, .050, .095, -.01, h], [.01, .056, .080, 0, h], [-.12, .034, .042, .012, h], [-.21, .035, .040, .015, h], [-.30, .024, .028, 0, h], [-.385, .030, .034, .006, h], [-.40, .036, .042, .012, k], [-.46, .038, .048, .016, k]], 12); b.weave(); });

  /* village hen: tail plumes, folded wing, red comb. The body colour comes from the bird itself. */
  mk('chicken', b => {
    const plume = (u, v) => { const f = .5 + .5 * Math.sin(u * 46 + Math.floor(v * 16) * PI); return [.98 - .30 * f, .94 - .34 * f, .86 - .36 * f]; }; b.weave(CLOTH.hair, .4, 1.4);
    loft(b, [[-.27, .47, 0, 0, 0], [-.24, .45, .040, .045, .04], [-.10, .36, .105, .085, .11], [.05, .33, .125, .10, .13], [.15, .37, .108, .11, .115], [.215, .40, .088, .085, .092], [.255, .415, .052, .050, .055], [.272, .42, 0, 0, 0]], 22, 18, plume);
    for (const s of both) { b.col([.80, .72, .62]); b.surf((u, v) => { const k = Math.sin(PI * Math.pow(u, .6)); return [s * (.108 + .030 * k * Math.sin(PI * v)), .415 - (v * .125 - .02) * k - u * .02, .12 - u * .34]; }, 9, 5, (u) => u > .55 ? [.34, .27, .22] : [.86, .78, .66], 1); b.weave(CLOTH.skin, 2, 2).col(C(0xa88545)); b.tube([[s * .055, .25, .02], [s * .058, .115, .0], [s * .06, .012, .02]], [.030, .011, .010], 7); for (const a of [-.5, 0, .5]) b.tube([[s * .06, .014, .02], [s * .06 + Math.sin(a) * .07, .006, .02 + Math.cos(a) * .075]], [.009, .004], 5); b.weave(CLOTH.hair, .4, 1.4); }
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .22, L = .24 - Math.abs(i - 3) * .018; b.surf((u, v) => { const w = .032 * Math.sin(PI * (.12 + .80 * u)), up = Math.sin(u * 2.1); return [a * .10 + Math.sin(a) * u * .10 + (v - .5) * w * 2, .44 + up * L, -.22 - u * L * .78 - u * u * .05]; }, 7, 2, u => mixc([.42, .32, .24], [.07, .09, .08], u), 1); } b.weave();
  });
  mk('chickhead', b => {
    b.weave(CLOTH.hair, .6, 1.6); b.tube([[0, -.075, -.060], [0, -.03, -.022], [0, .045, .022], [0, .120, .052], [0, .180, .066], [0, .222, .072], [0, .238, .073]], [.020, .058, .059, .047, .043, .032, .003], 14, t => mixc([.92, .84, .70], [1, .96, .88], t)); b.weave(CLOTH.skin, 2, 2).col(C(0x9c3527));
    for (const w of both) b.surf((u, v) => [w * .004, .215 + v * (.022 + .026 * Math.abs(Math.sin(u * PI * 3.5))), .020 + u * .085], 14, 2, undefined, 1); for (const s of both) { b.push(aT(s * .013, .150, .108)); b.ball(.014, 8, .6, 1.5, .8); b.pop(); b.weave().col([.012, .010, .010]); b.push(aT(s * .036, .196, .088)); b.ball(.0085, 8); b.pop(); b.weave(CLOTH.skin, 2, 2).col(C(0x9c3527)); } b.col(C(0xb08a4a)); b.tube([[0, .188, .100], [0, .182, .130], [0, .172, .150]], [.018, .012, .001], 7); b.weave();
  });

  /* gull */
  mk('gull', b => { b.weave(CLOTH.skin, 2, 2); loft(b, [[-.36, .02, 0, 0, 0], [-.30, .02, .07, .012, .012], [-.16, .01, .08, .05, .05], [.04, 0, .095, .075, .085], [.20, .02, .062, .060, .055], [.30, .045, .052, .048, .042], [.37, .045, .030, .026, .024], [.40, .04, 0, 0, 0]], 18, 14, (u, v) => u < .16 ? C(0x5c5f63) : Math.cos(v * TAU) > .55 && u < .55 ? C(0xb6b8b6) : C(0xe6e2d8)); b.col(C(0xb98a3a)); b.tube([[0, .04, .38], [0, .035, .45], [0, .015, .48]], [.018, .012, .002], 6); for (const s of both) { b.col([.01, .01, .01]); b.push(aT(s * .040, .062, .325)); b.ball(.008, 6); b.pop(); } b.weave(); });
  mk('gullwing', b => { b.weave(CLOTH.skin, 2, 2); b.surf((u, v) => { const elbow = Math.sin(PI * clamp(u * 1.5, 0, 1)); return [u * .95, .06 * elbow - .05 * u * u, .13 + .07 * elbow - u * u * .30 - v * (.24 * (1 - Math.pow(u, 2.4)) + .012)]; }, 12, 4, (u, v) => u > .80 ? C(0x33363b) : v > .82 ? C(0xe2dfd6) : C(0xa6aaac), 1); b.weave(); });

  /* the old turtle: a shell of carved plates with a garden on it */
  const seeds = []; for (const z of [-1.80, -.92, 0, .92, 1.80]) seeds.push([0, z]); for (const s of both) for (const z of [-1.36, -.46, .46, 1.36]) seeds.push([s * (1.12 - .10 * Math.abs(z)), z * 1.02]); for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * TAU; seeds.push([Math.sin(a) * 2.02, Math.cos(a) * 2.42]); }
  const plate = (x, z) => { let a = 9, c = 9, id = 0; seeds.forEach(([p, q], i) => { const d = Math.hypot(x - p, (z - q) * .92); if (d < a) { c = a; a = d; id = i; } else if (d < c) c = d; }); return [smooth(.0, .20, c - a), a, id]; };
  const dome = (u, a) => { const x = Math.sin(a) * u * 2.12, z = Math.cos(a) * u * 2.52, [ridge, d] = plate(x, z), y = 1.34 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.5)), .72); return [x * (1 + .02 * ridge), .74 + y + (.13 * ridge + .10 * ridge * Math.max(0, 1 - d * 1.5)) * (1 - .6 * u), z * (1 + .02 * ridge)]; };
  mk('turtle', b => {
    b.weave(CLOTH.stone, 1.4, 5); b.surf((u, v) => dome(Math.pow(u, .85), v * TAU), 46, 96, (u, v) => { const r = Math.pow(u, .85), a = v * TAU, x = Math.sin(a) * r * 2.12, z = Math.cos(a) * r * 2.52, [ridge, d, id] = plate(x, z), grow = .5 + .5 * Math.sin(d * 21), moss = smooth(.50, .72, vnoise(x * 1.1 + 20, z * 1.1 + 20)) * smooth(.9, .3, r); let c = mixc(C(0x5d4b33), C(0x93784a), clamp(.25 + .5 * grow * ridge + .4 * hash2(id, 3), 0, 1)); c = mixc(C(0x2e261c), c, .25 + .75 * ridge); return mixc(c, C(0x56662f), moss * .9); }, 0);
    b.weave(CLOTH.skin, 2, 2); b.surf((u, v) => { const a = -v * TAU, r = 1 - u * .96; return [Math.sin(a) * 2.12 * r, .74 - .34 * smooth(0, .35, u), Math.cos(a) * 2.52 * r]; }, 8, 40, u => mixc(C(0x6a5a3e), C(0xb09c6c), u), 0);
    const skin = (u, v) => mixc(C(0x85794f), C(0x4d4e36), smooth(.36, .52, vnoise(u * 11 + 3, Math.abs(v - .5) * 13 + 8))); for (const s of both) {
      b.push(aT(s * 1.35, .48, 1.55), aRY(s * 1.12), aRX(.13)); loft(b, [[-.5, 0, 0, 0, 0], [-.3, 0, .30, .16, .16], [.2, 0, .40, .15, .13], [.7, -.02, .42, .10, .09], [1.2, -.06, .30, .06, .06], [1.65, -.12, .14, .035, .035], [1.85, -.14, 0, 0, 0]], 20, 18, skin); b.pop();
      b.push(aT(s * 1.25, .40, -1.75), aRY(s * 2.45), aRX(.12)); loft(b, [[-.4, 0, 0, 0, 0], [-.2, 0, .25, .14, .14], [.3, 0, .34, .11, .10], [.75, -.04, .28, .06, .06], [1.0, -.06, 0, 0, 0]], 14, 16, skin); b.pop();
    } b.push(aT(0, .55, -2.35), aRY(PI)); loft(b, [[-.2, 0, .16, .12, .12], [.2, -.05, .10, .08, .08], [.5, -.14, 0, 0, 0]], 8, 10, skin); b.pop(); b.weave();
  });
  mk('turtlehead', b => {
    const skin = (u, v) => { const net = smooth(.38, .54, vnoise(u * 17 + 5, Math.abs(v - .5) * 12 + 2)), c = mixc(C(0x8f8359), C(0x5b5c40), net); return u > .87 ? mixc(c, C(0x4a3b26), .8) : Math.cos(v * TAU) < -.55 ? mixc(c, C(0xa39468), .6) : c; }; b.weave(CLOTH.skin, 2, 2);
    loft(b, [[-.70, -.16, .30, .28, .26], [-.20, -.10, .28, .26, .26], [.25, -.02, .27, .25, .25], [.62, .07, .33, .30, .27], [.95, .10, .40, .35, .30], [1.25, .06, .37, .30, .27], [1.52, -.02, .25, .20, .20], [1.68, -.09, .12, .11, .14], [1.76, -.16, .03, .04, .06], [1.77, -.17, 0, 0, 0]], 40, 28, skin);
    for (const s of both) { eyeball(b, s * .335, .165, 1.20, .082, 0x5c3a18); b.col([1, .95, .85], .3); b.push(aT(s * .418, .205, 1.235)); b.ball(.014, 8); b.pop(); b.weave(CLOTH.skin, 2, 2).col(C(0x6d6a48)); b.push(aT(s * .325, .180, 1.195), aRZ(-s * .35), aRX(-.18)); b.surf((u, v) => { const a = (v - .5) * PI * 1.25, e = .12 + u * 1.15; return [s * Math.sin(e) * Math.cos(a) * .108, Math.cos(e) * .108 + .004, Math.sin(e) * Math.sin(a) * .115]; }, 6, 12, undefined, 1); b.pop(); b.col([.055, .040, .025]); b.tube([[s * .035, -.180, 1.755], [s * .150, -.120, 1.63], [s * .265, -.100, 1.42], [s * .345, -.060, 1.14]], [.010, .013, .012, .003], 6); b.push(aT(s * .045, -.040, 1.715)); b.ball(.016, 7); b.pop(); }
    b.weave();
  });
}
