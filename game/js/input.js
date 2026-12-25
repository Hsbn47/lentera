'use strict';
/* LENTERA: keyboard, mouse and starting a game */
const K = {}; let mouseDX = 0, mouseDY = 0, drag = false, jumpQ = 0, rollQ = 0, lastMouse = 0, running = false, errShown = 0;
const cv = $('#c');
window.addEventListener('error', e => { if (errShown++ < 1) { const b = $('#load p'); if (b) b.textContent = 'Error: ' + e.message; } });
function lockPtr() { try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
const locked = () => document.pointerLockElement === cv;
function startGame(cont) {
  if (!running || !E.title || E.starting) return; E.starting = 1; Snd.init(); Snd.fx('quest'); UI.fade(() => {
    if (!cont) { try { localStorage.removeItem(SAVE); } catch (e) { } S = newState(); HERO.pack = 0; setupWorld(); resetPlayer(); E.hour = ARRIVAL.hour; } else { setupWorld(); resetPlayer(); loadSave(); }
    E.title = 0; E.starting = 0; SkyLantern.tiers = SkyLantern.tiers.map((_, i) => +(i < lanternPower() * 4)); // drop the glow the title lent it
    PARTS.length = 0; for (let i = 0; i < 34; i++) { const t = i * .42; puff({ x: VOLC.x + rnd(-6, 6) + t * 3.4, y: W.lavaY + 24 + t * 4.6, z: VOLC.z + rnd(-6, 6) + t * .6, vx: 3.4, vy: 5, vz: .6, type: 6, s0: 9, s1: 38, life: 15, t, c: [.36, .32, .34], a: .6, k: .62 }); } SKYL.length = 0; E.weather = 'clear'; E.wt = 130; E.cloud = .28; E.wet = 0; document.body.classList.remove('title'); $('#title').classList.remove('on'); questTick(); UI.sig = ''; if (!cont) UI.banner('Teluk Lentera', 'Find Nenek Sari in the village ahead');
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

