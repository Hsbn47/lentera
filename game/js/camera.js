'use strict';
/* LENTERA: follow, dialog and flight camera */
// Where to stand for a conversation: over the player's shoulder, on the side with nothing in the way.
function talkView(T) {
  const facing = Math.atan2(T.x - P.x, T.z - P.z), look = [lerp(P.x, T.x, .74), lerp(P.z, T.z, .74)]; let best = null;
  for (const off of [.62, -.62, .82, -.82, 1.05, -1.05]) {
    const yaw = facing + off, d = T.big ? 9.5 : 3.3, cx = look[0] - Math.sin(yaw) * d, cz = look[1] - Math.cos(yaw) * d; let cost = Math.abs(off) * .5 + Math.abs(angDiff(yaw, Cam.yaw)) * .25 + (groundH(cx, cz) > P.y + 1.2 ? 6 : 0);
    for (const o of W.props) { if (Math.abs(o.x - P.x) > 6 || Math.abs(o.z - P.z) > 6 || /^(deck|lampline)/.test(o.m)) continue; const vx = T.x - cx, vz = T.z - cz, L2 = vx * vx + vz * vz, t = clamp(((o.x - cx) * vx + (o.z - cz) * vz) / L2, -.05, .92), gap = hyp(cx + vx * t - o.x, cz + vz * t - o.z), wide = /^(lamp|moor)/.test(o.m) ? .34 : .7; if (gap < wide) cost += (wide - gap) * 7 * (t < .5 ? 1.6 : 1); }
    if (!best || cost < best.cost) best = { cost, yaw, d };
  }
  return best;
}
// The first view: a little lower and further back, so the whole gate, the Sky Lantern and the
// mountain each have room. It melts into the normal camera over the first steps down the pier.
// The title: Raya sails home at nightfall. The Sky Lantern has the upper left to itself, the logo rests on dark water below it.
const TITLE = { eye: [-50, 3.0, 418], at: [-59, 10.5, 340], fov: .86, hour: 19.05, boat: [-48.9, 396.5, 3.62] };
function titleScene() { [Boat.x, Boat.z, Boat.yaw] = TITLE.boat; Boat.v = 0; Object.assign(P, { x: Boat.x - Math.sin(Boat.yaw) * 1.4, z: Boat.z - Math.cos(Boat.yaw) * 1.4, y: 0, yaw: Boat.yaw, mode: 'boat' }); SkyLantern.tiers = [0, 0, 0, 0]; E.title = 1; E.hour = TITLE.hour; }
const ARRIVAL = { x: .95, z: 14.6, hour: 7.1, back: .8, tilt: .145 };
function arriving() { return S.step === 0 && P.mode === 'walk' ? 1 - smooth(2, 15, hyp(P.x - W.dock.x - ARRIVAL.x, P.z - W.dock.z0 - ARRIVAL.z)) : 0; }
function camera(dt) {
  Cam.shake = Math.max(0, Cam.shake - dt * 1.6);
  if (E.title) { const t = E.time * .05, wide = clamp(innerWidth / innerHeight / 1.6, .8, 1.15), e = TITLE.eye, a = TITLE.at; Cam.eye = [e[0] + Math.sin(t) * 1.2, e[1] + Math.sin(E.time * .8) * .05, e[2] + Math.cos(t * .7) * .8]; Cam.at = [a[0], a[1] + Math.sin(E.time * .55) * .12, a[2]]; Cam.fov = TITLE.fov / Math.sqrt(wide); Cam.yaw = PI; return; }
  if (E.cine > 0) { E.cine -= dt; const g = W.great, a = .55 - E.cine * .11; Cam.eye = [g.x + Math.sin(a) * 31, g.y + 1.5 - E.cine * .3, g.z + Math.cos(a) * 31]; Cam.at = [g.x, g.y + 4.5, g.z]; Cam.fov = 1.02; mouseDX = mouseDY = 0; return; }
  if (!UI.busy()) { Cam.yaw -= mouseDX * .0026; Cam.pitch = clamp(Cam.pitch + mouseDY * .0021, -.55, 1.25); const r = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), u = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0); Cam.yaw -= r * dt * 2.1; Cam.pitch = clamp(Cam.pitch + u * dt * 1.2, -.55, 1.25); if (r || u) lastMouse = performance.now(); } mouseDX = mouseDY = 0;
  const T = UI.dl && UI.dl.n, md = P.mode, first = arriving(), want = (md === 'boat' ? 1.75 : md === 'glide' ? 1.5 : Boss ? 1.45 : 1) * Cam.dist + first * ARRIVAL.back; Cam.d = damp(Cam.d || want, want, 3, dt); let fx = P.x, fy = P.y + (md === 'swim' ? 1.3 : 1.72), fz = P.z; if (!T) { fx += P.vx * .10; fz += P.vz * .10; } let yaw = Cam.yaw, pit = Cam.pitch - first * ARRIVAL.tilt, d = Cam.d;
  if (T) { if (Cam.talkTo !== T) { Cam.talkTo = T; Cam.talk = talkView(T); } fx = lerp(P.x, T.x, .74); fz = lerp(P.z, T.z, .74); fy = T.y + (T.big ? 1.5 : 1.22 * (T.s || 1)); yaw = Cam.talk.yaw; pit = .06; d = Cam.talk.d; } else Cam.talkTo = null;
  Cam.tf = damp(Cam.tf || 0, T ? 1 : 0, 5, dt); if (!T && Cam.tf < .02) Cam.tf = 0; Cam.fx = damp(Cam.fx === undefined ? fx : Cam.fx, fx, 11, dt); Cam.fy = damp(Cam.fy === undefined ? fy : Cam.fy, fy, 9, dt); Cam.fz = damp(Cam.fz === undefined ? fz : Cam.fz, fz, 11, dt); if (hyp(Cam.fx - fx, Cam.fz - fz) > 25) { Cam.fx = fx; Cam.fy = fy; Cam.fz = fz; Cam.ry = yaw; }
  Cam.ry = Cam.ry === undefined ? yaw : Cam.ry + angDiff(yaw, Cam.ry) * (1 - Math.exp(-(T || Cam.tf > 0 ? 4 : 17) * dt)); Cam.rp = damp(Cam.rp === undefined ? pit : Cam.rp, pit, T || Cam.tf > 0 ? 4 : 17, dt); Cam.rd = damp(Cam.rd || d, d, 6, dt);
  const cp = Math.cos(Cam.rp), dx = -Math.sin(Cam.ry) * cp, dy = Math.sin(Cam.rp), dz = -Math.cos(Cam.ry) * cp; let D = Cam.rd; for (let s = .8; s <= Cam.rd; s += .4) { const y = Cam.fy + dy * s; if (Math.max(groundH(Cam.fx + dx * s, Cam.fz + dz * s), .0) + .3 > y) { D = Math.max(1.4, s - .3); break; } } Cam.cd = D < (Cam.cd || D) ? damp(Cam.cd || D, D, 18, dt) : damp(Cam.cd || D, D, 3, dt); D = Cam.cd;
  const sh = Cam.shake * Cam.shake * .35, ex = Cam.fx + dx * D, ez = Cam.fz + dz * D, ey = Math.max(Cam.fy + dy * D, groundH(ex, ez) + .35, .35), sx = -Math.cos(Cam.ry) * .35, sz = Math.sin(Cam.ry) * .35; Cam.eye = [ex + sx + rnd(-sh, sh), ey + rnd(-sh, sh), ez + sz + rnd(-sh, sh)]; Cam.at = [Cam.fx + sx, Cam.fy + Math.max(0, -Cam.rp) * 1.2 + .1, Cam.fz + sz]; const sp = P.mode === 'glide' || P.spd > 8 || Math.abs(Boat.v) > 12 && P.mode === 'boat'; Cam.fov = damp(Cam.fov, sp ? 1.03 : .92, 3, dt);
}
