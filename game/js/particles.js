'use strict';
/* LENTERA: sparks, smoke, flames and floating text */
/* ---------- particles ---------- */
function puff(o) { if (PARTS.length < 2200) PARTS.push({ vx: 0, vy: 0, vz: 0, g: 0, dr: 0, t: 0, life: 1, type: 0, s0: .2, s1: 0, rot: 0, vr: 0, c: [1, 1, 1], a: 0, k: 1, asp: 1, seed: Math.random(), ...o }); }
function burst(x, y, z, n, c, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(TAU), u = rnd(-.3, 1), v = rnd(.4, 1) * (o.v || 4); puff({ x, y, z, vx: Math.cos(a) * v, vy: u * v + (o.up || 1), vz: Math.sin(a) * v, g: o.g === undefined ? 5 : o.g, dr: 1.5, life: rnd(.4, 1) * (o.life || 1), s0: rnd(.05, .16) * (o.s || 1), c, k: o.k || 2, type: o.type || 0, a: o.a || 0 }); } }
function text(x, y, z, t, c = '#fff') { TEXTS.push({ x, y, z, t, c, l: 1.2 }); }
function stepParts(dt) {
  for (let i = PARTS.length - 1; i >= 0; i--) {
    const p = PARTS[i]; p.t += dt; if (p.t >= p.life) { PARTS[i] = PARTS[PARTS.length - 1]; PARTS.pop(); continue; } const q = Math.exp(-p.dr * dt); p.vx *= q; p.vy = p.vy * q - p.g * dt; p.vz *= q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt; if (p.wob) { p.x += Math.sin(E.time * 2 + p.seed * 40) * dt * p.wob; p.z += Math.cos(E.time * 1.6 + p.seed * 60) * dt * p.wob; }
    const u = p.t / p.life, s = lerp(p.s0, p.s1, u), f = Math.min(1, u * 8) * (p.type === 4 ? Math.min(1, (1 - u) * 5) : 1 - u) * p.k, sx = p.type === 4 ? Math.max(.15, Math.abs(Math.cos(p.t * 4 + p.seed * 9))) : 1;
    part(p.x, p.y, p.z, p.type, s * sx, s * p.asp, p.rot, p.seed, p.c[0] * f, p.c[1] * f, p.c[2] * f, p.a * Math.min(1, f));
  }
}
const contactShade = (x, y, z, r, off) => { if (!off) part(x, y + .025, z, 8, r, r, 0, 0, 0, 0, 0, .50); }; // soft dark pool where something stands
const flame = (x, y, z, s, c = [1, .42, .08], k = 1) => { part(x, y + s * .75, z, 1, s * .62, s, 0, (x * 1.7 + z) % 1, c[0] * k * 1.5, c[1] * k * 1.5, c[2] * k * 1.5, .15); part(x, y + s * .5, z, 0, s * 1.9, s * 1.9, 0, 0, c[0] * .35 * k, c[1] * .35 * k, c[2] * .35 * k, 0); };

