/* THE FIGHT PAGE, round two (2026-12-14). An idle farm duel with ONE rule: TAP WHEN IT IS WHITE.
   window.PAGE_FIGHT = { open(stage, api), close(), test: { fast, state, kill, boss, auto, ... } }.
   Needs (script tags, in this order): ../shared/state.js, ../shared/shell.js, ../shared/people.js. Reads NOTES.md for what is what.
   All numbers are placeholders and live in KNOB. Logic runs on a fixed clock and never touches the screen (emit -> view), so a robot can play
   200 kills in a blink (test.auto / test.perfect / test.blind). */
(function () {
  'use strict';
  var KNOB = {
    blow: 0.6,            /* seconds between the hero's blows */
    runIn: 0.5, gap: 0.2, /* the next enemy walks in; pause after a kill */
    superNeed: 8, superMult: 2.6, superTapMult: 3.2, autoSuperWait: 1.2,   /* blows to charge; a tapped super is bigger and sooner */
    tell: 0.6, tellChance: 0.4, tellAt: [0.7, 1.3],                        /* the white wind-up of a normal enemy */
    parryMult: 2.5, parryBeli: 0.2, bossParryMult: 5, tapCool: 0.45,       /* a parry: counter hit, bonus Beli; a tap on nothing rests the button */
    crewEvery: 5, heal: 0.08, stage: 10, rich: 1 / 14, richMult: 5,
    rallyAt: 0.14, rallyFly: [1.05, 0.85, 0.7], rallyWhite: 0.5,
    upPrice: 2540000,     /* placeholder price of the next attack upgrade: the NEXT hint lights when the player can pay it */
    islands: [
      { name: 'BRASSGATE HARBOUR', bg: 'harbour', foes: ['recruit', 'cadet', 'fencer', 'taxsgt', 'officer'], hp: 450, dmg: 70, bounty: 900,
        boss: { id: 'brasswick', short: 'BRASSWICK', hp: 3300, dmg: 125, bounty: 50000, every: 4.6, line2: 'THE BELL CRACKS!', crew: 'brakka' } },
      { name: 'STORM REEF', bg: 'reef', foes: ['lancer', 'spitter', 'urchin', 'tidemonk', 'carapace'], hp: 500, dmg: 105, bounty: 1500,
        boss: { id: 'leviathan', short: 'THE LEVIATHAN', hp: 4600, dmg: 310, bounty: 120000, every: 4.2, line2: 'THE LEVIATHAN RAGES!', crew: 'tide' } }
    ]
  };
  var P, SH, PL, host, cv, ctx, hud = {}, raf = 0, opened = false, lastNow = 0, speed = 1, fast = 1, paused = false;
  var OPT = { hud: 'A', tell: 'D', pay: 'C' };
  var S = null, V = null, HND = {}, LENS = {}, uid = 0;
  var HX = -50, FX = 26, PX = 92, HXB = -106, BX = 28, STEP = 180, BOSSY = 36;

  /* ------------------------------------------------------------------ helpers */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(p) { p = clamp(p, 0, 1); return 1 - (1 - p) * (1 - p); }
  function hs(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rnd() { S.seed = (S.seed * 1664525 + 1013904223) >>> 0; return S.seed / 4294967296; }
  function isl(i) { var b = KNOB.islands[i % KNOB.islands.length], m = Math.pow(1.7, Math.floor(i / KNOB.islands.length)); return { n: i + 1, name: b.name, bg: b.bg, foes: b.foes, hp: b.hp * m, dmg: b.dmg * m, bounty: b.bounty * m, boss: b.boss, m: m }; }
  function heroStats() { var u = (PL && PL.upgrades) || {}; return { atk: 60 + 5 * (u['Combat Manual'] === undefined ? 8 : u['Combat Manual']), hp: 580 + 30 * (u['Iron Will'] === undefined ? 14 : u['Iron Will']) }; }
  function handle(kind, id, ph) { var k = kind + id + (ph || ''); if (HND[k]) return HND[k]; var h = kind === 'me' ? P.avatar(PL.look, Object.assign({}, PL.gear, { hat: null })) : kind === 'boss' ? P.boss(id, ph || 1) : kind === 'crew' ? P.crewmate(id) : P.enemy(id); h = Object.assign({}, h); h._u = ++uid; h.big = kind === 'boss'; return (HND[k] = h); }
  function len(h, a) { var k = h._u + a; return LENS[k] || (LENS[k] = P.len(h, a)); }

  /* ------------------------------------------------------------------ LOGIC (no drawing in here) */
  function newState(o) {
    o = o || {}; var st = heroStats();
    return { silent: !!o.silent, noBoss: !!o.noBoss, seed: o.seed || 12345, seed0: o.seed || 12345, t: 0, clock: 0, freeze: 0, slow: 1, slowEnd: 0, mode: 'farm', island: o.island || 0, kills: o.kills || 0, total: 0,
      hero: { hp: st.hp, max: st.hp, atk: st.atk, nextBlow: 0, busyUntil: 0 }, foe: null, spawnAt: 0, spawnBoss: false, gauge: 0, superAt: null, tell: null, cool: 0, q: [],
      turned: false, rallied: false, rally: null, bossSeen: {}, bossC0: 0, bossTime: 0, bossTimes: [], lost: 0, hold: false, taught: o.taught !== false,
      stats: { beli: 0, taps: 0, parries: 0, supers: 0, tapSupers: 0, duds: 0, hitsTaken: 0, crew: 0, killClock: [] } };
  }
  function emit(type, d) { if (!S.silent && V) view(type, d || {}); }
  function after(sec, fn, arg) { S.q.push({ at: S.t + sec, fn: fn, arg: arg }); }
  var QF = {
    superHit: function (tapped) { damage(S.hero.atk * (tapped ? KNOB.superTapMult : KNOB.superMult), tapped ? 'supert' : 'super'); },
    crewHit: function () { var f = S.foe; if (f && f.hp > 0) { S.stats.crew++; damage(f.hp + 1, 'crew'); } }
  };
  function spawn() {   /* the enemy list has its own dice, so kill number n is the same enemy for Auto and for a perfect player */
    var keepSeed = S.seed; S.seed = ((S.seed0 + S.total * 2654435761) >>> 0) || 1; rnd(); var out = spawn2(); S.seed = keepSeed; return out; }
  function spawn2() {
    var I = isl(S.island), id = I.foes[Math.floor(rnd() * I.foes.length)], hp = Math.round(I.hp * (0.9 + rnd() * 0.2)), ready = S.t + KNOB.runIn, rich = rnd() < KNOB.rich;
    S.foe = { id: id, boss: false, hp: hp, max: hp, dmg: Math.round(I.dmg), bounty: Math.round(I.bounty * (0.8 + rnd() * 0.5) * (rich ? KNOB.richMult : 1) / 10) * 10, rich: rich, bonus: 1, state: 'in', t0: S.t, readyAt: ready,
      tellAt: rnd() < KNOB.tellChance ? ready + KNOB.tellAt[0] + rnd() * (KNOB.tellAt[1] - KNOB.tellAt[0]) : Infinity, crew: (S.total + 1) % KNOB.crewEvery === 0, stunUntil: 0 };
    S.hero.nextBlow = ready + 0.05; emit('spawn');
  }
  function startIntro() {
    var I = isl(S.island), first = !S.bossSeen[S.island], hp = Math.round(I.boss.hp * I.m);
    S.bossSeen[S.island] = true; S.spawnBoss = false; S.mode = 'intro'; S.bossC0 = S.clock; S.intro = { c0: S.clock, len: first ? 3.4 : 1.1, first: first }; S.turned = S.rallied = false; S.tell = null; S.hero.hp = S.hero.max;
    S.foe = { id: I.boss.id, boss: true, phase: 1, hp: hp, max: hp, dmg: Math.round(I.boss.dmg * I.m), bounty: Math.round(I.boss.bounty * I.m), bonus: 1, state: 'in', t0: S.t, readyAt: Infinity, tellAt: Infinity, every: I.boss.every, stunUntil: 0 };
    emit('intro', { first: first });
  }
  function startTell() { var f = S.foe; S.tell = { t0: S.t, c0: S.clock, end: S.t + KNOB.tell }; if (f.boss) { S.slow = 0.5; S.slowEnd = Infinity; } emit('tell'); if (!S.taught && !f.boss) { S.taught = true; S.hold = true; S.holdC0 = S.clock; emit('teach'); } }
  function strike() { var f = S.foe, h = S.hero; S.tell = null; S.slow = 1; S.slowEnd = 0; h.hp -= f.dmg; S.stats.hitsTaken++; f.tellAt = f.boss ? S.t + f.every : Infinity; h.nextBlow = S.t + 0.4; emit('strike', { d: f.dmg }); if (h.hp <= 0) defeat(); }
  function parry() { var f = S.foe, h = S.hero; S.tell = null; S.slow = 1; S.slowEnd = 0; S.hold = false; S.stats.parries++; f.bonus += KNOB.parryBeli; f.stunUntil = S.t + 0.5; f.tellAt = f.boss ? S.t + f.every : Infinity; h.nextBlow = S.t + 0.45; S.freeze += 0.13;
    emit('parry'); damage(h.atk * (f.boss ? KNOB.bossParryMult : KNOB.parryMult), 'parry'); }
  function blow() { var h = S.hero, f = S.foe; h.nextBlow = S.t + KNOB.blow; S.gauge = Math.min(KNOB.superNeed, S.gauge + 1); S.freeze += 0.045; emit('blow'); damage(h.atk, 'blow');
    f = S.foe; if (f && f.crew && !f.crewed && f.hp > 0 && f.hp <= f.max * 0.5 && (S.mode === 'farm')) { f.crewed = true; h.busyUntil = S.t + 0.8; h.nextBlow = S.t + 0.85; f.tellAt = Infinity; emit('crew'); after(0.45, 'crewHit'); } }
  function doSuper(tapped) { var h = S.hero; S.gauge = 0; S.superAt = null; S.stats.supers++; if (tapped) S.stats.tapSupers++; h.busyUntil = S.t + 0.62; h.nextBlow = S.t + 0.8; if (S.foe) S.foe.tellAt = Math.max(S.foe.tellAt, S.t + 1.1); emit('super', { tapped: tapped }); after(0.4, 'superHit', tapped); }
  function damage(d, kind) {
    var f = S.foe; if (!f || f.hp <= 0) return; d = Math.round(d * (0.92 + rnd() * 0.16));
    if (f.boss) { var half = Math.ceil(f.max * 0.5), low = Math.ceil(f.max * KNOB.rallyAt);
      if (!S.turned && f.hp - d <= half) { d = f.hp - half; f.hp = half; emit('hit', { d: d, kind: kind }); return startTurn(); }
      if (S.turned && !S.rallied && f.hp - d <= low) { d = f.hp - low; f.hp = low; emit('hit', { d: d, kind: kind }); return startRally(); }
      if (f.hp - d <= 0) { d = f.hp; f.hp = 0; emit('hit', { d: d, kind: kind }); return finish(kind); } }
    f.hp -= d; emit('hit', { d: d, kind: kind }); if (f.hp <= 0) kill(kind);
  }
  function pay(n, x, y, coins) { S.stats.beli += n; if (S.silent) return; if (SH && SH.coins) SH.coins(x, y, n, 'beli', { n: coins || 4 }); else { PL.beli += n; PL.changed && PL.changed('beli'); } }
  function kill(kind) { var f = S.foe, h = S.hero, n = Math.round(f.bounty * f.bonus / 10) * 10; f.hp = 0; S.kills++; S.total++; S.stats.killClock.push(S.clock); h.hp = Math.min(h.max, h.hp + h.max * KNOB.heal); S.tell = null; S.slow = 0.35; S.slowEnd = S.clock + 0.2;
    emit('kill', { pay: n, kind: kind, f: f }); if (S.silent) S.stats.beli += n; S.foe = null; S.spawnAt = S.t + KNOB.gap;
    if (S.kills >= KNOB.stage) { if (S.noBoss) S.kills = 0; else S.spawnBoss = true; } }
  function startTurn() { var f = S.foe; S.turned = true; S.tell = null; S.slow = 1; S.slowEnd = 0; S.mode = 'turn'; S.turn = { c0: S.clock, len: S.turnSeen ? 1.3 : 2.9 }; S.turnSeen = true; emit('turn'); }
  function endTurn() { var f = S.foe; f.phase = 2; f.dmg = Math.round(f.dmg * 1.25); f.every *= 0.85; f.tellAt = S.t + 2.4; S.gauge = KNOB.superNeed; S.superAt = null; S.hero.nextBlow = S.t + 0.3; S.mode = 'boss'; emit('turnEnd'); }
  function startRally() { S.rallied = true; S.tell = null; S.slow = 1; S.slowEnd = 0; S.mode = 'rally'; S.rally = { n: 0, ph: 'wind', c0: S.clock, dur: 0.8, white: false }; emit('rally'); }
  function rallyTick() { var r = S.rally, f = S.foe, h = S.hero, e = S.clock - r.c0;
    if (r.ph === 'wind') { if (e >= r.dur) { r.ph = 'fly'; r.c0 = S.clock; r.dur = KNOB.rallyFly[r.n]; r.white = false; emit('serve'); } }
    else if (r.ph === 'fly') { if (!r.white && e >= r.dur - KNOB.rallyWhite) { r.white = true; r.w0 = S.clock; emit('ballWhite'); }
      if (r.n === 0 && e >= r.dur - 0.1) return rallyReturn(false);      /* the hero sends the first one back by himself */
      if (e >= r.dur) { h.hp -= Math.round(f.dmg * 0.5); S.stats.hitsTaken++; S.rally = null; S.mode = 'boss'; f.tellAt = S.t + 2.6; h.nextBlow = S.t + 0.5; emit('strike', { d: Math.round(f.dmg * 0.5), ball: true }); if (h.hp <= 0) defeat(); } }
    else if (r.ph === 'back') { if (e >= r.dur) { r.n++; var d = Math.round(f.max * 0.03 * r.n); f.hp = Math.max(1, f.hp - d); emit('hit', { d: d * 4, kind: 'rally', n: r.n });
        if (r.n >= 3) { f.hp = 0; S.rally = null; return finish('rally'); } r.ph = 'wind'; r.c0 = S.clock; r.dur = 0.45; S.freeze += 0.1; } } }
  function rallyReturn(tapped) { var r = S.rally; r.ph = 'back'; r.c0 = S.clock; r.dur = 0.28; r.white = false; if (tapped) S.stats.parries++; S.freeze += 0.1; emit('ballBack', { n: r.n + 1, tapped: tapped }); }
  function finish(kind) { S.mode = 'finish'; S.tell = null; S.slow = 1; S.bossTime = S.clock - S.bossC0; S.bossTimes.push(S.bossTime); S.fin = { c0: S.clock, kind: kind }; S.freeze = 0; emit('finish', { kind: kind }); }
  function defeat() { S.hero.hp = 0; S.mode = 'defeat'; S.tell = null; S.rally = null; S.slow = 1; S.lost++; S.def = { c0: S.clock }; emit('defeat'); }
  function retreat() { var h = S.hero; S.kills = 0; h.hp = h.max; S.foe = null; S.mode = 'farm'; S.spawnAt = S.t + 0.3; S.spawnBoss = false; S.gauge = 0; S.superAt = null; S.turned = S.rallied = false; emit('retreat'); }
  function nextIsland() { var h = S.hero; S.island++; S.kills = 0; h.hp = h.max; S.foe = null; S.mode = 'farm'; S.spawnAt = S.t + 0.4; S.turned = S.rallied = false; S.turnSeen = false; emit('island'); }
  function duel() {
    var f = S.foe, h = S.hero, i;
    for (i = 0; i < S.q.length; i++) if (S.t >= S.q[i].at) { var e = S.q.splice(i--, 1)[0]; QF[e.fn](e.arg); if (S.mode !== 'farm' && S.mode !== 'boss') return; }
    f = S.foe;
    if (!f) { if (S.t >= S.spawnAt) { if (S.spawnBoss) startIntro(); else spawn(); } return; }
    if (f.state === 'in') { if (S.t >= f.readyAt) f.state = 'fight'; else return; }
    if (S.tell) { if (S.t >= S.tell.end) strike(); return; }
    if (S.t >= f.tellAt && S.t >= h.busyUntil && S.t >= f.stunUntil) return startTell();
    if (S.gauge >= KNOB.superNeed) { if (S.superAt === null) { S.superAt = S.t; emit('superReady'); } if (S.t - S.superAt >= KNOB.autoSuperWait && S.t >= h.busyUntil) return doSuper(false); }
    if (S.t < h.busyUntil) return;
    if (S.t >= h.nextBlow) blow();
  }
  function tick(dt) {
    S.clock += dt;
    if (S.hold) { if (S.clock - S.holdC0 > 6) S.hold = false; return; }
    if (S.freeze > 0) { S.freeze -= dt; return; }
    if (S.slowEnd && S.clock >= S.slowEnd) { S.slow = 1; S.slowEnd = 0; }
    S.t += dt * S.slow;
    switch (S.mode) {
      case 'farm': case 'boss': duel(); break;
      case 'intro': if (S.clock - S.intro.c0 >= S.intro.len) { S.mode = 'boss'; S.foe.state = 'fight'; S.foe.tellAt = S.t + 2.0; S.hero.nextBlow = S.t + 0.35; emit('bossGo'); } break;
      case 'turn': if (S.clock - S.turn.c0 >= S.turn.len) endTurn(); break;
      case 'rally': rallyTick(); break;
      case 'finish': if (S.clock - S.fin.c0 >= 1.9) { S.mode = 'reward'; S.rew = { c0: S.clock }; var f = S.foe; S.stats.beli += S.silent ? f.bounty : 0; emit('reward', { pay: f.bounty }); } break;
      case 'reward': if (S.clock - S.rew.c0 >= 7) nextIsland(); break;
      case 'defeat': if (S.clock - S.def.c0 >= 10) retreat(); break;
    }
  }
  /* the ONE input. Returns what it did. Never worse than not tapping. */
  function tap() {
    if (!S) return 'none'; S.stats.taps++;
    if (S.mode === 'turn') { if (S.clock - S.turn.c0 > 0.9) S.turn.len = Math.min(S.turn.len, S.clock - S.turn.c0 + 0.15); return 'skip'; }
    if (S.mode === 'intro' || S.mode === 'finish' || S.mode === 'reward' || S.mode === 'defeat') return 'none';
    if (S.clock < S.cool) { S.cool = S.clock + KNOB.tapCool; S.stats.duds++; emit('dud'); return 'rest'; }
    if (S.mode === 'rally') { if (S.rally && S.rally.ph === 'fly' && S.rally.white) { rallyReturn(true); return 'return'; } }
    else if (S.tell) { parry(); return 'parry'; }
    else if (S.superAt !== null && S.foe && S.foe.state === 'fight' && S.t >= S.hero.busyUntil && S.foe.hp > 0) { doSuper(true); return 'super'; }
    S.cool = S.clock + KNOB.tapCool; S.stats.duds++; emit('dud'); return 'dud';
  }
  function white() { return !!(S && ((S.tell && (S.mode === 'farm' || S.mode === 'boss')) || (S.rally && S.rally.white) || (S.superAt !== null && (S.mode === 'farm' || S.mode === 'boss') && S.foe && S.foe.state === 'fight'))); }
  /* robots: play n kills with no screen. kind: 'auto' (no taps), 'perfect' (taps 0.18 s into every white), 'blind' (a tap every 0.28 s) */
  function robot(kind, n, o) {
    o = o || {}; var keep = S, dt = 1 / 60, guard = 0, lastTap = 0, r;
    S = newState({ silent: true, noBoss: o.noBoss !== false, seed: o.seed || 777, island: o.island || 0, kills: o.boss ? KNOB.stage : 0 }); if (o.boss) S.spawnBoss = true;
    while (guard++ < 4e6) {
      if (o.boss ? (S.mode === 'reward' || S.mode === 'defeat') : S.total >= n) break;
      if (kind === 'perfect') { if (S.tell) { if (S.clock - S.tell.c0 >= 0.18) tap(); } else if (S.rally && S.rally.white) { if (S.clock - S.rally.w0 >= 0.15) tap(); } else if (S.superAt !== null && S.t - S.superAt >= 0.2 && white()) tap(); }
      else if (kind === 'blind') { if (S.clock - lastTap >= 0.28) { lastTap = S.clock; tap(); } }
      else if (kind === 'slow') { if (S.clock - lastTap >= 0.9) { lastTap = S.clock; tap(); } }
      tick(dt);
    }
    r = { kind: kind, kills: S.total, seconds: +S.clock.toFixed(2), secPerKill: +(S.clock / Math.max(1, S.total)).toFixed(3), beli: S.stats.beli, beliPerSec: +(S.stats.beli / S.clock).toFixed(1), parries: S.stats.parries, supers: S.stats.supers, tapSupers: S.stats.tapSupers,
      taps: S.stats.taps, tapsPerMin: +(S.stats.taps / S.clock * 60).toFixed(1), hitsTaken: S.stats.hitsTaken, lost: S.lost, bossTime: +S.bossTime.toFixed(2), mode: S.mode, heroHp: Math.round(S.hero.hp) };
    S = keep; return r;
  }

  /* ------------------------------------------------------------------ SPRITES (only through PEOPLE.draw) */
  var SPR = {}, TINT = { hot: '#FFC83C', red: '#FF4A3C', ink: '#0A1226', cream: '#FFE9B0', white: '#FFFFFF' };
  function spr(h, anim, tick, flip, tint) {
    var n = len(h, anim); tick = anim === 'idle' ? ((tick % n) + n) % n : clamp(tick, 0, n - 1);
    var key = h._u + anim + tick + (flip ? 'f' : '') + (tint || ''), s = SPR[key], c, g; if (s) return s;
    if (tint) { var b = spr(h, anim, tick, flip); c = mk(b.c.width, b.c.height); g = c.getContext('2d'); g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = TINT[tint]; g.fillRect(0, 0, c.width, c.height); return (SPR[key] = { c: c, fx: b.fx, fy: b.fy, w: b.w }); }
    var W = h.big ? 600 : 176, H = h.big ? 330 : 128, fx = h.big ? 300 : 88, fy = h.big ? 296 : 112; c = mk(W, H); g = c.getContext('2d'); P.draw(g, h, fx, fy, { anim: anim, tick: tick, flip: flip });
    var d = g.getImageData(0, 0, W, H).data, i, op = 0, wn = 0, wx = 0, wy = 0, X, Y;
    for (Y = 0; Y < H; Y++) for (X = 0; X < W; X++) { i = (Y * W + X) * 4; if (d[i + 3] > 40) { op++; if (d[i] >= 250 && d[i + 1] >= 250 && d[i + 2] >= 250) { wn++; wx += X; wy += Y; } } }
    if (anim === 'attack' && tick >= 4 && wn) { /* the swing trail of people.js is white: recolour it, white is kept for the wind-up alone */
      var im = g.getImageData(0, 0, W, H), dd = im.data, col = h.kind === 'avatar' || h.kind === 'crew' ? [124, 240, 220] : [255, 150, 96]; for (i = 0; i < dd.length; i += 4) if (dd[i + 3] > 40 && dd[i] >= 250 && dd[i + 1] >= 250 && dd[i + 2] >= 250) { dd[i] = col[0]; dd[i + 1] = col[1]; dd[i + 2] = col[2]; } g.putImageData(im, 0, 0); wn = 0; }
    s = { c: c, fx: fx, fy: fy, w: wn ? { x: Math.round(wx / wn) - fx, y: Math.round(wy / wn) - fy, n: wn } : null, flash: wn > op * 0.3 };
    return (SPR[key] = s);
  }
  function fig(h, anim, tick, flip, wx, wy, tint) { var s = spr(h, anim, tick, flip, tint); if (s.flash === true && !tint) s = spr(h, anim, tick, flip, 'hot'); ctx.drawImage(s.c, Math.round(wx) - s.fx, Math.round(wy) - s.fy); return s; }
  var warmQ = [];
  function warm(h, anims) { anims.forEach(function (a) { for (var i = 0; i < len(h, a); i++) warmQ.push([h, a, i]); }); }
  function warmStep(ms) { var t0 = performance.now(); while (warmQ.length && performance.now() - t0 < ms) { var w = warmQ.shift(); spr(w[0], w[1], w[2], true); } }

  /* ------------------------------------------------------------------ BACKGROUNDS: two places, painted once into layers (art pixels) */
  var BG = {};
  function painter(w, h) { var c = mk(w, h), g = c.getContext('2d'); function R(x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); } return { c: c, R: R, g: g }; }
  function buildHarbour() {
    var TW = 480, L = [], p, R, i, x, y, w, h;
    /* far: hills and the toll town with its bell tower */
    p = painter(TW, 110); R = p.R;
    for (x = 0; x < TW; x += 4) { h = 14 + Math.round(8 * Math.sin(x / 60) + 5 * Math.sin(x / 23 + 2)); R(x, 110 - h, 4, h, '#86A8C6'); }
    for (i = 0; i < 16; i++) { x = Math.floor(hs(i, 3) * 30) * 16; w = 14 + Math.floor(hs(i, 5) * 3) * 6; h = 12 + Math.floor(hs(i, 7) * 5) * 5; R(x, 110 - h, w, h, i % 2 ? '#6C8DB2' : '#7496B8'); R(x - 2, 110 - h - 4, w + 4, 4, '#5B7BA2'); R(x + 3, 110 - h + 4, 3, 4, '#5B7BA2'); if (w > 20) R(x + 12, 110 - h + 4, 3, 4, '#5B7BA2'); }
    x = 300; R(x, 34, 18, 76, '#5F80A8'); R(x - 3, 30, 24, 5, '#4F6F98'); R(x + 3, 16, 12, 14, '#5F80A8'); R(x + 1, 12, 16, 5, '#4F6F98'); R(x + 7, 4, 4, 8, '#4F6F98'); R(x + 5, 40, 8, 12, '#3F5C84'); R(x + 7, 43, 4, 6, '#C2A25E'); R(x + 6, 48, 6, 2, '#C2A25E');
    for (i = 0; i < 4; i++) { x = 40 + i * 118; R(x, 62, 2, 48, '#4F6F98'); R(x - 9, 72, 20, 2, '#4F6F98'); R(x - 7, 74, 16, 5, '#B9C3C4'); R(x - 12, 104, 26, 6, '#4F6F98'); }
    L.push({ c: p.c, par: 0.1, top: -46 - 110, tw: TW });
    /* sea */
    p = painter(TW, 42); R = p.R; ['#3F82AE', '#3A7AA6', '#35719C', '#306892', '#2B5F88', '#27577E'].forEach(function (c, k) { R(0, k * 7, TW, 7, c); });
    for (i = 0; i < 90; i++) { x = hs(i, 11) * TW; y = 2 + Math.floor(hs(i, 13) * 38); R(x, y, 5 + hs(i, 17) * 6, 1, y < 14 ? '#7FB6D2' : '#4C8FB8'); }
    L.push({ c: p.c, par: 0.25, top: -46, tw: TW, sea: true });
    /* a moored ship behind the quay */
    p = painter(TW, 150); R = p.R; x = 150;
    R(x, 118, 190, 32, '#3C4C68'); R(x - 10, 112, 210, 8, '#46587A'); R(x + 10, 124, 170, 2, '#2E3C56'); for (i = 0; i < 6; i++) R(x + 22 + i * 28, 130, 6, 6, '#2E3C56');
    [60, 130].forEach(function (mx, k) { R(x + mx, 8 + k * 10, 4, 106, '#3A3040'); R(x + mx - 30, 30 + k * 10, 64, 3, '#3A3040'); R(x + mx - 28, 33 + k * 10, 60, 9, '#C6BFA6'); R(x + mx - 28, 42 + k * 10, 60, 2, '#A9A28C'); R(x + mx - 22, 62 + k * 10, 48, 3, '#3A3040'); R(x + mx - 20, 65 + k * 10, 44, 8, '#C6BFA6'); R(x + mx + 4, 8 + k * 10, 12, 6, '#8E3A44'); });
    for (i = 0; i < 26; i++) R(x + 64 - i * 3, 14 + i * 4, 2, 2, '#3A3040');
    L.push({ c: p.c, par: 0.55, top: -150 - 4, tw: TW });
    /* the quay: rail, lamp, crates, planks */
    p = painter(TW, 124); R = p.R; var G = 80;   /* canvas y of the ground line (feet) */
    R(0, G - 12, TW, 4, '#5A3E2A');
    for (x = 0; x < TW; x += 32) { R(x + 6, G - 34, 5, 24, '#6B4A32'); R(x + 6, G - 34, 1, 24, '#84603F'); R(x + 5, G - 36, 7, 3, '#7A573A'); }
    for (x = 0; x < TW; x++) { y = G - 30 + Math.round(4 * Math.sin((x % 32) / 32 * Math.PI)); R(x, y, 1, 2, '#B79B6B'); }
    x = 84; R(x, G - 92, 4, 82, '#3F3B4A'); R(x - 2, G - 12, 8, 4, '#3F3B4A'); R(x, G - 94, 16, 3, '#3F3B4A'); R(x + 11, G - 91, 2, 5, '#3F3B4A'); R(x + 7, G - 86, 10, 12, '#4A4658'); R(x + 9, G - 84, 6, 8, '#E9B85A'); R(x + 10, G - 82, 4, 4, '#F6D98A');
    x = 250; R(x, G - 30, 22, 20, '#8B6038'); R(x, G - 30, 22, 2, '#A67848'); R(x + 10, G - 30, 2, 20, '#6E4A2A'); R(x, G - 21, 22, 2, '#6E4A2A'); R(x + 24, G - 24, 16, 14, '#7B5532'); R(x + 24, G - 24, 16, 2, '#946A40'); R(x + 6, G - 44, 18, 14, '#7B5532'); R(x + 6, G - 44, 18, 2, '#946A40');
    x = 400; R(x, G - 28, 14, 18, '#7B4A30'); R(x - 1, G - 25, 16, 2, '#4A4658'); R(x - 1, G - 16, 16, 2, '#4A4658'); R(x + 2, G - 30, 10, 2, '#946A40');
    ['#A47648', '#9C6E42', '#94673E', '#8C603A', '#845A36', '#7C5432'].forEach(function (c, k) { R(0, G - 8 + k * 9, TW, 9, c); R(0, G - 8 + k * 9, TW, 1, '#6A4628'); for (x = (k % 2) * 40; x < TW; x += 80) R(x + Math.floor(hs(k, x) * 20), G - 8 + k * 9, 1, 9, '#6A4628'); });
    for (i = 0; i < 40; i++) R(hs(i, 31) * TW, G - 5 + Math.floor(hs(i, 37) * 5) * 9, 6, 1, '#B4875A');
    L.push({ c: p.c, par: 1, top: -G, tw: TW });
    return { sky: [[0.2, '#3F6FA6'], [0.4, '#5285B8'], [0.58, '#6C9DC8'], [0.74, '#8DB7D4'], [0.88, '#B3D2DC'], [1, '#D9E4CC']], layers: L, shadow: '#5E4026', clouds: '#B9D3E4' };
  }
  function buildReef() {
    var TW = 480, L = [], p, R, i, x, y, w, h, k;
    p = painter(TW, 130); R = p.R;
    for (i = 0; i < 11; i++) { x = Math.floor(hs(i, 41) * 28) * 16 + 8; h = 30 + Math.floor(hs(i, 43) * 80); w = 10 + Math.floor(hs(i, 47) * 14); for (k = 0; k < h; k += 4) { var ww = Math.max(2, Math.round(w * (1 - k / h * 0.8))); R(x - ww / 2 + Math.round(2 * Math.sin(k / 9 + i)), 130 - k - 4, ww, 4, i % 3 ? '#31445C' : '#3A5068'); } }
    x = 330; for (i = 0; i < 7; i++) { R(x + i * 14, 84 - i % 2 * 6, 3, 46, '#263448'); R(x + i * 14, 84 - i % 2 * 6, 8, 3, '#263448'); } R(x - 8, 118, 110, 4, '#263448');
    L.push({ c: p.c, par: 0.1, top: -46 - 130, tw: TW });
    p = painter(TW, 42); R = p.R; ['#27505E', '#234856', '#1F404E', '#1B3846', '#18323E', '#152C38'].forEach(function (c, k) { R(0, k * 7, TW, 7, c); });
    for (i = 0; i < 110; i++) { x = hs(i, 51) * TW; y = 2 + Math.floor(hs(i, 53) * 38); R(x, y, 4 + hs(i, 57) * 9, 1, y < 16 ? '#5F8E98' : '#3A6672'); }
    L.push({ c: p.c, par: 0.25, top: -46, tw: TW, sea: true });
    /* a broken hull on the rocks */
    p = painter(TW, 150); R = p.R; x = 200;
    for (i = 0; i < 9; i++) { R(x + i * 16, 96 - i * 3, 4, 54 + i * 3, '#2C2A36'); } for (i = 0; i < 5; i++) R(x - 6, 104 + i * 9, 150 - i * 6, 5, i % 2 ? '#3A3644' : '#44404E');
    for (i = 0; i < 38; i++) R(x + 40 + i * 2, 140 - i * 3, 4, 4, '#2C2A36'); R(x + 96, 28, 30, 3, '#2C2A36'); R(x + 100, 31, 14, 16, '#5B6470'); R(x + 104, 47, 8, 6, '#5B6470');
    for (i = 0; i < 6; i++) { x = Math.floor(hs(i, 61) * 26) * 16; h = 18 + Math.floor(hs(i, 63) * 26); for (k = 0; k < h; k += 4) { w = Math.round((16 + i * 2) * (1 - k / h * 0.7)); R(x - w / 2, 150 - k - 4, w, 4, '#22303E'); } }
    L.push({ c: p.c, par: 0.55, top: -150 - 4, tw: TW });
    p = painter(TW, 124); R = p.R; var G = 80;
    for (x = 0; x < TW; x += 4) { h = 8 + Math.round(5 * Math.abs(Math.sin(x / 17)) + 6 * hs(x, 71)); R(x, G - 8 - h, 4, h, '#34444C'); R(x, G - 8 - h, 4, 1, '#4E626A'); }
    [70, 210, 380].forEach(function (rx, n) { h = 44 + n * 12; for (k = 0; k < h; k += 4) { w = Math.round(26 * (1 - k / h * 0.75)); R(rx - w / 2 + Math.round(3 * Math.sin(k / 8 + n)), G - 8 - k - 4, w, 4, '#3C4E56'); R(rx - w / 2 + Math.round(3 * Math.sin(k / 8 + n)), G - 8 - k - 4, 2, 4, '#56707A'); } });
    ['#5C7078', '#566A72', '#50646C', '#4A5E66', '#445860', '#3E525A'].forEach(function (c, k) { R(0, G - 8 + k * 9, TW, 9, c); for (x = 0; x < TW; x += 4) if (hs(x, k + 80) > 0.72) R(x, G - 8 + k * 9, 4 + Math.floor(hs(x, k) * 3) * 4, 1, '#34464E'); });
    for (i = 0; i < 16; i++) { x = hs(i, 91) * TW; y = G - 2 + Math.floor(hs(i, 93) * 4) * 9; R(x, y, 10, 3, '#2F8C84'); R(x + 2, y - 2, 4, 2, '#2F8C84'); R(x + 3, y, 3, 1, '#58B8A8'); }
    for (i = 0; i < 8; i++) { x = hs(i, 95) * TW; y = G + 4 + Math.floor(hs(i, 97) * 3) * 9; R(x, y, 18, 4, '#2A4A5A'); R(x + 2, y + 1, 12, 1, '#4C7A8A'); }
    x = 150; R(x, G - 14, 44, 5, '#6A5238'); R(x + 6, G - 20, 5, 12, '#5A442E'); R(x + 30, G - 18, 5, 10, '#5A442E');
    L.push({ c: p.c, par: 1, top: -G, tw: TW });
    return { sky: [[0.25, '#1B2336'], [0.45, '#232E44'], [0.62, '#2C3A52'], [0.78, '#384A60'], [0.9, '#48606E'], [1, '#62808A']], layers: L, shadow: '#2C3C44', clouds: '#141A2A', storm: true };
  }

  /* ------------------------------------------------------------------ VIEW */
  function newView() {
    return { time: 0, at: 0, scroll: 0, base: 0, target: 0, bg: 'harbour', boss: false, push: null, sh: { a: 0, x: 0, y: 0 }, dim: 0, dimTo: 0, flash: null, parts: [], nums: [], smears: [], posts: [], bodies: [], call: null, band: null,
      ha: { anim: 'idle', t0: 0, s: 0 }, fa: { anim: 'idle', t0: 0, s: 0 }, hTint: null, fTint: null, crew: null, sup: null, ball: null, later: [], teach: null, lastHit: -9, bolt: 0, rewardRows: 0, snd: {}, card: null, bossDrop: null, fin: null };
  }
  function cam() { var b = V.boss, K = b ? 3 : 4, cx = 0, gy = b ? 636 : 560; if (V.push && V.time - V.push.t0 < V.push.dur) { if (b) { K = 4; cx = -40; gy = 700; } else { K = 5; cx = -8; gy = 610; } } return { K: K, cx: cx, gy: gy }; }
  function w2s(c, wx, wy) { return [640 + (wx - c.cx + V.sh.x) * c.K, c.gy + (wy + V.sh.y) * c.K]; }
  function sfx(name, vol, minGap) { try { if (PL.settings && PL.settings.sound === false) return; if (fast > 4) return; var now = performance.now(); if (minGap && V.snd[name] && now - V.snd[name] < minGap) return; V.snd[name] = now; var a = new Audio(SFX + name + '.webm'); a.volume = vol || 0.4; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } }
  var SFX = (document.currentScript && document.currentScript.src || '').replace(/pages\/fight\/[^\/]*$/, '') + '../sfx/final/';
  function later(sec, fn) { V.later.push({ at: V.time + sec, fn: fn }); }
  function shake(a) { V.sh.a = Math.max(V.sh.a, a); }
  function sparks(wx, wy, n, cols, sp, up) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.4 + Math.random()) * sp; V.parts.push({ x: wx, y: wy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), life: 0.25 + Math.random() * 0.3, t: 0, col: cols[i % cols.length], s: Math.random() < 0.3 ? 2 : 1 }); } }
  function num(wx, wy, text, size, col, life, who) { if (who) { var same = V.nums.filter(function (n) { return n.who === who; }); same.forEach(function (n) { n.lift += size * 0.8; }); if (same.length > 2) same[0].t = 9; } V.nums.push({ x: wx, y: wy, text: text, size: size, col: col, t: 0, life: life || 0.7, who: who, lift: 0 }); }
  function call(text, sub, col, life) { V.call = { text: text, sub: sub, col: col || '#FFFFFF', t0: V.time, life: life || 0.8, y: V.boss ? 226 : 200 }; }
  function foeX() { return V.boss ? BX : FX; }
  function heroX() { return V.boss ? HXB : HX; }
  function foeHandle(f) { return f.boss ? handle('boss', f.id, f.phase) : handle('foe', f.id); }
  function foeTop(f) { return f.boss ? -150 : -62; }
  function view(type, d) {
    var f = S.foe, c = cam(), hx = heroX(), fx = foeX(), p;
    switch (type) {
      case 'spawn': V.base = V.target; V.target += STEP; V.posts.push({ dx: V.target + PX, f: f, h: handle('foe', f.id), torn: 0 }); if (V.posts.length > 4) V.posts.shift(); V.fa = { anim: 'idle', t0: V.at, s: 0 }; V.fTint = null; break;
      case 'blow': V.ha = { anim: 'attack', t0: V.at, s: 5 }; V.smears.push({ t0: V.time, x: hx + 30, y: -30, r: 26, big: false }); V.lastHit = V.time; sfx('hit', 0.18, 90); break;
      case 'hit':
        var big = d.kind !== 'blow', mid = fx - (f.boss ? 30 : 4), top = f.boss ? -96 : -40; V.fTint = { c: 'hot', until: V.time + 0.07 }; V.fa = { anim: 'hit', t0: V.at, s: 1 };
        sparks(mid, top, big ? 16 : 6, ['#FFE08A', '#FFB03C', '#FF7A2C'], big ? 150 : 90, 30); shake(big ? 2.4 : 0.8);
        if (d.kind === 'blow') num(fx + 4, foeTop(f), fmt(d.d), 34, '#FFE9A8', 0.6, 'foe');
        else if (d.kind === 'parry') num(fx + 4, foeTop(f), fmt(d.d), 58, '#FFFFFF', 0.95, 'foe');
        else if (d.kind === 'rally') { num(fx, foeTop(f), 'x' + Math.pow(2, d.n) + '  ' + fmt(d.d), 64, '#FFFFFF', 1, 'foe'); sfx('slam', 0.5); shake(3); }
        else if (d.kind === 'crew') num(fx + 4, foeTop(f), fmt(d.d), 50, '#7CF0DC', 0.9, 'foe');
        else { num(fx + 4, foeTop(f), fmt(d.d), 62, '#FFD23C', 1, 'foe'); sfx('slam', 0.45); }
        break;
      case 'tell': V.fa = { anim: 'tell', t0: V.at, s: 0 }; V.dimTo = OPT.tell === 'D' || f.boss ? 0.5 : 0; sfx('ding', 0.35); break;
      case 'teach': V.teach = { t0: V.time }; break;
      case 'strike': V.dimTo = 0; V.teach = null; if (!d.ball) V.fa = { anim: 'attack', t0: V.at, s: 4 }; V.ha = { anim: 'hit', t0: V.at, s: 1 }; V.hTint = { c: 'red', until: V.time + 0.09 }; shake(f.boss ? 4 : 1.6); num(hx - 4, -84, '-' + fmt(d.d), f.boss ? 48 : 32, '#FF6A5C', 0.8, 'hero'); sparks(hx + 6, -34, f.boss ? 14 : 7, ['#FF6A5C', '#FFB0A0'], 110, 20); sfx('hit', 0.4); V.ball = null; break;
      case 'parry': V.dimTo = 0; V.teach = null; V.fa = { anim: 'hit', t0: V.at, s: 1 }; V.ha = { anim: 'attack', t0: V.at, s: 5 }; p = [(hx + fx) / 2 + (f.boss ? -20 : 0), f.boss ? -70 : -38]; V.clang = { t0: V.time, x: p[0], y: p[1], big: f.boss }; V.flash = { c: '#FFFFFF', t0: V.time, dur: 0.05, a: 0.55 };
        V.smears.push({ t0: V.time + 0.1, x: hx + 34, y: -32, r: f.boss ? 44 : 34, big: true }); sparks(p[0], p[1], 22, ['#FFFFFF', '#DCEBFF', '#9AD8FF'], 190, 30); shake(f.boss ? 4 : 2.4); call('PARRY!', '+' + Math.round(KNOB.parryBeli * 100) + '% BELI', '#FFFFFF', 0.85); sfx('ring_lock', 0.5); sfx('cut', 0.5); break;
      case 'superReady': sfx('power', 0.3, 800); break;
      case 'super': V.sup = { t0: V.time, tapped: d.tapped }; V.push = { t0: V.time, dur: 0.62 }; V.ha = { anim: 'cast', t0: V.at, s: 0 }; V.dimTo = 0.6; later(0.62, function () { V.dimTo = 0; }); if (d.tapped) call('PERFECT SUPER!', null, '#FFD23C', 0.9, 170); sfx('cast', 0.4); break;
      case 'crew': var I = ['brakka', 'wren', 'sorrel', 'quill', 'oro', 'hale', 'tide', 'pim'], id = I[Math.floor(S.total / KNOB.crewEvery) % I.length], ch = handle('crew', id); V.crew = { t0: V.time, h: ch }; call('CREW: ' + ch.name.toUpperCase() + '!', null, '#7CF0DC', 0.9, 170); sfx('cast', 0.3); break;
      case 'kill': killView(d); break;
      case 'dud': hud.btn.classList.remove('dud'); void hud.btn.offsetWidth; hud.btn.classList.add('dud'); break;
      case 'intro': V.intro = { t0: V.time, first: d.first }; V.posts = []; V.dimTo = 0.75; sfx('horn', 0.5); if (d.first) sfx('drum', 0.5); warm(handle('boss', f.id, 1), ['idle', 'attack', 'hit', 'victory']); break;
      case 'bossGo': V.dimTo = 0; break;
      case 'turn': V.turn = { t0: V.time, len: S.turn.len }; V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.8 }; V.dimTo = 0.7; shake(3); sfx('heartbeat', 0.6); sfx('slam', 0.5); if (f.id === 'brasswick') warm(handle('boss', f.id, 2), ['idle', 'attack', 'hit', 'defeated']); break;
      case 'turnEnd': V.turn = null; V.dimTo = 0; V.fa = { anim: 'idle', t0: V.at, s: 0 }; call('YOUR SUPER IS READY', null, '#FFFFFF', 1.1, 170); break;
      case 'rally': V.rallyOn = V.time; call('RALLY!', 'HIT IT BACK WHEN IT IS WHITE', '#FFFFFF', 1.6, 170); V.fa = { anim: 'cast', t0: V.at, s: 0 }; sfx('drum', 0.5); break;
      case 'serve': V.ball = { t0: V.time, dur: S.rally.dur, dir: 1, n: S.rally.n }; V.fa = { anim: 'attack', t0: V.at, s: 4 }; V.dimTo = 0.45; sfx('cast', 0.35); break;
      case 'ballWhite': sfx('ding', 0.4); break;
      case 'ballBack': V.ball = { t0: V.time, dur: 0.28, dir: -1, n: d.n }; V.ha = { anim: 'attack', t0: V.at, s: 5 }; V.clang = { t0: V.time, x: hx + 30, y: -34, big: true }; V.flash = { c: '#FFFFFF', t0: V.time, dur: 0.05, a: 0.5 }; V.smears.push({ t0: V.time, x: hx + 34, y: -32, r: 40, big: true }); shake(3); sfx('ring_lock', 0.5); sfx('cut', 0.5); V.dimTo = 0.45; break;
      case 'finish': V.ball = null; V.dimTo = 0; V.fin = { t0: V.time, kind: d.kind }; V.fa = { anim: 'defeated', t0: V.at, s: 1, slow: 0.45 }; V.ha = { anim: 'attack', t0: V.at, s: 5 }; shake(6); sfx('slam', 0.7); sfx('glory', 0.5); break;
      case 'reward': showReward(d); break;
      case 'defeat': V.ha = { anim: 'defeated', t0: V.at, s: 1 }; V.dimTo = 0.6; V.def = { t0: V.time }; V.ball = null; V.teach = null; sfx('letgo', 0.5); later(1.3, showDefeat); break;
      case 'retreat': case 'island': hideCard(); V.boss = false; V.dimTo = 0; V.bg = isl(S.island).bg; V.ha = { anim: 'idle', t0: V.at, s: 0 }; V.fin = null; V.def = null; V.posts = []; V.bodies = []; V.flash = { c: '#0A1226', t0: V.time, dur: 0.25, a: 1 }; break;
    }
  }
  function killView(d) {
    var f = d.f, post = V.posts[V.posts.length - 1], c = cam(), s;
    V.bodies.push({ h: handle('foe', f.id), dx: V.target + FX, y: 0, vx: 340, vy: -200, t0: V.time, post: post, pay: d.pay, f: f });
    if (OPT.pay === 'D' || !post) { s = w2s(c, FX, -30); pay(d.pay, s[0], s[1], f.rich ? 10 : 4); num(FX, -70, '+' + fmt(d.pay), 40, '#FFD23C', 1, 'pay'); }
    else if (OPT.pay === 'B') { post.torn = V.time; post.stamp = true; s = w2s(c, PX, -50); pay(d.pay, s[0], s[1], 4); num(PX, -84, '+' + fmt(d.pay), 40, '#FFD23C', 1, 'pay'); }
    else post.pending = { pay: d.pay, at: V.time + (OPT.pay === 'A' ? 0 : 0.13) };
    V.fTint = null; shake(2); sfx('cut', 0.3, 120);
  }
  function tearPost(post) { var c = cam(), s = w2s(c, post.dx - V.scroll, -52), n = post.pending.pay; post.torn = V.time; post.pending = null; pay(n, s[0], s[1], post.f.rich ? 10 : 4); num(post.dx - V.scroll, -86, '+' + fmt(n), post.f.rich ? 54 : 42, '#FFD23C', 1.1, 'pay'); if (post.f.bonus > 1) num(post.dx - V.scroll, -70, 'PARRY BONUS', 26, '#FFFFFF', 1.1, null);
    sparks(post.dx - V.scroll, -54, OPT.pay === 'C' ? 14 : 8, ['#E9D9A8', '#C9B67E', '#FFD23C'], 120, 40); sfx('coins', 0.3, 200); }

  /* ---------- drawing */
  function T(str, x, y, size, col, align, stroke) { ctx.font = '400 ' + size + "px 'Jersey 25', sans-serif"; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; x = Math.round(x); y = Math.round(y); var o = Math.max(2, Math.round(size / 12)); ctx.fillStyle = stroke || '#0A1226';
    [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, -o], [-o, o], [o, o], [0, o * 2], [o, o * 2], [-o, o * 2]].forEach(function (q) { ctx.fillText(str, x + q[0], y + q[1]); }); ctx.fillStyle = col; ctx.fillText(str, x, y); }
  function glint(wx, wy, r, col) { ctx.fillStyle = col || '#FFFFFF'; wx = Math.round(wx); wy = Math.round(wy); ctx.fillRect(wx - r, wy, r * 2 + 1, 1); ctx.fillRect(wx, wy - r, 1, r * 2 + 1); if (r > 14) { ctx.fillRect(wx - r + 4, wy - 1, r * 2 - 7, 3); ctx.fillRect(wx - 1, wy - r + 4, 3, r * 2 - 7); } var h = Math.max(1, Math.round(r / 3)); ctx.fillRect(wx - h, wy - 1, h * 2 + 1, 3); ctx.fillRect(wx - 1, wy - h, 3, h * 2 + 1); var q = Math.round(r * 0.55); ctx.fillRect(wx - q, wy - q, 1, 1); ctx.fillRect(wx + q, wy - q, 1, 1); ctx.fillRect(wx - q, wy + q, 1, 1); ctx.fillRect(wx + q, wy + q, 1, 1); }
  function arc(wx, wy, r, a0, a1, th, col) { ctx.fillStyle = col; var n = Math.ceil(r * Math.abs(a1 - a0) * 1.3), i; for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, t = Math.sin(Math.PI * i / n), w = Math.max(1, Math.round(th * t)); ctx.fillRect(Math.round(wx + Math.cos(a) * r - w / 2), Math.round(wy + Math.sin(a) * r - w / 2), w, w); } }
  function drawBg(c) {
    var B = BG[V.bg], hor = Math.round(c.gy + (-46 + V.sh.y) * c.K), i, y0 = 0, L, k = c.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (i = 0; i < B.sky.length; i++) { var y1 = Math.round(hor * B.sky[i][0]); ctx.fillStyle = (B.storm && V.bolt > 0) ? '#8FA8B8' : B.sky[i][1]; ctx.fillRect(0, y0, 1280, y1 - y0 + 1); y0 = y1; }
    ctx.fillStyle = B.sky[B.sky.length - 1][1]; ctx.fillRect(0, y0, 1280, 644 - y0);
    /* clouds: slow flat slabs */
    for (i = 0; i < 6; i++) { var cx = ((i * 260 + V.time * (B.storm ? 14 : 5) - V.scroll * 0.2) % 1560 + 1560) % 1560 - 200, cy = B.storm ? 4 + (i % 3) * 22 : 70 + (i * 37) % 120, cw = B.storm ? 360 : 150 + (i % 3) * 40; ctx.fillStyle = B.clouds; ctx.fillRect(Math.round(cx / k) * k, cy, cw, B.storm ? 28 : 16); ctx.fillRect(Math.round(cx / k) * k + 24, cy - 12, cw - 70, 12); if (B.storm) ctx.fillRect(Math.round(cx / k) * k + 40, cy + 28, cw - 110, 12); }
    ctx.setTransform(k, 0, 0, k, 640 + Math.round((-c.cx + V.sh.x) * k), c.gy + Math.round(V.sh.y * k));
    var half = 640 / k + 8;
    for (i = 0; i < B.layers.length; i++) { L = B.layers[i]; var off = -(((V.scroll * L.par) % L.tw) + L.tw) % L.tw, x; for (x = off - L.tw * 2; x < half + c.cx + 8; x += L.tw) if (x + L.tw > -half + c.cx - 8) ctx.drawImage(L.c, Math.round(x), L.top);
      if (L.sea) { ctx.fillStyle = B.storm ? '#7FA6AE' : '#A9D2E2'; for (var j = 0; j < 14; j++) { var sx = ((hs(j, 5) * 700 + Math.floor(V.time * 3 + j) * 37) % 700) - 350, sy = -44 + Math.floor(hs(j, Math.floor(V.time * 1.5 + j)) * 34); ctx.fillRect(Math.round(sx), sy, 4, 1); } } }
  }
  function drawPost(c, p) {
    var x = Math.round(p.dx - V.scroll), f = p.f, w = 30, h = 43, px = x - 15, py = -84, torn = p.torn ? V.time - p.torn : -1;
    ctx.fillStyle = '#4A3424'; ctx.fillRect(x - 2, -92, 4, 92); ctx.fillStyle = '#6B4A32'; ctx.fillRect(x - 2, -92, 1, 92); ctx.fillStyle = '#4A3424'; ctx.fillRect(x - 19, -90, 38, 4); ctx.fillStyle = '#6B4A32'; ctx.fillRect(x - 19, -90, 38, 1);
    if (p.stamp && torn > 0.9) return;
    var drop = p.stamp && torn > 0.25 ? Math.round((torn - 0.25) * (torn - 0.25) * 500) : 0, cut = torn >= 0 && !p.stamp;
    function paper(yTop, hh, dy, dx) { ctx.fillStyle = f.rich ? '#C98A1C' : '#7A6240'; ctx.fillRect(px - 1 + dx, yTop - 1 + dy, w + 2, hh + 2); ctx.fillStyle = f.rich ? '#FFE7A0' : '#E9D9A8'; ctx.fillRect(px + dx, yTop + dy, w, hh); }
    if (!cut) { paper(py, h, drop, 0); ctx.fillStyle = '#C7B37C'; ctx.fillRect(px, py + drop + 30, w, 1); P.draw(ctx, p.h, px + 1, py + 1 + drop, { size: 'bust' }); ctx.fillStyle = '#3A3A4A'; ctx.fillRect(x - 1, py - 1 + drop, 2, 2); }
    else { var fall = Math.round(torn * torn * 260), sw = Math.round(Math.sin(torn * 9) * 3);
      ctx.save(); ctx.beginPath(); ctx.moveTo(px - 2, py - 2); ctx.lineTo(px + w + 2, py - 2); ctx.lineTo(px + w + 2, py + 12); ctx.lineTo(px + 20, py + 20); ctx.lineTo(px + 12, py + 15); ctx.lineTo(px - 2, py + 24); ctx.closePath(); ctx.clip(); paper(py, h, 0, 0); P.draw(ctx, p.h, px + 1, py + 1, { size: 'bust' }); ctx.restore();
      if (fall < 110) { ctx.save(); ctx.translate(sw + Math.round(torn * 30), fall); ctx.beginPath(); ctx.moveTo(px + w + 2, py + 13); ctx.lineTo(px + 20, py + 21); ctx.lineTo(px + 12, py + 16); ctx.lineTo(px - 2, py + 25); ctx.lineTo(px - 2, py + h + 2); ctx.lineTo(px + w + 2, py + h + 2); ctx.closePath(); ctx.clip(); paper(py, h, 0, 0); P.draw(ctx, p.h, px + 1, py + 1, { size: 'bust' }); ctx.restore(); }
      ctx.fillStyle = '#3A3A4A'; ctx.fillRect(x - 1, py - 1, 2, 2); }
    p.sx = x; p.drop = drop; p.cut = cut;
  }
  function postText(c, p) { if (p.cut || (p.stamp && V.time - p.torn > 0.9)) return; var s = w2s(c, p.sx, -84 + 37 + (p.drop || 0)), k = c.K / 4; if (s[0] < -100 || s[0] > 1380) return; ctx.font = '400 ' + Math.round(30 * k) + "px 'Jersey 25', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5A2A12'; ctx.fillText(fmt(p.f.bounty), Math.round(s[0]), Math.round(s[1]));
    s = w2s(c, p.sx, -98); T('BOUNTY', s[0], s[1], Math.round(24 * k), p.f.rich ? '#FFD23C' : '#F4E3B0');
    if (p.stamp && p.torn) { s = w2s(c, p.sx, -64 + (p.drop || 0)); T('PAID', s[0], s[1], 40, '#FF6A5C'); } }
  function shadow(wx, w) { ctx.fillStyle = BG[V.bg].shadow; ctx.fillRect(Math.round(wx - w / 2), 0, w, 2); ctx.fillRect(Math.round(wx - w / 2 + 2), 2, w - 4, 1); ctx.fillRect(Math.round(wx - w / 2 + 2), -1, w - 4, 1); }
  function render() {
    var c = cam(), k = c.K, f = S.foe, hx = heroX(), fx = foeX(), i, s, e, p, m;
    ctx.imageSmoothingEnabled = false;
    /* the deck scroll follows the enemy walking in */
    if (f && !f.boss && f.state === 'in') V.scroll = V.base + STEP * ease((S.t - f.t0) / KNOB.runIn); else if (!V.boss) V.scroll = V.target;
    drawBg(c);
    for (i = 0; i < V.posts.length; i++) drawPost(c, V.posts[i]);
    if (V.dim > 0.02) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(6,10,24,' + (Math.round(V.dim * 8) / 8).toFixed(3) + ')'; ctx.fillRect(0, 0, 1280, 644); ctx.setTransform(k, 0, 0, k, 640 + Math.round((-c.cx + V.sh.x) * k), c.gy + Math.round(V.sh.y * k)); }
    /* bodies of the beaten fly through their poster */
    for (i = V.bodies.length - 1; i >= 0; i--) { var b = V.bodies[i]; e = V.time - b.t0; var bx = b.dx - V.scroll + b.vx * e, by = Math.min(0, b.vy * e + 300 * e * e); if (b.post && b.post.pending && V.time >= b.post.pending.at) tearPost(b.post); if (e > 1.2) { V.bodies.splice(i, 1); continue; } fig(b.h, 'defeated', 1 + Math.floor(e * 10), true, bx, by, e < 0.07 ? 'hot' : null); }
    /* the enemy */
    var tellPos = null;
    if (f && !(V.intro && V.time - V.intro.t0 < introCut()) ) {
      var fh = foeHandle(f), fxx = fx, fy = f.boss ? BOSSY : 0, a = V.fa, an = a.anim, tk, tint = V.fTint && V.time < V.fTint.until ? V.fTint.c : null;
      if (f.state === 'in' && !f.boss) fxx = fx + (V.target - V.scroll);
      if (V.bossDrop) { e = V.time - V.bossDrop; if (e < 0.16) fy = BOSSY - 260 * (1 - e / 0.16); }
      if (S.tell) { p = clamp((S.t - S.tell.t0) / KNOB.tell, 0, 0.999); an = 'attack'; tk = Math.floor(p * 4); fxx += Math.round(4 * Math.sin(p * Math.PI)); }
      else if (an === 'tell') { an = 'idle'; tk = Math.floor(V.at * 10); }
      else if (an === 'idle') tk = Math.floor(V.at * 10);
      else { tk = a.s + Math.floor((V.at - a.t0) * 10 * (a.slow || 1)); if (tk >= len(fh, an) && an !== 'defeated') { an = 'idle'; tk = Math.floor(V.at * 10); } }
      if (V.fin) { e = V.time - V.fin.t0; fxx += Math.round(60 * ease(e / 1.2)); }
      if (!f.boss) shadow(fxx, 30);
      if (S.tell && (OPT.tell === 'C' || OPT.tell === 'D' || f.boss)) { s = spr(fh, an, tk, true, 'white'); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (q) { ctx.drawImage(s.c, Math.round(fxx) - s.fx + q[0], Math.round(fy) - s.fy + q[1]); }); }
      s = fig(fh, an, tk, true, fxx, fy, tint);
      if (S.tell) { var ws = spr(fh, an, tk, true); tellPos = ws.w ? [fxx + ws.w.x, fy + ws.w.y] : [fxx - 10, f.boss ? -150 : -56]; }
    }
    /* the crew mate drops in */
    if (V.crew) { e = V.time - V.crew.t0; if (e > 1.0) V.crew = null; else { var cxw, cyw, ca = 'idle', ct = 0; if (e < 0.4) { p = e / 0.4; cxw = -170 + (fx - 34 + 170) * p; cyw = -110 * (1 - p) * (1 - p) - 50 * Math.sin(p * Math.PI); ca = 'attack'; ct = 4; } else if (e < 0.62) { cxw = fx - 34; cyw = 0; ca = 'attack'; ct = 5 + Math.floor((e - 0.4) * 10); } else { p = (e - 0.62) / 0.38; cxw = fx - 34 - 190 * p; cyw = -90 * Math.sin(p * Math.PI * 0.7); ca = 'victory'; ct = 2; } if (cyw > -2) shadow(cxw, 30); fig(V.crew.h, ca, ct, false, cxw, cyw); if (e >= 0.4 && e < 0.5) arc(cxw + 24, -30, 30, -1.2, 1.2, 6, '#7CF0DC'); } }
    /* the hero */
    var hh = handle('me'), hxx = hx, hy = 0, ha = V.ha, han = ha.anim, ht, htint = V.hTint && V.time < V.hTint.until ? V.hTint.c : null, duelOn = (S.mode === 'farm' || S.mode === 'boss') && f && f.state === 'fight' && !S.tell;
    if (han === 'idle') ht = Math.floor(V.at * 10); else { ht = ha.s + Math.floor((V.at - ha.t0) * 10); if (ht >= len(hh, han)) { if (han === 'defeated') ht = len(hh, han) - 1; else { han = 'idle'; ht = Math.floor(V.at * 10); V.ha = { anim: 'idle', t0: 0, s: 0 }; } } }
    if (han === 'idle' && duelOn && S.hero.nextBlow - S.t < 0.1 && S.t >= S.hero.busyUntil) { han = 'attack'; ht = 4; hxx -= 3; }
    if (han === 'attack') { e = V.at - ha.t0; hxx += V.ha.anim === 'attack' ? Math.round(14 * (1 - clamp(e / 0.3, 0, 1))) : 0; }
    if (f && f.state === 'in' && !f.boss) { hy = -Math.abs(Math.round(2 * Math.sin(V.time * 22))); hxx += 2; if (Math.random() < 0.4) V.parts.push({ x: hx - 14, y: -1, vx: -40 - Math.random() * 30, vy: -10 - Math.random() * 20, life: 0.3, t: 0, col: V.bg === 'reef' ? '#7C929A' : '#C9A87C', s: 2 }); }
    if (V.sup) { e = V.time - V.sup.t0; if (e > 0.7) { V.sup = null; V.ha = { anim: 'idle', t0: 0, s: 0 }; han = 'idle'; ht = Math.floor(V.at * 10); } else if (e < 0.36) { han = 'cast'; ht = Math.floor(e * 14); hxx -= Math.round(8 * e / 0.36); } else { han = 'attack'; ht = 5 + Math.floor((e - 0.4) * 10); hxx += Math.round((fx - hx - 30) * (1 - clamp((e - 0.5) / 0.2, 0, 1))); } }
    if (S.mode === 'defeat') hxx -= Math.round(20 * ease((V.time - V.def.t0) / 0.6));
    shadow(hxx, 30); fig(hh, han, ht, false, hxx, hy, htint);
    /* fx in the world */
    for (i = V.smears.length - 1; i >= 0; i--) { m = V.smears[i]; e = V.time - m.t0; if (e < 0) continue; if (e > (m.big ? 0.16 : 0.1)) { V.smears.splice(i, 1); continue; } arc(m.x - m.r * 0.6, m.y, m.r, -1.25, 1.25, m.big ? 9 : 6, m.big ? '#FFFFFF' : '#19C8B4'); arc(m.x - m.r * 0.6 - 2, m.y, m.r, -1.1, 1.1, m.big ? 5 : 3, m.big ? '#9AD8FF' : '#FFD98A'); }
    if (V.sup) { e = V.time - V.sup.t0; if (e > 0.36 && e < 0.56) { ctx.fillStyle = V.sup.tapped ? '#FFFFFF' : '#FFF2C0'; ctx.fillRect(hx - 10, -34, fx - hx + 50, 3); ctx.fillStyle = '#FFD23C'; ctx.fillRect(hx - 30, -30, fx - hx + 60, 1); ctx.fillRect(hx, -38, fx - hx + 30, 1); arc(fx - 28, -32, 40, -1.3, 1.3, 10, '#FFE08A'); } }
    if (V.clang) { e = V.time - V.clang.t0; if (e > 0.22) V.clang = null; else { var r = Math.round((V.clang.big ? 26 : 16) * (0.5 + e / 0.22 * 0.8)); glint(V.clang.x, V.clang.y, r, '#FFFFFF'); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(Math.round(V.clang.x) - 3, Math.round(V.clang.y) - 3, 7, 7); } }
    if (tellPos && OPT.tell !== 'A') { p = clamp((S.t - S.tell.t0) / KNOB.tell, 0, 1); glint(tellPos[0], tellPos[1], Math.round((f.boss ? 20 : 9) + 4 * Math.sin(V.time * 30)), '#FFFFFF'); }
    if (V.ball) { var bl = V.ball; e = clamp((V.time - bl.t0) / bl.dur, 0, 1); var x0 = bl.dir > 0 ? fx - 70 : hx + 22, x1 = bl.dir > 0 ? hx + 22 : fx - 30, bxw = x0 + (x1 - x0) * e, byw = (bl.dir > 0 ? -100 + 66 * e : -34 - 50 * e) - (bl.dir > 0 ? 40 * Math.sin(e * Math.PI) : 0), wh = S.rally && S.rally.white || bl.dir < 0; bl.x = bxw; bl.y = byw;
      ctx.fillStyle = '#0A1226'; ctx.fillRect(Math.round(bxw) - 7, Math.round(byw) - 9, 14, 18); ctx.fillRect(Math.round(bxw) - 9, Math.round(byw) - 7, 18, 14); ctx.fillStyle = wh ? '#FFFFFF' : '#56607A'; ctx.fillRect(Math.round(bxw) - 6, Math.round(byw) - 8, 12, 16); ctx.fillRect(Math.round(bxw) - 8, Math.round(byw) - 6, 16, 12); if (!wh) { ctx.fillStyle = '#8E9AB4'; ctx.fillRect(Math.round(bxw) - 4, Math.round(byw) - 6, 4, 3); } else glint(bxw, byw, 16 + Math.round(3 * Math.sin(V.time * 30)), '#FFFFFF');
      if (bl.dir < 0) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(Math.round(x0), Math.round(byw) - 1, Math.round(bxw - x0), 3); } }
    for (i = V.parts.length - 1; i >= 0; i--) { p = V.parts[i]; ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    if (B_storm()) { ctx.fillStyle = 'rgba(160,190,205,0.5)'; for (i = 0; i < 46; i++) { var rx = ((hs(i, 7) * 400 - V.time * 260 - i * 9) % 400 + 400) % 400 - 200 + c.cx, ry = ((hs(i, 9) * 220 + V.time * 520) % 220) - 200; ctx.fillRect(Math.round(rx), Math.round(ry), 1, 5); } }
    /* ---- screen space ---- */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (i = 0; i < V.posts.length; i++) postText(c, V.posts[i]);
    if (!V.intro && !V.turn && !V.fin && S.mode !== 'defeat') { s = w2s(c, hx - 2, -66); s[0] = Math.round(s[0]); s[1] = Math.round(s[1]) - 36 + (Math.floor(V.time * 2) % 2 ? 0 : 4); ctx.fillStyle = '#0A1226'; ctx.fillRect(s[0] - 34, s[1], 68, 30); ctx.fillRect(s[0] - 10, s[1] + 30, 20, 4); ctx.fillRect(s[0] - 6, s[1] + 34, 12, 4); ctx.fillStyle = '#19C8B4'; ctx.fillRect(s[0] - 31, s[1] + 3, 62, 24); ctx.fillRect(s[0] - 6, s[1] + 27, 12, 4); ctx.fillRect(s[0] - 2, s[1] + 31, 4, 3); ctx.font = "400 26px 'Jersey 25', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#06222A'; ctx.fillText('YOU', s[0], s[1] + 15); }
    if (tellPos && (OPT.tell === 'B')) { s = w2s(c, fx, f.boss ? -190 : -78); ctx.fillStyle = '#0A1226'; ctx.fillRect(s[0] - 26, s[1] - 34, 52, 60); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(s[0] - 22, s[1] - 30, 44, 52); ctx.fillStyle = '#0A1226'; ctx.fillRect(s[0] - 4, s[1] - 22, 8, 24); ctx.fillRect(s[0] - 4, s[1] + 6, 8, 8); }
    if (V.ball && S.rally) { s = w2s(c, V.ball.x, V.ball.y - 20); T('x' + Math.pow(2, V.ball.n + (V.ball.dir > 0 ? 1 : 0)), s[0], s[1], 44, '#FFFFFF'); }
    if (V.sup && V.sup.tapped) { e = V.time - V.sup.t0; if (e < 0.4) { p = ease(e / 0.12); var bx0 = Math.round(-700 + 700 * p); ctx.fillStyle = '#0A1226'; ctx.fillRect(bx0, 236, 700, 128); ctx.fillStyle = '#0E9C8E'; ctx.fillRect(bx0, 242, 700, 116); ctx.fillStyle = '#19C8B4'; ctx.fillRect(bx0, 242, 700, 8); ctx.save(); ctx.beginPath(); ctx.rect(bx0, 242, 700, 116); ctx.clip(); P.draw(ctx, hh, bx0 + 360, 190, { size: 'bust', k: 8 }); ctx.restore(); } }
    for (i = V.nums.length - 1; i >= 0; i--) { m = V.nums[i]; if (m.t > m.life) { V.nums.splice(i, 1); continue; } p = m.t / m.life; s = w2s(c, m.x, m.y); var pop = m.t < 0.08 ? 1.25 : 1, yy = s[1] - m.lift - 46 * ease(p * 1.4); if (p > 0.8 && Math.floor(V.time * 30) % 2) continue; T(m.text, clamp(s[0], 80, 1200), Math.max(150, yy), Math.round(m.size * pop), m.col); }
    if (V.call) { e = V.time - V.call.t0; if (e > V.call.life) V.call = null; else { var cw = Math.max(V.call.text.length * 30, (V.call.sub || '').length * 15) + 60, chh = V.call.sub ? 96 : 64, cy = V.call.y + (e < 0.08 ? -10 : 0); ctx.fillStyle = '#0A1226'; ctx.fillRect(640 - cw / 2, cy - 34, cw, chh); ctx.fillStyle = V.call.col; ctx.fillRect(640 - cw / 2, cy - 34, cw, 4); ctx.fillRect(640 - cw / 2, cy - 34 + chh - 4, cw, 4); T(V.call.text, 640, cy, 56, V.call.col); if (V.call.sub) T(V.call.sub, 640, cy + 40, 28, '#F4E3B0'); } }
    drawIntro(c); drawTurn(c); drawFinish(c); drawTeach(c);
    if (V.flash) { e = V.time - V.flash.t0; if (e > V.flash.dur) V.flash = null; else { ctx.globalAlpha = V.flash.a; ctx.fillStyle = V.flash.c; ctx.fillRect(0, 0, 1280, 644); ctx.globalAlpha = 1; } }
  }
  function B_storm() { return BG[V.bg].storm; }
  function introCut() { return V.intro && V.intro.first ? 1.9 : 0.25; }
  function drawIntro(c) {
    if (!V.intro) return; var e = V.time - V.intro.t0, cut = introCut(), f = S.foe, I = isl(S.island), bh, s, name;
    if (!f) { V.intro = null; return; } bh = foeHandle(f); name = bh.name.toUpperCase();
    if (false) { V.boss = true; V.bossDrop = V.time; V.posts = []; V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.85 }; V.fa = { anim: 'victory', t0: V.at + 0.16, s: 0 }; later(0.16, function () { shake(7); sfx('slam', 0.8); sparks(BX, 0, 30, ['#C9A87C', '#8C6B4A', '#E9D9A8'], 200, 60); }); for (var i = 0; i < 14; i++) V.parts.push({ x: BX - 60 + Math.random() * 120, y: -160 + Math.random() * 120, vx: (Math.random() - 0.5) * 500, vy: -200 * Math.random(), life: 0.8, t: 0, col: i % 2 ? '#E9D9A8' : '#C7B37C', s: 5 }); }
    if (e < cut && V.intro.first) { /* the giant poster unrolls */
      var hgt = Math.round(clamp((e - 0.3) / 0.45, 0, 1) * 13) / 13 * 520, x0 = 430, y0 = 70, w = 420; if (hgt <= 0) return;
      ctx.fillStyle = '#4A3424'; ctx.fillRect(x0 - 22, y0 - 16, w + 44, 20); ctx.fillStyle = '#7A6240'; ctx.fillRect(x0 - 6, y0, w + 12, hgt + 6); ctx.fillStyle = '#E9D9A8'; ctx.fillRect(x0, y0, w, hgt);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, hgt); ctx.clip();
      T('BOSS', 640, y0 + 46, 72, '#B8323C', 'center', '#3A1A12'); ctx.fillStyle = '#C7B37C'; ctx.fillRect(x0 + 30, y0 + 90, w - 60, 268); ctx.fillStyle = '#7A6240'; ctx.fillRect(x0 + 30, y0 + 90, w - 60, 4);
      ctx.save(); ctx.beginPath(); ctx.rect(x0 + 30, y0 + 94, w - 60, 264); ctx.clip(); s = spr(bh, 'idle', 0, true); var hd = f.id === 'leviathan' ? [-34, -128] : [-30, -150]; ctx.drawImage(s.c, 640 - (s.fx + hd[0]) * 4, y0 + 226 - (s.fy + hd[1]) * 4, s.c.width * 4, s.c.height * 4); ctx.restore();
      T(name.length > 22 ? I.boss.short : name, 640, y0 + 398, name.length > 18 ? 40 : 48, '#3A1A12', 'center', '#E9D9A8'); T('BOUNTY ' + fmt(f.bounty), 640, y0 + 456, 44, '#B8323C', 'center', '#E9D9A8');
      ctx.restore(); ctx.fillStyle = '#4A3424'; ctx.fillRect(x0 - 16, y0 + hgt, w + 32, 16); ctx.fillStyle = '#6B4A32'; ctx.fillRect(x0 - 16, y0 + hgt, w + 32, 4);
    }
    if (e >= cut + 0.2 && e < S.intro.len + 0.5) { var p = ease((e - cut - 0.2) / 0.12), bw = Math.round(1280 * p); ctx.fillStyle = '#0A1226'; ctx.fillRect(1280 - bw, 430, bw, 104); ctx.fillStyle = '#B8323C'; ctx.fillRect(1280 - bw, 436, bw, 6); ctx.fillRect(1280 - bw, 522, bw, 6); if (p > 0.9) { T(name, 640, 472, name.length > 22 ? 52 : 64, '#FFE9B0'); T('BOSS OF ISLAND ' + I.n, 640, 510, 26, '#FF8A7C'); } }
    if (e > S.intro.len + 0.5) { V.intro = null; V.bossDrop = null; }
  }
  function drawTurn(c) {
    if (!V.turn) return; var e = V.time - V.turn.t0, f = S.foe, I = isl(S.island), L = V.turn.len, p = ease(e / 0.14), sw;
    ctx.fillStyle = '#0A1226'; ctx.fillRect(0, 644 - Math.round(84 * p), 1280, 84);
    if (e > 0.12) { ctx.fillStyle = '#0A1226'; ctx.fillRect(0, 146, 1280, 92); ctx.fillStyle = '#B8323C'; ctx.fillRect(0, 146, 1280, 6); ctx.fillRect(0, 232, 1280, 6); T('TURNING POINT', 640, 190, 76, '#FFE9B0'); }
    if (e > 0.3) { /* the card */
      sw = ease((e - 0.3) / 0.16); var cx0 = Math.round(-340 + 420 * sw), cy0 = 252, bh2 = handle('boss', f.id, f.id === 'brasswick' ? 2 : 1), s2;
      ctx.fillStyle = '#0A1226'; ctx.fillRect(cx0 - 8, cy0 - 8, 316, 376); ctx.fillStyle = '#B8323C'; ctx.fillRect(cx0 - 4, cy0 - 4, 308, 368); ctx.fillStyle = '#2A1420'; ctx.fillRect(cx0, cy0, 300, 360);
      ctx.save(); ctx.beginPath(); ctx.rect(cx0, cy0, 300, 230); ctx.clip(); ctx.fillStyle = '#5A1E2A'; ctx.fillRect(cx0, cy0, 300, 230); for (var i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#7A2A34' : '#8E3A3C'; ctx.fillRect(cx0 + ((i * 53 + Math.floor(V.time * 20) * 12) % 340) - 20, cy0, 8, 230); }
      { s2 = spr(bh2, 'idle', 0, true); var hd = f.id === 'leviathan' ? [-34, -128] : [-30, -148]; ctx.drawImage(s2.c, cx0 + 150 - (s2.fx + hd[0]) * 3, cy0 + 120 - (s2.fy + hd[1]) * 3, s2.c.width * 3, s2.c.height * 3); } ctx.restore();
      T('PHASE 2', cx0 + 150, cy0 + 262, 52, '#FFE9B0'); T(I.boss.line2, cx0 + 150, cy0 + 304, 30, '#FF8A7C'); T('HE HITS HARDER', cx0 + 150, cy0 + 336, 26, '#F4E3B0');
    }
    if (false) { f.phase = 2; V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.8 }; shake(5); sparks(BX - 20, -150, 26, ['#8E3A44', '#C2A25E', '#6E2430'], 260, 80); V.fa = { anim: 'victory', t0: V.at, s: 0 }; }
    if (e > L - 0.9) T('KEEP TAPPING WHEN IT IS WHITE', 640, 602, 40, '#FFFFFF');
  }
  function drawFinish(c) {
    if (!V.fin) return; var e = V.time - V.fin.t0, f = S.foe, i;
    if (e < 0.16 && f) { /* the impact frame: cream bodies and speed lines on ink */
      ctx.fillStyle = '#0A1226'; ctx.fillRect(0, 0, 1280, 644); ctx.fillStyle = '#FFE9B0'; for (i = 0; i < 26; i++) { var a = i / 26 * 6.283 + 0.1, r0 = 150 + hs(i, 3) * 120, r1 = 900; ctx.beginPath(); ctx.moveTo(760 + Math.cos(a) * r0, 330 + Math.sin(a) * r0); ctx.lineTo(760 + Math.cos(a - 0.02) * r1, 330 + Math.sin(a - 0.02) * r1); ctx.lineTo(760 + Math.cos(a + 0.02) * r1, 330 + Math.sin(a + 0.02) * r1); ctx.fill(); }
      ctx.setTransform(c.K, 0, 0, c.K, 640 - c.cx * c.K, c.gy); fig(foeHandle(f), 'hit', 1, true, BX + 6, BOSSY, 'cream'); fig(handle('me'), 'attack', 5, false, BX - 96, 0, 'cream'); arc(BX - 60, -40, 56, -1.3, 1.3, 12, '#FFE9B0'); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    else if (e < 1.7) { T(V.fin.kind === 'rally' ? 'x8 FINISHER!' : 'FINISHER!', 640, 330, 96, '#FFD23C'); if (Math.random() < 0.5) sparks(BX + Math.random() * 60 - 30, -60 - Math.random() * 80, 2, ['#FFD23C', '#FFE9A8'], 120, 80); }
  }
  function drawTeach(c) {
    if (!V.teach || !S.hold) { if (V.teach && !S.hold) V.teach = null; return; } var e = V.time - V.teach.t0, bob = Math.floor(e * 3) % 2 ? 8 : 0, x = 1110, y = 470 - bob, r;
    ctx.fillStyle = '#0A1226'; ctx.fillRect(250, 156, 680, 76); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(250, 156, 680, 4); ctx.fillRect(250, 228, 680, 4); T('HIS WEAPON IS WHITE: TAP NOW!', 590, 194, 48, '#FFFFFF');
    /* a pixel hand pointing down at the button */

  }

  /* ---------- the view's own clock */
  function advance(dt, frozen) {
    V.time += dt; if (!frozen) V.at += dt * S.slow;
    for (var j = V.later.length - 1; j >= 0; j--) if (V.time >= V.later[j].at) V.later.splice(j, 1)[0].fn();
    if (V.intro && !V.boss && S.foe && V.time - V.intro.t0 >= introCut()) { V.boss = true; V.bossDrop = V.time; V.posts = []; V.bodies = []; V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.85 }; V.fa = { anim: 'victory', t0: V.at + 0.16, s: 0 }; later(0.16, function () { shake(7); sfx('slam', 0.8); sparks(BX, 0, 30, ['#C9A87C', '#8C6B4A', '#E9D9A8'], 200, 60); }); for (var q = 0; q < 14; q++) V.parts.push({ x: BX - 60 + Math.random() * 120, y: -160 + Math.random() * 120, vx: (Math.random() - 0.5) * 500, vy: -200 * Math.random(), life: 0.8, t: 0, col: q % 2 ? '#E9D9A8' : '#C7B37C', s: 5 }); }
    if (V.turn && S.foe && S.foe.phase === 1 && S.foe.id === 'brasswick' && V.time - V.turn.t0 > 0.55) { S.foe.phase = 2; V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.8 }; shake(5); sparks(BX - 20, -150, 26, ['#8E3A44', '#C2A25E', '#6E2430'], 260, 80); V.fa = { anim: 'victory', t0: V.at, s: 0 }; }
    var i, p, sh = V.sh; if (sh.a > 0.1) { sh.x = Math.round((Math.random() * 2 - 1) * sh.a); sh.y = Math.round((Math.random() * 2 - 1) * sh.a * 0.6); sh.a *= Math.pow(0.0008, dt); } else { sh.a = 0; sh.x = sh.y = 0; }
    V.dim += (V.dimTo - V.dim) * Math.min(1, dt * 14);
    for (i = V.parts.length - 1; i >= 0; i--) { p = V.parts[i]; p.t += dt; if (p.t > p.life) { V.parts.splice(i, 1); continue; } p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 0 && p.vy > 0) { p.y = 0; p.vy *= -0.3; } }
    for (i = 0; i < V.nums.length; i++) V.nums[i].t += dt;
    if (B_storm()) { if (V.bolt > 0) V.bolt -= dt; else if (Math.random() < dt / 9) V.bolt = 0.07; }
  }

  /* ------------------------------------------------------------------ HUD (DOM: names, numbers, buttons) */
  var CSS = "#fg{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font:400 28px/1 'Jersey 25',sans-serif;letter-spacing:1px;color:#F4F8FF;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;background:#0A1226}" +
    "#fgC{position:absolute;left:0;top:0;width:1280px;height:644px;image-rendering:pixelated;cursor:pointer}" +
    ".fgB{position:absolute;top:68px;width:416px;height:66px}.fgB.L{left:20px}.fgB.R{right:20px}" +
    ".fgB .pt{position:absolute;top:0;width:60px;height:60px;border:3px solid #0A1226;background:#22304E;overflow:hidden}.fgB.L .pt{left:0}.fgB.R .pt{right:0}.fgB .pt canvas{position:absolute;left:2px;top:2px;width:56px;height:56px;image-rendering:pixelated}" +
    ".fgB .nm{position:absolute;top:0;height:28px;font-size:28px;line-height:28px;white-space:nowrap;text-shadow:2px 2px #0A1226,-2px 2px #0A1226,2px -2px #0A1226,-2px -2px #0A1226,0 4px #0A1226}.fgB.L .nm{left:76px}.fgB.R .nm{right:76px;text-align:right}" +
    ".fgB .nm b{font-weight:400;background:#19C8B4;color:#06222A;padding:0 8px;margin-right:8px;text-shadow:none}.fgB.R .nm b{background:#FF6A3C;color:#2A0A04;margin:0 0 0 8px}" +
    ".fgB .tr{position:absolute;top:32px;width:336px;height:28px;border:3px solid #0A1226;background:#1A2238;overflow:hidden}.fgB.L .tr{left:72px}.fgB.R .tr{right:72px}" +
    ".fgB .tr i,.fgB .tr u{position:absolute;top:0;height:100%;display:block}.fgB.L i,.fgB.L u{left:0}.fgB.R i,.fgB.R u{right:0}.fgB u{background:#FFE9B0;transition:width .5s steps(6)}.fgB.L i{background:#19C8B4;box-shadow:inset 0 5px #6CF0DC,inset 0 -5px #0E9488}.fgB.R i{background:#FF6A3C;box-shadow:inset 0 5px #FFA06C,inset 0 -5px #C8401C}" +
    ".fgB.low i{background:#FF4A3C!important;box-shadow:inset 0 5px #FF9A8C,inset 0 -5px #B02418!important}" +
    ".fgB .tr span{position:absolute;left:0;top:0;width:100%;text-align:center;font-size:26px;line-height:28px;color:#FFFFFF;text-shadow:2px 0 #0A1226,-2px 0 #0A1226,0 2px #0A1226,0 -2px #0A1226,2px 2px #0A1226,-2px 2px #0A1226}" +
    "#fgS{position:absolute;left:510px;top:66px;width:260px;text-align:center;text-shadow:2px 2px #0A1226,-2px 2px #0A1226,2px -2px #0A1226,-2px -2px #0A1226,0 4px #0A1226}#fgS .l1{font-size:30px;line-height:30px;color:#FFFFFF}#fgS .pp{height:18px;margin:4px 0 2px;display:flex;justify-content:center;gap:5px;align-items:center}" +
    "#fgS .pp i{display:block;width:14px;height:14px;background:#1A2238;border:3px solid #0A1226}#fgS .pp i.on{background:#FFE9B0}#fgS .pp i.sk{width:22px;height:20px;background:#B8323C}#fgS .l2{font-size:26px;line-height:26px;color:#FFE9B0}#fgS .l2.hot{color:#FFE9B0;background:#B8323C;display:inline-block;padding:1px 10px;text-shadow:none;border:3px solid #0A1226}" +
    "#fgR{position:absolute;right:24px;top:504px;width:284px;text-align:center;font-size:28px;line-height:30px;color:#F4E3B0;text-shadow:2px 2px #0A1226,-2px 2px #0A1226,2px -2px #0A1226,-2px -2px #0A1226,0 4px #0A1226}#fgR b{font-weight:400;background:#FFFFFF;color:#0A1226;padding:0 8px;text-shadow:none}" +
    "#fgS.hide{display:none}#fgS.boss{left:20px;top:140px;width:auto;text-align:left;display:flex;gap:12px;align-items:center}#fgS.boss .pp{display:none}#fgS.boss .l1{font-size:26px}" +
    "#fgBtn{position:absolute;right:24px;top:540px;width:284px;height:92px;box-sizing:border-box;border:3px solid transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:44px;color:#9FB0D8;image-rendering:pixelated}" +
    "#fgBtn .g{position:absolute;left:14px;right:14px;bottom:12px;height:12px;background:#0A1024;border:2px solid #05070F}#fgBtn .g i{display:block;height:100%;width:0;background:#19C8B4}#fgBtn .lb{position:relative;top:-8px}#fgBtn.w{color:#0A1226;font-size:60px}#fgBtn.w .g{display:none}#fgBtn.w .lb{top:0}" +
    "#fgBtn.w{animation:fgP .24s steps(2) infinite}@keyframes fgP{0%{transform:scale(1)}50%{transform:scale(1.06)}}#fgBtn.dud{animation:fgD .2s steps(4)}@keyframes fgD{0%{transform:translate(4px,0)}50%{transform:translate(-4px,0)}100%{transform:none}}#fgBtn.rest{filter:brightness(.6)}" +
    ".fgP{position:absolute;box-sizing:border-box;border:3px solid transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;white-space:nowrap;image-rendering:pixelated}" +
    "#fgSp{left:24px;top:548px;width:150px;height:84px;font-size:30px}#fgAu{position:absolute;left:26px;top:514px;font-size:26px;line-height:26px;color:#BFE8D0;text-shadow:2px 2px #0A1226,-2px 2px #0A1226,2px -2px #0A1226,-2px -2px #0A1226,0 4px #0A1226}#fgAu i{display:inline-block;width:14px;height:14px;background:#4CE08A;border:3px solid #0A1226;margin-right:8px;vertical-align:-1px}" +
    "#fgN{left:24px;top:420px;height:84px;padding:0 18px;font-size:30px;color:#3A1A02;display:none;animation:fgN 1s steps(2) infinite}@keyframes fgN{50%{filter:brightness(1.25)}}#fgN b{font-weight:400;background:#3A1A02;color:#FFE9A8;padding:1px 8px;margin-right:10px}" +
    "#fgH{position:absolute;right:128px;top:446px;width:78px;height:90px;image-rendering:pixelated;display:none;pointer-events:none;animation:fgHb .5s steps(2) infinite}@keyframes fgHb{50%{transform:translateY(14px)}}#fgK{position:absolute;left:310px;top:184px;width:660px;box-sizing:border-box;border:3px solid transparent;padding:22px 26px 24px;text-align:center;display:none;image-rendering:pixelated}#fgK h1{margin:0 0 12px;font:400 60px/60px 'Jersey 25';letter-spacing:2px}#fgK p{margin:8px 0;font-size:30px;line-height:34px}#fgK p.s{font-size:26px;color:#BFD0F0;white-space:nowrap}" +
    "#fgK .row{opacity:0;transform:translateY(12px);transition:opacity .01s,transform .15s steps(3)}#fgK .row.on{opacity:1;transform:none}#fgK .big{font-size:44px;line-height:48px;color:#FFD23C}#fgK canvas{image-rendering:pixelated;vertical-align:middle;margin-right:10px}" +
    "#fgK .bs{display:flex;justify-content:center;gap:18px;margin-top:18px}#fgK .fgP{position:relative;height:80px;padding:0 26px;font-size:36px}#fgK .gold{color:#3A1A02}#fgK .gold b{font-weight:400;background:#3A1A02;color:#FFE9A8;padding:1px 8px;margin-right:10px;font-size:28px}";
  var FR = {};
  function el(tag, id, cls, html, parent) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html) e.innerHTML = html; (parent || host).appendChild(e); return e; }
  function fr(e, name) { e.style.borderImage = FR[name] + ' 6 fill / 18px'; }
  function buildHud() {
    var st = document.createElement('style'); st.id = 'fgCss'; st.textContent = CSS; document.head.appendChild(st);
    var mkF = SH && SH.test && SH.test.frame ? SH.test.frame : function () { return 'none'; };
    FR.navy = mkF({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }); FR.gold = mkF({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }); FR.white = mkF({ line: '#05070F', trim: '#FFFFFF', hi: '#FFFFFF', face: '#FFFFFF', lo: '#B8C8E8', lip: 3 }); FR.dark = mkF({ line: '#05070F', trim: '#5A6A9A', hi: '#1C2850', face: '#101836', lo: '#0A1024' });
    cv = el('canvas', 'fgC'); cv.width = 1280; cv.height = 644; ctx = cv.getContext('2d');
    hud.L = el('div', null, 'fgB L', '<div class="pt"></div><div class="nm"><b>YOU</b><span></span></div><div class="tr"><u></u><i></i><span></span></div>');
    hud.R = el('div', null, 'fgB R', '<div class="pt"></div><div class="nm"><span></span><b>ENEMY</b></div><div class="tr"><u></u><i></i><span></span></div>');
    hud.S = el('div', 'fgS', null, '<div class="l1"></div><div class="pp"></div><div class="l2"></div>');
    hud.rule = el('div', 'fgR', null, 'TAP WHEN IT IS <b>WHITE</b>');
    hud.btn = el('div', 'fgBtn', null, '<span class="lb"></span><div class="g"><i></i></div>');
    hud.sp = el('div', 'fgSp', 'fgP', 'SPEED<br>x1'); hud.sp.style.textAlign = 'center'; hud.sp.style.lineHeight = '30px'; fr(hud.sp, 'navy');
    hud.au = el('div', 'fgAu', null, '<i></i>AUTO FIGHT IS ON');
    hud.next = el('div', 'fgN', 'fgP', '<b>NEXT</b>UPGRADE READY'); fr(hud.next, 'gold');
    hud.card = el('div', 'fgK'); fr(hud.card, 'navy');
    hud.hand = el('canvas', 'fgH'); hud.hand.width = 13; hud.hand.height = 15; (function (g) { function r(a, b, w, h, col) { g.fillStyle = col; g.fillRect(a, b, w, h); }   /* a pixel hand that points down */
      r(0, 0, 13, 9, '#0A1226'); r(4, 8, 5, 7, '#0A1226'); r(1, 1, 11, 7, '#FFE0B8'); r(5, 8, 3, 6, '#FFE0B8'); r(1, 1, 11, 1, '#FFF2DC'); r(3, 2, 1, 5, '#E8B088'); r(6, 2, 1, 5, '#E8B088'); r(9, 2, 1, 5, '#E8B088'); r(1, 7, 4, 1, '#E8B088'); r(8, 7, 4, 1, '#E8B088'); })(hud.hand.getContext('2d'));
    var pt = P.canvas(handle('me'), { size: 'bust', k: 2 }); hud.L.querySelector('.pt').appendChild(pt); hud.L.querySelector('.nm span').textContent = PL.name || 'HERO';
    function press(e) { e.preventDefault(); e.stopPropagation(); tap(); }
    cv.addEventListener('pointerdown', press); hud.btn.addEventListener('pointerdown', press);
    hud.sp.addEventListener('pointerdown', function (e) { e.preventDefault(); speed = speed === 1 ? 2 : speed === 2 ? 3 : 1; hud.sp.innerHTML = 'SPEED<br>x' + speed; });
    hud.next.addEventListener('pointerdown', function (e) { e.preventDefault(); if (SH) SH.go('upgrades'); });
    hud.key = function (e) { if (e.code === 'Space') { e.preventDefault(); tap(); } }; window.addEventListener('keydown', hud.key);
    host.className = (host.className + ' fgHud' + OPT.hud).trim();
    if (OPT.hud === 'B') addCss(".fgB{top:auto}"); /* B is placed every frame above the heads */
    if (OPT.hud === 'C') addCss(".fgB.L{left:150px;top:74px}.fgB.R{right:150px;top:74px}.fgB .pt{display:none}.fgB.L .tr{left:0;width:480px}.fgB.R .tr{right:0;width:480px}.fgB.L .nm{left:0}.fgB.R .nm{right:0}#fgS{top:138px}");
    if (OPT.hud === 'D') addCss(".fgB{top:466px}.fgB.L{left:24px}.fgB.R{right:340px}#fgSp{top:562px}#fgR{top:470px}#fgN{top:400px}");
  }
  function addCss(s) { document.getElementById('fgCss').textContent += s; }
  var last = {};
  function set(k, v, fn) { if (last[k] !== v) { last[k] = v; fn(v); } }
  function updHud() {
    var h = S.hero, f = S.foe, I = isl(S.island), w = white(), b = hud.btn, c;
    set('hw', Math.round(clamp(h.hp / h.max, 0, 1) * 112) * 3, function (v) { hud.L.querySelector('i').style.width = v + 'px'; hud.L.querySelector('u').style.width = v + 'px'; });
    set('ht', fmt(Math.max(0, h.hp)) + ' / ' + fmt(h.max), function (v) { hud.L.querySelector('.tr span').textContent = v; });
    set('hl', h.hp / h.max < 0.3, function (v) { hud.L.classList.toggle('low', v); });
    set('fid', f ? f.id + (f.phase || '') : (last.fid || ''), function () { if (!f) return; var fh = foeHandle(f), pt = hud.R.querySelector('.pt'); pt.innerHTML = ''; if (!f.boss) pt.appendChild(P.canvas(fh, { size: 'bust', k: 2 })); else { var bc = mk(56, 56), g = bc.getContext('2d'), s = spr(fh, 'idle', 0, true), hd = f.id === 'leviathan' ? [-34, -128] : [-30, -150]; g.imageSmoothingEnabled = false; g.drawImage(s.c, 28 - (s.fx + hd[0]), 28 - (s.fy + hd[1])); pt.appendChild(bc); }
      hud.R.querySelector('.nm span').textContent = (f.boss ? I.boss.short : fh.name.toUpperCase()); hud.R.querySelector('.nm b').textContent = f.boss ? 'BOSS' : 'ENEMY'; });
    if (f) { set('fw', Math.round(clamp(f.hp / f.max, 0, 1) * 112) * 3, function (v) { hud.R.querySelector('i').style.width = v + 'px'; hud.R.querySelector('u').style.width = v + 'px'; }); set('ft', fmt(Math.max(0, f.hp)) + ' / ' + fmt(f.max), function (v) { hud.R.querySelector('.tr span').textContent = v; }); }
    else { set('fw', 0, function (v) { hud.R.querySelector('i').style.width = '0px'; hud.R.querySelector('u').style.width = '0px'; }); set('ft', '0', function () { hud.R.querySelector('.tr span').textContent = '0'; }); }
    var bossOn = S.mode !== 'farm' || S.spawnBoss;
    set('s1', 'ISLAND ' + I.n + ' · ' + (bossOn && S.mode !== 'farm' ? I.name : Math.min(S.kills, KNOB.stage) + ' / ' + KNOB.stage), function (v) { hud.S.querySelector('.l1').textContent = v; });
    set('s2', bossOn ? 'BOSS FIGHT' : S.kills >= KNOB.stage - 1 ? 'BOSS NEXT' : 'BOSS IN ' + (KNOB.stage - S.kills), function (v) { var l = hud.S.querySelector('.l2'); l.textContent = v; l.className = 'l2' + (v !== 'BOSS IN ' + (KNOB.stage - S.kills) ? ' hot' : ''); });
    set('pp', S.kills + (bossOn ? 100 : 0), function () { var s = ''; for (var i = 0; i < KNOB.stage; i++) s += '<i class="' + (i < S.kills ? 'on' : '') + '"></i>'; hud.S.querySelector('.pp').innerHTML = s + '<i class="sk"></i>'; });
    var label = S.rally && S.rally.white ? 'HIT IT!' : S.tell && w ? 'PARRY!' : w ? 'SUPER!' : 'SUPER', rest = S.clock < S.cool;
    set('bw', w ? 'white' : 'dark', function (v) { fr(b, v); b.classList.toggle('w', w); });
    set('bl', label, function (v) { b.querySelector('.lb').textContent = v; });
    set('bg', Math.round(S.gauge / KNOB.superNeed * 20), function (v) { b.querySelector('.g i').style.width = v * 5 + '%'; });
    set('br', rest && !w, function (v) { b.classList.toggle('rest', v); });
    set('hand', !!(S.hold && V.teach), function (v) { hud.hand.style.display = v ? 'block' : 'none'; });
    set('rule', !!(S.hold && V.teach) || S.mode === 'intro' || S.mode === 'turn' || S.mode === 'finish' || S.mode === 'reward' || S.mode === 'defeat', function (v) { hud.rule.style.visibility = v ? 'hidden' : 'visible'; });
    var up = PL.beli >= KNOB.upPrice && (S.mode === 'farm');
    set('nx', up, function (v) { hud.next.style.display = v ? 'flex' : 'none'; if (SH) { SH.badge('upgrades', v ? 1 : 0); if (SH.next) SH.next(v ? function () { return 'upgrades'; } : null); } });
    var cine = S.mode === 'intro' || S.mode === 'turn' || S.mode === 'finish' || S.mode === 'reward' || S.mode === 'defeat';
    set('sb', S.mode === 'intro' || S.mode === 'turn' ? 'hide' : bossOn && S.mode !== 'farm' ? 'boss' : '', function (v) { hud.S.className = v; });
    set('cine', cine, function (v) { hud.btn.style.visibility = hud.sp.style.visibility = hud.au.style.visibility = v ? 'hidden' : 'visible'; });
    if (OPT.hud === 'B') { c = cam(); var a = w2s(c, heroX(), -74), e = w2s(c, foeX(), S.foe && S.foe.boss ? -196 : -74); hud.L.style.cssText = 'left:' + clamp(Math.round(a[0] - 250), 8, 820) + 'px;top:' + Math.max(64, Math.round(a[1] - 66)) + 'px'; hud.R.style.cssText = 'left:' + clamp(Math.round(e[0] - 200), 8, 820) + 'px;right:auto;top:' + Math.max(64, Math.round(e[1] - 66)) + 'px'; }
  }
  function hideCard() { hud.card.style.display = 'none'; hud.card.innerHTML = ''; V.card = null; }
  function showReward(d) {
    var f = S.foe, I = isl(S.island), N = isl(S.island + 1), cm = handle('crew', I.boss.crew), k = hud.card, rows;
    fr(k, 'navy'); k.style.display = 'block'; V.card = 'reward';
    k.innerHTML = '<h1 style="color:#FFD23C">BOSS DEFEATED!</h1><p class="row big">+' + fmt(d.pay) + ' BELI</p><p class="row" id="fgCrew">NEW CREW MATE: ' + cm.name.toUpperCase() + '</p><p class="row">ISLAND ' + N.n + ' IS OPEN: ' + N.name + '</p><div class="bs row"><div class="fgP gold" id="fgGo">SAIL ON</div></div>';
    var cc = P.canvas(cm, { size: 'bust', k: 2 }); k.querySelector('#fgCrew').insertBefore(cc, k.querySelector('#fgCrew').firstChild); fr(k.querySelector('#fgGo'), 'gold');
    rows = k.querySelectorAll('.row'); [].forEach.call(rows, function (r, i) { setTimeout(function () { r.classList.add('on'); if (i === 0) { pay(d.pay, 640, 290, 14); sfx('coins', 0.5); } else sfx('ding', 0.3); }, (250 + i * 450) / fast); });
    k.querySelector('#fgGo').addEventListener('pointerdown', function (e) { e.preventDefault(); if (S.mode === 'reward') nextIsland(); }); sfx('fanfare', 0.5);
  }
  function showDefeat() {
    if (!S || S.mode !== 'defeat') return; var f = S.foe, I = isl(S.island), k = hud.card, can = PL.beli >= KNOB.upPrice, who = f ? (f.boss ? I.boss.short : foeHandle(f).name.toUpperCase()) : 'THE ENEMY';
    fr(k, 'navy'); k.style.display = 'block'; V.card = 'defeat';
    k.innerHTML = '<h1 style="color:#FFE9B0">YOU RETREAT</h1><p>' + who + ' WAS TOO STRONG.</p><p class="s">NOTHING IS LOST. TRAIN OR UPGRADE, THEN TRY AGAIN.</p><div class="bs"><div class="fgP gold" id="fgUp"><b>NEXT</b>' + (can ? 'UPGRADE ATTACK' : 'GO TRAIN') + '</div><div class="fgP" id="fgBack" style="color:#C8D4F0">KEEP FARMING</div></div>';
    fr(k.querySelector('#fgUp'), 'gold'); fr(k.querySelector('#fgBack'), 'dark');
    k.querySelector('#fgUp').addEventListener('pointerdown', function (e) { e.preventDefault(); V.went = SH ? SH.go(can ? 'upgrades' : 'train') : 'none'; });
    k.querySelector('#fgBack').addEventListener('pointerdown', function (e) { e.preventDefault(); if (S.mode === 'defeat') retreat(); });
  }

  /* ------------------------------------------------------------------ the loop */
  function step(dtWall) { var n = Math.max(1, Math.ceil(dtWall / (1 / 60))), dt = dtWall / n, i; for (i = 0; i < n; i++) { var frozen = S.freeze > 0 || S.hold; tick(dt); advance(dt, frozen); } }
  function loop(now) { raf = requestAnimationFrame(loop); var dt = Math.min(0.1, (now - lastNow) / 1000); V.fps = V.fps ? V.fps * 0.95 + 0.05 / Math.max(0.001, dt) : 60; lastNow = now; if (warmQ.length) warmStep(S.mode === 'intro' || S.mode === 'turn' ? 40 : 4); if (!paused) step(dt * speed * fast); render(); updHud(); }
  function start() {
    BG.harbour = buildHarbour(); BG.reef = buildReef(); buildHud();
    S = newState({ taught: (function () { try { return !!localStorage.getItem('fight_taught'); } catch (e) { return false; } })() || /[?&]taught/.test(location.search) }); try { localStorage.setItem('fight_taught', '1'); } catch (e) { }
    V = newView(); V.bg = isl(S.island).bg; lastNow = performance.now(); opened = true; window.PAGE_FIGHT.ready = true; raf = requestAnimationFrame(loop);
  }
  var API = window.PAGE_FIGHT = {
    KNOB: KNOB, ready: false,
    open: function (stage, api) { api = api || {}; host = document.createElement('div'); host.id = 'fg'; stage.appendChild(host); P = window.PEOPLE; SH = window.SHELL; PL = window.PLAYER; var q = location.search, m;
      if ((m = /[?&]hud=(\w)/.exec(q))) OPT.hud = m[1]; if ((m = /[?&]tell=(\w)/.exec(q))) OPT.tell = m[1]; if ((m = /[?&]pay=(\w)/.exec(q))) OPT.pay = m[1]; if (api.opt) Object.assign(OPT, api.opt);
      P.ready(function () { var go = function () { start(); }; if (document.fonts && document.fonts.load) document.fonts.load("30px 'Jersey 25'").then(go, go); else go(); }); },
    close: function () { cancelAnimationFrame(raf); if (hud.key) window.removeEventListener('keydown', hud.key); if (host && host.parentNode) host.parentNode.removeChild(host); var c = document.getElementById('fgCss'); if (c) c.parentNode.removeChild(c); opened = false; S = V = null; hud = {}; last = {}; API.ready = false; },
    test: {
      fast: function (x) { fast = x || 1; return fast; },
      pause: function (on) { paused = on !== false; },
      state: function () { if (!S) return null; var f = S.foe; return { mode: S.mode, island: S.island + 1, kills: S.kills, total: S.total, clock: +S.clock.toFixed(2), hero: { hp: Math.round(S.hero.hp), max: S.hero.max, atk: S.hero.atk }, foe: f ? { id: f.id, boss: f.boss, hp: f.hp, max: f.max, state: f.state, phase: f.phase || 0, bounty: f.bounty } : null, white: white(), tell: !!S.tell, superReady: S.superAt !== null, gauge: S.gauge, rally: S.rally ? { n: S.rally.n, ph: S.rally.ph, white: S.rally.white } : null, hold: S.hold, card: V.card, went: V.went || null,
        stats: JSON.parse(JSON.stringify(S.stats)), bossTime: +S.bossTime.toFixed(2), bossTimes: S.bossTimes.slice(), lost: S.lost, speed: speed, beli: PL.beli, next: hud.next.style.display === 'flex', opt: OPT, warm: warmQ.length, peopleErrors: (P.errors || []).slice() }; },
      tap: function () { return tap(); },
      kill: function () { if (S.foe && !S.foe.boss && S.foe.hp > 0) { S.foe.state = 'fight'; damage(S.foe.hp + 1, 'blow'); return true; } return false; },
      boss: function (island) { if (typeof island === 'number') { S.island = island - 1; V.bg = isl(S.island).bg; } hideCard(); S.mode = 'farm'; S.foe = null; S.tell = null; S.rally = null; S.hold = false; S.kills = KNOB.stage; S.spawnBoss = true; S.spawnAt = S.t; V.boss = false; V.fin = null; V.def = null; V.intro = null; V.turn = null; V.dimTo = 0; V.posts = []; V.bodies = []; return true; },
      hurtBoss: function (frac) { var f = S.foe; if (f && f.boss && S.mode === 'boss') { damage(Math.max(1, f.hp - Math.ceil(f.max * frac)) / 0.92, 'blow'); return true; } return false; },
      hurtHero: function (frac) { S.hero.hp = Math.max(1, Math.round(S.hero.max * frac)); },
      island: function (n) { S.island = n - 1; retreat(); return isl(S.island).name; },
      lose: function () { if (S.foe) { S.hero.hp = 0; defeat(); return true; } return false; },
      gauge: function () { S.gauge = KNOB.superNeed; },
      tellNow: function () { if (S.foe && S.foe.state === 'fight') { S.foe.tellAt = S.t; return true; } return false; },
      beli: function (n) { PL.beli = n; PL.changed && PL.changed('beli'); },
      run: function (sec) { var n = Math.round(sec * 60), i; for (i = 0; i < n; i++) step(1 / 60); render(); updHud(); },
      until: function (name, maxSec) { var n = Math.round((maxSec || 30) * 60), i, C = { tell: function () { return S.tell && S.t - S.tell.t0 > 0.3; }, superReady: function () { return S.superAt !== null && !S.tell && S.t - S.superAt > 0.1; }, fight: function () { return S.foe && S.foe.state === 'fight'; }, boss: function () { return S.mode === 'boss'; }, turn: function () { return S.mode === 'turn'; }, rally: function () { return S.mode === 'rally'; }, ballWhite: function () { return S.rally && S.rally.white && S.rally.n > 0; }, finish: function () { return S.mode === 'finish'; }, reward: function () { return S.mode === 'reward'; }, defeat: function () { return S.mode === 'defeat'; }, crew: function () { return !!V.crew; }, farm: function () { return S.mode === 'farm' && S.foe && S.foe.state === 'fight'; } }[name];
        for (i = 0; i < n; i++) { if (C()) break; step(1 / 60); } render(); updHud(); return i < n; },
      auto: function (n, o) { return robot('auto', n || 200, o); },
      perfect: function (n, o) { return robot('perfect', n || 200, o); },
      blind: function (n, o) { return robot('blind', n || 200, o); },
      robot: robot,
      opt: function (o) { Object.assign(OPT, o); return OPT; },
      taught: function (v) { S.taught = v; },
      fps: function () { return V.fps || 0; }
    }
  };
})();
