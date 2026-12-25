'use strict';
/* LENTERA: drawing and dressing every person */
/* ---------- people ---------- */
const SK = [[.52, .27, .14], [.62, .35, .2], [.42, .2, .1], [.7, .42, .26]], hx = hexLin;
function human(o) {
  if (o.pal.fig) return figure(o);
  const pal = o.pal, s = o.s || 1, sp = o.spd || 0, ph = o.ph || 0, t = E.time + (o.seed || 0), mv = clamp(sp / 5, 0, 1), run = clamp((sp - 5.5) / 4, 0, 1), sw = Math.sin(ph) * (.62 * mv + .3 * run), sw2 = Math.sin(ph + PI) * (.62 * mv + .3 * run), bob = Math.abs(Math.cos(ph)) * .06 * mv + (1 - mv) * Math.sin(t * 1.8) * .008;
  const hy = .84; let root = aTRS(o.x, o.y + (hy + bob) * s, o.z, (o.lean || 0) + mv * .06 + run * .2, o.yaw, o.bank || 0, s); if (o.swim) root = aTRS(o.x, o.y + .72 * s, o.z, 1.25, o.yaw, Math.sin(ph) * .12, s); if (o.roll) root = aMul(aT(o.x, o.y + .6, o.z), aMul(aRY(o.yaw), aMul(aRX(o.roll * TAU), aT(0, -.05, 0)))); if (o.sit) root = aTRS(o.x, o.y + (o.sitH || .4) * s, o.z, o.lean || 0, o.yaw, o.bank || 0, s);
  contactShade(o.x, o.y, o.z, .42 * s, o.air || o.swim || o.glide); const D = (n, m, c) => draw(n, m, c[0], c[1], c[2], o.glow || 0); const top = pal.top, tw = Math.sin(ph) * .12 * mv, tor = aMul(root, aRY(tw));
  D('h_torso', tor, top); D('h_belt', tor, pal.belt || [.8, .5, .1]);
  const hd = aMul(tor, aTRS(0, .8, .01, (o.nod || 0) - run * .15 - (o.swim ? 1.0 : 0) + Math.sin(t * .9) * .03, (o.look || 0) - tw + (o.talk ? Math.sin(t * 2.3) * .1 : 0), 0));
  D('h_head', hd, pal.skin); const bl = (t * .35 + (o.seed || 0)) % 1 < .035 ? .1 : 1; draw('h_eyes', bl < 1 ? aMul(hd, aTRS(0, .018, 0, 0, 0, 0, 1, .12, 1)) : hd, 1, 1, 1, 1, 0); if (o.talk && Math.sin(t * 17) > 0) draw('h_mouth', hd, 1, 1, 1, 0, 0); draw('h_face', hd, 1, 1, 1, 0, 0);
  D(pal.hairT || 'h_hairS', hd, pal.hair || [.03, .02, .02]); if (pal.hat) D(pal.hat, aMul(hd, aT(0, pal.hat === 'h_caping' ? .2 : .06, -.02)), pal.hatC || [1, 1, 1]); if (pal.beard) D('h_beard', hd, [1, 1, 1]);
  if (pal.scarf) { D('h_scarf', tor, pal.scarf); let m = aMul(tor, aTRS(.06, .56, -.17, 0, 0, 0)); const fl = clamp(.25 + mv * .75 + run * .4 + (o.air ? .7 : 0), 0, 1.5); for (let k = 0; k < 4; k++) { m = aMul(m, aRX(fl * (k ? .16 : .8) + Math.sin(t * 7 - k * 1.1) * (.1 + .1 * fl))); D('h_tail', m, pal.scarf); m = aMul(m, aT(0, -.27, -.06)); } }
  if (pal.pack) draw('h_pack', tor, 1, 1, 1, 0);
  const legs = (sd, a) => { let rx = -a, kn = Math.max(0, Math.sin(ph + (sd > 0 ? 0 : PI) + 1.2)) * (.7 * mv + .5 * run); if (o.air) { rx = sd > 0 ? -.5 : .35; kn = sd > 0 ? .9 : .5; } if (o.glide) { rx = .35 + Math.sin(t * 2 + sd) * .08; kn = .35; } if (o.sit) { rx = -1.35; kn = 1.3; } if (o.swim) { rx = Math.sin(t * 9 + sd * 1.6) * .3; kn = .2; } const u = aMul(root, aTRS(sd * .105, -.02, 0, rx, 0, 0)); D('h_legU', u, pal.pants || pal.skin); const l = aMul(u, aTRS(0, -.38, 0, kn, 0, 0)); D('h_legL', l, pal.pants2 || pal.skin); D('h_foot', l, pal.shoe || [.25, .13, .07]); };
  legs(1, sw); legs(-1, sw2); if (pal.skirt) D('h_skirt', aMul(root, aTRS(0, .04, 0, o.sit ? -.7 : 0, 0, 0, 1 + mv * .08, o.sit ? .75 : pal.long ? 1.35 : 1, 1 + mv * .22)), pal.skirt);
  const arm = (sd, rx, rz, el) => { const u = aMul(tor, aTRS(sd * .235, .46, 0, rx, 0, rz * sd)); D('h_armU', u, pal.sleeve || top); const l = aMul(u, aTRS(0, -.24, 0, el, 0, 0)); D('h_armL', l, pal.skin); return aMul(l, aT(0, -.25, 0)); };
  let ra = [-sw2 * .9, .14, -.35 - run * .8], la = [-sw * .9, .14, -.35 - run * .8]; if (o.air) { ra = [-.6, .9, -.4]; la = [-.6, .9, -.4]; } if (o.glide) { ra = [-2.75, .35, -.25]; la = [-2.75, .35, -.25]; } if (o.swim) { ra = [-2.4 + Math.sin(ph) * 1.1, .4, -.2]; la = [-2.4 - Math.sin(ph) * 1.1, .4, -.2]; } if (o.wave) la = [-2.7, .5 + Math.sin(t * 8) * .3, -.3]; if (o.sit) { ra = [-.7, .1, -.6]; la = [-.7, .1, -.6]; }
  if (o.hold === 'staff' && !o.glide && !o.swim) { ra = [-.55 - sw2 * .25, .12, -.95]; if (o.atk > 0) { const k = 1 - o.atk; ra = [lerp(-2.6, -.2, smooth(.1, .6, k)), lerp(1.1, -.8, smooth(.1, .6, k)) * (o.combo % 2 ? -1 : 1), -.3]; } }
  if (o.job) ra = [-1.0 + Math.sin(t * 4) * .25, .1, -.7]; const rh = arm(1, ...ra); arm(-1, ...la);
  if (o.hold) { const m = aMul(rh, o.hold === 'staff' ? (o.glide || o.swim ? aTRS(0, 0, 0, 1.4) : aTRS(0, 0, 0, o.atk > 0 ? 1.9 : 1.45 + sw2 * .25, 0, 0)) : aTRS(0, 0, 0, o.hold === 'rod' ? 1.0 : 1.4)); draw(o.hold, m, 1, 1, 1, 0); if (o.hold === 'staff') { draw('stafflamp', m, 1, 1, 1, 1.5 + E.night); return aPt(m, 0, .9, .28); } }
  return null;
}
const HERO = { fig: 'raya', skin: SK[1], top: hx(0x262c6e), sleeve: hx(0xe8d3a4), belt: hx(0xe39a26), skirt: hx(0xa8321a), pants: hx(0x1c1f3e), pants2: hx(0x1c1f3e), shoe: hx(0x7a4524), hair: hx(0x2a1a18), hairT: 'h_hairS', hat: 'h_caping', scarf: hx(0xd8341a) };
const pal = (sk, top, skirt, hairT, o = {}) => ({ skin: SK[sk], top: hx(top), sleeve: hx(o.sl || top), skirt: skirt ? hx(skirt) : 0, belt: hx(o.belt || 0xf2b430), hairT, hair: hx(o.hc || 0x1a1412), pants: o.pants ? hx(o.pants) : 0, long: o.long, hat: o.hat, hatC: o.hatC ? hx(o.hatC) : 0, beard: o.beard, scarf: o.scarf ? hx(o.scarf) : 0, fig: o.fig, capped: o.capped, dye: o.dye });

