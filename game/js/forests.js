'use strict';
/* LENTERA: plants each biome: beach palms, bamboo, savanna flame trees, volcano deadwood and undergrowth */
function plantForests({ V, R, take, okay, scatter, tr }) {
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
}
function plantVillageTrees({ V, take, tr }) {
  for (const [dx, dz, m, s] of [[-15, 47, 'palm', 1.3], [-20, 41, 'palm', 1.05], [17, 48, 'palm', 1.2], [22, 42, 'palm', 1.4], [-9.5, 35, 'frangipani', .9], [10, 33, 'frangipani', .95], [-24, 12, 'frangipani', 1.1], [27, -4, 'frangipani', 1.1], [-20, -24, 'tree', .95], [23, -25, 'flame', .9], [-31, -34, 'flame', 1], [34, 32, 'palm', 1.2], [-37, 28, 'palm', 1.3], [-16, 71, 'palm', 1.15], [-27, 74, 'palm', 1.35], [-31, 69, 'palm', 1.0], [17, 73, 'palm', 1.3], [29, 72, 'palm', 1.1], [34, 66, 'palm', 1.4]]) { const x = V.x + dx, z = V.z + dz; tr(m, x, z, s); stampAO(x, z, 4, .4); take(x, z, 4); }
}
function scatterUndergrowth({ V, R, take, okay, scatter }) {
  scatter(5200, (x, z) => {
    const h = groundH(x, z); if (h < -6) return; const n = slopeAt(x, z), v = volcMask(x, z), k = R(); if (hyp(x - V.x, z - V.z) < 36 && h > 0) return;
    if (n < .84 || v > .5 || h < 1) { if (R() < .3 && okay(x, z, 5)) { const s = R.r(.5, 2.2) * (h < 1 ? .8 : 1); prop(R.pick(['rock1', 'rock2', 'rock3']), x, z, { s, rot: R() * TAU, dy: -.35 * s, c: .95, ch: 1.3, d: 300 + s * 200, r: 2, t: v > .4 ? [.45, .4, .42] : [1, 1, 1] }); take(x, z, s * 2); } return; }
    if (terrMask(x, z) > .5 && splAt(x, z, 1) > .05) return; if (!okay(x, z, 2.2)) return;
    if (k < .42) prop('bush', x, z, { s: R.r(.6, 1.3), rot: R() * TAU, d: 240, dy: -.1, t: savannaMask(x, z) > .5 ? [1.5, 1.1, .6] : [1, 1, 1] }); else if (k < .72) prop('fern', x, z, { s: R.r(.7, 1.4), rot: R() * TAU, d: 140 }); else if (k < .86) prop('hibiscus', x, z, { s: R.r(.7, 1.2), rot: R() * TAU, d: 200, t: R.pick([[1, 1, 1], [1.06, 1, .9], [.92, 1, .96]]) }); else { const s = R.r(.4, 1.3); prop(R.pick(['rock1', 'rock2', 'rock3']), x, z, { s, rot: R() * TAU, dy: -.3 * s, c: .95, ch: 1.3, d: 320, r: 2 }); } take(x, z, 2.2);
  });
  W.free = okay; W.take = take; W.R = R;
}
