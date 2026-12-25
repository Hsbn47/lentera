'use strict';
/* LENTERA: every model in the game is generated here from code. */
const STRIDE = 14; // position 3, normal 3, colour 3, glow, sway, cloth u v and motif
class MB {
  constructor() { this.v = []; this.i = []; this.m = aI(); this.st = []; this.c = [1, 1, 1]; this.e = 0; this.s = 0; this.cloth = [0, 1, 1]; this.U = this.V = 0; this.R = RNG(99); }
  get n() { return this.v.length / STRIDE; }
  push(...ms) { this.st.push(this.m); for (const m of ms) this.m = aMul(this.m, m); return this; }
  pop() { this.m = this.st.pop(); return this; }
  col(h, e = 0) { this.c = typeof h === 'number' ? hexLin(h) : h; this.e = e; return this; }
  vert(x, y, z, nx, ny, nz, c = this.c, s = this.s) {
    const m = this.m, p = aPt(m, x, y, z); let a = m[0] * nx + m[1] * ny + m[2] * nz, b = m[4] * nx + m[5] * ny + m[6] * nz, d = m[8] * nx + m[9] * ny + m[10] * nz; const l = Math.hypot(a, b, d) || 1;
    this.v.push(p[0], p[1], p[2], a / l, b / l, d / l, c[0], c[1], c[2], this.e, s, this.U * this.cloth[1], this.V * this.cloth[2], this.cloth[0]); return this.n - 1;
  }
  weave(motif = 0, su = 1, sv = su) { this.cloth = [motif, su, sv]; return this; } // cloth motif for what follows
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  face(ps, c = this.c, two = 0) { // flat polygon, CCW
    const [a, b, d] = ps, n = vnorm(vcross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]));
    const id = ps.map(p => { if (this.cloth[0]) { this.U = Math.abs(n[0]) > .7 ? p[2] : p[0]; this.V = Math.abs(n[1]) > .7 ? p[2] : p[1]; } return this.vert(p[0], p[1], p[2], n[0], n[1], n[2], c); }); for (let k = 1; k < id.length - 1; k++) this.tri(id[0], id[k], id[k + 1]);
    if (two) this.face(ps.slice().reverse(), c); return this;
  }
  box(w, h, d, x = 0, y = 0, z = 0, tx = 1, tz = tx) { // centred on x,z; base at y; tx/tz taper top
    const a = w / 2, b = d / 2, A = a * tx, B = b * tz, y1 = y + h;
    const p = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], [x - A, y1, z - B], [x + A, y1, z - B], [x + A, y1, z + B], [x - A, y1, z + B]];
    for (const f of [[3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4], [7, 6, 5, 4], [0, 1, 2, 3]]) this.face(f.map(i => p[i])); return this;
  }
  lathe(pr, seg = 12, o = {}) { // profile [[r,y,col?],...] bottom to top
    const n = pr.length;
    for (let k = 0; k < n - 1; k++) {
      const [r0, y0, c0] = pr[k], [r1, y1, c1] = pr[k + 1], dl = Math.hypot(r1 - r0, y1 - y0) || 1; let N0 = [(y1 - y0) / dl, (r0 - r1) / dl], N1 = N0;
      if (!o.hard) { if (k > 0) { const [a, b] = pr[k - 1], q = Math.hypot(r0 - a, y0 - b) || 1; const m = [(y0 - b) / q, (a - r0) / q]; if (m[0] * N0[0] + m[1] * N0[1] > .2) N0 = [N0[0] + m[0], N0[1] + m[1]]; } if (k < n - 2) { const [a, b] = pr[k + 2], q = Math.hypot(a - r1, b - y1) || 1, m = [(b - y1) / q, (r1 - a) / q]; if (m[0] * N1[0] + m[1] * N1[1] > .2) N1 = [N1[0] + m[0], N1[1] + m[1]]; } }
      const ring = (r, y, N, c) => { const id = []; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU + (o.rot || 0), s = Math.sin(a), q = Math.cos(a); this.U = j / seg; this.V = y; id.push(this.vert(s * r, y, q * r, s * N[0], N[1], q * N[0], c || this.c)); } return id; };
      if (o.flat) for (let j = 0; j < seg; j++) { const a = j / seg * TAU + (o.rot || 0), b = (j + 1) / seg * TAU + (o.rot || 0), P = (r, y, t) => [Math.sin(t) * r, y, Math.cos(t) * r]; const f = r0 < .001 ? [P(r0, y0, a), P(r1, y1, b), P(r1, y1, a)] : r1 < .001 ? [P(r0, y0, a), P(r0, y0, b), P(r1, y1, a)] : [P(r0, y0, a), P(r0, y0, b), P(r1, y1, b), P(r1, y1, a)]; this.face(f, c0 || this.c); }
      else { const A = ring(r0, y0, N0, c0), B = ring(r1, y1, N1, c1); for (let j = 0; j < seg; j++) this.quad(A[j], A[j + 1], B[j + 1], B[j]); }
    }
    return this;
  }
  cyl(r0, r1, h, seg = 10, y = 0) { this.lathe([[0, y], [r0, y], [r1, y + h], [0, y + h]], seg, { hard: 1 }); return this; }
  ball(r, seg = 12, sx = 1, sy = 1, sz = 1) { const p = [], n = Math.max(4, seg >> 1); for (let k = 0; k <= n; k++) { const a = k / n * PI; p.push([Math.sin(a) * r, -Math.cos(a) * r]); } this.push(aS(sx, sy, sz)); const s = this.n; this.lathe(p, seg); this.pop(); // correct normals for non-uniform scale
    for (let k = s; k < this.n; k++) { const q = k * STRIDE; const m = this.m, c = [m[3], m[7], m[11]]; const d = [this.v[q] - c[0], this.v[q + 1] - c[1], this.v[q + 2] - c[2]]; const l = Math.hypot(...d) || 1; this.v[q + 3] = d[0] / l; this.v[q + 4] = d[1] / l; this.v[q + 5] = d[2] / l; } return this; }
  capsule(r0, r1, len, seg = 8) { // hangs from origin down -y
    this.lathe([[0, -len - r1], [r1 * .75, -len - r1 * .7], [r1, -len], [r0, 0], [r0 * .75, r0 * .7], [0, r0]], seg); return this;
  }
  tube(pts, rs, seg = 6, cf) {
    let prev = null; const n = pts.length;
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], d = vnorm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = vnorm(vcross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), w = vcross(d, u), r = typeof rs === 'number' ? rs : rs[k], id = [];
      for (let j = 0; j <= seg; j++) { const t = j / seg * TAU, c = Math.cos(t), s = Math.sin(t), N = [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s]; id.push(this.vert(pts[k][0] + N[0] * r, pts[k][1] + N[1] * r, pts[k][2] + N[2] * r, ...N, cf ? cf(k / (n - 1)) : this.c)); }
      if (prev) for (let j = 0; j < seg; j++) this.quad(prev[j], prev[j + 1], id[j + 1], id[j]); prev = id;
    } return this;
  }
  surf(f, nu, nv, cf, two = 1) { // parametric sheet
    const g = [], e = .01; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = f(u, v), u2 = u > .5 ? u - e : u + e, v2 = v > .5 ? v - e : v + e, a = f(u2, v), b = f(u, v2), su = u > .5 ? -1 : 1, sv = v > .5 ? -1 : 1; let N = vcross([(a[0] - p[0]) * su, (a[1] - p[1]) * su, (a[2] - p[2]) * su], [(b[0] - p[0]) * sv, (b[1] - p[1]) * sv, (b[2] - p[2]) * sv]); N = vnorm(N); g.push([p, N, cf ? cf(u, v) : this.c, p[3] === undefined ? this.s : p[3], u, v]); }
    for (const sd of two ? [1, -1] : [1]) { const id = g.map(([p, N, c, s, u, v]) => { this.U = u; this.V = v; return this.vert(p[0], p[1], p[2], N[0] * sd, N[1] * sd, N[2] * sd, c, s); }); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; if (sd > 0) this.quad(id[a], id[b], id[b + 1], id[a + 1]); else this.quad(id[a], id[a + 1], id[b + 1], id[b]); } }
    return this;
  }
  ico(r, det, amp, fr, seed, cf, flat = 0, sc = [1, 1, 1]) {
    const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(vnorm);
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let d = 0; d < det; d++) { const c = {}, mid = (a, b) => { const k = a < b ? a * 9999 + b : b * 9999 + a; if (c[k] === undefined) { V.push(vnorm([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2])); c[k] = V.length - 1; } return c[k]; }, G = []; for (const [a, b, e] of F) { const x = mid(a, b), y = mid(b, e), z = mid(e, a); G.push([a, x, z], [b, y, x], [e, z, y], [x, y, z]); } F = G; }
    const P = V.map(p => { const k = r * (1 + amp * ((vnoise(p[0] * fr + seed + 50, p[1] * fr + p[2] * fr * .7 + 50) - .5) * 2)); return [p[0] * k * sc[0], p[1] * k * sc[1], p[2] * k * sc[2]]; });
    if (flat) for (const f of F) { const q = f.map(i => P[i]), n = vnorm(vcross([q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]])), c = cf ? cf(n, q[0]) : this.c; const id = q.map(p => this.vert(p[0], p[1], p[2], ...n, c)); this.tri(...id); }
    else { const id = P.map((p, i) => this.vert(p[0], p[1], p[2], ...V[i], cf ? cf(V[i], p) : this.c)); for (const f of F) this.tri(id[f[0]], id[f[1]], id[f[2]]); }
    return this;
  }
  leafBall(x, y, z, r, n, dark, lite, sz, sq = .82, core = .84) {
    const R = this.R, sw = clamp(y * .02, .02, .12);
    this.push(aT(x, y, z)); this.s = sw; this.ico(r * core, 2, .16, 2.2, x * 3 + z * 7 + 20, N => mixc(dark, lite, smooth(-.8, 1.1, N[1]) * .75), 0, [1, sq, 1]);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, u = R.r(-.75, 1), q = Math.sqrt(1 - u * u), N = [Math.cos(a) * q, u, Math.sin(a) * q], rr = r * R.r(.8, 1.06), p = [N[0] * rr, N[1] * rr * sq, N[2] * rr];
      const T = vnorm(vcross(N, [R() - .5, R() - .5, R() - .5])), B = vcross(N, T), o = R.r(.15, .75), s = sz * R.r(.7, 1.3), L = vnorm([T[0] + N[0] * o, T[1] + N[1] * o - .15, T[2] + N[2] * o]), c = mixc(dark, lite, clamp(smooth(-.7, 1, u) + R.r(-.18, .25), 0, 1.2)), nn = vnorm([N[0], N[1] + .35, N[2]]);
      const P = (l, w) => this.vert(p[0] + L[0] * l * s + B[0] * w * s, p[1] + L[1] * l * s + B[1] * w * s, p[2] + L[2] * l * s + B[2] * w * s, ...nn, c, sw * 1.6);
      const v0 = P(-.5, 0), v1 = P(.05, .42), v2 = P(.75, 0), v3 = P(.05, -.42); this.quad(v0, v1, v2, v3); this.quad(v3, v2, v1, v0);
    }
    this.s = 0; this.pop(); return this;
  }
  shadeY(y0, y1, k) { for (let q = 0; q < this.v.length; q += STRIDE) { const f = lerp(k, 1, smooth(y0, y1, this.v[q + 1])); this.v[q + 6] *= f; this.v[q + 7] *= f; this.v[q + 8] *= f; } return this; }
}

