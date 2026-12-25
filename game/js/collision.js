'use strict';
/* LENTERA: solid objects, platforms and pushing characters out of them */
/* ---- colliders ---- */
const SC = 16, sk = (x, z) => (Math.floor(x / SC) + 500) * 1000 + Math.floor(z / SC) + 500;
function addSolid(s) { // {x,z,r} circle or {x,z,rot,hw,hd} box; y1 top
  const R = s.r || Math.hypot(s.hw, s.hd);
  for (let a = Math.floor((s.x - R) / SC); a <= Math.floor((s.x + R) / SC); a++) for (let b = Math.floor((s.z - R) / SC); b <= Math.floor((s.z + R) / SC); b++) {
    const k = (a + 500) * 1000 + b + 500; if (!W.solids.has(k)) W.solids.set(k, []); W.solids.get(k).push(s);
  }
}
const addPlat = p => W.plats.push(p); // {x,z,r,top} or {x,z,rot,hw,hd,top,top2?}
function platformH(x, z, y) {
  let best = -99;
  for (const p of W.plats) {
    const dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue;
    let t = p.top;
    if (p.r) { if (dx * dx + dz * dz > p.r * p.r) continue; }
    else { const c = Math.cos(p.rot), s = Math.sin(p.rot), lx = c * dx - s * dz, lz = s * dx + c * dz; if (Math.abs(lx) > p.hw || Math.abs(lz) > p.hd) continue; if (p.top2 !== undefined) t = lerp(p.top, p.top2, (lz + p.hd) / (2 * p.hd)); }
    if (t <= y + .65 && t > best) best = t;
  }
  return best;
}
function pushOut(o, rad) {
  const l = W.solids.get(sk(o.x, o.z)); if (!l) return false; let hit = false;
  for (const s of l) {
    if (o.y > s.y1 - .25 || (s.y0 !== undefined && o.y + 1.5 < s.y0)) continue;
    const dx = o.x - s.x, dz = o.z - s.z;
    if (s.r) { const d = hyp(dx, dz), m = s.r + rad; if (d < m && d > .001) { o.x = s.x + dx / d * m; o.z = s.z + dz / d * m; hit = true; } }
    else {
      const c = Math.cos(s.rot), n = Math.sin(s.rot); let lx = c * dx - n * dz, lz = n * dx + c * dz; const ex = s.hw + rad, ez = s.hd + rad;
      if (Math.abs(lx) < ex && Math.abs(lz) < ez) { if (ex - Math.abs(lx) < ez - Math.abs(lz)) lx = Math.sign(lx) * ex; else lz = Math.sign(lz) * ez; o.x = s.x + c * lx + n * lz; o.z = s.z - n * lx + c * lz; hit = true; }
    }
  }
  return hit;
}

