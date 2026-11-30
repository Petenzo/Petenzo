// PATYK — ścieżka dźwiękowa, w całości syntezowana z score.js -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus(), strings = bus();
const verb = bus(), dly = bus();

const silent = (t) => (t >= ev.breath && t < ev.drop) || (t >= ev.scratch && t < T(12)) ;

// ---------- bębny ----------
const K = I.kick({ punch: 1.1 }), SN = I.snare(), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], HO = I.hat(true, 14), CR = I.crash(18);
const kicks = [];
// bieg + ninja + boss (takty 2-7), drop (8-10), twist cichy tik (12-13), finał (14-15)
clock.eachStep(2, 16, 16, (t, b, s) => {
  if (silent(t)) return;
  if (b >= 11 && b < 14) { // napięcie: tylko tykanie i bęben co ćwierćnutę
    if (b >= 12 && s % 4 === 0) drums.addMono(I.tom(70, 0.25), t, 0.5);
    if (b >= 12 && s % 2 === 0) drums.addMono(I.rim(1.4, s), t, 0.12, 0.4);
    return;
  }
  const big = b >= 8;
  if (big ? s % 4 === 0 : (s % 8 === 0 || s === 10)) { drums.addMono(K, t, 0.95); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(SN, t, 0.55); drums.addMono(CL, t, 0.35); verb.addMono(SN, t, 0.2); }
  if (s % 2 === 0) drums.addMono(HC[(s / 2) % 2], t, s % 4 === 2 ? 0.22 : 0.12, -0.3);
  if (big && s % 4 === 2) drums.addMono(HO, t, 0.13, 0.3);
});
// werbel narasta przed ciszą
for (let i = 0; i < 6; i++) drums.addMono(SN, T(7, 1.5) + i * BEAT / 4, 0.18 + i * 0.05, 0.05);
drums.addMono(CR, ev.run, 0.25, 0.2);
drums.addMono(CR, ev.drop, 0.45, -0.2);
drums.addMono(CR, T(14), 0.35, 0.2);
drums.addMono(CR, ev.end, 0.35, -0.2);

// ---------- bas ----------
clock.eachStep(2, 16, 8, (t, b, s) => {
  if (silent(t) || (b >= 11 && b < 12)) return;
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (b >= 12 && b < 14) { if (s % 4 === 0) bass.addMono(I.bass(R - 12, BEAT * 1.8, { sub: 1, bright: 0.2 }), t, 0.6); return; }
  if (b >= 8) bass.addMono(I.bass(s % 2 ? R + 12 : R, BEAT / 2 * 0.8, { sub: 0.8 }), t, 0.6);
  else if (s % 2 === 0 || s === 3 || s === 7) bass.addMono(I.bass(s === 6 ? R + 7 : R, BEAT / 2 * 0.7), t, 0.55);
});
// intro: pizzicato bas na ćwierćnutach
clock.eachStep(0, 2, 4, (t) => { const c = sc.chordAt(t); keys.addMono(I.pizz(c.bass + 12), t, 0.5, -0.2); });

// ---------- pady / smyczki ----------
for (const c of sc.chords) {
  if (c.t0 >= ev.breath && c.t0 < ev.drop) continue;
  let t1 = c.t1; if (c.t0 < ev.breath && c.t1 > ev.breath) t1 = ev.breath;
  if (c.t0 >= ev.scratch && c.t0 < T(12)) continue;
  if (c.t0 >= T(12) && c.t0 < T(14)) { // mroczne smyczki pod ścieraniem
    for (const n of c.notes) { const s = I.strings(n - 12, t1 - c.t0, { attack: 0.3, release: 0.6 }); strings.addStereo(s.L, s.R, c.t0, 0.16); }
    continue;
  }
  const opts = c.t0 >= ev.drop ? { cutoff: 2600, attack: 0.04 } : { cutoff: 1200, attack: 0.3, release: 0.8 };
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, opts); pad.addStereo(L, R, c.t0, 0.08); }
}

// ---------- melodia ----------
for (const n of sc.hookIntro) { const x = I.marimba(n.midi + 12, { thock: 0.3 }); keys.addMono(x, n.t, 0.4, 0.15); verb.addMono(x, n.t, 0.15); }
for (const n of sc.hookRun) { const x = I.pluck(n.midi, { decay: 0.25, cutoff: 3200 }); keys.addMono(x, n.t, 0.35, 0.2); dly.addMono(x, n.t, 0.1); }
for (const n of sc.brass) {
  const a = I.brassNote(n.midi, n.dur * 0.92), b = I.brassNote(n.midi - 12, n.dur * 0.92, { bright: 0.8, seed: 99 });
  brass.addStereo(a.L, a.R, n.t, 0.3); brass.addStereo(b.L, b.R, n.t, 0.16);
  verb.addStereo(a.L, a.R, n.t, 0.1); dly.addStereo(a.L, a.R, n.t, 0.04);
}
// boss: kotły i niskie stab'y
for (const b of [0, 1, 2, 3]) { drums.addMono(I.timpani(m('D2'), { decay: 0.9 }), T(6, b), 0.55); }
drums.addMono(I.timpani(m('A1'), { decay: 1.4 }), ev.roar, 0.7);