const MESH = {};
function buildMeshes() {
  const C = hexLin, mk = (n, f) => { const b = new MB(); b.R = RNG(n.length * 977 + n.charCodeAt(0) * 31 + n.charCodeAt(n.length - 1)); f(b, b.R); MESH[n] = b; };
  const BARK = C(0x7a5a3c), WOOD = C(0x8a5a34), DWOOD = C(0x5a3822), STONE = C(0xa39c8e), DST = C(0x77706a), BRICK = C(0xc2643c), GOLD = C(0xf0b840), THATCH = C(0xc79a55), LEAF = C(0x4c9a2a), PAPER = [1, 1, 1];
  /* ---------- plants ---------- */
  const palm = (b, R, lod, bend = .9, nf = 11, droop = 0) => {
    const pts = [], rs = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([bend * t * t * 1.3, t * 6.6, 0]); rs.push(lerp(.24, .11, t) + (k === 0 ? .1 : 0)); }
    b.s = 0; b.tube(pts, rs, lod ? 4 : 7, t => mixc(C(0x8d7455), C(0xb39a72), (t * 8 % 2) > 1 ? .2 : .8)); const [tx, ty] = pts[8];
    if (!lod) { b.col(0x6b4a22); for (let k = 0; k < 4; k++) b.push(aT(tx + Math.sin(k * 1.6) * .2, ty - .15, Math.cos(k * 1.6) * .2)).ball(.17, 6).pop(); }
    for (let f = 0; f < nf; f++) {
      const a = f / nf * TAU + R() * .3, up = (f % 2 ? .5 : 1.05) - droop, L = R.r(2.9, 3.5), dk = C(0x12441f), lt = C(0x6c9f28); b.push(aT(tx, ty, 0), aRY(a));
      const cur = t => [0, up * t * 1.55 - t * t * (1.9 + (f % 2) * .5), t * L * (1 - .1 * t)];
      b.surf((u, v) => { const p = cur(u), w = .5 * Math.sin(PI * Math.pow(u * .94 + .05, .7)) * (lod ? 1.25 : .55), s = (v - .5) * 2; return [s * w, p[1] - Math.abs(s) * w * .45, p[2], .06 + u * .28]; }, lod ? 4 : 7, 2, (u, v) => mixc(dk, lt, .25 + u * .5 + (v === .5 ? .25 : 0)));
      if (!lod) for (let k = 1; k < 13; k++) for (const s of [-1, 1]) { const t = k / 13, p = cur(t), q = cur(t + .1), l = .95 * Math.sin(PI * Math.pow(t * .9 + .08, .75)), c = mixc(dk, lt, .2 + t * .5 + R() * .25), sw = .08 + t * .3; const A = b.vert(0, p[1], p[2], s * .3, 1, .1, c, sw), B = b.vert(0, q[1], q[2], s * .3, 1, .1, c, sw), D = b.vert(s * l, p[1] - l * .52, q[2] + .28, s * .3, 1, .2, mixc(c, lt, .4), sw + .08); b.tri(A, B, D); b.tri(D, B, A); }
      b.pop();
    }
  };
  mk('palm', (b, R) => palm(b, R, 0)); mk('palm_l', (b, R) => palm(b, R, 1));
  mk('palmbent', (b, R) => palm(b, R, 0, 2.5, 9, .3)); mk('palmbent_l', (b, R) => palm(b, R, 1, 2.5, 9, .3));
  const tree = (nm, dk, lt, blobs, sz, n, th, extra) => { for (const lod of [0, 1]) mk(nm + (lod ? '_l' : ''), (b, R) => {
    b.tube([[0, -.2, 0], [.08, th * .4, .05], [-.05, th * .75, 0], [0, th + .6, 0]], [.42, .27, .23, .16], lod ? 5 : 8, t => mixc(C(0x5e432c), C(0x8d6a47), t)); if (!lod) for (const [x, y, z] of blobs) b.tube([[0, th * .7, 0], [x * .5, lerp(th * .8, y, .5), z * .5], [x, y, z]], [.17, .12, .07], 5, () => C(0x6d5036));
    for (const [x, y, z, r] of blobs) { if (lod) { b.push(aT(x, y, z)); b.s = .05; b.ico(r, 1, .2, 2.5, x + 9, N => mixc(dk, lt, smooth(-.8, 1, N[1]) * .85), 0, [1.02, .85, 1.02]); b.pop(); b.s = 0; } else b.leafBall(x, y, z, r, n, dk, lt, sz); } if (extra) extra(b, R, lod); }); };
  tree('tree', C(0x0d3418), C(0x5c8f22), [[0, 5.3, 0, 1.9], [1.5, 4.3, .5, 1.45], [-1.45, 4.5, -.3, 1.5], [.2, 4.2, -1.5, 1.35], [-.3, 4.1, 1.5, 1.4]], .48, 125, 3, (b, R, l) => { if (!l) { b.col(0xffa62b); for (let i = 0; i < 9; i++) { const a = R() * TAU; b.push(aT(Math.cos(a) * R.r(1.4, 2.5), R.r(3, 4), Math.sin(a) * R.r(1.4, 2.5))).ball(.15, 6, 1, 1.25, 1).pop(); } } });
  tree('flame', C(0x7a150a), C(0xe2621a), [[0, 4.7, 0, 1.6], [2, 4.4, .4, 1.35], [-1.9, 4.5, .5, 1.4], [.3, 4.35, -1.9, 1.3], [-.2, 4.3, 1.9, 1.3]], .42, 115, 3.2);
  tree('frangipani', C(0xb8541e), C(0xf6d9a4), [[0, 3.1, 0, 1.15], [1.1, 2.7, .3, .9], [-1, 2.8, -.2, .95], [.1, 2.6, 1.05, .85], [-.1, 2.6, -1.05, .85]], .34, 95, 1.9);
  const banyan = (b, R, lod) => {
    const dk = C(0x0c301c), lt = C(0x497f2a); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, c = Math.cos(a), s = Math.sin(a); b.tube([[c * 2.1, -.3, s * 2.1], [c * 1.1, .7, s * 1.1], [c * .6, 3, s * .6], [c * 1.6, 6, s * 1.6], [c * 3.6, 7.6, s * 3.6]], [.35, .45, .55, .35, .16], lod ? 4 : 7, t => mixc(C(0x66503a), C(0x93785a), t)); }
    const bl = [[0, 9.6, 0, 3.4]]; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + .2; bl.push([Math.cos(a) * 4.2, 7.9 + (k % 2) * .8, Math.sin(a) * 4.2, 2.6]); }
    for (const [x, y, z, r] of bl) lod ? (b.push(aT(x, y, z)), b.s = .05, b.ico(r, 2, .2, 2.5, x + 9, N => mixc(dk, lt, smooth(-.8, 1, N[1]) * .8), 0, [1.05, .75, 1.05]), b.pop(), b.s = 0) : b.leafBall(x, y, z, r, 170, dk, lt, .68, .72);
    if (!lod) for (let k = 0; k < 26; k++) { const a = R() * TAU, r = R.r(2.4, 5.6), x = Math.cos(a) * r, z = Math.sin(a) * r, l = R.r(1.5, 4.5); b.s = .1; b.tube([[x, 7.4, z], [x + .05, 7.4 - l * .5, z], [x, 7.4 - l, z + .08]], [.05, .04, .015], 4, () => C(0x8f7a58)); b.s = 0; }
  };
  mk('banyan', (b, R) => banyan(b, R, 0)); mk('banyan_l', (b, R) => banyan(b, R, 1));
  const bamboo = (b, R, lod) => { const n = lod ? 7 : 12; for (let k = 0; k < n; k++) {
    const a = k * 2.4, r = .15 + .09 * k, x = Math.cos(a) * r, z = Math.sin(a) * r, h = R.r(6.5, 10), lx = Math.cos(a) * R.r(.6, 2), lz = Math.sin(a) * R.r(.6, 2), at = t => [x + lx * t * t, h * t - t * t * .4, z + lz * t * t], P = []; for (let q = 0; q <= 6; q++) P.push(at(q / 6)); b.s = .05;
    const g = mixc(C(0x55832a), C(0xb09a3a), R()); b.tube(P, [.085, .08, .075, .07, .06, .045, .02], lod ? 3 : 5, t => mixc(g, C(0x4f8a34), (t * 6 % 1) * .4)); 
    for (let q = 0; q < (lod ? 10 : 30); q++) { const t = R.r(.38, 1), p = at(t), aa = R() * TAU, l = R.r(.6, 1.15) * (lod ? 1.7 : 1), dx = Math.cos(aa), dz = Math.sin(aa), c = mixc(C(0x1c5a24), C(0x7fae32), R()), w = lod ? .2 : .1; const A = b.vert(p[0] + dz * w, p[1], p[2] - dx * w, dx * .4, 1, dz * .4, c, .14), B = b.vert(p[0] - dz * w, p[1], p[2] + dx * w, dx * .4, 1, dz * .4, c, .14), D = b.vert(p[0] + dx * l, p[1] - l * .55, p[2] + dz * l, dx * .4, 1, dz * .4, c, .26); b.tri(A, B, D); b.tri(D, B, A); }
  } b.s = 0; };
  mk('bamboo', (b, R) => bamboo(b, R, 0)); mk('bamboo_l', (b, R) => bamboo(b, R, 1));
  mk('bush', b => { b.leafBall(0, .55, 0, .85, 60, C(0x11421c), C(0x5a902a), .34); b.leafBall(.7, .4, .3, .55, 30, C(0x11421c), C(0x5a902a), .32); });
  mk('hibiscus', (b, R) => { b.leafBall(0, .6, 0, .8, 50, C(0x103c1c), C(0x43802a), .34); for (let i = 0; i < 16; i++) { const a = R() * TAU, u = R.r(.0, .95), q = Math.sqrt(1 - u * u), x = Math.cos(a) * q * .85, y = .6 + u * .72, z = Math.sin(a) * q * .85; b.s = .04; for (let k = 0; k < 5; k++) { const t = k / 5 * TAU; b.push(aT(x, y, z), aRY(PI / 2 - a), aRX(PI / 2 - u * 1.2)); const c = [1, .95, .9]; const A = b.vert(0, .03, 0, 0, 1, 0, [.9, .5, .3]), B = b.vert(Math.cos(t - .5) * .14, .07, Math.sin(t - .5) * .14, 0, 1, 0, c), D = b.vert(Math.cos(t + .5) * .14, .07, Math.sin(t + .5) * .14, 0, 1, 0, c); b.tri(A, D, B); b.tri(A, B, D); b.pop(); } } b.s = 0; });
  mk('fern', (b, R) => { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, L = R.r(.8, 1.2); b.push(aRY(a)); b.surf((u, v) => { const w = .17 * Math.sin(PI * (u * .9 + .08)); return [(v - .5) * 2 * w, .1 + u * .95 - u * u * .85 - Math.abs(v - .5) * .1, u * L, u * .15]; }, 5, 2, u => mixc(C(0x164a22), C(0x74a830), u)); b.pop(); } });
  mk('deadtree', (b, R) => { const c = () => C(0x4a4148); b.tube([[0, -.2, 0], [.1, 1.4, 0], [-.1, 2.8, .1], [.3, 4.2, 0]], [.32, .22, .15, .05], 6, c); for (let k = 0; k < 6; k++) { const a = k * 1.9, y = 1.5 + k * .4; b.tube([[0, y, 0], [Math.cos(a) * .8, y + .6, Math.sin(a) * .8], [Math.cos(a) * 1.3, y + 1.5, Math.sin(a) * 1.3]], [.1, .06, .02], 4, c); } });
  for (const [n, s, sc] of [['rock1', 3, [1.1, .85, .95]], ['rock2', 11, [1, 1.35, .9]], ['rock3', 27, [1.5, .6, 1.1]]]) mk(n, b => b.ico(1, 2, .33, 1.7, s, (N, p) => mixc(mixc(C(0x6f6a68), C(0xa79f94), smooth(-1, 1, N[1] + (hash2(p[0] * 99 | 0, p[2] * 99 | 0) - .5) * .5)), C(0x6f9a3e), smooth(.62, .85, N[1]) * .8), 1, sc));
  /* ---------- buildings and shadow puppets have their own files ---------- */
  buildArchitecture(mk); buildWayang(mk);
  const lanternP = (b, r, h, n) => { const p = []; for (let k = 0; k <= n; k++) { const t = k / n, q = Math.pow(Math.sin(PI * (t * .8 + .1)), .7) * r; p.push([q, t * h]); if (k < n) p.push([q * 1.035, (t + .5 / n) * h]); } return p; };
  mk('biglantern', b => { b.col([1, .62, .28], 1); b.lathe(lanternP(b, 2.5, 5, 10), 16); b.col(GOLD); b.push(aT(0, -.15, 0)).cyl(1.3, 1.4, .3, 12).pop(); b.push(aT(0, 4.85, 0)).cyl(1.4, 1.2, .4, 12).pop(); });
  mk('lantern', b => { b.col(PAPER, 1); b.lathe(lanternP(b, .24, .4, 4), 10); b.col(0x3a2418).cyl(.12, .12, .05, 8, -.03).cyl(.12, .1, .06, 8, .39); b.col(0xe03a24); b.s = .1; b.box(.05, .2, .05, 0, -.24, 0); b.s = 0; });
  mk('skylantern', b => { b.col([1, .55, .2], 1); b.lathe([[.3, 0], [.42, .35], [.45, .7], [.3, .95], [0, 1.02]], 10); b.col([1, .8, .4], 3).cyl(.08, .05, .12, 6, .02); });
  mk('rope', b => { b.col(0x4a3424); b.push(aRX(PI / 2)); b.cyl(.022, .022, 1, 4); b.pop(); });
  mk('penjor', b => { const P = [], n = 14, at = t => [0, 7.2 * Math.sin(Math.min(1, t * 1.05) * 1.75) / Math.sin(1.571) * (t < .9 ? 1 : 1), 3.2 * t * t]; for (let k = 0; k <= n; k++) P.push(at(k / n)); b.s = .03; b.tube(P, P.map((_, k) => lerp(.085, .02, k / n)), 6, t => mixc(C(0xb8a04c), C(0xf0d878), (t * 14 | 0) % 2)); for (let k = 3; k < n; k++) { const p = P[k], c = [C(0xffd84a), C(0xf6f0c8), C(0xff8a3a)][k % 3]; b.surf((u, v) => [(v - .5) * .34 * (1 - u * .8), p[1] - u * (.6 + (k % 2) * .25), p[2], .05 + u * .12], 3, 1, u => mixc(c, C(0xe8a830), u)); } const e = P[n]; b.col(GOLD); b.push(aT(e[0], e[1] - .9, e[2])); b.s = .12; b.lathe([[0, -.35], [.22, 0], [.1, .3], [.02, .9]], 7); b.pop(); b.col([1, .5, .15], 1); b.push(aT(e[0], e[1] - 1.5, e[2])).ball(.18, 8, 1, 1.2, 1).pop(); b.s = 0; });
  mk('dock', (b, R) => { for (let i = 0; i < 9; i++) b.col(mixc(C(0x8d6a45), C(0xb8936a), R())).box(3.3 + R() * .2, .13, .4, R() * .1 - .05, -.13, -1.78 + i * .445); b.col(DWOOD).box(.16, .2, 4, -1.2, -.33, 0).box(.16, .2, 4, 1.2, -.33, 0); for (const x of [-1.45, 1.45]) b.push(aT(x, -4, -1.2)).cyl(.15, .15, 4.1, 7).pop(); });
  mk('dockpost', b => { b.col(DWOOD).cyl(.14, .12, 2.1, 7, -.6); b.col(GOLD).cyl(.17, .17, .08, 7, 1.4); b.col([1, .55, .2], 1); b.push(aT(0, 1.52, 0)); b.lathe(lanternP(b, .2, .42, 4), 9); b.pop(); b.col(0x3a2418).cyl(.2, .05, .16, 7, 1.94); });
  mk('lamppost', b => { b.col(STONE).box(.5, .4, .5, 0, -.1, 0, .8); b.col(DWOOD).cyl(.09, .07, 2.8, 7, .2); b.box(.08, .08, .85, 0, 2.8, .32); b.col([1, .55, .2], 1); b.push(aT(0, 2.15, .62)); b.lathe(lanternP(b, .23, .5, 4), 9); b.pop(); b.col(0x3a2418); b.push(aT(0, 2.64, .62)); b.cyl(.26, .06, .16, 7); b.pop(); });
  mk('barrel', b => { b.col(WOOD); b.lathe([[0, 0], [.36, 0], [.46, .45], [.36, .9], [0, .9]], 10, { hard: 1 }); b.col(0x4a4a50); b.lathe([[.41, .18], [.44, .22], [.44, .3], [.42, .3]], 10); b.lathe([[.44, .62], [.45, .68], [.42, .74]], 10); });
  mk('crates', b => { b.col(0xa8743f).box(.9, .8, .9); b.col(DWOOD).box(.96, .1, .96, 0, 0, 0).box(.96, .1, .96, 0, .72, 0); b.push(aT(.95, 0, .2), aRY(.4)); b.col(0x9a6636).box(.7, .65, .7); b.col(DWOOD).box(.75, .08, .75, 0, .58, 0); b.pop(); b.push(aT(.1, .82, 0), aRY(.3)); b.col(0xb8854e).box(.6, .55, .6); b.pop(); });
  mk('pots', b => { for (const [x, z, s, c] of [[0, 0, 1, 0xb8603a], [.7, .3, .7, 0x3a8a8a], [-.2, .75, .55, 0xd89a4a]]) { b.push(aT(x, 0, z), aS(s)); b.col(c).lathe([[.22, 0], [.46, .35], [.42, .65], [.22, .85], [.3, 1], [.24, 1], [0, .8]], 10); b.pop(); } });
  mk('flowerbed', (b, R) => { b.col(DST).box(1.7, .3, .8, 0, -.05, 0); for (let i = 0; i < 14; i++) { const x = R.r(-.7, .7), z = R.r(-.3, .3), h = R.r(.45, .85); b.s = .05; b.col(0x4a9a36).box(.04, h - .2, .04, x, .2, z); b.col(R.pick([0xff5a4a, 0xffc93a, 0xff8ad0, 0xffffff])); b.push(aT(x, h + .05, z)).ball(.12, 6, 1, .7, 1).pop(); b.col(0x3d8a34); b.push(aT(x, .32, z)).ball(.17, 6).pop(); } b.s = 0; });
  mk('umbrella', b => { b.weave(CLOTH.tumpal, 3, 1.2); b.col(WOOD).cyl(.05, .04, 2.7, 6); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, c = (k + 1) / 12 * TAU, P = (r, y, t) => [Math.sin(t) * r, y, Math.cos(t) * r], cc = k % 2 ? [1, 1, 1] : [.72, .72, .72]; b.face([P(1.6, 2.15, a), P(1.6, 2.15, c), P(0, 2.85, a)], cc, 1); b.face([P(1.6, 1.95, a), P(1.6, 1.95, c), P(1.6, 2.15, c), P(1.6, 2.15, a)], [1, .85, .4], 1); } b.col(GOLD).push(aT(0, 2.85, 0)).ball(.1, 6).pop(); });
  mk('nets', b => { b.col(WOOD); for (const x of [-1.5, 1.5]) b.push(aT(x, 0, 0)).cyl(.07, .06, 2.1, 6).pop(); b.box(3.2, .08, .08, 0, 2, 0); for (let i = 0; i < 9; i++) b.col(0xd8cfb0).box(.03, 1.5 + Math.sin(i) * .2, .03, -1.3 + i * .32, .45, 0); for (let i = 0; i < 5; i++) b.box(2.7, .03, .03, 0, .6 + i * .3, 0); b.col(0xe85a3a); for (let i = 0; i < 4; i++) b.push(aT(-1 + i * .7, .5, 0)).ball(.1, 6).pop(); });
  const hull = (b, L, w, h, c1, c2) => { b.surf((u, v) => { const k = u * 2 - 1, W = w * Math.pow(Math.max(0, 1 - k * k), .55), a = (v - .5) * PI; return [Math.sin(a) * W, -Math.cos(a) * h * (1 - .3 * k * k) + h * .55 + k * k * k * k * .75, k * L]; }, 16, 8, (u, v) => (v < .12 || v > .88) ? c2 : c1); };
  mk('canoe', b => { // beached jukung: mast with a furled sail, low straight outriggers
    hull(b, 3.3, .46, .62, [1, 1, 1], [2.2, 2.0, 1.5]); b.col(WOOD).box(.8, .07, .3, 0, .22, -1.0).box(.8, .07, .3, 0, .22, 1.0);
    for (const s of [-1, 1]) { b.col(0xd8c48c); b.tube([[s * 1.35, -.08, -2.3], [s * 1.38, -.14, 0], [s * 1.35, -.02, 2.4]], [.05, .08, .04], 6); }
    b.col(WOOD); for (const z of [-1, 1]) b.push(aT(0, .27, z)).box(2.76, .06, .07, 0, 0, 0).pop(); for (const s of [-1, 1]) for (const z of [-1, 1]) b.box(.05, .4, .05, s * 1.36, -.12, z);
    b.col(DWOOD); b.tube([[0, 0, .7], [0, 4.6, .55]], [.07, .04], 6); b.tube([[0, 1.0, .75], [0, 3.6, -2.3]], .045, 5);
    b.col([1, 1, 1]).weave(CLOTH.parang, 3, 1.4); b.tube([[0, 1.15, .55], [0, 1.9, -.35], [0, 2.75, -1.35], [0, 3.55, -2.25]], [.08, .20, .17, .05], 8); b.weave();
  });
  mk('boat', b => { b.weave(CLOTH.tumpal, 26, 6); hull(b, 3.6, .8, .95, C(0x23285e), C(0xe39a26)); b.weave(); b.col(WOOD).box(1.35, .07, .4, 0, .25, -1.4).box(1.35, .07, .4, 0, .25, .9); b.box(1.2, .06, 4.2, 0, -.12, 0); for (const s of [-1, 1]) { b.col(0xf0e4c0); b.tube([[s * 2.3, .25, -2.5], [s * 2.4, 0, 0], [s * 2.3, .3, 2.7]], [.07, .14, .05], 7); } b.col(DWOOD); for (const z of [-1.3, 1.3]) b.tube([[-2.35, .12, z], [-1.1, .42, z], [1.1, .42, z], [2.35, .12, z]], .06, 6); b.push(aT(0, 0, .5)).cyl(.09, .05, 6.3, 7).pop(); for (const s of [1, -1]) { b.col([1, 1, 1]); b.push(aT(s * .47, .52, 2.75)); b.ball(.15, 8, .5, 1, 1.2); b.col(0x111111); b.ball(.08, 6, 1.1, 1, 1); b.pop(); } });
  mk('scarecrow', b => { b.col(BARK).cyl(.06, .05, 2, 5); b.push(aT(-.8, 1.35, 0), aRZ(-PI / 2)).cyl(.04, .04, 1.6, 5).pop(); b.col([1, 1, 1]).box(.6, .8, .3, 0, .75, 0, .8); b.push(aT(-.55, 1.35, 0)); b.box(.6, .25, .24, 0, -.12, 0); b.pop(); b.push(aT(.55, 1.35, 0)); b.box(.6, .25, .24, 0, -.12, 0); b.pop(); b.col(0xe8d090); b.push(aT(0, 1.85, 0)).ball(.22, 8).pop(); b.col(0xd8a850).push(aT(0, 1.95, 0)); b.lathe([[.55, 0], [.3, .15], [0, .42]], 10); b.pop(); b.col(0x222222).box(.05, .06, .05, -.08, 1.86, .2).box(.05, .06, .05, .08, 1.86, .2); });
  mk('sluice', b => { b.col(STONE).box(.7, 1.6, 1, -1, -.4, 0, .85).box(.7, 1.6, 1, 1, -.4, 0, .85); b.col(DWOOD).box(.14, 2.3, .14, -.75, -.2, 0).box(.14, 2.3, .14, .75, -.2, 0).box(1.9, .16, .2, 0, 2, 0); b.col(GOLD); b.push(aT(0, 2.2, 0), aRX(PI / 2)); b.lathe([[.3, -.04], [.36, 0], [.3, .04]], 10); b.pop(); b.col(0xa33a26).box(.08, .6, .08, 0, 1.9, .12); });
  mk('sluicegate', b => { b.col(0xc88a4a).box(1.35, 1.1, .1); b.col(DWOOD).box(1.4, .12, .14, 0, .2, 0).box(1.4, .12, .14, 0, .8, 0).box(.1, 1, .1, 0, 1.05, 0); });
  mk('wheel', b => { b.col(DWOOD).box(.2, 2, .25, -.6, 0, 0).box(.2, 2, .25, .6, 0, 0); b.push(aT(0, 1.9, 0), aRZ(PI / 2)); b.cyl(.1, .1, 1.5, 6, -.75); b.pop(); });
  mk('wheelrot', b => { for (let k = 0; k < 10; k++) { b.push(aRX(k / 10 * TAU)); b.col(WOOD).box(.7, .1, .1, 0, 1.7, 0).box(.1, 1.8, .08, -.35, 0, 0).box(.1, 1.8, .08, .35, 0, 0); b.col(0xb8854e).box(.8, .4, .06, 0, 1.55, .1); b.pop(); } });
  mk('kitestand', b => { b.col(WOOD).box(.1, 2.2, .1, -1, 0, 0).box(.1, 2.2, .1, 1, 0, 0).box(2.3, .1, .1, 0, 2.1, 0).box(2.2, .1, .8, 0, .8, .2); for (const [x, c] of [[-.6, 0xf26a4a], [.1, 0x3ab0a8], [.75, 0xffc93a]]) { b.col(c); b.face([[x, 2.2, .1], [x - .4, 1.6, .15], [x, .95, .15], [x + .4, 1.6, .15]], b.c, 1); } });
  mk('wreck', b => { hull(b, 8, 2.4, 2.8, C(0x6d4c34), C(0x8a6444)); b.col(0x5a4030).box(3.4, .2, 9, 0, .4, -.5); b.push(aT(0, 0, 1), aRX(.25)).cyl(.25, .15, 9, 7).pop(); b.push(aT(0, 6.4, -.6), aRZ(PI / 2 + .15)); b.cyl(.1, .08, 5.4, 6, -2.7); b.pop(); b.surf((u, v) => [-2.3 + v * 4 + Math.sin(u * 9) * .1, 6.2 - u * 3.2 * (1 - .4 * Math.sin(v * 7) ** 2), -.4 + Math.sin(v * PI) * .4, .1 * u], 6, 6, () => C(0xb8ae98)); });
  mk('chest', b => { b.col(0x9a5a2c).box(1, .5, .65); b.col(GOLD).box(.12, .54, .69, -.38, 0, 0).box(.12, .54, .69, .38, 0, 0).box(1.04, .08, .69, 0, .45, 0); });
  mk('chestlid', b => { b.push(aT(0, 0, .32), aRZ(PI / 2)); b.col(0xb06a34).lathe([[0, -.5], [.32, -.5], [.32, .5], [0, .5]], 12, { hard: 1 }); b.col(GOLD).lathe([[.34, -.44], [.34, -.32]], 12).lathe([[.34, .32], [.34, .44]], 12); b.pop(); b.col(GOLD).box(.18, .22, .1, 0, -.12, .64); });
  mk('lava', b => { b.col([1, .28, .04], 3); b.surf((u, v) => { const a = u * TAU, r = v * 20; return [Math.sin(a) * r, 0, Math.cos(a) * r]; }, 20, 4, (u, v) => mixc([1, .5, .08], [.7, .08, .02], hash2(u * 20 | 0, v * 9 | 0)), 1); });
  /* ---------- items ---------- */
  mk('i_mango', b => { b.col(0xffa52a); b.ball(.2, 9, 1, 1.25, .9); b.col(0x4a9a36).box(.12, .03, .22, .06, .22, .05); });
  mk('i_coconut', b => { b.col(0x7a5228).ball(.23, 9); b.col(0xfaf4e6).push(aT(0, .1, 0)).ball(.17, 9, 1, .9, 1).pop(); });
  mk('i_chili', b => { b.col(0xe8261a); b.tube([[0, .25, 0], [.05, .1, 0], [.03, -.08, 0], [-.08, -.25, 0]], [.08, .085, .06, .01], 7); b.col(0x4a9a36).cyl(.05, .02, .12, 6, .25); });
  mk('i_plank', b => { b.col(0xb8854e).box(1.1, .09, .26, 0, 0, 0); b.push(aRY(.5)).col(0x9a6a3c).box(1.0, .09, .22, 0, .09, 0).pop(); });
  mk('i_bamboo', b => { b.push(aT(0, .15, 0), aRZ(1.2)); for (const z of [-.12, .0, .12]) b.push(aT(0, -.5, z)).col(z ? 0x8fbe42 : 0xb4d85a).cyl(.055, .055, 1.05, 7).pop(); b.col(0xe84a2a).cyl(.2, .2, .1, 8, -.05); b.pop(); });
  mk('i_pearl', b => { b.col([1, .85, .95], .7); b.ball(.17, 12); b.col(0xf0a8b8); b.surf((u, v) => { const a = (u - .5) * 2.4, r = .1 + v * .32; return [Math.sin(a) * r, -.14 + v * v * .12, Math.cos(a) * r - .15]; }, 8, 3, (u) => (u * 8 | 0) % 2 ? C(0xf0a8b8) : C(0xffe0d8)); });
  mk('i_shard', b => { b.col([1, .8, .35], 2); b.lathe([[0, -.32], [.16, 0], [0, .42]], 5, { flat: 1 }); });
  mk('i_coin', b => { b.push(aRX(PI / 2)).col(0xffc93a).cyl(.18, .18, .06, 12, -.03); b.col(0xc88a1a).box(.09, .08, .09, 0, -.04, 0); b.pop(); });
  mk('i_meal', b => { b.col(0x3d8a34).cyl(.3, .34, .05, 9); b.col(0xfff6dc).push(aT(0, .05, 0)).ball(.2, 9, 1, .8, 1).pop(); b.col(0xe8503a).push(aT(.15, .1, .1)).ball(.08, 6).pop(); });
  mk('arrow', b => { b.col([1, .7, .2], 2); b.lathe([[0, 0], [.3, .5], [0, .62]], 4, { flat: 1 }); });
  /* ---------- people (white = tinted per character) ---------- */
  const Wh = [1, 1, 1];
  mk('h_torso', b => { b.col(Wh).lathe([[.0, -.06], [.2, -.05], [.215, .1], [.19, .3], [.215, .44], [.13, .55], [.07, .6], [0, .6]], 12); }); mk('h_belt', b => { b.col(Wh).lathe([[.2, -.02], [.235, .02], [.235, .1], [.2, .13]], 12); b.box(.12, .3, .05, .1, -.22, .2); });
  mk('h_skirt', b => { b.weave(CLOTH.kawung, 11, 3.6); b.surf((u, v) => { const a = u * TAU, r = .21 + v * .1; return [Math.sin(a) * r, -v * .5, Math.cos(a) * r, v * .03]; }, 14, 5, (u, v) => (v * 5 | 0) === 4 ? [1.6, 1.4, .8] : [1, 1, 1]); });
  mk('h_head', b => { b.col(Wh); b.ball(.255, 16, 1, 1.02, .96); b.push(aT(0, -.05, .245)).ball(.035, 6).pop(); for (const s of [-1, 1]) b.push(aT(s * .25, -.02, 0)).ball(.05, 6).pop(); });
  mk('h_eyes', b => { for (const s of [-1, 1]) { b.push(aT(s * .1, .02, .222)); b.col(0x231812); b.ball(.045, 8, .8, 1.25, .45); b.col([1, 1, 1], .5); b.push(aT(.012, .022, .018)).ball(.013, 5).pop(); b.pop(); } });
  mk('h_face', b => { for (const s of [-1, 1]) { b.push(aT(s * .1, .105, .222), aRZ(-s * .12)); b.col(0x3a241a).box(.085, .02, .02); b.pop(); b.push(aT(s * .155, -.07, .19)); b.col(0xf08a70).ball(.036, 6, 1, .6, .4); b.pop(); } b.push(aT(0, -.115, .225)); b.col(0x9a3a2c).box(.07, .018, .012); b.pop(); });
  mk('h_mouth', b => { b.push(aT(0, -.12, .222)); b.col(0x8a2a24).ball(.035, 7, 1.1, 1, .4); b.pop(); });
  mk('h_hairS', b => { b.col(Wh); b.push(aT(0, .035, -.035)); b.lathe([[.262, -.06], [.285, .04], [.25, .16], [.15, .25], [0, .275]], 14); b.pop(); b.push(aT(0, -.03, -.09)).ball(.225, 10, 1.05, 1, .85).pop(); for (let k = -2; k <= 2; k++) b.push(aT(k * .085, .15 - Math.abs(k) * .01, .2 - Math.abs(k) * .02)).ball(.065, 6, 1, .8, .8).pop(); });
  mk('h_hairBun', b => { b.col(Wh); b.push(aT(0, .035, -.035)); b.lathe([[.262, -.06], [.285, .04], [.25, .16], [.15, .25], [0, .275]], 14); b.pop(); b.push(aT(0, -.03, -.09)).ball(.225, 10, 1.05, 1, .85).pop(); b.push(aT(0, .2, -.2)).ball(.12, 9).pop(); b.col(GOLD); b.push(aT(0, .2, -.2), aRZ(.9)).cyl(.014, .014, .42, 5, -.21).pop(); });
  mk('h_hairLong', b => { b.col(Wh); b.push(aT(0, .035, -.035)); b.lathe([[.262, -.06], [.285, .04], [.25, .16], [.15, .25], [0, .275]], 14); b.pop(); b.push(aT(0, -.16, -.13)).ball(.23, 10, 1, 1.5, .62).pop(); });
  mk('h_caping', b => { b.lathe([[.0, .02, C(0x8a6430)], [.5, -.05, C(0x8a6430)], [.52, -.04, C(0xd8a850)], [.34, .09, C(0xeec878)], [.18, .22, C(0xd8a850)], [.06, .33, C(0xeec878)], [0, .37, C(0xb8452c)]], 18); b.col(0xd84a2a); b.lathe([[.29, .125], [.31, .125], [.24, .19], [.22, .185]], 18); });
  mk('h_udeng', b => { b.weave(CLOTH.parang, 7, 9).col(Wh); b.lathe([[.27, .02], [.29, .05], [.28, .16], [.2, .24], [0, .26]], 12); b.push(aT(0, .2, .2), aRX(.5)); b.box(.12, .2, .05, 0, 0, 0, .3); b.pop(); });
  mk('h_beard', b => { b.col(0xf2f0ea); b.push(aT(0, -.2, .15)).ball(.11, 8, .9, 1.3, .7).pop(); });
  mk('h_armU', b => { b.col(Wh).capsule(.075, .06, .22, 8); }); mk('h_armL', b => { b.col(Wh).capsule(.055, .045, .2, 8); b.push(aT(0, -.25, 0)).ball(.062, 7).pop(); });
  mk('h_legU', b => { b.col(Wh).capsule(.095, .075, .34, 8); }); mk('h_legL', b => { b.col(Wh).capsule(.07, .055, .32, 8); }); mk('h_foot', b => { b.col(Wh); b.push(aT(0, -.37, .045)).ball(.085, 8, .85, .6, 1.5).pop(); });
  mk('h_scarf', b => { b.col(Wh).lathe([[.12, .5], [.19, .52], [.2, .58], [.14, .64], [.1, .62]], 12); }); mk('h_tail', b => { b.weave(CLOTH.parang, 1.6, 2.2); b.surf((u, v) => [(v - .5) * .2, -u * .28, -u * .06 - .02], 2, 1, () => [1, 1, 1]); });
  mk('h_pack', b => { b.push(aT(0, .28, -.24), aRZ(.6)); b.col(0xe8d8b0).cyl(.09, .09, .72, 8, -.36); b.col(0xe8502c).cyl(.1, .1, .1, 8, -.2).cyl(.1, .1, .1, 8, .12); b.pop(); b.col(DWOOD).push(aT(0, .3, -.2)).box(.3, .06, .06).pop(); });
  mk('staff', b => { b.col(DWOOD).cyl(.028, .024, 1.75, 6, -.65); b.col(GOLD).cyl(.036, .036, .07, 6, .4); b.col(DWOOD); b.tube([[0, 1.05, 0], [0, 1.22, .06], [0, 1.24, .2], [0, 1.14, .28]], .022, 5); });
  mk('stafflamp', b => { b.push(aT(0, .74, .28)); b.col([1, .6, .22], 1); b.lathe([[.08, 0], [.13, .1], [.13, .22], [.08, .32]], 6, { flat: 1 }); b.col(0x3a2418).cyl(.14, .14, .03, 6, -.02).cyl(.15, .03, .1, 6, .31); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.push(aT(Math.sin(a) * .135, 0, Math.cos(a) * .135)).box(.016, .33, .016).pop(); } b.pop(); });
  mk('ladle', b => { b.col(WOOD).cyl(.02, .02, .6, 5, -.1); b.push(aT(0, .52, 0)).ball(.07, 7).pop(); }); mk('cane', b => { b.col(DWOOD).cyl(.025, .02, 1.2, 6, -.75); b.push(aT(0, .46, 0)).ball(.05, 7).pop(); }); mk('rod', b => { b.col(0xb8a04c).cyl(.025, .008, 2.6, 5, -.2); });
  mk('glider', b => { b.weave(CLOTH.mendung, 9, 2); b.surf((u, v) => { const k = u * 2 - 1, a = Math.abs(k); return [k * 2.6, .55 - a * a * .55 + Math.sin(v * PI) * .12, .75 - v * (1.5 - a * .75) - a * .45, 0]; }, 16, 5, (u, v) => { const a = Math.abs(u * 2 - 1); return v < .1 ? C(0xe39a26) : a < .06 ? C(0xe39a26) : a < .5 ? C(0x9c2814) : a < .56 ? C(0xe39a26) : C(0x20265e); }); b.weave(); b.col(0xb8a04c); b.tube([[-2.6, 0, .3], [0, .55, .75], [2.6, 0, .3]], .03, 5); b.tube([[0, .6, .75], [0, .6, -.75]], .03, 5); b.tube([[-.5, -.35, .1], [.5, -.35, .1]], .03, 5); b.tube([[-.5, -.35, .1], [0, .55, .1], [.5, -.35, .1]], .02, 5); for (const s of [-1, 0, 1]) b.surf((u, v) => [s * .5 + (v - .5) * .12, .55 - u * .3 + Math.sin(u * 7) * .06, -.75 - u * 1.8, u * .3], 7, 1, () => s ? C(0xe39a26) : C(0x9c2814)); });
  /* ---------- animals and gloom ---------- */
  mk('chicken', b => { b.col(Wh); b.push(aT(0, .3, 0)).ball(.2, 10, .85, .9, 1.15).pop(); b.push(aT(0, .4, -.22), aRX(-.7)); b.ball(.12, 7, .5, 1.5, .8); b.pop(); b.col(0xf0a030); for (const s of [-1, 1]) b.box(.025, .16, .025, s * .07, 0, 0); }); mk('chickhead', b => { b.col(Wh).push(aT(0, .1, 0)).ball(.1, 8, 1, 1.2, 1).pop(); b.col(0xe02a1a).box(.03, .09, .13, 0, .19, 0); b.box(.04, .06, .03, 0, .0, .1); b.col(0xf0a030).push(aT(0, .1, .1), aRX(PI / 2)).cyl(.035, .005, .08, 5).pop(); b.col(0x111111); for (const s of [-1, 1]) b.push(aT(s * .08, .13, .05)).ball(.018, 5).pop(); });
  mk('buffalo', b => { b.col(0x5a5058); b.push(aT(0, 1.05, 0)).ball(.62, 12, .85, .85, 1.45).pop(); b.push(aT(0, 1.1, 1.0)).ball(.32, 10, .85, .95, 1.2).pop(); b.col(0x7a6c70); b.push(aT(0, .95, 1.36)).ball(.2, 8, 1, .8, .7).pop(); b.col(0xe0d4bc); for (const s of [-1, 1]) b.tube([[s * .2, 1.32, .95], [s * .6, 1.4, .85], [s * .82, 1.62, .65], [s * .7, 1.85, .5]], [.08, .07, .05, .01], 6); b.col(0x111111); for (const s of [-1, 1]) b.push(aT(s * .24, 1.2, 1.2)).ball(.045, 6).pop(); b.col(0x4a4048); for (const s of [-1, 1]) b.push(aT(s * .4, 1.18, .85)).ball(.13, 6, 1.4, .5, .6).pop(); b.box(.05, .7, .05, 0, .5, -.92); }); mk('hoof', b => { b.col(0x4a4048).capsule(.13, .1, .5, 7); b.col(0x222222).cyl(.12, .11, .12, 7, -.66); });
  mk('goat', b => { b.col(0xf0e8d8); b.push(aT(0, .62, 0)).ball(.3, 10, .85, .9, 1.4).pop(); b.push(aT(0, .95, .5)).ball(.17, 8, .8, 1, 1.25).pop(); b.tube([[0, .7, .3], [0, .9, .45]], .11, 6); b.col(0x6a5a44); for (const s of [-1, 1]) { b.tube([[s * .06, 1.08, .45], [s * .1, 1.26, .36], [s * .12, 1.28, .2]], [.035, .025, .005], 5); b.push(aT(s * .16, .98, .42)).ball(.06, 5, 1.6, .5, .7).pop(); } b.col(0x111111); for (const s of [-1, 1]) b.push(aT(s * .11, 1, .6)).ball(.025, 5).pop(); b.col(0xf0e8d8).push(aT(0, .78, .62)).ball(.05, 5, .7, 1.6, .7).pop(); }); mk('goatleg', b => { b.col(0xd8ccb8).capsule(.06, .045, .36, 6); b.col(0x3a3028).cyl(.05, .05, .08, 6, -.45); });
  mk('gull', b => { b.col(0xffffff); b.ball(.14, 8, .8, .8, 2); b.push(aT(0, .05, .27)).ball(.09, 7).pop(); b.col(0xf0a030).push(aT(0, .04, .34), aRX(PI / 2)).cyl(.03, .005, .1, 5).pop(); }); mk('gullwing', b => { b.surf((u, v) => [u * .85, 0, .14 - v * .28 * (1 - u * .7) - u * .15], 4, 1, u => u > .7 ? C(0x444a55) : C(0xf4f4f8)); });
  mk('turtle', b => { b.col(0x4d8a5a); b.push(aT(0, .9, 0)); b.ico(2.1, 2, .05, 3, 5, (N, p) => mixc(C(0x3a6a4a), C(0x9ab05a), hash2(p[0] * 2 + 9 | 0, p[2] * 2 + 9 | 0)), 1, [1, .62, 1.15]); b.pop(); b.col(0xc8b880); b.push(aT(0, .55, 0)); b.lathe([[2.0, -.1], [2.35, .1], [2.0, .3]], 16); b.pop(); b.leafBall(-.3, 2.3, -.3, .7, 45, C(0x11421c), C(0x5a902a), .3); b.col(0xff8ab0); for (let i = 0; i < 6; i++) b.push(aT(Math.cos(i) * .9, 2.05, Math.sin(i) * .9)).ball(.13, 6).pop(); b.col(0x7aa86a); for (const [x, z, r] of [[1.8, 1.4, .6], [-1.8, 1.4, -.6], [1.6, -1.6, 2.4], [-1.6, -1.6, -2.4]]) b.push(aT(x, .3, z), aRY(r)).ball(.6, 8, .6, .3, 1.4).pop(); });
  mk('turtlehead', b => { b.col(0x8ab878); b.push(aT(0, 0, .55)).ball(.55, 12, .85, .9, 1.1).pop(); b.push(aT(0, -.15, 0)).ball(.4, 8, .8, .8, 1.3).pop(); for (const s of [-1, 1]) { b.col(0x1a1a1a); b.push(aT(s * .36, .16, .86)).ball(.11, 8).pop(); b.col([1, 1, 1], .4); b.push(aT(s * .4, .21, .94)).ball(.03, 5).pop(); b.col(0xf0efe0); b.push(aT(s * .34, .36, .8), aRZ(-s * .3)).box(.26, .07, .16).pop(); } b.col(0xf0efe0).push(aT(0, -.42, .85)).ball(.16, 7, 1, 1.5, .7).pop(); });
  /* grass and flowers, instanced on the GPU */
  const g = { v: [], i: [] }; for (let k = 0; k < 6; k++) { const n = g.v.length / 3; g.v.push(-1, 0, k, 1, 0, k, -.72, .5, k, .72, .5, k, 0, 1, k); g.i.push(n, n + 1, n + 3, n, n + 3, n + 2, n + 2, n + 3, n + 4); } MESH._grass = g;
  const f = { v: [], i: [] }; f.v.push(-.1, 0, 0, .1, 0, 0, 0, 1, 0); f.i.push(0, 1, 2); for (let k = 0; k < 5; k++) { const n = f.v.length / 3; f.v.push(k, 0, 1, k, 1, 1, k, 2, 1, k, 3, 1); f.i.push(n, n + 1, n + 2, n, n + 2, n + 3); } MESH._flower = f;
}
