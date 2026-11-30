// PATYK — 30-sekundowy film o patyczaku z zeszytu.
// Jedno źródło prawdy: muzyka (song.js) i obraz (film.js) czytają te same zdarzenia.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'paper';
  const clock = makeClock({ bpm: 128, offset: 0 }); // 1 takt = 1.875 s, 16 taktów = 30 s
  const { T, BEAT } = clock;
  const DURATION = T(16);

  const S = {
    draw: [0, T(2)], // ołówek rysuje Patyka
    run: [T(2), T(4)], // bieg + dziura
    ninja: [T(4), T(6)], // trzech ninja
    boss: [T(6), T(7, 3)], // wielki boss
    breath: [T(7, 3), T(8)], // cisza
    drop: [T(8), T(11)], // KABOOM + taniec
    twist: [T(11), T(14)], // zoom out: to zeszyt, gumka ściera Patyka
    finale: [T(14), DURATION], // Patyk wygrywa
  };

  const { chords, chordAt } = makeChords(clock, {
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    A: { notes: ['A3', 'C#4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    Gm: { notes: ['Bb3', 'D4', 'G4'], bass: 'G1' },
  }, [
    [0, 0, 4, 'Dm'], [1, 0, 4, 'C'],
    [2, 0, 4, 'Dm'], [3, 0, 4, 'Bb'], [4, 0, 4, 'C'], [5, 0, 4, 'A'],
    [6, 0, 4, 'Dm'], [7, 0, 3, 'A'],
    [8, 0, 4, 'Dm'], [9, 0, 4, 'Bb'], [10, 0, 4, 'C'],
    [11, 0, 4, 'Dm'], [12, 0, 4, 'Gm'], [13, 0, 4, 'A'],
    [14, 0, 4, 'Bb'], [15, 0, 2, 'C'], [15, 2, 2, 'Dm'],
  ]);

  const HOOK = {
    a: [['D5', 0, 2], ['F5', 2, 1], ['A5', 3, 1], ['G5', 4, 2], ['F5', 6, 1], ['E5', 7, 1]],
    b: [['D5', 0, 3], ['A4', 3, 1], ['D5', 4, 2], ['C5', 6, 2]],
    c: [['Bb4', 0, 2], ['D5', 2, 1], ['F5', 3, 1], ['G5', 4, 2], ['F5', 6, 1], ['E5', 7, 1]],
    d: [['A4', 0, 2], ['C#5', 2, 2], ['E5', 4, 2], ['A5', 6, 2]],
    end: [['F5', 0, 2], ['E5', 2, 1], ['D5', 3, 1], ['C5', 4, 2], ['D5', 6, 2]],
  };

  const ev = {
    drawStart: 0.25, // ołówek zaczyna rysować
    drawn: T(1, 0), // Patyk gotowy, mruga
    run: T(2, 0), // start biegu, wchodzą bębny
    jump: T(3, 0), // skok nad dziurą
    land: T(3, 2),
    ninjaLand: T(4, 0), // trzech ninja spada
    hits: [T(4, 2), T(5, 0), T(5, 2)], // POW, BAM, ŁUP
    boss: T(6, 0), // boss się rysuje
    roar: T(7, 0), // GRAAAH
    breath: T(7, 3),
    drop: T(8, 0), // KABOOM
    scratch: T(11, 0), // zgrzyt płyty, stop
    zoom: T(11, 0), // odjazd kamery: to zeszyt
    eraseStart: T(12, 0),
    eraseEnd: T(13, 0),
    grab: T(13, 0), // Patyk łapie ołówek
    redraw: T(13, 1), // dorysowuje sobie głowę
    throwT: T(13, 3), // rzut ołówkiem
    bonk: T(14, 0), // trafia gumkę
    end: T(15, 0), // KONIEC?
  };

  const hookIntro = [...placeBar(clock, HOOK.a, 0, -12), ...placeBar(clock, HOOK.b, 1, -12)];
  const hookRun = [...placeBar(clock, HOOK.a, 2), ...placeBar(clock, HOOK.c, 3)];
  const brass = [
    ...placeBar(clock, HOOK.a, 8), ...placeBar(clock, HOOK.c, 9), ...placeBar(clock, HOOK.d, 10),
    ...placeBar(clock, HOOK.c, 14), ...placeBar(clock, HOOK.end, 15),
  ];

  const markers = {
    run: T(2, 0),
    jump: { t: ev.jump, sync: 'a' },
    ninjas: { t: ev.ninjaLand, sync: 'av' },
    pow: { t: ev.hits[0], sync: 'av' },
    bam: { t: ev.hits[1], sync: 'av' },
    lup: { t: ev.hits[2], sync: 'av' },
    roar: { t: ev.roar, sync: 'a' },
    breath: ev.breath,
    drop: { t: ev.drop, sync: 'av' },
    scratch: ev.scratch,
    erase: ev.eraseStart,
    bonk: { t: ev.bonk, sync: 'av' },
    end: ev.end,
  };

  // dymki z tekstem (polskie dialogi)
  const bubbles = [
    { t0: T(1, 0), t1: T(2, 0), who: 'hero', text: 'Cześć! Jestem Patyk.' },
    { t0: T(3, 2), t1: T(4, 0), who: 'hero', text: 'Łatwizna!' },
    { t0: T(6, 1), t1: T(7, 0), who: 'hero', text: 'Eee… duży jesteś.' },
    { t0: T(7, 0), t1: T(7, 3), who: 'boss', text: 'GRAAAH!' },
    { t0: T(9, 0), t1: T(10, 2), who: 'hero', text: 'Jestem legendą!' },
    { t0: T(11, 2), t1: T(12, 0), who: 'hero', text: 'Yyy… co to?' },
    { t0: T(12, 0), t1: T(13, 0), who: 'hero', text: 'EJ! Co ty robisz?!' },
    { t0: T(14, 2), t1: T(15, 0), who: 'hero', text: 'Teraz JA tu rysuję!' },
  ];

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, ev, markers, hookIntro, hookRun, brass, bubbles };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
