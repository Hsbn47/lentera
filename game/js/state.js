'use strict';
/* LENTERA: items, player, boat, camera and quest state */
const ITEMS = {
  mango: { n: 'Mango', d: 'Sweet and sun-warm. Restores one flame.', use: 1 }, coconut: { n: 'Coconut', d: 'Refills stamina and ember.', use: 1 }, chili: { n: 'Fire Chili', d: 'Your flame burns twice as hot for 25 s.', use: 1 },
  meal: { n: 'Rice Parcel', d: "Mbok Tini's best. Restores every flame.", use: 1 }, cracker: { n: 'Firecracker', d: 'Throw it. Loud, bright, very effective.', use: 1 },
  plank: { n: 'Driftwood', d: 'Good boat timber, washed ashore. Pak Jati needs 4.' }, bamboo: { n: 'Cut Bamboo', d: 'Light and strong. Dewi needs 3 for a glider.' }, pearl: { n: 'Moon Pearl', d: 'It hums near the Tide Shrine. Find 3.' },
  glider: { n: 'Kite Glider', d: 'Press SPACE in mid-air to open or fold it.', key: 1 }, ember: { n: 'First Ember', d: 'The last living flame. Lights shrines. RIGHT-CLICK or F to throw fire.', key: 1 }
};
const HOT = ['mango', 'coconut', 'chili', 'meal', 'cracker'];
const newState = () => ({ step: 0, lit: {}, gates: [0, 0, 0], grove: 0, boat: 0, glider: 0, farmer: 0, jati: 0, dewi: 0, turtle: 0, cook: 0, hens: [0, 0, 0], hen: 0, inv: { mango: 2, coconut: 1 }, coins: 10, hp: 5, max: 5, shards: [], chests: [], seen: [], kills: 0, time: 0, track: null, boss: 0 });
let S = newState();
const E = { time: 0, hour: 8, wind: .8, wet: 0, night: 0, cloud: .45, weather: 'clear', wt: 90, gloom: 0 };
const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: PI, mode: 'walk', ground: 1, st: 1, em: 1, inv: 0, atk: 0, cd: 0, hot: 0, roll: 0, ph: 0, spd: 0, dead: 0, lamp: 1, combo: 0 };
const Boat = { x: 0, z: 0, yaw: PI, v: 0, roll: 0 };
const Cam = { yaw: PI, pitch: .2, dist: 6.4, shake: 0, eye: [0, 5, 0], at: [0, 0, 0], fov: .92 };
const NPCS = [], FOES = [], ITEMSW = [], SHOTS = [], ANIM = [], PARTS = [], CHESTS = [], SHARDS = [], TEXTS = [], INTER = [], SKYL = [];
let Boss = null, UPD = [];
const at = (x, z) => ({ x, z, y: Math.max(groundH(x, z), platformH(x, z, 999)) });
const has = k => S.inv[k] || 0, give = (k, n = 1) => { S.inv[k] = has(k) + n; if (S.inv[k] <= 0) delete S.inv[k]; };
const litN = () => ['terrace', 'grove', 'tide', 'sky'].filter(k => S.lit[k]).length;
const SHR = { terrace: { n: 'Terrace Shrine', c: [.45, 1, .5] }, grove: { n: 'Bamboo Shrine', c: [.3, .95, .85] }, tide: { n: 'Tide Shrine', c: [.35, .6, 1] }, sky: { n: 'Sky Shrine', c: [1, .6, .85] } };

