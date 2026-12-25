'use strict';
/* LENTERA: Teluk Lentera, the starting village: houses, plaza, market, pier and the tall skyline */
const DYES = [[.68, .17, .10], [.76, .45, .13], [.14, .16, .48], [.50, .10, .12], [.10, .30, .24]]; // brick, amber, indigo, maroon, paddy
function buildVillage({ V, R, take, gate }) {
  W.houses = [];
  const roofs = [[1, .95, .9], [1.15, .82, .7], [.85, .85, 1], [1.05, 1, .85]];
  for (const [a, r, s] of [[.35, 31, 1], [.95, 33, 1.12], [1.62 + .5, 35, 1.05], [2.62, 32, 1.1], [3.66, 32, 1.05], [4.25, 33, 1.15], [5.05 + .3, 33, 1.0], [5.92, 31, 1.08]]) {
    const x = V.x + Math.sin(a) * r, z = V.z + Math.cos(a) * r, rot = Math.atan2(V.x - x, V.z - z); W.houses.push({ x, z, rot, s });
    prop('house', x, z, { rot, s, t: roofs[W.houses.length % 4], g: 1, r: 8, d: 900, dy: -.1, box: [3.4, 2.5, 5] }); stampAO(x, z, 8, .5); take(x, z, 9);
    const fx = x + Math.sin(rot) * 3.6 * s, fz = z + Math.cos(rot) * 3.6 * s; lampAt(fx, groundH(x, z) + 2.6 * s, fz, { r: 13, i: 1.2 }); for (const k of [-1, 1]) addSolid({ x: x + Math.cos(rot) * 5 * s * k, z: z - Math.sin(rot) * 5 * s * k, r: .2, y1: groundH(x, z) + 8 }); // roof prop posts
    if (R() < .8) { const q = rot + 1.2; prop(R.pick(['pots', 'crates', 'barrel']), x + Math.sin(q) * 4.6 * s, z + Math.cos(q) * 4.6 * s, { rot: R() * 6, c: .7, ch: 1.1, d: 160 }); }
    prop('flowerbed', x + Math.sin(rot - .75) * 4.7 * s, z + Math.cos(rot - .75) * 4.7 * s, { rot, d: 180 });
  }
  // hearth in plaza
  prop('hearth', V.x, V.z, { g: 1, d: 500, r: 4 }); addPlat({ x: V.x, z: V.z, r: 2.6, top: V.h + .35 }); addSolid({ x: V.x, z: V.z, r: 1.0, y1: V.h + 5 }); W.hearth = lampAt(V.x, V.h + 2.3, V.z, { r: 18, i: 1.4, always: 1, size: 1.8 }); take(V.x, V.z, 5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, x = V.x + Math.sin(a) * 14.5, z = V.z + Math.cos(a) * 14.5; prop('pole', x, z, { c: .15, ch: 4, d: 300 }); lanternString(V.x, V.h + 6.0, V.z, x, V.h + 4.9, z, 5); prop('flag', x, z, { y: V.h + 4.0, rot: a, d: 300, t: R.pick([[.66, .16, .10], [.72, .42, .12], [.14, .16, .46]]) }); take(x, z, 2); }
  prop('stall', V.x - 15, V.z - 9, { rot: 1.0, t: [.62, .16, .10], box: [1.7, .8, 2.6], d: 350, r: 4 }); prop('stall', V.x + 15, V.z - 9, { rot: -1.0, t: [.13, .16, .44], box: [1.7, .8, 2.6], d: 350, r: 4 }); take(V.x - 15, V.z - 9, 4); take(V.x + 15, V.z - 9, 4);
  lampAt(V.x - 14, V.h + 2.3, V.z - 8.4, { r: 9 }); lampAt(V.x + 14, V.h + 2.3, V.z - 8.4, { r: 9 });
  // gates north/south, penjor poles
  gate(V.x + 3.5, V.z - 41, 0, 1.0);
  for (const [dx, dz, r] of [[-5.5, 30, .4], [5.5, 30, -.4], [-5.5, 20, .4], [6, 20, -.4], [-4.5, -30, .4], [8, -30, -.4]]) { const x = V.x + dx, z = V.z + dz; prop('penjor', x, z, { rot: dx < 0 ? PI / 2 : -PI / 2, d: 500, c: .15, ch: 5, r: 7, g: 1 }); take(x, z, 2); }
  prop('bale', V.x + 24, V.z + 21, { rot: -2.2, d: 500, r: 6, g: 1 }); W.bale = { x: V.x + 24, z: V.z + 21 }; take(V.x + 24, V.z + 21, 6); lampAt(V.x + 24, V.h + 2.8, V.z + 21, { r: 10 }); addPlat({ x: V.x + 24, z: V.z + 21, rot: -2.2, hw: 2.3, hd: 1.8, top: V.h + .5 });
}
function buildSkyline({ V, take }) { // shadow-puppet stage, beach tower, lantern masts
  { const x = V.x - 25.5, z = V.z + 3.5; prop('panggung', x, z, { rot: PI / 2, d: 900, r: 8, g: 1, box: [4, 2.2, 5] }); take(x, z, 6); stampAO(x, z, 6, .4); lampAt(x + 1.2, V.h + 3.4, z, { r: 13, i: 1.2, size: 1.4 }); }
  { const x = V.x - 31, z = V.z + 57; prop('menara', x, z, { rot: .4, d: 1300, r: 10, g: 1 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) addSolid({ x: x + a * 1.9, z: z + b * 1.9, r: .3, y1: groundH(x, z) + 7 }); take(x, z, 5); lampAt(x, groundH(x, z) + 8.5, z, { r: 20, i: 1.3, size: 2 }); }
  for (const [dx, dz, r] of [[-7.5, 25, 0], [7.5, 25, 0], [-17, 13, .8], [17.5, 12, -.8], [-10, -34, 0], [12, -34, 0]]) { const x = V.x + dx, z = V.z + dz; prop('talllamp', x, z, { rot: r, c: .3, ch: 9, d: 900, r: 6, g: 1 }); take(x, z, 2.5); for (const k of [-1, 1]) lampAt(x + Math.cos(r) * 1.8 * k, groundH(x, z) + 7.5, z - Math.sin(r) * 1.8 * k, { r: 15, i: .9, size: 1.6 }); }
}
