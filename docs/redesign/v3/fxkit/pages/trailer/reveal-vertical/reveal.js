/* REVEAL-VERTICAL: the reveal4v2 script, filmed for a 1080 x 1920 phone frame (see NOTE.md). Changes against ../../fight/lab/reveal4v2/reveal.js are marked VERTICAL.
   REVEAL 4: the whole chest reveal, directed as ONE continuous take per chest (brief 135).
   BOSS DEFEATED -> the chest arrives and its TYPE climbs the six-chest ladder (LUCK xN climbs with it) -> events (THUNDERSTRUCK) ->
   THE CLIMB (the headline: COMMON .. MYTHICAL .. CALAMITY on the same chest, each step with its honest chance on screen) ->
   the lid opens, the WEAPON rises -> the GRADE F..S as POWER -> the hero pose with EQUIP NOW / COLLECT (waits for the player).
   A fixed-step simulation (60 Hz) driven by a script of events and tweens, so seek(ms) is exact and filming is repeatable.
   window.REVEAL = { ready, play(opts), seek(ms), t(), dur(), state(), marks(), plan(), skip() }
     opts = { type: 0..5 | id, rarity: 0..6, grade: 0..6 | 'F'..'S', event: 'none' | 'thunder', strikes, variant: 'auto' | 'tap', flood: true | false, seed, weapon } */
