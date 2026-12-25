'use strict';
/* LENTERA: placing models, lamp posts and lantern strings */
/* ---- props ---- */
const PROP = {}; // name -> {r cull radius, d draw distance, col [radius,height]}
function prop(m, x, z, o = {}) {
  const y = (o.y !== undefined ? o.y : groundH(x, z) + (o.dy || 0)), s = o.s || 1; let t = o.t || [1, 1, 1]; if (/^(flag|flagpole|umbrella|canoe|stall|scarecrow)$/.test(m)) t = t.map(v => Math.pow(v, 2.1));
  const p = { m, x, y, z, s, rot: o.rot || 0, g: o.g || 0, data: new Float32Array(16), d: (o.d || 420), r: (o.r || 4) * s };
  p.data.set(aTRS(x, y, z, o.rx || 0, p.rot, o.rz || 0, s * (o.sx || 1), s * (o.sy || 1), s)); p.data[12] = t[0]; p.data[13] = t[1]; p.data[14] = t[2]; p.data[15] = o.e || 0;
  W.props.push(p);
  if (o.c) addSolid({ x, z, r: o.c * s, y1: y + (o.ch || 6) * s });
  if (o.box) addSolid({ x, z, rot: p.rot, hw: o.box[0] * s, hd: o.box[1] * s, y1: y + o.box[2] * s });
  return p;
}
function setPropMatrix(p, m) { p.data.set(m); p.x = m[3]; p.y = m[7]; p.z = m[11]; }
const lampAt = (x, y, z, o = {}) => { const l = { x, y, z, r: o.r || 13, c: o.c || [1, .55, .2], i: o.i || 1, size: o.size || 1, always: o.always || 0, on: 1 }; W.lamps.push(l); return l; };
function lampPost(x, z, rot = 0) {
  prop('lamppost', x, z, { rot, s: 1.5, c: .13, ch: 3, g: 1, d: 320, r: 3 });
  const y = groundH(x, z); lampAt(x + Math.sin(rot) * .93, y + 3.5, z + Math.cos(rot) * .93, { r: 15 });
}
function lanternString(ax, ay, az, bx, by, bz, n, sag = .13, size = .9) {
  const pt = t => [lerp(ax, bx, t), lerp(ay, by, t) - Math.sin(t * PI) * hyp(bx - ax, bz - az) * sag, lerp(az, bz, t)], cols = [[1, .82, .66], [1, .92, .80], [.95, .78, .58], [1, 1, 1]];
  let prev = pt(0); const N = n * 2;
  for (let i = 1; i <= N; i++) {
    const p = pt(i / N), L = Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]), yaw = Math.atan2(p[0] - prev[0], p[2] - prev[2]), pit = -Math.asin((p[1] - prev[1]) / L);
    const q = prop('rope', prev[0], prev[2], { y: prev[1], d: 140 }); setPropMatrix(q, aTRS(prev[0], prev[1], prev[2], pit, yaw, 0, 1, 1, L));
    if (i % 2) { const c = cols[(i >> 1) % 4]; prop('lantern', p[0], p[2], { y: p[1] - .62 * size, s: size, t: c, g: 1, d: 220 }); W.glow.push({ x: p[0], y: p[1] - .4, z: p[2], c: [1, .52, .20], s: 1.22 * size }); }
    prev = p;
  }
}

