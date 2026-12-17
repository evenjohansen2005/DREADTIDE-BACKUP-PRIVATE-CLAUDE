/* THE KING BAR (brief 032, toy "kingbar", toy-maker, 2026-12-14). Copied from ../../cast/deck/toy.js and changed.
   Belief to prove: the raid feels like the SERVER, and the NAME matters.
   One server bar (top centre) filled by every kill: yours (gold) and seven simulated players, shown as ships on the horizon
   (names like PLAYER 2, no invented real-looking names). Each of their kills is a spark on their ship and a pip that flies into the bar;
   the bar is split into everyone's share. When it is full (about 60 s), or when the HORN is pressed (bottom left; in the game a Robux
   product, hence its rainbow rim), the Sea King rises behind YOUR deck and the sky says whose he is ("PLAYER 5'S SEA KING" / "YOUR SEA KING").
   One shared health bar; the ships sail in and fire at him; hits chain to x5 and a CREW STRIKE cut-in with all eight faces; he sinks,
   a chest pays you and coin streams pay every ship; the summoner is paid double and keeps a crown flag until the next King.
   Three ways to show the NAME (switch 1 2 3, top left, or ?v=): 1 SKY (words across the sky), 2 SHIP (the summoner's ship sails up
   big with the name on a banner; yours: a banner on your own mast), 3 FACE (the summoner's face fills the sky like a moon).
   A W x 144 pixel world (W follows the screen: 312 on 844 x 390). Game time G (hit-stops), real time T.
   window.TOY = { ready, state(), pause(on), speed(x), advance(ms), words(), targets(), minText(), test: {...} } */
