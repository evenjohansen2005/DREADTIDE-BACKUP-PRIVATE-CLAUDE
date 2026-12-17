/* THE GOLD WINDOW (brief 032, toy "gold", toy-maker, 2026-12-14). Copied from ../../cast/deck/toy.js and changed.
   Belief under test: a tap that pays in LUCK (never in damage) feels worth it, and leaving the game on auto never feels punished.
   Each of the four skills, when ready, opens a WINDOW with its own timing feel (style SNAP, weapon EDGE, fruit SWELL, ult HEARTBEAT).
   Untouched: it fires its SHORT form when the window ends. Tapped early or late: SHORT form at once. Tapped inside the GOLD part:
   the FULL form plays (same damage number) and a gold die is banked: the next drop is rolled twice, both rolls shown, the better kept,
   the other breaks into coins. Cap: at most KN.luckCap dice banked; a gold tap on a full bank is counted as "capped".
   Three concepts on a switch (top centre, 1 2 3): 1 RING ON THE ICON, 2 RING ON THE FOE (tap anywhere), 3 GLINT ON THE HERO (no ring; tap anywhere).
   window.TOY = { ready, state(), pause(on), speed(x), advance(ms), words(), targets(), minText(), test: { concept, robot, ... } } */
(function () {
  'use strict';
  var H = 144, W = 312, GY = 112, HZ = 72, RAILY = 96, HX = 94, FX = 152, BX = 182;
  var SAFE = { x0: 21, y0: 15, x1: 291, y1: 129 };
  var P, hero, FOES = {}, SPR = {}, BOSSH = null, CREW = [];
  var disp, D, wc, X, lo, L, KD = 1, OFFX = 0, DPR = 1;
  var TRAIL = '#5FD4FF';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', violetD: '#5A2A9A', paper: '#EFE4C8' };

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    hp: 2, period: 290, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.7, ss: 0.55, sh: 0.8, lightsBetween: 2,   // seatoy variant B: 1.6 kills a second
    leap: 170,                                   // ms from the rail to the deck
    order: ['style', 'weapon', 'fruit', 'ult'],  // the four icons, left to right
    cd: { style: 16000, weapon: 20000, fruit: 26000, ult: 36000 }, cd0: { style: 2600, weapon: 8000, fruit: 13000, ult: 19000 },   // each slot every 16 to 36 s (proposal: 20 to 40)
    skillGap: 1400,                              // ms after a skill before the next window may open (one window at a time)
    /* THE GOLD WINDOW: each slot its own feel. dur = ms the window stays open (real time); gold = the part of it (0..1) that pays;
       shape: 'close' (a ring closes in), 'edge' (closes, gold band just before the end, then a short late tail), 'swell' (a ring grows out),
       'beat' (closes in three heartbeat jumps; the world slows to slowGold while the gold part is open). */
    feel: {
      style: { dur: 850, gold: [0.62, 1.0], shape: 'close', col: '#5FD4FF' },
      weapon: { dur: 1400, gold: [0.76, 0.94], shape: 'edge', col: '#C8F4FF' },
      fruit: { dur: 2000, gold: [0.56, 0.86], shape: 'swell', col: '#FF8A2C' },
      ult: { dur: 2400, gold: [0.74, 0.95], shape: 'beat', col: '#5FD4FF', slowGold: 0.5 } },
    faceOff: 420,                                // ms both rolls of a lucky drop stand side by side before the worse one breaks
    luckCap: 2,                                  // the hard cap: gold dice banked at most; each drop uses one (rolled twice, keep the better)
    capCoins: 4,                                 // a capped gold tap still pays a few coins (the game never gives nothing)
    coins: [3, 6],                               // coins per plain kill (min, max)
    rareFirst: 5000, rareGap: [6000, 9000],      // a drop with a column: first at 5 s, then every 6 to 9 s
    odds: [0, 46, 30, 16, 7, 1],                 // REAL rolls, percent by tier (1 uncommon .. 5 mythical), adds to 100
    finOdds: 12,                                 // percent: a kept drop lights up a second time (golden / shiny / giant)
    variantEvery: 14, variantFirst: 6, variantEarly: 5000,
    rollAt: Infinity, bossKills: Infinity, bossAt: Infinity, bossHp: 11000, ultSave: 1500, raidAt: Infinity, raidHp: 34000, raidNext: 1800000,   // set pieces of the deck staging: off in this toy
    raidTapEvery: [480, 760], raidChain: 5, chainKeep: 1700, raidSwing: [620, 980], allHit: 2600,
    vol: 0.3                                     // sounds: existing files only, never louder than this
  };
  var RAR = [
    { c: '#C3CBD8', l: '#FFFFFF', d: '#7A8496', snd: 'reveal_low' },
    { c: '#50D76E', l: '#C8FFD0', d: '#1E7A3A', snd: 'reveal_low' },
    { c: '#3C96FF', l: '#C8E4FF', d: '#1A4A9A', snd: 'reveal_rare' },
    { c: '#AF5AFF', l: '#E8C8FF', d: '#5A2A9A', snd: 'reveal_epic' },
    { c: '#FFB428', l: '#FFF0A0', d: '#A8600E', snd: 'reveal_legend' },
    { c: '#FF3C6E', l: '#FFC8D6', d: '#8A0E30', snd: 'reveal_mythic' }];
  var FIN = { golden: { c: '#FFD24A', l: '#FFF4B0', d: '#B07A10', mult: 3 }, shiny: { c: '#BFF6FF', l: '#FFFFFF', d: '#5AA8C8', mult: 5 }, giant: { c: '#7CF29A', l: '#DFFFE6', d: '#2A9A4A', mult: 2 } };
  var VLOOK = {   // enemy variants are VIOLET (COMMON 17); three shapes of it
    ghost: { mode: 'tint:#B06CFF:0.45', out: ['#E0C8FF', '#B06CFF'] },
    shadow: { mode: 'tint:#24103A:0.72', out: ['#B06CFF', '#E0C8FF'] },
    brute: { mode: 'tint:#7A3AC0:0.32', out: ['#B06CFF', '#5A2A9A'], scale: 1.18 } };
  var VNAMES = ['ghost', 'shadow', 'brute'];
  var FOEIDS = ['recruit', 'cadet', 'fencer'];
  var PALS = {
    dusk: { sky: ['#121838', '#1B2350', '#26306A', '#32407E'], sun: '#FFE9B0', isl: '#0E1430', isl2: '#18204A', sea: '#18457A', seaL: '#3A86B8', seaD: '#10335C', cloud: '#3A4A8A', cloudL: '#5A6AAA' },
    storm: { sky: ['#07080F', '#0E1222', '#161C34', '#1F2846'], sun: null, isl: '#05060C', isl2: '#0A0E1C', sea: '#0C2632', seaL: '#2E6E7A', seaD: '#06141C', cloud: '#1A2036', cloudL: '#2A3450' } };

  /* ============================================================ helpers (from animlab via seatoy) */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }

  /* ============================================================ sprites (seatoy): PEOPLE.draw cached, feet at (100, 130); bosses halved */
  function halve(src) {
    var w = src.width / 2, h = src.height / 2, si = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, c = mk(w, h);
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
    var c = mk(200, 150), g = c.getContext('2d');
    if (!mode) {
      if (h.half) { var big = mk(400, 300); P.draw(big.getContext('2d'), h, 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip }); g.drawImage(halve(big), 0, 0); }
      else P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined });
    } else {
      g.drawImage(spr(h, anim, tick, flip, trail, ''), 0, 0);
      var m = mode.split(':');
      if (m[0] === 'fill' || m[0] === 'ghost') { g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'tint') { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = +m[2]; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'ghost') { var lv = +m[2], im = g.getImageData(0, 0, 200, 150), d = im.data; for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) if (!dith(lv, x, y)) d[(y * 200 + x) * 4 + 3] = 0; g.putImageData(im, 0, 0); }
      if (m[0] === 'tint') { var im2 = g.getImageData(0, 0, 200, 150), d2 = im2.data; for (var i = 3; i < d2.length; i += 4) d2[i] = d2[i] > 60 ? 255 : 0; g.putImageData(im2, 0, 0); }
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
    if (sx === 1 && sy === 1 && !rot) { c.drawImage(img, x - 100, y - 130); return; }
    c.save();
    if (rot) { c.translate(x, y - 28); c.rotate(rot); c.scale(sx, sy); c.drawImage(img, -100, -102); }
    else { c.translate(x, y); c.scale(sx, sy); c.drawImage(img, -100, -130); }
    c.restore();
  }

  /* pixel digits (3 x 5), with ':' */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', 'x': '000101010101000', ':': '000010000010000' };
  function digits(c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2);
    x = R(x); y = R(y); noteText(5 * s);
    c.fillStyle = COL.ink; for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
        var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
        if (pass === 0) { var ow = s >= 3 ? 2 : 1; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); }
        else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
    }
    return w;
  }
  function noteText(artH) { var u = artH * KD / DPR; if (u < S.minText) S.minText = u; }

  /* ============================================================ sound: the approved fishing page's files, quiet */
  var SROOT = '../../../../../sea/out/sfx/', SND = {}, sndOk = false;
  function snd(n, vol, rate) {
    if (!sndOk || S.muteSnd) return; try { var a = SND[n]; if (!a) a = SND[n] = new Audio(SROOT + n + '.webm'); var b = a.cloneNode(); b.volume = clamp((vol || 1) * KN.vol, 0, KN.vol); b.playbackRate = rate || 1; b.play().catch(function () {}); } catch (e) {}
  }

  /* ============================================================ the world state */
  var S = {
    G: 0, T: 0, speed: 1, paused: false, last: 0,
    stops: [], freeze: null, events: [], shakes: [], flashes: [],
    fx: [], nums: [], coins: [], foes: [], drops: [], act: null, queue: [],
    mode: 'farm', kills: 0, coinTotal: 0, bump: -9999, bumpBig: -9999,
    deny: {}, press: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: [], pop: {}, fruit: 'ember',
    win: null, winLast: null, bank: 0, bankT: -9999, bankOut: null, dieFly: [], concept: 1, robot: null, lastSkillT: -9999, goldT: -9999, capT: -9999, conceptT: -9999,
    cnt: { gold: 0, early: 0, late: 0, auto: 0, direct: 0, capped: 0, doubles: 0, upgrades: 0, dice: [], per: {} },
    string: 0, spawnN: 0, bagI: 0, nextRareT: 0, mythDone: false, pendingEv: null,
    book: { r: {}, f: {}, v: {} }, bookBump: -9999, bookFly: [], bookOpen: -9999,
    rolled: false, roll: null, vsT: 0, boss: null, bossT0: 0, bossDealt: 0, bossWon: false, bossWinT: 0, finisher: false, finisherFired: false,
    raid: null, raidFired: false, raidAt: 0, palMix: null, pal: 'dusk',
    shout: null, big: null, log: [], texts: [], killTimes: [], minText: 999, slowUntil: -1, inkFrom: -1, inkTo: -1, frames: 0
  };
  var RNG = rng(77);
  function note(kind, n) { S.log.push({ T: Math.round(S.T), kind: kind, n: n }); if (S.log.length > 6000) S.log.splice(0, 1000); }
  function addStop(g, d, kind) { if (g < S.G) return; for (var i = 0; i < S.stops.length; i++) if (S.stops[i].s === g) { S.stops[i].d = Math.max(S.stops[i].d, d); if (kind) S.stops[i].kind = kind; return; } S.stops.push({ s: g, d: d, kind: kind || 'hit' }); S.stops.sort(function (a, b) { return a.s - b.s; }); }
  function ev(g, fn) { S.events.push({ g: g, fn: fn }); S.events.sort(function (a, b) { return a.g - b.g; }); }
  function shake(amp, dur, dir) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || (amp * 50 + 60), dir: dir || 'x' }); }
  function flash(col, dur, kind) { S.flashes.push({ T0: S.T, dur: dur, col: col, kind: kind || 'screen' }); }

  /* ============================================================ foes: wait on the far rail, leap aboard, die by being launched */
  function Foe(h, x, enter, slide, sx0, sy0) { this.h = h; this.x = x; this.enter = enter; this.slide = slide; this.sx0 = sx0; this.sy0 = sy0; this.hits = []; this.death = null; this.scorch = null; this.lift = null; this.hx = -6; this.hy = 30; this.hpLeft = 2; this.vari = null; this.squash = null; }
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90); } return o; };
  Foe.prototype.posAt = function (g) {
    var x, y = GY, rot = 0, a = (g - this.enter) / this.slide;
    if (a < 1) { var u = clamp(a, 0, 1); x = lerp(this.sx0, this.x, u); y = lerp(this.sy0, GY, u) - Math.sin(Math.PI * u) * (this.big ? 44 : 24); }
    else x = this.x;
    if (this.leave !== undefined && g > this.leave) { var q = (g - this.leave) / 600; x += q * 150; y -= Math.sin(Math.PI * Math.min(1, q * 1.4)) * 30 - Math.max(0, q - 0.7) * 200; }
    x += this.big ? Math.min(6, this.kbAt(g)) : this.kbAt(g);
    if (this.lift) y += this.lift(g);
    if (this.vari === 'ghost') y -= 3 + R(Math.sin(g / 260) * 2);
    if (this.death && g >= this.death.g && !this.big) { var s = (g - this.death.g) / 1000, d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; rot = d.spin * s; }
    return { x: x, y: y, rot: rot };
  };
  Foe.prototype.arrive = function () { return this.enter + this.slide; };
  Foe.prototype.tx = function () { return this.x + (this.big ? this.hx : 0); };
  Foe.prototype.gone = function (g) { if (this.leave !== undefined && g - this.leave > 800) return true; if (this.big) return this.death && g - this.death.g > 2600; if (!this.death || g < this.death.g) return false; var p = this.posAt(g); return p.x > W + 50 || p.y > H + 60 || p.y < -80 || g - this.death.g > 2500; };

  function hit(f, g, o) {
    o = o || {}; var p = f.posAt(g), cx = p.x + f.hx + (o.sx || 0), cy = p.y - f.hy + (o.sy || 0), shown = o.dmg ? R(o.dmg) : 0;
    var rec = { g: g, kb: o.kb === undefined ? 4 : o.kb, T: null }; f.hits.push(rec);
    if (o.stop) addStop(g, Math.round(o.stop * (o.noScale ? 1 : KN.ss)), o.kind);
    ev(g, function () {
      rec.T = S.T;
      if (o.shake) shake(Math.max(1, R(o.shake * KN.sh)), o.shakeDur, o.dir);
      if (f.big && shown) { S.bossDealt += shown; S.bossHitT = S.T; }
      snd('hit', o.kill ? 0.7 : 0.35, o.kill ? 1 : 1.2 + (S.string % 4) * 0.06);
    });
    if (o.star !== 0) S.fx.push({ type: 'star', g0: g, x: cx, y: cy, L: o.star || 9, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) S.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg && !o.noNum) { var ns = o.size || 2, top = p.y - (f.big ? 96 : 60); S.nums.push({ g0: g, x: cx + 8 + (o.num ? o.num[0] : 0), y: Math.max(SAFE.y0 + 30 + ns * 2.5, top - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(shown), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 800 : 480) }); }
    if (o.kill && !f.big) { f.death = { g: g, vx: o.launch ? o.launch[0] : 260, vy: o.launch ? o.launch[1] : -260, spin: o.launch ? o.launch[2] : 9 }; }
    return { x: cx, y: cy };
  }
  /* a kill: the hit, the next boarder leaps 10 ms later (unless a set piece is due), the loot on the frame of contact */
  function kill(f, g, o) {
    o.kill = 1; f.doomed = true; f.hpLeft = 0;
    if (f.big) { o.stop = Math.max(o.stop || 0, 260); o.noScale = 1; f.death = { g: g, vx: 0, vy: 0, spin: 0 }; ev(g, function () { bossKilled(f); }); }
    var at = hit(f, g, o);
    if (!f.big && S.mode === 'farm') { var due = scriptDue(); if (due) S.pendingEv = due; else spawnFoe(g + 10); }
    if (!f.big) ev(g, function () { onKill(f, at); });
    if (f.vari && !f.big) { addStop(g, 120, 'hit'); S.fx.push({ type: 'ring', g0: g, x: at.x, y: at.y, r0: 6, r1: 46, th: 4, col: COL.violet, col2: COL.violetL, life: 360 }); ev(g, function () { shake(4, 260, 'xy'); }); }
    return at;
  }

  /* ============================================================ effects (game time) */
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
          if (f.type === 'debris' && y > GY) { var tHit = s * 0.6; y = GY - Math.abs(Math.sin(s * 9)) * 6 * (1 - u); x = f.x + vx * tHit + vx * 0.25 * (s - tHit); }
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
        (f.pal || [[COL.redD, 1], [COL.red, 0.8], [COL.orange, 0.55], [COL.fire, 0.3]]).forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R((f.base || GY) - hh), 2, R(hh)); } });
        break; }
      case 'speed': {
        var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL;
        for (i = 0; i < f.n; i++) { if (f.vert) { var xv = lerp(f.x0, f.x1, rs()), lv2 = 14 + rs() * 30, ys = lerp(f.y1, f.y0, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xv), R(ys))) c.fillRect(R(xv), R(ys), 1, R(lv2)); continue; }
          var yy = lerp(f.y0, f.y1, rs()), l2 = 20 + rs() * 50, xs = lerp(f.x0, f.x1, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xs), R(yy))) c.fillRect(R(xs), R(yy), R(l2), 1); }
        break; }
      case 'smoke': {
        var foe = f.foe;
        for (i = 0; i < 10; i++) { var sg = f.g0 + i * 45; if (g < sg || g - sg > 420) continue; var sa = (g - sg) / 420, fp = foe.posAt(sg); c.fillStyle = i & 1 ? COL.smoke : COL.smokeL; disc(c, fp.x - 6 + (i % 3) * 5, fp.y - 40 - sa * 26, 2 + 4 * sa, sa < 0.5 ? 1 : sa < 0.75 ? 0.5 : 0.25); }
        break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40); c.fillStyle = f.col || COL.pale; pline(c, f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(c, f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); break; }
      case 'bolt': {   // lightning from the sky to a point, jagged, flickers
        if (a > 60 && a < 110 && (Math.floor(a / 25) & 1)) break;
        var rb = rng(f.seed), bx0 = f.x + (rb() - 0.5) * 30, by0 = -4, pts = [[bx0, by0]], ny = 0;
        while (ny < f.y1) { ny = Math.min(f.y1, pts[pts.length - 1][1] + 6 + rb() * 10); var nx = lerp(bx0, f.x, ny / f.y1) + (rb() - 0.5) * 10 * (1 - ny / f.y1 * 0.6); pts.push([nx, ny]); }
        var wb = a < 50 ? f.w : Math.max(1, R(f.w * (1 - u)));
        for (i = 1; i < pts.length; i++) { c.fillStyle = f.deep || COL.cyan; pline(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], wb + 2); }
        for (i = 1; i < pts.length; i++) { c.fillStyle = f.col || COL.pale; pline(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], Math.max(1, wb)); }
        break; }
      case 'crescent': {   // a slash wave flying from a hero to the Sea King
        var qc = clamp(a / f.dur, 0, 1); if (qc >= 1) break;
        var cxp = lerp(f.x0, f.x1, eo(qc)), cyp = lerp(f.y0, f.y1, eo(qc)) - Math.sin(Math.PI * qc) * 8, rcr = f.r || 7;
        for (var k = 2; k >= 0; k--) { var tq2 = Math.max(0, qc - k * 0.08), tx2 = lerp(f.x0, f.x1, eo(tq2)), ty2 = lerp(f.y0, f.y1, eo(tq2)) - Math.sin(Math.PI * tq2) * 8;
          for (var aa = -1.2; aa <= 1.2; aa += 0.12) { c.fillStyle = k === 0 ? (Math.abs(aa) < 0.5 ? COL.pale : f.col) : f.col; dpx(c, tx2 + Math.cos(aa) * rcr, ty2 + Math.sin(aa) * rcr * 1.3, k === 0 ? 1 : k === 1 ? 0.5 : 0.25, k === 0 ? 2 : 1); } }
        break; }
    }
  }
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }

  /* ============================================================ hero poses (the swing from animlab) */
  function idle(g, x, y) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x, y: y, trail: TRAIL }; }
  function swing(g, b, o) {
    var a = g - b, A = o.ant || 60, Sx = o.str || 35, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, an = o.stab ? 'cast' : 'attack', f = o.flip ? -1 : 1, y = o.y, tr = o.trail || TRAIL;
    if (a < A) return { anim: an, tick: o.stab ? 1 : 2, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip, trail: tr };
    if (a < A + Sx) return { anim: an, tick: o.stab ? 3 : 4, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, trail: tr, smear: 1 };
    if (a < A + Sx + 90) return { anim: an, tick: 5, x: x + L2 * f, y: y, flip: o.flip, trail: tr };
    if (a < A + Sx + 170) return { anim: an, tick: 7, x: x + L2 * 0.6 * f, y: y, flip: o.flip, trail: tr };
    return { anim: an, tick: 9, x: x + L2 * 0.2 * f, y: y, flip: o.flip, trail: tr };
  }
  function arcFx(g, x, y, big, flip, down) {
    var f = flip ? -1 : 1, a0 = down ? -2.3 : -1.9, a1 = down ? 0.5 : 0.9;
    if (flip) { a0 = Math.PI - a0; a1 = Math.PI - a1; }
    S.fx.push({ type: 'arc', g0: g, x: x + 6 * f, y: y - 30, r: big ? 34 : 26, a0: a0, a1: a1, th: big ? 8 : 5, life: big ? 170 : 120 });
  }

  /* ============================================================ actions */
  function actLight(f) {
    var b = Math.max(S.G, f.arrive() - KN.ant - KN.str + 15), ct = b + KN.ant + KN.str, idx = S.string++ % 3, boss = !!f.big;
    f.hpLeft--; var fin = !boss && f.hpLeft <= 0, stab = idx === 1 && !fin, lunge = stab ? 9 : fin ? 11 : 7;
    if (!stab) arcFx(ct - 30, HX + 7, GY, fin || idx === 2, false, fin && (S.string & 1)); else S.fx.push({ type: 'line', g0: ct - 20, x0: HX + 10, y0: GY - 31, x1: f.tx() + 16, y1: GY - 31, w: 2, life: 130 });
    if (fin) kill(f, ct, { dmg: 25 + (S.kills * 7) % 11, size: 2, ncol: COL.pale, nshade: COL.dust, kb: 0, stop: KN.bigStop, shake: KN.bigShake, star: 12, sparks: 11, launch: [220 + (S.kills % 3) * 50, -300 - (S.kills % 4) * 40, 9 + (S.kills % 3)] });
    else hit(f, ct, { dmg: boss ? 60 + (S.string * 13) % 30 : 10, size: 2, noNum: !boss, kb: boss ? 2 : 5, stop: KN.stop, shake: KN.shake, star: 7, sparks: 6 });
    S.lightsSince++;
    S.act = { name: 'light', start: b, end: b + KN.period, hero: function (g) { return g < b ? idle(g) : swing(g, b, { stab: stab, ant: KN.ant, str: KN.str, lunge: lunge }); } };
  }
  function actSkill(name, f, form) {
    var full = form === 'full';
    S.cdEnd[name] = S.G + KN.cd[name] * (S.mode === 'boss' ? 0.6 : 1); S.pop[name] = S.T; S.lightsSince = 0; S.lastSkillT = S.T; note('skill', (name === 'fruit' ? S.fruit : name) + ':' + (full ? 'full' : 'short'));
    if (full) { S.fx.push({ type: 'ring', g0: S.G, x: HX, y: GY - 28, r0: 4, r1: 40, th: 3, col: COL.gold, col2: COL.goldL, life: 320 }); S.fullT = S.T; }
    if (name === 'fruit') return S.fruit === 'storm' ? skStorm(f) : full ? skFruitFull(f) : skFruit(f);
    if (name === 'style') return full ? skStyleFull(f) : skStyle(f);
    if (name === 'weapon') return full ? skSwordFull(f) : skSword(f);
    return skUlt(f, S.mode !== 'boss' && !full);
  }
  function sayShout(txt, col) { S.shout = { txt: txt, T0: S.T, col: col || COL.gold }; }
  function finish(f, g, o) { if (f.big) { if (o.canKill && S.finisher) { S.finisher = false; return kill(f, g, o); } return hit(f, g, o); } return kill(f, g, o); }

  function skFruit(f) {   // FLAME FIST (the common fruit you start with): small, stays in the lane, no shout
    var t = KN.ts, b = Math.max(S.G, f.arrive() - R(300 * t)), REL = b + R(360 * t), IMP = b + R(455 * t), tx = f.tx(), y0 = GY - 30;
    S.fx.push({ type: 'gather', g0: b, x: HX + 16, y: y0, r: 40, n: 30, seed: b, life: REL - b });
    S.fx.push({ type: 'ball', g0: REL, x0: HX + 22, y0: y0, x1: tx - 4, y1: y0, dur: IMP - REL, life: IMP - REL });
    finish(f, IMP, { dmg: 248, size: 3, ncol: COL.fire, nshade: COL.red, kb: f.big ? 3 : 0, stop: 80, shake: 4, dir: 'xy', star: 14, sparks: 0, col: COL.fire, launch: [360, -220, 7], num: [0, -8] });
    if (!f.big) f.scorch = IMP;
    S.fx.push({ type: 'ring', g0: IMP, x: tx - 2, y: GY - 28, r0: 6, r1: 36, th: 3, col: COL.orange, col2: COL.fire, life: 260 });
    S.fx.push({ type: 'pillar', g0: IMP + 10, x: tx, w: 12, h: 52, seed: 8, life: 300 });
    S.fx.push({ type: 'parts', g0: IMP, x: tx, y: GY - 28, n: 14, seed: IMP + 1, spd: [100, 240], ang: [-3.1, 0.5], grav: 300, life: 340, cols: [COL.fire, COL.orange, COL.red, COL.pale], streak: 0.03, size: 1 });
    if (!f.big) S.fx.push({ type: 'smoke', g0: IMP + 40, foe: f, life: 820 });
    var END = b + R(760 * t);
    S.act = { name: 'fruit', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < REL) return { anim: 'palm', tick: 0, x: HX - 2, sx: 1 + 0.05 * (a / (REL - b)), sy: 1 - 0.05 * (a / (REL - b)), trail: COL.orange };
      if (g < IMP + 120) return { anim: 'palm', tick: 3, x: HX + 2, trail: COL.orange };
      return { anim: 'palm', tick: 6, x: HX, trail: COL.orange }; } };
  }
  /* STORM CALL: the fruit from the roll (legendary). Owns the screen: night falls, four bolts walk toward him, the last inverts the frame. */
  function skStorm(f) {
    var b = Math.max(S.G, f.arrive() - 200), CH = b + 300, B = [CH + 70, CH + 150, CH + 230, CH + 340], tx = f.tx(), END = B[3] + 560, i;
    sayShout('STORM CALL', RAR[4].c); ev(b, function () { snd('thunder', 0.8); snd('zap', 0.6); });
    S.fx.push({ type: 'gather', g0: b, x: HX + 18, y: GY - 32, r: 56, n: 50, seed: b, life: CH - b, cols: [COL.pale, RAR[4].l, COL.cyan] });
    S.fx.push({ type: 'ring', g0: b, x: HX, y: GY, r0: 36, r1: 6, th: 2, sq: 0.3, col: RAR[4].c, life: CH - b });
    for (i = 0; i < 3; i++) { var bx = lerp(HX + 40, tx - 8, i / 3); S.fx.push({ type: 'bolt', g0: B[i], x: bx, y1: GY, w: 2 + i, seed: B[i], life: 180, col: COL.pale, deep: i & 1 ? COL.cyan : RAR[4].c });
      S.fx.push({ type: 'ring', g0: B[i], x: bx, y: GY, r0: 3, r1: 18 + i * 6, th: 2, sq: 0.3, col: COL.cyanL, life: 240 }); (function (gg) { ev(gg, function () { shake(2 + i, 120, 'y'); snd('zap', 0.5, 1 + i * 0.1); }); })(B[i]); }
    S.fx.push({ type: 'bolt', g0: B[3], x: tx, y1: GY - 4, w: 5, seed: B[3] + 7, life: 260, col: COL.pale, deep: RAR[4].c });
    finish(f, B[3], { dmg: 777, size: 4, ncol: RAR[4].l, nshade: RAR[4].c, kb: f.big ? 4 : 0, stop: 150, noScale: 1, shake: 7, shakeDur: 380, dir: 'xy', star: 20, sparks: 20, col: COL.pale, sparkCols: [COL.pale, COL.cyanL, RAR[4].c], launch: [240, -560, 15], num: [-6, -10], canKill: 1 });
    ev(B[3], function () { flash(COL.pale, 60, 'invert'); });
    S.fx.push({ type: 'ring', g0: B[3], x: tx, y: GY - 30, r0: 8, r1: 64, th: 5, col: RAR[4].c, col2: COL.pale, life: 380 });
    S.fx.push({ type: 'ring', g0: B[3] + 50, x: tx, y: GY, r0: 6, r1: 80, th: 3, sq: 0.25, col: COL.cyanL, life: 360 });
    S.fx.push({ type: 'pillar', g0: B[3] + 10, x: tx, w: 16, h: 100, seed: 4, life: 420, pal: [[RAR[4].d, 1], [RAR[4].c, 0.7], [RAR[4].l, 0.45], [COL.pale, 0.2]] });
    S.act = { name: 'fruit', end: END, dimFrom: b, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < CH) return { anim: 'palm', tick: 0, x: HX - 2, trail: RAR[4].c, outline: (Math.floor(a / 45) & 1) ? RAR[4].c : COL.cyanL };
      if (g < B[3] + 160) return { anim: 'palm', tick: 3, x: HX + 2, sx: g < CH + 60 ? 1.12 : 1, sy: g < CH + 60 ? 0.9 : 1, trail: RAR[4].c };
      return { anim: 'palm', tick: 6, x: HX, trail: RAR[4].c }; } };
    S.act.dim = function (g) { if (g < b) return 0; if (g < CH) return 0.6 * (g - b) / (CH - b); if (g < B[3] + 250) return 0.6; return 0.6 * Math.max(0, 1 - (g - B[3] - 250) / 200); };
  }
  function skStyle(f) {   // GALE RUSH: two jabs and a launcher, small (no shout)
    var t = KN.ts, b = Math.max(S.G, f.arrive() - R(200 * t)), C0 = b + R(120 * t), D1 = C0 + R(55 * t), H1 = D1 + R(45 * t), H2 = H1 + R(95 * t), H3 = H2 + R(130 * t), tx = f.tx(), SX = tx - 26, END = H3 + R(380 * t);
    S.fx.push({ type: 'speed', g0: C0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 10, seed: b, life: 160 });
    S.fx.push({ type: 'dust', g0: C0, x: HX, y: GY, n: 6, dir: -1, seed: b + 2, life: 280 });
    hit(f, H1, { dmg: 31, noNum: !f.big, kb: f.big ? 1 : 3, stop: 30, shake: 2, star: 8, sparks: 6, col: COL.cyanL });
    hit(f, H2, { dmg: 36, noNum: !f.big, kb: f.big ? 1 : 3, stop: 30, shake: 2, star: 8, sparks: 6, col: COL.cyanL, num: [10, 6] });
    S.fx.push({ type: 'arc', g0: H3 - 30, x: SX + 10, y: GY - 34, r: 32, a0: 1.2, a1: -1.5, th: 8, life: 180, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    finish(f, H3, { dmg: 164, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 110, shake: 5, dir: 'y', star: 14, sparks: 14, col: COL.cyanL, sparkCols: [COL.cyan, COL.cyanL, COL.pale], launch: [70, -560, 11], num: [-6, -8] });
    S.fx.push({ type: 'ring', g0: H3, x: tx, y: GY - 34, r0: 6, r1: 40, th: 3, col: COL.cyan, col2: COL.cyanL, life: 280 });
    S.act = { name: 'style', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < C0) { var u = a / (C0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.12 * eo(u), sy: 1 - 0.14 * eo(u), trail: TRAIL }; }
      if (g < D1) { var q = (g - C0) / (D1 - C0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, SX, eo(q)), sx: 1.5, sy: 0.82, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < H2 - 60) return swing(g, H1 - 35, { stab: 1, x: SX, ant: 15, str: 20, lunge: 6 });
      if (g < H3 - 70) return swing(g, H2 - 35, { x: SX, ant: 15, str: 20, lunge: 7 });
      if (g < H3) return { anim: 'attack', tick: 2, x: SX - 2, sx: 1.12, sy: 0.86, trail: TRAIL };
      if (g < H3 + 140) { var r0 = (g - H3) / 140; return { anim: 'attack', tick: r0 < 0.3 ? 4 : 6, x: SX + 4, y: GY - R(Math.sin(Math.PI * r0) * 16), trail: TRAIL, smear: r0 < 0.3 ? 1 : 0 }; }
      var r = clamp((g - H3 - 140) / (END - H3 - 140), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(SX + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
  }
  function skSword(f) {   // TIDE CUT: dash through, the cut lands late (no shout)
    var t = KN.ts, b = Math.max(S.G, f.arrive() - R(330 * t)), DASH0 = b + R(190 * t), DASH1 = b + R(265 * t), CUT = b + R(400 * t), tx = f.tx(), END_X = Math.min(W - 30, tx + 64), HOME0 = b + R(560 * t), END = b + R(760 * t);
    S.fx.push({ type: 'glint', g0: b + R(110 * t), x: HX - 14, y: GY - 58, life: 90 });
    S.fx.push({ type: 'dust', g0: DASH0, x: HX, y: GY, n: 6, dir: -1, seed: b + 9, life: 300 });
    S.fx.push({ type: 'speed', g0: DASH0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: b + 4, life: 180 });
    S.fx.push({ type: 'line', g0: CUT - 80, x0: tx - 26, y0: GY - 52, x1: tx + 30, y1: GY - 6, w: 4, life: 260, col: COL.cyanL, deep: COL.cyanD });
    finish(f, CUT, { dmg: 87, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 110, shake: 5, dir: 'xy', star: 15, sparks: 16, col: COL.cyanL, launch: [330, -380, 12], num: [-4, -6] });
    S.fx.push({ type: 'ring', g0: CUT, x: tx, y: GY - 28, r0: 6, r1: 34, th: 3, col: COL.cyan, col2: COL.cyanL, life: 260 });
    S.act = { name: 'weapon', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < DASH0) { var u = a / (DASH0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.14 * eo(u), sy: 1 - 0.16 * eo(u), trail: TRAIL }; }
      if (g < DASH1) { var q = (g - DASH0) / (DASH1 - DASH0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, END_X, eo(q)), sx: 1.7, sy: 0.78, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < CUT + 60) return { anim: 'attack', tick: 7, x: END_X + 4, trail: TRAIL };
      if (g < HOME0) return { anim: 'attack', tick: 9, x: END_X + 4, trail: TRAIL };
      var r = clamp((g - HOME0) / (END - HOME0), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(END_X + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 14), trail: TRAIL }; } };
  }
  /* ============================================================ FULL FORMS (a gold tap): more beats, longer, the SAME damage number as the short form */
  function skStyleFull(f) {   // GALE RUSH full: three jabs, the launcher, he leaps after the foe and spikes him out of the air
    var t = 1, b = Math.max(S.G, f.arrive() - 200), C0 = b + 120, D1 = C0 + 55, H1 = D1 + 45, H2 = H1 + 75, H2b = H2 + 75, H3 = H2b + 100, UP = H3 + 60, SP = H3 + 280, tx = f.tx(), SX = tx - 26, END = SP + 320;
    S.fx.push({ type: 'speed', g0: C0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 14, seed: b, life: 200 });
    S.fx.push({ type: 'dust', g0: C0, x: HX, y: GY, n: 6, dir: -1, seed: b + 2, life: 280 });
    [H1, H2, H2b].forEach(function (h, k) { hit(f, h, { dmg: 30, noNum: 1, kb: 2, stop: 34, shake: 2, star: 8, sparks: 6, col: COL.cyanL }); });
    S.fx.push({ type: 'arc', g0: H3 - 30, x: SX + 10, y: GY - 34, r: 32, a0: 1.2, a1: -1.5, th: 8, life: 180, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    hit(f, H3, { dmg: 40, noNum: 1, kb: 0, stop: 70, shake: 4, dir: 'y', star: 12, sparks: 10, col: COL.cyanL });
    f.lift = function (g) { if (g < H3) return 0; return -R(34 * eo((g - H3) / 220)); };
    S.fx.push({ type: 'speed', g0: UP, vert: 1, x0: SX - 10, x1: SX + 30, y0: 10, y1: GY, n: 12, seed: b + 5, life: 260, col: COL.cyanL });
    S.fx.push({ type: 'arc', g0: SP - 40, x: SX + 18, y: GY - 44, r: 34, a0: -2.3, a1: 0.5, th: 9, life: 200, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    finish(f, SP, { dmg: 164, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 150, noScale: 1, shake: 6, dir: 'xy', star: 18, sparks: 18, col: COL.cyanL, sparkCols: [COL.cyan, COL.cyanL, COL.pale], launch: [420, -120, 14], num: [-6, -8] });
    S.fx.push({ type: 'ring', g0: SP, x: tx, y: GY - 56, r0: 6, r1: 50, th: 4, col: COL.cyan, col2: COL.pale, life: 320 });
    S.fx.push({ type: 'ring', g0: SP + 120, x: SX + 14, y: GY, r0: 4, r1: 40, th: 2, sq: 0.25, col: COL.cyanL, life: 300 });
    S.act = { name: 'style', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < C0) { var u = a / (C0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.12 * eo(u), sy: 1 - 0.14 * eo(u), trail: TRAIL }; }
      if (g < D1) { var q = (g - C0) / (D1 - C0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, SX, eo(q)), sx: 1.5, sy: 0.82, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < H2 - 50) return swing(g, H1 - 35, { stab: 1, x: SX, ant: 15, str: 20, lunge: 6 });
      if (g < H2b - 50) return swing(g, H2 - 35, { x: SX, ant: 15, str: 20, lunge: 6 });
      if (g < H3 - 70) return swing(g, H2b - 35, { stab: 1, x: SX, ant: 15, str: 20, lunge: 7 });
      if (g < H3) return { anim: 'attack', tick: 2, x: SX - 2, sx: 1.12, sy: 0.86, trail: TRAIL };
      if (g < UP) return { anim: 'attack', tick: 4, x: SX + 4, y: GY - R(6 * (g - H3) / (UP - H3)), trail: TRAIL, smear: 1 };
      if (g < SP - 60) { var r1 = (g - UP) / (SP - 60 - UP); return { anim: 'jump', tick: 0, x: R(lerp(SX + 4, SX + 10, r1)), y: GY - R(46 * eo(r1)), trail: TRAIL, ghosts: 1 }; }
      if (g < SP + 80) { var r2 = (g - SP + 60) / 140; return { anim: 'downslash', tick: Math.min(2, Math.floor(r2 * 3)), x: SX + 12, y: GY - 46 + R(8 * r2), sx: 1.1, sy: 1.1, trail: TRAIL, smear: r2 < 0.5 ? 1 : 0 }; }
      if (g < SP + 200) { var r3 = (g - SP - 80) / 120; return { anim: 'fall', tick: 0, x: SX + 12, y: GY - R(38 * (1 - ei(r3))), trail: TRAIL }; }
      var r = clamp((g - SP - 200) / (END - SP - 200), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(SX + 12, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
  }
  function skSwordFull(f) {   // TIDE CUT full: the dash, he stands still with his back to the foe, the blade clicks home, then the X lands
    var b = Math.max(S.G, f.arrive() - 330), DASH0 = b + 190, DASH1 = b + 265, STILL = DASH1 + 40, CLICK = STILL + 240, CUT = CLICK + 40, tx = f.tx(), END_X = Math.min(W - 30, tx + 64), HOME0 = CUT + 200, END = HOME0 + 220;
    S.fx.push({ type: 'glint', g0: b + 110, x: HX - 14, y: GY - 58, life: 90 });
    S.fx.push({ type: 'dust', g0: DASH0, x: HX, y: GY, n: 8, dir: -1, seed: b + 9, life: 300 });
    S.fx.push({ type: 'speed', g0: DASH0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 16, seed: b + 4, life: 200 });
    S.fx.push({ type: 'line', g0: DASH0 + 30, x0: HX + 10, y0: GY - 30, x1: END_X - 6, y1: GY - 30, w: 2, life: 300, col: COL.pale, deep: COL.cyanD });
    S.fx.push({ type: 'glint', g0: CLICK - 40, x: END_X + 10, y: GY - 40, life: 140, col: COL.goldL });
    ev(CLICK, function () { snd('ring_lock', 0.5, 1.4); });
    S.fx.push({ type: 'line', g0: CUT - 30, x0: tx - 30, y0: GY - 58, x1: tx + 30, y1: GY - 2, w: 5, life: 320, col: COL.pale, deep: COL.cyanD });
    S.fx.push({ type: 'line', g0: CUT + 30, x0: tx + 30, y0: GY - 58, x1: tx - 30, y1: GY - 2, w: 5, life: 300, col: COL.cyanL, deep: COL.cyanD });
    finish(f, CUT + 30, { dmg: 87, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 170, noScale: 1, shake: 7, dir: 'xy', star: 20, sparks: 22, col: COL.cyanL, launch: [380, -420, 14], num: [-4, -6] });
    ev(CUT + 30, function () { flash(null, 50, 'invert'); });
    S.fx.push({ type: 'ring', g0: CUT + 30, x: tx, y: GY - 30, r0: 6, r1: 56, th: 4, col: COL.cyan, col2: COL.pale, life: 340 });
    S.fx.push({ type: 'ring', g0: CUT + 90, x: tx, y: GY, r0: 4, r1: 60, th: 2, sq: 0.25, col: COL.cyanL, life: 320 });
    S.act = { name: 'weapon', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < DASH0) { var u = a / (DASH0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.16 * eo(u), sy: 1 - 0.18 * eo(u), trail: TRAIL }; }
      if (g < DASH1) { var q = (g - DASH0) / (DASH1 - DASH0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, END_X, eo(q)), sx: 1.8, sy: 0.76, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < CLICK) return { anim: 'attack', tick: 9, x: END_X + 4, trail: TRAIL };
      if (g < HOME0) return { anim: 'attack', tick: 7, x: END_X + 4, trail: TRAIL, outline: g < CLICK + 120 ? COL.goldL : null };
      var r = clamp((g - HOME0) / (END - HOME0), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(END_X + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 14), trail: TRAIL }; } };
    S.act.dim = function (g) { if (g < DASH1) return 0; if (g < CLICK) return 0.45 * clamp((g - DASH1) / 120, 0, 1); return 0.45 * Math.max(0, 1 - (g - CLICK) / 260); };
  }
  function skFruitFull(f) {   // FLAME FIST full: a long gather, the fist, the foe stands in a ring of three fire pillars
    var b = Math.max(S.G, f.arrive() - 420), REL = b + 440, IMP = b + 540, tx = f.tx(), y0 = GY - 30, END = IMP + 560;
    S.fx.push({ type: 'gather', g0: b, x: HX + 16, y: y0, r: 64, n: 56, seed: b, life: REL - b, cols: [COL.pale, COL.fire, COL.gold] });
    S.fx.push({ type: 'ring', g0: b, x: HX + 16, y: y0, r0: 40, r1: 4, th: 2, col: COL.orange, life: REL - b });
    S.fx.push({ type: 'ball', g0: REL, x0: HX + 22, y0: y0, x1: tx - 4, y1: y0, dur: IMP - REL, life: IMP - REL });
    finish(f, IMP, { dmg: 248, size: 3, ncol: COL.fire, nshade: COL.red, kb: 0, stop: 150, noScale: 1, shake: 7, dir: 'xy', star: 18, sparks: 0, col: COL.fire, launch: [300, -460, 9], num: [0, -8] });
    if (!f.big) f.scorch = IMP;
    [[-16, 40, 0], [0, 84, 40], [16, 40, 80]].forEach(function (q, i) { S.fx.push({ type: 'pillar', g0: IMP + q[2], x: tx + q[0], w: i === 1 ? 14 : 9, h: q[1], seed: 8 + i, life: 420 }); });
    S.fx.push({ type: 'ring', g0: IMP, x: tx - 2, y: GY - 28, r0: 6, r1: 48, th: 4, col: COL.orange, col2: COL.fire, life: 320 });
    S.fx.push({ type: 'ring', g0: IMP + 80, x: tx, y: GY, r0: 6, r1: 70, th: 2, sq: 0.25, col: COL.fire, life: 360 });
    S.fx.push({ type: 'parts', g0: IMP, x: tx, y: GY - 28, n: 26, seed: IMP + 1, spd: [120, 300], ang: [-3.1, 0.2], grav: 260, life: 520, cols: [COL.fire, COL.orange, COL.red, COL.pale, COL.gold], streak: 0.03, size: 1 });
    if (!f.big) S.fx.push({ type: 'smoke', g0: IMP + 40, foe: f, life: 820 });
    S.act = { name: 'fruit', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < REL) { var u = a / (REL - b); return { anim: 'palm', tick: 0, x: HX - 3, sx: 1 + 0.08 * u, sy: 1 - 0.08 * u, trail: COL.orange, outline: (Math.floor(a / 60) & 1) ? COL.fire : null }; }
      if (g < IMP + 160) return { anim: 'palm', tick: 3, x: HX + 3, sx: g < REL + 60 ? 1.14 : 1, sy: g < REL + 60 ? 0.9 : 1, trail: COL.orange };
      return { anim: 'palm', tick: 6, x: HX, trail: COL.orange }; } };
    S.act.dim = function (g) { if (g < b) return 0; if (g < REL) return 0.4 * (g - b) / (REL - b); if (g < IMP + 300) return 0.4; return 0.4 * Math.max(0, 1 - (g - IMP - 300) / 200); };
  }
  /* TIDE BREAKER: the rare one, owns the screen. Short in the farm, with the cut-in on the boss. */
  function skUlt(f, short) {
    var t = short ? KN.ts : 1, b = Math.max(S.G, f.arrive() - 200), CH = b + R((short ? 90 : 150) * t), IN = CH + R(90 * t), NH = short ? 3 : 5, GAP = R((short ? 75 : 80) * t), FIN, i, tx = f.tx(), big = !!f.big;
    var sides = big ? [[-34, 0, false], [-30, -16, false], [-38, -26, false], [-26, -10, false], [-34, -32, false]] : [[-34, 0, false], [34, 0, true], [-30, -14, false], [32, -18, true], [-26, -30, false]];
    if (!short) { addStop(CH, 640, 'cutin'); ev(CH, function () { note('cutin'); snd('glory', 0.7); }); }
    else { sayShout('TIDE BREAKER', COL.cyanL); ev(b, function () { snd('splash', 0.6); }); }
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    FIN = hits[NH - 1] + R((short ? 140 : 170) * t);
    if (!big) f.lift = function (g) { if (g < IN) return 0; if (g < FIN) return -Math.min(34, (g - IN) * 0.09); if (g < FIN + 20) return -34 + 34 * (g - FIN) / 20; return 0; };
    var lift = function (g) { return f.lift ? f.lift(g) : 0; };
    hits.forEach(function (h, k) { var sd = sides[k % 5], hx = tx + sd[0], hy = GY + sd[1] + lift(h); arcFx(h - 25, hx, hy, false, sd[2], k & 1);
      hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 2, noNum: !big, kb: 0, stop: 22, shake: 2, star: 8, sparks: 5, num: [18 + (k & 1) * 14, 6 - k * 4], numLife: 380, noScale: 1 }); });
    var fx0 = tx, fy0 = GY - (big ? 44 : 30);
    S.fx.push({ type: 'line', g0: FIN - 10, x0: fx0 - 70, y0: fy0 - 70, x1: fx0 + 60, y1: fy0 + 40, w: 5, life: 320, col: COL.pale, deep: COL.cyan });
    finish(f, FIN, { dmg: 9999, size: short ? 4 : 5, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: short ? 130 : 190, noScale: 1, shake: 8, shakeDur: 450, dir: 'xy', star: 22, starLife: 220, sparks: 22, col: COL.cyanL, launch: [520, -200, 16], num: [-20, -6], numDelay: 70, numLife: 760, canKill: 1 });
    ev(FIN, function () { flash(null, 66, 'invert'); });
    S.fx.push({ type: 'ring', g0: FIN, x: fx0, y: fy0, r0: 8, r1: 70, th: 5, col: COL.cyan, col2: COL.pale, life: 380 });
    S.fx.push({ type: 'ring', g0: FIN + 60, x: fx0, y: GY, r0: 6, r1: 90, th: 3, sq: 0.22, col: COL.cyanL, life: 380 });
    S.fx.push({ type: 'pillar', g0: FIN + 10, x: fx0, w: 18, h: 110, seed: 9, life: 420, pal: [[COL.cyanD, 1], [COL.cyan, 0.7], [COL.cyanL, 0.45], [COL.pale, 0.2]] });
    S.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 40, y1: H - 20, n: 16, seed: FIN + 3, life: 260, col: COL.cyanL });
    var END = FIN + R((short ? 320 : 420) * t);
    S.act = { name: 'ult', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g <= CH) return { anim: 'attack', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.cyanL : COL.cyan, trail: TRAIL };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'attack', tick: 5, x: lerp(HX, tx + sides[0][0], eo(q)), sx: 1.6, sy: 0.8, trail: TRAIL, smear: 1, ghosts: 1 }; }
      for (var k = 0; k < NH; k++) { var h = hits[k], sd = sides[k % 5]; if (g < h + GAP - 40 || k === NH - 1 && g < FIN - 110) { var ly = GY + sd[1] + lift(h); var p = swing(g, h - 40, { x: tx + sd[0] - (sd[2] ? -6 : 6), y: ly, flip: sd[2], ant: 18, str: 22, lunge: 6 }); p.ghosts = g - (h - 40) < 30 ? 1 : 0; return p; } }
      if (g < FIN - 12) { var q2 = (g - (FIN - 110)) / 98; return { anim: 'attack', tick: 2, x: lerp(tx - 26, tx - 34, eo(q2)), y: lerp(GY - 30, GY - 62, eo(q2)), outline: COL.cyanL, trail: TRAIL, ghosts: 1 }; }
      if (g < FIN + 5) return { anim: 'attack', tick: 4, x: tx - 22, y: GY - 38, sx: 1.2, sy: 1.15, trail: TRAIL, smear: 1 };
      if (g < FIN + 160) return { anim: 'attack', tick: 6, x: tx - 18, y: lerp(GY - 34, GY, eo((g - FIN) / 160)), trail: TRAIL };
      var r = clamp((g - FIN - 160) / (END - FIN - 160), 0, 1); return { anim: r < 1 ? 'attack' : 'victory', tick: 9, x: lerp(tx - 18, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
    S.act.dim = function (g) { if (g < b) return 0; if (g < CH) return 0.5 * (g - b) / Math.max(1, CH - b); if (g < FIN + 200) return 0.5; return 0.5 * Math.max(0, 1 - (g - FIN - 200) / 150); };
  }

  /* ============================================================ boarders: the queue on the rail, spawning */
  function railX(i) { return W - SAFE.x0 - 58 + i * 40; }
  function newSpec() {
    var n = S.specN = (S.specN || 0) + 1, id = FOEIDS[(n * 7 + Math.floor(n / 3)) % 3], vari = null;
    if (n === KN.variantFirst || (n > KN.variantFirst && (n - KN.variantFirst) % KN.variantEvery === 0)) vari = VNAMES[Math.floor(n / KN.variantEvery) % 3];
    return { id: id, vari: vari, x: railX(2), climb: S.T };
  }
  function fillQueue() { while (S.queue.length < 2) S.queue.push(newSpec()); }
  function spawnFoe(enter) {
    fillQueue(); var q = S.queue.shift(); fillQueue();
    S.spawnN++;
    var f = new Foe(foeH(q.id), FX + (S.spawnN % 2) * 4, enter, KN.leap, q.x, RAILY);
    f.id = q.id; f.hpLeft = KN.hp; f.vari = q.vari;
    if (f.vari) { f.hpLeft = KN.hp + 1; ev(f.arrive(), function () { note('variant'); }); S.fx.push({ type: 'ring', g0: f.arrive(), x: f.x - 4, y: GY, r0: 4, r1: 30, th: 2, sq: 0.3, col: COL.violet, col2: COL.violetL, life: 300 }); }
    S.fx.push({ type: 'dust', g0: f.arrive(), x: f.x, y: GY, n: 4, dir: 1, seed: S.spawnN, life: 220 });
    S.foes.push(f); return f;
  }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function front() { for (var i = 0; i < S.foes.length; i++) { var f = S.foes[i]; if (!f.doomed && !f.big && f.leave === undefined) return f; } return null; }

  /* ============================================================ THE LOOT FOUNTAIN */
  function coinBurst(x, y, n, val, spread, up, delay) {
    var rc = rng((S.kills + 1) * 131 + n + R(x)); for (var j = 0; j < n; j++) S.coins.push({ g0: S.G + (delay || 0), x: x, y: y, vx: (rc() - 0.4) * (spread || 120), vy: -(up || 230) - rc() * 120, burst: 330 + rc() * 120, fly: 260 + j * Math.max(8, 26 - n), val: val, big: val > 1 });
  }
  function onKill(f, at) {
    S.kills++; S.killTimes.push(S.T); note('kill');
    var rc = rng(S.kills * 17 + 3), n = KN.coins[0] + Math.floor(rc() * (KN.coins[1] - KN.coins[0] + 1));
    coinBurst(at.x, at.y, n, 1, 130, 240);
    S.fx.push({ type: 'parts', g0: S.G, x: at.x, y: at.y, n: 6, seed: S.kills, spd: [120, 220], ang: [-2.2, -0.9], grav: 500, life: 360, cols: [COL.gold, COL.goldL], size: 1 });   // a gold puff upward: the fountain mouth
    if (f.vari) { var k = f.vari; if (!S.book.v[k]) { S.book.v[k] = S.T + 600; S.bookFly.push({ T0: S.T, x: at.x, y: at.y, row: 2, i: VNAMES.indexOf(k), col: COL.violet }); S.bookBump = S.T + 600; note('book', 'v:' + k); } }
    var tier = 0, fin = 0;
    if (S.mode === 'farm' && !S.pendingEv) {
      var due = S.T >= S.nextRareT || (f.vari && S.T >= S.nextRareT - KN.variantEarly);   // a violet boarder brings the next drop early, never an extra one
      if (due) {
        if (S.bank > 0) { S.bank--; S.bankOut = { T0: S.T, x: at.x, y: at.y - 30 }; makeDouble(at.x, at.y); }
        else { tier = rollTier(); fin = rollFin(tier); makeDrop(at.x, at.y, tier, fin); }
        S.nextRareT = S.T + lerp(KN.rareGap[0], KN.rareGap[1], RNG());
      }
    }
    if (S.pendingEv) { var e = S.pendingEv; S.pendingEv = null; if (e === 'roll') startRoll(at); else if (e === 'boss') startVS(); else if (e === 'raid') startRaid(); }
  }
  function scriptDue() {
    if (!S.raidFired && S.T >= KN.raidAt) return 'raid';
    if (!S.rolled && S.T >= KN.rollAt) return 'roll';
    if (!S.bossWon && !S.boss && S.rolled && (S.kills >= KN.bossKills || S.T >= KN.bossAt + 4000) && S.T >= KN.bossAt - 6000) return 'boss';
    return null;
  }
  /* a drop: it bursts up out of the enemy, hangs in a column that climbs the ladder (white, green, blue...) and stops at the truth, opens, may light up again */
  function makeDrop(x, y, tier, fin, o) {
    o = o || {};
    var STEP = tier >= 3 ? 170 : 140, RISE = 300, hold = [0, 160, 240, 420, 650, 1100][tier], tTop = RISE + tier * STEP, tOpen = tTop + hold, tLuck = fin ? tOpen + 420 : -1, tFly = fin ? tLuck + 820 : tOpen + 560;
    var hx = clamp(o.hx || (FX + 18), SAFE.x0 + 20, SAFE.x1 - 20), hy = o.hy || 46;
    if (tier === 4 && fin === 'golden') fin = 'shiny';   // a gold item cannot turn gold
    var d = { T0: S.T, x0: x, y0: y, hx: hx, hy: hy, tier: tier, fin: fin, RISE: RISE, STEP: STEP, tTop: tTop, tOpen: tOpen, tLuck: tLuck, tFly: tFly, tEnd: tFly + 520, k: -1, opened: false, lit: false, flown: false, target: o.target || null, item: o.item || tier, id: S.dropN = (S.dropN || 0) + 1, die: !!o.die, loser: !!o.loser };
    S.drops.push(d); if (!o.loser) note('drop', tier + (fin ? ':' + fin : '')); else note('broke', tier);
    if (tier === 4 && !o.noSlow) S.slowUntil = S.T + tOpen + 250, S.slowFrom = S.T + tTop - 100;
    if (tier === 5) { S.inkFrom = S.T + tTop - 60; S.inkTo = S.T + tOpen + 160; }
    if (!o.quiet) snd('pop', 0.6, 1.2);
    return d;
  }
  /* REAL rolls: one random number per roll against KN.odds (percent, adds to 100). A lucky drop is rolled twice and keeps the better. */
  var RNGD = rng(4242);
  function rollTier() { var r = RNGD() * 100, acc = 0; for (var t = 1; t <= 5; t++) { acc += KN.odds[t]; if (r < acc) return t; } return 1; }
  function rollFin(tier) { if (RNGD() * 100 >= KN.finOdds) return 0; var f = ['golden', 'shiny', 'giant'][Math.floor(RNGD() * 3)]; return tier === 4 && f === 'golden' ? 'shiny' : f; }
  function makeDouble(x, y) {
    var a = rollTier(), b = rollTier(), keepRight = b >= a, win = Math.max(a, b), lose = Math.min(a, b), fin = rollFin(win), hx = clamp(FX + 18, SAFE.x0 + 40, SAFE.x1 - 40);
    var dl = makeDrop(x, y, keepRight ? lose : win, keepRight ? 0 : fin, { hx: hx - 20, hy: 64, die: 1, loser: keepRight, quiet: 1 });
    var dr = makeDrop(x, y, keepRight ? win : lose, keepRight ? fin : 0, { hx: hx + 20, hy: 64, die: 1, loser: !keepRight });
    var W2 = keepRight ? dr : dl, L2 = keepRight ? dl : dr;
    var HOLD = KN.faceOff; W2.tOpen += HOLD; if (W2.fin) { W2.tLuck += HOLD; W2.tFly += HOLD; } else W2.tFly += HOLD; W2.tEnd = W2.tFly + 520;   // both rolls stand side by side, then the worse one breaks first
    L2.STEP = W2.STEP; L2.tTop = L2.RISE + L2.tier * L2.STEP; L2.tOpen = W2.tOpen - HOLD + 120; L2.tLuck = -1; L2.tFly = L2.tOpen + 420; L2.tEnd = L2.tFly + 520;
    W2.pair = L2; L2.pair = W2;
    S.cnt.doubles++; if (win > lose) S.cnt.upgrades++; S.cnt.dice.push([a, b]);
    note('double', a + '/' + b); return W2;
  }
  function dropAge(d) { return S.T - d.T0; }
  function dropLogic(d) {
    var a = dropAge(d), k = a < d.RISE ? -1 : Math.min(d.tier, Math.floor((a - d.RISE) / d.STEP) + 1);
    if (a >= d.RISE && d.k < 0) d.k = 0;
    if (k > d.k && k >= 1) { d.k = k; var top = k === d.tier; snd('ding', 0.4 + k * 0.08, 0.9 + k * 0.12); if (k >= 3) shake(top ? k : 1, 120 + (top ? 120 : 0), 'y'); if (top) { flash(RAR[k].c, 50, 'screen'); if (d.tier >= 4) snd(d.tier === 5 ? 'heartbeat' : 'luck_on', 0.7); } }
    if (!d.opened && a >= d.tOpen && d.loser) { d.opened = true; d.openT = S.T; d.flown = true; d.booked = true; snd('letgo', 0.5, 1.3); shake(2, 120, 'x');
      coinBurst(d.hx, d.hy, [0, 3, 5, 7, 10, 14][d.tier], [0, 1, 2, 3, 5, 10][d.tier], 160, 140);
      S.fx.push({ type: 'parts', g0: S.G, x: d.hx, y: d.hy, n: 14, seed: d.id * 3, spd: [60, 170], ang: [-3.1, 0], grav: 520, life: 520, cols: [RAR[d.tier].c, RAR[d.tier].d, COL.pale], size: 1 }); return; }
    if (d.loser) return;
    if (!d.opened && a >= d.tOpen) { d.opened = true; d.openT = S.T; snd(RAR[d.tier].snd, 0.8); if (d.tier >= 4) snd('fanfare', 0.5); shake(2 + d.tier, 200 + d.tier * 60, 'xy'); flash(RAR[d.tier].l, 50 + d.tier * 20, d.tier >= 5 ? 'invert' : 'screen');
      var val = [0, 2, 3, 5, 10, 25][d.tier]; coinBurst(d.hx, d.hy, [0, 5, 8, 12, 18, 30][d.tier], val, 200, 160);
      if (d.target) { coinBurst(d.hx, d.hy, 4, 2, 120, 120); } }
    if (d.fin && !d.lit && a >= d.tLuck + 400) { d.lit = true; d.litT = S.T; var F = FIN[d.fin]; snd('luck_on', 0.8, d.fin === 'shiny' ? 1.26 : d.fin === 'golden' ? 1.12 : 1); snd('hit', 0.6, 0.8); shake(5, 300, 'xy'); flash(F.c, 80, 'screen'); coinBurst(d.hx, d.hy, 10, [0, 2, 3, 5, 10, 25][d.tier] * F.mult, 240, 200); }
    if (!d.flown && a >= d.tFly) { d.flown = true; if (!d.target) { S.bookFly.push({ T0: S.T, x: d.hx, y: d.hy, row: 0, i: d.tier - 1, col: RAR[d.tier].c, fin: d.fin }); } }
    if (a >= d.tFly + 520 && !d.booked && !d.target) { d.booked = true; S.book.r[d.tier] = S.T; if (d.fin) S.book.f[d.fin] = S.T; S.bookBump = S.T; snd('stash', 0.5); }
  }
  function tapDrop(d) { var a = dropAge(d); if (a < d.tOpen) { var sk = d.tOpen - a; d.T0 -= sk; if (d.tier === 5) { S.inkFrom = -1; S.inkTo = -1; } if (d.tier === 4) S.slowUntil = S.T + 200; return 'open'; } return 'seen'; }

  /* ============================================================ THE ROLL at 0:40: a chest drops out of a kill; four locks climb; it gives a new fruit skill */
  var RB = { fall: 520, r1: 260, b1: 520, r2: 660, b2: 960, r3: 1110, b3: 1470, r4: 1640, hold: 2060, open: 2240, rise: 2640, fly: 3000, icon: 3360, end: 3460 };
  var RBEATS = ['fall', 'b1', 'b2', 'b3', 'hold', 'open', 'fly', 'end'];
  function startRoll(at) { S.mode = 'roll'; S.roll = { T0: S.T, skip: 0, x0: at.x, y0: at.y, cx: R((HX + FX) / 2 + 22), done: {} }; note('roll'); snd('pop', 0.7, 0.8); }
  function rollAge() { return S.roll ? S.T - S.roll.T0 + S.roll.skip : 0; }
  function rollLogic() {
    var r = S.roll, a = rollAge(), dn = r.done;
    function once(k) { if (a >= RB[k] && !dn[k]) { dn[k] = 1; return true; } return false; }
    if (once('fall')) { shake(4, 220, 'y'); snd('hit', 0.6, 0.7); S.fx.push({ type: 'dust', g0: S.G, x: r.cx, y: GY, n: 8, dir: 1, seed: 3, life: 360 }); S.fx.push({ type: 'dust', g0: S.G, x: r.cx, y: GY, n: 8, dir: -1, seed: 4, life: 360 }); }
    ['b1', 'b2', 'b3'].forEach(function (k, i) { if (once(k)) { var c = RAR[i + 2]; snd('unlock', 0.6, 1 + i * 0.12); snd('ding', 0.5, 1 + i * 0.15); shake(2 + i * 2, 200, 'xy'); flash(c.c, 50 + i * 20, 'screen'); S.fx.push({ type: 'ring', g0: S.G, x: r.cx - 18 + i * 10, y: GY - 14, r0: 3, r1: 30 + i * 12, th: 3, col: c.c, col2: c.l, life: 340 }); S.fx.push({ type: 'parts', g0: S.G, x: r.cx - 18 + i * 10, y: GY - 14, n: 12 + i * 6, seed: 50 + i, spd: [90, 260], ang: [-3, 0], grav: 600, life: 420, cols: [c.c, c.l, COL.pale], size: 1 }); } });
    ['r1', 'r2', 'r3', 'r4'].forEach(function (k) { if (once(k)) snd('ring_lock', 0.5, 1); });
    if (once('hold')) { snd('letgo', 0.5, 0.8); shake(2, 120); }
    if (once('open')) { snd('reveal_legend', 0.8); snd('fanfare', 0.5); shake(6, 360, 'xy'); flash(RAR[4].l, 90, 'screen'); coinBurst(r.cx, GY - 20, 16, 3, 220, 260); S.fx.push({ type: 'ring', g0: S.G, x: r.cx, y: GY - 14, r0: 6, r1: 70, th: 4, col: RAR[4].c, col2: COL.pale, life: 460 }); }
    if (once('icon')) { S.fruit = 'storm'; S.pop.fruit = S.T; S.cdEnd.fruit = S.G; S.queued.push({ n: 'fruit', form: 'short', kind: 'roll' }); S.newFruitT = S.T; snd('stash', 0.7); shake(3, 160); note('newskill', 'storm'); }
    if (once('end')) { S.mode = 'farm'; S.rolled = true; S.roll = null; spawnFoe(S.G + 60); note('rolldone'); }
  }
  function tapChest() { if (!S.roll) return 'none'; var a = rollAge(); for (var i = 0; i < RBEATS.length; i++) { var t = RB[RBEATS[i]]; if (t > a + 30) { if (RBEATS[i] === 'end' || RBEATS[i] === 'fly') return 'wait'; S.roll.skip += t - a; return 'skip'; } } return 'wait'; }

  /* ============================================================ THE SEA BOSS at about 1:00: his strength against yours first, then he boards */
  function startVS() {
    S.mode = 'vs'; S.vsT = S.T; note('vs'); snd('ring_lock', 0.6, 0.7);
    S.foes.forEach(function (f) { if (!f.doomed && !f.big) { f.leave = S.G; f.doomed = true; } });
  }
  function startBoss() {
    S.mode = 'boss'; S.finisher = false; S.finisherFired = false; S.bossDealt = 0; note('boss');
    if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; }
    var f = new Foe(BOSSH, BX, S.G + 100, 520, W + 40, RAILY - 10); f.big = 1; f.hx = -34; f.hy = 46; f.id = 'brasswick'; f.hpLeft = 9999;
    S.boss = f; S.foes.push(f); S.bossT0 = f.arrive(); S.nextSkill = 0; S.lightsSince = 0;
    ev(f.arrive(), function () { shake(8, 420, 'y'); snd('hit', 0.8, 0.6); S.fx.push({ type: 'ring', g0: S.G, x: BX - 20, y: GY, r0: 6, r1: 90, th: 3, sq: 0.25, col: COL.dust, life: 420 }); S.fx.push({ type: 'debris', g0: S.G, x: BX - 20, y: GY - 4, n: 16, seed: 4, spd: [120, 280], ang: [-2.9, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 }); });
    KN.order.forEach(function (n, i) { S.cdEnd[n] = S.G + 900 + i * 500; });
    S.cdEnd.ult = S.G + 7000;
  }
  function bossMax() { return KN.bossHp; }
  function bossLeft() { return Math.max(0, bossMax() - S.bossDealt); }
  function ultTotal() { return (44 + 51 + 47 + 58 + 62) + 9999; }
  function bossKilled(f) {
    S.mode = 'bosswin'; S.bossWinT = S.T; S.bossWon = true; note('bosswin');
    flash(null, 90, 'invert'); shake(10, 700, 'xy'); snd('glory', 0.7);
    var cx = f.x - 20, cy = GY - 50;
    coinBurst(cx, cy, 40, 5, 280, 300, 0);
    S.fx.push({ type: 'ring', g0: S.G, x: cx, y: cy, r0: 10, r1: 120, th: 6, col: COL.gold, col2: COL.pale, life: 600 });
    S.fx.push({ type: 'parts', g0: S.G, x: cx, y: cy, n: 50, seed: 5, spd: [150, 380], ang: [-3.1, 0.1], grav: 380, life: 900, cols: [COL.gold, COL.orange, COL.pale, COL.fire], streak: 0.03, size: 2 });
    makeDrop(cx, cy, 4, 'giant', { hx: R(W / 2), hy: 44, noSlow: 1 });
  }

  /* ============================================================ THE SEA KING RAID at about 1:18 */
  var CREWC = ['#FF7A9A', '#7CF29A', '#FFB03C', '#9AB8FF', '#E0C8FF'];
  function startRaid() {
    S.mode = 'raid'; S.raidFired = true; note('raid');
    S.foes.forEach(function (f) { if (!f.doomed && !f.big) { f.leave = S.G; f.doomed = true; } });
    S.raid = { T0: S.T, hp: KN.raidHp, max: KN.raidHp, chain: 0, chainG: -9999, chainWho: [], nextTapG: S.G + 2600, cuts: 0, hitT: -9999, recoilT: -9999, roarT: S.T + 1700, dieT: -1, chestT: -1, chestOpen: -1, mem: [], fight: false, taps: 0 };
    S.palMix = { T0: S.T, from: 'dusk', to: 'storm' }; snd('thunder', 0.9); snd('splash', 0.6, 0.7);
    var sp = R((W - 160 - SAFE.x0 - 20) / 2), slots = [[SAFE.x0 + 22, GY - 15], [SAFE.x0 + 22 + sp, GY - 15], [SAFE.x0 + 22 + 2 * sp, GY - 15], [SAFE.x0 + 10 + R(sp * 0.5), GY], [SAFE.x0 + 10 + R(sp * 2.4), GY]];
    S.raid.mem.push({ h: hero, x: SAFE.x0 + 10 + R(sp * 1.45), y: GY, trail: TRAIL, me: true, act: null, nextG: S.G + 2200, i: 0 });
    CREW.forEach(function (h, i) { S.raid.mem.push({ h: h, x: slots[i][0], y: slots[i][1], trail: CREWC[i], act: null, nextG: S.G + 2300 + i * 130, i: i + 1, inT: S.T + 600 + i * 150 }); });
  }
  function kingRise() { var r = S.raid; if (!r) return 120; var a = S.T - r.T0; if (r.dieT > 0) { var da = S.T - r.dieT; return da < 300 ? 0 : eo((da - 300) / 1300) * 130; } return a < 300 ? 130 : (1 - eo((a - 300) / 1400)) * 130; }
  function kingX() { return W - 152 + (S.raid && S.T - S.raid.recoilT < 300 ? R(8 * (1 - (S.T - S.raid.recoilT) / 300)) : 0); }
  function kingPt(j) { var r = rng(j || 1); return { x: kingX() + 40 + r() * 40, y: 40 + r() * 22 + kingRise() }; }
  function raidDamage(n, x, y, s, col, shade) {
    var r = S.raid; if (!r || r.dieT > 0) return; r.hp = Math.max(0, r.hp - n); r.hitT = S.T;
    if (s >= 4) S.nums = S.nums.filter(function (q) { return q.g0 + (q.life || 600) < S.G; });   // the big one stands alone
    if (s) S.nums.push({ g0: S.G, x: x, y: y, v: String(n), s: s, col: col || COL.pale, shade: shade || COL.dust, life: s >= 4 ? 900 : 420 });
    if (r.hp <= 0) kingDie();
  }
  function memStrike(m, kind) {   // one hero's swing: a slash wave flies to the head
    var b = S.G, ct = b + 60, travel = kind === 'tap' ? 130 : 170, imp = ct + travel, p = kingPt(b + m.i * 31), big = kind === 'tap';
    m.act = { b: b, end: b + 300, kind: kind };
    S.fx.push({ type: 'crescent', g0: ct, x0: m.x + 14, y0: m.y - 30, x1: p.x, y1: p.y, dur: travel, life: travel, col: m.trail, r: big ? 10 : 7 });
    if (big) S.fx.push({ type: 'ring', g0: b, x: m.x, y: m.y - 28, r0: 4, r1: 18, th: 2, col: m.trail, col2: COL.pale, life: 200 });
    ev(imp, function () {
      var dmg = big ? 900 + (m.i * 37) % 200 : 180 + ((S.G | 0) % 90);
      S.fx.push({ type: 'star', g0: S.G, x: p.x, y: p.y, L: big ? 14 : 8, col: m.trail, life: 120 });
      S.fx.push({ type: 'parts', g0: S.G, x: p.x, y: p.y, n: big ? 12 : 5, seed: S.G | 0, spd: [80, 200], ang: [-2.6, 2.6], grav: 300, life: 280, cols: [m.trail, COL.pale], size: 1 });
      raidDamage(dmg, p.x + 6, p.y - 8, big ? 2 : 0, COL.pale, m.trail);
      if (big) { snd('hit', 0.55, 1 + S.raid.chain * 0.08); chainUp(m); } else if (m.me) snd('hit', 0.25, 1.3);
    });
  }
  function chainUp(m) {
    var r = S.raid; if (!r || r.dieT > 0 || r.cutT > 0 && S.T - r.cutT < 1500) return;
    if (S.G - r.chainG > KN.chainKeep) { r.chain = 0; r.chainWho = []; }
    r.chain++; r.chainG = S.G; r.chainWho.push(m.i); r.chainPop = S.T; note('chain', r.chain);
    if (r.chain >= KN.raidChain) crewCut();
  }
  function crewCut() {
    var r = S.raid; r.cuts++; r.cutT = S.T; r.chain = 0; r.chainWho = []; note('crewcut', r.cuts);
    addStop(S.G, 1050, 'crewcut'); snd('glory', 0.7); snd('ring_lock', 0.6, 1.3);
    var g0 = S.G;
    r.mem.forEach(function (m, i) { m.act = { b: g0 + 1, end: g0 + 1 + 520, kind: 'all' }; });
    ev(g0 + 1 + 260, function () {
      var p = kingPt(7); flash(null, 70, 'invert'); shake(10, 500, 'xy'); r.recoilT = S.T; snd('thunder', 0.7); snd('hit', 0.8, 0.7);
      S.fx.push({ type: 'ring', g0: S.G, x: p.x, y: p.y, r0: 8, r1: 90, th: 6, col: COL.pale, col2: COL.cyanL, life: 460 });
      S.fx.push({ type: 'parts', g0: S.G, x: p.x, y: p.y, n: 40, seed: 11, spd: [120, 340], ang: [-3.1, 3.1], grav: 300, life: 700, cols: CREWC.concat([COL.pale, TRAIL]), streak: 0.03, size: 2 });
      r.mem.forEach(function (m, i) { S.fx.push({ type: 'arc', g0: S.G - 20, x: p.x - 10 + (i % 3) * 8, y: p.y + 30 - (i >> 1) * 6, r: 30, a0: -2.2 + i * 0.2, a1: 0.6 + i * 0.2, th: 7, life: 200, col: m.trail, edge: COL.pale, deep: m.trail }); });
      raidDamage(KN.allHit * 6, p.x - 10, p.y - 14, 4, COL.pale, COL.cyan);
    });
  }
  function kingDie() {
    var r = S.raid; r.dieT = S.T; note('raidwin'); flash(null, 90, 'invert'); shake(12, 900, 'xy'); snd('glory', 0.8); snd('splash', 0.8, 0.6);
    addStop(S.G, 260, 'hit');
    var p = kingPt(3); S.fx.push({ type: 'parts', g0: S.G, x: p.x, y: p.y, n: 50, seed: 21, spd: [120, 360], ang: [-3.1, 0], grav: 400, life: 900, cols: [COL.pale, COL.cyanL, '#4FA08A', COL.gold], streak: 0.03, size: 2 });
  }
  function raidLogic() {
    var r = S.raid, a = S.T - r.T0;
    if (a > 600 && a < 1900 && (S.frames % 6) === 0) shake(1, 80, 'xy');
    if (!r.roared && a >= 1700) { r.roared = true; shake(7, 600, 'xy'); snd('thunder', 0.8, 0.8); var p = kingPt(2); S.fx.push({ type: 'ring', g0: S.G, x: kingX() + 30, y: 58, r0: 8, r1: 120, th: 4, col: COL.cyanL, col2: COL.pale, life: 600 }); }
    if (!r.fight && a >= 2000 && r.dieT < 0) { r.fight = true; note('raidfight'); }
    if (r.fight && r.dieT < 0) {
      r.mem.forEach(function (m) { if ((!m.act || S.G > m.act.end) && S.G >= m.nextG) { memStrike(m, 'swing'); m.nextG = S.G + lerp(KN.raidSwing[0], KN.raidSwing[1], RNG()); } });
      if (S.G >= r.nextTapG && !(r.cutT > 0 && S.T - r.cutT < 1200)) { var free = r.mem.filter(function (m2) { return !m2.me && (!m2.act || S.G > m2.act.end); }); if (free.length) { var m = free[Math.floor(RNG() * free.length)]; memStrike(m, 'tap'); m.nextG = S.G + 500; r.nextTapG = S.G + lerp(KN.raidTapEvery[0], KN.raidTapEvery[1], RNG()); } }
    }
    if (r.dieT > 0) {
      var da = S.T - r.dieT;
      if (r.chestT < 0 && da > 1000) { r.chestT = S.T; snd('pop', 0.7, 0.7); }
      if (r.chestT > 0 && !r.chestLand && S.T - r.chestT > 420) { r.chestLand = true; shake(6, 300, 'y'); snd('hit', 0.7, 0.6); S.fx.push({ type: 'dust', g0: S.G, x: raidChestX(), y: GY, n: 10, dir: 1, seed: 8, life: 400 }); S.fx.push({ type: 'dust', g0: S.G, x: raidChestX(), y: GY, n: 10, dir: -1, seed: 9, life: 400 }); }
      if (r.chestLand && r.chestOpen < 0 && S.T - r.chestT > 1300) openRaidChest();
      if (r.chestOpen > 0 && !r.palBack && S.T - r.chestOpen > 1200) { r.palBack = true; S.palMix = { T0: S.T, from: 'storm', to: 'dusk' }; }
      if (r.chestOpen > 0 && S.T - r.chestOpen > 3000) { r.leaveT = r.leaveT || S.T; }
      if (r.leaveT && S.T - r.leaveT > 900) endRaid();
    }
  }
  function raidChestX() { return R(W - SAFE.x0 - 70); }
  function openRaidChest() {
    var r = S.raid; if (r.chestOpen > 0 || !r.chestLand) return; r.chestOpen = S.T; note('raidchest'); snd('reveal_legend', 0.8); snd('fanfare', 0.6); shake(7, 400, 'xy'); flash(RAR[4].l, 90, 'screen');
    var cx = raidChestX();
    S.fx.push({ type: 'ring', g0: S.G, x: cx, y: GY - 16, r0: 6, r1: 110, th: 5, col: RAR[4].c, col2: COL.pale, life: 600 });
    coinBurst(cx, GY - 20, 46, 6, 300, 320);
    var tiers = [4, 3, 2, 3, 4, 2];   // one drop each: yours flies to your book, theirs to them
    r.mem.forEach(function (m, i) { var d = makeDrop(cx, GY - 20, tiers[i], i === 0 ? 'golden' : 0, { hx: clamp(m.x + 4, SAFE.x0 + 10, SAFE.x1 - 10), hy: 34 + (i % 2) * 10, target: i === 0 ? null : m, noSlow: 1 }); d.STEP = 90; d.tTop = d.RISE + d.tier * 90; d.tOpen = d.tTop + 200 + i * 40; d.tLuck = d.fin ? d.tOpen + 300 : -1; d.tFly = d.fin ? d.tLuck + 700 : d.tOpen + 520; d.tEnd = d.tFly + 520; });
  }
  function endRaid() { var r = S.raid; S.raid = null; S.mode = 'farm'; S.raidAt = S.T + KN.raidNext; note('raiddone'); spawnFoe(S.G + 100); }
  function tapRaid() {
    var r = S.raid; if (!r) return 'none';
    if (r.dieT > 0) { if (r.chestLand && r.chestOpen < 0) { openRaidChest(); return 'open'; } return 'wait'; }
    if (!r.fight) return 'wait';
    if (S.T - (r.lastTap || -999) < 110) return 'fast';
    r.lastTap = S.T; r.taps++; memStrike(r.mem[0], 'tap'); return 'strike';
  }

  /* ============================================================ the brain */
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function brain() {
    if (S.act && S.G < S.act.end) return;
    S.act = null;
    if (S.mode === 'farm') {
      if (S.pendingEv) return;
      var f = front(); if (!f) f = spawnFoe(S.G);
      if (f.arrive() > S.G + 600) return;
      return pickHit(f);
    }
    if (S.mode === 'boss') {
      var bf = S.boss; if (!bf || bf.death) return;
      if (S.finisherFired) { S.act = { name: 'wait', end: S.G + 100, hero: function (g) { return idle(g); } }; return; }
      if (S.G < bf.arrive() - 300) return;
      if (bossLeft() <= ultTotal() && ready('ult')) { S.finisher = true; S.finisherFired = true; S.nextSkill = 0; note('finisher'); return actSkill('ult', bf); }
      return pickHit(bf);
    }
  }
  function pickHit(f) {
    while (S.queued.length) { var q = S.queued.shift(); if (ready(q.n)) return actSkill(q.n, f, q.form); }
    return actLight(f);
  }

  /* ============================================================ THE GOLD WINDOW: one window at a time, real time (hit-stops do not eat it) */
  function winU(w) { return clamp((S.T - w.T0) / w.dur, 0, 1); }
  function inGold(w) { var u = (S.T - w.T0) / w.dur, g = w.feel.gold; return u >= g[0] && u <= g[1]; }
  function openWindow() {
    if (S.win || S.mode !== 'farm' || S.queued.length || S.pendingEv) return;
    if (S.act && S.act.name !== 'light' && S.G < S.act.end) return;
    if (S.T - S.lastSkillT < KN.skillGap || !front()) return;
    for (var i = 0; i < 4; i++) { var idx = (S.nextSkill + i) % 4, n = KN.order[idx]; if (ready(n)) { S.win = { n: n, idx: idx, T0: S.T, dur: KN.feel[n].dur, feel: KN.feel[n], cx: null, cy: null }; note('win', n); snd('ui_tap', 0.35, 1.5); return; } }
  }
  function closeWindow(kind) {
    var w = S.win; if (!w) return; S.win = null;
    S.winLast = { n: w.n, kind: kind, T: S.T, u: (S.T - w.T0) / w.dur, feel: w.feel, T0: w.T0, dur: w.dur, cx: w.cx, cy: w.cy };
    S.nextSkill = (w.idx + 1) % 4;
    S.cnt[kind]++; var pc = S.cnt.per[w.n] = S.cnt.per[w.n] || { gold: 0, early: 0, late: 0, auto: 0 }; pc[kind]++;
    S.queued.push({ n: w.n, form: kind === 'gold' ? 'full' : 'short', kind: kind });
    if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G;   // a light swing that has not started yet gives way
    note('window', w.n + ':' + kind + ':' + Math.round(S.T - w.T0));
    if (kind === 'gold') { S.goldT = S.T; snd('perfect', 0.8); snd('ding', 0.6, 1.5); bankDie(w); }
    else if (kind !== 'auto') { S.offT = S.T; snd('ui_tap', 0.5, 0.9); }
  }
  function winCentre(w) {   // where the window is drawn (concept 1: the icon; 2: the foe in front; 3: the hero's blade)
    if (S.concept === 1) return { x: icX(w.idx !== undefined ? w.idx : KN.order.indexOf(w.n)) + IS / 2, y: icY() + IS / 2 };
    if (S.concept === 2) { var f = front(); if (f) { var p = f.posAt(S.G); return { x: p.x + f.hx + 2, y: p.y - 30 }; } return { x: FX, y: GY - 30 }; }
    return { x: (S.heroX || HX) + 14, y: GY - 46 };
  }
  function bankDie(w) {
    var c = winCentre(w);
    if (S.bank >= KN.luckCap) { S.cnt.capped++; S.capT = S.T; S.dieFly.push({ T0: S.T, x: c.x, y: c.y, slot: KN.luckCap - 1, capped: true }); coinBurst(c.x, c.y, KN.capCoins, 1, 90, 200); note('capped'); return; }
    S.dieFly.push({ T0: S.T, x: c.x, y: c.y, slot: S.bank }); S.bank++; S.bankT = S.T + 520; note('bank', S.bank);
  }
  function tapWindow() {
    var w = S.win; if (!w) return 'none';
    var u = (S.T - w.T0) / w.dur, g = w.feel.gold;
    if (u >= g[0] && u <= g[1]) { closeWindow('gold'); return 'gold'; }
    closeWindow(u < g[0] ? 'early' : 'late'); return u < g[0] ? 'early' : 'late';
  }
  function windowLogic() {
    if (S.win && S.mode !== 'farm') { S.win = null; }
    if (S.win) {
      var w = S.win;
      if (S.robot && w.robotT === undefined) { var g = w.feel.gold, rr = RNG(), at;
        if (S.robot === 'perfect') at = lerp(g[0], g[1], 0.5) * w.dur + (rr - 0.5) * 60;
        else if (S.robot === 'early') at = g[0] * w.dur * 0.5;
        else at = rr * w.dur * 1.05;
        w.robotT = w.T0 + at; }
      if (S.robot && S.T >= w.robotT) { tapWindow(); note('tap', 'robot:' + S.winLast.kind); return; }
      if (S.T - w.T0 >= w.dur) closeWindow('auto');
    } else openWindow();
  }

  /* ============================================================ time */
  function timeScale() { if (S.T >= S.inkFrom && S.T < S.inkTo) return 0; if (S.win && S.win.feel.slowGold && inGold(S.win)) return S.win.feel.slowGold; if (S.T >= (S.slowFrom || 0) && S.T < S.slowUntil) return 0.3; return 1; }
  function step(d) {
    var rem = d, guard = 0;
    while (rem > 0 && guard++ < 50) {
      if (S.freeze) { var use = Math.min(rem, S.freeze.left); S.freeze.left -= use; rem -= use; if (S.freeze.left <= 0) S.freeze = null; continue; }
      var st = null; while (S.stops.length && S.stops[0].s < S.G) S.stops.shift();
      if (S.stops.length && S.stops[0].s <= S.G + rem) st = S.stops.shift();
      if (st) { rem -= st.s - S.G; S.G = st.s; runEvents(); S.freeze = { s: st.s, left: st.d, d: st.d, kind: st.kind }; continue; }
      S.G += rem; rem = 0;
    }
    runEvents();
  }
  function runEvents() { var n = 0; while (S.events.length && S.events[0].g <= S.G && n++ < 300) { var e = S.events.shift(); e.fn(); } }
  function tick(dt) {
    S.T += dt; step(dt * timeScale()); windowLogic(); brain(); logic(dt);
  }
  function logic(dt) {
    S.coins.forEach(function (c) { if (!c.got && S.G >= c.g0 + c.burst + c.fly) { c.got = 1; S.coinTotal += c.val; S.bump = S.T; if (c.big) S.bumpBig = S.T; if ((S.coinTick = (S.coinTick || 0) + 1) % 4 === 0) snd('coins', 0.25, 1 + (S.coinTick % 12) * 0.03); } });
    S.queue.forEach(function (q, i) { var tx = railX(i); q.x += (tx - q.x) * Math.min(1, dt / 70); });
    S.drops.forEach(dropLogic); S.drops = S.drops.filter(function (d) { return dropAge(d) < d.tEnd + 100; });
    if (S.mode === 'roll' && S.roll) rollLogic();
    if (S.mode === 'vs' && S.T - S.vsT > 1900) startBoss();
    if (S.mode === 'bosswin' && S.T - S.bossWinT > 2600) { S.mode = 'farm'; S.boss = null; S.foes = S.foes.filter(function (f) { return !f.big; }); spawnFoe(S.G + 100); }
    if (S.mode === 'raid' && S.raid) raidLogic();
    if (S.mode === 'farm' && !S.pendingEv && !S.raidFired && S.T >= KN.raidAt && !front()) startRaid();
    if ((S.frames = (S.frames || 0) + 1) % 120 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.coins = S.coins.filter(function (c) { return !c.got; });
      S.foes = S.foes.filter(function (f) { return !f.gone(S.G); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.flashes = S.flashes.filter(function (s) { return S.T - s.T0 < s.dur; });
    }
  }

  /* ============================================================ background: sky with clouds, islands, sea; the mast; the deck and its far rail; a front rail */
  var BGC = {}, DECK = null, MAST = null;
  function bgLayers(pn) {
    if (BGC[pn]) return BGC[pn];
    var p = PALS[pn], o = {}, i, r = rng(pn.length * 31 + 5);
    var sky = mk(W, 80), s = sky.getContext('2d');
    [[0, 22], [22, 22], [44, 18], [62, 18]].forEach(function (b, k) { s.fillStyle = p.sky[k]; s.fillRect(0, b[0], W, b[1]); if (k > 0) { for (var x = 0; x < W; x++) if ((x & 1) === 0) s.fillRect(x, b[0] - 1, 1, 1); for (x = 1; x < W; x += 4) s.fillRect(x, b[0] - 2, 1, 1); } });
    if (p.sun) { s.fillStyle = p.sun; disc(s, R(W * 0.62), 44, 9, 1); s.fillStyle = p.sky[3]; for (i = 0; i < 4; i++) s.fillRect(R(W * 0.62) - 14, 42 + i * 3, 30, 1); }
    s.fillStyle = pn === 'storm' ? '#3A4468' : '#E8D8A8'; for (i = 0; i < 26; i++) s.fillRect(Math.floor(r() * W), Math.floor(r() * 36), 1, 1);
    o.sky = sky;
    function islands(col, hMax, seed, n) { var c = mk(512, 40), g = c.getContext('2d'), rr = rng(seed); g.fillStyle = col;
      for (var k = 0; k < n; k++) { var cx = rr() * 512, w = 20 + rr() * 50, h = 4 + rr() * hMax, pk = rr() * 0.6 + 0.2; for (var dx = -w; dx <= w; dx++) { var u = dx / w, hh = h * (u < pk - 1 ? 0 : 1) * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6)); hh = R(hh + (rr() < 0.15 ? 1 : 0)); for (var rep = -512; rep <= 512; rep += 512) g.fillRect(R(cx + dx + rep), 40 - hh, 1, hh); } }
      return c; }
    o.far = islands(p.isl2, 10, 8, 7); o.near = islands(p.isl, 18, 9, 4);
    var cl = mk(512, 40), cg = cl.getContext('2d'), rc = rng(44);   // dithered clouds, a slow layer
    for (i = 0; i < 6; i++) { var cx = rc() * 512, cy = 8 + rc() * 22, cw = 18 + rc() * 30; for (var k = 0; k < 5; k++) { var bx = cx + (k - 2) * cw * 0.3, by = cy - Math.sin(k / 4 * Math.PI) * 5, br = 4 + Math.sin(k / 4 * Math.PI) * 5; cg.fillStyle = p.cloud; for (var rep = -512; rep <= 512; rep += 512) disc(cg, bx + rep, by, br, 0.75); cg.fillStyle = p.cloudL; for (rep = -512; rep <= 512; rep += 512) disc(cg, bx + rep - 1, by - 2, br - 2, 0.5); } }
    o.cloud = cl;
    BGC[pn] = o; return o;
  }
  function deck() {
    if (DECK) return DECK; DECK = mk(W, 60); var b = DECK.getContext('2d'), i;
    b.fillStyle = COL.woodD; b.fillRect(0, 0, W, 12); b.fillStyle = '#5A3A22'; b.fillRect(0, 3, W, 1); b.fillStyle = COL.wood; for (i = 0; i < W; i += 20) b.fillRect(i, 2, 3, 9); b.fillStyle = COL.woodL; b.fillRect(0, 0, W, 2);
    b.fillStyle = '#5A3A22'; b.fillRect(0, 12, W, 6);
    b.fillStyle = COL.wood; b.fillRect(0, 18, W, 42); b.fillStyle = '#7A4E2C'; b.fillRect(0, 18, W, 2);
    b.fillStyle = COL.woodD; for (i = 0; i < 6; i++) b.fillRect(0, 24 + i * 7, W, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % W, 24 + (i % 6) * 7, 1, 7);
    b.fillStyle = '#9A6A3C'; for (i = 0; i < 30; i++) b.fillRect((i * 71 + 13) % W, 21 + (i % 5) * 7, 6, 1);   // worn highlights
    return DECK;
  }
  function mast() {   // the main mast and its ropes, left of the hero (a depth layer)
    if (MAST) return MAST; MAST = mk(70, 112); var m = MAST.getContext('2d');
    m.fillStyle = COL.ink; m.fillRect(30, 0, 9, 112); m.fillStyle = COL.woodD; m.fillRect(31, 0, 7, 112); m.fillStyle = COL.wood; m.fillRect(33, 0, 3, 112); m.fillStyle = COL.woodL; m.fillRect(33, 0, 1, 112);
    for (var y = 6; y < 112; y += 9) { m.fillStyle = COL.ink; m.fillRect(30, y, 9, 1); }
    m.fillStyle = COL.ink; m.fillRect(4, 36, 62, 4); m.fillStyle = COL.woodD; m.fillRect(5, 37, 60, 2);   // the yard
    m.fillStyle = '#D8C8A0'; for (y = 40; y < 48; y++) m.fillRect(7 + (y & 1), y, 56, 1); m.fillStyle = '#B8A478'; for (y = 41; y < 48; y += 3) m.fillRect(7, y, 56, 1);   // furled sail
    m.fillStyle = '#3A2A1C'; pline(m, 34, 50, 2, 108, 1); pline(m, 34, 50, 68, 108, 1); for (var k = 0; k < 6; k++) { var u = k / 6; pline(m, lerp(34, 2, u + 0.1), lerp(50, 108, u + 0.1), lerp(34, 68, u + 0.1), lerp(50, 108, u + 0.1), 1, 0.5); }
    return MAST;
  }
  function palDraw(c, pn, ox, oy, g) {
    var o = bgLayers(pn), p = PALS[pn];
    c.drawImage(o.sky, ox, oy - 4);
    var sc = g * 0.004, cx = -((S.T * 0.004) % 512); c.drawImage(o.cloud, R(cx) + ox, oy); c.drawImage(o.cloud, R(cx) + 512 + ox, oy);
    var fx = -((sc * 0.18) % 512), nx = -((sc * 0.4) % 512);
    c.drawImage(o.far, R(fx) + ox, HZ - 40 + oy); c.drawImage(o.far, R(fx) + 512 + ox, HZ - 40 + oy);
    c.drawImage(o.near, R(nx) + ox, HZ - 38 + oy); c.drawImage(o.near, R(nx) + 512 + ox, HZ - 38 + oy);
    c.fillStyle = p.sea; c.fillRect(ox - 6, HZ + oy, W + 12, 26);
    c.fillStyle = p.seaD; c.fillRect(ox - 6, HZ + 18 + oy, W + 12, 8);
    var wr = rng(9), sx = sc * 0.75 + g * 0.006;
    for (var i = 0; i < 30; i++) { var y = HZ + 2 + Math.floor(wr() * 22), sp = 0.5 + (y - HZ) / 22, x = ((wr() * 600 - sx * sp) % (W + 40) + W + 40) % (W + 40) - 22; c.fillStyle = (i & 1) ? p.seaL : p.sky[3]; c.fillRect(R(x) + ox, y + oy, 4 + (i % 4) * 3, 1); }
  }
  function drawBack(c, ox, oy, g) {
    var pm = S.palMix;
    palDraw(c, pm ? pm.from : S.pal, ox, oy, g);
    if (pm) { var pa = clamp((S.T - pm.T0) / 700, 0, 1), edge = R(W * (1 - eo(pa))); c.save(); c.beginPath(); c.rect(edge, 0, W, H); c.clip(); palDraw(c, pm.to, ox, oy, g); c.restore(); if (pa >= 1) { S.pal = pm.to; S.palMix = null; } }
    if (S.pal === 'storm' || pm && pm.to === 'storm') { var lr = rng(Math.floor(S.T / 900)); if (lr() < 0.35) { var la = S.T % 900; if (la < 90 && (Math.floor(la / 30) & 1) === 0) { c.fillStyle = '#C8D8FF'; var bx = lr() * W; pline(c, bx, 0, bx + (lr() - 0.5) * 20, 40 + lr() * 20, 1); c.fillStyle = 'rgba(200,216,255,0.12)'; c.fillRect(0, 0, W, HZ); } } }
  }
  function drawRailFront(c, ox) {   // the near rail at the bottom: closest layer, shakes more
    var y = H - 7; c.fillStyle = COL.ink; c.fillRect(0, y - 1, W, 8); c.fillStyle = COL.woodD; c.fillRect(0, y, W, 7); c.fillStyle = COL.wood; c.fillRect(0, y, W, 2);
    for (var x = ((R(ox * 1.5) % 36) + 36) % 36 - 36; x < W; x += 36) { c.fillStyle = COL.ink; c.fillRect(x, y - 6, 6, 14); c.fillStyle = COL.wood; c.fillRect(x + 1, y - 5, 4, 12); c.fillStyle = COL.woodL; c.fillRect(x + 1, y - 5, 1, 12); }
  }

  /* ============================================================ THE SEA KING: a head built pixel by pixel from shapes (jaw closed / half / open), outlined */
  var KING = {};
  function buildKing(jaw, white) {
    var key = jaw + (white ? 'w' : ''); if (KING[key]) return KING[key];
    var w = 150, h = 160, c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, lab = new Uint8Array(w * h), x, y;
    function inE(px2, py2, cx, cy, rx, ry) { var u = (px2 - cx) / rx, v = (py2 - cy) / ry; return u * u + v * v <= 1; }
    var cj = Math.cos(jaw), sj = Math.sin(jaw), HGx = 86, HGy = 60;
    function rot(px2, py2) { var dx = px2 - HGx, dy = py2 - HGy; return [dx * cj - dy * sj + HGx, dx * sj + dy * cj + HGy]; }   // where a point of the open jaw was when closed
    function unrot(px2, py2) { var dx = px2 - HGx, dy = py2 - HGy; return [dx * cj + dy * sj + HGx, -dx * sj + dy * cj + HGy]; }
    var tip = unrot(20, 68);
    function inTri(px2, py2, a, b, c2) { var d1 = (px2 - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py2 - b[1]), d2 = (px2 - c2[0]) * (b[1] - c2[1]) - (b[0] - c2[0]) * (py2 - c2[1]), d3 = (px2 - a[0]) * (c2[1] - a[1]) - (c2[0] - a[0]) * (py2 - a[1]); var neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0; return !(neg && pos); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var L2 = 0, ncx = 98 + (y - 55) * 0.14 + Math.sin(y / 16) * 3, nhw = 21 + (y - 55) * 0.08;
      for (var k = 0; k < 6; k++) { var bx = 104 + k * 3, by = 24 + k * 9, tx = 134 + (k % 2) * 6, ty = 4 + k * 14; if (inTri(x, y, [bx - 6, by], [bx + 2, by + 12], [tx, ty])) L2 = 4; }   // the frill
      if (y >= 50 && Math.abs(x - ncx) <= nhw) L2 = x < ncx - nhw * 0.4 ? 2 : 1;          // neck, belly on the front
      if (jaw > 0.05 && inTri(x, y, [HGx, HGy - 4], [18, 58], tip)) L2 = 5;               // the open mouth
      if (inE(x, y, 88, 40, 34, 26) || inE(x, y, 46, 50, 34, 12) || inE(x, y, 16, 46, 7, 6)) L2 = 1;   // skull, snout, nose
      var q = rot(x, y); if (inE(q[0], q[1], 52, 67, 32, 7)) L2 = 3;                     // lower jaw
      if (inE(x, y, 66, 31, 15, 6)) L2 = 7;                                                // brow plate
      [[72, 14], [84, 10], [96, 14]].forEach(function (hn, i2) { if (inTri(x, y, [hn[0] - 4, hn[1] + 12], [hn[0] + 4, hn[1] + 12], [hn[0] + 3 - i2, hn[1] - 10])) L2 = 6; });   // bone spines: a crown
      lab[y * w + x] = L2;
    }
    var TEAL = ['#0E2A30', '#1E4A50', '#2E6E6A', '#4FA08A'], BEL = ['#98B07C', '#C8D8A8'], FR = ['#7A1622', '#C8402C', '#FF7A5C'], BONE = ['#B8A88A', '#EFE4C8'];
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var l = lab[y * w + x]; if (!l) continue;
      var up = y > 0 ? lab[(y - 1) * w + x] : 0, dn = y < h - 1 ? lab[(y + 1) * w + x] : 0, col;
      if (l === 1 || l === 3) { col = !up || up === 4 || up === 5 ? TEAL[3] : !dn || dn === 5 ? TEAL[0] : ((x + (y >> 2) * 2) % 4 === 0 && y % 4 === 0) ? TEAL[1] : (y < 44 && (x + y) % 2 === 0 ? TEAL[3] : TEAL[2]); if (l === 3 && y > 66) col = TEAL[1]; }
      else if (l === 2) col = (y % 6 === 0) ? BEL[0] : BEL[1];
      else if (l === 4) col = ((x - y) % 7 === 0) ? FR[0] : (!up ? FR[2] : FR[1]);
      else if (l === 5) col = '#4A0A16';
      else if (l === 6) col = !up ? BONE[1] : BONE[0];
      else if (l === 7) col = !up ? TEAL[3] : TEAL[1];
      var o = (y * w + x) * 4, n = parseInt(col.slice(1), 16); d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    g.fillStyle = '#FFF4D8';   // teeth: down from the snout, up from the jaw
    for (x = 22; x <= 72; x += 6) { var uy = R(50 + 12 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 46) / 34, 2)))); g.fillRect(x, uy, 2, 3); g.fillRect(x, uy + 3, 1, 1); }
    if (jaw > 0.05) for (x = 26; x <= 74; x += 6) { var ly = 67 - 7 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 52) / 32, 2))), pp = unrot(x, ly); g.fillRect(R(pp[0]), R(pp[1]) - 3, 2, 3); g.fillRect(R(pp[0]), R(pp[1]) - 4, 1, 1); }
    g.fillStyle = '#0E2A30'; g.fillRect(14, 44, 3, 2);   // nostril
    g.fillStyle = '#071418'; g.fillRect(58, 35, 13, 7); g.fillStyle = '#FFE14A'; g.fillRect(60, 36, 9, 5); g.fillStyle = '#E8402C'; g.fillRect(64, 36, 2, 5); g.fillStyle = '#FFFFFF'; g.fillRect(61, 37, 1, 1);   // the eye
    var id2 = g.getImageData(0, 0, w, h), e = id2.data, out = new Uint8Array(w * h);   // ink outline
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { if (e[(y * w + x) * 4 + 3]) continue; var nb = (x > 0 && e[(y * w + x - 1) * 4 + 3]) || (x < w - 1 && e[(y * w + x + 1) * 4 + 3]) || (y > 0 && e[((y - 1) * w + x) * 4 + 3]) || (y < h - 1 && e[((y + 1) * w + x) * 4 + 3]); if (nb) out[y * w + x] = 1; }
    for (var i = 0; i < w * h; i++) if (out[i]) { e[i * 4] = 20; e[i * 4 + 1] = 12; e[i * 4 + 2] = 28; e[i * 4 + 3] = 255; }
    g.putImageData(id2, 0, 0);
    if (white) { var c2 = mk(w, h), g2 = c2.getContext('2d'); g2.drawImage(c, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = '#FFFFFF'; g2.fillRect(0, 0, w, h); KING[key] = c2; return c2; }
    KING[key] = c; return c;
  }
  function drawKing(c, ink) {
    var r = S.raid; if (!r) return;
    var a = S.T - r.T0, rise = kingRise(), bob = R(Math.sin(S.T / 420) * 2), x0 = kingX(), y0 = -6 + rise + bob, dead = r.dieT > 0;
    var ra = S.T - r.T0 - 1700, jaw = ra > 0 && ra < 700 ? 0.42 : (r.cutT > 0 && S.T - r.cutT > 900 && S.T - r.cutT < 1400) ? 0.42 : (S.T - r.hitT < 140 ? 0.18 : dead ? 0.18 : 0);
    if (ink) { c.save(); var img0 = buildKing(jaw, true); var t2 = mk(150, 160), tg = t2.getContext('2d'); tg.drawImage(img0, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = COL.ink; tg.fillRect(0, 0, 150, 160); c.drawImage(t2, x0, y0); c.restore(); return; }
    var img = buildKing(jaw, false);
    if (S.T - r.hitT < 50 && !dead) { var wimg = buildKing(jaw, true); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (dd) { c.drawImage(wimg, x0 + dd[0], y0 + dd[1]); }); }
    c.drawImage(img, x0, y0);
    // barbels sway
    c.fillStyle = COL.ink; for (var k = 0; k < 2; k++) { var bx = x0 + 22 + k * 6, by = y0 + 56, prev = [bx, by]; for (var s = 1; s <= 10; s++) { var u = s / 10, nx = bx - u * 18 + Math.sin(S.T / 300 + u * 3 + k) * 4 * u, ny = by + u * 30; c.fillStyle = s < 5 ? '#2E6E6A' : '#4FA08A'; pline(c, prev[0], prev[1], nx, ny, 1); prev = [nx, ny]; } }
    // the eye glows (dark when beaten)
    var ex = x0 + 64, ey = y0 + 38;
    if (!dead) { var gl = (Math.floor(S.T / 110) & 1); c.fillStyle = '#FFE14A'; ring(c, ex, ey, 7 + gl, 1, 0.6, 0.5); if (ra > 0 && ra < 700) { c.fillStyle = '#FF3C6E'; ring(c, ex, ey, 10 + ra / 60, 1, 0.6, 0.5); } }
    else { c.fillStyle = '#071418'; c.fillRect(ex - 5, ey - 2, 11, 5); }
  }

  /* ============================================================ HUD pixel art */
  var ICONS = {
    ember: ['.....gg.....', '....gGg.....', '...ooGoooo..', '..oyooooooo.', '.oyoodddoooo', '.oooddoddooo', '.ooodoooddoo', '.oooddddoooo', '.ooooooodooo', '..oooodddoo.', '...oooooooo.', '....ooooo...'],
    style: ['............', '...ss.ss....', '..sSSsSSs...', '..sSSsSSss..', '.ssssssssss.', '.sSSSSSSSss.', '.ssssssssss.', '..sssssssss.', '...ssssss...', '....cccc....', '...cccccc...', '...cc..cc...'],
    weapon: ['..........ww', '.........wlw', '........wlw.', '.......wlw..', '......wlw...', '.....wlw....', '..g.wlw.....', '...gww......', '...bgg......', '..bb..g.....', '.bb.........', 'bb..........'],
    ult: ['............', '.....c......', '....ccc.....', '...cwwcc....', '..cwccccc...', '.cwcc..ccc..', 'cwcc....ccc.', 'ccc..c...cc.', 'cc..ccc...c.', '...cwwcc....', '..ccccccc...', 'cccccccccccc'],
    storm: ['.....gg.....', '....gGg.....', '...LLGLLLL..', '..LwLLLLLLL.', '.LwLLccLLLLL', '.LLLLcLLLLLL', '.LLLccccLLLL', '.LLLLLcLLLLL', '.LLLLLcLLLLL', '..LLLLLcLLL.', '...LLLLLLLL.', '....LLLLL...']
  };
  var ICOL = { g: '#4CC06A', G: '#2A7A40', o: '#FF8A2C', y: '#FFF0A0', d: '#B83A1C', s: '#FFD0A0', S: '#C98A5C', c: '#5FD4FF', w: '#C8F4FF', l: '#FFFFFF', b: '#7A4E2C', L: '#FFB428' };
  ICOL.c2 = '#5FD4FF';
  function iconMap(c, map, x, y, sc, over) { for (var r = 0; r < map.length; r++) for (var q = 0; q < map[r].length; q++) { var ch = map[r][q]; if (ch === '.') continue; c.fillStyle = (over && over[ch]) || ICOL[ch] || '#fff'; c.fillRect(x + q * sc, y + r * sc, sc, sc); } }
  var IS = 26;
  function icX(i) { return SAFE.x1 - 4 * IS - 3 * 5 + i * (IS + 5); }
  function icY() { return SAFE.y1 - IS; }
  function drawIcons(c) {
    KN.order.forEach(function (n, i) {
      var x = icX(i), y = icY(), rdy = ready(n), live = S.mode === 'farm' || S.mode === 'boss', cd = KN.cd[n] * (S.mode === 'boss' ? 0.6 : 1), left = Math.max(0, (S.cdEnd[n] || 0) - S.G), prog = 1 - clamp(left / cd, 0, 1), pa = S.T - (S.pop[n] || -9999);
      var pop = pa < 160 ? -2 : pa < 260 ? -1 : 0, da = S.T - (S.deny[n] || -9999), pr = S.T - (S.press[n] || -9999), rare = n === 'ult' || (n === 'fruit' && S.fruit === 'storm');
      if (pr < 110) pop = 1;
      if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;
      c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + pop, IS + 2, IS + 2);
      c.fillStyle = rdy ? (rare ? '#3A2A10' : '#2A3A78') : '#151C3A'; c.fillRect(x, y + pop, IS, IS);
      var map = n === 'fruit' ? ICONS[S.fruit] : ICONS[n];
      iconMap(c, map, x + 1, y + 1 + pop, 2, n === 'ult' ? { c: COL.cyan, w: COL.pale } : null);
      if (!rdy) { c.fillStyle = 'rgba(8,6,18,0.66)'; for (var yy = 0; yy < IS; yy++) for (var xx = 0; xx < IS; xx++) { var an = Math.atan2(xx - IS / 2 + 0.5, -(yy - IS / 2 + 0.5)); an = (an + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2); if (an > prog) c.fillRect(x + xx, y + yy + pop, 1, 1); } }
      var bc = rdy ? (rare ? (Math.floor(S.T / 200) & 1 ? RAR[4].l : RAR[4].c) : COL.pale) : '#3A4680';
      if (pa < 120 || pr < 110) bc = COL.pale;
      c.fillStyle = bc; c.fillRect(x, y + pop, IS, 1); c.fillRect(x, y + IS - 1 + pop, IS, 1); c.fillRect(x, y + pop, 1, IS); c.fillRect(x + IS - 1, y + pop, 1, IS);
      if (da < 320) { c.fillStyle = (Math.floor(da / 80) & 1) ? COL.pale : '#5A6AB0'; var np = Math.round(4 * IS * prog); for (var k = 0; k < np; k++) { var s2 = k / (4 * IS), px2, py2; if (s2 < 0.25) { px2 = x + s2 * 4 * IS; py2 = y - 3; } else if (s2 < 0.5) { px2 = x + IS + 1; py2 = y + (s2 - 0.25) * 4 * IS; } else if (s2 < 0.75) { px2 = x + IS - (s2 - 0.5) * 4 * IS; py2 = y + IS + 1; } else { px2 = x - 3; py2 = y + IS - (s2 - 0.75) * 4 * IS; } c.fillRect(R(px2), R(py2) + pop, 2, 2); } }
      if (pa < 260) { c.fillStyle = rare ? RAR[4].c : COL.cyanL; ring(c, x + IS / 2, y + IS / 2 + pop, 14 + pa / 18, 1, 1, pa > 160 ? 0.5 : 1); }
      if (n === 'fruit' && S.newFruitT && S.T - S.newFruitT < 1600) { var na = S.T - S.newFruitT; c.fillStyle = RAR[4].c; ring(c, x + IS / 2, y + IS / 2, 6 + na / 30, 2, 1, na > 900 ? 0.5 : 1); }
      if (!live && S.mode !== 'raid') { c.fillStyle = 'rgba(8,6,18,0.4)'; c.fillRect(x, y + pop, IS, IS); }
      if (S.win && S.win.n === n) { var hot = inGold(S.win); c.fillStyle = hot ? COL.goldL : (Math.floor(S.T / 120) & 1 ? KN.feel[n].col : COL.pale); c.fillRect(x - 1, y - 1 + pop, IS + 2, 2); c.fillRect(x - 1, y + IS - 1 + pop, IS + 2, 2); c.fillRect(x - 1, y - 1 + pop, 2, IS + 2); c.fillRect(x + IS - 1, y - 1 + pop, 2, IS + 2); }
      else if (rdy && S.mode === 'farm') { c.fillStyle = 'rgba(8,6,18,0.35)'; c.fillRect(x + 1, y + 1 + pop, IS - 2, IS - 2); }
    });
  }
  function drawCounter(c) {
    var bigb = S.T - S.bumpBig < 140, s = 2, str = String(S.coinTotal), cx = SAFE.x1 - 6, cy = SAFE.y0 + 6, jump = S.T - S.bump < 70 ? -1 : 0;
    c.fillStyle = COL.ink; disc(c, cx, cy, 6, 1); c.fillStyle = COL.goldD; disc(c, cx, cy, 5, 1); c.fillStyle = bigb ? COL.goldL : COL.gold; disc(c, cx - 1, cy - 1, 4, 1); c.fillStyle = COL.goldL; c.fillRect(cx - 2, cy - 3, 2, 1);
    digits(c, str, cx - 10 - str.length * 4 * s + s, cy - 5 + jump, s, bigb ? COL.pale : COL.gold, bigb ? COL.goldL : COL.goldD, false);
    if (bigb) { c.fillStyle = COL.goldL; ring(c, cx, cy, 8 + (S.T - S.bumpBig) / 30, 1, 1, 0.5); }
  }
  /* the book corner: a book, and three rows of pips: drops by rarity (5), second lucks (3), violet variants (3) */
  function bookPos() { return { x: SAFE.x0, y: SAFE.y0 - 2 }; }
  function pipXY(row, i) { var b = bookPos(); return { x: b.x + 19 + i * 5, y: b.y + row * 5 }; }
  function drawBook(c) {
    var b = bookPos(), x = b.x, y = b.y, pa = S.T - S.bookBump < 0 ? 9999 : S.T - S.bookBump, bb = pa < 300 ? -R(3 * Math.sin(Math.PI * pa / 300)) : 0;
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + bb, 17, 16);
    c.fillStyle = COL.pale; c.fillRect(x + 2, y + 1 + bb, 13, 13); c.fillStyle = '#C9B890'; for (var pl = 0; pl < 6; pl++) c.fillRect(x + 3, y + 2 + pl * 2 + bb, 12, 1);
    c.fillStyle = '#6B4428'; c.fillRect(x, y + bb, 13, 13); c.fillStyle = '#4A2E1A'; c.fillRect(x, y + bb, 3, 13); c.fillStyle = '#8A5A34'; c.fillRect(x + 3, y + bb, 10, 1);
    c.fillStyle = COL.gold; c.fillRect(x + 4, y + 2 + bb, 8, 1); c.fillRect(x + 4, y + 10 + bb, 8, 1); c.fillStyle = COL.goldL; c.fillRect(x + 7, y + 5 + bb, 2, 1); c.fillRect(x + 6, y + 6 + bb, 4, 1); c.fillRect(x + 7, y + 7 + bb, 2, 1);
    if (pa < 500) { c.fillStyle = COL.goldL; ring(c, x + 7, y + 6, 10 + pa / 40, 1, 1, pa > 300 ? 0.5 : 1); }
    var op = S.T - S.bookOpen, big = op < 2200 ? 2 : 1;
    var rows = [[1, 2, 3, 4, 5].map(function (t) { return { got: S.book.r[t], col: RAR[t].c }; }), ['golden', 'shiny', 'giant'].map(function (f) { return { got: S.book.f[f], col: FIN[f].c }; }), VNAMES.map(function (v) { return { got: S.book.v[v], col: COL.violet }; })];
    var w0 = 5 * 5 * big + 2, h0 = 3 * 5 * big + 1;
    c.fillStyle = COL.ink; c.fillRect(x + 17, y - 1, w0, h0);
    rows.forEach(function (row, r) { row.forEach(function (p, i) { var q = big > 1 ? { x: x + 18 + i * 10, y: y + r * 10 } : pipXY(r, i), got = p.got && S.T >= p.got, fresh = got && S.T - p.got < 500, sz = 4 * big;
      c.fillStyle = got ? (fresh && (Math.floor(S.T / 60) & 1) ? COL.pale : p.col) : '#26306A'; c.fillRect(q.x, q.y, sz, sz); if (got) { c.fillStyle = COL.pale; c.fillRect(q.x, q.y, big, big); } }); });
    S.bookFly = S.bookFly.filter(function (f) { var a = S.T - f.T0; if (a > 520) return false; var t = pipXY(f.row, f.i), u = ei(a / 520), fx = lerp(f.x, t.x + 2, u), fy = lerp(f.y, t.y + 2, u) - Math.sin(Math.PI * a / 520) * 24; c.fillStyle = f.col; disc(c, fx, fy, 2, 1); c.fillStyle = COL.pale; c.fillRect(R(fx), R(fy), 1, 1); return true; });
  }
  /* top centre: the raid clock (from the first frame) and the voyage bar to the boss */
  var KHEAD = ['..k.k.k...', '.kkkkkkk..', 'kkyykkkkkk', 'kkkkkkkkkk', '.kwkwkwkk.', '..kkkkkk..'];
  function drawClock(c) {
    if (S.mode === 'raid') return;
    var left = Math.max(0, (S.raidFired ? S.raidAt : KN.raidAt) - S.T), sec = Math.ceil(left / 1000), str = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2), s = 2, w = str.length * 8 - 2 + 14, x = R(W / 2 - w / 2), y = SAFE.y0 - 2, near = left < 10000 && left > 0, red = near && (Math.floor(S.T / 250) & 1);
    c.fillStyle = COL.ink; c.fillRect(x - 3, y - 2, w + 6, 14);
    c.fillStyle = red ? '#5A1020' : '#1B2350'; c.fillRect(x - 2, y - 1, w + 4, 12);
    for (var r = 0; r < KHEAD.length; r++) for (var q = 0; q < 10; q++) { var ch = KHEAD[r][q]; if (ch === '.') continue; c.fillStyle = ch === 'y' ? '#FFE14A' : ch === 'w' ? COL.pale : (red ? COL.red : '#4FA08A'); c.fillRect(x + q, y + 2 + r, 1, 1); }
    digits(c, str, x + 13, y, s, near ? COL.pale : '#C8D8FF', near ? COL.red : '#7A8AC8', false);
    // the voyage bar: a ship sails toward the boss's skull, one kill at a time
    if (!S.bossWon) {
      var vx = x - 2, vy = y + 13, vw = w + 4, fr = S.boss ? 1 : clamp(S.kills / KN.bossKills, 0, 1);
      c.fillStyle = COL.ink; c.fillRect(vx - 1, vy - 1, vw + 2, 5); c.fillStyle = '#26306A'; c.fillRect(vx, vy, vw, 3); c.fillStyle = COL.gold; c.fillRect(vx, vy, R(vw * fr), 3); c.fillStyle = COL.goldL; c.fillRect(vx, vy, R(vw * fr), 1);
      c.fillStyle = COL.ink; c.fillRect(vx + vw + 1, vy - 2, 7, 7); c.fillStyle = S.boss ? COL.red : COL.pale; c.fillRect(vx + vw + 2, vy - 1, 5, 4); c.fillStyle = COL.ink; c.fillRect(vx + vw + 3, vy, 1, 1); c.fillRect(vx + vw + 5, vy, 1, 1);
    }
  }
  function drawBossBars(c) {
    var wonA = S.mode === 'bosswin' ? S.T - S.bossWinT : -1;
    if (!S.boss || !(S.mode === 'boss' || wonA >= 0 && wonA < 1100)) return;
    if (wonA > 500 && (Math.floor(wonA / 90) & 1)) return;
    var w = R(W * 0.42), x0 = R(W / 2 - w / 2), y = SAFE.y0 + 18, hp = clamp(bossLeft() / bossMax(), 0, 1), hb = S.T - (S.bossHitT || -999) < 80;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 1, w + 2, 7); c.fillStyle = '#2A1020'; c.fillRect(x0, y, w, 5);
    c.fillStyle = hb ? COL.pale : COL.red; c.fillRect(x0, y, R(w * hp), 5); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y, R(w * hp), 1);
  }
  function drawRaidBar(c) {
    var r = S.raid; if (!r) return; var a = S.T - r.T0; if (a < 1300) return;
    var w = R(W * 0.5), x0 = R(W / 2 - w / 2), y = SAFE.y0, fill = a < 1900 ? eo((a - 1300) / 600) : 1, hp = r.hp / r.max * fill, hb = S.T - r.hitT < 60;
    if (r.dieT > 0 && S.T - r.dieT > 1200) return;
    c.fillStyle = COL.ink; c.fillRect(x0 - 12, y - 2, w + 14, 11); c.fillStyle = '#2A1020'; c.fillRect(x0, y, w, 7);
    c.fillStyle = hb ? COL.pale : COL.red; c.fillRect(x0, y, R(w * hp), 7); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y, R(w * hp), 2); c.fillStyle = COL.redD; c.fillRect(x0, y + 6, R(w * hp), 1);
    for (var rr = 0; rr < KHEAD.length; rr++) for (var q = 0; q < 10; q++) { var ch = KHEAD[rr][q]; if (ch === '.') continue; c.fillStyle = ch === 'y' ? '#FFE14A' : ch === 'w' ? COL.pale : '#4FA08A'; c.fillRect(x0 - 11 + q, y + rr, 1, 1); }
    // six heroes under the book: one shared fight; each lights when his tap is in the chain
    var mw = 13, mx0 = SAFE.x0, my = SAFE.y0 + 17;
    r.mem.forEach(function (m, i) { var x = mx0 + i * (mw + 2), lit = r.chainWho.indexOf(m.i) >= 0 && S.G - r.chainG < KN.chainKeep;
      c.fillStyle = lit ? m.trail : COL.ink; c.fillRect(x - 1, my - 1, mw + 2, mw + 2); c.fillStyle = '#1B2350'; c.fillRect(x, my, mw, mw);
      c.save(); c.beginPath(); c.rect(x, my, mw, mw); c.clip(); drawBust(c, m.h, x - 7, my - 7, 1); c.restore();
      if (m.me) { c.fillStyle = COL.gold; c.fillRect(x, my + mw - 2, mw, 2); } });
    // the chain: its count and five pips, right of the faces
    var cx = mx0 + 6 * (mw + 2) + 4, on = r.chain > 0 && S.G - r.chainG < KN.chainKeep && r.dieT < 0;
    if (on) { var cp = S.T - (r.chainPop || 0), cs = cp < 100 ? 4 : 3; digits(c, 'x' + r.chain, cx + 1, my - (cs - 3) * 2, cs, COL.pale, COL.cyan, false); }
    for (var k = 0; k < KN.raidChain; k++) { c.fillStyle = COL.ink; c.fillRect(cx + k * 6 - 1, my + 17, 6, 6); c.fillStyle = on && k < r.chain ? COL.cyanL : '#26306A'; c.fillRect(cx + k * 6, my + 18, 4, 4); }
  }

  var BUSTS = {};
  function drawBust(c, h, x, y, k) { var key = h.id + '|' + k, b = BUSTS[key]; if (!b) { b = BUSTS[key] = mk(28 * k, 28 * k); P.draw(b.getContext('2d'), h, 0, 0, { size: 'bust', k: k }); } c.drawImage(b, R(x), R(y)); }
  /* drop items (12 x 12), by rarity: sea glass, a cutlass, a fruit, a compass, a skull pearl */
  var ITEM = {
    1: ['............', '....kkkk....', '...kbwbak...', '..kbwbaaak..', '.kkkkkkkkkk.', '.kbaaaaaack.', '..kbaaaack..', '...kbaack...', '....kbck....', '.....kk.....', '............', '............'],
    2: ['..........kk', '.........kwk', '........kwbk', '.......kwbk.', '......kwbk..', '.....kwbk...', '..kk.kbk....', '..kxkbk.....', '...kxk......', '..kcxck.....', '.kck.kk.....', 'kck.........'],
    3: ['.....kk.....', '....kgk.kk..', '...kkkkkggk.', '..kaaabaakk.', '.kabbaaaaack', '.kabaccaaack', '.kaaacaacack', '.kaacaaacack', '.kaaaccccack', '..kaaaaaack.', '...kccccck..', '....kkkkk...'],
    4: ['....kkkk....', '..kkbbbbkk..', '.kbbaaaabbk.', '.kbawwwwabk.', 'kbawwrwwwabk', 'kbawwrrwwabk', 'kbawwwkwwabk', 'kbawwwwwwabk', '.kbawwwwabk.', '.kcbaaaabck.', '..kkccccck..', '....kkkk....'],
    5: ['...kkkkkk...', '..kbbbaaak..', '.kbwbaaaaak.', '.kbaakaakak.', 'kbaakkakkaak', 'kaaakkakkaak', 'kaaaaakaaaak', '.kaaaakaaak.', '..kaakakaak.', '..kcacacack.', '...kkkkkkk..', '............'],
    storm: ['.....kk.....', '....kgk.kk..', '...kkkkkggk.', '..kaaabaakk.', '.kabbaawaack', '.kabaawaaack', '.kaaawwwaack', '.kaaaawaaack', '.kaaaawaaack', '..kaaaawaak.', '...kccccck..', '....kkkkk...'] };
  function drawItem(c, item, tier, fin, x, y, sc, ink) {
    var map = ITEM[item], R0 = RAR[tier], F = fin ? FIN[fin] : null, gold = fin === 'golden', w = 12 * sc;
    var pal = { k: COL.ink, a: gold ? F.c : R0.c, b: gold ? F.l : R0.l, c: gold ? F.d : R0.d, w: '#FFFFFF', x: '#C98A1C', g: '#4CC06A', r: '#E8402C' };
    if (item === 'storm') pal.w = COL.cyanL;
    var x0 = R(x - w / 2), y0 = R(y - w / 2);
    for (var r = 0; r < 12; r++) for (var q = 0; q < 12; q++) { var ch = map[r][q]; if (ch === '.') continue; c.fillStyle = ink ? COL.ink : (pal[ch] || '#fff'); c.fillRect(x0 + q * sc, y0 + r * sc, sc, sc); }
    if (fin === 'shiny' && !ink) { var gx = ((S.T / 3) % (w + 24)) - 12; c.fillStyle = '#FFFFFF'; for (var yy = 0; yy < w; yy += sc) { var xx = R(gx + yy * 0.6); if (xx >= 0 && xx < w) c.fillRect(x0 + xx - (xx % sc), y0 + yy, sc, sc); } }
    if (fin && !ink) { var rs = rng(Math.floor(S.T / 120)); c.fillStyle = F.l; for (var i = 0; i < 4; i++) { var sx = x0 - 4 + rs() * (w + 8), sy = y0 - 4 + rs() * (w + 8); c.fillRect(R(sx), R(sy), 1, 1); c.fillRect(R(sx) - 1, R(sy), 3, 1); c.fillRect(R(sx), R(sy) - 1, 1, 3); } }
  }
  /* a drop on screen: the burst up, the column climbing the ladder, the orb, the opening, the second luck, the flight to the book (or to a crewmate) */
  function drawColumn(c, d) {
    var a = dropAge(d); if (a < d.RISE - 80 || a > d.tOpen + 520) return;
    var k = Math.max(0, d.k), Rc = RAR[k], climb = a < d.tOpen, cw = [6, 8, 10, 14, 18, 24][k], top0 = k === d.tier && climb && (Math.floor(a / 60) & 1) ? 2 : 0;
    var ww = climb ? cw + top0 : Math.max(1, R(cw * (1 - (a - d.tOpen) / 500))), lv = a > d.tOpen + 250 ? 0.5 : 1, x = d.hx, bot = GY, y;
    if (a < d.RISE) ww = R(2 * (a - d.RISE + 80) / 80);
    c.fillStyle = Rc.c; for (y = 0; y < bot; y += 2) for (var hx2 = -ww / 2 - 7; hx2 < ww / 2 + 7; hx2 += 2) if (((y >> 1) + (hx2 >> 1)) & 1) c.fillRect(R(x + hx2), y + ((hx2 & 2) >> 1), 1, 1);   // the halo, very thin dither
    c.fillStyle = Rc.d; for (y = 0; y < bot; y++) if (dith(lv, x, y)) c.fillRect(R(x - ww / 2 - 2), y, ww + 4, 1);
    c.fillStyle = Rc.c; for (y = 0; y < bot; y++) if (dith(lv, x + 1, y)) c.fillRect(R(x - ww / 2), y, ww, 1);
    c.fillStyle = Rc.l; c.fillRect(R(x - Math.max(1, ww / 5)), 0, Math.max(1, R(ww / 2.5)), bot);
    var rs = rng(d.id * 7 + Math.floor(a / 40)); for (var i = 0; i < 6 + k * 3; i++) { var sx = x + (rs() - 0.5) * (ww + 14), sy = bot - ((a * 0.3 + rs() * 300) % bot); c.fillStyle = rs() < 0.5 ? Rc.l : COL.pale; c.fillRect(R(sx), R(sy), 1, 2 + (i % 3)); }
    c.fillStyle = Rc.c; ring(c, x, GY, 10 + k * 4 + (Math.floor(a / 80) & 1), 1, 0.25, 1); c.fillStyle = Rc.l; ring(c, x, GY, 6 + k * 2, 1, 0.25, 0.5);   // the pool of light on the deck
  }
  function dropItemPos(d) {
    var a = dropAge(d);
    if (a < d.RISE) { var u = a / d.RISE; return { x: lerp(d.x0, d.hx, u), y: lerp(d.y0, d.hy, eo(u)) - Math.sin(Math.PI * u) * 26 }; }
    if (a < d.tFly) return { x: d.hx, y: d.hy + R(Math.sin(a / 160) * 1.5) };
    var q = clamp((a - d.tFly) / 520, 0, 1), tx, ty;
    if (d.target) { tx = d.target.x; ty = d.target.y - 64; } else { var t = pipXY(0, d.tier - 1); tx = t.x + 2; ty = t.y + 2; }
    return { x: lerp(d.hx, tx, ei(q)), y: lerp(d.hy, ty, ei(q)) - Math.sin(Math.PI * q) * 30, q: q };
  }
  function drawDrop(c, d, ink) {
    var a = dropAge(d), p = dropItemPos(d), k = Math.max(0, d.k), Rc = RAR[k];
    if (a > d.tFly + 520) return;
    if (d.loser && d.opened) { var ba = S.T - d.openT; if (ba < 360 && !ink) drawDie(c, d.hx + (ba >> 4), d.hy - 26 + R(ba * ba / 2600), d.tier, true, false, 2); return; }
    if (d.die && !ink && (!d.opened || S.T - d.openT < 300)) { var tum = a < d.RISE, dp = d.opened ? { x: d.hx, y: d.hy } : p; drawDie(c, dp.x + (tum ? ((Math.floor(a / 50) & 1) ? 2 : -2) : 0), Math.max(SAFE.y0 + 34, dp.y - 26 - (tum ? R(Math.sin(Math.PI * a / d.RISE) * 6) : 0)), tum ? 1 + (Math.floor(a / 60) % 5) : Math.max(0, d.k), false, d.opened, 2); }
    if (!d.opened) {   // the orb: the thing, still wrapped in its light
      var tremble = d.tier >= 3 && a > d.tTop ? ((Math.floor(a / 33) & 1) ? 1 : -1) : 0, rr = 5 + R(k * 1.4) + (Math.floor(a / 90) & 1);
      if (a < d.RISE) { c.fillStyle = COL.pale; for (var i = 1; i < 5; i++) { var bq = Math.max(0, (a - i * 30) / d.RISE); dpx(c, lerp(d.x0, d.hx, bq), lerp(d.y0, d.hy, eo(bq)) - Math.sin(Math.PI * bq) * 26, 0.5, 1); } }
      if (d.tier === 5 && S.T >= S.inkFrom && S.T < S.inkTo) { var ia = S.T - S.inkFrom; c.fillStyle = RAR[5].c; for (var ri = 0; ri < 10; ri++) { var ang = ri / 10 * 6.283 + 0.3, L4 = 10 + Math.min(70, ia * 0.08) * (0.6 + (ri % 3) * 0.2); pline(c, p.x + Math.cos(ang) * (rr + 3), p.y + Math.sin(ang) * (rr + 3), p.x + Math.cos(ang) * L4, p.y + Math.sin(ang) * L4, ri & 1 ? 1 : 2); } c.fillStyle = RAR[5].l; ring(c, p.x, p.y, rr + 4 + (Math.floor(ia / 120) % 4) * 3, 1, 1, 1); }
      c.fillStyle = COL.ink; disc(c, p.x + tremble, p.y, rr + 1, 1); c.fillStyle = Rc.d; disc(c, p.x + tremble, p.y, rr, 1); c.fillStyle = Rc.c; disc(c, p.x + tremble - 1, p.y - 1, rr - 1, 1); c.fillStyle = Rc.l; disc(c, p.x + tremble - 2, p.y - 2, Math.max(1, rr - 4), 1);
      if (k >= 1) { c.fillStyle = Rc.l; ring(c, p.x, p.y, rr + 3 + (Math.floor(a / 70) % 3), 1, 1, 0.5); for (var oi = 0; oi < 2 + k; oi++) { var oa2 = a / 180 + oi * 6.28 / (2 + k), orr = rr + 6 + k; c.fillStyle = oi & 1 ? COL.pale : Rc.l; c.fillRect(R(p.x + Math.cos(oa2) * orr), R(p.y + Math.sin(oa2) * orr * 0.6), 2, 2); } }
      return;
    }
    var oa = S.T - d.openT, F = d.fin ? FIN[d.fin] : null, lit = d.lit, la = lit ? S.T - d.litT : -1;
    var sc = d.tier >= 3 ? 3 : 2; if (p.q !== undefined) sc = p.q < 0.5 ? 2 : 1;
    if (lit && d.fin === 'giant' && p.q === undefined) sc = la < 120 ? 6 : 5;
    if (oa < 90 && p.q === undefined) sc += 1;
    if (!lit && d.fin && a > d.tLuck && a < d.tLuck + 400) { var tr = (Math.floor(a / 30) & 1) ? 1 : -1; p.x += tr * Math.ceil((a - d.tLuck) / 140); var rs = rng(Math.floor(a / 50)); c.fillStyle = F.c; for (var j = 0; j < 6; j++) c.fillRect(R(p.x - 16 + rs() * 32), R(p.y - 16 + rs() * 32), 1, 2); }
    if (oa < 400 && !ink) { c.fillStyle = RAR[d.tier].l; ring(c, p.x, p.y, 8 + oa / 12, 2, 1, oa > 200 ? 0.5 : 1); }
    if (lit && la < 500 && !ink) { c.fillStyle = F.c; ring(c, p.x, p.y, 10 + la / 9, 2, 1, la > 300 ? 0.5 : 1); c.fillStyle = F.l; ring(c, p.x, p.y, 6 + la / 14, 1, 1, 0.5); }
    if (!ink && p.q === undefined) { var bl = lit ? F : RAR[d.tier], br = 6 * sc + 4; c.fillStyle = bl.d; disc(c, p.x, p.y, br, 0.5); c.fillStyle = bl.c; disc(c, p.x, p.y, br - 4, 0.25); c.fillStyle = bl.l; ring(c, p.x, p.y, br + 1 + (Math.floor(S.T / 100) & 1), 1, 1, 1); }
    drawItem(c, d.item, d.tier, lit ? d.fin : 0, p.x, p.y, sc, ink);
    if (lit && p.q === undefined) { var mult = 'x' + F.mult; digits(c, mult, p.x + 6 * sc + 10, p.y - 5, 2, F.l, F.c, true); }
  }

  /* a gold die (gold = yours): its pips count the colour steps climbed, so both rolls read side by side */
  var PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]] };
  function drawDie(c, x, y, n, lost, glow, k) {
    if (k === 2) { var tmp = drawDie.big || (drawDie.big = mk(16, 16)), tg = tmp.getContext('2d'); tg.clearRect(0, 0, 16, 16); drawDie(tg, 7, 7, n, lost, glow); c.drawImage(tmp, R(x - 14), R(y - 14), 32, 32); return; }
    var x0 = R(x - 6), y0 = R(y - 6);
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0, 15, 13); c.fillRect(x0, y0 - 1, 13, 15);
    c.fillStyle = lost ? '#8C8070' : COL.goldD; c.fillRect(x0, y0, 13, 13);
    c.fillStyle = lost ? '#B8AC98' : (glow ? COL.goldL : COL.gold); c.fillRect(x0, y0, 12, 12);
    c.fillStyle = lost ? '#D8CCB8' : COL.goldL; c.fillRect(x0 + 1, y0 + 1, 10, 1); c.fillRect(x0 + 1, y0 + 1, 1, 6);
    c.fillStyle = COL.ink; (PIPS[n] || []).forEach(function (q) { c.fillRect(x0 + 2 + q[0] * 3.5 | 0, y0 + 2 + q[1] * 3.5 | 0, 2, 2); });
    if (lost) { c.fillStyle = COL.ink; pline(c, x0 + 3, y0, x0 + 6, y0 + 6, 1); pline(c, x0 + 6, y0 + 6, x0 + 4, y0 + 12, 1); }
  }

  /* ============================================================ the chest (roll and raid) */
  function drawChest(c, cx, by, o) {   // o = { locks: [0..3 burst], jit, glow: colour, lid: 0..1, skull: holds, big }
    var s = o.big ? 2 : 1, w = 24 * s, h = 16 * s, x = R(cx - w / 2 + (o.jit || 0)), y = R(by - h), lidUp = R((o.lid || 0) * 7 * s);
    if (o.glow && !o.lid) { c.fillStyle = o.glow; c.fillRect(x + 1, y + 5 * s, w - 2, 1); var rs = rng(Math.floor(S.T / 50)); for (var i = 0; i < 5; i++) c.fillRect(R(x + rs() * w), R(y + 5 * s - rs() * 6), 1, 1); }
    c.fillStyle = COL.ink; c.fillRect(x - 1, y + 5 * s - 1, w + 2, h - 5 * s + 2);
    c.fillStyle = COL.wood; c.fillRect(x, y + 5 * s, w, h - 5 * s); c.fillStyle = COL.woodL; c.fillRect(x, y + 5 * s, w, s); c.fillStyle = COL.woodD; c.fillRect(x, by - 2 * s, w, 2 * s);
    c.fillStyle = COL.goldD; c.fillRect(x + 3 * s, y + 5 * s, 2 * s, h - 5 * s); c.fillRect(x + w - 5 * s, y + 5 * s, 2 * s, h - 5 * s);
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 - lidUp, w + 2, 6 * s + 2);
    c.fillStyle = COL.woodL; c.fillRect(x, y - lidUp, w, 5 * s); c.fillStyle = COL.wood; c.fillRect(x, y + 3 * s - lidUp, w, 2 * s); c.fillStyle = COL.goldD; c.fillRect(x + 3 * s, y - lidUp, 2 * s, 5 * s); c.fillRect(x + w - 5 * s, y - lidUp, 2 * s, 5 * s);
    if (o.lid) { c.fillStyle = o.glowOpen || RAR[4].l; c.fillRect(x + 1, y + 5 * s - 1, w - 2, 2); }
    if (o.locks) for (var k = 0; k < 4; k++) { if (o.locks[k]) continue; var lx = x + 3 * s + k * 5 * s, ly = y + 7 * s, sk = k === 3;
      c.fillStyle = COL.ink; c.fillRect(lx - 1, ly - 1, 3 * s + 2, 4 * s + 2); c.fillStyle = sk ? COL.pale : '#A8B0C0'; c.fillRect(lx, ly, 3 * s, 4 * s); c.fillStyle = sk ? COL.ink : '#6A7080'; c.fillRect(lx + s, ly + s, s, 2 * s);
      if (!sk) { c.fillStyle = COL.ink; c.fillRect(lx, ly - 2 * s, 3 * s, s); c.fillRect(lx, ly - 2 * s, s, 2 * s); c.fillRect(lx + 2 * s, ly - 2 * s, s, 2 * s); }
      if (sk) { c.fillStyle = COL.ink; c.fillRect(lx, ly + s, s, s); c.fillRect(lx + 2 * s, ly + s, s, s); }
      if (sk && o.skullEyes) { c.fillStyle = o.skullEyes; c.fillRect(lx, ly + s, s, s); c.fillRect(lx + 2 * s, ly + s, s, s); } }
  }
  function drawRoll(c) {
    var r = S.roll; if (!r) return; var a = rollAge();
    if (a > RB.fall - 200 && a < RB.end) { var dd = a < RB.fall ? (a - RB.fall + 200) / 200 : a > RB.icon ? 1 - (a - RB.icon) / 100 : 1; c.fillStyle = 'rgba(6,4,14,' + (0.45 * clamp(dd, 0, 1)).toFixed(2) + ')'; c.fillRect(-10, -10, W + 20, H + 20); }
    var locks = [a >= RB.b1, a >= RB.b2, a >= RB.b3, false], glow = a >= RB.b3 ? RAR[4].c : a >= RB.b2 ? RAR[3].c : a >= RB.b1 ? RAR[2].c : null, jit = 0;
    [['r1', 'b1'], ['r2', 'b2'], ['r3', 'b3'], ['r4', 'hold']].forEach(function (p, i) { if (a >= RB[p[0]] && a < RB[p[1]]) jit = (Math.floor(a / (40 - i * 6)) & 1) ? 1 + (i >> 1) : -1 - (i >> 1); });
    var by = GY, cx = r.cx;
    if (a < RB.fall) { var u = a / RB.fall; cx = lerp(r.x0, r.cx, u); by = lerp(r.y0, GY, u) - Math.sin(Math.PI * u) * 60 + (u > 0.5 ? 0 : 0); }
    if (a >= RB.open && a < RB.fly + 300) {   // the column of the rolled rarity
      var ca = a - RB.open, ww = ca < 120 ? R(ca / 12) : 10; c.fillStyle = RAR[4].d; c.fillRect(cx - ww / 2 - 2, 0, ww + 4, GY - 6); c.fillStyle = RAR[4].c; c.fillRect(cx - ww / 2, 0, ww, GY - 6); c.fillStyle = RAR[4].l; c.fillRect(cx - 1, 0, 3, GY - 6);
    }
    if (glow && a < RB.open) { var rs2 = rng(Math.floor(a / 70)); c.fillStyle = glow; for (var ri = 0; ri < 7; ri++) { var ang = -Math.PI / 2 + (rs2() - 0.5) * 1.6, L3 = 30 + rs2() * 50; pline(c, cx, by - 20, cx + Math.cos(ang) * L3, by - 20 + Math.sin(ang) * L3, 1, 0.5); } }
    drawChest(c, cx, by, { big: 1, locks: locks, glow: glow, jit: jit, lid: a >= RB.open ? Math.min(1, (a - RB.open) / 80) : 0, skullEyes: a >= RB.r4 && a < RB.hold ? ((Math.floor(a / 70) & 1) ? RAR[5].c : null) : null });
    if (a >= RB.open && a < RB.icon) {   // the fruit rises, hangs, then flies into the fruit slot
      var fy, fx = cx, fs = 2;
      if (a < RB.rise) fy = lerp(GY - 14, 46, eo((a - RB.open) / (RB.rise - RB.open)));
      else if (a < RB.fly) fy = 46 + Math.sin(a / 120) * 1.5;
      else { var q = (a - RB.fly) / (RB.icon - RB.fly); fx = lerp(cx, icX(2) + IS / 2, ei(q)); fy = lerp(46, icY() + IS / 2, ei(q)) - Math.sin(Math.PI * q) * 30; fs = q < 0.5 ? 2 : 1; }
      if (a < RB.fly) { c.fillStyle = RAR[4].l; ring(c, fx, fy, 14 + (Math.floor(a / 80) & 1) * 2, 1, 1, 0.5); var rs = rng(Math.floor(a / 60)); for (var i = 0; i < 6; i++) { c.fillStyle = COL.cyanL; var ang = rs() * 6.28, rd = 12 + rs() * 8; pline(c, fx + Math.cos(ang) * rd, fy + Math.sin(ang) * rd, fx + Math.cos(ang) * (rd + 4), fy + Math.sin(ang) * (rd + 4), 1); } }
      drawItem(c, 'storm', 4, 0, fx, fy, fs);
    }
  }
  function drawRaidChest(c) {
    var r = S.raid; if (!r || r.chestT < 0) return; var a = S.T - r.chestT, cx = raidChestX(), by = a < 420 ? lerp(-20, GY, ei(a / 420)) : GY;
    if (r.chestOpen > 0) { var ca = S.T - r.chestOpen; if (ca < 1400) { var ww = ca < 120 ? R(ca / 8) : R(16 * (1 - Math.max(0, ca - 900) / 500)); c.fillStyle = RAR[4].d; c.fillRect(cx - ww / 2 - 3, 0, ww + 6, GY - 8); c.fillStyle = RAR[4].c; c.fillRect(cx - ww / 2, 0, ww, GY - 8); c.fillStyle = RAR[4].l; c.fillRect(cx - 2, 0, 4, GY - 8); } }
    drawChest(c, cx, by, { big: 1, lid: r.chestOpen > 0 ? 1 : 0, glow: r.chestLand ? RAR[4].c : null, jit: r.chestLand && r.chestOpen < 0 ? ((Math.floor(a / 50) & 1) ? 1 : -1) : 0 });
  }

  /* ============================================================ figures */
  function drawPose(h, p, ink) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: ink ? null : p.outline, mode: ink ? 'fill:' + COL.ink : '' }); }
  function ghosts(fn, h, g, col) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 1; i <= 2; i++) { var p = fn(g - i * 30); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; lastX = p.x; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
  function smearLines(p) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function drawFoe(f, g, t, ink) {
    if (g < f.enter && !f.big) return; if (f.gone(g)) return;
    if (g < f.enter) return;
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.enter) % 8) + 8) % 8, sx = 1, sy = 1, mode = '', x = p.x, last = null, i, out = null, lk = f.vari ? VLOOK[f.vari] : null;
    var a = (g - f.enter) / f.slide; if (a < 0.55) anim = 'jump', tick = 0; else if (a < 1) anim = 'fall', tick = 0; else if (a < 1 + 70 / f.slide) { anim = 'land'; tick = 0; sx = 1.1; sy = 0.9; }
    if (f.leave !== undefined && g > f.leave) { anim = 'jump'; tick = 0; }
    for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) last = f.hits[i];
    if (last) { var ha = g - last.g;
      if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; if (!f.big) { sx = 1 - 0.16 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); } }
      var lastKill = f.death && last.g === f.death.g; if (last.T !== null && t - last.T < (lastKill ? 45 : 35)) mode = lastKill && !f.big ? 'fill:#FFFFFF' : 'tint:#FFFFFF:0.55';
      if (S.freeze && S.freeze.s === last.g) x += (Math.floor((S.freeze.d - S.freeze.left) / 33) & 1) ? 1 : -1;
    }
    if (f.big) { if (f.death && g >= f.death.g) { var da = g - f.death.g; anim = 'defeated'; tick = Math.min(11, Math.floor(da / 90)); if (da > 1400 && (Math.floor(da / 60) & 1)) return; if (da < 300 && (Math.floor(da / 50) & 1)) mode = 'fill:#FFFFFF'; } }
    else if (f.death && g >= f.death.g) { anim = 'hit'; tick = 2; if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6'; }
    if (!mode && lk) { mode = lk.mode; out = (Math.floor(g / 120) & 1) ? lk.out[0] : lk.out[1]; if (lk.scale) { sx *= lk.scale; sy *= lk.scale; } }
    if (ink) { mode = 'fill:' + COL.ink; out = null; }
    if (lk && !ink && !(f.death && g >= f.death.g)) varAura(f, x, p.y, g);
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: true, sx: sx, sy: sy, rot: p.rot, mode: mode, outline: out });
  }
  function varAura(f, x, y, g) { var r = rng(Math.floor(g / 90) + f.enter); for (var i = 0; i < 6; i++) { var wy = y - 4 - ((g / 8 + i * 9) % 44), wx = x - 12 + ((i * 7) % 24) + Math.sin(g / 200 + i) * 3; X.fillStyle = i & 1 ? COL.violet : COL.violetL; dpx(X, wx, wy, 1, r() < 0.5 ? 2 : 1); } }
  function drawQueue(ink) {
    if (!(S.mode === 'farm' || S.mode === 'roll')) return;
    S.queue.forEach(function (q, i) {
      var cl = clamp((S.T - q.climb) / 260, 0, 1), y = RAILY + R((1 - eo(cl)) * 30), lk = q.vari ? VLOOK[q.vari] : null, h = foeH(q.id), mode = lk ? lk.mode : '';
      if (ink) mode = 'fill:' + COL.ink;
      if (lk && !ink) varAura({ enter: i * 77 }, q.x, y, S.G);
      fig(X, h, { anim: cl < 1 ? 'jump' : 'crouch', tick: Math.floor(S.T / 200) & 1, x: R(q.x), y: y, flip: true, mode: mode, outline: lk && !ink ? lk.out[(Math.floor(S.T / 120) & 1)] : null, sx: lk && lk.scale ? lk.scale : 1, sy: lk && lk.scale ? lk.scale : 1 });
    });
  }
  function raidPose(m, g) {
    var r = S.raid, a = S.T - r.T0;
    if (!m.me && m.inT && S.T < m.inT + 520) { var u = clamp((S.T - m.inT) / 520, 0, 1); return { anim: 'walkin', tick: Math.floor(S.T / 50), x: R(lerp(-30, m.x, eo(u))), y: m.y, trail: m.trail }; }
    if (r.dieT > 0) { var da = S.T - r.dieT; if (r.leaveT && !m.me) { var lu = clamp((S.T - r.leaveT) / 800, 0, 1); return { anim: 'walkin', tick: Math.floor(S.T / 50), x: R(lerp(m.x, -40, ei(lu))), y: m.y, flip: true, trail: m.trail }; } return { anim: da > 300 ? 'victory' : 'idle', tick: Math.min(10, Math.floor(Math.max(0, da - 300) / 80)), x: m.x, y: m.y, trail: m.trail }; }
    var ac = m.act;
    if (ac && g <= ac.end && g >= ac.b) {
      var aa = g - ac.b;
      if (ac.kind === 'all') { var u2 = clamp(aa / 260, 0, 1), kp = kingPt(7); if (aa < 260) return { anim: aa < 140 ? 'jump' : 'downslash', tick: aa < 140 ? 0 : Math.min(2, Math.floor((aa - 140) / 40)), x: R(lerp(m.x, kp.x - 30 - m.i * 4, eo(u2))), y: R(lerp(m.y, kp.y + 34, eo(u2)) - Math.sin(Math.PI * u2) * 20), trail: m.trail, ghosts: 1 };
        var b2 = clamp((aa - 260) / 260, 0, 1); return { anim: 'fall', tick: 0, x: R(lerp(kp.x - 30 - m.i * 4, m.x, eo(b2))), y: R(lerp(kp.y + 34, m.y, eo(b2)) - Math.sin(Math.PI * b2) * 12), trail: m.trail }; }
      var p = swing(g, ac.b, { x: m.x, y: m.y, ant: 30, str: 30, lunge: ac.kind === 'tap' ? 9 : 5, trail: m.trail }); if (ac.kind === 'tap' && aa < 120) p.outline = (Math.floor(aa / 40) & 1) ? COL.pale : m.trail; return p;
    }
    if (m.me && a < 600) return idle(g, m.x, m.y);
    return { anim: 'idle', tick: Math.floor((g + m.i * 130) / 100) % 8, x: m.x, y: m.y, trail: m.trail };
  }

  /* ============================================================ THE GOLD WINDOW on screen */
  function setConcept(c) { S.concept = c; S.conceptT = S.T; if (S.win) S.win.T0 = S.T; note('concept', c); snd('stash', 0.4, 1 + c * 0.1); }
  function swRect(c) { var w = 18, h = 17, gap = 3, x0 = R(W / 2 - (3 * w + 2 * gap) / 2); return { x: x0 + (c - 1) * (w + gap), y: SAFE.y0 - 3, w: w, h: h }; }
  function drawSwitch(c) {   // three plates, top centre: 1 ring on the icon, 2 ring on the foe, 3 glint on the hero
    for (var k = 1; k <= 3; k++) { var r = swRect(k), on = S.concept === k, pop = on && S.T - S.conceptT < 160 ? -1 : 0;
      c.fillStyle = COL.ink; c.fillRect(r.x - 1, r.y - 1 + pop, r.w + 2, r.h + 2);
      c.fillStyle = on ? '#3A2A10' : '#151C3A'; c.fillRect(r.x, r.y + pop, r.w, r.h);
      c.fillStyle = on ? COL.gold : '#3A4680'; c.fillRect(r.x, r.y + pop, r.w, 1); c.fillRect(r.x, r.y + r.h - 1 + pop, r.w, 1); c.fillRect(r.x, r.y + pop, 1, r.h); c.fillRect(r.x + r.w - 1, r.y + pop, 1, r.h);
      digits(c, String(k), r.x + r.w / 2, r.y + 4 + pop, 2, on ? COL.goldL : '#9AA8E0', on ? COL.gold : '#5A6AB0', true); }
  }
  /* the ring radius at u (0..1) for each feel; the gold band is the same function at the gold edges */
  function ringR(fe, u, rMin, rMax) {
    u = clamp(u, 0, 1);
    if (fe.shape === 'close') return lerp(rMax, rMin, Math.pow(u, 1.5));
    if (fe.shape === 'edge') return lerp(rMax, rMin, u / fe.gold[1]) ;
    if (fe.shape === 'swell') return lerp(rMin, rMax, eo(u));
    var k = Math.min(3, Math.floor(u * 4)), fr = u * 4 - k; return lerp(rMax, rMin, (k + eo(clamp(fr * 3, 0, 1))) / 4 + (k === 3 ? 0 : 0));
  }
  function goldBand(c, x, y, fe, rMin, rMax, hot, clean) {
    var ra = ringR(fe, fe.gold[0], rMin, rMax), rb = ringR(fe, fe.gold[1], rMin, rMax), lo2 = Math.min(ra, rb), hi = Math.max(ra, rb);
    if (!clean || hot) c.fillStyle = hot ? COL.goldL : COL.goldD; for (var r = lo2 + 1; r < hi; r += 2) ring(c, x, y, r, 1, 1, hot ? 0.5 : 0.25);
    c.fillStyle = COL.ink; ring(c, x, y, hi + 1, 1, 1, 1); ring(c, x, y, Math.max(1, lo2 - 1), 1, 1, 1);
    c.fillStyle = hot ? COL.goldL : COL.gold; ring(c, x, y, hi, 1, 1, 1); ring(c, x, y, lo2, 1, 1, 1);
  }
  function drawWindow(c) {
    var w = S.win, lw = S.winLast, i;
    if (w) {
      var u = (S.T - w.T0) / w.dur, fe = w.feel, hot = inGold(w), ctr = winCentre(w);
      if (w.cx === null) { w.cx = ctr.x; w.cy = ctr.y; } else { w.cx += (ctr.x - w.cx) * 0.35; w.cy += (ctr.y - w.cy) * 0.35; }
      var x = R(w.cx), y = R(w.cy), mv = hot ? COL.goldL : fe.col;
      if (S.concept === 1 || S.concept === 2) {
        var rMin = S.concept === 1 ? 15 : 13, rMax = S.concept === 1 ? (fe.shape === 'swell' ? 27 : 30) : 44;
        goldBand(c, x, y, fe, rMin, rMax, hot, S.concept === 2);
        var r = ringR(fe, u, rMin, rMax), th = S.concept === 1 ? 2 : 3;
        c.fillStyle = COL.ink; ring(c, x, y, r + 1, th + 1, 1, 1); c.fillStyle = mv; ring(c, x, y, r, th, 1, 1);
        if (fe.shape === 'beat') { var bk = Math.floor(u * 4), bf = u * 4 - bk; if (bf < 0.15 && bk < 4) { c.fillStyle = COL.red; ring(c, x, y, r + 3, 1, 1, 0.5); } }
        if (S.concept === 2) {   // the slot's own icon rides on top of the ring, so the player knows which move is coming
          var iy = Math.max(SAFE.y0 + 20, R(y - rMax * 0.72 - 9)), ix = R(x + rMax * 0.72 - 7); c.fillStyle = COL.ink; c.fillRect(ix - 1, iy - 1, 16, 16); c.fillStyle = hot ? '#3A2A10' : '#2A3A78'; c.fillRect(ix, iy, 14, 14);
          iconMap(c, w.n === 'fruit' ? ICONS[S.fruit] : ICONS[w.n], ix + 1, iy + 1, 1, w.n === 'ult' ? { c: COL.cyan, w: COL.pale } : null);
          c.fillStyle = hot ? COL.goldL : fe.col; c.fillRect(ix, iy, 14, 1); c.fillRect(ix, iy + 13, 14, 1); c.fillRect(ix, iy, 1, 14); c.fillRect(ix + 13, iy, 1, 14); }
      } else {   // concept 3: no ring. The hero's own body tells the time; the gold part is a glint on his blade and a gold frame.
        var hx = S.heroX || HX, bx = x, by = y;
        if (fe.shape === 'edge') { var q = clamp(u / fe.gold[0], 0, 1); c.fillStyle = COL.pale; var sx = lerp(hx - 2, bx, q), sy = lerp(GY - 22, by, q); px(c, sx - 1, sy - 1, 3, 3); c.fillStyle = COL.cyanL; px(c, sx - 3, sy, 7, 1); px(c, sx, sy - 3, 1, 7); }
        if (fe.shape === 'swell') { var rg = rng(Math.floor(S.T / 50)); for (i = 0; i < 14; i++) { var an = rg() * 6.283, dd = (1 - clamp(u / fe.gold[0], 0, 1)) * (20 + rg() * 24) + 3; c.fillStyle = i % 3 ? COL.fire : COL.orange; px(c, bx - 10 + Math.cos(an) * dd, GY - 30 + Math.sin(an) * dd, 2, 2); } c.fillStyle = COL.orange; disc(c, bx - 10, GY - 30, 1 + 4 * clamp(u / fe.gold[0], 0, 1), 1); }
        if (hot) { var ga = S.T - w.T0 - fe.gold[0] * w.dur, sz = 10 + Math.min(8, ga / 25);
          spike(c, bx, by, 1, 0, sz, 2, COL.goldL, 99); spike(c, bx, by, -1, 0, sz, 2, COL.goldL, 99); spike(c, bx, by, 0, 1, sz * 0.7, 2, COL.goldL, 99); spike(c, bx, by, 0, -1, sz * 0.7, 2, COL.goldL, 99);
          c.fillStyle = COL.pale; disc(c, bx, by, 2, 1);
          c.fillStyle = (Math.floor(S.T / 60) & 1) ? COL.gold : COL.goldL; for (var e = 0; e < W; e += 6) { c.fillRect(e, 0, 3, 2); c.fillRect(e + 3, H - 2, 3, 2); } for (e = 0; e < H; e += 6) { c.fillRect(0, e, 2, 3); c.fillRect(W - 2, e + 3, 2, 3); } }
      }
    }
    if (lw) {   // the answer to the window: gold bursts, a tap off the gold shatters the ring, auto lets it fade
      var la = S.T - lw.T; if (la > 420) { S.winLast = null; return; }
      var lx = R(lw.cx === null ? winCentre(lw).x : lw.cx), ly = R(lw.cy === null ? winCentre(lw).y : lw.cy);
      if (lw.kind === 'gold') { c.fillStyle = COL.goldL; ring(c, lx, ly, 8 + la / 6, 2, 1, la > 250 ? 0.5 : 1); c.fillStyle = COL.gold; ring(c, lx, ly, 4 + la / 10, 1, 1, 0.5); if (la < 160) { spike(c, lx, ly, 1, 0, 14, 2, COL.goldL, la); spike(c, lx, ly, -1, 0, 14, 2, COL.goldL, la); spike(c, lx, ly, 0, 1, 14, 2, COL.goldL, la); spike(c, lx, ly, 0, -1, 14, 2, COL.goldL, la); } }
      else if (lw.kind !== 'auto' && S.concept !== 3) { var rr2 = rng(lw.T | 0), base = S.concept === 1 ? 20 : 34; c.fillStyle = COL.pale; for (i = 0; i < 12; i++) { var a2 = i / 12 * 6.283, d2 = base + la / 10 + rr2() * 6; dpx(c, lx + Math.cos(a2) * d2, ly + Math.sin(a2) * d2 + la * la / 9000, la > 200 ? 0.5 : 1, 2); } }
      else if (lw.kind === 'auto' && S.concept !== 3 && la < 200) { c.fillStyle = lw.feel.col; ring(c, lx, ly, S.concept === 1 ? 15 : 13, 1, 1, 0.5); }
    }
  }
  /* concept 3 reads the window off the hero's body: his outline and a heartbeat dim, worked out before he is drawn */
  function cueState() {
    var w = S.win, o = { outline: null, dim: 0 };
    if (S.T - S.goldT < 320) o.outline = (Math.floor(S.T / 50) & 1) ? COL.gold : COL.goldL;
    if (!w) return o;
    var u = (S.T - w.T0) / w.dur, fe = w.feel, hot = inGold(w);
    if (S.concept === 3) {
      if (hot) o.outline = (Math.floor(S.T / 50) & 1) ? COL.gold : COL.goldL;
      else if (fe.shape === 'close') { if (Math.floor((S.T - w.T0) / Math.max(30, 150 - u * 150)) & 1) o.outline = fe.col; }
      else if (fe.shape === 'beat') { var bk = Math.floor(u * 4), bf = u * 4 - bk; if (bf < 0.18) { o.outline = COL.red; o.dim = 0.32 * (1 - bf / 0.18); } }
      else if (fe.shape === 'edge' && u > fe.gold[0] * 0.6) o.outline = COL.cyanL;
    } else if (fe.shape === 'beat') { var bk2 = Math.floor(u * 4), bf2 = u * 4 - bk2; if (bf2 < 0.12 && !hot) o.dim = 0.18 * (1 - bf2 / 0.12); }
    if (hot && fe.slowGold && S.concept !== 3) o.dim = Math.max(o.dim, 0.22);
    return o;
  }
  /* the bank: up to KN.luckCap gold dice under the book; a die flies in on a gold tap and out to the next drop */
  function bankXY(i) { return { x: SAFE.x0 + 58 + i * 16, y: SAFE.y0 + 6 }; }
  function drawBank(c) {
    for (var i = 0; i < KN.luckCap; i++) { var p = bankXY(i), has = i < S.bank && !(i === S.bank - 1 && S.T < S.bankT);
      if (has) { var bump = S.T - S.bankT < 160 && i === S.bank - 1 ? -2 : 0; drawDie(c, p.x, p.y + bump, 2, false, (Math.floor(S.T / 400) & 1) === 0); }
      else { c.fillStyle = COL.ink; c.fillRect(p.x - 7, p.y - 7, 15, 15); c.fillStyle = '#26306A'; c.fillRect(p.x - 6, p.y - 6, 13, 13); c.fillStyle = '#151C3A'; c.fillRect(p.x - 5, p.y - 5, 11, 11); } }
    if (S.T - S.capT < 500) { var ca = S.T - S.capT, cp = bankXY(KN.luckCap - 1); c.fillStyle = (Math.floor(ca / 60) & 1) ? COL.pale : COL.gold; c.fillRect(cp.x - 8, cp.y - 9, 17, 1); c.fillRect(cp.x - 8, cp.y + 8, 17, 1); }
    S.dieFly = S.dieFly.filter(function (f) { var a = S.T - f.T0; if (a > 700) return false; var t = bankXY(f.slot), u = ei(clamp(a / 520, 0, 1)), x = lerp(f.x, t.x, u), y = lerp(f.y, t.y, u) - Math.sin(Math.PI * u) * 30;
      if (f.capped && a > 520) { var b2 = (a - 520) / 180; drawDie(c, t.x + 6 + b2 * 12, t.y - 4 + b2 * b2 * 30, 2, true); return true; }
      if (a > 520) return false; drawDie(c, x, y, 2, false, true); return true; });
    var bo = S.bankOut; if (bo) { var a3 = S.T - bo.T0; if (a3 > 360) S.bankOut = null; else { var t3 = bankXY(S.bank), u3 = eo(a3 / 360); drawDie(c, lerp(t3.x, bo.x, u3), lerp(t3.y, bo.y, u3) - Math.sin(Math.PI * u3) * 20, 2, false, true); } }
  }

  /* ============================================================ the renderer */
  function textOn(s, x, y, size, col, align) {   // x, y, size in art px; drawn sharp on the display canvas in the pixel font
    var k = KD, fs = R(size * k); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle';
    var X0 = OFFX + x * k, Y0 = y * k, o = Math.max(2, R(fs / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0); S.texts.push(s); noteText(size * 0.62);
  }
  function render() {
    var g = S.G, t = S.T, i;
    S.texts = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy' || s.dir === 'y') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    if (S.reduceShake) { ox = clamp(ox, -1, 1); oy = clamp(oy, -1, 1); }
    var inv = null; S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) inv = fl; });
    var black = inv && inv.kind === 'invert', ink = t >= S.inkFrom && t < S.inkTo;
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); }
    else if (ink) { X.fillStyle = COL.paper; X.fillRect(0, 0, W, H); X.fillStyle = '#D8CCB0'; for (var yy = 0; yy < H; yy += 3) X.fillRect(0, yy, W, 1); X.fillStyle = COL.ink; X.fillRect(0, RAILY, W, 2); X.fillRect(0, GY + 2, W, 1); }
    else { drawBack(X, ox, oy, g); }
    X.setTransform(1, 0, 0, 1, ox, oy);
    if (!black) drawKing(X, ink);
    if (!black && !ink) { X.drawImage(deck(), 0, HZ + 24); X.drawImage(mast(), R(SAFE.x0 + 4 - ox * 0.2), 0); var ly = 66, lx = R(SAFE.x0 + 4 + 35 + 6 - ox * 0.2), fl = (Math.floor(t / 90) % 5); X.fillStyle = COL.ink; X.fillRect(lx - 3, ly - 1, 7, 9); X.fillStyle = fl === 2 ? COL.goldL : COL.fire; X.fillRect(lx - 2, ly, 5, 7); X.fillStyle = COL.pale; X.fillRect(lx, ly + 2 + (fl & 1), 1, 3); X.fillStyle = 'rgba(255,176,60,0.10)'; disc(X, lx, ly + 3, 12 + (fl & 1), 1); }
    if (S.act && S.act.dim && !black && !ink) { var dm = S.act.dim(g); if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); } }
    if (S.mode === 'vs' && !black) { var va = t - S.vsT, vd = va < 300 ? va / 300 * 0.5 : va > 1600 ? 0.5 * (1 - (va - 1600) / 300) : 0.5; X.fillStyle = 'rgba(6,4,14,' + clamp(vd, 0, 0.5).toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); }
    if (!black && !ink) { var dd2 = 0; S.drops.forEach(function (d) { var a3 = dropAge(d); if (d.tier >= 3 && a3 > d.RISE && a3 < d.tOpen + 200) dd2 = Math.max(dd2, (d.tier - 2) * 0.12 * clamp(Math.min((a3 - d.RISE) / 200, (d.tOpen + 200 - a3) / 200), 0, 1)); }); if (dd2 > 0) { X.fillStyle = 'rgba(6,4,14,' + dd2.toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); } }
    if (!black) S.drops.forEach(function (d) { if (!ink || d.tier === 5) drawColumn(X, d); });
    if (!ink) drawQueue(black);
    S.foes.forEach(function (f) { if (f.big) drawFoe(f, g, t, black || ink); });
    S.foes.forEach(function (f) { if (!f.big) drawFoe(f, g, t, black || ink); });
    if (S.mode === 'roll' || (S.roll && !black)) drawRoll(X);
    if (S.mode === 'raid' && S.raid) {
      var mem = S.raid.mem.slice().sort(function (a2, b2) { return a2.y - b2.y; });
      mem.forEach(function (m) { var p = raidPose(m, g); if (p.ghosts && !black && !ink) ghosts(function (gg) { return raidPose(m, gg); }, m.h, g, m.trail); drawPose(m.h, p, black || ink); });
      drawRaidChest(X);
    } else {
      var hp = S.act ? S.act.hero(g) : idle(g);
      if (S.mode === 'roll') hp = idle(g);
      if (S.mode === 'bosswin') { var wa = t - S.bossWinT; if (wa > 500) hp = { anim: 'victory', tick: Math.min(10, Math.floor((wa - 500) / 80)), x: HX, trail: TRAIL }; }
      var cue = cueState(); if (cue.outline && !hp.outline) hp.outline = cue.outline; S.heroX = hp.x;
      if (cue.dim > 0 && !black && !ink) { X.fillStyle = 'rgba(6,4,14,' + cue.dim.toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); }
      if (hp.ghosts && !black && !ink) ghosts(S.act.hero, hero, g, '#5FD4FF');
      drawPose(hero, hp, black || ink); if (hp.smear && !black && !ink) smearLines(hp);
    }
    S.fx.forEach(function (f) { if (black || ink) { if (f.type !== 'line' && f.type !== 'star' && f.type !== 'bolt') return; var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = keep; f.deep = kd; } else drawFx(X, f, g); });
    if (!black && !ink && inv && inv.kind === 'screen' && inv.col) { X.fillStyle = inv.col; for (var y2 = 0; y2 < H; y2 += 2) for (var x2 = (y2 & 2); x2 < W; x2 += 4) X.fillRect(x2 - ox, y2 - oy, 1, 1); }
    if (!ink) S.nums.forEach(function (n) { drawNum(n, g); });
    drawRailFront(X, ox);
    X.setTransform(1, 0, 0, 1, 0, 0);
    S.drops.forEach(function (d) { drawDrop(X, d, (black || ink) && d.tier !== 5); });
    if (!ink) S.coins.forEach(function (cn) { var p = coinAt(cn, g); if (p) { var sp = (Math.floor((g + cn.g0) / 80) & 3), sz = cn.big ? 5 : 4; X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 2, sz, sz); X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, sz - 2, sz - 2); X.fillStyle = cn.big ? COL.goldL : COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, sp === 1 ? 1 : sz - 2, sz - 3); } });
    // HUD layer (no shake)
    L.clearRect(0, 0, W, H); L.drawImage(wc, 0, 0);
    var cut = S.freeze && S.freeze.kind === 'cutin' ? S.freeze.d - S.freeze.left : null, ccut = S.freeze && S.freeze.kind === 'crewcut' ? S.freeze.d - S.freeze.left : null;
    if (cut !== null) cutin(cut);
    if (ccut !== null) crewCutin(ccut);
    if (S.mode === 'vs') drawVS(L, t - S.vsT);
    drawSwitch(L); drawBossBars(L); drawRaidBar(L); drawBook(L); drawBank(L); drawCounter(L); drawIcons(L); if (!black && !ink) drawWindow(L);
    D.setTransform(1, 0, 0, 1, 0, 0); D.fillStyle = '#05070F'; D.fillRect(0, 0, disp.width, disp.height);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W, H, OFFX, 0, W * KD, H * KD);
    // words (at most eight on screen)
    if (cut !== null) textOn('TIDE BREAKER', W / 2 + 26, 67, 17, COL.cyanL);
    if (ccut !== null && ccut > 80) textOn('x5 CHAIN', W / 2, 30, ccut < 160 ? 22 : 19, COL.pale);
    if (S.shout && t - S.shout.T0 < 850 && cut === null) shoutOn(S.shout, t - S.shout.T0);
    if (S.raid && t - S.raid.T0 > 300 && t - S.raid.T0 < 2000) { var ra = t - S.raid.T0 - 300; textOn('SEA KING', W * 0.42, 54 + (ra < 200 ? R((1 - eo(ra / 200)) * -20) : 0), ra < 200 ? 26 : 22, '#8CFFE0'); }
    S.wordsNow = countWords(); if (S.wordsNow > (S.wordsMax || 0)) S.wordsMax = S.wordsNow;
  }
  function countWords() { var n = 0; S.texts.forEach(function (s) { n += s.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length; }); return n; }
  function shoutOn(s, a) { var x = a < 90 ? lerp(-60, W / 2, eo(a / 90)) : a > 700 ? lerp(W / 2, W + 80, ei((a - 700) / 150)) : W / 2, sz = a > 90 && a < 150 ? 19 : 16; textOn(s.txt, x, 40, sz, s.col); }
  function coinAt(cn, g2) { var a = g2 - cn.g0; if (a < 0 || cn.got) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, SAFE.x1 - 6, e), y: lerp(by, SAFE.y0 + 6, e) - Math.sin(Math.PI * q) * 20 }; }
  function drawNum(n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 1 : 0), y = n.y - 10 * eo(a / 120), x = n.x + a * 0.012;
    if (a > life - 140 && (Math.floor(a / 40) & 1)) return;
    digits(X, n.v, x, Math.max(SAFE.y0 + 24, y - s * 2.5), s, n.col, n.shade, true);
  }
  function cutin(age) {
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, y0 = 40, h = 54; ix = R(ix);
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6); L.fillStyle = COL.cyanD; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#3A8AD0'; for (var i = 0; i < 9; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    L.fillStyle = COL.pale; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var bx = ix + SAFE.x0 + 6 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0);
    L.fillStyle = COL.ink; L.fillRect(bx - 2, y0 + 2, 60, h - 4);
    L.save(); L.beginPath(); L.rect(bx - 2, y0 + 2, 60, h - 4); L.clip(); drawBust(L, hero, bx, y0 - 4, 2); L.restore();
  }
  function crewCutin(age) {   // six faces in diagonal panels, one after another, then the strike
    var r = S.raid; if (!r) return; var n = r.mem.length, pw = R((SAFE.x1 - SAFE.x0) / n), y0 = 38, h = 52;
    L.fillStyle = 'rgba(6,4,14,0.55)'; L.fillRect(0, 0, W, H);
    r.mem.forEach(function (m, i) { var st = i * 70, a = age - st; if (a < 0) return; var off = a < 120 ? R((1 - eo(a / 120)) * (i & 1 ? 60 : -60)) : 0, out = age > 900 ? R(ei((age - 900) / 150) * 200) : 0, x = SAFE.x0 + i * pw, y = y0 + off - out;
      L.fillStyle = COL.ink; L.fillRect(x, y - 2, pw, h + 4); L.fillStyle = m.trail; L.fillRect(x + 1, y, pw - 2, h); L.fillStyle = 'rgba(20,12,28,0.45)'; for (var k = 0; k < h; k += 4) L.fillRect(x + 1, y + k, pw - 2, 2);
      L.save(); L.beginPath(); L.rect(x + 1, y, pw - 2, h); L.clip(); drawBust(L, m.h, R(x + pw / 2 - 28), y + 4, 2); L.restore();
      if (a < 60) { L.fillStyle = COL.pale; L.fillRect(x + 1, y, pw - 2, h); } });
  }
  function drawVS(c, a) {   // his strength against yours, before he boards: two bars, yours longer
    var inn = a < 220 ? eo(a / 220) : a > 1600 ? 1 - ei((a - 1600) / 300) : 1, y = R(48 - (1 - inn) * 60), x0 = SAFE.x0 + 4, x1 = SAFE.x1 - 4, mid = R(W / 2), bw = R((x1 - x0) / 2 - 40);
    c.fillStyle = COL.ink; c.fillRect(0, y - 3, W, 46); c.fillStyle = '#1B1430'; c.fillRect(0, y - 1, W, 42);
    c.fillStyle = COL.gold; c.fillRect(0, y - 1, mid, 1); c.fillStyle = COL.red; c.fillRect(mid, y - 1, W - mid, 1);
    c.save(); c.beginPath(); c.rect(x0, y + 1, 36, 38); c.clip(); drawBust(c, hero, x0 - 10, y - 4, 2); c.restore();
    if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; }
    c.save(); c.beginPath(); c.rect(x1 - 36, y + 1, 36, 38); c.clip(); var bimg = spr(BOSSH, 'idle', 0, true, '', ''); c.drawImage(bimg, x1 - 18 - 100 + 4, y + 82 - 130); c.restore();
    var gu = clamp((a - 300) / 600, 0, 1), you = 1250, him = 1000, mine = R(bw * eo(gu)), his = R(bw * (him / you) * eo(gu));
    c.fillStyle = COL.ink; c.fillRect(mid - 2 - bw - 1, y + 25, bw + 2, 9); c.fillRect(mid + 2 - 1, y + 25, bw + 2, 9);
    c.fillStyle = '#3A2A10'; c.fillRect(mid - 2 - bw, y + 26, bw, 7); c.fillStyle = '#2A1020'; c.fillRect(mid + 2, y + 26, bw, 7);
    var wf = a > 1000 && a < 1400 && (Math.floor(a / 80) & 1);
    c.fillStyle = wf ? COL.pale : COL.gold; c.fillRect(mid - 2 - mine, y + 26, mine, 7); c.fillStyle = COL.goldL; c.fillRect(mid - 2 - mine, y + 26, mine, 2);
    c.fillStyle = COL.red; c.fillRect(mid + 2, y + 26, his, 7); c.fillStyle = '#FF7A5C'; c.fillRect(mid + 2, y + 26, his, 2);
    var ys = String(R(you * eo(gu))); digits(c, ys, mid - 4 - ys.length * 12 + 3, y + 6, 3, COL.goldL, COL.gold, false);
    digits(c, String(R(him * eo(gu))), mid + 4, y + 6, 3, '#FF9A8A', COL.red, false);
  }

  /* ============================================================ loop, input, API */
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now; S.fpsN = (S.fpsN || 0) + 1;
    if (!S.paused) { var rem = dt * S.speed; while (rem > 0) { var d = Math.min(20, rem); tick(d); rem -= d; } }
    render(); requestAnimationFrame(frame);
  }
  /* every control answers a tap */
  function target(x, y) {
    for (var i = 0; i < 4; i++) if (x >= icX(i) - 2 && x <= icX(i) + IS + 2 && y >= icY() - 2 && y <= icY() + IS + 2) return KN.order[i];
    for (var c = 1; c <= 3; c++) { var sw = swRect(c); if (x >= sw.x - 1 && x <= sw.x + sw.w + 1 && y >= sw.y - 2 && y <= sw.y + sw.h + 2) return 'c' + c; }
    var b = bookPos(); if (x >= b.x - 3 && x <= b.x + 46 && y >= b.y - 3 && y <= b.y + 18) return 'book';
    if (S.mode === 'roll' && S.roll && Math.abs(x - S.roll.cx) < 28 && y > GY - 44 && y < GY + 8) return 'chest';
    for (var k = S.drops.length - 1; k >= 0; k--) { var d = S.drops[k], p = dropItemPos(d); if (!d.opened && Math.abs(x - p.x) < 16 && Math.abs(y - p.y) < 16) return 'drop:' + d.id; }
    if (S.mode === 'raid' && S.raid && y > SAFE.y0 + 30) return 'raid';
    if (S.concept !== 1 && S.mode === 'farm' && y > SAFE.y0 + 18) return 'scene';   // concepts 2 and 3: the whole scene is the button
    return null;
  }
  function tap(tg) {
    var res = 'none';
    if (!tg) return null;
    if (KN.order.indexOf(tg) >= 0) {
      if (S.mode === 'raid') { res = tapRaid(); S.press[tg] = S.T; }
      else if (S.win && S.win.n === tg) { S.press[tg] = S.T; res = tapWindow(); }
      else if ((S.mode === 'farm' || S.mode === 'boss') && ready(tg) && !S.finisherFired && !S.queued.some(function (q) { return q.n === tg; })) { S.queued.push({ n: tg, form: 'short', kind: 'direct' }); S.cnt.direct++; S.press[tg] = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; }
      else { S.deny[tg] = S.T; res = 'deny'; }
    }
    else if (tg[0] === 'c' && tg.length === 2) { setConcept(+tg[1]); res = 'concept'; }
    else if (tg === 'scene') { res = S.win ? tapWindow() : 'nowin'; S.sceneTapT = S.T; S.sceneTap = res; } else if (tg === 'book') { S.bookOpen = S.T; S.bookBump = S.T; res = 'open'; snd('stash', 0.4, 1.2); }
    else if (tg === 'chest') res = tapChest();
    else if (tg.indexOf('drop:') === 0) { var id = +tg.slice(5), d = S.drops.filter(function (x) { return x.id === id; })[0]; res = d ? tapDrop(d) : 'gone'; }
    else if (tg === 'raid') res = tapRaid();
    note('tap', tg + ':' + res);
    return res;
  }
  function toArt(e) { var r = disp.getBoundingClientRect(), sx = disp.width / r.width; return { x: ((e.clientX - r.left) * sx - OFFX) / KD, y: (e.clientY - r.top) * sx / KD }; }
  function onDown(e) { sndOk = true; var a = toArt(e); tap(target(a.x, a.y)); }
  function onMove(e) { var a = toArt(e); disp.style.cursor = target(a.x, a.y) ? 'pointer' : 'default'; }

  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight; DPR = window.devicePixelRatio || 1;
    W = clamp(Math.round(H * vw / vh), 240, 340);
    var phone = vw / vh > 1.9, ix = phone ? Math.ceil(0.066 * W) : 6, iy = phone ? Math.ceil(0.099 * H) : 7;
    SAFE = { x0: ix, y0: iy, x1: W - ix, y1: H - iy };
    HX = Math.round(W * 0.3); FX = HX + 58; BX = FX + 32;
    disp.width = Math.round(vw * DPR); disp.height = Math.round(vh * DPR); KD = disp.height / H; OFFX = Math.round((disp.width - W * KD) / 2);
    wc.width = W; wc.height = H; lo.width = W; lo.height = H; X.imageSmoothingEnabled = false; L.imageSmoothingEnabled = false;
    BGC = {}; DECK = null; MAST = null;
  }
  function warm(list, done) {
    var i = 0; (function stepW() { var t0 = performance.now(); while (i < list.length && performance.now() - t0 < 12) { var j = list[i++]; spr(j[0], j[1], j[2], j[3], j[4], j[5] || ''); } if (i < list.length) setTimeout(stepW, 0); else if (done) done(); })();
  }
  function jobs(h, anims, fl, tr, md) { var o = []; anims.forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) o.push([h, an, i, fl, tr, md]); }); return o; }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    var GEAR = [{ hat: 'tricorn', coat: 'privateer', weapon: 'longblade', boots: 'waders' }, { hat: 'bandana', coat: 'vest', weapon: 'twin', trinket: 'parrot' }, { hat: 'kepi', coat: 'peacoat', weapon: 'trident', boots: 'hobnails' }, { hat: 'cloud', coat: 'tide', weapon: 'sunfang', aura: 'stormlash' }, { hat: 'straw', coat: 'cuirass', weapon: 'heavy', boots: 'sandals' }];
    for (var i = 0; i < 5; i++) { var rl = window.RIG.randomLook(1001 + i * 17); CREW.push(P.avatar(rl, GEAR[i])); CREW[i].id = 'crew' + i; }
    disp = document.getElementById('toy'); D = disp.getContext('2d');
    wc = mk(W, H); X = wc.getContext('2d'); lo = mk(W, H); L = lo.getContext('2d');
    layout(); window.addEventListener('resize', layout);
    KN.order.forEach(function (n) { S.cdEnd[n] = KN.cd0[n]; });
    S.nextRareT = KN.rareFirst;
    var qc = /[?&]c=(\d)/.exec(location.search); if (qc) S.concept = clamp(+qc[1], 1, 3);
    disp.addEventListener('pointerdown', onDown); disp.addEventListener('mousemove', onMove);
    // opens already fighting: one boarder on deck, two on the rail
    fillQueue(); var f0 = spawnFoe(-KN.leap); f0.enter = -KN.leap - 10;
    var first = jobs(hero, ['idle', 'attack', 'cast'], false, TRAIL).concat(FOEIDS.reduce(function (o, id) { return o.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch'], true)); }, []));
    warm(first, function () {
      TOY.ready = true; requestAnimationFrame(frame);
      var later = jobs(hero, ['walkin', 'victory', 'palm'], false, TRAIL).concat(jobs(hero, ['palm'], false, COL.orange), jobs(hero, ['palm'], false, RAR[4].c));
      CREW.forEach(function (h, k) { later = later.concat(jobs(h, ['idle', 'attack', 'walkin', 'victory', 'jump', 'fall', 'downslash'], false, CREWC[k])); });
      later = later.concat(jobs(hero, ['jump', 'fall', 'downslash'], false, TRAIL));
      warm(later, function () { [0, 0.18, 0.42].forEach(function (j) { buildKing(j, false); buildKing(j, true); }); S.warmDone = true; });
    });
  }

  function advance(ms) { var n = Math.ceil(ms / 16); for (var i = 0; i < n; i++) tick(16); render(); }
  window.TOY = {
    ready: false, knobs: KN,
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    pause: function (on) { S.paused = !!on; if (on) render(); return S.paused; },
    advance: advance,
    shake: function (on) { S.reduceShake = !on; },
    state: function () {
      var dr = {}; S.log.forEach(function (l) { if (l.kind === 'drop') dr[l.n] = (dr[l.n] || 0) + 1; });
      return { mode: S.mode, T: Math.round(S.T), G: Math.round(S.G), kills: S.kills, coins: S.coinTotal, drops: dr, rolled: S.rolled, fruit: S.fruit, bossWon: S.bossWon, raidFired: S.raidFired, raid: S.raid ? { hp: S.raid.hp, chain: S.raid.chain, cuts: S.raid.cuts, fight: S.raid.fight, dead: S.raid.dieT > 0, chest: S.raid.chestOpen > 0, taps: S.raid.taps } : null, book: { r: Object.keys(S.book.r).length, f: Object.keys(S.book.f).length, v: Object.keys(S.book.v).length }, words: S.wordsNow, wordsMax: S.wordsMax || 0, minText: +S.minText.toFixed(1), W: W, KD: +KD.toFixed(3), log: S.log.slice(), ready: KN.order.map(ready), frames: S.fpsN || 0, warm: !!S.warmDone, concept: S.concept, bank: S.bank, cnt: JSON.parse(JSON.stringify(S.cnt)), win: S.win ? { n: S.win.n, u: +((S.T - S.win.T0) / S.win.dur).toFixed(3), gold: inGold(S.win), g0: S.win.feel.gold[0], g1: S.win.feel.gold[1], dur: S.win.dur, age: Math.round(S.T - S.win.T0) } : null };
    },
    words: function () { return S.texts.slice(); },
    minText: function () { return S.minText; },
    resetMinText: function () { S.minText = 999; },
    targets: function () {
      var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width), o = {}, X0 = r.left + OFFX / (disp.width / r.width);
      function at(x, y) { return [X0 + x * k, r.top + y * k]; }
      KN.order.forEach(function (n, i) { o[n] = at(icX(i) + IS / 2, icY() + IS / 2); });
      var b = bookPos(); o.book = at(b.x + 8, b.y + 7);
      for (var c = 1; c <= 3; c++) { var sw = swRect(c); o['c' + c] = at(sw.x + sw.w / 2, sw.y + sw.h / 2); }
      o.scene = at(R(W * 0.55), GY - 40);
      if (S.roll) o.chest = at(S.roll.cx, GY - 14);
      S.drops.forEach(function (d) { if (!d.opened) { var p = dropItemPos(d); o['drop:' + d.id] = at(p.x, p.y); } });
      if (S.raid) { var kp = kingPt(5); o.raid = S.raid.dieT > 0 ? at(raidChestX(), GY - 14) : at(kp.x, Math.max(SAFE.y0 + 40, kp.y + 20)); }
      return o;
    },
    errors: function () { return P ? P.errors.slice() : []; },
    test: {
      jump: function (ms) { advance(ms); return Math.round(S.T); },
      drop: function (tier, fin) { var f = front(), p = f ? f.posAt(S.G) : { x: FX, y: GY }; makeDrop(p.x, p.y - 30, tier, fin || 0); return true; },
      roll: function () { KN.rollAt = S.T; return true; },
      boss: function () { KN.bossAt = S.T + 4000; KN.bossKills = 0; S.rolled = true; return true; },
      raid: function () { KN.raidAt = S.T; return true; },
      mute: function (on) { S.muteSnd = on; },
      concept: function (c) { setConcept(c); return S.concept; },
      robot: function (m) { S.robot = m || null; return S.robot; },
      bank: function (n) { S.bank = clamp(n, 0, KN.luckCap); return S.bank; },
      nextDrop: function () { S.nextRareT = S.T; return true; },
      tapWin: function () { var r = tapWindow(); note('tap', 'test:' + r); return r; },
      drops: function () { return S.drops.map(function (d) { return { age: Math.round(dropAge(d)), tier: d.tier, tTop: d.tTop, tOpen: d.tOpen, loser: d.loser, die: d.die }; }); }
    }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
