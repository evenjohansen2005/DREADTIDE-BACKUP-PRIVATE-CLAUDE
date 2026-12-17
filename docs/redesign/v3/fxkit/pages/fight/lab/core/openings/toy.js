/* THE KILL IS THE CAST, staging "THE SHIP SAILS THROUGH THEM" (brief 029, toy-maker, 2026-12-14).
   The ship always sails right; enemy boats and sea beasts come at it; the hero on the bow cuts each down as we pass. Every wreck pops coins, and about
   every 8-12 s a drop: the rarity colour in the water first, then a gull or the net hauls it aboard, it opens, then a second luck. 0:40 a chest ROLL
   (a new fruit skill, used at once), 1:00 the sea boss at his island (strength shown before), 1:20 the SEA KING raid (five server ships alongside).
   A 422 x 195 world, whole art pixels, shown at the largest whole scale that fits (phone 844 x 390 = 2x).
   Game time G (hit-stops and the mythical stop freeze it) and real time T (macro beats, reveals, UI). Macro clock M = seconds since the cycle began.
   Fight clips (swing, fruit, style, sword, ultimate) are copied from ../../seatoy/toy.js and re-staged. */
(function () {
  'use strict';
  var A = window.SAIL_ART, W = A.W, H = A.H, HZ = A.HZ, GY = A.GY, WL = A.WL;
  var rng = A.rng, clamp = A.clamp, eo = A.eo, ei = A.ei, lerp = A.lerp, R = A.R, dith = A.dith, px = A.px, dpx = A.dpx, disc = A.disc, pline = A.pline, ring = A.ring, COL = A.COL, RAR = A.RAR;
  var HX = 176, FX = 236, FGY = GY + 3, RAILB = A.RAILB, DECK0 = A.DECK0, RY = A.RY, RX0 = 300, RGAP = 38, EX0 = 266, BX = 276, KX = 330, RP = { x: 262, y: 50 }, SHIP_X = -46, SHIP_Y = -16;
  var P, hero, FOES = {}, SPR = {}, BOSSH = null, KINGH = null, ALLY = [];
  var disp, D, wc, X, lo, L, K = 2;
  var TRAIL = '#5FD4FF';

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    feel: { hp: 2, period: 270, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.75, ss: 0.6, sh: 0.8, lightsBetween: 2 },
    approach: 300, gap: 76, queue: 3, leapMs: 380,  // boarders walk the enemy rail at this speed (px/s); the leap onto our deck takes leapMs
    sail: 64,                                       // sailing speed (scroll px per game second, mid water)
    order: ['style', 'weapon', 'fruit', 'ult'],
    cd: { style: 4200, weapon: 6200, fruit: 8000, ult: 21000 }, cd0: { style: 2600, weapon: 5200, fruit: 9500, ult: 13500 },
    coinsPerKill: 3, variantEvery: 12, variantPay: 5,
    // brief 035: an opening (0-20 s real) then the SAME normal fight (20-40 s and on). bossAt only grows the island on the horizon now.
    fightAt: 20, bossAt: 60, darkAt: 1e9, raidAt: 1e9, variantAt: 30.5,
    drops: [[27, 2, null, 'blade'], [35, 3, null, 'relic'], [47, 1, null, 'gem'], [59, 2, null, 'blade'], [71, 3, null, 'relic'], [83, 2, null, 'gem']],   // [when, rarity, (no second luck), item]
    grace: 1200,                                    // a ready skill waits this long (game ms) for a tap before the auto-player takes it
    askGrace: 1800,                                 // an opening's tap prompt waits this long (real ms), then the toy answers itself (no fail states)
    bossDrop: [4, 'giant', 'blade'], raidDrop: [3, 'shiny', 'relic'],
    bossHp: 11500, ultSave: 1500, kingHp: 40000, chainNeed: 5, chainWindow: 1900, chainLock: 2300, chainDmg: 12000,
    allyTap: [1100, 2100],
    // reveal timings (ms real) by rarity index 0..5
    rv: { land: 260, cue: [0, 160, 340, 620, 900, 1200], haul: [0, 620, 620, 760, 820, 800], open: [0, 520, 700, 900, 1150, 1500], tell: 440, luck: 760, none: 260, fly: 460 },
    volume: 0.35, kingY: 14, kingDX: 50
  };
  var SKILL = { fruit: { shout: 'FLAME FIST!', col: COL.orange }, storm: { shout: 'STORM CALL!', col: '#7CC0FF' }, style: { shout: 'GALE RUSH!', col: COL.cyan }, weapon: { shout: 'TIDE CUT!', col: COL.cyanL }, ult: { shout: 'TIDE BREAKER!', col: COL.gold } };
  var VLOOK = { tint: '#7A30D8', a: 0.6, out: '#E0C8FF', ring: '#B06CFF', ring2: '#E0C8FF' };   // VIOLET = an enemy variant (COMMON 17)
  var SEAFOES = [['recruit', 'cadet', 'fencer', 'seasnake'], ['raider', 'ronin', 'oni', 'eel'], ['gladiator', 'windup', 'colossus', 'seaking']];
  var BOOKROW = 6;

  /* ============================================================ sprites (from seatoy: PEOPLE.draw into a cached canvas, feet at (100, 130)) */
  function halve(src) {
    var w = src.width / 2, h = src.height / 2, si = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, sw = src.width;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var cnt = 0, dark = -1, best = -1, bestN = 0, cols = [], o;
      for (var k = 0; k < 4; k++) { o = ((2 * y + (k >> 1)) * sw + 2 * x + (k & 1)) * 4; if (si[o + 3] > 100) { cnt++; cols.push(o); if (si[o] + si[o + 1] + si[o + 2] < 140) dark = o; } }
      if (cnt < 2) continue;
      if (dark >= 0) best = dark; else { for (var i = 0; i < cols.length; i++) { var n = 0; for (var j = 0; j < cols.length; j++) if (si[cols[i]] === si[cols[j]] && si[cols[i] + 1] === si[cols[j] + 1] && si[cols[i] + 2] === si[cols[j] + 2]) n++; if (n > bestN) { bestN = n; best = cols[i]; } } }
      var q = (y * w + x) * 4; d[q] = si[best]; d[q + 1] = si[best + 1]; d[q + 2] = si[best + 2]; d[q + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  function spr(h, anim, tick, flip, trail, mode) {
    var key = h.id + (h.half ? 'H' : '') + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    var CW = h.full ? 420 : 200, CH = h.full ? 330 : 150, OX = h.full ? 210 : 100, OY = h.full ? 300 : 130;
    var c = document.createElement('canvas'); c.width = CW; c.height = CH; c.ox = OX; c.oy = OY; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (!mode) {
      if (h.half) { var big = document.createElement('canvas'); big.width = 400; big.height = 300; var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; P.draw(bg, h, 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip }); g.drawImage(halve(big), 0, 0); }
      else P.draw(g, h, OX, OY, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined });
    } else {
      g.drawImage(spr(h, anim, tick, flip, trail, ''), 0, 0);
      var m = mode.split(':');
      if (m[0] === 'fill' || m[0] === 'ghost') { g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, CW, CH); }
      if (m[0] === 'tint') { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = +m[2]; g.fillStyle = m[1]; g.fillRect(0, 0, CW, CH); }
      if (m[0] === 'ghost') { var lv = +m[2], im = g.getImageData(0, 0, CW, CH), d = im.data; for (var y = 0; y < CH; y++) for (var x = 0; x < CW; x++) if (!dith(lv, x, y)) d[(y * CW + x) * 4 + 3] = 0; g.putImageData(im, 0, 0); }
      if (m[0] === 'tint') { var im2 = g.getImageData(0, 0, CW, CH), d2 = im2.data; for (var i = 3; i < d2.length; i += 4) d2[i] = d2[i] > 60 ? 255 : 0; g.putImageData(im2, 0, 0); }
    }
    SPR[key] = c; return c;
  }
  function fig(c, h, o) {
    var x = R(o.x), y = R(o.y === undefined ? GY : o.y), sx = o.sx || 1, sy = o.sy || 1, img;
    if (o.outline) { img = spr(h, o.anim, o.tick, o.flip, o.trail, 'fill:' + o.outline); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { draw1(c, img, x + d[0], y + d[1], sx, sy, o.rot); }); }
    img = spr(h, o.anim, o.tick, o.flip, o.trail, o.mode || '');
    draw1(c, img, x, y, sx, sy, o.rot);
  }
  function draw1(c, img, x, y, sx, sy, rot) {
    var ox = img.ox || 100, oy = img.oy || 130;
    if (sx === 1 && sy === 1 && !rot) { c.drawImage(img, x - ox, y - oy); return; }
    c.save();
    if (rot) { c.translate(x, y - 28); c.rotate(rot); c.scale(sx, sy); c.drawImage(img, -ox, -oy + 28); }
    else { c.translate(x, y); c.scale(sx, sy); c.drawImage(img, -ox, -oy); }
    c.restore();
  }

  var SMC = {};
  function small(c, h, x, y, tick) { var key = h.id + (h.rc && h.rc.hairColor || '') + '|' + tick + '|' + (h.seedk || ''), s = SMC[key]; if (!s) { s = document.createElement('canvas'); s.width = 60; s.height = 50; var g = s.getContext('2d'); g.imageSmoothingEnabled = false; P.draw(g, h, 30, 46, { size: 'small', anim: 'idle', tick: tick }); SMC[key] = s; } c.drawImage(s, R(x) - 30, R(y) - 46); }

  /* ============================================================ state */
  function freshState() { return {
    G: 0, T: 0, speed: 1, paused: false, last: 0, cycleT0: 0, cycle: 0, sea: 0,
    stops: [], freeze: null, events: [], shakes: [], flashes: [], fx: [], nums: [], coins: [], foes: [], act: null,
    mode: 'farm', kills: 0, coinTotal: 0, bump: -9999, deny: {}, press: {}, pop: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: null, weapon: 0,
    string: 0, spawnN: 0, book: {}, bookBump: -9999, bookFly: [], fruitKind: 'fruit',
    boss: null, bossT0: 0, bossDealt: 0, finisher: false, finisherFired: false, winT: -1,
    scroll: 0, sailK: 1, bob: 0, shout: null, log: [], texts: [], killTimes: [], drops: [], rv: null, rvq: [], dropIdx: 0, dropDue: null,
    roll: null, rollDone: false, panel: null, raid: null, hold: false, ink: false, chestNext: false, mythDone: false, stagePop: -9999, flagsPassed: 0, frames: 0, fpsLog: []
  ,
    dmgScale: 1, skOn: {}, hud: { counter: true }, lay: { sky: -1e9, sea: -1e9, deck: -1e9, enemy: -1e9, boss: -1e9, sail: -1e9 }, enemyIn: -1e9, fired: {}, deckFoes: [], opN: 1, fightOn: false,
    anchor: false, spawnOk: false, leapOk: false, ask: null, joke: 0, ramp: null, aura: null, drain: null, rewardDone: false, askedOnce: false
  }; }
  var S = freshState();
  var RNG = rng(77);
  function F() { return KN.feel; }
  function M() { return (S.T - S.cycleT0) / 1000; }
  function note(kind, n) { S.log.push({ T: Math.round(S.T), M: +M().toFixed(2), kind: kind, n: n }); if (S.log.length > 6000) S.log.splice(0, 1000); }
  function addStop(g, d, kind) { if (g < S.G) return; for (var i = 0; i < S.stops.length; i++) if (S.stops[i].s === g) { S.stops[i].d = Math.max(S.stops[i].d, d); if (kind) S.stops[i].kind = kind; return; } S.stops.push({ s: g, d: d, kind: kind || 'hit' }); S.stops.sort(function (a, b) { return a.s - b.s; }); }
  function ev(g, fn) { S.events.push({ g: g, fn: fn }); S.events.sort(function (a, b) { return a.g - b.g; }); }
  function shake(amp, dur, dir) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || (amp * 50 + 60), dir: dir || 'x' }); }

  /* ============================================================ sound: existing fishing files only, at or under their own level */
  var SND = {}, sndOn = false, sndLast = {};
  function snd(n, v, rate) { if (!sndOn || !SND[n]) return; var now = performance.now(); if (sndLast[n] && now - sndLast[n] < 55) return; sndLast[n] = now; try { var a = SND[n].cloneNode(); a.volume = clamp((v || 0.5) * KN.volume, 0, 0.5); a.playbackRate = rate || 1; a.play().catch(function () {}); } catch (e) { } }
  function loadSnd() { ['hit', 'coins', 'ding', 'reveal_low', 'reveal_rare', 'reveal_epic', 'reveal_legend', 'reveal_mythic', 'fanfare', 'glory', 'ring_lock', 'unlock', 'splash', 'stash', 'zap', 'thunder', 'pop', 'perfect', 'heartbeat', 'ui_tap', 'plop'].forEach(function (k) { var a = new Audio('../../../../../sea/out/sfx/' + k + '.webm'); a.preload = 'auto'; SND[k] = a; }); }
  var RSND = ['reveal_low', 'reveal_low', 'reveal_rare', 'reveal_epic', 'reveal_legend', 'reveal_mythic'];

  /* ============================================================ foes: boats glide in and wait in a queue; the front one is met at FX */
  function Foe(h, kind) { this.h = h; this.kind = kind; this.x = W + 40 + (kind === 'serp' ? 10 : 0); this.hits = []; this.death = null; this.scorch = null; this.lift = null; this.hx = -6; this.hy = 30; this.hpLeft = 2; this.vari = null; this.squash = null; this.seed = Math.floor(RNG() * 1000); this.arrG = null; }
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90); } return o; };
  Foe.prototype.baseY = function (g) { if (this.deck) return this.by; if (this.big) return this.by !== undefined ? this.by : FGY; return this.leap ? FGY : RY; };   // brief 035: on the enemy rail until it leaps onto our deck
  Foe.prototype.posAt = function (g) {
    var x = this.x, y = this.baseY(g), rot = 0;
    if (this.leap) { var q = clamp((g - this.leap.g0) / this.leap.ms, 0, 1); x = lerp(this.leap.x0, this.leap.x1, q); y = lerp(this.leap.y0, this.leap.y1, q) - Math.sin(Math.PI * q) * this.leap.h; }
    x += this.big ? Math.min(6, this.kbAt(g)) : this.kbAt(g);
    if (this.lift) y += this.lift(g);
    if (this.death && g >= this.death.g && !this.big) { var s = (g - this.death.g) / 1000, d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; rot = d.spin * s; }
    return { x: x, y: y, rot: rot };
  };
  Foe.prototype.arrive = function () { if (this.big) return this.arrG || S.G; if (this.arrG !== null) return this.arrG; return Infinity; };   // only a boarder that has leapt can be cut
  Foe.prototype.tx = function () { return (this.big ? this.x : FX) + (this.big ? this.hx : 0); };
  Foe.prototype.gone = function (g) { if (this.fled && this.x > W + 60) return true; if (this.big) return this.death && g - this.death.g > 2800; if (!this.death || g < this.death.g) return false; return g - this.death.g > 1600; };

  function hit(f, g, o) {
    o = o || {}; var p = f.posAt(g), cx = p.x + f.hx + (o.sx || 0), cy = p.y - f.hy + (o.sy || 0), v = F(), shown = o.dmg ? (o.dmg >= 9999 ? o.dmg : Math.max(1, R(o.dmg * dmgMul()))) : 0;
    if (!f.big) cx = p.x + f.hx + (o.sx || 0);
    var rec = { g: g, kb: o.kb === undefined ? 4 : o.kb, T: null }; f.hits.push(rec);
    if (o.stop) addStop(g, Math.round(o.stop * (o.noScale ? 1 : v.ss)), o.kind);
    ev(g, function () {
      rec.T = S.T;
      if (o.shake) shake(Math.max(1, R(o.shake * v.sh)), o.shakeDur, o.dir);
      if (f.big && shown) bigDamage(f, shown);
      snd('hit', o.dmg >= 150 ? 0.7 : 0.35, 0.9 + Math.min(0.5, S.string % 8 * 0.06));
      if (o.onHit) o.onHit();
    });
    if (o.star !== 0) S.fx.push({ type: 'star', g0: g, x: cx, y: cy, L: o.star || 9, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) S.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg && (o.size || 1) >= 2) { var ns = o.size, top = p.y - (f.big ? 100 : 64); S.nums.push({ g0: g, x: cx + 8 + (o.num ? o.num[0] : 0), y: Math.max(34 + ns * 2.5, top - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(shown), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 800 : 520) }); }
    if (o.kill && !f.big) { f.death = { g: g, vx: o.launch ? o.launch[0] : 260, vy: o.launch ? o.launch[1] : -260, spin: o.launch ? o.launch[2] : 9 }; }
    return { x: cx, y: cy };
  }
  function kill(f, g, o) {
    o.kill = 1; f.doomed = true; f.hpLeft = 0;
    if (f.big) { o.stop = Math.max(o.stop || 0, 260); o.noScale = 1; f.death = { g: g, vx: 0, vy: 0, spin: 0 }; ev(g, function () { bigKilled(f); }); }
    var at = hit(f, g, o);
    if (!f.big) ev(g, function () { onKill(f, at); });
    if (f.vari && !f.big) {
      addStop(g, 120, 'hit');
      S.fx.push({ type: 'ring', g0: g, x: at.x, y: at.y, r0: 6, r1: 48, th: 4, col: VLOOK.ring, col2: VLOOK.ring2, life: 380 });
      S.fx.push({ type: 'parts', g0: g, x: at.x, y: at.y, n: 24, seed: g + 9, spd: [120, 320], ang: [-3.1, 0.1], grav: 420, life: 600, cols: [VLOOK.ring, VLOOK.ring2, COL.pale], streak: 0.03, size: 2 });
      ev(g, function () { shake(4, 260, 'xy'); });
    }
    return at;
  }

  /* ============================================================ effects in game time (from seatoy) + bolt, crescent */
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }
  function drawFx(c, f, g) {
    var a = g - f.g0, u, lv, i, r2;
    if (a < 0 || a > (f.life || 300)) return;
    u = a / (f.life || 300);
    switch (f.type) {
      case 'arc': {
        var rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (f.life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
        for (i = 0; i <= N; i++) { var q = i / N; if (q > rev) break; var ang = f.a0 + (f.a1 - f.a0) * q, th = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, q / rev)) * thin)), co = Math.cos(ang), si = Math.sin(ang);
          for (var dd = 0; dd < th; dd++) { c.fillStyle = dd === 0 ? (f.edge || COL.cyanL) : dd >= th - 1 && th > 2 ? (f.deep || COL.cyanD) : (f.col || COL.cyan); if (thin < 0.4 && !dith(0.5, R(f.x + co * (f.r - dd)), R(f.y + si * (f.r - dd)))) continue; px(c, f.x + co * (f.r - dd), f.y + si * (f.r - dd) * (f.sq || 1)); } }
        break; }
      case 'line': {
        var len = a < 40 ? eo(a / 40) : 1, w = a < 40 ? 1 : a < 110 ? (f.w || 3) : a < 170 ? 2 : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len;
        lv = a > 170 ? 0.5 : 1;
        c.fillStyle = f.deep || COL.cyanD; pline(c, mx - hx + 1, my - hy + 1, mx + hx + 1, my + hy + 1, w, lv);
        c.fillStyle = f.col || COL.cyanL; pline(c, mx - hx, my - hy, mx + hx, my + hy, w, lv);
        break; }
      case 'star': {
        var sc = a < 33 ? 1.25 : a < 70 ? 1 : 1 - (a - 70) / (f.life - 70), Lg = f.L * sc, Ws = Math.max(1, R(f.L / 4 * sc));
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg, Ws, f.col, a); });
        [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg * 0.5, Math.max(1, Ws - 1), f.col, a); });
        c.fillStyle = a < 33 ? COL.pale : f.col; disc(c, f.x, f.y, Math.max(1, Ws), 1);
        break; }
      case 'ring': {
        r2 = lerp(f.r0, f.r1, eo(u)); var th2 = Math.max(1, R((f.th || 3) * (1 - u))); c.fillStyle = f.col; ring(c, f.x, f.y, r2, th2, f.sq || 1, u > 0.7 ? 0.5 : 1);
        if (f.col2 && r2 > 3) { c.fillStyle = f.col2; ring(c, f.x, f.y, r2 - th2, 1, f.sq || 1, u > 0.6 ? 0.5 : 1); }
        break; }
      case 'parts': case 'debris': {
        var rr = rng(f.seed); lv = u > 0.75 ? 0.5 : 1;
        for (i = 0; i < f.n; i++) {
          var an = lerp(f.ang[0], f.ang[1], rr()), sp = lerp(f.spd[0], f.spd[1], rr()), col = f.cols[Math.floor(rr() * f.cols.length)], sz = f.size + (rr() < 0.3 ? 1 : 0), s = a / 1000, vx = Math.cos(an) * sp, vy = Math.sin(an) * sp;
          var x = f.x + vx * s, y = f.y + vy * s + 0.5 * f.grav * s * s;
          if (f.type === 'debris' && y > FGY + 8) { y = FGY + 8 + (y - FGY - 8) * 0.1; }
          c.fillStyle = col;
          if (f.streak && a < 140) { var vy2 = vy + f.grav * s; pline(c, x, y, x - vx * f.streak, y - vy2 * f.streak, sz, lv); }
          else dpx(c, x, y, lv, sz);
        }
        break; }
      case 'dust': {
        var rd = rng(f.seed);
        for (i = 0; i < f.n; i++) { var dx = (rd() - 0.3) * 10 * f.dir, rise = rd() * 5, r0 = 1 + rd() * 2, sp2 = 14 + rd() * 26;
          c.fillStyle = i % 3 ? COL.dust : COL.dustD; disc(c, f.x + dx + f.dir * sp2 * eo(u) * 1.2, f.y - 2 - rise * u - 3 * eo(u), r0 + 3 * eo(u), u < 0.45 ? 1 : u < 0.7 ? 0.75 : 0.5); }
        break; }
      case 'splash': {
        var rs0 = rng(f.seed); for (i = 0; i < f.n; i++) { var ang2 = -Math.PI / 2 + (rs0() - 0.5) * 1.6, sp3 = f.sp * (0.5 + rs0()), s2 = a / 1000, x2 = f.x + Math.cos(ang2) * sp3 * s2, y2 = f.y + Math.sin(ang2) * sp3 * s2 + 0.5 * 900 * s2 * s2; if (y2 > f.y + 2) continue; c.fillStyle = i % 3 ? COL.foam : '#8CC8F0'; dpx(c, x2, y2, u > 0.7 ? 0.5 : 1, 2); }
        c.fillStyle = COL.foam; ring(c, f.x, f.y, 3 + u * f.r, 1, 0.3, u > 0.6 ? 0.5 : 1); break; }
      case 'gather': {
        var rg = rng(f.seed), ca = f.cols || [COL.pale, COL.fire, COL.orange];
        for (i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an2 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue;
          var d2 = rad * (1 - ei(q2)), gx = f.x + Math.cos(an2) * d2, gy = f.y + Math.sin(an2) * d2; c.fillStyle = ca[i % 3]; pline(c, gx, gy, f.x + Math.cos(an2) * (d2 + 6), f.y + Math.sin(an2) * (d2 + 6), 2); }
        c.fillStyle = ca[1]; disc(c, f.x, f.y, 1 + 3 * u, 1); c.fillStyle = ca[0]; disc(c, f.x, f.y, 1 + 1.5 * u, 1);
        break; }
      case 'ball': {
        var q3 = clamp(a / f.dur, 0, 1), bx = lerp(f.x0, f.x1, q3), by = lerp(f.y0, f.y1, q3);
        if (q3 >= 1) break;
        for (i = 5; i >= 1; i--) { var tq = Math.max(0, q3 - i * 0.07); c.fillStyle = i > 3 ? COL.redD : i > 1 ? COL.red : COL.orange; disc(c, lerp(f.x0, f.x1, tq), lerp(f.y0, f.y1, tq) + ((i * 3 + Math.floor(a / 33)) % 3 - 1), 5 - i * 0.7, i > 3 ? 0.5 : 1); }
        c.fillStyle = COL.red; disc(c, bx, by, 7, 1); c.fillStyle = COL.orange; disc(c, bx + 1, by, 5, 1); c.fillStyle = COL.fire; disc(c, bx + 2, by, 3, 1); c.fillStyle = COL.pale; disc(c, bx + 3, by, 1, 1);
        break; }
      case 'pillar': {
        var hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (f.life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u), rp = rng(f.seed + Math.floor(a / 40));
        (f.pal || [[COL.redD, 1], [COL.red, 0.8], [COL.orange, 0.55], [COL.fire, 0.3]]).forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R((f.base || FGY) - hh), 2, R(hh)); } });
        break; }
      case 'speed': {
        var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL;
        for (i = 0; i < f.n; i++) { if (f.vert) { var xv = lerp(f.x0, f.x1, rs()), lv2 = 14 + rs() * 30, ys = lerp(f.y1, f.y0, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xv), R(ys))) c.fillRect(R(xv), R(ys), 1, R(lv2)); continue; }
          var yy = lerp(f.y0, f.y1, rs()), l2 = 20 + rs() * 50, xs = lerp(f.x0, f.x1, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xs), R(yy))) c.fillRect(R(xs), R(yy), R(l2), 1); }
        break; }
      case 'smoke': {
        for (i = 0; i < 8; i++) { var sg = f.g0 + i * 45; if (g < sg || g - sg > 420) continue; var sa = (g - sg) / 420; c.fillStyle = i & 1 ? COL.smoke : COL.smokeL; disc(c, f.x - 6 + (i % 3) * 5, f.y - 40 - sa * 26, 2 + 4 * sa, sa < 0.5 ? 1 : sa < 0.75 ? 0.5 : 0.25); }
        break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40); c.fillStyle = f.col || COL.pale; pline(c, f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(c, f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); break; }
      case 'bolt': {   // a lightning bolt from the sky to the deck
        var rb = rng(f.seed + Math.floor(a / 50)), bx0 = f.x, by0 = 0, pts = [[bx0, by0]];
        while (by0 < f.y) { by0 += 8 + rb() * 10; bx0 = f.x + (rb() - 0.5) * 16 * (1 - by0 / f.y); pts.push([bx0, Math.min(by0, f.y)]); }
        var wb = a < 60 ? 3 : a < 120 ? 2 : 1;
        for (i = 1; i < pts.length; i++) { c.fillStyle = '#2A5AD0'; pline(c, pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], wb + 1, a > 140 ? 0.5 : 1); c.fillStyle = a < 40 ? '#FFFFFF' : '#BFE0FF'; pline(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], wb, a > 140 ? 0.5 : 1); }
        if (a < 90) { c.fillStyle = '#BFE0FF'; disc(c, f.x, f.y, 6 - a / 18, 1); }
        break; }
      case 'cres': {   // a crescent slash that flies from a hero to the target
        var q4 = clamp(a / f.dur, 0, 1); if (q4 >= 1) break; var cx2 = lerp(f.x0, f.x1, eo(q4)), cy2 = lerp(f.y0, f.y1, eo(q4)) - Math.sin(Math.PI * q4) * 10;
        for (i = 0; i < 9; i++) { var an3 = -1.1 + i * 0.27, rr2 = 9 + (i === 4 ? 1 : 0); c.fillStyle = i === 0 || i === 8 ? f.deep : f.col; c.fillRect(R(cx2 + Math.cos(an3) * rr2), R(cy2 + Math.sin(an3) * rr2), 2, 2); c.fillStyle = COL.pale; if (i > 2 && i < 6) c.fillRect(R(cx2 + Math.cos(an3) * (rr2 - 2)), R(cy2 + Math.sin(an3) * (rr2 - 2)), 1, 1); }
        break; }
    }
  }

  /* ============================================================ hero clips (seatoy swing, re-staged) */
  function idle(g, x) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x, trail: TRAIL }; }
  function swing(g, b, o) {
    var a = g - b, Aa = o.ant || 60, Sx = o.str || 35, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, an = o.stab ? 'cast' : 'attack', f = o.flip ? -1 : 1, y = o.y;
    if (a < Aa) return { anim: an, tick: o.stab ? 1 : 2, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip, trail: TRAIL };
    if (a < Aa + Sx) return { anim: an, tick: o.stab ? 3 : 4, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, trail: TRAIL, smear: 1 };
    if (a < Aa + Sx + 90) return { anim: an, tick: 5, x: x + L2 * f, y: y, flip: o.flip, trail: TRAIL };
    if (a < Aa + Sx + 170) return { anim: an, tick: 7, x: x + L2 * 0.6 * f, y: y, flip: o.flip, trail: TRAIL };
    return { anim: an, tick: 9, x: x + L2 * 0.2 * f, y: y, flip: o.flip, trail: TRAIL };
  }
  function arcFx(g, x, y, big, flip, down) {
    var f = flip ? -1 : 1, a0 = down ? -2.3 : -1.9, a1 = down ? 0.5 : 0.9;
    if (flip) { a0 = Math.PI - a0; a1 = Math.PI - a1; }
    S.fx.push({ type: 'arc', g0: g, x: x + 6 * f, y: y - 30, r: big ? 34 : 26, a0: a0, a1: a1, th: big ? 8 : 5, life: big ? 170 : 120 });
  }
  function actLight(f) {
    var v = F(), b = Math.max(S.G, f.arrive() - v.ant - v.str + 15), ct = b + v.ant + v.str, idx = S.string++ % 3, boss = !!f.big, far = f.tx() - HX > 90;
    f.hpLeft--; var fin = !boss && f.hpLeft <= 0, stab = idx === 1 && !fin, lunge = stab ? 9 : fin ? 11 : 7;
    if (far) { S.fx.push({ type: 'cres', g0: ct - 10, x0: HX + 16, y0: GY - 32, x1: f.tx(), y1: GY - 40, dur: 140, life: 140, col: COL.cyan, deep: COL.cyanD }); ct += 130; }
    if (!stab) arcFx(b + v.ant + v.str - 30, HX + 7, GY, fin || idx === 2, false, fin && (S.string & 1)); else S.fx.push({ type: 'line', g0: ct - 20, x0: HX + 10, y0: GY - 31, x1: f.tx() + 16, y1: GY - 31, w: 2, life: 130 });
    if (S.joke > 0) { S.joke--; fin = f.hpLeft <= 0; var jo = { dmg: 1, size: 3, ncol: COL.pale, nshade: '#6F7890', kb: 1, stop: 30, shake: 0, star: 4, sparks: 2, numLife: 900, launch: [180, -140, 6] }; if (fin) kill(f, ct, jo); else hit(f, ct, jo); S.lightsSince++;
      S.act = { name: 'light', start: b, end: b + 950, hero: function (g) { return g < b ? idle(g) : swing(g, b, { ant: v.ant, str: v.str, lunge: 5 }); } }; return; }
    if (fin) kill(f, ct, { dmg: 25 + (S.kills * 7) % 11, size: 2, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: v.bigStop, shake: v.bigShake, star: 12, sparks: 11, launch: [300 + (S.kills % 3) * 60, -170 - (S.kills % 4) * 30, 9 + (S.kills % 3)] });
    else hit(f, ct, { dmg: boss ? 60 + (S.string * 13) % 40 : 10 + (S.string * 3) % 7, size: boss ? 2 : 1, kb: boss ? 2 : 5, stop: v.stop, shake: v.shake, star: 7, sparks: 6 });
    S.lightsSince++;
    S.act = { name: 'light', start: b, end: b + v.period, hero: function (g) { return g < b ? idle(g) : swing(g, b, { stab: stab, ant: v.ant, str: v.str, lunge: lunge }); } };
  }
  function actSkill(name, f) {
    var cdn = KN.cd[name] * (S.mode !== 'farm' ? 0.6 : 1);
    S.cdEnd[name] = S.G + cdn; S.pop[name] = S.T; S.lightsSince = 0; note('skill', name === 'fruit' ? S.fruitKind : name);
    if (name === 'fruit') return S.fruitKind === 'storm' ? skStorm(f) : skFruit(f);
    if (name === 'style') return skStyle(f);
    if (name === 'weapon') return skSword(f);
    return skUlt(f);
  }
  function sayShout() { }   // brief 035: no skill names on screen (words budget)
  function finish(f, g, o, units) { if (f.big) { if (o.canKill && S.finisher) { S.finisher = false; return kill(f, g, o); } return hit(f, g, o); } return kill(f, g, o); }

  function skFruit(f) {
    var v = F(), t = v.ts, b = Math.max(S.G, f.arrive() - R(300 * t)), REL = b + R(360 * t), IMP = b + R(455 * t), tx = f.tx(), y0 = GY - 30;
    sayShout(SKILL.fruit.shout, SKILL.fruit.col);
    S.fx.push({ type: 'gather', g0: b, x: HX + 16, y: y0, r: 50, n: 44, seed: b, life: REL - b });
    S.fx.push({ type: 'ring', g0: b, x: HX, y: GY, r0: 30, r1: 6, th: 2, sq: 0.3, col: COL.orange, life: REL - b });
    S.fx.push({ type: 'ball', g0: REL, x0: HX + 22, y0: y0, x1: tx - 4, y1: y0, dur: IMP - REL, life: IMP - REL });
    finish(f, IMP, { dmg: 248, size: 3, ncol: COL.fire, nshade: COL.red, kb: f.big ? 3 : 0, stop: 100, shake: 6, dir: 'xy', star: 16, sparks: 0, col: COL.fire, launch: [360, -220, 7], num: [0, -8] }, 5);
    if (!f.big) f.scorch = IMP;
    ev(IMP, function () { S.flashes.push({ T0: S.T, dur: R(50 * v.ss), col: '#FFC46A', kind: 'invert' }); });
    S.fx.push({ type: 'ring', g0: IMP, x: tx - 2, y: GY - 28, r0: 6, r1: 46, th: 4, col: COL.orange, col2: COL.fire, life: 300 });
    S.fx.push({ type: 'pillar', g0: IMP + 10, x: tx, w: 16, h: 72, seed: 8, life: 330 });
    S.fx.push({ type: 'parts', g0: IMP, x: tx, y: GY - 28, n: 18, seed: IMP + 1, spd: [100, 260], ang: [-3.1, 0.5], grav: 300, life: 380, cols: [COL.fire, COL.orange, COL.red, COL.pale], streak: 0.03, size: 1 });
    if (!f.big) S.fx.push({ type: 'smoke', g0: IMP + 40, x: tx, y: FGY, life: 820 });
    var END = b + R(820 * t);
    S.act = { name: 'fruit', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < REL) return { anim: 'cast', tick: Math.min(2, Math.floor(a / 120)), x: HX - 2, sx: 1 + 0.05 * (a / (REL - b)), sy: 1 - 0.05 * (a / (REL - b)), trail: COL.orange, outline: a > 200 * t && (Math.floor(a / 50) & 1) ? COL.orange : null };
      if (g < REL + 60) return { anim: 'cast', tick: 4, x: HX + 3, sx: 1.15, sy: 0.9, trail: COL.orange };
      if (g < IMP + 120) return { anim: 'cast', tick: 5, x: HX - 3, trail: COL.orange };
      if (g < IMP + 300) return { anim: 'cast', tick: 7, x: HX - 2, trail: COL.orange };
      return { anim: 'cast', tick: 9, x: HX, trail: COL.orange }; } };
  }
  /* the rolled fruit: STORM CALL (legendary): four bolts walk from the hero to him, the last one turns the frame */
  function skStorm(f) {
    var t = 1, b = Math.max(S.G, f.arrive() - 420), REL = b + 300, tx = f.tx(), first = !S.stormUsed, bolts = [HX + 22, HX + 34 + (tx - HX) * 0.25, HX + (tx - HX) * 0.6, tx], gap = 70, LAST = REL + 3 * gap;
    S.stormUsed = true; sayShout(SKILL.storm.shout, SKILL.storm.col); if (first) note('stormFirst');
    S.fx.push({ type: 'gather', g0: b, x: HX + 14, y: GY - 34, r: 60, n: 50, seed: b + 4, life: REL - b, cols: ['#FFFFFF', '#7CC0FF', '#2A5AD0'] });
    S.fx.push({ type: 'ring', g0: b, x: HX, y: GY, r0: 34, r1: 6, th: 2, sq: 0.3, col: '#7CC0FF', life: REL - b });
    ev(b, function () { S.dark = { T0: S.T, dur: (LAST - b) + 500 }; snd('thunder', 0.5); });
    bolts.forEach(function (bx, k) { var g0 = REL + k * gap; S.fx.push({ type: 'bolt', g0: g0, x: R(bx), y: k === 3 ? FGY - 4 : GY, seed: g0, life: 200 }); S.fx.push({ type: 'ring', g0: g0, x: R(bx), y: k === 3 ? FGY : GY, r0: 3, r1: 18 + k * 6, th: 2, sq: 0.3, col: '#7CC0FF', life: 220 });
      if (k < 3) ev(g0, function () { shake(2, 90); snd('zap', 0.35, 1 + k * 0.1); }); });
    finish(f, LAST, { dmg: 420, size: 3, ncol: '#BFE0FF', nshade: '#2A5AD0', kb: 0, stop: 140, shake: 7, dir: 'xy', star: 18, sparks: 16, col: '#BFE0FF', sparkCols: ['#FFFFFF', '#7CC0FF', '#2A5AD0'], launch: [300, -520, 12], num: [-4, -10] }, 6);
    ev(LAST, function () { S.flashes.push({ T0: S.T, dur: 60, col: '#BFE0FF', kind: 'invert' }); snd('thunder', 0.6, 1.2); });
    S.fx.push({ type: 'ring', g0: LAST, x: tx, y: GY - 30, r0: 6, r1: 56, th: 4, col: '#7CC0FF', col2: '#FFFFFF', life: 340 });
    var END = LAST + 380;
    S.act = { name: 'fruit', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < REL) return { anim: 'cast', tick: Math.min(2, Math.floor(a / 120)), x: HX - 2, trail: '#7CC0FF', outline: (Math.floor(a / 45) & 1) ? '#7CC0FF' : '#FFFFFF', noW: 1 };
      if (g < LAST + 150) return { anim: 'palm', tick: Math.min(7, 3 + Math.floor((g - REL) / 60)), x: HX + 2, trail: '#7CC0FF', outline: g < LAST && (Math.floor(g / 40) & 1) ? '#7CC0FF' : null };
      return { anim: 'palm', tick: 7, x: HX, trail: '#7CC0FF' }; } };
  }
  function skStyle(f) {
    var v = F(), t = v.ts, b = Math.max(S.G, f.arrive() - R(200 * t)), C0 = b + R(120 * t), D1 = C0 + R(55 * t), H1 = D1 + R(45 * t), H2 = H1 + R(95 * t), H3 = H2 + R(130 * t), tx = f.tx(), SX = tx - 26, END = H3 + R(380 * t);
    S.fx.push({ type: 'speed', g0: C0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 10, seed: b, life: 160 });
    S.fx.push({ type: 'line', g0: H1 - 15, x0: SX + 8, y0: GY - 34, x1: tx + 18, y1: GY - 34, w: 2, life: 110 });
    hit(f, H1, { dmg: 31, kb: f.big ? 1 : 3, stop: 30, shake: 2, star: 8, sparks: 6, col: COL.cyanL });
    S.fx.push({ type: 'line', g0: H2 - 15, x0: SX + 8, y0: GY - 26, x1: tx + 18, y1: GY - 28, w: 2, life: 110 });
    hit(f, H2, { dmg: 36, kb: f.big ? 1 : 3, stop: 30, shake: 2, star: 8, sparks: 6, col: COL.cyanL, num: [10, 6] });
    S.fx.push({ type: 'arc', g0: H3 - 30, x: SX + 10, y: GY - 34, r: 32, a0: 1.2, a1: -1.5, th: 8, life: 180, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    finish(f, H3, { dmg: 164, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 110, shake: 5, dir: 'y', star: 14, sparks: 14, col: COL.cyanL, sparkCols: [COL.cyan, COL.cyanL, COL.pale], launch: [70, -560, 11], num: [-6, -8] }, 4);
    S.fx.push({ type: 'ring', g0: H3, x: tx, y: GY - 34, r0: 6, r1: 40, th: 3, col: COL.cyan, col2: COL.cyanL, life: 280 });
    S.act = { name: 'style', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < C0) { var u = a / (C0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.12 * eo(u), sy: 1 - 0.14 * eo(u), trail: TRAIL }; }
      if (g < D1) { var q = (g - C0) / (D1 - C0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, SX, eo(q)), sx: 1.5, sy: 0.82, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < H2 - 60) return swing(g, H1 - 35, { stab: 1, x: SX, ant: 15, str: 20, lunge: 6 });
      if (g < H3 - 70) return swing(g, H2 - 35, { x: SX, ant: 15, str: 20, lunge: 7 });
      if (g < H3) return { anim: 'attack', tick: 2, x: SX - 2, sx: 1.12, sy: 0.86, trail: TRAIL };
      if (g < H3 + 140) { var r0 = (g - H3) / 140; return { anim: 'attack', tick: r0 < 0.3 ? 4 : 6, x: SX + 4, y: GY - R(Math.sin(Math.PI * r0) * 16), sx: r0 < 0.3 ? 0.9 : 1, sy: r0 < 0.3 ? 1.18 : 1, trail: TRAIL, smear: r0 < 0.3 ? 1 : 0 }; }
      var r = clamp((g - H3 - 140) / (END - H3 - 140), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(SX + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
  }
  function skSword(f) {
    var v = F(), t = v.ts, b = Math.max(S.G, f.arrive() - R(330 * t)), DASH0 = b + R(190 * t), DASH1 = b + R(265 * t), CUT = b + R(400 * t), tx = f.tx(), END_X = Math.min(W - 60, tx + 50), HOME0 = b + R(560 * t), END = b + R(760 * t);
    S.fx.push({ type: 'glint', g0: b + R(110 * t), x: HX - 14, y: GY - 58, life: 90 });
    S.fx.push({ type: 'speed', g0: DASH0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: b + 4, life: 180 });
    S.fx.push({ type: 'line', g0: CUT - 80, x0: tx - 26, y0: GY - 52, x1: tx + 30, y1: GY - 6, w: 4, life: 260, col: COL.cyanL, deep: COL.cyanD });
    finish(f, CUT, { dmg: 87, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 130, shake: 5, dir: 'xy', star: 15, sparks: 16, col: COL.cyanL, launch: [330, -380, 12], num: [-4, -6] }, 5);
    S.fx.push({ type: 'ring', g0: CUT, x: tx, y: GY - 28, r0: 6, r1: 34, th: 3, col: COL.cyan, col2: COL.cyanL, life: 260 });
    S.act = { name: 'weapon', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < DASH0) { var u = a / (DASH0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.14 * eo(u), sy: 1 - 0.16 * eo(u), trail: TRAIL }; }
      if (g < DASH1) { var q = (g - DASH0) / (DASH1 - DASH0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, END_X, eo(q)), sx: 1.7, sy: 0.78, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < DASH1 + 60) return { anim: 'attack', tick: 7, x: END_X + 4 * eo((g - DASH1) / 60), sx: 1.06, sy: 0.94, trail: TRAIL };
      if (g < HOME0) return { anim: 'attack', tick: g < CUT + 60 ? 7 : 9, x: END_X + 4, trail: TRAIL };
      var r = clamp((g - HOME0) / (END - HOME0), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(END_X + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 14), trail: TRAIL }; } };
  }
  /* ultimate: always the full form with the cut-in (the rare one owns the screen) */
  function skUlt(f) {
    var b = Math.max(S.G, f.arrive() - 200), CH = b + 150, IN = CH + 90, NH = 5, GAP = 80, FIN, i, tx = f.tx(), big = !!f.big;
    var sides = big ? [[-34, 0, false], [-30, -16, false], [-38, -26, false], [-26, -10, false], [-34, -32, false]] : [[-34, 0, false], [34, 0, true], [-30, -14, false], [32, -18, true], [-26, -30, false]];
    addStop(CH, 640, 'cutin'); ev(CH, function () { note('cutin'); snd('perfect', 0.6); });
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    FIN = hits[NH - 1] + 170;
    if (!big) f.lift = function (g) { if (g < IN) return 0; if (g < FIN) return -Math.min(34, (g - IN) * 0.09); if (g < FIN + 20) return -34 + 34 * (g - FIN) / 20; return 0; };
    var lift = function (g) { return f.lift ? f.lift(g) : 0; };
    hits.forEach(function (h, k) { var sd = sides[k % 5], hx = tx + sd[0], hy = GY + sd[1] + lift(h); arcFx(h - 25, hx, hy, false, sd[2], k & 1);
      hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 1, kb: 0, stop: 22, shake: 2, star: 8, sparks: 5, noScale: 1 }); });
    var fx0 = tx, fy0 = GY - (big ? 44 : 30);
    S.fx.push({ type: 'line', g0: FIN - 10, x0: fx0 - 70, y0: fy0 - 70, x1: fx0 + 60, y1: fy0 + 40, w: 5, life: 320, col: COL.gold, deep: COL.orange });
    finish(f, FIN, { dmg: 9999, size: 5, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 190, noScale: 1, shake: 8, shakeDur: 450, dir: 'xy', star: 22, starLife: 220, sparks: 22, col: COL.gold, launch: [520, -200, 16], num: [-20, -6], numDelay: 70, numLife: 760, canKill: 1 }, 12);
    ev(FIN, function () { S.flashes.push({ T0: S.T, dur: 66, kind: 'invert' }); });
    S.fx.push({ type: 'ring', g0: FIN, x: fx0, y: fy0, r0: 8, r1: 70, th: 5, col: COL.gold, col2: COL.orange, life: 380 });
    S.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 40, y1: H - 30, n: 16, seed: FIN + 3, life: 260, col: COL.gold });
    var END = FIN + 420;
    S.act = { name: 'ult', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g <= CH) return { anim: 'attack', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange, trail: TRAIL };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'attack', tick: 5, x: lerp(HX, tx + sides[0][0], eo(q)), sx: 1.6, sy: 0.8, trail: TRAIL, smear: 1, ghosts: 1 }; }
      for (var k = 0; k < NH; k++) { var h = hits[k], sd = sides[k % 5]; if (g < h + GAP - 40 || k === NH - 1 && g < FIN - 110) { var ly = GY + sd[1] + lift(h); var p = swing(g, h - 40, { x: tx + sd[0] - (sd[2] ? -6 : 6), y: ly, flip: sd[2], ant: 18, str: 22, lunge: 6 }); p.ghosts = g - (h - 40) < 30 ? 1 : 0; return p; } }
      if (g < FIN - 12) { var q2 = (g - (FIN - 110)) / 98; return { anim: 'attack', tick: 2, x: lerp(tx - 26, tx - 34, eo(q2)), y: lerp(GY - 30, GY - 62, eo(q2)), outline: COL.gold, trail: TRAIL, ghosts: 1 }; }
      if (g < FIN + 5) return { anim: 'attack', tick: 4, x: tx - 22, y: GY - 38, sx: 1.2, sy: 1.15, trail: TRAIL, smear: 1 };
      if (g < FIN + 160) return { anim: 'attack', tick: 6, x: tx - 18, y: lerp(GY - 34, GY, eo((g - FIN) / 160)), trail: TRAIL };
      var r = clamp((g - FIN - 160) / (END - FIN - 160), 0, 1); return { anim: r < 1 ? 'attack' : 'victory', tick: 9, x: lerp(tx - 18, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
    S.act.dim = function (g) { if (g < b) return 0; if (g < CH) return 0.5 * (g - b) / Math.max(1, CH - b); if (g < FIN + 200) return 0.5; return 0.5 * Math.max(0, 1 - (g - FIN - 200) / 150); };
  }

  /* ============================================================ spawning, kills, drops */
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function liveFoes() { return S.foes.filter(function (f) { return !f.doomed && !f.big && !f.fled && !f.deck; }); }
  function spawnFoe() {
    var ids = SEAFOES[S.sea % 3], n = S.spawnN++, id, f, kind = 'boat';
    if (S.chestNext) { S.chestNext = false; f = new Foe(null, 'chest'); f.hpLeft = 1; f.boatKind = 2; f.hy = 10; S.foes.push(f); note('chestboat'); return f; }
    id = ids[n % 3];   // brief 035: boarders only (no sea snakes on a deck)
    f = new Foe(foeH(id), kind); f.n = n; f.id = id; f.hpLeft = F().hp; f.boatKind = n % 3 === 1 ? 1 : 0;
    if (S.forceVariant) { f.vari = 'violet'; S.forceVariant = false; }   // one glowing elite, on the clock (KN.variantAt), the same in every opening
    S.foes.push(f); return f;
  }
  function front() { var l = liveFoes().sort(function (a, b) { return a.x - b.x; }); return l[0] || null; }
  function onKill(f, at) {
    S.kills++; S.killTimes.push(S.T); note('kill', f.kind);
    var n = f.vari ? KN.coinsPerKill * KN.variantPay : KN.coinsPerKill, rc = rng(S.kills * 13 + 1);
    for (var j = 0; j < n; j++) S.coins.push({ g0: S.G, x: at.x, y: at.y, vx: -60 + rc() * 140 * (f.vari ? 1.6 : 1), vy: -140 - rc() * (f.vari ? 220 : 120), burst: 200 + rc() * 60, fly: 260 + j * (f.vari ? 18 : 25), val: 1, big: !!f.vari });
    snd('coins', 0.25, 1 + (S.kills % 5) * 0.04);
    var key = (f.id || 'chest') + (f.vari ? '*' : ''); if (f.id && !S.book[key]) { S.book[key] = S.T + 600; S.bookBump = S.T + 600; S.bookFly.push({ T0: S.T, x: at.x, y: at.y, col: f.vari ? VLOOK.ring : COL.pale }); note('book', key); }
    if (f.kind === 'chest') { startRoll(f); return; }
    if (S.dropDue) { var d = S.dropDue; S.dropDue = null; startDrop(d[1], d[2], d[3], FX, FGY - 6, 'drop'); }
  }
  function startDrop(rar, luck, item, x, y, src) {
    var rv = { rar: rar, luck: luck, item: item, x0: x, y0: y, src: src || 'drop', via: rar >= 5 ? 'rise' : rar >= 3 ? 'net' : 'gull', wx: x - 26 - (src === 'boss' ? 20 : 0), id: S.drops.length };
    S.drops.push({ rar: rar, luck: luck, M: +M().toFixed(1), src: rv.src }); note('drop', RAR[rar].n + (luck ? '+' + luck : ''));
    if (S.rv) S.rvq.push(rv); else beginRv(rv);
  }
  function rvPh(rv) {   // phase boundaries (ms since T0)
    var k = KN.rv, r = rv.rar, p = {}; p.land = k.land; p.cue = p.land + k.cue[r]; p.haul = p.cue + k.haul[r]; p.open = p.haul + k.open[r]; p.tell = p.open + k.tell; p.luck = p.tell + (rv.luck ? k.luck : k.none); p.fly = p.luck + k.fly; return p;
  }
  function beginRv(rv) {
    rv.T0 = S.T; rv.ph = rvPh(rv); S.rv = rv; rv.fired = {};
    S.fx.push({ type: 'dust', g0: S.G + 250, x: rv.wx, y: 174, n: 6, dir: 1, seed: rv.id + 3, life: 360 });
  }
  function rvStep() {   // fires the sounds and side effects of the current reveal when its phases start (real time)
    var rv = S.rv; if (!rv) return; var a = S.T - rv.T0, p = rv.ph, F2 = rv.fired, myth = rv.rar >= 5;
    function once(k, fn) { if (!F2[k]) { F2[k] = 1; fn(); } }
    if (a >= p.land) once('cue', function () { snd(RSND[rv.rar], 0.6 + rv.rar * 0.06); note('cue', RAR[rv.rar].n); if (myth) { S.hold = true; S.ink = true; snd('heartbeat', 0.5); } if (rv.rar >= 4) shake(2, 300); });
    if (a >= p.haul) once('open', function () { note('open', RAR[rv.rar].n); snd(rv.rar >= 4 ? 'fanfare' : 'unlock', rv.rar >= 4 ? 0.45 : 0.5); if (myth) snd('glory', 0.5); shake(rv.rar >= 4 ? 6 : 3, rv.rar >= 4 ? 400 : 200, 'xy'); S.flashes.push({ T0: S.T, dur: rv.rar >= 3 ? 70 : 40, col: RAR[rv.rar].l, kind: 'screen' }); });
    if (myth && a >= p.open - 120) once('uninv', function () { S.flashes.push({ T0: S.T, dur: 80, kind: 'invert', col: RAR[5].c }); });
    if (myth && a >= p.open) once('unhold', function () { S.hold = false; S.ink = false; shake(8, 500, 'xy'); });
    if (a >= p.tell) once('tell', function () { snd('ring_lock', 0.35); });
    if (a >= p.tell + 300) once('result', function () { if (rv.luck) { note('luck', rv.luck); snd(rv.luck === 'golden' ? 'coins' : rv.luck === 'giant' ? 'hit' : 'perfect', 0.55); if (rv.luck === 'giant') shake(5, 300, 'xy'); } else { snd('coins', 0.3); S.coinTotal += 5 + rv.rar * 5; S.bump = S.T; } });
    if (a >= p.luck) once('fly', function () { snd('stash', 0.4); });
    if (a >= p.fly) { S.heroGlow = { T0: S.T, col: RAR[rv.rar].c }; var key = 'drop' + rv.rar; if (!S.book[key]) { S.book[key] = S.T; } S.bookBump = S.T; S.coinTotal += [0, 20, 60, 150, 400, 1500][rv.rar] * (rv.luck === 'golden' ? 3 : 1); S.bump = S.T; note('stored', RAR[rv.rar].n); S.rv = null; if (S.rvq.length) beginRv(S.rvq.shift()); }
  }

  /* ============================================================ the ROLL (0:40): the treasure boat's chest is hauled aboard and opened lock by lock */
  var ROLLT = [['haul', 640], ['land', 160], ['r1', 300], ['b1', 240], ['r2', 400], ['b2', 280], ['r3', 540], ['b3', 320], ['r4', 720], ['clunk', 240], ['open', 300], ['rise', 640], ['fly', 520]];
  var ROLLC = [RAR[2], RAR[3], RAR[4]], CHX = 112;
  function rollAt(a) { var t = 0; for (var i = 0; i < ROLLT.length; i++) { if (a < t + ROLLT[i][1]) return { name: ROLLT[i][0], a: a - t, d: ROLLT[i][1], i: i, start: t }; t += ROLLT[i][1]; } return { name: 'done', a: a - t, d: 0, i: ROLLT.length, start: t }; }
  function rollStart(name) { var t = 0; for (var i = 0; i < ROLLT.length; i++) { if (ROLLT[i][0] === name) return t; t += ROLLT[i][1]; } return t; }
  function startRoll(f) { S.mode = 'roll'; S.roll = { T0: S.T, fired: {} }; note('roll'); S.act = null; }
  function rollStep() {
    var r = S.roll; if (!r) return; var a = S.T - r.T0, st = rollAt(a), F2 = r.fired;
    function once(k, fn) { if (!F2[k]) { F2[k] = 1; fn(); } }
    if (st.i >= 1) once('land', function () { shake(3, 160); snd('plop', 0.5); S.fx.push({ type: 'dust', g0: S.G, x: CHX, y: GY, n: 8, dir: 1, seed: 4, life: 360 }); });
    ['r1', 'r2', 'r3', 'r4'].forEach(function (n, k) { if (a >= rollStart(n)) once(n, function () { snd('ring_lock', 0.4, 1 + k * 0.08); }); });
    ['b1', 'b2', 'b3'].forEach(function (n, k) { if (a >= rollStart(n)) once(n, function () { var c = ROLLC[k]; snd(RSND[k + 2], 0.55); shake(2 + k, 200 + k * 60, 'xy'); S.flashes.push({ T0: S.T, dur: 50 + k * 15, col: c.l, kind: 'screen' }); note('lock', c.n);
      S.fx.push({ type: 'ring', g0: S.G, x: CHX, y: GY - 10, r0: 4, r1: 30 + k * 10, th: 3, col: c.c, col2: c.l, life: 360 }); S.fx.push({ type: 'parts', g0: S.G, x: CHX - 6 + k * 6, y: GY - 8, n: 14 + k * 6, seed: k + 50, spd: [80, 240], ang: [-3, -0.1], grav: 500, life: 520, cols: [c.c, c.l, COL.pale], size: 1 }); }); });
    if (a >= rollStart('clunk')) once('clunk', function () { snd('hit', 0.4, 0.6); shake(1, 120); S.fx.push({ type: 'dust', g0: S.G, x: CHX + 8, y: GY - 6, n: 5, dir: 1, seed: 9, life: 300 }); });
    if (a >= rollStart('open')) once('open', function () { snd('reveal_legend', 0.6); snd('fanfare', 0.4); shake(6, 400, 'xy'); S.flashes.push({ T0: S.T, dur: 80, col: RAR[4].l, kind: 'screen' }); note('rollOpen', 'LEGENDARY'); });
    if (st.name === 'done') { S.roll = null; S.rollDone = true; S.fruitKind = 'storm'; S.pop.fruit = S.T; S.cdEnd.fruit = S.G; S.queued = 'fruit'; S.mode = 'farm'; note('rollDone', 'storm'); snd('ding', 0.5); }
  }
  function skipRoll() { var r = S.roll; if (!r) return false; var o = rollStart('open'), a = S.T - r.T0; if (a < o) { r.T0 = S.T - o; ['land', 'r1', 'r2', 'r3', 'r4', 'b1', 'b2', 'b3', 'clunk'].forEach(function (k) { r.fired[k] = 1; }); return true; } if (a < rollStart('fly')) { r.T0 = S.T - rollStart('fly'); return true; } return true; }

  /* ============================================================ the sea boss (1:00) and the Sea King raid (1:20) */
  function dmgMul() { return S.dmgScale; }
  function bigDamage(f, u) { f.dealt = (f.dealt || 0) + u; f.hitT = S.T; if (f === S.boss) { S.bossDealt += u; S.bossHitT = S.T; } if (S.raid && f === S.raid.king) { S.raid.dealt += u; S.raid.hitT = S.T; } }
  function bossLeft() { return Math.max(0, KN.bossHp - S.bossDealt); }
  function ultTotal() { return 44 + 51 + 47 + 58 + 62 + 9999; }
  function startBoss() {
    S.mode = 'boss'; S.finisher = false; S.finisherFired = false; S.bossDealt = 0; note('boss');
    S.foes.forEach(function (f) { if (!f.doomed && !f.big) { f.fled = true; } });
    if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; }
    var f = new Foe(BOSSH, 'boss'); f.big = 1; f.hx = -34; f.hy = 46; f.id = 'brasswick'; f.x = BX; f.by = FGY;
    var isl = islandNow(); f.leap = { g0: S.G, ms: 800, x0: isl.x + 4, y0: isl.y, x1: BX, y1: FGY, h: 40 }; f.arrG = S.G + 800;
    ev(S.G + 800, function () { shake(5, 300, 'y'); snd('splash', 0.5); S.fx.push({ type: 'splash', g0: S.G, x: BX - 10, y: FGY + 10, n: 16, sp: 120, r: 22, seed: 11, life: 500 }); });
    S.boss = f; S.foes.push(f); S.bossT0 = f.arrG; S.nextSkill = 0; S.lightsSince = 0;
    KN.order.forEach(function (n, i) { S.cdEnd[n] = Math.min(S.cdEnd[n] || 0, S.G + 1200 + i * 700); });
    S.cdEnd.ult = S.G + 6500;
  }
  function bigKilled(f) {
    if (f === S.boss) {
      S.mode = 'won'; S.winT = S.T; note('bosswin'); S.flashes.push({ T0: S.T, dur: 90, kind: 'invert' }); shake(10, 700, 'xy'); snd('glory', 0.45);
      var cx = f.x - 20, cy = GY - 50, rc = rng(99);
      for (var i = 0; i < 36; i++) S.coins.push({ g0: S.G + i * 12, x: cx + (rc() - 0.5) * 40, y: cy + (rc() - 0.5) * 40, vx: -120 + rc() * 240, vy: -220 - rc() * 200, burst: 300 + rc() * 120, fly: 320 + i * 8, val: 5, big: true });
      S.fx.push({ type: 'ring', g0: S.G, x: cx, y: cy, r0: 10, r1: 120, th: 6, col: COL.gold, col2: COL.pale, life: 600 });
      var d = KN.bossDrop; ev(S.G + 700, function () { startDrop(d[0], d[1], d[2], f.x - 30, FGY - 20, 'boss'); });
    }
    if (S.raid && f === S.raid.king) raidWon();
  }
  function islandNow() {   // where the boss island sits on the horizon now (its growth is the progress bar of the sea)
    var m = M(), u = clamp(m / KN.bossAt, 0, 1), after = m > KN.bossAt + 10 ? clamp((m - KN.bossAt - 10) / 9, 0, 1) : 0;
    var h = R(lerp(5, 64, Math.pow(u, 1.7))), x = R(lerp(W - 18, 352, eo(u)) - after * 520), y = HZ + 2;
    if (S.cycle > 0 && m < 3 && S.prevIsland) { }
    return { h: h, x: x, y: y - R(h * 0.62) };
  }

  function startRaid() {
    S.mode = 'raid'; note('raid'); S.foes.forEach(function (f) { if (!f.doomed && !f.big) f.fled = true; });
    if (!KINGH) { var b0 = P.boss('leviathan'); KINGH = { rc: b0.rc, kind: 'boss', id: 'leviathan', full: true }; }
    var k = new Foe(KINGH, 'king'); k.big = 1; k.id = 'king'; k.x = KX; k.hx = -60; k.hy = 60; k.by = WL + 8; k.arrG = S.G + 1300; k.rise = S.G;
    S.foes.push(k);
    S.raid = { T0: S.T, king: k, dealt: 0, chain: 0, chainT: -9999, lockT: -9999, chains: 0, taps: [], won: false, allyNext: [], cut: null };
    ALLY.forEach(function (a, i) { a.leap = { T0: S.T + 900 + i * 140, ms: 620 }; S.raid.allyNext[i] = S.T + 2200 + i * 330; a.swingT = -9999; });
    KN.order.forEach(function (n, i) { S.cdEnd[n] = Math.min(S.cdEnd[n] || 0, S.G + 1800 + i * 600); });
    S.cdEnd.ult = Math.min(S.cdEnd.ult || 0, S.G + 4200);
    shake(8, 900, 'xy'); snd('splash', 0.6); snd('thunder', 0.5);
    S.fx.push({ type: 'splash', g0: S.G, x: KX - 30, y: WL, n: 40, sp: 200, r: 50, seed: 21, life: 900 });
  }
  function kingLeft() { return Math.max(0, KN.kingHp - S.raid.dealt); }
  function raidTap(who) {   // a server player's tap (or ours): a crescent to the King and +1 on the chain
    var r = S.raid; if (!r || r.won || S.T - r.T0 < 2000) return false;
    var a = who >= 0 ? ALLY[who] : null, x0 = a ? 8 + who * 30 + 10 : HX + 14, y0 = GY - 34, col = a ? a.col : COL.cyan, tx = KX - 50, ty = GY - 70 + (who + 1) * 6;
    if (a) a.swingT = S.T; else S.heroTap = S.T;
    S.fx.push({ type: 'cres', g0: S.G, x0: x0, y0: y0, x1: tx, y1: ty, dur: 220, life: 220, col: col, deep: COL.ink });
    var dmg = 380 + Math.floor(RNG() * 520); ev(S.G + 220, function () { if (r.won) return; r.dealt += dmg; r.hitT = S.T; S.fx.push({ type: 'star', g0: S.G, x: tx, y: ty, L: 8, col: col, life: 120 }); S.nums.push({ g0: S.G, x: tx + 10, y: ty - 10, v: String(dmg), s: 2, col: COL.pale, shade: col, life: 480 }); snd('hit', 0.3, 1.2); if (kingLeft() <= 0) finishKing(); });
    if (S.T - r.lockT > KN.chainLock) {
      if (S.T - r.chainT > KN.chainWindow) r.chain = 0;
      r.chain++; r.chainT = S.T; r.taps.push({ T: S.T, who: who });
      if (r.chain >= KN.chainNeed) { r.chain = 0; r.lockT = S.T; chainCut(); }
    }
    return true;
  }
  function chainCut() {   // x5 CHAIN: the crew cut-in, then all six heroes strike at once
    var r = S.raid; r.chains++; note('chain', r.chains); r.cut = { T0: S.T };
    addStop(S.G + 1, 760, 'crew'); snd('perfect', 0.6); snd('fanfare', 0.35);
    var g = S.G + 1;
    ev(g, function () {
      var left = kingLeft(), late = M() > KN.raidAt + 8.5, dmg = late || left <= KN.chainDmg * 1.15 ? left : KN.chainDmg;
      [HX].concat(ALLY.map(function (a, i) { return 8 + i * 30; })).forEach(function (x, i) { S.fx.push({ type: 'line', g0: S.G + i * 20, x0: x + 8, y0: GY - 40, x1: KX - 40, y1: GY - 64 + i * 4, w: 3, life: 300, col: i ? ALLY[i - 1].col : COL.cyanL, deep: COL.ink }); });
      ev(S.G + 140, function () { r.dealt += dmg; r.hitT = S.T; S.nums.push({ g0: S.G, x: KX - 50, y: 52, v: String(dmg), s: 4, col: COL.gold, shade: COL.orange, life: 800 }); shake(8, 420, 'xy'); S.flashes.push({ T0: S.T, dur: 66, kind: 'invert' }); snd('thunder', 0.5); S.fx.push({ type: 'ring', g0: S.G, x: KX - 44, y: GY - 60, r0: 8, r1: 80, th: 5, col: COL.gold, col2: COL.pale, life: 420 }); if (kingLeft() <= 0) finishKing(); });
    });
  }
  function finishKing() { var r = S.raid; if (!r || r.won) return; var k = r.king; k.death = { g: S.G, vx: 0, vy: 0, spin: 0 }; k.doomed = true; bigKilled(k); }
  function raidWon() {
    var r = S.raid; r.won = true; r.wonT = S.T; S.act = null; note('raidwin'); S.flashes.push({ T0: S.T, dur: 90, kind: 'invert' }); shake(10, 800, 'xy'); snd('glory', 0.45);
    ev(S.G + 900, function () { snd('unlock', 0.5); r.chest = { T0: S.T }; note('raidchest'); });
    ev(S.G + 2100, function () { var d = KN.raidDrop; startDrop(d[0], d[1], d[2], KX - 40, GY - 60, 'raid'); });
  }

  /* ============================================================ the brain */
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function autoReady(n) { return !!S.skOn[n] && S.G >= (S.cdEnd[n] || 0) + KN.grace; }
  function brain() {
    if (S.act && S.G < S.act.end) return;
    S.act = null;
    if (S.mode === 'farm') {
      var f = front(); if (!f) return;
      if (f.arrive() > S.G + 260) return;
      return pickHit(f);
    }
    if (S.mode === 'boss') {
      var bf = S.boss; if (!bf || bf.death || S.G < bf.arrG - 200) return;
      if (S.finisherFired) { S.act = { name: 'wait', end: S.G + 100, hero: function (g) { return idle(g); } }; return; }
      if (bossLeft() <= ultTotal() && ready('ult')) { S.finisher = true; S.finisherFired = true; note('finisher'); S.nextSkill = 0; return actSkill('ult', bf); }
      if (bossLeft() <= ultTotal()) { S.cdEnd.ult = Math.min(S.cdEnd.ult, S.G + 200); }
      return pickHit(bf);
    }
    if (S.mode === 'raid') {
      var k = S.raid.king; if (S.raid.won || S.G < k.arrG) return;
      return pickHit(k);
    }
  }
  function pickHit(f) {
    var q = S.queued; if (q && ready(q)) { S.queued = null; if (KN.order[S.nextSkill] === q) S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(q, f); }
    var n = KN.order[S.nextSkill];
    if (n === 'ult' && f === S.boss && bossLeft() - ultTotal() < KN.ultSave) { S.nextSkill = 0; n = KN.order[0]; }
    if (S.joke > 0) return actLight(f);
    if (autoReady(n) && S.lightsSince >= F().lightsBetween && (f.big || f.hpLeft === F().hp)) { S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(n, f); }
    if (!autoReady(n)) { for (var i = 0; i < 4; i++) { var m = KN.order[(S.nextSkill + i) % 4]; if (autoReady(m) && S.lightsSince >= F().lightsBetween + 1 && (f.big || f.hpLeft === F().hp)) return actSkill(m, f); } }
    return actLight(f);
  }

  /* ============================================================ time */
  function step(d) {
    if (S.hold) { runEvents(); logic(0); return; }
    var rem = d, guard = 0, g0 = S.G;
    while (rem > 0 && guard++ < 50) {
      if (S.freeze) { var use = Math.min(rem, S.freeze.left); S.freeze.left -= use; rem -= use; if (S.freeze.left <= 0) S.freeze = null; continue; }
      var st = null; while (S.stops.length && S.stops[0].s < S.G) S.stops.shift();
      if (S.stops.length && S.stops[0].s <= S.G + rem) st = S.stops.shift();
      if (st) { rem -= st.s - S.G; S.G = st.s; runEvents(); S.freeze = { s: st.s, left: st.d, d: st.d, kind: st.kind }; continue; }
      S.G += rem; rem = 0;
    }
    runEvents(); logic(S.G - g0);
  }
  function runEvents() { var n = 0; while (S.events.length && S.events[0].g <= S.G && n++ < 200) { var e = S.events.shift(); e.fn(); } }
  function logic(dG) {
    var m = M();
    // sailing: the ship slows to anchor at the boss island and sails on after
    var want = S.anchor ? 0 : 1;
    S.sailK += (want - S.sailK) * Math.min(1, dG / 600);
    S.scroll += dG / 1000 * KN.sail * S.sailK;
    // the boats: the queue glides toward the bow
    // the boarders: they walk along the enemy ship's rail to a slot and crouch; the first one leaps onto our deck when the last one is down
    var live = liveFoes().sort(function (a, b) { return a.n - b.n; }), landed = live.some(function (f) { return !!f.leap; }), slot = 0;
    live.forEach(function (f) {
      if (f.leap) return;
      if (!landed && S.leapOk && f.x <= RX0 + RGAP) { landed = true; f.leap = { g0: S.G, ms: KN.leapMs, x0: f.x, y0: RY, x1: FX, y1: FGY, h: 28 }; f.arrG = S.G + KN.leapMs; f.x = FX; snd('plop', 0.25); return; }
      var tgt = RX0 + slot * RGAP; slot++; if (f.x > tgt) f.x = Math.max(tgt, f.x - KN.approach * dG / 1000);
    });
    if (S.ramp) S.dmgScale = lerp(0.08, 1, clamp((S.T - S.ramp.T0) / (S.ramp.T1 - S.ramp.T0), 0, 1));
    S.foes = S.foes.filter(function (f) { return !f.removed; });
    S.foes.forEach(function (f) { if (f.fled) f.x += 200 * dG / 1000; if (f.doomed && !f.big && f.death) f.wreckX = f.wreckX === undefined ? f.x : f.wreckX; });
    var canSpawn = S.mode === 'farm' && S.spawnOk;
    if (canSpawn && live.length < KN.queue) { var last = live[live.length - 1]; if (!last || last.x < W + 10) spawnFoe(); }
    // the normal fight's clock (the same in every opening): drops ride on the next kill after their time; one glowing elite
    var ds = KN.drops[S.dropIdx]; if (ds && m >= ds[0]) { S.dropDue = ds; S.dropIdx++; }
    if (m >= KN.variantAt && !S.varDone) { S.varDone = true; S.forceVariant = true; }
    opStep(m);
    if (S.ask && S.T - S.ask.T0 >= S.ask.grace) answer('auto');
    rvStep();
    brain();
    S.coins.forEach(function (c) { if (!c.got && S.G >= c.g0 + c.burst + c.fly) { c.got = 1; S.coinTotal += c.val; S.bump = S.T; if (!S.hud.counter) { S.hud.counter = true; S.counterT = S.T; } firstReward('coin'); } });
    if ((S.frames = (S.frames || 0) + 1) % 120 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.coins = S.coins.filter(function (c) { return !c.got; });
      S.foes = S.foes.filter(function (f) { return !f.gone(S.G); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
    }
  }
  function nextCycle() {
    note('cycle'); S.cycle++; S.cycleT0 = S.T; S.palMix = { T0: S.T, from: S.sea, to: S.sea + 1 }; S.sea++;
    S.mode = 'farm'; S.boss = null; S.bossBeaten = false; S.panel = null; S.raid = null; S.alliesIn = null; S.chestQueued = false; S.dropIdx = 0; S.rollDone = S.rollDone; S.winT = -1;
    S.foes = S.foes.filter(function (f) { return !f.big; }); ALLY.forEach(function (a) { a.leap = null; });
    var r = rng(S.cycle * 7 + 1); KN.drops = KN.drops.map(function (d) { var rar = d[1] === 5 ? 5 : Math.max(1, Math.min(4, d[1] + (r() < 0.4 ? 1 : 0))); return [d[0] + (r() - 0.5) * 3, rar, [null, 'shiny', 'golden', 'giant'][Math.floor(r() * 4)], d[3]]; });
  }

  /* ============================================================ the world */
  function drawWorld(c, si, sc, g) {
    c.drawImage(A.sky(si), 0, 0);
    A.clouds(c, si, sc);
    var f0 = A.farIslands(si, 0), f1 = A.farIslands(si, 1), fx = -((sc * 0.12) % 640), nx = -((sc * 0.3) % 640);
    c.drawImage(f0, R(fx), HZ - 30); c.drawImage(f0, R(fx) + 640, HZ - 30);
    // the boss island grows on the horizon from the first second
    if (!(S.cycle === 0 && false)) { var isl = islandNow(); if (isl.x > -200) { var bi = A.bossIsland(isl.h); c.drawImage(bi.c, R(isl.x - bi.cx), HZ + 2 - bi.base); } }
    c.drawImage(f1, R(nx), HZ - 30); c.drawImage(f1, R(nx) + 640, HZ - 30);
    A.seaBack(c, si, sc, g);
    // a mid-distance island with palms passes by every ~16 s of sailing
    var per = 1100, mi = Math.floor((sc * 0.55 + 300) / per), mx = W + 80 - ((sc * 0.55 + 300) % per);
    if (mx > -130 && mx < W + 70) { var im = A.midIsland(si, mi & 1); c.drawImage(im, R(mx) - 60, HZ + 12 - 46); }
  }
  function drawAllyShips(c, g) {
    if (!S.alliesIn) return; var a0 = (S.T - S.alliesIn.T0) / 1000;
    ALLY.forEach(function (a, i) {
      var sh = A.ship(0.5, a.col, a.col), slot = -40 + i * 80, x = lerp(-200 - i * 50, slot, eo(clamp((a0 - i * 0.35) / 5, 0, 1)));
      if (S.raid && S.raid.won && S.T - S.raid.wonT > 3200) x = slot - (S.T - S.raid.wonT - 3200) * 0.08;
      var bob = R(Math.sin((g + i * 500) / 600)), wl = 105 + (i & 1) * 5;
      a.shipX = x; a.deckY = wl - (sh.wl - sh.deck) + bob;
      c.drawImage(sh.c, R(x), wl - sh.wl + bob);
      c.fillStyle = A.SEAS[S.sea % 3].seaL; c.fillRect(R(x), wl + bob, sh.c.width, 1); c.fillStyle = COL.foam; c.fillRect(R(x + sh.bow - 6), wl + bob, 8, 1);
      var p = allyPos(a, i); if (p && p.onShip) small(c, a.h, p.x, p.y, Math.floor(g / 200 + i) % 2);
    });
  }
  function allyPos(a, i) {   // on their own bow, leaping across, or on our deck
    if (!S.alliesIn) return null;
    var deckX = 8 + i * 30, home = { x: (a.shipX || -200) + 112, y: a.deckY || 100 }, r = S.raid;
    if (!r || !a.leap) return { x: home.x, y: home.y, anim: 'idle', tick: Math.floor(S.G / 110 + i) % 8, onShip: true };
    var q = (S.T - a.leap.T0) / a.leap.ms;
    if (r.won && S.T - r.wonT > 2600) { var back = clamp((S.T - r.wonT - 2600) / 600, 0, 1); if (back >= 1) return { x: home.x, y: home.y, anim: 'idle', tick: 0, onShip: true }; return { x: lerp(deckX, home.x, back), y: lerp(GY, home.y, back) - Math.sin(Math.PI * back) * 30, anim: 'jump', tick: 0 }; }
    if (q < 0) return { x: home.x, y: home.y, anim: 'crouch', tick: 0, onShip: true };
    if (q < 1) return { x: lerp(home.x, deckX, q), y: lerp(home.y, GY, q) - Math.sin(Math.PI * q) * 36, anim: q < 0.5 ? 'jump' : 'fall', tick: 0 };
    var sw = S.T - (a.swingT || -9999);
    if (r.won) return { x: deckX, y: GY, anim: 'victory', tick: Math.min(10, Math.floor((S.T - r.wonT) / 80)) };
    if (sw < 260) return { x: deckX + (sw < 80 ? 2 : 4), y: GY, anim: 'attack', tick: sw < 60 ? 2 : sw < 120 ? 4 : 6, smear: sw > 60 && sw < 120 };
    return { x: deckX, y: GY, anim: 'idle', tick: Math.floor(S.G / 100 + i * 3) % 8 };
  }
  function drawBoat(f, g) {
    if (f.kind === 'serp' || f.big) return;
    var p = f.posAt(g), dead = f.death && g >= f.death.g, x = dead ? (f.wreckX || FX) : p.x, y = dead ? FGY : f.baseY(g);
    if (!dead) { A.boat(X, R(x - 2), R(y), f.boatKind, false); if (f.kind === 'chest') A.chest(X, R(x - 2), R(y), 1, 0, true); X.fillStyle = COL.foam; X.fillRect(R(x - 20), R(y + 8), 6, 1); X.fillRect(R(x + 16), R(y + 8), 4, 1); return; }
    var a = (g - f.death.g) / 700; if (a > 1) return; A.boat(X, R(x - 2 - a * 30), R(y + a * a * 10), f.boatKind, true, a);
  }
  function drawFoe(f, g, t, black) {
    if (f.gone(g) || !f.h) return;
    if (f.big && f.kind === 'king') return drawKing(f, g, t, black);
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.seed) % 8) + 8) % 8, sx = 1, sy = 1, mode = '', x = p.x, last = null, i, out = null;
    if (!f.big && !f.leap && !f.deck && !f.doomed) { anim = 'crouch'; tick = 0; }
    if (f.leap && g < f.leap.g0 + f.leap.ms) { anim = 'jump'; tick = 0; }
    for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) last = f.hits[i];
    if (last) { var ha = g - last.g;
      if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; if (!f.big) { sx = 1 - 0.16 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); } }
      var lastKill = f.death && last.g === f.death.g; if (last.T !== null && t - last.T < (lastKill ? 45 : 35)) mode = lastKill && !f.big ? 'tint:#FFFFFF:0.55' : 'tint:#FFFFFF:0.55';
      if (S.freeze && S.freeze.s === last.g) x += (Math.floor((S.freeze.d - S.freeze.left) / 33) & 1) ? 1 : -1;
    }
    if (f.swingT && t - f.swingT < 280 && !f.doomed) { anim = 'attack'; tick = Math.min(9, Math.floor((t - f.swingT) / 28)); }
    if (f.big) { if (f.death && g >= f.death.g) { var da = g - f.death.g; anim = 'defeated'; tick = Math.min(11, Math.floor(da / 90)); if (da > 1400 && (Math.floor(da / 60) & 1)) return; if (da < 300 && (Math.floor(da / 50) & 1)) mode = 'tint:#FFFFFF:0.55'; } }
    else if (f.death && g >= f.death.g) { anim = 'hit'; tick = 2; if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6'; }
    if (!mode && f.vari) { mode = 'tint:' + VLOOK.tint + ':' + VLOOK.a; out = (Math.floor(g / 120) & 1) ? VLOOK.out : VLOOK.ring; }
    if (black) { mode = 'fill:' + COL.ink; out = null; }
    if (f.vari && !black && !(f.death && g >= f.death.g)) { var r = rng(Math.floor(g / 90) + f.seed); for (i = 0; i < 6; i++) { var wy = p.y - 4 - ((g / 8 + i * 9) % 40), wx = x - 10 + ((i * 7) % 20) + Math.sin(g / 200 + i) * 3; X.fillStyle = i & 1 ? VLOOK.ring : VLOOK.ring2; dpx(X, wx, wy, 1, 2); } }
    if (f.kind === 'serp' && !(f.death && g >= f.death.g)) { X.fillStyle = COL.foam; ring(X, x - 4, FGY + 8, 12 + (Math.floor(g / 200) & 1), 1, 0.25, 1); }
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: f.face !== false, sx: sx, sy: sy, rot: p.rot, mode: mode, outline: out, trail: f.deck ? '#E8402C' : undefined });
    if (f === S.boss && !f.leap0) { }
  }
  function drawKing(f, g, t, black) {
    var r = S.raid, rise = clamp((g - f.rise) / 1300, 0, 1), y = lerp(WL + 200, WL + KN.kingY, eo(rise)), anim = 'idle', tick = Math.floor(g / 120) % 8, mode = '', out = null;
    if (f.hitT && t - f.hitT < 50) out = COL.pale;
    if (f.dive) { var dv = g - f.dive; y += ei(clamp(dv / 900, 0, 1)) * 210; if (dv < 900) tick = 2, anim = 'hit'; }
    if (f.death && g >= f.death.g) { var da = g - f.death.g; y += ei(da / 1300) * 170; anim = 'hit'; tick = 2; if (da < 300 && (Math.floor(da / 50) & 1)) mode = 'tint:#FFFFFF:0.55'; }
    if (black) mode = 'fill:' + COL.ink;
    X.save(); X.beginPath(); X.rect(0, 0, W, RAILB + 1); X.clip();
    fig(X, f.h, { anim: anim, tick: tick, x: f.x + KN.kingDX, y: R(y), flip: true, mode: mode, outline: out });
    X.restore();
    if (!f.dive || g - f.dive < 700) { X.fillStyle = COL.foam; ring(X, f.x + 20, RAILB - 2, 44 + (Math.floor(g / 160) % 3), 1, 0.15, 1); }
  }
  function kingShadow(c, g) {   // the Sea King follows under the hull while its clock runs down
    var m = M(), u = clamp(m / KN.raidAt, 0, 1); if (S.raid) return;
    var lv = u < 0.3 ? 0.25 : u < 0.75 ? 0.5 : 0.75, col = '#06101E', x0 = -60 + Math.sin(g / 2400) * 30 + u * 60, i;
    c.fillStyle = col;
    for (i = 0; i < 46; i++) { var sx = x0 + i * 6, sy = 176 + Math.sin(g / 700 + i * 0.35) * 5, rad = 7 - Math.abs(i - 30) / 8; if (rad < 2) rad = 2; disc(c, sx, sy, rad, lv); }
    if (u > 0.55 && (Math.floor(g / 900) % 5) !== 0) { var ex = x0 + 30 * 6 + 6, ey = 172 + Math.sin(g / 700 + 30 * 0.35) * 5; c.fillStyle = u > 0.85 ? COL.red : '#E8C040'; c.fillRect(R(ex), R(ey), 3, 1); c.fillRect(R(ex) + 1, R(ey) - 1, 1, 3); }
  }

  /* ============================================================ the reveal (drawn on the world canvas, after the near water) */
  var RAYS = 10;
  function rays(c, x, y, rad, col, a, lv) { for (var i = 0; i < RAYS; i++) { var an = a + i * Math.PI * 2 / RAYS; c.fillStyle = col; pline(c, x + Math.cos(an) * 8, y + Math.sin(an) * 8, x + Math.cos(an) * rad, y + Math.sin(an) * rad, i & 1 ? 1 : 2, lv); } }
  function drawReveal(c) {
    var rv = S.rv; if (!rv) return; var a = S.T - rv.T0, p = rv.ph, r = RAR[rv.rar], L = rv.rar, drift = KN.sail * 1.4 / 1000, i;
    var wx = function () { return Math.max(118, rv.wx); }, wy = 172;
    var cx, cy, open = false, sc = L >= 4 ? 3 : 2, itemOn = false;
    // 1: the clam pops out of the wreck and lands in the water
    if (a < p.land) { var q = a / p.land; cx = lerp(rv.x0, rv.wx, q); cy = lerp(rv.y0, wy, q) - Math.sin(Math.PI * q) * 30; A.clam(c, cx, cy, rv.rar, false); return; }
    // 2: the colour first: a glow in the water and a column of light
    if (a < p.haul) {
      var ca = a - p.land, cueMs = Math.max(1, p.cue - p.land), cu = clamp(ca / cueMs, 0, 1), x = wx(a);
      c.fillStyle = r.d; disc(c, x, wy + 2, 6 + cu * (6 + L * 3), 0.5); c.fillStyle = r.c; disc(c, x, wy + 2, 3 + cu * (3 + L * 2), 0.75);
      if (L >= 2) { var bh = R(eo(cu) * (40 + L * 26)), bw = 1 + L; c.fillStyle = r.d; c.fillRect(R(x - bw - 1), wy - bh, 2 * bw + 3, bh); c.fillStyle = r.c; c.fillRect(R(x - bw), wy - bh, 2 * bw + 1, bh); c.fillStyle = r.l; c.fillRect(R(x - Math.max(0, bw - 2)), wy - bh, Math.max(1, 2 * bw - 3), bh); }
      if (L >= 4) rays(c, x, wy, 14 + cu * 26, r.c, a / 500, 0.5);
      if (L >= 1) { var rp = rng(Math.floor(a / 70)); for (i = 0; i < 4 + L * 2; i++) { c.fillStyle = i & 1 ? r.l : r.c; c.fillRect(R(x - 10 + rp() * 20), R(wy - rp() * (10 + L * 14)), 1, 2); } }
      A.clam(c, x, wy + R(Math.sin(a / 120)), rv.rar, false);
      if (a < p.cue) return;
      // 3: the haul: a gull for small things, the net for epic and up; a mythical rises by itself
      var ha = (a - p.cue) / Math.max(1, p.haul - p.cue);
      if (rv.via === 'gull') {
        if (ha < 0.45) { var q1 = ha / 0.45; A.gull(c, lerp(40, x, eo(q1)), lerp(30, wy - 12, eo(q1)), Math.floor(a / 90) & 1, 1); }
        else { var q2 = (ha - 0.45) / 0.55, gx = lerp(x, RP.x, eo(q2)), gy = lerp(wy - 12, RP.y - 8, eo(q2)); A.clam(c, gx, gy + 10, rv.rar, false); A.gull(c, gx, gy, Math.floor(a / 70) & 1, 1); }
      } else if (rv.via === 'net') {
        var yx = 104, yy = 42;
        if (ha < 0.35) { var n1 = eo(ha / 0.35); A.net(c, yx, yy, lerp(yx + 10, x, n1), lerp(60, wy - 2, n1), false); }
        else if (ha < 0.7) { var n2 = ei((ha - 0.35) / 0.35), nx = lerp(x, yx + 16, n2), ny = lerp(wy - 2, 52, n2); A.clam(c, nx, ny + 2, rv.rar, false); A.net(c, yx, yy, nx, ny, true); }
        else { var n3 = (ha - 0.7) / 0.3; A.net(c, yx, yy, yx + 16, 52, false); A.clam(c, lerp(yx + 16, RP.x, eo(n3)), lerp(54, RP.y, eo(n3)) - Math.sin(Math.PI * n3) * 16, rv.rar, false); }
      } else {   // rise: the mythical lifts out of the water in its own pillar
        var qy = eo(ha); A.clam(c, lerp(x, RP.x, qy), lerp(wy, RP.y, qy), rv.rar, false);
      }
      return;
    }
    // 4: it opens: ring, rays, the item; the rarity word for epic and up
    cx = RP.x; cy = RP.y; open = true; itemOn = true;
    var oa = a - p.haul;
    if (oa < 160) { c.fillStyle = r.c; ring(c, cx, cy, 6 + oa / 4, 3, 1, 1); }
    rays(c, cx, cy, 22 + L * 7 + Math.sin(a / 200) * 2, r.c, a / 900, L >= 3 ? 1 : 0.5);
    c.fillStyle = r.d; disc(c, cx, cy, 13 + L, 0.5);
    if (a < p.tell) A.clam(c, cx, cy + 14 + R(oa / 40), rv.rar, true);
    // 5: the second luck: a neutral tell, then the result (honest: it never shows a luck that is not coming)
    var lucky = rv.luck && a >= p.tell + 300, ta = a - p.tell, jig = a >= p.tell && a < p.tell + 300 ? ((Math.floor(ta / 45) & 1) ? 1 : -1) : 0;
    var golden = lucky && rv.luck === 'golden' && (a - p.tell - 300) > 120, giant = lucky && rv.luck === 'giant';
    var isc = sc + (giant ? (a - p.tell - 300 < 120 ? 1 : 2) : 0);
    var fq = a >= p.luck ? clamp((a - p.luck) / KN.rv.fly, 0, 1) : 0;
    if (fq > 0) { cx = lerp(RP.x, HX, ei(fq)); cy = lerp(RP.y, GY - 34, ei(fq)) - Math.sin(Math.PI * fq) * 20; isc = Math.max(1, R(lerp(isc, 1, fq))); }   // brief 035: the drop goes ON the hero (no book)
    if (oa < 120) isc = Math.max(1, isc - 1);
    A.item(c, rv.item, cx + jig, cy - R(Math.sin(a / 260) * 2 * (1 - fq)), isc, rv.rar, golden);
    if (a >= p.tell && a < p.tell + 300) { for (i = 0; i < 3; i++) { var on = ta > i * 90; c.fillStyle = on ? COL.pale : '#3A4680'; disc(c, cx - 10 + i * 10, cy + 8 * sc + 6, 2, 1); } var sw = R(lerp(cx - 20, cx + 20, ta / 300)); c.fillStyle = '#FFFFFF'; for (i = -6; i <= 6; i++) dpx(c, sw + i * 0.4, cy + i, 1, 1); }
    if (lucky && fq === 0) {
      var la = a - p.tell - 300;
      if (rv.luck === 'shiny') { for (i = 0; i < 6; i++) { var an = la / 300 + i * Math.PI / 3, rr = 16 + sc * 4; c.fillStyle = i & 1 ? '#FFFFFF' : r.l; var sx = cx + Math.cos(an) * rr, sy = cy + Math.sin(an) * rr * 0.8, z = (Math.floor(la / 80 + i) & 1) ? 2 : 1; c.fillRect(R(sx) - z, R(sy), 2 * z + 1, 1); c.fillRect(R(sx), R(sy) - z, 1, 2 * z + 1); } }
      if (rv.luck === 'golden' && la < 200) { c.fillStyle = COL.goldL; ring(c, cx, cy, 8 + la / 5, 2, 1, 1); }
      if (rv.luck === 'golden') { var rg = rng(Math.floor(la / 60)); for (i = 0; i < 8; i++) { c.fillStyle = i & 1 ? COL.gold : COL.goldL; c.fillRect(R(cx - 24 + rg() * 48), R(cy - 24 + rg() * 48), 1, 1); } }
      if (giant && la < 160) { c.fillStyle = r.l; ring(c, cx, cy, 20 + la / 4, 2, 1, 1); }
    }
  }
  function revealWords() {   // brief 035: no words in the reveal (the colour does the work)
    return; var rv = S.rv; if (!rv) return; var a = S.T - rv.T0, p = rv.ph, r = RAR[rv.rar];
    if (rv.rar >= 3 && a >= p.haul && a < p.luck) { var oa = a - p.haul, s = rv.rar >= 5 ? 22 : rv.rar >= 4 ? 17 : 14, pop = oa < 90 ? 1.25 : 1; textOn(r.n, RP.x, RP.y + 30 + (rv.rar >= 4 ? 4 : 0), R(s * pop), r.c); }
    if (rv.luck && a >= p.tell + 300 && a < p.luck + 100) { var la = a - p.tell - 300, s2 = la < 90 ? 18 : 15; textOn(rv.luck.toUpperCase() + '!', RP.x, RP.y - 30, s2, rv.luck === 'golden' ? COL.gold : rv.luck === 'shiny' ? '#FFFFFF' : r.l); }
  }

  /* ============================================================ the roll on the deck */
  function drawRoll(c) {
    var r = S.roll; if (!r) return; var a = S.T - r.T0, st = rollAt(a), i, k, lid = 0, cx = CHX, by = GY + S.bob;
    if (st.name === 'haul') { var q = st.a / st.d, yx = 136, yy = 22 + S.bob; var nx = q < 0.5 ? lerp(FX - 30, yx + 6, eo(q * 2)) : lerp(yx + 6, cx, eo(q * 2 - 1)), ny = q < 0.5 ? lerp(FGY, 52, eo(q * 2)) : lerp(52, by, ei(q * 2 - 1)); A.net(c, yx, yy, nx, ny - 30, true); A.chest(c, nx, ny, 2, 0, true); return; }
    var rattle = /^r/.test(st.name) ? st.a / st.d : 0, shk = rattle ? ((Math.floor(st.a / 40) & 1) ? 1 : -1) * (1 + Math.floor(rattle * 2)) : 0;
    var broken = st.i >= 3 ? 1 : 0; if (st.i >= 5) broken = 2; if (st.i >= 7) broken = 3;
    var glow = broken ? ROLLC[broken - 1] : null;
    if (st.name === 'open' || st.name === 'rise' || st.name === 'fly') lid = st.name === 'open' ? eo(st.a / st.d) * 10 : 10;
    if (glow) { c.fillStyle = glow.d; disc(c, cx, by - 14, 26 + broken * 5, 0.25); c.fillStyle = glow.c; for (k = 0; k < 6 + broken * 3; k++) { var rg = rng(k + Math.floor(a / 90)); c.fillRect(R(cx - 24 + rg() * 48), R(by - 34 + rg() * 30), 1, 2); } }
    if (st.name === 'rise' || st.name === 'open') { var bh = st.name === 'open' ? R(eo(st.a / st.d) * 150) : 150; c.fillStyle = RAR[4].d; c.fillRect(cx - 12, by - 20 - bh, 25, bh); c.fillStyle = RAR[4].c; c.fillRect(cx - 9, by - 20 - bh, 19, bh); c.fillStyle = RAR[4].l; c.fillRect(cx - 4, by - 20 - bh, 9, bh); rays(c, cx, by - 40, 56, RAR[4].c, a / 700, 0.5); }
    A.chest(c, cx + shk, by, 2, lid * 2, true);
    // four locks on the front: blue, purple, gold, the bone skull (it holds: a legendary was one step from mythical)
    for (k = 0; k < 4; k++) { var lx = cx - 19 + k * 11 + shk, ly = by - 13, gone = k < broken;
      if (gone) { var ba = a - rollStart(['b1', 'b2', 'b3'][k]); if (ba < 600) { c.fillStyle = ROLLC[k].c; c.fillRect(R(lx + ba * 0.08 * (k - 1.5)), R(ly - ba * 0.12 + ba * ba * 0.0004), 5, 5); } continue; }
      var hot = st.name === 'r' + (k + 1); c.fillStyle = COL.ink; c.fillRect(lx - 1, ly - 1, 8, 8); c.fillStyle = k === 3 ? (hot && (Math.floor(st.a / 70) & 1) ? RAR[5].c : '#E8E0D0') : hot ? COL.pale : '#8A8A9A'; c.fillRect(lx, ly, 6, 6); c.fillStyle = COL.ink; c.fillRect(lx + 2, ly + 3, 2, 2); if (k === 3) { c.fillRect(lx + 1, ly + 1, 1, 2); c.fillRect(lx + 4, ly + 1, 1, 2); } }
    if (st.name === 'rise' || st.name === 'fly') {
      var fx2 = cx, fy2 = lerp(by - 14, 58, eo(st.name === 'rise' ? st.a / st.d : 1)), isc = 3;
      if (st.name === 'fly') { var q3 = st.a / st.d, ic = iconPos(2); fx2 = lerp(cx, ic.x + 14, ei(q3)); fy2 = lerp(58, ic.y + 14, ei(q3)) - Math.sin(Math.PI * q3) * 30; isc = q3 > 0.6 ? 1 : 2; }
      A.item(c, 'storm', fx2, fy2, isc, 2, false);
    }
  }

  /* ============================================================ HUD: book, ribbon, counter, icons, boss and raid bars */
  var ICS = 28, ICG = 4;
  function iconPos(i) { return { x: 266 + i * (ICS + ICG), y: 148 }; }
  function perimeter(n) { var o = [], lo2 = -3, hi = n + 1, m = n / 2, i; for (i = m; i <= hi; i++) o.push([i, lo2]); for (i = lo2; i <= hi; i++) o.push([hi, i]); for (i = hi; i >= lo2; i--) o.push([i, hi]); for (i = hi; i >= lo2; i--) o.push([lo2, i]); for (i = lo2; i < m; i++) o.push([i, lo2]); return o; }
  var PERIM = null;
  function drawIcons(c) {
    PERIM = PERIM || perimeter(ICS);
    KN.order.forEach(function (n, i) {
      if (!skillOn(n)) return; var ap = S.T - S.skOn[n];
      var p = iconPos(i), x = p.x, y = p.y, rdy = ready(n), cd = KN.cd[n] * (S.mode !== 'farm' ? 0.6 : 1), left = Math.max(0, (S.cdEnd[n] || 0) - S.G), prog = 1 - clamp(left / cd, 0, 1), pa = S.T - (S.pop[n] || -9999);
      var pop = pa < 160 ? -2 : pa < 260 ? -1 : 0, nxt = KN.order[S.nextSkill] === n, da = S.T - (S.deny[n] || -9999), pr = S.T - (S.press[n] || -9999), ult = n === 'ult';
      if (pr < 110) pop = 1;
      if (ap < 220) { pop = -3; c.fillStyle = COL.gold; ring(c, x + ICS / 2, y + ICS / 2, 10 + ap / 10, 1, 1, 0.5); }
      if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;
      c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + pop, ICS + 2, ICS + 2);
      c.fillStyle = rdy ? (ult ? '#5A3A10' : '#2A3A78') : '#151C3A'; c.fillRect(x, y + pop, ICS, ICS);
      var key = n === 'fruit' ? S.fruitKind === 'storm' ? 'storm' : 'fruit' : n;
      A.map(c, A.ICONS[key], x + 2, y + 2 + pop, 2, key === 'storm' ? A.ICOL_STORM : key === 'fruit' ? A.ICOL_FRUIT : A.ICOL);
      if (!rdy) { c.fillStyle = 'rgba(8,6,18,0.7)'; for (var yy = 0; yy < ICS; yy += 2) for (var xx = 0; xx < ICS; xx += 2) { var an = Math.atan2(xx - ICS / 2 + 1, -(yy - ICS / 2 + 1)); an = (an + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2); if (an > prog) c.fillRect(x + xx, y + yy + pop, 2, 2); } }
      var bc = rdy ? ((Math.floor(S.T / 220) & 1) && nxt ? COL.pale : COL.gold) : '#3A4680';
      if (pa < 120 || pr < 110) bc = COL.pale;
      if (da < 320) { var pulse = (Math.floor(da / 80) & 1) === 0; c.fillStyle = pulse ? COL.pale : (SKILL[key === 'storm' ? 'storm' : n] || SKILL.fruit).col; var np = Math.round(PERIM.length * prog); for (var k2 = 0; k2 < np; k2++) c.fillRect(x + PERIM[k2][0], y + pop + PERIM[k2][1], 2, 2); }
      c.fillStyle = bc; c.fillRect(x, y + pop, ICS, 1); c.fillRect(x, y + ICS - 1 + pop, ICS, 1); c.fillRect(x, y + pop, 1, ICS); c.fillRect(x + ICS - 1, y + pop, 1, ICS);
      if (ult && rdy) { c.fillStyle = COL.gold; ring(c, x + ICS / 2, y + ICS / 2 + pop, 17 + (Math.floor(S.T / 150) % 3), 1, 1, 0.5); }
      if (pa < 260) { c.fillStyle = (SKILL[key === 'storm' ? 'storm' : n] || SKILL.fruit).col; ring(c, x + ICS / 2, y + ICS / 2 + pop, 14 + pa / 16, 1, 1, pa > 160 ? 0.5 : 1); }
      if (key === 'storm' && S.T - (S.pop.fruit || 0) < 1400 && S.rollDone) { c.fillStyle = RAR[4].c; ring(c, x + ICS / 2, y + ICS / 2, 16 + (S.T - S.pop.fruit) / 60, 2, 1, 0.5); }
    });
  }
  function drawBook(c) {
    var x = 30, y = 22, pa = S.T - S.bookBump < 0 ? 9999 : S.T - S.bookBump, b = pa < 300 ? -R(3 * Math.sin(Math.PI * pa / 300)) : 0, op = S.T - (S.bookTap || -9999);
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + b, 19, 16);
    c.fillStyle = COL.pale; c.fillRect(x + 2, y + 1 + b, 15, 13); c.fillStyle = '#C9B890'; for (var pl = 0; pl < 6; pl++) c.fillRect(x + 3, y + 2 + pl * 2 + b, 14, 1);
    c.fillStyle = '#6B4428'; c.fillRect(x, y + b, 15, 13); c.fillStyle = '#4A2E1A'; c.fillRect(x, y + b, 3, 13); c.fillStyle = '#8A5A34'; c.fillRect(x + 3, y + b, 12, 1);
    c.fillStyle = COL.gold; c.fillRect(x + 5, y + 2 + b, 8, 1); c.fillRect(x + 5, y + 10 + b, 8, 1); c.fillStyle = COL.goldL; c.fillRect(x + 8, y + 5 + b, 2, 1); c.fillRect(x + 7, y + 6 + b, 4, 1); c.fillRect(x + 8, y + 7 + b, 2, 1);
    if (pa < 500) { c.fillStyle = COL.goldL; ring(c, x + 8, y + 6, 10 + pa / 40, 1, 1, pa > 300 ? 0.5 : 1); }
    // pips: row 1 = the enemies met (violet = a variant), row 2 = the drops by rarity
    var ids = SEAFOES[S.sea % 3], row1 = [ids[0], ids[1], ids[2], ids[3], '*', '*2'], px0 = x + 21;
    c.fillStyle = COL.ink; c.fillRect(px0 - 1, y - 1, BOOKROW * 6 + 1, 14);
    for (var q = 0; q < BOOKROW; q++) {
      var k1 = row1[q], got1 = k1 === '*' ? Object.keys(S.book).some(function (kk) { return /\*$/.test(kk); }) : k1 === '*2' ? Object.keys(S.book).filter(function (kk) { return /\*$/.test(kk); }).length > 1 : !!S.book[k1];
      var jig = op < 400 && Math.floor(op / 60) % BOOKROW === q ? -1 : 0;
      c.fillStyle = got1 ? (q >= 4 ? VLOOK.ring : COL.pale) : op < 400 ? '#3A4680' : '#26306A'; c.fillRect(px0 + q * 6, y + jig, 5, 5);
      var rr = q + 1 <= 5 ? q + 1 : 0, got2 = q < 5 && !!S.book['drop' + (q + 1)];
      if (q === 5) got2 = S.drops.some(function (d) { return d.luck; });
      c.fillStyle = got2 ? (q === 5 ? COL.gold : RAR[rr].c) : op < 400 ? '#3A4680' : '#26306A'; c.fillRect(px0 + q * 6, y + 7 + jig, 5, 5);
      if (got2) { c.fillStyle = '#FFFFFF'; c.fillRect(px0 + q * 6, y + 7 + jig, 1, 1); }
    }
    S.bookFly = S.bookFly.filter(function (f) { var a = S.T - f.T0; if (a > 600) return false; var u = ei(a / 600), fx = lerp(f.x, x + 8, u), fy = lerp(f.y, y + 6, u) - Math.sin(Math.PI * a / 600) * 30; c.fillStyle = f.col; disc(c, fx, fy, 2, 1); c.fillStyle = COL.pale; c.fillRect(R(fx), R(fy), 1, 1); return true; });
  }
  function drawCounter(c) {
    var s = S.T - S.bump < 90 ? 3 : 2, str = String(S.coinTotal), cx = 386, cy = 28;
    c.fillStyle = COL.goldD; disc(c, cx, cy, 5, 1); c.fillStyle = COL.gold; disc(c, cx - 1, cy - 1, 4, 1); c.fillStyle = COL.goldL; c.fillRect(cx - 2, cy - 3, 2, 1);
    A.digits(c, str, cx - 10 - str.length * 4 * s, cy - Math.floor(5 * s / 2), s, COL.gold, COL.orange, false);
  }
  /* the stage ribbon: a sea chart that slides by; our ship fixed, the boss island and the Sea King's crown ahead; the King's clock */
  function drawRibbon(c) {
    var x0 = 116, x1 = 306, y = 26, m = M(), i, shipX = 132;
    c.fillStyle = COL.ink; c.fillRect(x0 - 2, y - 6, x1 - x0 + 4, 13); c.fillStyle = '#20284E'; c.fillRect(x0, y - 5, x1 - x0, 11);
    var off = (S.scroll * 0.5) % 24; c.fillStyle = '#5A6AA8';
    for (i = 0; i < 12; i++) { var tx = R(x0 + 24 * i - off + 24); if (tx < x0 + 1 || tx > x1 - 2) continue; c.fillRect(tx, y, 2, 1); }
    // flags: one every 10 s of sailing; passed ones gold
    var per = KN.sail * 10, ff = Math.floor(S.scroll / per);
    for (i = -1; i < 6; i++) { var fsc = (ff + i) * per, fxp = R(shipX + (fsc - S.scroll) * 0.5); if (fxp < x0 + 2 || fxp > x1 - 6) continue; var passed = fxp <= shipX; c.fillStyle = COL.ink; c.fillRect(fxp, y - 4, 1, 8); c.fillStyle = passed ? COL.gold : '#8A9AC8'; c.fillRect(fxp + 1, y - 4, 3, 2); }
    if (ff !== S.flagN) { if (S.flagN !== undefined) { S.stagePop = S.T; S.flagsPassed++; } S.flagN = ff; }
    // boss island marker: approaches the ship as the island grows on the horizon
    if (!S.bossBeaten) { var bx = R(lerp(shipX, x1 - 22, clamp((KN.bossAt - m) / KN.bossAt, 0, 1))); c.fillStyle = COL.ink; c.fillRect(bx - 4, y - 4, 9, 8); c.fillStyle = '#5A5468'; c.fillRect(bx - 3, y - 1, 7, 4); c.fillStyle = COL.red; c.fillRect(bx, y - 4, 3, 2); c.fillStyle = COL.ink; c.fillRect(bx - 1, y - 4, 1, 4); }
    // our ship (fixed): it moves, the chart slides
    c.fillStyle = COL.ink; c.fillRect(shipX - 5, y - 4, 11, 9); c.fillStyle = COL.wood; c.fillRect(shipX - 4, y + 1, 9, 3); c.fillStyle = '#E6DABC'; c.fillRect(shipX - 2, y - 3, 5, 4); c.fillStyle = COL.teal; c.fillRect(shipX - 2, y - 1, 5, 1);
    if (S.T - S.stagePop < 400) { c.fillStyle = COL.gold; ring(c, shipX, y, 6 + (S.T - S.stagePop) / 50, 1, 1, 0.5); }
    // the Sea King: a crown and a clock that empties by 1:20
    var kx = x1 + 12, ky = y, left = S.raid ? 0 : clamp(1 - m / KN.raidAt, 0, 1), red = left < 0.15 || S.raid;
    c.fillStyle = COL.ink; disc(c, kx, ky, 10, 1); c.fillStyle = '#2A1020'; disc(c, kx, ky, 9, 1);
    c.fillStyle = red && (Math.floor(S.T / 250) & 1) ? COL.red : '#C03050';
    for (var yy = -9; yy <= 9; yy++) for (var xx = -9; xx <= 9; xx++) { if (xx * xx + yy * yy > 81) continue; var an = (Math.atan2(xx, -yy) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2); if (an < left) c.fillRect(kx + xx, ky + yy, 1, 1); }
    A.map(c, ['k.kk.kk.k', 'kakkakkak', 'kaaaaaaak', 'kgggggggk', 'kkkkkkkkk'], kx - 9, ky - 3, 2, { k: COL.ink, a: COL.gold, g: COL.goldD });
  }
  function drawStrength(c) {   // before the boss: your strength (gold) against his (red); yours is longer: winnable
    if (!S.panel || S.ink || S.rv && S.rv.rar >= 4 && S.T - S.rv.T0 < S.rv.ph.luck) return; var a = S.T - S.panel.T0, u = eo(a / 900), y = 38, x0 = 150, w = 120;
    if (S.mode !== 'farm' && S.mode !== 'boss') return;
    if (S.boss) return;
    c.fillStyle = COL.ink; c.fillRect(x0 - 16, y - 2, w + 20, 21);
    c.fillStyle = '#1B2350'; c.fillRect(x0 - 15, y - 1, w + 18, 19);
    c.save(); c.beginPath(); c.rect(x0 - 14, y, 10, 8); c.clip(); P.draw(c, hero, x0 - 23, y - 6, { size: 'bust', k: 1 }); c.restore();
    c.fillStyle = COL.ink; c.fillRect(x0, y + 1, w + 1, 6); c.fillStyle = COL.gold; c.fillRect(x0, y + 2, R(w * u), 4); c.fillStyle = COL.goldL; c.fillRect(x0, y + 2, R(w * u), 1);
    A.map(c, ['.kkkk.', 'kwwwwk', 'kwkkwk', 'kwwwwk', '.kwwk.'], x0 - 13, y + 10, 1, { k: COL.ink, w: '#FFE0E0' });
    c.fillStyle = COL.ink; c.fillRect(x0, y + 10, w + 1, 6); c.fillStyle = COL.red; c.fillRect(x0, y + 11, R(w * 0.74 * u), 4); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y + 11, R(w * 0.74 * u), 1);
    if (u >= 1 && (Math.floor(S.T / 300) & 1)) { c.fillStyle = COL.goldL; c.fillRect(x0 + R(w * 0.74), y + 1, 1, 15); }
  }
  function drawBigBar(c) {
    var f = null, hp = 0, col = COL.red, wide = 160, x0 = 131, y = 36;
    if (S.boss && (S.mode === 'boss' || S.mode === 'won' && S.T - S.winT < 1100)) { f = S.boss; hp = bossLeft() / KN.bossHp; }
    if (S.raid && (!S.raid.won || S.T - S.raid.wonT < 1100)) { f = S.raid.king; hp = kingLeft() / KN.kingHp; col = '#C03050'; wide = 200; x0 = 111; }
    if (!f) return;
    var hb = S.T - (S.bossHitT || -999) < 80 || S.raid && S.T - (S.raid.hitT || -999) < 80;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 1, wide + 2, 7); c.fillStyle = '#2A1020'; c.fillRect(x0, y, wide, 5);
    c.fillStyle = col; c.fillRect(x0, y, R(wide * hp), 5); c.fillStyle = '#FF7A9C'; c.fillRect(x0, y, R(wide * hp), 1); if (hb) { c.fillStyle = COL.pale; c.fillRect(x0 + R(wide * hp) - 3, y, 3, 5); }
    if (S.raid && f === S.raid.king) {   // six heroes share it: six pips under the bar
      for (var i = 0; i < 6; i++) { var cc = i ? ALLY[i - 1].col : COL.cyan; c.fillStyle = COL.ink; c.fillRect(x0 + 60 + i * 14 - 1, y + 7, 10, 6); c.fillStyle = cc; c.fillRect(x0 + 60 + i * 14, y + 8, 8, 4); }
      var r = S.raid, ch = S.T - r.chainT < KN.chainWindow && S.T - r.lockT > KN.chainLock ? r.chain : 0;
      for (i = 0; i < KN.chainNeed; i++) { c.fillStyle = COL.ink; c.fillRect(x0 + 62 + i * 16, y + 15, 12, 5); c.fillStyle = i < ch ? COL.gold : '#3A4680'; c.fillRect(x0 + 63 + i * 16, y + 16, 10, 3); }
    }
  }
  /* the crew cut-in (x5 CHAIN): six faces in one band */
  function crewCut(age) {
    var y0 = 62, h = 60, ix = age < 90 ? R(lerp(-W, 0, eo(age / 90))) : age > 660 ? R(lerp(0, W, ei((age - 660) / 100))) : 0;
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6); L.fillStyle = '#3A1050'; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#5A2070'; for (var i = 0; i < 12; i++) { var sx = ((i * 47 + age * 1.4) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 34 + (i * 11) % 30, 2); }
    L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var faces = [hero].concat(ALLY.map(function (a) { return a.h; }));
    faces.forEach(function (fh, k) { var fa = age - k * 45; if (fa < 0) return; var bx = ix + 34 + k * 60 + R(fa < 100 ? (1 - eo(fa / 100)) * 30 : 0), cc = k ? ALLY[k - 1].col : COL.cyan; L.fillStyle = cc; L.fillRect(bx - 3, y0 + 2, 56 + 6, h - 4); L.fillStyle = COL.ink; L.fillRect(bx - 1, y0 + 4, 56 + 2, h - 8); L.save(); L.beginPath(); L.rect(bx, y0 + 5, 56, h - 10); L.clip(); P.draw(L, fh, bx, y0 + 2, { size: 'bust', k: 2 }); L.restore(); });
  }
  function cutin(age) {   // the ultimate's band (seatoy)
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, y0 = 64, h = 58; ix = R(ix);
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6); L.fillStyle = COL.redD; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#A3202E'; for (var i = 0; i < 11; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var bx = ix + 40 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0);
    L.fillStyle = COL.ink; L.fillRect(bx - 2, y0 + 2, 60, h - 4);
    L.save(); L.beginPath(); L.rect(bx - 2, y0 + 2, 60, h - 4); L.clip(); P.draw(L, hero, bx - 2, y0 - 2, { size: 'bust', k: 2 }); L.restore();
  }

  /* ============================================================ the renderer */
  function textOn(s, x, y, size, col) {   // x, y, size in ART pixels; drawn on the display canvas with Jersey 25 and a whole-pixel outline
    var fs = R(size * K); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle';
    var o = Math.max(2, R(fs / 12)), X0 = R(x * K), Y0 = R(y * K); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0); S.texts.push({ s: s, px: fs / K * (disp.getBoundingClientRect().width / (W * K)) * K });
  }
  function coinAt(cn, g2) { var a = g2 - cn.g0; if (a < 0 || cn.got) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, 386, e), y: lerp(by, 28, e) - Math.sin(Math.PI * q) * 20 }; }
  function drawPose(h, p, black) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: black ? null : p.outline, mode: black ? 'fill:' + COL.ink : '' }); }
  function ghosts(fn, h, g, col, n) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 1; i <= (n || 2); i++) { var p = fn(g - i * 30); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; lastX = p.x; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
  function smearLines(p) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function drawNum(n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 260 ? (n.s >= 4 ? 0.00008 : 0.0002) * (a - 260) * (a - 260) : 0), x = n.x + a * 0.012;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    A.digits(X, n.v, x, Math.max(46, y - s * 2.5), s, n.col, n.shade, true);
  }
  var SIL = null;
  function shipSil() { if (SIL) return SIL; var sh = A.ship(1, COL.teal, COL.teal), k = A.cv(sh.c.width, sh.c.height); k[1].drawImage(sh.c, 0, 0); k[1].globalCompositeOperation = 'source-in'; k[1].fillStyle = COL.ink; k[1].fillRect(0, 0, sh.c.width, sh.c.height); SIL = k[0]; return SIL; }
  function inkBg(sc, g) {   // paper and ink: the horizon, the boss island, a few strokes of sea
    X.fillStyle = COL.ink; X.fillRect(0, HZ, W, 1);
    var isl = islandNow(); if (isl.x > -200) { var bi = A.bossIsland(isl.h); if (!bi.sil) { var k = A.cv(bi.c.width, bi.c.height); k[1].drawImage(bi.c, 0, 0); k[1].globalCompositeOperation = 'source-in'; k[1].fillStyle = COL.ink; k[1].fillRect(0, 0, bi.c.width, bi.c.height); bi.sil = k[0]; } X.drawImage(bi.sil, R(isl.x - bi.cx), HZ + 2 - bi.base); }
    var r = rng(9); for (var i = 0; i < 40; i++) { var y = HZ + 4 + Math.floor(r() * (H - HZ - 6)), len = 4 + R(r() * 16), x = ((r() * 900 - sc * (0.3 + (y - HZ) / 60)) % 470 + 470) % 470 - 30; X.fillRect(R(x), y, len, 1); }
    X.fillRect(0, WL, W, 1);
  }
  function inkify() {   // the mythical stop: the world becomes paper and ink (the colour is added back after, only on the drop)
    var im = X.getImageData(0, 0, W, H), d = im.data;
    for (var i = 0; i < d.length; i += 4) { var l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (l < 70) { d[i] = 0x14; d[i + 1] = 0x0C; d[i + 2] = 0x1C; } else { d[i] = 0xEF; d[i + 1] = 0xE6; d[i + 2] = 0xCF; } }
    X.putImageData(im, 0, 0);
  }
  /* ============================================================ brief 035: THE FIVE OPENINGS (each 20 s real), then the same normal fight */
  var OPS = [null,
    { name: 'POWER', what: 'O1 power fantasy first: one tap, 99999, then the joke: 1' },
    { name: 'SEA KING', what: 'O2 cold open: the Sea King is already here; one blow; he dives; it will be back' },
    { name: 'THE ROLL', what: 'O3 the roll first: an open barrel, tap, the colour climbs, a new move, use it' },
    { name: 'SILENCE', what: 'O4 silence: hero, one enemy, one button; the rest arrives one piece at a time' },
    { name: 'SURROUNDED', what: 'O5 you start surrounded; one tap clears the deck' }];
  function once(k, cond, fn) { if (cond && !S.fired[k]) { S.fired[k] = 1; fn(); } }
  function firstReward(what) { if (!S.rewardDone) { S.rewardDone = true; note('reward', what); } }
  function skillOn(n) { return !!S.skOn[n] && S.T >= S.skOn[n]; }
  function lay(k) { var t = S.lay[k]; return t != null && S.T >= t; }
  function layU(k) { var t = S.lay[k]; return t == null ? 0 : clamp((S.T - t) / 700, 0, 1); }
  function enemyX() { return S.enemyIn == null ? W + 300 : R(lerp(W + 40, EX0, eo(clamp((S.T - S.enemyIn) / 1600, 0, 1)))); }
  function ask(name, x, y, r, fn, grace) { S.ask = { name: name, T0: S.T, x: x, y: y, r: r, fn: fn, grace: grace || KN.askGrace }; note(S.askedOnce ? 'askAgain' : 'ask', name); S.askedOnce = true; }
  function answer(how) { var k = S.ask; if (!k) return; S.ask = null; note('answer', k.name + ':' + how); snd('ui_tap', how === 'tap' ? 0.5 : 0.2); k.fn(how); }
  function bigPos(n) { var p = iconPos(KN.order.indexOf(n)); return { x: Math.min(370, p.x + ICS / 2), y: 154 }; }
  function rowOn(list) { list.forEach(function (n, k) { if (!S.skOn[n]) S.skOn[n] = S.T + k * 140; if ((S.cdEnd[n] || 0) > 1e8) S.cdEnd[n] = S.G + 1500 + k * 900; }); }
  function toFarm() { S.mode = 'farm'; S.anchor = false; S.spawnOk = true; S.leapOk = true; if (S.enemyIn == null) S.enemyIn = S.T; }
  function landNow(f) { f.x = FX; f.leap = { g0: S.G - 1, ms: 1, x0: FX, y0: FGY, x1: FX, y1: FGY, h: 0 }; f.arrG = S.G; }
  function toFight() {   // 0:20 in every opening: the same normal fight from here on
    note('fight'); S.fightOn = true; toFarm(); S.dmgScale = 1; S.ramp = null; S.joke = 0; S.aura = null; S.danger = false; S.hud.counter = true; S.barrel = null;
    Object.keys(S.lay).forEach(function (k) { if (S.lay[k] == null || S.lay[k] > S.T) S.lay[k] = S.T; });
    if (S.ask) answer('auto');
    rowOn(KN.order); [800, 2400, 4000, 9000].forEach(function (d, i) { S.cdEnd[KN.order[i]] = S.G + d; });   // the same cooldowns in every opening
  }
  function opStep(m) { if (S.fightOn) return; if (m >= KN.fightAt) return toFight(); OPF[S.opN](m); }
  var OPF = [null,
    function o1(m) {   // POWER: one tap = 99999 on all three; the power leaves for the island; then "1"
      once('foes', true, function () { for (var i = 0; i < 3; i++) { var f = spawnFoe(); if (i === 0) landNow(f); else f.x = RX0 + (i - 1) * RGAP; } S.aura = { T0: S.T }; S.anchor = false; });
      once('ask', m >= 0.6, function () { var b = bigPos('ult'); S.skOn.ult = S.T; ask('ult', b.x, b.y, 24, mega); });
      if (!S.megaT) return;
      once('drain', S.T > S.megaT + 2600, function () { S.drain = { T0: S.T }; S.aura = null; S.dmgScale = 0.04; S.cdEnd.ult = S.G + 15000; snd('reveal_low', 0.5); note('drain'); });
      once('joke', S.T > S.megaT + 3700, function () { S.joke = 3; var f = spawnFoe(); f.x = RX0; f.hpLeft = 4; S.jokeFoe = f; S.mode = 'farm'; S.leapOk = true; S.spawnOk = false; });
      if (S.jokeFoe && S.jokeFoe.doomed && !S.jokeDead) S.jokeDead = S.T;
      once('farm', S.jokeDead && S.T > S.jokeDead + 500, function () { toFarm(); rowOn(['style', 'weapon', 'fruit']); S.ramp = { T0: S.T, T1: S.cycleT0 + 19500 }; });
    },
    function o2(m) {   // SEA KING: he is already here; one blow; he dives; IT WILL BE BACK
      once('king', true, function () { S.anchor = true; S.sailK = 0; S.enemyIn = null; S.lay.enemy = null;
        if (!KINGH) { var b0 = P.boss('leviathan'); KINGH = { rc: b0.rc, kind: 'boss', id: 'leviathan', full: true }; }
        var k = new Foe(KINGH, 'king'); k.big = 1; k.id = 'king'; k.x = 318; k.hx = 0; k.hy = 60; k.by = WL + 8; k.arrG = S.G; k.rise = S.G - 1400; S.foes.push(k); S.king = k; });
      once('roar', m >= 0.3, function () { shake(6, 600, 'xy'); snd('thunder', 0.5); S.roarT = S.T; });
      once('ask', m >= 1.0, function () { var b = bigPos('weapon'); S.skOn.weapon = S.T; ask('weapon', b.x, b.y, 24, function () { S.strikeT = S.T; S.dmgScale = 55; actSkill('weapon', S.king); ev(S.G + 900, function () { S.dmgScale = 1; }); }); });
      if (!S.strikeT) return;
      once('roar2', S.T > S.strikeT + 1300, function () { shake(5, 500, 'xy'); snd('thunder', 0.4, 0.8); S.roarT = S.T; });
      once('dive', S.T > S.strikeT + 2000, function () { S.king.dive = S.G; snd('splash', 0.7); shake(8, 800, 'xy'); S.fx.push({ type: 'splash', g0: S.G + 200, x: 330, y: RAILB - 2, n: 40, sp: 220, r: 60, seed: 21, life: 900 }); note('dive'); });
      once('gone', S.T > S.strikeT + 2900, function () { S.king.removed = true; S.shadowOn = S.T; S.anchor = false; S.lay.enemy = S.T; S.enemyIn = S.T; });
      once('farm', S.T > S.strikeT + 3300, function () { toFarm(); rowOn(['style', 'fruit', 'ult']); });
    },
    function o3(m) {   // THE ROLL: an open barrel; tap; the colour climbs to gold; the move flies into its slot; the first boarder gets it
      once('barrel', true, function () { S.barrel = { T0: S.T }; S.anchor = false; });
      once('ask', m >= 0.6, function () { ask('barrel', CHX, GY - 12, 22, function () { S.climb = { T0: S.T }; note('climb'); }); });
      if (!S.climb) return; var a = S.T - S.climb.T0;
      for (var i = 0; i < 5; i++) once('c' + i, a >= i * CL.step, (function (k) { return function () { snd(k ? RSND[Math.min(5, k + 1)] : 'ding', 0.5, 1 + k * 0.06); if (k === 4) { shake(5, 400, 'xy'); S.flashes.push({ T0: S.T, dur: 70, col: RAR[4].l, kind: 'screen' }); } }; })(i));
      once('boarder', a >= CL.land - 1300, function () { var f = spawnFoe(); f.x = RX0 + 60; S.leapOk = true; });
      once('land', a >= CL.land, function () { S.fruitKind = 'storm'; S.skOn.fruit = S.T; S.pop.fruit = S.T; S.cdEnd.fruit = S.G; firstReward('move'); snd('stash', 0.5); note('move'); });
      once('ask2', a >= CL.land + 250, function () { var b = bigPos('fruit'); ask('fruit', b.x, b.y, 24, function () { var f = front(); if (f) actSkill('fruit', f); S.stormT = S.T; }, 1200); });
      once('farm', S.stormT && S.T > S.stormT + 1300, function () { toFarm(); rowOn(['style', 'weapon', 'ult']); S.barrel = null; });
    },
    function o4(m) {   // SILENCE: hero, one enemy, one button; then one piece at a time
      once('init', true, function () { S.lay = { sky: null, sea: null, deck: null, enemy: null, boss: null, sail: null }; S.hud.counter = false; S.enemyIn = null; S.anchor = true; S.sailK = 0; landNow(spawnFoe()); });
      once('ask', m >= 0.5, function () { var b = bigPos('style'); S.skOn.style = S.T; ask('style', b.x, b.y, 24, function () { var f = front(); if (f) actSkill('style', f); }); });
      once('deck', m >= 3.5, function () { S.lay.deck = S.T; snd('plop', 0.4); });
      once('sea', m >= 5.0, function () { S.lay.sea = S.T; S.lay.enemy = S.T; S.enemyIn = S.T - 900; var f = spawnFoe(); f.x = RX0; S.mode = 'farm'; S.leapOk = true; snd('plop', 0.4); });
      once('sail', m >= 7.5, function () { S.anchor = false; S.spawnOk = true; });
      once('sky', m >= 9.5, function () { S.lay.sky = S.T; });
      once('b2', m >= 11.5, function () { rowOn(['weapon']); });
      once('boss', m >= 13.5, function () { S.lay.boss = S.T; snd('heartbeat', 0.35); });
      once('b34', m >= 15.5, function () { rowOn(['fruit', 'ult']); });
      once('sail2', m >= 17.5, function () { S.lay.sail = S.T; snd('unlock', 0.35); });
    },
    function o5(m) {   // SURROUNDED: six boarders on our deck, they hit you; one tap clears the deck
      once('init', true, function () { S.anchor = true; S.sailK = 0; S.danger = true;
        [[134, 'L'], [98, 'L'], [62, 'L'], [218, 'R'], [254, 'R'], [290, 'R']].forEach(function (sp, i) { var f = spawnFoe(); f.deck = true; f.face = sp[1] === 'R'; f.x = sp[0]; f.by = FGY - (i % 2) * 2; f.hpLeft = 1;
          var from = sp[1] === 'L' ? { x: sp[0] - 14, y: RAILB + 2 } : { x: RX0 + (i - 3) * RGAP, y: RY };
          f.leap = { g0: S.G + i * 120, ms: 420, x0: from.x, y0: from.y, x1: sp[0], y1: f.by, h: 26 }; f.arrG = f.leap.g0 + 420; S.deckFoes.push(f); }); });
      if (S.danger && m >= 1.0) { var live = S.deckFoes.filter(function (f) { return !f.doomed; }); if (live.length && S.T - (S.lastSwing || 0) > 330) { var f = live[(S.swingN = (S.swingN || 0) + 1) % live.length]; f.swingT = S.T; S.lastSwing = S.T; ev(S.G + 140, function () { if (!S.danger) return; S.heroHurt = S.T; shake(1, 90); snd('hit', 0.2, 0.8); }); } }
      once('ask', m >= 1.0, function () { var b = bigPos('ult'); S.skOn.ult = S.T; ask('ult', b.x, b.y, 24, clearDeck); });
      once('farm', S.clearT && S.T > S.clearT + 1700, function () { toFarm(); rowOn(['style', 'weapon', 'fruit']); S.cdEnd.ult = S.G + 9000; });
    }];
  var CL = { step: 380, hold: 760, fly: 520 }; CL.land = 4 * CL.step + CL.hold + CL.fly;
  function heroAct(name, end, fn) { S.act = { name: name, end: end, hero: fn }; }
  function mega() {
    var fs = S.foes.filter(function (f) { return !f.doomed && !f.big; }).sort(function (a, b) { return a.n - b.n; }), b = S.G + 120, CUT = b + 160;
    S.megaT = S.T; addStop(b, 620, 'cutin'); snd('perfect', 0.6); S.pop.ult = S.T; S.cdEnd.ult = S.G + 60000;
    S.fx.push({ type: 'line', g0: CUT - 30, x0: HX + 4, y0: GY - 74, x1: W - 6, y1: GY - 4, w: 7, life: 420, col: COL.gold, deep: COL.orange });
    S.fx.push({ type: 'speed', g0: CUT, x0: 0, x1: W, y0: 30, y1: H - 30, n: 22, seed: 5, life: 380, col: COL.gold });
    S.fx.push({ type: 'ring', g0: CUT, x: 280, y: GY - 34, r0: 8, r1: 170, th: 6, col: COL.gold, col2: COL.pale, life: 560 });
    fs.forEach(function (f, i) { kill(f, CUT + i * 50, { dmg: 99999, size: i === 0 ? 6 : 0, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: i === 0 ? 280 : 20, noScale: 1, shake: i === 0 ? 10 : 3, shakeDur: 650, dir: 'xy', star: 22, starLife: 240, sparks: 20, col: COL.gold, launch: [430 + i * 90, -430 - i * 70, 14], num: [10, -14], numLife: 1500 }); });
    ev(CUT, function () { S.flashes.push({ T0: S.T, dur: 80, kind: 'invert' }); snd('thunder', 0.5); var rc = rng(5); for (var j = 0; j < 30; j++) S.coins.push({ g0: S.G + j * 10, x: 260 + (rc() - 0.5) * 70, y: GY - 44 + (rc() - 0.5) * 30, vx: -150 + rc() * 300, vy: -260 - rc() * 200, burst: 300 + rc() * 100, fly: 340 + j * 10, val: 25, big: true }); });
    heroAct('mega', CUT + 1300, function (g) {
      if (g < b) return { anim: 'attack', tick: 2, x: HX - 2, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange, trail: TRAIL };
      if (g < CUT) return { anim: 'attack', tick: 2, x: HX - 3, sx: 1.1, sy: 0.9, outline: COL.gold, trail: TRAIL };
      if (g < CUT + 120) return { anim: 'attack', tick: 4, x: HX + 8, sx: 1.25, sy: 0.88, trail: TRAIL, smear: 1 };
      if (g < CUT + 500) return { anim: 'attack', tick: 7, x: HX + 6, trail: TRAIL };
      return { anim: 'victory', tick: Math.min(10, Math.floor((g - CUT - 500) / 80)), x: HX, trail: TRAIL }; });
  }
  function clearDeck() {
    var b = S.G + 80, SP = b + 300; S.clearT = S.T; S.danger = false; S.pop.ult = S.T; S.cdEnd.ult = S.G + 60000;
    addStop(b, 420, 'cutin'); snd('perfect', 0.6);
    S.fx.push({ type: 'ring', g0: SP, x: HX, y: GY - 28, r0: 6, r1: 170, th: 6, col: COL.gold, col2: COL.pale, life: 520 });
    S.fx.push({ type: 'ring', g0: SP + 90, x: HX, y: GY - 28, r0: 6, r1: 120, th: 3, col: COL.cyan, col2: COL.cyanL, life: 420 });
    S.fx.push({ type: 'speed', g0: SP, x0: 0, x1: W, y0: 40, y1: H - 30, n: 18, seed: 7, life: 320, col: COL.gold });
    ev(SP, function () { S.flashes.push({ T0: S.T, dur: 70, kind: 'invert' }); snd('thunder', 0.5); });
    S.deckFoes.forEach(function (f, i) { var left = f.x < HX; kill(f, SP + 20 + i * 35, { dmg: 140 + i * 17, size: 2, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: i === 0 ? 180 : 0, noScale: 1, shake: i === 0 ? 9 : 2, dir: 'xy', star: 14, sparks: 12, col: COL.gold, launch: left ? [-360 - i * 30, -380, -12] : [360 + i * 30, -380, 12] }); });
    heroAct('clear', SP + 1000, function (g) {
      if (g < SP) return { anim: 'attack', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange, trail: TRAIL };
      if (g < SP + 380) { var k = Math.floor((g - SP) / 55); return { anim: 'attack', tick: k & 1 ? 6 : 4, x: HX, flip: !!(k & 1), trail: TRAIL, smear: 1, ghosts: 1 }; }
      return { anim: 'victory', tick: Math.min(10, Math.floor((g - SP - 380) / 80)), x: HX, trail: TRAIL }; });
  }

  /* ============================================================ the renderer (brief 035: the deck scene, the opening layers, the few HUD things that mean something) */
  function textOn(s, x, y, size, col) {   // x, y, size in ART pixels; drawn on the display canvas with Jersey 25 and a whole-pixel outline
    var fs = R(size * K); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle';
    var o = Math.max(2, R(fs / 12)), X0 = R(x * K), Y0 = R(y * K); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0); S.texts.push({ s: s, px: fs });
  }
  function coinAt(cn, g2) { var a = g2 - cn.g0; if (a < 0 || cn.got) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, 386, e), y: lerp(by, 28, e) - Math.sin(Math.PI * q) * 20 }; }
  function drawPose(h, p, black) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: black ? null : p.outline, mode: black ? 'fill:' + COL.ink : '' }); }
  function ghosts(fn, h, g, col, n) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 1; i <= (n || 2); i++) { var p = fn(g - i * 30); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; lastX = p.x; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
  function smearLines(p) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function drawNum(n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 260 ? (n.s >= 4 ? 0.00008 : 0.0002) * (a - 260) * (a - 260) : 0), x = n.x + a * 0.012;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    A.digits(X, n.v, x, Math.max(46, y - s * 2.5), s, n.col, n.shade, true);
  }
  function clipRect(c, x, y, w, h, fn) { if (w <= 0 || h <= 0) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); }
  function drawScene(c, si, sc, g, t) {
    c.fillStyle = '#0B1024'; c.fillRect(-8, -8, W + 16, H + 16);
    var su = layU('sky'), eu = layU('sea');
    clipRect(c, -8, -8, W + 16, R((HZ + 10) * eo(su)), function () {   // the sky wipes down from the top
      c.drawImage(A.sky(si), 0, 0); A.clouds(c, si, sc);
      var f0 = A.farIslands(si, 0), fx = -((sc * 0.12) % 640); c.drawImage(f0, R(fx), HZ - 30); c.drawImage(f0, R(fx) + 640, HZ - 30);
    });
    if (lay('boss')) { var isl = islandNow(), bi = A.bossIsland(isl.h), ba = t - S.lay.boss; c.drawImage(bi.c, R(isl.x - bi.cx), HZ + 2 - bi.base); if (ba < 1400) { c.fillStyle = COL.red; ring(c, isl.x, HZ - 4, 4 + ba / 40, 1, 1, ba > 900 ? 0.5 : 1); } }
    clipRect(c, -8, HZ, W + 16, Math.min(DECK0 - HZ, R((DECK0 - HZ) * eo(eu))), function () {   // (only behind the deck: nobody ever stands on water)   // the sea floods down from the horizon
      if (lay('sky')) { var f1 = A.farIslands(si, 1), nx = -((sc * 0.3) % 640); c.drawImage(f1, R(nx), HZ - 30); c.drawImage(f1, R(nx) + 640, HZ - 30); }
      A.seaBack(c, si, sc, g);
      var per = 1100, mi = Math.floor((sc * 0.55 + 300) / per), mx = W + 80 - ((sc * 0.55 + 300) % per);
      if (lay('sky') && mx > -130 && mx < W + 70) { var im = A.midIsland(si, mi & 1); c.drawImage(im, R(mx) - 60, HZ + 12 - 46); }
    });
    if (S.shadowOn) seaHump(c, g, t);
    if (S.king && !S.king.removed) drawFoe(S.king, g, t, false);
    if (lay('enemy')) A.enemyShip(c, enemyX());
    var du = layU('deck');
    if (du > 0) { var dy = R((1 - eo(du)) * 80); c.save(); c.translate(0, dy); A.deckBack(c, lay('sail') ? clamp((t - S.lay.sail) / 900, 0, 1) : 0, lay('sail')); A.deckFloor(c); c.restore(); }
    else {   // silence: only two shadows on the dark
      c.fillStyle = '#05070F'; disc(c, HX, GY + 1, 14, 0.5); disc(c, FX, FGY + 1, 14, 0.5);
    }
  }
  function seaHump(c, g, t) {   // O2: the Sea King lurks in the sea band behind the ship (a dark back that surfaces, two eyes)
    var a = (t - S.shadowOn) / 1000, cyc = (a % 6) / 6, x = R(lerp(W + 40, -80, cyc)), up = Math.sin(Math.PI * clamp(cyc * 1.6 - 0.2, 0, 1)), y = R(RAILB - 1 - up * 7);
    c.fillStyle = '#06101E'; for (var i = 0; i < 9; i++) disc(c, x + i * 7, y + Math.abs(i - 4) * 1.2, 5 - Math.abs(i - 4) * 0.4, 1);
    if (up > 0.6) { c.fillStyle = COL.red; c.fillRect(x - 2, y - 3, 2, 1); c.fillRect(x + 3, y - 3, 2, 1); }
  }
  function drawBarrel(c, t) {
    var b = S.barrel; if (!b) return; var glow = !S.climb ? ((Math.floor(t / 200) & 1) ? '#FFFFFF' : RAR[0].c) : (t - S.climb.T0 < CL.land ? RAR[Math.min(4, Math.floor((t - S.climb.T0) / CL.step))].c : null);
    A.barrel(c, CHX, GY, glow, t);
    if (!S.climb) { c.fillStyle = '#FFFFFF'; ring(c, CHX, GY - 22, 8 + (t / 60) % 10, 1, 0.4, 0.5); }
  }
  function drawClimb(c, t) {   // O3: the colour climbs one step at a time (white, green, blue, purple, gold) and stops; then the move flies into its slot
    if (!S.climb) return; var a = t - S.climb.T0, step = Math.min(4, Math.floor(a / CL.step)), r = RAR[step], hold0 = 4 * CL.step, fly0 = hold0 + CL.hold;
    if (a >= CL.land + 300) return;
    var oy = R(lerp(GY - 26, 58, eo(clamp(a / 500, 0, 1)))), ox = CHX;
    if (a < fly0) {
      var bw = 2 + step * 2; c.fillStyle = r.d; c.fillRect(ox - bw - 1, oy, 2 * bw + 3, GY - 22 - oy); c.fillStyle = r.c; c.fillRect(ox - bw, oy, 2 * bw + 1, GY - 22 - oy); c.fillStyle = r.l; c.fillRect(ox - Math.max(0, bw - 2), oy, Math.max(1, 2 * bw - 3), GY - 22 - oy);
      c.fillStyle = r.d; disc(c, ox, oy, 12 + step * 2, 0.5); c.fillStyle = r.c; disc(c, ox, oy, 8 + step, 1); c.fillStyle = r.l; disc(c, ox - 2, oy - 2, 3, 1);
      var sa = a - step * CL.step; if (sa < 200) { c.fillStyle = r.l; ring(c, ox, oy, 10 + sa / 8, 2, 1, 0.5); }
      if (step === 4) { rays(c, ox, oy, 30 + Math.sin(a / 200) * 3, r.c, a / 700, 1); A.item(c, 'storm', ox, oy, 3, 4, false); }
      return;
    }
    var q = clamp((a - fly0) / CL.fly, 0, 1), ic = iconPos(2), tx = ic.x + ICS / 2, ty = ic.y + ICS / 2;
    if (q < 1) A.item(c, 'storm', R(lerp(ox, tx, ei(q))), R(lerp(oy, ty, ei(q)) - Math.sin(Math.PI * q) * 30), q > 0.6 ? 2 : 3, 4, false);
    else { var la = a - CL.land; c.fillStyle = RAR[4].c; ring(c, tx, ty, 14 + la / 12, 2, 1, 0.5); }
  }
  function drawAura(c, g, t) {   // O1: the borrowed power (gold motes rising); then it leaves for the island on the horizon
    if (S.aura) { var r = rng(Math.floor(t / 70)); for (var i = 0; i < 10; i++) { c.fillStyle = i & 1 ? COL.gold : COL.goldL; c.fillRect(R(HX - 16 + r() * 32), R(GY - 4 - ((t / 6 + i * 13) % 64)), 1, 2); } }
    if (S.drain) { var a = t - S.drain.T0; if (a > 1400) return; var isl = islandNow(); for (var k = 0; k < 14; k++) { var q = clamp((a - k * 40) / 1000, 0, 1); if (q <= 0 || q >= 1) continue; c.fillStyle = k & 1 ? COL.gold : COL.goldL; c.fillRect(R(lerp(HX, isl.x, ei(q)) + Math.sin(k * 2.1) * 10 * (1 - q)), R(lerp(GY - 30, HZ - 6, ei(q)) - Math.sin(Math.PI * q) * 30), 2, 2); } }
  }
  var HAND = ['....kk......', '...kwwk.....', '...kwwk.....', '...kwwkkk...', '...kwwkwwkk.', '.kkkwwwwwwwk', 'kwwkwwwwwwwk', 'kwwwwwwwwwwk', '.kwwwwwwwwwk', '..kwwwwwwwk.', '...kwwwwwk..', '....kkkkk...'];
  function drawAsk(c, t) {   // the ONE pulsing thing to tap: a big button (or the barrel), gold rings, a hand that taps it
    var k = S.ask; if (!k) return; var a = t - k.T0, x = k.x, y = k.y, i;
    if (k.name !== 'barrel') {
      var sz = 40, bx = R(x - sz / 2), by = R(y - sz / 2) + (a < 160 ? R(6 * (1 - a / 160)) : 0), pul = Math.floor(a / 260) & 1, key = k.name === 'fruit' ? (S.fruitKind === 'storm' ? 'storm' : 'fruit') : k.name;
      c.fillStyle = COL.ink; c.fillRect(bx - 2, by - 2, sz + 4, sz + 4); c.fillStyle = k.name === 'ult' ? '#5A3A10' : '#2A3A78'; c.fillRect(bx, by, sz, sz);
      A.map(c, A.ICONS[key], bx + 2, by + 2, 3, key === 'storm' ? A.ICOL_STORM : key === 'fruit' ? A.ICOL_FRUIT : A.ICOL);
      c.fillStyle = pul ? COL.pale : COL.gold; c.fillRect(bx, by, sz, 2); c.fillRect(bx, by + sz - 2, sz, 2); c.fillRect(bx, by, 2, sz); c.fillRect(bx + sz - 2, by, 2, sz);
    }
    for (i = 0; i < 2; i++) { var ra = (a + i * 450) % 900; c.fillStyle = COL.gold; ring(c, x, y, 22 + ra / 30, 1, 1, ra > 500 ? 0.5 : 1); }
    var tap = (a % 900) / 900, hy = R(y + 4 + (tap < 0.5 ? 6 * (1 - tap * 2) : 6 * (tap - 0.5) * 2)), hx = R(x + 2);
    A.map(c, HAND, hx - 9, hy, 2, { k: COL.ink, w: '#FFFFFF' });
  }
  var ARROW = ['.kkkkkk.', '.kggggk.', '.kggggk.', 'kkggggkk', 'kggggggk', '.kggggk.', '..kggk..', '...kk...'];
  function drawYou(c, t) {   // COMMON 23: in the first two seconds an arrow, the word YOU and a ring mark the hero, then fade
    var a = t - S.cycleT0; if (a > 2500 || (a > 2000 && (Math.floor(a / 100) & 1) === 0)) return;
    var hp = S.act ? S.act.hero(S.G) : null, x = hp ? hp.x : HX, bob = (Math.floor(a / 300) & 1);
    A.map(c, ARROW, R(x) - 8, 48 + bob * 2, 2, { k: COL.ink, g: COL.gold });
    c.fillStyle = COL.gold; ring(c, x, GY + 1, 18 + (Math.floor(a / 200) % 3), 1, 0.3, 1); c.fillStyle = COL.goldL; ring(c, x, GY + 1, 15, 1, 0.3, 0.5);
  }
  function drawKingBar(c) {   // O2: a red bar over the monster (one notch out of it after your blow)
    var k = S.king; if (!k || k.removed || k.dive && S.G - k.dive > 500) return; var hp = 1 - (k.dealt || 0) / KN.kingHp, x0 = 250, wide = 150, y = 8;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 1, wide + 2, 8); c.fillStyle = '#2A1020'; c.fillRect(x0, y, wide, 6);
    c.fillStyle = COL.red; c.fillRect(x0, y, R(wide * hp), 6); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y, R(wide * hp), 1);
    if (k.hitT && S.T - k.hitT < 600) { c.fillStyle = (Math.floor((S.T - k.hitT) / 80) & 1) ? COL.pale : COL.gold; c.fillRect(x0 + R(wide * hp), y, wide - R(wide * hp), 6); }
  }
  function drawDanger(c, t) {   // O5: red at the edges while they hit you
    if (!S.danger) return; var lv = (Math.floor(t / 300) & 1) ? 0.5 : 0.25; c.fillStyle = COL.red;
    for (var d = 0; d < 6; d++) { var l = d < 3 ? lv : 0.25; for (var x = 0; x < W; x++) { if (dith(l, x, d)) c.fillRect(x, d, 1, 1); if (dith(l, x, H - 1 - d)) c.fillRect(x, H - 1 - d, 1, 1); } for (var y = 0; y < H; y++) { if (dith(l, d, y)) c.fillRect(d, y, 1, 1); if (dith(l, W - 1 - d, y)) c.fillRect(W - 1 - d, y, 1, 1); } }
  }
  function render() {
    var g = S.G, t = S.T, i;
    S.texts = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy' || s.dir === 'y') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    var inv = null; S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) inv = fl; });
    var black = false;   // COMMON 23: no inverted (silhouette) frames; an 'invert' flash is drawn as a pale dither over the scene
    S.bob = 0;
    var sc = S.scroll, si = S.sea % 3;
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); }
    else {
      X.setTransform(1, 0, 0, 1, ox, oy);
      drawScene(X, si, sc, g, t);
      var dm = S.act && S.act.dim ? S.act.dim(g) : 0;
      if (S.dark && t - S.dark.T0 < S.dark.dur) dm = Math.max(dm, 0.45);
      if (S.opN === 2 && !S.fightOn) dm = Math.max(dm, !S.strikeT ? 0.5 : 0.5 * clamp(1 - (t - S.strikeT - 2000) / 1500, 0, 1));
      if (S.climb && t - S.climb.T0 < CL.land) dm = Math.max(dm, 0.3);
      if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(-8, -8, W + 16, H + 16); }
    }
    X.setTransform(1, 0, 0, 1, ox, oy);
    S.foes.filter(function (f) { return !f.big && !f.leap; }).forEach(function (f) { drawFoe(f, g, t, black); });   // crouched on the enemy rail (behind)
    S.foes.filter(function (f) { return !f.big && f.leap; }).forEach(function (f) { drawFoe(f, g, t, black); });   // on our deck
    if (!black) drawBarrel(X, t);
    var hp = S.act ? S.act.hero(g) : idle(g);
    if (S.heroHurt && t - S.heroHurt < 150 && !S.act) hp = { anim: 'hit', tick: 1, x: HX - 3, trail: TRAIL };
    if (S.heroTap && t - S.heroTap < 200 && (!S.act || S.act.name === 'light')) hp = { anim: 'attack', tick: t - S.heroTap < 70 ? 4 : 6, x: HX + 3, trail: TRAIL };
    if (S.aura && !black && !hp.outline) hp.outline = (Math.floor(t / 90) & 1) ? COL.gold : null;
    if (S.heroGlow && t - S.heroGlow.T0 < 500 && !hp.outline && !black) hp.outline = (Math.floor(t / 60) & 1) ? S.heroGlow.col : null;
    if (hp.ghosts && !black) ghosts(S.act.hero, hero, g, '#5FD4FF');
    drawPose(hero, hp, black); if (hp.smear && !black) smearLines(hp);
    if (!black) drawAura(X, g, t);
    if (!black && lay('deck')) A.deckFront(X);
    S.fx.forEach(function (f) { if (black && f.type !== 'line' && f.type !== 'star') return; if (black) { var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = keep; f.deep = kd; } else drawFx(X, f, g); });
    if (inv && (inv.kind === 'screen' || inv.kind === 'invert')) { X.fillStyle = inv.col || COL.pale; for (var y2 = 0; y2 < H; y2++) for (var x2 = (y2 & 1); x2 < W; x2 += 2) X.fillRect(x2 - ox, y2 - oy, 1, 1); }
    drawReveal(X);
    if (!black) drawClimb(X, t);
    var rvOpen = S.rv && S.T - S.rv.T0 > S.rv.ph.haul - 200 && S.T - S.rv.T0 < S.rv.ph.luck + 100;
    S.nums.forEach(function (n) { if (rvOpen && n.s <= 2 && Math.abs(n.x - RP.x) < 40) return; drawNum(n, g); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    S.coins.forEach(function (cn) { var p = coinAt(cn, g); if (p) { var sp = (Math.floor((g + cn.g0) / 80) & 3); X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 2, cn.big ? 5 : 4, cn.big ? 5 : 4); X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, cn.big ? 3 : 2, cn.big ? 3 : 2); X.fillStyle = COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, sp === 1 ? 1 : 2, 2); } });
    // HUD (no shake): the counter (coins fly into it), the skill buttons that are on, the one thing asked for
    L.drawImage(wc, 0, 0);
    var cut = S.freeze && S.freeze.kind === 'cutin' ? S.freeze.d - S.freeze.left : null;
    if (cut !== null) cutin(cut);
    drawDanger(L, t);
    drawKingBar(L);
    if (S.hud.counter) { var ca = t - (S.counterT || -9999); if (ca < 200) { L.fillStyle = COL.gold; ring(L, 380, 28, 6 + ca / 8, 1, 1, 0.5); } drawCounter(L); }
    drawIcons(L); drawAsk(L, t); drawYou(L, t);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W * K, H * K);
    // words (display layer): at most five per opening
    if (S.opN === 2 && S.strikeT && t - S.strikeT > 2500 && t - S.strikeT < 5200) { var wa = t - S.strikeT - 2500; textOn("HE'LL BE BACK", W / 2, 36, wa < 90 ? 24 : 21, COL.red); }
    var ya = t - S.cycleT0; if (ya < 2500 && (ya < 2000 || (Math.floor(ya / 100) & 1))) textOn('YOU', HX, 40, 16, COL.gold);   // COMMON 23: mark the hero
    if (S.ask) textOn('TAP', S.ask.x, S.ask.y - 34 + ((Math.floor((t - S.ask.T0) / 450) & 1) ? -1 : 0), 16, COL.gold);
    if (S.climb) { var ca2 = t - S.climb.T0; if (ca2 >= 4 * CL.step && ca2 < 4 * CL.step + CL.hold + 200) textOn('LEGENDARY', CHX, 37, ca2 < 4 * CL.step + 90 ? 20 : 17, RAR[4].c); }
  }

  /* ============================================================ loop, input, API */
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now;
    if (!S.paused) { S.acc = (S.acc || 0) + dt * S.speed; while (S.acc >= 16) { S.acc -= 16; S.T += 16; step(16); } }
    try { render(); } catch (e) { S.renderErr = String(e && e.stack || e); throw e; }
    S.fpsLog.push(now); if (S.fpsLog.length > 240) S.fpsLog.shift();
    requestAnimationFrame(frame);
  }
  function target(x, y) {
    var k = S.ask; if (k && Math.abs(x - k.x) <= k.r && Math.abs(y - k.y) <= k.r + 4) return 'ask';
    for (var i = 0; i < 4; i++) { var n = KN.order[i], p = iconPos(i); if (skillOn(n) && x >= p.x - 3 && x <= p.x + ICS + 3 && y >= p.y - 3 && y <= p.y + ICS + 3) return n; }
    if (S.rv && S.T - S.rv.T0 > S.rv.ph.haul && Math.abs(x - RP.x) < 26 && Math.abs(y - RP.y) < 26) return 'drop';
    return null;
  }
  function tap(tg) {
    var res = null;
    if (tg === 'ask') { answer('tap'); res = 'answer'; }
    else if (KN.order.indexOf(tg) >= 0) {
      if (ready(tg) && S.mode === 'farm') { S.queued = tg; S.press[tg] = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; snd('ui_tap', 0.4); }
      else { S.deny[tg] = S.T; res = 'deny'; snd('ui_tap', 0.25, 0.7); }
    } else if (tg === 'drop') { var rv = S.rv, a = S.T - rv.T0; if (a < rv.ph.luck) { rv.T0 = S.T - rv.ph.luck; ['cue', 'open', 'tell', 'result'].forEach(function (k) { rv.fired[k] = 1; }); S.coinTotal += 5 + rv.rar * 5; } res = 'skip'; }
    if (tg) note('tap', tg + ':' + res);
    return res;
  }
  function toArt(e) { var r = disp.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function onDown(e) { if (!sndOn) { sndOn = true; } var a = toArt(e); tap(target(a.x, a.y)); }
  function onMove(e) { var a = toArt(e); disp.style.cursor = target(a.x, a.y) ? 'pointer' : 'default'; }
  function fit() {   // the largest whole scale that fits the window (phone 844 x 390 -> 2x; 1600 x 900 -> 3x)
    var ww = window.innerWidth, wh = window.innerHeight, k = Math.max(1, Math.floor(Math.min(ww / W, wh / H)));
    K = k; disp.width = W * k; disp.height = H * k; D.imageSmoothingEnabled = false;
    disp.style.width = W * k + 'px'; disp.style.height = H * k + 'px';
    if (Math.min(ww / W, wh / H) < 1) { var f = Math.min(ww / W, wh / H); disp.style.width = R(W * f) + 'px'; disp.style.height = R(H * f) + 'px'; }
    document.body.className = ww >= 1100 && wh >= 640 ? 'wide' : 'phone';
  }
  function warm(done) {
    var jobs = [], anims = ['idle', 'attack', 'cast', 'walkin', 'victory', 'palm', 'hit'];
    function add(h, an, fl, tr, md) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, fl, tr, md]); }
    anims.forEach(function (an) { add(hero, an, false, TRAIL); }); add(hero, 'attack', true, TRAIL); add(hero, 'cast', false, COL.orange); add(hero, 'cast', false, '#7CC0FF'); add(hero, 'palm', false, '#7CC0FF');
    SEAFOES[0].slice(0, 3).forEach(function (id) { ['idle', 'hit', 'crouch', 'jump', 'fall'].forEach(function (an) { add(foeH(id), an, true); }); ['attack', 'hit', 'idle', 'jump', 'fall'].forEach(function (an) { add(foeH(id), an, true, '#E8402C'); add(foeH(id), an, false, '#E8402C'); }); });
    var i = 0, bar = document.getElementById('load');
    (function stepW() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++]; spr(j[0], j[1], j[2], j[3], j[4], j[5] || ''); } if (bar) bar.style.width = (100 * i / jobs.length) + '%'; if (i < jobs.length) setTimeout(stepW, 0); else done(); })();
  }
  function setOp(n) {   // a fresh run of opening n (the same seed every time)
    n = clamp(+n || 1, 1, 5); var keep = { last: S.last, fpsLog: S.fpsLog, speed: S.speed, paused: S.paused, T: S.T };
    S = freshState(); S.last = keep.last; S.fpsLog = keep.fpsLog; S.speed = keep.speed; S.paused = keep.paused; S.T = keep.T; S.cycleT0 = S.T; S.opN = n;
    RNG = rng(77); KN.order.forEach(function (k) { S.cdEnd[k] = 1e9; });
    S.mode = 'op'; note('op', n); syncBar();
    try { history.replaceState(null, '', location.pathname + '?o=' + n); } catch (e) { }
  }
  function syncBar() { var bs = document.querySelectorAll('#bar button'); for (var i = 0; i < bs.length; i++) bs[i].className = +bs[i].dataset.o === S.opN ? 'on' : ''; }
  function buildBar() {
    var bar = document.getElementById('bar'); if (!bar) return;
    OPS.forEach(function (o, i) { if (!o) return; var b = document.createElement('button'), nb = document.createElement('b'), nm = document.createElement('span'); nb.textContent = i; nm.textContent = o.name; b.appendChild(nb); b.appendChild(nm); b.dataset.o = i; b.title = o.what; b.onclick = function () { note('switch', i); setOp(i); }; bar.appendChild(b); });
    window.addEventListener('keydown', function (e) { var n = +e.key; if (n >= 1 && n <= 5) setOp(n); });
  }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    disp = document.getElementById('toy'); D = disp.getContext('2d');
    wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    lo = document.createElement('canvas'); lo.width = W; lo.height = H; L = lo.getContext('2d'); L.imageSmoothingEnabled = false;
    fit(); window.addEventListener('resize', fit);
    disp.addEventListener('pointerdown', onDown); disp.addEventListener('mousemove', onMove);
    loadSnd(); buildBar();
    var q = /[?&]o=(\d)/.exec(location.search), n0 = q ? +q[1] : 1;
    var go = function () { warm(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; setOp(n0); TOY.ready = true; requestAnimationFrame(frame); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
  }

  window.TOY = {
    ready: false, knobs: KN,
    op: function (n) { if (n !== undefined) setOp(n); return S.opN; },
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    pause: function (on) { S.paused = !!on; if (on) render(); return S.paused; },
    advance: function (ms) { var n = Math.round(ms / 16); for (var i = 0; i < n; i++) { S.T += 16; step(16); } render(); return Math.round(S.T); },
    sound: function (on) { sndOn = !!on; return sndOn; },
    state: function () { var fr = front(); return { op: S.opN, M: +M().toFixed(2), mode: S.mode, fight: S.fightOn, kills: S.kills, coins: S.coinTotal, drops: S.drops.slice(), ask: S.ask ? S.ask.name : null, skills: KN.order.filter(skillOn), rv: S.rv ? { rar: S.rv.rar, a: Math.round(S.T - S.rv.T0), ph: S.rv.ph } : null, G: Math.round(S.G), T: Math.round(S.T), act: S.act && S.act.name, ready: KN.order.map(ready), front: fr ? Math.round(fr.x) : null, K: K, log: S.log.slice() }; },
    words: function () { var w = []; S.texts.forEach(function (s) { w = w.concat(s.s.split(/\s+/).filter(function (x) { return /[A-Za-z]/.test(x); })); }); return w; },
    textSizes: function () { var r = disp.getBoundingClientRect(), f = r.width / disp.width; return S.texts.map(function (s) { return { s: s.s, cssPx: +(s.px * f).toFixed(1) }; }); },
    digitCssPx: function () { var r = disp.getBoundingClientRect(); return +(10 * r.width / W).toFixed(1); },   // the smallest damage digits: 5 rows x scale 2 = 10 art px
    sail: function () { var b = A.SAILBOX; return { box: b, fraction: +(b.w * b.h / (W * H)).toFixed(3) }; },
    targets: function () { var r = disp.getBoundingClientRect(), k = r.width / W, o = {}; KN.order.forEach(function (n, i) { if (!skillOn(n)) return; var p = iconPos(i); o[n] = [r.left + (p.x + ICS / 2) * k, r.top + (p.y + ICS / 2) * k]; }); if (S.ask) o.ask = [r.left + S.ask.x * k, r.top + S.ask.y * k]; if (S.rv && S.T - S.rv.T0 > S.rv.ph.haul) o.drop = [r.left + RP.x * k, r.top + RP.y * k]; o.iconSize = ICS * k; o.askSize = 40 * k; return o; },
    fps: function () { var l = S.fpsLog; if (l.length < 10) return 0; return +((l.length - 1) / ((l[l.length - 1] - l[0]) / 1000)).toFixed(1); },
    errors: function () { return P ? P.errors.slice() : []; }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
