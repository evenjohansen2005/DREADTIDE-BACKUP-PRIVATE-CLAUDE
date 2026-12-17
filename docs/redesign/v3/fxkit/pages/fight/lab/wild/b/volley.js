/* CREW VOLLEY (wild B). The whole crew fights as one move: a boarder jumps onto your deck, the Cook kicks him up, the Sniper shoots him
   higher from the crow's nest, the Swordsman cuts him across the sky, and the Captain SPIKES him back into his own ship. The enemy is the ball.
   Every crew member who joins adds one touch to the chain. Idle: the chain runs by itself. Attention: the SPIKE on treasure carriers and the
   PARRY against a boss wave (one ring, graded). All numbers are placeholders in KNOB. */
(function () {
  'use strict';
  var W = window.W, P = window.PEOPLE, SC = window.SCENE, E = W.ease, POSE = P.POSE;
  var KNOB = { crewHP: 1000, perfect: .075, good: .19, hits: [120, 180, 260, 900], bossWind: 1.2, waveT: .95, shipHP: 3 };
  var FLOOR = 146, QD = 126, G, Q = [];
  function S(dur, fn, start) { Q.push({ dur: dur, fn: fn, start: start, t: 0, b: false }); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function mk(def, x, y, flip) { return { def: P.defs[def], x: x, y: y, hx: x, hy: y, pose: POSE.idle, fl: 0, q: 0, flip: !!flip, vis: true }; }
  function reset() {
    Q.length = 0; W.parts.length = 0; W.nums.length = 0; W.slow = 1; W.cam.z = 1; W.cam.x = 160; W.cam.y = 90; W.seed(11);
    G = { auto: G ? G.auto : false, robot: G ? G.robot : false, phase: 'intro', n: 0, hp: KNOB.crewHP, hpLag: KNOB.crewHP, ship: KNOB.shipHP, shipX: 0, shipRock: 0, combo: 0, comboT: 9, ring: null, grade: null, title: null, tracer: null, slash: null, smear: null, wave: null, cracks: false, bars: 0, dark: 0, drop: null, done: false, endT: 0, log: [], taps: 0, hint: null, chest: false, boom: null, sailRip: false,
      cap: mk('captain', 38, QD), cook: mk('cook', 216, FLOOR), sword: mk('swordsman', 136, FLOOR), snip: mk('sniper', 180, 62), foe: null };
    S(.5, null, null);
  }
  var crew = function () { return [G.cook, G.sword, G.snip, G.cap]; };
  function arc(e, x0, y0, x1, y1, h, k) { e.x = W.lerp(x0, x1, k); e.y = W.lerp(y0, y1, k) - Math.sin(k * 3.1416) * h; }
  function hitFx(x, y, big, cols) { W.burst(x, y, big ? 28 : 12, { s0: 60, s1: big ? 280 : 160, l0: .15, l1: .4, cols: cols || ['#fff', '#fff3cf', '#ffc874'], line: big ? 9 : 5, g: 0, drag: 3 }); G.boom = { x: x, y: y, big: big, t: 0 }; }
  function touch(i, x, y, stop, txt) {       /* one crew touch on the flying body */
    var f = G.foe, dmg = Math.round(KNOB.hits[i] * W.rr(.9, 1.15) * (G.mult || 1)); G.combo++; G.comboT = 0; f.fl = .1; f.hp -= dmg;
    W.num(fmt(dmg), x + W.rr(-4, 4), y - 16, { size: i === 3 ? 72 : 44, col: i === 3 && G.gear ? '#ff9a2e' : '#fff' }); W.stop(stop); W.shake(i === 3 ? 1 : .4); hitFx(x, y, i === 3, i === 3 && G.gear ? ['#ff9a2e', '#ffe27a', '#fff'] : null); if (i === 3) W.hitFlash(3, '#fff', true); else W.hitFlash(1, '#fff'); W.sfx(i === 3 ? 'thunder' : 'pop', i === 3 ? .5 : .5); G.log.push('touch' + i + ' ' + dmg);
  }
  function home(dur) { S(dur || .3, function (k) { crew().forEach(function (c) { c.x = W.lerp(c.x, c.hx, k); c.y = W.lerp(c.y, c.hy, k); if (k >= 1) { c.pose = POSE.idle; } }); }, null); }
  function board(def, heavy) {
    var f;
    S(.34, function (k) { arc(f, 312, 124, 250, FLOOR, 26, k); f.pose = POSE.jump; }, function () { f = G.foe = mk(def, 312, 124, true); f.hp = heavy ? 2200 : 1400; f.max = f.hp; f.heavy = heavy; f.chest = heavy; G.combo = 0; W.sfx('pop', .3); });
    S(.16, function (k) { f.x = W.lerp(250, 232, k); f.pose = k < .5 ? POSE.run1 : POSE.windup; G.cook.pose = POSE.crouch; }, function () { W.burst(250, FLOOR, 5, { s0: 10, s1: 40, a0: 3.4, arc: 2.6, col: '#d9c08a', g: 30 }); });
  }
  function chain(o) {       /* cook up, sniper, swordsman, captain spike, back into the enemy ship */
    var f, ck = G.cook, sn = G.snip, sw = G.sword, cp = G.cap, x0, y0;
    S(0, null, function () { f = G.foe; x0 = f.x; y0 = FLOOR - (f.def.big ? 30 : 20); ck.pose = POSE.kickup; f.pose = POSE.hurt; touch(0, x0 - 4, y0, 70); });
    S(.34, function (k) { arc(f, x0, FLOOR, 196, 62, 10, E.out(k)); f.q = Math.floor(k * 3); sn.pose = POSE.shoot; sn.flip = false; }, null);
    S(0, null, function () { G.tracer = { t: 0, x0: sn.x + 20, y0: sn.y - 30, x1: f.x, y1: f.y - 16 }; touch(1, f.x, f.y - 16, 60); sn.x -= 3; });
    if (!o.noSword) {
      S(.3, function (k) { arc(f, 196, 62, 150, 96, 8, k); f.q = 3 + Math.floor(k * 3); G.tracer.t = k; sw.pose = k < .4 ? POSE.crouch : POSE.windup; sw.y = FLOOR - E.out(W.clamp((k - .4) / .6, 0, 1)) * 38; ck.pose = POSE.cheer; }, null);
      S(0, null, function () { G.tracer = null; sw.pose = POSE.strike; sw.flip = false; G.slash = { t: 0, x: f.x, y: f.y - 16 }; touch(2, f.x, f.y - 16, 80); });
      S(.36, function (k) { arc(f, 150, 96, 62, 70, 34, k); f.q = 6 + Math.floor(k * 4); G.slash.t = k; sw.y = W.lerp(FLOOR - 38, FLOOR, E.in_(k)); cp.pose = k < .45 ? POSE.crouch : POSE.over; cp.y = QD - E.out(W.clamp((k - .45) / .55, 0, 1)) * 34; cp.x = 38 + k * 6; }, null);
    } else {
      S(.5, function (k) { arc(f, 196, 62, 62, 70, 40, k); f.q = 3 + Math.floor(k * 6); G.tracer.t = k * 1.5; cp.pose = k < .55 ? POSE.crouch : POSE.over; cp.y = QD - E.out(W.clamp((k - .55) / .45, 0, 1)) * 34; cp.x = 38 + k * 6; ck.pose = POSE.cheer; }, null);
    }
    S(0, null, function () {
      G.tracer = null; G.slash = null; var gr = null;
      if (G.ring) { gr = G.ring.grade; G.grade = { t: 0, txt: gr ? gr + ' SPIKE!' : (G.auto ? 'AUTO: PLAIN SPIKE' : 'PLAIN SPIKE'), ok: !!gr }; G.log.push('spike ' + (gr || 'none')); G.ring = null; G.hint = null; }
      G.mult = gr === 'PERFECT' ? 2 : gr === 'GOOD' ? 1.4 : 1; cp.pose = POSE.smash; touch(3, f.x, f.y - 16, gr === 'PERFECT' ? 220 : 150); G.mult = 1; G.smear = { t: 0, x0: f.x, y0: f.y - 16 }; if (G.gear) W.burst(f.x, f.y - 16, 24, { s0: 20, s1: 140, cols: ['#ff9a2e', '#ffe27a', '#e0563a'], g: -80, l0: .3, l1: .8, sz: 2 });
      if (f.chest) { G.drop = { st: 0, k: 0, x: f.x, y: f.y - 20, perfect: gr === 'PERFECT' }; f.chest = false; }
    });
    var tx = o.sail ? 296 : 290, ty = o.sail ? 70 : 128;
    S(.15, function (k) { f.x = W.lerp(64, tx, k); f.y = W.lerp(70, ty + 16, k); f.q = 1; G.smear.t = k; G.smear.x1 = f.x; G.smear.y1 = f.y - 16; cp.y = W.lerp(QD - 34, QD, k); if (G.gear) W.burst(f.x, f.y - 16, 3, { s0: 10, s1: 60, cols: ['#ff9a2e', '#ffe27a'], g: -40, l0: .2, l1: .5, sz: 2 }); }, null);
    S(0, null, function () {
      f.vis = false; G.smear.hold = 0; G.ship--; G.shipRock = 1; W.stop(110); W.shake(1); W.hitFlash(2, '#fff'); hitFx(tx, ty, true); W.burst(tx, ty, 26, { s0: 40, s1: 200, cols: ['#6b4426', '#8a5a34', '#3a2a22'], g: 260, l0: .4, l1: 1, sz: 2 }); W.burst(tx - 6, 150, 20, { s0: 60, s1: 220, a0: 3.9, arc: 1.6, cols: ['#bfe6fa', '#fff'], g: 300, l0: .4, l1: .9, sz: 2 }); W.sfx('thunder', .4);
      if (o.sail) G.sailRip = true; W.num(G.combo + ' HIT CREW COMBO', 160, 44, { size: 56, col: '#fff', vy: -6, vx: 0, life: 1.3 }); crew().forEach(function (c) { if (c !== cp) c.pose = POSE.cheer; });
    });
    S(.5, function (k) { if (G.smear) { G.smear.hold = k; if (k >= 1) G.smear = null; } if (G.grade) G.grade.t = k * 2; }, null);
    S(0, null, function () { G.foe = null; G.grade = null; });
    home(.25);
  }
  function fight1() { board('grunt', false); chain({}); }
  function fight2() {
    var f, ck = G.cook, sw = G.sword;
    board('brute', true);
    S(0, null, function () { f = G.foe; ck.pose = POSE.kickup; f.pose = POSE.ready; W.stop(60); W.shake(.3); hitFx(f.x - 8, FLOOR - 22, false, ['#aab4c4', '#fff']); W.num('BLOCKED', f.x - 6, FLOOR - 78, { size: 40, col: '#fff' }); W.sfx('pop', .3); });
    S(.22, function (k) { f.pose = P.mix(POSE.windup, POSE.strike, E.in_(k)); }, null);
    S(0, null, function () { ck.pose = POSE.hurt; ck.fl = .12; G.hp -= 180; W.num('180', ck.x - 14, FLOOR - 58, { size: 44, col: '#fff' }); W.stop(90); W.shake(.6); W.hitFlash(1, '#fff'); hitFx(ck.x + 6, FLOOR - 24, false); W.sfx('pop', .5); G.log.push('cook hit'); });
    S(.25, function (k) { ck.x = W.lerp(216, 196, E.out(k)); sw.pose = POSE.windup; sw.flip = false; }, null);
    S(.14, function (k) { sw.x = W.lerp(136, 252, k); sw.pose = POSE.strike; ck.pose = POSE.crouch; ck.x = W.lerp(196, 216, k); if (k > .7 && !G.slash) { G.slash = { t: 0, x: f.x, y: FLOOR - 24, flat: true }; } }, null);
    S(0, null, function () { f.pose = POSE.hurt; f.fl = .12; W.stop(110); W.shake(.6); W.hitFlash(2, '#fff', true); W.num('GUARD BREAK', f.x, FLOOR - 66, { size: 44, col: '#fff' }); W.sfx('zap', .4); G.ring = { t: 0, dur: 1.02, tapped: false, grade: null }; G.hint = 'TREASURE CARRIER: TAP AS THE RING CLOSES'; });
    S(.18, function (k) { G.slash.t = k; }, null);
    S(0, null, function () { G.slash = null; });
    chain({ noSword: true });
    S(0, null, function () { sw.flip = true; });
    S(.3, function (k) { sw.x = W.lerp(252, 136, k); sw.pose = Math.floor(k * 6) % 2 ? POSE.run1 : POSE.run2; }, null);
    S(0, null, function () { sw.flip = false; sw.pose = POSE.idle; });
  }
  function gearDrop() {
    var d = G.drop;
    S(.6, function (k) { d.st = 1; d.k = k; d.x = W.lerp(d.x, 96, k * .2); d.y = W.lerp(d.y, 60, k * .2); }, function () { W.sfx('perfect', .5); });
    S(.9, function (k) { d.st = 2; d.k = k; }, function () { W.burst(d.x, d.y, 20, { s0: 30, s1: 140, cols: ['#ffc874', '#fff'], g: 120 }); });
    S(0, null, function () { G.gear = 1; var c = G.cap; c.def = P.defs.captain2; c.fl = .2; c.pose = POSE.cheer; W.hitFlash(2, '#fff'); W.shake(.4); W.burst(c.x, QD - 28, 40, { s0: 30, s1: 160, cols: ['#ff9a2e', '#ffe27a', '#e0563a'], g: -90, l0: .4, l1: 1, sz: 2 }); d.st = 3; d.k = 0; G.log.push('gear'); });
    S(.9, function (k) { d.k = k; }, null);
    S(0, null, function () { G.drop = null; G.cap.pose = POSE.idle; });
  }
  function boss() {
    var f, ck = G.cook, cp = G.cap, sw = G.sword;
    S(.9, function (k) { G.dark = k; G.bars = E.out(k); G.shipX = -E.in_(k) * 14; W.shake(.1 * k); crew().forEach(function (c) { c.pose = POSE.ready; }); }, function () { W.sfx('thunder', .5); G.ship = 1; G.log.push('boss'); });
    S(0, null, function () { W.stop(140); W.shake(1); W.hitFlash(3, '#fff', true); W.burst(272, 150, 40, { s0: 60, s1: 260, a0: 3.6, arc: 2.2, cols: ['#bfe6fa', '#fff'], g: 300, l0: .5, l1: 1.1, sz: 2 }); W.burst(268, FLOOR, 16, { s0: 40, s1: 160, cols: ['#6b4426', '#8a5a34'], g: 240, sz: 2 }); G.shipRock = 1; crew().forEach(function (c) { c.vy = 1; }); });
    S(.5, function (k) { crew().forEach(function (c) { c.y = c.hy - Math.sin(k * 3.14) * 8; }); }, null);
    S(.5, function (k) { arc(f, 306, 96, 246, FLOOR, 60, k); f.pose = POSE.axeup; W.cam.z = 1 + .2 * Math.sin(k * 3.14); W.cam.x = W.lerp(160, 230, Math.sin(k * 3.14)); W.cam.y = W.lerp(90, 76, Math.sin(k * 3.14)); }, function () { f = G.foe = mk('boss', 306, 96, true); f.hp = 9000; f.max = 9000; G.combo = 0; });
    S(0, null, function () { f.pose = POSE.arms; G.cracks = true; W.stop(200); W.shake(1); W.hitFlash(4, '#fff', true); W.burst(246, FLOOR, 30, { s0: 40, s1: 220, a0: 3.4, arc: 2.6, cols: ['#8a5a34', '#b88150', '#6b4426'], g: 260, sz: 2 }); W.sfx('thunder', .6); G.title = { t: 0, a: 'CAPTAIN IRONAXE', b: 'BOSS  -  HE BOARDS YOUR SHIP' }; W.cam.z = 1; W.cam.x = 160; W.cam.y = 90; });
    S(.4, function (k) { crew().forEach(function (c) { c.y = c.hy - Math.sin(k * 3.14) * 10; }); G.title.t = k * .25; }, null);
    S(1.1, function (k) { G.title.t = .25 + k * .75; }, null);
    S(0, null, function () { G.title = null; });
    /* the cook tries: too heavy */
    S(.2, function (k) { ck.x = W.lerp(216, 222, k); ck.pose = POSE.crouch; }, null);
    S(0, null, function () { ck.pose = POSE.kickup; W.stop(90); W.shake(.3); hitFx(232, FLOOR - 30, false, ['#aab4c4', '#fff']); W.num('TOO HEAVY!', 226, FLOOR - 84, { size: 48, col: '#fff' }); W.sfx('pop', .4); });
    S(.3, function (k) { ck.x = W.lerp(222, 200, E.out(k)); ck.y = FLOOR - Math.sin(k * 3.14) * 10; if (k > .5) ck.pose = POSE.hurt; }, null);
    /* DECK SPLITTER: the wind-up, then a wave runs down the deck; the crew hop it, the captain must parry it */
    var total = KNOB.bossWind + KNOB.waveT;
    S(KNOB.bossWind, function (k, t) { f.pose = P.mix(POSE.arms, POSE.axeup, E.out(Math.min(1, k * 3))); G.ring.t = t; W.shake(.05 + .1 * k); if (W.frame % 4 === 0) W.burst(f.x - 30, FLOOR - 96, 2, { s0: 10, s1: 40, cols: ['#fff', '#ffc874'], g: -30, l0: .2, l1: .5 }); ck.pose = POSE.ready; }, function () { G.ring = { t: 0, dur: total, tapped: false, grade: null, parry: true }; G.hint = 'DECK SPLITTER: PARRY AS THE RING CLOSES'; W.sfx('zap', .3); });
    S(0, null, function () { f.pose = POSE.axedown; f.x = 240; W.stop(120); W.shake(1); W.hitFlash(2, '#fff', true); hitFx(206, FLOOR, true); G.wave = { x: 204, dir: -1 }; W.sfx('thunder', .5); });
    S(KNOB.waveT, function (k, t) {
      G.ring.t = KNOB.bossWind + t; var wx = W.lerp(204, 50, k); G.wave.x = wx; if (W.frame % 2 === 0) W.burst(wx, wx < 70 ? QD : FLOOR, 3, { s0: 30, s1: 120, a0: 3.9, arc: 1.6, cols: ['#8a5a34', '#b88150', '#fff3cf'], g: 300, sz: 2 });
      [ck, sw].forEach(function (c) { var d = (c.x - wx) / 30; c.y = c.hy - (Math.abs(d) < 1 ? Math.cos(d * 1.57) * 26 : 0); c.pose = Math.abs(d) < 1 ? POSE.jump : POSE.ready; }); cp.pose = POSE.ready;
      if (G.robot && !G.ring.tapped && KNOB.bossWind + t >= total - .03) tap();
    }, null);
    S(0, null, function () {
      var gr = G.ring.grade; G.ring = null; G.hint = null; G.grade = { t: 0, txt: gr ? gr + ' PARRY!' : (G.auto ? 'AUTO: NO PARRY' : 'TOO LATE'), ok: !!gr }; G.log.push('parry ' + (gr || 'none')); G.parried = gr;
      if (gr) { cp.pose = POSE.strike; W.stop(200); W.shake(.8); W.hitFlash(3, '#fff', true); hitFx(56, QD - 20, true, G.gear ? ['#ff9a2e', '#ffe27a', '#fff'] : null); G.wave.dir = 1; W.sfx('perfect', .6); }
      else { G.wave = null; cp.pose = POSE.hurt; cp.fl = .15; G.hp -= 420; W.num('420', cp.x, QD - 66, { size: 60, col: '#fff' }); W.stop(160); W.shake(1); W.hitFlash(2, '#fff'); hitFx(cp.x, QD - 20, true); W.sfx('thunder', .5); }
    });
    S(.36, function (k) { if (G.grade) G.grade.t = k; if (G.parried) { G.wave.x = W.lerp(50, 232, E.in_(k)); if (W.frame % 2 === 0) W.burst(G.wave.x, FLOOR, 4, { s0: 30, s1: 140, a0: 3.9, arc: 1.6, cols: G.gear ? ['#ff9a2e', '#ffe27a'] : ['#fff', '#fff3cf'], g: 200, sz: 2 }); } else { cp.x = W.lerp(38, 22, E.out(k)); } }, null);
    S(0, null, function () {
      if (G.parried) { G.wave = null; f.pose = POSE.hurt; f.x = 232; W.num('LAUNCHED!', 232, FLOOR - 96, { size: 48, col: '#fff' }); chain({ sail: true }); S(.6, null, null); }
      else { f.pose = POSE.arms; S(.8, function (k) { G.grade.t = 1 + k; cp.x = W.lerp(22, 38, k); }, null); S(0, null, function () { G.grade = null; }); }
      S(0, null, function () { G.done = true; G.endT = 0; });
    });
  }
  function plan() {
    if (G.done) return;
    if (G.phase === 'intro') { G.phase = 'f1'; fight1(); }
    else if (G.phase === 'f1') { G.phase = 'f2'; fight2(); }
    else if (G.phase === 'f2') { G.phase = 'gear'; if (G.drop) gearDrop(); }
    else if (G.phase === 'gear') { G.phase = 'boss'; boss(); }
  }
  function tap() {
    G.taps++;
    if (G.done) { if (G.endT > .4) reset(); return; }
    var r = G.ring; if (r && !r.tapped) { var d = Math.abs(r.dur - r.t); r.tapped = true; r.grade = d <= KNOB.perfect ? 'PERFECT' : d <= KNOB.good ? 'GOOD' : null; if (!r.grade) W.num('TOO EARLY', G.cap.x + 10, QD - 70, { size: 40, col: '#fff' }); else W.burst(G.cap.x, QD - 26, 10, { s0: 20, s1: 90, cols: ['#ffc874', '#fff'], g: -40 }); }
  }
  function update(dt) {
    var s = Q[0], guard = 0; while (!s && guard++ < 3 && !G.done) { plan(); s = Q[0]; }
    if (s) { if (!s.b) { s.b = true; if (s.start) s.start(); } s.t += dt; var k = s.dur ? Math.min(1, s.t / s.dur) : 1; if (s.fn) s.fn(k, s.t); if (s.t >= s.dur) Q.shift(); }
    crew().concat(G.foe ? [G.foe] : []).forEach(function (a) { if (a.fl > 0) a.fl -= dt; });
    if (G.ring && !G.ring.parry && Q.length) { G.ring.t += dt; if (G.robot && !G.ring.tapped && G.ring.t >= G.ring.dur - .03) tap(); }
    G.hpLag = Math.max(G.hp, G.hpLag - KNOB.crewHP * dt * .5); G.comboT += dt; if (G.shipRock > 0) G.shipRock = Math.max(0, G.shipRock - dt * 1.4); if (G.boom) { G.boom.t += dt; if (G.boom.t > .22) G.boom = null; }
    if (G.done) { G.endT += dt; if (G.endT > 6) reset(); }
  }
  /* ---------- the ship ---------- */
  function deck(g, t) {
    var d = G.dark > .5;
    SC.sky(g, t, d ? ['#2a2348', '#4a3566', '#8a4a5e', '#3a2d58'] : ['#f08a4a', '#f6b05e', '#fbd98a', '#fff0c0']);
    if (!d) { W.disc(g, 96, 92, 22, '#fff3cf'); W.disc(g, 96, 92, 17, '#fff'); }
    SC.gulls(g, t, 3, G.dark * 200);
    SC.sea(g, t, 96, 60, d ? '#1b2350' : '#b0503e', d ? '#2a3570' : '#d8744a', d ? '#5a4a8a' : '#fbd98a');
    /* the enemy ship: bow, mast, sail with the boarders left on it */
    var sx = 262 + Math.round(G.shipX) + Math.round(Math.sin(G.shipRock * 20) * G.shipRock * 3), sy = Math.round(Math.sin(t * 1.3) * 1.5);
    W.rect(g, sx + 26, 14 + sy, 4, 120, '#3a2a22'); W.rect(g, sx + 6, 26 + sy, 60, 3, '#3a2a22');
    if (!G.sailRip) { W.rect(g, sx + 8, 29 + sy, 56, 50, '#e9e6da'); W.rect(g, sx + 8, 29 + sy, 56, 2, '#fff'); W.rect(g, sx + 8, 76 + sy, 56, 3, '#c9c6bd'); for (var i = 0; i < 4; i++) W.rect(g, sx + 8, 40 + i * 10 + sy, 56, 1, '#c9c6bd'); W.rect(g, sx + 22, 40 + sy, 22, 4, '#2f5fa8'); W.rect(g, sx + 31, 36 + sy, 4, 26, '#2f5fa8'); W.rect(g, sx + 25, 58 + sy, 16, 4, '#2f5fa8'); }
    else { for (i = 0; i < 50; i += 2) { var hole = Math.abs(i - 24) < 12; W.rect(g, sx + 8, 29 + i + sy, hole ? 14 + (i * 7) % 5 : 56, 2, '#e9e6da'); if (hole) W.rect(g, sx + 46 - (i * 5) % 4, 29 + i + sy, 18 + (i * 5) % 4, 2, '#c9c6bd'); } }
    W.rect(g, sx, 112 + sy, 70, 50, '#5a3b22'); W.rect(g, sx - 6, 108 + sy, 76, 5, '#3a2a22'); W.rect(g, sx - 10, 104 + sy, 14, 5, '#3a2a22'); for (i = 0; i < 4; i++) W.rect(g, sx, 122 + i * 9 + sy, 70, 1, '#3a2a22'); W.rect(g, sx + 14, 126 + sy, 8, 8, '#14101f'); W.rect(g, sx + 38, 126 + sy, 8, 8, '#14101f'); W.rect(g, sx + 2, 113 + sy, 66, 2, '#8a5a34');
    for (i = 0; i < KNOB.shipHP; i++) { W.rect(g, sx + 9 + i * 15, 90 + sy, 13, 9, '#14101f'); W.rect(g, sx + 10 + i * 15, 91 + sy, 11, 7, i < G.ship ? '#e0563a' : '#3a2a22'); if (i < G.ship) W.rect(g, sx + 10 + i * 15, 91 + sy, 11, 2, '#f08a6a'); }
    /* your ship: railing, mast with crow's nest, rigging, quarterdeck */
    W.rect(g, 0, 134, 262, 2, '#5a3b22'); for (i = 0; i < 27; i++) W.rect(g, i * 10 + 4, 136, 2, 10, '#5a3b22');
    W.rect(g, 178, 6, 6, 140, '#6b4426'); W.rect(g, 179, 6, 2, 140, '#8a5a34'); W.rect(g, 130, 16, 102, 4, '#5a3b22'); W.rect(g, 132, 20, 98, 7, '#efdcae'); W.rect(g, 132, 26, 98, 2, '#d9c08a'); for (i = 0; i < 7; i++) W.rect(g, 138 + i * 14, 20, 2, 8, '#8a5a34');
    W.pline(g, 181, 8, 70, 122, 1, '#3a2a22'); W.pline(g, 181, 8, 258, 134, 1, '#3a2a22');
    W.rect(g, 181, 4, 1, 4, '#3a2a22'); W.rect(g, 182, 2 + (Math.floor(t * 4) % 2), 12, 7, '#14101f'); W.rect(g, 186, 4 + (Math.floor(t * 4) % 2), 3, 3, '#fff');
    W.rect(g, 164, 62, 34, 3, '#3a2a22'); W.rect(g, 166, 65, 30, 9, '#6b4426'); W.rect(g, 166, 65, 30, 2, '#8a5a34'); for (i = 0; i < 4; i++) W.rect(g, 170 + i * 8, 65, 1, 9, '#3a2a22');
    /* hp banner on your mast: the crew's will, part of the ship, not a floating bar */
    W.rect(g, 84, 30, 44, 13, '#14101f'); W.rect(g, 86, 32, 40, 9, '#6b3a2a'); W.rect(g, 86, 32, Math.round(40 * W.clamp(G.hpLag / KNOB.crewHP, 0, 1)), 9, '#fff3cf'); W.rect(g, 86, 32, Math.round(40 * W.clamp(G.hp / KNOB.crewHP, 0, 1)), 9, '#ff9a2e'); W.rect(g, 86, 32, Math.round(40 * W.clamp(G.hp / KNOB.crewHP, 0, 1)), 2, '#ffc874'); W.pline(g, 128, 36, 178, 22, 1, '#3a2a22'); W.pline(g, 84, 36, 70, 24, 1, '#3a2a22');
    W.rect(g, 0, FLOOR, 320, 34, '#a8703e'); W.rect(g, 0, FLOOR, 262, 2, '#d09858'); for (i = 0; i < 8; i++) { W.rect(g, i * 38 + 10, FLOOR + 3, 1, 34, '#6b4426'); W.rect(g, i * 38 + 30, FLOOR + 12, 2, 1, '#6b4426'); } W.rect(g, 0, FLOOR + 16, 262, 1, '#6b4426');
    W.rect(g, 262, FLOOR, 60, 34, d ? '#1b2350' : '#b0503e'); W.rect(g, 258, FLOOR, 4, 34, '#5a3b22');
    W.rect(g, 250, FLOOR - 2, 22 + Math.round(G.shipX), 3, '#d9c08a');
    W.rect(g, 0, QD, 70, 54, '#8a5a34'); W.rect(g, 0, QD, 70, 2, '#d09858'); W.rect(g, 0, QD + 2, 70, 1, '#5a3b22'); W.rect(g, 66, QD, 4, 54, '#5a3b22'); W.rect(g, 70, QD + 7, 7, 13, '#8a5a34'); W.rect(g, 77, QD + 14, 7, 6, '#8a5a34'); W.rect(g, 70, QD + 7, 7, 1, '#d09858'); W.rect(g, 77, QD + 14, 7, 1, '#d09858');
    W.rect(g, 22, QD + 14, 20, 40, '#5a3b22'); W.rect(g, 24, QD + 16, 16, 38, '#6b4426'); W.rect(g, 36, QD + 32, 2, 2, '#ffc874'); W.rect(g, 50, QD + 10, 6, 8, '#14101f'); W.rect(g, 51, QD + 11, 4, 6, Math.floor(t * 6) % 3 ? '#ffc874' : '#ff9a2e');
    if (G.cracks) { W.pline(g, 246, FLOOR + 2, 232, FLOOR + 14, 1, '#3a2a22'); W.pline(g, 246, FLOOR + 2, 262, FLOOR + 12, 1, '#3a2a22'); W.pline(g, 240, FLOOR + 8, 226, FLOOR + 9, 1, '#3a2a22'); W.pline(g, 248, FLOOR + 3, 250, FLOOR + 22, 1, '#3a2a22'); }
  }
  function render(g) {
    var t = W.t, f = G.foe, i;
    deck(g, t);
    crew().forEach(function (c) { if (c !== G.snip) { var fy = c === G.cap ? QD : FLOOR; W.rect(g, c.x - 11, fy + 1, 22, 2, '#6b4426'); } });
    if (f && f.vis) { var fw = f.def.big ? 22 : 12; if (f.y > FLOOR - 4) W.rect(g, f.x - fw, FLOOR + 1, fw * 2, 2, '#6b4426'); }
    if (G.ring) { var r = G.ring, k = W.clamp(r.t / r.dur, 0, 1), cx = G.cap.x + 14, cy = r.parry ? QD - 24 : QD - 52, rad = 9 + (1 - k) * 62; W.ring(g, cx, cy, 10, 2, '#14101f'); W.ring(g, cx, cy, 9, 1, '#fff'); W.ring(g, cx, cy, rad, 2, r.tapped ? '#6b4a2c' : '#fff'); }
    if (G.wave) { var wx = Math.round(G.wave.x), wy = wx < 70 ? QD : FLOOR, col = G.wave.dir > 0 && G.gear ? '#ff9a2e' : '#fff3cf'; for (i = 0; i < 5; i++) { var hh = [10, 22, 30, 18, 8][i]; W.rect(g, wx - 10 + i * 5 * G.wave.dir * -1, wy - hh, 4, hh, i === 2 ? '#fff' : col); W.rect(g, wx - 10 + i * 5 * G.wave.dir * -1, wy - hh, 4, 2, '#fff'); } W.rect(g, wx - 16, wy - 3, 34, 3, '#3a2a22'); }
    crew().forEach(function (c) { P.fig(g, c.def, c.pose, c.x, c.y, { sc: 2, flip: c.flip, white: c.fl > 0 ? '#fff' : null, bob: c.pose === POSE.idle || c.pose === POSE.ready ? Math.floor(t * 3 + c.x) % 2 : 0 }); });
    if (f && f.vis) { P.fig(g, f.def, f.pose, f.x, f.y, { sc: 2, flip: true, q: f.q, white: f.fl > 0 ? '#fff' : null }); if (f.chest) { W.rect(g, f.x + 4, f.y - 40, 14, 11, '#14101f'); W.rect(g, f.x + 5, f.y - 39, 12, 9, '#8a5a34'); W.rect(g, f.x + 5, f.y - 36, 12, 2, '#ffc874'); W.rect(g, f.x + 10, f.y - 37, 2, 4, '#ffc874'); } }
    if (G.tracer) { var tr = G.tracer; if (tr.t < .5) { W.pline(g, tr.x0, tr.y0, tr.x1, tr.y1, tr.t < .2 ? 3 : 1, '#fff'); W.disc(g, tr.x0, tr.y0, tr.t < .2 ? 5 : 2, '#fff3cf'); } }
    if (G.slash) { var sl = G.slash, L = 34 * E.out(W.clamp(sl.t * 4, 0, 1)), th = sl.t < .5 ? 3 : 1; if (sl.flat) { W.pline(g, sl.x - L, sl.y + 4, sl.x + L, sl.y - 4, th, '#fff'); } else { W.pline(g, sl.x - L, sl.y - L * .7, sl.x + L, sl.y + L * .7, th, '#fff'); W.pline(g, sl.x - L, sl.y + L * .7, sl.x + L, sl.y - L * .7, th, '#fff'); } }
    if (G.smear && G.smear.x1 !== undefined) { var sm = G.smear, a = sm.hold === undefined ? 1 : 1 - sm.hold; if (a > .5) { W.pline(g, sm.x0, sm.y0, sm.x1, sm.y1, 7, G.gear ? '#ff9a2e' : '#fff3cf'); W.pline(g, sm.x0, sm.y0, sm.x1, sm.y1, 3, '#fff'); } else if (a > .15) W.pline(g, sm.x0, sm.y0, sm.x1, sm.y1, 1, '#fff'); }
    if (G.boom) { var b = G.boom, bk = b.t / .22; W.ring(g, b.x, b.y, (b.big ? 46 : 24) * E.out(bk) + 4, bk < .5 ? 3 : 1, '#fff'); if (bk < .35) { W.disc(g, b.x, b.y, b.big ? 15 : 8, '#fff'); for (i = 0; i < 8; i++) { var an = i * .785 + .3; W.pline(g, b.x + Math.cos(an) * 10, b.y + Math.sin(an) * 10, b.x + Math.cos(an) * (b.big ? 46 : 26), b.y + Math.sin(an) * (b.big ? 46 : 26), 2, '#fff'); } } }
    W.parts_draw(g);
    if (G.drop) { var d = G.drop, dx = Math.round(d.x), dy = Math.round(d.y);
      if (d.st <= 1) { W.rect(g, dx - 9, dy - 7, 18, 14, '#14101f'); W.rect(g, dx - 8, dy - 6, 16, 12, '#8a5a34'); W.rect(g, dx - 8, dy - 2, 16, 2, '#ffc874'); W.rect(g, dx - 1, dy - 3, 3, 5, '#ffc874'); }
      else if (d.st === 2) { for (i = 0; i < 8; i++) { var ra = i * .785 + t * 1.5; W.pline(g, dx + Math.cos(ra) * 14, dy + Math.sin(ra) * 14, dx + Math.cos(ra) * 30, dy + Math.sin(ra) * 30, 2, '#fff3cf'); } W.disc(g, dx, dy, 10, '#14101f'); W.disc(g, dx, dy, 9, '#ff9a2e'); W.disc(g, dx - 2, dy - 2, 5, '#ffc874'); W.rect(g, dx - 4, dy - 4, 2, 2, '#fff'); W.rect(g, dx - 1, dy - 14, 2, 5, '#3c6b4a'); W.rect(g, dx + 1, dy - 14, 5, 2, '#2e8b57'); W.txt(d.perfect ? 'PERFECT: FRUIT DROP x2!' : 'FRUIT DROP!', dx + 30, dy - 28, 44, '#fff', { world: true }); W.txt('FLAME FRUIT', dx + 30, dy + 24, 36, '#ffc874', { world: true }); }
      else W.txt('NEW LOOK  +  FLAME SPIKE', 150, 56, 48, '#fff', { world: true, scale: 1 + .3 * (1 - E.out(W.clamp(d.k * 4, 0, 1))) }); }
    if (G.bars > 0) { var bh = Math.round(G.bars * 12); W.rect(g, 0, 0, 320, bh, '#0b0a14'); W.rect(g, 0, 180 - bh, 320, bh, '#0b0a14'); }
  }
  function ui(x) {
    W.txt('EAST BLUE DAWN  ' + (G.phase === 'boss' ? '1-6 BOSS' : (G.phase === 'f1' || G.phase === 'intro' ? '1-1   BOSS IN 2' : '1-2   BOSS IN 1')), 6, 5, 28, '#fff', { align: 'left' });
    W.panel(x, 1100, 12, 164, 48, G.auto ? '#3c6b4a' : '#3a2a22', '#14101f', G.auto ? '#5fae7c' : '#6b4a2c'); W.txt(G.auto ? 'AUTO: ON' : 'AUTO: OFF', 295.5, 9.5, 30, '#fff', { edge: 2 }); W.btn('auto', 1100, 12, 164, 48, function () { G.auto = !G.auto; });
    var on = !!G.ring && !G.ring.tapped && !G.auto, bx = 480, by = 628;
    W.panel(x, bx, by, 320, 80, on ? '#fff3cf' : '#3a2a22', '#14101f', on ? '#fff' : '#6b4a2c'); W.txt(G.ring ? (G.ring.parry ? 'PARRY!' : 'SPIKE!') : 'CREW COMBO', 160, 167, on ? 48 : 36, on ? '#14101f' : '#c9a878', { edge: on ? 0 : 3 }); W.btn('act', bx, by, 320, 80, function () { if (!G.auto || G.done) tap(); });
    if (G.combo > 0 && G.comboT < 1.2 && G.foe && G.foe.vis) W.txt(G.combo + (G.combo > 1 ? ' HITS' : ' HIT'), 160, 30, 64, '#fff', { scale: 1 + .5 * (1 - E.out(W.clamp(G.comboT * 8, 0, 1))) });
    if (G.hint && !G.auto) W.txt(G.hint, 160, 149, 32, '#fff', {});
    if (G.grade) { var gk = G.grade.t; W.txt(G.grade.txt, 160, 88, 72, G.grade.ok ? '#fff' : '#c9c6bd', { scale: 1 + .8 * (1 - E.out(W.clamp(gk * 5, 0, 1))), alpha: gk > 1.6 ? (2 - gk) / .4 : 1, edgeCol: G.grade.ok ? '#a8341f' : '#14101f' }); }
    if (G.title) { var tk = G.title.t, sc = 1 + 1.5 * (1 - E.out(W.clamp(tk * 7, 0, 1))), al = tk > .85 ? (1 - tk) / .15 : 1; x.fillStyle = '#0b0a14'; x.globalAlpha = .8 * al; x.fillRect(0, 252, 1280, 216); x.globalAlpha = al; x.fillStyle = '#a8341f'; x.fillRect(0, 252, 1280, 8); x.fillRect(0, 460, 1280, 8); x.globalAlpha = 1; W.txt(G.title.a, 160, 83, 120, '#fff', { scale: sc, alpha: al, edgeCol: '#a8341f' }); W.txt(G.title.b, 160, 105, 40, '#ffc874', { alpha: al * W.clamp(tk * 6 - 1, 0, 1) }); }
    if (G.done) { x.fillStyle = '#0b0a14'; x.globalAlpha = W.clamp(G.endT * 2, 0, .72); x.fillRect(0, 0, 1280, 720); x.globalAlpha = 1; W.txt('TO BE CONTINUED', 160, 76, 96, '#fff', { edgeCol: '#a8341f' }); W.txt('end of the 30 second slice  -  tap to play again', 160, 104, 32, '#ffc874', {}); W.btn('again', 0, 0, 1280, 720, tap); }
  }
  W.onKey = function () { if (!G.auto || G.done) tap(); };
  document.fonts && document.fonts.load("40px 'Jersey 25'");
  reset();
  W.init(document.getElementById('stage'), { update: update, render: render, ui: ui, tap: function () { } });
  window.PAGE_FIGHT_WILD_B = { test: { G: function () { return G; }, tap: tap, reset: reset, step: W.step, knob: KNOB, errors: W.errors, robot: function (v) { G.robot = v; } } };
})();
