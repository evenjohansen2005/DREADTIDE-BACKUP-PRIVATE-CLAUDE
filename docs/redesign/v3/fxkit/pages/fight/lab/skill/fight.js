/* fight.js: two playable 30-second slices of "the fight as a game of hands" (helper: skill).
   MODE 'a' = LOCK: one tap when the pixel ring locks. On YOUR heavy strike it grades the hit; on the ENEMY's wind-up it is a parry. 3 perfects = finisher.
   MODE 'b' = RALLY: damage numbers are physical things. A live number hangs in the air and grows; tap IT to smack it back. The boss serves an iron
              number and you play tennis with it until someone eats it.
   Auto plays both, honestly weaker. All numbers are placeholders in KNOB. Deterministic: fixed 1/60 step, seeded, so test.seek(t) films any frame. */
(function () {
  'use strict';
  var A = window.ART, MODE = window.FIGHT_MODE || 'a';
  var KNOB = {
    beat: 2.2,                    /* seconds between hand moments (a) */
    lockLead: 0.8,                /* how long the ring closes */
    perfect: 0.05, great: 0.10, good: 0.20, late: 0.09,
    mult: { slip: 1, auto: 1.5, good: 1.5, great: 2, perfect: 3 }, finisher: 8, counter: { great: 2, perfect: 3 },
    block: { auto: 0.5, good: 0.25, slip: 1 },
    jab: 52, heavy: 150, pips: 3,
    foes: [
      { name: 'MARINE GRUNT', fig: 'grunt', hp: 700, dmg: 60, x: 258 },
      { name: 'MACE CAPTAIN', fig: 'brute', hp: 950, dmg: 90, x: 262 },
      { name: 'CAPTAIN IRONAXE', fig: 'boss', hp: 1900, dmg: 150, x: 278, boss: true, chain: [0.75, 0.62, 1.0], grip: 2 }
    ],
    playerHp: 1200,
    ballBeat: 2.7, ballT: 1.3, ballSteps: [[0.30, 1.5], [0.62, 2], [0.84, 3], [1.01, 4]], ballAutoAt: 0.93, ballAutoMult: 1.5,
    serve: 300, serveT: 1.15, rallySpeed: 0.84, rallyCap: 0.35
  };
  var WW = 400, WH = 200, VW = 320, VH = 180, FY = 166, PX = 126, SC = 2, OX = 40, OY = 12;
  var TEAL = '#6fe0d0', ORANGE = '#f08a34', CREAM = '#f4ead8', INK = '#1b1326', HOT = '#ff7a2e';
  var cvs, ctx, world, wx, hud, hx, S, silent = false, sfx = {}, audioOn = false, raf = 0, last = 0, acc = 0, policy = null, STAGES = ['base', 'deck', 'town', 'beast'];

  function rnd() { S.seed = (S.seed * 1664525 + 1013904223) >>> 0; return S.seed / 4294967296; }
  function snd(n, v) { if (silent || !audioOn) return; try { var a = sfx[n]; if (!a) { a = sfx[n] = new Audio('../../../../../../sfx/final/' + n + '.webm'); } var b = a.cloneNode(); b.volume = v || 0.5; b.play().catch(function () { }); } catch (e) { } }

  /* ---------- actors ---------- */
  function actor(F, x, face, hp, name) { return { F: F, hx: x, x: x, y: FY, face: face, hp: hp, max: hp, ghost: 1, name: name, act: null, flash: 0, dx: 0, oy: 0, vy: 0, vx: 0, pose: 'idle', dead: false, noPlate: false, gone: false }; }
  /* keys: [t, pose, dx]; evs: [t, fn]; lock = cannot be interrupted by a hurt animation */
  function setAct(a, name, keys, evs, dur, lock) { a.act = { name: name, keys: keys, evs: (evs || []).map(function (e) { return { t: e[0], fn: e[1], done: false }; }), dur: dur, t: 0, lock: !!lock }; applyKeys(a); }
  function applyKeys(a) {
    var c = a.act, k = c.keys, i, cur = k[0], nx = null; for (i = 0; i < k.length; i++) { if (k[i][0] <= c.t) { cur = k[i]; nx = k[i + 1] || null; } }
    a.pose = cur[1]; a.dx = cur[2] || 0;
    if (nx && cur[3]) { var u = (c.t - cur[0]) / (nx[0] - cur[0]); a.dx = Math.round(cur[2] + (nx[2] - cur[2]) * u); }
  }
  function stepActor(a, dt) {
    if (a.flash > 0) a.flash -= dt;
    if (a.ghost > a.hp / a.max) a.ghost = Math.max(a.hp / a.max, a.ghost - dt * 0.5);
    if (a.dead) { a.x += a.vx * dt; a.oy += a.vy * dt; a.vy += 900 * dt; if (a.oy > 120) a.gone = true; return; }
    if (a.act) {
      var c = a.act; c.t += dt; for (var i = 0; i < c.evs.length; i++) { var e = c.evs[i]; if (!e.done && c.t >= e.t) { e.done = true; e.fn(); if (a.act !== c) return; } }
      if (c.t >= c.dur) { a.act = null; a.dx = 0; } else applyKeys(a);
    }
    if (!a.act) { a.pose = (Math.floor((S.t + (a.face < 0 ? 0.2 : 0)) * 2.5) % 2) ? 'idle2' : 'idle'; if (a.kneel > 0) { a.kneel -= dt; a.pose = 'kneel'; } a.dx = 0; }
    a.x = a.hx + a.face * a.dx * SC;
  }
  function busy(a) { return !!a.act; }

  function H(a) { return a.F.h * SC; }
  /* ---------- juice ---------- */
  function shake(n) { S.shake = Math.max(S.shake, n); }
  function stop(frames) { S.freeze = Math.max(S.freeze, frames); }
  function burst(x, y, n, cols, sp, up) { for (var i = 0; i < n; i++) { var an = rnd() * 6.283, v = sp * (0.4 + rnd() * 0.8); S.parts.push({ x: x, y: y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - (up || 0), g: 520, life: 0.35 + rnd() * 0.45, col: cols[i % cols.length], s: rnd() < 0.3 ? 2 : 1 }); } }
  function coins(x, y, n) { for (var i = 0; i < n; i++) S.parts.push({ x: x, y: y, vx: -90 + rnd() * 180, vy: -160 - rnd() * 140, g: 620, life: 1.1 + rnd() * 0.5, col: i % 3 ? '#e8b84a' : '#fff0b8', s: 2, bounce: true }); }
  function dust(x, n) { for (var i = 0; i < n; i++) S.parts.push({ x: x + (rnd() - 0.5) * 30, y: FY - 1, vx: (rnd() - 0.5) * 160, vy: -20 - rnd() * 50, g: 120, life: 0.3 + rnd() * 0.4, col: i % 2 ? '#d8c8c0' : '#a58a8f', s: 2 }); }
  function num(txt, x, y, sc, col, life) { sc = sc || 1; var tw = A.textW(String(txt), sc + (sc > 1 ? 1 : 0)); x = Math.max(74, Math.min(330 - tw, x)); y = Math.max(52, y); S.nums.push({ txt: String(txt), x: x, y: y, vy: -46, sc: sc || 1, col: col || CREAM, life: life || 0.9, t: 0 }); }
  function fx(type, x, y, dur, o) { o = o || {}; o.type = type; o.x = x; o.y = y; o.dur = dur; o.t = 0; S.fx.push(o); return o; }
  function say(txt, sc, col, dur) { S.banner = { txt: txt, sc: sc || 2, col: col || CREAM, t: 0, dur: dur || 1.1 }; }

  /* one hit. o: {heavy, big, grade, label, noHurt} */
  function hit(att, def, dmg, o) {
    o = o || {}; dmg = Math.round(dmg); if (def.dead) return;
    def.hp = Math.max(def === S.P ? 1 : 0, def.hp - dmg); def.flash = o.heavy ? 0.14 : 0.08;
    var cx = def.x - def.face * 4, cy = def.y - H(def) * 0.55;
    fx('star', cx + (rnd() - 0.5) * 6, cy + (rnd() - 0.5) * 8, o.heavy ? 0.16 : 0.1, { n: o.big ? 34 : o.heavy ? 22 : 11, col: CREAM, core: o.heavy ? HOT : null });
    burst(cx, cy, o.big ? 34 : o.heavy ? 16 : 6, def === S.P ? [CREAM, ORANGE] : [CREAM, '#ffd86b', HOT], o.heavy ? 210 : 130, 40);
    stop(o.big ? 12 : o.heavy ? 6 : 2); shake(o.big ? 9 : o.heavy ? 5 : 1.5);
    if (o.heavy) { S.zoomT = o.big ? 1.22 : 1.1; S.zoomHold = o.big ? 0.5 : 0.22; S.camFx = (att.x + def.x) / 2 - 200; }
    if (o.big) { S.impact = 4; S.slow = 0.55; }
    num(dmg, cx + (rnd() - 0.5) * 14 - 6, cy - 34, o.big ? 3 : o.heavy ? 2 : 1, def === S.P ? ORANGE : (o.heavy ? '#ffe9a8' : CREAM), o.big ? 1.5 : 0.9);
    snd(o.big ? 'slam' : o.heavy ? 'hit' : 'cut', o.big ? 0.8 : o.heavy ? 0.6 : 0.25);
    if (def.hp <= 0 && def !== S.P) return kill(def, o);
    if (!o.noHurt && !(def.act && def.act.lock)) { var kb = o.heavy ? -8 : -3; setAct(def, 'hurt', [[0, 'hurt', kb], [0.12, 'hurt', kb + 2]], null, o.heavy ? 0.3 : 0.16); }
  }
  function kill(e, o) {
    e.dead = true; e.vx = 260; e.vy = -330; e.pose = 'hurt'; S.win = null; S.ball = null; S.chain = null; S.slow = 0.7; S.impact = Math.max(S.impact, 3); shake(10); stop(10);
    coins(e.x, e.y - 40, e.boss ? 60 : 16); S.kills++; S.deadT = 0; snd('coins', 0.5);
    if (e.boss) { say('BOSS DOWN!', 3, CREAM, 2.6); S.phase = 'win'; S.phT = 0; snd('fanfare', 0.6); } else { S.phase = 'next'; S.phT = 0; S.band = { t: 0, txt: 'ENEMY DOWN!', sub: '+' + (120 + S.ei * 80) + ' BELI' }; }
  }

  /* ---------- moves shared by both slices ---------- */
  function reach(e) { return Math.round((e.hx - PX) / SC) - (e.boss ? 40 : 33); }
  function jab() { var P = S.P, E = S.E, r = reach(E); setAct(P, 'jab', [[0, 'wind', -2], [0.07, 'strike', r], [0.16, 'follow', r - 3], [0.26, 'idle', 6]], [[0.08, function () { fx('smear', P.x + 34, P.y - 40, 0.08, { r: 28, a0: -1.1, a1: 1.1, col: CREAM }); hit(P, E, KNOB.jab * (0.85 + rnd() * 0.3), {}); }]], 0.32); }
  function foeJab() { var P = S.P, E = S.E, r = reach(E); setAct(E, 'jab', [[0, 'wind', -2], [0.2, 'strike', r], [0.3, 'follow', r - 3], [0.4, 'idle', 6]], [[0.21, function () { hit(E, P, E.dmg * 0.25, {}); }]], 0.46); }

  /* ---------- slice A: LOCK ---------- */
  function grade(dt) { var a = Math.abs(dt); if (dt > KNOB.late) return 'slip'; if (a <= KNOB.perfect) return 'perfect'; if (a <= KNOB.great) return 'great'; if (dt < 0 && a <= KNOB.good) return 'good'; return 'slip'; }
  function openWin(kind, lead, who) { S.win = { kind: kind, lock: S.t + lead, lead: lead, res: null, who: who, tapT: 0 }; }
  function closeWin() { var w = S.win; S.win = null; if (!w) return 'slip'; if (w.res) return w.res; return S.auto ? 'auto' : 'none'; }
  function label(g, x, y) {
    var t = { perfect: 'PERFECT!', great: 'GREAT', good: 'GOOD', slip: 'SLIP', auto: 'AUTO', none: '' }[g]; if (!t) return;
    num(t, x - A.textW(t, g === 'perfect' ? 2 : 1) / 2, y, g === 'perfect' ? 2 : 1, g === 'perfect' ? '#ffe9a8' : g === 'slip' || g === 'auto' ? '#b9adc8' : CREAM, 1.0);
  }
  function addPip() { if (S.pips < KNOB.pips) { S.pips++; S.pipPop = 0.3; snd('ding', 0.5); } }
  function heavyA() {
    var P = S.P, E = S.E, L = KNOB.lockLead, r = reach(E) + 4;
    if (S.pips >= KNOB.pips) return finisher();
    openWin('strike', L, E);
    setAct(P, 'heavy', [[0, 'wind', -3], [L * 0.5, 'wind2', -5], [L + 0.04, 'strike', r], [L + 0.24, 'follow', r - 4], [L + 0.44, 'idle', 8]], [[L + 0.1, function () {
      var g = closeWin(), m = g === 'none' ? 1 : KNOB.mult[g]; if (g === 'perfect') addPip();
      fx('smear', P.x + 30, P.y - 40, 0.12, { r: g === 'perfect' ? 46 : 36, a0: -1.3, a1: 1.3, col: g === 'perfect' ? '#ffe9a8' : CREAM, col2: g === 'perfect' ? HOT : null });
      label(g, P.x, P.y - 96); hit(P, E, KNOB.heavy * m, { heavy: true, big: g === 'perfect' });
    }]], L + 0.56, true);
  }
  function finisher() {
    var P = S.P, E = S.E; S.pips = 0; S.bars = 1; S.dark = 1; S.zoomT = 1.18; S.zoomHold = 1.5; S.camFx = (P.x + E.x) / 2 - 200; say('FINISHER', 3, '#ffe9a8', 1.3); snd('power', 0.6);
    var through = Math.round((E.hx - PX) / SC) + 30;
    setAct(P, 'finisher', [[0, 'wind2', -8], [0.62, 'strike', through], [1.05, 'follow', through], [1.3, 'idle', 0]], [
      [0.3, function () { fx('star', P.x - 30, P.y - 84, 0.3, { n: 14, col: '#ffe9a8' }); snd('ring_lock', 0.5); }],
      [0.62, function () { S.impact = 5; stop(8); fx('line', 0, E.y - 46, 0.3, {}); snd('cut', 0.8); }],
      [0.8, function () { hit(P, E, KNOB.heavy * KNOB.finisher, { heavy: true, big: true }); if (!E.dead && E.boss) E.kneel = 0; }],
      [1.05, function () { S.bars = 0; S.dark = 0; }]], 1.32, true);
  }
  function foeAttackA(lead, last) {
    var P = S.P, E = S.E, L = lead, r = reach(E) + 2; openWin('parry', L, P);
    setAct(E, 'attack', [[0, 'wind', -2], [L * 0.5, 'wind2', -4], [L + 0.04, 'strike', r], [L + 0.22, 'follow', r - 3], [L + 0.4, 'idle', 6]], [
      [Math.max(0, L - 0.1), function () {  }],
      [L + 0.1, function () {
        var g = closeWin(), cx = P.x + 40, cy = P.y - 50;
        if (g === 'perfect' || g === 'great') {
          label(g, P.x, P.y - 92); num('PARRY', P.x - 14, P.y - 112, 1, TEAL, 1.0); fx('star', cx, cy, 0.2, { n: g === 'perfect' ? 24 : 16, col: CREAM, core: TEAL }); burst(cx, cy, 26, [CREAM, TEAL, '#ffe9a8'], 240, 30);
          stop(g === 'perfect' ? 10 : 6); shake(6); S.zoomT = 1.14; S.zoomHold = 0.35; S.camFx = cx - 200; snd('ring_lock', 0.7); if (g === 'perfect') { addPip(); S.impact = 2; }
          setAct(P, 'parry', [[0, 'parry', 4]], null, 0.24); if (S.chain) S.chain.parried++;
          if (!S.chain) { setAct(E, 'stagger', [[0, 'hurt', -10], [0.5, 'hurt', -8]], null, 0.95); S.counter = { at: S.t + 0.26, m: KNOB.counter[g] }; }
        } else {
          var m = g === 'good' ? KNOB.block.good : g === 'auto' ? KNOB.block.auto : 1;
          if (g === 'good' || g === 'auto') { num(g === 'auto' ? 'AUTO BLOCK' : 'BLOCK', P.x - 30, P.y - 96, 1, '#b9adc8', 0.9); setAct(P, 'guard', [[0, 'guard', -3]], null, 0.3, true); }
          else if (g === 'slip') label('slip', P.x, P.y - 92);
          hit(E, P, E.dmg * m, { heavy: m >= 1 });
        }
        if (S.chain) chainNext();
      }]], L + 0.5, true);
  }
  function chainNext() {
    var c = S.chain, E = S.E; c.i++;
    if (c.i < c.gaps.length) { S.chainAt = S.t + 0.16; return; }
    S.chain = null;
    if (c.parried >= 2) S.breakAt = S.t + 0.25;
  }
  function breakBoss() {
    var E = S.E; if (E.dead) return; say('BREAK!', 3, TEAL, 1.2); if (!E.noPlate) { E.noPlate = true; burst(E.x, E.y - 56, 40, ['#c4ccd8', '#8791a3', '#4a5266'], 260, 60); }
    setAct(E, 'stagger', [[0, 'hurt', -8], [0.3, 'kneel', -6]], null, 2.6); stop(12); shake(10); S.impact = 3; snd('slam', 0.8); S.pips = KNOB.pips; S.beatAt = S.t + 0.55; S.beatN = 0;
  }
  function tapA() {
    var w = S.win; if (!w || w.res) return; w.res = grade(S.t - w.lock); w.tapT = S.t;
    if (w.kind === 'parry' && !S.P.act) setAct(S.P, 'guard', [[0, w.res === 'slip' ? 'guard' : 'parry', 2]], null, 0.5);
    fx('ring', w.who.x, w.who.y - H(w.who) * 0.55, 0.18, { col: w.res === 'slip' ? '#b9adc8' : CREAM }); snd('ui_tap', 0.3);
  }
  function directorA(dt) {
    var P = S.P, E = S.E;
    if (S.counter && S.t >= S.counter.at) { var m = S.counter.m, r = reach(E); S.counter = null; setAct(P, 'counter', [[0, 'wind', -2], [0.08, 'strike', r + 4], [0.2, 'follow', r], [0.38, 'idle', 6]], [[0.09, function () { fx('smear', P.x + 30, P.y - 40, 0.12, { r: 40, a0: -1.3, a1: 1.3, col: CREAM, col2: TEAL }); num('COUNTER', E.x - 20, E.y - H(E) - 40, 1, TEAL, 1.0); hit(P, E, KNOB.heavy * m, { heavy: true }); }]], 0.42, true); S.jabAt = S.t + 0.7; return; }
    if (S.breakAt && S.t >= S.breakAt) { S.breakAt = 0; breakBoss(); return; }
    if (S.chain && S.chainAt && S.t >= S.chainAt && !S.win) { S.chainAt = 0; foeAttackA(S.chain.gaps[S.chain.i]); return; }
    if (S.chain || S.win) return;
    if (S.t >= S.beatAt && !busy(P) && !(E.act && E.act.lock && E.act.name !== 'stagger')) {
      var isHeavy = (S.beatN % 2 === 0) || E.act && E.act.name === 'stagger'; S.beatN++; S.beatAt = S.t + KNOB.beat;
      if (isHeavy) heavyA(); else if (E.boss) { S.chain = { i: 0, gaps: KNOB.foes[2].chain, parried: 0 }; say('IRON EDGE CRASH', 1, ORANGE, 1.0); foeAttackA(S.chain.gaps[0]); } else foeAttackA(KNOB.lockLead + 0.05);
      return;
    }
    if (S.t >= S.jabAt && !busy(P) && !busy(E) && S.beatAt - S.t > 0.5) { jab(); S.jabAt = S.t + 0.75; }
  }
  /* auto has no hands: when nobody taps, closeWin() answers 'auto' */

  /* ---------- slice B: RALLY ---------- */
  function ballMult(u) { var s = KNOB.ballSteps, i; for (i = 0; i < s.length; i++) if (u < s[i][0]) return s[i][1]; return 4; }
  function liveHit() {
    var P = S.P, E = S.E, r = reach(E) + 4;
    setAct(P, 'heavy', [[0, 'wind', -3], [0.22, 'strike', r], [0.4, 'follow', r - 4], [0.55, 'idle', 8]], [[0.24, function () {
      var d = Math.round(KNOB.heavy * (0.9 + rnd() * 0.2)); fx('smear', P.x + 30, P.y - 40, 0.12, { r: 36, a0: -1.3, a1: 1.3, col: CREAM });
      hit(P, E, d, { heavy: true }); if (E.dead) return; S.nums.pop();
      var T = KNOB.ballT, x0 = E.x - 10, y0 = E.y - H(E) - 4, x1 = PX + 56, y1 = FY - 6;
      S.ball = { base: d, val: d, x: x0, y: y0, x0: x0, y0: y0, x1: x1, y1: y1, T: T, t: 0, h: 58, state: 'live', iron: false, rally: 0, hand: false };
    }]], 0.6, true);
  }
  function ballPos(b) { var u = Math.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0) * u; b.y = b.y0 + (b.y1 - b.y0) * u - b.h * 4 * u * (1 - u); return u; }
  function smack(byHand) {
    var b = S.ball, P = S.P, E = S.E; if (!b || (b.state !== 'live' && b.state !== 'serve')) return false;
    var u = b.t / b.T, m; if (b.state === 'serve' && b.x > (PX + E.hx) / 2 + 6) return false;
    if (b.state === 'live') { m = byHand ? ballMult(u) : KNOB.ballAutoMult; b.val = Math.round(b.base * m); } else { b.val *= 2; b.rally++; S.rally = b.rally; }
    b.hand = byHand; P.hx = PX; setAct(P, 'smash', [[0, 'smashUp', Math.round((b.x - PX) / SC) - 6], [0.07, 'smash', Math.round((b.x - PX) / SC) - 4], [0.26, 'follow', 6], [0.36, 'idle', 0]], null, 0.4, true);
    fx('star', b.x, b.y, 0.14, { n: 16, col: CREAM, core: TEAL }); burst(b.x, b.y, 14, [CREAM, TEAL], 200, 20); stop(b.state === 'serve' ? 7 : 5); shake(4); snd('hit', 0.6);
    if (b.state === 'live') { num('x' + m, b.x - 8, b.y - 44, m >= 3 ? 2 : 1, m >= 3 ? '#ffe9a8' : CREAM, 0.8); if (!byHand) num('AUTO SAVE', b.x - 26, b.y - 58, 1, '#b9adc8', 0.8); }
    b.x0 = b.x; b.y0 = b.y; b.x1 = E.x - 8; b.y1 = E.y - H(E) * 0.55; b.t = 0;
    if (b.state === 'live') { b.T = 0.2; b.h = 4; b.state = 'back'; } else { b.T = Math.max(0.36, KNOB.serveT * Math.pow(KNOB.rallySpeed, b.rally) * 0.7); b.h = 22; b.state = 'toBoss'; b.y1 = E.y - H(E) * 0.72; b.x1 = E.x - 50; }
    return true;
  }
  function serve() {
    var P = S.P, E = S.E, L = 0.9; S.rally = 0; say('IRON SERVE', 1, ORANGE, 1.0);
    setAct(E, 'attack', [[0, 'wind', -2], [L * 0.5, 'wind2', -4], [L, 'strike', 10], [L + 0.25, 'follow', 8], [L + 0.45, 'idle', 0]], [[L, function () {
      var x0 = E.x - 56, y0 = E.y - 70; shake(4); snd('drum', 0.6); burst(x0, y0, 12, ['#c4ccd8', ORANGE], 160, 20);
      S.ball = { base: KNOB.serve, val: KNOB.serve, x: x0, y: y0, x0: x0, y0: y0, x1: PX + 6, y1: FY - 50, T: KNOB.serveT, t: 0, h: 30, state: 'serve', iron: true, rally: 0, hand: false }; S.bars = 1;
    }]], L + 0.5, true);
  }
  function stepBall(dt) {
    var b = S.ball, P = S.P, E = S.E; if (!b) return; b.t += dt; var u = ballPos(b);
    if (b.state === 'live') {
      b.val = Math.round(b.base * ballMult(u));
      if (S.auto && u >= KNOB.ballAutoAt) { smack(false); return; }
      if (u >= 1) { burst(b.x, FY - 2, 16, [CREAM, '#b9adc8'], 150, 60); num('DROPPED', b.x - 24, FY - 30, 1, '#b9adc8', 0.8); S.ball = null; snd('plop', 0.4); }
    } else if (b.state === 'back') {
      if (u >= 1) { S.ball = null; var big = b.val >= b.base * 3; hit(P, E, b.val, { heavy: true, big: big }); }
    } else if (b.state === 'serve') {
      if (u >= 1) {
        S.ball = null; S.bars = 0; var dmg = Math.min(b.val, P.max * KNOB.rallyCap);
        if (b.rally === 0 && S.auto) { num('AUTO BLOCK', P.x - 30, P.y - 96, 1, '#b9adc8', 0.9); setAct(P, 'guard', [[0, 'guard', -3]], null, 0.3, true); hit(E, P, dmg * 0.5, { heavy: true }); }
        else hit(E, P, dmg, { heavy: true, big: b.rally > 0 });
        S.beatAt = S.t + 1.6;
      }
    } else if (b.state === 'toBoss') {
      if (u >= 1) {
        if (b.rally <= E.grip) {      /* the boss bats it back, faster */
          b.val *= 2; b.x0 = b.x; b.y0 = b.y; b.x1 = PX + 6; b.y1 = FY - 50; b.T = KNOB.serveT * Math.pow(KNOB.rallySpeed, b.rally); b.t = 0; b.h = 30; b.state = 'serve';
          setAct(E, 'bat', [[0, 'strike', 8], [0.2, 'follow', 6]], null, 0.3, true); fx('star', b.x, b.y, 0.14, { n: 16, col: CREAM, core: ORANGE }); burst(b.x, b.y, 14, ['#c4ccd8', ORANGE], 200, 20); stop(6); shake(5); snd('hit', 0.6);
        } else {                      /* too heavy for him */
          S.ball = null; S.bars = 0; say('RALLY x' + b.rally + '!', 3, TEAL, 1.4); if (!E.noPlate) { E.noPlate = true; burst(E.x, E.y - 56, 40, ['#c4ccd8', '#8791a3', '#4a5266'], 260, 60); }
          hit(P, E, b.val, { heavy: true, big: true, noHurt: true }); if (!E.dead) { setAct(E, 'stagger', [[0, 'hurt', -10], [0.3, 'kneel', -8]], null, 2.2); S.beatAt = S.t + 2.6; }
        }
      }
    }
  }
  function directorB() {
    var P = S.P, E = S.E; if (S.ball) return;
    if (S.t >= S.beatAt && !busy(P) && !busy(E)) {
      S.beatN++; S.beatAt = S.t + KNOB.ballBeat;
      if (E.boss && S.beatN % 2 === 1) { serve(); S.beatAt = S.t + 99; } else liveHit(); return;
    }
    if (S.t >= S.jabAt && !busy(P) && !busy(E) && S.beatAt - S.t > 0.45) { jab(); S.jabAt = S.t + 0.7; S.fj = (S.fj || 0) + 1; return; }
    if (!E.boss && S.t >= S.foeAt && !busy(E) && !busy(P) && S.beatAt - S.t > 0.6) { foeJab(); S.foeAt = S.t + 2.3; }
  }
  function tapB(x, y) {
    var b = S.ball; if (!b || (b.state !== 'live' && b.state !== 'serve')) return;
    var d = Math.max(Math.abs(x - b.x), Math.abs(y - b.y)); S.handsOn = true; S.handsT = S.t;
    if (d <= 36 && smack(true)) return;
    fx('ring', x, y, 0.15, { col: '#b9adc8' });
  }

  /* ---------- the fight ---------- */
  function spawn(i) {
    var k = KNOB.foes[i], e = actor(A.F[k.fig], k.x, -1, k.hp, k.name); e.dmg = k.dmg; e.boss = !!k.boss; e.grip = k.grip || 0; S.E = e; S.ei = i; S.P.hp = S.P.max; S.P.ghost = 1;
    S.beatAt = S.t + 1.0; S.beatN = 0; S.jabAt = S.t + 0.25; S.foeAt = S.t + 1.7; S.chain = null; S.win = null; S.counter = null; S.breakAt = 0;
    return e;
  }
  function reset(seed, startAt) {
    S = { seed: seed || 7, t: 0, freeze: 0, shake: 0, zoom: 1, zoomT: 1, zoomHold: 0, camX: 0, camFx: 0, impact: 0, slow: 0, bars: 0, barsV: 0, dark: 0, darkV: 0, parts: [], nums: [], fx: [], pips: 0, pipPop: 0, auto: S ? S.auto : true, handsOn: false, handsT: 0,
      band: null, phase: 'fight', phT: 0, kills: 0, round: S && startAt === 'loop' ? S.round + 1 : 0, banner: null, win: null, ball: null, rally: 0, best: S ? S.best || 0 : 0, hint: 4 };
    S.stage = STAGES[S.round % STAGES.length]; S.P = actor(A.F.player, PX, 1, KNOB.playerHp, 'YOU'); spawn(0);
    setAct(S.E, 'hurt', [[0, 'hurt', -3]], null, 0.12);       /* the first screen is a fight already happening */
    S.jabAt = 0.05; if (MODE === 'b') S.beatAt = 0.7;
  }
  function step(dt) {
    var P = S.P, E = S.E, i;
    S.rt = (S.rt || 0) + dt;
    if (S.freeze > 0) { S.freeze--; return; }
    if (S.slow > 0) { S.slow -= dt; dt *= 0.4; }
    S.t += dt; S.phT += dt; if (S.hint > 0) S.hint -= dt;
    if (S.handsOn && S.t - S.handsT > 6) S.handsOn = false;
    if (S.phase === 'fight') { if (MODE === 'a') directorA(dt); else directorB(dt); }
    else if (S.phase === 'next') {
      if (S.phT > 0.7 && E.dead) { var ne = spawn(S.ei + 1); if (ne.boss) { S.phase = 'boss'; S.phT = 0; ne.oy = -230; ne.hide = true; S.bars = 1; S.dark = 1; snd('horn', 0.6); } else { ne.hx = ne.x = 450; S.phase = 'walk'; S.phT = 0; } }
    } else if (S.phase === 'walk') {
      var tx = KNOB.foes[S.ei].x; S.E.hx = Math.max(tx, 450 - S.phT * 260); S.E.pose = 'walk'; if (S.E.hx <= tx) { S.phase = 'fight'; S.beatAt = S.t + 0.9; S.jabAt = S.t + 0.2; dust(tx, 6); }
    } else if (S.phase === 'boss') {
      var q = S.phT; E = S.E;
      if (q < 1.2) { var th = Math.floor(q / 0.4), pth = Math.floor((q - dt) / 0.4); if (th !== pth || q - dt <= 0) { shake(3 + th * 2); dust(330 - th * 20, 5); snd('drum', 0.5); } }
      if (q >= 1.2 && E.hide) { E.hide = false; E.oy = -230; }
      if (!E.hide && E.oy < 0) { E.oy = Math.min(0, E.oy + dt * 1400); if (E.oy === 0) { shake(14); stop(8); S.impact = 3; dust(E.x, 30); burst(E.x, FY, 30, ['#a58a8f', CREAM], 260, 120); snd('slam', 0.9); setAct(P, 'guard', [[0, 'guard', -10], [0.5, 'guard', -8]], null, 0.9, true); S.card = 0; S.zoomT = 1.12; S.zoomHold = 1.9; S.camFx = E.x - 230; } }
      if (q > 1.9 && q - dt <= 1.9) { setAct(E, 'roar', [[0, 'wind', 0], [0.5, 'wind2', 0]], [[0.5, function () { shake(6); snd('thunder', 0.5); }]], 1.3, true); }
      if (S.card !== undefined && S.card !== null) S.card += dt;
      if (q > 3.5) { S.phase = 'fight'; S.bars = 0; S.dark = 0; S.card = null; S.beatAt = S.t + 0.5; S.beatN = 1; S.jabAt = S.t + 0.1; }
    } else if (S.phase === 'win') { if (S.phT > 0.3 && S.phT < 2 && Math.floor(S.phT * 6) !== Math.floor((S.phT - dt) * 6)) coins(180 + rnd() * 80, 60, 5); if (S.phT > 4) { S.best = Math.max(S.best, S.rally); reset(S.seed, 'loop'); return; } }
    stepActor(P, dt); stepActor(S.E, dt); if (MODE === 'b') stepBall(dt);
    for (i = S.parts.length - 1; i >= 0; i--) { var p = S.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.bounce && p.y > FY + 6) { p.y = FY + 6; p.vy *= -0.45; p.vx *= 0.6; } if (p.life <= 0) S.parts.splice(i, 1); }
    for (i = S.nums.length - 1; i >= 0; i--) { var n = S.nums[i]; n.t += dt; n.y += n.vy * dt; n.vy *= 0.9; if (n.t >= n.life) S.nums.splice(i, 1); }
    for (i = S.fx.length - 1; i >= 0; i--) { S.fx[i].t += dt; if (S.fx[i].t >= S.fx[i].dur) S.fx.splice(i, 1); }
    if (S.banner) { S.banner.t += dt; if (S.banner.t >= S.banner.dur) S.banner = null; }
    if (S.pipPop > 0) S.pipPop -= dt; if (S.band) { S.band.t += dt; if (S.band.t > 1.1) S.band = null; }
    if (S.zoomHold > 0) S.zoomHold -= dt; else { S.zoomT = 1; S.camFx = 0; }
    S.zoom += (S.zoomT - S.zoom) * (S.zoomT > S.zoom ? 0.5 : 0.12); S.camX += (S.camFx - S.camX) * 0.3;
    S.barsV += ((S.bars ? 1 : 0) - S.barsV) * 0.2; S.darkV += ((S.dark ? 1 : 0) - S.darkV) * 0.2;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 30);
    if (S.impact > 0) S.impact--;
  }

  /* ---------- drawing ---------- */
  function drawActor(a, sil) { if (a.gone || a.hide) return null; return A.fig2(wx, a.F, a.x, a.y + a.oy, { pose: a.pose, face: a.face, flash: sil ? 1 : (a.flash > 0 ? 1 : 0), flashCol: sil ? '#0d0a14' : '#ffffff', noPlate: a.noPlate, shadow: !sil && a.oy > -40 && !a.dead }); }
  function drawFx(sil) {
    S.fx.forEach(function (f) {
      var u = f.t / f.dur;
      if (f.type === 'star') A.star(wx, f.x, f.y, Math.round(f.n * (0.6 + 0.4 * u)), sil ? '#0d0a14' : f.col, u < 0.5 && !sil ? f.core : null);
      else if (f.type === 'smear') A.smear(wx, f.x, f.y, f.r, 8, f.a0, f.a1, sil ? '#0d0a14' : f.col, f.col2);
      else if (f.type === 'ring') A.brackets(wx, f.x, f.y, 26 + Math.round(u * 12), 8, 2, f.col);
      else if (f.type === 'line') { wx.fillStyle = sil ? '#0d0a14' : CREAM; var h = u < 0.5 ? 5 : 2; wx.fillRect(0, Math.round(f.y - h / 2), WW, h); wx.fillStyle = sil ? '#0d0a14' : HOT; wx.fillRect(0, Math.round(f.y + h / 2), WW, 1); }
    });
  }
  function drawBall(b) {
    var txt = String(b.val), sc = b.iron ? (b.rally >= 3 ? 3 : 2) : (b.val >= b.base * 3 ? 2 : b.val >= b.base * 2 ? 2 : 1), w = A.textW(txt, sc), x = Math.round(b.x - w / 2), y = Math.round(b.y - 3.5 * sc);
    var hot = b.state === 'live' || (b.state === 'serve' && b.x <= (PX + S.E.hx) / 2 + 6), col = b.iron ? (b.state === 'toBoss' ? TEAL : '#c4ccd8') : (b.val >= b.base * 4 ? HOT : b.val >= b.base * 3 ? '#ffb84a' : b.val >= b.base * 2 ? '#ffe9a8' : CREAM);
    /* a plate behind the digits, so it reads as a THING you can hit */
    wx.fillStyle = INK; wx.fillRect(x - 4, y - 4, w + 8, 7 * sc + 8); wx.fillStyle = b.iron ? '#4a5266' : '#3b3350'; wx.fillRect(x - 3, y - 3, w + 6, 7 * sc + 6);
    wx.fillStyle = b.iron ? '#8791a3' : '#5a4f72'; wx.fillRect(x - 3, y - 3, w + 6, 1);
    A.text(wx, txt, x, y, sc, col, INK, 0);
    if (hot && Math.floor(S.rt * 10) % 2 === 0) A.brackets(wx, b.x, b.y, Math.max(w / 2 + 7, 7 * sc / 2 + 8), 5, 1, b.state === 'serve' ? ORANGE : TEAL);
    if (b.state !== 'live') { wx.fillStyle = col; for (var i = 1; i < 5; i++) { var bt = b.t - i * 0.02, u = Math.max(0, bt / b.T); wx.fillRect(Math.round(b.x0 + (b.x1 - b.x0) * u), Math.round(b.y0 + (b.y1 - b.y0) * u - b.h * 4 * u * (1 - u)), 2, 2); } }
  }
  function render() {
    var P = S.P, E = S.E, sil = S.impact > 0, i;
    if (sil) { wx.fillStyle = S.impact % 2 ? '#fff6dc' : '#f4ead8'; wx.fillRect(0, 0, WW, WH); wx.fillStyle = '#0d0a14'; wx.fillRect(0, FY, WW, 1); for (i = 0; i < 14; i++) { var ly = Math.floor(A.hash(i + S.impact) * FY); wx.fillRect(0, ly, WW, 1); } }
    else { A.stage(wx, S.stage, WW, WH, FY, S.rt); if (S.darkV > 0.05) { wx.fillStyle = 'rgba(13,10,20,' + (Math.round(S.darkV * 5) / 10) + ')'; wx.fillRect(0, 0, WW, WH); } }
    var ep = drawActor(E, sil), pp = drawActor(P, sil);
    drawFx(sil);
    if (!sil) {
      S.parts.forEach(function (p) { wx.fillStyle = p.col; wx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); });
      /* the timing ring (a): square brackets closing on a fixed frame */
      var w = S.win; if (w && MODE === 'a') {
        var rem = w.lock - S.t, cx = w.who.x, cy = w.who.y - H(w.who) * 0.52, col = w.kind === 'parry' ? ORANGE : TEAL, base = w.who.F.kind === 'boss' ? 34 : 26;
        A.brackets(wx, cx, cy, base + 1, 8, 3, INK); A.brackets(wx, cx, cy, base, 6, 1, '#d8cfe0');
        if (!w.res) { var r = base + Math.round(Math.max(0, rem) * 70); A.brackets(wx, cx, cy, r + 1, 12, 4, INK); A.brackets(wx, cx, cy, r, 10, 2, Math.abs(rem) <= KNOB.perfect ? CREAM : col); }
        else A.brackets(wx, cx, cy, base, 10, 2, CREAM);
        /* the tell on the weapon: a glint just before the lock */
        var tp = w.kind === 'parry' ? ep : pp; if (tp && tp.tip && rem < 0.14 && rem > -0.06) A.star(wx, tp.tip[0], tp.tip[1], 9, CREAM, col);
      }
      if (S.ball) drawBall(S.ball);
      S.nums.forEach(function (n) { if (n.life - n.t < 0.15 && Math.floor(S.rt * 30) % 2) return; var pop = n.t < 0.06 ? 1 : 0; A.text(wx, n.txt, n.x, n.y - pop * 2, n.sc + (pop && n.sc > 1 ? 1 : 0), n.col, INK, 0); });
    }
    /* camera */
    var z = S.zoom, vw = VW / z, vh = VH / z, sx = OX + S.camX * (z - 1) * 2 + (VW - vw) / 2, sy = OY + (VH - vh) * 0.72, shx = 0, shy = 0;
    if (S.shake > 0.3) { shx = Math.round((A.hash(S.rt * 91) - 0.5) * 2 * S.shake); shy = Math.round((A.hash(S.rt * 57 + 3) - 0.5) * 2 * S.shake); }
    sx = Math.max(0, Math.min(WW - vw, sx + shx)); sy = Math.max(0, Math.min(WH - vh, sy + shy));
    ctx.imageSmoothingEnabled = false; ctx.drawImage(world, sx, sy, vw, vh, 0, 0, 1280, 720);
    /* HUD (its own layer; the camera never moves it) */
    hx.clearRect(0, 0, VW, VH);
    var bh = Math.round(S.barsV * 16); if (bh > 0) { hx.fillStyle = '#0d0a14'; hx.fillRect(0, 0, VW, bh); hx.fillRect(0, VH - bh, VW, bh); }
    if (bh < 9) {
      A.bar(hx, 8, 7, 100, P.hp / P.max, P.ghost, TEAL, false, Math.ceil(P.hp)); A.text(hx, 'YOU', 8, 22, 1, CREAM, INK, 0);
      if (!E.hide) { var bw = E.boss ? 140 : 100; A.bar(hx, VW - 8 - bw, 7, bw, E.hp / E.max, E.ghost, ORANGE, true, Math.ceil(E.hp)); A.text(hx, E.name, VW - 8, 22, 1, CREAM, INK, 1); }
      if (!E.boss && S.phase !== 'boss') A.text(hx, 'BOSS IN ' + (2 - S.ei), VW / 2, 9, 1, CREAM, INK, 0.5);
      if (MODE === 'a') for (i = 0; i < KNOB.pips; i++) { var on = i < S.pips, px = 40 + i * 12, py = 21 + (on && S.pipPop > 0 && i === S.pips - 1 ? -2 : 0); hx.fillStyle = INK; hx.fillRect(px, py + 2, 9, 5); hx.fillRect(px + 2, py, 5, 9); hx.fillStyle = on ? '#ffe9a8' : '#3b3350'; hx.fillRect(px + 1, py + 3, 7, 3); hx.fillRect(px + 3, py + 1, 3, 7); if (on) { hx.fillStyle = HOT; hx.fillRect(px + 3, py + 3, 3, 3); } }
      /* AUTO switch */
      hx.fillStyle = INK; hx.fillRect(VW - 66, VH - 20, 58, 13); hx.fillStyle = S.auto ? '#2f4a5e' : '#3b3350'; hx.fillRect(VW - 65, VH - 19, 56, 11); A.text(hx, S.auto ? 'AUTO ON' : 'AUTO OFF', VW - 37, VH - 17, 1, S.auto ? TEAL : '#b9adc8', null, 0.5);
      if (S.hint > 0 && S.phase === 'fight' && !S.banner) A.text(hx, MODE === 'a' ? 'TAP WHEN THE RING LOCKS' : 'TAP THE NUMBER IN THE AIR', 8, VH - 16, 1, CREAM, INK, 0);
    }
    if (MODE === 'b' && S.ball && S.ball.iron) A.text(hx, 'RALLY ' + S.ball.rally, VW / 2, VH - 15, 2, S.ball.rally ? TEAL : CREAM, INK, 0.5);
    if (S.phase === 'boss' && S.card !== null && S.card !== undefined) {
      var c = S.card, sl = c < 0.2 ? Math.round((1 - c / 0.2) * 200) : 0;
      hx.fillStyle = '#0d0a14'; hx.fillRect(0, 126, VW, 40); hx.fillStyle = ORANGE; hx.fillRect(0, 126, VW, 2); hx.fillRect(0, 164, VW, 2);
      A.text(hx, 'CAPTAIN IRONAXE', VW / 2 - sl, 132, 3, CREAM, null, 0.5); A.text(hx, 'ARC 1 BOSS - 20,000 BOUNTY', VW / 2 + sl, 155, 1, ORANGE, null, 0.5);
    } else if (S.phase === 'boss' && S.phT < 1.2 && Math.floor(S.phT * 6) % 2 === 0) A.text(hx, 'SOMETHING BIG IS COMING', VW / 2, 80, 2, ORANGE, INK, 0.5);
    if (S.band) { var bd = S.band, bu = Math.min(1, bd.t / 0.12), bhh = Math.round(bu * 30); hx.fillStyle = '#0d0a14'; hx.fillRect(0, 50 - bhh / 2, VW, bhh); if (bu >= 1) { hx.fillStyle = TEAL; hx.fillRect(0, 35, VW, 1); hx.fillRect(0, 64, VW, 1); A.text(hx, bd.txt, VW / 2, 38, 2, CREAM, null, 0.5); A.text(hx, bd.sub, VW / 2, 55, 1, '#ffe9a8', null, 0.5); } }
    if (S.banner) { var b = S.banner, pop = b.t < 0.07 ? 1 : 0; if (!(b.dur - b.t < 0.2 && Math.floor(S.rt * 30) % 2)) A.text(hx, b.txt, VW / 2, b.sc >= 2 ? VH - 24 + (pop ? -3 : 0) : 36, Math.min(2, b.sc), b.col, INK, 0.5); }
    ctx.drawImage(hud, 0, 0, VW, VH, 0, 0, 1280, 720);
  }

  /* ---------- input, loop, hooks ---------- */
  function tap(vx, vy) {           /* view coordinates in art px (0..320, 0..180) */
    if (vx >= VW - 66 && vy >= VH - 20 && vx <= VW - 8 && vy <= VH - 7) { S.auto = !S.auto; snd('ui_tap', 0.4); return 'auto'; }
    if (MODE === 'a') tapA(); else tapB(vx / S.zoom + (OX + (VW - VW / S.zoom) / 2), vy / S.zoom + (OY + (VH - VH / S.zoom) * 0.72));
    return 'tap';
  }
  function autoplay() {            /* robot hands for film strips and checks */
    if (!policy) return;
    if (MODE === 'a') { var w = S.win; if (w && !w.res) { var at = policy === 'perfect' ? 0 : policy === 'great' ? -0.08 : policy === 'early' ? -0.4 : 9; if (S.t >= w.lock + at) tapA(); } }
    else { var b = S.ball; if (b) { if (b.state === 'live' && b.t / b.T >= (policy === 'perfect' ? 0.86 : 0.5)) { S.handsOn = true; S.handsT = S.t; smack(true); } else if (b.state === 'serve' && b.x <= PX + 60 && policy !== 'drop') { S.handsOn = true; S.handsT = S.t; smack(true); } } }
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame); var d = Math.min(0.1, (ts - last) / 1000); last = ts; acc += d; var n = 0;
    while (acc >= 1 / 60 && n < 6) { autoplay(); step(1 / 60); acc -= 1 / 60; n++; } render();
  }
  function open(host) {
    cvs = document.createElement('canvas'); cvs.width = 1280; cvs.height = 720; cvs.style.cssText = 'width:1280px;height:720px;display:block;image-rendering:pixelated;touch-action:none;cursor:pointer'; host.appendChild(cvs); ctx = cvs.getContext('2d');
    world = A.cv(WW, WH); wx = world.getContext('2d'); hud = A.cv(VW, VH); hx = hud.getContext('2d');
    reset(7);
    cvs.addEventListener('pointerdown', function (e) { audioOn = true; var r = cvs.getBoundingClientRect(); tap((e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH); e.preventDefault(); });
    window.addEventListener('keydown', function (e) { if (e.code === 'Space') { audioOn = true; if (MODE === 'a') tapA(); else if (S.ball) { S.handsOn = true; S.handsT = S.t; smack(true); } e.preventDefault(); } });
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function close() { cancelAnimationFrame(raf); if (cvs && cvs.parentNode) cvs.parentNode.removeChild(cvs); }
  window.PAGE_FIGHT = {
    open: open, close: close, KNOB: KNOB,
    test: {
      state: function () { return { t: S.t, phase: S.phase, foe: S.ei, foeHp: S.E.hp, hp: S.P.hp, pips: S.pips, auto: S.auto, win: S.win ? { kind: S.win.kind, rem: S.win.lock - S.t, res: S.win.res } : null, ball: S.ball ? { state: S.ball.state, x: (S.ball.x - OX) * 4, y: (S.ball.y - OY) * 4, val: S.ball.val, rally: S.ball.rally } : null, round: S.round, kills: S.kills, rally: S.rally, zoom: S.zoom, nums: S.nums.length, parts: S.parts.length }; },
      setAuto: function (v) { S.auto = !!v; }, policy: function (p) { policy = p || null; },
      /* frozen time: stop the clock, re-simulate from 0 to t (wall seconds of the sim) with robot hands `pol`, draw that frame */
      seek: function (t, pol, auto) { cancelAnimationFrame(raf); silent = true; var keep = policy; policy = pol || null; S = null; reset(7); if (auto !== undefined) S.auto = auto; var n = Math.round(t * 60); for (var i = 0; i < n; i++) { autoplay(); step(1 / 60); } render(); policy = keep; return window.PAGE_FIGHT.test.state(); },
      resume: function () { silent = false; last = performance.now(); acc = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      /* headless fight: how long does a kill take with a given policy? */
      sim: function (pol, auto, secs) { var keepS = S, keepP = policy, log = []; silent = true; policy = pol || null; S = null; reset(7); S.auto = auto; var lastI = 0, taps = 0; for (var i = 0; i < secs * 60; i++) { autoplay(); step(1 / 60); if (S.ei !== lastI || (S.phase === 'win' && !log.won)) { if (S.phase === 'win') log.won = true; log.push({ foe: lastI, at: +(i / 60).toFixed(2) }); lastI = S.ei; } if (S.round > 0) break; } var out = { kills: log, hp: S.P.hp, round: S.round }; S = keepS; policy = keepP; silent = false; return out; }
    }
  };
})();
