'use strict';
/* LENTERA: saving and loading a journey */
/* ---------- saving ---------- */
const SAVE = 'lentera_save_v1';
function save() { try { localStorage.setItem(SAVE, JSON.stringify({ S, p: [P.mode === 'boat' || P.mode === 'swim' ? null : P.x, P.y, P.z], b: [Boat.x, Boat.z, Boat.yaw], h: E.hour, it: ITEMSW.map((i, k) => i.gone ? k : -1).filter(k => k >= 0) })); } catch (e) { } }
function loadSave() { try { const d = JSON.parse(localStorage.getItem(SAVE)); if (!d || !d.S) return false; S = Object.assign(newState(), d.S); E.hour = d.h; [Boat.x, Boat.z, Boat.yaw] = d.b; if (d.p[0] !== null) { P.x = d.p[0]; P.z = d.p[2]; P.y = d.p[1]; } if (S.hp <= 0) S.hp = S.max; d.it.forEach(k => { if (ITEMSW[k]) ITEMSW[k].re = ITEMSW[k].gone = 1; }); if (S.glider) HERO.pack = 1; if (S.grove) FOES.forEach(f => { if (f.zone === 'grove') f.dead = 1; }); return true; } catch (e) { return false; } }
