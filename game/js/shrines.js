'use strict';
/* LENTERA: kindling the four shrine flames, opening chests and buying from the trader */
function useShrine(k) {
  if (S.lit[k]) { S.hp = S.max; P.st = P.em = 1; S.cp = k; Snd.fx('light'); burst(P.x, P.y + 1, P.z, 30, [1, .6, .2]); UI.toast('Warmth fills you. Hearts restored, journey saved.'); save(); return; }
  if (S.step < 1) return UI.toast('The bowl is cold. Nenek Sari in the village keeps the First Ember.');
  if (k === 'terrace' && !S.gates.every(x => x)) return UI.toast('Dry and sealed. Open the 3 sluice gates in the terraces.'); if (k === 'grove' && !S.grove) return UI.toast('The Gloom seals this shrine. Defeat every gloomling around it.'); if (k === 'tide' && S.turtle < 2) return UI.toast('Three pearl sockets sit empty. Perhaps the old turtle knows.');
  S.lit[k] = 1; feedSkyLantern(W.shrines[k]); S.cp = k; S.hp = S.max; Snd.fx('light'); Cam.shake = .5; const s = W.shrines[k]; burst(s.x, s.y + .5, s.z, 160, SHR[k].c, { v: 9, life: 1.8, g: 2, s: 1.6 }); burst(s.x, s.y + .5, s.z, 80, [1, .6, .2], { v: 6, life: 1.6, g: 1 }); for (let i = 0; i < 10; i++) SKYL.push(mkSky(s.x + rnd(-5, 5), s.y + 1 + rnd(3), s.z + rnd(-5, 5)));
  if (litN() === 4) S.step = 2; questDone(SHR[k].n + ' rekindled', litN() === 4 ? 'The Sky Lantern is full. Climb Mount Surya!' : 'Sky Lantern ' + litN() + ' of 4: the Gloom draws back');
}
function openChest(c) { S.chests.push(c.i); Snd.fx('get'); burst(c.x, c.y + .8, c.z, 40, [1, .8, .3], { v: 4 }); const t = []; for (const k in c.l) { const n = c.l[k]; if (k === 'coins') { S.coins += n; t.push(n + ' coins'); } else if (k === 'heart') { S.max++; S.hp = S.max; t.push('+1 heart'); } else { give(k, n); t.push(ITEMS[k].n + ' x' + n); } } UI.toast('Chest: ' + t.join(', '), 'big'); save(); }
function buy(k, c, n = 1) { if (S.coins < c) { UI.toast('Not enough coins'); return; } S.coins -= c; give(k, n); Snd.fx('coin'); UI.toast('Bought ' + ITEMS[k].n + (n > 1 ? ' x' + n : '')); }
