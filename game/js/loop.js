'use strict';
/* LENTERA: main loop, adaptive quality and boot */
let last = 0, slow = 0, fast = 0, svT = 0, fN = 0;
function frame(now) {
  requestAnimationFrame(frame); if (gpuLost) { last = now; return; }
  let dt = Math.min(.12, (now - last) / 1000 || .016); last = now; if (dt <= 0) return; fN++; const raw = dt;
  const pause = UI.open && !E.title; stepEnv(dt, E.title || pause || !!UI.dl);
  if (!E.title) {
    P.noE = Math.max(0, (P.noE || 0) - dt); jumpQ = Math.max(0, jumpQ - dt); rollQ = Math.max(0, rollQ - dt); const b = UI.busy(); if (!b) S.time += dt;
    const I = { x: b ? 0 : (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), y: b ? 0 : (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0), run: K.ShiftLeft || K.ShiftRight, jump: 0, roll: 0, mouse: now - lastMouse < 1500 }; const n = Math.max(1, Math.ceil(dt / .02));
    if (!pause) for (let i = 0; i < n; i++) { I.jump = jumpQ > 0 && !b; const m0 = P.mode, g0 = P.ground; I.roll = rollQ > 0 && !b; stepPlayer(dt / n, I); if (I.jump && (P.mode !== m0 || g0 && !P.ground)) { jumpQ = 0; } if (P.roll > 0) rollQ = 0; stepFoes(dt / n); stepBoss(dt / n); stepSkyLantern(dt / n); }
    if (!pause) { stepShots(dt); stepWorld(dt); } let bd = 1e9; UI.near = null; if (!b && !P.dead && P.mode !== 'boat' && P.mode !== 'glide') for (const i of INTER) { if (i.on && !i.on()) continue; const d = hyp(i.x - P.x, i.z - P.z); if (d < i.r && d / i.r + (i.w || 0) < bd && Math.abs(floorAt(i.x, i.z, P.y + 1) - P.y) < 4) { bd = d / i.r + (i.w || 0); UI.near = i; } }
    svT += dt; if (svT > 20 && !b && !Boss && !P.dead) { svT = 0; save(); }
  } else { stepWorld(dt); stepSkyLantern(dt); while (SKYL.length < 34) SKYL.push(mkSky(SPOT.village.x + rnd(-20, 60), rnd(5, 60), SPOT.village.z + rnd(-40, 60))); }
  camera(dt); if (!pause || fN % 4 === 0) { present(pause ? 0 : dt); renderFrame(E, Cam, E.title ? { x: SPOT.village.x, y: 4, z: W.dock.z0 + 34 } : P); } UI.frame(dt);
  const near = clamp(groundH(P.x, P.z), 0, 30); Snd.tick(E, 1 - near / 32, smooth(20, 90, P.y), !!Boss || FOES.some(f => !f.dead && f.agg && hyp(f.x - P.x, f.z - P.z) < 16));
  // adaptive quality
  if (!G.lockQ && fN > 20 && document.visibilityState === 'visible') { if (raw > .034) { slow++; fast = 0; } else { slow = Math.max(0, slow - .5); fast++; } if (slow > 45) { slow = 0; if (G.tier > 0 && G.tier !== 3) G.tier--; else if (G.scale > (G.soft ? .8 : .6)) G.scale = Math.max(G.soft ? .8 : .6, G.scale - .12); else G.lockQ = 1; dispatchEvent(new Event('resize')); } }
}
async function boot() {
  const bar = $('#load i'), msg = $('#load p'), step = (p, t) => { bar.style.width = p + '%'; msg.textContent = t; return new Promise(r => setTimeout(r, 12)); };
  UI.scale(); if (!glInit(cv)) { msg.textContent = 'LENTERA needs WebGL 2. Please enable hardware acceleration in Chrome.'; return; }
  await step(8, 'Raising the islands'); buildHeight(); await step(42, 'Watering the terraces'); buildSplat(); await step(52, 'Planting the palms'); buildProps(); await step(60, 'Folding paper lanterns'); buildMeshes(); await step(76, 'Drawing the map'); buildMap(); await step(84, 'Mixing the sunset'); W.lavaY = groundH(VOLC.x, VOLC.z) + 2.5; glWorld(); await step(94, 'Waking the villagers'); setupWorld(); resetPlayer(); UI.init(); titleScene(); S.boat = 0; glSize(innerWidth * Math.min(1.5, devicePixelRatio || 1), innerHeight * Math.min(1.5, devicePixelRatio || 1));
  try { $('#contb').hidden = !localStorage.getItem(SAVE); } catch (e) { } running = true; await step(100, 'Ready'); $('#load').classList.add('off'); $('#title').classList.add('on'); last = performance.now(); requestAnimationFrame(frame);
}
boot().catch(e => { $('#load p').textContent = 'Error: ' + e.message; console.error(e); });
