'use strict';
/* LENTERA: the full world map: region names, shrines, quest route, legend and fast travel */
const MAP_REACH = 510; // metres from the centre to the edge of the map
Object.assign(UI, {
  map() {
    const n = 960, g = $('#map').getContext('2d'), k = n / (2 * MAP_REACH), to = (x, z) => [(x + MAP_REACH) * k, (z + MAP_REACH) * k];
    g.drawImage(MAPC, (HALF - MAP_REACH) / 2, (HALF - MAP_REACH) / 2, MAP_REACH, MAP_REACH, 0, 0, n, n); g.fillStyle = 'rgba(255,214,140,.10)'; g.fillRect(0, 0, n, n);
    this.compass(g, 92, 872, 52); g.textAlign = 'center'; g.lineJoin = 'round';
    Route.wait = 0; updateRoute(0, this.cur && this.cur.p); drawRoute(g, to, 9);
    for (const q of quests()) if (q.p) { const on = q.id === S.track; g.strokeStyle = on ? '#ffd23a' : 'rgba(255,255,255,.8)'; g.lineWidth = on ? 9 : 4; g.beginPath(); g.arc(...to(q.p.x, q.p.z), on ? 33 : 26, 0, TAU); g.stroke(); }
    for (const m of this.marks(1)) this.sym(g, m, ...to(m.x, m.z), m.t === 'great' ? 25 : m.t === 'dot' ? 16 : 20);
    for (const r of REGIONS) { const known = S.seen.includes(r.n), [x, y] = to(r.x, r.z), size = known ? 29 : 38; g.font = `700 ${size}px Georgia,"Palatino Linotype",serif`; g.lineWidth = 8; g.strokeStyle = 'rgba(36,20,40,.88)'; const ty = y + (r.r === 130 ? -52 : 62), half = g.measureText(known ? r.n : '?').width / 2 + 10, lx = clamp(x, half, n - half); g.strokeText(known ? r.n : '?', lx, ty); g.fillStyle = known ? '#fff8e0' : 'rgba(255,248,224,.75)'; g.fillText(known ? r.n : '?', lx, ty); }
    this.arrow(g, ...to(P.x, P.z), PI - P.yaw, 20); this.legend();
  },
  compass(g, x, y, r) { g.save(); g.translate(x, y); for (let i = 0; i < 8; i++) { const long = i % 2 ? .55 : 1; g.fillStyle = i % 2 ? 'rgba(255,240,200,.45)' : 'rgba(255,240,200,.85)'; g.beginPath(); g.moveTo(0, -r * long); g.lineTo(r * .17, -r * .17); g.lineTo(0, 0); g.lineTo(-r * .17, -r * .17); g.fill(); g.rotate(PI / 4); } g.fillStyle = '#fff0c8'; g.font = '700 26px Georgia,serif'; g.textAlign = 'center'; g.fillText('N', 0, -r - 8); g.restore(); },
  legend() {
    const rows = [['route', 'Your route'], [{ t: 'shrine', c: '#ffb03a' }, 'Lit shrine: click to travel'], [{ t: 'shrine', c: '#73ff80' }, 'Sleeping shrine'], [{ t: 'great', c: '#e8d8ff' }, 'Great Lantern'], [{ t: 'home', c: '#ffe2a8' }, 'Village: click to travel'], [{ t: 'boat', c: '#7fe0ff' }, 'Your boat']], box = $('#legend'); box.textContent = '';
    const q = this.cur; $('#mapgoal').textContent = q ? q.n : ''; $('#mapstep').textContent = q ? q.t : '';
    for (const [mark, label] of rows) { const row = document.createElement('div'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; row.append(c, label); box.append(row); if (mark === 'route') { g.strokeStyle = '#d99a12'; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([10, 16]); g.beginPath(); g.moveTo(8, 46); g.quadraticCurveTo(28, 6, 58, 24); g.stroke(); } else this.sym(g, mark, 32, 34, 17); }
  },
  mapClick(e) { e.stopPropagation(); const b = $('#map').getBoundingClientRect(), x = ((e.clientX - b.left) / b.width * 2 - 1) * MAP_REACH, z = ((e.clientY - b.top) / b.height * 2 - 1) * MAP_REACH; for (const k in W.shrines) { const s = W.shrines[k]; if (hyp(s.x - x, s.z - z) < 28) { if (!S.lit[k]) return this.toast('Light this shrine first to travel here'); if (Boss) return this.toast('You cannot leave this fight'); this.toggle(null); return this.fade(() => { P.mode = 'walk'; P.x = s.x; P.z = s.z + 6; P.y = at(P.x, P.z).y; P.vx = P.vy = P.vz = 0; Snd.fx('light'); }); } } if (hyp(x + 30, z - 246) < 36 && S.step > 0 && !Boss) { this.toggle(null); this.fade(() => { P.mode = 'walk'; P.x = -30; P.z = 262; P.y = at(P.x, P.z).y; P.vx = P.vy = P.vz = 0; }); } },
});
