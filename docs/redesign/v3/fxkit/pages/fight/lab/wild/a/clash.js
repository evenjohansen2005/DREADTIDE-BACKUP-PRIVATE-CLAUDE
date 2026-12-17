/* BOUNTY CLASH (wild A). Two wanted posters hang over a dock. The fighters tear out of their posters, their power crashes in the middle
   (one cinematic exchange at a time), the loser is thrown back THROUGH his own poster and his bounty flies into yours.
   Idle: it all runs by itself. Attention: BURST (spend banked will on the next exchange) and COUNTER (a boss wind-up, graded by timing).
   All numbers are placeholders in KNOB. */
(function () {
  'use strict';
  var W = window.W, P = window.PEOPLE, SC = window.SCENE, E = W.ease, POSE = P.POSE;
  var KNOB = { youHP: 1000, youPow: 120, burstMult: [0, 2.2, 3.6, 6], perfect: .075, good: .19, bossWind: 1.5,
    foes: [{ def: 'grunt', name: 'MARINE GRUNT', bounty: 800, hp: 260, pow: 60, wins: [1, 1] }, { def: 'brute', name: 'IRON MACE', bounty: 2400, hp: 420, pow: 150, wins: [0, 1, 1] }, { def: 'boss', name: 'CAPTAIN IRONAXE', bounty: 12000, hp: 3200, pow: 400, boss: true }] };
  var FLOOR = 150, G, Q = [];
  function S(dur, fn, start) { Q.push({ dur: dur, fn: fn, start: start, t: 0, b: false }); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function reset() {
    Q.length = 0; W.parts.length = 0; W.nums.length = 0; W.slow = 1; W.cam.z = 1; W.cam.x = 160; W.cam.y = 90;
    G = { phase: 'intro', idx: -1, auto: G ? G.auto : false, pips: 0, armed: 0, bounty: 4200, bountyShown: 4200, dark: 0, bars: 0, flee: 0, counter: null, grade: null, title: null, stamp: null, cut: null, beam: null, gear: 0, drop: null, done: false, endT: 0, log: [], taps: 0,
      you: { def: P.defs.captain, x: -30, y: FLOOR, home: 112, pose: POSE.idle, hp: KNOB.youHP, max: KNOB.youHP, fl: 0, q: 0, inPoster: false, vis: true },
      foe: null, pl: { x: 8, y: 12, w: 76, h: 106, un: 1, name: 'K0RSAIR', tear: 0, rip: -1, hole: false }, pr: null };
    W.seed(7);
    G.you.vis = false; G.you.x = G.pl.x + G.pl.w / 2;
    S(.35, null, null);
    S(.3, function (k) { var y = G.you; y.x = W.lerp(G.pl.x + G.pl.w / 2, y.home, E.out(k)); y.y = FLOOR - Math.sin(k * 3.14) * 16 - (1 - k) * 20; y.pose = POSE.jump; }, function () { G.pl.hole = true; G.you.vis = true; W.burst(G.pl.x + G.pl.w / 2, G.pl.y + 50, 22, { s0: 30, s1: 150, cols: ['#efdcae', '#d9c08a'], g: 240, l0: .4, l1: .9, sz: 2 }); W.shake(.3); W.sfx('pop', .4); });
    S(.05, null, function () { G.you.y = FLOOR; G.you.pose = POSE.ready; });
  }
  /* ---------- posters ---------- */
  var pc = W.cv(140, 160), pg = pc.getContext('2d');
  function poster(g, p, who, isYou) {
    if (!p || p.un <= 0) return; var w = p.w, h = Math.round(p.h * p.un), x, y;
    pg.clearRect(0, 0, 140, 160);
    W.rect(pg, 0, 0, w, h, '#d9c08a'); W.rect(pg, 2, 2, w - 4, h - 4, '#efdcae'); W.rect(pg, 2, 2, w - 4, 1, '#fff3cf'); W.rect(pg, 0, h - 3, w, 3, '#b89860');
    var bx = 7, byy = p.boss ? 26 : 22, bw = w - 14, bh = p.boss ? 78 : 50;
    if (h > byy + bh) {
      W.rect(pg, bx - 1, byy - 1, bw + 2, bh + 2, '#6b4a2c'); W.rect(pg, bx, byy, bw, bh, p.hole ? '#1a1424' : (isYou ? '#e89a5a' : (p.boss ? '#3a2444' : '#7fa8c8')));
      if (!p.hole) { for (var i = 0; i < 6; i++) W.rect(pg, bx + (i * 23) % bw, byy + (i * 17) % (bh - 6), 6, 2, isYou ? '#f2b47a' : (p.boss ? '#4a3058' : '#9cc0dc')); }
      else { for (i = 0; i < bw; i += 3) { W.rect(pg, bx + i, byy, 2, 1 + (i * 7) % 4, '#efdcae'); W.rect(pg, bx + i, byy + bh - 1 - (i * 5) % 3, 2, 3, '#efdcae'); } for (i = 0; i < bh; i += 3) { W.rect(pg, bx, byy + i, 1 + (i * 3) % 3, 2, '#efdcae'); W.rect(pg, bx + bw - 1 - (i * 7) % 3, byy + i, 3, 2, '#efdcae'); } }
      if (!p.hole && who) { pg.save(); pg.beginPath(); pg.rect(bx, byy, bw, bh); pg.clip(); P.fig(pg, who.def, p.boss ? POSE.arms : POSE.idle, bx + bw / 2 - 2, byy + bh + (p.boss ? 26 : 8), { sc: 2, flip: !isYou }); pg.restore(); }
    }
    if (p.tear > 0) { for (i = 0; i < 26; i++) W.rect(pg, w - 20 + ((i * 5) % 7) - i * .9, i * 1.6, 2, 2, '#6b4a2c'); }
    if (p.tear > 1) { for (i = 0; i < 22; i++) W.rect(pg, 10 + ((i * 3) % 5) + i * 1.1, h - i * 1.7, 2, 2, '#6b4a2c'); W.rect(pg, w - 9, h - 9, 9, 9, 'rgba(0,0,0,0)'); pg.clearRect(w - 8, h - 8, 8, 8); pg.clearRect(w - 5, h - 12, 5, 4); }
    /* hp bar on the paper itself */
    if (who && h > p.h - 8 && p.rip < 0) { var hy = p.h - 11, fr = W.clamp(who.hpShown / who.max, 0, 1); W.rect(pg, 6, hy, w - 12, 7, '#3a2a22'); W.rect(pg, 7, hy + 1, w - 14, 5, '#6b3a2a'); W.rect(pg, 7, hy + 1, Math.round((w - 14) * W.clamp(who.hpLag / who.max, 0, 1)), 5, '#fff3cf'); W.rect(pg, 7, hy + 1, Math.round((w - 14) * fr), 5, isYou ? '#ff9a2e' : '#e0563a'); W.rect(pg, 7, hy + 1, Math.round((w - 14) * fr), 1, isYou ? '#ffc874' : '#f08a6a'); }
    if (p.un < 1) { W.rect(pg, -1, h - 4, w + 2, 5, '#b89860'); W.rect(pg, -1, h - 3, w + 2, 1, '#efdcae'); }
    var sway = p.rip >= 0 ? 0 : Math.round(Math.sin(W.t * 1.6 + p.x) * 1);
    if (p.rip >= 0) {   /* torn in two along a zigzag: the halves fall apart, hard pixel edge */
      var k = p.rip, fall = k * k * 150, dr = k * 26;
      for (y = 0; y < h; y++) { var cut = Math.round(w * .2 + y * .55 + ((y >> 1) % 2 ? 2 : -1)); cut = W.clamp(cut, 0, w); g.drawImage(pc, 0, y, cut, 1, Math.round(p.x - dr), Math.round(p.y + y + fall * .7 + k * 6), cut, 1); if (cut < w) g.drawImage(pc, cut, y, w - cut, 1, Math.round(p.x + cut + dr), Math.round(p.y + y + fall), w - cut, 1); }
    } else {
      for (y = 0; y < h; y += 6) g.drawImage(pc, 0, y, w, 6, p.x + (y > h * .5 ? sway : 0), p.y + y, w, 6);
      W.rect(g, p.x + w / 2 - 2, p.y - 2, 4, 5, '#3a2a22'); W.rect(g, p.x + w / 2 - 1, p.y - 1, 2, 2, '#aab4c4');
      var cxm = p.x + w / 2;
      W.txt(p.boss ? 'WANTED' : 'WANTED', cxm, p.y + (p.boss ? 13 : 11), p.boss ? 52 : 36, '#3a2a22', { world: true, edge: 0, alpha: h > 24 ? 1 : 0 });
      if (h > p.h - 8) { W.txt(p.name, cxm, p.y + p.h - 29, p.boss ? 30 : 22, '#3a2a22', { world: true, edge: 0 }); W.txt(fmt(isYou ? G.bountyShown : p.bounty) + ' B', cxm, p.y + p.h - 19, p.boss ? 40 : 30, isYou ? '#a8341f' : '#3a2a22', { world: true, edge: 0 }); }
    }
  }
  function pole(g, x) { W.rect(g, x, 4, 4, FLOOR - 4, '#5a3b22'); W.rect(g, x + 1, 4, 1, FLOOR - 4, '#8a5a34'); W.rect(g, x - 2, FLOOR - 4, 8, 4, '#3a2a22'); }
  /* ---------- helpers for the show ---------- */
  function hitFx(x, y, big, cols) { W.burst(x, y, big ? 26 : 12, { s0: 60, s1: big ? 260 : 160, l0: .15, l1: .4, cols: cols || ['#fff', '#fff3cf', '#ffc874'], line: big ? 9 : 5, g: 0, drag: 3 }); W.burst(x, y, big ? 14 : 6, { s0: 20, s1: 90, cols: ['#fff', '#ffc874'], g: 220 }); G.ringT = 0; G.ring = { x: x, y: y, big: big }; }
  function dust(x) { W.burst(x, FLOOR, 3, { s0: 8, s1: 30, a0: 3.4, arc: 2.6, col: '#d9c08a', g: 20, l0: .2, l1: .4 }); }
  function hurt(who, dmg, col, size) { who.hp = Math.max(0, who.hp - dmg); who.fl = .12; W.num(fmt(dmg), who.x + W.rr(-6, 6), who.y - P.h(who.def) * 2 - 6, { size: size || 44, col: col || '#fff' }); if (who === G.you) { var f = who.hp / who.max; G.pl.tear = f < .34 ? 2 : f < .67 ? 1 : 0; } else if (G.pr) { var f2 = who.hp / who.max; G.pr.tear = f2 < .34 ? 2 : f2 < .67 ? 1 : 0; } }
  function clashX() { return G.foe && G.foe.def.big ? 150 : 160; }
  /* one exchange: run in, power crash, the stronger one follows through */
  function exchange(youWin, burst) {
    var y = G.you, f = G.foe, cx = clashX(), yx = cx - 14, fx = cx + (f.def.big ? 26 : 14), mult = burst ? KNOB.burstMult[burst] : 1, flame = G.gear > 0;
    if (burst) { youWin = true; S(.5, function (k) { G.cut = { k: k, txt: flame ? 'FLAME FIST!' : 'CUTLASS BURST!' }; W.slow = 1; y.pose = POSE.windup; }, function () { W.sfx('zap', .5); G.log.push('burst x' + burst); }); S(0, null, function () { G.cut = null; }); }
    S(.24, function (k) { y.x = W.lerp(y.home, yx, E.in_(k)); f.x = W.lerp(f.home, fx, E.in_(k)); y.pose = k < .5 ? POSE.run1 : POSE.windup; f.pose = k < .5 ? POSE.run2 : (f.def.big ? POSE.axeup : POSE.windup); if (W.frame % 3 === 0) { dust(y.x - 8); dust(f.x + 8); } if (burst && flame) W.burst(y.x, y.y - 26, 3, { s0: 10, s1: 50, cols: ['#ff9a2e', '#ffe27a', '#e0563a'], g: -60, l0: .2, l1: .5, sz: 2 }); W.cam.z = 1 + .12 * k; W.cam.x = W.lerp(160, cx, k); W.cam.y = W.lerp(90, 104, k); });
    S(0, null, function () { y.pose = POSE.strike; f.pose = f.def.big ? POSE.axedown : POSE.strike; W.hitFlash(3, '#fff', true); W.stop(burst ? 170 : 100); W.shake(burst ? .9 : .55); hitFx(cx + 2, FLOOR - 30, !!burst, burst && flame ? ['#ff9a2e', '#ffe27a', '#fff'] : null); W.sfx('pop', .6); G.beam = { k: 0, m: .5, a: KNOB.youPow * mult * W.rr(.9, 1.2), b: f.pow * W.rr(.8, 1.1), win: youWin }; });
    S(burst ? .3 : .42, function (k) { G.beam.k = k; var tgt = youWin ? .86 : .14, wob = Math.sin(k * 40) * .03 * (1 - k); G.beam.m = W.lerp(.5, tgt, E.in_(k)) + wob; if (W.frame % 2 === 0) W.burst(cx - 30 + 64 * G.beam.m, FLOOR - 30, 2, { s0: 30, s1: 120, cols: ['#fff', '#ffc874'], g: 100, l0: .1, l1: .3 }); W.shake(.06); y.x = yx + (youWin ? 1 : -1) * k * 5; f.x = fx + (youWin ? 1 : -1) * k * 5; });
    S(0, null, function () {
      var a = G.beam; G.beam = null; var win = youWin ? y : f, lose = youWin ? f : y, dmg = youWin ? Math.round(KNOB.youPow * mult * W.rr(1.5, 2.1)) : Math.round(f.pow * W.rr(.9, 1.2));
      win.pose = f.def.big && !youWin ? POSE.axedown : POSE.strike; lose.pose = POSE.hurt; hurt(lose, dmg, burst ? '#ff9a2e' : '#fff', burst ? 64 : 44); W.hitFlash(2, '#fff'); W.stop(burst ? 150 : 70); W.shake(burst ? 1 : .5); hitFx(lose.x, FLOOR - 26, !!burst, burst && flame ? ['#ff9a2e', '#ffe27a', '#fff'] : null); W.sfx('pop', .5);
      if (youWin && !burst && G.pips < 3) { G.pips++; G.pipPop = .3; } G.log.push((youWin ? 'win ' : 'lose ') + dmg);
      if (burst && flame) W.burst(lose.x, FLOOR - 30, 30, { s0: 20, s1: 140, cols: ['#ff9a2e', '#ffe27a', '#e0563a'], g: -80, l0: .3, l1: .8, sz: 2 });
    });
    S(.3, function (k) { var lose = youWin ? f : y, win = youWin ? y : f, e = E.out(k); lose.x = W.lerp(lose.x, lose.home + (youWin ? 10 : -10) * (1 - k), e * .5); if (k > .5) win.x = W.lerp(win.x, win.home, (k - .5) * .5); W.cam.z = W.lerp(W.cam.z, 1, .2); W.cam.x = W.lerp(W.cam.x, 160, .2); W.cam.y = W.lerp(W.cam.y, 90, .2); });
    S(.12, function (k) { y.x = W.lerp(y.x, y.home, k); f.x = W.lerp(f.x, f.home, k); if (k >= 1) { if (y.hp > 0) y.pose = POSE.ready; if (f.hp > 0) f.pose = f.def.big ? POSE.arms : POSE.ready; W.cam.z = 1; W.cam.x = 160; W.cam.y = 90; } });
  }
  function ko() {     /* the loser goes back through his own poster */
    var f = G.foe, p = G.pr, sx, sy, tx = p.x + p.w / 2, ty = p.y + 60;
    S(.34, function (k) { W.slow = .35; f.pose = POSE.hurt; f.q = Math.floor(k * 6); f.x = W.lerp(sx, tx, k); f.y = W.lerp(sy, ty + 34, k) - Math.sin(k * 3.14) * 22; W.burst(f.x, f.y - 20, 1, { s0: 5, s1: 20, col: '#fff', g: 0, l0: .1, l1: .2 }); }, function () { sx = f.x; sy = f.y; W.sfx('zap', .4); });
    S(0, null, function () { W.slow = 1; f.vis = false; p.rip = 0; W.hitFlash(3, '#fff', true); W.stop(140); W.shake(1); hitFx(tx, ty, true); W.burst(tx, ty, 34, { s0: 30, s1: 170, cols: ['#efdcae', '#d9c08a', '#fff3cf'], g: 260, l0: .5, l1: 1.1, sz: 2 }); G.stamp = { t: 0, x: tx, y: ty, txt: 'BEATEN' }; W.sfx('thunder', .35); G.you.pose = POSE.cheer; G.fly = { t: 0, n: p.bounty, x: tx, y: ty }; });
    S(.9, function (k) { p.rip = k; G.stamp.t = k; G.fly.t = k; if (k > .45) { G.bountyShown = Math.round(W.lerp(G.bounty, G.bounty + p.bounty, (k - .45) / .55)); } }, null);
    S(0, null, function () { G.bounty += p.bounty; G.bountyShown = G.bounty; G.stamp = null; G.fly = null; G.pr = null; G.foe = null; G.you.pose = POSE.idle; W.num('+' + fmt(p.bounty) + ' B', G.pl.x + G.pl.w / 2, G.pl.y + G.pl.h + 2, { size: 40, col: '#fff3cf', vy: -14, vx: 0, life: 1.1 }); });
  }
  function spawn(i) {
    var d = KNOB.foes[i], f = { def: P.defs[d.def], x: 0, y: FLOOR, home: d.boss ? 204 : 208, pose: POSE.idle, hp: d.hp, max: d.hp, hpShown: d.hp, hpLag: d.hp, pow: d.pow, fl: 0, q: 0, vis: false, d: d, n: 0 };
    var p = d.boss ? { x: 196, y: 2, w: 118, h: 142, un: 0, name: d.name, bounty: d.bounty, tear: 0, rip: -1, hole: false, boss: true } : { x: 236, y: 12, w: 76, h: 106, un: 0, name: d.name, bounty: d.bounty, tear: 0, rip: -1, hole: false };
    G.foe = f; G.pr = p; f.x = p.x + p.w / 2; return f;
  }
  function enter(i) {
    var f = spawn(i), p = G.pr;
    S(.4, function (k) { p.un = E.out(k); }, function () { W.sfx('pop', .3); });
    S(.12, null, null);
    S(.3, function (k) { f.x = W.lerp(p.x + p.w / 2, f.home, E.out(k)); f.y = FLOOR - Math.sin(k * 3.14) * 16 - (1 - k) * 20; f.pose = POSE.jump; }, function () { p.hole = true; f.vis = true; W.burst(p.x + p.w / 2, p.y + 50, 22, { s0: 30, s1: 150, cols: ['#efdcae', '#d9c08a'], g: 240, l0: .4, l1: .9, sz: 2 }); W.shake(.3); });
    S(.1, null, function () { f.y = FLOOR; f.pose = POSE.ready; dust(f.x); dust(f.x + 6); G.you.pose = POSE.ready; });
  }
  function bossEnter() {
    var f, p;
    S(1.0, function (k) { G.dark = k; G.bars = E.out(k); G.flee = k * 200; W.shake(.12 * k); G.you.pose = POSE.ready; }, function () { W.sfx('thunder', .5); G.log.push('boss'); });
    S(.5, function (k) { p.un = E.in_(k); }, function () { f = spawn(2); p = G.pr; });
    S(0, null, function () { W.hitFlash(3, '#fff', true); W.stop(160); W.shake(1); W.burst(p.x + p.w / 2, p.y + p.h, 30, { s0: 30, s1: 160, a0: 3.3, arc: 2.8, col: '#d9c08a', g: 120, l0: .3, l1: .8, sz: 2 }); W.sfx('thunder', .5); });
    S(.8, function (k) { W.cam.z = W.lerp(1, 1.5, E.io(k)); W.cam.x = W.lerp(160, 252, E.io(k)); W.cam.y = W.lerp(90, 66, E.io(k)); G.eyes = k; }, null);
    S(0, null, function () { p.hole = true; f.vis = true; f.x = p.x + p.w / 2; f.y = FLOOR - 40; W.hitFlash(4, '#fff', true); W.stop(200); W.shake(1); W.burst(f.x, 70, 50, { s0: 40, s1: 220, cols: ['#efdcae', '#d9c08a', '#fff'], g: 260, l0: .5, l1: 1.2, sz: 2 }); W.sfx('thunder', .6); G.eyes = 0; });
    S(.35, function (k) { f.x = W.lerp(p.x + p.w / 2, f.home, E.out(k)); f.y = W.lerp(FLOOR - 40, FLOOR, E.in_(k)); f.pose = POSE.axeup; W.cam.z = W.lerp(1.5, 1, E.out(k)); W.cam.x = W.lerp(252, 160, E.out(k)); W.cam.y = W.lerp(66, 90, E.out(k)); }, null);
    S(0, null, function () { f.pose = POSE.arms; W.shake(1); W.stop(120); W.burst(f.x, FLOOR, 24, { s0: 40, s1: 180, a0: 3.4, arc: 2.6, cols: ['#d9c08a', '#8a5a34'], g: 200, sz: 2 }); G.title = { t: 0, a: 'CAPTAIN IRONAXE', b: 'BOSS  -  BOUNTY 12,000' }; W.sfx('pop', .7); });
    S(1.5, function (k) { G.title.t = k; }, null);
    S(0, null, function () { G.title = null; });
  }
  function bossAttack() {     /* a wind-up the player can read: the ring closes on the captain, tap as it lands on him */
    var f = G.foe, y = G.you;
    S(KNOB.bossWind, function (k, t) { f.pose = P.mix(POSE.arms, POSE.axeup, E.out(Math.min(1, k * 3))); G.counter.k = k; G.counter.t = t; W.shake(.05 + k * .1); if (W.frame % 4 === 0) W.burst(f.x - 20, FLOOR - 92, 2, { s0: 10, s1: 40, cols: ['#fff', '#ffc874'], g: -30, l0: .2, l1: .5 }); W.cam.z = 1 + .06 * k; if (G.auto === false && G.robot && !G.counter.tapped && t >= KNOB.bossWind - .03) tap(); }, function () { G.counter = { k: 0, t: 0, tapped: false, grade: null }; G.hint = 'TAP WHEN THE RING HITS YOU'; W.sfx('zap', .3); });
    S(0, null, function () {
      var c = G.counter, gr = c.grade; G.hint = null; G.grade = { t: 0, txt: gr ? gr + ' COUNTER!' : (G.auto ? 'AUTO: NO COUNTER' : 'TOO LATE'), ok: !!gr }; G.log.push('counter ' + (gr || 'none')); G.counter = null;
      f.x = y.home + 34; f.pose = POSE.axedown; W.hitFlash(3, '#fff', true); W.shake(1);
      if (gr) { W.stop(220); y.pose = POSE.strike; hitFx(y.x + 16, FLOOR - 34, true); hurt(f, gr === 'PERFECT' ? 900 : 450, '#ff9a2e', gr === 'PERFECT' ? 72 : 56); f.pose = POSE.hurt; if (gr === 'PERFECT') G.pips = 3; W.sfx('perfect', .6); }
      else { W.stop(160); y.pose = POSE.hurt; hurt(y, 520, '#fff', 60); hitFx(y.x, FLOOR - 24, true); W.burst(y.x, FLOOR, 20, { s0: 40, s1: 160, a0: 3.4, arc: 2.6, cols: ['#8a5a34', '#b88150'], g: 240, sz: 2 }); W.sfx('thunder', .5); }
    });
    S(.5, function (k) { var c = G.grade; c.t = k; if (c.ok) { f.x = W.lerp(f.x, f.home + 8, .2); } else { y.x = W.lerp(y.x, y.home - 26, .2); } W.cam.z = W.lerp(W.cam.z, 1, .2); }, null);
    S(.5, function (k) { G.grade.t = 1 + k; y.x = W.lerp(y.x, y.home, .25); f.x = W.lerp(f.x, f.home, .25); if (k >= 1) { y.pose = POSE.ready; f.pose = POSE.arms; G.grade = null; } }, null);
  }
  function gearDrop() {
    S(.5, function (k) { G.drop = { k: k, st: 0 }; }, function () { W.sfx('perfect', .5); });
    S(.9, function (k) { G.drop = { k: 1, st: 1, j: k }; }, null);
    S(0, null, function () { G.gear = 1; var y = G.you; y.def = P.defs.captain2; y.fl = .2; W.hitFlash(2, '#fff'); W.shake(.5); W.burst(y.x, FLOOR - 28, 40, { s0: 30, s1: 160, cols: ['#ff9a2e', '#ffe27a', '#e0563a'], g: -90, l0: .4, l1: 1, sz: 2 }); y.pose = POSE.cheer; G.drop = { k: 1, st: 2, j: 0 }; G.log.push('gear'); });
    S(1.0, function (k) { G.drop.j = k; }, null);
    S(0, null, function () { G.drop = null; G.you.pose = POSE.idle; });
  }
  function plan() {
    if (G.done) return;
    if (G.phase === 'intro') { G.phase = 'fight'; G.idx = 0; enter(0); return; }
    var f = G.foe, y = G.you;
    if (G.phase === 'fight') {
      if (!f) { if (G.idx === 1) { G.phase = 'gear'; gearDrop(); return; } G.idx++; enter(G.idx); return; }
      if (f.hp <= 0) { ko(); return; }
      var b = G.armed; if (!b && G.auto && G.pips >= 3) b = 3; if (b) { G.pips = 0; G.armed = 0; }
      var w = f.d.wins[f.n % f.d.wins.length]; f.n++; exchange(!!w, b); if (f.n >= 6) f.hp = Math.min(f.hp, 1); return;
    }
    if (G.phase === 'gear') { G.phase = 'boss'; bossEnter(); return; }
    if (G.phase === 'boss') { G.phase = 'boss1'; var b1 = G.armed || (G.auto && G.pips >= 3 ? 3 : 0); if (b1) { G.pips = 0; G.armed = 0; } exchange(true, b1); return; }
    if (G.phase === 'boss1') { G.phase = 'boss2'; bossAttack(); return; }
    if (G.phase === 'boss2') { G.phase = 'boss3'; var b2 = G.armed || (G.pips >= 3 ? 3 : 0); G.pips = 0; G.armed = 0; exchange(true, b2 || 1); return; }
    if (G.phase === 'boss3') { G.phase = 'end'; S(.6, null, null); S(0, null, function () { G.done = true; G.endT = 0; }); return; }
  }
  function tap() {
    G.taps++;
    if (G.done) { if (G.endT > .4) reset(); return; }
    if (G.counter && !G.counter.tapped) { var c = G.counter, d = Math.abs(KNOB.bossWind - c.t); c.tapped = true; c.grade = d <= KNOB.perfect ? 'PERFECT' : d <= KNOB.good ? 'GOOD' : null; c.early = !c.grade; if (!c.grade) W.num('TOO EARLY', G.you.x, FLOOR - 70, { size: 40, col: '#fff' }); return; }
    if (G.pips > 0 && !G.armed && G.foe && !G.counter) { G.armed = G.pips; W.sfx('zap', .3); W.burst(G.you.x, FLOOR - 26, 14, { s0: 20, s1: 90, cols: ['#ffc874', '#fff'], g: -40 }); }
  }
  function update(dt) {
    var s = Q[0], guard = 0;
    while (!s && guard++ < 3) { plan(); s = Q[0]; if (G.done) break; }
    if (s) { if (!s.b) { s.b = true; if (s.start) s.start(); } s.t += dt; var k = s.dur ? Math.min(1, s.t / s.dur) : 1; if (s.fn) s.fn(k, s.t); if (s.t >= s.dur) Q.shift(); }
    [G.you, G.foe].forEach(function (a) { if (!a) return; if (a.fl > 0) a.fl -= dt; if (a.hpShown === undefined) { a.hpShown = a.hp; a.hpLag = a.hp; } a.hpShown = a.hp; a.hpLag = Math.max(a.hp, a.hpLag - a.max * dt * .5); });
    if (G.ring) { G.ringT += dt; if (G.ringT > .22) G.ring = null; } if (G.pipPop > 0) G.pipPop -= dt;
    if (G.done) { G.endT += dt; if (G.endT > 6) reset(); }
  }
  function render(g) {
    var t = W.t, y = G.you, f = G.foe;
    SC.harbour(g, t, { dark: G.dark > .5, flee: G.flee });
    pole(g, 44); if (G.pr && !G.pr.boss) pole(g, 272); if (G.pr && G.pr.boss) { pole(g, 222); pole(g, 284); }
    poster(g, G.pl, y, true); poster(g, G.pr, f, false);
    if (G.eyes > 0 && G.pr) { var ex = G.pr.x + G.pr.w / 2, ey = G.pr.y + 44; if (Math.floor(G.eyes * 14) % 2) { W.rect(g, ex + 1, ey, 3, 2, '#fff'); W.rect(g, ex + 9, ey, 3, 2, '#fff'); } }
    /* shadows */
    [y, f].forEach(function (a) { if (a && a.vis) { var w = a.def.big ? 22 : 12; W.rect(g, a.x - w, FLOOR + 1, w * 2, 2, '#6b4426'); W.rect(g, a.x - w + 3, FLOOR + 3, w * 2 - 6, 1, '#6b4426'); } });
    if (G.counter) {    /* the read: a ring closing on the captain, the landing line on the planks */
      var c = G.counter, r = 8 + (1 - c.k) * 60; W.rect(g, y.x - 20, FLOOR + 5, 40, 2, '#fff'); W.ring(g, y.x, FLOOR - 26, 9, 2, '#22202e'); W.ring(g, y.x, FLOOR - 26, 8, 1, '#fff'); W.ring(g, y.x, FLOOR - 26, r, 2, c.tapped ? '#6b4a2c' : '#fff');
    }
    if (f && f.vis) P.fig(g, f.def, f.pose, f.x, f.y, { flip: true, sc: 2, q: f.q, white: f.fl > 0 ? '#fff' : null, bob: f.pose === POSE.idle || f.pose === POSE.arms ? Math.floor(t * 2.5) % 2 : 0 });
    if (y.vis) P.fig(g, y.def, y.pose, y.x, y.y, { sc: 2, white: y.fl > 0 ? '#fff' : null, bob: y.pose === POSE.idle || y.pose === POSE.ready ? Math.floor(t * 3) % 2 : 0 });
    if (G.armed) { for (var i = 0; i < 3; i++) { var a = t * 5 + i * 2.1; W.rect(g, y.x + Math.cos(a) * 16 - 1, FLOOR - 26 + Math.sin(a) * 22, 2, 2, i % 2 ? '#ffc874' : '#fff'); } }
    if (G.beam) {       /* the power crash: two bars shove each other, the seam shows who is winning */
      var b = G.beam, bx = clashX() - 44, bw = 92, by = FLOOR - 70, m = Math.round(bw * W.clamp(b.m, .04, .96));
      W.rect(g, bx - 2, by - 2, bw + 4, 11, '#14101f'); W.rect(g, bx, by, m, 7, '#ff9a2e'); W.rect(g, bx, by, m, 2, '#ffe27a'); W.rect(g, bx + m, by, bw - m, 7, '#3c5aa0'); W.rect(g, bx + m, by, bw - m, 2, '#7f9ce0'); W.rect(g, bx + m - 2, by - 4, 4, 15, '#fff');
      W.txt(fmt(b.a), bx - 4, by + 3, 40, '#ffc874', { world: true, align: 'right' }); W.txt(fmt(b.b), bx + bw + 4, by + 3, 40, '#b8c8f4', { world: true, align: 'left' });
    }
    if (G.ring) { var rr = G.ring, kk = G.ringT / .22; W.ring(g, rr.x, rr.y, (rr.big ? 46 : 26) * E.out(kk) + 4, kk < .5 ? 3 : 1, '#fff'); if (kk < .35) { W.disc(g, rr.x, rr.y, rr.big ? 16 : 9, '#fff'); for (var j = 0; j < 8; j++) { var an = j * .785 + .3; W.pline(g, rr.x + Math.cos(an) * 10, rr.y + Math.sin(an) * 10, rr.x + Math.cos(an) * (rr.big ? 48 : 28), rr.y + Math.sin(an) * (rr.big ? 48 : 28), 2, '#fff'); } } }
    W.parts_draw(g);
    if (G.fly) { var fl = G.fly, kx = E.io(W.seg(fl.t, .15, .8)); for (i = 0; i < 9; i++) { var kk2 = W.clamp(kx * 1.4 - i * .05, 0, 1); if (kk2 <= 0 || kk2 >= 1) continue; var px = W.lerp(fl.x + (i % 3 - 1) * 10, G.pl.x + G.pl.w / 2, kk2), py = W.lerp(fl.y + (i % 2) * 12, G.pl.y + G.pl.h - 19, kk2) - Math.sin(kk2 * 3.14) * (30 + i * 4); W.rect(g, px - 2, py - 2, 5, 5, '#6b4a2c'); W.rect(g, px - 1, py - 1, 3, 3, '#ffc874'); W.rect(g, px - 1, py - 1, 1, 1, '#fff'); } }
    if (G.stamp) { var st = G.stamp, sk = W.clamp(st.t * 6, 0, 1); W.txt(st.txt, st.x, st.y - st.t * st.t * 40, 64, '#a8341f', { world: true, scale: 3 - 2 * E.out(sk), alpha: st.t > .7 ? 1 - (st.t - .7) / .3 : 1, edgeCol: '#fff3cf' }); }
    if (G.cut) {        /* the cut-in: a black band, speed lines, the captain's face huge */
      var ck = G.cut.k, hh = Math.round(E.out(W.clamp(ck * 5, 0, 1)) * 32), cyy = 78; W.rect(g, 0, cyy - hh, 320, hh * 2, '#14101f'); W.rect(g, 0, cyy - hh, 320, 2, '#ff9a2e'); W.rect(g, 0, cyy + hh - 2, 320, 2, '#ff9a2e');
      if (hh > 20) { for (i = 0; i < 16; i++) { var lx = ((i * 73 - t * 900) % 360 + 360) % 360 - 20; W.rect(g, lx, cyy - 28 + (i * 11) % 56, 22 + i % 5 * 6, 1, i % 3 ? '#3a3050' : '#ff9a2e'); } g.save(); g.beginPath(); g.rect(0, cyy - hh + 2, 320, hh * 2 - 4); g.clip(); W.draw(g, y.def.head, W.lerp(-80, 34, E.out(W.clamp(ck * 3, 0, 1))) + ck * 10, cyy - 30, false, 7); g.restore(); W.txt(G.cut.txt, W.lerp(400, 214, E.out(W.clamp(ck * 3, 0, 1))), cyy + 1, 76, '#fff', { world: true, edgeCol: '#a8341f' }); }
    }
    if (G.bars > 0) { var bh = Math.round(G.bars * 12); W.rect(g, 0, 0, 320, bh, '#0b0a14'); W.rect(g, 0, 180 - bh, 320, bh, '#0b0a14'); }
    if (G.drop) {       /* a fruit falls out of the last poster: the look and the burst change at once */
      var d = G.drop, dx = 160, dy = d.st === 0 ? W.lerp(-20, 74, E.back(d.k)) : d.st === 1 ? 74 + Math.round(Math.sin(d.j * 12) * 2) : W.lerp(74, FLOOR - 40, 0);
      if (d.st < 2) { for (i = 0; i < 8; i++) { var ra = i * .785 + t * 1.5; W.pline(g, dx + Math.cos(ra) * 14, dy + Math.sin(ra) * 14, dx + Math.cos(ra) * 30, dy + Math.sin(ra) * 30, 2, '#fff3cf'); } W.disc(g, dx, dy, 10, '#14101f'); W.disc(g, dx, dy, 9, '#ff9a2e'); W.disc(g, dx - 2, dy - 2, 5, '#ffc874'); W.rect(g, dx - 4, dy - 4, 2, 2, '#fff'); W.rect(g, dx - 1, dy - 14, 2, 5, '#3c6b4a'); W.rect(g, dx + 1, dy - 14, 5, 2, '#2e8b57'); for (i = 0; i < 4; i++) W.rect(g, dx - 6 + i * 4, dy + 2 + (i % 2) * 2, 2, 2, '#e0563a'); W.txt('FRUIT DROP!', dx, dy - 26, 44, '#fff', { world: true }); W.txt('FLAME FRUIT', dx, dy + 24, 36, '#ffc874', { world: true }); }
      else W.txt('NEW LOOK  +  NEW BURST', 160, 60, 48, '#fff', { world: true, scale: 1 + .3 * (1 - E.out(W.clamp(d.j * 4, 0, 1))) });
    }
  }
  function ui(x) {
    /* chrome: one label, one toggle, one button (measured in NOTES) */
    W.txt('EAST BLUE DAWN  ' + (G.phase.indexOf('boss') === 0 || G.phase === 'end' ? '1-6 BOSS' : (G.idx < 1 ? '1-1   BOSS IN 2' : '1-2   BOSS IN 1')), 6, 5 + G.bars * 0, 28, '#fff', { align: 'left' });
    W.panel(x, 1100, 12, 164, 48, G.auto ? '#3c6b4a' : '#3a2a22', '#14101f', G.auto ? '#5fae7c' : '#6b4a2c'); W.txt(G.auto ? 'AUTO: ON' : 'AUTO: OFF', 295.5, 9.5, 30, '#fff', { edge: 2 });
    W.btn('auto', 1100, 12, 164, 48, function () { G.auto = !G.auto; });
    var can = G.pips > 0 && !G.armed && G.foe, cw = !!G.counter, bx = 480, by = 628, bw = 320, bh = 80, pop = G.pipPop > 0 ? 4 : 0;
    W.panel(x, bx - pop, by - pop, bw + pop * 2, bh + pop * 2, cw ? '#fff3cf' : G.armed ? '#ff9a2e' : can ? '#a8341f' : '#3a2a22', '#14101f', cw ? '#fff' : G.armed ? '#ffe27a' : can ? '#e0563a' : '#6b4a2c');
    W.txt(cw ? 'COUNTER!' : G.armed ? 'BURST x' + G.armed + ' READY' : 'BURST', 160, 163, cw ? 44 : 36, cw ? '#14101f' : '#fff', { edge: cw ? 0 : 3 });
    if (!cw && !G.armed) for (var i = 0; i < 3; i++) { x.fillStyle = '#14101f'; x.fillRect(bx + 104 + i * 40, by + 52, 32, 16); x.fillStyle = i < G.pips ? '#ffc874' : '#5a3b22'; x.fillRect(bx + 108 + i * 40, by + 56, 24, 8); }
    W.btn('burst', bx, by, bw, bh, tap);
    if (G.hint) W.txt(G.hint, 160, 149, 32, '#fff', {});
    if (G.grade) { var gk = G.grade.t; W.txt(G.grade.txt, 160, 50, 72, G.grade.ok ? '#fff' : '#c9c6bd', { scale: 1 + .8 * (1 - E.out(W.clamp(gk * 5, 0, 1))), alpha: gk > 1.6 ? (2 - gk) / .4 : 1, edgeCol: G.grade.ok ? '#a8341f' : '#14101f' }); }
    if (G.title) { var tk = G.title.t, sc = 1 + 1.5 * (1 - E.out(W.clamp(tk * 7, 0, 1))), al = tk > .85 ? (1 - tk) / .15 : 1; x.fillStyle = '#0b0a14'; x.globalAlpha = .8 * al; x.fillRect(0, 252, 1280, 216); x.globalAlpha = 1; x.fillStyle = '#a8341f'; x.globalAlpha = al; x.fillRect(0, 252, 1280, 8); x.fillRect(0, 460, 1280, 8); x.globalAlpha = 1; W.txt(G.title.a, 160, 83, 120, '#fff', { scale: sc, alpha: al, edgeCol: '#a8341f' }); W.txt(G.title.b, 160, 105, 40, '#ffc874', { alpha: al * W.clamp(tk * 6 - 1, 0, 1) }); }
    if (G.done) { x.fillStyle = '#0b0a14'; x.globalAlpha = W.clamp(G.endT * 2, 0, .72); x.fillRect(0, 0, 1280, 720); x.globalAlpha = 1; W.txt('TO BE CONTINUED', 160, 76, 96, '#fff', { edgeCol: '#a8341f' }); W.txt('end of the 30 second slice  -  tap to play again', 160, 104, 32, '#ffc874', {}); W.btn('again', 0, 0, 1280, 720, tap); }
  }
  W.onKey = tap;
  document.fonts && document.fonts.load("40px 'Jersey 25'");
  reset();
  W.init(document.getElementById('stage'), { update: update, render: render, ui: ui, tap: function () { } });
  window.PAGE_FIGHT_WILD_A = { test: { G: function () { return G; }, tap: tap, reset: reset, step: W.step, knob: KNOB, errors: W.errors, robot: function (v) { G.robot = v; } } };
})();