(function () {
  'use strict';
  var H = 144, W = 312, GY = 112, HZ = 72, RAILY = 96, HX = 94, FX = 152, BX = 182;
  var SAFE = { x0: 21, y0: 15, x1: 291, y1: 129 };
  var P, hero, FOES = {}, SPR = {}, CREW = [];
  var disp, D, wc, X, lo, L, KD = 1, OFFX = 0, DPR = 1;
  var TRAIL = '#5FD4FF';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', violetD: '#5A2A9A', paper: '#EFE4C8' };

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    hp: 2, period: 290, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.7, ss: 0.55, sh: 0.8, lightsBetween: 2,   // the deck farm: about 1.5 kills a second
    leap: 170, order: ['style', 'weapon', 'fruit', 'ult'],
    cd: { style: 6500, weapon: 8000, fruit: 5000, ult: 16000 }, cd0: { style: 4200, weapon: 7000, fruit: 1500, ult: 10500 }, autoGrace: 1200,
    coins: [3, 6], variantEvery: 14, variantFirst: 6,
    seed: 6, players: 8,                    // you + seven simulated players (ships on the horizon)
    simRate: [0.95, 1.35],         // kills a second for each simulated player (fixed per player, seeded)
    barMax: 600,                   // kills to fill the server bar: about 60 s at about 10 kills a second in the whole server
    pipFly: 650,                   // ms a kill's pip flies to the bar
    introTag: 1300, introGap: 850, // the seven names are shown one by one at the start
    flareGap: [6000, 11000],       // another player's rare drop: a coloured flare from his ship, and his name
    zoomIn: 1300,                  // ms of the pull-back at the start of a raid
    hornSweep: 650,                // the horn: the bar fills in gold this fast, then the King rises
    annDur: 2300, fightAt: 2700,   // the name holds this long (from 0.3 s); the fight starts here
    raidHp: 70000, raidTapEvery: [480, 760], raidChain: 5, chainKeep: 1700, raidSwing: [620, 980], allHit: 2600,
    pay: 300, summonMult: 2, payFly: 700,   // everyone is paid; the summoner double
    vol: 0.3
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
    fx: [], nums: [], coins: [], foes: [], act: null, queue: [],
    mode: 'farm', kills: 0, coinTotal: 0, bump: -9999, bumpBig: -9999,
    deny: {}, press: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: null, pop: {}, fruit: 'ember',
    string: 0, spawnN: 0,
    bar: 0, barHitT: -9999, pips: [], flares: [], tags: [], payFly: [], shipNumT: {}, raids: 0, crownWho: -1, variant: 1, hornT: -9999, shipMixT: -9999, shipTo: 0, nextFlareT: 9000,
    raid: null, palMix: null, pal: 'dusk',
    shout: null, log: [], texts: [], killTimes: [], minText: 999, slowUntil: -1, slowFrom: -1, inkFrom: -1, inkTo: -1, frames: 0
  };
  var RNG = rng(77);
  function note(kind, n) { S.log.push({ T: Math.round(S.T), kind: kind, n: n }); if (S.log.length > 8000) S.log.splice(0, 1000); }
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
  /* a kill: the hit, the next boarder leaps 10 ms later, coins and a pip to the server bar on the frame of contact */
  function kill(f, g, o) {
    o.kill = 1; f.doomed = true; f.hpLeft = 0;
    var at = hit(f, g, o);
    if (S.mode === 'farm') spawnFoe(g + 10);
    ev(g, function () { onKill(f, at); });
    if (f.vari) { addStop(g, 120, 'hit'); S.fx.push({ type: 'ring', g0: g, x: at.x, y: at.y, r0: 6, r1: 46, th: 4, col: COL.violet, col2: COL.violetL, life: 360 }); ev(g, function () { shake(4, 260, 'xy'); }); }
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
  function actSkill(name, f) {
    S.cdEnd[name] = S.G + KN.cd[name]; S.pop[name] = S.T; S.lightsSince = 0; note('skill', name);
    if (name === 'fruit') return skFruit(f);
    if (name === 'style') return skStyle(f);
    if (name === 'weapon') return skSword(f);
    return skUlt(f, true);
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

  function coinBurst(x, y, n, val, spread, up, delay) {
    var rc = rng((S.kills + 1) * 131 + n + R(x)); for (var j = 0; j < n; j++) S.coins.push({ g0: S.G + (delay || 0), x: x, y: y, vx: (rc() - 0.4) * (spread || 120), vy: -(up || 230) - rc() * 120, burst: 330 + rc() * 120, fly: 260 + j * Math.max(8, 26 - n), val: val, big: val > 1 });
  }
  function onKill(f, at) {
    S.kills++; S.killTimes.push(S.T); note('kill');
    var rc = rng(S.kills * 17 + 3), n = KN.coins[0] + Math.floor(rc() * (KN.coins[1] - KN.coins[0] + 1));
    coinBurst(at.x, at.y, n, 1, 130, 240);
    S.fx.push({ type: 'parts', g0: S.G, x: at.x, y: at.y, n: 6, seed: S.kills, spd: [120, 220], ang: [-2.2, -0.9], grav: 500, life: 360, cols: [COL.gold, COL.goldL], size: 1 });
    if (S.mode === 'farm') addPip(0, at.x, at.y - 6);
  }

  /* ============================================================ THE SERVER: you + seven players, their ships, the bar they all fill */
  var PCOL = ['#FFD23C', '#5FD4FF', '#7CF29A', '#FF7A9A', '#9AB8FF', '#F0F0F8', '#FFA05A', '#4FE0C0'];   // 0 = you (gold = yours); no violet, red or rainbow
  var PL = [];
  function initPlayers() {
    var r = rng(KN.seed);
    for (var i = 0; i < KN.players; i++) PL.push({ i: i, me: i === 0, name: i === 0 ? 'YOU' : 'PLAYER ' + (i + 1), col: PCOL[i], rate: i ? lerp(KN.simRate[0], KN.simRate[1], r()) : 0, nextKT: 300 + r() * 1200, contrib: 0, bob: r() * 6, kT: -9999, paid: 0, h: i === 0 ? hero : CREW[i - 1] });
  }
  function barGeom() { var w = R(W * 0.5); return { x: R(W / 2 - w / 2), y: SAFE.y0, w: w }; }
  function addPip(who, x, y) { S.pips.push({ T0: S.T, who: who, x0: x, y0: y, dur: KN.pipFly + R(RNG() * 200) }); }
  function pipPos(p) { var b = barGeom(), u = clamp((S.T - p.T0) / p.dur, 0, 1), tx = b.x + b.w * S.bar / KN.barMax, ty = b.y + 3, e = ei(u); return { x: lerp(p.x0, tx, e), y: lerp(p.y0, ty, e) - Math.sin(Math.PI * u) * 18, u: u }; }
  function arriveBar(who) {
    if (S.mode !== 'farm') return;
    PL[who].contrib++; S.bar++; S.barHitT = S.T;
    if (S.bar >= KN.barMax) { S.bar = KN.barMax; note('barfull', who); startRaid(who, 'bar'); }
  }
  function addTag(who, dur) { S.tags = S.tags.filter(function (t) { return t.who !== who && S.T - t.T0 < t.dur; }); S.tags.push({ who: who, T0: S.T, dur: dur }); while (S.tags.length > 2) S.tags.shift(); }
  function simLogic() {
    for (var i = 1; i < PL.length; i++) {
      var p = PL[i];
      while (S.T >= p.nextKT) { p.nextKT += 1000 / p.rate * (0.4 + RNG() * 1.2); p.kT = S.T; if (S.mode === 'farm') { var sp = shipPos(i); addPip(i, sp.x, sp.y - 30); } }
    }
    if (S.T >= KN.introTag && S.T < KN.introTag + KN.introGap * 7) { var k = 1 + Math.floor((S.T - KN.introTag) / KN.introGap); if (S.lastIntro !== k) { S.lastIntro = k; addTag(k, 1500); } }
    if (S.mode === 'farm' && S.T >= S.nextFlareT) {   // somebody else got lucky: a flare of the rarity colour from his ship, and his name
      var who = 1 + Math.floor(RNG() * 7), tier = [2, 3, 3, 4, 2, 5, 3, 4][S.flares.length % 8];
      S.flares.push({ T0: S.T, who: who, tier: tier }); addTag(who, 1800); note('flare', who + ':' + tier); snd('pop', 0.35, 1.4);
      S.nextFlareT = S.T + lerp(KN.flareGap[0], KN.flareGap[1], RNG());
    }
    S.pips = S.pips.filter(function (p) { if (S.T - p.T0 < p.dur) return true; arriveBar(p.who); return false; });
    S.payFly.forEach(function (f) { if (!f.done && S.T - f.T0 >= KN.payFly) { f.done = true; var sp = shipPos(f.who); S.shipNumT[f.who] = S.T; snd('coins', 0.3, 1 + f.who * 0.04);
      S.fx.push({ w: 1, type: 'parts', g0: S.G, x: sp.x, y: sp.y - 10, n: 12, seed: f.who * 13, spd: [60, 160], ang: [-3, 0], grav: 300, life: 420, cols: [COL.gold, COL.goldL, PL[f.who].col], size: 1 }); } });
    S.payFly = S.payFly.filter(function (f) { return !f.done; });
  }
  /* ships: spread along the horizon while farming; in a raid they sail into a crowd left of the King */
  var WHZ = 66, WSEA = 100;   // the wide view (raid): horizon and the sea line where the King stands
  function myShip() { return { x: R(W * 0.3), y: 108 }; }
  function shipPos(i) {
    var p = PL[i], bob = Math.sin(S.T / 600 + p.bob) * 1.2;
    if (S.raid) { var xs = [0.08, 0.17, 0.43, 0.55, 0.67, 0.79, 0.92]; return { x: R(W * xs[i - 1]), y: R(98 + ((i & 1) ? 7 : 0) + bob) }; }
    return { x: R(lerp(W * 0.1, W * 0.93, (i - 1) / 6)), y: R(HZ + 4 + bob) };
  }
  function shipsTo(raid) { S.shipTo = raid ? 1 : 0; S.shipMixT = S.T; }
  /* THE ZOOM: the raid's entrance pulls the camera back from the deck fight to the whole ship on a wide sea, where the King is many times taller than a ship */
  function zoomZ() { var r = S.raid; if (!r) return 0; var z = eo(clamp((S.T - r.T0) / KN.zoomIn, 0, 1)); if (r.chestOpen > 0) z *= 1 - eo(clamp((S.T - r.chestOpen - 2400) / 1000, 0, 1)); return z; }
  var SHIPS = {};
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function f(v) { return Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function shipSprite(i, crown) {   // 34 x 30, keel at the bottom centre (17, 30): a hull with a raised stern, two masts, sails in the player's colour
    var key = i + (crown ? 'c' : ''); if (SHIPS[key]) return SHIPS[key];
    var c = mk(34, 30), g = c.getContext('2d'), col = PCOL[i], dk = shade(col, 0.55), lt = shade(col, 1.45), x, y;
    function o(x0, y0, w, h, fill) { g.fillStyle = fill; g.fillRect(x0, y0, w, h); }
    o(15, 2, 2, 21, COL.ink); o(25, 8, 2, 15, COL.ink); o(16, 2, 1, 21, COL.woodL); o(26, 8, 1, 15, COL.woodL);   // masts
    for (y = 0; y < 13; y++) { var bel = Math.round(Math.sin(Math.PI * y / 12) * 3); o(7, 6 + y, 9 + bel + 2, 1, COL.ink); }   // main sail: bellied
    for (y = 1; y < 12; y++) { var bel2 = Math.round(Math.sin(Math.PI * y / 12) * 3); o(8, 6 + y, 7 + bel2 + 1, 1, y < 3 ? lt : y > 9 ? dk : col); o(8, 6 + y, 1, 1, dk); }
    for (y = 0; y < 11; y++) { o(27, 10 + y, Math.max(1, Math.round(y * 0.55)) + 1, 1, COL.ink); if (y > 1) o(27, 10 + y, Math.max(1, Math.round(y * 0.55) - 1), 1, y < 4 ? lt : col); }   // jib
    o(14, 0, 8, 1, COL.ink); if (!crown) { o(17, 0, 5, 1, COL.ink); o(17, 1, 5, 3, COL.ink); o(18, 1, 4, 2, col); }   // flag
    for (y = 0; y < 8; y++) { var l = 1 + Math.round(y * 0.6), r = 33 - Math.round(y * 0.9), top = 22 + y; if (y === 0) { l = 1; r = 31; } o(l - 1, top, r - l + 2, 1, COL.ink); }   // hull outline
    for (y = 1; y < 7; y++) { var l2 = 1 + Math.round(y * 0.6), r2 = 33 - Math.round(y * 0.9) - 1; o(l2, 22 + y, r2 - l2, 1, y === 1 ? COL.woodL : y < 4 ? COL.wood : COL.woodD); }
    o(1, 18, 7, 5, COL.ink); o(2, 19, 5, 3, COL.wood); o(2, 19, 5, 1, COL.woodL);   // the stern castle
    o(3, 24, 28, 1, col); o(10, 26, 2, 1, COL.ink); o(16, 26, 2, 1, COL.ink); o(22, 26, 2, 1, COL.ink);   // the player's stripe, gun ports
    if (crown) { o(17, 0, 11, 8, COL.ink); o(18, 1, 9, 6, col); o(19, 3, 7, 3, COL.ink); o(19, 2, 1, 1, COL.ink); o(22, 2, 1, 1, COL.ink); o(25, 2, 1, 1, COL.ink); o(20, 4, 5, 1, COL.pale); }
    SHIPS[key] = c; return c;
  }
  function drawShips(c) { for (var i = 1; i < PL.length; i++) drawShip1(c, i); }
  function drawShip1(c, i) {
    var big = S.raid && S.variant === 2 && annAge() >= 0 && S.raid.who > 0 ? S.raid.who : -1; if (i === big) return;
    var sp = shipPos(i), p = PL[i];
    c.drawImage(shipSprite(i, S.crownWho === i), sp.x - 17, sp.y - 28);
    c.fillStyle = '#8FC8E8'; c.fillRect(sp.x - 15, sp.y + 1, 30, 1); c.fillRect(sp.x + 13 + (Math.floor(S.T / 300) & 1), sp.y, 3, 1);
    if (S.T - p.kT < 90 && !S.raid) { c.fillStyle = COL.pale; c.fillRect(sp.x + 13, sp.y - 9, 5, 1); c.fillRect(sp.x + 15, sp.y - 11, 1, 5); }
    var na = S.T - (S.shipNumT[i] || -9999);
    if (na < 1800 && !(na > 1500 && (Math.floor(na / 60) & 1))) digits(c, '+' + p.paid, clamp(sp.x, SAFE.x0 + 14, SAFE.x1 - 14), sp.y - 40 - ((i & 1) ? 13 : 0) - R(eo(na / 400) * 6), 2, COL.pale, p.col, true);
  }
  function drawFlares(c) {
    S.flares.forEach(function (f) {
      var a = S.T - f.T0; if (a > 1500) return; var sp = shipPos(f.who), Rc = RAR[f.tier], top = 22 + (f.who % 3) * 6;
      if (a < 450) { var u = eo(a / 450), y = lerp(sp.y - 20, top, u); c.fillStyle = Rc.l; c.fillRect(sp.x, R(y), 1, 3); c.fillStyle = Rc.c; for (var k = 1; k < 5; k++) dpx(c, sp.x, R(lerp(sp.y - 20, top, eo(Math.max(0, a - k * 40) / 450))) + 3, 0.5, 1); return; }
      var b = a - 450, rr = 3 + eo(b / 500) * 14, lv = b > 700 ? 0.5 : 1;
      c.fillStyle = Rc.c; ring(c, sp.x, top, rr, 1, 1, lv); c.fillStyle = Rc.l; ring(c, sp.x, top, rr * 0.6, 1, 1, lv * 0.5);
      for (var j = 0; j < 8; j++) { var an = j / 8 * 6.283, d2 = rr + 2; c.fillStyle = j & 1 ? Rc.l : Rc.c; dpx(c, sp.x + Math.cos(an) * d2, top + Math.sin(an) * d2 + b * 0.01, lv, 1); }
      if (b < 60) { c.fillStyle = COL.pale; disc(c, sp.x, top, 3, 1); }
    });
    S.flares = S.flares.filter(function (f) { return S.T - f.T0 < 1600; });
  }
  function drawSeaShadow(c) {   // anticipation: past 80 % something huge passes under the water
    if (S.mode !== 'farm' && S.mode !== 'horn') return; var fr = S.bar / KN.barMax; if (fr < 0.8 && S.mode !== 'horn') return;
    var x = R(W * 1.3 - (S.T * 0.035) % (W * 1.8)), y = HZ + 13; c.fillStyle = '#0A1E36';
    for (var dy = -4; dy <= 4; dy++) { var hw = R(46 * Math.sqrt(1 - dy * dy / 20)); for (var dx = -hw; dx <= hw; dx++) dpx(c, x + dx, y + dy, Math.abs(dy) > 2 ? 0.5 : 0.75, 1); }
  }

  /* ============================================================ the HORN: in the game a Robux product (rainbow rim); here free, any time between raids */
  function tapHorn() {
    if (S.mode !== 'farm') { return 'deny'; }
    S.mode = 'horn'; S.hornT = S.T; note('horn');
    snd('letgo', 0.8, 0.5); snd('ring_lock', 0.6, 0.6); snd('thunder', 0.6, 1.2); shake(4, 500, 'xy');
    return 'blow';
  }

  /* ============================================================ THE SEA KING RAID */
  function annName(who) { return who === 0 ? 'YOUR SEA KING' : PL[who].name + "'S SEA KING"; }
  function annCol(who) { return who === 0 ? COL.gold : PL[who].col; }
  function annAge() { var r = S.raid; if (!r) return -1; var a = S.T - r.T0 - 300; return a >= 0 && a < KN.annDur ? a : -1; }
  function startRaid(who, how) {
    S.mode = 'raid'; S.raids++; note('raid', who + ':' + how);
    if (how === 'horn') { PL[0].contrib += KN.barMax - S.bar; S.bar = KN.barMax; }
    S.foes.forEach(function (f) { if (!f.doomed) { f.leave = S.G; f.doomed = true; } });
    S.raid = { T0: S.T, who: who, how: how, hp: KN.raidHp, max: KN.raidHp, chain: 0, chainG: -9999, chainWho: [], nextTapG: S.G + KN.fightAt + 300, cuts: 0, hitT: -9999, recoilT: -9999, dieT: -1, chestT: -1, chestOpen: -1, mem: [], fight: false, taps: 0 };
    S.palMix = { T0: S.T, from: 'dusk', to: 'storm' }; snd('thunder', 0.9); snd('splash', 0.6, 0.7);
    shipsTo(true);
    PL.forEach(function (p) { S.raid.mem.push({ p: p, i: p.i, me: p.me, h: p.h, trail: p.me ? COL.gold : p.col, x: p.me ? HX : 0, y: GY, act: null, nextG: S.G + KN.fightAt + p.i * 130 }); });
  }
  function kingRise() { var r = S.raid; if (!r) return 130; var a = S.T - r.T0; if (r.dieT > 0) { var da = S.T - r.dieT; return da < 300 ? 0 : ei(clamp((da - 300) / 2000, 0, 1)) * 130; } return a < 300 ? 130 : (1 - eo((a - 300) / 1400)) * 130; }
  function kingX() { return R(W - 162) + (S.raid && S.T - S.raid.recoilT < 300 ? R(8 * (1 - (S.T - S.raid.recoilT) / 300)) : 0); }
  function kingPt(j) { var r = rng(j || 1); return { x: kingX() + 30 + r() * 40, y: 30 + r() * 24 + kingRise() }; }
  function raidDamage(n, x, y, s, col, shade) {
    var r = S.raid; if (!r || r.dieT > 0) return; r.hp = Math.max(0, r.hp - n); r.hitT = S.T;
    if (s >= 4) S.nums = S.nums.filter(function (q) { return q.g0 + (q.life || 600) < S.G; });
    if (s) S.nums.push({ w: 1, g0: S.G, x: x, y: y, v: String(n), s: s, col: col || COL.pale, shade: shade || COL.dust, life: s >= 4 ? 900 : 420 });
    if (r.hp <= 0) kingDie();
  }
  function memFrom(m) { if (m.me) { var ms = myShip(); return { x: ms.x + 8, y: ms.y - 20 }; } var sp = shipPos(m.i); return { x: sp.x + 10, y: sp.y - 12 }; }
  function memStrike(m, kind) {   // you swing a slash wave from the deck; a ship fires a shot in its colour
    var b = S.G, ct = b + 60, travel = kind === 'tap' ? 130 : (m.me ? 170 : 240), imp = ct + travel, p = kingPt(b + m.i * 31), big = kind === 'tap', o = memFrom(m);
    m.act = { b: b, end: b + 300, kind: kind };
    S.fx.push({ w: 1, type: 'crescent', g0: ct, x0: o.x, y0: o.y, x1: p.x, y1: p.y, dur: travel, life: travel, col: m.trail, r: big ? 10 : m.me ? 7 : 5 });
    if (!m.me) S.fx.push({ w: 1, type: 'star', g0: ct, x: o.x + 2, y: o.y + 4, L: big ? 7 : 4, col: m.trail, life: 90 });
    if (big) S.fx.push({ w: 1, type: 'ring', g0: b, x: o.x, y: o.y + 2, r0: 4, r1: 16, th: 2, col: m.trail, col2: COL.pale, life: 200 });
    ev(imp, function () {
      var dmg = big ? 900 + (m.i * 37) % 200 : 180 + ((S.G | 0) % 90);
      S.fx.push({ w: 1, type: 'star', g0: S.G, x: p.x, y: p.y, L: big ? 14 : 8, col: m.trail, life: 120 });
      S.fx.push({ w: 1, type: 'parts', g0: S.G, x: p.x, y: p.y, n: big ? 12 : 5, seed: S.G | 0, spd: [80, 200], ang: [-2.6, 2.6], grav: 300, life: 280, cols: [m.trail, COL.pale], size: 1 });
      raidDamage(dmg, p.x + 6, p.y - 8, big ? 2 : 0, COL.pale, m.trail);
      if (big) { snd('hit', 0.55, 1 + S.raid.chain * 0.08); chainUp(m); } else if (m.me) snd('hit', 0.25, 1.3);
    });
  }
  function chainUp(m) {
    var r = S.raid; if (!r || r.dieT > 0 || r.cutT > 0 && S.T - r.cutT < 1500) return;
    if (S.G - r.chainG > KN.chainKeep) { r.chain = 0; r.chainWho = []; }
    r.chain++; r.chainG = S.G; r.chainWho.push(m.i); r.chainPop = S.T; note('chain', r.chain);
    if (!m.me) addTag(m.i, 900);
    if (r.chain >= KN.raidChain) crewCut();
  }
  function crewCut() {   // CREW STRIKE: eight faces, then you leap and every ship fires at once
    var r = S.raid; r.cuts++; r.cutT = S.T; r.chain = 0; r.chainWho = []; note('crewcut', r.cuts);
    addStop(S.G, 1150, 'crewcut'); snd('glory', 0.7); snd('ring_lock', 0.6, 1.3);
    var g0 = S.G;
    r.mem.forEach(function (m) { m.act = { b: g0 + 1, end: g0 + 1 + 520, kind: 'all' }; if (!m.me) { var o = memFrom(m), p = kingPt(7); S.fx.push({ w: 1, type: 'crescent', g0: g0 + 60, x0: o.x, y0: o.y, x1: p.x, y1: p.y, dur: 200, life: 200, col: m.trail, r: 9 }); } });
    ev(g0 + 1 + 260, function () {
      var p = kingPt(7); flash(null, 70, 'invert'); shake(10, 500, 'xy'); r.recoilT = S.T; snd('thunder', 0.7); snd('hit', 0.8, 0.7);
      S.fx.push({ w: 1, type: 'ring', g0: S.G, x: p.x, y: p.y, r0: 8, r1: 90, th: 6, col: COL.pale, col2: COL.cyanL, life: 460 });
      S.fx.push({ w: 1, type: 'parts', g0: S.G, x: p.x, y: p.y, n: 48, seed: 11, spd: [120, 340], ang: [-3.1, 3.1], grav: 300, life: 700, cols: PCOL.concat([COL.pale]), streak: 0.03, size: 2 });
      r.mem.forEach(function (m, i) { S.fx.push({ w: 1, type: 'arc', g0: S.G - 20, x: p.x - 12 + (i % 4) * 7, y: p.y + 30 - (i >> 1) * 5, r: 30, a0: -2.2 + i * 0.18, a1: 0.6 + i * 0.18, th: 6, life: 200, col: m.trail, edge: COL.pale, deep: m.trail }); });
      raidDamage(KN.allHit * r.mem.length, p.x - 10, p.y - 14, 4, COL.pale, COL.cyan);
    });
  }
  function kingDie() {
    var r = S.raid; r.dieT = S.T; note('raidwin'); flash(null, 90, 'invert'); shake(12, 900, 'xy'); snd('glory', 0.8); snd('splash', 0.8, 0.6);
    addStop(S.G, 260, 'hit');
    var p = kingPt(3); S.fx.push({ w: 1, type: 'parts', g0: S.G, x: p.x, y: p.y, n: 50, seed: 21, spd: [120, 360], ang: [-3.1, 0], grav: 400, life: 900, cols: [COL.pale, COL.cyanL, '#4FA08A', COL.gold], streak: 0.03, size: 2 });
  }
  function raidLogic() {
    var r = S.raid, a = S.T - r.T0;
    if (a > 600 && a < 1900 && (S.frames % 6) === 0) shake(1, 80, 'xy');
    if (!r.named && a >= 300) { r.named = true; note('named', r.who); snd('fanfare', 0.6); snd('glory', 0.5); shake(3, 220, 'xy'); flash(annCol(r.who), 60, 'screen'); }
    if (!r.roared && a >= 1700) { r.roared = true; shake(7, 600, 'xy'); snd('thunder', 0.8, 0.8); S.fx.push({ w: 1, type: 'ring', g0: S.G, x: kingX() + 30, y: 48, r0: 8, r1: 120, th: 4, col: COL.cyanL, col2: COL.pale, life: 600 }); }
    if (!r.fight && a >= KN.fightAt && r.dieT < 0) { r.fight = true; note('raidfight'); }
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
      if (r.chestOpen > 0 && S.T - r.chestOpen > 3400) endRaid();
    }
  }
  function raidChestX() { return R(W - SAFE.x0 - 70); }
  function treasureXY() { return { x: kingX() + 95, y: WSEA - 8 }; }
  function openRaidChest() {
    var r = S.raid; if (r.chestOpen > 0 || !r.chestLand) return; r.chestOpen = S.T; note('raidchest'); snd('reveal_legend', 0.8); snd('fanfare', 0.6); shake(7, 400, 'xy'); flash(RAR[4].l, 90, 'screen');
    var tq = treasureXY(), cx = tq.x, ms = myShip();
    S.fx.push({ w: 1, type: 'ring', g0: S.G, x: cx, y: tq.y, r0: 6, r1: 110, th: 5, col: RAR[4].c, col2: COL.pale, life: 600 });
    PL.forEach(function (p) { p.paid = KN.pay * (p.i === r.who ? KN.summonMult : 1); });
    coinBurst(cx, tq.y, 30, Math.max(1, R(PL[0].paid / 30)), 300, 320);
    S.nums.push({ w: 1, g0: S.G, x: ms.x, y: ms.y - 40, v: '+' + PL[0].paid, s: 3, col: COL.goldL, shade: COL.gold, life: 1700 });
    for (var i = 1; i < PL.length; i++) S.payFly.push({ T0: S.T + 150 + i * 110, who: i, x0: cx, y0: tq.y, done: false });
    note('paid', PL.map(function (p) { return p.paid; }).join(','));
  }
  function drawPayFly(c) {
    S.payFly.forEach(function (f) { var a = S.T - f.T0; if (a < 0) return; for (var k = 0; k < 4; k++) { var q = clamp((a - k * 45) / KN.payFly, 0, 1); if (q <= 0 || q >= 1) continue; var sp = shipPos(f.who), x = lerp(f.x0, sp.x, ei(q)), y = lerp(f.y0, sp.y - 12, ei(q)) - Math.sin(Math.PI * q) * 40;
      c.fillStyle = COL.ink; c.fillRect(R(x) - 2, R(y) - 2, 4, 4); c.fillStyle = COL.goldD; c.fillRect(R(x) - 1, R(y) - 1, 2, 2); c.fillStyle = COL.gold; c.fillRect(R(x) - 1, R(y) - 1, 2, 1); } });
  }
  function endRaid() {
    var r = S.raid; S.crownWho = r.who; S.raid = null; shipsTo(false); S.mode = 'farm'; S.bar = 0; PL.forEach(function (p) { p.contrib = 0; });
    note('raiddone'); fillQueue(); spawnFoe(S.G + 100); S.nextFlareT = S.T + 4000;
  }
  function tapRaid() {
    var r = S.raid; if (!r) return 'none';
    if (r.dieT > 0) { if (r.chestLand && r.chestOpen < 0) { openRaidChest(); return 'open'; } return 'wait'; }
    if (!r.fight) return 'wait';
    if (S.T - (r.lastTap || -999) < 110) return 'fast';
    r.lastTap = S.T; r.taps++; memStrike(r.mem[0], 'tap'); return 'strike';
  }

  /* ============================================================ the brain (the farm only; the raid runs itself) */
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function brain() {
    if (S.act && S.G < S.act.end) return;
    S.act = null;
    if (S.mode !== 'farm') return;
    var f = front(); if (!f) f = spawnFoe(S.G);
    if (f.arrive() > S.G + 600) return;
    return pickHit(f);
  }
  function pickHit(f) {
    var q = S.queued; if (q && ready(q) && f.arrive() >= S.G - 400) { S.queued = null; if (KN.order[S.nextSkill] === q) S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(q, f); }
    var n = KN.order[S.nextSkill];
    if (ready(n) && S.G - S.cdEnd[n] >= KN.autoGrace && S.lightsSince >= KN.lightsBetween && (f.hpLeft === KN.hp || f.vari)) { S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(n, f); }
    if (!ready(n) && n !== 'ult') { for (var i = 0; i < 4; i++) { var m = KN.order[i]; if (m !== 'ult' && ready(m) && S.G - S.cdEnd[m] >= KN.autoGrace && S.lightsSince >= KN.lightsBetween + 2 && f.hpLeft === KN.hp) { return actSkill(m, f); } } }
    return actLight(f);
  }

  /* ============================================================ time */
  function timeScale() { if (S.T >= S.inkFrom && S.T < S.inkTo) return 0; if (S.T >= (S.slowFrom || 0) && S.T < S.slowUntil) return 0.3; return 1; }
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
    S.T += dt; step(dt * timeScale()); brain(); logic(dt);
  }
  function logic(dt) {
    S.coins.forEach(function (c) { if (!c.got && S.G >= c.g0 + c.burst + c.fly) { c.got = 1; S.coinTotal += c.val; S.bump = S.T; if (c.big) S.bumpBig = S.T; if ((S.coinTick = (S.coinTick || 0) + 1) % 4 === 0) snd('coins', 0.25, 1 + (S.coinTick % 12) * 0.03); } });
    S.queue.forEach(function (q, i) { var tx = railX(i); q.x += (tx - q.x) * Math.min(1, dt / 70); });
    simLogic();
    if (S.mode === 'horn' && S.T - S.hornT >= KN.hornSweep) startRaid(0, 'horn');
    if (S.mode === 'raid' && S.raid) raidLogic();
    if ((S.frames = (S.frames || 0) + 1) % 120 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.coins = S.coins.filter(function (c) { return !c.got; });
      S.foes = S.foes.filter(function (f) { return !f.gone(S.G); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.flashes = S.flashes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.killTimes = S.killTimes.filter(function (k) { return S.T - k < 70000; });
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
  var KINGD = {};
  function kingDark(jaw) {   // the head darkened to a silhouette; the eye, teeth and mouth stay lit
    if (KINGD[jaw]) return KINGD[jaw]; var c = mk(150, 160), g = c.getContext('2d'); g.drawImage(buildKing(jaw, false), 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(4,8,14,0.8)'; g.fillRect(0, 0, 150, 160); g.globalCompositeOperation = 'source-over';
    var im = g.getImageData(0, 0, 150, 160), d = im.data; for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 60 ? 255 : 0; g.putImageData(im, 0, 0);
    g.fillStyle = '#071418'; g.fillRect(58, 35, 13, 7); g.fillStyle = '#FFE14A'; g.fillRect(60, 36, 9, 5); g.fillStyle = '#E8402C'; g.fillRect(63, 36, 3, 5); g.fillStyle = '#FFFFFF'; g.fillRect(61, 37, 1, 1);
    KINGD[jaw] = c; return c;
  }
  function kingJaw() { var r = S.raid, ra = S.T - r.T0 - 1700, dead = r.dieT > 0; return ra > 0 && ra < 700 ? 0.42 : (r.cutT > 0 && S.T - r.cutT > 900 && S.T - r.cutT < 1400) ? 0.42 : (S.T - r.hitT < 140 ? 0.18 : dead ? 0.18 : (Math.floor(S.T / 2600) % 3 === 2 ? 0.18 : 0)); }
  function drawKing(c, ink) {
    var r = S.raid; if (!r) return;
    var rise = kingRise(), bob = R(Math.sin(S.T / 520) * 2), x0 = kingX(), y0 = -6 + rise + bob, dead = r.dieT > 0, jaw = kingJaw(), ra = S.T - r.T0 - 1700, lit = lightning();
    c.save(); c.beginPath(); c.rect(-20, -20, W + 40, WSEA + 20); c.clip();
    // the body behind: two coils breaking the sea, frilled
    [[x0 - 34, 16, 0.9], [x0 + 150, 20, 1.3]].forEach(function (hm, k) { var cx = hm[0], rr = hm[1], up = R(rr * clamp(1 - rise / 100, 0, 1)); for (var dx = -rr - 5; dx <= rr + 5; dx++) { var hh = R(Math.sqrt(Math.max(0, (rr + 5) * (rr + 5) - dx * dx)) * up / rr); if (hh <= 0) continue; c.fillStyle = COL.ink; c.fillRect(cx + dx, WSEA - hh - 1, 1, hh + 1); if (Math.abs(dx) < rr + 4) { c.fillStyle = lit ? '#3A5A70' : '#0B1C24'; c.fillRect(cx + dx, WSEA - hh + 1, 1, hh); } if (dx % 5 === 0 && hh > 4) { c.fillStyle = '#7A1622'; c.fillRect(cx + dx, WSEA - hh - 5, 2, 5); c.fillStyle = '#C8402C'; c.fillRect(cx + dx, WSEA - hh - 5, 1, 2); } } });
    // rim light: a pale copy offset up-left, full white in lightning
    var wimg = buildKing(jaw, true); c.globalAlpha = lit ? 1 : 0.5; c.drawImage(wimg, x0 - 1, y0 - 1); c.drawImage(wimg, x0 - 2, y0 - 1); c.globalAlpha = 1;
    if (S.T - r.hitT < 50 && !dead) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (dd) { c.drawImage(wimg, x0 + dd[0], y0 + dd[1]); });
    c.drawImage(ink ? wimg : kingDark(jaw), x0, y0);
    c.fillStyle = '#0B1C24'; for (var k2 = 0; k2 < 2; k2++) { var bx = x0 + 22 + k2 * 6, by = y0 + 56, prev = [bx, by]; for (var s2 = 1; s2 <= 10; s2++) { var u = s2 / 10, nx = bx - u * 18 + Math.sin(S.T / 300 + u * 3 + k2) * 4 * u, ny = by + u * 30; pline(c, prev[0], prev[1], nx, ny, 1); prev = [nx, ny]; } }
    var ex = x0 + 64, ey = y0 + 38;
    if (!dead) { var gl = (Math.floor(S.T / 110) & 1); c.fillStyle = '#FFE14A'; ring(c, ex, ey, 8 + gl, 1, 0.6, 0.5); c.fillStyle = 'rgba(255,225,74,0.14)'; disc(c, ex, ey, 16, 1); if (ra > 0 && ra < 700) { c.fillStyle = '#FF3C6E'; ring(c, ex, ey, 10 + ra / 50, 1, 0.6, 0.5); } }
    else { c.fillStyle = '#071418'; c.fillRect(ex - 5, ey - 2, 11, 5); }
    c.restore();
    // foam where he breaks the water
    var fr = rng(Math.floor(S.T / 120)); c.fillStyle = COL.pale; for (var i = 0; i < 18; i++) { var fx = x0 + 70 + (fr() - 0.5) * 90, fy = WSEA - 1 + fr() * 3; c.fillRect(R(fx), R(fy), 2 + R(fr() * 4), 1); }
  }
  function lightning() { var lr = rng(Math.floor(S.T / 900)); if (lr() >= 0.35) return false; var la = S.T % 900; return la < 90 && (Math.floor(la / 30) & 1) === 0; }
  function drawWideBack(c, ox, oy) {   // the wide sea in the storm
    var p = PALS.storm, i, o = bgLayers('storm'), lit = lightning();
    var SK = ['#1A2238', '#262F4C', '#343E60', '#46507A', '#5A6590'], bands = [0, 14, 28, 42, 54, WHZ]; for (i = 0; i < 5; i++) { c.fillStyle = SK[i]; c.fillRect(0, bands[i] + oy - 4, W, bands[i + 1] - bands[i] + 4); if (i) for (var xx = (i & 1); xx < W; xx += 2) c.fillRect(xx, bands[i] + oy - 5, 1, 1); }
    var gx = kingX() + 75 + ox; c.fillStyle = '#6E7AA8'; disc(c, gx, 34 + oy, 52, 0.5); c.fillStyle = '#8890B8'; disc(c, gx, 34 + oy, 34, 0.25);   // a pale storm-glow behind him: he is a black shape against it
    var cx = -((S.T * 0.006) % 512); c.drawImage(o.cloud, R(cx) + ox, oy + 4); c.drawImage(o.cloud, R(cx) + 512 + ox, oy + 4);
    c.drawImage(o.far, ox, WHZ - 40 + oy); c.drawImage(o.far, 512 + ox, WHZ - 40 + oy);
    c.fillStyle = '#1E4A5A'; c.fillRect(0, WHZ + oy, W, H); c.fillStyle = p.sea; c.fillRect(0, WHZ + 8 + oy, W, H); c.fillStyle = '#0A1F2A'; c.fillRect(0, WHZ + 34 + oy, W, H); c.fillStyle = p.seaD; c.fillRect(0, WHZ + 56 + oy, W, H);
    var wr = rng(9); for (i = 0; i < 50; i++) { var y = WHZ + 2 + Math.floor(wr() * (H - WHZ)), sp = 0.4 + (y - WHZ) / 30, x = ((wr() * 700 - S.T * 0.01 * sp) % (W + 40) + W + 40) % (W + 40) - 20; c.fillStyle = (i & 1) ? p.seaL : '#1E4A58'; c.fillRect(R(x) + ox, y + oy, 3 + R(sp * 4), 1); }
    if (lit) { c.fillStyle = '#C8D8FF'; var bx = (S.T * 7) % W; pline(c, bx, 0, bx + 12, WHZ, 1); c.fillStyle = 'rgba(200,216,255,0.12)'; c.fillRect(0, 0, W, WHZ + 20); }
  }
  function drawMyShip(c, ink) {   // your ship, nearest, the deck fight shrunk onto it: a tiny captain who swings
    var ms = myShip(), img = shipSprite(0, S.crownWho === 0); c.drawImage(img, ms.x - 17, ms.y - 28); c.fillStyle = '#8FC8E8'; c.fillRect(ms.x - 15, ms.y + 1, 30, 1);
    var m = S.raid && S.raid.mem[0], sw = m && m.act && S.G <= m.act.end, hx = ms.x + 4, hy = ms.y - 7;
    c.fillStyle = COL.ink; c.fillRect(hx - 2, hy - 8, 5, 9); c.fillStyle = '#FF8A2C'; c.fillRect(hx - 1, hy - 7, 3, 2); c.fillStyle = '#FFD0A0'; c.fillRect(hx - 1, hy - 5, 3, 1); c.fillStyle = TRAIL; c.fillRect(hx - 1, hy - 4, 3, 4);
    if (sw) { c.fillStyle = COL.pale; pline(c, hx + 2, hy - 8, hx + 7, hy - 3, 1); }
  }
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
    });
  }
  function drawCounter(c) {
    var bigb = S.T - S.bumpBig < 140, s = 2, str = String(S.coinTotal), cx = SAFE.x1 - 6, cy = SAFE.y0 + 6, jump = S.T - S.bump < 70 ? -1 : 0;
    c.fillStyle = COL.ink; disc(c, cx, cy, 6, 1); c.fillStyle = COL.goldD; disc(c, cx, cy, 5, 1); c.fillStyle = bigb ? COL.goldL : COL.gold; disc(c, cx - 1, cy - 1, 4, 1); c.fillStyle = COL.goldL; c.fillRect(cx - 2, cy - 3, 2, 1);
    digits(c, str, cx - 10 - str.length * 4 * s + s, cy - 5 + jump, s, bigb ? COL.pale : COL.gold, bigb ? COL.goldL : COL.goldD, false);
    if (bigb) { c.fillStyle = COL.goldL; ring(c, cx, cy, 8 + (S.T - S.bumpBig) / 30, 1, 1, 0.5); }
  }
  /* ============================================================ the server bar (top centre). Farming: everyone's share in his colour. Raid: the King's one health bar with the owner's face and name. */
  var KHEAD = ['..k.k.k...', '.kkkkkkk..', 'kkyykkkkkk', 'kkkkkkkkkk', '.kwkwkwkk.', '..kkkkkk..'];
  function khead(c, x, y, eyeRed) { for (var rr = 0; rr < KHEAD.length; rr++) for (var q = 0; q < 10; q++) { var ch = KHEAD[rr][q]; if (ch === '.') continue; c.fillStyle = ch === 'y' ? (eyeRed ? COL.red : '#FFE14A') : ch === 'w' ? COL.pale : '#4FA08A'; c.fillRect(x + q, y + rr, 1, 1); } }
  function faceIcon(c, who, x, y, n) {   // a face clipped to n x n with a border in the player's colour
    c.fillStyle = COL.ink; c.fillRect(x - 2, y - 2, n + 4, n + 4); c.fillStyle = annCol(who); c.fillRect(x - 1, y - 1, n + 2, n + 2); c.fillStyle = '#1B2350'; c.fillRect(x, y, n, n);
    c.save(); c.beginPath(); c.rect(x, y, n, n); c.clip(); drawBust(c, PL[who].h, x - R((28 - n) / 2), y - R((28 - n) / 2) + 2, 1); c.restore();
  }
  function crownPx(c, x, y, col) { c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1, 9, 6); c.fillStyle = col; c.fillRect(x, y + 1, 7, 3); c.fillRect(x, y, 1, 1); c.fillRect(x + 3, y, 1, 1); c.fillRect(x + 6, y, 1, 1); c.fillStyle = COL.pale; c.fillRect(x + 3, y + 2, 1, 1); }
  function drawServerBar(c) {
    var b = barGeom(), x0 = b.x, y = b.y, w = b.w, r = S.raid, i;
    if (r) {
      var a = S.T - r.T0; if (a < 1300) return; if (r.dieT > 0 && S.T - r.dieT > 1200) return;
      var fill = a < 1900 ? eo((a - 1300) / 600) : 1, hp = r.hp / r.max * fill, hb = S.T - r.hitT < 60;
      c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 2, w + 2, 11); c.fillStyle = '#2A1020'; c.fillRect(x0, y, w, 7);
      c.fillStyle = hb ? COL.pale : COL.red; c.fillRect(x0, y, R(w * hp), 7); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y, R(w * hp), 2); c.fillStyle = COL.redD; c.fillRect(x0, y + 6, R(w * hp), 1);
      if (a >= 300 + KN.annDur - 100 || S.variant !== 3) faceIcon(c, r.who, x0 - 15, y - 2, 11);
      if (r.who === 0 || a >= 300 + KN.annDur) crownPx(c, x0 - 13, y - 8, annCol(r.who));
      if (a < KN.fightAt) return;
      var on = r.chain > 0 && S.G - r.chainG < KN.chainKeep && r.dieT < 0, cx = R(W / 2 - (KN.raidChain * 7) / 2), my = y + 21;   // the chain: five pips under the name
      for (var k = 0; k < KN.raidChain; k++) { var lit = on && k < r.chain, who2 = lit ? r.chainWho[k] : -1; c.fillStyle = COL.ink; c.fillRect(cx + k * 7 - 1, my - 1, 7, 7); c.fillStyle = lit ? PL[who2].col === COL.gold ? COL.gold : PL[who2].col : '#26306A'; c.fillRect(cx + k * 7, my, 5, 5); if (lit) { c.fillStyle = COL.pale; c.fillRect(cx + k * 7, my, 2, 1); } }
      if (on) { var cp = S.T - (r.chainPop || 0), cs = cp < 100 ? 3 : 2; digits(c, 'x' + r.chain, cx + KN.raidChain * 7 + 3, my - (cs - 2) * 2 - 2, cs, COL.pale, COL.cyan, false); }
      return;
    }
    var fr = S.bar / KN.barMax, near = fr >= 0.8 || S.mode === 'horn', hu = S.mode === 'horn' ? eo((S.T - S.hornT) / KN.hornSweep) : 0, pulse = near && (Math.floor(S.T / (S.mode === 'horn' ? 70 : 160)) & 1);
    c.fillStyle = pulse ? '#8CFFE0' : COL.ink; c.fillRect(x0 - 13, y - 2, w + 15, 11);
    c.fillStyle = COL.ink; c.fillRect(x0 - 12, y - 1, w + 13, 9);
    c.fillStyle = '#10223A'; c.fillRect(x0, y, w, 7);
    var acc = 0; PL.forEach(function (p) { var a0 = R(w * acc / KN.barMax); acc += p.contrib; var a1 = R(w * acc / KN.barMax); if (a1 <= a0) return; c.fillStyle = p.col; c.fillRect(x0 + a0, y, a1 - a0, 7); c.fillStyle = 'rgba(20,12,28,0.35)'; c.fillRect(x0 + a0, y + 5, a1 - a0, 2); });
    var fe = x0 + R(w * fr);
    if (hu > 0) { var he = R(fe + (x0 + w - fe) * hu); c.fillStyle = COL.gold; c.fillRect(fe, y, he - fe, 7); c.fillStyle = COL.goldL; c.fillRect(fe, y, he - fe, 2); c.fillStyle = COL.pale; c.fillRect(he - 2, y - 1, 2, 9); }
    if (S.T - S.barHitT < 80) { c.fillStyle = COL.pale; c.fillRect(fe - 1, y - 1, 1, 9); }
    khead(c, x0 - 11, y, near && (Math.floor(S.T / 200) & 1));
    for (i = 1; i < 4; i++) { c.fillStyle = 'rgba(20,12,28,0.5)'; c.fillRect(x0 + R(w * i / 4), y, 1, 7); }   // quarter marks
  }
  /* the switch for the three ways to show the name (top left): 1 SKY, 2 SHIP, 3 FACE */
  var SW = 17;
  function swXY(i) { return { x: SAFE.x0 + IS + 8 + i * (SW + 3), y: SAFE.y1 - SW }; }
  function drawSwitch(c) {
    for (var i = 0; i < 3; i++) { var p = swXY(i), on = S.variant === i + 1;
      c.fillStyle = on ? COL.pale : COL.ink; c.fillRect(p.x - 1, p.y - 1, SW + 2, SW + 2); c.fillStyle = on ? '#2A3A78' : '#151C3A'; c.fillRect(p.x, p.y, SW, SW);
      digits(c, String(i + 1), p.x + SW / 2, p.y + 3, 2, on ? COL.pale : '#7A8AC8', on ? COL.cyanL : '#4A5A98', true); }
  }
  /* the horn (bottom left, under the left thumb) */
  var HORNMAP = ['............', '.........kk.', '........kwk.', '.......kwwk.', '......kwwwk.', '....kkgwwk..', '..kkwwgwk...', '.kwwwwgk....', 'kwwwwwk.....', 'kwwwwk......', 'kwwkk.......', '.kk.........'];
  function hornXY() { return { x: SAFE.x0, y: icY() }; }
  function drawHorn(c) {
    var p = hornXY(), x = p.x, y = p.y, ok = S.mode === 'farm', pr = S.T - (S.press.horn || -9999), da = S.T - (S.deny.horn || -9999), pop = pr < 110 ? 1 : 0;
    if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;
    c.fillStyle = COL.ink; c.fillRect(x - 2, y - 2 + pop, IS + 4, IS + 4);
    var RB = ['#FF3C6E', '#FFB428', '#FFF04A', '#50D76E', '#3C96FF', '#AF5AFF'], per = 4 * (IS + 2), off = Math.floor(S.T / 90);   // rainbow rim = Robux (the one shimmer on screen)
    for (var k = 0; k < per; k++) { var s2 = k, px2, py2; if (s2 < IS + 2) { px2 = x - 1 + s2; py2 = y - 1; } else if (s2 < 2 * (IS + 2)) { px2 = x + IS; py2 = y - 1 + s2 - (IS + 2); } else if (s2 < 3 * (IS + 2)) { px2 = x + IS - (s2 - 2 * (IS + 2)); py2 = y + IS; } else { px2 = x - 1; py2 = y + IS - (s2 - 3 * (IS + 2)); }
      c.fillStyle = ok ? RB[Math.floor((k + off) / 6) % 6] : '#3A4680'; c.fillRect(px2, py2 + pop, 1, 1); }
    c.fillStyle = ok ? '#3A1E3A' : '#151C3A'; c.fillRect(x, y + pop, IS, IS);
    iconMap(c, HORNMAP, x + 1, y + 1 + pop, 2, { k: COL.ink, w: ok ? COL.paper : '#7A7A8A', g: ok ? COL.gold : '#6A6A7A' });
    if (S.mode === 'horn') { var ha = S.T - S.hornT; c.fillStyle = COL.gold; ring(c, x + IS / 2, y + IS / 2, 14 + ha / 20, 2, 1, ha > 400 ? 0.5 : 1); }
  }
  /* the NAME: three ways (art parts here; the words are drawn after the blit) */
  function bigShipXY(a) { var r = S.raid, sp = shipPos(r.who), tx = R(W * 0.6), ty = WSEA + 6, u = a < 400 ? eo(a / 400) : a > KN.annDur - 400 ? 1 - eo((a - KN.annDur + 400) / 400) : 1, sc = u < 0.33 ? 1 : u < 0.66 ? 2 : 3; return { x: R(lerp(sp.x, tx, u)), y: R(lerp(sp.y, ty, u)), sc: sc, u: u }; }
  function faceXY(a) { var b = barGeom(), out = a > KN.annDur - 400 ? eo((a - KN.annDur + 400) / 400) : 0, sc = out < 0.33 ? 3 : out < 0.66 ? 2 : 1; return { x: R(lerp(W * 0.42, b.x - 9, out)), y: R(lerp(50, b.y + 3, out)), sc: sc, out: out }; }
  function bannerW(a) { var inn = a < 350 ? eo(a / 350) : 1, out = a > KN.annDur - 300 ? eo((a - KN.annDur + 300) / 300) : 0; return R(Math.min(100, W - myShip().x - 8) * inn * (1 - out)); }
  function drawAnnounce(c) {
    var a = annAge(); if (a < 0) return; var r = S.raid, who = r.who, col = annCol(who), v = S.variant, i;
    if (v === 1) { var out = a > KN.annDur - 400 ? eo((a - KN.annDur + 400) / 400) : 0, slide = a < 200 ? R((1 - eo(a / 200)) * -W) : 0, hh = R(26 * (1 - out));
      if (hh > 1) { c.fillStyle = COL.ink; c.fillRect(slide, 44 - hh / 2 - 2, W, hh + 4); c.fillStyle = col; c.fillRect(slide, 44 - hh / 2 - 1, W, 1); c.fillRect(slide, 44 + hh / 2, W, 1);
        c.fillStyle = 'rgba(255,255,255,0.08)'; for (i = 0; i < 6; i++) c.fillRect(R(slide + ((i * 61 + a * 0.4) % (W + 40)) - 20), 44 - hh / 2 + 3 + (i * 5) % Math.max(1, hh - 6), 24, 1); } }
    if (v === 2) {
      if (who === 0) {   // your own mast flies a banner
        var bw = bannerW(a), ms = myShip(), mx = ms.x, top = ms.y - 58;
        if (bw > 2) { for (var xx = 0; xx < bw; xx++) { var wv = R(Math.sin(S.T / 140 - xx / 9) * 2 * (xx / 118)); c.fillStyle = COL.ink; c.fillRect(mx + xx, top + wv - 1, 1, 24); c.fillStyle = COL.gold; c.fillRect(mx + xx, top + wv, 1, 22); c.fillStyle = '#3A2A10'; c.fillRect(mx + xx, top + wv + 2, 1, 18); }
          c.fillStyle = COL.ink; c.fillRect(mx - 2, top - 2, 3, 28); }
      }
    }
    if (v === 3) { var f = faceXY(a), rad = 15 * f.sc + 2, bs = 28 * f.sc;
      if (f.sc === 3) { var rays = rng(3); c.fillStyle = col; for (i = 0; i < 14; i++) { var an = i / 14 * 6.283 + S.T / 2000, L1 = rad + 4 + rays() * 10; pline(c, f.x + Math.cos(an) * (rad + 3), f.y + Math.sin(an) * (rad + 3), f.x + Math.cos(an) * L1, f.y + Math.sin(an) * L1, 1, 0.5); } }
      c.fillStyle = COL.ink; disc(c, f.x, f.y, rad + 2, 1); c.fillStyle = col; disc(c, f.x, f.y, rad + 1, 1); c.fillStyle = '#1B2350'; disc(c, f.x, f.y, rad - 1, 1);
      var bust = bustCanvas(PL[who].h, f.sc); c.save(); var pth = new Path2D(); for (var dy = -(rad - 1); dy <= rad - 1; dy++) { var hw = Math.floor(Math.sqrt((rad - 1) * (rad - 1) - dy * dy + (rad - 1) * 0.8)); pth.rect(f.x - hw, f.y + dy, 2 * hw + 1, 1); } c.clip(pth); c.drawImage(bust, R(f.x - bs / 2), R(f.y - bs / 2 + 2 * f.sc)); c.restore();
      if (f.sc === 3) { c.fillStyle = COL.ink; c.fillRect(R(W * 0.42 - 64), 96, 128, 18); c.fillStyle = col; c.fillRect(R(W * 0.42 - 63), 97, 126, 1); c.fillRect(R(W * 0.42 - 63), 112, 126, 1); }
    }
  }
  function drawBigShip(c) {   // concept 2, another player's King: his ship sails up big, in front of the King, behind your rail
    var a = annAge(); if (a < 0 || S.variant !== 2 || S.raid.who === 0) return; var who = S.raid.who, col = annCol(who), q = bigShipXY(a), img = shipSprite(who, false), sw = 34 * q.sc, sh = 30 * q.sc;
    c.fillStyle = '#8FC8E8'; c.fillRect(q.x - 15 * q.sc, q.y + q.sc, 30 * q.sc, q.sc);
    c.drawImage(img, 0, 0, 34, 30, q.x - sw / 2, q.y - sh, sw, sh);
    if (q.sc === 3) { var pw = 124; c.fillStyle = COL.ink; c.fillRect(R(q.x - pw / 2), q.y - 70, pw, 18); c.fillStyle = col; c.fillRect(R(q.x - pw / 2) + 1, q.y - 69, pw - 2, 1); c.fillRect(R(q.x - pw / 2) + 1, q.y - 54, pw - 2, 1); }
  }
  function announceWords() {
    var a = annAge(); if (a < 0) return; var r = S.raid, who = r.who, N = annName(who), col = annCol(who), v = S.variant, b = barGeom();
    if (v === 1) { var out = a > KN.annDur - 400 ? eo((a - KN.annDur + 400) / 400) : 0, slide = a < 200 ? R((1 - eo(a / 200)) * -W) : 0; textOn(N, W / 2 + slide, lerp(44, b.y + 14, out), lerp(a > 200 && a < 320 ? 24 : 21, 10, out), col); return; }
    if (v === 2) { if (who === 0) { var bw = bannerW(a); if (bw > 85) { var ms = myShip(); textOn(N, ms.x + 2 + bw / 2, ms.y - 47, 13, COL.gold); } } else { var q = bigShipXY(a); if (q.sc === 3) textOn(N, q.x, q.y - 61, 13, col); } return; }
    if (v === 3) { var f = faceXY(a); if (f.sc === 3) textOn(N, W * 0.42, 105, 13, col); }
  }
  function raidWords() {   // the bar's label: whose King this is
    var r = S.raid; if (!r || r.dieT > 0 && S.T - r.dieT > 1200) return; var a = S.T - r.T0; if (a < 300 + KN.annDur) return;
    var b = barGeom(); textOn(annName(r.who), W / 2, b.y + 14, 10, annCol(r.who));
  }
  function tagWords() {   // the names over the ships (at most two at once)
    S.tags.forEach(function (t) { var a = S.T - t.T0; if (a > t.dur) return; if (a > t.dur - 200 && (Math.floor(a / 50) & 1)) return; var sp = shipPos(t.who); textOn(PL[t.who].name, clamp(sp.x, SAFE.x0 + 22, SAFE.x1 - 22), sp.y - 35 - (a < 120 ? R((1 - a / 120) * 4) : 0), 10, PL[t.who].col); });
  }
  var BUSTC = {};
  function bustCanvas(h, k) { var key = h.id + '|' + k; if (!BUSTC[key]) { var b = mk(28 * k, 28 * k); P.draw(b.getContext('2d'), h, 0, 0, { size: 'bust', k: k }); BUSTC[key] = b; } return BUSTC[key]; }
  function drawBust(c, h, x, y, k) { c.drawImage(bustCanvas(h, k), R(x), R(y)); }
  function drawMastFlag(c, ox) {   // the crown flag on your mast after YOUR Sea King
    if (S.crownWho !== 0) return; var mx = R(SAFE.x0 + 4 + 39 - ox * 0.2), top = 2;
    for (var xx = 0; xx < 18; xx++) { var wv = R(Math.sin(S.T / 160 - xx / 6) * 1.5 * (xx / 18)); c.fillStyle = COL.ink; c.fillRect(mx + xx, top + wv - 1, 1, 13); c.fillStyle = COL.gold; c.fillRect(mx + xx, top + wv, 1, 11); }
    crownPx(c, mx + 5, top + 3, COL.ink); c.fillStyle = COL.gold; c.fillRect(mx + 8, top + 5, 1, 1);
  }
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
    if (!(S.mode === 'farm' || S.mode === 'horn')) return;
    S.queue.forEach(function (q, i) {
      var cl = clamp((S.T - q.climb) / 260, 0, 1), y = RAILY + R((1 - eo(cl)) * 30), lk = q.vari ? VLOOK[q.vari] : null, h = foeH(q.id), mode = lk ? lk.mode : '';
      if (ink) mode = 'fill:' + COL.ink;
      if (lk && !ink) varAura({ enter: i * 77 }, q.x, y, S.G);
      fig(X, h, { anim: cl < 1 ? 'jump' : 'crouch', tick: Math.floor(S.T / 200) & 1, x: R(q.x), y: y, flip: true, mode: mode, outline: lk && !ink ? lk.out[(Math.floor(S.T / 120) & 1)] : null, sx: lk && lk.scale ? lk.scale : 1, sy: lk && lk.scale ? lk.scale : 1 });
    });
  }
  var DV = null;
  function composeWide(z, ox, oy, black, inv, g) {   // the deck frame just drawn shrinks into your ship; around it, the wide sea
    if (!DV || DV.width !== W) DV = mk(W, H); var dv = DV.getContext('2d'); dv.clearRect(0, 0, W, H); dv.drawImage(wc, 0, 0);
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); } else drawWideBack(X, ox, oy);
    X.setTransform(1, 0, 0, 1, ox, oy);
    drawKing(X, black);
    if (!black) { for (var i = 1; i < PL.length; i++) if (shipPos(i).y < 102) drawShip1(X, i); drawBigShip(X); for (i = 1; i < PL.length; i++) if (shipPos(i).y >= 102) drawShip1(X, i); drawMyShip(X); }
    S.fx.forEach(function (f) { if (f.w) drawFx(X, f, g); });
    S.nums.forEach(function (n) { if (n.w) drawNum(n, g); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    var ms = myShip(), tw = 26, th = R(26 * H / W), tx = ms.x - 13, ty = ms.y - 6 - th, al = z < 0.7 ? 1 : 1 - (z - 0.7) / 0.3;
    if (al > 0.02) { var rx = R(lerp(0, tx, z)), ry = R(lerp(0, ty, z)), rw = R(lerp(W, tw, z)), rh = R(lerp(H, th, z)); X.globalAlpha = al; X.fillStyle = COL.ink; X.fillRect(rx - 1, ry - 1, rw + 2, rh + 2); X.drawImage(DV, 0, 0, W, H, rx, ry, rw, rh); X.globalAlpha = 1; }
  }
  function raidPose(m, g) {   // you, on your own deck, against the King
    var r = S.raid;
    if (r.dieT > 0) { var da = S.T - r.dieT; return { anim: da > 300 ? 'victory' : 'idle', tick: Math.min(10, Math.floor(Math.max(0, da - 300) / 80)), x: m.x, y: m.y, trail: TRAIL }; }
    var ac = m.act;
    if (ac && g <= ac.end && g >= ac.b) {
      var aa = g - ac.b;
      if (ac.kind === 'all' && false) { var u2 = clamp(aa / 260, 0, 1), kp = kingPt(7); if (aa < 260) return { anim: aa < 140 ? 'jump' : 'downslash', tick: aa < 140 ? 0 : Math.min(2, Math.floor((aa - 140) / 40)), x: R(lerp(m.x, kp.x - 30, eo(u2))), y: R(lerp(m.y, kp.y + 34, eo(u2)) - Math.sin(Math.PI * u2) * 20), trail: TRAIL, ghosts: 1 };
        var b2 = clamp((aa - 260) / 260, 0, 1); return { anim: 'fall', tick: 0, x: R(lerp(kp.x - 30, m.x, eo(b2))), y: R(lerp(kp.y + 34, m.y, eo(b2)) - Math.sin(Math.PI * b2) * 12), trail: TRAIL }; }
      var p = swing(g, ac.b, { x: m.x, y: m.y, ant: 30, str: 30, lunge: ac.kind === 'tap' ? 9 : 5, trail: TRAIL }); if (ac.kind === 'tap' && aa < 120) p.outline = (Math.floor(aa / 40) & 1) ? COL.pale : COL.gold; return p;
    }
    return idle(g, m.x, m.y);
  }
  function crewCutin(age) {   // CREW STRIKE: the eight faces of the server in panels, one after another
    var r = S.raid; if (!r) return; var n = r.mem.length, pw = R((SAFE.x1 - SAFE.x0) / n), y0 = 38, h = 52;
    L.fillStyle = 'rgba(6,4,14,0.55)'; L.fillRect(0, 0, W, H);
    r.mem.forEach(function (m, i) { var st = i * 60, a = age - st; if (a < 0) return; var off = a < 120 ? R((1 - eo(a / 120)) * (i & 1 ? 60 : -60)) : 0, out = age > 950 ? R(ei((age - 950) / 150) * 200) : 0, x = SAFE.x0 + i * pw, y = y0 + off - out;
      L.fillStyle = COL.ink; L.fillRect(x, y - 2, pw, h + 4); L.fillStyle = m.trail; L.fillRect(x + 1, y, pw - 2, h); L.fillStyle = 'rgba(20,12,28,0.45)'; for (var k = 0; k < h; k += 4) L.fillRect(x + 1, y + k, pw - 2, 2);
      L.save(); L.beginPath(); L.rect(x + 1, y, pw - 2, h); L.clip(); drawBust(L, m.h, R(x + pw / 2 - 28), y + 2, 2); L.restore();
      if (m.i === r.who) crownPx(L, R(x + pw / 2 - 3), y + 3, COL.pale);
      if (a < 60) { L.fillStyle = COL.pale; L.fillRect(x + 1, y, pw - 2, h); } });
  }

  /* ============================================================ the renderer */
  function render() {
    var g = S.G, t = S.T;
    S.texts = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy' || s.dir === 'y') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    if (S.reduceShake) { ox = clamp(ox, -1, 1); oy = clamp(oy, -1, 1); }
    var inv = null; S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) inv = fl; });
    var black = inv && inv.kind === 'invert';
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); }
    else drawBack(X, ox, oy, g);
    X.setTransform(1, 0, 0, 1, ox, oy);
    if (!black && !S.raid) { drawSeaShadow(X); drawShips(X); drawFlares(X); }
    if (!black) { X.drawImage(deck(), 0, HZ + 24); X.drawImage(mast(), R(SAFE.x0 + 4 - ox * 0.2), 0); drawMastFlag(X, ox); var ly = 66, lx = R(SAFE.x0 + 4 + 35 + 6 - ox * 0.2), fl = (Math.floor(t / 90) % 5); X.fillStyle = COL.ink; X.fillRect(lx - 3, ly - 1, 7, 9); X.fillStyle = fl === 2 ? COL.goldL : COL.fire; X.fillRect(lx - 2, ly, 5, 7); X.fillStyle = COL.pale; X.fillRect(lx, ly + 2 + (fl & 1), 1, 3); X.fillStyle = 'rgba(255,176,60,0.10)'; disc(X, lx, ly + 3, 12 + (fl & 1), 1); }
    if (S.act && S.act.dim && !black && S.mode === 'farm') { var dm = S.act.dim(g); if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); } }
    drawQueue(black);
    S.foes.forEach(function (f) { drawFoe(f, g, t, black); });
    if (S.mode === 'raid' && S.raid) {
      var me = S.raid.mem[0], p = raidPose(me, g);
      if (p.ghosts && !black) ghosts(function (gg) { return raidPose(me, gg); }, hero, g, '#FFD23C');
      drawPose(hero, p, black);
    } else {
      var hp = S.act ? S.act.hero(g) : idle(g);
      if (hp.ghosts && !black) ghosts(S.act.hero, hero, g, '#5FD4FF');
      drawPose(hero, hp, black); if (hp.smear && !black) smearLines(hp);
    }
    S.fx.forEach(function (f) { if (f.w) return; if (black) { if (f.type !== 'line' && f.type !== 'star' && f.type !== 'bolt') return; var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = keep; f.deep = kd; } else drawFx(X, f, g); });
    if (!black && inv && inv.kind === 'screen' && inv.col) { X.fillStyle = inv.col; for (var y2 = 0; y2 < H; y2 += 2) for (var x2 = (y2 & 2); x2 < W; x2 += 4) X.fillRect(x2 - ox, y2 - oy, 1, 1); }
    S.nums.forEach(function (n) { if (!n.w) drawNum(n, g); });
    drawRailFront(X, ox);
    X.setTransform(1, 0, 0, 1, 0, 0);
    var z = zoomZ(); if (z > 0) composeWide(z, ox, oy, black, inv, g);
    S.coins.forEach(function (cn) { var q = coinAt(cn, g); if (q) { var sp = (Math.floor((g + cn.g0) / 80) & 3), sz = cn.big ? 5 : 4; X.fillStyle = COL.ink; X.fillRect(R(q.x) - 2, R(q.y) - 2, sz, sz); X.fillStyle = COL.goldD; X.fillRect(R(q.x) - 1, R(q.y) - 1, sz - 2, sz - 2); X.fillStyle = cn.big ? COL.goldL : COL.gold; X.fillRect(R(q.x) - 1, R(q.y) - 1, sp === 1 ? 1 : sz - 2, sz - 3); } });
    drawPayFly(X);
    S.pips.forEach(function (pp) { var q = pipPos(pp), col = PL[pp.who].col; for (var k = 4; k >= 1; k--) { var q2 = pipPos({ T0: pp.T0 + k * 30, x0: pp.x0, y0: pp.y0, dur: pp.dur, who: pp.who }); X.fillStyle = col; dpx(X, q2.x, q2.y, k > 2 ? 0.5 : 1, k > 2 ? 1 : 2); }
      X.fillStyle = COL.ink; X.fillRect(R(q.x) - 2, R(q.y) - 2, 5, 5); X.fillStyle = col; X.fillRect(R(q.x) - 1, R(q.y) - 1, 3, 3); X.fillStyle = COL.pale; X.fillRect(R(q.x), R(q.y), 1, 1); });
    // HUD layer (no shake)
    L.clearRect(0, 0, W, H); L.drawImage(wc, 0, 0);
    var ccut = S.freeze && S.freeze.kind === 'crewcut' ? S.freeze.d - S.freeze.left : null;
    drawAnnounce(L);
    if (ccut !== null) crewCutin(ccut);
    drawServerBar(L); drawSwitch(L); drawCounter(L); drawIcons(L); drawHorn(L);
    D.setTransform(1, 0, 0, 1, 0, 0); D.fillStyle = '#05070F'; D.fillRect(0, 0, disp.width, disp.height);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W, H, OFFX, 0, W * KD, H * KD);
    // words
    if (ccut === null) { tagWords(); raidWords(); announceWords(); }
    if (ccut !== null && ccut > 80) textOn('CREW STRIKE', W / 2, 30, ccut < 160 ? 22 : 19, COL.pale);
    if (S.shout && t - S.shout.T0 < 850 && ccut === null && !S.raid) shoutOn(S.shout, t - S.shout.T0);
    S.wordsNow = countWords(); if (S.wordsNow > (S.wordsMax || 0)) { S.wordsMax = S.wordsNow; S.wordsMaxList = S.texts.slice(); }
  }
  function textOn(s, x, y, size, col, align) {   // x, y, size in art px; drawn sharp on the display canvas in the pixel font
    var k = KD, fs = R(size * k); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle';
    var X0 = OFFX + x * k, Y0 = y * k, o = Math.max(2, R(fs / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0); S.texts.push(s); noteText(size * 0.62);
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

  /* ============================================================ loop, input, API */
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now; S.fpsN = (S.fpsN || 0) + 1;
    if (!S.paused) { var rem = dt * S.speed; while (rem > 0) { var d = Math.min(20, rem); tick(d); rem -= d; } }
    render(); requestAnimationFrame(frame);
  }
  /* every control answers a tap */
  function target(x, y) {
    for (var i = 0; i < 4; i++) if (x >= icX(i) - 2 && x <= icX(i) + IS + 2 && y >= icY() - 2 && y <= icY() + IS + 2) return KN.order[i];
    var h = hornXY(); if (x >= h.x - 3 && x <= h.x + IS + 3 && y >= h.y - 3 && y <= h.y + IS + 3) return 'horn';
    for (var k = 0; k < 3; k++) { var p = swXY(k); if (x >= p.x - 1 && x <= p.x + SW + 1 && y >= p.y - 1 && y <= p.y + SW + 1) return 'v' + (k + 1); }
    if (S.mode === 'raid' && S.raid && y > SAFE.y0 + 34) return 'raid';
    return null;
  }
  function tap(tg) {
    var res = 'none';
    if (!tg) return null;
    if (KN.order.indexOf(tg) >= 0) {
      if (S.mode === 'raid') { res = tapRaid(); S.press[tg] = S.T; }
      else if (S.mode === 'farm' && ready(tg)) { S.queued = tg; S.press[tg] = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; }
      else { S.deny[tg] = S.T; res = 'deny'; }
    } else if (tg === 'horn') { res = tapHorn(); if (res === 'deny') S.deny.horn = S.T; else S.press.horn = S.T; }
    else if (tg[0] === 'v') { S.variant = +tg[1]; res = 'set'; snd('ui_tap', 0.5); }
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
    var GEAR = [{ hat: 'tricorn', coat: 'privateer', weapon: 'longblade', boots: 'waders' }, { hat: 'bandana', coat: 'vest', weapon: 'twin', trinket: 'parrot' }, { hat: 'kepi', coat: 'peacoat', weapon: 'trident', boots: 'hobnails' }, { hat: 'cloud', coat: 'tide', weapon: 'sunfang', aura: 'stormlash' }, { hat: 'straw', coat: 'cuirass', weapon: 'heavy', boots: 'sandals' }, { hat: 'bandana', coat: 'peacoat', weapon: 'longblade' }, { hat: 'tricorn', coat: 'vest', weapon: 'twin', boots: 'waders' }];
    for (var i = 0; i < 7; i++) { var rl = window.RIG.randomLook(1001 + i * 17); CREW.push(P.avatar(rl, GEAR[i])); CREW[i].id = 'crew' + i; }
    var ms = /[?&]seed=(\d+)/.exec(location.search); if (ms) KN.seed = +ms[1];
    initPlayers();
    var mv = /[?&]v=(\d)/.exec(location.search); if (mv) S.variant = clamp(+mv[1], 1, 3);
    disp = document.getElementById('toy'); D = disp.getContext('2d');
    wc = mk(W, H); X = wc.getContext('2d'); lo = mk(W, H); L = lo.getContext('2d');
    layout(); window.addEventListener('resize', layout);
    KN.order.forEach(function (n) { S.cdEnd[n] = KN.cd0[n]; });
    disp.addEventListener('pointerdown', onDown); disp.addEventListener('mousemove', onMove);
    fillQueue(); var f0 = spawnFoe(-KN.leap); f0.enter = -KN.leap - 10;   // opens already fighting
    var first = jobs(hero, ['idle', 'attack', 'cast'], false, TRAIL).concat(FOEIDS.reduce(function (o, id) { return o.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch'], true)); }, []));
    warm(first, function () {
      TOY.ready = true; requestAnimationFrame(frame);
      var later = jobs(hero, ['walkin', 'victory', 'palm', 'jump', 'fall', 'downslash'], false, TRAIL).concat(jobs(hero, ['palm'], false, COL.orange));
      warm(later, function () { [0, 0.18, 0.42].forEach(function (j) { buildKing(j, false); buildKing(j, true); }); PL.forEach(function (p) { bustCanvas(p.h, 1); bustCanvas(p.h, 2); bustCanvas(p.h, 3); }); S.warmDone = true; });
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
      return { mode: S.mode, T: Math.round(S.T), G: Math.round(S.G), kills: S.kills, coins: S.coinTotal, bar: S.bar, barMax: KN.barMax, shares: PL.map(function (p) { return p.contrib; }), raids: S.raids, crownWho: S.crownWho, variant: S.variant,
        raid: S.raid ? { who: S.raid.who, how: S.raid.how, hp: S.raid.hp, chain: S.raid.chain, cuts: S.raid.cuts, fight: S.raid.fight, dead: S.raid.dieT > 0, chest: S.raid.chestOpen > 0, taps: S.raid.taps } : null,
        words: S.wordsNow, wordsMax: S.wordsMax || 0, wordsMaxList: S.wordsMaxList || [], minText: +S.minText.toFixed(1), W: W, KD: +KD.toFixed(3), log: S.log.slice(), ready: KN.order.map(ready), frames: S.fpsN || 0, warm: !!S.warmDone };
    },
    words: function () { return S.texts.slice(); },
    minText: function () { return S.minText; },
    resetMinText: function () { S.minText = 999; },
    targets: function () {
      var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width), o = {}, X0 = r.left + OFFX / (disp.width / r.width);
      function at(x, y) { return [X0 + x * k, r.top + y * k]; }
      KN.order.forEach(function (n, i) { o[n] = at(icX(i) + IS / 2, icY() + IS / 2); });
      var h = hornXY(); o.horn = at(h.x + IS / 2, h.y + IS / 2);
      for (var i = 0; i < 3; i++) { var p = swXY(i); o['v' + (i + 1)] = at(p.x + SW / 2, p.y + SW / 2); }
      if (S.raid) { var kp = kingPt(5); o.raid = S.raid.dieT > 0 ? at(treasureXY().x, treasureXY().y) : at(kp.x, Math.max(SAFE.y0 + 44, kp.y + 20)); }
      o.tapSize = { icon: +(IS * k).toFixed(1), horn: +(IS * k).toFixed(1), sw: +(SW * k).toFixed(1) };
      return o;
    },
    errors: function () { return P ? P.errors.slice() : []; },
    test: {
      jump: function (ms) { advance(ms); return Math.round(S.T); },
      raid: function (who) { if (S.mode === 'farm') startRaid(who || 0, 'test'); return true; },
      fill: function (fr, who) { var n = Math.round(KN.barMax * fr) - S.bar; if (n > 0) { S.bar += n; PL[who === undefined ? 3 : who].contrib += n; } return S.bar; },
      variant: function (v) { S.variant = v; },
      mute: function (on) { S.muteSnd = on; }
    }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
