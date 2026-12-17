/* THE CUTAWAY SHIP (brief 038, staging idea 1 of brainstorm 24, toy-maker, 2026-12-14)
   The ship is drawn as a cross-section like a doll's house. The fight is on the top deck (copied from ../../cast/deck/toy.js: boarders leap from
   the enemy ship grappled at our bow, skills, the colour-climb drop, the 0:40 roll, the 0:60 boss). Below the cut hull the crew LIVE: the galley,
   the hammocks, the brig (beaten bosses go there), the gun room, the store and THE HOLD, where every coin of the fight falls down the hatch
   and piles up, and every drop lands on the pile. Three zoom levels with a camera that glides while the fight runs: DECK (the fight close-up),
   SHIP (the whole cutaway), SEA (the wide view: the boss ship on the horizon, the Sea King's shadow under the keel). At 1:18 the Sea King
   rises beside the bow and the camera pulls out to SEA by itself; three crew climb out of the hatch to help.
   One WORLD canvas (WW x WH art px) holds everything; the fight is drawn in its own frame (W x 144, the deck toy's phone layout) placed at
   (DX, DY) in the world. The camera shows a rect of the world, scaled to the screen; the HUD is a separate HW x 144 layer (HW follows the screen).
   window.TOY = { ready, state(), pause(on), speed(x), advance(ms), view(name), words(), targets(), minText(), test: {...} } */
