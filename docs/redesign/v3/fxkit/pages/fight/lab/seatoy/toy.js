/* SEA TOY: 60 seconds of SEA 1, as feel. Plays itself forever, nothing has to be tapped, nothing is lost.
   A 256 x 144 pixel world shown at 5x. Live simulation: game time G (hit-stops freeze it), real time T (shake, flashes, UI).
   Clip pieces (swing, arcs, stars, fireball, pillar, cut-in, digits) are copied from ../animlab/lab.js and adapted.
   window.TOY = { variant(n), speed(x), state(), test: { boss(), gull(), variantEnemy() }, pause(on), words() } */
(function () {
  'use strict';
  var W = 256, H = 144, K = 5, GY = 112, HX = 84, FX = 142, BX = 184;
  var P, hero, mate, FOES = {}, SPR = {}, BOSSES = {};
  var disp, D, wc, X, lo, L;
  var TRAIL = '#5FD4FF', MATE_TRAIL = '#FFB03C';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', violet: '#B06CFF' };

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    variants: {   // A = the brief; B = faster, lighter; C = heavier
      A: { hp: 3, period: 300, ant: 45, str: 30, stop: 30, bigStop: 75, shake: 2, bigShake: 4, ts: 1, ss: 1, sh: 1, slide: 170, lightsBetween: 3 },
      B: { hp: 2, period: 290, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.7, ss: 0.55, sh: 0.8, slide: 130, lightsBetween: 2 },
      C: { hp: 3, period: 310, ant: 90, str: 40, stop: 75, bigStop: 170, shake: 3, bigShake: 8, ts: 1.25, ss: 1.8, sh: 1.7, slide: 220, lightsBetween: 3 }
    },
    order: ['fruit', 'style', 'weapon', 'ult'],
    cd: { fruit: 5000, style: 6500, weapon: 8000, ult: 16000 },       // game ms after firing
    cd0: { fruit: 2200, style: 4500, weapon: 7000, ult: 11000 },      // first ready
    crewKills: 13,                 // kills to fill the mate's ring
    stageKills: 10, stages: 10,
    variantEvery: 12,              // about 1 enemy in 12 is a variant
    variantPay: 5, coinsPerKill: 3,
    gullFirst: 14000, gullGap: [20000, 30000], gullCross: 7500, x2Ms: 15000,
    bossMs: 24000, failWaitMs: 4000, powerMs: 2000, wallFarmMs: 10000,
    bossHp: [11000, 38000, 30000], // per sea, in the SAME units as the damage numbers on screen (a 9999 takes 9999 off). Sea 2 is the wall: too much for the timer until the +1
    retryTime: 1.25,
    ultSave: 1500,                 // on a boss, hold the ultimate if it would leave less than this much HP (a sliver): chip it down, then the finisher takes it all               // a retry gets this much more time
    weaponBonus: 0.5,              // +1 weapon = +50% damage (every number shown is already multiplied)
    ultFeel: 'C',                  // the ultimate borrows this variant's freeze and shake, whatever the variant
    defaultVariant: 'B'
  };
  var SEAS = [
    { foes: ['recruit', 'cadet', 'fencer'], boss: 'brasswick', pal: { sky: ['#121838', '#1B2350', '#26306A', '#32407E'], sun: '#FFE9B0', isl: '#0E1430', isl2: '#18204A', sea: '#18457A', seaL: '#3A86B8', seaD: '#10335C' } },
    { foes: ['raider', 'ronin', 'oni'], boss: 'leviathan', pal: { sky: ['#1A0C28', '#2E1640', '#4A2050', '#6E2F58'], sun: '#FF8A5C', isl: '#12081C', isl2: '#24102E', sea: '#1E4A44', seaL: '#4C9A7A', seaD: '#12302C' } },
    { foes: ['gladiator', 'windup', 'colossus'], boss: 'brasswick', pal: { sky: ['#0A2028', '#15394A', '#1F5664', '#2C7682'], sun: '#E8FFD8', isl: '#08181E', isl2: '#10303A', sea: '#164E5A', seaL: '#4FB0A8', seaD: '#0C3038' } }
  ];
  var VLOOK = {   // the second luck: three looks
    gild: { tint: '#FFD23C', a: 0.5, out: '#FFF0A0', ring: COL.gold, ring2: COL.goldL },
    storm: { tint: '#5FD4FF', a: 0.45, out: '#C8F4FF', ring: COL.cyan, ring2: COL.cyanL },
    ghost: { tint: '#B06CFF', a: 0.42, out: '#E0C8FF', ring: '#B06CFF', ring2: '#E0C8FF' }   // was pale blue-white: read as a see-through broken sprite
  };
  var VNAMES = ['gild', 'storm', 'ghost'];
  var SKILL = { fruit: { shout: 'FLAME FIST!', col: COL.orange }, style: { shout: 'GALE RUSH!', col: COL.cyan }, weapon: { shout: 'TIDE CUT!', col: COL.cyanL }, ult: { shout: 'TIDE BREAKER!', col: COL.gold } };

  /* ============================================================ helpers (from animlab) */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }

  /* ============================================================ sprites: PEOPLE.draw into a cached canvas, feet at (100, 130). h.half = drawn at stage size then halved (bosses) */
  function halve(src) {   // 2x2 -> 1 keeping outlines: a block with a dark pixel and 2+ filled stays dark, else its most common colour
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
    var c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (!mode) {
      if (h.half) { var big = document.createElement('canvas'); big.width = 400; big.height = 300; var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; P.draw(bg, h, 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip }); g.drawImage(halve(big), 0, 0); }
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

  /* pixel digits (3 x 5) */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', 'x': '000101010101000' };
  function digits(c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2);
    x = R(x); y = R(y);
    c.fillStyle = COL.ink; for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
        var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
        if (pass === 0) { var ow = s >= 3 ? 2 : 1; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); }
        else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
    }
    return w;
  }

  /* ============================================================ the world state */
  var S = {
    G: 0, T: 0, speed: 1, paused: false, last: 0, v: KN.variants[KN.defaultVariant] ? KN.defaultVariant : 'A',
    stops: [], freeze: null, events: [], shakes: [], flashes: [],
    fx: [], nums: [], coins: [], foes: [], act: null, mateAct: null,
    mode: 'farm', sea: 0, stage: 1, stageKills: 0, kills: 0, coinTotal: 0, bump: -9999,
    crew: 0, deny: {}, press: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: null, pop: {}, weapon: 0,
    string: 0, spawnN: 0, forceVariant: false, book: {}, bookBump: -9999, bookFly: [],
    gull: null, gullNext: 0, x2Until: -1, attempt: 1, boss: null, bossT0: 0, bossDealt: 0, wallUntil: 0,
    failT: 0, powerT: 0, winT: 0, winStep: 0, skullBroken: -1, banner: null, scroll: 0, scrollStep: [], palMix: null,
    shout: null, log: [], texts: [], killTimes: []
  };
  var RNG = rng(77);
  function V() { return KN.variants[S.v]; }
  function sea() { return SEAS[S.sea % SEAS.length]; }
  function note(kind, n) { S.log.push({ T: Math.round(S.T), kind: kind, n: n }); if (S.log.length > 4000) S.log.splice(0, 1000); }

  function addStop(g, d, kind) { if (g < S.G) return; for (var i = 0; i < S.stops.length; i++) if (S.stops[i].s === g) { S.stops[i].d = Math.max(S.stops[i].d, d); if (kind) S.stops[i].kind = kind; return; } S.stops.push({ s: g, d: d, kind: kind || 'hit' }); S.stops.sort(function (a, b) { return a.s - b.s; }); }
  function ev(g, fn) { S.events.push({ g: g, fn: fn }); S.events.sort(function (a, b) { return a.g - b.g; }); }
  function shake(amp, dur, dir) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || (amp * 50 + 60), dir: dir || 'x' }); }

  /* a foe: slides in fast, reacts to hits, dies by being launched */
  function Foe(h, x, enter, slide) { this.h = h; this.x = x; this.enter = enter; this.slide = slide || 170; this.hits = []; this.death = null; this.scorch = null; this.lift = null; this.hx = -6; this.hy = 30; this.hpLeft = 3; this.vari = null; this.squash = null; }
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90); } return o; };
  Foe.prototype.posAt = function (g) {
    var x, y = GY, rot = 0, a = (g - this.enter) / this.slide;
    x = lerp(W + 30, this.x, eo(a));
    if (this.leave !== undefined && g > this.leave) x += ei((g - this.leave) / 600) * 160;
    x += this.big ? Math.min(6, this.kbAt(g)) : this.kbAt(g);
    if (this.lift) y += this.lift(g);
    if (this.vari === 'ghost') y -= 3 + R(Math.sin(g / 260) * 2);
    if (this.death && g >= this.death.g && !this.big) { var s = (g - this.death.g) / 1000, d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; rot = d.spin * s; }
    return { x: x, y: y, rot: rot };
  };
  Foe.prototype.arrive = function () { return this.enter + this.slide; };
  Foe.prototype.tx = function () { return this.x + (this.big ? this.hx : 0); };
  Foe.prototype.gone = function (g) { if (this.leave !== undefined && g - this.leave > 700) return true; if (this.big) return this.death && g - this.death.g > 2600 || this.leave !== undefined && g - this.leave > 700; if (!this.death || g < this.death.g) return false; var p = this.posAt(g); return p.x > W + 50 || p.y > H + 60 || p.y < -80 || g - this.death.g > 2500; };

  /* one hit: o = { dmg, size, kb, stop, shake, star, col, sparks, dir, kill, launch:[vx,vy,spin], num:[dx,dy], units, white } */
  function hit(f, g, o) {
    o = o || {}; var p = f.posAt(g), cx = p.x + f.hx + (o.sx || 0), cy = p.y - f.hy + (o.sy || 0), v = o.feel ? KN.variants[o.feel] : V(), shown = o.dmg ? (o.dmg === 9999 ? 9999 : R(o.dmg * dmgMul())) : 0;
    var rec = { g: g, kb: o.kb === undefined ? 4 : o.kb, wd: o.white || 50, T: null }; f.hits.push(rec);
    if (o.stop) addStop(g, Math.round(o.stop * (o.noScale ? 1 : v.ss)), o.kind);
    ev(g, function () {
      rec.T = S.T;
      if (o.shake) shake(Math.max(1, R(o.shake * v.sh)), o.shakeDur, o.dir);
      if (f.big && shown) bossDamage(shown);
      if (o.onHit) o.onHit();
    });
    if (o.star !== 0) S.fx.push({ type: 'star', g0: g, x: cx, y: cy, L: o.star || 9, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) S.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg) { var ns = o.size || 2, top = p.y - (f.big ? 100 : 64); S.nums.push({ g0: g, x: cx + 8 + (o.num ? o.num[0] : 0), y: Math.max(34 + ns * 2.5, top - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(shown), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 800 : 520) }); }
    if (o.kill && !f.big) { f.death = { g: g, vx: o.launch ? o.launch[0] : 260, vy: o.launch ? o.launch[1] : -260, spin: o.launch ? o.launch[2] : 9 }; }
    return { x: cx, y: cy };
  }
  /* a kill: the hit, the next enemy starts sliding in 10 ms later, the payout on the frame of contact */
  function kill(f, g, o) {
    o.kill = 1; f.doomed = true; f.hpLeft = 0;
    if (f.big) { o.stop = Math.max(o.stop || 0, 260); o.noScale = 1; f.death = { g: g, vx: 0, vy: 0, spin: 0 }; ev(g, function () { bossKilled(f); }); }
    var at = hit(f, g, o);
    if (!f.big && (S.mode === 'farm')) spawnFoe(g + 10);
    if (!f.big) ev(g, function () { onKill(f, at); });
    if (f.vari && !f.big) {   // the second luck pays big: longer freeze, two rings, a gold burst
      var lk = VLOOK[f.vari]; addStop(g, 140, 'hit');
      S.fx.push({ type: 'ring', g0: g, x: at.x, y: at.y, r0: 6, r1: 52, th: 4, col: lk.ring, col2: lk.ring2, life: 380 });
      S.fx.push({ type: 'ring', g0: g + 60, x: at.x, y: at.y, r0: 4, r1: 34, th: 3, col: COL.pale, life: 300 });
      S.fx.push({ type: 'parts', g0: g, x: at.x, y: at.y, n: 26, seed: g + 9, spd: [120, 320], ang: [-3.1, 0.1], grav: 420, life: 600, cols: [lk.ring, lk.ring2, COL.gold, COL.pale], streak: 0.03, size: 2 });
      ev(g, function () { shake(5, 300, 'xy'); S.flashes.push({ T0: S.T, dur: 50, col: lk.ring2, kind: 'screen' }); });
    }
    return at;
  }

  /* ============================================================ effects (drawn in game time) */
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
        if ((Math.floor(a / 50) & 1) && u > 0.5) { c.fillStyle = ca[2]; ring(c, f.x, f.y, 10 * (1 - u) + 5, 1, 1, 1); }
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
      case 'beam': {   // a vertical slam column from the sky
        var bw = a < 40 ? f.w : Math.max(1, R(f.w * (1 - (a - 40) / (f.life - 40)))), lvb = a > f.life * 0.6 ? 0.5 : 1;
        c.fillStyle = f.deep || COL.orange; for (var yb = f.y0; yb < f.y1; yb++) { if (dith(lvb, R(f.x), yb)) c.fillRect(R(f.x - bw / 2 - 1), yb, bw + 2, 1); }
        c.fillStyle = f.col || COL.pale; for (yb = f.y0; yb < f.y1; yb++) if (dith(lvb, R(f.x) + 1, yb)) c.fillRect(R(f.x - bw / 2 + 1), yb, Math.max(1, bw - 2), 1);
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
    }
  }
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }

  /* ============================================================ hero poses (the swing from animlab) */
  function idle(g, x) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x, trail: TRAIL }; }
  function swing(g, b, o) {
    var a = g - b, A = o.ant || 60, Sx = o.str || 35, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, an = o.stab ? 'cast' : 'attack', f = o.flip ? -1 : 1, y = o.y;
    if (a < A) return { anim: an, tick: o.stab ? 1 : 2, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip, trail: TRAIL };
    if (a < A + Sx) return { anim: an, tick: o.stab ? 3 : 4, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, trail: TRAIL, smear: 1 };
    if (a < A + Sx + 90) return { anim: an, tick: 5, x: x + L2 * f, y: y, flip: o.flip, trail: TRAIL };
    if (a < A + Sx + 170) return { anim: an, tick: 7, x: x + L2 * 0.6 * f, y: y, flip: o.flip, trail: TRAIL };
    return { anim: an, tick: 9, x: x + L2 * 0.2 * f, y: y, flip: o.flip, trail: TRAIL };
  }
  function arcFx(g, x, y, big, flip, down) {
    var f = flip ? -1 : 1, a0 = down ? -2.3 : -1.9, a1 = down ? 0.5 : 0.9;
    if (flip) { a0 = Math.PI - a0; a1 = Math.PI - a1; }
    S.fx.push({ type: 'arc', g0: g, x: x + 6 * f, y: y - 30, r: big ? 34 : 26, a0: a0, a1: a1, th: big ? 8 : 5, life: big ? 170 : 120 });
  }

  /* ============================================================ actions: each sets S.act = { end, hero(g) } in game ms */
  function actLight(f) {
    var v = V(), b = Math.max(S.G, f.arrive() - v.ant - v.str + 15), ct = b + v.ant + v.str, idx = S.string++ % 3, boss = !!f.big;
    f.hpLeft--; var fin = !boss && f.hpLeft <= 0, stab = idx === 1 && !fin, lunge = stab ? 9 : fin ? 11 : 7, hxp = HX;
    if (!stab) arcFx(ct - 30, hxp + 7, GY, fin || idx === 2, false, fin && (S.string & 1)); else S.fx.push({ type: 'line', g0: ct - 20, x0: hxp + 10, y0: GY - 31, x1: f.tx() + 16, y1: GY - 31, w: 2, life: 130 });
    if (fin) kill(f, ct, { dmg: 25 + (S.kills * 7) % 11, size: 2, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: v.bigStop, shake: v.bigShake, star: 12, sparks: 11, launch: [220 + (S.kills % 3) * 50, -300 - (S.kills % 4) * 40, 9 + (S.kills % 3)] });
    else hit(f, ct, { dmg: 10 + (S.string * 3) % 7, size: 1, kb: boss ? 2 : 5, stop: v.stop, shake: v.shake, star: 7, sparks: 6, units: 1 });
    S.lightsSince++;
    S.act = { name: 'light', start: b, end: b + v.period, hero: function (g) { return g < b ? idle(g) : swing(g, b, { stab: stab, ant: v.ant, str: v.str, lunge: lunge }); } };
  }

  function actSkill(name, f) {
    S.cdEnd[name] = S.G + KN.cd[name] * (S.mode === 'boss' ? 0.6 : 1); S.pop[name] = S.T; S.lightsSince = 0; note('skill', name);
    var full = S.mode === 'boss';
    if (name === 'fruit') return skFruit(f);
    if (name === 'style') return skStyle(f);
    if (name === 'weapon') return skSword(f);
    return skUlt(f, !full);
  }
  function sayShout(txt, col) { S.shout = { txt: txt, T0: S.T, col: col || COL.gold }; }
  function finish(f, g, o, units) { if (f.big) { o.units = units; if (o.canKill && S.finisher) { S.finisher = false; return kill(f, g, o); } return hit(f, g, o); } return kill(f, g, o); }

  function skFruit(f) {
    var v = V(), t = v.ts, b = Math.max(S.G, f.arrive() - R(300 * t)), REL = b + R(360 * t), IMP = b + R(455 * t), tx = f.tx(), y0 = GY - 30;
    sayShout(SKILL.fruit.shout, SKILL.fruit.col);
    S.fx.push({ type: 'gather', g0: b, x: HX + 16, y: y0, r: 50, n: 44, seed: b, life: REL - b });
    S.fx.push({ type: 'ring', g0: b, x: HX, y: GY, r0: 30, r1: 6, th: 2, sq: 0.3, col: COL.orange, life: REL - b });
    S.fx.push({ type: 'ball', g0: REL, x0: HX + 22, y0: y0, x1: tx - 4, y1: y0, dur: IMP - REL, life: IMP - REL });
    S.fx.push({ type: 'star', g0: REL, x: HX + 22, y: y0, L: 8, col: COL.fire, life: 90 });
    finish(f, IMP, { dmg: 248, size: 3, ncol: COL.fire, nshade: COL.red, kb: f.big ? 3 : 0, stop: 100, shake: 6, dir: 'xy', star: 16, sparks: 0, col: COL.fire, launch: [360, -220, 7], num: [0, -8] }, 5);
    if (!f.big) f.scorch = IMP;
    ev(IMP, function () { S.flashes.push({ T0: S.T, dur: R(50 * v.ss), col: '#FFC46A', kind: 'invert' }); });
    S.fx.push({ type: 'ring', g0: IMP, x: tx - 2, y: GY - 28, r0: 6, r1: 46, th: 4, col: COL.orange, col2: COL.fire, life: 300 });
    S.fx.push({ type: 'ring', g0: IMP + 40, x: tx - 2, y: GY, r0: 4, r1: 60, th: 3, sq: 0.25, col: COL.dust, life: 320 });
    S.fx.push({ type: 'pillar', g0: IMP + 10, x: tx, w: 16, h: 72, seed: 8, life: 330 });
    S.fx.push({ type: 'debris', g0: IMP, x: tx, y: GY - 10, n: 14, seed: IMP, spd: [140, 300], ang: [-2.8, -0.3], grav: 900, life: 600, cols: [COL.wood, COL.woodD, COL.woodL, COL.smoke], size: 2 });
    S.fx.push({ type: 'parts', g0: IMP, x: tx, y: GY - 28, n: 18, seed: IMP + 1, spd: [100, 260], ang: [-3.1, 0.5], grav: 300, life: 380, cols: [COL.fire, COL.orange, COL.red, COL.pale], streak: 0.03, size: 1 });
    if (!f.big) S.fx.push({ type: 'smoke', g0: IMP + 40, foe: f, life: 820 });
    var END = b + R(820 * t);
    S.act = { name: 'fruit', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < REL) { var tr = Math.floor(a / 33) & 1 && a > 150 ? 1 : 0; return { anim: 'cast', tick: Math.min(2, Math.floor(a / 120)), x: HX + tr - 2, sx: 1 + 0.05 * (a / (REL - b)), sy: 1 - 0.05 * (a / (REL - b)), trail: COL.orange, outline: a > 200 * t && (Math.floor(a / 50) & 1) ? COL.orange : null }; }
      if (g < REL + 60) return { anim: 'cast', tick: 4, x: HX + 3, sx: 1.15, sy: 0.9, trail: COL.orange };
      if (g < IMP + 120) return { anim: 'cast', tick: 5, x: HX - 3, trail: COL.orange };
      if (g < IMP + 300) return { anim: 'cast', tick: 7, x: HX - 2, trail: COL.orange };
      return { anim: 'cast', tick: 9, x: HX, trail: COL.orange }; } };
  }

  /* style: a two-jab rush and a rising launcher (new clip, built from the swing beats) */
  function skStyle(f) {
    var v = V(), t = v.ts, b = Math.max(S.G, f.arrive() - R(200 * t)), C0 = b + R(120 * t), D1 = C0 + R(55 * t), H1 = D1 + R(45 * t), H2 = H1 + R(95 * t), H3 = H2 + R(130 * t), tx = f.tx(), SX = tx - 26, END = H3 + R(380 * t);
    sayShout(SKILL.style.shout, SKILL.style.col);
    S.fx.push({ type: 'speed', g0: C0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 10, seed: b, life: 160 });
    S.fx.push({ type: 'dust', g0: C0, x: HX, y: GY, n: 6, dir: -1, seed: b + 2, life: 280 });
    S.fx.push({ type: 'line', g0: H1 - 15, x0: SX + 8, y0: GY - 34, x1: tx + 18, y1: GY - 34, w: 2, life: 110 });
    hit(f, H1, { dmg: 31, kb: f.big ? 1 : 3, stop: 30, shake: 2, star: 8, sparks: 6, col: COL.cyanL, units: 1 });
    S.fx.push({ type: 'line', g0: H2 - 15, x0: SX + 8, y0: GY - 26, x1: tx + 18, y1: GY - 28, w: 2, life: 110 });
    hit(f, H2, { dmg: 36, kb: f.big ? 1 : 3, stop: 30, shake: 2, star: 8, sparks: 6, col: COL.cyanL, units: 1, num: [10, 6] });
    S.fx.push({ type: 'arc', g0: H3 - 30, x: SX + 10, y: GY - 34, r: 32, a0: 1.2, a1: -1.5, th: 8, life: 180, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    finish(f, H3, { dmg: 164, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 110, shake: 5, dir: 'y', star: 14, sparks: 14, col: COL.cyanL, sparkCols: [COL.cyan, COL.cyanL, COL.pale], launch: [70, -560, 11], num: [-6, -8] }, 4);
    S.fx.push({ type: 'ring', g0: H3, x: tx, y: GY - 34, r0: 6, r1: 40, th: 3, col: COL.cyan, col2: COL.cyanL, life: 280 });
    S.fx.push({ type: 'speed', g0: H3, x0: tx - 30, x1: tx + 30, y0: 10, y1: GY - 10, n: 12, seed: H3, vert: 1, life: 240, col: COL.cyanL });
    S.act = { name: 'style', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < C0) { var u = a / (C0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.12 * eo(u), sy: 1 - 0.14 * eo(u), trail: TRAIL, outline: (Math.floor(a / 40) & 1) ? COL.cyan : null }; }
      if (g < D1) { var q = (g - C0) / (D1 - C0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, SX, eo(q)), sx: 1.5, sy: 0.82, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < H2 - 60) return swing(g, H1 - 35, { stab: 1, x: SX, ant: 15, str: 20, lunge: 6 });
      if (g < H3 - 70) return swing(g, H2 - 35, { x: SX, ant: 15, str: 20, lunge: 7 });
      if (g < H3) { return { anim: 'attack', tick: 2, x: SX - 2, sx: 1.12, sy: 0.86, trail: TRAIL }; }
      if (g < H3 + 140) { var r0 = (g - H3) / 140; return { anim: 'attack', tick: r0 < 0.3 ? 4 : 6, x: SX + 4, y: GY - R(Math.sin(Math.PI * r0) * 16), sx: r0 < 0.3 ? 0.9 : 1, sy: r0 < 0.3 ? 1.18 : 1, trail: TRAIL, smear: r0 < 0.3 ? 1 : 0 }; }
      var r = clamp((g - H3 - 140) / (END - H3 - 140), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(SX + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
  }

  function skSword(f) {
    var v = V(), t = v.ts, b = Math.max(S.G, f.arrive() - R(330 * t)), DASH0 = b + R(190 * t), DASH1 = b + R(265 * t), CUT = b + R(400 * t), tx = f.tx(), END_X = Math.min(W - 30, tx + 64), HOME0 = b + R(560 * t), END = b + R(760 * t);
    sayShout(SKILL.weapon.shout, SKILL.weapon.col);
    S.fx.push({ type: 'glint', g0: b + R(110 * t), x: HX - 14, y: GY - 58, life: 90 });
    S.fx.push({ type: 'dust', g0: DASH0, x: HX, y: GY, n: 6, dir: -1, seed: b + 9, life: 300 });
    S.fx.push({ type: 'speed', g0: DASH0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: b + 4, life: 180 });
    S.fx.push({ type: 'dust', g0: DASH1, x: END_X, y: GY, n: 5, dir: 1, seed: b + 11, life: 300 });
    S.fx.push({ type: 'line', g0: CUT - 80, x0: tx - 26, y0: GY - 52, x1: tx + 30, y1: GY - 6, w: 4 + S.weapon, life: 260, col: S.weapon ? COL.goldL : COL.cyanL, deep: S.weapon ? COL.orange : COL.cyanD });
    finish(f, CUT, { dmg: 87, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 130, shake: 5, dir: 'xy', star: 15, sparks: 16, col: COL.cyanL, launch: [330, -380, 12], num: [-4, -6] }, 5);
    S.fx.push({ type: 'ring', g0: CUT, x: tx, y: GY - 28, r0: 6, r1: 34, th: 3, col: COL.cyan, col2: COL.cyanL, life: 260 });
    S.fx.push({ type: 'debris', g0: CUT, x: tx, y: GY - 20, n: 10, seed: CUT, spd: [120, 260], ang: [-2.6, -0.4], grav: 900, life: 520, cols: [COL.wood, COL.woodD, COL.dust], size: 2 });
    S.act = { name: 'weapon', end: END, hero: function (g) {
      var a = g - b; if (a < 0) return idle(g);
      if (g < DASH0) { var u = a / (DASH0 - b); return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.14 * eo(u), sy: 1 - 0.16 * eo(u), trail: TRAIL }; }
      if (g < DASH1) { var q = (g - DASH0) / (DASH1 - DASH0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, END_X, eo(q)), sx: 1.7, sy: 0.78, trail: TRAIL, smear: 1, ghosts: 1 }; }
      if (g < DASH1 + 60) return { anim: 'attack', tick: 7, x: END_X + 4 * eo((g - DASH1) / 60), sx: 1.06, sy: 0.94, trail: TRAIL };
      if (g < CUT + 60) return { anim: 'attack', tick: 7, x: END_X + 4, trail: TRAIL };
      if (g < HOME0) return { anim: 'attack', tick: 9, x: END_X + 4, trail: TRAIL };
      var r = clamp((g - HOME0) / (END - HOME0), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(END_X + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 14), trail: TRAIL }; } };
  }

  /* ultimate: short in the farm (no cut-in), full with the cut-in on the boss */
  function skUlt(f, short) {
    var v = V(), t = short ? v.ts : 1, b = Math.max(S.G, f.arrive() - 200), CH = b + R((short ? 90 : 150) * t), IN = CH + R(90 * t), NH = short ? 3 : 5, GAP = R((short ? 75 : 80) * t), FIN, i, tx = f.tx(), big = !!f.big;
    var sides = big ? [[-34, 0, false], [-30, -16, false], [-38, -26, false], [-26, -10, false], [-34, -32, false]] : [[-34, 0, false], [34, 0, true], [-30, -14, false], [32, -18, true], [-26, -30, false]];
    if (!short) { addStop(CH, 640, 'cutin'); ev(CH, function () { note('cutin'); }); }
    else sayShout(SKILL.ult.shout, SKILL.ult.col);
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    FIN = hits[NH - 1] + R((short ? 140 : 170) * t);
    if (!big) f.lift = function (g) { if (g < IN) return 0; if (g < FIN) return -Math.min(34, (g - IN) * 0.09); if (g < FIN + 20) return -34 + 34 * (g - FIN) / 20; return 0; };
    var lift = function (g) { return f.lift ? f.lift(g) : 0; };
    hits.forEach(function (h, k) { var sd = sides[k % 5], hx = tx + sd[0], hy = GY + sd[1] + lift(h); arcFx(h - 25, hx, hy, false, sd[2], k & 1);
      hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 2, kb: 0, stop: 22, shake: 2, star: 8, sparks: 5, white: 30, num: [18 + (k & 1) * 14, 6 - k * 4], numLife: 380, units: 1, noScale: !short, feel: KN.ultFeel }); });
    var fx0 = tx, fy0 = GY - (big ? 44 : 30);
    S.fx.push({ type: 'line', g0: FIN - 10, x0: fx0 - 70, y0: fy0 - 70, x1: fx0 + 60, y1: fy0 + 40, w: 5, life: 320, col: COL.gold, deep: COL.orange });
    finish(f, FIN, { dmg: 9999, size: short ? 4 : 5, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: short ? 130 : 190, noScale: !short, shake: 8, shakeDur: 450, dir: 'xy', star: 22, starLife: 220, sparks: 22, col: COL.gold, launch: [520, -200, 16], num: [-20, -6], numDelay: 70, numLife: 760, canKill: 1, feel: KN.ultFeel }, 12);
    ev(FIN, function () { S.flashes.push({ T0: S.T, dur: 66, kind: 'invert' }); });
    S.fx.push({ type: 'ring', g0: FIN, x: fx0, y: fy0, r0: 8, r1: 70, th: 5, col: COL.gold, col2: COL.orange, life: 380 });
    S.fx.push({ type: 'ring', g0: FIN + 60, x: fx0, y: GY, r0: 6, r1: 90, th: 3, sq: 0.22, col: COL.dust, life: 380 });
    S.fx.push({ type: 'debris', g0: FIN, x: fx0, y: GY - 10, n: 18, seed: FIN, spd: [160, 340], ang: [-2.9, -0.2], grav: 900, life: 650, cols: [COL.wood, COL.woodD, COL.woodL, COL.dust], size: 2 });
    S.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 40, y1: H - 20, n: 16, seed: FIN + 3, life: 260, col: COL.gold });
    var END = FIN + R((short ? 320 : 420) * t);
    S.act = { name: 'ult', end: END, dimFrom: b, dimTo: FIN + 200, hero: function (g) {
      if (g < b) return idle(g);
      if (g <= CH) return { anim: 'attack', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange, trail: TRAIL };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'attack', tick: 5, x: lerp(HX, tx + sides[0][0], eo(q)), sx: 1.6, sy: 0.8, trail: TRAIL, smear: 1, ghosts: 1 }; }
      for (var k = 0; k < NH; k++) { var h = hits[k], sd = sides[k % 5]; if (g < h + GAP - 40 || k === NH - 1 && g < FIN - 110) { var ly = GY + sd[1] + lift(h); var p = swing(g, h - 40, { x: tx + sd[0] - (sd[2] ? -6 : 6), y: ly, flip: sd[2], ant: 18, str: 22, lunge: 6 }); p.ghosts = g - (h - 40) < 30 ? 1 : 0; return p; } }
      if (g < FIN - 12) { var q2 = (g - (FIN - 110)) / 98; return { anim: 'attack', tick: 2, x: lerp(tx - 26, tx - 34, eo(q2)), y: lerp(GY - 30, GY - 62, eo(q2)), outline: COL.gold, trail: TRAIL, ghosts: 1 }; }
      if (g < FIN + 5) return { anim: 'attack', tick: 4, x: tx - 22, y: GY - 38, sx: 1.2, sy: 1.15, trail: TRAIL, smear: 1 };
      if (g < FIN + 160) return { anim: 'attack', tick: 6, x: tx - 18, y: lerp(GY - 34, GY, eo((g - FIN) / 160)), trail: TRAIL };
      var r = clamp((g - FIN - 160) / (END - FIN - 160), 0, 1); return { anim: r < 1 ? 'attack' : 'victory', tick: 9, x: lerp(tx - 18, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL }; } };
    S.act.dim = function (g) { if (g < b) return 0; if (g < CH) return 0.5 * (g - b) / Math.max(1, CH - b); if (g < FIN + 200) return 0.5; return 0.5 * Math.max(0, 1 - (g - FIN - 200) / 150); };
    S.act.cutin = !short;
  }

  /* crew assist: the mate drops from the sky, ONE downward hit, bounces out. The hero steps back: three figures, clear space. */
  function actAssist(f) {
    var v = V(), t = v.ts, b = Math.max(S.G, f.arrive() - R(260 * t)), APEX = b + R(200 * t), HANG = APEX + R(70 * t), SLAM = HANG + R(55 * t), OUT = SLAM + R(120 * t), END = SLAM + R(260 * t), tx = f.tx(), MX = tx - 8, TOP = GY - 55, HITY = GY - 36;   // TOP: his weapon-up pose is 53 px tall, so the head stays on screen
    S.crew = 0; note('assist'); S.crewPop = S.T; S.queuedAssist = false;
    S.fx.push({ type: 'speed', g0: b, x0: MX - 20, x1: MX + 20, y0: 0, y1: TOP, n: 8, seed: b, vert: 1, life: APEX - b, col: COL.fire });
    S.fx.push({ type: 'beam', g0: SLAM - 10, x: tx - 2, y0: HITY - 4, y1: GY, w: 5, life: 220, col: COL.pale, deep: COL.orange });
    S.fx.push({ type: 'arc', g0: SLAM - 35, x: MX + 6, y: GY - 62, r: 30, a0: -2.0, a1: 0.9, th: 8, life: 170, col: COL.fire, edge: COL.pale, deep: COL.orange });
    var o = { dmg: 312, size: 3, ncol: COL.fire, nshade: COL.orange, kb: 0, stop: 120, shake: 6, dir: 'y', star: 14, sparks: 12, col: COL.fire, sy: -10, launch: [140, -600, 6], num: [58, 40] };
    if (f.big) { o.units = 6; hit(f, SLAM, o); } else { kill(f, SLAM, o); f.death.g = SLAM + 100; }   // crushed flat first, then popped up
    f.squash = SLAM;
    S.fx.push({ type: 'ring', g0: SLAM, x: tx, y: GY, r0: 4, r1: 62, th: 3, sq: 0.25, col: COL.fire, col2: COL.dust, life: 340 });
    S.fx.push({ type: 'debris', g0: SLAM, x: tx, y: GY - 4, n: 14, seed: SLAM, spd: [120, 280], ang: [-2.9, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
    S.fx.push({ type: 'pillar', g0: SLAM + 10, x: tx, w: 22, h: 26, seed: 3, life: 240, pal: [[COL.dustD, 1], [COL.dust, 0.6]] });
    S.act = { name: 'assist', end: END, hero: function (g) {   // the hero steps back and braces, out of the way
      var a = g - b; if (a < 0) return idle(g);
      if (g < SLAM + 160) return { anim: 'idle', tick: 0, x: HX - R(8 * eo(a / 120)), sx: 1.04, sy: 0.96, trail: TRAIL };
      var r = clamp((g - SLAM - 160) / (END - SLAM - 160), 0, 1); return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX - 8 + 8 * eo(r), trail: TRAIL }; } };
    S.mateAct = { end: OUT + R(340 * t), pose: function (g) {
      if (g < b) return null;
      if (g < APEX) { var q = (g - b) / (APEX - b); return { anim: 'attack', tick: 1, x: MX, y: lerp(-10, TOP, eo(q)), sx: 0.92, sy: 1.1, trail: MATE_TRAIL, ghosts: 1 }; }   // drops in from above the screen
      if (g < HANG) return { anim: 'attack', tick: 2, x: MX, y: TOP + R((g - APEX) / (HANG - APEX) * 3), trail: MATE_TRAIL, outline: (Math.floor(g / 35) & 1) ? COL.fire : COL.pale };      // the held beat: weapon up, high above
      if (g < SLAM) { var s2 = (g - HANG) / (SLAM - HANG); return { anim: 'attack', tick: 4, x: MX, y: lerp(TOP, HITY, ei(s2)), sx: 0.9, sy: 1.12, trail: MATE_TRAIL, smear: 1, ghosts: 1 }; }   // the fall
      if (g < OUT) return { anim: 'attack', tick: 6, x: MX, y: HITY, sx: g < SLAM + 40 ? 1.2 : 1, sy: g < SLAM + 40 ? 0.82 : 1, trail: MATE_TRAIL };
      var r = (g - OUT) / R(340 * t); if (r > 1) return null;
      return { anim: 'attack', tick: 9, x: lerp(MX, MX - 70, r), y: HITY - Math.sin(Math.PI * Math.min(1, r * 0.8)) * 40 - r * 90, rot: -r * 6, trail: MATE_TRAIL, ghosts: 1 }; } };
  }

  /* ============================================================ spawning, kills, progress */
  function spawnFoe(enter) {
    var s = sea(), id = s.foes[S.spawnN % s.foes.length], f, vari = null;
    S.spawnN++;
    if (S.spawnN % KN.variantEvery === 1) S.vslot = S.spawnN + 2 + Math.floor(RNG() * (KN.variantEvery - 3));   // a bag: one variant in every 12
    if (S.forceVariant || S.spawnN === S.vslot) { vari = VNAMES[Math.floor(RNG() * 3)]; S.forceVariant = false; }
    f = new Foe(foeH(id), FX + (S.spawnN % 2) * 4, enter, V().slide); f.id = id; f.hpLeft = V().hp; f.vari = vari;
    if (vari) { var lk = VLOOK[vari]; S.fx.push({ type: 'ring', g0: f.arrive(), x: f.x - 4, y: GY, r0: 4, r1: 30, th: 2, sq: 0.3, col: lk.ring, col2: lk.ring2, life: 300 }); S.fx.push({ type: 'glint', g0: f.arrive(), x: f.x - 4, y: GY - 62, life: 200, col: lk.ring2 }); ev(f.arrive(), function () { note('variant'); }); }
    S.foes.push(f); return f;
  }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function front() { for (var i = 0; i < S.foes.length; i++) { var f = S.foes[i]; if (!f.doomed && !f.big) return f; } return null; }
  function onKill(f, at) {
    S.kills++; S.killTimes.push(S.T); note('kill');
    var mult = S.G < S.x2Until ? 2 : 1, n = (f.vari ? KN.coinsPerKill * KN.variantPay : KN.coinsPerKill), rc = rng(S.kills * 13 + 1);
    for (var j = 0; j < n; j++) S.coins.push({ g0: S.G, x: at.x, y: at.y, vx: -60 + rc() * 140 * (f.vari ? 1.6 : 1), vy: -140 - rc() * (f.vari ? 220 : 120), burst: 200 + rc() * 60, fly: 260 + j * (f.vari ? 18 : 25), val: mult, big: !!f.vari });
    if (S.mode === 'farm') S.crew = Math.min(KN.crewKills, S.crew + 1);
    if (f.vari) { var key = f.id + '|' + f.vari; if (!S.book[key]) { S.book[key] = S.T + 600; S.bookBump = S.T + 600; var rI = sea().foes.indexOf(f.id), qI = VNAMES.indexOf(f.vari); S.bookFly.push({ T0: S.T, x: at.x, y: at.y, tx: 6 + 18 + qI * 5 + 2, ty: 4 - 1 + rI * 5 + 2, col: VLOOK[f.vari].ring }); note('book'); } }
    if (S.mode === 'farm' && !S.wall) {
      S.stageKills++;
      if (S.stageKills >= KN.stageKills) {
        note('stage');
        if (S.stage >= KN.stages) { S.stageKills = KN.stageKills; S.bossPending = true; }
        else { S.stage++; S.stageKills = 0; S.scrollStep.push({ T0: S.T, d: 70 }); S.stagePop = S.T; }
      }
    }
  }

  /* ============================================================ the boss */
  function dmgMul() { return 1 + S.weapon * KN.weaponBonus; }
  function bossMax() { return KN.bossHp[S.sea % KN.bossHp.length]; }
  function bossLeft() { return Math.max(0, bossMax() - S.bossDealt); }
  function bossHp() { var hp = bossLeft() / bossMax(); if (S.boss && !S.boss.death) hp = Math.max(hp, 1 / 100); return clamp(hp, 0, 1); }   // honest: the bar is (max - damage shown) / max
  function bossDamage(u) { S.bossDealt += u; S.bossHitT = S.T; }
  function bossTime() { return KN.bossMs * (S.attempt > 1 ? KN.retryTime : 1); }
  function ultTotal() { return R((44 + 51 + 47 + 58 + 62) * dmgMul()) + 9999; }   // what the next ultimate will show, in total
  function startBoss() {
    S.bossPending = false; S.mode = 'boss'; S.finisher = false; S.finisherFired = false; S.bossDealt = 0; S.wall = false; note('boss');
    S.foes.forEach(function (f) { if (!f.doomed) { f.leave = S.G; f.doomed = true; } });
    var id = sea().boss, h = BOSSES[id]; if (!h) { var b0 = P.boss(id); h = BOSSES[id] = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; }
    var f = new Foe(h, BX, S.G + 400, 700); f.big = 1; f.hx = id === 'leviathan' ? -40 : -34; f.hy = 46; f.id = id; f.hpLeft = 9999;
    S.boss = f; S.foes.push(f); S.bossT0 = f.arrive(); S.nextSkill = 0; S.lightsSince = 0;
    KN.order.forEach(function (n, i) { S.cdEnd[n] = S.G + 600 + i * 400; });
    S.cdEnd.ult = S.G + 9000;
  }
  function bossKilled(f) {
    S.mode = 'win'; S.winT = S.T; S.winStep = 0; note('bosswin');
    S.flashes.push({ T0: S.T, dur: 90, kind: 'invert' }); shake(10, 700, 'xy');
    var cx = f.x - 20, cy = GY - 50, rc = rng(99);
    for (var i = 0; i < 40; i++) S.coins.push({ g0: S.G + i * 12, x: cx + (rc() - 0.5) * 40, y: cy + (rc() - 0.5) * 40, vx: -120 + rc() * 240, vy: -220 - rc() * 200, burst: 300 + rc() * 120, fly: 320 + i * 8, val: 5, big: true });
    S.fx.push({ type: 'ring', g0: S.G, x: cx, y: cy, r0: 10, r1: 120, th: 6, col: COL.gold, col2: COL.pale, life: 600 });
    S.fx.push({ type: 'parts', g0: S.G, x: cx, y: cy, n: 50, seed: 5, spd: [150, 380], ang: [-3.1, 0.1], grav: 380, life: 900, cols: [COL.gold, COL.orange, COL.pale, COL.fire], streak: 0.03, size: 2 });
  }
  function fail() {
    S.mode = 'fail'; S.failT = S.T; S.act = null; note('fail');
    var b = document.getElementById('more'); if (b) b.className = 'on';
  }
  function power() {
    if (S.mode !== 'fail') return;
    S.mode = 'power'; S.powerT = S.T; S.powerG = S.G; note('power');
    var b = document.getElementById('more'); if (b) b.className = '';
    S.fx.push({ type: 'gather', g0: S.G, x: HX + 2, y: GY - 30, r: 70, n: 60, seed: 4, life: 1200, cols: [COL.pale, COL.gold, COL.goldL] });
    ev(S.G + 1200, function () { S.weapon++; S.pop.weapon = S.T; S.plusT = S.T; shake(4, 260, 'xy'); S.flashes.push({ T0: S.T, dur: 60, col: COL.goldL, kind: 'screen' });
      S.fx.push({ type: 'ring', g0: S.G, x: HX, y: GY - 30, r0: 6, r1: 60, th: 4, col: COL.gold, col2: COL.pale, life: 420 });
      S.fx.push({ type: 'pillar', g0: S.G, x: HX, w: 18, h: 90, seed: 2, life: 500, pal: [[COL.goldD, 1], [COL.gold, 0.7], [COL.goldL, 0.4], [COL.pale, 0.2]] }); });
  }
  function toWall() {
    S.mode = 'farm'; S.wall = true; S.wallUntil = S.G + KN.wallFarmMs; S.attempt++; note('wall');
    if (S.boss) { S.boss.leave = S.G; }
    spawnFoe(S.G + 500);
    KN.order.forEach(function (n, i) { S.cdEnd[n] = S.G + 1500 + i * 1500; });
  }
  function nextSea() {
    S.sea++; S.stage = 1; S.stageKills = 0; S.attempt = 1; S.wall = false; S.mode = 'farm'; S.boss = null; S.book = {}; S.skullBroken = -1; S.spawnN = 0;
    S.foes = S.foes.filter(function (f) { return !f.big; });
    spawnFoe(S.G + 200); note('sea');
    KN.order.forEach(function (n, i) { S.cdEnd[n] = S.G + 2000 + i * 1500; });
  }

  /* ============================================================ the brain: picks the next action when the last one ends */
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function brain() {
    if (S.act && S.G < S.act.end) return;
    S.act = null;
    if (S.mode === 'farm') {
      if (S.bossPending) { startBoss(); return; }
      if (S.wall && S.G >= S.wallUntil) { startBoss(); return; }
      var f = front(); if (!f) f = spawnFoe(S.G);
      if (f.arrive() > S.G + 600) return;
      if ((S.crew >= KN.crewKills || S.queuedAssist) && (!S.mateAct || S.G > S.mateAct.end)) return actAssist(f);
      return pickHit(f);
    }
    if (S.mode === 'boss') {
      var bf = S.boss; if (!bf || bf.death) return;
      if (S.finisherFired) { if (!S.act) S.act = { name: 'wait', end: S.G + 100, hero: function (g) { return idle(g); } }; return; }
      if (S.G > bf.arrive() && S.G - S.bossT0 >= bossTime()) return fail();   // only when the numbers fell short: nothing is taken, the retry comes stronger
      if (S.G < bf.arrive() - 300) return;
      if (bossLeft() <= ultTotal()) { S.finisher = true; S.finisherFired = true; S.nextSkill = 0; note('finisher'); return actSkill('ult', bf); }   // the bar is in reach of one ultimate: it charges and finishes
      return pickHit(bf);
    }
  }
  function pickHit(f) {
    var q = S.queued; if (q && ready(q)) { S.queued = null; if (KN.order[S.nextSkill] === q) S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(q, f); }
    var n = KN.order[S.nextSkill];
    if (n === 'ult' && f.big && bossLeft() - ultTotal() < KN.ultSave) { S.nextSkill = 0; n = KN.order[0]; }   // an ultimate that would leave a sliver waits: the finisher will take it all
    if (ready(n) && S.lightsSince >= V().lightsBetween && (f.big || f.hpLeft === V().hp)) { S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(n, f); }
    return actLight(f);
  }

  /* ============================================================ time: game time stops at hit-stops; events fire when G passes them */
  function step(d) {
    var rem = d, guard = 0;
    while (rem > 0 && guard++ < 50) {
      if (S.freeze) { var use = Math.min(rem, S.freeze.left); S.freeze.left -= use; rem -= use; if (S.freeze.left <= 0) S.freeze = null; continue; }
      var st = null; while (S.stops.length && S.stops[0].s < S.G) S.stops.shift();
      if (S.stops.length && S.stops[0].s <= S.G + rem) st = S.stops.shift();
      if (st) { rem -= st.s - S.G; S.G = st.s; runEvents(); S.freeze = { s: st.s, left: st.d, d: st.d, kind: st.kind }; continue; }
      S.G += rem; rem = 0;
    }
    runEvents(); logic();
  }
  function runEvents() { var n = 0; while (S.events.length && S.events[0].g <= S.G && n++ < 200) { var e = S.events.shift(); e.fn(); } }
  function logic() {
    brain();
    if (S.mateAct && S.G > S.mateAct.end) S.mateAct = null;
    // coins land on the counter
    S.coins.forEach(function (c) { if (!c.got && S.G >= c.g0 + c.burst + c.fly) { c.got = 1; S.coinTotal += c.val; S.bump = S.T; } });
    // the gull
    if (!S.gullNext) S.gullNext = S.G + KN.gullFirst;
    if (!S.gull && S.G >= S.gullNext && (S.mode === 'farm' || S.mode === 'boss')) { S.gull = { g0: S.G, hit: false }; note('gull'); }
    if (S.gull && !S.gull.hit && S.G - S.gull.g0 > KN.gullCross) { S.gull = null; S.gullNext = S.G + lerp(KN.gullGap[0], KN.gullGap[1], RNG()); }
    if (S.gull && S.gull.hit && S.T - S.gull.hitT > 900) { S.gull = null; S.gullNext = S.G + lerp(KN.gullGap[0], KN.gullGap[1], RNG()); }
    // fail / power / win sequencing (real time)
    if (S.mode === 'fail' && S.T - S.failT > KN.failWaitMs) power();
    if (S.mode === 'power' && S.T - S.powerT > KN.powerMs) toWall();
    if (S.mode === 'win') {
      var a = S.T - S.winT;
      if (S.winStep === 0 && a > 1200) { S.winStep = 1; S.skullBroken = S.T; shake(3, 200); note('skull'); }
      if (S.winStep === 1 && a > 2200) { S.winStep = 2; S.banner = { T0: S.T, txt: 'SEA ' + (S.sea + 2) }; S.palMix = { T0: S.T, from: S.sea, to: S.sea + 1 }; }
      if (S.winStep === 2 && a > 3600) { S.winStep = 3; nextSea(); }
    }
    // tidy
    if ((S.frameN = (S.frameN || 0) + 1) % 120 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.coins = S.coins.filter(function (c) { return !c.got; });
      S.foes = S.foes.filter(function (f) { return !f.gone(S.G); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.killTimes = S.killTimes.filter(function (t) { return S.T - t < 120000; });
    }
  }

  /* ============================================================ background: sky, islands, sea scroll; the deck stays (we are on the ship) */
  var BGC = {};
  function bgLayers(si) {
    if (BGC[si]) return BGC[si];
    var p = SEAS[si % SEAS.length].pal, o = {}, i, r = rng(si * 31 + 5);
    var sky = document.createElement('canvas'); sky.width = W; sky.height = 80; var s = sky.getContext('2d');
    var bands = [[0, 22], [22, 22], [44, 18], [62, 18]];
    bands.forEach(function (b, k) { s.fillStyle = p.sky[k]; s.fillRect(0, b[0], W, b[1]); if (k > 0) { s.fillStyle = p.sky[k]; for (var x = 0; x < W; x++) if ((x & 1) === 0) s.fillRect(x, b[0] - 1, 1, 1); for (x = 1; x < W; x += 4) s.fillRect(x, b[0] - 2, 1, 1); } });
    s.fillStyle = p.sun; disc(s, 214, 40, 9, 1); s.fillStyle = p.sky[3]; for (i = 0; i < 4; i++) s.fillRect(200, 38 + i * 3, 30, 1);
    s.fillStyle = '#E8D8A8'; for (i = 0; i < 20; i++) s.fillRect(Math.floor(r() * W), Math.floor(r() * 36), 1, 1);
    o.sky = sky;
    function islands(col, hMax, seed, n) { var c = document.createElement('canvas'); c.width = 512; c.height = 40; var g = c.getContext('2d'), rr = rng(seed); g.fillStyle = col;
      for (var k = 0; k < n; k++) { var cx = rr() * 512, w = 20 + rr() * 50, h = 4 + rr() * hMax, pk = rr() * 0.6 + 0.2; for (var dx = -w; dx <= w; dx++) { var u = dx / w, hh = h * (u < pk - 1 ? 0 : 1) * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6)); hh = R(hh + (rr() < 0.15 ? 1 : 0)); for (var rep = -512; rep <= 512; rep += 512) g.fillRect(R(cx + dx + rep), 40 - hh, 1, hh); } }
      return c; }
    o.far = islands(p.isl2, 10, si * 7 + 1, 7); o.near = islands(p.isl, 18, si * 7 + 2, 4);
    BGC[si] = o; return o;
  }
  var DECK = null;
  function deck() {
    if (DECK) return DECK; DECK = document.createElement('canvas'); DECK.width = W; DECK.height = 60; var b = DECK.getContext('2d'), i;
    b.fillStyle = COL.woodD; b.fillRect(0, 0, W, 12); b.fillStyle = '#5A3A22'; b.fillRect(0, 3, W, 1); b.fillStyle = COL.wood; for (i = 0; i < W; i += 20) b.fillRect(i, 2, 3, 9); b.fillStyle = COL.woodL; b.fillRect(0, 0, W, 2);   // the bulwark
    b.fillStyle = '#5A3A22'; b.fillRect(0, 12, W, 6);
    b.fillStyle = COL.wood; b.fillRect(0, 18, W, 42); b.fillStyle = '#7A4E2C'; b.fillRect(0, 18, W, 2);
    b.fillStyle = COL.woodD; for (i = 0; i < 6; i++) b.fillRect(0, 24 + i * 7, W, 1); for (i = 0; i < 40; i++) b.fillRect((i * 53) % W, 24 + (i % 6) * 7, 1, 7);
    return DECK;
  }
  function drawWorldBg(c, si, ox, oy, scroll, g) {
    var o = bgLayers(si), p = SEAS[si % SEAS.length].pal, HZ = 72;
    c.drawImage(o.sky, ox, oy - 4);
    var fx = -((scroll * 0.18) % 512), nx = -((scroll * 0.4) % 512);
    c.drawImage(o.far, R(fx) + ox, HZ - 40 + oy); c.drawImage(o.far, R(fx) + 512 + ox, HZ - 40 + oy);
    c.drawImage(o.near, R(nx) + ox, HZ - 38 + oy); c.drawImage(o.near, R(nx) + 512 + ox, HZ - 38 + oy);
    c.fillStyle = p.sea; c.fillRect(ox - 6, HZ + oy, W + 12, 26);
    c.fillStyle = p.seaD; c.fillRect(ox - 6, HZ + 18 + oy, W + 12, 8);
    var wr = rng(9), sx = scroll * 0.75 + g * 0.006;
    for (var i = 0; i < 26; i++) { var y = HZ + 2 + Math.floor(wr() * 22), sp = 0.5 + (y - HZ) / 22, x = ((wr() * 600 - sx * sp) % 300 + 300) % 300 - 22; c.fillStyle = (i & 1) ? p.seaL : p.sky[3]; c.fillRect(R(x) + ox, y + oy, 4 + (i % 4) * 3, 1); }
    c.drawImage(deck(), ox, HZ + 24 + oy);
  }

  /* ============================================================ HUD pixel art */
  var ICONS = {
    fruit: ['.....gg.....', '....gGg.....', '...ooGoooo..', '..oyooooooo.', '.oyoodddoooo', '.oooddoddooo', '.ooodoooddoo', '.oooddddoooo', '.ooooooodooo', '..oooodddoo.', '...oooooooo.', '....ooooo...'],
    style: ['............', '...ss.ss....', '..sSSsSSs...', '..sSSsSSss..', '.ssssssssss.', '.sSSSSSSSss.', '.ssssssssss.', '..sssssssss.', '...ssssss...', '....cccc....', '...cccccc...', '...cc..cc...'],
    weapon: ['..........ww', '.........wlw', '........wlw.', '.......wlw..', '......wlw...', '.....wlw....', '..g.wlw.....', '...gww......', '...bgg......', '..bb..g.....', '.bb.........', 'bb..........'],
    ult: ['.....y......', '.....Y......', '....yYy.....', '....YWY.....', 'yyyYYWYYyyy.', '.yYYWWWYYy..', '..yYYWYYy...', '...yYYYy....', '..yYy.yYy...', '..yy...yy...', '.y.......y..', '............']
  };
  var ICOL = { g: '#4CC06A', G: '#2A7A40', o: '#B06CFF', y: '#E8C8FF', d: '#6A2EB0', s: '#FFD0A0', S: '#C98A5C', c: '#5FD4FF', w: '#C8F4FF', l: '#FFFFFF', b: '#7A4E2C', Y: '#FFD23C', W: '#FFF4D8' };
  var PERIM = null;
  function perim() {   // the square ring 2 px outside an icon, clockwise from top centre
    if (PERIM) return PERIM; var o = [], lo2 = -3, hi = IS + 1, m = IS / 2, i;
    for (i = m; i <= hi; i++) o.push([i, lo2]); for (i = lo2; i <= hi; i++) o.push([hi, i]); for (i = hi; i >= lo2; i--) o.push([i, hi]); for (i = hi; i >= lo2; i--) o.push([lo2, i]); for (i = lo2; i < m; i++) o.push([i, lo2]);
    return (PERIM = o);
  }
  var WGOLD = { w: '#FFD23C', l: '#FFF4D8' };   // the upgraded blade
  function iconMap(c, map, x, y, sc, over) { for (var r = 0; r < map.length; r++) for (var q = 0; q < map[r].length; q++) { var ch = map[r][q]; if (ch === '.') continue; c.fillStyle = (over && over[ch]) || ICOL[ch] || '#fff'; c.fillRect(x + q * sc, y + r * sc, sc, sc); } }
  var ICX = [92, 114, 136, 158], ICY = 120, IS = 18;
  function drawIcons(c) {
    KN.order.forEach(function (n, i) {
      var x = ICX[i], y = ICY, rdy = ready(n), cd = KN.cd[n] * (S.mode === 'boss' ? 0.6 : 1), left = Math.max(0, (S.cdEnd[n] || 0) - S.G), prog = 1 - clamp(left / cd, 0, 1), pa = S.T - (S.pop[n] || -9999);
      var pop = pa < 160 ? -2 : pa < 260 ? -1 : 0, nxt = KN.order[S.nextSkill] === n, da = S.T - (S.deny[n] || -9999), pr = S.T - (S.press[n] || -9999);
      if (pr < 110) pop = 1;                                                               // tapped while ready: pushed in, fires next
      if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;             // tapped while charging: a small no-shake
      c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + pop, IS + 2, IS + 2);
      c.fillStyle = rdy ? '#2A3A78' : '#151C3A'; c.fillRect(x, y + pop, IS, IS);
      iconMap(c, ICONS[n], x + 3, y + 3 + pop, 1, n === 'weapon' && S.weapon > 0 ? WGOLD : null);
      var pulse = da < 320 && (Math.floor(da / 80) & 1) === 0;
      if (!rdy) { c.fillStyle = pulse ? 'rgba(8,6,18,0.4)' : 'rgba(8,6,18,0.72)'; for (var yy = 0; yy < IS; yy++) for (var xx = 0; xx < IS; xx++) { var an = Math.atan2(xx - IS / 2 + 0.5, -(yy - IS / 2 + 0.5)); an = (an + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2); if (an > prog) c.fillRect(x + xx, y + yy + pop, 1, 1); } }
      var bc = rdy ? ((Math.floor(S.T / 220) & 1) && nxt ? COL.pale : COL.gold) : '#3A4680';
      if (pa < 120 || pr < 110) bc = COL.pale;
      if (da < 320) { c.fillStyle = pulse ? COL.pale : SKILL[n].col; var PR = perim(), np = Math.round(PR.length * prog); for (var k2 = 0; k2 < np; k2++) c.fillRect(x + PR[k2][0], y + pop + PR[k2][1], 2, 2); }   // the cooldown ring (around the icon) traces how full it is, and pulses
      c.fillStyle = bc; c.fillRect(x, y + pop, IS, 1); c.fillRect(x, y + IS - 1 + pop, IS, 1); c.fillRect(x, y + pop, 1, IS); c.fillRect(x + IS - 1, y + pop, 1, IS);
      if (pa < 260) { c.fillStyle = SKILL[n].col; ring(c, x + IS / 2, y + IS / 2 + pop, 10 + pa / 20, 1, 1, pa > 160 ? 0.5 : 1); }
      if (n === 'weapon' && S.weapon > 0 && (Math.floor(S.T / 600) % 4) === 0) { c.fillStyle = COL.pale; c.fillRect(x + 13, y + 3 + pop, 1, 1); c.fillRect(x + 12, y + 4 + pop, 3, 1); c.fillRect(x + 13, y + 5 + pop, 1, 1); }   // +1 = the blade itself turned gold (no '+1' digits); a glint now and then
    });
  }
  function drawRoad(c) {
    var n = KN.stages, sp = 11, w = n * sp + 12, x0 = 128 - Math.floor(w / 2) + 4, y = 16, i;
    c.fillStyle = COL.ink; c.fillRect(x0 - 2, y - 1, (n - 1) * sp + 14, 3);
    c.fillStyle = '#3A4680'; c.fillRect(x0, y, (n - 1) * sp + 10, 1);
    for (i = 0; i < n; i++) {
      var cx = x0 + i * sp, st = i + 1, done = st < S.stage || (st === S.stage && S.stageKills >= KN.stageKills), cur = st === S.stage && !done;
      c.fillStyle = COL.ink; disc(c, cx, y, 4, 1);
      c.fillStyle = done ? COL.gold : '#1B2350'; disc(c, cx, y, 3, 1);
      if (done) { c.fillStyle = COL.goldL; c.fillRect(cx - 1, y - 2, 2, 1); }
      if (cur) { var fr = S.stageKills / KN.stageKills, rows = Math.round(fr * 7); c.fillStyle = COL.gold; for (var r = 0; r < rows; r++) { var yy = y + 3 - r, ww = Math.floor(Math.sqrt(Math.max(0, 9 - (yy - y) * (yy - y) + 2.4))); c.fillRect(cx - ww, yy, 2 * ww + 1, 1); }
        var pu = Math.floor(S.T / 180) % 4; c.fillStyle = pu < 2 ? COL.pale : COL.gold; ring(c, cx, y, 5 + (pu & 1), 1, 1, 1); }
      if (S.stagePop && S.T - S.stagePop < 400 && st === S.stage - 1) { c.fillStyle = COL.pale; ring(c, cx, y, 5 + (S.T - S.stagePop) / 40, 1, 1, 0.5); }
    }
    // the skull
    var sx = x0 + n * sp + 3, sy = y - 4, br = S.skullBroken > 0 ? S.T - S.skullBroken : -1, bossy = S.mode === 'boss' || S.bossPending, red = bossy && (Math.floor(S.T / 200) & 1);
    var SK = ['.WWWWW.', 'WWWWWWW', 'W..W..W', 'W..W..W', 'WWW.WWW', '.WWWWW.', '.W.W.W.'];
    if (br < 0) { c.fillStyle = COL.ink; c.fillRect(sx - 1, sy - 1, 9, 9); for (var r2 = 0; r2 < 7; r2++) for (var q = 0; q < 7; q++) if (SK[r2][q] === 'W') { c.fillStyle = red ? COL.red : COL.pale; c.fillRect(sx + q, sy + r2, 1, 1); } }
    else { var rr = rng(3); for (var k = 0; k < 14; k++) { var vx = (rr() - 0.5) * 80, vy = -40 - rr() * 60, s2 = br / 1000, px2 = sx + 3 + vx * s2, py2 = sy + 3 + vy * s2 + 120 * s2 * s2; if (py2 < H) { c.fillStyle = k & 1 ? COL.pale : COL.gold; c.fillRect(R(px2), R(py2), 2, 2); } } if (br < 120) { c.fillStyle = COL.pale; disc(c, sx + 3, sy + 3, 6, 1); } }
    if (bossy && br < 0) { c.fillStyle = red ? COL.red : COL.redD; ring(c, sx + 3, sy + 3, 7, 1, 1, 0.5); }
    return { x0: x0, sx: sx };
  }
  function drawBossBars(c) {
    var wonA = S.mode === 'win' ? S.T - S.winT : -1;
    if (!S.boss || !(S.mode === 'boss' || wonA >= 0 && wonA < 1100)) return;   // after the finisher the empty bar stays a beat, so the 9999 is seen breaking it
    if (wonA >= 0 && (Math.floor(wonA / 90) & 1) && wonA > 500) return;
    var x0 = 78, w = 100, y = 26, hp = bossHp(), tl = clamp(1 - (S.G - S.bossT0) / bossTime(), 0, 1), hb = S.T - (S.bossHitT || -999) < 80;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 1, w + 2, 6); c.fillStyle = '#2A1020'; c.fillRect(x0, y, w, 4);
    c.fillStyle = hb ? COL.pale : COL.red; c.fillRect(x0, y, R(w * hp), 4); c.fillStyle = '#FF7A5C'; c.fillRect(x0, y, R(w * hp), 1);
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y + 6, w + 2, 3); c.fillStyle = tl < 0.25 && (Math.floor(S.T / 250) & 1) ? COL.pale : COL.gold; c.fillRect(x0, y + 7, R(w * tl), 1);
    // hourglass
    var hx = x0 - 7, hy = y + 1; c.fillStyle = COL.ink; c.fillRect(hx - 1, hy - 1, 7, 9); c.fillStyle = COL.gold; c.fillRect(hx, hy, 5, 1); c.fillRect(hx, hy + 6, 5, 1); c.fillRect(hx + 1, hy + 1, 3, 1); c.fillRect(hx + 2, hy + 2, 1, 3); c.fillRect(hx + 1, hy + 5, 3, 1);
  }
  function drawCrew(c) {
    var cx = 18, cy = 58, full = S.crew >= KN.crewKills, fr = S.crew / KN.crewKills, pa = S.T - (S.crewPop || -9999), da = S.T - (S.mateDeny || -9999), pulse = da < 320 && (Math.floor(da / 80) & 1) === 0;
    if (da < 320) cx += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;   // tapped before the ring is full: a small no-shake, the ring pulses
    c.fillStyle = COL.ink; disc(c, cx, cy, 16, 1); c.fillStyle = '#1B2350'; disc(c, cx, cy, 14, 1);
    var N = 90; for (var i = 0; i < N; i++) { var u = i / N, a = -Math.PI / 2 + u * Math.PI * 2, on = u <= fr; c.fillStyle = on ? (full && (Math.floor(S.T / 150) & 1) || pulse ? COL.pale : COL.fire) : (pulse ? '#4A5690' : '#2A3460'); c.fillRect(R(cx + Math.cos(a) * 14.5) - 1, R(cy + Math.sin(a) * 14.5) - 1, 2, 2); }
    c.save(); c.beginPath(); c.rect(cx - 12, cy - 12, 24, 24); c.clip(); P.draw(c, mate, cx - 14, cy - 13, { size: 'bust', k: 1 }); c.restore();
    if (full) { c.fillStyle = COL.fire; ring(c, cx, cy, 17 + (Math.floor(S.T / 120) % 3), 1, 1, 0.5); }
    if (pa < 300) { c.fillStyle = COL.pale; ring(c, cx, cy, 16 + pa / 15, 2, 1, pa > 150 ? 0.5 : 1); }
  }
  function drawBook(c) {
    var x = 6, y = 4, pa = S.T - S.bookBump < 0 ? 9999 : S.T - S.bookBump, b = pa < 300 ? -R(3 * Math.sin(Math.PI * pa / 300)) : 0;
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + b, 17, 14);
    c.fillStyle = COL.pale; c.fillRect(x + 2, y + 1 + b, 13, 11); c.fillStyle = '#C9B890'; for (var pl = 0; pl < 5; pl++) c.fillRect(x + 3, y + 2 + pl * 2 + b, 12, 1);   // the page block
    c.fillStyle = '#6B4428'; c.fillRect(x, y + b, 13, 11); c.fillStyle = '#4A2E1A'; c.fillRect(x, y + b, 3, 11); c.fillStyle = '#8A5A34'; c.fillRect(x + 3, y + b, 10, 1);   // cover + spine
    c.fillStyle = COL.gold; c.fillRect(x + 4, y + 2 + b, 8, 1); c.fillRect(x + 4, y + 8 + b, 8, 1); c.fillStyle = COL.goldL; c.fillRect(x + 7, y + 4 + b, 2, 1); c.fillRect(x + 6, y + 5 + b, 4, 1); c.fillRect(x + 7, y + 6 + b, 2, 1);   // gold bands and a gem
    if (pa < 500) { c.fillStyle = COL.goldL; ring(c, x + 7, y + 5, 9 + pa / 40, 1, 1, pa > 300 ? 0.5 : 1); }
    var foes = sea().foes, op = S.T - (S.bookTap || -9999);
    c.fillStyle = COL.ink; c.fillRect(x + 17, y - 2, 17, 17);
    for (var r = 0; r < 3; r++) for (var q = 0; q < 3; q++) { var key = foes[r] + '|' + VNAMES[q], got = S.book[key] && S.T >= S.book[key], px0 = x + 18 + q * 5, py0 = y - 1 + r * 5 - (op < 400 && Math.floor(op / 60) % 3 === r ? 1 : 0), fresh = got && S.T - S.book[key] < 500;   // the spark lands, the pip flashes
      c.fillStyle = got ? (fresh && (Math.floor(S.T / 60) & 1) ? COL.pale : VLOOK[VNAMES[q]].ring) : (op < 400 ? '#3A4680' : '#26306A'); c.fillRect(px0, py0, 4, 4);
      if (got) { c.fillStyle = COL.pale; c.fillRect(px0, py0, 1, 1); } }   // one pip per enemy (row) and look (column): filled in that look's colour when caught
    S.bookFly = S.bookFly.filter(function (f) { var a = S.T - f.T0; if (a > 600) return false; var u = ei(a / 600), fx = lerp(f.x, f.tx || x + 7, u), fy = lerp(f.y, f.ty || y + 5, u) - Math.sin(Math.PI * a / 600) * 30; c.fillStyle = f.col; disc(c, fx, fy, 2, 1); c.fillStyle = COL.pale; c.fillRect(R(fx), R(fy), 1, 1); return true; });
  }
  function drawCounter(c) {
    var x2 = S.G < S.x2Until, s = S.T - S.bump < 90 ? 3 : 2, str = String(S.coinTotal), cx = W - 14, cy = 9;
    if (x2) { var left = (S.x2Until - S.G) / KN.x2Ms, ww = 4 * s * str.length + 12; c.fillStyle = '#5A3A08'; c.fillRect(cx - ww, cy - 7, ww + 12, 15); c.fillStyle = COL.gold; c.fillRect(cx - ww, cy + 8, R((ww + 12) * left), 2); }
    c.fillStyle = COL.goldD; disc(c, cx, cy, 4, 1); c.fillStyle = x2 ? COL.goldL : COL.gold; disc(c, cx - 1, cy - 1, 3, 1);
    digits(c, str, cx - 8 - str.length * 4 * s, cy - Math.floor(5 * s / 2), s, x2 ? COL.goldL : COL.gold, x2 ? COL.gold : COL.orange, false);
    if (x2) { var bp = Math.floor(S.T / 300) & 1; c.fillStyle = COL.ink; c.fillRect(cx - 20, cy + 11, 26, 14); c.fillStyle = bp ? COL.gold : COL.goldD; c.fillRect(cx - 19, cy + 12, 24, 12); S.x2Badge = true; }
  }
  function gullPos() { if (!S.gull) return null; var a = S.G - S.gull.g0, u = a / KN.gullCross; if (S.gull.hit) return { x: S.gull.hx, y: S.gull.hy }; return { x: lerp(W + 20, -24, u), y: 40 + Math.sin(a / 380) * 6 }; }
  function drawGull(c) {
    var p = gullPos(); if (!p) return; var x = R(p.x), y = R(p.y), up = Math.floor(S.G / 140) & 1;
    if (S.gull.hit) { var ha = S.T - S.gull.hitT; c.fillStyle = COL.pale; ring(c, x, y, 4 + ha / 12, 2, 1, ha > 400 ? 0.5 : 1); return; }
    for (var i = 1; i < 7; i++) { c.fillStyle = i & 1 ? COL.gold : COL.goldL; dpx(c, x + 8 + i * 4, y + Math.sin((S.G - i * 70) / 380) * 2, i > 3 ? 0.5 : 1, 1); }
    c.fillStyle = COL.ink;
    var B = up ? ['W.......W', 'WW.....WW', '.WWWWWWW.', '..WWWWW..'] : ['.........', '.WWWWWWW.', 'WWWWWWWWW', 'W.......W'];
    for (var r = 0; r < 4; r++) for (var q = 0; q < 9; q++) if (B[r][q] === 'W') c.fillRect(x - 14 + q * 3 - 1, y - 6 + r * 3 - 1, 5, 5);
    for (r = 0; r < 4; r++) for (q = 0; q < 9; q++) if (B[r][q] === 'W') { c.fillStyle = r === 0 ? COL.goldL : COL.pale; c.fillRect(x - 14 + q * 3, y - 6 + r * 3, 3, 3); }
    c.fillStyle = COL.ink; c.fillRect(x - 20, y - 2, 6, 4); c.fillStyle = COL.orange; c.fillRect(x - 19, y - 1, 5, 2);   // beak (flies left)
    c.fillStyle = COL.ink; c.fillRect(x - 5, y + 5, 10, 8); c.fillStyle = COL.gold; c.fillRect(x - 4, y + 6, 8, 6); c.fillStyle = COL.goldD; c.fillRect(x - 4, y + 8, 8, 1); c.fillStyle = COL.pale; c.fillRect(x - 1, y + 8, 2, 2);   // the chest it carries
    if (Math.floor(S.T / 200) & 1) { c.fillStyle = COL.pale; c.fillRect(x + 4, y + 2, 1, 1); }
  }
  function clickGull() {
    var p = gullPos(); if (!p || S.gull.hit) return false;
    S.gull.hit = true; S.gull.hitT = S.T; S.gull.hx = p.x; S.gull.hy = p.y; S.x2Until = S.G + KN.x2Ms; note('x2');
    sayShout('x2', COL.gold); shake(3, 200);
    var rc = rng(S.T | 0); for (var i = 0; i < 12; i++) S.coins.push({ g0: S.G, x: p.x, y: p.y, vx: -100 + rc() * 200, vy: -120 - rc() * 100, burst: 200 + rc() * 80, fly: 300 + i * 20, val: 2, big: true });
    S.fx.push({ type: 'star', g0: S.G, x: p.x, y: p.y, L: 14, col: COL.gold, life: 200 });
    S.fx.push({ type: 'parts', g0: S.G, x: p.x, y: p.y, n: 20, seed: 7, spd: [60, 200], ang: [-3.1, 3.1], grav: 200, life: 500, cols: [COL.pale, COL.goldL, COL.gold], size: 1 });
    return true;
  }

  /* ============================================================ the renderer */
  function textOn(s, x, y, size, col, align) {
    D.font = size + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle';
    var o = Math.max(3, R(size / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o]].forEach(function (d) { D.fillText(s, x + d[0], y + d[1]); });
    D.fillStyle = col; D.fillText(s, x, y); S.texts.push(s);
  }
  function render() {
    var g = S.G, t = S.T, i;
    S.texts = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy' || s.dir === 'y') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    var inv = null; S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) inv = fl; });
    var black = inv && inv.kind === 'invert';
    // scroll: a slow drift (sailing) and a step at each stage
    var sc = g * 0.004; S.scrollStep.forEach(function (s) { sc += s.d * eo((t - s.T0) / 900); }); S.scroll = sc;
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); }
    else {
      drawWorldBg(X, S.palMix ? S.palMix.from : S.sea, ox, oy, sc, g);
      if (S.palMix) { var pa = clamp((t - S.palMix.T0) / 1100, 0, 1), edge = R(W * (1 - eo(pa))); X.save(); X.beginPath(); X.rect(edge, 0, W, H); X.clip(); drawWorldBg(X, S.palMix.to, ox, oy, sc, g); X.restore(); if (pa < 1) { X.fillStyle = COL.pale; for (var yy = 0; yy < H; yy += 2) X.fillRect(edge + ((yy >> 1) & 3), yy, 1, 2); } if (pa >= 1 && S.winStep >= 3) S.palMix = null; }
      var dm = S.act && S.act.dim ? S.act.dim(g) : 0; if (S.mode === 'fail' || S.mode === 'power') dm = Math.max(dm, 0.45 * clamp((t - (S.mode === 'fail' ? S.failT : S.failT)) / 300, 0, 1));
      if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(0, 0, W, H); }
    }
    X.setTransform(1, 0, 0, 1, ox, oy);
    S.foes.forEach(function (f) { if (f.big) drawFoe(f, g, t, black); });
    S.foes.forEach(function (f) { if (!f.big) drawFoe(f, g, t, black); });
    var hp = S.act ? S.act.hero(g) : idle(g);
    if (S.mode === 'fail') hp = { anim: 'idle', tick: Math.floor(g / 140) % 8, x: HX - 4, trail: TRAIL };
    if (S.mode === 'power') { var pw = t - S.powerT; hp = { anim: pw < 1200 ? 'cast' : 'victory', tick: pw < 1200 ? 1 : Math.min(10, Math.floor((pw - 1200) / 70)), x: HX, trail: TRAIL, outline: (Math.floor(pw / 60) & 1) ? COL.gold : COL.goldL }; }
    if (S.mode === 'win') { var wa = t - S.winT; if (wa > 500) hp = { anim: 'victory', tick: Math.min(10, Math.floor((wa - 500) / 80)), x: HX, trail: TRAIL }; }
    if (hp.ghosts && !black) ghosts(S.act.hero, hero, g, '#5FD4FF');
    drawPose(hero, hp, black); if (hp.smear && !black) smearLines(hp);
    if (S.mateAct) { var mp = S.mateAct.pose(g); if (mp) { if (mp.ghosts && !black) ghosts(S.mateAct.pose, mate, g, MATE_TRAIL, 1); drawPose(mate, mp, black); } }
    S.fx.forEach(function (f) { if (black && f.type !== 'line' && f.type !== 'star' && f.type !== 'beam') return; if (black) { var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = keep; f.deep = kd; } else drawFx(X, f, g); });
    if (!black && inv && inv.kind === 'screen') { X.fillStyle = inv.col; for (var y2 = 0; y2 < H; y2++) for (var x2 = (y2 & 1); x2 < W; x2 += 2) X.fillRect(x2 - ox, y2 - oy, 1, 1); }
    S.nums.forEach(function (n) { drawNum(n, g); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    S.coins.forEach(function (cn) { var p = coinAt(cn, g); if (p) { var sp = (Math.floor((g + cn.g0) / 80) & 3); X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 2, cn.big ? 5 : 4, cn.big ? 5 : 4); X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, cn.big ? 3 : 2, cn.big ? 3 : 2); X.fillStyle = cn.val > 1 ? COL.goldL : COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, sp === 1 ? 1 : 2, 2); } });
    drawGull(X);
    // HUD (no shake)
    L.drawImage(wc, 0, 0);
    var cut = S.freeze && S.freeze.kind === 'cutin' ? S.freeze.d - S.freeze.left : null;
    if (cut !== null) cutin(cut);
    drawRoad(L); drawBossBars(L); drawBook(L); drawCounter(L); drawCrew(L); drawIcons(L);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W * K, H * K);
    // words (display layer, Jersey 25)
    var bannerOn = S.banner && t - S.banner.T0 < 1600;
    if (!bannerOn) textOn('SEA ' + (S.sea + 1), 640, 32, 44, COL.pale);
    if (cut !== null) cutShout(cut);
    if (S.x2Badge) { S.x2Badge = false; textOn('x2', (W - 21) * K, (9 + 18) * K, 44, COL.pale); }
    if (S.shout && t - S.shout.T0 < 850) shoutOn(S.shout, t - S.shout.T0);
    if (S.mode === 'fail') { var fa = t - S.failT, sl = fa < 200 ? R((1 - eo(fa / 200)) * 40) : 0; D.globalAlpha = clamp(fa / 200, 0, 1); textOn('NOT YET', 640, 320 - sl, 96, '#DCE6FF'); D.globalAlpha = 1; }
    if (bannerOn) { var ba = t - S.banner.T0, bx = ba < 250 ? lerp(-400, 640, eo(ba / 250)) : ba > 1300 ? 640 : 640, by = ba > 1300 ? lerp(300, 32, eo((ba - 1300) / 300)) : 300, bs = ba > 1300 ? R(lerp(140, 44, eo((ba - 1300) / 300))) : 140; textOn(S.banner.txt, R(bx), R(by), bs, COL.gold); }
  }
  function shoutOn(s, a) { var x = a < 90 ? lerp(-300, 640, eo(a / 90)) : a > 700 ? lerp(640, 1600, ei((a - 700) / 150)) : 640, sz = a > 90 && a < 150 ? 70 : 60; textOn(s.txt, R(x), 192, sz, s.col); }
  function coinAt(cn, g2) { var a = g2 - cn.g0; if (a < 0 || cn.got) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, W - 14, e), y: lerp(by, 9, e) - Math.sin(Math.PI * q) * 20 }; }
  function drawPose(h, p, black) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: black ? null : p.outline, mode: black ? 'fill:' + COL.ink : '' }); }
  function ghosts(fn, h, g, col, n) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 1; i <= (n || 2); i++) { var p = fn(g - i * 30); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; lastX = p.x; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
  function smearLines(p) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function drawFoe(f, g, t, black) {
    if (g < f.enter || f.gone(g)) return;
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.enter) % 8) + 8) % 8, sx = 1, sy = 1, mode = '', x = p.x, last = null, i, out = null, lk = f.vari ? VLOOK[f.vari] : null;
    var a = (g - f.enter) / f.slide; if (a < 1) { anim = 'walkin'; tick = Math.floor(g / 45) & 3; sx = 1.08; sy = 0.95; }
    else if (a < 1 + 80 / f.slide) { var q = (g - f.enter - f.slide) / 80; sx = 1 + 0.12 * (1 - q); sy = 1 - 0.1 * (1 - q); }
    for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) last = f.hits[i];
    if (last) { var ha = g - last.g;
      if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; if (!f.big) { sx = 1 - 0.16 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); } }
      var lastKill = f.death && last.g === f.death.g; if (last.T !== null && t - last.T < (lastKill ? 45 : 35)) mode = lastKill && !f.big ? 'fill:#FFFFFF' : 'tint:#FFFFFF:0.55';
      if (S.freeze && S.freeze.s === last.g) x += (Math.floor((S.freeze.d - S.freeze.left) / 33) & 1) ? 1 : -1;
    }
    if (f.squash !== null && g >= f.squash && g - f.squash < 110) { sx = 1.35; sy = 0.6; }
    if (f.big) {
      if (S.mode === 'fail' || S.mode === 'power') { anim = 'victory'; tick = Math.floor(g / 110) % 8; }
      if (f.death && g >= f.death.g) { var da = g - f.death.g; anim = 'defeated'; tick = Math.min(11, Math.floor(da / 90)); if (da > 1400 && (Math.floor(da / 60) & 1)) return; if (da < 300 && (Math.floor(da / 50) & 1)) mode = 'fill:#FFFFFF'; }
    } else if (f.death && g >= f.death.g) { anim = 'hit'; tick = 2; if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6'; }
    if (!mode && lk) { mode = 'tint:' + lk.tint + ':' + lk.a; out = (Math.floor(g / 120) & 1) ? lk.out : lk.ring; }
    if (black) { mode = 'fill:' + COL.ink; out = null; }
    if (lk && !black && !(f.death && g >= f.death.g)) varAura(f, x, p.y, g);
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: true, sx: sx, sy: sy, rot: p.rot, mode: mode, outline: out });
  }
  function varAura(f, x, y, g) {
    var r = rng(Math.floor(g / 90) + f.enter), i;
    if (f.vari === 'gild') { for (i = 0; i < 7; i++) { var sx = x - 22 + r() * 40, sy = y - 62 + r() * 58; X.fillStyle = r() < 0.5 ? COL.goldL : COL.gold; X.fillRect(R(sx), R(sy), 1, 1); if (r() < 0.4) { X.fillRect(R(sx) - 1, R(sy), 3, 1); X.fillRect(R(sx), R(sy) - 1, 1, 3); } } }
    if (f.vari === 'storm') { for (i = 0; i < 2; i++) { var bx = x - 20 + r() * 34, by = y - 64 + r() * 20, n = 5; X.fillStyle = r() < 0.5 ? COL.cyanL : COL.cyan; for (var k = 0; k < n; k++) { var nx = bx + (r() - 0.5) * 10, ny = by + 7; pline(X, bx, by, nx, ny, 1); bx = nx; by = ny; } } }
    if (f.vari === 'ghost') { for (i = 0; i < 6; i++) { var wy = y - 4 - ((g / 8 + i * 9) % 40), wx = x - 10 + ((i * 7) % 20) + Math.sin(g / 200 + i) * 3; X.fillStyle = i & 1 ? '#B06CFF' : '#E0C8FF'; dpx(X, wx, wy, 1, 2); } }
  }
  function drawNum(n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 260 ? (n.s >= 4 ? 0.00008 : 0.0002) * (a - 260) * (a - 260) : 0), x = n.x + a * 0.012;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    digits(X, n.v, x, Math.max(46, y - s * 2.5), s, n.col, n.shade, true);
  }
  function cutin(age) {
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, y0 = 40, h = 54; ix = R(ix);
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6);
    L.fillStyle = COL.redD; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#A3202E'; for (var i = 0; i < 9; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var bx = ix + 18 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0);
    L.fillStyle = COL.ink; L.fillRect(bx - 2, y0 + 2, 28 + 4, h - 4);
    L.save(); L.beginPath(); L.rect(bx - 2, y0 + 2, 56 + 4, h - 4); L.clip(); P.draw(L, hero, bx - 12, y0 - 4, { size: 'bust', k: 2 }); L.restore();
  }
  function cutShout(age) { var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, sc = age > 90 && age < 150 ? 1.12 : 1; textOn(SKILL.ult.shout, R(ix * K) + 720, (40 + 27) * K, R(76 * sc), COL.gold); }

  /* ============================================================ loop, input, API */
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now;
    if (!S.paused) { S.T += dt * S.speed; step(dt * S.speed); }
    render(); requestAnimationFrame(frame);
  }
  /* every icon answers a tap: ready = it fires next (pushed in); charging = a small no-shake and its cooldown ring pulses */
  function target(x, y) {
    var gp = gullPos(); if (gp && !S.gull.hit && Math.abs(x - gp.x) < 22 && Math.abs(y - gp.y) < 18) return 'gull';
    for (var i = 0; i < 4; i++) if (x >= ICX[i] - 3 && x <= ICX[i] + IS + 3 && y >= ICY - 3 && y <= ICY + IS + 3) return KN.order[i];
    if ((x - 18) * (x - 18) + (y - 58) * (y - 58) <= 18 * 18) return 'mate';
    if (x >= 3 && x <= 42 && y >= 1 && y <= 19) return 'book';
    return null;
  }
  function tap(tg) {
    var live = S.mode === 'farm' || S.mode === 'boss', res;
    if (tg === 'gull') res = clickGull() ? 'fire' : 'deny';
    else if (KN.order.indexOf(tg) >= 0) {
      if (ready(tg) && live && !S.finisherFired) { S.queued = tg; S.press[tg] = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; }
      else { S.deny[tg] = S.T; res = 'deny'; }
    } else if (tg === 'mate') {
      if (S.crew >= KN.crewKills && S.mode === 'farm' && !S.mateAct) { S.queuedAssist = true; S.crewPop = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; }
      else { S.mateDeny = S.T; res = 'deny'; }
    } else if (tg === 'book') { S.bookTap = S.T; S.bookBump = S.T; res = 'open'; }
    if (tg) note('tap', tg + ':' + res);
    return res;
  }
  function toArt(e) { var r = disp.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function onClick(e) { var a = toArt(e); tap(target(a.x, a.y)); }
  function onMove(e) { var a = toArt(e); disp.style.cursor = target(a.x, a.y) ? 'pointer' : 'default'; }

  function warm(done) {
    var jobs = [], anims = ['idle', 'attack', 'cast', 'walkin', 'victory'];
    function add(h, an, fl, tr, md) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, fl, tr, md]); }
    anims.forEach(function (an) { add(hero, an, false, TRAIL); }); add(hero, 'cast', false, COL.orange);
    add(mate, 'attack', false, MATE_TRAIL);
    SEAS.forEach(function (s) { s.foes.forEach(function (id) { ['idle', 'walkin', 'hit'].forEach(function (an) { add(foeH(id), an, true); }); }); });
    var i = 0, bar = document.getElementById('load');
    (function stepW() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++]; spr(j[0], j[1], j[2], j[3], j[4], j[5] || ''); } if (bar) bar.style.width = (100 * i / jobs.length) + '%'; if (i < jobs.length) setTimeout(stepW, 0); else done(); })();
  }
  function boot() {
    P = window.PEOPLE; hero = P.avatar(); mate = P.crewmate('brakka');
    disp = document.getElementById('toy'); D = disp.getContext('2d'); D.imageSmoothingEnabled = false;
    wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    lo = document.createElement('canvas'); lo.width = W; lo.height = H; L = lo.getContext('2d'); L.imageSmoothingEnabled = false;
    KN.order.forEach(function (n) { S.cdEnd[n] = KN.cd0[n]; });
    disp.addEventListener('click', onClick); disp.addEventListener('mousemove', onMove);
    document.getElementById('more').addEventListener('click', power);
    document.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { TOY.variant(b.getAttribute('data-v')); }); });
    var go = function () { warm(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; spawnFoe(200); TOY.ready = true; requestAnimationFrame(frame); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
  }

  window.TOY = {
    ready: false, knobs: KN,
    variant: function (n) { if (n !== undefined) { if (typeof n === 'number') n = 'ABC'[n] || 'A'; n = String(n).toUpperCase(); if (KN.variants[n]) S.v = n; document.querySelectorAll('[data-v]').forEach(function (b) { b.className = b.getAttribute('data-v') === S.v ? 'on' : ''; }); } return S.v; },
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    pause: function (on) { S.paused = !!on; if (on) render(); return S.paused; },
    state: function () { var fr = front(); return { front: fr ? (fr.vari || 'plain') + ':' + (fr.arrive() <= S.G ? 'in' : 'coming') : null, mode: S.mode, sea: S.sea + 1, stage: S.stage, stageKills: S.stageKills, kills: S.kills, coins: S.coinTotal, crew: S.crew, x2: S.G < S.x2Until, book: Object.keys(S.book).length, weapon: S.weapon, attempt: S.attempt, bossHp: S.boss ? +bossHp().toFixed(2) : null, act: S.act && S.act.name, mate: !!S.mateAct, gull: !!S.gull, G: Math.round(S.G), T: Math.round(S.T), variant: S.v, log: S.log.slice(), ready: KN.order.map(ready), crewFull: S.crew >= KN.crewKills, bossLeft: S.boss ? Math.round(bossLeft()) : null, bossMax: S.boss ? bossMax() : null, winStep: S.winStep, banner: !!S.banner }; },
    words: function () { var w = []; S.texts.forEach(function (s) { w = w.concat(s.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); })); }); document.querySelectorAll('button').forEach(function (b) { if (b.offsetParent !== null && getComputedStyle(b).display !== 'none') w = w.concat(b.textContent.trim().split(/\s+/)); }); return w; },
    targets: function () { var r = disp.getBoundingClientRect(), k = r.width / W, o = {}; KN.order.forEach(function (n, i) { o[n] = [r.left + (ICX[i] + IS / 2) * k, r.top + (ICY + IS / 2) * k]; }); o.mate = [r.left + 18 * k, r.top + 58 * k]; o.book = [r.left + 14 * k, r.top + 10 * k]; var gp = gullPos(); if (gp && !S.gull.hit) o.gull = [r.left + gp.x * k, r.top + gp.y * k]; return o; },
    errors: function () { return P ? P.errors.slice() : []; },
    test: {
      boss: function () { S.stage = KN.stages; S.stageKills = KN.stageKills; S.bossPending = true; if (S.act && S.act.name === 'light') S.act.end = S.G; return true; },
      gull: function () { S.gull = { g0: S.G, hit: false }; note('gull'); return true; },
      hitGull: function () { return clickGull(); },
      variantEnemy: function () { S.forceVariant = true; return true; },
      crew: function () { S.crew = KN.crewKills; return true; },
      power: power,
      sea: function (n) { S.sea = n - 1; S.book = {}; S.spawnN = 0; return true; }
    }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
