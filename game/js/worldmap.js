'use strict';
/* LENTERA: paints the world map from the real terrain, so map and island always match */
let MAPC; // baked map canvas
function buildMap() {
  MAPC = document.createElement('canvas'); MAPC.width = MAPC.height = 640; const g = MAPC.getContext('2d'), im = g.createImageData(640, 640), d = im.data;
  for (let j = 0; j < 640; j++) for (let i = 0; i < 640; i++) {
    const x = (i + .5) * 2 - HALF, z = (j + .5) * 2 - HALF, h = groundH(x, z); let c;
    if (h < 0) { const t = clamp(-h / 13, 0, 1); c = [lerp(92, 22, Math.sqrt(t)), lerp(190, 74, Math.sqrt(t)), lerp(186, 112, Math.sqrt(t))]; if (h > -.7) c = [232, 208, 150]; }
    else {
      const n = groundN(x, z), q = ((j / 2.5 | 0) * 256 + (i / 2.5 | 0)) * 4, v = BIO[q] / 255, J = BIO[q + 1] / 255, S = BIO[q + 2] / 255; c = [84, 128, 46];
      const mx = (b, t) => c = [lerp(c[0], b[0], t), lerp(c[1], b[1], t), lerp(c[2], b[2], t)]; mx([32, 84, 50], J); mx([182, 124, 48], S); mx([78, 52, 54], v); mx([240, 220, 160], smooth(2.6, 1.6, h)); if (n[1] < .8) mx([140, 124, 106], .6);
      mx([104, 158, 84], splAt(x, z, 1) * .8); mx([238, 214, 158], splAt(x, z, 0)); const l = .72 + .5 * clamp(-n[0] * .8 - n[2] * .8 + .55, 0, 1); c = c.map(a => a * l * lerp(.75, 1, splAt(x, z, 3)));
      if (hyp(x - VOLC.x, z - VOLC.z) < 17) c = [255, 120, 40];
    }
    const q = (j * 640 + i) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