(function () {
  'use strict';
  var H = 144, W = 312, GY = 112, HZ = 72, RAILY = 96, HX = 94, FX = 152, BX = 182;
  var SAFE = { x0: 21, y0: 15, x1: 291, y1: 129 };
  /* the world and the ship (art px). The fight frame's (0,0) sits at (DX, DY): its deck floor GY is the world's DECKY. */
  var WW = 800, WH = 360, DX = 300, DY = 58, DECKY = DY + GY, HZW = 132, WL = 212, T1 = DECKY + 6, F1 = 226, T2 = 230, F2 = 274, KEEL = 288;
  var HW = 312, HS = { x0: 21, y0: 15, x1: 291, y1: 129 }, FW = 312, FS = SAFE;   // HUD width and safe area (follow the screen); the fight's own (fixed)
  var HATCH = 30;            // fight x of the hatch: coins and drops fall through it, down the shaft, into the hold
  var CAM = { x: 0, y: 0, w: 312, h: 144 }, VIEW = 'ship', VIEWS = ['deck', 'ship', 'sea'], camFrom = null, camT0 = -9999, userView = 'ship', DIGK = 1;
  var P, hero, FOES = {}, SPR = {}, BOSSH = null, CREW = [];
  var disp, D, wc, X, lo, L, KD = 1, OFFX = 0, DPR = 1;
  var TRAIL = '#5FD4FF';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', violetD: '#5A2A9A', paper: '#EFE4C8' };

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    hp: 2, period: 290, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.7, ss: 0.55, sh: 0.8, lightsBetween: 2,   // seatoy variant B: 1.6 kills a second
    leap: 170,                                   // ms from the rail to the deck
    order: ['style', 'weapon', 'fruit', 'ult'],  // the four icons, left to right
    cd: { style: 6500, weapon: 8000, fruit: 5000, ult: 16000 }, cd0: { style: 4200, weapon: 7000, fruit: 1500, ult: 10500 },
    coins: [3, 6],                               // coins per plain kill (min, max)
    rareFirst: 4000, rareGap: [8000, 12000],     // a drop with a column: first at 4 s, then every 8 to 12 s
    bag: [2, 1, 3, 1, 2, 4, 3, 1, 2, 3, 1, 2],   // rarity of the column drops in order (1 uncommon .. 4 legendary); the bag repeats
    finBag: [0, 0, 'shiny', 0, 0, 'golden', 0, 'giant', 0, 0, 'shiny', 0],
    mythAt: 30000,                               // the one very rare drop: the first column drop after this time is mythical and stops the screen
    variantEvery: 14, variantFirst: 6, variantEarly: 5000, autoGrace: 1200,   // a ready skill waits this long for a tap before it fires by itself
              // one boarder in ten is a violet variant (always a column drop)
    rollAt: 40000, bossKills: 86, bossAt: 58000, bossHp: 11000, ultSave: 1500, raidAt: 78000, raidHp: 34000, raidNext: 1800000,
    raidTapEvery: [480, 760], raidChain: 5, chainKeep: 1700, raidSwing: [620, 980], allHit: 2600,
    vol: 0.3,                                    // sounds: existing files only, never louder than this
    startView: 'ship', camMs: 700,               // the first view; how long the camera glides between views
    holdMax: 40, eshipOut: 340, eshipMs: 1300,   // the coin pile's tallest (art px); how far and how fast an enemy ship sails off / in
    raidCrew: 3                                  // crew who climb out of the hatch to help against the Sea King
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
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level <= 0.15) return (x & 3) === 0 && (y & 1) === 0; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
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
  function noteText(artH) { var u = artH * DIGK; if (u < S.minText) S.minText = u; }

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
    deny: {}, press: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: null, pop: {}, fruit: 'ember',
    string: 0, spawnN: 0, bagI: 0, nextRareT: 0, mythDone: false, pendingEv: null,
    book: { r: {}, f: {}, v: {} }, bookBump: -9999, bookFly: [], bookOpen: -9999,
    rolled: false, roll: null, vsT: 0, boss: null, bossT0: 0, bossDealt: 0, bossWon: false, bossWinT: 0, finisher: false, finisherFired: false,
    raid: null, raidFired: false, raidAt: 0, palMix: null, pal: 'dusk',
    shout: null, big: null, log: [], texts: [], killTimes: [], minText: 999, slowUntil: -1, inkFrom: -1, inkTo: -1, frames: 0,
    ships: [], hold: [], brig: ['fencer'], brigT: -9999, cheerT: -9999, gunT: 0, holdGlow: null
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
  function actSkill(name, f) {
    S.cdEnd[name] = S.G + KN.cd[name] * (S.mode === 'boss' ? 0.6 : 1); S.pop[name] = S.T; S.lightsSince = 0; note('skill', name === 'fruit' ? S.fruit : name);
    if (name === 'fruit') return S.fruit === 'storm' ? skStorm(f) : skFruit(f);
    if (name === 'style') return skStyle(f);
    if (name === 'weapon') return skSword(f);
    return skUlt(f, S.mode !== 'boss');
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
  function railX(i) { return W - SAFE.x0 - 62 + i * 36; }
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
      if (!S.mythDone && S.T >= KN.mythAt && due) { tier = 5; S.mythDone = true; }
      else if (due) { var bi = S.bagI++ % KN.bag.length; tier = KN.bag[bi]; fin = KN.finBag[bi]; }
    }
    if (tier) { makeDrop(at.x, at.y, tier, fin); S.nextRareT = S.T + lerp(KN.rareGap[0], KN.rareGap[1], RNG()); }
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
    var d = { T0: S.T, x0: x, y0: y, hx: hx, hy: hy, tier: tier, fin: fin, RISE: RISE, STEP: STEP, tTop: tTop, tOpen: tOpen, tLuck: tLuck, tFly: tFly, tEnd: tFly + 520 + CFALL, k: -1, opened: false, lit: false, flown: false, target: o.target || null, item: o.item || tier, id: S.dropN = (S.dropN || 0) + 1 };
    S.drops.push(d); note('drop', tier + (fin ? ':' + fin : ''));
    if (tier === 4 && !o.noSlow) S.slowUntil = S.T + tOpen + 250, S.slowFrom = S.T + tTop - 100;
    if (tier === 5) { S.inkFrom = S.T + tTop - 60; S.inkTo = S.T + tOpen + 160; }
    snd('pop', 0.6, 1.2);
    return d;
  }
  function dropAge(d) { return S.T - d.T0; }
  function dropLogic(d) {
    var a = dropAge(d), k = a < d.RISE ? -1 : Math.min(d.tier, Math.floor((a - d.RISE) / d.STEP) + 1);
    if (a >= d.RISE && d.k < 0) d.k = 0;
    if (k > d.k && k >= 1) { d.k = k; var top = k === d.tier; snd('ding', 0.4 + k * 0.08, 0.9 + k * 0.12); if (k >= 3) shake(top ? k : 1, 120 + (top ? 120 : 0), 'y'); if (top) { flash(RAR[k].c, 50, 'screen'); if (d.tier >= 4) snd(d.tier === 5 ? 'heartbeat' : 'luck_on', 0.7); } }
    if (!d.opened && a >= d.tOpen) { d.opened = true; d.openT = S.T; if (d.tier >= 3) S.cheerT = S.T; snd(RAR[d.tier].snd, 0.8); if (d.tier >= 4) snd('fanfare', 0.5); shake(2 + d.tier, 200 + d.tier * 60, 'xy'); flash(RAR[d.tier].l, 50 + d.tier * 20, d.tier >= 5 ? 'invert' : 'screen');
      var val = [0, 2, 3, 5, 10, 25][d.tier]; coinBurst(d.hx, d.hy, [0, 5, 8, 12, 18, 30][d.tier], val, 200, 160);
      if (d.target) { coinBurst(d.hx, d.hy, 4, 2, 120, 120); } }
    if (d.fin && !d.lit && a >= d.tLuck + 400) { d.lit = true; d.litT = S.T; var F = FIN[d.fin]; snd('luck_on', 0.8, d.fin === 'shiny' ? 1.26 : d.fin === 'golden' ? 1.12 : 1); snd('hit', 0.6, 0.8); shake(5, 300, 'xy'); flash(F.c, 80, 'screen'); coinBurst(d.hx, d.hy, 10, [0, 2, 3, 5, 10, 25][d.tier] * F.mult, 240, 200); }
    if (!d.flown && a >= d.tFly) { d.flown = true; if (!d.target) { S.bookFly.push({ T0: S.T, x: d.hx, y: d.hy, row: 0, i: d.tier - 1, col: RAR[d.tier].c, fin: d.fin }); } }
    if (a >= d.tFly + 520 + CFALL && !d.booked && !d.target) { d.booked = true; S.book.r[d.tier] = S.T; if (d.fin) S.book.f[d.fin] = S.T; S.bookBump = S.T; snd('stash', 0.5); holdAdd(d.item, d.tier, d.fin); }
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
    if (once('icon')) { S.fruit = 'storm'; S.pop.fruit = S.T; S.cdEnd.fruit = S.G; S.queued = 'fruit'; S.newFruitT = S.T; snd('stash', 0.7); shake(3, 160); note('newskill', 'storm'); }
    if (once('end')) { S.mode = 'farm'; S.rolled = true; S.roll = null; spawnFoe(S.G + 60); note('rolldone'); }
  }
  function tapChest() { if (!S.roll) return 'none'; var a = rollAge(); for (var i = 0; i < RBEATS.length; i++) { var t = RB[RBEATS[i]]; if (t > a + 30) { if (RBEATS[i] === 'end' || RBEATS[i] === 'fly') return 'wait'; S.roll.skip += t - a; return 'skip'; } } return 'wait'; }

  /* ============================================================ THE SEA BOSS at about 1:00: his strength against yours first, then he boards */
  function startVS() {
    S.mode = 'vs'; S.vsT = S.T; note('vs'); snd('ring_lock', 0.6, 0.7);
    S.ships = []; sail('grunt', 0, KN.eshipOut, 0, 900); sail('boss', KN.eshipOut, 0, 500, 1300);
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
    S.mode = 'bosswin'; S.bossWinT = S.T; S.bossWon = true; note('bosswin'); S.cheerT = S.T + 600;
    S.ships = []; sail('boss', 0, 0, 900, 2200, true); sail('grunt', KN.eshipOut, 0, 1300, 1300);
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
    S.raid = { T0: S.T, hp: KN.raidHp, max: KN.raidHp, chain: 0, chainG: -9999, chainWho: [], nextTapG: S.G + 2600, cuts: 0, hitT: -9999, recoilT: -9999, roarT: S.T + 1700, dieT: -1, chestT: -1, chestOpen: -1, mem: [], fight: false, taps: 0, crewIds: [0, 1, 2].slice(0, KN.raidCrew), crewOut: false };
    S.palMix = { T0: S.T, from: 'dusk', to: 'storm' }; snd('thunder', 0.9); snd('splash', 0.6, 0.7);
    S.ships = []; sail('grunt', 0, KN.eshipOut, 0, 1100);
    setView('sea', true);
    S.raid.mem.push({ h: hero, x: HX, y: GY, trail: TRAIL, me: true, act: null, nextG: S.G + 2200, i: 0 });
    var slots = [58, 8, -18];   // the crew climb out of the hatch and stand BEHIND the hero, small: helpers, not a second row of fighters
    S.raid.crewIds.forEach(function (ci, k) { S.raid.mem.push({ h: CREW[ci], small: true, x: slots[k], y: GY, trail: CREWC[ci], act: null, nextG: S.G + 2400 + k * 150, i: k + 1, inT: S.T + 900 + k * 320 }); });
  }
  function kingRise() { var r = S.raid; if (!r) return 200; var a = S.T - r.T0; if (r.dieT > 0) { var da = S.T - r.dieT; return da < 300 ? 0 : eo((da - 300) / 1600) * 200; } return a < 300 ? 200 : (1 - eo((a - 300) / 1400)) * 200; }
  function kingX() { return 236 + (S.raid && S.T - S.raid.recoilT < 300 ? R(8 * (1 - (S.T - S.raid.recoilT) / 300)) : 0); }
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
    S.fx.push({ type: 'crescent', g0: ct, x0: m.x + (m.small ? 4 : 14), y0: m.y - (m.small ? 20 : 30), x1: p.x, y1: p.y, dur: travel, life: travel, col: m.trail, r: m.small ? (big ? 7 : 5) : (big ? 10 : 7) });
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
    if (!r.crewOut && a >= 900) r.crewOut = true;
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
  function raidChestX() { return 172; }
  function openRaidChest() {
    var r = S.raid; if (r.chestOpen > 0 || !r.chestLand) return; r.chestOpen = S.T; note('raidchest'); snd('reveal_legend', 0.8); snd('fanfare', 0.6); shake(7, 400, 'xy'); flash(RAR[4].l, 90, 'screen');
    var cx = raidChestX();
    S.fx.push({ type: 'ring', g0: S.G, x: cx, y: GY - 16, r0: 6, r1: 110, th: 5, col: RAR[4].c, col2: COL.pale, life: 600 });
    coinBurst(cx, GY - 20, 46, 6, 300, 320);
    var tiers = [4, 3, 2, 3, 4, 2];   // one drop each: yours flies to your book, theirs to them
    r.mem.forEach(function (m, i) { var d = makeDrop(cx, GY - 20, tiers[i], i === 0 ? 'golden' : 0, { hx: clamp(m.x + 4, SAFE.x0 + 10, SAFE.x1 - 10), hy: 34 + (i % 2) * 10, target: i === 0 ? null : m, noSlow: 1 }); d.STEP = 90; d.tTop = d.RISE + d.tier * 90; d.tOpen = d.tTop + 200 + i * 40; d.tLuck = d.fin ? d.tOpen + 300 : -1; d.tFly = d.fin ? d.tLuck + 700 : d.tOpen + 520; d.tEnd = d.tFly + 520; });
  }
  function endRaid() { var r = S.raid; S.raid = null; S.mode = 'farm'; S.raidAt = S.T + KN.raidNext; note('raiddone'); sail('grunt', KN.eshipOut, 0, 0, KN.eshipMs); spawnFoe(S.G + KN.eshipMs + 100); setView(userView, true); }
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
    var q = S.queued; if (q && ready(q) && (f.big || f.arrive() >= S.G - 400)) { S.queued = null; if (KN.order[S.nextSkill] === q) S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(q, f); }
    var n = KN.order[S.nextSkill];
    if (n === 'ult' && f.big && (bossLeft() - ultTotal() < KN.ultSave)) { S.nextSkill = 0; n = KN.order[0]; }
    if (ready(n) && S.G - S.cdEnd[n] >= KN.autoGrace && S.lightsSince >= KN.lightsBetween && (f.big || f.hpLeft === KN.hp || f.vari)) { S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(n, f); }
    if (!ready(n) && n !== 'ult') { for (var i = 0; i < 4; i++) { var m = KN.order[i]; if (m !== 'ult' && ready(m) && S.G - S.cdEnd[m] >= KN.autoGrace && S.lightsSince >= KN.lightsBetween + 2 && !f.big && f.hpLeft === KN.hp) { return actSkill(m, f); } } }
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
    S.coins.forEach(function (c) { if (!c.got && S.G >= c.g0 + c.burst + c.fly + CFALL) { c.got = 1; S.coinTotal += c.val; S.holdHit = S.T; S.holdN = (S.holdN || 0) + 1; S.bump = S.T; if (c.big) S.bumpBig = S.T; if ((S.coinTick = (S.coinTick || 0) + 1) % 4 === 0) snd('coins', 0.25, 1 + (S.coinTick % 12) * 0.03); } });
    S.queue.forEach(function (q, i) { var tx = railX(i); q.x += (tx - q.x) * Math.min(1, dt / 70); });
    S.drops.forEach(dropLogic); S.drops = S.drops.filter(function (d) { return dropAge(d) < d.tEnd + 100; });
    if (S.mode === 'roll' && S.roll) rollLogic();
    if (S.mode === 'vs' && S.T - S.vsT > 1900) startBoss();
    if (S.mode === 'bosswin' && S.T - S.bossWinT > 2600) { S.mode = 'farm'; S.boss = null; if (S.brig.indexOf('brasswick') < 0) { S.brig.unshift('brasswick'); S.brigT = S.T; note('brig', 'brasswick'); } S.foes = S.foes.filter(function (f) { return !f.big; }); spawnFoe(S.G + 100); }
    if (S.mode === 'raid' && S.raid) raidLogic();
    if (S.mode === 'boss' && S.T - S.gunT > 2600 && S.boss && !S.boss.death) { S.gunT = S.T; snd('hit', 0.35, 0.55); shake(2, 140, 'y'); S.fx.push({ type: 'parts', g0: S.G + 120, x: 232, y: 150, n: 10, seed: S.G | 0, spd: [80, 200], ang: [-2.6, -0.6], grav: 700, life: 500, streak: 0.02, cols: [COL.wood, COL.woodD, COL.woodL, COL.smokeL], size: 2 }); S.fx.push({ type: 'star', g0: S.G + 120, x: 230, y: 150, L: 8, col: COL.fire, life: 140 }); }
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

  /* ============================================================ THE WORLD: the sky, the sea and the deep; our ship cut open like a doll's house; the enemy ship at our bow */
  var BGC = {}, SHIPB = null, SHIPF = null, SHIPINK = null, SAILS = [], ESHIP = {}, SERP = null, PAT = {}, PILE = { h: -1, c: null }, GLOW = {}, HORIZ = null;
  var UW = { dusk: ['#1E5C92', '#1A5084', '#164474', '#123862', '#0E2C50'], storm: ['#0A2430', '#081D28', '#06161E', '#041016', '#020A0E'] };
  var WD = { back: '#3C2616', backD: '#2C1A0E', backL: '#54361E', lit: '#6A4628', beam: '#5A3A22', floor: '#7A4E2C', floorL: '#9A6A3C', cut: '#B07E4E', cutD: '#6B4428', cutL: '#D8A870', hull: '#4A2E1A' };
  function hullL(y) { return y <= 200 ? 110 + (y - 148) * 0.08 : 114 + Math.pow((y - 200) / (KEEL - 200), 1.8) * 64; }
  function hullR(y) { return 516 - Math.pow(Math.max(0, y - 160) / (KEEL - 160), 1.6) * 62; }
  function imgPat(col, lv, w, h) {   // a dither pattern as one image (a semi-see-through image label in Roblox)
    var k = col + lv + w + 'x' + h; if (PAT[k]) return PAT[k];
    var c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, n = parseInt(col.slice(1), 16);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (dith(lv, x, y)) { var o = (y * w + x) * 4; d[o] = n >> 16; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255; }
    g.putImageData(im, 0, 0); PAT[k] = c; return c;
  }
  function bgLayers(pn) {
    if (BGC[pn]) return BGC[pn];
    var p = PALS[pn], uw = UW[pn], o = {}, i, x, y, r = rng(pn.length * 31 + 5);
    var sky = mk(WW, HZW + 2), s = sky.getContext('2d'), bands = [[0, 40], [40, 32], [72, 28], [100, 18], [118, 16]], cols = p.sky.concat([pn === 'storm' ? '#283258' : '#5A4A7E']);
    bands.forEach(function (b, k) { s.fillStyle = cols[k]; s.fillRect(0, b[0], WW, b[1] + 2); if (k > 0) { for (x = 0; x < WW; x++) if ((x & 1) === 0) s.fillRect(x, b[0] - 1, 1, 1); for (x = 1; x < WW; x += 4) s.fillRect(x, b[0] - 2, 1, 1); } });
    if (p.sun) {   // a low sun over the enemy's bow: the light of the whole scene comes from there
      s.fillStyle = '#7A5A8A'; disc(s, 600, 112, 26, 0.5); s.fillStyle = '#B07A7A'; disc(s, 600, 112, 18, 0.5);
      s.fillStyle = '#FFB070'; disc(s, 600, 112, 12, 1); s.fillStyle = p.sun; disc(s, 600, 111, 10, 1); s.fillStyle = cols[4]; for (i = 0; i < 4; i++) s.fillRect(586, 114 + i * 3, 30, 1);
    }
    s.fillStyle = pn === 'storm' ? '#3A4468' : '#E8D8A8'; for (i = 0; i < 60; i++) s.fillRect(Math.floor(r() * WW), Math.floor(r() * 70), 1, 1);
    o.sky = sky;
    var sea = mk(WW, WL - HZW + 2), sg = sea.getContext('2d'), sb = [[0, 6, p.seaL], [6, 18, p.sea], [24, 26, '#15406E'], [50, 32, p.seaD]];
    sb.forEach(function (b, k) { sg.fillStyle = b[2]; sg.fillRect(0, b[0], WW, b[1] + 2); if (k > 0) for (x = (k & 1); x < WW; x += 2) sg.fillRect(x, b[0] - 1, 1, 1); });
    o.sea = sea;
    var deep = mk(WW, WH - WL), dg = deep.getContext('2d'), db = [0, 26, 56, 92, 124];
    db.forEach(function (y0, k) { dg.fillStyle = uw[k]; dg.fillRect(0, y0, WW, WH); if (k > 0) for (x = (k & 1); x < WW; x += 2) dg.fillRect(x, y0 - 1, 1, 1); });
    for (i = 0; i < 7; i++) { var rx = 30 + i * 118 + r() * 30; dg.fillStyle = uw[0]; for (y = 0; y < 120; y++) { var w2 = 18 - y / 10; if (w2 < 2) break; for (x = 0; x < w2; x++) { var qx = R(rx + x + y * 0.22); if (dith(y < 40 ? 0.5 : 0.25, qx, y)) dg.fillRect(qx, y, 1, 1); } } }   // soft light shafts into the deep
    o.deep = deep;
    function islands(col, hMax, seed, n) { var c = mk(512, 40), g = c.getContext('2d'), rr = rng(seed); g.fillStyle = col;
      for (var k = 0; k < n; k++) { var cx = rr() * 512, w = 20 + rr() * 50, h = 4 + rr() * hMax, pk = rr() * 0.6 + 0.2; for (var dx = -w; dx <= w; dx++) { var u = dx / w, hh = h * (u < pk - 1 ? 0 : 1) * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6)); hh = R(hh + (rr() < 0.15 ? 1 : 0)); for (var rep = -512; rep <= 512; rep += 512) g.fillRect(R(cx + dx + rep), 40 - hh, 1, hh); } }
      return c; }
    o.far = islands(p.isl2, 10, 8, 7); o.near = islands(p.isl, 18, 9, 4);
    var cl = mk(512, 40), cg = cl.getContext('2d'), rc = rng(44);
    for (i = 0; i < 6; i++) { var cx = rc() * 512, cy = 8 + rc() * 22, cw = 18 + rc() * 30; for (var k = 0; k < 5; k++) { var bx = cx + (k - 2) * cw * 0.3, by = cy - Math.sin(k / 4 * Math.PI) * 5, br = 4 + Math.sin(k / 4 * Math.PI) * 5; cg.fillStyle = p.cloud; for (var rep = -512; rep <= 512; rep += 512) disc(cg, bx + rep, by, br, 0.75); cg.fillStyle = p.cloudL; for (rep = -512; rep <= 512; rep += 512) disc(cg, bx + rep - 1, by - 2, br - 2, 0.5); } }
    o.cloud = cl;
    BGC[pn] = o; return o;
  }
  function tile(c, img, x, y) { x = ((R(x) % 512) + 512) % 512 - 512; for (; x < WW; x += 512) c.drawImage(img, x, y); }
  function palDraw(c, pn, g) {
    var o = bgLayers(pn), p = PALS[pn], t = S.T, i;
    c.drawImage(o.sky, 0, 0);
    var pxk = CAM.x + CAM.w / 2 - 400;   // parallax: far layers follow the camera a little, so they read as far away
    tile(c, o.cloud, -t * 0.004 + pxk * 0.7, 6); tile(c, o.cloud, -t * 0.007 + 200 + pxk * 0.55, 44);
    tile(c, o.far, -g * 0.0007 + pxk * 0.5, HZW - 40); tile(c, o.near, -g * 0.0016 + pxk * 0.35, HZW - 38);
    c.drawImage(o.sea, 0, HZW);
    var wr = rng(9), sx = g * 0.006 + t * 0.004;
    for (i = 0; i < 70; i++) { var y = HZW + 2 + Math.floor(wr() * (WL - HZW - 6)), sp = 0.4 + (y - HZW) / 40, x = ((wr() * 1600 - sx * sp) % (WW + 40) + WW + 40) % (WW + 40) - 22; c.fillStyle = (i & 1) ? p.seaL : (y > HZW + 40 ? '#2A5A8E' : p.sky[3]); c.fillRect(R(x), y, 3 + (i % 4) * 2 + R((y - HZW) / 14), 1); }
    if (p.sun) { var gr = rng(Math.floor(t / 160)); c.fillStyle = '#FFE0A0'; for (i = 0; i < 14; i++) { var gy = HZW + 1 + i * 5 + (i > 6 ? i : 0), gw = 4 + i * 1.4; if (gr() < 0.7) c.fillRect(R(600 - gw / 2 + (gr() - 0.5) * 6), gy, R(gw), 1); } }
    c.drawImage(o.deep, 0, WL);
    var br = rng(31); c.fillStyle = '#5A8AB8'; for (i = 0; i < 14; i++) { var bx = br() * WW, sp2 = 10 + br() * 14, by = WH - ((t / 1000 * sp2 + br() * 200) % (WH - WL)); c.fillRect(R(bx + Math.sin(t / 400 + i) * 2), R(by), 1, 1); if (i % 3 === 0) c.fillRect(R(bx + 1), R(by) - 3, 1, 1); }
  }
  function drawBack(c, g) {
    var pm = S.palMix;
    palDraw(c, pm ? pm.from : S.pal, g);
    if (pm) { var pa = clamp((S.T - pm.T0) / 700, 0, 1), edge = R(WW * (1 - eo(pa))); c.save(); c.beginPath(); c.rect(edge, 0, WW, WH); c.clip(); palDraw(c, pm.to, g); c.restore(); if (pa >= 1) { S.pal = pm.to; S.palMix = null; } }
    if (S.pal === 'storm' || pm && pm.to === 'storm') { var lr = rng(Math.floor(S.T / 900)); if (lr() < 0.35) { var la = S.T % 900; if (la < 90 && (Math.floor(la / 30) & 1) === 0) { c.fillStyle = '#C8D8FF'; var bx = lr() * WW; pline(c, bx, 0, bx + (lr() - 0.5) * 30, HZW - 10 - lr() * 40, 1); c.drawImage(imgPat('#C8D8FF', 0.25, WW, HZW), 0, 0); } } }
  }
  function foam(c) {   // the sea's skin across the whole world, where the air ends and the deep begins
    var t = S.T, x, p = PALS[S.pal];
    c.fillStyle = '#8CC8F0'; for (x = 0; x < WW; x += 2) { var y = WL + R(Math.sin(x / 11 + t / 380) * 1.2 + Math.sin(x / 5 - t / 260) * 0.6); c.fillRect(x, y, 2, 1); }
    c.fillStyle = p.seaL; for (x = 1; x < WW; x += 2) { var y2 = WL + 1 + R(Math.sin(x / 11 + t / 380) * 1.2); c.fillRect(x, y2, 1, 1); }
  }

  /* the horizon: the boss's ship, small, sailing closer with every kill (the goal you can see) */
  function horizonShip() {
    if (HORIZ) return HORIZ; HORIZ = mk(40, 34); var g = HORIZ.getContext('2d');
    g.fillStyle = COL.ink; g.fillRect(4, 24, 32, 6); g.fillRect(2, 23, 4, 2); g.fillRect(34, 22, 4, 3); g.fillRect(8, 30, 24, 2);
    g.fillStyle = '#2A2030'; g.fillRect(5, 25, 30, 4); g.fillStyle = COL.gold; g.fillRect(5, 25, 30, 1);
    g.fillStyle = COL.ink; g.fillRect(19, 2, 2, 23); g.fillRect(9, 5, 22, 15); g.fillStyle = '#1A1420'; g.fillRect(10, 6, 20, 13);
    g.fillStyle = COL.pale; g.fillRect(18, 9, 4, 3); g.fillRect(19, 12, 2, 1); g.fillStyle = COL.ink; g.fillRect(19, 10, 1, 1); g.fillRect(21, 10, 1, 1);
    g.fillStyle = COL.red; g.fillRect(21, 1, 5, 3); return HORIZ;
  }
  function drawHorizon(c) {
    if (S.bossWon || S.boss || S.mode === 'vs') return;
    var fr = clamp(S.kills / KN.bossKills, 0, 1), x = R(lerp(700, 566, eo(fr))), y = HZW - 31 + R(Math.sin(S.T / 700));
    c.drawImage(horizonShip(), x, y);
    if ((Math.floor(S.T / 500) & 1) && fr > 0.7) { c.fillStyle = COL.red; c.fillRect(x + 21, y + 1, 5, 3); }
    c.fillStyle = '#8CC8F0'; for (var i = 0; i < 3; i++) if ((Math.floor(S.T / 200) + i) & 1) c.fillRect(x + 1 - i * 5, y + 31, 4, 1);
  }

  /* the Sea King's shadow: a long dark body under the keel, always there, closer as the clock runs down */
  function serpent() {
    if (SERP) return SERP; SERP = mk(700, 80); var g = SERP.getContext('2d'), x;
    for (x = 0; x < 640; x++) { var u = x / 640, yc = 40 + Math.sin(x / 55) * 16, r = 2 + Math.pow(u, 0.8) * 13; for (var dy = -r; dy <= r; dy++) { g.fillStyle = dy < -r + 2 ? '#24507A' : '#081A30'; if (dith(dy > r - 3 ? 0.5 : 1, x, R(yc + dy))) g.fillRect(x, R(yc + dy), 1, 1); }
      if (x % 46 === 20 && u > 0.2) { g.fillStyle = '#04101E'; for (var k = 0; k < 6 + u * 6; k++) g.fillRect(x - k, R(yc - r - k * 0.9), 2, 1); } }
    g.fillStyle = '#04101E'; disc(g, 652, 40 + Math.sin(652 / 55) * 16, 17, 0.75); for (x = 652; x < 700; x++) { var hw = (700 - x) * 0.3; g.fillRect(x, R(36 - hw * 0.4), 1, R(hw)); }
    return SERP;
  }
  function drawSerpent(c) {
    if (S.raid && S.T - S.raid.T0 > 400) return;
    var left = Math.max(0, KN.raidAt - S.T), near = 1 - clamp(left / 20000, 0, 1), x = R(-80 + Math.sin(S.T / 9000) * 60 + near * 30), y = R(lerp(282, 246, near) + Math.sin(S.T / 1300) * 3);
    c.drawImage(serpent(), x, y);
    var ex = x + 662, ey = y + 34 + R(Math.sin(662 / 55) * 16);
    if ((S.T % 5200) < 4600) { c.fillStyle = near > 0.5 ? '#FF3C6E' : '#FFE14A'; c.fillRect(ex, ey, 2, 1); c.fillRect(ex + 6, ey + 1, 2, 1); }
  }

  /* our ship, back layer: masts, rigging, the far bulwark, the rooms' back walls with their light pools, the furniture */
  var LANTS = [[176, 184], [266, 184], [392, 184], [470, 184], [188, 238], [300, 238], [430, 238]];
  var ROOMS = { galley: [122, 210], hammock: [214, 318], shaft: [322, 338], brig: [342, 432], guns: [436, 504], store: [146, 236], hold: [240, 486] };
  function plankWall(g, x0, x1, y0, y1, base, line, seed) {
    var rr = rng(seed); g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = line;
    for (var y = y0 + 4; y < y1; y += 6) { g.fillRect(x0, y, x1 - x0, 1); for (var x = x0 + R(rr() * 30); x < x1; x += 26 + R(rr() * 20)) g.fillRect(x, y - 5, 1, 5); }
  }
  function shipBack() {
    if (SHIPB) return SHIPB; SHIPB = mk(WW, WH); var g = SHIPB.getContext('2d'), x, y, i;
    // rigging behind everything: shrouds from the mast tops to the deck edges, stays between the masts
    g.fillStyle = '#2A1C14';
    [[362, 40, 300, 168], [362, 40, 430, 168], [470, 60, 430, 168], [470, 60, 506, 162], [168, 66, 120, 146], [168, 66, 212, 146]].forEach(function (l) { pline(g, l[0], l[1], l[2], l[3], 1); for (var k = 1; k < 8; k++) { var u = k / 8; pline(g, lerp(l[0], l[2], u) - 3, lerp(l[1], l[3], u), lerp(l[0], l[2], u) + 3, lerp(l[1], l[3], u), 1, 0.5); } });
    pline(g, 362, 40, 470, 60, 1); pline(g, 470, 60, 580, 128, 1); pline(g, 362, 40, 168, 66, 1);
    // masts: trunks run from the sky down through the rooms to the keel
    [[362, 32, 7], [470, 52, 6], [168, 60, 5]].forEach(function (m) { var mx = m[0] - (m[2] >> 1); g.fillStyle = COL.ink; g.fillRect(mx - 1, m[1], m[2] + 2, KEEL - 4 - m[1]); g.fillStyle = COL.woodD; g.fillRect(mx, m[1], m[2], KEEL - 4 - m[1]); g.fillStyle = COL.wood; g.fillRect(mx + 1, m[1], m[2] - 3, KEEL - 4 - m[1]); g.fillStyle = COL.woodL; g.fillRect(mx + 1, m[1], 1, KEEL - 4 - m[1]); g.fillStyle = COL.ink; for (y = m[1] + 8; y < KEEL; y += 11) g.fillRect(mx, y, m[2], 1); });
    g.fillStyle = COL.ink; g.fillRect(352, 50, 21, 7); g.fillStyle = COL.wood; g.fillRect(353, 51, 19, 5); g.fillStyle = COL.woodL; g.fillRect(353, 51, 19, 1); g.fillStyle = COL.woodD; for (x = 355; x < 371; x += 3) g.fillRect(x, 52, 1, 4);   // crow's nest
    // the far bulwark (the ship's far side, seen from inside) behind the fighters, and the raised stern deck with its wheel
    function bulwark(x0, x1, ytop, yfl) { g.fillStyle = COL.ink; g.fillRect(x0, ytop - 1, x1 - x0, yfl - ytop + 1); g.fillStyle = '#5A3A22'; g.fillRect(x0, ytop + 2, x1 - x0, yfl - ytop - 2); g.fillStyle = '#4A2E1A'; for (y = ytop + 5; y < yfl; y += 4) g.fillRect(x0, y, x1 - x0, 1); g.fillStyle = COL.woodL; g.fillRect(x0, ytop, x1 - x0, 2); g.fillStyle = '#B0804A'; g.fillRect(x0, ytop, x1 - x0, 1);
      for (x = x0 + 6; x < x1 - 2; x += 22) { g.fillStyle = COL.ink; g.fillRect(x, ytop, 4, yfl - ytop); g.fillStyle = COL.wood; g.fillRect(x + 1, ytop + 1, 2, yfl - ytop - 1); } }
    bulwark(198, 512, 158, DECKY); bulwark(112, 198, 136, 148);
    g.fillStyle = COL.ink; g.fillRect(150, 130, 3, 18); disc(g, 151, 128, 9, 1); g.fillStyle = COL.wood; ring(g, 151, 128, 7, 2, 1, 1); g.fillStyle = COL.woodL; for (i = 0; i < 8; i++) { var an = i / 8 * 6.283; pline(g, 151, 128, 151 + Math.cos(an) * 10, 128 + Math.sin(an) * 10, 1); } g.fillStyle = COL.gold; g.fillRect(150, 127, 3, 3);
    // the rooms' back walls: below the deck the hull is cut open
    for (y = T1; y < KEEL - 4; y++) { var l = Math.ceil(hullL(y)) + 5, r = Math.floor(hullR(y)) - 5; g.fillStyle = WD.back; g.fillRect(l, y, r - l, 1); }
    var rr = rng(12); g.fillStyle = WD.backD; for (y = T1 + 4; y < KEEL - 4; y += 6) { var l2 = Math.ceil(hullL(y)) + 5, r2 = Math.floor(hullR(y)) - 5; g.fillRect(l2, y, r2 - l2, 1); for (x = l2 + R(rr() * 20); x < r2; x += 22 + R(rr() * 22)) g.fillRect(x, y - 5, 1, 5); }
    g.fillStyle = '#20120A'; for (x = 124; x < 504; x += 46) for (y = T1; y < F1; y += 12) if (x > hullL(y) + 6 && x < hullR(y) - 6) g.fillRect(x, y + 2, 1, 1);   // nail heads
    // warm light pools around the lanterns (the light that does something: lanterns flicker on top)
    LANTS.forEach(function (lp) { var top = lp[1] < 200 ? T1 : T2, bot = lp[1] < 200 ? F1 : F2; for (var rad = 30; rad >= 10; rad -= 10) { g.fillStyle = rad === 30 ? '#46301C' : rad === 20 ? WD.backL : WD.lit; for (y = top; y < bot; y++) for (x = lp[0] - rad; x <= lp[0] + rad; x++) { var dx = x - lp[0], dy = (y - lp[1]) * 1.3; if (dx * dx + dy * dy <= rad * rad && x > hullL(y) + 5 && x < hullR(y) - 5 && dith(rad === 30 ? 0.5 : 0.75, x, y)) g.fillRect(x, y, 1, 1); } } });
    // bulkheads between rooms
    function post(x0, y0, y1) { g.fillStyle = COL.ink; g.fillRect(x0 - 1, y0, 6, y1 - y0); g.fillStyle = WD.beam; g.fillRect(x0, y0, 4, y1 - y0); g.fillStyle = WD.floorL; g.fillRect(x0, y0, 1, y1 - y0); }
    post(210, T1, F1); post(318, T1, F1); post(340, T1, F1); post(432, T1, F1); post(236, T2, F2);
    // GALLEY: stove with a chimney, a pot, pans on hooks, a shelf of jars, a barrel table
    g.fillStyle = COL.ink; g.fillRect(126, 202, 24, 24); g.fillRect(134, T1, 6, 26); g.fillStyle = '#2E2A34'; g.fillRect(127, 203, 22, 22); g.fillRect(135, T1, 4, 26); g.fillStyle = '#4A4654'; g.fillRect(127, 203, 22, 2); g.fillRect(135, T1, 1, 26);
    g.fillStyle = COL.ink; g.fillRect(131, 212, 14, 9); g.fillStyle = '#7A1622'; g.fillRect(132, 213, 12, 7);
    g.fillStyle = COL.ink; g.fillRect(140, 194, 14, 9); g.fillStyle = '#5A5A6A'; g.fillRect(141, 195, 12, 7); g.fillStyle = '#8A8A9A'; g.fillRect(141, 195, 12, 1); g.fillStyle = '#C8E4FF'; g.fillRect(142, 195, 10, 1);
    [[160, 186, 5], [170, 188, 4], [196, 186, 5]].forEach(function (p) { g.fillStyle = '#20120A'; g.fillRect(p[0], T1, 1, p[1] - T1 - p[2]); g.fillStyle = COL.ink; disc(g, p[0], p[1], p[2], 1); g.fillStyle = '#4A4654'; disc(g, p[0], p[1], p[2] - 1, 1); g.fillStyle = '#6A6676'; g.fillRect(p[0] - 2, p[1] - 2, 2, 1); });
    g.fillStyle = COL.ink; g.fillRect(174, 196, 30, 2); [[176, '#3C96FF'], [182, '#50D76E'], [188, '#E8402C'], [194, '#FFD23C'], [199, '#C3CBD8']].forEach(function (j) { g.fillStyle = COL.ink; g.fillRect(j[0], 189, 5, 7); g.fillStyle = j[1]; g.fillRect(j[0] + 1, 190, 3, 6); g.fillStyle = COL.pale; g.fillRect(j[0] + 1, 191, 1, 2); });
    barrel(g, 190, F1, 1);
    // HAMMOCKS: hooks on the ceiling (the hammocks sway, drawn live); a sea chest
    [222, 246, 262, 286, 292, 314].forEach(function (hx) { g.fillStyle = COL.ink; g.fillRect(hx - 1, T1, 3, 4); g.fillStyle = '#8A8A9A'; g.fillRect(hx, T1 + 1, 1, 2); });
    chestS(g, 300, F1, '#7A4E2C');
    // THE SHAFT: a ladder from the hatch down to the hold
    g.fillStyle = '#1A0E08'; g.fillRect(322, T1, 18, F1 - T1); g.fillRect(322, F1, 18, 4);
    for (y = T1; y < F2; y++) { g.fillStyle = COL.ink; g.fillRect(323, y, 2, 1); g.fillRect(337, y, 2, 1); } g.fillStyle = COL.woodL; for (y = T1 + 3; y < F2 - 2; y += 6) { g.fillStyle = COL.ink; g.fillRect(323, y, 16, 2); g.fillStyle = COL.wood; g.fillRect(324, y, 14, 1); }
    // BRIG: darker, a chain on the wall, straw, a bucket
    g.fillStyle = 'rgba(10,6,14,0.35)'; g.fillRect(344, T1, 88, F1 - T1);
    g.fillStyle = '#6A6676'; for (i = 0; i < 6; i++) g.fillRect(414 + (i & 1), 190 + i * 3, 2, 2); g.fillStyle = COL.ink; g.fillRect(412, 207, 6, 4);
    g.fillStyle = '#C9A84C'; for (i = 0; i < 22; i++) g.fillRect(352 + (i * 13) % 74, F1 - 1 - (i % 2), 3, 1);
    g.fillStyle = COL.ink; g.fillRect(422, 216, 8, 10); g.fillStyle = '#5A5A6A'; g.fillRect(423, 217, 6, 9);
    // GUN ROOM: a bow chaser cannon on its carriage, balls, a port in the bow
    cannon(g, 462, F1); g.fillStyle = COL.ink; for (i = 0; i < 3; i++) disc(g, 446 + i * 6, F1 - 3, 3, 1); disc(g, 449, F1 - 8, 3, 1); g.fillStyle = '#4A4654'; for (i = 0; i < 3; i++) g.fillRect(445 + i * 6, F1 - 5, 2, 1);
    // STORE: barrels, crates, rope, sacks
    barrel(g, 166, F2, 1); barrel(g, 184, F2, 1); barrel(g, 175, F2 - 18, 1); crate(g, 204, F2, 16); crate(g, 222, F2, 12); crate(g, 206, F2 - 16, 12);
    g.fillStyle = COL.ink; disc(g, 158, F2 - 30, 6, 1); g.fillStyle = '#C9A87C'; ring(g, 158, F2 - 30, 4, 2, 1, 1); g.fillStyle = '#8C6B4A'; ring(g, 158, F2 - 30, 2, 1, 1, 1);
    // THE HOLD: two old chests and sacks of earlier voyages (the pile in the middle grows live)
    chestS(g, 262, F2, '#5A3A22'); chestS(g, 462, F2, '#5A3A22'); sack(g, 282, F2); sack(g, 446, F2); sack(g, 478, F2 - 1);
    return SHIPB;
  }
  function barrel(g, cx, fl, s) { g.fillStyle = COL.ink; g.fillRect(cx - 7, fl - 18, 14, 18); g.fillStyle = '#8A5A34'; g.fillRect(cx - 6, fl - 17, 12, 16); g.fillStyle = '#A8784A'; g.fillRect(cx - 4, fl - 17, 3, 16); g.fillStyle = '#4A4654'; g.fillRect(cx - 6, fl - 14, 12, 2); g.fillRect(cx - 6, fl - 5, 12, 2); g.fillStyle = COL.ink; g.fillRect(cx - 7, fl - 18, 1, 1); g.fillRect(cx + 6, fl - 18, 1, 1); }
  function crate(g, cx, fl, w) { var x = cx - (w >> 1), y = fl - w; g.fillStyle = COL.ink; g.fillRect(x, y, w, w); g.fillStyle = '#9A6A3C'; g.fillRect(x + 1, y + 1, w - 2, w - 2); g.fillStyle = '#6B4428'; pline(g, x + 2, y + 2, x + w - 3, y + w - 3, 1); pline(g, x + w - 3, y + 2, x + 2, y + w - 3, 1); g.fillStyle = '#C9A87C'; g.fillRect(x + 1, y + 1, w - 2, 1); }
  function chestS(g, cx, fl, wood) { var x = cx - 9, y = fl - 12; g.fillStyle = COL.ink; g.fillRect(x - 1, y - 1, 20, 13); g.fillStyle = wood; g.fillRect(x, y, 18, 11); g.fillStyle = COL.woodL; g.fillRect(x, y, 18, 4); g.fillStyle = COL.ink; g.fillRect(x, y + 4, 18, 1); g.fillStyle = COL.goldD; g.fillRect(x + 2, y, 2, 11); g.fillRect(x + 14, y, 2, 11); g.fillStyle = COL.gold; g.fillRect(x + 8, y + 3, 2, 3); }
  function sack(g, cx, fl) { g.fillStyle = COL.ink; disc(g, cx, fl - 6, 6, 1); g.fillRect(cx - 2, fl - 14, 4, 4); g.fillStyle = '#C9A87C'; disc(g, cx, fl - 6, 5, 1); g.fillStyle = '#E8D0A0'; g.fillRect(cx - 3, fl - 9, 2, 2); g.fillStyle = '#8C6B4A'; g.fillRect(cx - 1, fl - 13, 2, 3); }
  function cannon(g, cx, fl) { g.fillStyle = COL.ink; g.fillRect(cx - 12, fl - 8, 22, 8); g.fillStyle = '#8A2A1C'; g.fillRect(cx - 11, fl - 7, 20, 6); g.fillStyle = COL.ink; disc(g, cx - 8, fl - 2, 3, 1); disc(g, cx + 6, fl - 2, 3, 1); g.fillStyle = '#4A4654'; disc(g, cx - 8, fl - 2, 2, 1); disc(g, cx + 6, fl - 2, 2, 1);
    g.fillStyle = COL.ink; g.fillRect(cx - 14, fl - 16, 34, 9); g.fillRect(cx + 19, fl - 17, 3, 11); g.fillStyle = '#2E2A34'; g.fillRect(cx - 13, fl - 15, 32, 7); g.fillStyle = '#5A5664'; g.fillRect(cx - 13, fl - 15, 32, 2); g.fillStyle = COL.goldD; g.fillRect(cx - 4, fl - 15, 2, 7); g.fillRect(cx + 10, fl - 15, 2, 7); }

  /* our ship, front layer: the deck seen edge-on with the hatch, the floors, the brig's bars, the cut edge of the hull, the bow and the bowsprit */
  function shipFront() {
    if (SHIPF) return SHIPF; SHIPF = mk(WW, WH); var g = SHIPF.getContext('2d'), x, y, i;
    function floor(x0, x1, y0, th) { g.fillStyle = COL.ink; g.fillRect(x0, y0, x1 - x0, th); g.fillStyle = WD.floor; g.fillRect(x0, y0 + 1, x1 - x0, th - 2); g.fillStyle = WD.floorL; g.fillRect(x0, y0, x1 - x0, 1); g.fillStyle = WD.cutD; for (x = x0 + 4; x < x1; x += 13) g.fillRect(x, y0 + 1, 1, th - 2); }
    floor(R(hullL(DECKY)), 516, DECKY, 7); floor(112, 198, 148, 5); g.fillStyle = COL.ink; g.fillRect(196, 148, 4, 22); g.fillStyle = WD.beam; g.fillRect(197, 149, 2, 21);
    for (i = 0; i < 3; i++) { g.fillStyle = COL.ink; g.fillRect(200 + i * 5, 152 + i * 6, 6, 2); g.fillStyle = WD.floorL; g.fillRect(200 + i * 5, 152 + i * 6, 5, 1); }   // steps up to the stern deck
    floor(R(hullL(F1)) + 2, R(hullR(F1)) - 2, F1, 4); floor(R(hullL(F2)) + 2, R(hullR(F2)) - 2, F2, 4);
    g.clearRect(322, DECKY, 18, 7); g.fillStyle = '#0E0804'; g.fillRect(322, DECKY + 1, 18, 6); g.fillStyle = COL.ink; g.fillRect(320, DECKY, 2, 7); g.fillRect(340, DECKY, 2, 7);   // the hatch
    g.fillStyle = COL.ink; g.fillRect(341, DECKY - 13, 4, 13); g.fillStyle = '#7A4E2C'; g.fillRect(342, DECKY - 12, 2, 12); g.fillStyle = COL.gold; g.fillRect(342, DECKY - 8, 2, 1);   // the open hatch lid
    g.clearRect(322, F1, 18, 4); g.fillStyle = '#0E0804'; g.fillRect(322, F1 + 1, 18, 3);
    // the brig's bars and door
    for (x = 349; x < 432; x += 9) { g.fillStyle = COL.ink; g.fillRect(x - 1, T1, 3, F1 - T1); g.fillStyle = '#9A9AAA'; g.fillRect(x, T1, 1, F1 - T1); }
    g.fillStyle = COL.ink; g.fillRect(344, 192, 88, 4); g.fillStyle = '#6A6676'; g.fillRect(344, 193, 88, 2); g.fillStyle = COL.ink; g.fillRect(384, 198, 7, 8); g.fillStyle = COL.gold; g.fillRect(385, 199, 5, 6); g.fillStyle = COL.ink; g.fillRect(387, 201, 1, 3);
    // the cut edge of the hull (plank ends), the keel, the stern and the bow
    for (y = 136; y <= KEEL; y++) {
      var l = R(hullL(Math.max(y, 148))), r = R(hullR(Math.max(y, 160))), ed = 5, band = (Math.floor(y / 4) & 1);
      if (y >= 136) { g.fillStyle = COL.ink; g.fillRect(l - 1, y, ed + 2, 1); g.fillStyle = band ? WD.cut : WD.cutL; g.fillRect(l, y, ed, 1); g.fillStyle = WD.cutD; g.fillRect(l + ed - 1, y, 1, 1); }
      if (y >= 158) { g.fillStyle = COL.ink; g.fillRect(r - ed - 1, y, ed + 2, 1); g.fillStyle = band ? WD.cut : WD.cutL; g.fillRect(r - ed, y, ed, 1); g.fillStyle = WD.cutD; g.fillRect(r - ed, y, 1, 1); }
    }
    for (x = R(hullL(KEEL)); x <= R(hullR(KEEL)); x++) { g.fillStyle = COL.ink; g.fillRect(x, KEEL - 4, 1, 7); g.fillStyle = (x >> 2) & 1 ? '#4FA08A' : '#2E6E6A'; g.fillRect(x, KEEL - 3, 1, 5); }   // copper on the keel
    g.fillStyle = COL.ink; g.fillRect(104, 118, 4, 30); g.fillRect(100, 114, 12, 6); g.fillStyle = COL.wood; g.fillRect(105, 120, 2, 28);   // stern post and lantern hook
    g.fillStyle = COL.ink; g.fillRect(497, 206, 9, 10); g.fillStyle = '#0E0804'; g.fillRect(498, 207, 7, 8);   // the gun port in the bow
    g.fillStyle = COL.ink; pline(g, 508, 160, 582, 126, 4); g.fillStyle = COL.wood; pline(g, 508, 160, 580, 127, 2); g.fillStyle = COL.woodL; pline(g, 510, 158, 578, 126, 1);   // bowsprit
    g.fillStyle = COL.ink; g.fillRect(510, 150, 8, 22); g.fillStyle = COL.wood; g.fillRect(511, 151, 6, 20); g.fillStyle = COL.woodL; g.fillRect(511, 151, 6, 1);
    return SHIPF;
  }
  function shipInk() {   // the ship's silhouette for the paper-and-ink freeze
    if (SHIPINK) return SHIPINK; SHIPINK = mk(WW, WH); var g = SHIPINK.getContext('2d'); g.drawImage(shipBack(), 0, 0); g.drawImage(shipFront(), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = COL.ink; g.fillRect(0, 0, WW, WH); return SHIPINK;
  }
  /* sails: two frames each (the cloth breathes) */
  function sails(k) {
    if (SAILS[k]) return SAILS[k]; var c = SAILS[k] = mk(WW, 150), g = c.getContext('2d');
    function square(cx, yy, w, h, bul) { var x0 = cx - (w >> 1); g.fillStyle = COL.ink; g.fillRect(x0 - 3, yy - 2, w + 6, 4); g.fillStyle = COL.woodD; g.fillRect(x0 - 2, yy - 1, w + 4, 2);
      for (var y = 0; y < h; y++) { var u = y / h, b = R(Math.sin(Math.PI * u) * bul), ins = R(u * 3); g.fillStyle = COL.ink; g.fillRect(x0 + ins - b - 1, yy + 1 + y, w - 2 * ins + 2 * b + 2, 1); g.fillStyle = u > 0.7 ? '#C9B890' : '#EFE4C8'; g.fillRect(x0 + ins - b, yy + 1 + y, w - 2 * ins + 2 * b, 1); g.fillStyle = '#D8C8A0'; for (var sx = x0 + 10; sx < x0 + w - 4; sx += 12) g.fillRect(sx, yy + 1 + y, 1, 1); g.fillStyle = '#B8A478'; g.fillRect(x0 + ins - b, yy + 1 + y, 2, 1); }
      g.fillStyle = COL.ink; g.fillRect(x0 + 3, yy + h + 1, w - 6, 1); }
    function furled(cx, yy, w) { var x0 = cx - (w >> 1); g.fillStyle = COL.ink; g.fillRect(x0 - 2, yy - 1, w + 4, 7); g.fillStyle = COL.woodD; g.fillRect(x0 - 1, yy, w + 2, 2); g.fillStyle = '#D8C8A0'; for (var y = yy + 2; y < yy + 5; y++) g.fillRect(x0 + (y & 1), y, w - 1, 1); g.fillStyle = '#B8A478'; for (var x = x0 + 4; x < x0 + w; x += 7) g.fillRect(x, yy + 2, 1, 3); }
    square(362, 60, 66, 34, 2 + k); furled(362, 100, 80);
    square(470, 72, 54, 30, 2 + k); furled(470, 110, 64);
    g.fillStyle = COL.ink; for (var y = 0; y < 70; y++) { var w2 = R(y * 0.62) + k * R(Math.sin(y / 70 * Math.PI) * 2); g.fillRect(170, 70 + y, w2 + 2, 1); } g.fillStyle = '#EFE4C8'; for (y = 1; y < 69; y++) { var w3 = R(y * 0.62) + k * R(Math.sin(y / 70 * Math.PI) * 2) - 1; g.fillRect(171, 70 + y, Math.max(0, w3), 1); }
    g.fillStyle = '#C9B890'; for (y = 40; y < 69; y += 7) g.fillRect(171, 70 + y, R(y * 0.62) - 2, 1);
    // our flag: gold on dark (gold = ours)
    g.fillStyle = COL.ink; g.fillRect(362, 18, 1, 16); for (var fy = 0; fy < 9; fy++) { var fw = 16 + R(Math.sin(fy / 2 + k * 1.5) * 1.5); g.fillStyle = COL.ink; g.fillRect(363, 18 + fy, fw + 1, 1); g.fillStyle = '#1B2350'; g.fillRect(363, 18 + fy, fw, 1); } g.fillStyle = COL.gold; g.fillRect(369, 20, 4, 4); g.fillStyle = COL.goldL; g.fillRect(370, 21, 2, 1); g.fillStyle = COL.gold; g.fillRect(367, 25, 8, 1);
    return c;
  }

  /* the enemy ship grappled at our bow (and the boss's ship): a whole hull, not cut */
  var EOX = 470;
  function eShip(kind, k) {
    var key = kind + k; if (ESHIP[key]) return ESHIP[key];
    var c = ESHIP[key] = mk(WW - EOX + 60, 300), g = c.getContext('2d'), boss = kind === 'boss', x, y, i, o = EOX;
    var hullC = boss ? '#2A2030' : '#5A3420', hullD = boss ? '#1A1420' : '#3E2414', hullL2 = boss ? '#3E3248' : '#7A4A2C', trim = boss ? COL.gold : '#C8402C', sail = boss ? '#1A1420' : '#B83A2C', sailL = boss ? '#2E2638' : '#D8584A';
    function stem(yy) { return 522 + Math.pow(Math.max(0, yy - 146) / 116, 1.5) * 44; }
    // rigging and mast behind
    g.fillStyle = '#2A1C14'; pline(g, 660 - o, 44, 560 - o, 146, 1); pline(g, 660 - o, 44, 760 - o, 146, 1); pline(g, 660 - o, 44, 530 - o, 140, 1);
    g.fillStyle = COL.ink; g.fillRect(656 - o, 40, 8, 114); g.fillStyle = COL.woodD; g.fillRect(657 - o, 40, 6, 114); g.fillStyle = COL.wood; g.fillRect(658 - o, 40, 2, 114);
    var sw = 104, sx0 = 660 - o - sw / 2; g.fillStyle = COL.ink; g.fillRect(sx0 - 3, 58, sw + 6, 4);
    for (y = 0; y < 58; y++) { var u = y / 58, b = R(Math.sin(Math.PI * u) * (2 + k)), ins = R(u * 4); g.fillStyle = COL.ink; g.fillRect(sx0 + ins - b - 1, 62 + y, sw - 2 * ins + 2 * b + 2, 1); g.fillStyle = (boss ? false : ((y >> 3) & 1)) ? sailL : sail; g.fillRect(sx0 + ins - b, 62 + y, sw - 2 * ins + 2 * b, 1); }
    if (boss) { g.fillStyle = COL.pale; disc(g, 660 - o, 86, 9, 1); g.fillRect(654 - o, 94, 12, 5); g.fillStyle = COL.ink; g.fillRect(655 - o, 83, 4, 4); g.fillRect(661 - o, 83, 4, 4); g.fillRect(659 - o, 89, 2, 2); for (i = 0; i < 4; i++) g.fillRect(655 - o + i * 3, 95, 1, 3); pline(g, 640 - o, 104, 680 - o, 112, 2); pline(g, 680 - o, 104, 640 - o, 112, 2); }
    else { g.fillStyle = COL.pale; for (i = 0; i < 3; i++) g.fillRect(sx0 + 20 + i * 28, 70, 4, 40); }
    g.fillStyle = COL.ink; g.fillRect(660 - o, 26, 1, 16); g.fillStyle = boss ? COL.red : '#E8D8A8'; for (y = 0; y < 7; y++) g.fillRect(661 - o, 27 + y, 13 + R(Math.sin(y / 2 + k * 1.5)), 1);
    // the hull
    for (y = 140; y < 262; y++) { var lx = R(stem(y)); g.fillStyle = COL.ink; g.fillRect(lx - o - 1, y, WW - lx + 2, 1); g.fillStyle = y < 154 ? hullL2 : ((Math.floor((y - 154) / 6) & 1) ? hullC : hullD); g.fillRect(lx - o, y, WW - lx, 1); }
    for (x = 0; x < WW - 520; x++) { var yb = 262 + R(Math.pow(Math.max(0, 40 - x) / 40, 2) * 0); g.fillStyle = COL.ink; g.fillRect(522 + x - o, yb, 1, 2); }
    g.fillStyle = COL.ink; g.fillRect(524 - o, 139, WW - 524, 2); g.fillStyle = boss ? '#4E4260' : '#9A6A3C'; g.fillRect(524 - o, 139, WW - 524, 1);   // rail cap
    for (x = 534; x < WW; x += 20) { g.fillStyle = COL.ink; g.fillRect(x - o, 140, 3, 14); }
    g.fillStyle = trim; for (x = R(stem(176)); x < WW; x++) g.fillRect(x - o, 176, 1, 3);
    for (x = 560; x < WW; x += 34) { g.fillStyle = COL.ink; g.fillRect(x - o, 188, 10, 9); g.fillStyle = '#0E0804'; g.fillRect(x + 1 - o, 189, 8, 7); g.fillStyle = trim; g.fillRect(x - o, 185, 10, 3); }
    for (y = WL; y < 262; y++) { var lx2 = R(stem(y)); g.fillStyle = (y + (lx2 >> 2)) % 7 === 0 ? '#2E6E6A' : boss ? '#14101C' : '#2E1A10'; g.fillRect(lx2 - o, y, WW - lx2, 1); }
    g.fillStyle = '#4FA08A'; for (i = 0; i < 40; i++) { var by = 220 + (i * 37) % 40, bx = R(stem(by)) + 4 + (i * 53) % 200; g.fillRect(bx - o, by, 2, 1); }
    // its bowsprit, pointing over our bow; a figurehead
    g.fillStyle = COL.ink; pline(g, 528 - o, 146, 486 - o, 120, 4); g.fillStyle = COL.wood; pline(g, 528 - o, 146, 488 - o, 121, 2);
    g.fillStyle = COL.ink; disc(g, 520 - o, 150, 5, 1); g.fillStyle = boss ? COL.goldD : '#C8402C'; disc(g, 520 - o, 150, 4, 1); g.fillStyle = COL.ink; g.fillRect(518 - o, 149, 1, 1);
    return c;
  }
  function eshipX(sh) { var u = clamp((S.T - sh.T0) / sh.dur, 0, 1); return lerp(sh.from, sh.to, sh.to > sh.from ? ei(u) : eo(u)); }
  function sail(kind, from, to, delay, dur, sink) { S.ships.push({ kind: kind, from: from, to: to, T0: S.T + (delay || 0), dur: dur || KN.eshipMs, sink: !!sink }); }
  function drawEShips(c, ink) {
    S.ships = S.ships.filter(function (sh) { return !(S.T > sh.T0 + sh.dur + 200 && sh.to !== 0); });
    S.ships.forEach(function (sh) {
      if (S.T < sh.T0 && sh.from !== 0) return;
      var x = R(eshipX(sh)), y = R(Math.sin(S.T / 1300 + 1) * 1.2), img = eShip(sh.kind, Math.floor(S.T / 400) & 1);
      if (sh.sink) { var u = clamp((S.T - sh.T0) / sh.dur, 0, 1); c.save(); c.translate(EOX + 200, 262); c.rotate(-0.25 * ei(u)); c.translate(-EOX - 200, -262 + R(ei(u) * 150)); }
      if (ink) { c.drawImage(inkOf(img, 'es' + sh.kind), EOX + x, y); } else c.drawImage(img, EOX + x, y);
      if (sh.sink) c.restore();
    });
  }
  var INKC = {};
  function inkOf(img, key) { if (INKC[key]) return INKC[key]; var c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = COL.ink; g.fillRect(0, 0, c.width, c.height); INKC[key] = c; return c; }
  function docked() { return S.ships.some(function (sh) { return !sh.sink && sh.to === 0 && S.T >= sh.T0 + sh.dur; }); }

  /* life below deck: the crew in their rooms, the stove, the hammocks, the prisoners, the coin pile and the loot on it */
  var SMALL = {};
  function smallSpr(h, anim, tick, flip) { var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0), s = SMALL[key]; if (s) return s; s = SMALL[key] = mk(40, 42); P.draw(s.getContext('2d'), h, 20, 38, { size: 'small', anim: anim, tick: tick, flip: flip }); return s; }
  function small(c, h, anim, tick, x, fl, flip) { c.drawImage(smallSpr(h, anim, tick % 4, flip), R(x) - 20, R(fl) - 38); }
  function pileH() { return Math.min(KN.holdMax, 6 + Math.floor(Math.sqrt(S.coinTotal) * 0.55)); }
  function pileImg(h) {
    if (PILE.h === h) return PILE.c; var w = R(h * 2.6 + 18), c = mk(2 * w + 2, h + 2), g = c.getContext('2d'), rr = rng(h * 7), x, y;
    for (x = -w; x <= w; x++) { var u = x / w, top = R(h * Math.pow(Math.max(0, 1 - u * u), 0.7)); if (top <= 0) continue; for (y = 0; y < top; y++) { var yy = h + 1 - y; g.fillStyle = y === top - 1 ? COL.ink : (y > top - 3 ? COL.goldL : ((x + y) % 5 === 0 ? COL.goldD : ((x * 3 + y * 7) % 11 === 0 ? COL.goldL : COL.gold))); g.fillRect(x + w + 1, yy - 1, 1, 1); } }
    g.fillStyle = COL.ink; for (x = -w; x <= w; x++) { var t2 = R(h * Math.pow(Math.max(0, 1 - (x / w) * (x / w)), 0.7)); if (t2 > 0) g.fillRect(x + w + 1, h + 1 - t2 - 1, 1, 1); }
    for (var i = 0; i < h * 3; i++) { var cx = R((rr() - 0.5) * w * 1.6), ct = R(h * Math.pow(Math.max(0, 1 - (cx / w) * (cx / w)), 0.7)), cy = h + 1 - R(rr() * ct); if (ct < 3) continue; g.fillStyle = COL.goldD; g.fillRect(cx + w, cy - 1, 3, 2); g.fillStyle = COL.goldL; g.fillRect(cx + w, cy - 1, 2, 1); }
    PILE = { h: h, c: c, w: w }; return c;
  }
  var PGLOW = {};
  function pileGlow(h, col) {   // the light the gold throws on the hold's walls: a dithered dome, denser near the pile
    var k = h + col; if (PGLOW[k]) return PGLOW[k]; var w = PILE.w + 16, c = mk(2 * w + 2, h + 20), g = c.getContext('2d'); g.fillStyle = col;
    for (var y = 0; y < h + 18; y++) for (var x = -w; x <= w; x++) { var u = x / w, v = (h + 18 - y) / (h + 18), d = u * u + v * v * 1.1; if (d < 1 && dith(d < 0.45 ? 0.5 : 0.25, x + w, y)) g.fillRect(x + w, y, 1, 1); }
    PGLOW[k] = c; return c;
  }
  var HSLOT = [[-14, 0.8], [12, 0.85], [-30, 0.45], [28, 0.5], [0, 1], [-44, 0.2], [42, 0.25], [-22, 0.65]];
  function holdAdd(item, tier, fin) { S.hold.push({ item: item, tier: tier, fin: fin, T: S.T, slot: S.hold.length % HSLOT.length }); if (S.hold.length > HSLOT.length) S.hold.shift(); S.holdGlow = { T: S.T, tier: tier }; }
  function drawRooms(c, ink) {
    var t = S.T, i, cheer = t - (S.cheerT || -9999) < 1400, out = S.raid && S.raid.crewOut, ph = Math.floor(t / 250);
    // lantern flames and their flicker
    LANTS.forEach(function (lp, k) { var fl = (Math.floor(t / 90) + k * 3) % 5; c.fillStyle = COL.ink; c.fillRect(lp[0] - 1, lp[1] - 10, 1, 4); c.fillRect(lp[0] - 3, lp[1] - 7, 7, 10); c.fillStyle = fl === 2 ? COL.goldL : COL.fire; c.fillRect(lp[0] - 2, lp[1] - 6, 5, 8); c.fillStyle = COL.pale; c.fillRect(lp[0], lp[1] - 4 + (fl & 1), 1, 3); if (fl === 0) { c.fillStyle = '#7A5430'; c.drawImage(imgPat('#8A6038', 0.25, 12, 10), lp[0] - 6, lp[1] + 4); } });
    // GALLEY: fire in the stove, steam from the pot, the cook
    var ff = Math.floor(t / 80) % 3; c.fillStyle = ff ? COL.orange : COL.fire; c.fillRect(133, 215 + (ff & 1), 10, 5 - (ff & 1)); c.fillStyle = COL.goldL; c.fillRect(135 + ff * 2, 217, 2, 2);
    for (i = 0; i < 4; i++) { var sa = ((t / 1400 + i / 4) % 1), sx = 147 + Math.sin(sa * 6 + i) * 3, sy = 192 - sa * 16; c.fillStyle = i & 1 ? '#C8D0E0' : '#9AA4B8'; disc(c, sx, sy, 1 + sa * 2.5, sa < 0.6 ? 0.5 : 0.25); }
    if (!(out && S.raid.crewIds.indexOf(0) >= 0)) small(c, CREW[0], cheer ? 'cheer' : 'idle', ph, 162, F1, true);
    // HAMMOCKS: sway; two sleep, one is empty (her owner is the gunner)
    [[234, 222, 246, 1], [274, 262, 286, 2], [303, 292, 314, 0]].forEach(function (hm, k) { var sw = R(Math.sin(t / 900 + k * 1.7) * 2), bot = 206 + (k & 1); var who = hm[3] && !(out && S.raid.crewIds.indexOf(hm[3]) >= 0) ? CREW[hm[3]] : null;
      if (who) small(c, who, cheer ? 'cheer' : 'sleep', ph, hm[0] + sw, bot + (cheer ? -2 : 2), k & 1);
      c.fillStyle = COL.ink; pline(c, hm[1], T1 + 3, hm[0] + sw - 9, bot - 2, 1); pline(c, hm[2], T1 + 3, hm[0] + sw + 9, bot - 2, 1);
      var cl = k === 1 ? ['#9AB8FF', '#5A6AB0', '#C8D8FF'] : ['#D8C8A0', '#A8946A', '#F0E4C0'];
      for (var x = -11; x <= 11; x++) { var yb = bot + 3 - R((x * x) / 40), yt = bot - 7 + R((x * x) / 30) - (Math.abs(x) > 8 ? 2 : 0), hx2 = hm[0] + sw + x;   // the cloth: a bowl that wraps the sleeper's legs
        c.fillStyle = COL.ink; c.fillRect(hx2, yt - 1, 1, yb - yt + 2); c.fillStyle = cl[0]; c.fillRect(hx2, yt, 1, yb - yt); c.fillStyle = cl[1]; c.fillRect(hx2, yb - 2, 1, 2); if (x % 5 === 0) c.fillRect(hx2, yt + 1, 1, yb - yt - 1); c.fillStyle = cl[2]; c.fillRect(hx2, yt, 1, 1); } });
    // BRIG: the beaten, behind bars (the bars are on the front layer)
    S.brig.forEach(function (b, k) { if (b === 'brasswick') { if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; } c.save(); c.beginPath(); c.rect(344, T1, 88, F1 - T1); c.clip(); c.drawImage(spr(BOSSH, 'idle', Math.floor(t / 400) % 8, false, '', ''), 372 - 100, F1 + 34 - 130); c.restore(); if (t - S.brigT < 900 && (Math.floor(t / 80) & 1)) { c.fillStyle = COL.gold; ring(c, 366, F1 - 20, 10 + (t - S.brigT) / 40, 1, 1, 0.5); } }
      else small(c, FOES[b] || foeH(b), (Math.floor(t / 3000) % 4 === 3) ? 'idle' : 'sit', ph, 406, F1, true); });
    // GUN ROOM: the gunner; in the boss fight the cannon fires out of the port at the boss's ship
    var gun = S.gunT && t - S.gunT < 500 ? t - S.gunT : -1;
    if (!(out && S.raid.crewIds.indexOf(4) >= 0)) small(c, CREW[4], gun >= 0 ? 'cheer' : 'idle', ph, 446, F1, false);
    if (gun >= 0) { var sm = gun / 500; c.fillStyle = COL.pale; if (gun < 60) disc(c, 506, 210, 5, 1); c.fillStyle = COL.smokeL; disc(c, 510 + sm * 18, 208 - sm * 10, 3 + sm * 6, sm < 0.5 ? 0.75 : 0.25); }
    // STORE: a rat runs along the floor now and then
    var ra = t % 9000; if (ra < 1800) { var rx = lerp(150, 232, ra / 1800), rf = Math.floor(t / 70) & 1; c.fillStyle = COL.ink; c.fillRect(R(rx) - 1, F2 - 5, 8, 5); c.fillStyle = '#6A6676'; c.fillRect(R(rx), F2 - 4, 6, 3); c.fillStyle = COL.pale; c.fillRect(R(rx) + 5, F2 - 4, 1, 1); c.fillStyle = '#C88A9A'; c.fillRect(R(rx) - 4, F2 - 2 - rf, 3, 1); c.fillStyle = COL.ink; c.fillRect(R(rx) + rf * 3, F2, 1, 1); }
    // THE HOLD: the glow grows with the pile; the pile; the loot on it; a carrier walks crates to the pile
    var h = pileH(), img = pileImg(h), px0 = 330, hit = t - (S.holdHit || -999) < 90, gl = S.holdGlow && t - S.holdGlow.T < 1500 ? S.holdGlow : null;
    c.drawImage(pileGlow(h, gl ? RAR[gl.tier].c : '#C98A1C'), px0 - PILE.w - 16, F2 - h - 18);
    c.drawImage(img, px0 - PILE.w - 1, F2 - h - 1 + (hit ? 1 : 0));
    S.hold.forEach(function (it) { var sl = HSLOT[it.slot], ix = px0 + sl[0], iy = F2 - 1 - R(h * sl[1] * Math.pow(Math.max(0, 1 - Math.pow(sl[0] / PILE.w, 2)), 0.7)) - 5, a = t - it.T; if (a < 300) iy -= R(Math.sin(Math.PI * a / 300) * 8); drawItem(c, it.item, it.tier, it.fin, ix, iy, 1, ink); if (a < 600) { c.fillStyle = RAR[it.tier].c; ring(c, ix, iy, 6 + a / 30, 1, 1, a > 300 ? 0.5 : 1); } });
    if (gl && t - gl.T < 700) { c.fillStyle = RAR[gl.tier].l; for (i = 0; i < 8; i++) { var an = i / 8 * 6.283 + gl.T, L4 = 8 + (t - gl.T) / 25; c.fillRect(R(px0 + Math.cos(an) * L4), R(F2 - h - 4 + Math.sin(an) * L4 * 0.6), 1, 2); } }
    var cyc = (t / 7000) % 1, toPile = cyc < 0.5, cu = toPile ? cyc * 2 : (cyc - 0.5) * 2, cxp = toPile ? lerp(446, 374, cu) : lerp(374, 446, cu);
    if (!(out && S.raid.crewIds.indexOf(3) >= 0)) small(c, CREW[3], toPile ? 'carry' : 'walk', Math.floor(t / 160), cxp, F2, toPile);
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
  function kingWet(jaw) {   // his body seen through the water: the head with a dither of the deep laid over its own pixels only
    var key = 'wet' + jaw; if (KING[key]) return KING[key]; var c = mk(150, 160), g = c.getContext('2d'); g.drawImage(buildKing(jaw, false), 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(imgPat(UW.dusk[3], 0.5, 150, 160), 0, 0); KING[key] = c; return c;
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
    var wl = WL - DY, below = y0 + 160 - wl;   // the part still under the sea is seen through the water
    if (below > 0) { var top = Math.max(wl, y0); c.drawImage(kingWet(jaw), 0, top - y0, 150, y0 + 160 - top, x0, top, 150, y0 + 160 - top); }
    if (rise < 60 && !dead) { c.fillStyle = '#8CC8F0'; var sp = rng(Math.floor(S.T / 90)); for (var k2 = 0; k2 < 10; k2++) c.fillRect(R(x0 + 70 + (sp() - 0.5) * 90), R(wl - sp() * 10), 2, 1); }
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
  var IS = 24;
  /* the skill icons: a row along the bottom in the DECK view; in SHIP and SEA a column down the LEFT edge, over the open sea behind the stern,
     so neither the rooms nor the boarders on their rail are covered */
  function colMode() { return VIEW !== 'deck'; }
  function icX(i) { return colMode() ? SAFE.x0 : SAFE.x1 - 4 * IS - 3 * 5 + i * (IS + 5); }
  function icY(i) { return colMode() ? SAFE.y1 - 4 * IS - 3 + (i || 0) * (IS + 1) : SAFE.y1 - IS; }
  function hudIcon(i) { var fw = W, fs = SAFE; W = HW; SAFE = HS; var o = { x: icX(i) + IS / 2, y: icY(i) + IS / 2 }; W = fw; SAFE = fs; return o; }
  function drawIcons(c) {
    KN.order.forEach(function (n, i) {
      var x = icX(i), y = icY(i), rdy = ready(n), live = S.mode === 'farm' || S.mode === 'boss', cd = KN.cd[n] * (S.mode === 'boss' ? 0.6 : 1), left = Math.max(0, (S.cdEnd[n] || 0) - S.G), prog = 1 - clamp(left / cd, 0, 1), pa = S.T - (S.pop[n] || -9999);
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
  /* top centre: the raid clock (from the first frame) and the voyage bar to the boss */
  var KHEAD = ['..k.k.k...', '.kkkkkkk..', 'kkyykkkkkk', 'kkkkkkkkkk', '.kwkwkwkk.', '..kkkkkk..'];
  function drawClock(c) {
    if (S.mode === 'raid') return;
    var left = Math.max(0, (S.raidFired ? S.raidAt : KN.raidAt) - S.T), sec = Math.ceil(left / 1000), str = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2), s = 2, w = str.length * 8 - 2 + 14, x = R(W / 2 - w / 2), y = SAFE.y0 - 2, near = left < 10000 && left > 0, red = near && (Math.floor(S.T / 250) & 1);
    c.fillStyle = COL.ink; c.fillRect(x - 3, y - 2, w + 6, 14);
    c.fillStyle = red ? '#5A1020' : '#1B2350'; c.fillRect(x - 2, y - 1, w + 4, 12);
    for (var r = 0; r < KHEAD.length; r++) for (var q = 0; q < 10; q++) { var ch = KHEAD[r][q]; if (ch === '.') continue; c.fillStyle = ch === 'y' ? '#FFE14A' : ch === 'w' ? COL.pale : (red ? COL.red : '#4FA08A'); c.fillRect(x + q, y + 2 + r, 1, 1); }
    digits(c, str, x + 13, y, s, near ? COL.pale : '#C8D8FF', near ? COL.red : '#7A8AC8', false);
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
    var mw = 13, mx0 = SAFE.x0 + (colMode() ? IS + 4 : 0), my = SAFE.y0 + 17;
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
    c.fillStyle = Rc.c; for (y = -DY; y < bot; y += 2) for (var hx2 = -ww / 2 - 7; hx2 < ww / 2 + 7; hx2 += 2) if (((y >> 1) + (hx2 >> 1)) & 1) c.fillRect(R(x + hx2), y + ((hx2 & 2) >> 1), 1, 1);   // the halo, very thin dither
    c.fillStyle = Rc.d; for (y = -DY; y < bot; y++) if (dith(lv, x, y)) c.fillRect(R(x - ww / 2 - 2), y, ww + 4, 1);
    c.fillStyle = Rc.c; for (y = -DY; y < bot; y++) if (dith(lv, x + 1, y)) c.fillRect(R(x - ww / 2), y, ww, 1);
    c.fillStyle = Rc.l; c.fillRect(R(x - Math.max(1, ww / 5)), -DY, Math.max(1, R(ww / 2.5)), bot + DY);
    var rs = rng(d.id * 7 + Math.floor(a / 40)); for (var i = 0; i < 6 + k * 3; i++) { var sx = x + (rs() - 0.5) * (ww + 14), sy = bot - ((a * 0.3 + rs() * 300) % (bot + DY)); c.fillStyle = rs() < 0.5 ? Rc.l : COL.pale; c.fillRect(R(sx), R(sy), 1, 2 + (i % 3)); }
    c.fillStyle = Rc.c; ring(c, x, GY, 10 + k * 4 + (Math.floor(a / 80) & 1), 1, 0.25, 1); c.fillStyle = Rc.l; ring(c, x, GY, 6 + k * 2, 1, 0.25, 0.5);   // the pool of light on the deck
  }
  function dropItemPos(d) {
    var a = dropAge(d);
    if (a < d.RISE) { var u = a / d.RISE; return { x: lerp(d.x0, d.hx, u), y: lerp(d.y0, d.hy, eo(u)) - Math.sin(Math.PI * u) * 26 }; }
    if (a < d.tFly) return { x: d.hx, y: d.hy + R(Math.sin(a / 160) * 1.5) };
    var q = clamp((a - d.tFly) / 520, 0, 1), tx, ty;
    if (d.target) { tx = d.target.x; ty = d.target.y - 30; } else { tx = HATCH; ty = GY - 6; }
    if (!d.target && a > d.tFly + 520) { var f = clamp((a - d.tFly - 520) / CFALL, 0, 1); return { x: HATCH, y: lerp(GY - 6, pileTop() - 6, f * f), q: 1, shaft: 1 }; }
    return { x: lerp(d.hx, tx, ei(q)), y: lerp(d.hy, ty, ei(q)) - Math.sin(Math.PI * q) * 30, q: q };
  }
  function drawDrop(c, d, ink) {
    var a = dropAge(d), p = dropItemPos(d), k = Math.max(0, d.k), Rc = RAR[k];
    if (a > d.tFly + 520 + (d.target ? 0 : CFALL)) return;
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
    if (lit && p.q === undefined) { var mult = 'x' + F.mult; digits(c, mult, p.x + 6 * sc + 10, p.y - 5, 2 + Math.max(0, Math.ceil(3.2 / DIGK) - 2), F.l, F.c, true); }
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
    if (a > RB.fall - 200 && a < RB.end) { var dd = a < RB.fall ? (a - RB.fall + 200) / 200 : a > RB.icon ? 1 - (a - RB.icon) / 100 : 1; dimCam(0.45 * clamp(dd, 0, 1)); }
    var locks = [a >= RB.b1, a >= RB.b2, a >= RB.b3, false], glow = a >= RB.b3 ? RAR[4].c : a >= RB.b2 ? RAR[3].c : a >= RB.b1 ? RAR[2].c : null, jit = 0;
    [['r1', 'b1'], ['r2', 'b2'], ['r3', 'b3'], ['r4', 'hold']].forEach(function (p, i) { if (a >= RB[p[0]] && a < RB[p[1]]) jit = (Math.floor(a / (40 - i * 6)) & 1) ? 1 + (i >> 1) : -1 - (i >> 1); });
    var by = GY, cx = r.cx;
    if (a < RB.fall) { var u = a / RB.fall; cx = lerp(r.x0, r.cx, u); by = lerp(r.y0, GY, u) - Math.sin(Math.PI * u) * 60 + (u > 0.5 ? 0 : 0); }
    if (a >= RB.open && a < RB.fly + 300) {   // the column of the rolled rarity
      var ca = a - RB.open, ww = ca < 120 ? R(ca / 12) : 10; c.fillStyle = RAR[4].d; c.fillRect(cx - ww / 2 - 2, -DY, ww + 4, GY - 6 + DY); c.fillStyle = RAR[4].c; c.fillRect(cx - ww / 2, -DY, ww, GY - 6 + DY); c.fillStyle = RAR[4].l; c.fillRect(cx - 1, -DY, 3, GY - 6 + DY);
    }
    if (glow && a < RB.open) { var rs2 = rng(Math.floor(a / 70)); c.fillStyle = glow; for (var ri = 0; ri < 7; ri++) { var ang = -Math.PI / 2 + (rs2() - 0.5) * 1.6, L3 = 30 + rs2() * 50; pline(c, cx, by - 20, cx + Math.cos(ang) * L3, by - 20 + Math.sin(ang) * L3, 1, 0.5); } }
    drawChest(c, cx, by, { big: 1, locks: locks, glow: glow, jit: jit, lid: a >= RB.open ? Math.min(1, (a - RB.open) / 80) : 0, skullEyes: a >= RB.r4 && a < RB.hold ? ((Math.floor(a / 70) & 1) ? RAR[5].c : null) : null });
    if (a >= RB.open && a < RB.icon) {   // the fruit rises, hangs, then flies into the fruit slot
      var fy, fx = cx, fs = 2;
      if (a < RB.rise) fy = lerp(GY - 14, 46, eo((a - RB.open) / (RB.rise - RB.open)));
      else if (a < RB.fly) fy = 46 + Math.sin(a / 120) * 1.5;
      else { var q = (a - RB.fly) / (RB.icon - RB.fly), hp2 = hudIcon(2), ip = hudToFight(hp2.x, hp2.y); fx = lerp(cx, ip.x, ei(q)); fy = lerp(46, ip.y, ei(q)) - Math.sin(Math.PI * q) * 30; fs = q < 0.5 ? 2 : 1; }
      if (a < RB.fly) { c.fillStyle = RAR[4].l; ring(c, fx, fy, 14 + (Math.floor(a / 80) & 1) * 2, 1, 1, 0.5); var rs = rng(Math.floor(a / 60)); for (var i = 0; i < 6; i++) { c.fillStyle = COL.cyanL; var ang = rs() * 6.28, rd = 12 + rs() * 8; pline(c, fx + Math.cos(ang) * rd, fy + Math.sin(ang) * rd, fx + Math.cos(ang) * (rd + 4), fy + Math.sin(ang) * (rd + 4), 1); } }
      drawItem(c, 'storm', 4, 0, fx, fy, fs);
    }
  }
  function drawRaidChest(c) {
    var r = S.raid; if (!r || r.chestT < 0) return; var a = S.T - r.chestT, cx = raidChestX(), by = a < 420 ? lerp(-20, GY, ei(a / 420)) : GY;
    if (r.chestOpen > 0) { var ca = S.T - r.chestOpen; if (ca < 1400) { var ww = ca < 120 ? R(ca / 8) : R(16 * (1 - Math.max(0, ca - 900) / 500)); c.fillStyle = RAR[4].d; c.fillRect(cx - ww / 2 - 3, -DY, ww + 6, GY - 8 + DY); c.fillStyle = RAR[4].c; c.fillRect(cx - ww / 2, -DY, ww, GY - 8 + DY); c.fillStyle = RAR[4].l; c.fillRect(cx - 2, -DY, 4, GY - 8 + DY); } }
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
  function smallPose(m, g) {   // a crewmate (small): climbs out of the hatch, walks to his place, throws, cheers, goes back down
    var r = S.raid, ph = Math.floor(S.T / 150), ac = m.act;
    if (S.T < m.inT) return null;
    var ia = S.T - m.inT;
    if (ia < 260) return { small: 1, anim: 'walk', tick: ph, x: HATCH, y: GY + R((1 - eo(ia / 260)) * 26) };
    if (ia < 700) { var u = eo((ia - 260) / 440); return { small: 1, anim: 'walk', tick: ph, x: R(lerp(HATCH, m.x, u)), y: GY, flip: m.x < HATCH }; }
    if (r.dieT > 0) { if (r.leaveT) { var lu = clamp((S.T - r.leaveT) / 600, 0, 1); if (lu < 0.6) return { small: 1, anim: 'walk', tick: ph, x: R(lerp(m.x, HATCH, eo(lu / 0.6))), y: GY, flip: m.x > HATCH }; return { small: 1, anim: 'walk', tick: ph, x: HATCH, y: GY + R(ei((lu - 0.6) / 0.4) * 28) }; } return { small: 1, anim: 'cheer', tick: ph, x: m.x, y: GY }; }
    if (ac && g <= ac.end && g >= ac.b) { var aa = g - ac.b; if (ac.kind === 'all') return { small: 1, anim: 'cheer', tick: 1, x: m.x, y: GY - R(Math.sin(Math.PI * clamp(aa / 520, 0, 1)) * 22) }; return { small: 1, anim: aa < 200 ? 'cheer' : 'idle', tick: aa < 100 ? 0 : 1, x: m.x + (aa < 120 ? 2 : 0), y: GY }; }
    return { small: 1, anim: 'idle', tick: ph + m.i, x: m.x, y: GY };
  }
  function raidPose(m, g) {
    var r = S.raid, a = S.T - r.T0;
    if (m.small) return smallPose(m, g);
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

  /* ============================================================ the renderer */
  function textOn(s, x, y, size, col, align) {   // x, y, size in art px; drawn sharp on the display canvas in the pixel font
    var k = KD, fs = R(size * k); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle';
    var X0 = OFFX + x * k, Y0 = y * k, o = Math.max(2, R(fs / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0); S.texts.push(s); noteText(size * 0.62);
  }
  /* ============================================================ the camera: three views; it glides between them while the fight runs */
  var BOB = 0;
  function viewRect(v) {
    var asp = disp.width / disp.height;
    if (v === 'deck') return { cx: DX + 165, cy: DY + 72, h: 144 };
    if (v === 'ship') { var h = Math.max(250, 580 / asp), w = h * asp; return { cx: 100 - 0.17 * w + w / 2, cy: 174, h: h }; }   // the whole hull AND the boarders on their rail; the stern clears the icon column
    return { cx: 404, cy: WH / 2, h: WH };
  }
  function setView(v, auto) {
    if (VIEWS.indexOf(v) < 0) return 'none'; if (!auto) userView = v;
    if (v === VIEW && !camFrom) return 'same';
    camFrom = { cx: CAM.x + CAM.w / 2, cy: CAM.y + CAM.h / 2, h: CAM.h }; camT0 = S.T; VIEW = v; note('view', v + (auto ? ':auto' : '')); if (!auto) snd('ui_tap', 0.5); return 'go';
  }
  function camUpdate(ox, oy) {
    var asp = disp.width / disp.height, to = viewRect(VIEW), cx = to.cx, cy = to.cy, h = to.h;
    if (camFrom) { var u = clamp((S.T - camT0) / KN.camMs, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; cx = lerp(camFrom.cx, cx, e); cy = lerp(camFrom.cy, cy, e); h = Math.exp(lerp(Math.log(camFrom.h), Math.log(h), e)); if (u >= 1) camFrom = null; }
    var w = h * asp; if (w > WW) { w = WW; h = w / asp; }
    var x = clamp(cx - w / 2, 0, WW - w), y = clamp(cy - h / 2, 0, WH - h);
    if (!camFrom) { x = R(x); y = R(y); }
    CAM.x = x - ox; CAM.y = y - oy; CAM.w = w; CAM.h = h;
  }
  function camScale() { return disp.height / CAM.h; }   // device px per art px of the world
  function fightToCss(x, y) { var r = disp.getBoundingClientRect(), k = camScale() * r.height / disp.height; return [r.left + (x + DX - CAM.x) * k, r.top + (y + DY + BOB - CAM.y) * k]; }
  function hudToFight(hx, hy) { var s = camScale(); return { x: CAM.x + (OFFX + hx * KD) / s - DX, y: CAM.y + hy * KD / s - DY - BOB }; }
  function dimCam(a) { if (a <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(6,4,14,' + a.toFixed(2) + ')'; X.fillRect(Math.floor(CAM.x) - 4, Math.floor(CAM.y) - 4, Math.ceil(CAM.w) + 8, Math.ceil(CAM.h) + 8); X.restore(); }
  /* the three view buttons (top left): pictures, no words: crossed swords = the fight, a cut-open hull = the ship, a wave = the sea */
  var VB = 18;
  function vbX(i) { return SAFE.x0 + i * (VB + 3); }
  function vbY() { return SAFE.y0 - 4; }
  function drawViews(c) {
    VIEWS.forEach(function (v, i) {
      var x = vbX(i), y = vbY(), on = VIEW === v, pr = S.T - (S.vpress && S.vpress[v] || -9999), pop = pr < 110 ? 1 : 0;
      c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + pop, VB + 2, VB + 2); c.fillStyle = on ? '#2A3A78' : '#151C3A'; c.fillRect(x, y + pop, VB, VB);
      var cx = x + 9, cy = y + 9 + pop;
      if (v === 'deck') { c.fillStyle = COL.pale; pline(c, cx - 5, cy - 5, cx + 4, cy + 4, 2); pline(c, cx + 4, cy - 5, cx - 5, cy + 4, 2); c.fillStyle = COL.goldD; c.fillRect(cx - 7, cy + 3, 4, 2); c.fillRect(cx + 3, cy + 3, 4, 2); c.fillStyle = COL.wood; c.fillRect(cx - 7, cy + 6, 14, 2); }
      if (v === 'ship') { c.fillStyle = COL.ink; c.fillRect(cx - 7, cy - 2, 14, 8); c.fillStyle = COL.wood; c.fillRect(cx - 7, cy - 2, 14, 1); c.fillStyle = '#3C2616'; c.fillRect(cx - 6, cy - 1, 12, 6); c.fillStyle = COL.fire; c.fillRect(cx - 5, cy, 3, 2); c.fillRect(cx - 1, cy, 3, 2); c.fillRect(cx + 3, cy, 2, 2); c.fillStyle = COL.gold; c.fillRect(cx - 3, cy + 3, 6, 2); c.fillStyle = COL.ink; c.fillRect(cx, cy - 8, 1, 6); c.fillStyle = COL.pale; c.fillRect(cx - 3, cy - 7, 3, 4); }
      if (v === 'sea') { c.fillStyle = '#3A86B8'; c.fillRect(x + 1, cy + 1, VB - 2, 7); c.fillStyle = '#8CC8F0'; for (var k = 0; k < 4; k++) c.fillRect(x + 2 + k * 4, cy + 1 - (k & 1), 3, 1); c.fillStyle = COL.ink; c.fillRect(cx - 4, cy - 2, 7, 3); c.fillRect(cx - 1, cy - 7, 1, 5); c.fillStyle = COL.pale; c.fillRect(cx, cy - 6, 3, 3); c.fillStyle = '#04101E'; c.fillRect(cx - 6, cy + 5, 12, 2); c.fillStyle = '#FFE14A'; c.fillRect(cx + 4, cy + 5, 1, 1); }
      c.fillStyle = on ? COL.pale : '#3A4680'; c.fillRect(x, y + pop, VB, 1); c.fillRect(x, y + VB - 1 + pop, VB, 1); c.fillRect(x, y + pop, 1, VB); c.fillRect(x + VB - 1, y + pop, 1, VB);
    });
  }
  function grapples(c) {   // the boarding ropes from their rail to our bulwark, only while their ship is alongside
    if (!docked()) return; c.fillStyle = '#2A1C14';
    [[514, 160, 548, 141], [506, 162, 582, 141]].forEach(function (l) { for (var i = 0; i <= 20; i++) { var u = i / 20, x = lerp(l[0], l[2], u), y = lerp(l[1], l[3], u) + Math.sin(Math.PI * u) * 3; c.fillRect(R(x), R(y) + BOB, 1, 1); } });
    c.fillStyle = '#6A6676'; c.fillRect(546, 139, 3, 2); c.fillRect(580, 139, 3, 2);
  }
  function render() {
    var g = S.G, t = S.T, i;
    S.texts = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy' || s.dir === 'y') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    if (S.reduceShake) { ox = clamp(ox, -1, 1); oy = clamp(oy, -1, 1); }
    camUpdate(ox, oy); DIGK = camScale() / DPR; BOB = R(Math.sin(t / 1100) * 1.2);
    var inv = null; S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) inv = fl; });
    var black = inv && inv.kind === 'invert', ink = t >= S.inkFrom && t < S.inkTo;
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, WW, WH); X.drawImage(inkOf(shipFront(), 'shipF'), 0, BOB); }
    else if (ink) { X.fillStyle = COL.paper; X.fillRect(0, 0, WW, WH); X.drawImage(imgPat('#D8CCB0', 0.5, WW, WH), 0, 0, WW, WH); X.fillStyle = COL.ink; X.fillRect(0, WL, WW, 1); X.fillRect(0, HZW, WW, 1); X.drawImage(inkOf(shipFront(), 'shipF'), 0, BOB); }
    else {
      drawBack(X, g); drawHorizon(X); drawSerpent(X); foam(X);
      X.setTransform(1, 0, 0, 1, DX, DY + BOB); drawKing(X, false); X.setTransform(1, 0, 0, 1, 0, 0);
      drawEShips(X, false);
      X.drawImage(shipBack(), 0, BOB); X.drawImage(sails(Math.floor(t / 520) & 1), 0, BOB);
      X.setTransform(1, 0, 0, 1, 0, BOB); drawRooms(X, false); X.setTransform(1, 0, 0, 1, 0, 0);
      X.drawImage(shipFront(), 0, BOB); grapples(X);
    }
    if (ink && S.raid) { X.setTransform(1, 0, 0, 1, DX, DY + BOB); drawKing(X, true); }
    X.setTransform(1, 0, 0, 1, DX, DY + BOB);
    if (S.act && S.act.dim && !black && !ink) dimCam(S.act.dim(g));
    if (S.mode === 'vs' && !black) { var va = t - S.vsT; dimCam(clamp(va < 300 ? va / 300 * 0.5 : va > 1600 ? 0.5 * (1 - (va - 1600) / 300) : 0.5, 0, 0.5)); }
    if (!black && !ink) { var dd2 = 0; S.drops.forEach(function (d) { var a3 = dropAge(d); if (d.tier >= 3 && a3 > d.RISE && a3 < d.tOpen + 200) dd2 = Math.max(dd2, (d.tier - 2) * 0.12 * clamp(Math.min((a3 - d.RISE) / 200, (d.tOpen + 200 - a3) / 200), 0, 1)); }); dimCam(dd2); }
    if (!black) S.drops.forEach(function (d) { if (!ink || d.tier === 5) drawColumn(X, d); });
    if (!ink) drawQueue(black);
    S.foes.forEach(function (f) { if (f.big) drawFoe(f, g, t, black || ink); });
    S.foes.forEach(function (f) { if (!f.big) drawFoe(f, g, t, black || ink); });
    if (S.mode === 'roll' || (S.roll && !black)) drawRoll(X);
    if (S.mode === 'raid' && S.raid) {
      var mem = S.raid.mem.slice().sort(function (a2, b2) { return (a2.small ? 0 : 1) - (b2.small ? 0 : 1); });
      mem.forEach(function (m) { var p = raidPose(m, g); if (!p) return; if (p.small) { var si = smallSpr(m.h, p.anim, p.tick % 4, p.flip); X.drawImage(black || ink ? inkOf(si, 'sm' + m.h.id + p.anim + (p.tick % 4) + (p.flip ? 1 : 0)) : si, R(p.x) - 20, R(p.y) - 38); return; } if (p.ghosts && !black && !ink) ghosts(function (gg) { return raidPose(m, gg); }, m.h, g, m.trail); drawPose(m.h, p, black || ink); });
      drawRaidChest(X);
    } else {
      var hp = S.act ? S.act.hero(g) : idle(g);
      if (S.mode === 'roll') hp = idle(g);
      if (S.mode === 'bosswin') { var wa = t - S.bossWinT; if (wa > 500) hp = { anim: 'victory', tick: Math.min(10, Math.floor((wa - 500) / 80)), x: HX, trail: TRAIL }; }
      if (hp.ghosts && !black && !ink) ghosts(S.act.hero, hero, g, '#5FD4FF');
      drawPose(hero, hp, black || ink); if (hp.smear && !black && !ink) smearLines(hp);
    }
    S.fx.forEach(function (f) { if (black || ink) { if (f.type !== 'line' && f.type !== 'star' && f.type !== 'bolt') return; var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = keep; f.deep = kd; } else drawFx(X, f, g); });
    if (!black && !ink && inv && inv.kind === 'screen' && inv.col) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(imgPat(inv.col, 0.125, WW, WH), 0, 0); X.restore(); }
    if (!ink) S.nums.forEach(function (n) { drawNum(n, g); });
    S.drops.forEach(function (d) { drawDrop(X, d, (black || ink) && d.tier !== 5); });
    if (!ink) S.coins.forEach(function (cn) { var p = coinAt(cn, g); if (p) { var sp = (Math.floor((g + cn.g0) / 80) & 3), sz = cn.big ? 5 : 4; X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 2, sz, sz); X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, sz - 2, sz - 2); X.fillStyle = cn.big ? COL.goldL : COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, sp === 1 ? 1 : sz - 2, sz - 3); } });
    X.setTransform(1, 0, 0, 1, 0, 0);
    // the world through the camera
    var s = camScale();
    D.setTransform(1, 0, 0, 1, 0, 0); D.fillStyle = '#05070F'; D.fillRect(0, 0, disp.width, disp.height); D.imageSmoothingEnabled = false;
    var sx0 = Math.max(0, Math.floor(CAM.x)), sy0 = Math.max(0, Math.floor(CAM.y)), sx1 = Math.min(WW, Math.ceil(CAM.x + CAM.w) + 1), sy1 = Math.min(WH, Math.ceil(CAM.y + CAM.h) + 1);   // only the part the camera sees
    D.drawImage(wc, sx0, sy0, sx1 - sx0, sy1 - sy0, (sx0 - CAM.x) * s, (sy0 - CAM.y) * s, (sx1 - sx0) * s, (sy1 - sy0) * s);
    // HUD layer (no shake, no zoom): its own width, so the globals are swapped while it draws
    var fw = W, fs = SAFE; W = HW; SAFE = HS; DIGK = KD / DPR;
    L.clearRect(0, 0, W, H);
    var cut = S.freeze && S.freeze.kind === 'cutin' ? S.freeze.d - S.freeze.left : null, ccut = S.freeze && S.freeze.kind === 'crewcut' ? S.freeze.d - S.freeze.left : null;
    if (cut !== null) cutin(cut);
    if (ccut !== null) crewCutin(ccut);
    drawClock(L); drawBossBars(L); drawRaidBar(L); drawViews(L); drawCounter(L); drawIcons(L);
    if (S.mode === 'vs') drawVS(L, t - S.vsT);
    D.drawImage(lo, 0, 0, W, H, OFFX, 0, W * KD, H * KD);
    // words (at most eight on screen)
    if (cut !== null) textOn('TIDE BREAKER', W / 2 + 26, 67, 17, COL.cyanL);
    if (ccut !== null && ccut > 80) textOn('x5 CHAIN', W / 2, 30, ccut < 160 ? 22 : 19, COL.pale);
    if (S.shout && t - S.shout.T0 < 850 && cut === null) shoutOn(S.shout, t - S.shout.T0);
    if (S.raid && t - S.raid.T0 > 300 && t - S.raid.T0 < 2000) { var ra = t - S.raid.T0 - 300; textOn('SEA KING', W * 0.5, 54 + (ra < 200 ? R((1 - eo(ra / 200)) * -20) : 0), ra < 200 ? 26 : 22, '#8CFFE0'); }
    W = fw; SAFE = fs;
    S.wordsNow = countWords(); if (S.wordsNow > (S.wordsMax || 0)) S.wordsMax = S.wordsNow;
  }
  function countWords() { var n = 0; S.texts.forEach(function (s) { n += s.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length; }); return n; }
  function shoutOn(s, a) { var x = a < 90 ? lerp(-60, W / 2, eo(a / 90)) : a > 700 ? lerp(W / 2, W + 80, ei((a - 700) / 150)) : W / 2, sz = a > 90 && a < 150 ? 19 : 16; textOn(s.txt, x, 40, sz, s.col); }
  /* a coin: bursts up out of the kill, flies to the hatch, drops down the shaft onto the pile in the hold (counted when it lands) */
  var CFALL = 300;
  function pileTop() { return F2 - DY - pileH(); }
  function coinAt(cn, g2) {
    var a = g2 - cn.g0; if (a < 0 || cn.got) return null;
    if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; }
    var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly, hx = HATCH + ((cn.fly * 7) % 9) - 4;
    if (q < 1) { var e = ei(q); return { x: lerp(bx, hx, e), y: lerp(by, GY - 4, e) - Math.sin(Math.PI * q) * 26 }; }
    var f = (a - cn.burst - cn.fly) / CFALL; if (f >= 1) return null;
    return { x: hx + Math.sin(f * 9 + cn.fly) * 1.5, y: lerp(GY - 4, pileTop() - 1, f * f), shaft: 1 };
  }
  function drawNum(n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 1 : 0) + Math.max(0, Math.ceil(3.2 / DIGK) - 2), y = n.y - 10 * eo(a / 120), x = n.x + a * 0.012;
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
  function target(hx, hy, fx, fy) {   // HUD first (in HUD art px), then the world (in fight px)
    var fw = W, fs = SAFE; W = HW; SAFE = HS; var res = null;
    for (var i = 0; i < 4 && !res; i++) if (hx >= icX(i) - 2 && hx <= icX(i) + IS + 2 && hy >= icY(i) - 2 && hy <= icY(i) + IS + 2) res = KN.order[i];
    for (var v = 0; v < 3 && !res; v++) if (hx >= vbX(v) - 2 && hx <= vbX(v) + VB + 1 && hy >= vbY() - 3 && hy <= vbY() + VB + 3) res = 'view:' + VIEWS[v];
    W = fw; SAFE = fs; if (res) return res;
    if (S.mode === 'roll' && S.roll && Math.abs(fx - S.roll.cx) < 28 && fy > GY - 44 && fy < GY + 8) return 'chest';
    for (var k = S.drops.length - 1; k >= 0; k--) { var d = S.drops[k], p = dropItemPos(d); if (!d.opened && (Math.abs(fx - p.x) < 18 && Math.abs(fy - p.y) < 18 || Math.abs(fx - d.hx) < 18 && Math.abs(fy - d.hy) < 18)) return 'drop:' + d.id; }   // a rising orb is also caught where it will hang
    if (S.mode === 'raid' && S.raid) return 'raid';
    return null;
  }
  function tap(tg) {
    var res = 'none';
    if (!tg) return null;
    if (KN.order.indexOf(tg) >= 0) {
      if (S.mode === 'raid') { res = tapRaid(); S.press[tg] = S.T; }
      else if ((S.mode === 'farm' || S.mode === 'boss') && ready(tg) && !S.finisherFired) { S.queued = tg; S.press[tg] = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; }
      else { S.deny[tg] = S.T; res = 'deny'; }
    } else if (tg.indexOf('view:') === 0) { var v = tg.slice(5); S.vpress = S.vpress || {}; S.vpress[v] = S.T; res = setView(v, false); }
    else if (tg === 'chest') res = tapChest();
    else if (tg.indexOf('drop:') === 0) { var id = +tg.slice(5), d = S.drops.filter(function (x) { return x.id === id; })[0]; res = d ? tapDrop(d) : 'gone'; }
    else if (tg === 'raid') res = tapRaid();
    note('tap', tg + ':' + res);
    return res;
  }
  function toArt(e) {
    var r = disp.getBoundingClientRect(), sx = disp.width / r.width, dx = (e.clientX - r.left) * sx, dy = (e.clientY - r.top) * sx, s = camScale();
    return { hx: (dx - OFFX) / KD, hy: dy / KD, fx: CAM.x + dx / s - DX, fy: CAM.y + dy / s - DY - BOB };
  }
  function onDown(e) { sndOk = true; var a = toArt(e); tap(target(a.hx, a.hy, a.fx, a.fy)); }
  function onMove(e) { var a = toArt(e); disp.style.cursor = target(a.hx, a.hy, a.fx, a.fy) ? 'pointer' : 'default'; }
  function onKey(e) { var i = ['1', '2', '3'].indexOf(e.key); if (i >= 0) tap('view:' + VIEWS[i]); }
  function onWheel(e) { var i = VIEWS.indexOf(VIEW) + (e.deltaY > 0 ? 1 : -1); if (i >= 0 && i < 3) tap('view:' + VIEWS[i]); e.preventDefault(); }

  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight; DPR = window.devicePixelRatio || 1;
    HW = clamp(Math.round(H * vw / vh), 240, 340);
    var phone = vw / vh > 1.9, ix = phone ? Math.ceil(0.066 * HW) : 6, iy = phone ? Math.ceil(0.099 * H) : 7;
    HS = { x0: ix, y0: iy, x1: HW - ix, y1: H - iy };
    disp.width = Math.round(vw * DPR); disp.height = Math.round(vh * DPR); KD = disp.height / H; OFFX = Math.round((disp.width - HW * KD) / 2);
    lo.width = HW; lo.height = H; L.imageSmoothingEnabled = false; X.imageSmoothingEnabled = false;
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
    wc = mk(WW, WH); X = wc.getContext('2d'); lo = mk(HW, H); L = lo.getContext('2d');
    layout(); window.addEventListener('resize', layout);
    VIEW = userView = KN.startView; S.ships.push({ kind: 'grunt', from: 0, to: 0, T0: -1, dur: 1, sink: false });
    holdAdd(1, 1, 0); holdAdd(2, 2, 0); S.hold.forEach(function (h) { h.T = -9999; }); S.holdGlow = null;
    window.addEventListener('keydown', onKey); disp.addEventListener('wheel', onWheel, { passive: false });
    KN.order.forEach(function (n) { S.cdEnd[n] = KN.cd0[n]; });
    S.nextRareT = KN.rareFirst;
    disp.addEventListener('pointerdown', onDown); disp.addEventListener('mousemove', onMove);
    // opens already fighting: one boarder on deck, two on the rail
    fillQueue(); var f0 = spawnFoe(-KN.leap); f0.enter = -KN.leap - 10;
    shipBack(); shipFront(); sails(0); sails(1); eShip('grunt', 0); eShip('grunt', 1); bgLayers('dusk'); serpent();
    var first = jobs(hero, ['idle', 'attack', 'cast'], false, TRAIL).concat(FOEIDS.reduce(function (o, id) { return o.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch'], true)); }, []));
    warm(first, function () {
      TOY.ready = true; requestAnimationFrame(frame);
      var later = jobs(hero, ['walkin', 'victory', 'palm'], false, TRAIL).concat(jobs(hero, ['palm'], false, COL.orange), jobs(hero, ['palm'], false, RAR[4].c));
      CREW.forEach(function (h, k) { later = later.concat(jobs(h, ['idle', 'attack', 'walkin', 'victory', 'jump', 'fall', 'downslash'], false, CREWC[k])); });
      later = later.concat(jobs(hero, ['jump', 'fall', 'downslash'], false, TRAIL));
      CREW.forEach(function (h) { ['idle', 'sleep', 'sit', 'cheer', 'walk', 'carry'].forEach(function (an) { for (var k = 0; k < 4; k++) { smallSpr(h, an, k, false); smallSpr(h, an, k, true); } }); });
      warm(later, function () { [0, 0.18, 0.42].forEach(function (j) { buildKing(j, false); buildKing(j, true); }); bgLayers('storm'); shipInk(); inkOf(shipFront(), 'shipF'); eShip('boss', 0); eShip('boss', 1); S.warmDone = true; });
    });
  }

  function advance(ms) { var n = Math.ceil(ms / 16); for (var i = 0; i < n; i++) tick(16); render(); }
  window.TOY = {
    ready: false, knobs: KN,
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    pause: function (on) { S.paused = !!on; if (on) render(); return S.paused; },
    advance: advance,
    view: function (v) { if (v) { var r = setView(v, false); note('tap', 'view:' + v + ':' + r); } return VIEW; },
    shake: function (on) { S.reduceShake = !on; },
    state: function () {
      var dr = {}; S.log.forEach(function (l) { if (l.kind === 'drop') dr[l.n] = (dr[l.n] || 0) + 1; });
      return { mode: S.mode, T: Math.round(S.T), G: Math.round(S.G), kills: S.kills, coins: S.coinTotal, drops: dr, rolled: S.rolled, fruit: S.fruit, bossWon: S.bossWon, raidFired: S.raidFired, raid: S.raid ? { hp: S.raid.hp, chain: S.raid.chain, cuts: S.raid.cuts, fight: S.raid.fight, dead: S.raid.dieT > 0, chest: S.raid.chestOpen > 0, taps: S.raid.taps } : null, book: { r: Object.keys(S.book.r).length, f: Object.keys(S.book.f).length, v: Object.keys(S.book.v).length }, words: S.wordsNow, wordsMax: S.wordsMax || 0, minText: +S.minText.toFixed(1), W: W, KD: +KD.toFixed(3), log: S.log.slice(), ready: KN.order.map(ready), frames: S.fpsN || 0, warm: !!S.warmDone, view: VIEW, userView: userView, cam: { x: R(CAM.x), y: R(CAM.y), w: R(CAM.w), h: R(CAM.h) }, hold: S.hold.length, pile: pileH(), brig: S.brig.slice() };
    },
    words: function () { return S.texts.slice(); },
    minText: function () { return S.minText; },
    resetMinText: function () { S.minText = 999; },
    targets: function () {
      var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width), o = {}, X0 = r.left + OFFX / (disp.width / r.width);
      function at(x, y) { return [X0 + x * k, r.top + y * k]; }
      var fw = W, fs = SAFE; W = HW; SAFE = HS;
      KN.order.forEach(function (n, i) { o[n] = at(icX(i) + IS / 2, icY(i) + IS / 2); });
      VIEWS.forEach(function (v, i) { o['view:' + v] = at(vbX(i) + VB / 2, vbY() + VB / 2); });
      W = fw; SAFE = fs;
      if (S.roll) o.chest = fightToCss(S.roll.cx, GY - 14);
      S.drops.forEach(function (d) { if (!d.opened) { var p = dropItemPos(d); o['drop:' + d.id] = fightToCss(p.x, p.y); } });
      if (S.raid) { var kp = kingPt(5); o.raid = S.raid.dieT > 0 ? fightToCss(raidChestX(), GY - 14) : fightToCss(kp.x, kp.y + 20); }
      return o;
    },
    errors: function () { return P ? P.errors.slice() : []; },
    test: {
      jump: function (ms) { advance(ms); return Math.round(S.T); },
      drop: function (tier, fin) { var f = front(), p = f ? f.posAt(S.G) : { x: FX, y: GY }; makeDrop(p.x, p.y - 30, tier, fin || 0); return true; },
      roll: function () { KN.rollAt = S.T; return true; },
      boss: function () { KN.bossAt = S.T + 4000; KN.bossKills = 0; S.rolled = true; return true; },
      raid: function () { KN.raidAt = S.T; return true; },
      mute: function (on) { S.muteSnd = on; }
    }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