// ---------- efekty — każdy przypięty do zdarzenia ----------
for (let i = 0; i < 6; i++) fx.addMono(I.scribble(0.26, 10 + i), ev.drawStart + i * 0.27, 0.32, (i % 2 ? 0.2 : -0.2));
fx.addMono(I.pop(1.2), ev.drawn, 0.35);
fx.addMono(I.noiseSweep(0.35, 400, 4000, { q: 1, pink: true }), ev.run - 0.3, 0.3); // whoosh na start biegu
fx.addMono(I.boing(), ev.jump, 0.45);
fx.addMono(I.thud(110, 0.06), ev.land, 0.5);
fx.addMono(I.noiseSweep(0.4, 3000, 300, { q: 1, pink: true }), ev.ninjaLand - 0.4, 0.3);
fx.addMono(I.thud(70, 0.1), ev.ninjaLand, 0.8);
fx.addMono(I.subBoom(0.6, 90, 40), ev.ninjaLand, 0.4);
ev.hits.forEach((t, i) => { fx.addMono(I.thwack(), t, 0.9, [-0.3, 0.3, 0][i]); fx.addMono(I.pop(0.8 + i * 0.2), t + 0.08, 0.3); });
for (let i = 0; i < 4; i++) fx.addMono(I.scribble(0.4, 30 + i), ev.boss + i * BEAT, 0.35);
// ryk bossa: krzyk + bwomp + sub
fx.addMono(I.voice(m('D3'), 1.0, { syl: 'a', type: 'tenor', shout: 1, seed: 3 }), ev.roar, 0.55);
fx.addMono(I.voice(m('D2'), 1.0, { syl: 'a', type: 'tenor', shout: 1, seed: 4 }), ev.roar, 0.45);
fx.addMono(I.bwomp(), ev.roar, 0.6);
fx.addMono(I.subBoom(1.0, 60, 30), ev.roar, 0.5);
fx.addMono(I.noiseSweep(T(7, 3) - T(7, 1), 300, 6000, { q: 0.9, shape: (x) => x * x, pink: true }), T(7, 1), 0.35);
// KABOOM
fx.addMono(I.subBoom(2.4, 120, 28), ev.drop, 0.9);
fx.addMono(I.thwack(), ev.drop, 1.0);
fx.addMono(I.fireworkBurst(5, 1.4), ev.drop + 0.02, 0.6);
for (let i = 0; i < 4; i++) fx.addMono(I.fireworkBurst(9 + i, 0.8), T(9, i) + 0.05, 0.18, (i % 2 ? 0.5 : -0.5));
// zgrzyt płyty + odjazd kamery
fx.addMono(I.noiseSweep(0.5, 2500, 200, { q: 3 }), ev.scratch, 0.5);
fx.addMono(I.tvClick(), ev.scratch, 0.6);
fx.addMono(I.noiseSweep(1.4, 5000, 600, { q: 1, pink: true }), ev.zoom + 0.1, 0.25);
// gumka: rytmiczne szuranie na ósemkach
clock.eachStep(12, 13, 8, (t, b, s) => fx.addMono(I.noiseSweep(0.18, s % 2 ? 900 : 1300, s % 2 ? 1300 : 900, { q: 2, pink: true }), t, 0.4, s % 2 ? 0.3 : -0.3));
// Patyk dorysowuje głowę, rzuca ołówkiem, BONK
fx.addMono(I.scribble(0.35, 77), ev.redraw, 0.45);
fx.addMono(I.scribble(0.3, 78), ev.redraw + 0.4, 0.4);
fx.addMono(I.whistle(ev.bonk - ev.throwT), ev.throwT, 0.25);
fx.addMono(I.woodTick(1.0), ev.bonk, 0.9);
fx.addMono(I.thwack(), ev.bonk, 0.7);
fx.addMono(I.boing(), ev.bonk + 0.12, 0.35);
fx.addMono(I.scribble(0.9, 90), ev.end, 0.35);

// ---------- miks ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.drop));
const stems = {
  drums, bass, pad, keys, brass, fx, strings,
  verb: reverb(verb, { room: 0.8, damp: 0.35 }),
  dly: pingpong(dly, BEAT * 0.75, 0.35, 3500),
};
const GAIN = { drums: 0.42, bass: 0.7, pad: 2.4, keys: 0.9, brass: 1.9, fx: 0.9, strings: 1.6, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.breath, ev.drop); // prawdziwa cisza przed KABOOM
MIX.fadeOut(mix, DURATION - 1.2, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
