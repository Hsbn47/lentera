'use strict';
/* LENTERA — all sound is synthesised live with WebAudio: ambience, a generative bronze-chime score and effects. */
const Snd = {
  on: true, ac: null,
  init() {
    if (this.ac) { this.ac.resume && this.ac.resume(); return; }
    try {
      const A = this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.m = A.createGain(); this.m.gain.value = this.on ? .5 : 0; const c = A.createDynamicsCompressor(); this.m.connect(c); c.connect(A.destination);
      const n = A.createBuffer(1, A.sampleRate * 3, A.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = n;
      const loop = (type, f, q) => { const s = A.createBufferSource(); s.buffer = n; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.m); s.start(); return g; };
      this.sea = loop('lowpass', 520, .3); this.wind = loop('bandpass', 420, .7); this.rain = loop('highpass', 2600, .2);
      const dl = A.createDelay(1); dl.delayTime.value = .38; const fb = A.createGain(); fb.gain.value = .38; this.echo = A.createGain(); this.echo.gain.value = .5; this.echo.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(this.m); this.next = A.currentTime + 1; this.beat = 0;
    } catch (e) { this.ac = null; }
  },
  toggle() { this.on = !this.on; if (this.m) this.m.gain.value = this.on ? .5 : 0; return this.on; },
  tone(f, t0, dur, type = 'sine', vol = .1, f2, echo) { const A = this.ac; if (!A) return; const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g); g.connect(this.m); if (echo) g.connect(this.echo); o.start(t0); o.stop(t0 + dur + .02); },
  noise(t0, dur, f, vol, f2, type = 'bandpass') { const A = this.ac; if (!A) return; const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = this.nb; b.type = type; b.frequency.setValueAtTime(f, t0); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t0 + dur); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(b); b.connect(g); g.connect(this.m); s.start(t0, Math.random()); s.stop(t0 + dur); },
  chime(f, t, v, d = 1.8) { this.tone(f, t, d, 'sine', v, 0, 1); this.tone(f * 2.76, t, d * .45, 'sine', v * .35); this.tone(f * 5.4, t, d * .18, 'sine', v * .16); },
  fx(n) {
    const A = this.ac; if (!A) return; const t = A.currentTime;
    switch (n) {
      case 'step': this.noise(t, .07, 700 + rnd(500), .05); break; case 'jump': this.tone(260, t, .16, 'triangle', .1, 480); break; case 'swing': this.noise(t, .2, 900, .22, 300); break;
      case 'fire': this.noise(t, .4, 500, .35, 1800); this.tone(180, t, .25, 'sawtooth', .05, 90); break; case 'hit': this.noise(t, .15, 300, .5, 90, 'lowpass'); this.tone(190, t, .16, 'square', .08, 70); break;
      case 'hurt': this.tone(330, t, .25, 'sawtooth', .12, 110); break; case 'poof': this.noise(t, .4, 1400, .25, 200); [880, 1320].forEach((f, i) => this.chime(f, t + i * .07, .05, .6)); break;
      case 'get': [784, 1047, 1319].forEach((f, i) => this.chime(f, t + i * .06, .08, .5)); break; case 'coin': this.chime(1568, t, .06, .4); break; case 'eat': for (let i = 0; i < 3; i++) this.noise(t + i * .11, .07, 900, .2); break;
      case 'talk': this.tone(rnd(300, 420), t, .05, 'triangle', .05); break; case 'ui': this.tone(660, t, .08, 'triangle', .07); break; case 'splash': this.noise(t, .5, 900, .3, 300); break; case 'boom': this.noise(t, .7, 220, .8, 50, 'lowpass'); this.tone(90, t, .6, 'sine', .3, 30); break;
      case 'quest': [523, 659, 784, 1047].forEach((f, i) => this.chime(f, t + i * .13, .11, 1.4)); break; case 'light': this.noise(t, 1.6, 300, .4, 2400); [262, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.chime(f, t + .2 + i * .14, .12, 2.6)); break;
      case 'gate': this.noise(t, .8, 200, .4, 90, 'lowpass'); this.noise(t + .5, 1.6, 900, .25, 500); break; case 'cluck': this.tone(700, t, .06, 'square', .04, 500); this.tone(760, t + .1, .1, 'square', .04, 420); break;
    }
  },
  tick(E, seaNear, high, danger) {
    const A = this.ac; if (!A || A.state !== 'running') return; const t = A.currentTime, set = (g, v) => g.gain.setTargetAtTime(v, t, .6);
    set(this.sea, seaNear * (.16 + .08 * Math.sin(t * .7))); set(this.wind, .02 + high * .12); set(this.rain, E.wet * .1);
    if (Math.random() < .012 && E.night < .3 && E.wet < .3) { const f = rnd(1900, 3300); for (let i = 0; i < 2 + rnd(3); i++) this.tone(f * rnd(.95, 1.1), t + i * .12, .09, 'sine', .016, f * rnd(.8, 1.3)); }
    if (Math.random() < .05 && E.night > .5) for (let i = 0; i < 4; i++) this.tone(4200, t + i * .045, .03, 'sine', .009);
    const P = [146.8, 164.8, 174.6, 220, 233.1], sp = danger ? .19 : .3; // five-tone, pelog-flavoured scale
    while (this.next < t + .3) { const b = this.beat++, bar = b >> 4, act = danger || (bar % 8) < 6, r = (k) => hash2(bar >> 1, k * 7 + 3); if (act) { if (b % 16 === 0) { this.chime(P[0] / 2, this.next, .16, 4); } if (b % 8 === 4) this.chime(P[r(1) * 5 | 0], this.next, .06, 2.4); const q = b % 16; if (hash2(q, bar >> 2) < (danger ? .7 : .42)) this.chime(P[(hash2(q, bar >> 1) * 5) | 0] * (hash2(q, 5) < .5 ? 2 : 4), this.next, danger ? .045 : .034, 1.3); if (danger && b % 4 === 0) this.tone(70, this.next, .2, 'sine', .3, 38); } this.next += sp; }
    if (this.next < t) this.next = t + .1;
  }
};
