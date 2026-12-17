/* THE BOARDING CLASH (brief 038, staging idea 2 with idea 4 folded in, toy-maker, 2026-12-14)
   Two ships locked bow to bow, side view. Your ship on the left (gold trim, your sail, your deck gun), theirs on the right, a gap of churning water
   with the low sun in it, a plank and two grappling lines across. Their crew climb out of the hatch and leap the plank one by one; their captain
   waits at the back and swings over on a rope last. Behind the duel the two ships trade cannon fire on their own (holes, splinters, smoke, splashes).
   When the captain falls their ship is shelled, blows up, burns, tilts and sinks; the ship's prize rises in a column that climbs the rarity ladder;
   the next ship of the fleet (visible on the horizon, in the fog) slides in. Every fifth ship is the FLAGSHIP: red sails, and its captain is the boss.
   A W x 144 pixel world (W follows the screen's shape: 312 on a 844 x 390 phone, 256 at 16:9), drawn to a full-screen canvas.
   Game time G (hit-stops freeze it) for the duel; real time T for the ships, cannons, drops and HUD (the stage never freezes, only the duel).
   Copied from ../../cast/deck/toy.js (helpers, sprites, hits, skills, drops, HUD) and changed.
   window.TOY = { ready, state(), pause(on), speed(x), advance(ms), words(), targets(), minText(), test: {...} } */
