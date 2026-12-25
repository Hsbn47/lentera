'use strict';
/* LENTERA: lantern swings, thrown fire, items, damage and respawn */
function hurt(d, x, z) { if (P.inv > 0 || P.dead || P.roll > 0 || UI.busy()) return; S.hp -= d; P.inv = 1.1; Cam.shake = .45; const a = Math.atan2(P.x - x, P.z - z); P.vx += Math.sin(a) * 8; P.vz += Math.cos(a) * 8; if (P.ground) { P.vy = 3; P.ground = 0; } Snd.fx('hurt'); UI.flash(); if (S.hp <= 0) { S.hp = 0; P.dead = 3.4; UI.death(); burst(P.x, P.y + 1, P.z, 50, [1, .5, .2]); } }
function respawn() { P.dead = 0; S.hp = S.max; const k = S.cp && W.shrines[S.cp]; P.mode = 'walk'; P.vx = P.vy = P.vz = 0; if (k && !(Boss && 0)) { P.x = k.x; P.z = k.z + 6; } else { P.x = SPOT.village.x; P.z = SPOT.village.z + 12; } P.y = at(P.x, P.z).y; P.inv = 2; if (Boss) { Boss = null; UI.boss(null); for (let i = FOES.length; i--;) if (FOES[i].zone === 'boss') FOES.splice(i, 1); UI.toast('Sang Kelam withdraws into the crater smoke...'); } }
const mkSky = (x, y, z) => ({ x, y, z, v: rnd(.6, 1.5), s: rnd(.8, 1.4), p: rnd(9), c: [[1, .5, .2], [1, .7, .35], [1, .4, .45]][rnd(3) | 0] });

