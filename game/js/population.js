'use strict';
/* LENTERA: where villagers, animals, treasure and pickups start */
function setupWorld() {
  const V = SPOT.village, D = W.dock; NPCS.length = FOES.length = ITEMSW.length = ANIM.length = CHESTS.length = SHARDS.length = INTER.length = 0; const R = RNG(77);
  const npc = (id, n, x, z, o = {}) => { const p = { id, n, x, z, hx: x, hz: z, y: at(x, z).y, yaw: o.yaw || 0, yaw0: o.yaw || 0, pal: WARDROBE[id] || WARDROBE[n.toLowerCase()], s: o.s || 1, ph: 0, spd: 0, seed: NPCS.length * 1.7, ...o }; NPCS.push(p); return p; };
  npc('sari', 'Nenek Sari', V.x + 1.2, V.z + 8.5, { yaw: .1, s: .92, main: 1 });
  npc('jati', 'Pak Jati', V.x - .9, D.z0 + 23, { yaw: 2.6, job: 1, hold: 'ladle' });
  npc('tini', 'Mbok Tini', V.x - 16.2, V.z - 9.7, { yaw: 1.0, job: 1, hold: 'ladle' });
  npc('loka', 'Juragan Loka', V.x + 16.2, V.z - 9.7, { yaw: -1.0 });
  npc('bima', 'Bima', V.x - 6, V.z + 16, { s: .72, wander: 9, fast: 1 });
  npc('dewi', 'Dewi', SPOT.kite.x + 3, SPOT.kite.z - 4, { yaw: .6 });
  npc('tani', 'Pak Sawah', SPOT.farm.x - 2, SPOT.farm.z + 2, { yaw: 2.2 });
  npc('kirana', 'Kirana', SPOT.grove.x - 19, SPOT.grove.z + 9, { yaw: -1.4 });
  npc('ujang', 'Mang Ujang', V.x + 13.8, D.z0 + 30.2, { yaw: .1, hold: 'rod', sit: 1 });
  ['Rini', 'Joko', 'Wulan', 'Bagas', 'Laras'].forEach((n, i) => npc('v' + i, n, V.x + Math.cos(i * 1.4) * 11, V.z + Math.sin(i * 1.4) * 11, { wander: 13, s: [.97, 1.02, 1, 1.04, .95][i] }));
  npc('sekar', 'Sekar', V.x - .95, D.z0 + 7.5, { yaw: .35 });
  npc('made', 'Pak Made', V.x + 6.3, D.z0 - 1.2, { yaw: -.35 });
  npc('turtle', 'Old Karang', SPOT.tide.x - 10.5, SPOT.tide.z + 7, { yaw: -.8, big: 1 }); addSolid({ x: SPOT.tide.x - 10.5, z: SPOT.tide.z + 7, r: 2.1, y1: 6 });
  /* items lying in the world */
  const item = (k, x, z, o = {}) => ITEMSW.push({ k, x, z, y: at(x, z).y, re: 0, seed: R() * 9, ...o }), T = m => W.props.filter(p => p.m === m), dry = (x, z) => groundH(x, z) > .5;
  const under = (m, k, n) => { const l = T(m).filter(p => p.y > .8); for (let i = 0; i < n; i++) { const p = l[R() * l.length | 0], a = R() * TAU; if (dry(p.x + Math.cos(a) * 1.8, p.z + Math.sin(a) * 1.8)) item(k, p.x + Math.cos(a) * 1.8, p.z + Math.sin(a) * 1.8, { r: 1 }); } }; under('tree', 'mango', 46); under('palm', 'coconut', 34);
  for (let i = 0; i < 16; i++) { const a = R() * TAU, r = 30 + R() * 45, x = -110 + Math.cos(a) * r, z = 100 + Math.sin(a) * r * .6; if (dry(x, z)) item('chili', x, z, { r: 1 }); } item('chili', V.x - 21, V.z + 3, { r: 1 }); item('mango', V.x + 5, V.z + 24, { r: 1 }); item('coconut', V.x - 9, V.z + 42, { r: 1 });
  for (const r of W.roads) for (let i = 9; i < r.p.length - 4; i += 17) { const [x, z] = r.p[i]; item('coin', x, z); }
  let np = 0; for (let k = 0; np < 6 && k < 60; k++) { const x = V.x + (k % 2 ? 1 : -1) * (12 + (k >> 1) * 7); let z = 420; while (groundH(x, z) < .8 && z > 150) z -= .5; if (z > 250 && k % 2 === np % 2) { item('plank', x, z, { need: 'plank' }); np++; } }
  { const q = W.roads[2].p; for (const f of [.2, .42, .6, .74]) { const p = q[q.length * f | 0]; item('bamboo', p[0] + 1.6, p[1] + 1.2); } } for (const [x, z] of [[216, 74], [252, 66], [236, 14], [205, 20]]) item('bamboo', x, z); for (const a of [.4, 1.7, 3.0, 4.6]) { const x = SPOT.tide.x + Math.cos(a) * 66, z = SPOT.tide.z + Math.sin(a) * 66; item('pearl', x, z); }
  /* kunang lights */
  [[-62, 214], [18, 232], [-19, 358], [-84, 172], [-48, 170.5], [96, 118], [165, 171], [-205, 40], [-118, -60], [-228, -146], [-292, -205], [-345, -252], [252, 40], [138, 60], [57, -90], [-450, 262], [440, -226], [395, 288]].forEach(([x, z], i) => SHARDS.push({ i, x, z, y: at(x, z).y + 1.1 }));
  [[-20, 454, { coins: 40, cracker: 4 }], [-450, 268, { coins: 60, meal: 2 }], [440, -238, { heart: 1, cracker: 5 }], [414, -204, { coins: 50, chili: 3 }], [-150, 398, { coins: 35, coconut: 3 }], [-222, -178, { coins: 30, cracker: 3 }], [250, 58, { coins: 30, meal: 1 }], [330, 90, { heart: 1, coins: 20 }], [84, -88, { meal: 2, cracker: 5 }]].forEach(([x, z, l], i) => { let X = i ? x : 20; CHESTS.push({ i, x: X, z, y: at(X, z).y, l, rot: R() * TAU, t: 0 }); addSolid({ x: X, z, r: .6, y1: at(X, z).y + .8 }); });
  /* gloom */
  const foe = (k, x, z, zone) => FOES.push(mkFoe(k, x, z, zone)); for (const [k, dx, dz] of [['gloom', 6, 6], ['gloom', -7, 5], ['wisp', 3, -8], ['gloom', -4, -7], ['wisp', 8, -2]]) foe(k, SPOT.grove.x + dx, SPOT.grove.z + dz, 'grove');
  for (const [x, z, n] of [[136, 58, 2], [-60, 60, 2], [-224, -182, 2], [440, -240, 3], [-450, 270, 2], [200, -40, 3], [-150, -80, 2], [120, -20, 2]]) for (let i = 0; i < n; i++) foe(i === 2 ? 'wisp' : 'gloom', x + Math.cos(i * 2.2) * 4, z + Math.sin(i * 2.2) * 4, 'camp');
  /* animals */
  const an = (k, x, z, o = {}) => ANIM.push({ k, x, z, hx: x, hz: z, y: at(x, z).y, yaw: R() * TAU, t: R() * 4, ph: R() * 9, spd: 0, seed: R() * 9, ...o }); for (let i = 0; i < 7; i++) an('chicken', V.x + Math.cos(i) * 13, V.z + Math.sin(i * 1.7) * 13, { c: [[1, .9, .75], [.75, .28, .1], [.25, .16, .12]][i % 3], R: 8 });
  [[-68, 196], [28, 204], [-6, 298]].forEach(([x, z], i) => an('chicken', x, z, { hen: i, c: [1, .65, .15], R: 5 })); for (const [x, z] of [[-128, 74], [-170, 44], [-206, 56], [-112, 88]]) an('buffalo', x, z, { R: 7 }); for (let i = 0; i < 9; i++) an('goat', -238 + Math.cos(i * 2.4) * (16 + i * 3), -160 + Math.sin(i * 2.4) * (14 + i * 2), { R: 9 });
  for (let i = 0; i < 16; i++) an('gull', [V.x, V.x, 395, -300][i % 4] + rnd(-20, 20), [318, 335, 300, -230][i % 4], { a: R() * TAU, r: 14 + R() * 26, h: ([7, 9, 14, 74][i % 4]) + R() * 9 });
  /* interactions */
  const it = (o) => INTER.push(o); for (const n of NPCS) it({ get x() { return n.x; }, get z() { return n.z; }, r: n.big ? 5 : n.wander && n.id !== 'bima' ? 1.9 : 2.8, w: n.wander ? .5 : 0, l: () => 'Talk to ' + n.n, f: () => talkTo(n), h: n.big ? 3.2 : 2 });
  for (const k in W.shrines) { const s = W.shrines[k]; it({ x: s.x, z: s.z, r: 4.3, l: () => S.lit[k] ? 'Rest at the flame' : 'Kindle the ' + SHR[k].n, f: () => useShrine(k), h: 3 }); }
  W.gates.forEach((g, i) => it({ x: g.x, z: g.z, r: 3, on: () => !S.gates[i], l: () => 'Open the sluice gate', f: () => { S.gates[i] = 1; Snd.fx('gate'); burst(g.x, g.y0 + .5, g.z, 40, [.5, .8, 1], { v: 4, k: 1 }); const n = S.gates.reduce((a, b) => a + b); UI.toast(n < 3 ? 'Water runs down the terraces  ' + n + '/3' : 'All three sluices are open. The Terrace Shrine wakes!', n < 3 ? '' : 'big'); questTick(); }, h: 2.4 })); W.gates.forEach(g => g.y0 = groundH(g.x, g.z));
  CHESTS.forEach(c => it({ x: c.x, z: c.z, r: 2.2, on: () => !S.chests.includes(c.i), l: () => 'Open chest', f: () => openChest(c), h: 1.4 }));
  it({ x: W.bale.x, z: W.bale.z, r: 3, l: () => E.hour > 5 && E.hour < 17 ? 'Rest until evening' : 'Rest until morning', f: () => { const h = E.hour > 5 && E.hour < 17 ? 18 : 7; UI.fade(() => { E.hour = h; S.hp = S.max; P.st = P.em = 1; }); }, h: 2.4 });
  it({ get x() { return Boat.x; }, get z() { return Boat.z; }, r: 7.5, on: () => S.boat && P.mode !== 'boat', l: () => 'Board the boat', f: () => { P.mode = 'boat'; Snd.fx('splash'); UI.toast('W/S sail · A/D steer · E step ashore'); }, h: 2 });
  it({ x: W.great.x, z: W.great.z + 9.5, r: 7, on: () => S.step === 2 && !Boss, l: () => 'Raise the four flames', f: startBoss, h: 4 });
  Boat.x = V.x + 5.2; Boat.z = D.z0 + 33.4; Boat.yaw = PI / 2;
}
function resetPlayer() { const D = W.dock; Object.assign(P, { x: D.x + ARRIVAL.x, z: D.z0 + ARRIVAL.z, y: 1.5, yaw: PI, mode: 'walk', vx: 0, vy: 0, vz: 0, dead: 0, st: 1, em: 1 }); Cam.yaw = PI - .025; Cam.pitch = .06; for (const k of ['d', 'rd', 'cd', 'ry', 'rp', 'fx', 'fy', 'fz']) Cam[k] = undefined; }

