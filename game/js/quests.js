'use strict';
/* LENTERA: six main chapters, two side quests and the journal that tracks them */
function questDone(t, s) { Snd.fx('quest'); UI.banner(t, s); questTick(); save(); }
function quests() {
  const q = [], near = (k) => { let b = null, d = 1e9; for (const i of ITEMSW) if (i.k === k && !i.re) { const e = hyp(i.x - P.x, i.z - P.z); if (e < d) { d = e; b = i; } } return b; }, N = id => NPCS.find(n => n.id === id);
  if (S.step === 0) q.push({ id: 'main', n: 'The Dark Lantern', t: 'Speak with Nenek Sari in the village plaza', p: N('sari'), main: 1 });
  if (S.step === 1) {
    const g = S.gates.reduce((a, b) => a + b); if (!S.lit.terrace) q.push({ id: 'terrace', n: 'Terrace Flame', t: g < 3 ? (S.farmer || g ? 'Open the sluice gates  ' + g + '/3' : 'Help Pak Sawah at the rice terraces') : 'Kindle the Terrace Shrine', p: g < 3 ? (S.farmer || g ? W.gates.filter((_, i) => !S.gates[i]).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z))[0] : N('tani')) : W.shrines.terrace, main: 1 });
    if (!S.lit.grove) { const c = FOES.filter(f => f.zone === 'grove' && !f.dead).length; q.push({ id: 'grove', n: 'Bamboo Flame', t: S.grove ? 'Kindle the Bamboo Shrine' : 'Drive the Gloom from the grove  ' + (5 - c) + '/5', p: W.shrines.grove, main: 1 }); }
    if (!S.lit.tide) q.push({ id: 'tide', n: 'Tide Flame', ...(!S.boat ? (S.jati || has('plank') ? (has('plank') < 4 ? { t: 'Gather driftwood on the beaches  ' + has('plank') + '/4', p: near('plank') } : { t: 'Bring the driftwood to Pak Jati', p: N('jati') }) : { t: 'Ask Pak Jati at the dock about a boat', p: N('jati') }) : S.turtle > 1 ? { t: 'Kindle the Tide Shrine', p: W.shrines.tide } : hyp(P.x - 395, P.z - 300) > 110 ? { t: 'Sail to Atol Mutiara in the southeast', p: P.mode === 'boat' ? W.shrines.tide : Boat } : has('pearl') < 3 && (S.turtle || has('pearl')) ? { t: 'Find moon pearls on the atoll  ' + has('pearl') + '/3', p: near('pearl') } : { t: 'Speak with Old Karang, the great turtle', p: N('turtle') }), main: 1 });
    if (!S.lit.sky) q.push({ id: 'sky', n: 'Sky Flame', ...(S.glider ? { t: 'Glide from the cliff to the Sky Shrine', p: hyp(P.x + 292, P.z + 214) > 26 && P.y < 50 ? SPOT.launch : W.shrines.sky } : has('bamboo') >= 3 ? { t: 'Bring the bamboo to Dewi', p: N('dewi') } : S.dewi || has('bamboo') ? { t: 'Collect cut bamboo  ' + has('bamboo') + '/3', p: near('bamboo') } : { t: 'Meet Dewi the kite-maker on the wind cliffs', p: N('dewi') }), main: 1 });
  }
  if (S.step === 2) q.push({ id: 'final', n: 'The Great Lantern', t: Boss ? 'Defeat Sang Kelam!' : 'Climb Mount Surya and raise the four flames', p: Boss || W.great, main: 1 });
  if (S.cook === 1) q.push({ id: 'cook', n: "Mbok Tini's recipe", t: `Chili ${Math.min(3, has('chili'))}/3 · Coconut ${Math.min(2, has('coconut'))}/2`, p: has('chili') < 3 ? near('chili') : has('coconut') < 2 ? near('coconut') : N('tini') });
  if (S.hen === 1) { const c = S.hens.reduce((a, b) => a + b); q.push({ id: 'hen', n: 'Runaway hens', t: c < 3 ? 'Find the golden hens  ' + c + '/3' : 'Tell Bima the good news', p: c < 3 ? ANIM.find(a => a.hen !== undefined && !S.hens[a.hen]) : N('bima') }); }
  if (S.step === 3) q.push({ id: 'free', n: 'Festival of Lights', t: `Explore freely · Kunang ${S.shards.length}/${SHARDS.length} · Chests ${S.chests.length}/${CHESTS.length}`, p: null, main: 1 });
  return q;
}

// The one place that decides which quest is followed. The tracker text, map, minimap,
// waypoint and route all read UI.cur, so they cannot disagree. Pass an id to switch.
function followQuest(id, dt = 0) {
  const list = quests();
  if (id) S.track = id;
  if (!list.some(q => q.id === S.track)) S.track = list.length ? (list.find(q => q.main) || list[0]).id : null;
  UI.cur = list.find(q => q.id === S.track) || null;
  updateRoute(dt, UI.cur && UI.cur.p);
  if (UI.quests(list) && UI.open === 'mapw') UI.map();
  return list;
}
function questTick() { followQuest(); }
