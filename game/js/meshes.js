'use strict';
/* LENTERA: every model in the game is generated here from code. */
const STRIDE = 14; // position 3, normal 3, colour 3, glow, sway, cloth u v and motif
// Some colours always mean the same matter. Painting with one of them brings its surface along.
const STUFF = new Map(), stuff = (motif, su, sv, ...cols) => cols.forEach(c => STUFF.set(c, [motif, su, sv]));
class MB {
  constructor() { this.v = []; this.i = []; this.m = aI(); this.st = []; this.c = [1, 1, 1]; this.e = 0; this.s = 0; this.cloth = [0, 1, 1]; this.U = this.V = 0; this.R = RNG(99); }
  get n() { return this.v.length / STRIDE; }
  push(...ms) { this.st.push(this.m); for (const m of ms) this.m = aMul(this.m, m); return this; }
  pop() { this.m = this.st.pop(); return this; }
  col(h, e = 0) { this.c = typeof h === 'number' ? hexLin(h) : h; this.e = e; if (!this.held) { const q = STUFF.get(h); this.auto = !!q; this.cloth = q || [0, 1, 1]; } return this; }
  vert(x, y, z, nx, ny, nz, c = this.c, s = this.s) {
    const m = this.m, p = aPt(m, x, y, z); let a = m[0] * nx + m[1] * ny + m[2] * nz, b = m[4] * nx + m[5] * ny + m[6] * nz, d = m[8] * nx + m[9] * ny + m[10] * nz; const l = Math.hypot(a, b, d) || 1;
    this.v.push(p[0], p[1], p[2], a / l, b / l, d / l, c[0], c[1], c[2], this.e, s, this.U * this.cloth[1], this.V * this.cloth[2], this.cloth[0]); return this.n - 1;
  }
  weave(motif = 0, su = 1, sv = su) { this.cloth = [motif, su, sv]; this.held = motif > 0; this.auto = false; return this; } // cloth motif for what follows
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  face(ps, c = this.c, two = 0) { // flat polygon, CCW
    const [a, b, d] = ps, n = vnorm(vcross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]));
    const grain = this.auto && this.cloth[0] === 8, L = this.long || 0, A = [0, 1, 2].filter(k => k !== L).sort((i, j) => Math.abs(n[i]) - Math.abs(n[j]))[0], off = grain ? (this.n * .37) % 7 : 0; const id = ps.map(p => { if (grain) { this.U = p[L] + off; this.V = p[A] + off; } else if (this.cloth[0]) { this.U = Math.abs(n[0]) > .7 ? p[2] : p[0]; this.V = Math.abs(n[1]) > .7 ? p[2] : p[1]; } return this.vert(p[0], p[1], p[2], n[0], n[1], n[2], c); }); for (let k = 1; k < id.length - 1; k++) this.tri(id[0], id[k], id[k + 1]);
    if (two) this.face(ps.slice().reverse(), c); return this;
  }
  box(w, h, d, x = 0, y = 0, z = 0, tx = 1, tz = tx) { // centred on x,z; base at y; tx/tz taper top
    const a = w / 2, b = d / 2, A = a * tx, B = b * tz, y1 = y + h;
    this.long = h >= w && h >= d ? 1 : w >= d ? 0 : 2; const p = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], [x - A, y1, z - B], [x + A, y1, z - B], [x + A, y1, z + B], [x - A, y1, z + B]];
    for (const f of [[3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4], [7, 6, 5, 4], [0, 1, 2, 3]]) this.face(f.map(i => p[i])); this.long = 0; return this;
  }
  lathe(pr, seg = 12, o = {}) { // profile [[r,y,col?],...] bottom to top
    if (this.lod) seg = Math.max(5, Math.round(seg * .5));
    const n = pr.length;
    for (let k = 0; k < n - 1; k++) {
      const [r0, y0, c0] = pr[k], [r1, y1, c1] = pr[k + 1], dl = Math.hypot(r1 - r0, y1 - y0) || 1; let N0 = [(y1 - y0) / dl, (r0 - r1) / dl], N1 = N0;
      if (!o.hard) { if (k > 0) { const [a, b] = pr[k - 1], q = Math.hypot(r0 - a, y0 - b) || 1; const m = [(y0 - b) / q, (a - r0) / q]; if (m[0] * N0[0] + m[1] * N0[1] > .2) N0 = [N0[0] + m[0], N0[1] + m[1]]; } if (k < n - 2) { const [a, b] = pr[k + 2], q = Math.hypot(a - r1, b - y1) || 1, m = [(b - y1) / q, (r1 - a) / q]; if (m[0] * N1[0] + m[1] * N1[1] > .2) N1 = [N1[0] + m[0], N1[1] + m[1]]; } }
      const ring = (r, y, N, c) => { const id = []; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU + (o.rot || 0), s = Math.sin(a), q = Math.cos(a); if (this.auto && this.cloth[0] === 8) { this.U = y; this.V = a * .16; } else { this.U = j / seg; this.V = y; } id.push(this.vert(s * r, y, q * r, s * N[0], N[1], q * N[0], c || this.c)); } return id; };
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
    if (this.lod) { seg = Math.max(3, Math.round(seg * .5)); if (pts.length > 8) { const keep = pts.map((_, i) => i).filter(i => i % 2 === 0 || i === pts.length - 1); if (typeof rs !== 'number') rs = keep.map(i => rs[i]); pts = keep.map(i => pts[i]); } }
    let prev = null, run = this.n * .37 % 5; const n = pts.length;
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], d = vnorm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = vnorm(vcross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), w = vcross(d, u), r = typeof rs === 'number' ? rs : rs[k], id = []; if (k) run += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]);
      for (let j = 0; j <= seg; j++) { if (this.auto) { const wood = this.cloth[0] === 8; this.U = wood ? run : j / seg; this.V = wood ? j / seg * .5 : run; } const t = j / seg * TAU, c = Math.cos(t), s = Math.sin(t), N = [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s]; id.push(this.vert(pts[k][0] + N[0] * r, pts[k][1] + N[1] * r, pts[k][2] + N[2] * r, ...N, cf ? cf(k / (n - 1)) : this.c)); }
      if (prev) for (let j = 0; j < seg; j++) this.quad(prev[j], prev[j + 1], id[j + 1], id[j]); prev = id;
    } return this;
  }
  surf(f, nu, nv, cf, two = 1) { // parametric sheet
    if (this.lod) { nu = Math.max(2, Math.round(nu * this.lod)); nv = Math.max(4, Math.round(nv * this.lod)); }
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
  const C = hexLin, MADE = {}, mk = (n, f, light) => { const b = new MB(); b.R = RNG(n.length * 977 + n.charCodeAt(0) * 31 + n.charCodeAt(n.length - 1)); if (light) b.lod = light; f(b, b.R); MESH[light ? n + '_l' : n] = b; MADE[n] = f; };
  const BARK = C(0x6b5743), WOOD = C(0x86694c), DWOOD = C(0x5c4635), STONE = C(0x8c867a), DST = C(0x6d675e), BRICK = C(0x84503a), GOLD = C(0x9a7440), THATCH = C(0xc79a55), LEAF = C(0x4c9a2a), PAPER = [1, 1, 1];
  /* ---------- plants ---------- */
  const banyan = (b, R, lod) => {
    const dk = C(0x0c301c), lt = C(0x497f2a); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, c = Math.cos(a), s = Math.sin(a); b.tube([[c * 2.1, -.3, s * 2.1], [c * 1.1, .7, s * 1.1], [c * .6, 3, s * .6], [c * 1.6, 6, s * 1.6], [c * 3.6, 7.6, s * 3.6]], [.35, .45, .55, .35, .16], lod ? 4 : 7, t => mixc(C(0x66503a), C(0x93785a), t)); }
    leafPad(b, 0, 9.4, 0, 3.6, 1.5, lod ? 14 : 130, { seg: lod ? 9 : 16, rings: 4, leaf: lod ? 1.2 : .62, wide: .34 }); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + .2, q = k % 2 ? 4.6 : 3.7; leafPad(b, Math.cos(a) * q, 7.7 + (k % 3) * .7, Math.sin(a) * q, k % 2 ? 2.2 : 2.7, 1.0, lod ? 9 : 80, { seg: lod ? 8 : 13, rings: 3, leaf: lod ? 1.1 : .58, wide: .34 }); }
    if (!lod) for (let k = 0; k < 26; k++) { const a = R() * TAU, r = R.r(2.4, 5.6), x = Math.cos(a) * r, z = Math.sin(a) * r, l = R.r(1.5, 4.5); b.s = .1; b.tube([[x, 7.4, z], [x + .05, 7.4 - l * .5, z], [x, 7.4 - l, z + .08]], [.05, .04, .015], 4, () => C(0x8f7a58)); b.s = 0; }
  };
  mk('banyan', (b, R) => banyan(b, R, 0)); mk('banyan_l', (b, R) => banyan(b, R, 1));
  const bamboo = (b, R, lod) => { // a clump of culms that arch over at the tip, leaves hanging in sprays from the joints
    const n = lod ? 7 : 11; for (let k = 0; k < n; k++) {
      const a = k * 2.4, r = .15 + .10 * k, x = Math.cos(a) * r, z = Math.sin(a) * r, h = R.r(6.5, 10.4), out = R.r(.8, 2.6), lx = Math.cos(a + .4) * out, lz = Math.sin(a + .4) * out, at = t => [x + lx * t * t * t, h * (t - .16 * t * t * t), z + lz * t * t * t], P = []; for (let q = 0; q <= 8; q++) P.push(at(q / 8)); b.s = .05;
      const g = mixc(C(0x56663a), C(0x857a4c), R()); b.weave(CLOTH.culm, 1, 2.2); b.U = 0; b.tube(P, [.085, .082, .078, .072, .064, .054, .040, .026, .010], lod ? 4 : 7, t => mixc(g, C(0x4c5f33), .35 * t)); b.weave();
      for (let q = 0; q < (lod ? 6 : 11); q++) { const t = R.r(.36, 1), p = at(t), side = R() * TAU, reach = R.r(.35, .95), tip = [p[0] + Math.cos(side) * reach, p[1] - reach * .25, p[2] + Math.sin(side) * reach]; for (let m = 0; m < (lod ? 2 : 5); m++) { const f = (m + .6) / 5, o = mix3(p, tip, f), aa = side + (m % 2 ? .75 : -.75) + R.r(-.3, .3), l = R.r(.45, .85) * (lod ? 1.9 : 1), w = lod ? .13 : .052, dx = Math.cos(aa), dz = Math.sin(aa), c = mixc(C(0x2c4228), C(0x6a7a45), R()), v = (d, s, y, sw) => b.vert(o[0] + dx * d - dz * s, o[1] + y, o[2] + dz * d + dx * s, dx * .4, 1, dz * .4, c, sw), A = v(0, 0, 0, .14), B = v(l * .35, w, -l * .10, .18), D = v(l, 0, -l * .52, .26), E = v(l * .35, -w, -l * .10, .18); b.quad(A, B, D, E); b.quad(E, D, B, A); } }
    } b.s = 0;
  };
  mk('bamboo', (b, R) => bamboo(b, R, 0)); mk('bamboo_l', (b, R) => bamboo(b, R, 1));
  mk('deadtree', (b, R) => { const c = () => C(0x4a4148); b.tube([[0, -.2, 0], [.1, 1.4, 0], [-.1, 2.8, .1], [.3, 4.2, 0]], [.32, .22, .15, .05], 6, c); for (let k = 0; k < 6; k++) { const a = k * 1.9, y = 1.5 + k * .4; b.tube([[0, y, 0], [Math.cos(a) * .8, y + .6, Math.sin(a) * .8], [Math.cos(a) * 1.3, y + 1.5, Math.sin(a) * 1.3]], [.1, .06, .02], 4, c); } });
  /* ---------- buildings and shadow puppets have their own files ---------- */
  stuff(CLOTH.wood, 5, 5, TIMBER, REDWOOD, GILT, BARK, WOOD, DWOOD, GOLD, 0x9a5a2c, 0xa8743f, 0x9a6636, 0xb8854e, 0x9a6a3c, 0xb06a34, 0x5a4030); stuff(CLOTH.stone, 1.3, 1.3, ANDESITE, STONE, DST); stuff(CLOTH.brick, 1.6, 3.4, BRICKRED, BRICK); stuff(CLOTH.culm, 1, 1.5, CANE); stuff(CLOTH.linen, 3, 3, 0x8e5a40, 0x5e4a3c, 0xa07a50);
  buildArchitecture(mk); buildWayang(mk); buildFigures((name, f) => { mk(name, f); mk(name + '_l', (b, R) => { b.lod = .40; f(b, R); }); }); buildPierModels(mk); buildFlora(mk); buildAnimals(mk); buildFarm(mk);
  const lanternP = (b, r, h, n) => { const p = []; for (let k = 0; k <= n; k++) { const t = k / n, q = Math.pow(Math.sin(PI * (t * .8 + .1)), .7) * r; p.push([q, t * h]); if (k < n) p.push([q * 1.035, (t + .5 / n) * h]); } return p; };
  mk('lantern', b => { b.push(aT(0, .62, 0)); paperLamp(b, .21, .42, .8); b.pop(); });
  mk('skylantern', b => { b.col([1, .55, .2], 1); b.lathe([[.3, 0], [.42, .35], [.45, .7], [.3, .95], [0, 1.02]], 10); b.col([1, .8, .4], 3).cyl(.08, .05, .12, 6, .02); });
  mk('rope', b => { b.col(0x4a3424); b.push(aRX(PI / 2)); b.cyl(.022, .022, 1, 4); b.pop(); });
  mk('penjor', b => { const P = [], n = 14, at = t => [0, 7.2 * Math.sin(Math.min(1, t * 1.05) * 1.75) / Math.sin(1.571) * (t < .9 ? 1 : 1), 3.2 * t * t]; for (let k = 0; k <= n; k++) P.push(at(k / n)); b.s = .03; b.tube(P, P.map((_, k) => lerp(.085, .02, k / n)), 6, t => mixc(C(0x8f8550), C(0xa99a62), (t * 14 | 0) % 2)); for (let k = 3; k < n; k++) { const p = P[k], c = [C(0xb9a55c), C(0xc9bd8c), C(0x8f8a4e)][k % 3]; b.surf((u, v) => [(v - .5) * .34 * (1 - u * .8), p[1] - u * (.6 + (k % 2) * .25), p[2], .05 + u * .12], 3, 1, u => mixc(c, C(0x9c8444), u)); } const e = P[n]; b.col(C(0xb7a465)); b.push(aT(e[0], e[1] - .9, e[2])); b.s = .12; b.lathe([[0, -.35], [.22, 0], [.1, .3], [.02, .9]], 7); b.pop(); b.s = 0; });
  mk('dock', (b, R) => { for (let i = 0; i < 9; i++) b.col(mixc(C(0x8d6a45), C(0xb8936a), R())).box(3.3 + R() * .2, .13, .4, R() * .1 - .05, -.13, -1.78 + i * .445); b.col(DWOOD).box(.16, .2, 4, -1.2, -.33, 0).box(.16, .2, 4, 1.2, -.33, 0); for (const x of [-1.45, 1.45]) b.push(aT(x, -4, -1.2)).cyl(.15, .15, 4.1, 7).pop(); });
  mk('dockpost', b => { b.col(DWOOD).cyl(.14, .12, 2.1, 7, -.6); b.col(GOLD).cyl(.17, .17, .08, 7, 1.4); b.col([1, .55, .2], 1); b.push(aT(0, 1.52, 0)); b.lathe(lanternP(b, .2, .42, 4), 9); b.pop(); b.col(0x3a2418).cyl(.2, .05, .16, 7, 1.94); });
  mk('lamppost', b => { b.col(STONE); b.box(.42, .34, .42, 0, -.12, 0, .8); b.col(CANE); b.tube([[0, .1, 0], [.03, 1.2, .01], [-.02, 2.2, 0], [0, 2.75, .10], [0, 2.92, .36], [0, 2.82, .62]], [.060, .055, .050, .044, .036, .024], 8); b.push(aT(0, 2.84, .62)); paperLamp(b, .19, .42, .85); b.pop(); });
  mk('barrel', b => { b.col(WOOD); b.lathe([[0, 0], [.36, 0], [.46, .45], [.36, .9], [0, .9]], 10, { hard: 1 }); b.col(0x4a4a50); b.lathe([[.41, .18], [.44, .22], [.44, .3], [.42, .3]], 10); b.lathe([[.44, .62], [.45, .68], [.42, .74]], 10); });
  mk('crates', b => { b.col(0xa8743f).box(.9, .8, .9); b.col(DWOOD).box(.96, .1, .96, 0, 0, 0).box(.96, .1, .96, 0, .72, 0); b.push(aT(.95, 0, .2), aRY(.4)); b.col(0x9a6636).box(.7, .65, .7); b.col(DWOOD).box(.75, .08, .75, 0, .58, 0); b.pop(); b.push(aT(.1, .82, 0), aRY(.3)); b.col(0xb8854e).box(.6, .55, .6); b.pop(); });
  mk('pots', b => { for (const [x, z, s, c] of [[0, 0, 1, 0x8e5a40], [.7, .3, .7, 0x5e4a3c], [-.2, .75, .55, 0xa07a50]]) { b.push(aT(x, 0, z), aS(s)); b.col(c).lathe([[.22, 0], [.46, .35], [.42, .65], [.22, .85], [.3, 1], [.24, 1], [0, .8]], 18); b.pop(); } });
  mk('nets', b => { b.col(WOOD); for (const x of [-1.5, 1.5]) b.push(aT(x, 0, 0)).cyl(.07, .06, 2.1, 6).pop(); b.box(3.2, .08, .08, 0, 2, 0); for (let i = 0; i < 9; i++) b.col(0xd8cfb0).box(.03, 1.5 + Math.sin(i) * .2, .03, -1.3 + i * .32, .45, 0); for (let i = 0; i < 5; i++) b.box(2.7, .03, .03, 0, .6 + i * .3, 0); b.col(0xe85a3a); for (let i = 0; i < 4; i++) b.push(aT(-1 + i * .7, .5, 0)).ball(.1, 6).pop(); });
  const hull = (b, L, w, h, c1, c2) => { b.surf((u, v) => { const k = u * 2 - 1, W = w * Math.pow(Math.max(0, 1 - k * k), .55), a = (v - .5) * PI; return [Math.sin(a) * W, -Math.cos(a) * h * (1 - .3 * k * k) + h * .55 + k * k * k * k * .75, k * L]; }, 16, 8, (u, v) => (v < .12 || v > .88) ? c2 : c1); };
  mk('canoe', b => { // beached jukung: mast with a furled sail, low straight outriggers
    hull(b, 3.3, .46, .62, [1, 1, 1], [2.2, 2.0, 1.5]); b.col(WOOD).box(.8, .07, .3, 0, .22, -1.0).box(.8, .07, .3, 0, .22, 1.0);
    for (const s of [-1, 1]) { b.col(0xd8c48c); b.tube([[s * 1.35, -.08, -2.3], [s * 1.38, -.14, 0], [s * 1.35, -.02, 2.4]], [.05, .08, .04], 6); }
    b.col(WOOD); for (const z of [-1, 1]) b.push(aT(0, .27, z)).box(2.76, .06, .07, 0, 0, 0).pop(); for (const s of [-1, 1]) for (const z of [-1, 1]) b.box(.05, .4, .05, s * 1.36, -.12, z);
    b.col(DWOOD); b.tube([[0, 0, .7], [0, 4.6, .55]], [.07, .04], 6); b.tube([[0, 1.0, .75], [0, 3.6, -2.3]], .045, 5);
    b.col([1, 1, 1]).weave(CLOTH.parang, 3, 1.4); b.tube([[0, 1.15, .55], [0, 1.9, -.35], [0, 2.75, -1.35], [0, 3.55, -2.25]], [.08, .20, .17, .05], 8); b.weave();
  });
  mk('boat', b => { // Raya's jukung: tumpal teeth along an indigo hull, bamboo floats on bent arms, and eyes to find the way
    b.weave(CLOTH.tumpal, 26, 6); hull(b, 3.6, .8, .95, C(0x2b3752), C(0xa87a3c)); b.weave(CLOTH.wood, 5, 5).col(WOOD); b.box(1.35, .07, .4, 0, .25, -1.4).box(1.35, .07, .4, 0, .25, .9); b.box(1.2, .06, 4.2, 0, -.12, 0);
    for (const s of [-1, 1]) { b.weave(CLOTH.culm, 1, 1.4).col(C(0xa6966a)); b.tube(Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return [s * (2.42 - .10 * t * t), -.02 + .30 * Math.pow(Math.abs(t), 2.6) + .06 * t, t * 2.85]; }), Array.from({ length: 11 }, (_, i) => .115 * Math.sqrt(1.06 - Math.pow(Math.abs(i / 5 - 1), 3))), 10); }
    for (const z of [-1.3, 1.3]) { b.weave(CLOTH.wood, 5, 5).col(DWOOD); b.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1, a = Math.abs(t); return [t * 2.42, .46 + .08 * a - .52 * Math.pow(a, 5), z]; }), .055, 8); b.weave(CLOTH.rope, 2, 14).col(WOODS.rope); for (const s of [-1, 1]) for (const [x, y, r] of [[2.40, 0, .125], [.80, .47, .075]]) for (const d of [-.05, 0, .05]) { b.push(aT(s * x, y, z + d), aRX(PI / 2)); b.lathe([[r, -.016], [r + .014, 0], [r, .016]], 10); b.pop(); } }
    b.weave(CLOTH.wood, 5, 5).col(DWOOD); b.push(aT(0, 0, .5)).cyl(.085, .05, 6.3, 10).pop(); b.weave(); for (const s of [1, -1]) { b.push(aT(s * .505, .30, 2.55), aRY(s * .98), aRZ(s * .12)); const disc = (rx, ry, z, c) => { b.col(c); b.surf((u, v) => { const a = v * TAU, k = Math.pow(Math.abs(Math.cos(a)), 1.6); return [Math.sin(a) * rx * u, Math.cos(a) * ry * u * (.55 + .45 * k), z]; }, 2, 24, undefined, 1); }; disc(.27, .19, .010, C(0x1c1512)); disc(.225, .15, .018, C(0xd8c9a4)); disc(.085, .13, .026, C(0x7a2f24)); disc(.050, .075, .034, C(0x14100e)); b.pop(); }
  });
  mk('kitestand', b => { b.col(WOOD).box(.1, 2.2, .1, -1, 0, 0).box(.1, 2.2, .1, 1, 0, 0).box(2.3, .1, .1, 0, 2.1, 0).box(2.2, .1, .8, 0, .8, .2); for (const [x, c] of [[-.6, 0x8c4a36], [.1, 0x46657a], [.75, 0xb08d4c]]) { b.col(c); b.face([[x, 2.2, .1], [x - .4, 1.6, .15], [x, .95, .15], [x + .4, 1.6, .15]], b.c, 1); } });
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
  mk('i_coin', b => { b.push(aRX(PI / 2)).col(0xc09238).cyl(.18, .18, .06, 18, -.03); b.col(0x8a5f22).box(.09, .08, .09, 0, -.04, 0); b.pop(); });
  mk('i_meal', b => { b.col(0x3d8a34).cyl(.3, .34, .05, 9); b.col(0xfff6dc).push(aT(0, .05, 0)).ball(.2, 9, 1, .8, 1).pop(); b.col(0xe8503a).push(aT(.15, .1, .1)).ball(.08, 6).pop(); });
  mk('arrow', b => { b.col([1, .7, .2], 2); b.lathe([[0, 0], [.3, .5], [0, .62]], 4, { flat: 1 }); });
  /* ---------- people (white = tinted per character) ---------- */
  const Wh = [1, 1, 1];
  mk('staff', b => { b.col(DWOOD).cyl(.028, .024, 1.75, 6, -.65); b.col(GOLD).cyl(.036, .036, .07, 6, .4); b.col(DWOOD); b.tube([[0, 1.05, 0], [0, 1.22, .06], [0, 1.24, .2], [0, 1.14, .28]], .022, 5); });
  mk('stafflamp', b => { b.push(aT(0, .74, .28)); b.col([1, .6, .22], 1); b.lathe([[.08, 0], [.13, .1], [.13, .22], [.08, .32]], 6, { flat: 1 }); b.col(0x3a2418).cyl(.14, .14, .03, 6, -.02).cyl(.15, .03, .1, 6, .31); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.push(aT(Math.sin(a) * .135, 0, Math.cos(a) * .135)).box(.016, .33, .016).pop(); } b.pop(); });
  mk('ladle', b => { b.col(WOOD).cyl(.02, .02, .6, 5, -.1); b.push(aT(0, .52, 0)).ball(.07, 7).pop(); }); mk('rod', b => { b.col(0xb8a04c).cyl(.025, .008, 2.6, 5, -.2); });
  mk('glider', b => { b.weave(CLOTH.mendung, 9, 2); b.surf((u, v) => { const k = u * 2 - 1, a = Math.abs(k); return [k * 2.6, .55 - a * a * .55 + Math.sin(v * PI) * .12, .75 - v * (1.5 - a * .75) - a * .45, 0]; }, 40, 6, (u, v) => { const a = Math.abs(u * 2 - 1); return v < .1 ? C(0xa87a3c) : a < .06 ? C(0xa87a3c) : a < .5 ? C(0x84402f) : a < .56 ? C(0xa87a3c) : C(0x2e3f5c); }); b.weave(); b.col(0xb8a04c); b.tube([[-2.6, 0, .3], [0, .55, .75], [2.6, 0, .3]], .03, 5); b.tube([[0, .6, .75], [0, .6, -.75]], .03, 5); b.tube([[-.5, -.35, .1], [.5, -.35, .1]], .03, 5); b.tube([[-.5, -.35, .1], [0, .55, .1], [.5, -.35, .1]], .02, 5); for (const s of [-1, 0, 1]) b.surf((u, v) => [s * .5 + (v - .5) * .12, .55 - u * .3 + Math.sin(u * 7) * .06, -.75 - u * 1.8, u * .3], 7, 1, () => s ? C(0xa87a3c) : C(0x84402f)); });
  /* ---------- animals and gloom ---------- */
  /* grass and flowers, instanced on the GPU */
  const g = { v: [], i: [] }; for (let k = 0; k < 6; k++) { const n = g.v.length / 3; g.v.push(-1, 0, k, 1, 0, k, -.72, .5, k, .72, .5, k, 0, 1, k); g.i.push(n, n + 1, n + 3, n, n + 3, n + 2, n + 2, n + 3, n + 4); } MESH._grass = g;
  const f = { v: [], i: [] }; f.v.push(-.1, 0, 0, .1, 0, 0, 0, 1, 0); f.i.push(0, 1, 2); for (let k = 0; k < 5; k++) { const n = f.v.length / 3; f.v.push(k, 0, 1, k, 1, 1, k, 2, 1, k, 3, 1); f.i.push(n, n + 1, n + 2, n, n + 2, n + 3); } MESH._flower = f;
  /* lighter copies for the middle distance, cut from the same instructions */
  for (const n of ['shrine', 'temple', 'hearth', 'bale', 'stall', 'stall2', 'gate', 'panggung', 'menara', 'talllamp', 'pole', 'flagpole', 'lamppost', 'lantern', 'barrel', 'pots', 'wreck', 'scarecrow', 'sluice', 'wheel', 'penjor', 'jukung', 'chicken', 'chickhead', 'goat', 'goatleg', 'buffalo', 'hoof', 'fern', 'keladi', 'pandan', 'hibiscus']) if (MADE[n] && !MADE[n + '_l']) mk(n, MADE[n], .42);
}
