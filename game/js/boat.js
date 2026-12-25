'use strict';
/* LENTERA: sailing, boarding and landing */
function stepBoat(dt, I) {
  const b = Boat; b.v = damp(b.v, I.y > .1 ? (I.run ? 19 : 14.5) : I.y < -.1 ? -4 : 0, I.y ? 1 : .6, dt); b.yaw -= I.x * dt * 1.15 * clamp(Math.abs(b.v) / 5 + .25, 0, 1); b.roll = damp(b.roll, I.x * .12 * clamp(b.v / 10, 0, 1), 3, dt); const nx = b.x + Math.sin(b.yaw) * b.v * dt, nz = b.z + Math.cos(b.yaw) * b.v * dt, s = Math.sign(b.v) * 3; if (groundH(nx + Math.sin(b.yaw) * s, nz + Math.cos(b.yaw) * s) < -.55 && Math.abs(nx) < 630 && Math.abs(nz) < 630 && !(Math.abs(nx - W.dock.x) < 2.4 && nz < W.dock.z1 + 1 && nz > W.dock.z0)) { b.x = nx; b.z = nz; } else b.v *= -.25;
  if (Math.abs(b.v) > 3 && Math.random() < dt * 40) for (const k of [-1, 1]) puff({ x: b.x - Math.sin(b.yaw) * 3 + Math.cos(b.yaw) * k * .7, y: .12, z: b.z - Math.cos(b.yaw) * 3 - Math.sin(b.yaw) * k * .7, vx: Math.cos(b.yaw) * k * 1.4, vz: -Math.sin(b.yaw) * k * 1.4, vy: .5, g: 1, type: 6, s0: .22, s1: 1, life: 1.1, c: [.8, .9, .95], a: .3, k: .32 });
  P.x = b.x - Math.sin(b.yaw) * 1.4; P.z = b.z - Math.cos(b.yaw) * 1.4; P.y = 0; P.yaw = b.yaw; P.vx = P.vz = P.vy = 0; P.st = Math.min(1, P.st + dt * .2); if (!I.mouse && Math.abs(b.v) > 2) Cam.yaw += angDiff(b.yaw, Cam.yaw) * Math.min(1, dt * 1.1);
}
function leaveBoat() { for (let r = 2; r < 11; r += 1) for (let k = 0; k < 16; k++) { const a = Boat.yaw + k / 16 * TAU, x = Boat.x + Math.sin(a) * r, z = Boat.z + Math.cos(a) * r, f = floorAt(x, z, 2.2); if (f > .15 && f < 2.5) { P.x = x; P.z = z; P.y = f; P.mode = 'walk'; P.ground = 1; Boat.v = 0; return; } } P.mode = 'swim'; P.x = Boat.x + Math.cos(Boat.yaw) * 2.2; P.z = Boat.z - Math.sin(Boat.yaw) * 2.2; P.y = -.9; Boat.v = 0; }

