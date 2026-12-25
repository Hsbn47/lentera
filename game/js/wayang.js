'use strict';
/* LENTERA: shadow-puppet creatures: black leather silhouettes, burning eyes and cut-out light */
// Smooth closed outline through a few control points.
function outline(pts, steps = 5) { const n = pts.length, out = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]); for (let s = 0; s < steps; s++) { const t = s / steps, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([q(0), q(1)]); } } return out; }
function triangulate(P) { // ear clipping, returns counter-clockwise triangles
  const area = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), idx = P.map((_, i) => i), out = []; if (area < 0) idx.reverse();
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; idx.length > 3 && guard < 9000; guard++) { const n = idx.length, i = guard % n, ia = idx[(i + n - 1) % n], ib = idx[i], ic = idx[(i + 1) % n], a = P[ia], b = P[ib], c = P[ic]; if (cross(a, b, c) <= 1e-9 && guard < 6000) continue; if (guard < 6000 && idx.some(k => k !== ia && k !== ib && k !== ic && cross(a, b, P[k]) > 0 && cross(b, c, P[k]) > 0 && cross(c, a, P[k]) > 0)) continue; out.push([ia, ib, ic]); idx.splice(i, 1); }
  out.push(idx); return out;
}
const LEATHER = [.006, .003, .007];
function cutLeather(b, P, thick) { // flat puppet with a little thickness
  b.col(LEATHER); for (const s of [1, -1]) { const id = P.map(p => b.vert(p[0], p[1], s * thick, 0, 0, s)); for (const [i, j, k] of triangulate(P)) s > 0 ? b.tri(id[i], id[j], id[k]) : b.tri(id[i], id[k], id[j]); }
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; b.face([[p[0], p[1], thick], [p[0], p[1], -thick], [q[0], q[1], -thick], [q[0], q[1], thick]], LEATHER, 1); }); return b;
}
// The puppets, in profile and facing +x.
const OGRE = outline([[-.30, -.50], [-.26, -.22], [-.40, .02], [-.40, .26], [-.27, .40], [-.42, .50], [-.52, .72], [-.36, .92], [-.24, .78], [-.31, .66], [-.16, .70], [-.06, .94], [.02, .72], [.12, .82], [.14, .60], [.26, .50], [.52, .50], [.62, .40], [.42, .34], [.44, .25], [.30, .24], [.40, .12], [.18, .06], [.36, -.08], [.30, -.28], [.16, -.36], [.38, -.44], [.36, -.51], [.02, -.50], [.0, -.36], [-.08, -.50]], 3);
const KNIGHT = outline([[0, -.95], [-.10, -.55], [-.30, -.35], [-.20, -.15], [-.14, .02], [-.30, .12], [-.16, .20], [-.10, .26], [-.24, .36], [-.42, .40], [-.50, .62], [-.34, .80], [-.22, .66], [-.31, .56], [-.18, .54], [-.08, .74], [.02, .56], [.10, .48], [.30, .33], [.14, .28], [.10, .18], [.20, .10], [.12, -.02], [.18, -.20], [.10, -.55]], 3);
const KAYON = outline([[-.35, 0], [-1.3, .25], [-2.35, 1.5], [-2.75, 3.0], [-2.3, 3.5], [-2.5, 4.4], [-1.85, 4.9], [-1.95, 5.8], [-1.2, 6.4], [-1.15, 7.2], [-.45, 7.9], [0, 9.3], [.45, 7.9], [1.15, 7.2], [1.2, 6.4], [1.95, 5.8], [1.85, 4.9], [2.5, 4.4], [2.3, 3.5], [2.75, 3.0], [2.35, 1.5], [1.3, .25], [.35, 0]], 4);
const DEMON = outline([[-.55, -1.15], [-.95, -.55], [-1.0, .15], [-.80, .60], [-1.25, .55], [-1.75, .95], [-1.80, 1.6], [-1.35, 2.0], [-1.0, 1.65], [-1.25, 1.35], [-.95, 1.15], [-.75, 1.45], [-.95, 2.15], [-.55, 1.80], [-.35, 2.65], [-.10, 1.75], [.30, 2.25], [.30, 1.45], [.55, 1.05], [.70, .75], [1.10, .85], [1.55, .60], [1.50, .25], [1.10, .18], [1.35, .02], [1.45, .32], [1.60, -.12], [1.25, -.30], [.80, -.28], [1.10, -.45], [1.30, -.25], [1.35, -.70], [.95, -.95], [.40, -.80], [.30, -1.2]], 3);
const CLAW = outline([[-.5, -.1], [-.35, .35], [.1, .42], [.5, .75], [1.2, .85], [.75, .5], [1.45, .35], [.8, .2], [1.4, -.15], [.7, -.05], [1.05, -.55], [.35, -.25], [.2, -.75], [-.05, -.3], [-.4, -.3]], 3);

