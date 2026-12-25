'use strict';
/* LENTERA: conversations, shrines, shop and quest log */
/* ---------- story ---------- */
const say = (n, lines, end, opts) => UI.dialog(n, lines, end, opts);
function questDone(t, s) { Snd.fx('quest'); UI.banner(t, s); questTick(); save(); }
function talkTo(n) {
  if (n.pal || n.big) n.face = 1; const V = n.id;
  if (V === 'sari') {
    if (S.step === 0) return say(n, ['Raya! You came, little lampkeeper. Look up at Mount Surya. See how dark the Great Lantern has become?', 'Four shrine flames once fed it. All four went out in a single night, and since then the Gloom crawls after sunset.', 'This is the First Ember, the last living flame on these isles. It is yours now.', 'Carry it to the four shrines in any order you like. Follow the pale beams in the sky. Then climb the mountain.'], () => { S.step = 1; give('ember'); burst(P.x, P.y + 1, P.z, 60, [1, .6, .2], { v: 5 }); questDone('The First Ember', 'RIGHT-CLICK or F to throw fire'); });
    if (S.step === 1) return say(n, [['No flames yet. Start wherever your feet want to go. Pak Sawah at the rice terraces, northwest of here, always welcomes help.'], ['One shrine burns! I can already smell the frangipani again.'], ['Two of four. The night is thinner than yesterday, did you notice?'], ['Only one shrine left. I have started sewing festival banners.']][litN()].concat(['Terrace, bamboo, tide and sky. Press M to see where they stand.']));
    if (S.step === 2) return say(n, ['All four flames answer you. Now take them up Mount Surya, to the Great Lantern.', 'Something will be waiting there. It calls itself Sang Kelam, the Dark One. It is only as big as our fear. Eat well first!']);
    return say(n, ['Look at the sky, Raya. Every lantern up there is a wish somebody was too frightened to make until tonight.', 'Rest, or wander. The isles are yours to enjoy.']);
  }
  if (V === 'jati') {
    if (S.boat) return say(n, ['She is moored right here, blue as a kingfisher. Atol Mutiara lies to the east-southeast. Keep the sun honest and you cannot miss it.']);
    if (has('plank') >= 4) return say(n, ['Four good pieces! Hold this... and this... mind your thumb...', 'There. She floats. Her name is Kingfisher, and she is yours, lampkeeper.'], () => { give('plank', -4); S.boat = 1; questDone('Boat repaired', 'Board it beside the dock'); });
    S.jati = 1; return say(n, ['The Tide Shrine is out on the pearl atoll, too far to swim. My boat could take you, if she had a whole hull.', 'Bring me 4 pieces of driftwood. The last storm scattered plenty along the beaches either side of this dock. You have ' + has('plank') + '.'], questTick);
  }
  if (V === 'tani') {
    if (S.gates.every(x => x)) return say(n, ['Listen to that water! The rice is drinking. The shrine at the top of the terraces should be free now.']);
    S.farmer = 1; return say(n, ['The Gloom jammed my three sluice gates. No water, no rice, and the Terrace Shrine sleeps under dry stone.', 'Find the three gates out in the terraces and heave them open. Look for the wooden frames with gold wheels.'], questTick);
  }
  if (V === 'dewi') {
    if (S.glider) return say(n, ['Run, jump, then press SPACE. Ride the glowing updrafts and you can stay up all day.', 'The Sky Shrine stands on the pillar off the west edge. From the launch point it is one clean glide.']);
    if (has('bamboo') >= 3) return say(n, ['Perfect, straight and springy! Give me a moment...', 'Fold here, knot there. A kite big enough for one brave person. Press SPACE in mid-air and lean where you want to go!'], () => { give('bamboo', -3); give('glider'); S.glider = 1; HERO.pack = 1; questDone('Kite Glider', 'SPACE in mid-air to glide'); });
    S.dewi = 1; return say(n, ['You want the Sky Shrine? Nobody walks there. Nobody climbs there. You fly.', 'Bring me 3 lengths of cut bamboo and I will build you a glider. Some is stacked along the path up here, more in the whispering grove to the east. You have ' + has('bamboo') + '.'], questTick);
  }
  if (V === 'kirana') return say(n, S.lit.grove ? ['Hear that? The grove is singing again instead of whispering.'] : S.grove ? ['You cleared them all! The Bamboo Shrine is free. Go, kindle it.'] : ['Shh. Five gloomlings are nesting around the Bamboo Shrine, and their fear seals the stone.', 'LEFT-CLICK swings your lantern. Throw fire at the floating ones. CTRL or C rolls you out of trouble.']);
  if (V === 'turtle') {
    if (S.lit.tide) return say(n, ['Aaah. Warm tide. I have not felt that since I was only three hundred.']); if (S.turtle > 1) return say(n, ['The shrine is awake, small one. Bring it your flame.']);
    if (has('pearl') >= 3) return say(n, ['Hmmm. Yes. Those are the ones. Put them in the water, gently...', 'Feel it? The tide remembers its shape. The shrine will take your flame now.'], () => { give('pearl', -3); S.turtle = 2; questDone('The tide remembers', 'The Tide Shrine is open'); });
    S.turtle = 1; return say(n, ['Hmmmm. A visitor. I am Old Karang. I was a rock for a while. It was restful.', 'The Tide Shrine lost its 3 moon pearls. They rolled out along the ring of this atoll. I would fetch them, but I am... thinking.'], questTick);
  }
  if (V === 'tini') {
    if (S.cook === 2) return say(n, ['My rice parcels fix everything but heartbreak, and they help a little with that. Need more?'], null, [['Buy a rice parcel (12 coins)', () => buy('meal', 12)], ['Not today', null]]);
    if (has('chili') >= 3 && has('coconut') >= 2) return say(n, ['Chilies! Coconuts! Sit, sit. This is my grandmother\'s recipe, and it makes the heart grow.'], () => { give('chili', -3); give('coconut', -2); S.cook = 2; S.max++; S.hp = S.max; give('meal', 3); questDone('A heart grows', '+1 heart and 3 rice parcels'); });
    S.cook = 1; return say(n, ['You are too thin to fight a mountain. Bring me 3 fire chilies and 2 coconuts, and I will cook you something that sticks.', 'Chilies grow by the rice terraces. Coconuts drop under any palm.'], questTick);
  }
  if (V === 'bima') { const c = S.hens.reduce((a, b) => a + b); if (S.hen === 2) return say(n, ['Best. Firecrackers. EVER. Did you throw one at a gloomling yet?']); if (c >= 3) return say(n, ['You found all my hens! Here, take my secret firecrackers. Do NOT tell Nenek.'], () => { S.hen = 2; give('cracker', 6); S.coins += 30; questDone('Hens come home', '6 firecrackers and 30 coins'); }); S.hen = 1; return say(n, ['I left the gate open and three golden hens ran away! One went toward the big banyan, one to the east trees, one to the beach.', 'Just walk up and press E. They pretend to be fierce.'], questTick); }
  if (V === 'loka') return say(n, ['Welcome, welcome! Honest prices, mostly. You carry ' + S.coins + ' coins.'], null, [['Firecracker x2 (10 coins)', () => buy('cracker', 10, 2)], ['Mango x3 (8 coins)', () => buy('mango', 8, 3)], ['Fire Chili x2 (9 coins)', () => buy('chili', 9, 2)], ['Goodbye', null]]);
  if (V === 'ujang') return say(n, [E.night > .5 ? 'Fish bite best by lantern light. So do gloomlings. Stay near the lamps.' : 'See the glowing sparks around the isles? Kunang lights. Every five you gather makes your heart one size bigger.', 'You have found ' + S.shards.length + ' of ' + SHARDS.length + '.']);
  const L = E.wet > .4 ? ['Rain! The frogs will be unbearable tonight.', 'My laundry! Every single time.'] : E.night > .5 ? ['Stay in the lantern light, dear.', 'The dark feels shorter lately. Is that you?'] : S.step > 2 ? ['We are dancing until sunrise!', 'You did it, lampkeeper!'] : ['Lovely morning for exploring, no?', 'The volcano used to glow like a second moon.', 'I saw someone sail around the whole island once.', 'Have you tried jumping off a cliff? With a glider, I mean.', 'There is a shipwreck far to the northeast.'];
  say(n, [L[(n.seed * 3 + E.hour | 0) % L.length]]);
}
function buy(k, c, n = 1) { if (S.coins < c) { UI.toast('Not enough coins'); return; } S.coins -= c; give(k, n); Snd.fx('coin'); UI.toast('Bought ' + ITEMS[k].n + (n > 1 ? ' x' + n : '')); }
function useShrine(k) {
  if (S.lit[k]) { S.hp = S.max; P.st = P.em = 1; S.cp = k; Snd.fx('light'); burst(P.x, P.y + 1, P.z, 30, [1, .6, .2]); UI.toast('Warmth fills you. Hearts restored, journey saved.'); save(); return; }
  if (S.step < 1) return UI.toast('The bowl is cold. Nenek Sari in the village keeps the First Ember.');
  if (k === 'terrace' && !S.gates.every(x => x)) return UI.toast('Dry and sealed. Open the 3 sluice gates in the terraces.'); if (k === 'grove' && !S.grove) return UI.toast('The Gloom seals this shrine. Defeat every gloomling around it.'); if (k === 'tide' && S.turtle < 2) return UI.toast('Three pearl sockets sit empty. Perhaps the old turtle knows.');
  S.lit[k] = 1; S.cp = k; S.hp = S.max; Snd.fx('light'); Cam.shake = .5; const s = W.shrines[k]; burst(s.x, s.y + .5, s.z, 160, SHR[k].c, { v: 9, life: 1.8, g: 2, s: 1.6 }); burst(s.x, s.y + .5, s.z, 80, [1, .6, .2], { v: 6, life: 1.6, g: 1 }); for (let i = 0; i < 10; i++) SKYL.push(mkSky(s.x + rnd(-5, 5), s.y + 1 + rnd(3), s.z + rnd(-5, 5)));
  if (litN() === 4) S.step = 2; questDone(SHR[k].n + ' rekindled', litN() === 4 ? 'All four flames burn. Climb Mount Surya!' : litN() + ' of 4 flames');
}
function openChest(c) { S.chests.push(c.i); Snd.fx('get'); burst(c.x, c.y + .8, c.z, 40, [1, .8, .3], { v: 4 }); const t = []; for (const k in c.l) { const n = c.l[k]; if (k === 'coins') { S.coins += n; t.push(n + ' coins'); } else if (k === 'heart') { S.max++; S.hp = S.max; t.push('+1 heart'); } else { give(k, n); t.push(ITEMS[k].n + ' x' + n); } } UI.toast('Chest: ' + t.join(', '), 'big'); save(); }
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
function questTick() { const q = quests(); if (!q.some(x => x.id === S.track)) S.track = q.length ? (q.find(x => x.main) || q[0]).id : null; UI.quests(q); }