(function () {
  'use strict';
  var F = window.FX4, M = window.MODEL4, ST = window.STAGE4, U = window.UI4, C4 = window.CHEST4, R = Math.round, clamp = F.clamp, lerp = F.lerp;
  var STEP = 1000 / 60, CHX = ST.CHX, GY = ST.GY;
  var V, S, Q, PLAN, OPTS, DUR = 0, MARKS = {}, HOLDS = [], playing = false, last = 0, acc = 0, seeking = false, rnd;
  var LV = [0, 0.55, 0.74, 0.88, 0.96, 0.3, 1], RAYA = [0, 0, 0, 0.55, 0.85, 0, 0], RAYB = [0, 0, 0.7, 0.6, 0.85, 0, 0], POOL = [0.25, 0.5, 0.7, 0.8, 1, 1, 0.8], AURA = [0, 1, 1, 2, 3, 3, 3], GLOW = [0.3, 0.5, 0.6, 0.8, 1, 1, 0.8], LIFT = [0, 0, 0, 14, 18, 22, 60];

  /* ------------------------------------------------ the sequencer */
  function Seq() { this.ev = []; this.tw = []; this.gates = []; this.p = 0; }
  Seq.prototype.at = function (t, fn) { this.ev.push({ t: t, fn: fn, i: this.ev.length }); };
  Seq.prototype.tween = function (t0, dur, fn) { this.tw.push({ t0: t0, t1: t0 + Math.max(1, dur), fn: fn, done: false }); };
  Seq.prototype.to = function (obj, key, val, t0, dur, ease) { var from; this.tween(t0, dur, function (u) { if (from === undefined) from = obj[key]; obj[key] = lerp(from, val, (ease || F.eo)(u)); }); };
  Seq.prototype.seal = function () { this.ev.sort(function (a, b) { return a.t - b.t || a.i - b.i; }); this.tw.sort(function (a, b) { return a.t0 - b.t0; }); };
  /* one step, in the order a film needs: tweens that END in this step land first, then the events (cuts, set-ups), then the tweens still running. So an event at the
     moment a tween ends is never overwritten by that tween's last call, and a tween that starts on an event sees what the event set up. */
  Seq.prototype.run = function (t0, t1) { var ev = this.ev, tw = this.tw, i, w; for (i = 0; i < tw.length; i++) { w = tw[i]; if (w.t0 >= t1) break; if (!w.done && w.t1 <= t1) { w.fn(1); w.done = true; } }
    while (this.p < ev.length && ev[this.p].t < t1) { ev[this.p].fn(); this.p++; }
    for (i = 0; i < tw.length; i++) { w = tw[i]; if (w.done) continue; if (w.t0 >= t1) break; w.fn((t1 - w.t0) / (w.t1 - w.t0)); } };

  /* ------------------------------------------------ small actions (all deterministic through rnd) */
  function burst(x, y, n, cols, sp, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = rnd() * Math.PI * 2, v = sp * (0.35 + rnd() * 0.75); S.parts.add({ k: o.k || 'sq', x: x + Math.cos(a) * (o.r0 || 4), y: y + Math.sin(a) * (o.r0 || 4) * 0.7, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - (o.up || 0), g: o.g === undefined ? 160 : o.g, drag: o.drag || 0.94, life: (o.life || 520) * (0.6 + rnd() * 0.7), col: cols[i % cols.length], s: o.s || (rnd() < 0.3 ? 3 : 2), layer: o.layer === undefined ? 1 : o.layer, core: '#FFFFFF' }); } }
  function coins(x, y, n, pow) { for (var i = 0; i < n; i++) S.parts.add({ k: 'coin', x: x + (rnd() - 0.5) * 30, y: y, vx: (rnd() - 0.5) * 2 * (90 + pow * 0.25), vy: -(pow * (0.55 + rnd() * 0.6)), g: 620, life: 1500 + rnd() * 900, ph: rnd() * 4, floor: GY + 2 + rnd() * 16, layer: rnd() < 0.5 ? 1 : 0 }); }
  function ring(x, y, r0, r1, w, col, life, flat, top) { S.ringFx.push({ x: x, y: y, r0: r0, r1: r1, w: w, col: col, life: life, age: 0, flat: !!flat, top: !!top }); }
  function shake(t, amt, dur) { Q.tween(t, dur, function (u) { S.shake = amt * (1 - u) * (1 - u); }); }
  function squash(t, amt, dur) { var c = S.chest; Q.tween(t, dur, function (u) { var k = Math.cos(u * Math.PI * 3.2) * Math.exp(-u * 4.6) * (1 - u * u * u); c.sx = 1 + amt * k; c.sy = 1 - amt * k; if (u >= 1) { c.sx = 1; c.sy = 1; } }); }
  function camTo(t, dur, x, y, z, ease) { if (x !== null) Q.to(S.cam, 'x', x, t, dur, ease || F.eio); if (y !== null) Q.to(S.cam, 'y', y, t, dur, ease || F.eio); if (z !== null) Q.to(S.cam, 'z', z, t, dur, ease || F.eio); }
  function heartXY() { var c = S.chest; return [c.x, c.y - c.lift - C4.heartY]; }
  function actor(a, anim, t) { a.anim = anim; a.t0 = t; }
  function hop(a, t, h, dur) { Q.tween(t, dur || 320, function (u) { a.hop = h * Math.sin(u * Math.PI); if (u >= 1) a.hop = 0; }); }
  function chip(t, text, sub, then) { var c = S.chest, p = ST.toScreen(S, c.x, c.y - c.lift - 36); S.ui.chips.push({ t0: t, text: text, sub: sub, x: p[0], y: p[1], tx: U.luckAt(S)[0], ty: U.luckAt(S)[1], /* VERTICAL */ hang: 190, fly: 220 }); if (then) Q.at(t + 410, then); }
  function luckSet(v, amt) { var lk = S.ui.luck; lk.v = v; lk.t0 = S.t; lk.amt = amt || 0.3; }
  function luckPop(amt) { var lk = S.ui.luck; lk.t0 = S.t; lk.amt = amt; }
  /* where the luck counter sits, in world space (the clover stream starts there) */
  function luckWorld() { var r = ST.camRect(S), la = U.luckAt(S); return [r.x + la[0] / r.z, r.y + la[1] / r.z]; } /* VERTICAL */
  /* his count: "12345, then a jump": a few +1 ticks, then the slam on the real value */
  function luckCount(t, from, to, amt) { var n = to / from > 1.5 ? 3 : 0, i; for (i = 1; i <= n; i++) (function (k) { Q.at(t + (k - 1) * 55, function () { luckSet(from * Math.pow(to / from, k / 4), 0.12); }); })(i); BEAT('luck', to, t + n * 55 + 30); Q.at(t + n * 55 + 30, function () { luckSet(to, amt || (0.5 + Math.min(0.4, Math.log10(Math.max(1, to)) * 0.07))); var p = heartXY(); burst(p[0], p[1] - 30, 10, ['#5CE06A', '#D8FFDC'], 120, { k: 'plus', g: 60, life: 420 }); }); return n * 55 + 30; }
  /* VERTICAL: the beat log (films/times.json) and THE BREATHING CUT (?breathe): extra ms of calm after a new rarity has landed, before the next beat */
  /* the rule (owner 209 "think a bit about timings", the loop's A/B): after a new rarity lands (word settled, LUCK landed) at least 500 ms of calm before
     the next beat; the CALAMITY + x26,021,529 peak at least 900 ms; and, my call, the same 500 ms for each value of the KRAKEN'S LUCK ladder (x1.15 ... x36,366,
     0.17 s a value in the fast cut: the fastest numbers in the film). Measured on the fast cut (tools/beats.js): only COMMON (190 ms) and the peak (755 ms)
     were under; UNCOMMON .. EPIC have 770 ms, LEGENDARY+ over 1 s. All extras come AFTER the resolve they follow, so no picture before a resolve changes. */
  var BR = null, BREATHE = { rung: [310, 0, 0, 0, 0, 0, 0], peak: 150, kstep: 500 };
  function BEAT(k, v, t) { MARKS.beats.push([k, v, Math.round(t)]); }
  function tagFor(v) { return v >= 30000 ? ['INSANE LUCK!', ['#FFFFFF', '#FF7AA0']] : v >= 1000 ? ['AMAZING LUCK!', ['#FFFFFF', '#FFE08A']] : v >= 150 ? ['NICE LUCK!', ['#FFFFFF', '#7CF0E0']] : null; }
  function panels(t, r, dur, marks) { var who = ['cap'].concat(ST.crewIds || []).slice(0, 3), pos = [[204, 430, -1], [1090, 350, 1], [1070, 548, 1]]; who.forEach(function (w, i) { S.ui.panels.push({ who: w, t0: t + i * 170, dur: dur, x: pos[i][0], y: pos[i][1], side: pos[i][2], r: r, mark: (marks || ['!!', '!?', '!!!'])[i] }); }); }
  function lightning(t, x0, big) { Q.at(t, function () { var c = S.chest, tx = c.x, ty = c.y - c.lift - 62, pts = F.boltPts(x0, 40, tx, ty, R(t), 16), forks = []; for (var i = 2; i < pts.length - 2; i += 2) forks.push(F.boltPts(pts[i][0], pts[i][1], pts[i][0] + (rnd() - 0.5) * 90, pts[i][1] + 30 + rnd() * 40, R(t) + i, 7)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 340, w: big ? 5 : 4 }); c.beam = 0.8; c.beamW = 0.5;
      S.tint.c = '#BFE0FF'; burst(tx, ty + 10, 26, ['#FFFFFF', '#BFE0FF', '#5CA8FF'], 210, { life: 460, g: 240 }); ring(tx, ty + 20, 10, 80, 4, '#BFE0FF', 300); c.sil = 1; });
    Q.tween(t, 300, function (u) { S.tint.a = 0.2 * (1 - u); if (u >= 1) S.tint.a = 0; }); Q.at(t + 100, function () { S.chest.sil = 0; }); Q.to(S.chest, 'beam', 0, t + 60, 300, F.ei); Q.tween(t, 420, function (u) { S.chest.jit = 3 * (1 - u); }); shake(t, 6, 380); }

  /* ------------------------------------------------ the script */
  function build() { var P = PLAN, c = S.chest, ui = S.ui, T = 0, i, tap = OPTS.variant === 'tap', flood = OPTS.flood !== false, ids = ST.crewIds || [];
    Q = new Seq(); MARKS = { rung: {}, type: {}, grade: {}, resolve: {}, gresolve: {}, beats: [] }; HOLDS = []; BR = OPTS.breathe ? BREATHE : null; MARKS.breathe = !!BR;
    S.cam.x = 400; /* VERTICAL: the kill is framed on the blow (the phone sees 180 world px, not 640) */
    ui.chips = []; ui.panels = []; ui.skip = true; ui.clean = !!OPTS.clean; ui.luck = { on: false, v: P.bonus, big: 1, t0: -9999, y: 350 }; ui.ladder = { a: 0, idx: 0, t0: -9999, next: false }; ui.pips = { a: 0, r: 0, next: -1, t0: -9999 }; ui.tap = false; ui.hide = false; ui.grade = { a: 0, idx: 0, fill: 0, power: P.powerF, t0: -9999, pt0: -9999 };
    S.crew = ids.slice(0, 2).map(function (id, k) { return { id: id, x: 168 - k * 42, y: GY + 2, anim: 'idle', t0: -k * 300, flip: false, vis: true, hop: 0 }; });
    S.cap.h = null; actor(S.cap, 'idle', 0);
    ST.warmWeapon(P.weapon, [P.rarity === 6 ? 84 : 64], [45]); ST.warmWeapon(P.weapon, [60], [355.5, 62]);
    function crewDo(t, anim, h) { S.crew.forEach(function (a, k) { Q.at(t + k * 90, function () { actor(a, anim, t + k * 90); }); if (h) hop(a, t + k * 90, h, 340); }); }

    /* ---- 1. THE KILL: one moment of about two seconds (owner 189; the panel: the hit, gold flying, BOSS DEFEATED, then the chest arrives in motion; one banner, no waiting) ---- */
    var KH = 400, KF = KH + 130, TA = KH + 900; MARKS.kill = KH;
    Q.at(0, function () { S.boss.vis = true; actor(S.cap, 'dash', 0); }); Q.tween(0, 300, function (u) { S.cap.x = lerp(214, 396, F.ei(u)); }); Q.at(280, function () { actor(S.cap, 'downslash', 280); });
    Q.at(KH, function () { S.boss.sil = 1; S.freeze = true; S.lines = 0.8; S.linesCol = '#FFFFFF'; ring(440, GY - 52, 12, 110, 6, '#FFFFFF', 300); burst(440, GY - 52, 26, ['#FFFFFF', '#FFF6B0', '#FFD23C'], 240, { life: 420, g: 120 }); });
    shake(KH, 9, 420); Q.to(S, 'lines', 0, KF, 260);
    Q.at(KF, function () { S.boss.sil = 0; S.freeze = false; coins(452, GY - 50, 34, 420); });
    Q.tween(KF, 480, function (u) { S.boss.fall = u; S.boss.kx = 30 * F.eo(u); });
    Q.at(KF + 480, function () { S.boss.on = 1; S.boss.x = 482; coins(482, GY - 24, 26, 360); burst(482, GY - 20, 24, ['#857A92', '#5A5068', '#C9A87C'], 170, { life: 700, g: 40, s: 3 }); }); shake(KF + 480, 5, 300);
    Q.tween(KF + 480, 1000, function (u) { S.boss.puff = u; if (u > 0.18) S.boss.vis = false; if (u >= 1) S.boss.puff = 0; });
    Q.at(KF + 200, function () { actor(S.cap, 'jump', KF + 200); }); Q.tween(KF + 200, 520, function (u) { S.cap.x = lerp(396, 214, F.eio(u)); S.cap.hop = Math.sin(u * Math.PI) * 18; if (u >= 1) S.cap.hop = 0; }); Q.at(KF + 740, function () { actor(S.cap, 'idle', KF + 740); });
    ui.banner = { text: 'BOSS DEFEATED', t0: KF - 20, dur: P.type === 5 ? 1250 : 1350, y: 150, size: 112 };
    function bonusTag(t) { if (P.stage > 0) Q.at(t, function () { ui.luck.tag = 'STAGE ' + P.stage + '  >  LUCK x' + F.fmtL(P.bonus); ui.luck.tagT0 = t; ui.luck.tagFill = ['#FFFFFF', '#C8FF9A']; }); }
    if (P.type < 5) {
      Q.at(TA, function () { c.on = true; c.type = 'regular'; c.rar = 0; c.glow = 0; });
      Q.tween(TA, 560, function (u) { c.x = lerp(482, CHX, u); c.y = lerp(GY - 20, GY, u) - Math.sin(u * Math.PI) * 150; c.sy = 1 + 0.12 * Math.sin(u * Math.PI); c.sx = 1 - 0.08 * Math.sin(u * Math.PI); if (u >= 1) { c.x = CHX; c.y = GY; } });
      T = TA + 560; var TL = T;
      Q.at(TL, function () { ring(CHX, GY + 2, 24, 120, 5, '#E8D8B8', 380, true); burst(CHX, GY, 18, ['#E8D8B8', '#C9A87C', '#8C6B4A'], 150, { life: 520, g: 120, up: 40, s: 3 }); actor(S.cap, 'jump', TL); c.glow = 0.3; S.pool = 0.25; });
      squash(TL, 0.3, 520); shake(TL, 5, 340); hop(S.cap, TL, 10, 300); crewDo(TL + 60, 'idle', 7); camTo(TL, 240, 320, 226, 3, F.eo); /* VERTICAL: y 176 -> 226 */ Q.at(TL + 400, function () { actor(S.cap, 'idle', TL + 400); });
      /* the counter arrives with the player's own starting luck (owner 191: "stage 15 --> 1.15x luck"), then the chest multiplies it */
      Q.to(ui.ladder, 'a', 1, TL + 60, 220); Q.at(TL + 60, function () { ui.ladder.idx = -1; ui.ladder.t0 = TL + 60; ui.luck.on = true; luckSet(P.bonus, 0.4); }); bonusTag(TL + 120);
      var T0 = TL + (P.stage > 0 ? 620 : 240);
      Q.at(T0, function () { ui.luck.tag = null; ui.ladder.idx = 0; ui.ladder.t0 = T0; ui.tplate = { on: true, idx: 0, x: 640, y: 446, t0: T0, size: 56 }; chip(T0 + 20, 'x' + F.fmtM(P.chestMul[0]), null); burst(CHX, GY - 40, 8, ['#FFFFFF', '#FFF6B0'], 90, { k: 'plus', g: -20, life: 520 }); }); squash(T0, -0.12, 300);
      luckCount(T0 + 430, P.bonus, P.typeLuck[0], 0.4);
      MARKS.type[0] = T0 + 700; T = T0 + (P.type === 0 ? 1000 : 620);
      /* ---- 2. the TYPE climbs the ladder; LUCK climbs with it. With THUNDERSTRUCK the storm lifts the chest its last stage (owner 190: "it goes to the next stage of a chest, the luck meter just goes up along with it") ---- */
      for (i = 1; i <= P.type; i++) (function (k) { var lastK = k === P.type, thunder = lastK && P.strikes > 0, pre = thunder ? 1150 : lastK ? 420 : 220, TT = M.TYPES[k], prevLuck = P.typeLuck[k - 1], t0 = T, ts;
        Q.at(t0, function () { ui.ladder.next = true; }); Q.tween(t0, pre, function (u) { c.sy = 1 - 0.1 * F.ei(u); c.sx = 1 + 0.07 * F.ei(u); c.jit = 1.5 * u; });
        if (thunder) { ts = t0 + pre; Q.to(S, 'night', 0.8, t0, 300); Q.at(t0, function () { ui.tplate.on = false; ui.title = { text: 'THUNDERSTRUCK', t0: t0 + 60, dur: pre + 1500, y: 232, size: 64, fill: ['#FFFFFF', '#7CC8FF', '#FFFFFF'], ink: '#0A1E4A' }; actor(S.cap, 'jump', t0); });
          [[200, 90, 60], [520, 540, 90], [820, 250, 130]].forEach(function (q, j) { Q.at(t0 + q[0], function () { var pts = F.boltPts(q[1], 0, q[1] + (rnd() - 0.5) * 50, q[2] + 40, R(t0) + j * 31, 9); S.bolts.push({ pts: pts, forks: [], age: 0, life: 200, w: 1 + (j > 1 ? 1 : 0), col: '#5CA8FF' }); S.tint.c = '#BFE0FF'; }); Q.tween(t0 + q[0], 220, function (u) { S.tint.a = (0.06 + j * 0.03) * (1 - u); }); });
          (MARKS.strike = MARKS.strike || []).push(ts); lightning(ts, CHX - 180, true); Q.at(ts, function () { c.type = TT.id; c.struck = 1; }); crewDo(ts, 'hit', 4); Q.to(S, 'night', 0.35, ts + 900, 400); }
        else if (k === 4) { Q.to(S.wave, 'u', 1, t0 + pre - 380, 1100, function (u) { return u; }); S.wave.u = -1; Q.at(t0 + pre - 380, function () { S.wave.u = 0; }); ts = t0 + pre + 150; Q.at(ts, function () { c.type = TT.id; }); Q.at(t0 + pre + 730, function () { S.wave.u = -1; });
          Q.tween(ts, 900, function (u) { if (rnd() < 0.5) S.parts.add({ k: 'drop', x: c.x + (rnd() - 0.5) * 80, y: c.y - 20 - rnd() * 50, vx: 0, vy: 40, g: 500, life: 500, col: '#7CF0E0', layer: 1 }); }); }
        else { ts = t0 + pre + 220; Q.at(t0 + pre, function () { c.type2 = TT.id; c.wipe = 0; }); Q.to(c, 'wipe', 1, t0 + pre, 220, function (u) { return u; }); Q.at(ts, function () { c.type = TT.id; c.type2 = null; c.wipe = 0; });
          Q.tween(t0 + pre, 220, function (u) { var wy = c.y - 100 * u; for (var q = 0; q < 2; q++) S.parts.add({ k: 'plus', x: c.x + (rnd() - 0.5) * 92, y: wy, vx: (rnd() - 0.5) * 60, vy: -30, g: 0, life: 340, col: TT.c, s: 2, layer: 1, core: '#FFFFFF' }); }); }
        Q.at(ts, function () { c.jit = 0; ring(c.x, c.y - 30, 30, 130, 5, TT.c, 380); burst(c.x, c.y - 34, 18 + k * 4, [TT.c, '#FFFFFF', '#FFF6B0'], 170, { life: 560 }); ui.ladder.idx = k; ui.ladder.t0 = ts; ui.ladder.next = false; ui.tplate = { on: true, idx: k, x: 640, y: 446, t0: ts, size: 56 }; actor(S.cap, 'jump', ts); c.glow = 0.3 + k * 0.08; });
        squash(ts, -0.24, 520); shake(ts, 2.5 + k * 0.8, 300); hop(S.cap, ts, 6 + k * 2, 300); crewDo(ts + 80, 'idle', 5 + k);
        Q.at(ts + 30, function () { chip(ts + 30, 'x' + F.fmtM(P.chestMul[k] / P.chestMul[k - 1]), null); }); luckCount(ts + 440, prevLuck, P.typeLuck[k]);
        MARKS.type[k] = ts + 800; T = ts + (lastK ? (tagFor(P.luck0) ? 1750 : 980) : 740); })(i);
      var TTAG = T - 820, tg0 = tagFor(P.luck0); if (tg0) Q.at(TTAG, function () { ui.tplate.on = false; ui.luck.tag = tg0[0]; ui.luck.tagT0 = TTAG; ui.luck.tagFill = tg0[1]; });
    } else T = kraken(KF);

    /* ---- 4. THE CLIMB: each tier opens a NEW KIND of effect and keeps the ones below ----
       COMMON the object, UNCOMMON colour + glow, RARE light leaves the chest (rays, a wave on the deck), EPIC gravity + the camera (it floats, punch-in, orbiters),
       LEGENDARY the whole frame + the people (gold sky, the coin geyser, coin rain, cut-in panels), MYTHICAL nature (impact frame, the blood moon rises, the sea, red lightning, the camera pulls BACK),
       CALAMITY the screen itself (the bars slam shut to BLACK, a heartbeat, the black cracks and breaks like glass). No odds line (owner 182): the cause on screen is the LUCK feeding the chest. */
    var tc = T; Q.to(ui.ladder, 'a', 0, tc, 220, F.ei); Q.at(tc, function () { if (ui.tplate) ui.tplate.on = false; ui.luck.tag = null; ui.luck.type = P.type; ui.luck.ev = P.strikes ? 'THUNDERSTRUCK' : null; });
    Q.to(ui.luck, 'big', 0, tc + 60, 320, F.eio); camTo(tc, 460, 320, 220, 4); Q.to(ui.pips, 'a', 1, tc + 260, 240);
    Q.at(tc + 420, function () { ui.word = { on: true, r: 0, t0: tc + 420, dur: 99999, y: 132 }; ui.pips.r = 0; ui.pips.t0 = tc + 420; }); BEAT('word', 0, tc + 420); MARKS.rung[0] = tc + 800; T = tc + 800 + (BR ? BR.rung[0] : 0);
    var camZ = 4, camY = 220, lastCertain = -1; P.steps.forEach(function (st, si) { if (st.certain && st.up) lastCertain = si; });
    var stream = Math.min(0.8, 0.13 * Math.log10(Math.max(1, P.luck0)) + 0.12);
    P.steps.forEach(function (st, si) { var tier = st.to, certain = st.certain, toCal = tier === 6, quick = certain && si !== lastCertain, chargeDur = certain ? Math.max(220, 340 - si * 40) : (toCal ? 2000 : 600 + 60 * tier), wordHold = quick ? 960 : tier === 5 ? 1900 : tier === 4 ? 1750 : 700 + 50 * tier, prevLuck = si > 0 ? P.steps[si - 1].luck : P.luck0, show4 = tier === 4 && !quick, t0 = T, TD = t0 + chargeDur, rc = M.RAR[tier], cur = M.RAR[st.from], z0 = camZ;
      Q.at(t0, function () { ui.pips.next = tier; }); /* VERTICAL: the old word stays up through the charge */ BEAT('charge', tier, t0);
      /* CHARGE: the luck pours from the counter into the lock, light is drawn in, the chest crouches and trembles */
      function chargeFx(u) { var p = heartXY(), n = (0.22 + 0.6 * u) * (certain ? 1.6 : 1), a, rr;
        if (rnd() < n) { a = rnd() * Math.PI * 2; rr = 70 + rnd() * 70; S.parts.add({ k: 'mote', x0: p[0] + Math.cos(a) * rr, y0: p[1] + Math.sin(a) * rr * 0.75, tx: p[0], ty: p[1], x: -99, y: -99, life: 300 + rnd() * 260, ph: rnd() * 6, wob: 5, col: rnd() < 0.5 ? cur.hi : cur.c, col2: '#FFFFFF', s: rnd() < 0.3 ? 3 : 2, layer: 1 }); }
        if (rnd() < stream * (0.5 + u)) { var lw = luckWorld(); S.parts.add({ k: 'mote', x0: lw[0] + (rnd() - 0.5) * 24, y0: lw[1] + (rnd() - 0.5) * 8, tx: p[0], ty: p[1], x: -99, y: -99, life: 380 + rnd() * 200, ph: rnd() * 6, wob: 7, col: rnd() < 0.3 ? '#D8FFDC' : '#5CE06A', col2: '#D8FFDC', s: rnd() < 0.4 ? 3 : 2, layer: 1 }); }
        c.jit = (0.7 + tier * 0.28) * u * u; c.sy = 1 - 0.085 * F.ei(u); c.sx = 1 + 0.06 * F.ei(u); c.glow = lerp(GLOW[st.from], Math.min(1.2, GLOW[st.from] + 0.5), u); c.gap = (u > 0.62 && (Math.floor(S.amb / 66) % 2)) ? 1 : 0; ui.luck.hot = stream > 0 ? 0.3 + u : 0; if (!certain) S.vig = F.eio(u); }
      Q.tween(t0, chargeDur, function (u) { chargeFx(u); });
      if (tap && !certain) Q.gates.push({ t: TD, auto: 3000, fx: function () { chargeFx(1); ui.tap = true; }, done: function () { ui.tap = false; } });
      Q.at(TD, function () { ui.luck.hot = tier >= 5 && st.up ? 0.5 : 0; }); if (!certain) MARKS.resolve[tier] = TD;
      if (toCal) { /* the 2 s before CALAMITY resolves are the same whatever the outcome: the heart of the chest beats faster and faster, and the captain's face */
        [250, 760, 1180, 1500, 1740, 1900].forEach(function (dt, k) { Q.at(t0 + dt, function () { var p = heartXY(); ring(p[0], p[1], 6, 50 + k * 8, 2, '#FFD0DC', 300); luckPop(0.14 + k * 0.03); c.sil = 1; }); Q.at(t0 + dt + 50, function () { c.sil = 0; }); shake(t0 + dt, 1.5 + k * 0.6, 160); });
        Q.at(t0 + 860, function () { S.face = 1; S.faceFr = 3; S.faceK = 4; S.faceCol = ['#22030C', '#0A0206', '#FF2E63', '#FFD0DC']; }); Q.at(t0 + 1180, function () { S.face = 0; S.faceFr = 1; S.faceK = 5; S.faceCol = null; }); }
      if (toCal && st.up) { T = calamity(TD, st, prevLuck); return; }
      if (!st.up) { T = TD; return; }
      var hs = show4 ? 400 : certain ? 50 : tier === 5 ? 200 : 90 + 12 * tier, TB = TD + hs;
      Q.at(TD, function () { c.sil = 1; c.jit = 0; c.gap = 0; S.freeze = true; if (tier === 5) { S.mono.a = 1; S.mono.c = '#D01848'; S.lines = 0.9; S.linesCol = '#0A0206'; } if (show4) { S.face = 1; S.vig = 0; } });
      if (tier === 5) HOLDS.push({ t0: TD, t1: TB, name: 'MYTHICAL: the impact frame (the picture freezes in two tones of crimson)' });
      if (!certain) Q.to(S, 'vig', 0, TB, 140, F.eo);
      Q.at(TB, function () { var p = heartXY(), fl = S.flood; c.sil = 0; S.freeze = false; S.mono.a = 0; S.face = 0; c.rar = tier; if (st.mul <= 1.0001) luckPop(0.2); else if (tier < 5) chip(TB + 20, 'x' + F.fmtM(st.mul), null);
        if (flood) { fl.prev = fl.r; fl.prevLv = fl.lv; fl.r = tier; fl.lv = LV[tier]; fl.wipe = 0; S.rays.a = RAYA[tier]; S.rays.b = RAYB[tier]; }
        S.pool = POOL[tier]; c.aura = AURA[tier]; c.glow = GLOW[tier]; c.gap = 6; c.beam = tier >= 2 ? 1 : 0.6; c.beamW = 0.7 + tier * 0.12; c.bob = tier >= 3 ? 2 : 0;
        burst(p[0], p[1] - 10, 26 + tier * 10, [rc.c, rc.hi, rc.f[2], '#FFFFFF'], 150 + tier * 26, { life: 520 + tier * 40 }); burst(p[0], p[1] - 16, 6 + tier * 2, [rc.hi], 110, { k: 'plus', g: 30, life: 560 });
        ring(p[0], p[1] - 14, 20, 150 + tier * 12, 5, rc.hi, 420);
        if (tier >= 2) ring(c.x, c.y + 2, 30, 230, 4, rc.c, 620, true);                                        // RARE: the light leaves the chest and runs over the deck
        if (tier >= 3) { ring(p[0], p[1] - 14, 10, 110, 3, rc.c, 520); S.orb = tier; c.arc = tier >= 5 ? 2 : 1; c.arcCol = tier >= 5 ? '#FF8AA8' : tier === 4 ? '#FFF6B0' : '#D0A0FF'; }
        ui.pips.r = tier; ui.pips.t0 = TB; ui.pips.next = -1; actor(S.cap, tier >= 4 ? 'victory' : 'jump', TB);
        if (tier === 4) { S.linesCol = rc.hi; }
        if (tier === 5) { S.linesCol = rc.hi; S.night = 1; S.moon = 1; S.moonRed = 1; S.moonBig = 1; S.moonUp = 0; c.beam = 0; S.bsun = 1; S.sun = 0; S.letter = 1; S.pool = 0; } if (show4) { S.sun = 0.04; } });
      if (st.mul > 1.0001 && tier < 5) luckCount(TB + 430, prevLuck, st.luck);
      if (flood) Q.to(S.flood, 'wipe', 1, TB, tier >= 4 ? 520 : 400, F.eo);
      squash(TB, -0.22 - tier * 0.02, 560); shake(TB, 2 + tier * 1.3, 340 + tier * 30); hop(S.cap, TB, 6 + tier * 2, 320);
      if (tier !== 5) crewDo(TB + 70, tier >= 4 ? 'victory' : 'idle', 5 + tier * 2);
      if (tier !== 4) { Q.tween(TB, 340, function (u) { c.gap = u < 0.3 ? 6 : u < 0.6 ? 3 : u < 0.85 ? 1 : 0; }); Q.to(c, 'beam', 0, TB + 120, 520, F.ei); }
      var base = LIFT[tier]; Q.tween(TB, 520, function (u) { var from = LIFT[st.from]; c.lift = lerp(from, base, F.eb(u, 1.6)) + Math.sin(Math.min(1, u * 1.5) * Math.PI) * (5 + tier * 1.5); if (u >= 1) c.lift = base; });
      if (tier === 3) { camZ = 5; camY = 214; camTo(TB, 200, 320, camY, 5, F.eo); Q.tween(TB, 520, function (u) { S.lines = 0.55 * (1 - u); }); Q.at(TB, function () { S.linesCol = rc.hi; }); }
      if (tier === 4) { camZ = 5; camY = 214 - (LIFT[4] - 14); camTo(TB, 300, 320, camY, 5, F.eo); var z4 = camZ; /* a local copy: the MYTHICAL step, if it comes, changes camZ at build time, and the picture before a resolve must not know what follows (honesty.js caught this) */ Q.tween(TB, 420, function (u) { S.cam.z = z4 + 0.5 * Math.sin(u * Math.PI) * (1 - u); if (u >= 1) S.cam.z = z4; }); Q.tween(TB, 640, function (u) { S.lines = 0.6 * (1 - u); });
        /* LEGENDARY: the lid cannot hold it: a geyser of coins, then gold rains over the whole deck for as long as the chest stays gold */
        Q.to(S, 'letter', 1, TB, 320); var gey = quick ? 520 : 1250;
        /* the showcase (after army/a08): the reaction first (the face, TD..TB), then its speed lines become the rays of a full-frame sunburst; it retracts onto the golden deck */
        if (show4) { Q.to(S, 'sun', 1, TB, 300, F.eo); Q.to(S, 'sun', 0, TB + 1650, 320, F.ei); HOLDS.push({ t0: TD, t1: TB, name: 'LEGENDARY: the face (a full-screen cut-in, 0.4 s)' }); }
        Q.tween(TB, gey, function (u) { c.gap = 4 + (Math.floor(S.amb / 50) % 2) * 3; c.beam = 1; if (u >= 1) { c.gap = 0; c.beam = 0.4; } var p = heartXY(); for (var q = 0; q < 2; q++) S.parts.add({ k: 'coin', x: p[0] + (rnd() - 0.5) * 40, y: p[1] - 16, vx: (rnd() - 0.5) * 330, vy: -(300 + rnd() * 330), g: 640, life: 1700 + rnd() * 700, ph: rnd() * 4, floor: GY + 2 + rnd() * 18, layer: rnd() < 0.5 ? 1 : 0 }); });
        Q.tween(TB + 500, 99999999, function () { if (S.chest.rar === 4 && !S.chest.open && rnd() < 0.2) S.parts.add({ k: 'coin', x: CHX + (rnd() - 0.5) * 300, y: c.y - c.lift - 150 - rnd() * 20, vx: (rnd() - 0.5) * 20, vy: 60 + rnd() * 60, g: 300, life: 1600, ph: rnd() * 4, floor: GY + 2 + rnd() * 18, layer: rnd() < 0.4 ? -1 : 1 }); });
        if (!quick) panels(TB + 1750, 4, 1000); }
      if (tier === 5) { /* MYTHICAL: nature answers. The blood moon climbs behind the chest, the sea stands up, red lightning walks onto the chest; the camera pulls BACK to show how big it is */
        /* the showcase (after army/b03): for 2.2 s the black sun, the world in black on crimson, the chest the only thing in colour; the LUCK slams big under it; then the blood-moon night it leaves behind */
        var TM = TB + 2200; Q.at(TM, function () { S.bsun = 0; S.pool = POOL[5]; var p = heartXY(); burst(p[0], p[1], 40, ['#FF2E63', '#FFD0DC', '#FFFFFF'], 260, { life: 700 }); ring(p[0], p[1], 60, 320, 5, '#FFD0DC', 520); }); shake(TM, 6, 360);
        Q.to(S, 'moonUp', 1, TM, 900, F.eo); Q.to(S.sea, 'rise', 1, TM + 100, 900);
        camZ = 4; camY = 206; Q.at(TB, function () { S.cam.z = 3; S.cam.x = 320; S.cam.y = 240; }); Q.at(TM, function () { S.cam.z = 4; S.cam.y = camY; }); Q.tween(TB, 700, function (u) { S.lines = 0.7 * (1 - u); });
        Q.at(TB + 200, function () { ui.luck.big = 1; ui.luck.y = 618; }); Q.at(TB + 330, function () { chip(TB + 330, 'x' + F.fmtM(st.mul), null); }); luckCount(TB + 740, prevLuck, st.luck, 0.9); shake(TB + 900, 6, 380); Q.to(ui.luck, 'big', 0, TM - 150, 280, F.eio);
        S.crew.forEach(function (a, k) { Q.at(TB + 60 + k * 90, function () { actor(a, 'hit', TB + 60 + k * 90); }); }); Q.tween(TB + 60, 420, function (u) { S.crew.forEach(function (a, k) { a.x = lerp(168 - k * 42, 156 - k * 42, F.eo(u)); }); });
        [520, 860, 1120].forEach(function (dt, bk) { var tt = TB + dt; Q.at(tt, function () { var tx = c.x + (bk - 1) * 14, ty = c.y - c.lift - 62, x0 = CHX + (bk - 1) * 150, pts = F.boltPts(x0, 20, tx, ty, R(tt), 18), forks = []; for (var q = 3; q < pts.length - 2; q += 3) forks.push(F.boltPts(pts[q][0], pts[q][1], pts[q][0] + (rnd() - 0.5) * 80, pts[q][1] + 26 + rnd() * 30, R(tt) + q, 7)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 280, w: bk === 2 ? 4 : 3, col: '#FF2E63' }); burst(tx, ty + 8, 22, ['#FFFFFF', '#FFD0DC', '#FF2E63'], 220, { life: 480, g: 240 }); ring(tx, ty + 14, 8, 70, 4, '#FFD0DC', 300); c.sil = 1; luckPop(0.3); });
          Q.at(tt + 80, function () { c.sil = 0; }); Q.tween(tt, 380, function (u) { c.jit = 3 * (1 - u); }); shake(tt, 5 + bk, 360); });
        Q.tween(TB, 99999999, function () { if (S.chest.rar === 5 && rnd() < 0.34) S.parts.add({ k: 'sq', x: CHX + (rnd() - 0.5) * 300, y: GY + 10 - rnd() * 60, vx: (rnd() - 0.5) * 16, vy: -40 - rnd() * 60, g: -20, life: 900 + rnd() * 800, col: rnd() < 0.5 ? '#FF2E63' : '#FFD0DC', s: rnd() < 0.3 ? 2 : 1, layer: rnd() < 0.5 ? -1 : 1 }); });
        panels(TM + 150, 5, 1000, ['!!!', '!?!', '...']); }
      Q.at(TB + 150, function () { ui.word = { on: true, r: tier, t0: TB + 150, dur: 99999, y: 132 }; }); BEAT('word', tier, TB + 150); if (tier < 4) Q.at(TB + 420, function () { actor(S.cap, 'idle', TB + 420); });
      MARKS.rung[tier] = TB + 150 + Math.min(tier === 5 ? 1500 : 700, wordHold * 0.6); T = TB + 150 + wordHold + (certain ? 0 : 160) + (tier === 5 ? 1300 : show4 ? 1000 : 0) + (BR ? BR.rung[tier] : 0); });

    /* ---- 5. the lid opens: THE WEAPON ---- */
    var TD = T, rr = P.rarity, rcw = M.RAR[rr], wlen = 60, tlen = 60; MARKS.open = TD + 240;
    Q.to(ui.pips, 'a', 0, TD, 220, F.ei); /* VERTICAL: the strip gives the top third to the weapon's name */ Q.at(TD, function () { var p = heartXY(); c.jit = 0; ui.luck.hot = 0; ui.pips.next = -1; ring(p[0], p[1], 6, 30, 3, rcw.hi, 260); }); /* VERTICAL: the word stays over the lid and the weapon; it leaves when the temper starts */
    Q.tween(TD, 240, function (u) { c.gap = R(7 * F.eo(u)); c.sy = 0.915 + 0.2 * u; c.sx = 1.06 - 0.12 * u; c.beam = 0.8 * u; });
    Q.at(TD + 240, function () { var p = [c.x, c.y - c.lift - 40]; c.open = 1; c.gap = 0; c.heap = 2; c.beam = 1; c.beamW = 1.15; c.arc = 0; c.glow = Math.max(0.8, GLOW[rr]); S.pool = Math.max(0.7, POOL[rr]); if (S.rays.b < 0.5 && rr < 6) S.rays.b = 0.5; if (rr >= 2 && rr < 6 && S.rays.a < 0.4) S.rays.a = 0.4;
      coins(p[0], p[1], 14 + rr * 6, 330 + rr * 20); burst(p[0], p[1], 22 + rr * 6, [rcw.c, rcw.hi, '#FFF6B0', '#FFFFFF'], 190, { life: 620 }); burst(p[0], p[1] - 6, 8 + rr * 2, ['#FFF6B0'], 130, { k: 'plus', g: 20, life: 700 }); ring(p[0], p[1], 20, 170, 5, rcw.hi, 440); actor(S.cap, rr >= 2 ? 'victory' : 'jump', TD + 240); luckPop(0.2); });
    squash(TD + 240, -0.26, 560); shake(TD + 240, 3 + rr, 360); hop(S.cap, TD + 240, 8 + rr * 2, 340); crewDo(TD + 300, rr >= 3 ? 'victory' : 'idle', 6 + rr);
    Q.to(c, 'beam', 0.55, TD + 600, 600); Q.to(S, 'lines', 0, TD, 200); Q.to(S, 'vig', 0, TD + 200, 200, F.eo);
    var wz = 4, wCamY = GY - LIFT[rr] - 94; camTo(TD + 160, 560, 320, wCamY, wz);
    var wy1 = wCamY + (322 - 360) / wz, wp = S.weapon;
    Q.at(TD + 320, function () { wp.on = true; wp.id = P.weapon; wp.len = wlen; wp.ang = 45; wp.x = c.x; wp.y = c.y - c.lift - 50; wp.aura = 1 + Math.min(2, rr >> 1); wp.sx = 0.4; });
    Q.tween(TD + 320, 640, function (u) { wp.y = lerp(c.y - c.lift - 50, wy1, F.eb(u, 1.5)); wp.sx = lerp(0.4, 1, F.eo(Math.min(1, u * 2.2))); });
    Q.tween(TD + 960, 99999999, function () { wp.bobY = wp.temper >= 0 ? 0 : Math.sin(S.amb / 520) * 2; if (wp.on && wp.temper < 0 && rnd() < 0.12) { var a = rnd() * 6.28; S.parts.add({ k: 'plus', x: wp.x + Math.cos(a) * (20 + rnd() * 30), y: wp.y + Math.sin(a) * (20 + rnd() * 30), vx: 0, vy: -8, g: 0, life: 420, col: rcw.hi, s: rnd() < 0.4 ? 2 : 1, layer: 1, core: '#FFFFFF' }); } });
    Q.at(TD + 560, function () { ui.card = { on: true, t0: TD + 560, r: rr, name: P.name, mini: 0 }; });
    /* WHICH weapon of its rarity: one more real roll, one more slam (x pool size ^ 1.5) */
    var TI = TD + 1060, idBig = rr >= 4; if (idBig) Q.at(TI - 40, function () { ui.luck.big = 1; ui.luck.y = 628; luckPop(0.3); });
    Q.at(TI, function () { ui.card.sub = '1 OF ' + P.poolN + ' ' + rcw.n + ' WEAPONS'; ui.card.subT0 = TI; var p = ST.toScreen(S, wp.x, wp.y); ui.chips.push({ t0: TI + 60, text: 'x' + F.fmtM(P.idMul), sub: null, x: p[0], y: p[1], tx: U.luckAt(S, idBig ? 1 : 0)[0], ty: U.luckAt(S, idBig ? 1 : 0)[1], /* VERTICAL */ hang: 190, fly: 220 }); wp.sil = 1; ring(wp.x, wp.y, 10, 70, 3, rcw.hi, 320); }); Q.at(TI + 80, function () { wp.sil = 0; });
    luckCount(TI + 470, P.luckRar, P.luckId, 0.85); shake(TI + 640, 3 + rr * 0.6, 320); var TIE = TI + 920 + (idBig ? 380 : 0) + (BR && idBig ? BR.peak : 0);
    if (P.vr) { var TVv = TIE; Q.at(TVv, function () { ui.card.varTag = P.vr.n + '!'; ui.card.varT0 = TVv; ui.card.varFill = P.vr.c; wp.auraCols = [P.vr.c[2], P.vr.c[1], P.vr.c[0]]; wp.aura = 3; wp.sil = 1; burst(wp.x, wp.y, 40, P.vr.c.concat(['#FFFFFF']), 240, { life: 700, k: 'plus', g: 20 }); ring(wp.x, wp.y, 14, 150, 5, P.vr.c[0], 460); var p = ST.toScreen(S, wp.x, wp.y); ui.chips.push({ t0: TVv + 120, text: 'x' + F.fmtM(P.varMul), sub: null, x: p[0], y: p[1], tx: U.luckAt(S, idBig ? 1 : 0)[0], ty: U.luckAt(S, idBig ? 1 : 0)[1], /* VERTICAL */ hang: 260, fly: 220 }); });
      Q.at(TVv + 90, function () { wp.sil = 0; }); shake(TVv, 7, 400); luckCount(TVv + 600, P.luckId, P.luck, 0.95); shake(TVv + 780, 6, 400); TIE = TVv + 1400; }
    if (idBig) { Q.to(ui.luck, 'big', 0, TIE - 240 + rr * 60, 240, F.eio); BEAT('shrink', rr, TIE - 240 + rr * 60); } MARKS.weapon = TI + 760; T = TIE + rr * 60;

    /* ---- 6. THE GRADE = THE TEMPER (owner 182 picked it): the weapon lies flat and the heat runs along it, F at the grip to S at the tip. Never rushed; slower after a top rarity ---- */
    var TG = T, slow = 0.62 + 0.03 * rr, G = ui.grade, wyT = GY - LIFT[rr] - 140, GM = U.GMAT, box = ST.weaponBox(P.weapon, tlen, 90);
    Q.tween(TG, 130, function (u) { wp.sx = 1 - u; }); Q.at(TG + 130, function () { wp.ang = 90; wp.len = tlen; wp.x = c.x - R(box.dx); wp.aura = 0; wp.temper = 1 / 7; wp.heat = 0; wp.temperCol = GM[0][2]; wp.sil = 1; G.idx = 0; G.fill = 0; G.power = P.powerF; G.t0 = TG + 300; G.pt0 = TG + 300; });
    Q.tween(TG + 130, 170, function (u) { wp.sx = F.eb(u, 1.4); wp.y = lerp(wy1, wyT - R(box.dy), F.eo(u)); if (u >= 1) wp.sx = 1; }); Q.at(TG + 260, function () { wp.sil = 0; });
    camTo(TG, 300, 320, wyT + 19, 8, F.eo);   /* a real close-up: 8 screen px per art px, the weapon about 460 px long; world, chest and weapon still share ONE pixel size */
     Q.tween(TG, 260, function (u) { if (ui.card) ui.card.mini = u; }); Q.at(TG, function () { if (ui.word) ui.word.dur = Math.max(200, TG + 120 - ui.word.t0); }); BEAT('temper', rr, TG); Q.to(G, 'a', 1, TG + 220, 240); Q.to(ui.pips, 'a', 0, TG, 200, F.ei); Q.to(c, 'beam', 0.3, TG, 300);
    function frontXY() { var tp = wp.tp; return tp && tp.w ? [tp.fx, tp.fy] : [wp.x, wp.y]; }
    T = TG + 480;
    P.gsteps.forEach(function (gs, j) { var cd = (360 + 40 * j) * slow, t0 = T, te = t0 + cd, mat = GM[gs.to]; MARKS.gresolve[gs.to] = te;
      /* the heat creeps into the next segment, wavering; it either takes (the segment locks, POWER jumps) or dies back (steam) */
      Q.tween(t0, cd, function (u) { G.fill = clamp(0.9 * F.eio(u) + 0.05 * Math.sin(u * 23) * u, 0, 0.96); G.hot = u > 0.3; wp.heat = 1; wp.temper = (gs.from + 1 + G.fill) / 7; wp.jit = u * (0.6 + j * 0.15); var f = frontXY(); if (rnd() < 0.3 + 0.5 * u) S.parts.add({ k: 'sq', x: f[0], y: f[1] + (rnd() - 0.5) * 10, vx: -(20 + rnd() * 60), vy: -(20 + rnd() * 70), g: 200, life: 260 + rnd() * 240, col: rnd() < 0.5 ? '#FFFFFF' : mat[2], col2: mat[1], s: rnd() < 0.3 ? 2 : 1, layer: 1 }); });
      if (gs.up) { Q.at(te, function () { G.idx = gs.to; G.fill = 0; G.t0 = te; G.hot = false; G.pt0 = te; wp.jit = 0; wp.heat = 0; wp.temper = (gs.to + 1) / 7; wp.temperCol = mat[2]; wp.sil = 1; var f = frontXY(); burst(f[0], f[1], 14 + j * 6, [mat[2], '#FFFFFF', rcw.hi], 150 + j * 22, { life: 480 }); ring(f[0], f[1], 6, 44 + j * 8, 3, '#FFFFFF', 300); if (gs.to >= 4) ring(wp.x, wp.y, 20, 110 + j * 10, 3, mat[2], 380); });
        Q.at(te + 70, function () { wp.sil = 0; });
        Q.tween(te, 260, function (u) { var to = R(P.base * M.GMUL[gs.to]), from = R(P.base * M.GMUL[gs.from]); G.power = R(lerp(from, to, F.eo(u))); }); shake(te, 1.5 + j * 0.8, 260); MARKS.grade[gs.to] = te + 220; T = te + (130 + 16 * j) * slow; }
      else { Q.at(te, function () { G.hot = false; wp.heat = 0; wp.jit = 0; var f = frontXY(); for (var q = 0; q < 12; q++) S.parts.add({ k: 'sq', x: f[0] - rnd() * 8, y: f[1] + (rnd() - 0.5) * 8, vx: (rnd() - 0.5) * 30, vy: -(30 + rnd() * 50), g: -20, life: 500 + rnd() * 300, col: '#C8D0DC', col2: '#6A7288', s: 2, layer: 1 }); });
        Q.tween(te, 260, function (u) { G.fill = 0.9 * (1 - F.eo(u)); wp.temper = (gs.from + 1 + G.fill) / 7; }); T = te + 300; } });
    var TS = T, g = P.grade; MARKS.seal = TS + 500;
    Q.at(TS, function () { G.hot = false; ui.seal = { on: true, g: g, x: 1086, y: 216, s: 2, t0: TS }; });
    Q.at(TS + 150, function () { var m = GM[g], p = [c.x + 90, wyT]; burst(p[0], p[1], 14 + g * 6, [m[2], '#FFFFFF', m[1]], 170 + g * 20, { life: 560 }); if (g >= 5) { coins(c.x, c.y - c.lift - 40, 10 + (g - 4) * 14, 400); S.linesCol = g >= 6 ? '#FFFFFF' : '#FFF6B0'; actor(S.cap, 'victory', TS + 150); } if (g >= 6 && rr < 6) { S.rays.a = 1; S.rays.b = 1; } }); shake(TS + 150, 2.5 + g * 0.9, 340);
    if (g >= 5) { Q.tween(TS + 150, 700, function (u) { S.lines = (g >= 6 ? 0.7 : 0.4) * (1 - u); }); crewDo(TS + 200, 'victory', 10); hop(S.cap, TS + 150, 12, 340); }
    T = TS + 540 + g * 60 + (rr >= 4 ? 200 : 0);

    /* ---- 7. THE END: the hero pose, the power kept on screen, EQUIP NOW / COLLECT; it waits for the player ---- */
    var TE = T, hl = Math.min(wlen, 72); MARKS.end0 = TE;
    Q.to(G, 'a', 0, TE, 200, F.ei); Q.at(TE + 80, function () { if (ui.seal) ui.seal.on = false; ui.card.out = TE + 80; ui.luck.on = false; });
    camTo(TE, 380, 290, 231, 4, F.eo); /* VERTICAL: x 372 -> 290, y 220 -> 231: the captain with the weapon and the chest both in frame, between the LUCK and the card */ Q.to(S, 'letter', 0, TE, 300); Q.to(c, 'lift', 0, TE, 460, F.eio); Q.at(TE, function () { c.bob = 0; wp.jit = 0; S.orb = 0; }); Q.to(S.sea, 'spout', 0, TE, 400); Q.to(c, 'beam', 0.4, TE, 400);
    Q.tween(TE, 380, function (u) { S.cap.x = lerp(214, 256, F.eio(u)); S.cap.hop = Math.sin(u * Math.PI) * 16; if (u >= 1) S.cap.hop = 0; });
    Q.at(TE, function () { wp.temper = -1; wp.aura = 1; }); Q.tween(TE, 130, function (u) { wp.sx = 1 - u; }); Q.at(TE + 130, function () { wp.ang = 0; wp.len = hl; });
    Q.tween(TE + 130, 330, function (u) { var tx = 257, ty = GY + 2 - 60; wp.sx = Math.min(1, u * 3); wp.x = lerp(c.x, tx, F.ei(u)); wp.y = lerp(wyT - R(box.dy), ty, F.ei(u)) - Math.sin(u * Math.PI) * 26; wp.bobY = 0; });
    Q.at(TE + 460, function () { wp.on = false; S.cap.hold = P.weapon; S.cap.holdLen = hl; S.cap.holdAura = [rcw.f[2], rcw.c]; S.cap.front = true; actor(S.cap, 'victory', TE + 460); var hx = 257, hy = GY - 60; burst(hx, hy, 24 + rr * 6, [rcw.c, rcw.hi, '#FFFFFF'], 200, { life: 600 }); ring(hx, hy, 14, 120, 5, rcw.hi, 420); if (S.rays.b < 0.5 && rr < 6) S.rays.b = 0.5; });
    shake(TE + 460, 3 + rr * 0.6, 320); hop(S.cap, TE + 460, 10, 300);
    Q.at(TE + 620, function () { ui.end = { on: true, t0: TE + 620, plan: P, btnAt: 2750, hover: null, choice: null }; ui.skip = false; }); shake(TE + 620 + 1060, 9, 420); shake(TE + 620 + 1190, 5, 300); MARKS.card = TE + 620; MARKS.luckLand = TE + 620 + 1060;
    Q.tween(TE + 620, 99999999, function () { var a = S.cap; if (S.t - a.t0 > 2600 && !ui.end.choice) { actor(a, 'victory', S.t); a.hop = 0; } if (rnd() < 0.1) { S.parts.add({ k: 'plus', x: 257 + (rnd() - 0.5) * 60, y: GY - 60 - rnd() * 70, vx: 0, vy: -10, g: 0, life: 460, col: rcw.hi, s: rnd() < 0.4 ? 2 : 1, layer: 1, core: '#FFFFFF' }); } if (rr >= 4 && rnd() < 0.06) coins(c.x, c.y - 40, 1, 300); });
    MARKS.end = TE + 620 + 2900; DUR = TE + 620 + 2750 + 300; Q.seal();
    /* honesty: the runtime random stream starts from the same state whatever the plan was (the build above may have drawn a different number of values) */
    rnd = F.rng((OPTS.seed || 7) * 104729 + 71);
  }

  /* the KRAKEN'S GIFT (v2: the panel's "ambient intros at most 3-4 s"): the boss is down, night drops, one teal eye, an arm brings the chest up at once, sets it down, and the kraken leaves */
  function kraken(K0) { var c = S.chest, ui = S.ui, P = PLAN, T, A = K0 + 500;
    Q.to(S, 'night', 1, A, 500, F.eio); Q.to(S, 'moon', 1, A + 200, 400); Q.to(S, 'letter', 0.5, A, 400);
    Q.to(S.kr, 'eye', 1, A + 450, 450, F.eio); camTo(A + 100, 500, 250, 180, 2, F.eio); /* VERTICAL (the weakest second of the first cut, 1.5-2.3 s: an empty deck): the phone sees 216 world px, so the camera pans LEFT to the eye (x 204) as it opens, then follows the chest right */ Q.at(A + 600, function () { S.cap.flip = true; S.crew.forEach(function (a) { a.flip = true; }); actor(S.cap, 'jump', A + 600); }); hop(S.cap, A + 600, 9, 320); S.crew.forEach(function (a, k) { hop(a, A + 680 + k * 100, 8, 320); });
    Q.at(A + 1500, function () { S.cap.flip = false; S.crew.forEach(function (a) { a.flip = false; }); actor(S.cap, 'idle', A + 1500); });
    Q.to(S.kr, 'arms', 1, A + 800, 800, function (u) { return u; }); Q.tween(A + 800, 800, function (u) { S.shake = 1.5 * Math.sin(u * Math.PI); if (rnd() < 0.5) S.parts.add({ k: 'drop', x: rnd() * 640, y: 150 + rnd() * 60, vx: 0, vy: 30, g: 400, life: 600, col: '#7CF0E0', layer: -1 }); if (u >= 1) S.shake = 0; });
    var G0 = A + 1300; Q.at(G0, function () { c.on = true; c.type = 'kraken'; c.rar = 0; c.glow = 0.5; S.kr.gift = 0; });
    Q.to(S.kr, 'gift', 0.45, G0, 800, function (u) { return u; }); camTo(G0 + 100, 600, 392, 150, 3, F.eio); camTo(G0 + 1500, 1100, 320, 226, 3, F.eio); /* VERTICAL: y 178 / 176 -> 150 / 226: the chest in the arm under the ladder, then on the deck in the middle third */
    Q.tween(G0, 2700, function () { var p = ST.giftPos(S); c.x = R(p[0]); c.y = R(p[1]); if (rnd() < 0.5) S.parts.add({ k: 'drop', x: c.x + (rnd() - 0.5) * 70, y: c.y - rnd() * 40, vx: 0, vy: 50, g: 500, life: 700, col: '#7CF0E0', layer: 1 }); });
    Q.to(ui.ladder, 'a', 1, G0 + 150, 220); Q.at(G0 + 150, function () { ui.ladder.idx = 0; ui.ladder.t0 = G0 + 150; });
    for (var i = 1; i <= 5; i++) (function (k) { var t = G0 + 380 + (k - 1) * 130; Q.at(t, function () { ui.ladder.idx = k; ui.ladder.t0 = t; if (k === 5) { ui.tplate = { on: true, idx: 5, x: 640, y: 560, t0: t, size: 72, sub: 'THE RAREST OF SIX' }; S.shake = 3; } }); })(i);
    Q.to(S, 'shake', 0, G0 + 950, 250);
    Q.to(S.kr, 'gift', 1, G0 + 1500, 1150, function (u) { return u; }); Q.at(G0 + 2050, function () { ui.tplate.on = false; });
    T = G0 + 2650; Q.at(T, function () { c.x = CHX; c.y = GY; ring(CHX, GY + 2, 24, 130, 5, '#7CF0E0', 420, true); burst(CHX, GY, 22, ['#7CF0E0', '#E8FFF9', '#19D3C5'], 150, { life: 560, g: 200, up: 50 }); S.pool = 0.5; actor(S.cap, 'jump', T); });
    squash(T, 0.2, 560); shake(T, 3.5, 360); hop(S.cap, T, 8, 300);
    Q.to(S.kr, 'giftOut', 1, T + 150, 700, function (u) { return u; }); Q.at(T + 900, function () { S.kr.gift = -1; }); Q.to(S.kr, 'look', 1, T, 400);
    /* (owner 182: "why is the tentacle there at all times") the kraken has done its job: the arms sink, the eye closes */
    Q.to(S.kr, 'arms', 0, T + 600, 800, F.ei); Q.to(S.kr, 'eye', 0, T + 1000, 500, F.ei); Q.at(T + 500, function () { actor(S.cap, 'idle', T + 500); });
    /* the LUCK: the player's own starting luck, then the whole ladder in one breath, each slam higher (the panel's favourite moment; the values are the real ones of this scale) */
    Q.at(T + 120, function () { ui.luck.on = true; luckSet(P.bonus, 0.4); });
    var KS = BR ? BR.kstep : 170, dK = 5 * (KS - 170); P.typeLuck.forEach(function (v, k) { BEAT('kluck', v, T + 380 + k * KS); Q.at(T + 380 + k * KS, function () { luckSet(v, 0.3 + k * 0.13); burst(CHX, GY - 70, 8 + k * 3, ['#5CE06A', '#D8FFDC'], 130 + k * 20, { k: 'plus', g: 60, life: 420 }); if (k === 5) S.shake = 5; }); });
    Q.to(S, 'shake', 0, T + 380 + 5 * KS + 40, 300);
    Q.at(T + 1400 + dK, function () { ui.luck.tag = 'INSANE LUCK!'; ui.luck.tagT0 = T + 1400 + dK; ui.luck.tagFill = ['#FFFFFF', '#FF7AA0']; });
    [1650, 1850, 2050].forEach(function (d, k) { Q.at(T + d + dK, function () { burst(CHX + (k % 2 ? 26 : -26), GY - 50 - (k % 3) * 8, 4, ['#5CE06A', '#D8FFDC', '#FFFFFF'], 60, { k: 'plus', g: -30, life: 560 }); }); });
    MARKS.type[5] = T + 1700 + dK; return T + 2300 + dK; }

  /* CALAMITY breaks the SCREEN (owner 182: "a black screen, with some CRAZY cinematic"). v2, with the army's peaks redrawn here: the bars slam shut, the heart beats twice in the black (0.76 s, never dead),
     the third beat is teal and the black CRACKS (army/b06), it breaks like glass and behind it there is only the throat of a vortex: we FALL (army/f3), and land where the sea has stood up and FROZEN
     around the ship, two breakers curled over the chest like a throne (army/b08). */
  function calamity(TD, st, prevLuck) { var c = S.chest, ui = S.ui, fl = S.flood;
    Q.at(TD, function () { c.jit = 0; c.gap = 0; c.sil = 1; S.freeze = true; c.sx = 1; c.sy = 1; if (ui.word) ui.word.dur = Math.min(ui.word.dur, TD - ui.word.t0 + 60); });
    Q.to(S, 'letter', 4.3, TD + 40, 150, F.ei);                                                                   // the letterbox bars slam shut
    var TK = TD + 230; Q.at(TK, function () { S.black = 1; S.letter = 0; S.vig = 0; ui.hide = true; c.sil = 0; S.freeze = false; S.parts.a.length = 0; S.bolts.length = 0; S.ringFx.length = 0; S.lines = 0; S.shake = 0; S.beat = 0; S.crack = 0; S.bsun = 0; S.sun = 0; var p = heartXY(), r = ST.camRect(S); S.shC = [(p[0] - r.x) * r.z / 2, (p[1] - r.y) * r.z / 2]; });
    HOLDS.push({ t0: TK, t1: TK + 760, name: 'CALAMITY: the black screen (0.76 s; only the heart of the chest, beating twice)' });
    function beat(t, teal) { Q.at(t, function () { var p = heartXY(); if (teal) c.rar = 6; ring(p[0], p[1], 6, teal ? 90 : 46, 2, teal ? '#19D3C5' : '#8A0C30', teal ? 520 : 380, false, true); }); Q.tween(t, 300, function (u) { S.beat = Math.exp(-u * 5) * (1 + 0.5 * Math.sin(u * 20)); if (u >= 1) S.beat = 0; }); shake(t, teal ? 3 : 1.2, 200); }
    beat(TK + 130); beat(TK + 440); var TC = TK + 760; beat(TC, true);
    [[0, 0.22], [150, 0.5], [300, 1]].forEach(function (q, k) { Q.at(TC + 50 + q[0], function () { S.crack = q[1]; var p = heartXY(); for (var i = 0; i < 8 + k * 6; i++) S.parts.add({ k: 'sq', x: p[0] + (rnd() - 0.5) * 30 * (k + 1), y: p[1] + (rnd() - 0.5) * 20 * (k + 1), vx: (rnd() - 0.5) * 120, vy: (rnd() - 0.5) * 120, g: 200, life: 300 + rnd() * 300, col: rnd() < 0.5 ? '#E8FFF9' : '#19D3C5', s: 1, layer: 2 }); }); shake(TC + 50 + q[0], 2 + k * 2, 180); });
    var TB = TC + 520, DV = 2500, TV = TB + DV, TW = TV + 110; MARKS.calBreak = TB; MARKS.calBlack = TK + 500; MARKS.calCrack = TC + 420; MARKS.calDive = TB + 1500; MARKS.calWide = TW + 700;
    /* the black breaks; behind it: the vortex, and the fall (2.5 s: the shards fall away, the chest falls ahead of us, rings and lightning rush past, the eye swallows the frame) */
    Q.at(TB, function () { S.black = 0; S.shatter = 0; S.crack = 0; S.mono.a = 0; S.vortex = 1; S.vz = 1; S.vchest = 1; S.veye = 0; S.vwob = 3; S.cam.x = 320; S.cam.y = 180; S.cam.z = 2; S.letter = 0; S.night = 1; S.moon = 0; S.moonBig = 0; S.sea.rise = 0; c.rar = 6; S.orb = 0; c.arc = 0; });
    Q.to(S, 'shatter', 1, TB, 760, function (u) { return u; }); Q.at(TB + 770, function () { S.shatter = -1; });
    Q.tween(TB, DV, function (u) { S.vz = 1 + 11 * Math.pow(u, 2.2); S.vchest = 1 - 0.82 * F.eio(Math.min(1, u * 1.15)); S.vwob = 3 * (1 - u); S.shake = 2 + 7 * u; var n = u < 0.2 ? 1 : 3; for (var q = 0; q < n; q++) { var a = rnd() * 6.2832, sp = 160 + 620 * u; S.parts.add({ k: 'sq', x: 320 + Math.cos(a) * 14, y: 180 + Math.sin(a) * 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8, g: 0, drag: 1.02, life: 420, col: rnd() < 0.4 ? '#E8FFF9' : '#19D3C5', s: rnd() < 0.3 ? 3 : 2, layer: 2 }); } });
    [500, 850, 1150, 1400, 1620, 1820, 2000, 2150].forEach(function (dt, k) { Q.at(TB + dt, function () { ring(320, 180, 8, 420, 3 + (k >> 2), k % 2 ? '#E8FFF9' : '#19D3C5', 420 - k * 20, false, true); }); });
    [[900, -1], [1500, 1], [1950, -1]].forEach(function (q, k) { var tt = TB + q[0]; Q.at(tt, function () { var x0 = 320 + q[1] * 330, y0 = 30 + k * 120, pts = F.boltPts(x0, y0, 320 + q[1] * 12, 180, R(tt), 16), forks = []; for (var j = 3; j < pts.length - 2; j += 3) forks.push(F.boltPts(pts[j][0], pts[j][1], pts[j][0] + (rnd() - 0.5) * 90, pts[j][1] + (rnd() - 0.5) * 90, R(tt) + j, 6)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 260, w: 3, col: '#19D3C5' }); }); });
    Q.to(S, 'veye', 430, TV - 330, 330, F.ei);
    /* the landing: one flat frame (near-black, the chest a foam silhouette), then the new world, wide */
    Q.at(TV, function () { S.vortex = 0; S.veye = 0; S.mono2 = 2; S.freeze = true; S.shake = 0; S.parts.a.length = 0; S.bolts.length = 0; S.ringFx.length = 0; fl.prev = 6; fl.prevLv = 1; fl.r = 6; fl.lv = 1; fl.wipe = 1; S.rays.a = 0; S.rays.b = 0; S.thr = 0; S.ice = 0; S.eclipse = 0; c.aura = 3; c.glow = 0.8; c.dark = 0; c.lift = 0; S.pool = 0.8; S.linesCol = '#E8FFF9'; S.cam.x = 320; S.cam.y = 180; S.cam.z = 2; });
    Q.at(TW, function () { S.mono2 = 0; S.freeze = false; S.letter = 1; ui.pips.r = 6; ui.pips.t0 = TW; ui.pips.next = -1; actor(S.cap, 'jump', TW); burst(CHX, GY - 40, 70, ['#E8FFF9', '#19D3C5', '#7CF0E0', '#0E7C88'], 320, { life: 900, g: 120 }); ring(CHX, GY - 30, 20, 300, 6, '#E8FFF9', 700); });
    /* the sea stands up on both sides (spray off the two crests) and a spout lifts the chest */
    Q.tween(TW, 800, function (u) { for (var q = 0; q < 3; q++) { var sd = rnd() < 0.5 ? -1 : 1, dy = (1 - F.eb(u, 1.2)) * 250; S.parts.add({ k: 'sq', x: 320 + sd * (84 + rnd() * 150), y: 20 + dy + rnd() * 90, vx: -sd * (20 + rnd() * 90), vy: -(60 + rnd() * 160), g: 420, life: 500 + rnd() * 400, col: rnd() < 0.6 ? '#E8FFF9' : '#7CF0E0', s: rnd() < 0.3 ? 2 : 1, layer: -1 }); } });
    Q.to(S, 'thr', 1, TW, 700, function (u) { return u; }); shake(TW, 9, 800); S.crew.forEach(function (a, k) { hop(a, TW + 100 + k * 90, 12, 360); }); hop(S.cap, TW, 14, 360);
    Q.tween(TW + 240, 560, function (u) { c.lift = 60 * F.eb(u, 1.5); if (u >= 1) c.lift = 60; }); Q.at(TW + 240, function () { c.bob = 2; S.orb = 6; c.arc = 2; c.arcCol = '#7CF0E0'; });
    /* THE FREEZE: the standing water turns to ice in one frame; the camera punches in */
    Q.at(TW + 800, function () { S.ice = 1; S.parts.a.length = 0; var p = heartXY(); ring(p[0], p[1], 30, 360, 5, '#E8FFF9', 520); burst(p[0], p[1], 40, ['#FFFFFF', '#E8FFF9', '#7CF0E0'], 260, { life: 700, g: 60, k: 'plus' }); c.sil = 1; });
    Q.at(TW + 880, function () { c.sil = 0; }); camTo(TW + 800, 180, 320, 184, 3, F.eo); shake(TW + 800, 7, 420); Q.tween(TW + 800, 600, function (u) { S.lines = 0.7 * (1 - u); });
    /* while it is CALAMITY: ice dust hangs and drifts */
    Q.tween(TW, 99999999, function () { if (S.flood.r !== 6) return; if (rnd() < 0.5) S.parts.add({ k: 'sq', x: rnd() * 640, y: 20 + rnd() * 250, vx: -8 + rnd() * 16, vy: 10 + rnd() * 26, g: 0, life: 1200 + rnd() * 900, col: rnd() < 0.6 ? '#E8FFF9' : '#7CF0E0', s: rnd() < 0.25 ? 2 : 1, layer: rnd() < 0.5 ? -1 : 1 }); });
    /* the word, then the LUCK comes back for its biggest slam (x31.6: the real factor of a 1 in 10 step on this scale) */
    var TWD = TW + 1600; Q.at(TWD, function () { ui.hide = false; ui.luck.big = 1; ui.luck.y = 616; ui.luck.hot = 0.6; ui.word = { on: true, r: 6, t0: TWD, dur: 99999, y: 124 }; /* VERTICAL: no 'BEYOND MYTHICAL' (owner 209); the strip shows CALAMITY above MYTHICAL */ }); BEAT('word', 6, TWD); shake(TWD + 120, 8, 400);
    Q.at(TWD + 420, function () { chip(TWD + 420, 'x' + F.fmtM(st.mul), null); }); luckCount(TWD + 830, prevLuck, st.luck, 0.95); shake(TWD + 1000, 7, 420);
    [1950, 2450].forEach(function (dt, bk) { var tt = TW + dt; Q.at(tt, function () { var tx = c.x, ty = c.y - c.lift - 62, pts = F.boltPts(320 + (bk ? 60 : -60), 40, tx, ty, R(tt), 14), forks = []; for (var q = 2; q < pts.length - 1; q += 2) forks.push(F.boltPts(pts[q][0], pts[q][1], pts[q][0] + (rnd() - 0.5) * 100, pts[q][1] + 20 + rnd() * 30, R(tt) + q, 7)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 300, w: 3, col: '#19D3C5' }); burst(tx, ty + 8, 20, ['#FFFFFF', '#E8FFF9', '#19D3C5'], 220, { life: 480, g: 240 }); c.sil = 1; }); Q.at(tt + 80, function () { c.sil = 0; }); shake(tt, 5, 340); });
    /* PUNCH in again: the chest big under its word, the crew's faces */
    var TP = TWD + 2100; BEAT('punch', 6, TP); camTo(TP, 220, 320, 164, 4, F.eo); shake(TP, 6, 380); Q.tween(TP, 520, function (u) { S.lines = 0.6 * (1 - u); }); Q.to(ui.luck, 'big', 0, TP - 60, 260, F.eio);
    panels(TP + 60, 6, 1100, ['!!!', '?!?!', '...']); Q.at(TW + 1500, function () { actor(S.cap, 'idle', TW + 1500); });
    MARKS.rung[6] = TP + 500; return TWD + 3100 + 250; }

  /* ------------------------------------------------ the loop */
  function gateNow(t1) { var g = Q.gates; for (var i = 0; i < g.length; i++) if (!g[i].passed && g[i].t <= t1) return g[i]; return null; }
  function stepSim(dt) { S.amb += dt; var t1 = S.t + dt, g = gateNow(t1);
    if (g && !seeking) { if (S.t < g.t) { Q.run(S.t, g.t); S.t = g.t; } g.wait = (g.wait || 0) + dt; if (g.fx) g.fx(); S.parts.step(dt); if (g.released || g.wait > g.auto) { g.passed = true; if (g.done) g.done(); } return; }
    if (g && seeking) { g.passed = true; if (g.done) g.done(); }
    Q.run(S.t, t1); S.t = t1; if (!S.freeze) S.parts.step(dt);
    var i; for (i = S.bolts.length - 1; i >= 0; i--) { S.bolts[i].age += dt; if (S.bolts[i].age > S.bolts[i].life) S.bolts.splice(i, 1); } for (i = S.ringFx.length - 1; i >= 0; i--) { S.ringFx[i].age += dt; if (S.ringFx[i].age > S.ringFx[i].life) S.ringFx.splice(i, 1); } }
  function render() { if (!S) return; var wp = S.weapon, ox = wp.x, oy = wp.y; if (wp.on) { wp.y = oy + (wp.bobY || 0); if (wp.jit) wp.x = ox + R((F.hash(Math.floor(S.amb / 40), 3) - 0.5) * 2 * wp.jit); } ST.draw(S, V); wp.x = ox; wp.y = oy; U.draw(S, V); }
  function frame(now) { requestAnimationFrame(frame); if (!playing || !S) return; var dt = Math.min(100, now - last); last = now; acc += dt; var n = 0; while (acc >= STEP && n < 8) { stepSim(STEP); acc -= STEP; n++; } if (n >= 8) acc = 0; render(); }
  function start(opts) { OPTS = opts || {}; PLAN = M.plan(OPTS); rnd = F.rng((OPTS.seed || 7) * 7919 + 13); S = ST.newState(); S.ui = {}; build(); acc = 0; last = performance.now(); playing = true; }
  var RV = window.REVEAL = { ready: false,
    play: function (opts) { start(opts); return PLAN; },
    seek: function (ms) { if (!S) return; playing = false; if (ms < S.t) { start(OPTS); playing = false; } seeking = true; var guard = 0; while (S.t + STEP <= ms + 0.001 && guard++ < 200000) stepSim(STEP); seeking = false; render(); },
    resume: function () { playing = true; last = performance.now(); acc = 0; },
    t: function () { return S ? S.t : 0; }, dur: function () { return DUR; }, marks: function () { return MARKS; }, holds: function () { return HOLDS; }, plan: function () { return PLAN; },
    state: function () { return S ? { t: S.t, cam: S.cam, rar: S.chest.rar, type: S.chest.type, open: S.chest.open, end: !!(S.ui.end && S.ui.end.on), waiting: !!gateNow(S.t + STEP) } : null; },
    skip: function () { if (S && S.t < DUR - 2800) { var k = playing; RV.seek(DUR - 2760); if (k) RV.resume(); } },
    tap: function (x, y) { if (!S) return null; var g = gateNow(S.t + STEP); if (g) { g.released = true; return 'tap'; } var en = S.ui.end; if (en && en.on) { if (S.t - en.t0 > en.btnAt && !en.choice) { var b = U.buttons, hit = null; ['equip', 'collect'].forEach(function (k) { var r = b[k]; if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) hit = k; }); if (hit) { en.choice = hit; en.choiceT = S.t; var c = S.chest; if (hit === 'equip') { burst(257, GY - 60, 40, ['#FFD23C', '#FFFFFF', '#FFF6B0'], 240, { life: 700 }); ring(257, GY - 50, 16, 140, 5, '#FFF6B0', 460); actor(S.cap, 'victory', S.t); } else { coins(c.x, c.y - 40, 12, 320); } if (RV.onChoice) RV.onChoice(hit); return hit; } } return null; }
      if (S.ui.skip && !S.ui.clean && S.t > 400) { RV.skip(); return 'skip'; } return null; },
    hover: function (x, y) { if (!S) return null; var en = S.ui.end; if (!en || !en.on) return null; var b = U.buttons, hit = null; ['equip', 'collect'].forEach(function (k) { var r = b[k]; if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) hit = k; }); en.hover = hit; return hit; }
  };
  RV._S = function () { return S; };
  RV.bench = function (n) { var t0 = performance.now(); for (var i = 0; i < n; i++) { S.amb += 16; render(); } return (performance.now() - t0) / n; };
  RV.init = function (canvas, cb) { V = canvas.getContext('2d'); ST.init(function () { RV.ready = true; requestAnimationFrame(frame); if (cb) cb(); }); };
})();