function buildWayang(mk) {
  const EMBER = [1, .30, .05], GOLDEN = [1, .55, .13];
  const slit = (b, x, y, a, l, w, c, e, z) => { for (const s of [1, -1]) { b.push(aT(x, y, s * z), aRZ(a)); b.col(c, e).face(s > 0 ? [[-l, 0, 0], [0, -w, 0], [l, 0, 0], [0, w, 0]] : [[-l, 0, 0], [0, w, 0], [l, 0, 0], [0, -w, 0]]); b.pop(); } };
  const eye = (b, x, y, r, z) => { for (const s of [1, -1]) { b.push(aT(x, y, s * z), aRZ(-.25)); b.col([1, .22, .03], 2.6).ball(r, 9, 1.55, .72, .35); b.col([1, .85, .45], 3).push(aT(r * .3, 0, s * r * .25)).ball(r * .42, 7, 1, 1, .5).pop(); b.pop(); } };
  mk('gloom', b => { cutLeather(b, OGRE, .035); b.col(LEATHER).tube([[-.1, .1, .05], [.25, -.12, .09], [.52, .10, .09]], [.07, .05, .035], 6); for (let k = -1; k <= 1; k++) b.tube([[.5, .1, .09], [.62, .14 + k * .07, .09], [.70, .13 + k * .12, .09]], [.025, .02, .004], 5); b.col([.10, .04, .015]).tube([[-.02, .1, -.03], [-.02, -.62, -.03]], .014, 4); });
  mk('gloomeyes', b => { eye(b, .17, .50, .082, .04); for (const [x, y, a, l] of [[-.18, .12, .9, .09], [-.02, .02, .9, .09], [-.20, -.08, .9, .08], [.10, -.12, .9, .08], [-.10, -.24, .9, .07], [-.38, .72, 1.6, .06], [-.10, .74, 1.4, .07], [.28, .32, .1, .09]]) slit(b, x, y, a, l, .02, EMBER, .9, .042); });
  mk('wisp', b => { cutLeather(b, KNIGHT, .03); b.col(LEATHER).tube([[-.05, .12, .05], [.30, -.05, .08], [.50, .2, .08]], [.045, .035, .02], 5); });
  mk('wispeyes', b => { eye(b, .10, .36, .062, .035); for (let k = 0; k < 6; k++) slit(b, -.02 + (k % 2) * .05, .05 - k * .14, .9, .07, .018, GOLDEN, .9, .036); slit(b, -.36, .62, 1.2, .08, .02, GOLDEN, .9, .036); slit(b, -.10, .56, 1.2, .07, .02, GOLDEN, .9, .036); });

  mk('bosscloak', b => {
    b.push(aT(0, 0, -1.1)); cutLeather(b, KAYON, .07); b.pop();
    b.surf((u, v) => { const a = u * TAU, r = (.55 + v * v * 2.0) * (1 + .16 * Math.sin(a * 6 + v * 3) * v); return [Math.sin(a) * r, 4.7 - v * 4.6 + Math.sin(a * 6) * .4 * v * v, Math.cos(a) * r * .45, v * .2]; }, 36, 9, () => LEATHER);
    b.col(LEATHER); for (const s of [-1, 1]) b.tube([[s * .5, 4.2, .1], [s * 1.8, 3.9, .3], [s * 2.6, 3.0, .8]], [.34, .24, .16], 7);
  });
  mk('bossglow', b => { // light pouring through the cut leather
    b.push(aT(0, 0, -1.1)); for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) slit(b, s * (2.05 - k * .28), 2.2 + k * .83, s * (1.1 + k * .05), .42, .10, GOLDEN, 1, .08); for (let k = 0; k < 4; k++) slit(b, s * (1.55 - k * .3), 1.3 + k * 1.25, -s * .7, .30, .08, EMBER, 1.2, .08); } slit(b, 0, 7.6, PI / 2, .7, .16, GOLDEN, 1.6, .08); b.pop();
    for (let k = 0; k < 5; k++) for (const s of [-1, 0, 1]) slit(b, s * (.42 + k * .12), 3.6 - k * .72, PI / 2 + s * .3, .24, .085, s ? EMBER : GOLDEN, 1.1, .62 + k * .13);
  });
  mk('bossmask', b => { cutLeather(b, DEMON, .10); });
  mk('bosseye', b => { eye(b, .52, .52, .25, .11); eye(b, -.12, .60, .17, .11); for (const [x, y, a, l] of [[-.45, .2, .5, .22], [-.55, -.2, .5, .2], [-.2, -.55, .3, .2], [-1.45, 1.35, 1.2, .26], [-.35, 2.0, 1.5, .3], [-.72, 1.75, 1.8, .2], [.18, 1.75, 1.3, .22], [0, 1.25, 0, .3], [.45, -.02, .1, .26]]) slit(b, x, y, a, l, .055, GOLDEN, 1.1, .115); for (const x of [1.42, 1.2]) slit(b, x, -.08, PI / 2, .2, .05, [1, .8, .5], 1.4, .115); });
  mk('bosshand', b => { b.push(aS(.8)); cutLeather(b, CLAW, .10); b.pop(); });
}