function hitArea(x, y, z, r, d, arcYaw) {
  for (const f of FOES) if (!f.dead) { const dx = f.x - x, dz = f.z - z, l = hyp(dx, dz); if (l < r && Math.abs(f.y - y) < 2.6 && (arcYaw === undefined || l < 1.2 || Math.abs(angDiff(Math.atan2(dx, dz), arcYaw)) < 1.25)) hurtFoe(f, d, dx / (l || 1), dz / (l || 1)); }
  if (Boss) { const dx = Boss.x - x, dz = Boss.z - z, l = hyp(dx, dz); if (l < r + 2.2 && Boss.hit <= 0 && Boss.t > -1.5) { Boss.hp -= d; Boss.hit = .22; Snd.fx('hit'); burst(Boss.x, y + 1.6, Boss.z, 18, [.8, .35, 1], { v: 5 }); text(Boss.x, Boss.y + 5, Boss.z, '-' + d, '#ffd27a'); if (Boss.hp <= 0) { burst(Boss.x, Boss.y + 3, Boss.z, 200, [.8, .4, 1], { v: 11, life: 2, s: 2 }); winGame(); } } }
}
const dmg = () => P.hot > 0 ? 2 : 1;
function attack() { if (P.cd > 0 || P.mode === 'boat' || P.mode === 'swim' || P.mode === 'glide' || P.dead) return; P.atk = 1; P.cd = .38; P.combo++; P.yaw = aimYaw(); Snd.fx('swing'); P.hitT = .1; P.vx += Math.sin(P.yaw) * 3; P.vz += Math.cos(P.yaw) * 3; }
function aimYaw() { let best = null, bd = 9; const c = f => { const d = hyp(f.x - P.x, f.z - P.z); if (d < bd && Math.abs(angDiff(Math.atan2(f.x - P.x, f.z - P.z), Cam.yaw)) < 1.4) { bd = d; best = f; } }; FOES.forEach(f => f.dead || c(f)); if (Boss) c(Boss); return best ? Math.atan2(best.x - P.x, best.z - P.z) : hyp(P.vx, P.vz) > 1 ? P.yaw : Cam.yaw; }
function throwFire(bomb) {
  if (P.dead || P.mode === 'boat' || P.mode === 'swim') return false; if (!bomb) { if (S.step < 1) { UI.toast('Only the lantern swing for now. Nenek Sari keeps the ember.'); return; } if (P.em < .2 || P.cd > 0) return; P.em -= .2; P.cd = .32; }
  let y = Cam.yaw, tgt = null, bd = 30; const c = f => { const d = hyp(f.x - P.x, f.z - P.z), a = Math.abs(angDiff(Math.atan2(f.x - P.x, f.z - P.z), Cam.yaw)); if (a < .5 && d < bd) { bd = d; tgt = f; } }; FOES.forEach(f => f.dead || c(f)); if (Boss) c(Boss); let vy = Math.sin(-Cam.pitch + .16) * 20; if (tgt) { y = Math.atan2(tgt.x - P.x, tgt.z - P.z); vy = ((tgt.y + (tgt === Boss ? 3 : .6)) - (P.y + 1.3)) / Math.max(1, bd) * 20; } P.yaw = y; P.atk = .7; Snd.fx('fire'); const v = bomb ? 13 : 20; SHOTS.push({ x: P.x + Math.sin(y) * .8, y: P.y + 1.35, z: P.z + Math.cos(y) * .8, vx: Math.sin(y) * v, vy: bomb ? 5 : vy, vz: Math.cos(y) * v, l: 2.2, bomb }); return true;
}
function stepShots(dt) {
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    const s = SHOTS[i]; s.l -= dt; if (s.bomb) s.vy -= 13 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; let boom = s.l <= 0 || s.y < Math.max(0, groundH(s.x, s.z)) + .1;
    if (s.foe) { if (Math.hypot(s.x - P.x, s.y - P.y - 1, s.z - P.z) < .95) { hurt(1, s.x - s.vx, s.z - s.vz); boom = 1; } const k = s.big ? 1.6 : 1; part(s.x, s.y, s.z, 0, .75 * k, .75 * k, 0, 0, 1.3, .3, 2.2, 0); part(s.x, s.y, s.z, 0, .28 * k, .28 * k, 0, 0, 2, 1.4, 2.4, 0); }
    else { const n = FOES.some(f => !f.dead && Math.hypot(f.x - s.x, f.y + .5 - s.y, f.z - s.z) < 1.35) || Boss && hyp(Boss.x - s.x, Boss.z - s.z) < 2.2 && s.y < Boss.y + 7; if (n) boom = 1; flame(s.x, s.y - .3, s.z, .7, [1, .45, .1], 1.2); G.lights.push({ x: s.x, y: s.y, z: s.z, r: 12, c: [1, .5, .15], i: 2, w: 9 }); if (Math.random() < .8) puff({ x: s.x, y: s.y, z: s.z, vx: rnd(-1, 1), vy: rnd(.5, 1.5), vz: rnd(-1, 1), s0: .12, life: .5, c: [1, .5, .15], k: 2 }); }
    if (boom) { SHOTS.splice(i, 1); if (!s.foe) { if (s.bomb) { hitArea(s.x, s.y, s.z, 5, 3); Snd.fx('boom'); Cam.shake = .5; for (const c of [[1, .5, .15], [1, .25, .3], [.3, .9, 1], [1, .9, .3]]) burst(s.x, s.y + .5, s.z, 40, c, { v: 10, life: 1.1, s: 1.5 }); } else { hitArea(s.x, s.y, s.z, 2, dmg()); burst(s.x, s.y, s.z, 22, [1, .5, .15], { v: 4, life: .6 }); } } }
  }
}
function useItem(k) {
  if (P.dead || !has(k) || !ITEMS[k].use) { if (!has(k) && ITEMS[k].use) UI.toast('No ' + ITEMS[k].n + ' left'); return; }
  if (k === 'mango') { if (S.hp >= S.max) return UI.toast('Hearts already full'); S.hp = Math.min(S.max, S.hp + 1); } else if (k === 'meal') { if (S.hp >= S.max) return UI.toast('Hearts already full'); S.hp = S.max; } else if (k === 'coconut') { P.st = P.em = 1; } else if (k === 'chili') { P.hot = 25; UI.toast('Your flame roars!'); } else if (k === 'cracker') { if (!throwFire(1)) return; }
  give(k, -1); if (k !== 'cracker') Snd.fx('eat'); burst(P.x, P.y + 1.4, P.z, 12, k === 'chili' ? [1, .2, .1] : [.6, 1, .4], { v: 2, g: -1 }); questTick();
}
