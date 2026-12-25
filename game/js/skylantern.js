'use strict';
/* LENTERA: the Sky Lantern: a giant lantern above the isles that fills with light, one tier per shrine flame */
// Four paper tiers, lit from the bottom up. It hangs so far away that it is seen from every island.
// Each lit tier also changes the night: Gloom sees less far, fewer of them come, and the ember refills faster.
const SkyLantern = { dir: [-.4320, .3000, -.8505], far: 1500, size: 300, tiers: [0, 0, 0, 0], trail: 0, from: null };

const lanternPower = () => S.step === 3 || E.title ? 1 : litN() / 4;
const gloomSight = () => 1 - .4 * lanternPower();      // how far night creatures notice you
const gloomLimit = () => 3 - Math.floor(lanternPower() * 2); // how many hunt at once
const emberRefill = () => .07 * (1 + lanternPower());  // lantern fire returns up to twice as fast

function feedSkyLantern(shrine) { SkyLantern.trail = 7; SkyLantern.from = shrine; } // a kindled shrine sends its sparks up

function stepSkyLantern(dt) {
  const lit = lanternPower() * 4;
  if (E.title) { SkyLantern.tiers.forEach((glow, i) => { if (!i || SkyLantern.tiers[i - 1] > .7) SkyLantern.tiers[i] = damp(glow, 1, 1.1, dt); }); return; } // on the title it fills from the bottom up
  SkyLantern.tiers.forEach((glow, i) => { SkyLantern.tiers[i] = running ? damp(glow, i < lit ? 1 : 0, SkyLantern.trail > 3 ? .5 : 2.5, dt) : +(i < lit); });
  if (SkyLantern.trail <= 0) return;
  SkyLantern.trail -= dt;
  const { from, dir } = SkyLantern;
  if (Math.random() < dt * 50) puff({ x: from.x + rnd(-.8, .8), y: from.y + 1, z: from.z + rnd(-.8, .8), vx: dir[0] * 26, vy: 17, vz: dir[2] * 26, s0: .5, s1: .15, life: 4, c: [1, .55, .15], k: 3 });
}

function showSkyLantern({ ex, ey, ez, T, N }) {
  const { dir, far, size, tiers } = SkyLantern, power = tiers.reduce((a, b) => a + b) / 4;
  const place = d => [ex + dir[0] * d, ey + dir[1] * d, ez + dir[2] * d];
  const body = aTRS(...place(far), 0, T * .035, Math.sin(T * .23) * .025, size), flicker = .06 * Math.sin(T * 1.7);
  draw('moonframe', body, 1, 1, 1, .62 + .38 * power, 0);
  tiers.forEach((glow, i) => draw('moontier' + i, body, lerp(.20, 1, glow), lerp(.34, .80, glow), lerp(4.2, .58, glow), lerp(lerp(.40, .22, N), lerp(.95, 1.12, N) + flicker, glow), 0));
  const halo = (.12 + .5 * N) * (.16 + 1.1 * power), [x, y, z] = place(far * 1.12);
  part(x, y, z, 0, 560, 560, 0, 0, .34 * halo, .085 * halo, .012 * halo, 0);
  part(x, y, z, 0, 1500, 1000, 0, 0, .05 * halo, .013 * halo, .004 * halo, 0);
}
