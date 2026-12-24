'use strict';
/* LENTERA — boot, input, camera and the frame loop. */
const K = {}; let mouseDX = 0, mouseDY = 0, drag = false, jumpQ = 0, rollQ = 0, lastMouse = 0, running = false, errShown = 0;
const cv = $('#c');
window.addEventListener('error', e => { if (errShown++ < 1) { const b = $('#load p'); if (b) b.textContent = 'Error: ' + e.message; } });
function lockPtr() { try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
const locked = () => document.pointerLockElement === cv;
function startGame(cont) {
  if (!running || !E.title || E.starting) return; E.starting = 1; Snd.init(); Snd.fx('quest'); UI.fade(() => {
    if (!cont) { try { localStorage.removeItem(SAVE); } catch (e) { } S = newState(); HERO.pack = 0; setupWorld(); resetPlayer(); E.hour = 8.9; } else { setupWorld(); resetPlayer(); loadSave(); }
    E.title = 0; E.starting = 0; PARTS.length = 0; for (let i = 0; i < 34; i++) { const t = i * .42; puff({ x: VOLC.x + rnd(-6, 6) + t * 3.4, y: W.lavaY + 24 + t * 4.6, z: VOLC.z + rnd(-6, 6) + t * .6, vx: 3.4, vy: 5, vz: .6, type: 6, s0: 9, s1: 38, life: 15, t, c: [.36, .32, .34], a: .6, k: .62 }); } SKYL.length = 0; E.weather = 'clear'; E.wt = 130; E.cloud = .42; E.wet = 0; document.body.classList.remove('title'); $('#title').classList.remove('on'); questTick(); UI.sig = ''; if (!cont) UI.banner('Teluk Lentera', 'Find Nenek Sari in the village ahead');
  });
}
addEventListener('keydown', e => {
  const c = e.code; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c) || (e.ctrlKey && 'KeyS KeyD KeyA KeyW'.includes(c))) e.preventDefault(); if (e.repeat) return; K[c] = 1;
  if (E.title) { if (c === 'Enter' || c === 'Space') startGame(false); else if (c === 'KeyC' && !$('#contb').hidden) startGame(true); return; }
  if (c === 'KeyN') return UI.toast(Snd.toggle() ? 'Sound on' : 'Sound off'); if (UI.winOpen) { if (c === 'Enter' || c === 'Space' || c === 'KeyE') $('#cont').click(); return; }
  if (UI.dl) { if (['KeyE', 'Enter', 'Space'].includes(c)) UI.next(); else if (/^Digit[1-4]$/.test(c)) UI.choose(+c[5] - 1); else if (c === 'ArrowDown' || c === 'KeyS') UI.move(1); else if (c === 'ArrowUp' || c === 'KeyW') UI.move(-1); else if (c === 'Escape') UI.endDialog(); return; }
  if (c === 'KeyM') return UI.toggle('mapw'); if (c === 'KeyI' || c === 'Tab' || c === 'KeyJ') return UI.toggle('bag'); if (c === 'KeyH' || c === 'KeyP') return UI.toggle('help'); if (c === 'Escape') return UI.open ? UI.toggle(null) : 0; if (UI.open) return;
  if (c === 'Space') jumpQ = .14; if (c === 'KeyC' || c === 'ControlLeft') rollQ = .15; if (c === 'KeyE') interact(); if (c === 'KeyF') throwFire(); if (c === 'KeyT') UI.cycle(); if (/^Digit[1-5]$/.test(c)) useItem(HOT[+c[5] - 1]); if (c === 'KeyX') attack();
});
addEventListener('keyup', e => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; drag = false; });
function interact() { if (P.dead || P.noE > 0) return; if (P.mode === 'boat') return leaveBoat(); if (UI.near && P.mode !== 'glide') { P.vx = P.vz = 0; UI.near.f(); } }
addEventListener('mousedown', e => { if (E.title || UI.busy()) return; if (e.target.closest && e.target.closest('.slot')) return; Snd.init(); if (!locked()) lockPtr(); drag = true; if (e.button === 0) attack(); if (e.button === 2) throwFire(); });
addEventListener('mouseup', () => drag = false); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (UI.busy()) return; if (locked() || drag) { mouseDX += clamp(e.movementX, -160, 160); mouseDY += clamp(e.movementY, -160, 160); lastMouse = performance.now(); } });
addEventListener('wheel', e => { if (!UI.busy()) Cam.dist = clamp(Cam.dist * (e.deltaY > 0 ? 1.12 : .89), 3.2, 15); }, { passive: true });
addEventListener('resize', () => { UI.scale(); if (running) glSize(innerWidth * Math.min(1.5, devicePixelRatio || 1), innerHeight * Math.min(1.5, devicePixelRatio || 1)); });
$('#newb').onclick = e => { e.stopPropagation(); startGame(false); }; $('#contb').onclick = e => { e.stopPropagation(); startGame(true); };

