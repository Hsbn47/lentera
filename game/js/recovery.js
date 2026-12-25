'use strict';
/* LENTERA: rebuilds the graphics and carries on when the browser resets the GPU */
let gpuLost = false;
cv.addEventListener('webglcontextlost', event => {
  event.preventDefault(); // without this the browser never gives the context back
  gpuLost = true;
  if (running && !E.title) { save(); UI.toast('Graphics were reset. Relighting the isles...'); }
});
cv.addEventListener('webglcontextrestored', () => {
  const tier = G.tier;
  hdr = {}; bloom = []; shFB = shTex = null; G.shs = 0;
  glInit(cv); G.tier = tier;
  if (running) { buildMeshes(); glWorld(); glSize(innerWidth * Math.min(1.5, devicePixelRatio || 1), innerHeight * Math.min(1.5, devicePixelRatio || 1)); }
  gpuLost = false; G.dirty = true;
});