(function () {
  'use strict';
  var H = 144, W = 312, GY = 100, HZ = 60, WL = 123, HX = 78, FX = 132, BX = 164, OB = 147, EB = 177, PM = 162, OM = 40, GUNX = 22;
  var SAFE = { x0: 21, y0: 15, x1: 291, y1: 129 };
  var P, hero, FOES = {}, SPR = {}, BOSSH = null;
  var disp, D, wc, X, lo, L, KD = 1, OFFX = 0, DPR = 1;
  var TRAIL = '#5FD4FF';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', violetD: '#5A2A9A', paper: '#EFE4C8', rope: '#C8A86C', ropeD: '#7A5E34' };

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    hp: 2, period: 290, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.7, ss: 0.55, sh: 0.8, lightsBetween: 2,   // the deck toy's farming pace
    hop: 260, swing: 560, capHp: 4, capScale: 1.15, climb: 260,   // a boarder's two hops over the plank; the captain's rope swing; his hits
    order: ['style', 'weapon', 'fruit', 'ult'],
    cd: { style: 6500, weapon: 8000, fruit: 5000, ult: 16000 }, cd0: { style: 5200, weapon: 7000, fruit: 3200, ult: 10500 }, autoGrace: 1200,
    coins: [3, 6], shipCoins: 22,                  // coins per kill; coins out of a beaten ship's hold
    crew: { toll: 8, fog: 8, armada: 8 },           // boarders before the captain, per ship look
    fleet: ['toll', 'fog', 'armada', 'toll', 'flag', 'armada', 'fog', 'toll', 'fog', 'flag'],   // the fleet, in order; it repeats
    slide: 700, nextIn: 1100, lockGap: 150, strag: 2, toPlank: 320,   // after a ship is beaten two stragglers still cross (the hero stays busy)       // a new ship slides in for 1.5 s, starting 1.5 s after the last one was beaten
    sinkAt: 1500, sinkDur: 2700, sinkDrop: 92, tilt: 0.34,
    gunOurs: [2600, 3600], gunTheirs: [2100, 3200], missChance: 0.45, holesMax: 7,
    bag: [2, 1, 3, 2, 1, 4, 2, 3, 1, 2, 3, 4],     // rarity of each ship's prize (1 uncommon .. 4 legendary); repeats
    finBag: [0, 0, 'shiny', 0, 0, 'giant', 0, 'golden', 0, 0, 'shiny', 0],
    mythAt: 52000, variantEvery: 1,                // the first prize after this is MYTHICAL (paper-and-ink); one violet boarder per ship from ship 2
    bossHp: 11000, ultSave: 1500, tapHold: 4000,   // the first time a skill is ready it waits this long for a tap (hand + TAP), later 1.2 s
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
  var VLOOK = {
    ghost: { mode: 'tint:#B06CFF:0.45', out: ['#E0C8FF', '#B06CFF'] },
    shadow: { mode: 'tint:#24103A:0.72', out: ['#B06CFF', '#E0C8FF'] },
    brute: { mode: 'tint:#7A3AC0:0.32', out: ['#B06CFF', '#5A2A9A'], scale: 1.18 } };
  var VNAMES = ['ghost', 'shadow', 'brute'];
  /* THE SHIP LOOKS: each enemy family has its own ship. Colours: hull (dark, mid, light), wale stripe, port lids, sail (dark, mid, light), stripe on the sail, flag, emblem. */
  var LOOKS = {
    toll: { crew: ['recruit', 'cadet', 'fencer'], cap: 'officer', hull: ['#3A1418', '#6A2028', '#8E3A3A'], wale: '#E0A83C', lid: '#C98A1C', sail: ['#B89A5A', '#E8D49A', '#FFF4C8'], stripe: '#8E2A30', flag: ['#7A1622', '#B8323A'], mark: '#FFD23C', emblem: 'coin', lamp: null },
    fog: { crew: ['smuggler', 'stalker'], cap: 'lampcharm', hull: ['#16261C', '#2A4A34', '#4A7050'], wale: '#D8C070', lid: '#8A7A3A', sail: ['#9A8850', '#D4BE80', '#F4E2A8'], stripe: '#4A6A3A', flag: ['#14181A', '#2A3236'], mark: '#9AFF8A', emblem: 'lamp', lamp: '#FFC24A', patches: 1 },
    armada: { crew: ['mate', 'bruiser'], cap: 'warder', hull: ['#141C34', '#24345E', '#3A5290'], wale: '#E8ECF4', lid: '#C8D4E4', sail: ['#9AA8C0', '#E4EAF4', '#FFFFFF'], stripe: '#2A4A9A', flag: ['#1C2A5A', '#2E4488'], mark: '#FFFFFF', emblem: 'anchor', lamp: null },
    flag: { crew: [], cap: 'brasswick', hull: ['#16121C', '#2A2234', '#443A52'], wale: '#FFD23C', lid: '#C98A1C', sail: ['#7A1622', '#C8302C', '#FF6A4A'], stripe: '#2A0A10', flag: ['#8A0E1A', '#E8402C'], mark: '#FFF4D8', emblem: 'skull', lamp: '#FF6A3C', big: 1 }
  };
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
    stops: [], freeze: null, events: [], tev: [], shakes: [], flashes: [],
    fx: [], bfx: [], nums: [], coins: [], foes: [], drops: [], act: null, queue: [], balls: [],
    mode: 'farm', kills: 0, coinTotal: 0, bump: -9999, bumpBig: -9999,
    deny: {}, press: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: null, pop: {}, fruit: 'ember',
    string: 0, spawnN: 0, bagI: 0, mythDone: false,
    book: { r: {}, f: {}, v: {} }, bookBump: -9999, bookFly: [], bookOpen: -9999,
    ship: null, wreck: null, fleet: [], fleetI: 0, fleetShiftT: -9999, shipsBeaten: 0, ourHoles: [],
    boss: null, bossDealt: 0, bossWon: 0, finisher: false, finisherFired: false,
    used: {}, firstReady: {}, tapOn: null,
    shout: null, log: [], texts: [], killTimes: [], minText: 999, slowUntil: -1, inkFrom: -1, inkTo: -1, frames: 0
  };
  var RNG = rng(77);
  function note(kind, n) { S.log.push({ T: Math.round(S.T), kind: kind, n: n }); if (S.log.length > 6000) S.log.splice(0, 1000); }
  function addStop(g, d, kind) { if (g < S.G) return; for (var i = 0; i < S.stops.length; i++) if (S.stops[i].s === g) { S.stops[i].d = Math.max(S.stops[i].d, d); if (kind) S.stops[i].kind = kind; return; } S.stops.push({ s: g, d: d, kind: kind || 'hit' }); S.stops.sort(function (a, b) { return a.s - b.s; }); }
  function ev(g, fn) { S.events.push({ g: g, fn: fn }); S.events.sort(function (a, b) { return a.g - b.g; }); }
  function tev(t, fn) { S.tev.push({ t: t, fn: fn }); S.tev.sort(function (a, b) { return a.t - b.t; }); }   // real-time events (ships, cannons)
  function shake(amp, dur, dir) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || (amp * 50 + 60), dir: dir || 'x' }); }
  function flash(col, dur, kind) { S.flashes.push({ T0: S.T, dur: dur, col: col, kind: kind || 'screen' }); }

  /* ============================================================ foes on YOUR deck: they come over the plank (two hops), the captain on a rope, the boss in one leap */
  function Foe(h, x, enter, slide, sx0, sy0, path) { this.h = h; this.x = x; this.enter = enter; this.slide = slide; this.sx0 = sx0; this.sy0 = sy0; this.path = path || 'hop'; this.hits = []; this.death = null; this.scorch = null; this.lift = null; this.hx = -6; this.hy = 30; this.hpLeft = 2; this.vari = null; this.sc = 1; this.gy = GY; }
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90); } return o; };
  Foe.prototype.entry = function (g) {   // position while coming aboard (u 0..1)
    var u = clamp((g - this.enter) / this.slide, 0, 1), x, y;
    if (this.path === 'hop') {
      if (u < 0.5) { var v = u / 0.5; x = lerp(this.sx0, PM, v); y = lerp(this.sy0, GY, v) - Math.sin(Math.PI * v) * 16; }
      else { var v2 = (u - 0.5) / 0.5; x = lerp(PM, this.x, v2); y = GY - Math.sin(Math.PI * v2) * 12; }
    } else if (this.path === 'swing') {   // a pendulum: down over the water, then up and over the bow
      var e = u < 0.85 ? u / 0.85 : 1; x = lerp(this.sx0, this.x, e * e * (3 - 2 * e)); y = lerp(this.sy0 - 6, GY - 20, e) + Math.sin(Math.PI * e) * 20;
      if (u >= 0.85) { var w = (u - 0.85) / 0.15; y = lerp(GY - 20, GY, w * w); }
    } else if (this.path === 'board') { x = lerp(this.sx0, this.x, u); y = lerp(this.sy0, this.gy, u) - Math.sin(Math.PI * u) * (7 + Math.abs(this.sx0 - this.x) * 0.12); }   // a short leap off the gangplank onto your deck
    else { x = lerp(this.sx0, this.x, u); y = lerp(this.sy0, this.gy, u) - Math.sin(Math.PI * u) * (this.big ? 40 : 24); }
    return { x: x, y: y, u: u };
  };
  Foe.prototype.posAt = function (g) {
    var x, y = this.gy, rot = 0, a = (g - this.enter) / this.slide;
    if (a < 1) { var en = this.entry(g); x = en.x; y = en.y; } else x = this.x;
    x += this.big ? Math.min(6, this.kbAt(g)) : this.kbAt(g);
    if (this.lift) y += this.lift(g);
    if (this.vari === 'ghost') y -= 3 + R(Math.sin(g / 260) * 2);
    if (this.death && g >= this.death.g && !this.big) { var s = (g - this.death.g) / 1000, d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; rot = d.spin * s; }
    return { x: x, y: y, rot: rot };
  };
  Foe.prototype.arrive = function () { return this.enter + this.slide; };
  Foe.prototype.tx = function () { return this.x + (this.big ? this.hx : 0); };
  Foe.prototype.gone = function (g) { if (this.big) return this.death && g - this.death.g > 2600; if (!this.death || g < this.death.g) return false; var p = this.posAt(g); return p.x > W + 50 || p.y > H + 60 || p.y < -80 || g - this.death.g > 2500; };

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
    if (o.dmg && !o.noNum) { var ns = o.size || 2, top = p.y - (f.big ? 112 : 78); S.nums.push({ g0: g, x: cx + 8 + (o.num ? o.num[0] : 0), y: Math.max(SAFE.y0 + 8 + ns * 2.5, top - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(shown), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 800 : 480) }); }
    if (o.kill && !f.big) { f.death = { g: g, vx: o.launch ? o.launch[0] : 260, vy: o.launch ? o.launch[1] : -260, spin: o.launch ? o.launch[2] : 9 }; }
    return { x: cx, y: cy };
  }
  /* a kill: the hit, the next boarder comes 10 ms later (or the captain, or nobody: the ship is beaten), the loot on the frame of contact */
  function kill(f, g, o) {
    o.kill = 1; f.doomed = true; f.hpLeft = 0;
    if (f.big) { o.stop = Math.max(o.stop || 0, 260); o.noScale = 1; f.death = { g: g, vx: 0, vy: 0, spin: 0 }; ev(g, function () { bossKilled(f); }); }
    if (f.cap) { o.stop = Math.max(o.stop || 0, 120); o.noScale = 1; o.launch = [180, -520, 14]; }
    var at = hit(f, g, o);
    if (!f.big && !f.cap && S.mode === 'farm') sendNext(g + 10);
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
          if (u > 0.7) continue; c.fillStyle = i % 3 ? '#E8D0A0' : COL.dust; var sz3 = u < 0.35 ? 2 : 1; c.fillRect(R(f.x + dx * 0.5 + f.dir * sp2 * eo(u) * 1.1), R(f.y - 1 - rise * eo(u)), sz3, sz3); }   // solid specks (the old dithered mounds read as dirt)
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
    S.used[name] = 1; S.cdEnd[name] = S.G + KN.cd[name] * (S.mode === 'boss' ? 0.6 : 1); S.pop[name] = S.T; S.lightsSince = 0; note('skill', name === 'fruit' ? S.fruit : name);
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
    var t = KN.ts, b = Math.max(S.G, f.arrive() - R(330 * t)), DASH0 = b + R(190 * t), DASH1 = b + R(265 * t), CUT = b + R(400 * t), tx = f.tx(), END_X = Math.min(OB - 8, tx + 64), HOME0 = b + R(560 * t), END = b + R(760 * t);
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
    if (!short) { addStop(CH, 240, 'hit'); sayShout('TIDE BREAKER', COL.cyanL); ev(CH, function () { note('cutin'); snd('glory', 0.7); }); }
    else { sayShout('TIDE BREAKER', COL.cyanL); ev(b, function () { snd('splash', 0.6); }); }
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    FIN = hits[NH - 1] + R((short ? 140 : 170) * t);
    if (!big) f.lift = function (g) { if (g < IN) return 0; if (g < FIN) return -Math.min(34, (g - IN) * 0.09); if (g < FIN + 20) return -34 + 34 * (g - FIN) / 20; return 0; };
    var lift = function (g) { return f.lift ? f.lift(g) : 0; };
    hits.forEach(function (h, k) { var sd = sides[k % 5], hx = tx + sd[0], hy = GY + sd[1] + lift(h); arcFx(h - 25, hx, hy, false, sd[2], k & 1);
      hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 2, noNum: !big, kb: 0, stop: 22, shake: 2, star: 8, sparks: 5, num: [18 + (k & 1) * 14, 6 - k * 4], numLife: 380, noScale: 1 }); });
    var fx0 = tx, fy0 = GY - (big ? 44 : 30);
    S.fx.push({ type: 'line', g0: FIN - 10, x0: fx0 - 70, y0: fy0 - 70, x1: fx0 + 60, y1: fy0 + 40, w: 5, life: 320, col: COL.pale, deep: COL.cyan });
    finish(f, FIN, { dmg: short ? 999 : 9999, size: short ? 3 : 5, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: short ? 130 : 190, noScale: 1, shake: 8, shakeDur: 450, dir: 'xy', star: 22, starLife: 220, sparks: 22, col: COL.cyanL, launch: [520, -200, 16], num: [-20, -6], numDelay: 70, numLife: 760, canKill: 1 });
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

  /* ============================================================ THE SHIPS: the fleet on the horizon, the ship locked to yours, the wreck going down */
  var Q1 = 22, Q2 = 56;   // where their boarders wait, in the ship's own x (from its bow)
  function refillFleet() { while (S.fleet.length < 5) { S.fleet.push(KN.fleet[S.fleetI % KN.fleet.length]); S.fleetI++; } }
  function shipX(s) { if (!s) return W + 80; if (s.state === 'slide') return R(lerp(W + 70, EB, eo((S.T - s.T0) / KN.slide))); return EB; }
  function shipBob(s) { return s && s.state !== 'slide' ? R(Math.sin(S.T / 640 + s.n) * 1) : 0; }
  function newShip() {
    refillFleet(); var look = S.fleet.shift(); refillFleet(); S.fleetShiftT = S.T;
    S.shipN = (S.shipN || 0) + 1;
    var s = S.ship = { look: look, L: LOOKS[look], T0: S.T, state: 'slide', holes: [], sent: 0, crew: KN.crew[look] || 0, capSent: false, n: S.shipN, fires: [], burnt: false };
    S.queue = []; if (s.crew) S.queue.push(newSpec(s, 0, -9999));
    note('ship', look); snd('splash', 0.35, 0.7);
    if (look === 'flag') { snd('ring_lock', 0.6, 0.6); S.flagIn = S.T; }
    tev(S.T + KN.slide, function () { lockShip(s); });
  }
  function newSpec(s, i, climbT) {
    var L = s.L, id = L.crew[(i * 2 + s.n) % L.crew.length], vari = (s.n >= 2 && i === 2) ? VNAMES[s.n % 3] : null;
    return { id: id, vari: vari, climbT: climbT };
  }
  function lockShip(s) {
    if (S.ship !== s) return;
    s.state = 'locked'; s.lockT = S.T; note('lock', s.look);
    snd('letgo', 0.5, 1.2);
    tev(S.T + KN.lockGap, function () {   // the plank slams down
      shake(3, 180, 'y'); snd('hit', 0.6, 0.6);
      S.bfx.push({ type: 'dust', g0: S.T, x: OB - 6, y: GY, n: 5, dir: -1, seed: s.n, life: 300 });
      S.bfx.push({ type: 'dust', g0: S.T, x: EB + 6, y: GY, n: 5, dir: 1, seed: s.n + 3, life: 300 });
      if (s.look === 'flag') tev(S.T + 300, startBoss); else { var q0 = S.queue[0]; if (q0) { q0.plank = true; q0.moveT = S.T; } tev(S.T + KN.toPlank, function () { S.mode = 'farm'; sendNext(S.G); }); }
    });
    S.nextOurs = S.T + 900; S.nextTheirs = S.T + 1600;
  }
  /* the next one over the plank: a crewman (two hops), or the captain on a rope when the crew is gone */
  function sendNext(enter) {
    var s = S.ship; if (!s) return null;
    var strag = (s.state === 'beaten' || s.state === 'sinking') && s.strag > 0, f;
    if (s.state !== 'locked' && !strag) return null;
    if ((strag || s.sent < s.crew) && S.queue.length) {
      var q = S.queue.shift(), qp = qPos(q, s); if (strag) s.strag--; else { s.sent++; if (s.sent === s.crew) s.capT = S.T; }   // the captain comes out when his last man goes
      f = new Foe(foeH(q.id), FX + (S.spawnN % 2) * 3, Math.max(enter, S.G), KN.hop + (q.plank && S.T - (q.moveT || -9999) >= KN.toPlank ? 0 : 160), qp.x, qp.y, 'board'); f.id = q.id; f.hpLeft = KN.hp; f.vari = q.vari;
      var nq = S.queue[0]; if (nq && !nq.plank) { nq.plank = true; nq.moveT = Math.max(S.T + 60, nq.climbT + KN.climb); }
      var more = strag ? s.strag : s.crew - s.sent; if (more > 0 && !S.queue.length) { var ns = newSpec(s, s.sent + (strag ? 7 : 0), S.T + 140); ns.plank = true; ns.moveT = ns.climbT + KN.climb; S.queue.push(ns); }   // one waits at a time: he climbs out and walks straight onto the gangplank
      if (f.vari) { f.hpLeft = KN.hp + 1; ev(f.arrive(), function () { note('variant'); }); }
    } else if (!s.capSent && !strag && s.sent >= s.crew) {
      s.capSent = true; note('captain', s.look);
      f = new Foe(foeH(s.L.cap), FX, Math.max(enter, S.G) + 80, KN.swing, EB + Q2, GY + shipBob(s), 'swing'); f.id = s.L.cap; f.cap = true; f.hpLeft = KN.capHp; f.sc = KN.capScale;
      f.pivot = { x: EB + 26, y: GY - 52 };
      ev(f.enter, function () { snd('letgo', 0.6, 0.9); });
      ev(f.arrive(), function () { shake(3, 160, 'y'); });
    } else return null;
    S.spawnN++;
    S.fx.push({ type: 'dust', g0: f.arrive(), x: f.x, y: GY, n: 6, dir: 1, seed: S.spawnN, life: 260 }); S.fx.push({ type: 'dust', g0: f.arrive(), x: f.x, y: GY, n: 5, dir: -1, seed: S.spawnN + 9, life: 260 });
    S.foes.push(f); return f;
  }
  /* where a waiting boarder is: on their deck (climbing out of the hatch), hopping up onto the gangplank, walking it, or crouched on it ready to leap */
  function plankY() { return GY - 14; }
  function qPos(q, s) {
    var bx = shipX(s), by = GY + shipBob(s), x0 = bx + Q1, ps = EB - 3, ca = S.T - q.climbT;
    if (!q.plank || S.T < (q.moveT || 0)) return { x: x0, y: by + (ca < KN.climb ? R((1 - eo(ca / KN.climb)) * 34) : 0), anim: ca < KN.climb ? 'jump' : 'idle', climb: ca < KN.climb, sy: by };
    var u = clamp((S.T - q.moveT) / KN.toPlank, 0, 1);
    if (u >= 1) return { x: ps, y: plankY(), anim: 'crouch', sy: plankY() };
    if (u < 0.35) { var v = u / 0.35; return { x: lerp(x0, EB + 8, v), y: lerp(by, plankY(), v) - Math.sin(Math.PI * v) * 8, anim: v < 0.5 ? 'jump' : 'fall', sy: v < 0.5 ? by : plankY() }; }
    var w = (u - 0.35) / 0.65; return { x: lerp(EB + 8, ps, w), y: plankY(), anim: 'walkin', sy: plankY() };
  }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function front() { for (var i = 0; i < S.foes.length; i++) { var f = S.foes[i]; if (!f.doomed && !f.big) return f; } return null; }

  /* their crew is beaten: shelled, the powder room goes up, fire, the prize, the lines snap, it tilts and sinks; the next one slides in */
  function shipBeaten(s, at) {
    if (!s || s.state === 'beaten') return;
    s.state = 'beaten'; s.beatT = S.T; S.lastBeat = S.T; S.shipsBeaten++; S.wreck = s;
    if (s.look !== 'flag' && KN.strag) { s.strag = KN.strag; S.queue = [newSpec(s, 3, -9999)]; S.queue[0].plank = true; S.queue[0].moveT = S.T; tev(S.T + KN.toPlank + 40, function () { sendNext(S.G); }); }
    note('shipdown', s.look);   // (two of her crew still come over, out of the smoke)
    var big = s.look === 'flag', t0 = S.T;
    [200, 380, 560].concat(big ? [700, 840] : []).forEach(function (d, i) { tev(t0 + d, function () { fireOurs(s, i === 0 ? 'hull' : i === 1 ? 'sail' : 'deck', 300); }); });
    tev(t0 + (big ? 1150 : 900), function () {   // the powder room
      var bx = EB + 58, by = GY - 10;
      s.burnt = true; flash(COL.fire, 40, 'screen'); shake(big ? 9 : 6, big ? 700 : 420, 'xy'); snd('thunder', 0.6, 0.8); snd('hit', 0.8, 0.5);
      S.bfx.push({ type: 'ring', g0: S.T, x: bx, y: by, r0: 8, r1: big ? 110 : 80, th: 5, col: COL.fire, col2: COL.pale, life: 520 });
      S.bfx.push({ type: 'pillar', g0: S.T, x: bx, w: big ? 30 : 22, h: big ? 120 : 90, base: GY + 4, seed: 3, life: 700 });
      S.bfx.push({ type: 'parts', g0: S.T, x: bx, y: by, n: big ? 46 : 30, seed: 7, spd: [120, 340], ang: [-3.0, -0.1], grav: 420, life: 1000, cols: [COL.wood, COL.woodD, COL.woodL, COL.fire, s.L.sail[1]], streak: 0.03, size: 2 });
      s.fires = [[30, -2, 0], [74, -4, 120], [50, -70, 260], [112, -2, 380], [52, -46, 500], [44, -74, 600], [140, -4, 700]].map(function (f) { return { x: f[0], y: f[1], T0: S.T + f[2] }; });
      var tier = 0, fin = 0;
      if (big) { tier = 4; fin = 'giant'; } else if (!S.mythDone && S.T >= KN.mythAt) { tier = 5; S.mythDone = true; } else { var bi = S.bagI++ % KN.bag.length; tier = KN.bag[bi]; fin = KN.finBag[bi]; }
      if (!big) makeDrop(bx, by - 20, tier, fin, { hx: R(Math.max(SAFE.x0 + 14, HX - 38)), hy: 46, target: { x: HX, y: GY + 30 } });
      coinBurst(bx, by - 10, KN.shipCoins + (big ? 30 : 0), big ? 4 : 2, 240, 300);
    });
    tev(t0 + KN.sinkAt + (big ? 600 : 0), function () { s.state = 'sinking'; s.sinkT = S.T; S.wreck = s; S.plankFall = S.T; S.ropeSnap = S.T; snd('splash', 0.7, 0.8); snd('letgo', 0.5, 0.7); });
    tev(t0 + KN.sinkAt + (big ? 600 : 0) + 520, function () { S.bfx.push({ type: 'pillar', g0: S.T, x: PM, w: 12, h: 30, base: WL + 2, seed: 2, life: 420, pal: SPLASH }); snd('splash', 0.5, 1.1); });
    tev(t0 + KN.sinkAt + (big ? 600 : 0) + KN.sinkDur, function () { if (S.wreck === s) S.wreck = null; });
    function next() { if (s.strag > 0 || S.queue.length || S.foes.some(function (f) { return !f.doomed && !f.big; })) return tev(S.T + 150, next); if (S.ship === s) S.ship = null; newShip(); }
    tev(t0 + KN.nextIn + (big ? 1400 : 0), next);
  }
  var SPLASH = [['#1E5A8A', 1], ['#4A9AC8', 0.75], ['#A8E0F0', 0.45], ['#FFFFFF', 0.2]];

  /* ============================================================ THE CANNONS: the ships trade fire on their own behind the duel */
  function gunMouth() { var k = S.T - (S.gunKick || -999) < 160 ? -2 : 0; return { x: GUNX + 19 + k, y: GY - 12 }; }
  function fireOurs(s, aim, dur) {
    if (!s) return; var m = gunMouth(), r = rng(S.T | 0), lx, ly;
    aim = aim || (r() < 0.6 ? 'hull' : 'sail');
    if (aim === 'hull') { lx = 26 + r() * 100; ly = 6 + r() * 12; } else if (aim === 'sail') { lx = 38 + r() * 26; ly = -82 + r() * 22; } else { lx = 20 + r() * 60; ly = -10; }
    S.gunKick = S.T; snd('hit', 0.45, 0.45); muzzle(m.x, m.y, 1);
    S.balls.push({ T0: S.T, x0: m.x, y0: m.y, lx: lx, ly: ly, s: s, dur: dur || 560, arc: aim === 'sail' ? 30 : 42, ours: true });
  }
  function fireTheirs(s) {
    if (!s) return; var x0 = shipX(s) - 6, y0 = GY + 12 + shipBob(s), r = rng((S.T | 0) + 5), miss = r() < KN.missChance;
    var x1 = miss ? OB - 30 - r() * 60 : OB - 40 + r() * 30, y1 = miss ? WL + 6 : GY + 8 + r() * 10;
    snd('hit', 0.35, 0.5); muzzle(x0, y0, -1);
    S.balls.push({ T0: S.T, x0: x0, y0: y0, x1: x1, y1: y1, dur: miss ? 420 : 300, arc: miss ? 18 : 8, miss: miss });
  }
  function muzzle(x, y, dir) {
    S.bfx.push({ type: 'star', g0: S.T, x: x, y: y, L: 7, col: COL.fire, life: 90 });
    S.bfx.push({ type: 'puff', g0: S.T, x: x + dir * 4, y: y - 2, dir: dir, seed: S.T | 0, life: 1500 });
  }
  function ballPos(b) { var u = clamp((S.T - b.T0) / b.dur, 0, 1), x1 = b.ours ? shipX(b.s) + b.lx : b.x1, y1 = b.ours ? GY + b.ly + shipBob(b.s) : b.y1; return { x: lerp(b.x0, x1, u), y: lerp(b.y0, y1, u) - Math.sin(Math.PI * u) * b.arc, u: u, x1: x1, y1: y1 }; }
  function cannonLogic() {
    var s = S.ship, live = s && (s.state === 'locked' || s.state === 'slide' && S.T - s.T0 > KN.slide * 0.6);
    if (live && S.T >= (S.nextOurs || 0)) { fireOurs(s); S.nextOurs = S.T + lerp(KN.gunOurs[0], KN.gunOurs[1], RNG()); }
    if (live && s.state === 'locked' && S.T >= (S.nextTheirs || 0)) { fireTheirs(s); S.nextTheirs = S.T + lerp(KN.gunTheirs[0], KN.gunTheirs[1], RNG()); }
    S.balls = S.balls.filter(function (b) {
      if (S.T - b.T0 < b.dur) return true;
      var p = ballPos(b), r = rng((b.T0 | 0) + 9);
      if (b.ours) {   // it lands on their ship: splinters, smoke, a hole that stays
        S.bfx.push({ type: 'star', g0: S.T, x: p.x1, y: p.y1, L: 9, col: COL.fire, life: 110 });
        S.bfx.push({ type: 'parts', g0: S.T, x: p.x1, y: p.y1, n: 12, seed: b.T0 | 0, spd: [80, 220], ang: [-2.9, -0.3], grav: 500, life: 600, cols: b.ly < -20 ? [b.s.L.sail[1], b.s.L.sail[2], COL.pale] : [COL.wood, COL.woodL, b.s.L.hull[2], COL.fire], size: 1, streak: 0.03 });
        S.bfx.push({ type: 'puff', g0: S.T, x: p.x1, y: p.y1, dir: 1, seed: (b.T0 | 0) + 1, life: 1200, dark: 1 });
        if (b.s.holes.length < KN.holesMax) b.s.holes.push({ x: R(b.lx), y: R(b.ly), seed: b.T0 | 0, sail: b.ly < -20 });
        snd('hit', 0.4, 0.6); if (b.s === S.ship && b.s.state === 'locked') shake(1, 90, 'x');
      } else if (b.miss) {   // a splash in front of your hull
        S.bfx.push({ type: 'pillar', g0: S.T, x: p.x1, w: 7, h: 26 + r() * 10, base: WL + 4, seed: b.T0 | 0, life: 460, pal: SPLASH });
        S.bfx.push({ type: 'parts', g0: S.T, x: p.x1, y: WL, n: 10, seed: b.T0 | 0, spd: [60, 160], ang: [-2.6, -0.5], grav: 500, life: 520, cols: ['#A8E0F0', '#FFFFFF'], size: 1 });
        snd('splash', 0.35, 1.3);
      } else {   // it hits your hull (never you): splinters and a patch-able hole
        S.bfx.push({ type: 'star', g0: S.T, x: p.x1, y: p.y1, L: 8, col: COL.fire, life: 100 });
        S.bfx.push({ type: 'parts', g0: S.T, x: p.x1, y: p.y1, n: 10, seed: b.T0 | 0, spd: [80, 200], ang: [-2.8, -0.4], grav: 500, life: 520, cols: [COL.wood, COL.woodL, COL.gold], size: 1 });
        S.ourHoles.push({ x: R(p.x1), y: R(p.y1), T: S.T, seed: b.T0 | 0 }); if (S.ourHoles.length > 5) S.ourHoles.shift();
        shake(2, 120, 'xy'); snd('hit', 0.45, 0.55);
      }
      return false;
    });
  }

  /* ============================================================ THE LOOT: coins on every kill, a prize column on every ship */
  function onKill(f, at) {
    S.kills++; S.killTimes.push(S.T); note('kill', f.cap ? 'captain' : f.id);
    var rc = rng(S.kills * 17 + 3), n = KN.coins[0] + Math.floor(rc() * (KN.coins[1] - KN.coins[0] + 1)) + (f.cap ? 8 : 0);
    coinBurst(at.x, at.y, n, f.cap ? 2 : 1, 130, 240);
    S.fx.push({ type: 'parts', g0: S.G, x: at.x, y: at.y, n: 6, seed: S.kills, spd: [120, 220], ang: [-2.2, -0.9], grav: 500, life: 360, cols: [COL.gold, COL.goldL], size: 1 });
    if (f.vari) { var k = f.vari; if (!S.book.v[k]) { S.book.v[k] = S.T + 600; note('book', 'v:' + k); } }
    if (f.cap) { shipBeaten(S.ship, at); }
  }

  /* ============================================================ THE FLAGSHIP: its captain is the boss; he leaps the gap */
  function startBoss() {
    var s = S.ship; if (!s || s.look !== 'flag') return;
    S.mode = 'boss'; S.finisher = false; S.finisherFired = false; S.bossDealt = 0; note('boss');
    if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; }
    var f = new Foe(BOSSH, BX, S.G + 60, 560, EB + Q2 + 4, GY + shipBob(s), 'leap'); f.gy = plankY(); f.big = 1; f.hx = -34; f.hy = 46; f.id = 'brasswick'; f.hpLeft = 9999;
    S.boss = f; S.foes.push(f); S.nextSkill = 0; S.lightsSince = 0;
    ev(f.arrive(), function () { shake(8, 420, 'y'); snd('hit', 0.8, 0.6); S.fx.push({ type: 'ring', g0: S.G, x: BX - 20, y: GY, r0: 6, r1: 90, th: 3, sq: 0.25, col: COL.dust, life: 420 }); S.fx.push({ type: 'debris', g0: S.G, x: BX - 20, y: GY - 4, n: 16, seed: 4, spd: [120, 280], ang: [-2.9, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 }); });
    KN.order.forEach(function (n, i) { S.cdEnd[n] = S.G + 900 + i * 500; });
    S.cdEnd.ult = S.G + 7000;
  }
  function bossMax() { return KN.bossHp; }
  function bossLeft() { return Math.max(0, bossMax() - S.bossDealt); }
  function ultTotal() { return (44 + 51 + 47 + 58 + 62) + 9999; }
  function bossKilled(f) {
    S.mode = 'bosswin'; S.bossWinT = S.T; S.bossWon++; note('bosswin');
    flash(null, 90, 'invert'); shake(10, 700, 'xy'); snd('glory', 0.7);
    var cx = f.x - 20, cy = GY - 50;
    coinBurst(cx, cy, 40, 5, 280, 300, 0);
    S.fx.push({ type: 'ring', g0: S.G, x: cx, y: cy, r0: 10, r1: 120, th: 6, col: COL.gold, col2: COL.pale, life: 600 });
    S.fx.push({ type: 'parts', g0: S.G, x: cx, y: cy, n: 50, seed: 5, spd: [150, 380], ang: [-3.1, 0.1], grav: 380, life: 900, cols: [COL.gold, COL.orange, COL.pale, COL.fire], streak: 0.03, size: 2 });
    makeDrop(cx, cy, 4, 'giant', { hx: R(Math.max(SAFE.x0 + 14, HX - 38)), hy: 44, noSlow: 1, target: { x: HX, y: GY + 30 } });
    var s = S.ship; tev(S.T + 1300, function () { shipBeaten(s, null); });
    tev(S.T + 2600, function () { S.mode = 'farm'; S.boss = null; S.foes = S.foes.filter(function (q) { return !q.big; }); });
  }

  /* ============================================================ coins and drops (from the deck toy) */
  function coinBurst(x, y, n, val, spread, up, delay) {
    var rc = rng((S.kills + 1) * 131 + n + R(x)); for (var j = 0; j < n; j++) S.coins.push({ g0: S.G + (delay || 0), x: x, y: y, vx: (rc() - 0.4) * (spread || 120), vy: -(up || 230) - rc() * 120, burst: 330 + rc() * 120, fly: 260 + j * Math.max(8, 26 - n), val: val, big: val > 1 });
  }
  /* a drop: it bursts up out of the enemy, hangs in a column that climbs the ladder (white, green, blue...) and stops at the truth, opens, may light up again */
  function makeDrop(x, y, tier, fin, o) {
    o = o || {};
    var STEP = tier >= 3 ? 170 : 140, RISE = 300, hold = [0, 160, 240, 420, 650, 1100][tier], tTop = RISE + tier * STEP, tOpen = tTop + hold, tLuck = fin ? tOpen + 420 : -1, tFly = fin ? tLuck + 820 : tOpen + 560;
    var hx = clamp(o.hx || (FX + 18), SAFE.x0 + 20, SAFE.x1 - 20), hy = o.hy || 46;
    if (tier === 4 && fin === 'golden') fin = 'shiny';   // a gold item cannot turn gold
    var d = { T0: S.T, x0: x, y0: y, hx: hx, hy: hy, tier: tier, fin: fin, RISE: RISE, STEP: STEP, tTop: tTop, tOpen: tOpen, tLuck: tLuck, tFly: tFly, tEnd: tFly + 520, k: -1, opened: false, lit: false, flown: false, target: o.target || null, item: o.item || tier, id: S.dropN = (S.dropN || 0) + 1 };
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
    if (!d.opened && a >= d.tOpen) { d.opened = true; d.openT = S.T; snd(RAR[d.tier].snd, 0.8); if (d.tier >= 4) snd('fanfare', 0.5); shake(2 + d.tier, 200 + d.tier * 60, 'xy'); flash(RAR[d.tier].l, 50 + d.tier * 20, d.tier >= 5 ? 'invert' : 'screen');
      var val = [0, 2, 3, 5, 10, 25][d.tier]; coinBurst(d.hx, d.hy, [0, 5, 8, 12, 18, 30][d.tier], val, 200, 160);
      if (d.target) { coinBurst(d.hx, d.hy, 4, 2, 120, 120); } }
    if (d.fin && !d.lit && a >= d.tLuck + 400) { d.lit = true; d.litT = S.T; var F = FIN[d.fin]; snd('luck_on', 0.8, d.fin === 'shiny' ? 1.26 : d.fin === 'golden' ? 1.12 : 1); snd('hit', 0.6, 0.8); shake(5, 300, 'xy'); flash(F.c, 80, 'screen'); coinBurst(d.hx, d.hy, 10, [0, 2, 3, 5, 10, 25][d.tier] * F.mult, 240, 200); }
    if (!d.flown && a >= d.tFly) { d.flown = true; if (!d.target) { S.bookFly.push({ T0: S.T, x: d.hx, y: d.hy, row: 0, i: d.tier - 1, col: RAR[d.tier].c, fin: d.fin }); } }
    if (a >= d.tFly + 520 && !d.booked && !d.target) { d.booked = true; S.book.r[d.tier] = S.T; if (d.fin) S.book.f[d.fin] = S.T; S.bookBump = S.T; snd('stash', 0.5); }
  }
  function tapDrop(d) { var a = dropAge(d); if (a < d.tOpen) { var sk = d.tOpen - a; d.T0 -= sk; if (d.tier === 5) { S.inkFrom = -1; S.inkTo = -1; } if (d.tier === 4) S.slowUntil = S.T + 200; return 'open'; } return 'seen'; }

  /* ============================================================ the brain */
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function pickHit(f) {
    var q = S.queued; if (q && ready(q) && (f.big || f.arrive() >= S.G - 400)) { S.queued = null; if (KN.order[S.nextSkill] === q) S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(q, f); }
    var n = KN.order[S.nextSkill];
    if (n === 'ult' && f.big && (bossLeft() - ultTotal() < KN.ultSave)) { S.nextSkill = 0; n = KN.order[0]; }
    if (ready(n) && S.G - S.cdEnd[n] >= (n === S.tapSkill && !S.used[n] ? KN.tapHold : KN.autoGrace) && S.lightsSince >= KN.lightsBetween && (f.big || f.cap || f.hpLeft === KN.hp || f.vari)) { S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(n, f); }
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

  /* ============================================================ time */
  function tick(dt) {
    S.T += dt; step(dt * timeScale()); runTev(); brain(); logic(dt);
  }
  function runTev() { var n = 0; while (S.tev.length && S.tev[0].t <= S.T && n++ < 100) { var e = S.tev.shift(); e.fn(); } }
  function logic(dt) {
    S.coins.forEach(function (c) { if (!c.got && S.G >= c.g0 + c.burst + c.fly) { c.got = 1; S.coinTotal += c.val; S.bump = S.T; if (c.big) S.bumpBig = S.T; if ((S.coinTick = (S.coinTick || 0) + 1) % 4 === 0) snd('coins', 0.25, 1 + (S.coinTick % 12) * 0.03); } });
    S.drops.forEach(dropLogic); S.drops = S.drops.filter(function (d) { return dropAge(d) < d.tEnd + 100; });
    cannonLogic();
    if (!S.tapSkill && S.mode === 'farm') KN.order.forEach(function (n) { if (!S.tapSkill && ready(n)) { S.tapSkill = n; S.firstReady[n] = S.T; } });
    var w = S.wreck; if (w && S.T - (w.bubT || 0) > 140) { w.bubT = S.T; var u = (S.T - w.sinkT) / KN.sinkDur; if (u < 0.9) S.bfx.push({ type: 'parts', g0: S.T, x: EB + 10 + RNG() * (W - EB - 10), y: WL + 2, n: 5, seed: S.T | 0, spd: [30, 90], ang: [-2.4, -0.7], grav: 160, life: 600, cols: ['#A8E0F0', '#FFFFFF', '#4A9AC8'], size: 1 }); }
    if ((S.frames = (S.frames || 0) + 1) % 120 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.bfx = S.bfx.filter(function (f) { return f.g0 + (f.life || 300) > S.T - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.coins = S.coins.filter(function (c) { return !c.got; });
      S.foes = S.foes.filter(function (f) { return !f.gone(S.G); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.flashes = S.flashes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.ourHoles = S.ourHoles.filter(function (h) { return S.T - h.T < 12000; });
    }
  }
  function brain() {
    if (S.act && S.G < S.act.end) return;
    S.act = null;
    if (S.mode === 'farm') { var f = front(); if (!f) return; if (f.arrive() > S.G + 600) return; return pickHit(f); }
    if (S.mode === 'boss') {
      var bf = S.boss; if (!bf || bf.death) return;
      if (S.finisherFired) { S.act = { name: 'wait', end: S.G + 100, hero: function (g) { return idle(g); } }; return; }
      if (S.G < bf.arrive() - 300) return;
      if (bossLeft() <= ultTotal() && ready('ult')) { S.finisher = true; S.finisherFired = true; S.nextSkill = 0; note('finisher'); return actSkill('ult', bf); }
      return pickHit(bf);
    }
  }

  /* ============================================================ THE SHIP PICTURES: built once per look, size and state (a sprite each: cheap to port) */
  var SHIPC = {};
  var SOX = 42, SOY = 108, SW = 264, SH = 150;   // local origin (the bow at deck height) inside the ship picture, and its size at scale 1
  function buildShip(look, s, variant, fog) {
    var key = look + '|' + s + '|' + variant + '|' + (fog || 0); if (SHIPC[key]) return SHIPC[key];
    var L = LOOKS[look], c = mk(Math.ceil(SW * s) + 2, Math.ceil(SH * s) + 2), g = c.getContext('2d'), burnt = variant === 'burnt', f1 = variant === 'n1';
    var sailP = burnt ? ['#1E1410', '#3A2418', '#5A3420'] : L.sail, rope = '#2A1E16', r = rng(look.length * 97 + 3);
    function X0(x) { return R((x + SOX) * s); } function Y0(y) { return R((y + SOY) * s); }
    function rect(x, y, w, h, col) { g.fillStyle = col; g.fillRect(X0(x), Y0(y), Math.max(1, R((x + w + SOX) * s) - X0(x)), Math.max(1, R((y + h + SOY) * s) - Y0(y))); }
    function line(x0, y0, x1, y1, w, col) { g.fillStyle = col; pline(g, (x0 + SOX) * s, (y0 + SOY) * s, (x1 + SOX) * s, (y1 + SOY) * s, Math.max(1, R(w * s))); }
    function mast(x, top) { rect(x - 2, top, 5, -top, COL.ink); rect(x - 1, top + 1, 3, -top - 1, L.hull[1] === '#2A2234' ? '#3A2A1C' : COL.woodD); rect(x - 1, top + 1, 1, -top - 1, COL.woodL); }
    function yard(x, y, hw) { rect(x - hw, y - 1, hw * 2, 3, COL.ink); rect(x - hw + 1, y, hw * 2 - 2, 1, COL.wood); }
    function sail(cx, yT, yB, hwT, hwB, bulge, emblem) {   // a square sail filled pixel by pixel (built once), lit from the left (the sun is in the gap)
      var rs = rng(R(cx * 7 + yT));
      for (var y = yT; y <= yB; y++) {
        var fr = (y - yT) / (yB - yT), hw = lerp(hwT, hwB, fr), off = bulge * Math.sin(Math.PI * fr), x0 = cx - hw + R(off * 0.4), x1 = cx + hw + R(off);
        for (var x = x0 - 1; x <= x1 + 1; x++) {
          var edge = x === x0 - 1 || x === x1 + 1 || y === yT || y === yB, col;
          if (burnt) { var inHole = false; for (var hk = 0; hk < 3; hk++) { var hcx = cx - hwB * 0.5 + hk * hwB * 0.5 + (hk - 1) * 3, hcy = yT + (yB - yT) * (0.3 + 0.2 * (hk & 1)), hrx = hwB * 0.22, hry = (yB - yT) * 0.2; if (Math.pow((x - hcx) / hrx, 2) + Math.pow((y - hcy) / hry, 2) < 1) inHole = true; } if (inHole || y > yB - 3 - 2 * Math.sin(x * 0.9)) continue; }   // clean holes and a torn hem (no noise)
          if (edge) col = COL.ink;
          else if (x <= x0 + 1) col = burnt ? sailP[2] : sailP[2];       // the lit edge (sun from the left)
          else if (x >= x1 - 1) col = sailP[0];
          else if (fr > 0.42 && fr < 0.58 && L.stripe && !burnt) col = L.stripe;
          else if ((x - x0) % 7 === 0) col = sailP[0];
          else col = fr < 0.12 || x > x1 - 5 ? sailP[0] : sailP[1];
          rect(x, y, 1, 1, col);
        }
      }
      if (emblem && s >= 0.5 && !burnt) mark(cx + R(bulge * 0.5) - 3, R((yT + yB) / 2) - 3, L.emblem, L.mark);
      if (L.patches && !burnt) for (var k = 0; k < 3; k++) { var px = cx - hwB + 5 + rs() * (hwB * 2 - 14), py = yT + 4 + rs() * (yB - yT - 10); rect(px, py, 5, 4, k & 1 ? sailP[2] : sailP[0]); rect(px, py, 5, 1, COL.ink); }
    }
    var MARKS = { anchor: ['...x...', '..xyx..', '...y...', 'xxxyxxx', '...y...', 'yx.y.xy', '.yyyyy.'], coin: ['..xxx..', '.xyyyx.', 'xyyxyyx', 'xyxxxyx', 'xyyxyyx', '.xyyyx.', '..xxx..'], skull: ['.xxxxx.', 'xyyyyyx', 'xyxyxyx', 'xyyyyyx', '.xyxyx.', '.xxxxx.', '..x.x..'], lamp: ['...x...', '..xxx..', '.xyyyx.', '.xyyyx.', '.xyyyx.', '..xxx..', '...x...'] };
    function mark(x, y, m, col) { var map = MARKS[m]; for (var q = 0; q < 7; q++) for (var p = 0; p < 7; p++) { var ch = map[q][p]; if (ch === '.') continue; rect(x + p, y + q, 1, 1, ch === 'x' ? COL.ink : col); } }
    // masts, yards, sails (main mast first: it is further from you)
    mast(50, -96);   // ONE mast in view (the main mast is off to the right): the horizon behind her stays clear for the waiting fleet
    yard(50, -88, 20); if (L.big) yard(50, -52, 26);
    sail(50, -86, -56, 18, 22, f1 ? 3 : 2, true);
    if (L.big) sail(50, -48, -18, 22, 26, f1 ? 4 : 3, false);

    // rigging
    line(50, -96, -32, -30, 1, rope); line(50, -96, 110, -4, 1, rope);
    [[50, -54, 36, -8], [50, -54, 64, -8]].forEach(function (q) { line(q[0], q[1], q[2], q[3], 1, rope); });
    if (s >= 0.5) for (var yy = -48; yy < -10; yy += 6) { var u = (yy + 54) / 46; rect(R(lerp(50, 36, u)), yy, R(lerp(0, 28, u)) || 1, 1, rope);  }
    // the bulwark (rail) above the deck: the boarders stand in front of it
    for (var x = 4; x < 222; x++) {
      var yr = R(-9 - 5 * Math.pow(Math.max(0, 1 - x / 44), 2)), broken = L.tatter && ((x > 70 && x < 84) || (x > 126 && x < 134));
      if (broken) { rect(x, -3, 1, 3, L.hull[0]); continue; }
      rect(x, yr, 1, 1, COL.ink); rect(x, yr + 1, 1, 1, L.big ? L.wale : L.hull[2]); rect(x, -4, 1, 1, L.hull[0]);
      if (x % 9 === 0) rect(x, yr + 1, 2, -yr - 1, L.hull[0]);
    }
    // the hull: a curved stem at the bow, planks, the wale, gun ports with open lids, a bow chaser
    for (var y = 0; y <= 40; y++) {
      var xl = R(2 + Math.pow(y / 40, 1.5) * 28), col = y <= 2 ? (y === 0 ? '#C8925A' : '#A8743C') : y === 3 ? '#4A2E1A' : (y === 4 || y === 5) ? L.wale : y >= 26 ? L.hull[0] : (y % 5 === 3) ? L.hull[0] : L.hull[1];
      rect(xl, y, 224 - xl, 1, col); rect(xl - 1, y, 1, 1, COL.ink);
      if (y === 4) rect(xl, y, 224 - xl, 1, L.wale);
      if (y === 6) rect(xl, y, 224 - xl, 1, L.hull[0]);
    }
    for (var sx9 = 14; sx9 < 222; sx9 += 11) rect(sx9, 1, 1, 2, '#6A4424');   // deck plank seams
    [44, 82, 120, 158, 196].forEach(function (px) { rect(px, 9, 8, 6, COL.ink); rect(px + 1, 10, 6, 4, look === 'ghost' ? '#1E5A48' : '#0A0608'); if (look === 'ghost') rect(px + 3, 11, 2, 2, L.lamp); rect(px, 7, 8, 2, L.lid); rect(px, 7, 8, 1, COL.ink); });
    rect(11, 9, 8, 6, COL.ink); rect(12, 10, 6, 4, '#0A0608'); rect(-7, 10, 20, 3, '#1A1A22'); rect(-6, 10, 18, 1, '#6A6A7A'); rect(-8, 9, 2, 5, '#1A1A22');
    if (L.barnacle) for (var b = 0; b < 40; b++) rect(R(20 + r() * 200), R(14 + r() * 24), 1, 1, r() < 0.5 ? '#C8D4C8' : '#9AA8A0');
    if (burnt) [[20, 2, 22, 9], [70, 8, 26, 10], [118, 0, 18, 8]].forEach(function (b) { for (var yy2 = 0; yy2 < b[3]; yy2++) { var hw2 = R(b[2] / 2 * Math.sqrt(1 - Math.pow((yy2 - b[3] / 2) / (b[3] / 2), 2))); rect(b[0] - hw2, b[1] + yy2, hw2 * 2, 1, '#140A0A'); } });   // scorch patches, solid
    // figurehead, bowsprit
    rect(-3, -9, 6, 12, COL.ink); rect(-2, -8, 4, 10, L.wale); rect(-2, -8, 1, 10, '#FFF4D8');
    line(6, -8, -34, -32, 4, COL.ink); line(6, -8, -34, -32, 2, COL.wood);
    // flags (they wave: two frames) and lanterns
    if (!burnt) [[50, -96, 16, 1.0]].forEach(function (fl, i) {
      rect(fl[0], fl[1] - 9, 1, 9, COL.ink);
      for (var q = 0; q < fl[2]; q++) { var dy = R(Math.sin(q * 0.55 + (f1 ? 1.7 : 0) + i) * fl[3]), hh = 7 - R(q / fl[2] * 2); rect(fl[0] + 1 + q, fl[1] - 9 + dy, 1, hh, COL.ink); rect(fl[0] + 1 + q, fl[1] - 8 + dy, 1, hh - 2, q > fl[2] * 0.4 && q < fl[2] * 0.7 ? L.mark : (q & 2 ? L.flag[0] : L.flag[1])); }
    });
    else { rect(50, -105, 1, 9, COL.ink); rect(51, -104, 5, 3, '#2A1410'); }
    if (L.lamp && !burnt) [[26, -47], [-30, -27], [74, -47]].forEach(function (lp) { rect(lp[0], lp[1] - 3, 1, 3, rope); rect(lp[0] - 1, lp[1], 3, 5, COL.ink); rect(lp[0], lp[1] + 1, 1, 3, L.lamp); });
    if (fog) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = fog; g.fillStyle = '#9A8AA8'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (variant === 'sil') {   // a dark silhouette with a light rim: the waiting fleet
      var sc0 = buildShip(look, s, 'n0', 0), t0 = mk(sc0.width + 2, sc0.height + 2), tg0 = t0.getContext('2d'); tg0.drawImage(sc0, 1, 1); var id0 = tg0.getImageData(0, 0, t0.width, t0.height), e0 = id0.data, w0 = t0.width, h0 = t0.height, o0 = new Uint8Array(w0 * h0);
      for (var yy0 = 0; yy0 < h0; yy0++) for (var xx0 = 0; xx0 < w0; xx0++) { var a0 = e0[(yy0 * w0 + xx0) * 4 + 3]; if (a0) { o0[yy0 * w0 + xx0] = 2; continue; } if ((xx0 > 0 && e0[(yy0 * w0 + xx0 - 1) * 4 + 3]) || (xx0 < w0 - 1 && e0[(yy0 * w0 + xx0 + 1) * 4 + 3]) || (yy0 > 0 && e0[((yy0 - 1) * w0 + xx0) * 4 + 3]) || (yy0 < h0 - 1 && e0[((yy0 + 1) * w0 + xx0) * 4 + 3])) o0[yy0 * w0 + xx0] = 1; }
      for (var i0 = 0; i0 < w0 * h0; i0++) { if (!o0[i0]) continue; var cc = o0[i0] === 2 ? [38, 24, 52] : [255, 196, 140]; e0[i0 * 4] = cc[0]; e0[i0 * 4 + 1] = cc[1]; e0[i0 * 4 + 2] = cc[2]; e0[i0 * 4 + 3] = 255; }
      tg0.putImageData(id0, 0, 0); SHIPC[key] = t0; return t0; }
    if (variant === 'ink') { var t = mk(c.width, c.height), tg = t.getContext('2d'); tg.drawImage(buildShip(look, s, 'n0', 0), 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = COL.ink; tg.fillRect(0, 0, c.width, c.height); SHIPC[key] = t; return t; }
    SHIPC[key] = c; return c;
  }
  function lampPts(look) { return LOOKS[look].lamp ? [[26, -45], [-30, -25], [74, -45]] : []; }
  function hole(c, x, y, seed, sail) {   // a cannon hole: dark centre, splintered light rim
    var r = rng(seed); c.fillStyle = COL.ink; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5);
    c.fillStyle = sail ? '#3A2A20' : '#0A0608'; c.fillRect(x - 1, y - 1, 3, 3);
    c.fillStyle = sail ? COL.pale : COL.woodL; for (var i = 0; i < 4; i++) c.fillRect(x - 3 + R(r() * 6), y - 3 + R(r() * 6), 1, 1);
  }
  function fire(c, x, y, seed, age, big) {   // a flame in three frames, with its smoke (drawn shapes: a three-frame flame sheet in Roblox)
    if (age < 0) return; var gs = Math.min(1, age / 300) * (big ? 1.4 : 1), fr = Math.floor((S.T + seed * 37) / 90) % 3, h = R((9 + [0, 3, 1][fr]) * gs), hw = 3.5 * gs;
    for (var i = 0; i < 4; i++) { var a2 = (S.T + seed * 97 + i * 600) % 2400, u = a2 / 2400; c.fillStyle = i & 1 ? '#2A2430' : '#4A4050'; disc(c, x + u * 16 + Math.sin(u * 6 + seed) * 2, y - h - u * 54, (1.5 + u * 6 * gs) * (u > 0.75 ? (1 - u) * 4 : 1), 1); }
    var cols = [COL.redD, COL.red, COL.orange, COL.fire, COL.pale];
    for (var k = 0; k < 4; k++) { var hh = R(h * (1 - k * 0.22)), ww = Math.max(1, R(hw * (1 - k * 0.25))); c.fillStyle = cols[k]; for (var r2 = 0; r2 < hh; r2++) { var w2 = Math.max(0, R(ww * Math.pow(1 - r2 / hh, 0.7))), wob = ((r2 + fr) % 3) - 1; c.fillRect(R(x - w2 + wob * (r2 > hh / 2 ? 1 : 0)), R(y - r2), 2 * w2 + 1, 1); } }
    c.fillStyle = COL.pale; c.fillRect(R(x), R(y - 1), 1, 2);
  }
  /* the enemy ship (or the wreck), with its holes, fires and lantern glow; sinking = tilt about the stern + drop, under the near water */
  function drawEnemy(c, s, ink) {
    if (!s) return;
    var x = shipX(s), y = shipBob(s), im, fr = (Math.floor(S.T / 420) + s.n) & 1, rot = 0, drop = 0;
    if (s.state === 'sinking') { var u = clamp((S.T - s.sinkT) / KN.sinkDur, 0, 1); rot = KN.tilt * eo(Math.min(1, u * 1.4)); drop = KN.sinkDrop * ei(u) + (s.look === 'flag' ? 10 * u : 0); }
    im = ink ? buildShip(s.look, 1, 'ink', 0) : buildShip(s.look, 1, s.burnt ? 'burnt' : fr ? 'n1' : 'n0', 0);
    c.save();
    if (rot || drop) { var px = x + 150, py = GY + 22; c.translate(px, py + drop); c.rotate(rot); c.translate(-px, -py); }
    c.drawImage(im, x - SOX, GY + y - SOY);
    if (!ink) {
      s.holes.forEach(function (h) { hole(c, x + h.x, GY + y + h.y, h.seed, h.sail); });
      lampPts(s.look).forEach(function (lp, i) { if (s.burnt) return; var on = (Math.floor(S.T / 130) + i) % 5 !== 0; c.fillStyle = s.L.lamp; ring(c, x + lp[0], GY + y + lp[1], on ? 4 : 3, 1, 1, 0.5); });
      s.fires.forEach(function (f, i) { fire(c, x + f.x, GY + y + f.y, i * 13 + s.n, S.T - f.T0, s.look === 'flag'); });
    }
    c.restore();
  }
  /* the fleet on the horizon: the next ships wait in the fog, the flagship among them; when a ship goes down they all move up a place */
  var FLEETS = [[0.735, 0.19, 0.08], [0.80, 0.165, 0.18], [0.86, 0.145, 0.28], [0.915, 0.13, 0.38]];
  /* THE FLEET on the horizon: dark ships against the bright sky, coming one by one; the big red FLAGSHIP is always the last of them */
  function miniShip(c, x, y, flag, bob) {
    var k = flag ? 1.5 : 1, hull = flag ? '#120A10' : '#1E1428', sail = flag ? '#D0342C' : '#3A2C48', edge = flag ? '#FF7A5A' : '#5E4C72';
    y += bob; function r(a, b, w, h, col) { c.fillStyle = col; c.fillRect(R(x + a * k), R(y + b * k), Math.max(1, R(w * k)), Math.max(1, R(h * k))); }
    for (var q = 0; q < 4; q++) r(-8 + (q > 1 ? q - 1 : 0), -4 + q, 15 - (q > 1 ? q - 1 : 0), 1, hull);   // hull, bow to the left (toward you)
    r(-10, -6, 3, 1, hull); r(0, -19, 1, 15, hull);                                                      // bowsprit, mast
    r(-4, -17, 8, 8, sail); r(-4, -17, 8, 1, edge); r(-4, -17, 1, 8, edge); r(-3, -8, 7, 1, hull);    // the square sail, lit edge
    if (flag) { r(-1, -15, 3, 3, '#FFF4D8'); r(0, -14, 1, 1, hull); r(-1, -12, 1, 1, '#FFF4D8'); r(1, -12, 1, 1, '#FFF4D8'); }   // a skull on the red sail
    r(1, -21, 4, 2, flag ? ((Math.floor(S.T / 300) & 1) ? COL.red : '#FF7A5A') : '#5E4C72');           // flag
  }
  function drawFleet(c) {
    var sh = clamp((S.T - S.fleetShiftT) / 1400, 0, 1), k, list = [];
    for (k = 0; k < S.fleet.length && list.length < 6; k++) { list.push(S.fleet[k]); if (S.fleet[k] === 'flag') break; }
    var n = list.length, x0 = EB + 40, x1 = W - SAFE.x0 * 0.5 - 14, step = n > 1 ? Math.min(17, (x1 - x0) / (n - 1)) : 0, p = eo(sh);
    for (k = n - 1; k >= 0; k--) miniShip(c, x0 + k * step + (1 - p) * step, HZ + 2, list[k] === 'flag', R(Math.sin(S.T / 700 + k * 1.7) * 0.6));
  }

  /* ============================================================ THE WORLD: a sunset sky, the sun low in the gap between the bows, fog, the fleet, a moving sea */
  var BG = null, CLOUD = null, OURS = [], OURINK = null, FWAVE = null, FOAM = [], GLIT = [], FOG = null;
  var SKY = ['#1A1438', '#261A48', '#3A2456', '#5A2E5E', '#86385A', '#B4504E', '#DC7444', '#F4A048'];
  function buildWorld() {
    var i, x, y, r = rng(31);
    BG = mk(W, H); var b = BG.getContext('2d'), bh = HZ / SKY.length;
    SKY.forEach(function (col, k) { b.fillStyle = col; b.fillRect(0, R(k * bh), W, R(bh) + 1); });   // solid bands (no checker seams)
    b.fillStyle = '#E8D8F8'; for (i = 0; i < 22; i++) b.fillRect(R(r() * W), R(r() * HZ * 0.35), 1, 1);
    // the sun: low in the gap, a halo of dithered light
    b.fillStyle = '#F8B458'; disc(b, PM, HZ - 5, 19, 1); b.fillStyle = '#FCC870'; disc(b, PM, HZ - 5, 14, 1);
    b.fillStyle = '#FFE9A8'; disc(b, PM, HZ - 5, 10, 1); b.fillStyle = '#FFF8DC'; disc(b, PM - 1, HZ - 6, 7, 1);
    b.fillStyle = SKY[7]; for (i = 0; i < 3; i++) b.fillRect(PM - 14, HZ - 9 + i * 3, 29, 1);
    // rays from the sun (a still picture; it breathes by fading)
    // far islands on the left
    b.fillStyle = '#4A2448'; for (x = 0; x < W * 0.42; x++) { var hh = R(Math.max(0, 7 * Math.sin(x / 26) + 5 * Math.sin(x / 9 + 1) + 2)); if (hh > 0) b.fillRect(x, HZ - hh, 1, hh); }
    b.fillStyle = '#6A3050'; for (x = 0; x < W * 0.3; x++) { var h2 = R(Math.max(0, 4 * Math.sin(x / 15 + 2) + 1)); if (h2 > 0) b.fillRect(x, HZ - h2, 1, h2); }
    // the sea, far to near; the sun's path on it
    var SEA = [['#C86A50', 2], ['#8A4A5A', 3], ['#4A3A66', 5], ['#2C3466', 10], ['#1E2C5C', 20], ['#16244E', 40]]; y = HZ;
    SEA.forEach(function (sb, k) { b.fillStyle = sb[0]; b.fillRect(0, y, W, H - y); y += sb[1]; });
    b.fillStyle = '#7A4A6A'; for (i = 0; i < 40; i++) b.fillRect(R(r() * W), HZ + 2 + R(r() * 8), 3 + R(r() * 6), 1);
    // clouds (a slow layer, lit from below)
    CLOUD = mk(512, 44); var cg = CLOUD.getContext('2d'), rc = rng(44);
    for (i = 0; i < 7; i++) { var cx = rc() * 512, cy = 10 + rc() * 22, cw = 18 + rc() * 34; for (var k = 0; k < 5; k++) { var bx = cx + (k - 2) * cw * 0.3, by = cy - Math.sin(k / 4 * Math.PI) * 5, br = 4 + Math.sin(k / 4 * Math.PI) * 5; for (var rep = -512; rep <= 512; rep += 512) { cg.fillStyle = '#C8605A'; disc(cg, bx + rep, by + 1, br, 1); cg.fillStyle = '#5A3468'; disc(cg, bx + rep - 1, by - 1, br - 1, 1); } } }
    // fog bank on the right horizon (two layers)
    FOG = mk(512, 26); var fg = FOG.getContext('2d'), rf = rng(9);
    for (x = 0; x < 512; x++) { var t1 = R(9 + 3 * Math.sin(x / 512 * Math.PI * 8) + 2 * Math.sin(x / 512 * Math.PI * 22)), t2 = t1 + 3; fg.fillStyle = '#B87A86'; fg.fillRect(x, t1, 1, 26 - t1); fg.fillStyle = '#9A6A80'; fg.fillRect(x, t2, 1, 26 - t2); }   // haze as two solid bands with a wavy top
    // the near water (a strip that tiles and scrolls), the foam in the gap and the sun's glitter: three frames each
    FWAVE = mk(128, H - WL + 4); var wg = FWAVE.getContext('2d');
    wg.fillStyle = '#1E3A6A'; wg.fillRect(0, 3, 128, H); wg.fillStyle = '#16284E'; wg.fillRect(0, 12, 128, H);
    for (x = 0; x < 128; x++) { var cy2 = R(2 + Math.sin(x / 128 * Math.PI * 6) * 1.5 + Math.sin(x / 128 * Math.PI * 14) * 0.7); wg.fillStyle = '#4A82B8'; wg.fillRect(x, cy2, 1, 1); wg.fillStyle = '#2A5A92'; wg.fillRect(x, cy2 + 1, 1, 2); if (Math.sin(x / 128 * Math.PI * 6) > 0.6) { wg.fillStyle = '#B8E0F0'; wg.fillRect(x, cy2 - 1, 1, 1); } }
    wg.fillStyle = '#2A5A92'; for (i = 0; i < 18; i++) wg.fillRect(R(r() * 120), 7 + R(r() * 14), 4 + R(r() * 6), 1);
    for (k = 0; k < 3; k++) {
      var fo = mk(EB - OB + 30, 8), fog2 = fo.getContext('2d'), rr = rng(k * 7 + 1);
      for (i = 0; i < 40; i++) { fog2.fillStyle = rr() < 0.5 ? '#FFFFFF' : '#A8E0F0'; fog2.fillRect(R(rr() * fo.width), R(rr() * 6), 1 + R(rr() * 3), 1); }
      FOAM[k] = fo;
      var gl = mk(24, WL - HZ), gg = gl.getContext('2d'), rg = rng(k * 11 + 2);
      for (y = 0; y < gl.height; y += 2) { var spread = 2 + y * 0.18, n2 = 1 + (y > 20 ? 1 : 0); for (i = 0; i < n2; i++) { if (rg() < 0.35) continue; gg.fillStyle = y < 10 ? '#FFF0B0' : rg() < 0.5 ? '#FFC870' : '#E8885A'; gg.fillRect(R(12 + (rg() - 0.5) * spread * 2), y, 2 + R(rg() * 3), 1); } }
      GLIT[k] = gl;
    }
    // YOUR SHIP: gold trim (gold = yours), your sail with the sun on it, a lantern, the bowsprit over the gap. Two frames (the sail breathes).
    OURS = [0, 1].map(function (f1) { var c = mk(W, H), g = c.getContext('2d');
      function rect(x, y, w, h, col) { g.fillStyle = col; g.fillRect(R(x), R(y), w, h); }
      var HL = ['#3E2616', '#6B4428', '#9A6438'], GOLDW = '#E8B040', top = 6;
      // mast and yards
      rect(OM - 2, top, 5, GY - top, COL.ink); rect(OM - 1, top + 1, 3, GY - top, COL.woodD); rect(OM - 1, top + 1, 1, GY - top, COL.woodL);
      rect(OM - 26, 13, 52, 3, COL.ink); rect(OM - 25, 14, 50, 1, COL.wood);
      rect(OM - 30, 53, 60, 3, COL.ink); rect(OM - 29, 54, 58, 1, COL.wood);
      // the sail: cream, lit on its right (toward the sun), a gold sun on it
      for (var y = 16; y <= 52; y++) { var fr = (y - 16) / 36, hw = lerp(24, 28, fr), off = (f1 ? 4 : 3) * Math.sin(Math.PI * fr), x0 = R(OM - hw - off), x1 = R(OM + hw - off * 0.4);
        rect(x0 - 1, y, 1, 1, COL.ink); rect(x1 + 1, y, 1, 1, COL.ink);
        for (var x = x0; x <= x1; x++) rect(x, y, 1, 1, y === 16 || y === 52 ? COL.ink : x >= x1 - 1 ? '#FFF8E0' : x <= x0 + 2 ? '#A8987A' : (x - x0) % 7 === 0 && (y & 1) ? '#C8B898' : fr < 0.1 ? '#C8B898' : '#E8DCBC'); }
      var sx = R(OM - (f1 ? 2 : 1)), sy = 34; g.fillStyle = COL.ink; disc(g, sx, sy, 7, 1); g.fillStyle = COL.goldD; disc(g, sx, sy, 6, 1); g.fillStyle = COL.gold; disc(g, sx - 1, sy - 1, 4, 1); g.fillStyle = COL.goldL; rect(sx - 2, sy - 3, 2, 1, COL.goldL);
      for (var k2 = 0; k2 < 8; k2++) { var an = k2 / 8 * Math.PI * 2; g.fillStyle = COL.goldD; pline(g, sx + Math.cos(an) * 8, sy + Math.sin(an) * 8, sx + Math.cos(an) * 10, sy + Math.sin(an) * 10, 1); }
      // our flag, gold, at the top
      rect(OM, top - 8, 1, 8, COL.ink); for (var q = 0; q < 13; q++) { var dy = R(Math.sin(q * 0.55 + (f1 ? 1.7 : 0)) * 0.9); rect(OM + 1 + q, top - 8 + dy, 1, 7, COL.ink); rect(OM + 1 + q, top - 7 + dy, 1, 5, q > 4 && q < 8 ? COL.pale : (q & 2 ? COL.gold : COL.goldD)); }
      // shrouds
      g.fillStyle = '#2A1E16'; pline(g, OM, 56, OM - 16, GY - 8, 1); pline(g, OM, 56, OM + 16, GY - 8, 1);
      for (y = 62; y < GY - 8; y += 6) { var u = (y - 56) / (GY - 64); g.fillRect(R(OM - 16 * u), y, R(32 * u) || 1, 1); }
      // the bulwark (rail) and the hull
      for (x = -2; x < OB - 2; x++) { var yr = R(-9 - 5 * Math.pow(Math.max(0, 1 - (OB - x) / 44), 2)); rect(x, GY + yr, 1, 1, COL.ink); rect(x, GY + yr + 1, 1, 1, GOLDW); rect(x, GY - 4, 1, 1, HL[0]); if ((OB - x) % 9 === 0) rect(x, GY + yr + 1, 2, -yr - 1, HL[0]); }
      for (y = 0; y <= H - GY; y++) { var xr = R(OB - 2 - Math.pow(Math.min(1, y / 40), 1.5) * 28), col = y <= 2 ? (y === 0 ? '#D8A266' : '#B07A40') : y === 3 ? '#3E2616' : (y === 4 || y === 5) ? GOLDW : y >= 26 ? HL[0] : (y % 5 === 3) ? HL[0] : HL[1];
        rect(-2, GY + y, xr + 2, 1, col); rect(xr, GY + y, 1, 1, COL.ink); if (y === 6) rect(-2, GY + y, xr + 2, 1, HL[0]); }
      for (x = OB - 9; x > -2; x -= 11) rect(x, GY + 1, 1, 2, '#6A4424');   // deck plank seams
      [OB - 44, OB - 82, OB - 120, OB - 158, OB - 196].forEach(function (px) { if (px < -8) return; rect(px, GY + 9, 8, 6, COL.ink); rect(px + 1, GY + 10, 6, 4, '#0A0608'); rect(px, GY + 7, 8, 2, COL.goldD); rect(px, GY + 7, 8, 1, COL.ink); });
      rect(OB - 3, GY - 9, 6, 12, COL.ink); rect(OB - 2, GY - 8, 4, 10, GOLDW); rect(OB + 1, GY - 8, 1, 10, COL.pale);
      g.fillStyle = COL.ink; pline(g, OB - 6, GY - 8, OB + 16, GY - 30, 4); g.fillStyle = COL.wood; pline(g, OB - 6, GY - 8, OB + 16, GY - 30, 2);
      return c; });
    OURINK = mk(W, H); var og = OURINK.getContext('2d'); og.drawImage(OURS[0], 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = COL.ink; og.fillRect(0, 0, W, H);
  }
  function drawBack(c, ox, oy) {
    c.drawImage(BG, ox, oy);
    var cx = -((S.T * 0.004) % 512); c.drawImage(CLOUD, R(cx) + ox, 4 + oy); c.drawImage(CLOUD, R(cx) + 512 + ox, 4 + oy);
    var fx = -((S.T * 0.006) % 512); c.globalAlpha = 0.6; c.drawImage(FOG, R(fx) + ox, HZ - 20 + oy); c.drawImage(FOG, R(fx) + 512 + ox, HZ - 20 + oy); c.globalAlpha = 1;
    c.drawImage(GLIT[Math.floor(S.T / 160) % 3], PM - 12 + ox, HZ + oy);
    var wr = rng(9); for (var i = 0; i < 26; i++) { var y = HZ + 3 + Math.floor(wr() * (WL - HZ - 4)), sp = 0.4 + (y - HZ) / 40, x = ((wr() * 600 - S.T * 0.01 * sp) % (W + 40) + W + 40) % (W + 40) - 22; c.fillStyle = (i & 1) ? '#3A5A90' : '#5A4A7A'; c.fillRect(R(x) + ox, y + oy, 4 + (i % 4) * 3, 1); }
    drawFleet(c);
    var fx2 = -((S.T * 0.011) % 512); c.drawImage(FOG, R(fx2) + 256 + ox, HZ - 7 + oy); c.drawImage(FOG, R(fx2) + 768 + ox, HZ - 7 + oy);
  }
  function drawOurs(c, ink) {
    c.drawImage(ink ? OURINK : OURS[Math.floor(S.T / 420) & 1], 0, 0);
    if (ink) return;
    S.ourHoles.forEach(function (h) { if (S.T - h.T < 11000 || (Math.floor(S.T / 120) & 1)) hole(c, h.x, h.y, h.seed, false); });
    var ly = 64, lx = OM + 6, fl = (Math.floor(S.T / 90) % 5);   // the lantern on your mast
    c.fillStyle = COL.ink; c.fillRect(lx - 3, ly - 1, 7, 9); c.fillStyle = fl === 2 ? COL.goldL : COL.fire; c.fillRect(lx - 2, ly, 5, 7); c.fillStyle = COL.pale; c.fillRect(lx, ly + 2 + (fl & 1), 1, 3);
    // your deck gun (it recoils when it fires)
    var k = S.T - (S.gunKick || -999) < 160 ? -2 : 0, gx = GUNX + k + (S.T - (S.denyGun || -9999) < 240 ? [1, -1, 1, 0][Math.floor((S.T - S.denyGun) / 60)] : 0), m = gunMouth();
    c.fillStyle = COL.ink; c.fillRect(gx - 1, GY - 7, 16, 8); c.fillStyle = COL.wood; c.fillRect(gx, GY - 6, 14, 5); c.fillStyle = COL.woodL; c.fillRect(gx, GY - 6, 14, 1);
    [gx + 3, gx + 11].forEach(function (wx) { c.fillStyle = COL.ink; disc(c, wx, GY - 1, 2, 1); c.fillStyle = COL.woodD; c.fillRect(wx - 1, GY - 2, 2, 2); });
    c.fillStyle = COL.ink; pline(c, gx + 2, GY - 7, m.x, m.y, 5); c.fillStyle = '#3A3A48'; pline(c, gx + 2, GY - 7, m.x, m.y, 3); c.fillStyle = '#7A7A8A'; pline(c, gx + 3, GY - 9, m.x, m.y - 1, 1);
    c.fillStyle = COL.ink; c.fillRect(m.x - 1, m.y - 2, 3, 4);
    var dg = S.T - (S.denyGun || -9999); if (dg < 360) { c.fillStyle = (Math.floor(dg / 60) & 1) ? COL.pale : COL.smokeL; ring(c, m.x, m.y, 3 + dg / 50, 1, 1, dg > 200 ? 0.5 : 1); c.fillStyle = COL.smokeL; disc(c, m.x + 2, m.y - 3 - dg / 40, 1.5, 1); }   // still reloading: a wisp at the mouth
  }
  function drawLines(c) {   // the plank and the grappling lines: they hold the two ships together, and snap when theirs goes down
    var s = S.ship && S.ship.state !== 'slide' ? S.ship : S.wreck; if (!s || s.state === 'slide') return;
    var ex = shipX(s), ey = shipBob(s), la = S.T - (s.lockT || -9999), pf = s === S.wreck && S.plankFall ? (S.T - S.plankFall) / 520 : -1;
    if (pf >= 1) return;
    // grappling lines (thrown from their side; a hook on yours)
    var th = clamp(la / 220, 0, 1), snap = s.state === 'sinking' ? clamp((S.T - s.sinkT) / 400, 0, 1) : 0;
    [[ex + 4, GY - 10 + ey, OB - 6, GY - 8, 3], [ex + 42, GY - 44 + ey, OB - 22, GY - 9, 7]].forEach(function (l, i) {
      var x1 = lerp(l[0], l[2], th), y1 = lerp(l[1], l[3], th), n = 12, px = l[0], py = l[1];
      for (var k = 1; k <= n; k++) { var u = k / n; if (snap > 0 && Math.abs(u - 0.5) < 0.08) { px = null; continue; }
        var sag = Math.sin(Math.PI * u) * l[4] + (snap > 0 ? snap * 30 * Math.sin(Math.PI * Math.min(1, u < 0.5 ? u * 2 : (1 - u) * 2)) : 0), qx = lerp(l[0], x1, u), qy = lerp(l[1], y1, u) + sag;
        if (px !== null) { c.fillStyle = COL.ropeD; pline(c, px, py + 1, qx, qy + 1, 1); c.fillStyle = COL.rope; pline(c, px, py, qx, qy, 1); } px = qx; py = qy; }
      if (th >= 1 && !snap) { c.fillStyle = COL.ink; c.fillRect(l[2] - 1, l[3] - 1, 3, 5); c.fillStyle = '#8A8A9A'; c.fillRect(l[2], l[3], 1, 3); c.fillRect(l[2] - 2, l[3] + 2, 2, 1); }
    });
    // THE GANGPLANK: a wide board laid across both rails (top at plankY), with cleats; it drops in when the ships lock and falls when theirs goes down
    var py0 = plankY(), dropIn = la < KN.lockGap ? 1 - ei(la / KN.lockGap) : 0, x0 = OB - 12, y0 = py0, x1b = ex + 12, y1b = py0 + ey - dropIn * 26;
    if (pf >= 0) { y1b = lerp(py0 + ey, WL + 8, ei(pf)); y0 = py0 + ei(Math.max(0, pf - 0.3) / 0.7) * 30; x0 += pf * 6; }
    var n2 = Math.max(1, R(x1b - x0));
    for (var k2 = 0; k2 <= n2; k2++) { var u2 = k2 / n2, gx = R(lerp(x0, x1b, u2)), gy = R(lerp(y0, y1b, u2));
      c.fillStyle = COL.ink; c.fillRect(gx, gy - 1, 1, 7);
      if (k2 > 0 && k2 < n2) { c.fillStyle = '#C8925A'; c.fillRect(gx, gy, 1, 1); c.fillStyle = '#A8743C'; c.fillRect(gx, gy + 1, 1, 1); c.fillStyle = COL.wood; c.fillRect(gx, gy + 2, 1, 2); c.fillStyle = COL.woodD; c.fillRect(gx, gy + 4, 1, 1); if (k2 % 7 === 3) { c.fillStyle = '#5A3A22'; c.fillRect(gx, gy, 1, 2); } } }  }
  function drawNearWater(c, ox) {   // the closest layer: the near sea over every hull, foam in the gap
    var w = FWAVE.width, o1 = -((S.T * 0.02 + ox * 1.3) % w); for (var x = R(o1) - w; x < W + w; x += w) c.drawImage(FWAVE, x, WL - 3);
    c.drawImage(FOAM[Math.floor(S.T / 110) % 3], OB - 15, WL - 2);
    var gl = Math.floor(S.T / 140) % 3; c.fillStyle = gl === 1 ? '#FFC870' : '#E8885A'; for (var i = 0; i < 6; i++) c.fillRect(PM - 8 + ((i * 7 + gl * 3) % 16), WL + 3 + i * 3, 3 + (i % 3), 1);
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
  /* THE FOUR SKILL BUTTONS: the chunky icon kit (icons.js, copied from pages/lab/icons/chunky/) on a button plate with a lip.
     READY = gold rim; COOLING = grey icon with a dark wedge for the time left; the FIRST time each is ready: a gold plate, a hand and TAP. */
  var IS = 26, ICN = 20, KIT = { style: 'fist', weapon: 'sword', fruit: 'fruit', ult: 'ult' }, ICC = {};
  function icX(i) { return SAFE.x0 + i * (IS + 5); }
  function icY() { return SAFE.y1 - IS; }
  function kitIcon(n, grey) { var key = n + (grey ? 'g' : ''); if (ICC[key]) return ICC[key]; var r = window.ICONKIT.render(KIT[n], 'A', ICN, grey ? { grey: 1 } : {}), c = mk(ICN, ICN); c.getContext('2d').putImageData(new ImageData(r.px, ICN, ICN), 0, 0); return (ICC[key] = c); }
  function wedgeIcon(n, u) {   // the cooling icon: grey, the time left as a dark clockwise wedge (24 steps, cached: a 24-frame strip in Roblox)
    var q = Math.round(u * 24), key = n + 'w' + q; if (ICC[key]) return ICC[key];
    var c = mk(ICN, ICN), g = c.getContext('2d'); g.drawImage(kitIcon(n, true), 0, 0); var d = g.getImageData(0, 0, ICN, ICN), h = ICN / 2;
    for (var py = 0; py < ICN; py++) for (var px2 = 0; px2 < ICN; px2++) { var a = (Math.atan2(px2 + 0.5 - h, -(py + 0.5 - h)) / (2 * Math.PI) + 1) % 1; if (a >= 1 - q / 24) { var o = (py * ICN + px2) * 4; if (d.data[o + 3]) { d.data[o] *= 0.4; d.data[o + 1] *= 0.4; d.data[o + 2] *= 0.45; } } }
    g.putImageData(d, 0, 0); return (ICC[key] = c);
  }
  var HAND = ['..k....', '.kwk...', '.kwk...', '.kwkkk.', 'kkwkwkk', 'kwwwwwk', 'kwwwwwk', '.kwwwk.', '..kkk..'];
  function hand(c, x, y) { HAND.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var ch = r[i]; if (ch === '.') continue; c.fillStyle = ch === 'k' ? COL.ink : '#FFFFFF'; c.fillRect(x + i, y + j, 1, 1); } }); }
  function tapWanted(n) { return n === S.tapSkill && ready(n) && !S.used[n] && (S.mode === 'farm' || S.mode === 'boss') && S.T - (S.firstReady[n] || S.T) < KN.tapHold; }
  function drawIcons(c) {
    S.tapOn = null;
    KN.order.forEach(function (n, i) {
      var x = icX(i), y = icY(), rdy = ready(n), cd = KN.cd[n] * (S.mode === 'boss' ? 0.6 : 1), left = Math.max(0, (S.cdEnd[n] || 0) - S.G), u = clamp(left / cd, 0, 1);
      if (rdy && !S.firstReady[n]) S.firstReady[n] = S.T; if (rdy && !S.tapSkill && S.mode === 'farm') S.tapSkill = n;   // TAP is taught once, on the first skill that is ready
      var pa = S.T - (S.pop[n] || -9999), da = S.T - (S.deny[n] || -9999), pr = S.T - (S.press[n] || -9999), down = pr < 120 || pa < 100, tap = tapWanted(n) && !S.tapOn, blink = Math.floor(S.T / 260) & 1;
      if (tap) S.tapOn = n;
      if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;
      var face = tap ? (blink ? '#FFD23A' : '#F0B020') : rdy ? '#2A347A' : '#1C2048', lip = tap ? '#B06A10' : rdy ? '#141A44' : '#0E1028', rim = tap ? '#FFF4B0' : rdy ? COL.gold : '#323C70';
      var h = IS - (down ? 2 : 0), oy = y + (down ? 2 : 0);
      c.fillStyle = COL.ink; c.fillRect(x + 1, oy - 1, IS - 2, h + 2); c.fillRect(x, oy, IS, h);
      c.fillStyle = lip; c.fillRect(x + 1, oy, IS - 2, h - 1); c.fillStyle = face; c.fillRect(x + 1, oy, IS - 2, h - (down ? 2 : 4));
      c.fillStyle = rim; c.fillRect(x + 2, oy, IS - 4, 1); if (rdy) { c.fillRect(x + 1, oy, 1, h - 4); c.fillRect(x + IS - 2, oy, 1, h - 4); }
      c.drawImage(rdy ? kitIcon(n) : wedgeIcon(n, u), x + 3, oy + 1 - (tap && blink ? 1 : 0));
      if (tap) { hand(c, x + IS - 9, y + IS - 7 + (blink ? 1 : 0)); }
      if (pa < 260) { c.fillStyle = COL.cyanL; ring(c, x + IS / 2, y + IS / 2, 15 + pa / 18, 1, 1, 1); }
      if (!(S.mode === 'farm' || S.mode === 'boss')) { c.globalAlpha = 0.35; c.fillStyle = '#080612'; c.fillRect(x, oy, IS, h); c.globalAlpha = 1; }
    });
  }
  /* YOU: an arrow and the word over the hero for the first two seconds */
  function drawYou(c) {
    var a = S.T; if (a > 2600 || (a > 2100 && (Math.floor(a / 90) & 1))) return;
    var x = HX + 1, y = GY - 76 + R(Math.sin(a / 160) * 2), M = ['kkkkkkk', 'kgggggk', '.kgggk.', '..kgk..', '...k...'];
    for (var r = 0; r < M.length; r++) for (var q = 0; q < 7; q++) { var ch = M[r][q]; if (ch === '.') continue; c.fillStyle = ch === 'k' ? COL.ink : COL.gold; c.fillRect(x - 3 + q, y + r, 1, 1); c.fillRect(x - 3 + q, y + r - 1, 1, 1); }
    S.youY = y;
  }
  function drawCounter(c) {
    var bigb = S.T - S.bumpBig < 140, s = 2, str = String(S.coinTotal), cx = SAFE.x1 - 6, cy = SAFE.y0 + 6, jump = S.T - S.bump < 70 ? -1 : 0;
    c.fillStyle = COL.ink; disc(c, cx, cy, 6, 1); c.fillStyle = COL.goldD; disc(c, cx, cy, 5, 1); c.fillStyle = bigb ? COL.goldL : COL.gold; disc(c, cx - 1, cy - 1, 4, 1); c.fillStyle = COL.goldL; c.fillRect(cx - 2, cy - 3, 2, 1);
    digits(c, str, cx - 10 - str.length * 4 * s + s, cy - 5 + jump, s, bigb ? COL.pale : COL.gold, bigb ? COL.goldL : COL.goldD, false);
    if (bigb) { c.fillStyle = COL.goldL; ring(c, cx, cy, 8 + (S.T - S.bumpBig) / 30, 1, 1, 0.5); }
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
    var ww = climb ? cw + top0 : Math.max(1, R(cw * (1 - (a - d.tOpen) / 500))), lv = 1, x = d.hx, bot = GY, y;
    if (a < d.RISE) ww = R(2 * (a - d.RISE + 80) / 80);
    c.fillStyle = Rc.d; for (y = 0; y < bot; y++) if (dith(lv, x, y)) c.fillRect(R(x - ww / 2 - 2), y, ww + 4, 1);
    c.fillStyle = Rc.c; for (y = 0; y < bot; y++) if (dith(lv, x + 1, y)) c.fillRect(R(x - ww / 2), y, ww, 1);
    c.fillStyle = Rc.l; c.fillRect(R(x - Math.max(1, ww / 5)), 0, Math.max(1, R(ww / 2.5)), bot);
    var rs = rng(d.id * 7 + Math.floor(a / 40)); for (var i = 0; i < 6 + k * 3; i++) { var sx = x + (rs() - 0.5) * (ww + 14), sy = bot - ((a * 0.3 + rs() * 300) % bot); c.fillStyle = rs() < 0.5 ? Rc.l : COL.pale; c.fillRect(R(sx), R(sy), 1, 2 + (i % 3)); }
    c.globalAlpha = 0.45; c.fillStyle = Rc.c; c.beginPath(); c.ellipse(x, GY + 1, 9 + k * 3, 2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;   // a flat pool of light on the deck (no rings)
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
    if (!ink && p.q === undefined) { var bl = lit ? F : RAR[d.tier], br = 6 * sc + 4; c.globalAlpha = 0.45; c.fillStyle = bl.d; disc(c, p.x, p.y, br, 1); c.globalAlpha = 0.35; c.fillStyle = bl.c; disc(c, p.x, p.y, br - 4, 1); c.globalAlpha = 1; c.fillStyle = bl.l; ring(c, p.x, p.y, br + 1 + (Math.floor(S.T / 100) & 1), 1, 1, 1); }
    drawItem(c, d.item, d.tier, lit ? d.fin : 0, p.x, p.y, sc, ink);
    if (lit && p.q === undefined) { var mult = 'x' + F.mult; digits(c, mult, p.x + 6 * sc + 10, p.y - 5, 2, F.l, F.c, true); }
  }
  /* ============================================================ figures */
  function drawPose(h, p, ink) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: ink ? null : p.outline, mode: ink ? 'fill:' + COL.ink : '' }); }
  function ghosts(fn, h, g, col) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 2; i >= 1; i--) { var p = fn(g - i * 35); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'fill:' + (i === 1 ? COL.cyanD : '#1A3A70') }); } }   // solid, darker copies (the bible: dithered after-images blob)
  function smearLines(p) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function varAura(f, x, y, g) { var r = rng(Math.floor(g / 90) + f.enter); for (var i = 0; i < 6; i++) { var wy = y - 4 - ((g / 8 + i * 9) % 44), wx = x - 12 + ((i * 7) % 24) + Math.sin(g / 200 + i) * 3; X.fillStyle = i & 1 ? COL.violet : COL.violetL; dpx(X, wx, wy, 1, r() < 0.5 ? 2 : 1); } }
  function textOn(s, x, y, size, col, align) {   // x, y, size in art px; drawn sharp on the display canvas in the pixel font
    var k = KD, fs = R(size * k); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle';
    var X0 = OFFX + x * k, Y0 = y * k, o = Math.max(2, R(fs / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0); S.texts.push(s); noteText(size * 0.62);
  }
  function countWords() { var n = 0; S.texts.forEach(function (s) { n += s.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length; }); return n; }
  function shoutOn(s, a) { if (a > 700 && (Math.floor(a / 50) & 1)) return; textOn(s.txt, clamp(HX + 6, 40, W - 40), GY - 76 - (a < 80 ? R((1 - a / 80) * 4) : 0), a < 80 ? 13 : 12, s.col); }   // the skill's name, small, over the hero
  function coinAt(cn, g2) { var a = g2 - cn.g0; if (a < 0 || cn.got) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, SAFE.x1 - 6, e), y: lerp(by, SAFE.y0 + 6, e) - Math.sin(Math.PI * q) * 20 }; }
  function drawNum(n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 1 : 0), y = n.y - 10 * eo(a / 120), x = n.x + a * 0.012;
    if (a > life - 140 && (Math.floor(a / 40) & 1)) return;
    digits(X, n.v, x, Math.max(SAFE.y0 + 4, y - s * 2.5), s, n.col, n.shade, true);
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
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now; S.fpsN = (S.fpsN || 0) + 1;
    if (!S.paused) { var rem = dt * S.speed; while (rem > 0) { var d = Math.min(20, rem); tick(d); rem -= d; } }
    render(); requestAnimationFrame(frame);
  }
  function toArt(e) { var r = disp.getBoundingClientRect(), sx = disp.width / r.width; return { x: ((e.clientX - r.left) * sx - OFFX) / KD, y: (e.clientY - r.top) * sx / KD }; }
  function onDown(e) { sndOk = true; var a = toArt(e); tap(target(a.x, a.y)); }
  function onMove(e) { var a = toArt(e); disp.style.cursor = target(a.x, a.y) ? 'pointer' : 'default'; }
  function warm(list, done) {
    var i = 0; (function stepW() { var t0 = performance.now(); while (i < list.length && performance.now() - t0 < 12) { var j = list[i++]; spr(j[0], j[1], j[2], j[3], j[4], j[5] || ''); } if (i < list.length) setTimeout(stepW, 0); else if (done) done(); })();
  }
  function jobs(h, anims, fl, tr, md) { var o = []; anims.forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) o.push([h, an, i, fl, tr, md]); }); return o; }

  /* the book corner: a book and one row of pips, one per rarity found */
  function bookPos() { return { x: SAFE.x0, y: SAFE.y0 - 2 }; }
  function pipXY(row, i) { var b = bookPos(); return { x: b.x + 20 + i * 7, y: b.y + 4 }; }
  function drawBook(c) {
    var b = bookPos(), x = b.x, y = b.y, pa = S.T - S.bookBump < 0 ? 9999 : S.T - S.bookBump, bb = pa < 300 ? -R(3 * Math.sin(Math.PI * pa / 300)) : 0;
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + bb, 17, 16);
    c.fillStyle = COL.pale; c.fillRect(x + 2, y + 1 + bb, 13, 13); c.fillStyle = '#C9B890'; for (var pl = 0; pl < 6; pl++) c.fillRect(x + 3, y + 2 + pl * 2 + bb, 12, 1);
    c.fillStyle = '#6B4428'; c.fillRect(x, y + bb, 13, 13); c.fillStyle = '#4A2E1A'; c.fillRect(x, y + bb, 3, 13); c.fillStyle = '#8A5A34'; c.fillRect(x + 3, y + bb, 10, 1);
    c.fillStyle = COL.gold; c.fillRect(x + 4, y + 2 + bb, 8, 1); c.fillRect(x + 4, y + 10 + bb, 8, 1); c.fillStyle = COL.goldL; c.fillRect(x + 7, y + 5 + bb, 2, 1); c.fillRect(x + 6, y + 6 + bb, 4, 1); c.fillRect(x + 7, y + 7 + bb, 2, 1);
    if (pa < 500) { c.fillStyle = COL.goldL; ring(c, x + 7, y + 6, 10 + pa / 40, 1, 1, pa > 300 ? 0.5 : 1); }
    var op = S.T - S.bookOpen, big = op < 2200 ? 2 : 1;
    [1, 2, 3, 4, 5].forEach(function (t, i) { var got = S.book.r[t] && S.T >= S.book.r[t], fresh = got && S.T - S.book.r[t] < 500, q = { x: x + 20 + i * 7 * big, y: y + 4 }, sz = 5 * big;   // only what you found shows: a gem per rarity
      if (!got) return; c.fillStyle = COL.ink; c.fillRect(q.x - 1, q.y - 1, sz + 2, sz + 2); c.fillStyle = fresh && (Math.floor(S.T / 60) & 1) ? COL.pale : RAR[t].c; c.fillRect(q.x, q.y, sz, sz); c.fillStyle = RAR[t].l; c.fillRect(q.x, q.y, big, big); });
    S.bookFly = S.bookFly.filter(function (f) { var a = S.T - f.T0; if (a > 520) return false; var t = pipXY(0, f.i), u = ei(a / 520), fx = lerp(f.x, t.x + 2, u), fy = lerp(f.y, t.y + 2, u) - Math.sin(Math.PI * a / 520) * 24; c.fillStyle = f.col; disc(c, fx, fy, 2, 1); c.fillStyle = COL.pale; c.fillRect(R(fx), R(fy), 1, 1); return true; });
  }
  function drawFoe(f, g, t, ink) {
    if (g < f.enter || f.gone(g)) return;
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.enter) % 8) + 8) % 8, sx = f.sc || 1, sy = f.sc || 1, mode = '', x = p.x, last = null, i, out = null, lk = f.vari ? VLOOK[f.vari] : null;
    var a = (g - f.enter) / f.slide;
    if (a < 1) {
      if (f.path === 'hop') { anim = (a % 0.5) < 0.25 ? 'jump' : 'fall'; tick = 0; }
      else if (f.path === 'swing') { anim = a < 0.85 ? 'jump' : 'fall'; tick = 0; if (!ink) { var hx = x + 2, hy = p.y - 48 * (f.sc || 1); X.fillStyle = COL.ropeD; pline(X, f.pivot.x + 1, f.pivot.y, hx + 1, hy, 1); X.fillStyle = COL.rope; pline(X, f.pivot.x, f.pivot.y, hx, hy, 1); } }
      else { anim = a < 0.55 ? 'jump' : 'fall'; tick = 0; }
    } else if (a < 1 + 70 / f.slide) { anim = 'land'; tick = 0; sx *= 1.1; sy *= 0.9; }
    for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) last = f.hits[i];
    if (last) { var ha = g - last.g;
      if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; if (!f.big) { sx *= 1 - 0.16 * Math.max(0, 1 - ha / 90); sy *= 1 + 0.1 * Math.max(0, 1 - ha / 90); } }
      var lastKill = f.death && last.g === f.death.g; if (last.T !== null && t - last.T < (lastKill ? 45 : 35)) out = '#FFFFFF';
      if (S.freeze && S.freeze.s === last.g) x += (Math.floor((S.freeze.d - S.freeze.left) / 33) & 1) ? 1 : -1;
    }
    if (f.big) { if (f.death && g >= f.death.g) { var da = g - f.death.g; anim = 'defeated'; tick = Math.min(11, Math.floor(da / 90)); if (da > 1400 && (Math.floor(da / 60) & 1)) return; if (da < 300 && (Math.floor(da / 50) & 1)) out = '#FFFFFF'; } }
    else if (f.death && g >= f.death.g) { anim = 'hit'; tick = 2; if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6'; }
    if (!mode && lk) { mode = lk.mode; out = out || ((Math.floor(g / 120) & 1) ? lk.out[0] : lk.out[1]); if (lk.scale) { sx *= lk.scale; sy *= lk.scale; } }
    if (ink) { mode = 'fill:' + COL.ink; out = null; }
    if (lk && !ink && !(f.death && g >= f.death.g)) varAura(f, x, p.y, g);
    if (!ink && !(f.death && g >= f.death.g && !f.big)) { var gy2 = f.big && a >= 1 ? f.gy : groundAt(x), hgt = Math.max(0, gy2 - p.y); if (hgt < 40) shadow(x - (f.big ? 4 : 0), gy2, (f.big ? 40 : 24) * (f.sc || 1) * (1 - hgt / 60)); }
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: true, sx: sx, sy: sy, rot: p.rot, mode: mode, outline: out });
  }
  /* who waits on their deck: the next boarder (he climbs out of the hatch), the captain at the back, or the boss on the flagship */
  /* a soft shadow under the feet (solid, translucent: no rings, no dither) */
  function shadow(x, y, w) { X.globalAlpha = 0.38; X.fillStyle = '#12080E'; X.beginPath(); X.ellipse(R(x), R(y) + 0.5, w / 2, 1.7, 0, 0, Math.PI * 2); X.fill(); X.globalAlpha = 1; }
  function groundAt(x) { var s = S.ship && S.ship.state !== 'slide' ? S.ship : null; if (s && x > OB - 8 && x < EB + 8 && !(s === S.wreck && S.plankFall)) return plankY(); return x >= EB + 8 && s ? GY + shipBob(s) : GY; }
  function drawQueue(ink) {
    var s = S.ship; if (!s) return;
    var bx = shipX(s), by = GY + shipBob(s);
    if (s.look === 'flag') { if (!S.boss) { if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; } fig(X, BOSSH, { anim: 'idle', tick: Math.floor(S.T / 100) % 8, x: bx + Q2 + 4, y: by, flip: true, mode: ink ? 'fill:' + COL.ink : '', outline: !ink && (Math.floor(S.T / 200) & 1) ? COL.red : null }); } return; }
    var ca = S.T - (s.capT || -9999), cw = ca < 700; if (!s.capSent && s.sent >= s.crew && s.state === 'locked') { if (!ink) shadow(bx + Q2 + (cw ? R((1 - eo(ca / 700)) * 60) : 0), by, 26); } if (!s.capSent && s.sent >= s.crew && s.state === 'locked') fig(X, foeH(s.L.cap), { anim: cw ? 'walkin' : 'idle', tick: Math.floor(S.T / (cw ? 60 : 110)) % 8, x: bx + Q2 + (cw ? R((1 - eo(ca / 700)) * 60) : 0), y: by, flip: true, sx: KN.capScale, sy: KN.capScale, mode: ink ? 'fill:' + COL.ink : '' });
    S.queue.forEach(function (q) {
      var p = qPos(q, s), lk = q.vari ? VLOOK[q.vari] : null, mode = ink ? 'fill:' + COL.ink : lk ? lk.mode : '';
      if (!ink && !p.climb) shadow(p.x, p.sy, p.y < p.sy - 2 ? 14 : 22);
      X.save(); if (p.climb) { X.beginPath(); X.rect(-10, -10, W + 20, by + 10); X.clip(); }
      if (lk && !ink) varAura({ enter: 7 }, p.x, p.y, S.G);
      fig(X, foeH(q.id), { anim: p.anim, tick: p.anim === 'walkin' ? Math.floor(S.T / 60) : Math.floor(S.T / 200) & 1, x: p.x, y: p.y, flip: true, mode: mode, outline: lk && !ink ? lk.out[(Math.floor(S.T / 120) & 1)] : null, sx: lk && lk.scale ? lk.scale : 1, sy: lk && lk.scale ? lk.scale : 1 });
      X.restore();
    });  }

  /* ============================================================ the renderer */
  function drawFxT(c, f) { if (f.type === 'puff') return drawPuff(c, f); drawFx(c, f, S.T); }
  function drawPuff(c, f) {   // cannon smoke: a few discs that swell, drift and thin out
    var a = S.T - f.g0; if (a < 0 || a > f.life) return; var u = a / f.life, r = rng(f.seed);
    for (var i = 0; i < 5; i++) { var dx = f.dir * (3 + r() * 8) * eo(u) + u * 12, dy = -(2 + r() * 6) * eo(u) - u * 12, rr = Math.max(0, (1.5 + r() * 2.5) * eo(Math.min(1, u * 3)) * (u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1)), px2 = f.x + dx + (r() - 0.5) * 6, py2 = f.y + dy + (r() - 0.5) * 4;
      if (rr < 0.5) continue; c.fillStyle = f.dark ? '#1E1824' : '#6A6478'; disc(c, px2 + 1, py2 + 1, rr, 1); c.fillStyle = f.dark ? '#3A3444' : (u < 0.15 ? '#FFF0D0' : '#B8B0C0'); disc(c, px2, py2, rr, 1); if (rr > 2) { c.fillStyle = f.dark ? '#4A4458' : '#E0D8E0'; disc(c, px2 - 1, py2 - 1, rr - 2, 1); } }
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
    else if (ink) { X.fillStyle = COL.paper; X.fillRect(0, 0, W, H); X.fillStyle = '#D8CCB0'; for (var yy = 0; yy < H; yy += 3) X.fillRect(0, yy, W, 1); X.fillStyle = COL.ink; X.fillRect(0, HZ, W, 1); }
    else drawBack(X, R(ox * 0.3), R(oy * 0.3));
    X.setTransform(1, 0, 0, 1, ox, oy);
    if (!black) { drawEnemy(X, S.wreck, ink); if (S.ship !== S.wreck) drawEnemy(X, S.ship, ink); drawOurs(X, ink); if (!ink) drawLines(X); }
    if (S.act && S.act.dim && !black && !ink) { var dm = S.act.dim(g); if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); } }
    if (S.flagIn && t - S.flagIn < 1800 && !black && !ink) { var fa = t - S.flagIn, fd = fa < 300 ? fa / 300 : fa > 1400 ? 1 - (fa - 1400) / 400 : 1; X.fillStyle = 'rgba(40,4,10,' + (0.35 * fd).toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); }
    if (!black && !ink) { var dd2 = 0; S.drops.forEach(function (d) { var a3 = dropAge(d); if (d.tier >= 3 && a3 > d.RISE && a3 < d.tOpen + 200) dd2 = Math.max(dd2, (d.tier - 2) * 0.12 * clamp(Math.min((a3 - d.RISE) / 200, (d.tOpen + 200 - a3) / 200), 0, 1)); }); if (dd2 > 0) { X.fillStyle = 'rgba(6,4,14,' + dd2.toFixed(2) + ')'; X.fillRect(-10, -10, W + 20, H + 20); } }
    if (!black) S.drops.forEach(function (d) { if (!ink || d.tier === 5) drawColumn(X, d); });
    drawQueue(black || ink);
    S.foes.forEach(function (f) { if (f.big) drawFoe(f, g, t, black || ink); });
    S.foes.forEach(function (f) { if (!f.big) drawFoe(f, g, t, black || ink); });
    var hp = S.act ? S.act.hero(g) : idle(g);
    if (S.mode === 'bosswin') { var wa = t - S.bossWinT; if (wa > 500) hp = { anim: 'victory', tick: Math.min(10, Math.floor((wa - 500) / 80)), x: HX, trail: TRAIL }; }
    else if (!S.act && !front() && S.ship && S.ship.state !== 'locked' && S.lastBeat && t - S.lastBeat < 2400) hp = { anim: 'victory', tick: Math.min(10, Math.floor((t - S.lastBeat) / 80)), x: HX, trail: TRAIL };
    if (hp.ghosts && !black && !ink) ghosts(S.act.hero, hero, g, '#5FD4FF');
    if (!black && !ink) { var hy0 = hp.y === undefined ? GY : hp.y, hx0 = hp.x, gh = hx0 > OB - 8 ? groundAt(hx0) : GY; shadow(hx0, gh, 26 * (1 - clamp((gh - hy0) / 60, 0, 0.6))); }
    drawPose(hero, hp, black || ink); if (hp.smear && !black && !ink) smearLines(hp);
    S.fx.forEach(function (f) { if (black || ink) { if (f.type !== 'line' && f.type !== 'star' && f.type !== 'bolt') return; var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = keep; f.deep = kd; } else drawFx(X, f, g); });
    if (!black && !ink) { S.bfx.forEach(function (f) { drawFxT(X, f); }); S.balls.forEach(function (b) { var p = ballPos(b); X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 1, 4, 3); X.fillRect(R(p.x) - 1, R(p.y) - 2, 2, 5); X.fillStyle = '#5A5A6A'; X.fillRect(R(p.x) - 1, R(p.y) - 1, 2, 2); X.fillStyle = COL.smokeL; for (var k = 1; k < 4; k++) { var q = ballPos({ T0: b.T0 + k * 25, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, lx: b.lx, ly: b.ly, s: b.s, ours: b.ours, dur: b.dur, arc: b.arc }); dpx(X, q.x, q.y, k === 1 ? 1 : 0.5); } }); }
    if (!black && !ink && inv && inv.kind === 'screen' && inv.col) { X.globalAlpha = 0.22; X.fillStyle = inv.col; X.fillRect(-ox, -oy, W, H); X.globalAlpha = 1; }
    if (!ink) S.nums.forEach(function (n) { drawNum(n, g); });
    if (!black && !ink) drawNearWater(X, ox); else { X.fillStyle = COL.ink; X.fillRect(-10, WL, W + 20, 1); }
    X.setTransform(1, 0, 0, 1, 0, 0);
    S.drops.forEach(function (d) { drawDrop(X, d, (black || ink) && d.tier !== 5); });
    if (!ink) S.coins.forEach(function (cn) { var p = coinAt(cn, g); if (p) { var sp = (Math.floor((g + cn.g0) / 80) & 3), sz = cn.big ? 5 : 4; X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 2, sz, sz); X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, sz - 2, sz - 2); X.fillStyle = cn.big ? COL.goldL : COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, sp === 1 ? 1 : sz - 2, sz - 3); } });
    // HUD layer (no shake)
    L.clearRect(0, 0, W, H); L.drawImage(wc, 0, 0);
    var cut = S.freeze && S.freeze.kind === 'cutin' ? S.freeze.d - S.freeze.left : null;
    if (cut !== null) cutin(cut);
    drawBossBars(L); drawCounter(L); drawIcons(L); drawYou(L);
    D.setTransform(1, 0, 0, 1, 0, 0); D.fillStyle = '#05070F'; D.fillRect(0, 0, disp.width, disp.height);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W, H, OFFX, 0, W * KD, H * KD);
    if (cut !== null) textOn('TIDE BREAKER', W / 2 + 26, 67, 17, COL.cyanL);
    if (S.shout && t - S.shout.T0 < 850 && cut === null) shoutOn(S.shout, t - S.shout.T0);
    if (t < 2600 && !(t > 2100 && (Math.floor(t / 90) & 1))) textOn('YOU', HX + 1, (S.youY || GY - 76) - 8, 13, COL.gold);
    if (S.tapOn) { var ti = KN.order.indexOf(S.tapOn); textOn('TAP', icX(ti) + IS / 2, icY() - 8, 13, COL.goldL); }
    if (S.flagIn && t - S.flagIn > 200 && t - S.flagIn < 1900) { var fa2 = t - S.flagIn - 200; textOn('FLAGSHIP', W * 0.5, 40 + (fa2 < 200 ? R((1 - eo(fa2 / 200)) * -20) : 0), fa2 < 200 ? 24 : 20, '#FF7A5C'); }
    S.wordsNow = countWords(); if (S.wordsNow > (S.wordsMax || 0)) S.wordsMax = S.wordsNow;
  }
  function drawBossBars(c) {
    var wonA = S.mode === 'bosswin' ? S.T - S.bossWinT : -1;
    if (!S.boss || !(S.mode === 'boss' || wonA >= 0 && wonA < 1100)) return;
    if (wonA > 500 && (Math.floor(wonA / 90) & 1)) return;
    var w = R(W * 0.42), x0 = R(W / 2 - w / 2), y = SAFE.y0 + 2, hp = clamp(bossLeft() / bossMax(), 0, 1), hb = S.T - (S.bossHitT || -999) < 80;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 1, w + 2, 8); c.fillStyle = '#2A1020'; c.fillRect(x0, y, w, 6);
    c.fillStyle = hb ? COL.pale : COL.red; c.fillRect(x0, y, R(w * hp), 6); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y, R(w * hp), 1);
    // whose bar: the flagship's skull on a red plate (the same skull as on its sails)
    var sx = x0 - 13, MAP = ['.xxxxx.', 'xyyyyyx', 'xyxyxyx', 'xyyyyyx', '.xyxyx.', '.xxxxx.', '..x.x..'];
    c.fillStyle = COL.ink; c.fillRect(sx - 2, y - 3, 13, 12); c.fillStyle = COL.redD; c.fillRect(sx - 1, y - 2, 11, 10);
    for (var q = 0; q < 7; q++) for (var p2 = 0; p2 < 7; p2++) { var ch = MAP[q][p2]; if (ch === '.') continue; c.fillStyle = ch === 'x' ? COL.ink : COL.pale; c.fillRect(sx + 1 + p2, y - 1 + q, 1, 1); }
  }

  /* ============================================================ loop, input, API */
  function target(x, y) {
    for (var i = 0; i < 4; i++) if (x >= icX(i) - 2 && x <= icX(i) + IS + 2 && y >= icY() - 2 && y <= icY() + IS + 2) return KN.order[i];
    for (var k = S.drops.length - 1; k >= 0; k--) { var d = S.drops[k], p = dropItemPos(d); if (!d.opened && Math.abs(x - p.x) < 16 && Math.abs(y - p.y) < 16) return 'drop:' + d.id; }
    if (S.ship && S.ship.state === 'locked' && x > EB + 8 && y > SAFE.y0 + 18 && y < WL) return 'ship';
    return null;
  }
  function tap(tg) {
    var res = 'none';
    if (!tg) return null;
    if (KN.order.indexOf(tg) >= 0) {
      if ((S.mode === 'farm' || S.mode === 'boss') && ready(tg) && !S.finisherFired) { S.queued = tg; S.press[tg] = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; }
      else { S.deny[tg] = S.T; res = 'deny'; }
    } else if (tg === 'book') { S.bookOpen = S.T; S.bookBump = S.T; res = 'open'; snd('stash', 0.4, 1.2); }
    else if (tg.indexOf('drop:') === 0) { var id = +tg.slice(5), d = S.drops.filter(function (x) { return x.id === id; })[0]; res = d ? tapDrop(d) : 'gone'; }
    else if (tg === 'ship') { if (S.T - (S.gunKick || -9999) > 700) { fireOurs(S.ship, null, 420); S.nextOurs = Math.max(S.nextOurs || 0, S.T + 1800); res = 'fire'; } else { res = 'reload'; S.denyGun = S.T; } }
    note('tap', tg + ':' + res);
    return res;
  }
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight; DPR = window.devicePixelRatio || 1;
    W = clamp(Math.round(H * vw / vh), 240, 340);
    var phone = vw / vh > 1.9, ix = phone ? Math.ceil(0.066 * W) : 6, iy = phone ? Math.ceil(0.099 * H) : 7;
    SAFE = { x0: ix, y0: iy, x1: W - ix, y1: H - iy };
    HX = R(W * 0.25); FX = HX + 54; OB = Math.max(R(W * 0.47), FX + 14); EB = OB + 30; PM = R((OB + EB) / 2); BX = FX + 34; OM = HX - 38; GUNX = Math.max(OM - 30, 1);
    disp.width = Math.round(vw * DPR); disp.height = Math.round(vh * DPR); KD = disp.height / H; OFFX = Math.round((disp.width - W * KD) / 2);
    wc.width = W; wc.height = H; lo.width = W; lo.height = H; X.imageSmoothingEnabled = false; L.imageSmoothingEnabled = false;
    buildWorld();
  }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    disp = document.getElementById('toy'); D = disp.getContext('2d');
    wc = mk(W, H); X = wc.getContext('2d'); lo = mk(W, H); L = lo.getContext('2d');
    layout(); window.addEventListener('resize', layout);
    KN.order.forEach(function (n) { S.cdEnd[n] = KN.cd0[n]; });
    disp.addEventListener('pointerdown', onDown); disp.addEventListener('mousemove', onMove);
    // opens already fighting: their ship is locked to yours, a boarder is already on your deck, the next one waits on theirs
    refillFleet(); newShip(); var s = S.ship; S.tev = []; s.state = 'locked'; s.T0 = -KN.slide; s.lockT = -2000; S.mode = 'farm'; S.nextOurs = 700; S.nextTheirs = 1900; S.fleetShiftT = -9999;
    var f0 = sendNext(0); f0.enter = -KN.hop - 10;
    var foeIds = []; Object.keys(LOOKS).forEach(function (k) { LOOKS[k].crew.concat(LOOKS[k].cap === 'brasswick' ? [] : [LOOKS[k].cap]).forEach(function (id) { if (foeIds.indexOf(id) < 0) foeIds.push(id); }); });
    var first = jobs(hero, ['idle', 'attack', 'cast'], false, TRAIL).concat(['recruit', 'cadet', 'fencer', 'officer'].reduce(function (o, id) { return o.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch'], true)); }, []));
    ['n0', 'n1'].forEach(function (v) { buildShip('toll', 1, v, 0); });
    warm(first, function () {
      TOY.ready = true; requestAnimationFrame(frame);
      var later = jobs(hero, ['walkin', 'victory', 'palm'], false, TRAIL).concat(jobs(hero, ['palm'], false, COL.orange));
      foeIds.forEach(function (id) { later = later.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch'], true)); });
      var shipJobs = []; Object.keys(LOOKS).forEach(function (k) { ['n0', 'n1', 'burnt', 'ink'].forEach(function (v) { shipJobs.push([k, 1, v, 0]); }); });
      warm(later, function () { var i = 0; (function sj() { var t0 = performance.now(); while (i < shipJobs.length && performance.now() - t0 < 10) { var j = shipJobs[i++]; buildShip(j[0], j[1], j[2], j[3]); } if (i < shipJobs.length) setTimeout(sj, 0); else S.warmDone = true; })(); });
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
      return { mode: S.mode, T: Math.round(S.T), G: Math.round(S.G), kills: S.kills, coins: S.coinTotal, drops: dr, shipsBeaten: S.shipsBeaten, ship: S.ship ? S.ship.look + ':' + S.ship.state : null, wreck: S.wreck ? S.wreck.look : null, fleet: S.fleet.slice(0, 4), bossWon: S.bossWon, book: Object.keys(S.book.r).length, words: S.wordsNow, wordsMax: S.wordsMax || 0, minText: +S.minText.toFixed(1), W: W, KD: +KD.toFixed(3), log: S.log.slice(), ready: KN.order.map(ready), frames: S.fpsN || 0, warm: !!S.warmDone };
    },
    words: function () { return S.texts.slice(); },
    minText: function () { return S.minText; },
    resetMinText: function () { S.minText = 999; },
    targets: function () {
      var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width), o = {}, X0 = r.left + OFFX / (disp.width / r.width);
      function at(x, y) { return [X0 + x * k, r.top + y * k]; }
      KN.order.forEach(function (n, i) { o[n] = at(icX(i) + IS / 2, icY() + IS / 2); });
      S.drops.forEach(function (d) { if (!d.opened) { var p = dropItemPos(d); o['drop:' + d.id] = at(p.x, p.y); } });
      if (S.ship && S.ship.state === 'locked') o.ship = at(R((EB + W) / 2 + 10), GY + 10);
      return o;
    },
    errors: function () { return P ? P.errors.slice() : []; },
    test: {
      jump: function (ms) { advance(ms); return Math.round(S.T); },
      drop: function (tier, fin) { makeDrop(FX, GY - 30, tier, fin || 0, { hx: R(FX + 4), hy: 46 }); return true; },
      beat: function () { var s = S.ship; if (!s || s.state !== 'locked') return false; s.sent = s.crew; S.queue = []; s.capSent = true; S.foes.forEach(function (f) { if (!f.big && !f.doomed) { f.doomed = true; f.death = { g: S.G, vx: 200, vy: -300, spin: 9 }; } }); shipBeaten(s, null); return true; },
      flag: function () { S.fleet[0] = 'flag'; return true; },
      mute: function (on) { S.muteSnd = on; }
    }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
