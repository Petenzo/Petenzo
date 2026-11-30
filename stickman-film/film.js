// PATYK — każda klatka to czysta funkcja czasu t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, clock, T } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;
  const GROUND = 1380;
  const PAPER = '#FBF7EC', INK = '#1E2A5A', RED = '#C8323C', BOSS = '#141414';
  const HERO_X0 = 360;
  const tw = (t, t0, t1, a, b, e = ease.inOutCubic) => (t <= t0 ? a : t >= t1 ? b : lerp(a, b, e((t - t0) / (t1 - t0))));

  // ================= STICKMAN =================
  const P = {
    stand: { lean: 0, lt: 0.14, ls: 0.05, rt: -0.14, rs: -0.05, au: 0.2, af: 0.1, bu: -0.2, bf: -0.1 },
    crouch: { lean: 0.45, lt: 1.4, ls: -0.3, rt: 0.9, rs: -0.7, au: -0.6, af: -0.2, bu: -0.9, bf: -0.5 },
    jump: { lean: 0.2, lt: 1.5, ls: -0.1, rt: 0.9, rs: -0.5, au: 2.7, af: 2.9, bu: 2.3, bf: 2.6 },
    punch: { lean: 0.3, lt: 0.7, ls: 0.15, rt: -0.6, rs: -0.4, au: 1.6, af: 1.6, bu: -0.4, bf: 0.9 },
    kick: { lean: -0.35, lt: 1.65, ls: 1.65, rt: -0.1, rs: -0.1, au: 1.2, af: 0.6, bu: -1.4, bf: -1.0 },
    superman: { lean: 1.35, lt: -0.2, ls: -0.3, rt: -0.4, rs: -0.5, au: 2.9, af: 2.95, bu: 0.6, bf: 0.9 },
    cheer: { lean: 0, lt: 0.25, ls: 0.1, rt: -0.25, rs: -0.1, au: 2.6, af: 2.9, bu: -2.6, bf: -2.9 },
    scared: { lean: -0.25, lt: 0.2, ls: 0.1, rt: -0.3, rs: -0.2, au: 2.2, af: 3.4, bu: -2.2, bf: -3.4 },
    lift: { lean: -0.1, lt: 0.3, ls: 0.15, rt: -0.3, rs: -0.15, au: 2.8, af: 3.0, bu: -2.8, bf: -3.0 },
    throwP: { lean: 0.4, lt: 0.8, ls: 0.3, rt: -0.6, rs: -0.4, au: 2.2, af: 2.0, bu: -0.8, bf: -0.5 },
  };
  const KEYS = Object.keys(P.stand);
  const mix = (a, b, k) => { const o = {}; for (const key of KEYS) o[key] = lerp(a[key], b[key], k); return o; };
  const run = (ph, amp = 1) => {
    const p = ph * Math.PI * 2, s = Math.sin(p);
    return {
      lean: 0.3 * amp, lt: 0.85 * s * amp, ls: 0.85 * s * amp - 1.1 * Math.max(0, Math.cos(p)) * amp,
      rt: -0.85 * s * amp, rs: -0.85 * s * amp - 1.1 * Math.max(0, -Math.cos(p)) * amp,
      au: -0.9 * s * amp, af: -0.9 * s * amp + 1.4, bu: 0.9 * s * amp, bf: 0.9 * s * amp + 1.4,
    };
  };

  // f = kierunek (1 w prawo). Kąty: 0 = w dół, + = do przodu.
  const vec = (a, len, f) => [Math.sin(a) * len * f, Math.cos(a) * len];
  function skeleton(o) {
    const s = o.s || 1, f = o.face || 1, p = o.pose;
    const th = 72 * s, sh = 72 * s, to = 108 * s, ua = 56 * s, fa = 56 * s, r = 31 * s;
    const hip = [0, 0];
    const kneeL = add(hip, vec(p.lt, th, f)), footL = add(kneeL, vec(p.ls, sh, f));
    const kneeR = add(hip, vec(p.rt, th, f)), footR = add(kneeR, vec(p.rs, sh, f));
    const sho = add(hip, [Math.sin(p.lean) * to * f, -Math.cos(p.lean) * to]);
    const head = add(sho, [Math.sin(p.lean) * (r + 8 * s) * f, -Math.cos(p.lean) * (r + 8 * s)]);
    const elA = add(sho, vec(p.au, ua, f)), haA = add(elA, vec(p.af, fa, f));
    const elB = add(sho, vec(p.bu, ua, f)), haB = add(elB, vec(p.bf, fa, f));
    let pts = { hip, kneeL, footL, kneeR, footR, sho, head, elA, haA, elB, haB };
    const low = Math.max(footL[1], footR[1]);
    const dy = o.air != null ? -o.air - low : -low;
    const rot = o.rot || 0;
    const tf = ([x, y]) => { y += dy; const c = Math.cos(rot), sn = Math.sin(rot); const cy = -low * 0.5 + dy; const rx = x, ry = y - cy; return [o.x + rx * c - ry * sn, o.y + cy + rx * sn + ry * c]; };
    const out = {}; for (const k in pts) out[k] = tf(pts[k]);
    out.r = r; out.s = s; out.f = f;
    return out;
  }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }

  function stickman(ctx, o) {
    const k = skeleton(o);
    const col = o.color || INK, lw = (o.lw || 9) * k.s, seed = o.seed || 1;
    const L = (pts, sd) => G.line(ctx, pts, { color: col, lw, seed: seed + sd, step: 14 });
    const draw = o.draw == null ? 1 : o.draw; // 0..1 — jak daleko ołówek go narysował
    const parts = [
      () => L([k.hip, k.sho], 1),
      () => L([k.hip, k.kneeL, k.footL], 2),
      () => L([k.hip, k.kneeR, k.footR], 3),
      () => L([k.sho, k.elB, k.haB], 4),
      () => L([k.sho, k.elA, k.haA], 5),
    ];
    const nParts = parts.length + 1;
    parts.forEach((fn, i) => { if (draw * nParts > i + 0.5) fn(); });
    // głowa
    const headP = o.headDraw == null ? clamp(draw * nParts - parts.length) : o.headDraw;
    if (headP > 0 && !o.noHead) {
      const [hx, hy] = k.head, r = k.r;
      const n = Math.max(2, Math.round(36 * headP));
      const pts = [];
      for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / 36) * Math.PI * 2; pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]); }
      if (headP >= 1) G.ellipse(ctx, hx, hy, r, r, { fill: o.headFill || PAPER, stroke: col, lw, seed: seed + 9 });
      else G.line(ctx, pts, { color: col, lw, seed: seed + 9, step: 10 });
      if (headP >= 1) face(ctx, k, o, col);
    }
    if (o.band && headP >= 1 && !o.noHead) { // opaska ninja
      const [hx, hy] = k.head, r = k.r;
      G.line(ctx, [[hx - r * 0.95, hy - r * 0.25], [hx + r * 0.95, hy - r * 0.25]], { color: o.band, lw: lw * 1.3, seed: seed + 20 });
      const tail = Math.sin(G.t * 14 + seed) * 8 * k.s;
      G.line(ctx, [[hx - r * 0.9 * k.f, hy - r * 0.25], [hx - r * 1.7 * k.f, hy - r * 0.1 + tail], [hx - r * 2.3 * k.f, hy + tail * 1.5]], { color: o.band, lw: lw * 0.9, seed: seed + 21 });
    }
    if (o.cape && draw >= 1) { // czerwona peleryna bohatera
      const [sx, sy] = k.sho, fl = Math.sin(G.t * 12) * 10 * k.s, back = -k.f;
      const len = 95 * k.s * (o.capeLen || 1);
      G.poly(ctx, [[sx, sy], [sx + back * (30 * k.s + len * 0.55), sy + len * 0.55 + fl], [sx + back * (14 * k.s + len * 0.8), sy + len - fl], [sx + back * 6 * k.s, sy + 20 * k.s]], { fill: RED, stroke: col, lw: lw * 0.45, seed: seed + 30 });
    }
    return k;
  }

  function face(ctx, k, o, col) {
    const [hx, hy] = k.head, r = k.r, f = k.f;
    const ex = hx + f * r * 0.35, ey = hy - r * 0.1;
    ctx.fillStyle = col;
    if (o.eyes === 'closed' || o.eyes === 'happy') {
      G.line(ctx, [[ex - 9 * k.s, ey + 2], [ex, ey - 6 * k.s], [ex + 9 * k.s, ey + 2]], { color: col, lw: 4 * k.s, seed: 40 });
    } else if (o.eyes === 'wink') {
      ctx.beginPath(); ctx.arc(ex + 10 * f * k.s, ey, 5 * k.s, 0, Math.PI * 2); ctx.fill();
      G.line(ctx, [[ex - 16 * f * k.s, ey], [ex - 4 * f * k.s, ey]], { color: col, lw: 4 * k.s, seed: 41 });
    } else {
      const big = o.eyes === 'wide' ? 1.8 : 1;
      ctx.beginPath(); ctx.arc(ex - 8 * f * k.s, ey, 5 * k.s * big, 0, Math.PI * 2); ctx.arc(ex + 12 * f * k.s, ey, 5 * k.s * big, 0, Math.PI * 2); ctx.fill();
    }
    if (o.angry) G.line(ctx, [[ex - 18 * f * k.s, ey - 16 * k.s], [ex + 2 * f * k.s, ey - 9 * k.s]], { color: col, lw: 4.5 * k.s, seed: 42 });
    if (o.angry) G.line(ctx, [[ex + 22 * f * k.s, ey - 16 * k.s], [ex + 6 * f * k.s, ey - 9 * k.s]], { color: col, lw: 4.5 * k.s, seed: 43 });
    const mx = hx + f * r * 0.4, my = hy + r * 0.45;
    if (o.mouth === 'open') { ctx.beginPath(); ctx.ellipse(mx, my, 9 * k.s, 12 * k.s, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (o.mouth === 'roar') { ctx.beginPath(); ctx.ellipse(mx, my - 2 * k.s, 15 * k.s, 13 * k.s, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (o.mouth === 'flat') G.line(ctx, [[mx - 9 * k.s, my], [mx + 9 * k.s, my]], { color: col, lw: 4 * k.s, seed: 44 });
    else G.line(ctx, [[mx - 12 * k.s, my - 3 * k.s], [mx, my + 5 * k.s], [mx + 12 * k.s, my - 3 * k.s]], { color: col, lw: 4 * k.s, seed: 45 });
  }

  // ================= ŚWIAT (kartka zeszytu) =================
  const SPEED = 560;
  const scroll = (t) => {
    if (t < ev.run) return 0;
    const stop = ev.ninjaLand - 0.15;
    if (t < stop) return (t - ev.run) * SPEED;
    return (stop - ev.run) * SPEED + SPEED * 0.15 * (1 - Math.exp(-(t - stop) / 0.15));
  };
  const PIT_CX = HERO_X0 + scroll((ev.jump + ev.land) / 2) ; // dziura mijana dokładnie w połowie skoku
  const PIT_W = 170;

  function page(ctx, t) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(80,130,205,0.33)'; ctx.lineWidth = 2.5;
    for (let y = 150; y < H; y += 62) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(210,70,70,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(96, H); ctx.stroke();
  }

  function doodles(ctx, t) {
    const sx = scroll(t);
    // słońce i chmurki (wolniej — paralaksa)
    const sunX = 820 - sx * 0.05;
    G.ellipse(ctx, sunX, 380, 56, 56, { fill: '#F7D35C', stroke: '#B88A14', lw: 4, seed: 5 });
    G.rays(ctx, sunX, 380, { n: 12, r0: 72, r1: 104, color: '#B88A14', lw: 4, alpha: 0.9, spin: t * 0.3 });
    for (let i = 0; i < 4; i++) {
      const x = ((180 + i * 420 - sx * 0.25) % 1680 + 1680) % 1680 - 200, y = 520 + (i % 2) * 90;
      G.shape(ctx, G.polyPts(cloud(x, y), 10), { fill: '#FFFFFF', stroke: '#6A86C9', lw: 3.5, seed: 50 + i });
    }
    // ziemia z dziurą
    const pitL = PIT_CX - sx - PIT_W / 2, pitR = pitL + PIT_W;
    const gl = [[-40, GROUND], [pitL, GROUND]], gr = [[pitR, GROUND], [W + 40, GROUND]];
    G.line(ctx, gl, { color: '#5B4A3A', lw: 6, seed: 60, step: 20 });
    G.line(ctx, gr, { color: '#5B4A3A', lw: 6, seed: 61, step: 20 });
    if (pitR > -50 && pitL < W + 50) {
      G.poly(ctx, [[pitL, GROUND], [pitL + 20, GROUND + 160], [pitR - 20, GROUND + 160], [pitR, GROUND]], { fill: '#2B2B2B', stroke: '#5B4A3A', lw: 5, seed: 62, hatch: { color: 'rgba(255,255,255,0.12)', gap: 10 } });
    }
    // kępki trawy
    for (let i = 0; i < 9; i++) {
      const x = ((i * 157 - sx) % 1400 + 1400) % 1400 - 100;
      if (x > pitL - 20 && x < pitR + 20) continue;
      G.line(ctx, [[x - 14, GROUND], [x - 6, GROUND - 22], [x, GROUND], [x + 7, GROUND - 26], [x + 14, GROUND]], { color: '#3E8A4A', lw: 4, seed: 70 + i, step: 8 });
    }
    // linie prędkości w biegu
    if (t > ev.run && t < ev.ninjaLand) {
      for (let i = 0; i < 6; i++) {
        const y = 760 + i * 80, x = ((i * 311 - sx * 1.6) % 1300 + 1300) % 1300 - 100;
        G.line(ctx, [[x, y], [x + 120, y]], { color: 'rgba(30,42,90,0.35)', lw: 4, seed: 80 + i });
      }
    }
  }
  function cloud(x, y) { return [[x, y], [x + 30, y - 40], [x + 80, y - 48], [x + 120, y - 30], [x + 150, y - 4], [x + 130, y + 18], [x + 20, y + 18]]; }

  // ================= POSTACIE =================
  // pozycja i poza bohatera w czasie
  function hero(t) {
    const o = { x: HERO_X0, y: GROUND, s: 1.45, face: 1, pose: P.stand, cape: true, seed: 3, eyes: 'normal', mouth: 'smile' };
    const bob = (amp) => amp * Math.abs(Math.sin(Math.PI * clock.phase(t)));
    if (t < ev.drawn) { o.draw = clamp((t - ev.drawStart) / (ev.drawn - ev.drawStart - 0.1)); o.cape = o.draw >= 1; }
    else if (t < ev.run - BEAT) {
      o.eyes = (t - ev.drawn) % 1.3 < 0.12 ? 'closed' : 'normal'; o.mouth = 'open';
      o.pose = mix(P.stand, { ...P.stand, au: 2.6, af: 2.9 + 0.4 * Math.sin(t * 14) }, clamp((t - ev.drawn) / 0.25));
    } else if (t < ev.run) { o.pose = P.crouch; o.eyes = 'normal'; o.angry = true; o.mouth = 'flat'; }
    else if (t < ev.jump - 0.05) { o.pose = run((t - ev.run) / (BEAT * 1)); o.air = bob(18); o.angry = true; }
    else if (t < ev.land) {
      const u = (t - ev.jump) / (ev.land - ev.jump);
      o.pose = P.jump; o.air = 4 * 260 * u * (1 - u); o.rot = u * Math.PI * 2 * 0.98; o.eyes = 'wide'; o.mouth = 'open';
    } else if (t < ev.ninjaLand - 0.15) { o.pose = run((t - ev.run) / BEAT); o.air = bob(18); o.mouth = 'smile'; }
    else if (t < ev.hits[0] - 0.25) { o.pose = mix(P.stand, P.crouch, 0.5); o.eyes = 'wide'; o.mouth = 'o'; o.x = HERO_X0; }
    else if (t < ev.boss) {
      // trzy ciosy
      let i = ev.hits.findIndex((h) => t < h + 0.3); if (i < 0) i = 3;
      const targets = [555, 690, 820];
      if (i < 3) {
        const h = ev.hits[i];
        const from = i === 0 ? HERO_X0 : targets[i - 1] - 80;
        o.x = tw(t, h - 0.25, h, from, targets[i] - 80, ease.outCubic);
        const strike = i === 1 ? P.kick : P.punch;
        o.pose = t < h ? mix(P.crouch, run(0.25), 0.5) : strike;
        o.air = i === 1 && t >= h ? 40 : 0;
        o.angry = true; o.mouth = 'open';
      } else {
        // salto w tył na pozycję startową
        const u = clamp((t - (ev.hits[2] + 0.3)) / 0.7);
        o.x = lerp(targets[2] - 80, 300, ease.inOutQuad(u)); o.air = 4 * 220 * u * (1 - u);
        o.pose = u < 1 ? P.jump : P.stand; o.rot = -u * Math.PI * 2; o.eyes = 'happy';
        if (u >= 1) { o.pose = { ...P.stand, au: 1.3, af: 2.2 }; o.mouth = 'smile'; }
      }
    } else if (t < ev.roar) { o.x = 300; o.pose = mix(P.stand, P.scared, clamp((t - (ev.boss + BEAT * 3)) / 0.3)); o.eyes = 'wide'; o.mouth = t > ev.boss + BEAT ? 'o' : 'smile'; }
    else if (t < T(7, 2)) { o.x = 300 + Math.sin(t * 90) * 4; o.pose = P.scared; o.eyes = 'wide'; o.mouth = 'open'; }
    else if (t < ev.drop) { o.x = 300; o.pose = P.crouch; o.angry = true; o.mouth = 'flat'; o.eyes = 'normal'; }
    else if (t < ev.drop + 0.45) { // KABOOM: cios w bossa
      const u = (t - ev.drop) / 0.45;
      o.x = lerp(560, 520, u); o.air = lerp(330, 280, u); o.pose = P.superman; o.rot = -0.25; o.angry = true; o.mouth = 'open';
    } else if (t < T(8, 3)) {
      const u = clamp((t - ev.drop - 0.45) / (T(8, 3) - ev.drop - 0.45));
      o.x = lerp(520, 470, u); o.air = 280 * (1 - ease.inQuad(u)); o.pose = mix(P.superman, P.jump, u); o.rot = -0.25 * (1 - u) + u * Math.PI * 2; o.eyes = 'happy';
    } else if (t < ev.scratch) { // taniec zwycięstwa
      o.x = 470; const b = Math.floor((t - T(8, 3)) / BEAT);
      o.pose = b % 2 ? P.cheer : { ...P.cheer, au: 1.4, af: 1.2, bu: -2.8, bf: -3.1, lt: 0.6, ls: -0.2 };
      o.air = bob(45); o.eyes = 'happy'; o.mouth = 'open'; o.face = b % 4 < 2 ? 1 : -1;
    } else if (t < ev.eraseStart) { // stop-klatka, potem patrzy w górę
      o.x = 470; o.pose = mix({ ...P.cheer, au: 1.4, af: 1.2, bu: -2.8, bf: -3.1, lt: 0.6, ls: -0.2 }, P.stand, clamp((t - T(11, 2)) / 0.3));
      o.eyes = t > T(11, 2) ? 'wide' : 'happy'; o.mouth = t > T(11, 2) ? 'o' : 'open'; o.face = 1;
    } else if (t < ev.grab) { o.x = 470 + Math.sin(t * 70) * 3; o.pose = P.scared; o.eyes = 'wide'; o.mouth = 'open'; }
    else if (t < ev.throwT) { o.x = 470; o.pose = P.lift; o.angry = true; o.mouth = 'flat'; }
    else if (t < ev.bonk + 0.2) { o.x = 470; o.pose = P.throwP; o.angry = true; o.mouth = 'open'; }
    else if (t < ev.end) { o.x = 470; o.pose = P.cheer; o.air = bob(30); o.eyes = 'happy'; o.mouth = 'open'; }
    else { o.x = 470; o.pose = { ...P.stand, au: 2.0, af: 0.4 }; o.eyes = 'wink'; o.mouth = 'smile'; }
    return o;
  }

  // ścieranie: część od góry (0..1 wysokości postaci) zamalowana kartką
  function eraseCut(t) {
    if (t < ev.eraseStart) return 0;
    if (t < ev.grab) return ease.inOutQuad(clamp((t - ev.eraseStart) / (ev.eraseEnd - ev.eraseStart - 0.2))) * 0.34;
    return 0.34;
  }
  function headRedraw(t) { return t < ev.redraw ? 0 : clamp((t - ev.redraw) / (BEAT * 1.6)); }

  function ninjas(ctx, t) {
    if (t < ev.ninjaLand - 0.4 || t > ev.boss) return;
    const xs = [555, 690, 820];
    xs.forEach((x, i) => {
      const o = { x, y: GROUND, s: 1.15, face: -1, pose: { ...P.stand, au: 1.2, af: 1.9, bu: 0.9, bf: 1.6, lt: 0.4, rt: -0.4 }, color: '#222', band: RED, seed: 100 + i * 7, angry: true, mouth: 'flat' };
      const fall = clamp((t - (ev.ninjaLand - 0.4)) / 0.4);
      if (t < ev.ninjaLand) { o.air = (1 - ease.inQuad(fall)) * 1100; o.pose = P.jump; }
      const h = ev.hits[i];
      if (t >= h) { const u = t - h; o.x = x + u * 900; o.air = 300 * u + 900 * u * u * 0.3; o.rot = u * 9; o.pose = P.scared; o.eyes = 'closed'; o.mouth = 'open'; if (u > 1.2) return; }
      else if (t > ev.ninjaLand) o.air = Math.abs(Math.sin((t - ev.ninjaLand) * 7 + i)) * 10;
      stickman(ctx, o);
    });
  }

  // boss: zestaw kresek, rysowany od dołu, rozpada się na KABOOM
  const BOSS_X = 770;
  function boss(ctx, t) {
    if (t < ev.boss) return;
    const s = 2.5;
    const roar = t >= ev.roar && t < ev.breath;
    const o = { x: BOSS_X + (roar ? Math.sin(t * 60) * 6 : 0), y: GROUND, s, face: -1, pose: roar ? { ...P.stand, au: 2.3, af: 2.6, bu: -2.3, bf: -2.6, lean: -0.15 } : { ...P.stand, au: 0.9, af: 1.6, bu: -0.9, bf: -1.6 }, color: BOSS, lw: 11, seed: 200, angry: true, mouth: roar ? 'roar' : 'flat', headFill: '#E9E2CF' };
    if (t < ev.drop) {
      o.draw = clamp((t - ev.boss) / (BEAT * 3.6));
      // grube zamazanie markerem dookoła
      stickman(ctx, o);
      return;
    }
    // rozpad: każda kość leci własnym torem
    const k = skeleton(o);
    const u = t - ev.drop;
    if (u > 2.5) return;
    const bones = [[k.hip, k.sho], [k.hip, k.kneeL], [k.kneeL, k.footL], [k.hip, k.kneeR], [k.kneeR, k.footR], [k.sho, k.elA], [k.elA, k.haA], [k.sho, k.elB], [k.elB, k.haB]];
    bones.forEach(([a, b], i) => {
      const r = U.hash(i, 7), r2 = U.hash(i, 9);
      const vx = (r - 0.3) * 1400, vy = -600 - r2 * 900;
      const dx = vx * u, dy = vy * u + 1600 * u * u;
      const ang = (r2 - 0.5) * 14 * u;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const rotp = ([x, y]) => { const c = Math.cos(ang), sn = Math.sin(ang); const rx = x - mx, ry = y - my; return [mx + dx + rx * c - ry * sn, my + dy + rx * sn + ry * c]; };
      G.line(ctx, [rotp(a), rotp(b)], { color: BOSS, lw: 11 * s, seed: 300 + i });
    });
    const [hx, hy] = k.head;
    G.ellipse(ctx, hx + 500 * u, hy - 900 * u + 1600 * u * u, k.r, k.r, { fill: '#E9E2CF', stroke: BOSS, lw: 11 * s, seed: 320 });
  }

  // ================= EFEKTY =================
  function stamp(ctx, text, x, y, t, t0, { size = 110, rot = -0.12, color = '#FFD23F', dur = 0.75 } = {}) {
    const u = t - t0; if (u < 0 || u > dur) return;
    const sc = ease.outBack(clamp(u / 0.18), 3) * (1 + 0.1 * pulse(t, t0, 10));
    const a = 1 - clamp((u - dur + 0.15) / 0.15);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
    G.rays(ctx, 0, -size * 0.3, { n: 14, r0: size * 0.6, r1: size * 1.3, color: '#E0503E', lw: 9, alpha: 0.9 });
    G.text(ctx, text, 0, 0, { size, fam: 'Bungee', weight: 400, align: 'center', color, stroke: '#141414', strokeW: 14 });
    ctx.restore();
  }

  function explosion(ctx, t) {
    const u = t - ev.drop; if (u < 0 || u > 1.6) return;
    const cx = 640, cy = GROUND - 420;
    const R = 120 + 900 * ease.outCubic(clamp(u / 0.6));
    ctx.save(); ctx.globalAlpha *= 1 - clamp((u - 0.8) / 0.8);
    const spikes = 18, pts = [];
    for (let i = 0; i < spikes * 2; i++) { const a = (i / (spikes * 2)) * Math.PI * 2 + u * 0.6; const rr = i % 2 ? R * 0.62 : R * (0.9 + 0.2 * U.hash(i, 3)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    G.shape(ctx, pts, { fill: '#FFB627', stroke: '#141414', lw: 8, seed: 400 });
    const pts2 = pts.map(([x, y]) => [cx + (x - cx) * 0.55, cy + (y - cy) * 0.55]);
    G.shape(ctx, pts2, { fill: '#FF5A36', stroke: '#141414', lw: 6, seed: 401 });
    ctx.restore();
  }

  // ================= ZESZYT, GUMKA, OŁÓWEK (biurko) =================
  const zoomAt = (t) => {
    if (t < ev.zoom) return 1;
    if (t < T(14, 1)) return tw(t, ev.zoom, ev.zoom + 1.5, 1, 0.66, ease.inOutCubic);
    return tw(t, T(14, 1), T(14, 1) + 0.6, 0.66, 0.85, ease.outCubic);
  };
  const FOCUS = [520, 1080];
  const cam = (t) => { const z = zoomAt(t); const zz = t >= T(14, 1) ? [470, 1150] : FOCUS; const f = t >= T(14, 1) ? [lerp(FOCUS[0], zz[0], clamp((t - T(14, 1)) / 0.6)), lerp(FOCUS[1], zz[1], clamp((t - T(14, 1)) / 0.6))] : FOCUS; return { z, f }; };
  const toScreen = (c, [x, y]) => [W / 2 + (x - c.f[0]) * c.z, H * 0.5 + (y - c.f[1]) * c.z];

  function desk(ctx) {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#8A5A34'); g.addColorStop(1, '#5E3A20');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(40,20,8,0.25)'; ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const y = i * 52 + 10; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.3, y + 14 * Math.sin(i), W * 0.6, y - 12 * Math.cos(i), W, y + 6); ctx.stroke(); }
  }

  function spiral(ctx) {
    for (let i = 0; i < 14; i++) {
      const x = 60 + i * 74;
      G.ellipse(ctx, x, 22, 14, 30, { stroke: '#8E8E96', lw: 7, seed: 500 + i });
    }
  }

  // gumka w świecie kartki (duża w stosunku do patyczaka)
  function eraserPos(t) {
    const enter = clamp((t - T(11, 2)) / 0.5);
    let x = lerp(1300, 760, ease.outCubic(enter)), y = lerp(-500, 380, ease.outCubic(enter)), rot = -0.35;
    if (t >= ev.eraseStart && t < ev.grab) {
      const k = skeleton(hero(t));
      const u = clamp((t - ev.eraseStart) / 0.25);
      const rub = Math.sin(((t - ev.eraseStart) / (BEAT / 2)) * Math.PI) * 70;
      x = lerp(760, k.head[0] + rub, u); y = lerp(380, k.head[1] - 150 + (eraseCut(t) * 360), u); rot = -0.2 + rub * 0.002;
    } else if (t >= ev.grab && t < ev.bonk) {
      const u = clamp((t - ev.grab) / 0.4);
      x = lerp(470, 820, ease.outCubic(u)); y = lerp(700, 420, ease.outCubic(u)); rot = -0.35;
    } else if (t >= ev.bonk) {
      const u = t - ev.bonk;
      x = 820 + 1500 * u; y = 420 - 900 * u + 1200 * u * u; rot = -0.35 + u * 12;
    }
    return { x, y, rot };
  }
  function eraser(ctx, t) {
    if (t < T(11, 2) || t > ev.bonk + 1.5) return;
    const { x, y, rot } = eraserPos(t);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-170 + 24, -95 + 30, 340, 190);
    G.rrect(ctx, -170, -95, 340, 190, 26, { fill: '#F28DA6', stroke: '#6E2B3C', lw: 6, seed: 600 });
    G.rrect(ctx, -60, -101, 150, 202, 8, { fill: '#2D6CDF', stroke: '#1B3E86', lw: 6, seed: 601 });
    G.decor(() => G.text(ctx, 'GUMA', 15, 18, { size: 44, fam: 'Bungee', weight: 400, align: 'center', color: '#FFFFFF' }));
    // złe oczka gumki
    if (t < ev.bonk) {
      ctx.fillStyle = '#141414';
      ctx.beginPath(); ctx.arc(-120, -20, 11, 0, Math.PI * 2); ctx.arc(-80, -20, 11, 0, Math.PI * 2); ctx.fill();
      G.line(ctx, [[-138, -48], [-104, -36]], { color: '#141414', lw: 6, seed: 602 });
      G.line(ctx, [[-62, -48], [-96, -36]], { color: '#141414', lw: 6, seed: 603 });
    }
    ctx.restore();
  }
  function crumbs(ctx, t) {
    if (t < ev.eraseStart || t > ev.grab + 1) return;
    for (let i = 0; i < 26; i++) {
      const t0 = ev.eraseStart + U.hash(i, 1) * (ev.eraseEnd - ev.eraseStart);
      const u = t - t0; if (u < 0 || u > 1) continue;
      const p = eraserPos(t0);
      const x = p.x - 150 + U.hash(i, 2) * 120 + (U.hash(i, 3) - 0.5) * 300 * u, y = p.y + 60 + 900 * u * u;
      ctx.fillStyle = i % 3 ? '#C98597' : '#8B8B8B';
      ctx.beginPath(); ctx.ellipse(x, y, 7 + 5 * U.hash(i, 4), 4, U.hash(i, 5) * 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // olbrzymi ołówek
  function pencil(ctx, t) {
    if (t < ev.zoom + 1 || t > ev.bonk + 0.05) return;
    let x, y, rot;
    if (t < ev.grab) { x = 230; y = GROUND - 22; rot = 0.02; } // leży na kartce
    else {
      const k = skeleton(hero(t));
      const hand = [(k.haA[0] + k.haB[0]) / 2, (k.haA[1] + k.haB[1]) / 2];
      if (t < ev.throwT) { x = hand[0]; y = hand[1] - 10; rot = -0.15 + Math.sin(t * 20) * 0.05; }
      else { const u = clamp((t - ev.throwT) / (ev.bonk - ev.throwT)); const tgt = eraserPos(ev.bonk); x = lerp(hand[0], tgt.x - 120, ease.inQuad(u)); y = lerp(hand[1], tgt.y + 20, u) - 140 * Math.sin(Math.PI * u); rot = lerp(-0.3, -0.6, u); }
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const L = 640, h = 46;
    G.rrect(ctx, -L / 2, -h / 2, L - 90, h, 6, { fill: '#F5C518', stroke: '#6B4E00', lw: 5, seed: 700 });
    G.rrect(ctx, -L / 2 - 50, -h / 2, 60, h, 10, { fill: '#F28DA6', stroke: '#6E2B3C', lw: 5, seed: 701 });
    G.rrect(ctx, -L / 2, -h / 2 - 2, 30, h + 4, 3, { fill: '#B7B7BF', stroke: '#55555C', lw: 4, seed: 702 });
    G.poly(ctx, [[L / 2 - 90, -h / 2], [L / 2, 0], [L / 2 - 90, h / 2]], { fill: '#F0D2A6', stroke: '#6B4E00', lw: 5, seed: 703 });
    G.poly(ctx, [[L / 2 - 30, -8], [L / 2, 0], [L / 2 - 30, 8]], { fill: '#333', stroke: '#222', lw: 3, seed: 704 });
    ctx.restore();
  }

  // ================= KADR =================
  function world(ctx, t) {
    page(ctx, t);
    doodles(ctx, t);
    // promienie za postaciami przy KABOOM
    if (t >= ev.drop && t < ev.drop + 1.6) explosion(ctx, t);
    boss(ctx, t);
    ninjas(ctx, t);
    const ho = hero(t);
    const cut = eraseCut(t), redraw = headRedraw(t);
    if (cut > 0 && redraw > 0) { ho.headDraw = redraw; }
    if (cut > 0 && redraw === 0 && t >= ev.grab) ho.noHead = true;
    const k = stickman(ctx, ho);
    if (cut > 0) {
      // wytarty pas: przemaluj kartkę nad linią cięcia (bez głowy, gdy już ją dorysował)
      const top = k.head[1] - k.r - 20, bottom = top + cut * 400;
      const left = Math.min(k.haA[0], k.haB[0], k.head[0] - k.r) - 30, right = Math.max(k.haA[0], k.haB[0], k.head[0] + k.r) + 30;
      if (redraw === 0 || t < ev.grab) {
        ctx.save(); ctx.beginPath(); ctx.rect(left, Math.min(top, top - 300), right - left, bottom - Math.min(top, top - 300)); ctx.clip(); page(ctx, t); ctx.restore();
        if (t >= ev.grab) { const k2 = stickman(ctx, { ...ho, noHead: true, draw: 1 }); void k2; }
      }
      // smuga po gumce
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#9C9C9C'; ctx.fillRect(left, bottom - 26, right - left, 18); ctx.restore();
    }
    pencil(ctx, t);
    // pieczątki ciosów
    ['POW!', 'BAM!', 'ŁUP!'].forEach((w, i) => stamp(ctx, w, [560, 700, 820][i], GROUND - 420 - i * 40, t, ev.hits[i], { size: 96, rot: [-0.15, 0.12, -0.08][i] }));
    if (t >= ev.drop && G.confetti) G.confetti(ctx, t, ev.drop, { n: 140, seed: 7, spawn: 2.4 });
    crumbs(ctx, t);
    eraser(ctx, t);
    if (t >= ev.bonk && t < ev.bonk + 0.25) { const p = eraserPos(ev.bonk); G.rays(ctx, p.x - 120, p.y, { n: 16, r0: 60, r1: 220, color: '#FFD23F', lw: 10, alpha: 1 - (t - ev.bonk) / 0.25 }); }
    return k;
  }

  function bubbles(ctx, t, c, k) {
    const head = toScreen(c, k.head);
    for (const b of S.bubbles) {
      if (t < b.t0 || t > b.t1 + 0.25) continue;
      let ax, ay;
      if (b.who === 'boss') { const bk = skeleton({ x: BOSS_X, y: GROUND, s: 2.5, face: -1, pose: P.stand }); [ax, ay] = toScreen(c, bk.head); ax -= 90; ay -= 40; }
      else { ax = head[0]; ay = head[1] - 40 * c.z; }
      const size = b.who === 'boss' ? 84 : 58;
      const bw = G.measure(ctx, b.text, size) + 70;
      const bx = clamp(ax + (b.who === 'boss' ? -40 : 60), S.SAFE.x + bw / 2 + 20, S.SAFE.x + S.SAFE.w - bw / 2 - 20);
      const by = Math.max(S.SAFE.y + 70, ay - 170);
      G.bubble(ctx, b.text, bx, by, ax, ay, t, b.t0, b.t1, { size });
    }
  }

  function endCard(ctx, t) {
    if (t < ev.end) return;
    const word = 'KONIEC?';
    const p = clamp((t - ev.end) / 0.9);
    const size = 150, y = S.SAFE.y + 190;
    const full = G.measure(ctx, word, size, 'Permanent Marker', 400);
    const x0 = W / 2 - 40 - full / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 20, y - size * 1.1, (full + 40) * p, size * 1.5); ctx.clip();
    ctx.translate(W / 2 - 40, y); ctx.rotate(-0.06);
    G.text(ctx, word, 0, 0, { size, fam: 'Permanent Marker', weight: 400, align: 'center', color: RED, stroke: '#FBF7EC', strokeW: 16 });
    ctx.restore();
  }

  Studio.film({
    fadeOut: 0.6,
    draw(ctx, t) {
      const c = cam(t);
      // potrząsanie
      let shake = 0;
      if (t >= ev.ninjaLand) shake = Math.max(shake, 14 * Math.exp(-(t - ev.ninjaLand) * 8));
      for (const h of ev.hits) if (t >= h) shake = Math.max(shake, 12 * Math.exp(-(t - h) * 10));
      if (t >= ev.roar && t < ev.breath) shake = Math.max(shake, 10);
      if (t >= ev.drop) shake = Math.max(shake, 34 * Math.exp(-(t - ev.drop) * 4));
      if (t >= ev.bonk) shake = Math.max(shake, 16 * Math.exp(-(t - ev.bonk) * 8));
      if (c.z < 1) desk(ctx);
      ctx.save();
      ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.f[0], -c.f[1]);
      if (c.z < 1) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(24, 34, W, H); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      const k = world(ctx, t);
      ctx.restore();
      if (c.z < 1) spiral(ctx);
      // gumka i ołówek wystają poza kartkę — rysuj jeszcze raz bez przycięcia
      if (c.z < 1) { eraser(ctx, t); }
      ctx.restore();
      // cisza przed KABOOM: świat wstrzymuje oddech
      if (t >= ev.breath && t < ev.drop) { ctx.fillStyle = 'rgba(10,8,20,0.45)'; ctx.fillRect(0, 0, W, H); }
      const flash = t >= ev.drop ? 0.9 * Math.exp(-(t - ev.drop) * 10) : 0;
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,250,235,${flash})`; ctx.fillRect(0, 0, W, H); }
      // stop-klatka przy zgrzycie płyty
      if (t >= ev.scratch && t < ev.scratch + 0.12) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H); }
      stamp(ctx, 'KABOOM!', W / 2 - 40, S.SAFE.y + 260, t, ev.drop + 0.05, { size: 150, rot: -0.1, dur: 1.4 });
      stamp(ctx, 'BONK!', ...toScreen(c, [eraserPos(ev.bonk).x - 60, eraserPos(ev.bonk).y + 200]), t, ev.bonk, { size: 110, rot: 0.15, dur: 0.6 });
      bubbles(ctx, t, c, k);
      endCard(ctx, t);
    },
    post: { paper: 0.35, vignette: 0.25, grain: 0.04 },
  });
})();
