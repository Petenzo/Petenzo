// QUIT FOR YOU: in Japan you can pay a company (Momuri) to quit your job for you.
import * as THREE from 'three';
import { ground, road, sidewalk, tree, lamp, clouds, sign } from '../../engine/world.js';
import * as K from '../../engine/kit.js';
import { Actor } from '../../engine/actor.js';
import { CAST, outfit, SKINS } from '../../engine/chars.js';
import { confetti } from '../../engine/fx.js';
import { keys, creep, shake, prog, lerp } from '../../engine/film.js';

export function build({ stage, words }) {
  const END = Math.max(words.last, 8) + 1.2;

  // ---- sets: A office x=0, B boss office x=300, C apartment x=-300, D Momuri x=-150, E street x=150
  ground(stage, { tex: 'asphalt', size: 1400 }); clouds(stage, { n: 8 });

  // A: big open office
  K.room(stage, { x: 0, z: 0, w: 12, d: 9, h: 3.6, wall: '#e6efe9', floor: '#3f63c8' });
  const deskA = [];
  for (const dz of [-2.6, 0.2]) for (const dx of [-3.6, -1.2, 1.2, 3.6]) {
    K.desk(stage, { x: dx, z: dz, text: '', bg: '#2f6fd6' }); K.chair(stage, { x: dx, z: dz + 0.62, col: '#2b2f3a' }); deskA.push([dx, dz]);
  }
  K.plant(stage, { x: -5.4, z: -3.8 }); K.plant(stage, { x: 5.4, z: -3.8 });
  K.screen(stage, { x: 0, y: 2.7, z: -4.4, w: 1.4, h: 0.5, text: 'WORK HARDER', bg: '#c0353a' });

  // B: the boss's office
  K.room(stage, { x: 300, z: 0, w: 8, d: 7, h: 3.4, wall: '#d9c7a8', stripe: '#cdb894', floor: 'planks' });
  K.desk(stage, { x: 300, z: -1.6, text: 'BOSS', bg: '#7a3fb3', col: '#6a4630' });
  K.chair(stage, { x: 300, z: -2.3, col: '#2b2f3a' });
  K.rug(stage, { x: 300, z: 1.2, w: 5.0, d: 3.6, col: '#8a2f35' });
  K.shelf(stage, { x: 297.6, z: -3.2, seed: 4 }); K.plant(stage, { x: 302.8, z: -3.0 });
  K.picture(stage, { x: 301.8, y: 2.1, z: -3.45, w: 1.0, h: 0.7 });
  confetti(stage, { at: [300.55, 1.5, -0.6], t0: 14.62, colors: ['#ffffff', '#f4f1ea', '#e8e4da'], n: 40 });

  // C: the hero's small apartment
  K.room(stage, { x: -300, z: 0, w: 7, d: 6, h: 3.2, wall: '#f2d6b8', floor: 'planks' });
  K.sofa(stage, { x: -300, z: -2.0, col: '#5a8a6a', w: 2.2 });
  K.table(stage, { x: -300, z: -0.6, w: 1.2, d: 0.6, h: 0.45, col: '#a8743f' });
  K.screen(stage, { x: -300, y: 0.66, z: -0.65, w: 0.5, h: 0.32, text: 'MOMURI', bg: '#e8742c' });
  K.floorLamp(stage, { x: -301.9, z: -2.4 }); K.plant(stage, { x: -298.3, z: -2.6 });
  K.picture(stage, { x: -300, y: 2.15, z: -2.95, w: 1.1, h: 0.7, col: '#f2c230' });

  // D: the Momuri office (people who quit for you)
  K.room(stage, { x: -150, z: 0, w: 11, d: 8, h: 3.5, wall: '#fff1dc', stripe: '#ffe6c2', floor: '#e8742c' });
  K.board(stage, { x: -150, y: 2.3, z: -3.9, w: 3.0, h: 0.9, chalk: false, draw: (c, W, H) => {
    c.fillStyle = '#e8742c'; c.font = `bold ${H * 0.55}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MOMURI', W / 2, H * 0.42);
    c.fillStyle = '#2b2f3a'; c.font = `bold ${H * 0.17}px sans-serif`; c.fillText('WE QUIT FOR YOU', W / 2, H * 0.82); } });
  const deskD = [[-153.2, -1.9], [-150.8, -1.9], [-148.4, -1.9], [-152.0, 0.6], [-149.6, 0.6]];
  for (const [dx, dz] of deskD) { K.desk(stage, { x: dx, z: dz, text: 'QUIT', bg: '#e8742c' }); K.chair(stage, { x: dx, z: dz + 0.62, col: '#2b2f3a' }); }
  K.plant(stage, { x: -155, z: -3.4 });

  // E: street with the office tower
  road(stage, { x: 150, z: 2, len: 120, rot: Math.PI / 2 }); sidewalk(stage, { x: 150, z: -1.6, len: 120, rot: Math.PI / 2 });
  K.tower(stage, { x: 150, z: -12, w: 16, d: 12, h: 42, col: '#9fb4c8' });
  K.tower(stage, { x: 132, z: -16, w: 12, d: 10, h: 30, col: '#c8b8a8' });
  K.tower(stage, { x: 168, z: -16, w: 12, d: 10, h: 34, col: '#b8c4d0' });
  sign(stage, { x: 150, y: 4.2, z: -5.9, w: 4.4, h: 0.9, text: 'BIG CORP', bg: '#2b2f3a', fg: '#ffffff', post: false });
  for (const lx of [143, 157]) lamp(stage, { x: lx, z: -0.9 });
  tree(stage, { x: 139, z: -3.4, s: 0.9, seed: 2 }); tree(stage, { x: 161, z: -3.4, s: 0.9, seed: 5 });

  // ---- cast
  const HERO = stage.add(new Actor(outfit({ shirt: '#f4f1ea', pants: '#2b2f3a', shoes: '#3a2a20', skin: SKINS[1], hair: '#2a2220', hairStyle: 'side', tie: '#3f7fd9' }), { seed: 1 }));
  const BOSS = stage.add(new Actor(CAST.boss, { seed: 2 }));
  const AGENT = stage.add(new Actor(outfit({ shirt: '#e8742c', pants: '#2b2f3a', shoes: '#2b2f3a', skin: SKINS[0], hair: '#1e1a18', hairStyle: 'long' }), { seed: 3 }));
  const STAFF = [0, 1, 2, 3].map(i => stage.add(new Actor(outfit({ shirt: ['#e8742c', '#f2c230', '#e8742c', '#f2c230'][i], pants: '#2b2f3a', skin: SKINS[i % 5], hair: '#2a2220', hairStyle: ['tuft', 'bun', 'side', 'curly'][i] }), { seed: 10 + i })));
  const WORK = [0, 1, 2, 3, 4, 5, 6].map(i => stage.add(new Actor(K.extra(20 + i), { seed: 20 + i })));
  const ALL = [HERO, BOSS, AGENT, ...STAFF, ...WORK];
  const reset = () => { for (const a of ALL) { a.g.visible = false; a.set({ pose: 'idle', expr: 'neutral', walk: null, flip: false, talk: false, hold: null, bubble: null, hop: 0, lean: 0, squash: 0 }); } };
  const show = (a, x, z, o = {}) => { a.g.visible = true; a.at(x, 0, z).set(o); return a; };
  const sitAt = (a, x, z, o = {}) => show(a, x, z, { pose: 'sit', ...o });

  // background people
  const officeWorkers = (n, expr = 'neutral') => { let k = 0; for (const [dx, dz] of deskA) { if (k >= n) break; if (dx === 1.2 && dz === 0.2) continue; sitAt(WORK[k++], dx, dz + 0.62, { expr }); } };
  const momuriStaff = () => { STAFF.forEach((a, i) => { const [dx, dz] = deskD[i + 1]; sitAt(a, dx, dz + 0.62, { hold: 'phone', talk: true, expr: 'smile' }); }); };

  // ---- shots (times from the voice: words.json)
  const S = [];
  const shot = (from, light, cam, update, extra = {}) => S.push({ from, light, cam, update: (tt, c) => { reset(); update(tt, c); }, ...extra });
  const closeHero = (t0) => creep(() => ({ pos: [1.25, 1.15, 3.3], look: [1.2, 0.95, 0.82], fov: 40 }), t0, 0.04);

  // 0.0 hook: in Japan, people pay a stranger to quit for them
  shot(0, 'indoor', creep(() => ({ pos: [1.5, 1.45, 5.4], look: [1.5, 1.0, 0.8], fov: 40 }), 0, 0.04), (t) => {
    officeWorkers(6);
    sitAt(HERO, 1.2, 0.82, { expr: 'sad', bubble: t > 1.0 ? '...' : null });
    show(AGENT, 1.95, 2.0, { pose: t > 2.2 ? 'present' : 'idle', hold: t > 2.2 ? null : 'phone', expr: 'smile', flip: true });
  });

  // 4.45 imagine you hate your job
  shot(4.45, 'indoor', closeHero(4.45), (t) => {
    sitAt(HERO, 1.2, 0.82, { expr: t < 5.3 ? 'sad' : 'angry', bubble: t > 5.3 ? 'anger' : null });
  });

  // 6.33 late nights
  shot(6.33, 'night', creep(() => ({ pos: [0.6, 1.9, 8.2], look: [0.9, 1.0, 0.4], fov: 40 }), 6.33, 0.03), () => {
    sitAt(HERO, 1.2, 0.82, { expr: 'sleepy', bubble: 'zzz' });
  }, { exposure: 1.15 });

  // 7.6 a yelling boss
  shot(7.6, 'indoor', creep(() => ({ pos: [0.6, 1.35, 6.2], look: [0.65, 1.1, 1.0], fov: 40 }), 7.6, 0.03), (t) => {
    sitAt(HERO, 1.2, 0.82, { expr: 'worried', bubble: 'sweat' });
    show(BOSS, 0.15, 1.25, { pose: 'point', expr: 'angry', talk: true, bubble: 'anger', squash: Math.sin(t * 18) * 0.02 });
  }, { shake: shake([7.75, 8.6], 0.04) });

  // 9.6 you write your resignation letter
  shot(9.6, 'indoor', closeHero(9.6), () => {
    sitAt(HERO, 1.2, 0.82, { expr: 'determined', hold: 'paper' });
  });

  // 11.87 hand it to your boss (boss office)
  shot(11.87, 'indoor', creep(() => ({ pos: [300, 1.4, 3.3], look: [300, 1.15, -1.0], fov: 40 }), 11.87, 0.03), (t) => {
    show(BOSS, 300.55, -0.8, { pose: t > 12.5 ? 'hold' : 'hips', hold: t > 12.5 ? 'paper' : null, expr: t < 13.4 ? 'neutral' : 'smug', flip: true });
    show(HERO, 299.45, -0.5, { pose: t < 12.5 ? 'present' : 'idle', hold: t < 12.5 ? 'paper' : null, expr: 'determined' });
  });

  // 14.4 rips it in half
  shot(14.4, 'indoor', creep(() => ({ pos: [300.5, 1.45, 2.4], look: [300.5, 1.35, -0.8], fov: 40 }), 14.4, 0.04), (t) => {
    const ripped = t > 14.6;
    show(BOSS, 300.55, -0.8, { pose: ripped ? 'arms_up' : 'hold', hold: ripped ? null : 'paper', expr: 'smug', flip: true });
  }, { shake: shake([14.62], 0.06) });

  // 15.76 "Nobody quits. Back to your desk."
  shot(15.76, 'indoor', creep(() => ({ pos: [300.6, 1.5, 1.2], look: [300.55, 1.45, -0.8], fov: 40 }), 15.76, 0.03), (t) => {
    show(BOSS, 300.55, -0.8, { pose: t > 17.4 ? 'point' : 'hips', expr: 'angry', talk: true, flip: true });
  });

  // 18.98 you find a company called Momuri (apartment, night)
  shot(18.98, 'night', creep(() => ({ pos: [-300, 1.35, 3.6], look: [-300, 0.9, -1.6], fov: 40 }), 18.98, 0.03), (t) => {
    sitAt(HERO, -300, -1.75, { expr: t < 20.3 ? 'sad' : 'shock', bubble: t > 20.3 ? { kind: 'idea', t0: 20.3 } : null });
  }, { exposure: 1.2 });

  // 21.71 "I can't take it anymore": the laptop
  shot(21.71, 'night', creep(() => ({ pos: [-300, 1.0, 1.4], look: [-300, 0.72, -0.65], fov: 40 }), 21.71, 0.03), () => {}, { exposure: 1.2 });

  // 25.39 pay $150 and go home
  shot(25.39, 'night', creep(() => ({ pos: [-300, 1.2, 2.4], look: [-300, 0.95, -1.75], fov: 40 }), 25.39, 0.04), (t) => {
    sitAt(HERO, -300, -1.75, { expr: t < 27.8 ? 'determined' : 'smile', hold: t < 27.8 ? 'money' : null, bubble: t > 27.8 ? 'heart' : null });
  }, { exposure: 1.2 });

  // 29.55 next morning, the phone won't stop ringing
  shot(29.55, 'day', creep(() => ({ pos: [-300, 1.3, 2.6], look: [-300, 1.0, -1.75], fov: 40 }), 29.55, 0.03), (t) => {
    sitAt(HERO, -300, -1.75, { expr: 'shock', hold: 'phone', bubble: '!', hop: Math.abs(Math.sin(t * 14)) * 0.02 });
  });

  // 32.36 it's your boss
  shot(32.36, 'indoor', creep(() => ({ pos: [300.6, 1.5, 1.4], look: [300.55, 1.45, -0.8], fov: 40 }), 32.36, 0.03), () => {
    show(BOSS, 300.55, -0.8, { hold: 'phone', expr: 'angry', talk: true, bubble: 'anger', flip: true });
  });

  // 33.55 you don't answer
  shot(33.55, 'day', creep(() => ({ pos: [-300, 1.2, 1.8], look: [-300, 0.95, -1.75], fov: 40 }), 33.55, 0.03), () => {
    sitAt(HERO, -300, -1.75, { expr: 'smug', hold: 'phone', bubble: { text: 'NOPE.' } });
  });

  // 34.94 a stranger is already calling your company (Momuri office)
  shot(34.94, 'indoor', creep(() => ({ pos: [-150.2, 1.8, 7.4], look: [-150.4, 1.25, -0.6], fov: 40 }), 34.94, 0.03), () => {
    momuriStaff(); sitAt(AGENT, -153.2, -1.28, { hold: 'phone', talk: true, expr: 'smile' });
  });

  // 38.85 they tell your boss you're done
  shot(38.85, 'indoor', creep(() => ({ pos: [-153.1, 1.15, 1.4], look: [-153.2, 1.0, -1.28], fov: 40 }), 38.85, 0.03), (t) => {
    sitAt(AGENT, -153.2, -1.28, { hold: 'phone', talk: true, expr: t < 41.0 ? 'smug' : 'grin', bubble: t > 41.0 ? '$' : null });
  });

  // 43.2 you never walk into that office again
  shot(43.2, 'golden', creep(() => ({ pos: [147.2, 1.5, 8.4], look: [149.0, 2.4, -2.0], fov: 40 }), 43.2, 0.03), (t) => {
    const u = prog(t, 43.2, 2.4);
    show(HERO, lerp(149.2, 146.4, u), lerp(-0.4, 2.4, u), { walk: { speed: 1.8 }, expr: 'grin', hold: 'briefcase', flip: true });
  });

  // 45.63 this isn't rare: thousands every year (Momuri office busy)
  shot(45.63, 'indoor', keys([{ t: 45.63, pos: [-150.4, 2.0, 7.8], look: [-150.4, 1.2, -0.6], fov: 40 }, { t: 49.25, pos: [-150.4, 1.7, 6.6], look: [-150.4, 1.15, -0.6], fov: 40 }]), () => {
    momuriStaff(); sitAt(AGENT, -153.2, -1.28, { hold: 'phone', talk: true, expr: 'smile' });
  });

  // 49.25 the busiest day: the first morning after a long holiday (office A)
  shot(49.25, 'day', creep(() => ({ pos: [0.2, 1.8, 8.4], look: [0.2, 1.1, 0.0], fov: 40 }), 49.25, 0.03), (t) => {
    officeWorkers(6, 'sleepy');
    const u = prog(t, 49.25, 3.6);
    show(HERO, lerp(-1.8, 1.2, u), 2.0, { walk: u < 1 ? { speed: 1.3 } : null, expr: 'sleepy', hold: 'mug' });
  });

  // 53.31 people sit down at their desk... and realize they just can't
  shot(53.31, 'indoor', closeHero(53.31), (t) => {
    sitAt(HERO, 1.2, 0.82, { expr: t < 55.4 ? 'sleepy' : 'shock', bubble: t > 55.4 ? { kind: '!', t0: 55.4 } : null, squash: t > 55.4 && t < 55.7 ? 0.06 : 0 });
  });

  // 57.38 in Japan, even quitting is a job
  shot(57.38, 'indoor', creep(() => ({ pos: [-150.4, 1.8, 7.0], look: [-150.4, 1.25, -0.6], fov: 40 }), 57.38, 0.05), () => {
    momuriStaff(); show(AGENT, -150.4, 1.6, { pose: 'present', expr: 'grin' });
  });

  return {
    duration: END,
    shots: S,
    flashes: [],
    hud: [
      { from: 0.3, to: 2.2, text: 'JAPAN', y: 0.13, size: 150 },
      { from: 2.3, to: 4.3, text: 'PAY TO QUIT?', bg: '#ffe066', color: '#2b2f3a', y: 0.14, size: 100, anim: 'slide' },
      { from: 6.6, to: 7.5, text: '11:47 PM', y: 0.14, size: 120 },
      { from: 10.0, to: 11.8, text: 'RESIGNATION LETTER', bg: '#ffffff', color: '#2b2f3a', y: 0.14, size: 80, anim: 'slide' },
      { from: 16.0, to: 18.9, text: 'NOBODY QUITS.', bg: '#c0353a', y: 0.14, size: 100, anim: 'shake' },
      { from: 21.8, to: 25.3, text: 'MO MURI', sub: '"I can\'t take it anymore"', y: 0.14, size: 150 },
      { from: 25.8, to: 29.4, count: [0, 150], prefix: '$', y: 0.14, size: 150 },
      { from: 29.7, to: 32.2, text: '17 MISSED CALLS', bg: '#c0353a', y: 0.14, size: 90, anim: 'shake' },
      { from: 39.1, to: 41.0, text: "YOU'RE DONE", bg: '#e8742c', y: 0.14, size: 110, anim: 'slide' },
      { from: 41.2, to: 43.1, text: 'LAST PAYCHECK', bg: '#3fb36b', y: 0.14, size: 100, anim: 'slide' },
      { from: 47.2, to: 49.2, text: 'THOUSANDS', sub: 'every year', y: 0.14, size: 140 },
      { from: 50.8, to: 53.2, text: 'AFTER THE HOLIDAYS', bg: '#ffe066', color: '#2b2f3a', y: 0.14, size: 85, anim: 'slide' },
      { from: 58.0, to: END, text: 'QUITTING', sub: 'is a job', bg: '#e8742c', y: 0.14, size: 130, anim: 'pop' },
    ],
    audio: {
      music: [], // no music: voice + sound effects only
      sfx: [
        [0.3, 'whoosh'], [2.3, 'cash'], [5.3, 'thud'], [6.4, 'tick', { d: 1.0 }], [7.7, 'slap'], [10.0, 'paper'],
        [12.0, 'paper'], [14.62, 'paper', { gain: 1.2 }], [14.62, 'crash', { gain: 0.5 }], [16.0, 'hit'],
        [20.3, 'ding'], [22.0, 'pop'], [27.0, 'cash'], [29.6, 'ring', { d: 2.6 }], [32.4, 'ring', { d: 1.0, gain: 0.7 }],
        [33.8, 'click'], [35.0, 'typing', { d: 1.5 }], [39.2, 'swish'], [41.2, 'coin'], [43.3, 'footsteps', { d: 2.2 }],
        [47.2, 'notify'], [48.0, 'notify', { gain: 0.8 }], [50.8, 'swish'], [55.4, 'hit'], [58.0, 'rimshot'],
      ],
    },
    captions: { highlightWords: ['Japan,', 'stranger', 'quit', 'resignation', 'rips', 'Nobody', 'Momuri.', 'anymore.', 'fifty', 'boss.', 'quitting', 'paycheck.', 'Thousands', 'holiday.', "can't.", 'job.'] },
  };
}
