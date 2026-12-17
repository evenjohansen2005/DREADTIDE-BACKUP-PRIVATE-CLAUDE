/* REVEAL 4: the whole chest reveal, directed as ONE continuous take per chest (brief 135).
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
  function chip(t, text, sub, then) { var c = S.chest, p = ST.toScreen(S, c.x, c.y - c.lift - 36); S.ui.chips.push({ t0: t, text: text, sub: sub, x: p[0], y: p[1], tx: 640, ty: S.ui.luck.y || 300, hang: 300, fly: 240 }); if (then) Q.at(t + 540, then); }
  function luckSet(v, amt) { var lk = S.ui.luck; lk.v = v; lk.t0 = S.t; lk.amt = amt || 0.3; }
  function luckPop(amt) { var lk = S.ui.luck; lk.t0 = S.t; lk.amt = amt; }
  /* where the luck counter sits, in world space (the clover stream starts there) */
  function luckWorld() { var r = ST.camRect(S), big = S.ui.luck.big; return [r.x + lerp(150, 640, big) / r.z, r.y + lerp(116, 300, big) / r.z]; }
  /* his count: "12345, then a jump": a few +1 ticks, then the slam on the real value */
  function luckCount(t, from, to) { var ticks = Math.min(4, to - from - 1), i; for (i = 1; i <= ticks; i++) (function (k) { Q.at(t + (k - 1) * 62, function () { luckSet(from + k, 0.12); }); })(i); Q.at(t + ticks * 62 + 40, function () { luckSet(to, 0.5 + Math.min(0.35, Math.log10(to) * 0.09)); var p = heartXY(); burst(p[0], p[1] - 30, 10, ['#5CE06A', '#D8FFDC'], 120, { k: 'plus', g: 60, life: 420 }); }); return ticks * 62 + 40; }
  function panels(t, r, dur, marks) { var who = ['cap'].concat(ST.crewIds || []).slice(0, 3), pos = [[204, 430, -1], [1090, 350, 1], [1070, 548, 1]]; who.forEach(function (w, i) { S.ui.panels.push({ who: w, t0: t + i * 170, dur: dur, x: pos[i][0], y: pos[i][1], side: pos[i][2], r: r, mark: (marks || ['!!', '!?', '!!!'])[i] }); }); }
  function lightning(t, x0, big) { Q.at(t, function () { var c = S.chest, tx = c.x, ty = c.y - c.lift - 62, pts = F.boltPts(x0, 40, tx, ty, R(t), 16), forks = []; for (var i = 2; i < pts.length - 2; i += 2) forks.push(F.boltPts(pts[i][0], pts[i][1], pts[i][0] + (rnd() - 0.5) * 90, pts[i][1] + 30 + rnd() * 40, R(t) + i, 7)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 340, w: big ? 5 : 4 }); c.beam = 0.8; c.beamW = 0.5;
      S.tint.c = '#BFE0FF'; burst(tx, ty + 10, 26, ['#FFFFFF', '#BFE0FF', '#5CA8FF'], 210, { life: 460, g: 240 }); ring(tx, ty + 20, 10, 80, 4, '#BFE0FF', 300); c.sil = 1; });
    Q.tween(t, 300, function (u) { S.tint.a = 0.2 * (1 - u); if (u >= 1) S.tint.a = 0; }); Q.at(t + 100, function () { S.chest.sil = 0; }); Q.to(S.chest, 'beam', 0, t + 60, 300, F.ei); Q.tween(t, 420, function (u) { S.chest.jit = 3 * (1 - u); }); shake(t, 6, 380); }

  /* ------------------------------------------------ the script */
  function build() { var P = PLAN, c = S.chest, ui = S.ui, T = 0, i, tap = OPTS.variant === 'tap', flood = OPTS.flood !== false, ids = ST.crewIds || [];
    Q = new Seq(); MARKS = { rung: {}, type: {}, grade: {} }; HOLDS = [];
    ui.chips = []; ui.panels = []; ui.skip = true; ui.luck = { on: false, v: 1, big: 1, t0: -9999, y: 326 }; ui.ladder = { a: 0, idx: 0, t0: -9999, next: false }; ui.pips = { a: 0, r: 0, next: -1, t0: -9999 }; ui.tap = false; ui.hide = false; ui.grade = { a: 0, idx: 0, fill: 0, power: P.powerF, t0: -9999, pt0: -9999 };
    S.crew = ids.slice(0, 2).map(function (id, k) { return { id: id, x: 168 - k * 42, y: GY + 2, anim: 'idle', t0: -k * 300, flip: false, vis: true, hop: 0 }; });
    S.cap.h = null; actor(S.cap, 'idle', 0);
    ST.warmWeapon(P.weapon, [P.rarity === 6 ? 84 : 64], [45]); ST.warmWeapon(P.weapon, [60], [355.5, 62]);
    function crewDo(t, anim, h) { S.crew.forEach(function (a, k) { Q.at(t + k * 90, function () { actor(a, anim, t + k * 90); }); if (h) hop(a, t + k * 90, h, 340); }); }

    /* ---- 1. BOSS DEFEATED: the reward arrives ---- */
    Q.at(0, function () { S.boss.on = 1; coins(500, GY - 30, 18, 300); burst(500, GY - 30, 20, ['#857A92', '#5A5068', '#C9A87C'], 150, { life: 700, g: 40, s: 3 }); });
    Q.tween(0, 1100, function (u) { S.boss.puff = u; if (u >= 1) S.boss.puff = 0; });
    ui.banner = { text: 'BOSS DEFEATED', t0: 60, dur: P.type === 5 ? 1500 : 1180, y: 160, size: 104, sub: 'REWARD: A CHEST' };
    if (P.type < 5) {
      Q.at(300, function () { c.on = true; c.type = 'regular'; c.rar = 0; c.glow = 0; });
      Q.tween(300, 620, function (u) { c.x = lerp(500, CHX, u); c.y = lerp(GY - 20, GY, u) - Math.sin(u * Math.PI) * 150; c.sy = 1 + 0.12 * Math.sin(u * Math.PI); c.sx = 1 - 0.08 * Math.sin(u * Math.PI); if (u >= 1) { c.x = CHX; c.y = GY; } });
      T = 920; var TL = T; [560, 760, 960].forEach(function (d, k) { Q.at(TL + d, function () { burst(CHX + (k - 1) * 22, GY - 44 - k * 6, 3, ['#FFFFFF', '#FFF6B0'], 46, { k: 'plus', g: -20, life: 520 }); }); });   /* the chest twinkles while its name is read (no dead frames) */
      Q.at(TL, function () { ring(CHX, GY + 2, 24, 120, 5, '#E8D8B8', 380, true); burst(CHX, GY, 18, ['#E8D8B8', '#C9A87C', '#8C6B4A'], 150, { life: 520, g: 120, up: 40, s: 3 }); actor(S.cap, 'jump', TL); c.glow = 0.3; S.pool = 0.25; });
      squash(TL, 0.3, 520); shake(TL, 5, 340); hop(S.cap, TL, 10, 300); crewDo(TL + 60, 'idle', 7); camTo(TL, 240, 320, 176, 3, F.eo); Q.at(TL + 400, function () { actor(S.cap, 'idle', TL + 400); });
      Q.to(ui.ladder, 'a', 1, TL + 80, 240); Q.at(TL + 80, function () { ui.ladder.idx = 0; ui.ladder.t0 = TL + 80; ui.luck.on = true; luckSet(1, 0.5); ui.tplate = { on: true, idx: 0, x: 640, y: 446, t0: TL + 160, size: 56 }; });
      MARKS.type[0] = T + 600; T += P.type === 0 ? 950 : 650;
      /* ---- 2. the TYPE climbs the ladder; LUCK climbs with it ---- */
      for (i = 1; i <= P.type; i++) (function (k) { var lastK = k === P.type, pre = lastK ? 460 : 240, TT = M.TYPES[k], prevLuck = M.TYPES[k - 1].luck, t0 = T, ts;
        Q.at(t0, function () { ui.ladder.next = true; }); Q.tween(t0, pre, function (u) { c.sy = 1 - 0.1 * F.ei(u); c.sx = 1 + 0.07 * F.ei(u); c.jit = 1.5 * u; });
        if (k === 4) { Q.to(S.wave, 'u', 1, t0 + pre - 380, 1100, function (u) { return u; }); S.wave.u = -1; Q.at(t0 + pre - 380, function () { S.wave.u = 0; }); ts = t0 + pre + 150; Q.at(ts, function () { c.type = TT.id; }); Q.at(t0 + pre + 730, function () { S.wave.u = -1; });
          Q.tween(ts, 900, function (u) { if (rnd() < 0.5) S.parts.add({ k: 'drop', x: c.x + (rnd() - 0.5) * 80, y: c.y - 20 - rnd() * 50, vx: 0, vy: 40, g: 500, life: 500, col: '#7CF0E0', layer: 1 }); }); }
        else { ts = t0 + pre + 240; Q.at(t0 + pre, function () { c.type2 = TT.id; c.wipe = 0; }); Q.to(c, 'wipe', 1, t0 + pre, 240, function (u) { return u; }); Q.at(ts, function () { c.type = TT.id; c.type2 = null; c.wipe = 0; });
          Q.tween(t0 + pre, 240, function (u) { var wy = c.y - 100 * u; for (var q = 0; q < 2; q++) S.parts.add({ k: 'plus', x: c.x + (rnd() - 0.5) * 92, y: wy, vx: (rnd() - 0.5) * 60, vy: -30, g: 0, life: 340, col: TT.c, s: 2, layer: 1, core: '#FFFFFF' }); }); }
        Q.at(ts, function () { c.jit = 0; ring(c.x, c.y - 30, 30, 130, 5, TT.c, 380); burst(c.x, c.y - 34, 18 + k * 4, [TT.c, '#FFFFFF', '#FFF6B0'], 170, { life: 560 }); ui.ladder.idx = k; ui.ladder.t0 = ts; ui.ladder.next = false; ui.tplate = { on: true, idx: k, x: 640, y: 446, t0: ts, size: 56 }; actor(S.cap, 'jump', ts); c.glow = 0.3 + k * 0.08; });
        squash(ts, -0.24, 520); shake(ts, 2.5 + k * 0.8, 300); hop(S.cap, ts, 6 + k * 2, 300); crewDo(ts + 80, 'idle', 5 + k);
        Q.at(ts + 30, function () { chip(ts + 30, 'x' + F.fmt(TT.luck), null); }); luckCount(ts + 570, prevLuck, TT.luck);
        MARKS.type[k] = ts + 900; T = ts + (lastK ? (TT.luck >= 20 ? 1800 : 1250) : 760); })(i);
      var TTAG = T - 760; if (P.type > 0) Q.at(TTAG, function () { ui.tplate.on = false; ui.luck.tag = P.luck0 >= 1000 ? 'INSANE LUCK!' : P.luck0 >= 100 ? 'AMAZING LUCK!' : P.luck0 >= 20 ? 'NICE LUCK!' : null; ui.luck.tagT0 = TTAG; ui.luck.tagFill = P.luck0 >= 1000 ? ['#FFFFFF', '#FF7AA0'] : P.luck0 >= 100 ? ['#FFFFFF', '#FFE08A'] : ['#FFFFFF', '#7CF0E0']; });
    } else T = kraken();

    /* ---- 3. an event on the chest: THUNDERSTRUCK (starts slow, then comes faster) ---- */
    if (P.strikes > 0) { var t0 = T, gaps = [1500, 1000, 650, 450], ts2 = t0, lv = P.luck0;
      Q.to(S, 'night', 0.8, t0, 500); Q.to(ui.ladder, 'a', 0, t0, 220, F.ei);
      [[350, 90, 60], [800, 520, 90], [1150, 250, 130]].forEach(function (q, k) { Q.at(t0 + q[0], function () { var pts = F.boltPts(q[1], 0, q[1] + (rnd() - 0.5) * 50, q[2] + 40, R(t0) + k * 31, 9); S.bolts.push({ pts: pts, forks: [], age: 0, life: 200, w: 1 + (k > 1 ? 1 : 0), col: '#5CA8FF' }); S.tint.c = '#BFE0FF'; }); Q.tween(t0 + q[0], 220, function (u) { S.tint.a = (0.06 + k * 0.03) * (1 - u); }); }); Q.at(t0, function () { ui.tplate.on = false; ui.luck.tag = null; ui.title = { text: 'THUNDERSTRUCK', t0: t0 + 100, dur: 99999, y: 62, size: 72, fill: ['#FFFFFF', '#7CC8FF', '#FFFFFF'], ink: '#0A1E4A' }; actor(S.cap, 'hit', t0); });
      for (i = 0; i < P.strikes; i++) (function (k) { ts2 += gaps[k]; var now = ts2, from = lv, to = lv * 3; lv = to; (MARKS.strike = MARKS.strike || []).push(now); lightning(now, CHX + (k % 2 ? 190 : -180), k === P.strikes - 1);
        Q.at(now, function () { c.struck = 0.5 + k * 0.5; actor(S.cap, 'hit', now); chip(now + 40, 'x3', null); }); crewDo(now, 'hit', 4); Q.at(now + 600, function () { luckSet(to, 0.6); burst(CHX, GY - 60, 12, ['#5CE06A', '#D8FFDC'], 130, { k: 'plus', g: 60, life: 420 }); }); })(i);
      T = ts2 + 1500; var TQ = T; Q.at(TQ - 500, function () { ui.title.dur = TQ - 300 - ui.title.t0; actor(S.cap, 'idle', TQ - 500); }); Q.to(S, 'night', P.type === 5 ? 1 : 0.35, T - 500, 400); }

    /* ---- 4. THE CLIMB: each tier opens a NEW KIND of effect and keeps the ones below ----
       COMMON the object, UNCOMMON colour + glow, RARE light leaves the chest (rays, a wave on the deck), EPIC gravity + the camera (it floats, punch-in, orbiters),
       LEGENDARY the whole frame + the people (gold sky, the coin geyser, coin rain, cut-in panels), MYTHICAL nature (impact frame, the blood moon rises, the sea, red lightning, the camera pulls BACK),
       CALAMITY the screen itself (the bars slam shut to BLACK, a heartbeat, the black cracks and breaks like glass). No odds line (owner 182): the cause on screen is the LUCK feeding the chest. */
    var tc = T; Q.to(ui.ladder, 'a', 0, tc, 220, F.ei); Q.at(tc, function () { if (ui.tplate) ui.tplate.on = false; ui.luck.tag = null; ui.luck.type = P.type; ui.luck.ev = P.strikes ? 'THUNDERSTRUCK' : null; if (ui.title) ui.title.dur = Math.min(ui.title.dur, tc - ui.title.t0); });
    Q.to(ui.luck, 'big', 0, tc + 60, 320, F.eio); camTo(tc, 460, 320, 220, 4); Q.to(ui.pips, 'a', 1, tc + 260, 240);
    Q.at(tc + 420, function () { ui.word = { on: true, r: 0, t0: tc + 420, dur: 99999, y: 132 }; ui.pips.r = 0; ui.pips.t0 = tc + 420; }); MARKS.rung[0] = tc + 1000; T = tc + 950;
    var camZ = 4, camY = 220, lastCertain = -1; P.steps.forEach(function (st, si) { if (st.certain && st.up) lastCertain = si; });
    var stream = Math.min(0.8, 0.17 * Math.log10(Math.max(1, P.luck)));
    P.steps.forEach(function (st, si) { var tier = st.to, certain = st.certain, toCal = tier === 6, quick = certain && si !== lastCertain, chargeDur = certain ? Math.max(240, 380 - si * 40) : (toCal ? 2500 : 1050 + 190 * tier), wordHold = quick ? 900 : (tier >= 4 ? 1500 : 1000) + 140 * tier, t0 = T, TD = t0 + chargeDur, rc = M.RAR[tier], cur = M.RAR[st.from], z0 = camZ;
      Q.at(t0, function () { ui.pips.next = tier; if (ui.word && ui.word.dur > 9999) ui.word.dur = Math.max(300, t0 + 200 - ui.word.t0); });
      /* CHARGE: the luck pours from the counter into the lock, light is drawn in, the chest crouches and trembles */
      function chargeFx(u) { var p = heartXY(), n = (0.22 + 0.6 * u) * (certain ? 1.6 : 1), a, rr;
        if (rnd() < n) { a = rnd() * Math.PI * 2; rr = 70 + rnd() * 70; S.parts.add({ k: 'mote', x0: p[0] + Math.cos(a) * rr, y0: p[1] + Math.sin(a) * rr * 0.75, tx: p[0], ty: p[1], x: -99, y: -99, life: 300 + rnd() * 260, ph: rnd() * 6, wob: 5, col: rnd() < 0.5 ? cur.hi : cur.c, col2: '#FFFFFF', s: rnd() < 0.3 ? 3 : 2, layer: 1 }); }
        if (rnd() < stream * (0.5 + u)) { var lw = luckWorld(); S.parts.add({ k: 'mote', x0: lw[0] + (rnd() - 0.5) * 24, y0: lw[1] + (rnd() - 0.5) * 8, tx: p[0], ty: p[1], x: -99, y: -99, life: 380 + rnd() * 200, ph: rnd() * 6, wob: 7, col: rnd() < 0.3 ? '#D8FFDC' : '#5CE06A', col2: '#D8FFDC', s: rnd() < 0.4 ? 3 : 2, layer: 1 }); }
        c.jit = (0.7 + tier * 0.28) * u * u; c.sy = 1 - 0.085 * F.ei(u); c.sx = 1 + 0.06 * F.ei(u); c.glow = lerp(GLOW[st.from], Math.min(1.2, GLOW[st.from] + 0.5), u); c.gap = (u > 0.62 && (Math.floor(S.amb / 66) % 2)) ? 1 : 0; ui.luck.hot = stream > 0 ? 0.3 + u : 0; if (!certain) { S.vig = F.eio(u); S.cam.z = z0 + 0.3 * F.eio(u); } }
      Q.tween(t0, chargeDur, function (u) { chargeFx(u); });
      if (tap && !certain) Q.gates.push({ t: TD, auto: 3000, fx: function () { chargeFx(1); ui.tap = true; }, done: function () { ui.tap = false; } });
      Q.at(TD, function () { ui.luck.hot = tier >= 5 && st.up ? 0.5 : 0; });
      if (toCal && st.up) { T = calamity(TD); return; }
      if (!st.up) { T = TD; return; }
      var hs = certain ? 50 : tier === 5 ? 200 : 90 + 12 * tier, TB = TD + hs;
      Q.at(TD, function () { c.sil = 1; c.jit = 0; c.gap = 0; S.freeze = true; if (tier === 5) { S.mono.a = 1; S.mono.c = '#D01848'; S.lines = 0.9; S.linesCol = '#0A0206'; } });
      if (tier === 5) HOLDS.push({ t0: TD, t1: TB, name: 'MYTHICAL: the impact frame (the picture freezes in two tones of crimson)' });
      if (!certain) { Q.to(S, 'vig', 0, TB, 140, F.eo); if (tier < 3) Q.to(S.cam, 'z', z0, TB, 180, F.eo); }
      Q.at(TB, function () { var p = heartXY(), fl = S.flood; c.sil = 0; S.freeze = false; S.mono.a = 0; c.rar = tier; luckPop(0.22 + tier * 0.04);
        if (flood) { fl.prev = fl.r; fl.prevLv = fl.lv; fl.r = tier; fl.lv = LV[tier]; fl.wipe = 0; S.rays.a = RAYA[tier]; S.rays.b = RAYB[tier]; }
        S.pool = POOL[tier]; c.aura = AURA[tier]; c.glow = GLOW[tier]; c.gap = 6; c.beam = tier >= 2 ? 1 : 0.6; c.beamW = 0.7 + tier * 0.12; c.bob = tier >= 3 ? 2 : 0;
        burst(p[0], p[1] - 10, 26 + tier * 10, [rc.c, rc.hi, rc.f[2], '#FFFFFF'], 150 + tier * 26, { life: 520 + tier * 40 }); burst(p[0], p[1] - 16, 6 + tier * 2, [rc.hi], 110, { k: 'plus', g: 30, life: 560 });
        ring(p[0], p[1] - 14, 20, 150 + tier * 12, 5, rc.hi, 420);
        if (tier >= 2) ring(c.x, c.y + 2, 30, 230, 4, rc.c, 620, true);                                        // RARE: the light leaves the chest and runs over the deck
        if (tier >= 3) { ring(p[0], p[1] - 14, 10, 110, 3, rc.c, 520); S.orb = tier; c.arc = tier >= 5 ? 2 : 1; c.arcCol = tier >= 5 ? '#FF8AA8' : tier === 4 ? '#FFF6B0' : '#D0A0FF'; }
        ui.pips.r = tier; ui.pips.t0 = TB; ui.pips.next = -1; actor(S.cap, tier >= 4 ? 'victory' : 'jump', TB);
        if (tier === 4) { S.linesCol = rc.hi; }
        if (tier === 5) { S.linesCol = rc.hi; S.night = 1; S.moon = 1; S.moonRed = 1; S.moonBig = 1; S.moonUp = 0; c.beam = 0; } });
      if (flood) Q.to(S.flood, 'wipe', 1, TB, tier >= 4 ? 520 : 400, F.eo);
      squash(TB, -0.22 - tier * 0.02, 560); shake(TB, 2 + tier * 1.3, 340 + tier * 30); hop(S.cap, TB, 6 + tier * 2, 320);
      if (tier !== 5) crewDo(TB + 70, tier >= 4 ? 'victory' : 'idle', 5 + tier * 2);
      if (tier !== 4) { Q.tween(TB, 340, function (u) { c.gap = u < 0.3 ? 6 : u < 0.6 ? 3 : u < 0.85 ? 1 : 0; }); Q.to(c, 'beam', 0, TB + 120, 520, F.ei); }
      var base = LIFT[tier]; Q.tween(TB, 520, function (u) { var from = LIFT[st.from]; c.lift = lerp(from, base, F.eb(u, 1.6)) + Math.sin(Math.min(1, u * 1.5) * Math.PI) * (5 + tier * 1.5); if (u >= 1) c.lift = base; });
      if (tier === 3) { camZ = 5; camY = 214; camTo(TB, 200, 320, camY, 5, F.eo); Q.tween(TB, 520, function (u) { S.lines = 0.55 * (1 - u); }); Q.at(TB, function () { S.linesCol = rc.hi; }); }
      if (tier === 4) { camZ = 5; camY = 214 - (LIFT[4] - 14); camTo(TB, 300, 320, camY, 5, F.eo); Q.tween(TB, 420, function (u) { S.cam.z = camZ + 0.5 * Math.sin(u * Math.PI) * (1 - u); if (u >= 1) S.cam.z = camZ; }); Q.tween(TB, 640, function (u) { S.lines = 0.6 * (1 - u); });
        /* LEGENDARY: the lid cannot hold it: a geyser of coins, then gold rains over the whole deck for as long as the chest stays gold */
        Q.to(S, 'letter', 1, TB, 320); var gey = quick ? 520 : 1250;
        Q.tween(TB, gey, function (u) { c.gap = 4 + (Math.floor(S.amb / 50) % 2) * 3; c.beam = 1; if (u >= 1) { c.gap = 0; c.beam = 0.4; } var p = heartXY(); for (var q = 0; q < 2; q++) S.parts.add({ k: 'coin', x: p[0] + (rnd() - 0.5) * 40, y: p[1] - 16, vx: (rnd() - 0.5) * 330, vy: -(300 + rnd() * 330), g: 640, life: 1700 + rnd() * 700, ph: rnd() * 4, floor: GY + 2 + rnd() * 18, layer: rnd() < 0.5 ? 1 : 0 }); });
        Q.tween(TB + 500, 99999999, function () { if (S.chest.rar === 4 && !S.chest.open && rnd() < 0.2) S.parts.add({ k: 'coin', x: CHX + (rnd() - 0.5) * 300, y: c.y - c.lift - 150 - rnd() * 20, vx: (rnd() - 0.5) * 20, vy: 60 + rnd() * 60, g: 300, life: 1600, ph: rnd() * 4, floor: GY + 2 + rnd() * 18, layer: rnd() < 0.4 ? -1 : 1 }); });
        if (!quick) panels(TB + 380, 4, 1150); }
      if (tier === 5) { /* MYTHICAL: nature answers. The blood moon climbs behind the chest, the sea stands up, red lightning walks onto the chest; the camera pulls BACK to show how big it is */
        Q.to(S, 'moonUp', 1, TB, 1100, F.eo); Q.to(S.sea, 'rise', 1, TB + 200, 1100); Q.to(S, 'letter', 1, TB, 300);
        camZ = 4; camY = 200; camTo(TB, 520, 320, 172, 3, F.eo); camTo(TB + 1300, 1900, 320, camY, 4, F.eio); Q.tween(TB, 700, function (u) { S.lines = 0.7 * (1 - u); });
        S.crew.forEach(function (a, k) { Q.at(TB + 60 + k * 90, function () { actor(a, 'hit', TB + 60 + k * 90); }); }); Q.tween(TB + 60, 420, function (u) { S.crew.forEach(function (a, k) { a.x = lerp(168 - k * 42, 156 - k * 42, F.eo(u)); }); });
        [520, 860, 1120].forEach(function (dt, bk) { var tt = TB + dt; Q.at(tt, function () { var tx = c.x + (bk - 1) * 14, ty = c.y - c.lift - 62, x0 = CHX + (bk - 1) * 150, pts = F.boltPts(x0, 20, tx, ty, R(tt), 18), forks = []; for (var q = 3; q < pts.length - 2; q += 3) forks.push(F.boltPts(pts[q][0], pts[q][1], pts[q][0] + (rnd() - 0.5) * 80, pts[q][1] + 26 + rnd() * 30, R(tt) + q, 7)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 280, w: bk === 2 ? 4 : 3, col: '#FF2E63' }); burst(tx, ty + 8, 22, ['#FFFFFF', '#FFD0DC', '#FF2E63'], 220, { life: 480, g: 240 }); ring(tx, ty + 14, 8, 70, 4, '#FFD0DC', 300); c.sil = 1; luckPop(0.3); });
          Q.at(tt + 80, function () { c.sil = 0; }); Q.tween(tt, 380, function (u) { c.jit = 3 * (1 - u); }); shake(tt, 5 + bk, 360); });
        Q.tween(TB, 99999999, function () { if (S.chest.rar === 5 && rnd() < 0.34) S.parts.add({ k: 'sq', x: CHX + (rnd() - 0.5) * 300, y: GY + 10 - rnd() * 60, vx: (rnd() - 0.5) * 16, vy: -40 - rnd() * 60, g: -20, life: 900 + rnd() * 800, col: rnd() < 0.5 ? '#FF2E63' : '#FFD0DC', s: rnd() < 0.3 ? 2 : 1, layer: rnd() < 0.5 ? -1 : 1 }); });
        panels(TB + 1350, 5, 1250, ['!!!', '!?!', '...']); }
      Q.at(TB + 150, function () { ui.word = { on: true, r: tier, t0: TB + 150, dur: wordHold + 120, y: 132 }; }); if (tier < 4) Q.at(TB + 420, function () { actor(S.cap, 'idle', TB + 420); });
      MARKS.rung[tier] = TB + 150 + Math.min(tier === 5 ? 1500 : 700, wordHold * 0.6); T = TB + 150 + wordHold + (certain ? 0 : 220) + (tier === 5 ? 900 : 0); });

    /* ---- 5. the lid opens: THE WEAPON ---- */
    var TD = T, rr = P.rarity, rcw = M.RAR[rr], wlen = rr === 6 ? 84 : 64, tlen = 104; MARKS.open = TD + 240;
    Q.at(TD, function () { var p = heartXY(); c.jit = 0; ui.luck.hot = 0; ui.pips.next = -1; ring(p[0], p[1], 6, 30, 3, rcw.hi, 260); if (ui.word) ui.word.dur = Math.min(ui.word.dur, Math.max(200, TD + 150 - ui.word.t0)); });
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
    Q.at(TD + 560, function () { ui.card = { on: true, t0: TD + 560, r: rr, name: P.name, oneIn: P.oneInRar, mini: 0 }; });
    MARKS.weapon = TD + 1500; T = TD + 960 + 950 + rr * 230;

    /* ---- 6. THE GRADE = THE TEMPER (owner 182 picked it): the weapon lies flat and the heat runs along it, F at the grip to S at the tip. Never rushed; slower after a top rarity ---- */
    var TG = T, slow = (rr <= 1 ? 0.78 : 1) + 0.035 * rr, G = ui.grade, wyT = GY - LIFT[rr] - 140, GM = U.GMAT, box = ST.weaponBox(P.weapon, tlen, 90); if (box.h > 52) { tlen = Math.max(40, Math.floor(tlen * 52 / box.h)); box = ST.weaponBox(P.weapon, tlen, 90); }
    Q.tween(TG, 130, function (u) { wp.sx = 1 - u; }); Q.at(TG + 130, function () { wp.ang = 90; wp.len = tlen; wp.x = c.x - R(box.dx); wp.aura = 0; wp.temper = 1 / 7; wp.heat = 0; wp.temperCol = GM[0][2]; wp.sil = 1; G.idx = 0; G.fill = 0; G.power = P.powerF; G.t0 = TG + 300; G.pt0 = TG + 300; });
    Q.tween(TG + 130, 170, function (u) { wp.sx = F.eb(u, 1.4); wp.y = lerp(wy1, wyT - R(box.dy), F.eo(u)); if (u >= 1) wp.sx = 1; }); Q.at(TG + 260, function () { wp.sil = 0; });
    camTo(TG, 420, 320, wyT + 29, 5); Q.tween(TG, 260, function (u) { if (ui.card) ui.card.mini = u; }); Q.to(G, 'a', 1, TG + 220, 240); Q.to(ui.pips, 'a', 0, TG, 200, F.ei); Q.to(c, 'beam', 0.3, TG, 300);
    function frontXY() { var tp = wp.tp; return tp && tp.w ? [tp.x0 + tp.w * clamp(wp.temper, 0, 1), tp.y0 + tp.h / 2] : [wp.x, wp.y]; }
    T = TG + 700;
    P.gsteps.forEach(function (gs, j) { var cd = (420 + 60 * j) * slow, t0 = T, te = t0 + cd, mat = GM[gs.to];
      /* the heat creeps into the next segment, wavering; it either takes (the segment locks, POWER jumps) or dies back (steam) */
      Q.tween(t0, cd, function (u) { G.fill = clamp(0.9 * F.eio(u) + 0.05 * Math.sin(u * 23) * u, 0, 0.96); G.hot = u > 0.3; wp.heat = 1; wp.temper = (gs.from + 1 + G.fill) / 7; wp.jit = u * (0.6 + j * 0.15); var f = frontXY(); if (rnd() < 0.3 + 0.5 * u) S.parts.add({ k: 'sq', x: f[0], y: f[1] + (rnd() - 0.5) * 10, vx: -(20 + rnd() * 60), vy: -(20 + rnd() * 70), g: 200, life: 260 + rnd() * 240, col: rnd() < 0.5 ? '#FFFFFF' : mat[2], col2: mat[1], s: rnd() < 0.3 ? 2 : 1, layer: 1 }); });
      if (gs.up) { Q.at(te, function () { G.idx = gs.to; G.fill = 0; G.t0 = te; G.hot = false; G.pt0 = te; wp.jit = 0; wp.heat = 0; wp.temper = (gs.to + 1) / 7; wp.temperCol = mat[2]; wp.sil = 1; var f = frontXY(); burst(f[0], f[1], 14 + j * 6, [mat[2], '#FFFFFF', rcw.hi], 150 + j * 22, { life: 480 }); ring(f[0], f[1], 6, 44 + j * 8, 3, '#FFFFFF', 300); if (gs.to >= 4) ring(wp.x, wp.y, 20, 110 + j * 10, 3, mat[2], 380); });
        Q.at(te + 70, function () { wp.sil = 0; });
        Q.tween(te, 260, function (u) { var to = R(P.base * M.GMUL[gs.to]), from = R(P.base * M.GMUL[gs.from]); G.power = R(lerp(from, to, F.eo(u))); }); shake(te, 1.5 + j * 0.8, 260); MARKS.grade[gs.to] = te + 220; T = te + (170 + 22 * j) * slow; }
      else { Q.at(te, function () { G.hot = false; wp.heat = 0; wp.jit = 0; var f = frontXY(); for (var q = 0; q < 12; q++) S.parts.add({ k: 'sq', x: f[0] - rnd() * 8, y: f[1] + (rnd() - 0.5) * 8, vx: (rnd() - 0.5) * 30, vy: -(30 + rnd() * 50), g: -20, life: 500 + rnd() * 300, col: '#C8D0DC', col2: '#6A7288', s: 2, layer: 1 }); });
        Q.tween(te, 320, function (u) { G.fill = 0.9 * (1 - F.eo(u)); wp.temper = (gs.from + 1 + G.fill) / 7; }); T = te + 420; } });
    var TS = T, g = P.grade; MARKS.seal = TS + 700;
    Q.at(TS, function () { G.hot = false; ui.seal = { on: true, g: g, x: 1086, y: 216, s: 2, t0: TS }; });
    Q.at(TS + 150, function () { var m = GM[g], p = [c.x + 90, wyT]; burst(p[0], p[1], 14 + g * 6, [m[2], '#FFFFFF', m[1]], 170 + g * 20, { life: 560 }); if (g >= 5) { coins(c.x, c.y - c.lift - 40, 10 + (g - 4) * 14, 400); S.linesCol = g >= 6 ? '#FFFFFF' : '#FFF6B0'; actor(S.cap, 'victory', TS + 150); } if (g >= 6 && rr < 6) { S.rays.a = 1; S.rays.b = 1; } }); shake(TS + 150, 2.5 + g * 0.9, 340);
    if (g >= 5) { Q.tween(TS + 150, 700, function (u) { S.lines = (g >= 6 ? 0.7 : 0.4) * (1 - u); }); crewDo(TS + 200, 'victory', 10); hop(S.cap, TS + 150, 12, 340); }
    T = TS + 850 + g * 90 + (rr >= 4 ? 200 : 0);

    /* ---- 7. THE END: the hero pose, the power kept on screen, EQUIP NOW / COLLECT; it waits for the player ---- */
    var TE = T, hl = Math.min(wlen, 72); MARKS.end0 = TE;
    Q.to(G, 'a', 0, TE, 200, F.ei); Q.at(TE + 80, function () { if (ui.seal) ui.seal.on = false; ui.card.out = TE + 80; ui.luck.on = false; });
    camTo(TE, 620, 372, 220, 4); Q.to(c, 'lift', 0, TE, 460, F.eio); Q.at(TE, function () { c.bob = 0; wp.jit = 0; S.orb = 0; }); Q.to(S.sea, 'spout', 0, TE, 400); Q.to(c, 'beam', 0.4, TE, 400);
    Q.tween(TE, 380, function (u) { S.cap.x = lerp(214, 256, F.eio(u)); S.cap.hop = Math.sin(u * Math.PI) * 16; if (u >= 1) S.cap.hop = 0; });
    Q.at(TE, function () { wp.temper = -1; wp.aura = 1; }); Q.tween(TE, 130, function (u) { wp.sx = 1 - u; }); Q.at(TE + 130, function () { wp.ang = 0; wp.len = hl; });
    Q.tween(TE + 130, 330, function (u) { var tx = 257, ty = GY + 2 - 60; wp.sx = Math.min(1, u * 3); wp.x = lerp(c.x, tx, F.ei(u)); wp.y = lerp(wyT - R(box.dy), ty, F.ei(u)) - Math.sin(u * Math.PI) * 26; wp.bobY = 0; });
    Q.at(TE + 460, function () { wp.on = false; S.cap.hold = P.weapon; S.cap.holdLen = hl; S.cap.holdAura = [rcw.f[2], rcw.c]; S.cap.front = true; actor(S.cap, 'victory', TE + 460); var hx = 257, hy = GY - 60; burst(hx, hy, 24 + rr * 6, [rcw.c, rcw.hi, '#FFFFFF'], 200, { life: 600 }); ring(hx, hy, 14, 120, 5, rcw.hi, 420); if (S.rays.b < 0.5 && rr < 6) S.rays.b = 0.5; });
    shake(TE + 460, 3 + rr * 0.6, 320); hop(S.cap, TE + 460, 10, 300);
    Q.at(TE + 620, function () { ui.end = { on: true, t0: TE + 620, plan: P, btnAt: 2500, hover: null, choice: null }; ui.skip = false; });
    Q.tween(TE + 620, 99999999, function () { var a = S.cap; if (S.t - a.t0 > 2600 && !ui.end.choice) { actor(a, 'victory', S.t); a.hop = 0; } if (rnd() < 0.1) { S.parts.add({ k: 'plus', x: 257 + (rnd() - 0.5) * 60, y: GY - 60 - rnd() * 70, vx: 0, vy: -10, g: 0, life: 460, col: rcw.hi, s: rnd() < 0.4 ? 2 : 1, layer: 1, core: '#FFFFFF' }); } if (rr >= 4 && rnd() < 0.06) coins(c.x, c.y - 40, 1, 300); });
    MARKS.end = TE + 620 + 2600; DUR = TE + 620 + 2500 + 260; Q.seal();
  }

  /* the KRAKEN'S GIFT: stillness, one teal eye, the arms, the chest held high (the ladder runs to 6 of 6), set down gently */
  function kraken() { var c = S.chest, ui = S.ui, T;
    Q.at(3000, function () { S.cap.flip = true; S.crew.forEach(function (a) { a.flip = true; }); }); Q.at(4300, function () { S.cap.flip = false; S.crew.forEach(function (a) { a.flip = false; }); });
    Q.to(S, 'night', 1, 1200, 1100, F.eio); Q.to(S, 'moon', 1, 1500, 900); Q.to(S, 'letter', 0.5, 1200, 700);
    HOLDS.push({ t0: 2300, t1: 2800, name: 'the sea goes still (held breath before the eye)' });
    Q.to(S.kr, 'eye', 1, 2800, 1100, F.eio); Q.at(3100, function () { actor(S.cap, 'jump', 3100); }); hop(S.cap, 3100, 9, 320); Q.tween(3100, 400, function (u) { S.cap.x = lerp(214, 204, F.eo(u)); }); Q.at(3700, function () { actor(S.cap, 'idle', 3700); });
    S.crew.forEach(function (a, k) { hop(a, 3200 + k * 120, 8, 320); });
    Q.to(S.kr, 'arms', 1, 4100, 1500, function (u) { return u; }); Q.tween(4100, 1500, function (u) { S.shake = 1.5 * Math.sin(u * Math.PI); if (rnd() < 0.5) S.parts.add({ k: 'drop', x: rnd() * 640, y: 150 + rnd() * 60, vx: 0, vy: 30, g: 400, life: 600, col: '#7CF0E0', layer: -1 }); if (u >= 1) S.shake = 0; });
    Q.at(5300, function () { c.on = true; c.type = 'kraken'; c.rar = 0; c.glow = 0.5; S.kr.gift = 0; });
    Q.to(S.kr, 'gift', 0.45, 5300, 1500, function (u) { return u; }); camTo(5500, 900, 392, 178, 3, F.eio); camTo(7000, 1700, 320, 176, 3, F.eio);
    Q.tween(5300, 3400, function () { var p = ST.giftPos(S); c.x = R(p[0]); c.y = R(p[1]); if (rnd() < 0.5) S.parts.add({ k: 'drop', x: c.x + (rnd() - 0.5) * 70, y: c.y - rnd() * 40, vx: 0, vy: 50, g: 500, life: 700, col: '#7CF0E0', layer: 1 }); });
    Q.to(ui.ladder, 'a', 1, 5500, 240); Q.at(5500, function () { ui.ladder.idx = 0; ui.ladder.t0 = 5500; });
    for (var i = 1; i <= 5; i++) (function (k) { var t = 5760 + (k - 1) * 190; Q.at(t, function () { ui.ladder.idx = k; ui.ladder.t0 = t; if (k === 5) { ui.tplate = { on: true, idx: 5, x: 640, y: 560, t0: t, size: 72, sub: 'THE RAREST OF SIX' }; S.shake = 3; } }); })(i);
    Q.to(S, 'shake', 0, 6540, 300);
    
    Q.to(S.kr, 'gift', 1, 7000, 1700, function (u) { return u; });
    Q.at(7850, function () { ui.tplate.on = false; });   /* the name leaves before the chest comes down through it */
    T = 8700; Q.at(T, function () { c.x = CHX; c.y = GY; ring(CHX, GY + 2, 24, 130, 5, '#7CF0E0', 420, true); burst(CHX, GY, 22, ['#7CF0E0', '#E8FFF9', '#19D3C5'], 150, { life: 560, g: 200, up: 50 }); S.pool = 0.5; actor(S.cap, 'jump', T); });
    squash(T, 0.2, 560); shake(T, 3.5, 360); hop(S.cap, T, 8, 300);
    Q.to(S.kr, 'giftOut', 1, T + 250, 950, function (u) { return u; }); Q.at(T + 1250, function () { S.kr.gift = -1; }); Q.to(S.kr, 'look', 1, T, 600);
    
    /* (owner 182: "why is the tentacle there at all times") the kraken has done its job: the arms sink, the eye closes */
    Q.to(S.kr, 'arms', 0, T + 1000, 1100, F.ei); Q.to(S.kr, 'eye', 0, T + 1500, 700, F.ei);
    Q.at(T + 500, function () { actor(S.cap, 'idle', T + 500); });
    /* now the LUCK: it counts up the whole ladder in one breath, popping higher each time */
    Q.at(T + 250, function () { ui.tplate.on = false; ui.luck.on = true; luckSet(1, 0.4); });
    [4, 20, 100, 1000, 10000].forEach(function (v, k) { Q.at(T + 520 + k * 210, function () { luckSet(v, 0.3 + k * 0.14); burst(CHX, GY - 70, 8 + k * 3, ['#5CE06A', '#D8FFDC'], 130 + k * 20, { k: 'plus', g: 60, life: 420 }); }); });
    Q.at(T + 1750, function () { ui.luck.tag = 'INSANE LUCK!'; ui.luck.tagT0 = T + 1750; ui.luck.tagFill = ['#FFFFFF', '#FF7AA0']; });
    [2150, 2350, 2550, 2750].forEach(function (d, k) { Q.at(T + d, function () { burst(CHX + (k % 2 ? 26 : -26), GY - 50 - (k % 3) * 8, 4, ['#5CE06A', '#D8FFDC', '#FFFFFF'], 60, { k: 'plus', g: -30, life: 560 }); }); });
    MARKS.type[5] = T + 2100; return T + 2900; }

  /* CALAMITY breaks the SCREEN (owner 182: "perhaps a black screen, with some CRAZY cinematic"): the bars slam shut, black, the heart of the chest beats twice in the dark,
     on the third beat it turns teal and the black CRACKS, then the black breaks like glass and falls away from a different world: an eclipse, the maelstrom, the chest on a spout, rain falling UP */
  function calamity(TD) { var c = S.chest, ui = S.ui, rc = M.RAR[6], fl = S.flood;
    Q.at(TD, function () { c.jit = 0; c.gap = 0; c.sil = 1; S.freeze = true; c.sx = 1; c.sy = 1; if (ui.word) ui.word.dur = Math.min(ui.word.dur, TD - ui.word.t0 + 60); });
    Q.to(S, 'letter', 4.3, TD + 60, 170, F.ei);                                                                   // the letterbox bars slam shut
    var TK = TD + 300; Q.at(TK, function () { S.black = 1; S.letter = 0; S.vig = 0; ui.hide = true; c.sil = 0; S.freeze = false; S.parts.a.length = 0; S.bolts.length = 0; S.ringFx.length = 0; S.lines = 0; S.shake = 0; S.beat = 0; S.crack = 0; var p = heartXY(), r = ST.camRect(S); S.shC = [(p[0] - r.x) * r.z / 2, (p[1] - r.y) * r.z / 2]; });
    HOLDS.push({ t0: TK, t1: TK + 1750, name: 'CALAMITY: the black screen (only the heart of the chest beats; planned held breath)' });
    function beat(t, teal) { Q.at(t, function () { var p = heartXY(); if (teal) c.rar = 6; ring(p[0], p[1], 6, teal ? 90 : 46, 2, teal ? '#19D3C5' : '#8A0C30', teal ? 520 : 420, false, true); }); Q.tween(t, 360, function (u) { S.beat = Math.exp(-u * 5) * (1 + 0.5 * Math.sin(u * 20)); if (u >= 1) S.beat = 0; }); shake(t, teal ? 3 : 1.2, 200); }
    beat(TK + 420); beat(TK + 1080); var TC = TK + 1750; beat(TC, true);
    /* the cracks run out from the heart in three jolts */
    [[0, 0.22], [210, 0.5], [400, 1]].forEach(function (q, k) { Q.at(TC + 60 + q[0], function () { S.crack = q[1]; var p = heartXY(); for (var i = 0; i < 8 + k * 6; i++) S.parts.add({ k: 'sq', x: p[0] + (rnd() - 0.5) * 30 * (k + 1), y: p[1] + (rnd() - 0.5) * 20 * (k + 1), vx: (rnd() - 0.5) * 120, vy: (rnd() - 0.5) * 120, g: 200, life: 300 + rnd() * 300, col: rnd() < 0.5 ? '#E8FFF9' : '#19D3C5', s: 1, layer: 2 }); }); shake(TC + 60 + q[0], 2 + k * 2, 180); });
    var TB = TC + 760; MARKS.calBreak = TB; MARKS.calBlack = TK + 1200; MARKS.calCrack = TC + 600;
    Q.at(TB, function () { var p; S.black = 0; S.shatter = 0; S.crack = 0; S.mono.a = 0; fl.prev = 6; fl.prevLv = 1; fl.r = 6; fl.lv = 1; fl.wipe = 1; S.rays.a = 0; S.rays.b = 0; S.night = 1; S.moon = 0; S.moonBig = 0; S.sea.rise = 0; S.eclipse = 1; S.orb = 6; c.arc = 2; c.arcCol = '#7CF0E0'; c.aura = 3; c.glow = 0.8; c.bob = 2; c.dark = 0; S.pool = 0.8; S.linesCol = '#E8FFF9'; S.cam.x = 320; S.cam.y = 180; S.cam.z = 2; c.lift = 22; S.letter = 1; ui.luck.hot = 0.6;
      p = heartXY(); burst(p[0], p[1], 80, ['#E8FFF9', '#19D3C5', '#7CF0E0', '#0E7C88'], 320, { life: 900, g: 120 }); ring(p[0], p[1], 20, 300, 6, '#E8FFF9', 700); ring(p[0], p[1], 10, 220, 4, '#19D3C5', 860); ui.pips.r = 6; ui.pips.t0 = TB; ui.pips.next = -1; actor(S.cap, 'jump', TB); luckPop(0.5); });
    Q.at(TB + 420, function () { ui.hide = false; }); Q.to(S, 'shatter', 1, TB, 950, function (u) { return u; }); Q.at(TB + 960, function () { S.shatter = -1; });
    camTo(TB + 700, 1500, 320, 156, 3, F.eio); Q.to(c, 'lift', 60, TB + 80, 1100, F.eio);
    /* the wide has shown the new world; now PUNCH in so the chest is big under its word (lead, army round 1: chests were too small at the climaxes) */
    camTo(TB + 2300, 220, 320, 164, 4, F.eo); shake(TB + 2300, 6, 380); Q.tween(TB + 2300, 520, function (u) { S.lines = 0.6 * (1 - u); }); Q.to(S.sea, 'spout', 1, TB + 80, 1000, F.eio); shake(TB, 10, 1400); Q.tween(TB, 1000, function (u) { S.lines = 0.7 * (1 - u); }); squash(TB, -0.3, 600);
    S.crew.forEach(function (a, k) { hop(a, TB + 100 + k * 90, 12, 360); }); hop(S.cap, TB, 14, 360);
    /* while it is CALAMITY: foam torn off the maelstrom, and the rain falls UP */
    Q.tween(TB, 99999999, function () { if (S.flood.r !== 6) return; if (rnd() < 0.5) S.parts.add({ k: 'sq', x: rnd() * 640, y: 222 - rnd() * 8, vx: (rnd() - 0.5) * 40, vy: -60 - rnd() * 90, g: 260, life: 700 + rnd() * 500, col: rnd() < 0.5 ? '#E8FFF9' : '#7CF0E0', s: rnd() < 0.3 ? 3 : 2, layer: -1 });
      for (var q = 0; q < 2; q++) S.parts.add({ k: 'drop', x: rnd() * 640, y: 150 + rnd() * 210, vx: 0, vy: -(150 + rnd() * 120), g: -200, life: 500 + rnd() * 400, col: rnd() < 0.3 ? '#E8FFF9' : '#19D3C5', layer: rnd() < 0.5 ? -1 : 1 }); });
    [1150, 1700].forEach(function (dt, bk) { var tt = TB + dt; Q.at(tt, function () { var tx = c.x, ty = c.y - c.lift - 62, pts = F.boltPts(320 + (bk ? 40 : -40), 78, tx, ty, R(tt), 14), forks = []; for (var q = 2; q < pts.length - 1; q += 2) forks.push(F.boltPts(pts[q][0], pts[q][1], pts[q][0] + (rnd() - 0.5) * 100, pts[q][1] + 20 + rnd() * 30, R(tt) + q, 7)); S.bolts.push({ pts: pts, forks: forks, age: 0, life: 300, w: 3, col: '#19D3C5' }); burst(tx, ty + 8, 20, ['#FFFFFF', '#E8FFF9', '#19D3C5'], 220, { life: 480, g: 240 }); c.sil = 1; luckPop(0.3); }); Q.at(tt + 80, function () { c.sil = 0; }); shake(tt, 5, 340); });
    Q.at(TB + 1150, function () { ui.word = { on: true, r: 6, t0: TB + 1150, dur: 3000, y: 138, sub: 'BEYOND MYTHICAL' }; });
    panels(TB + 2300, 6, 1300, ['!!!', '?!?!', '...']); Q.at(TB + 1500, function () { actor(S.cap, 'idle', TB + 1500); });
    MARKS.rung[6] = TB + 2900; MARKS.calWide = TB + 1700; return TB + 1150 + 3000 + 300; }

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
      if (S.ui.skip && S.t > 400) { RV.skip(); return 'skip'; } return null; },
    hover: function (x, y) { if (!S) return null; var en = S.ui.end; if (!en || !en.on) return null; var b = U.buttons, hit = null; ['equip', 'collect'].forEach(function (k) { var r = b[k]; if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) hit = k; }); en.hover = hit; return hit; }
  };
  RV._S = function () { return S; };
  RV.bench = function (n) { var t0 = performance.now(); for (var i = 0; i < n; i++) { S.amb += 16; render(); } return (performance.now() - t0) / n; };
  RV.init = function (canvas, cb) { V = canvas.getContext('2d'); ST.init(function () { RV.ready = true; requestAnimationFrame(frame); if (cb) cb(); }); };
})();