function camera(dt) {
  Cam.shake = Math.max(0, Cam.shake - dt * 1.6);
  if (E.title) { const t = E.time * .035, bx = SPOT.village.x + 1.5 + Math.sin(t) * 2.2, bz = W.dock.z0 + 23.5 + Math.cos(t * .7) * 2; Cam.eye = [bx, 4.1 + Math.sin(t * 1.3) * .5, bz]; Cam.at = [SPOT.village.x + 22, 13.5, SPOT.village.z - 62]; Cam.fov = .86; Cam.yaw = PI; return; }
  if (E.cine > 0) { E.cine -= dt; const g = W.great, a = .55 - E.cine * .11; Cam.eye = [g.x + Math.sin(a) * 31, g.y + 1.5 - E.cine * .3, g.z + Math.cos(a) * 31]; Cam.at = [g.x, g.y + 4.5, g.z]; Cam.fov = 1.02; mouseDX = mouseDY = 0; return; }
  if (!UI.busy()) { Cam.yaw -= mouseDX * .0026; Cam.pitch = clamp(Cam.pitch + mouseDY * .0021, -.55, 1.25); const r = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), u = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0); Cam.yaw -= r * dt * 2.1; Cam.pitch = clamp(Cam.pitch + u * dt * 1.2, -.55, 1.25); if (r || u) lastMouse = performance.now(); } mouseDX = mouseDY = 0;
  const T = UI.dl && UI.dl.n, md = P.mode, want = (md === 'boat' ? 1.75 : md === 'glide' ? 1.5 : Boss ? 1.45 : 1) * Cam.dist; Cam.d = damp(Cam.d || want, want, 3, dt); let fx = P.x, fy = P.y + (md === 'swim' ? 1.3 : 1.72), fz = P.z, yaw = Cam.yaw, pit = Cam.pitch, d = Cam.d;
  if (T) { const dy = T.y + (T.big ? 1.6 : 1.2) * (T.s || 1); fx = (P.x + T.x) / 2; fz = (P.z + T.z) / 2; fy = Math.max(P.y + 1.1, dy) - .15; const a = Math.atan2(T.x - P.x, T.z - P.z); yaw = a + 1.02; if (Math.abs(angDiff(a - 1.02, Cam.yaw)) < Math.abs(angDiff(yaw, Cam.yaw))) yaw = a - 1.02; pit = .1; d = T.big ? 9.5 : 4.4; }
  Cam.tf = damp(Cam.tf || 0, T ? 1 : 0, 5, dt); if (!T && Cam.tf < .02) Cam.tf = 0; Cam.fx = damp(Cam.fx === undefined ? fx : Cam.fx, fx, 16, dt); Cam.fy = damp(Cam.fy === undefined ? fy : Cam.fy, fy, 9, dt); Cam.fz = damp(Cam.fz === undefined ? fz : Cam.fz, fz, 16, dt); if (hyp(Cam.fx - fx, Cam.fz - fz) > 25) { Cam.fx = fx; Cam.fy = fy; Cam.fz = fz; Cam.ry = yaw; }
  Cam.ry = Cam.ry === undefined ? yaw : Cam.ry + angDiff(yaw, Cam.ry) * (1 - Math.exp(-(T || Cam.tf > 0 ? 5 : 40) * dt)); Cam.rp = damp(Cam.rp === undefined ? pit : Cam.rp, pit, T || Cam.tf > 0 ? 5 : 40, dt); Cam.rd = damp(Cam.rd || d, d, 6, dt);
  const cp = Math.cos(Cam.rp), dx = -Math.sin(Cam.ry) * cp, dy = Math.sin(Cam.rp), dz = -Math.cos(Cam.ry) * cp; let D = Cam.rd; for (let s = .8; s <= Cam.rd; s += .4) { const y = Cam.fy + dy * s; if (Math.max(groundH(Cam.fx + dx * s, Cam.fz + dz * s), .0) + .3 > y) { D = Math.max(1.4, s - .3); break; } } Cam.cd = D < (Cam.cd || D) ? damp(Cam.cd || D, D, 18, dt) : damp(Cam.cd || D, D, 3, dt); D = Cam.cd;
  const sh = Cam.shake * Cam.shake * .35, ex = Cam.fx + dx * D, ez = Cam.fz + dz * D, ey = Math.max(Cam.fy + dy * D, groundH(ex, ez) + .35, .35), sx = -Math.cos(Cam.ry) * .35, sz = Math.sin(Cam.ry) * .35; Cam.eye = [ex + sx + rnd(-sh, sh), ey + rnd(-sh, sh), ez + sz + rnd(-sh, sh)]; Cam.at = [Cam.fx + sx, Cam.fy + Math.max(0, -Cam.rp) * 1.2 + .1, Cam.fz + sz]; const sp = P.mode === 'glide' || P.spd > 8 || Math.abs(Boat.v) > 12 && P.mode === 'boat'; Cam.fov = damp(Cam.fov, sp ? 1.03 : .92, 3, dt);
}
let last = 0, slow = 0, fast = 0, svT = 0, fN = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.12, (now - last) / 1000 || .016); last = now; if (dt <= 0) return; fN++; const raw = dt;
  const pause = UI.open && !E.title; stepEnv(dt, E.title || pause || !!UI.dl);
  if (!E.title) {
    P.noE = Math.max(0, (P.noE || 0) - dt); jumpQ = Math.max(0, jumpQ - dt); rollQ = Math.max(0, rollQ - dt); const b = UI.busy(); if (!b) S.time += dt;
    const I = { x: b ? 0 : (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), y: b ? 0 : (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0), run: K.ShiftLeft || K.ShiftRight, jump: 0, roll: 0, mouse: now - lastMouse < 1500 }; const n = Math.max(1, Math.ceil(dt / .02));
    if (!pause) for (let i = 0; i < n; i++) { I.jump = jumpQ > 0 && !b; const m0 = P.mode, g0 = P.ground; I.roll = rollQ > 0 && !b; stepPlayer(dt / n, I); if (I.jump && (P.mode !== m0 || g0 && !P.ground)) { jumpQ = 0; } if (P.roll > 0) rollQ = 0; stepFoes(dt / n); }
    if (!pause) { stepShots(dt); stepWorld(dt); } let bd = 1e9; UI.near = null; if (!b && !P.dead && P.mode !== 'boat' && P.mode !== 'glide') for (const i of INTER) { if (i.on && !i.on()) continue; const d = hyp(i.x - P.x, i.z - P.z); if (d < i.r && d / i.r + (i.w || 0) < bd && Math.abs(floorAt(i.x, i.z, P.y + 1) - P.y) < 4) { bd = d / i.r + (i.w || 0); UI.near = i; } }
    svT += dt; if (svT > 20 && !b && !Boss && !P.dead) { svT = 0; save(); }
  } else { stepWorld(dt); while (SKYL.length < 34) SKYL.push(mkSky(SPOT.village.x + rnd(-10, 90), rnd(5, 60), SPOT.village.z + rnd(-70, 60))); }
  camera(dt); if (!pause || fN % 4 === 0) { present(pause ? 0 : dt); renderFrame(E, Cam, E.title ? { x: SPOT.village.x + 6, y: 4, z: W.dock.z0 + 2 } : P); } UI.frame(dt);
  const near = clamp(groundH(P.x, P.z), 0, 30); Snd.tick(E, 1 - near / 32, smooth(20, 90, P.y), !!Boss || FOES.some(f => !f.dead && f.agg && hyp(f.x - P.x, f.z - P.z) < 16));
  // adaptive quality
  if (!G.lockQ && fN > 20 && document.visibilityState === 'visible') { if (raw > .034) { slow++; fast = 0; } else { slow = Math.max(0, slow - .5); fast++; } if (slow > 45) { slow = 0; if (G.tier > 0 && G.tier !== 3) G.tier--; else if (G.scale > (G.soft ? .8 : .6)) G.scale = Math.max(G.soft ? .8 : .6, G.scale - .12); else G.lockQ = 1; dispatchEvent(new Event('resize')); } }
}
async function boot() {
  const bar = $('#load i'), msg = $('#load p'), step = (p, t) => { bar.style.width = p + '%'; msg.textContent = t; return new Promise(r => setTimeout(r, 12)); };
  UI.scale(); if (!glInit(cv)) { msg.textContent = 'LENTERA needs WebGL 2. Please enable hardware acceleration in Chrome.'; return; }
  await step(8, 'Raising the islands'); buildHeight(); await step(42, 'Watering the terraces'); buildSplat(); await step(52, 'Planting the palms'); buildProps(); await step(60, 'Folding paper lanterns'); buildMeshes(); await step(76, 'Drawing the map'); buildMap(); await step(84, 'Mixing the sunset'); W.lavaY = groundH(VOLC.x, VOLC.z) + 2.5; glWorld(); await step(94, 'Waking the villagers'); setupWorld(); resetPlayer(); UI.init(); E.title = 1; E.hour = 18.15; S.boat = 0; glSize(innerWidth * Math.min(1.5, devicePixelRatio || 1), innerHeight * Math.min(1.5, devicePixelRatio || 1));
  try { $('#contb').hidden = !localStorage.getItem(SAVE); } catch (e) { } running = true; await step(100, 'Ready'); $('#load').classList.add('off'); $('#title').classList.add('on'); last = performance.now(); requestAnimationFrame(frame);
}
boot().catch(e => { $('#load p').textContent = 'Error: ' + e.message; console.error(e); });
