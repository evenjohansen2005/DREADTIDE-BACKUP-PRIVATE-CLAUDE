/* DUNGEON TOY (brief 021, seat toy-maker). 90 seconds of the ACTIVE page, as feel. A 256 x 144 pixel world shown at 5x (1280 x 720), dock band at the bottom.
   THREE CONCEPTS of the core feel (COMMON 19), switch 1 / 2 / 3:
     1 THE STAIR     side view: a brawl on sunken floors; the tap is a BEAT (a gold ring closes on the foe; tap when it lands).
     2 THE MAELSTROM look down into the whirlpool: foes ride the current round the hero in the eye; the tap is AIM (tap when one sweeps through the gold arc in front).
     3 THE PLUNGE    free fall down a water shaft: foes rise to meet you; the tap is a CATCH (tap as one crosses your level band); each floor ends landing on a ledge.
   Boon pickers A cards rising / B chests on the floor / C orbs circling the hero (second switch; each concept has a default). Pace P1 20 s floors / P2 12 s.
   Not tapping never costs anything: skills fire by themselves after a wait, boons pick themselves, every drop reaches the sack.
   Clip pieces (swing arcs, stars, rings, fireball, pillar, digits, sprite cache, hit-stop clock) copied from ../../../fight/lab/seatoy/toy.js; dojo winners used:
   three-silhouette light string (flurry_a/b/c), thousand cuts (weapon), red burst under a crit number, ink freeze on the rare hit, shatter for the big kill.
   window.TOY = { variant(n), concept(n), pace(n), pick(n), tap(slot), state(), speed(x), pause(on), words(), targets(), test:{ floor(n), end(), boon(), advance(ms), ... } } */
(function () {
  'use strict';
  var W = 256, H = 144, K = 5, DOCK = 129;
  var P, hero, disp, D, wc, X, lo, L, swc, SWX;
  var TRAIL = '#5FD4FF';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', pale: '#FFF4D8', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', dust: '#C9A87C', white: '#FFFFFF' };
  var RC = ['#9aa3ad', '#4fc15c', '#3f8cff', '#a65cff', '#ffc23a', '#ff3d78'];   // rarity colours (shared rig ladder)
  var RA = [['#ffffff', '#c9d2dc', '#7d8792', '#3c434f'], ['#eaffd0', '#8fe66a', '#3aa34a', '#17502a'], ['#e4f6ff', '#7cc4ff', '#2f74e0', '#12306e'], ['#f6e6ff', '#c58cff', '#7a3fd6', '#2c1460'], ['#fffbe0', '#ffd95a', '#e68a1c', '#6e3206'], ['#ffe6ee', '#ff6f9c', '#d81e5a', '#280a1c']];

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    pace: { P1: { floor: 16500, bossAt: 8000, pickWait: 6500 }, P2: { floor: 9500, bossAt: 4000, pickWait: 4500 } },   // game ms; hit-stops freeze game time, so a P1 floor lasts about 20 s of real time
    order: ['fruit', 'style', 'weapon', 'ult'],
    sk: { fruit: { cd: 4200, first: 1200, dmg: 120 }, style: { cd: 5200, first: 2300, dmg: 40 }, weapon: { cd: 6200, first: 3300, dmg: 140 }, ult: { cd: 12000, first: 5500, dmg: 60 } },
    autoAfter: 3000,               // a ready skill nobody taps fires by itself after this (game ms): the slow fallback
    perfectMul: 3, perfectStop: 150, perfectDrops: 2,
    pulse: { every: 2300, close: 900, open: 560, grace: 100 },   // concept 1 + every boss: the closing ring
    arc: 0.34,                     // concept 2: half-width of the gold arc (radians)
    band: [-7, 6],                 // concept 3: the catch band around the hero's feet (px)
    light: { dmg: [11, 15], period: 300 },
    foeHp: [32, 40, 50], bossHp: 1000,
    burn: { life: [1800, 2600], tick: 240, dmg: [7, 12] }, chainMul: 0.7, splitMul: [1, 0.8, 0.7],
    drops: { extra: 0.5, w: [[70, 22, 7, 1, 0, 0], [46, 28, 17, 8, 1, 0], [30, 26, 22, 14, 6, 2]], boss: [0, 0, 0, 0, 70, 30], bossRolls: 6 },
    intro: 2700, clear: 900, dive: 1900, seed: 7,
    foes: [['urchin', 'tidemonk', 'carapace'], ['skeleton', 'eel', 'wraith'], ['reaper', 'seasnake', 'stalker']], boss: 'seaking'
  };
  var FL = [   // floors: deeper = darker, stranger, richer
    { w: ['#0B3A5C', '#0F4C72', '#145F88', '#1C76A0'], lt: '#8FE6FF', rk: '#082A40', rk2: '#0E3A54', rk3: '#19506E', ac: '#2F9A6A', ac2: '#1E6A4A', fl: '#C9A87C', fl2: '#8C6B4A' },
    { w: ['#071230', '#0B1A40', '#0F2452', '#163066'], lt: '#5FD4FF', rk: '#040A1C', rk2: '#08122C', rk3: '#0F1E40', ac: '#7CF0D0', ac2: '#3A2A2A', fl: '#4A3A34', fl2: '#2A1E1E' },
    { w: ['#07040E', '#0C0818', '#140E26', '#1E1434'], lt: '#FFC23A', rk: '#040308', rk2: '#0C0A18', rk3: '#1A1430', ac: '#FFC23A', ac2: '#C98A1C', fl: '#5A4410', fl2: '#2A1E08' }
  ];
  var BOONS = [
    { id: 'split', skill: 'fruit', word: 'SPLIT', col: COL.orange, col2: COL.fire },
    { id: 'burn', skill: 'weapon', word: 'BURN', col: COL.red, col2: COL.fire },
    { id: 'chain', skill: 'light', word: 'CHAIN', col: COL.cyan, col2: COL.cyanL }
  ];
  var ITEMS = [   // one item per rarity; 7 x 7 maps: a light, b mid, c dark, d deep, k ink
    { id: 'coin', r: 0, pal: ['#FFF0A0', '#FFD23C', '#C98A1C', '#7A4A08'], map: ['..kkk..', '.kaabk.', 'kaabbck', 'kabbbck', 'kbbbcck', '.kbcck.', '..kkk..'] },
    { id: 'glass', r: 1, pal: RA[1], map: ['...k...', '..kak..', '.kaabk.', '.kabbk.', 'kabbck.', 'kbbcck.', '.kkkk..'] },
    { id: 'pearl', r: 2, pal: RA[2], map: ['..kkk..', '.kaabk.', 'kaabbbk', 'kbabbck', 'kbbbcck', '.kbcck.', '..kkk..'] },
    { id: 'crystal', r: 3, pal: RA[3], map: ['...k...', '..kak..', '.kaabk.', 'kaabbck', '.kbbck.', '..kck..', '...k...'] },
    { id: 'idol', r: 4, pal: RA[4], map: ['k..k..k', '.kkakk.', '.kaabk.', 'kaabbck', '.kbbck.', 'k.kck.k', '...k...'] },
    { id: 'eye', r: 5, pal: RA[5], map: ['.kkkkk.', 'kaaaabk', 'kabddbk', 'kbdadck', 'kbbddck', 'kbbbcck', '.kkkkk.'] }
  ];

  /* ============================================================ helpers (from animlab / seatoy) */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function eob(u) { u = clamp(u, 0, 1); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function wrapA(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  /* ============================================================ sprites: PEOPLE.draw into cached canvases, feet at (100, 130) */
  var SPR = {}, FOES = {}, BLOCKS = {};
  function spr(h, anim, tick, flip, mode) {
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    var c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (!mode) P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: h === hero ? TRAIL : undefined, noWeapon: anim === 'palm' });
    else {
      g.drawImage(spr(h, anim, tick, flip, ''), 0, 0);
      var m = mode.split(':');
      if (m[0] === 'fill' || m[0] === 'ghost') { g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'tint') { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = +m[2]; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'ghost') { var lv = +m[2], im = g.getImageData(0, 0, 200, 150), d = im.data; for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) if (!dith(lv, x, y)) d[(y * 200 + x) * 4 + 3] = 0; g.putImageData(im, 0, 0); }
      if (m[0] === 'tint') { var im2 = g.getImageData(0, 0, 200, 150), d2 = im2.data; for (var i = 3; i < d2.length; i += 4) d2[i] = d2[i] > 60 ? 255 : 0; g.putImageData(im2, 0, 0); }
    }
    SPR[key] = c; return c;
  }
  var LEN = {}, LOOP = { idle: 1, walkin: 1, tumble: 1, fall: 1, dash: 1, jump: 1 };
  function normTick(h, anim, t) { var k = h.id + anim, n = LEN[k] || (LEN[k] = Math.max(1, P.len(h, anim))); t = t | 0; return LOOP[anim] ? ((t % n) + n) % n : clamp(t, 0, n - 1); }
  function fig(c, h, o) {
    o.tick = normTick(h, o.anim, o.tick);
    var x = R(o.x), y = R(o.y), img;
    if (o.outline) { img = spr(h, o.anim, o.tick, o.flip, 'fill:' + o.outline); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { draw1(c, img, x + d[0], y + d[1], o.sx || 1, o.sy || 1, o.rot); }); }
    img = spr(h, o.anim, o.tick, o.flip, o.mode || '');
    draw1(c, img, x, y, o.sx || 1, o.sy || 1, o.rot);
  }
  function draw1(c, img, x, y, sx, sy, rot) {
    if (sx === 1 && sy === 1 && !rot) { c.drawImage(img, x - 100, y - 130); return; }
    c.save();
    if (rot) { c.translate(x, y - 28); c.rotate(rot); c.scale(sx, sy); c.drawImage(img, -100, -102); }
    else { c.translate(x, y); c.scale(sx, sy); c.drawImage(img, -100, -130); }
    c.restore();
  }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function blocks(h, flip) {   // the shatter: a foe becomes his own 2x2 pixels
    var key = h.id + flip; if (BLOCKS[key]) return BLOCKS[key];
    var c = spr(h, 'hit', 1, flip, ''), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, out = [];
    for (var y = 0; y < 150; y += 2) for (var x = 0; x < 200; x += 2) { var o = (y * 200 + x) * 4; if (d[o + 3] > 100) out.push([x - 100, y - 130, 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')']); }
    return (BLOCKS[key] = out);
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
  function itemDraw(c, it, x, y, s) { var m = it.map; for (var r = 0; r < 7; r++) for (var q = 0; q < 7; q++) { var ch = m[r][q]; if (ch === '.') continue; c.fillStyle = ch === 'k' ? COL.ink : it.pal['abcd'.indexOf(ch)]; c.fillRect(R(x) + (q - 3) * s, R(y) + (r - 3) * s, s, s); } }

  /* ============================================================ state */
  var S;
  function fresh(keep) {
    var k = keep || {};
    S = {
      c: k.c || 0, picker: k.picker || null, pace: k.pace || 'P1', speed: k.speed || 1, paused: false, last: 0, seed: k.seed || KN.seed,
      G: 0, T: 0, stops: [], freeze: null, events: [], shakes: [], flashes: [], fx: [], nums: [], foes: [], drops: [], fly: [],
      act: null, queued: null, hx: 0, hy: 0, string: 0, cdEnd: {}, pop: {}, press: {}, deny: {},
      phase: 'intro', phT: 0, floor: 0, floorG0: 0, floorT0: 0, spawnOn: false, nextSpawn: 0, spawnN: 0, boss: null, bossT: 0,
      boon: { split: 0, burn: 0, chain: 0 }, picked: [], choice: null, pickT: 0, pickIdx: -1, showcase: null, banner: null,
      sack: { n: 0, by: [0, 0, 0, 0, 0, 0], bump: -9999, best: -1 }, dropped: 0, endT: 0, texts: [], log: [], hover: -1,
      stats: { hits: [], floors: [], taps: 0, perfect: 0, kills: 0, escaped: 0, autoPick: 0 }, fps: []
    };
    S.rng = rng(S.seed * 101 + 3); S.drng = rng(S.seed * 977 + 11);
    if (!S.picker) S.picker = CONCEPTS[S.c].picker;
    var h0 = CONCEPTS[S.c].home(); S.hx = h0.x; S.hy = h0.y;
  }
  function C() { return CONCEPTS[S.c]; }
  function pace() { return KN.pace[S.pace]; }
  function note(kind, n) { S.log.push({ T: R(S.T), kind: kind, n: n }); if (S.log.length > 3000) S.log.splice(0, 500); }
  function addStop(g, d, kind) { if (g < S.G) return; for (var i = 0; i < S.stops.length; i++) if (S.stops[i].s === g) { S.stops[i].d = Math.max(S.stops[i].d, d); if (kind) S.stops[i].kind = kind; return; } S.stops.push({ s: g, d: d, kind: kind || 'hit' }); S.stops.sort(function (a, b) { return a.s - b.s; }); }
  function ev(g, fn) { S.events.push({ g: g, fn: fn }); S.events.sort(function (a, b) { return a.g - b.g; }); }
  function shake(amp, dur, dir) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || (amp * 50 + 60), dir: dir || 'x' }); }
  function flash(kind, dur, col) { S.flashes.push({ T0: S.T, dur: dur, kind: kind, col: col }); }

  /* ============================================================ sound: existing files only, never louder than they are (volume <= 0.35) */
  var SND = {}, SLAST = {}, SVOL = 0.3, SBASE = '../../../../../game/assets/';
  function sfx(name, vol, rate) {
    if (S.speed > 2 || TOY.mute) return; var now = performance.now(); if (now - (SLAST[name] || 0) < 55) return; SLAST[name] = now;
    try { var a = (SND[name] || (SND[name] = new Audio(SBASE + name + '.wav'))).cloneNode(); a.volume = Math.min(0.35, (vol || 1) * SVOL); if (rate) { a.playbackRate = rate; a.preservesPitch = false; } var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { }
  }

  /* ============================================================ foes */
  function Foe(id, boss) { this.id = id; this.h = foeH(id); this.big = !!boss; this.max = boss ? KN.bossHp : KN.foeHp[S.floor - 1] || 40; this.hp = this.max; this.hits = []; this.dead = null; this.born = S.G; this.n = S.spawnN++; this.reach = boss ? 58 : 34; this.hy = boss ? 46 : 30; this.burnT = -9999; }
  Foe.prototype.base = function (g) { return C().foePos(this, g); };
  Foe.prototype.posAt = function (g) {
    var b = this.base(g), x = b.x, y = b.y, rot = 0, kb = 0, s;
    for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) kb += this.hits[i].kb * eo(a / 90) * (1 - eo((a - 300) / 400)); }
    x += (this.big ? Math.min(4, kb) : kb) * (b.flip ? 1 : -1);
    if (this.dead !== null && g >= this.dead && this.death && this.death.kind === 'launch') { s = (g - this.dead) / 1000; var d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1300 * s * s; rot = d.spin * s; }
    return { x: x, y: y, rot: rot, flip: b.flip, depth: b.depth || 0 };
  };
  Foe.prototype.alive = function () { return this.dead === null; };
  Foe.prototype.ready = function (g) { return this.dead === null && g >= (this.arriveG || 0) && !this.leaving; };
  Foe.prototype.hitPt = function (g) { var p = this.posAt(g); return { x: p.x, y: p.y - this.hy }; };
  function alive() { return S.foes.filter(function (f) { return f.alive() && !f.leaving; }); }
  function spawnFoe() {
    var set = KN.foes[S.floor - 1], f = new Foe(set[S.spawnN % set.length], false);
    C().spawn(f); S.foes.push(f); return f;
  }
  function spawnBoss() {
    var f = new Foe(KN.boss, true); S.boss = f; S.bossT = S.T; C().spawnBoss(f); S.foes.push(f); note('boss');
    sfx('s_boss', 0.8); shake(3, 500, 'xy'); return f;
  }

  /* ============================================================ hits */
  function dmgShown(v) { return Math.max(1, R(v)); }
  /* o = { dmg, size, kb, stop, shake, star, col, sparks, perfect, tapped, skill, launch, onKill, silent } */
  function hit(f, g, o) {
    o = o || {};
    if (o.stop) addStop(g, o.stop + (o.perfect ? KN.perfectStop : 0), o.kind);
    ev(g, function () { applyHit(f, o); });
  }
  function applyHit(f, o) {
    if (!f || f.dead !== null) return;
    var g = S.G, p = f.posAt(g), cx = p.x + (o.dx || 0), cy = p.y - f.hy + (o.dy || 0), dmg = o.dmg * (o.perfect ? KN.perfectMul : 1);
    dmg = dmgShown(dmg); f.hp -= dmg; f.hits.push({ g: g, kb: o.kb === undefined ? 4 : o.kb, T: S.T, white: o.perfect ? 60 : 35 });
    if (f.big) f.bossHitT = S.T;
    if (o.skill) S.stats.hits.push({ skill: o.skill, tapped: !!o.tapped, perfect: !!o.perfect, dmg: dmg, size: o.perfect ? 4 : (o.size || 2) });
    if (o.shake) shake(o.perfect ? Math.max(5, o.shake + 2) : o.shake, o.perfect ? 260 : undefined, o.dir);
    if (o.star !== 0) S.fx.push({ type: 'star', g0: g, x: cx, y: cy, L: (o.star || 8) + (o.perfect ? 8 : 0), col: o.perfect ? COL.goldL : (o.col || COL.gold), life: o.perfect ? 200 : 110 });
    if (o.sparks !== 0) S.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: (o.sparks || 6) + (o.perfect ? 16 : 0), seed: g * 7 + 3, spd: [90, 240], ang: [-3, 0.4], grav: 500, life: 300, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.perfect) {
      flash('invert', 34, COL.pale); ev(g + 1, function () { }); S.flashes.push({ T0: S.T + 50, dur: 34, kind: 'invert', col: COL.pale });
      S.fx.push({ type: 'ring', g0: g, x: cx, y: cy, r0: 6, r1: 60, th: 4, col: COL.gold, col2: COL.goldL, life: 420 });
      S.stats.perfect++; sfx('s_crit', 0.9); note('perfect', o.skill);
    } else if (o.skill) sfx('s_hitp', 0.7, 0.9 + (S.string % 5) * 0.06); else sfx('s_hitp', 0.45, 1 + (S.string % 7) * 0.059);
    var top = p.y - (f.big ? 92 : 62), ns = o.perfect ? 4 : (o.size || 1);
    S.nums.push({ g0: g, x: cx + 6 + (o.nx || 0), y: Math.max(14 + ns * 3, top + (o.ny || 0)), v: String(dmg), s: ns, col: o.perfect ? COL.pale : (o.ncol || COL.pale), shade: o.perfect ? COL.gold : (o.nshade || COL.gold), plate: !!o.perfect, life: o.perfect ? 950 : (ns >= 3 ? 700 : 480) });
    if (f.hp <= 0) killFoe(f, o, { x: cx, y: cy });
  }
  function killFoe(f, o, at) {
    var g = S.G; f.dead = g; S.stats.kills++;
    if (f.big) { f.death = { kind: 'boss' }; bossDown(f, o, at); return; }
    if (o.perfect) { f.death = { kind: 'shatter' }; S.fx.push({ type: 'shatter', g0: g, h: f.h, x: f.posAt(g - 1).x, y: f.posAt(g - 1).y, flip: f.posAt(g - 1).flip, seed: g, life: 800, hx: at.x, hy: at.y }); }
    else { var side = f.posAt(g).flip ? 1 : -1; f.death = { kind: 'launch', vx: side * (200 + (f.n % 3) * 50), vy: -280 - (f.n % 4) * 40, spin: side * (8 + f.n % 3) }; S.fx.push({ type: 'star', g0: g + 300, x: at.x + side * 50, y: at.y - 40, L: 6, col: COL.pale, life: 260 }); }
    var n = 1 + (S.drng() < KN.drops.extra ? 1 : 0) + (o.perfect ? KN.perfectDrops : 0);
    for (var i = 0; i < n; i++) dropItem(rollRarity(KN.drops.w[S.floor - 1]), at.x, f.posAt(g - 1).y, i, n);
    C().onDeath && C().onDeath(f);
  }
  function rollRarity(w) { var tot = 0, i; for (i = 0; i < w.length; i++) tot += w[i]; var r = S.drng() * tot; for (i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; }

  /* ============================================================ drops: pop, bounce, fly to the sack. Every drop made is counted on arrival; none can be lost */
  function dropItem(r, x, y, i, n) {
    var it = ITEMS[r], delay = r >= 3 ? 380 : 0, side = (i - (n - 1) / 2);
    S.dropped++;
    var d = { it: it, r: r, x: x, y: y - 20, vx: side * 50 + (S.drng() - 0.5) * 40, vy: -160 - S.drng() * 80, g0: S.G + delay, ground: C().dropGround(y), flyT: null, got: false };
    if (r >= 3) { S.fx.push({ type: 'beam', g0: S.G, x: x, y0: 0, y1: y, w: r >= 4 ? 9 : 6, col: RA[r][0], deep: RC[r], life: 620 }); sfx('s_star', 0.6); if (r >= 4) shake(2, 200); }
    S.drops.push(d);
  }
  var SACK = { x: 24, y: 127 };
  function dropPos(d, g) {
    var a = g - d.g0; if (a < 0) return null;
    var s = Math.min(a, 520) / 1000, x = d.x + d.vx * s, y = d.y + d.vy * s + 0.5 * 900 * s * s;
    if (y > d.ground) { var over = y - d.ground; y = d.ground - Math.min(6, over * 0.2) * Math.abs(Math.sin(s * 10)); }
    return { x: x, y: y };
  }
  function stepDrops() {
    S.drops.forEach(function (d) {
      if (d.got) return;
      var hold = d.r >= 3 ? 900 : 560;
      if (d.flyT === null && S.G - d.g0 >= hold) { var p = dropPos(d, S.G); d.flyT = S.T; d.fx0 = p.x; d.fy0 = p.y; }
      if (d.flyT !== null && S.T - d.flyT >= 420) arrive(d);
    });
    S.drops = S.drops.filter(function (d) { return !d.got; });
  }
  function arrive(d) { if (d.got) return; d.got = true; S.sack.n++; S.sack.by[d.r]++; S.sack.bump = S.T; if (d.r > S.sack.best) S.sack.best = d.r; sfx(d.r >= 2 ? 's_coin2' : 's_coin', 0.5, 0.9 + Math.min(0.5, S.sack.n * 0.01)); }
  function flushDrops() { S.drops.forEach(arrive); S.drops = []; }

  /* ============================================================ hero poses */
  function idleP(g, x, y) { var c = C(); return c.idlePose ? c.idlePose(g, x === undefined ? S.hx : x, y === undefined ? S.hy : y) : { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? S.hx : x, y: y === undefined ? S.hy : y }; }
  function spotFor(f, g, from) { var p = f.posAt(g), side = (from ? from.x : S.hx) <= p.x ? 1 : -1; return { x: p.x - side * f.reach, y: p.y, flip: side < 0, side: side }; }
  function travel(g, b, A, from, to, flip) { var u = (g - b) / Math.max(1, A); return { anim: 'dash', tick: 1, x: lerp(from.x, to.x, eo(u)), y: lerp(from.y, to.y, eo(u)) - Math.sin(Math.PI * clamp(u, 0, 1)) * Math.min(14, Math.abs(to.x - from.x) * 0.12), flip: flip, ghosts: 1 }; }
  function travelTime(from, to) { var d = Math.abs(from.x - to.x) + Math.abs(from.y - to.y); return d < 5 ? 0 : clamp(d * 1.3, 70, 170); }

  /* ============================================================ actions */
  function actLight(f) {
    var b = S.G, from = { x: S.hx, y: S.hy }, sp0 = spotFor(f, b + 120, from), A = travelTime(from, sp0), idx = S.string++ % 3, an = ['flurry_a', 'flurry_b', 'flurry_c'][idx], CT = b + A + 50;
    var sp = function (g) { return spotFor(f, Math.min(g, CT), from); };
    hit(f, CT, { dmg: KN.light.dmg[0] + (S.string * 3) % (KN.light.dmg[1] - KN.light.dmg[0] + 1), size: 1, kb: 4, stop: 30, shake: 0, star: 7, sparks: 5 });
    var cp = f.hitPt(CT), side = sp0.side;
    S.fx.push(idx === 2 ? { type: 'line', g0: CT - 20, x0: cp.x - side * 30, y0: cp.y + 2, x1: cp.x + side * 12, y1: cp.y, w: 2, life: 130 } : { type: 'arc', g0: CT - 25, x: cp.x - side * 12, y: cp.y + (idx === 1 ? 10 : 0), r: idx === 1 ? 18 : 24, a0: side > 0 ? (idx === 1 ? -0.4 : -1.9) : Math.PI - (idx === 1 ? -0.4 : -1.9), a1: side > 0 ? (idx === 1 ? 1.6 : 0.9) : Math.PI - (idx === 1 ? 1.6 : 0.9), th: 5, life: 120 });
    if (S.boon.chain) ev(CT, function () { chain(f, CT); });
    S.act = { name: 'light', start: b, contact: CT, end: CT + KN.light.period - 50, pose: function (g) {
      if (g < b + A) return travel(g, b, A, from, sp(g), sp0.flip);
      var s = sp(g); if (g < CT - 25) return { anim: an, tick: 0, x: s.x - side * 2, y: s.y, flip: s.flip };
      if (g < CT + 90) return { anim: an, tick: 2, x: s.x + side * 2, y: s.y, flip: s.flip, sx: g < CT ? 1.15 : 1, sy: g < CT ? 0.9 : 1 };
      return { anim: an, tick: 2, x: s.x, y: s.y, flip: s.flip }; } };
  }
  function chain(f, g) {   // CHAIN boon: the light hit jumps to the next foe (level 2: two jumps)
    var from = f, done = [f], jumps = S.boon.chain >= 2 ? 2 : 1;
    for (var j = 0; j < jumps; j++) {
      var best = null, bd = 1e9, fp = from.hitPt(g);
      S.foes.forEach(function (o) { if (done.indexOf(o) >= 0 || !o.ready(g)) return; var q = o.hitPt(g), d = Math.abs(q.x - fp.x) + Math.abs(q.y - fp.y); if (d < bd) { bd = d; best = o; } });
      if (!best) { if (j === 0) S.fx.push({ type: 'bolt', g0: g, x0: fp.x, y0: fp.y, x1: fp.x + 26, y1: fp.y - 18, seed: g, life: 200, lv: S.boon.chain }); break; }
      var tp = best.hitPt(g);
      S.fx.push({ type: 'bolt', g0: g + j * 60, x0: fp.x, y0: fp.y, x1: tp.x, y1: tp.y, seed: g + j, life: 240, lv: S.boon.chain });
      (function (t, gg) { ev(gg, function () { applyHit(t, { dmg: R(13 * KN.chainMul * (S.boon.chain >= 2 ? 1.3 : 1)), size: 1, kb: 3, star: 6, col: COL.cyanL, sparks: 6, sparkCols: [COL.cyan, COL.cyanL, COL.pale], ncol: COL.cyanL, nshade: COL.cyan }); }); })(best, g + j * 60);
      done.push(best); from = best;
    }
  }
  function fire(name, f, tapped, perfect) {
    S.cdEnd[name] = S.G + KN.sk[name].cd; S.pop[name] = S.T; note('skill', name + (tapped ? ':tap' : ':auto') + (perfect ? ':perfect' : ''));
    if (S.showcase === name) S.showcase = null;
    var o = { tapped: tapped, perfect: perfect };
    if (name === 'fruit') return skFruit(f, o);
    if (name === 'style') return skStyle(f, o);
    if (name === 'weapon') return skWeapon(f, o);
    return skUlt(f, o);
  }
  function others(f, g, n) { var out = []; S.foes.forEach(function (o) { if (o !== f && o.ready(g)) out.push(o); }); out.sort(function (a, b) { return Math.abs(a.posAt(g).x - f.posAt(g).x) - Math.abs(b.posAt(g).x - f.posAt(g).x); }); return out.slice(0, n); }

  /* fruit: open palm, gather, a fireball; SPLIT: it bursts in two (level 2: three) halfway and each piece erupts under a foe */
  function skFruit(f, o) {
    var b = S.G, REL = b + 300, MID = REL + 90, IMP = REL + 190, hx = S.hx, hy = S.hy, side = f.posAt(IMP).x >= hx ? 1 : -1, y0 = hy - 30, sx = hx + side * 16;
    var nb = 1 + S.boon.split, tgs = [f].concat(others(f, IMP, nb - 1));
    S.fx.push({ type: 'gather', g0: b, x: sx, y: y0, r: 46, n: 40, seed: b, life: REL - b });
    S.fx.push({ type: 'ring', g0: b, x: hx, y: hy, r0: 28, r1: 6, th: 2, sq: 0.3, col: COL.orange, life: REL - b });
    var tp0 = f.hitPt(IMP), mx = lerp(sx, tp0.x, 0.5), my = lerp(y0, tp0.y, 0.5) - 6;
    if (nb === 1) S.fx.push({ type: 'ball', g0: REL, x0: sx, y0: y0, x1: tp0.x, y1: tp0.y, dur: IMP - REL, life: IMP - REL, r: 7 });
    else {
      S.fx.push({ type: 'ball', g0: REL, x0: sx, y0: y0, x1: mx, y1: my, dur: MID - REL, life: MID - REL, r: 8 });
      S.fx.push({ type: 'star', g0: MID, x: mx, y: my, L: 12, col: COL.fire, life: 140 }); S.fx.push({ type: 'ring', g0: MID, x: mx, y: my, r0: 3, r1: 18, th: 2, col: COL.orange, col2: COL.fire, life: 200 });
      ev(MID, function () { shake(2, 120, 'xy'); sfx('s_hitp', 0.5, 1.4); });
    }
    for (var i = 0; i < nb; i++) {
      var t = tgs[i] || f, tp = t.hitPt(IMP), spread = tgs[i] ? 0 : (i === 1 ? -14 : 14), base = t.posAt(IMP).y;
      if (nb > 1) S.fx.push({ type: 'ball', g0: MID, x0: mx, y0: my, x1: tp.x, y1: tp.y + spread, dur: IMP - MID, life: IMP - MID, r: 6, arc: (i - (nb - 1) / 2) * 22 });
      S.fx.push({ type: 'pillar', g0: IMP + 10, x: tp.x, base: base + 2, w: 14 - (nb - 1) * 2, h: 62, seed: 8 + i, life: 330 });
      S.fx.push({ type: 'ring', g0: IMP, x: tp.x, y: tp.y + spread, r0: 6, r1: 40, th: 4, col: COL.orange, col2: COL.fire, life: 300 });
      S.fx.push({ type: 'parts', g0: IMP, x: tp.x, y: tp.y, n: 16, seed: IMP + i, spd: [100, 260], ang: [-3.1, 0.3], grav: 300, life: 380, cols: [COL.fire, COL.orange, COL.red, COL.pale], streak: 0.03, size: 1 });
      hit(t, IMP, { dmg: KN.sk.fruit.dmg * KN.splitMul[nb - 1], size: 3, ncol: COL.fire, nshade: COL.red, kb: 2, stop: 100, shake: 5, dir: 'xy', star: 14, sparks: 0, col: COL.fire, skill: 'fruit', tapped: o.tapped, perfect: o.perfect && i === 0, ny: i * 12, nx: i * 10 });
    }
    ev(IMP, function () { if (!o.perfect) flash('screen', 40, '#FFC46A'); });
    var END = b + 760;
    S.act = { name: 'fruit', end: END, pose: function (g) {
      var a = g - b, fl = side < 0;
      if (g < REL) return { anim: 'palm', tick: Math.min(2, Math.floor(a / 120)), x: hx - side * (a > 150 && (Math.floor(a / 33) & 1) ? 1 : 0), y: hy, flip: fl, outline: a > 180 && (Math.floor(a / 50) & 1) ? COL.orange : null };
      if (g < REL + 80) return { anim: 'palm', tick: 3, x: hx + side * 3, y: hy, flip: fl, sx: 1.12, sy: 0.92 };
      if (g < IMP + 150) return { anim: 'palm', tick: 5, x: hx + side * 2, y: hy, flip: fl };
      return { anim: 'palm', tick: 7, x: hx, y: hy, flip: fl }; } };
  }

  /* style: three silhouettes in a row and a launcher (the dojo light-string winner, as a skill) */
  function skStyle(f, o) {
    var b = S.G, from = { x: S.hx, y: S.hy }, sp0 = spotFor(f, b + 140, from), A = travelTime(from, sp0), H1 = b + A + 60, H2 = H1 + 95, H3 = H2 + 120, side = sp0.side, END = H3 + 320;
    var sp = function (g) { return spotFor(f, Math.min(g, H3), from); };
    S.fx.push({ type: 'speed', g0: b, x0: 10, x1: W - 10, y0: from.y - 55, y1: from.y - 5, n: 10, seed: b, life: 180 });
    [H1, H2, H3].forEach(function (h, k) {
      var cp = f.hitPt(h);
      S.fx.push(k === 2 ? { type: 'arc', g0: h - 30, x: cp.x - side * 10, y: cp.y - 2, r: 30, a0: side > 0 ? 1.2 : Math.PI - 1.2, a1: side > 0 ? -1.5 : Math.PI + 1.5, th: 8, life: 180, col: COL.cyan, edge: COL.pale, deep: COL.cyanD } : { type: 'arc', g0: h - 25, x: cp.x - side * 12, y: cp.y + (k ? 8 : -2), r: 22, a0: side > 0 ? -1.9 + k * 1.2 : Math.PI + 1.9 - k * 1.2, a1: side > 0 ? 0.9 + k * 0.8 : Math.PI - 0.9 - k * 0.8, th: 6, life: 130 });
      hit(f, h, { dmg: k === 2 ? KN.sk.style.dmg * 1.6 : KN.sk.style.dmg * 0.7, size: k === 2 ? 3 : 2, kb: k === 2 ? 8 : 3, stop: k === 2 ? 110 : 40, shake: k === 2 ? 4 : 2, dir: k === 2 ? 'y' : 'x', star: k === 2 ? 13 : 8, sparks: 8, col: COL.cyanL, sparkCols: [COL.cyan, COL.cyanL, COL.pale], skill: 'style', tapped: o.tapped, perfect: o.perfect && k === 2, nx: k * 8, ny: -k * 8 });
    });
    S.act = { name: 'style', end: END, pose: function (g) {
      if (g < b + A) return travel(g, b, A, from, sp(g), sp0.flip);
      var s = sp(g), an = g < H1 + 40 ? 'flurry_a' : g < H2 + 40 ? 'flurry_b' : 'flurry_c', h = g < H1 + 40 ? H1 : g < H2 + 40 ? H2 : H3;
      if (g < h - 25) return { anim: an, tick: 0, x: s.x - side * 2, y: s.y, flip: s.flip, outline: o.tapped && (Math.floor(g / 40) & 1) ? COL.cyan : null };
      if (g < H3 + 140 || h !== H3) return { anim: an, tick: 2, x: s.x + side * 3, y: s.y - (h === H3 && g > H3 ? R(Math.sin(Math.PI * clamp((g - H3) / 140, 0, 1)) * 12) : 0), flip: s.flip, smear: g < h + 40 ? 1 : 0 };
      return { anim: 'flurry_c', tick: 2, x: s.x, y: s.y, flip: s.flip }; } };
  }

  /* weapon: THOUSAND CUTS (dojo winner): crouch, dash through, freeze, cuts appear on him one after another. BURN: the dash path burns (level 2: hotter, longer) */
  function skWeapon(f, o) {
    var b = S.G, from = { x: S.hx, y: S.hy }, D0 = b + 180, D1 = b + 250, CUT = b + 470, tp = f.posAt(D1), side = tp.x >= from.x ? 1 : -1, endX = clamp(tp.x + side * (f.big ? 60 : 36), 12, W - 12), endY = tp.y, HOME0 = b + 620, END = b + 820;
    var cp = f.hitPt(D1);
    S.fx.push({ type: 'glint', g0: b + 100, x: from.x - side * 12, y: from.y - 56, life: 90 });
    S.fx.push({ type: 'speed', g0: D0, x0: 10, x1: W - 10, y0: from.y - 55, y1: from.y - 5, n: 12, seed: b + 4, life: 180 });
    for (var i = 0; i < 6; i++) { var a = (i * 1.9) % Math.PI, L2 = 14 + (i % 3) * 4; S.fx.push({ type: 'line', g0: D1 + 30 + i * 32, x0: cp.x - Math.cos(a) * L2, y0: cp.y - Math.sin(a) * L2 * 0.8, x1: cp.x + Math.cos(a) * L2, y1: cp.y + Math.sin(a) * L2 * 0.8, w: 2, life: 220, col: S.boon.burn ? COL.goldL : COL.cyanL, deep: S.boon.burn ? COL.orange : COL.cyanD }); }
    S.fx.push({ type: 'line', g0: CUT - 30, x0: cp.x - side * 30, y0: cp.y - 26, x1: cp.x + side * 30, y1: cp.y + 20, w: 4, life: 260, col: S.boon.burn ? COL.goldL : COL.cyanL, deep: S.boon.burn ? COL.red : COL.cyanD });
    addStop(D1 + 10, 120);
    hit(f, CUT, { dmg: KN.sk.weapon.dmg, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 6, stop: 120, shake: 5, dir: 'xy', star: 15, sparks: 14, col: COL.cyanL, skill: 'weapon', tapped: o.tapped, perfect: o.perfect });
    if (S.boon.burn) { var lv = S.boon.burn; S.fx.push({ type: 'flame', g0: D0 + 20, x0: from.x, y0: from.y, x1: endX, y1: endY, life: KN.burn.life[lv - 1], lv: lv, seed: b, burn: true }); ev(D0 + 30, function () { sfx('s_hitp', 0.4, 0.6); }); }
    S.act = { name: 'weapon', end: END, pose: function (g) {
      var a = g - b, fl = side < 0;
      if (g < D0) { var u = a / (D0 - b); return { anim: 'crouch', tick: 2, x: from.x - side * 4 * eo(u), y: from.y, flip: fl, sx: 1 + 0.1 * eo(u), sy: 1 - 0.1 * eo(u) }; }
      if (g < D1) { var q = (g - D0) / (D1 - D0); return { anim: 'dash', tick: 1, x: lerp(from.x, endX, eo(q)), y: lerp(from.y, endY, eo(q)), flip: fl, sx: 1.5, sy: 0.82, ghosts: 1, smear: 1 }; }
      if (g < HOME0) return { anim: 'flurry_c', tick: 2, x: endX, y: endY, flip: fl };
      var r = clamp((g - HOME0) / (END - HOME0), 0, 1); return { anim: 'jump', tick: 1, x: lerp(endX, from.x, eo(r)), y: lerp(endY, from.y, eo(r)) - R(Math.sin(Math.PI * r) * 14), flip: !fl }; } };
    S.act.homeTo = { x: from.x, y: from.y };
  }

  /* ultimate: TIDE BREAKER short form (the loved one), with a cut-in band */
  function skUlt(f, o) {
    var b = S.G, from = { x: S.hx, y: S.hy }, CH = b + 160, IN = CH + 90, sp0 = spotFor(f, IN, from), side = sp0.side, hits = [IN + 60, IN + 126, IN + 192], FIN = IN + 340, END = FIN + 380;
    addStop(CH, 520, 'cutin'); ev(CH, function () { note('cutin'); sfx('s_levelup', 0.5); });
    S.fx.push({ type: 'wave', g0: IN - 20, x0: from.x, x1: sp0.x, y: from.y, life: 260 });
    hits.forEach(function (h, k) { var cp = f.hitPt(h); S.fx.push({ type: 'arc', g0: h - 25, x: cp.x - side * 10, y: cp.y + (k & 1 ? 8 : -4), r: 24, a0: side > 0 ? -1.9 : Math.PI + 1.9, a1: side > 0 ? 0.9 : Math.PI - 0.9, th: 6, life: 120 });
      hit(f, h, { dmg: KN.sk.ult.dmg, size: 1, kb: 2, stop: 25, shake: 2, star: 8, sparks: 5, skill: 'ult', tapped: o.tapped, nx: 14 + k * 8, ny: -k * 7 }); });
    var cp = f.hitPt(FIN);
    S.fx.push({ type: 'line', g0: FIN - 10, x0: cp.x - 60, y0: cp.y - 60, x1: cp.x + 50, y1: cp.y + 36, w: 5, life: 320, col: COL.gold, deep: COL.orange });
    S.fx.push({ type: 'pillar', g0: FIN + 20, x: cp.x, base: f.posAt(FIN).y + 2, w: 20, h: 110, seed: 3, life: 420, pal: [[COL.cyanD, 1], [COL.cyan, 0.8], [COL.cyanL, 0.5], [COL.pale, 0.25]] });
    S.fx.push({ type: 'ring', g0: FIN, x: cp.x, y: cp.y, r0: 8, r1: 64, th: 5, col: COL.cyan, col2: COL.pale, life: 420 });
    hit(f, FIN, { dmg: KN.sk.ult.dmg * 4, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 8, stop: 170, shake: 7, dir: 'xy', star: 18, sparks: 18, col: COL.gold, skill: 'ult', tapped: o.tapped, perfect: o.perfect, ny: -14 });
    ev(FIN, function () { if (!o.perfect) flash('invert', 50, COL.pale); });
    S.act = { name: 'ult', end: END, dim: function (g) { return g < b ? 0 : g < CH ? 0.5 * (g - b) / 160 : g < FIN + 200 ? 0.5 : 0.5 * Math.max(0, 1 - (g - FIN - 200) / 150); }, pose: function (g) {
      var fl = side < 0, s = spotFor(f, Math.min(g, FIN), from);
      if (g < CH) return { anim: 'crouch', tick: 3, x: from.x, y: from.y, flip: fl, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.cyan };
      if (g < IN) return travel(g, CH, IN - CH, from, s, fl);
      if (g < FIN - 40) { var k = g < hits[1] - 20 ? 0 : g < hits[2] - 20 ? 1 : 2; return { anim: ['flurry_a', 'flurry_b', 'flurry_c'][k], tick: 2, x: s.x, y: s.y - R(Math.min(20, (g - IN) * 0.08)), flip: s.flip }; }
      if (g < FIN + 160) return { anim: 'downslash', tick: g < FIN ? 1 : 4, x: s.x, y: s.y, flip: s.flip, smear: g < FIN + 30 ? 1 : 0 };
      return { anim: 'land', tick: 2, x: s.x, y: s.y, flip: s.flip }; } };
  }

  /* ============================================================ the brain */
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function brain() {
    if (S.phase !== 'floor') return;
    if (S.act && S.G < S.act.end) return;
    if (S.act) { var p = S.act.homeTo || S.act.pose(S.act.end); S.hx = p.x; S.hy = p.y; S.act = null; }
    var tg = C().target(S.G);
    if (S.queued && ready(S.queued.name)) {
      var q = S.queued, f = q.foe && q.foe.ready(S.G) ? q.foe : tg; S.queued = null;
      if (f) { fire(q.name, f, true, !!(q.foe && q.foe === f)); return; }
    }
    if (!tg) {
      var h = C().home(); if (Math.abs(S.hx - h.x) + Math.abs(S.hy - h.y) > 3) { var from = { x: S.hx, y: S.hy }, A = travelTime(from, h), b = S.G; S.act = { name: 'home', end: b + A + 20, homeTo: h, pose: function (g) { return travel(g, b, A, from, h, h.x < from.x); } }; return; }
      S.act = { name: 'wait', end: S.G + 80, pose: function (g) { return idleP(g); } }; return;
    }
    for (var i = 0; i < KN.order.length; i++) { var n = KN.order[i]; if (ready(n) && (S.showcase === n || S.G - S.cdEnd[n] >= KN.autoAfter)) { fire(n, tg, false, false); return; } }
    actLight(tg);
  }

  /* the window: who can be hit PERFECT right now (concept-specific, plus the boss's closing ring everywhere) */
  function pulse(f, g) { var k = KN.pulse, a = g - (f.arriveG || 0); if (a < 300) return null; a = (a - 300) % k.every; return { a: a, r: a < k.close ? lerp(34, 9, ei(a / k.close)) : 9, open: a >= k.close - k.grace && a < k.close + k.open }; }
  function windowFoe(g) {
    if (S.phase !== 'floor') return null;
    if (S.boss) { var pb = S.boss.ready(g) && pulse(S.boss, g); return pb && pb.open ? S.boss : null; }
    return C().windowFoe(g);
  }

  /* ============================================================ phases */
  function setPhase(p) { S.phase = p; S.phT = S.T; note('phase', p + (S.floor ? ':' + S.floor : '')); }
  function startFloor(n) {
    S.floor = n; setPhase('floor'); S.floorG0 = S.G; S.floorT0 = S.T; S.spawnOn = true; S.nextSpawn = S.G + 300; S.foes = []; S.boss = null;
    KN.order.forEach(function (k) { S.cdEnd[k] = S.G + KN.sk[k].first; });
    var last = S.picked[S.picked.length - 1];
    if (last && BOONS[last].skill !== 'light') { S.showcase = BOONS[last].skill; S.cdEnd[S.showcase] = S.G + 700; }
    var h = C().home(); S.hx = h.x; S.hy = h.y; S.act = null;
    S.banner = { T0: S.T, n: n };
    C().onFloor && C().onFloor(n);
  }
  function endFloor() { S.stats.floors.push({ floor: S.floor, s: +((S.T - S.floorT0) / 1000).toFixed(1) }); }
  function bossDown(f, o, at) {
    S.fx.push({ type: 'shatter', g0: S.G, h: f.h, x: f.posAt(S.G - 1).x, y: f.posAt(S.G - 1).y, flip: true, seed: 99, life: 1400, hx: at.x, hy: at.y, big: 1 });
    addStop(S.G, 300, 'hit'); flash('invert', 80, COL.pale); shake(8, 600, 'xy'); sfx('s_boss', 0.9); sfx('s_bell', 0.7);
    for (var i = 0; i < 3; i++) S.fx.push({ type: 'ring', g0: S.G + i * 90, x: at.x, y: at.y, r0: 6, r1: 90 + i * 20, th: 5, col: i === 1 ? COL.gold : COL.red, col2: COL.pale, life: 600 });
    dropItem(rollRarity(KN.drops.boss), at.x, f.posAt(S.G).y, 0, 1);
    for (i = 0; i < KN.drops.bossRolls; i++) dropItem(rollRarity(KN.drops.w[2]), at.x + (i - 2.5) * 8, f.posAt(S.G).y, i, KN.drops.bossRolls);
    endFloor(); setPhase('won');
  }
  function logic() {
    brain(); stepDrops();
    var pc = pace(), c = C();
    if (S.phase === 'intro' && S.T - S.phT > KN.intro) startFloor(1);
    if (S.phase === 'floor') {
      var fa = S.G - S.floorG0;
      if (S.floor === 3 && !S.boss && fa >= pc.bossAt) { S.spawnOn = false; S.foes.forEach(function (f) { if (f.alive()) { f.leaving = S.G; } }); spawnBoss(); }
      if (S.floor < 3 && fa >= pc.floor && S.spawnOn) { S.spawnOn = false; S.clearG = S.G; }
      if (S.spawnOn && !S.boss && alive().length < c.max && S.G >= S.nextSpawn) { spawnFoe(); S.nextSpawn = S.G + c.gap; }
      if (S.floor < 3 && !S.spawnOn) {   // the floor ends: whoever is left swims off (nothing was theirs to take)
        if (S.G - S.clearG > 1500) S.foes.forEach(function (f) { if (f.alive() && !f.leaving) f.leaving = S.G; });
        if (!alive().length && (!S.act || S.act.name === 'wait' || S.act.name === 'home')) { endFloor(); setPhase('clear'); S.act = null; }
      }
      S.foes.forEach(function (f) { if (f.alive() && !f.leaving && c.escaped && c.escaped(f, S.G)) { f.leaving = S.G; S.stats.escaped++; } });
      burnTick();
    }
    if (S.phase === 'clear' && S.T - S.phT > KN.clear) { setPhase('boon'); S.choice = BOONS.map(function (b, i) { return { i: i, lv: S.boon[b.id] + 1 }; }); S.pickIdx = -1; S.hover = -1; }
    if (S.phase === 'boon' && S.pickIdx < 0 && S.T - S.phT > pc.pickWait) { S.stats.autoPick++; var ap = Math.floor(S.rng() * 3); if (S.picked.indexOf(ap) >= 0) ap = (ap + 1) % 3; pick(ap, true); }
    if (S.phase === 'boon' && S.pickIdx >= 0 && S.T - S.pickT > 1500) setPhase('dive');
    if (S.phase === 'dive' && S.T - S.phT > KN.dive) startFloor(S.floor + 1);
    if (S.phase === 'won' && S.T - S.phT > 1300) { flushDrops(); setPhase('end'); S.endT = S.T; }
    if (S.phase === 'end') stepEnd();
    if ((S.frameN = (S.frameN || 0) + 1) % 90 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.foes = S.foes.filter(function (f) { return f.big ? true : f.dead !== null ? S.G - f.dead < 2500 : !(f.leaving && S.G - f.leaving > 1600); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.flashes = S.flashes.filter(function (s) { return S.T - s.T0 < s.dur + 100; });
    }
  }
  function burnTick() {
    S.fx.forEach(function (fx) {
      if (fx.type !== 'flame' || !fx.burn) return; var a = S.G - fx.g0; if (a < 0 || a > fx.life) return;
      var k = Math.floor(a / KN.burn.tick); if (fx.lastTick === k) return; fx.lastTick = k;
      S.foes.forEach(function (f) { if (!f.ready(S.G)) return; var p = f.posAt(S.G), d = segDist(p.x, p.y, fx.x0, fx.y0, fx.x1, fx.y1); if (d < 14) { f.burnT = S.G; applyHit(f, { dmg: KN.burn.dmg[fx.lv - 1], size: 1, kb: 0, star: 0, sparks: 3, sparkCols: [COL.fire, COL.orange, COL.red], ncol: COL.fire, nshade: COL.red }); } });
    });
  }
  function segDist(px0, py0, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, u = clamp(((px0 - x0) * dx + (py0 - y0) * dy) / l, 0, 1); return Math.hypot(px0 - (x0 + dx * u), py0 - (y0 + dy * u)); }

  function pick(i, auto) {
    if (S.phase !== 'boon' || S.pickIdx >= 0 || i < 0 || i > 2) return false;
    var b = BOONS[i]; S.boon[b.id]++; S.picked.push(i); S.pickIdx = i; S.pickT = S.T; note('pick', b.id + (auto ? ':auto' : ''));
    sfx('s_levelup', 0.6); shake(3, 260, 'xy'); flash('screen', 60, b.col2);
    return true;
  }
  function tap(slot) {
    var name = typeof slot === 'number' ? KN.order[slot] : slot; if (KN.order.indexOf(name) < 0) return 'none';
    S.stats.taps++;
    if (S.phase !== 'floor' || !ready(name) || (S.queued && S.queued.name === name)) { S.deny[name] = S.T; note('tap', name + ':deny'); return 'deny'; }
    var wf = windowFoe(S.G);
    S.queued = { name: name, foe: wf, T: S.T }; S.press[name] = S.T;
    if (S.act && S.act.name === 'light' && S.G < S.act.contact) S.act.end = S.G;
    if (S.act && (S.act.name === 'wait' || S.act.name === 'home')) S.act.end = S.G;
    note('tap', name + (wf ? ':window' : ':plain')); return wf ? 'perfect' : 'fire';
  }

  /* ============================================================ the end: back on deck, the sack bursts into a tally of every drop kept, rarest last */
  var END_T = { out: 700, deck: 1300, sackIn: 2100, wobble: 2700, burst: 3400, group: 320 };
  function endPlan() {
    if (S.endPlan) return S.endPlan;
    var groups = []; for (var r = 0; r < 6; r++) if (S.sack.by[r]) groups.push(r);
    var rare = groups[groups.length - 1], t = END_T.burst + 300, plan = { groups: [], rare: rare };
    groups.forEach(function (r, k) { if (k === groups.length - 1) return; plan.groups.push({ r: r, t: t }); t += END_T.group; });
    var hold = rare >= 3 ? (rare >= 4 ? 1100 : 700) : 0, climb = rare >= 3 ? (rare - 2) * 260 : 0;
    plan.rareT = t + 200; plan.climb = climb; plan.hold = hold; plan.revealT = plan.rareT + climb + hold; plan.landT = plan.revealT + 900; plan.doneT = plan.landT + 500;
    plan.groups.push({ r: rare, t: plan.landT, last: true });
    return (S.endPlan = plan);
  }
  function stepEnd() {
    var a = S.T - S.endT, pl = endPlan();
    if (!S.endFlags) S.endFlags = {};
    var fl = S.endFlags;
    if (a > END_T.sackIn + 300 && !fl.thud) { fl.thud = 1; shake(4, 260, 'y'); sfx('s_stamp', 0.6); }
    if (a > END_T.burst && !fl.burst) { fl.burst = 1; shake(6, 400, 'xy'); flash('screen', 60, COL.goldL); sfx('s_coin3', 0.8); }
    pl.groups.forEach(function (gp) { if (a > gp.t && !gp.done) { gp.done = 1; sfx(gp.r >= 2 ? 's_coin2' : 's_coin', 0.6); } });
    if (pl.rare >= 3 && a > pl.rareT && !fl.dim) { fl.dim = 1; sfx('s_iris', 0.5); }
    if (a > pl.revealT && !fl.rev) { fl.rev = 1; shake(pl.rare >= 4 ? 8 : 5, 500, 'xy'); flash('screen', 70, RA[pl.rare][0]); sfx(pl.rare >= 4 ? 's_constel' : 's_star', 0.8); }
    if (a > pl.doneT && !fl.done) { fl.done = 1; var bt = document.getElementById('again'); if (bt) bt.className = 'on'; note('tally', S.sack.n); }
    if (a > pl.doneT + 9000 && !TOY.hold) restart();
  }
  function restart() { var k = { c: S.c, picker: S.picker, pace: S.pace, speed: S.speed, seed: S.seed + 1 }; fresh(k); var bt = document.getElementById('again'); if (bt) bt.className = ''; }

  /* ============================================================ the three CONCEPTS */
  var SW = {};   // per-pixel swirl tables
  function swirlTable(cx, cy, sq) { var key = cx + ',' + cy + ',' + sq; if (SW[key]) return SW[key]; var r = new Float32Array(W * H), a = new Float32Array(W * H); for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var dx = x - cx, dy = (y - cy) / sq; r[y * W + x] = Math.sqrt(dx * dx + dy * dy); a[y * W + x] = Math.atan2(dy, dx); } return (SW[key] = { r: r, a: a }); }
  var SWIMG = null;
  /* draws a turning whirlpool into rows y0..y1 of the ctx: bands darker toward the eye, foam on the band edges */
  function swirl(c, o) {
    if (!SWIMG) SWIMG = SWX.createImageData(W, H);
    var tb = swirlTable(o.cx, o.cy, o.sq), d = SWIMG.data, pal = o.pal.map(hexRgb), foam = hexRgb(o.foam), eye = hexRgb(o.eye || '#000000'), y0 = Math.max(0, o.y0 | 0), y1 = Math.min(H, o.y1 | 0), arms = o.arms || 3, t = o.t;
    for (var y = y0; y < y1; y++) for (var x = 0; x < W; x++) {
      var i = y * W + x, r = tb.r[i], q = i * 4, col;
      if (o.clipR !== undefined && r > o.clipR) { d[q + 3] = 0; continue; }
      if (r < o.eyeR) col = eye;
      else {
        var v = tb.a[i] / (2 * Math.PI) * arms + Math.log(r + 1) * (o.twist || 2.2) - t, fr = v - Math.floor(v), lvl = clamp((r - o.eyeR) / (o.rx - o.eyeR), 0, 0.999) * pal.length, k = Math.floor(lvl);
        if (lvl - k > 0.7 && ((x + y) & 1)) k = Math.min(pal.length - 1, k + 1);
        if (fr < 0.14 && r > o.eyeR * 1.6) col = (fr < 0.07 || ((x + y) & 1)) ? foam : pal[Math.min(pal.length - 1, k + 1)];
        else if (fr < 0.5) col = pal[k]; else col = pal[Math.max(0, k - 1)];
        if (r < o.eyeR + 3 && ((x + 2 * y) & 3) === 0) col = eye;
      }
      d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
    }
    for (y = 0; y < H; y++) if (y < y0 || y >= y1) for (x = 0; x < W; x++) d[(y * W + x) * 4 + 3] = 0;
    SWX.putImageData(SWIMG, 0, 0); c.drawImage(swc, o.ox || 0, o.oy || 0);
  }

  /* shared scenery bits */
  var CACHE = {};
  function bands(c, cols, y0, h, ox) { var n = cols.length, bh = h / n; for (var k = 0; k < n; k++) { c.fillStyle = cols[k]; c.fillRect(0, R(y0 + k * bh), W, Math.ceil(bh) + 1); if (k > 0) { for (var x = 0; x < W; x++) if (((x + (ox || 0)) & 1) === 0) c.fillRect(x, R(y0 + k * bh) - 1, 1, 1); } } }
  function bubbles(c, g, n, col, speed, seed, x0, x1) { var r = rng(seed); c.fillStyle = col; for (var i = 0; i < n; i++) { var x = lerp(x0 || 0, x1 || W, r()), sp = speed * (0.6 + r() * 0.8), y = ((r() * 400 - g * sp) % 160 + 160) % 160 - 8; x += Math.sin(g / 300 + i) * 1.5; if (r() < 0.3) { c.fillRect(R(x), R(y), 2, 2); } else c.fillRect(R(x), R(y), 1, 1); } }
  function rays(c, col, g, lv) { c.fillStyle = col; for (var k = 0; k < 5; k++) { var x0 = 20 + k * 56 + Math.sin(g / 2000 + k) * 8; for (var y = 0; y < 100; y++) { var xx = x0 + y * 0.45, w = 6 + (k % 2) * 4; for (var dx = 0; dx < w; dx++) if (dith(lv * (1 - y / 110), R(xx + dx), y)) c.fillRect(R(xx + dx), y, 1, 1); } } }
  function kelp(c, x, base, h, g, col, col2) { for (var y = 0; y < h; y++) { var sx = Math.sin(g / 600 + x * 0.3 + y * 0.12) * (y / h) * 4; c.fillStyle = (y & 3) ? col : col2; c.fillRect(R(x + sx), base - y, 2, 1); if (y % 7 === 3) c.fillRect(R(x + sx) + ((y & 8) ? 2 : -2), base - y, 2, 1); } }
  function eyeInDark(c, x, y, g, s) {   // stranger: a giant eye in the far dark that opens now and then
    var cyc = (g % 7000) / 7000, open = cyc < 0.1 ? 0 : cyc < 0.16 ? (cyc - 0.1) / 0.06 : cyc < 0.6 ? 1 : cyc < 0.64 ? 1 - (cyc - 0.6) / 0.04 : 0;
    if (open <= 0) return; var h = R(6 * s * open);
    c.fillStyle = '#2A0A18'; for (var dy = -h; dy <= h; dy++) { var w = R(16 * s * Math.sqrt(1 - (dy * dy) / (h * h + 0.01))); c.fillRect(x - w, y + dy, 2 * w + 1, 1); }
    c.fillStyle = '#7A1A30'; disc(c, x + Math.sin(g / 900) * 5 * s, y, Math.min(h, 5 * s), 1); c.fillStyle = COL.ink; disc(c, x + Math.sin(g / 900) * 5 * s, y, Math.min(h, 2 * s), 1); c.fillStyle = '#FFC23A'; c.fillRect(R(x + Math.sin(g / 900) * 5 * s) - 1, y - 1, 1, 1);
  }
  function goldHeaps(c, base, seed, g, far) { var r = rng(seed); for (var k = 0; k < 7; k++) { var cx = r() * W, w = 18 + r() * 30, h = 6 + r() * (far ? 10 : 16); for (var dx = -w; dx <= w; dx++) { var hh = R(h * (1 - Math.pow(Math.abs(dx / w), 1.6))); c.fillStyle = far ? '#3A2A08' : '#7A5410'; c.fillRect(R(cx + dx), base - hh, 1, hh); c.fillStyle = far ? '#5A4410' : '#C98A1C'; c.fillRect(R(cx + dx), base - hh, 1, 1); } }
    var r2 = rng(seed + 1); for (k = 0; k < 14; k++) { var gx = r2() * W, gy = base - 2 - r2() * 12, on = ((g / 140 + k * 5) % 30) < 3; if (on) { c.fillStyle = COL.goldL; c.fillRect(R(gx) - 1, R(gy), 3, 1); c.fillRect(R(gx), R(gy) - 1, 1, 3); } } }
  function wreckRibs(c, base, col, col2) { for (var k = 0; k < 6; k++) { var x = 30 + k * 34; for (var y = 0; y < 70; y++) { var cx = x + Math.pow(y / 70, 2) * 26; c.fillStyle = (y & 7) ? col : col2; c.fillRect(R(cx), base - y, 4, 1); } } c.fillStyle = col; c.fillRect(20, base - 70, 210, 3); }
  function jellies(c, g, col) { for (var k = 0; k < 4; k++) { var x = 30 + k * 60 + Math.sin(g / 1500 + k) * 10, y = 30 + ((k * 23 + g / 120) % 50); c.fillStyle = col; disc(c, x, y, 3, 0.75); c.fillStyle = COL.pale; c.fillRect(R(x), R(y) - 1, 1, 1); c.fillStyle = col; for (var t = 0; t < 3; t++) for (var yy = 0; yy < 6; yy++) dpx(c, x - 2 + t * 2 + Math.sin(g / 200 + yy + t) * 0.8, y + 3 + yy, 0.5); } }

  /* ---------------- CONCEPT 1: THE STAIR (side view, the tap is a BEAT) */
  var C1 = {
    key: 'stair', picker: 'A', max: 2, gap: 260, ground: 100,
    home: function () { return { x: 58, y: 100 }; },
    slots: [150, 192],
    spawn: function (f) { var used = alive().map(function (o) { return o.tx; }), tx = used.indexOf(this.slots[0]) < 0 ? this.slots[0] : this.slots[1]; f.fx = 290; f.tx = tx; f.mt = S.G; f.arriveG = S.G + 300; },
    spawnBoss: function (f) { f.fx = 320; f.tx = 186; f.mt = S.G; f.arriveG = S.G + 1300; f.slow = 1300; },
    foePos: function (f, g) { var u = (g - f.mt) / (f.slow || 300), x = lerp(f.fx, f.tx, f.slow ? u : eo(u)); if (u > 1) x = f.tx; if (f.leaving) x += ei((g - f.leaving) / 700) * 160; return { x: x, y: 100, flip: true }; },
    onDeath: function (f) { var rest = alive(); if (f.tx === this.slots[0] && rest.length) { var b = rest[0]; if (b.tx === this.slots[1]) { var p = b.posAt(S.G); b.fx = p.x; b.tx = this.slots[0]; b.mt = S.G + 60; b.slow = 0; b.arriveG = Math.max(b.arriveG, S.G + 220); } } S.nextSpawn = S.G + 120; },
    target: function (g) { var best = null; alive().forEach(function (f) { if (f.ready(g) && (!best || f.posAt(g).x < best.posAt(g).x)) best = f; }); return best; },
    windowFoe: function (g) { var f = this.target(g), p = f && pulse(f, g); return p && p.open ? f : null; },
    dropGround: function () { return 100; },
    bg: function (c, fi, g, oy) {
      var p = FL[fi]; oy = oy || 0;
      c.save(); c.translate(0, oy);
      bands(c, [p.w[3], p.w[2], p.w[1], p.w[0]].slice(fi === 2 ? 2 : 0).concat(fi === 2 ? [p.w[0], p.w[0]] : []), 0, 100, 0);
      if (fi === 0) { rays(c, p.lt, g, 0.25); for (var k = 0; k < 9; k++) kelp(c, 10 + k * 29, 110, 30 + (k * 13) % 40, g, p.ac2, p.ac); }
      if (fi === 1) { wreckRibs(c, 110, p.ac2, '#24181A'); jellies(c, g, p.ac); }
      if (fi === 2) { eyeInDark(c, 170, 40, g, 2); goldHeaps(c, 100, 5, g, true); }
      // arches (mid layer)
      c.fillStyle = p.rk2; for (var a = 0; a < 3; a++) { var ax = a * 110 - 20; c.fillRect(ax, 0, 14, 100); c.fillRect(ax, 0, 110, 8); for (var yy = 8; yy < 22; yy++) { var w = R(Math.sqrt(Math.max(0, 1 - Math.pow((yy - 8) / 14, 2))) * 0); c.fillRect(ax + 14, yy, Math.max(0, 14 - (yy - 8)), 1); c.fillRect(ax + 96 + (yy - 8), yy, Math.max(0, 14 - (yy - 8)), 1); } }
      c.fillStyle = p.rk3; for (a = 0; a < 3; a++) { c.fillRect(a * 110 - 20 + 12, 0, 2, 100); }
      bubbles(c, g, 18, p.lt, 0.02, 3 + fi, 0, W);
      // floor
      c.fillStyle = p.rk; c.fillRect(0, 100, W, 42); c.fillStyle = fi === 2 ? '#3A2A08' : p.rk3; c.fillRect(0, 100, W, 2); c.fillStyle = p.rk2; for (var i = 0; i < W; i += 16) c.fillRect(i + ((i / 16) & 1) * 8, 104, 1, 6); c.fillRect(0, 109, W, 1); c.fillRect(0, 120, W, 1);
      if (fi === 2) { var r = rng(4); for (i = 0; i < 40; i++) { c.fillStyle = r() < 0.5 ? COL.gold : COL.goldD; c.fillRect(R(r() * W), 101 + R(r() * 26), 2, 1); } }
      if (fi === 0) { c.fillStyle = p.fl2; for (i = 0; i < W; i += 7) c.fillRect(i, 101 + (i % 3), 3, 1); }
      // the drop at the right edge: the stair goes down
      c.fillStyle = COL.ink; c.fillRect(236, 100, 20, 30); c.fillStyle = p.rk3; c.fillRect(236, 100, 1, 17);
      c.restore();
    },
    draw: function (c, g) { if (S.phase === 'dive') return this.dive(c, clamp((S.T - S.phT) / KN.dive, 0, 1)); this.bg(c, S.floor - 1, g, 0); },
    dive: function (c, u) { var fi = S.floor - 1, sh = R(ei(clamp((u - 0.25) / 0.65, 0, 1)) * 144); this.bg(c, fi, S.G, -sh); c.fillStyle = FL[Math.min(2, fi + 1)].rk; c.fillRect(0, 142 - sh, W, 8); this.bg(c, Math.min(2, fi + 1), S.G, 150 - sh); },
    diveHero: function (u) { if (u < 0.25) { var q = u / 0.25; return { anim: 'walkin', tick: Math.floor(S.T / 60), x: lerp(58, 230, q), y: 100 }; } if (u < 0.35) { var q2 = (u - 0.25) / 0.1; return { anim: 'jump', tick: 1, x: 232, y: 100 - Math.sin(Math.PI * q2) * 16 }; } var q3 = (u - 0.35) / 0.65; return { anim: q3 < 0.85 ? 'fall' : 'land', tick: q3 < 0.85 ? Math.floor(S.T / 80) : 1, x: lerp(236, 58, eo(q3)), y: lerp(100, 100, q3) + (q3 < 0.85 ? -R(Math.sin(Math.PI * q3) * 30) : 0), rot: 0 }; },
    arrive: function (u) { return { anim: u < 0.7 ? 'fall' : 'land', tick: u < 0.7 ? 1 : 1, x: 58, y: R(lerp(-20, 100, eo(Math.min(1, u / 0.7)))) }; },
    pickSpots: function () { return [{ x: 100, y: 100 }, { x: 152, y: 100 }, { x: 204, y: 100 }]; }
  };

  /* ---------------- CONCEPT 2: THE MAELSTROM (look down into the whirlpool, the tap is AIM) */
  var RING = { cx: 128, cy: 78, rx: 86, ry: 16, w: 0.0009 };
  var C2 = {
    key: 'maelstrom', picker: 'C', max: 3, gap: 1150, ground: 108,
    home: function () { return S.boss ? { x: 70, y: 100 } : { x: 128, y: 82 }; },
    spawn: function (f) { f.a0 = -0.35 - (S.spawnN % 3) * 0.5; f.born = S.G; f.arriveG = S.G + 450; },
    spawnBoss: function (f) { f.boss = 1; f.arriveG = S.G + 1500; },
    ang: function (f, g) { return f.a0 + RING.w * (g - f.born); },
    foePos: function (f, g) {
      if (f.boss) { var u = clamp((g - f.born) / 1400, 0, 1); return { x: 172, y: R(lerp(150, 100, eo(u))), flip: true }; }
      var a = this.ang(f, g), x = RING.cx + Math.cos(a) * RING.rx, y = RING.cy + Math.sin(a) * RING.ry, rise = clamp((g - f.born) / 450, 0, 1);
      if (f.leaving) y += ei((g - f.leaving) / 900) * 60;
      return { x: x, y: y + (1 - eo(rise)) * 22, flip: x > S.hx, depth: Math.sin(a) };
    },
    escaped: function (f, g) { return false; },
    target: function (g) { var wf = this.windowFoe(g); if (wf) return wf; var best = null, bd = 1e9; alive().forEach(function (f) { if (!f.ready(g)) return; var p = f.posAt(g), d = Math.abs(p.x - S.hx) + Math.abs(p.y - S.hy) * 2; if (d < bd) { bd = d; best = f; } }); return best; },
    windowFoe: function (g) { var me = this, best = null; alive().forEach(function (f) { if (!f.ready(g) || f.boss) return; if (Math.abs(wrapA(me.ang(f, g) - Math.PI / 2)) < KN.arc) best = f; }); return best; },
    dropGround: function (y) { return y; },
    wallH: [22, 38, 50],
    bg: function (c, fi, g, o) {
      o = o || {}; var p = FL[fi], wh = this.wallH[fi], t = g * 0.00045 * (o.spin || 1);
      // the far wall of the funnel: water streaming sideways
      bands(c, [p.w[3], p.w[2]], 0, wh + 6);
      if (fi === 0) { c.fillStyle = '#26306A'; c.fillRect(0, 0, W, 10); c.fillStyle = '#32407E'; for (var x = 0; x < W; x += 2) c.fillRect(x, 10, 1, 1); var rc = rng(2); c.fillStyle = '#E8D8A8'; for (var i = 0; i < 12; i++) c.fillRect(R(rc() * W), R(rc() * 9), 1, 1); }
      var r = rng(11 + fi); c.fillStyle = p.lt; for (i = 0; i < 26; i++) { var yy = (fi === 0 ? 11 : 0) + r() * (wh - (fi === 0 ? 11 : 0)), l = 8 + r() * 24, xx = ((r() * 400 + g * 0.05 * (0.6 + r())) % 300) - 30; if (dith(0.5, R(xx), R(yy))) c.fillRect(R(xx), R(yy), R(l), 1); }
      swirl(c, { cx: RING.cx, cy: RING.cy, sq: 0.2, rx: 150, eyeR: 9 + fi * 2, pal: [p.w[0], p.w[1], p.w[2], p.w[3]], foam: fi === 2 ? '#3A2A08' : p.lt, eye: '#000000', t: t, arms: 3, twist: 2.4, y0: wh, y1: DOCK, clipR: o.clipR });
      c.fillStyle = p.rk3; c.fillRect(0, wh, W, 1);
      // spinning wreckage (F2) and coins (F3) on the current
      if (fi >= 1) for (i = 0; i < 9; i++) { var a = i * 0.7 + g * 0.0009 * (1 + (i % 3) * 0.3), rr = 30 + (i * 17) % 90, x2 = RING.cx + Math.cos(a) * rr, y2 = RING.cy + Math.sin(a) * rr * 0.2; if (y2 < wh + 2) continue; if (fi === 1) { c.fillStyle = COL.woodD; c.fillRect(R(x2) - 3, R(y2), 7, 2); c.fillStyle = COL.wood; c.fillRect(R(x2) - 3, R(y2), 7, 1); } else { c.fillStyle = (Math.floor(g / 90) + i) % 5 ? COL.gold : COL.goldL; c.fillRect(R(x2), R(y2), 2, 1); } }
      if (fi === 2) { eyeInDark(c, 60, 20, g, 1); eyeInDark(c, 200, 16, g + 3000, 1); }
    },
    cue: function (c, g) {   // the ring the foes ride, and the gold arc in front of the hero
      if (S.boss || S.phase !== 'floor') return;
      var wf = this.windowFoe(g), lit = !!wf;
      for (var i = 0; i < 90; i++) { var a = i / 90 * Math.PI * 2 + g * RING.w, x = RING.cx + Math.cos(a) * RING.rx, y = RING.cy + Math.sin(a) * RING.ry; c.fillStyle = i % 3 ? FL[S.floor - 1].lt : COL.pale; if (dith(Math.sin(a) > 0 ? 1 : 0.5, R(x), R(y))) c.fillRect(R(x), R(y), 2, 1); }
      for (i = -12; i <= 12; i++) { var a2 = Math.PI / 2 + i / 12 * KN.arc, x2 = RING.cx + Math.cos(a2) * RING.rx, y2 = RING.cy + Math.sin(a2) * RING.ry; c.fillStyle = COL.ink; c.fillRect(R(x2) - 1, R(y2) - 2, 3, 5); c.fillStyle = lit ? ((Math.floor(S.T / 70) & 1) ? COL.goldL : COL.gold) : COL.goldD; c.fillRect(R(x2) - 1, R(y2) - 1, 3, 3); }
      if (lit) { var pp = wf.posAt(g); c.fillStyle = COL.gold; ring(c, pp.x, pp.y, 14 + (Math.floor(S.T / 80) & 1), 1, 0.3, 1); }
    },
    draw: function (c, g) { if (S.phase === 'dive') return this.dive(c, clamp((S.T - S.phT) / KN.dive, 0, 1)); this.bg(c, S.floor - 1, g); },
    dive: function (c, u) { var fi = S.floor - 1; this.bg(c, fi, S.G, { spin: 1 + u * 30 }); if (u > 0.45) { var q = (u - 0.45) / 0.55, rr = ei(q) * 190; c.save(); c.beginPath(); c.ellipse(RING.cx, RING.cy, rr, rr * 0.75, 0, 0, Math.PI * 2); c.clip(); this.bg(c, Math.min(2, fi + 1), S.G); c.restore(); c.fillStyle = COL.pale; ring(c, RING.cx, RING.cy, rr, 1, 0.75, 0.5); } },
    diveHero: function (u) { if (u < 0.5) { var q = u / 0.5; return { anim: 'tumble', tick: Math.floor(S.T / 70), x: 128 + Math.cos(q * 9) * 30 * (1 - q), y: 82 + Math.sin(q * 9) * 6 * (1 - q), ghost: q > 0.6 ? 0.5 : 0 }; } if (u < 0.6) return null; var q2 = (u - 0.6) / 0.4; return { anim: q2 < 0.7 ? 'fall' : 'land', tick: 1, x: 128, y: R(lerp(10, 82, eo(Math.min(1, q2 / 0.7)))) }; },
    arrive: function (u) { return { anim: u < 0.7 ? 'tumble' : 'land', tick: Math.floor(S.T / 70), x: 128, y: R(lerp(0, 82, eo(Math.min(1, u / 0.7)))) }; },
    pickSpots: function () { return [{ x: 100, y: 98 }, { x: 152, y: 100 }, { x: 204, y: 98 }]; }
  };

  /* ---------------- CONCEPT 3: THE PLUNGE (free fall down a shaft, the tap is a CATCH) */
  var C3 = {
    key: 'plunge', picker: 'B', max: 3, gap: 1050, ground: 74,
    home: function () { return S.boss ? { x: 62, y: 100 } : { x: 92, y: 64 }; },
    spawn: function (f) { var k = S.spawnN; f.x0 = k % 4 === 3 ? 34 + (k * 7) % 14 : 150 + (k * 23) % 50; f.born = S.G; f.arriveG = S.G + 700; },
    spawnBoss: function (f) { f.boss = 1; f.arriveG = S.G + 1600; S.landT = S.T; },
    yAt: function (f, g) { var u = g - f.born; if (u < 1100) return lerp(168, 74, eo(u / 1100)); if (u < 3400) return lerp(74, 48, (u - 1100) / 2300); return lerp(48, -60, ei((u - 3400) / 1100)); },
    foePos: function (f, g) {
      if (f.boss) { var u = clamp((g - f.born) / 1500, 0, 1); return { x: R(lerp(300, 182, eo(u))), y: 100, flip: true }; }
      var y = this.yAt(f, g) + Math.sin((g + f.n * 500) / 300) * 1.5, x = f.x0 + Math.sin((g + f.n * 900) / 700) * 3;
      if (f.leaving) y -= ei((g - f.leaving) / 700) * 120;
      return { x: x, y: y, flip: x > S.hx };
    },
    escaped: function (f, g) { return !f.boss && g - f.born > 4300; },
    target: function (g) { if (S.boss) return S.boss.ready(g) ? S.boss : null; var wf = this.windowFoe(g); if (wf) return wf; var best = null, bd = 1e9; alive().forEach(function (f) { if (!f.ready(g)) return; var p = f.posAt(g); if (p.y < 38 || p.y > 92) return; var d = Math.abs(p.y - S.hy) * 2 + Math.abs(p.x - S.hx) * 0.3; if (d < bd) { bd = d; best = f; } }); return best; },
    windowFoe: function (g) { var best = null, h = this.home(); alive().forEach(function (f) { if (!f.ready(g) || f.boss) return; var dy = f.posAt(g).y - h.y; if (dy >= KN.band[0] && dy <= KN.band[1]) best = f; }); return best; },
    dropGround: function (y) { return S.boss ? 100 : y + 4; },
    wall: function (fi) {
      var key = 'c3w' + fi; if (CACHE[key]) return CACHE[key];
      var p = FL[fi], cv = document.createElement('canvas'); cv.width = W; cv.height = 288; var c = cv.getContext('2d'), r = rng(fi * 9 + 2), side, y, x;
      for (side = 0; side < 2; side++) for (y = 0; y < 288; y++) { var w = 26 + R(Math.sin(y / 17 + side * 3) * 6 + Math.sin(y / 5.3) * 2); c.fillStyle = p.rk; if (side === 0) c.fillRect(0, y, w, 1); else c.fillRect(W - w, y, w, 1); c.fillStyle = p.rk3; if (side === 0) c.fillRect(w - 1, y, 1, 1); else c.fillRect(W - w, y, 1, 1); }
      for (var k = 0; k < 40; k++) { x = r() < 0.5 ? r() * 20 : W - r() * 20; y = r() * 288; c.fillStyle = p.rk2; c.fillRect(R(x), R(y), 3 + R(r() * 4), 2); }
      if (fi === 0) for (k = 0; k < 12; k++) { x = k & 1 ? 28 + r() * 4 : W - 32 - r() * 4; y = r() * 288; c.fillStyle = p.ac; for (var j = 0; j < 14; j++) c.fillRect(R(x + Math.sin(j * 0.7) * 2 * (k & 1 ? 1 : -1)), R(y - j), 2, 1); }
      if (fi === 2) for (k = 0; k < 30; k++) { x = r() < 0.5 ? 6 + r() * 18 : W - 24 + r() * 18; y = r() * 288; c.fillStyle = r() < 0.5 ? COL.gold : COL.goldD; c.fillRect(R(x), R(y), 2, 1); }
      return (CACHE[key] = cv);
    },
    scroll: function () { var v = 0.11; if (S.boss || S.phase === 'end' || S.phase === 'won') { var u = clamp((S.T - (S.landT || 0)) / 900, 0, 1); return S.landScroll = (S.landScroll || 0); } return v; },
    bg: function (c, fi, g, o) {
      o = o || {}; var p = FL[fi], sc = (S.fallY || 0) + (o.extra || 0);
      bands(c, [p.w[1], p.w[0], p.w[0], p.w[1]], 0, 144);
      // speed lines rushing up (we fall)
      var r = rng(5 + fi); c.fillStyle = p.lt; for (var i = 0; i < 30; i++) { var x = 30 + r() * 196, l = 10 + r() * 30, y = ((r() * 300 - sc * (1.4 + r())) % 200 + 200) % 200 - 30; if (dith(0.5, R(x), R(y))) c.fillRect(R(x), R(y), 1, R(l)); }
      if (fi === 2) { eyeInDark(c, 128, 60, g, 2); }
      if (fi === 1) { for (i = 0; i < 4; i++) { var px2 = 50 + i * 50, py = ((i * 70 - sc * 1.2) % 200 + 200) % 200 - 30; c.fillStyle = COL.woodD; c.fillRect(R(px2), R(py), 12, 3); c.fillStyle = COL.wood; c.fillRect(R(px2), R(py), 12, 1); } jellies(c, g, p.ac); }
      if (fi === 2) { r = rng(77); for (i = 0; i < 16; i++) { var gx = 40 + r() * 176, gy = ((r() * 300 - sc * 1.6) % 180 + 180) % 180 - 20; c.fillStyle = (Math.floor(g / 80) + i) % 4 ? COL.gold : COL.goldL; c.fillRect(R(gx), R(gy), 2, 2); } }
      var wl = this.wall(fi), off = ((-sc) % 288 + 288) % 288; c.drawImage(wl, 0, R(off) - 288); c.drawImage(wl, 0, R(off));
      bubbles(c, g + sc * 8, 16, p.lt, 0.03, 9 + fi, 30, 226);
    },
    groundDraw: function (c, y, fi) { var p = FL[fi]; c.fillStyle = p.rk; c.fillRect(0, y, W, 40); c.fillStyle = fi === 2 ? '#7A5410' : p.rk3; c.fillRect(0, y, W, 2); if (fi === 2) goldHeaps(c, y + 1, 9, S.G, false); c.fillStyle = p.rk2; for (var i = 0; i < W; i += 13) c.fillRect(i, y + 5, 6, 1); },
    draw: function (c, g) {
      if (S.phase === 'dive') return this.dive(c, clamp((S.T - S.phT) / KN.dive, 0, 1));
      var fi = S.floor - 1; this.bg(c, fi, g);
      if (S.boss || S.phase === 'won') { var u = clamp((S.T - S.landT) / 900, 0, 1); this.groundDraw(c, R(lerp(160, 100, eo(u))), fi); }
      if (S.phase === 'clear' || S.phase === 'boon') { var u2 = clamp((S.T - (S.phase === 'clear' ? S.phT : S.phT - KN.clear)) / 700, 0, 1); this.ledge(c, R(lerp(160, 100, eo(u2))), fi); }
    },
    ledge: function (c, y, fi) { var p = FL[fi]; c.fillStyle = p.rk; c.fillRect(40, y, 176, 10); for (var x = 40; x < 216; x++) { var d = R(Math.abs(Math.sin(x * 0.3)) * 3 + (x % 7 === 0 ? 3 : 0)); c.fillRect(x, y + 10, 1, d); } c.fillStyle = p.rk3; c.fillRect(40, y, 176, 1); c.fillStyle = p.rk2; c.fillRect(40, y + 3, 176, 1); },
    dive: function (c, u) { var fi = S.floor - 1, nf = Math.min(2, fi + 1); this.bg(c, fi, S.G); if (u < 0.35) this.ledge(c, 100 - R(ei(u / 0.35) * 160), fi); var edge = R(lerp(144, -10, eo(clamp((u - 0.2) / 0.7, 0, 1)))); c.save(); c.beginPath(); c.rect(0, edge, W, H); c.clip(); this.bg(c, nf, S.G); c.restore(); c.fillStyle = COL.pale; for (var x = 0; x < W; x += 2) c.fillRect(x, edge + ((x >> 1) & 1), 1, 1); },
    diveHero: function (u) { if (u < 0.2) return { anim: 'jump', tick: 1, x: lerp(S.hx, 110, u / 0.2), y: 100 - R(Math.sin(Math.PI * u / 0.2) * 12) }; var q = (u - 0.2) / 0.8; return { anim: 'fall', tick: Math.floor(S.T / 90), x: lerp(110, 92, eo(q)), y: R(lerp(100, 64, eo(q))) }; },
    arrive: function (u) { return { anim: 'fall', tick: Math.floor(S.T / 90), x: 92, y: R(lerp(-10, 64, eo(u))) }; },
    idlePose: function (g, x, y) { if (S.boss) return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x, y: y }; return { anim: 'fall', tick: Math.floor(g / 90) % 2, x: x, y: y + R(Math.sin(g / 260) * 1.5) }; },
    cue: function (c, g) {
      if (S.boss || S.phase !== 'floor') return;
      var h = this.home(), wf = this.windowFoe(g), y0 = h.y + KN.band[0], y1 = h.y + KN.band[1], lit = !!wf, k = Math.floor(S.T / 70) & 1;
      for (var x = 30; x < 226; x += 4) { c.fillStyle = lit ? (k ? COL.goldL : COL.gold) : COL.goldD; if (lit || ((x >> 2) & 1)) { c.fillRect(x, y0, 2, 1); c.fillRect(x, y1, 2, 1); } }
      c.fillStyle = lit ? COL.gold : COL.goldD; c.fillRect(28, y0, 1, y1 - y0 + 1); c.fillRect(227, y0, 1, y1 - y0 + 1);
      if (lit) { var p = wf.posAt(g); c.fillStyle = COL.goldL; c.fillRect(R(p.x) - 14, y0 - 2, 6, 1); c.fillRect(R(p.x) + 8, y0 - 2, 6, 1); c.fillRect(R(p.x) - 14, y1 + 2, 6, 1); c.fillRect(R(p.x) + 8, y1 + 2, 6, 1); c.fillRect(R(p.x) - 14, y0 - 2, 1, y1 - y0 + 5); c.fillRect(R(p.x) + 13, y0 - 2, 1, y1 - y0 + 5); }
    },
    pickSpots: function () { return [{ x: 100, y: 100 }, { x: 152, y: 100 }, { x: 204, y: 100 }]; }
  };
  var CONCEPTS = [C1, C2, C3];

  /* ============================================================ the deck (intro and end): the ship, the sea, a whirlpool beside it */
  function deckScene(c, g, o) {
    o = o || {}; var sky = ['#1A1030', '#2E1A48', '#5A2A58', '#9A4A50'];
    bands(c, sky, 0, 70); c.fillStyle = '#FFB070'; disc(c, 60, 66, 10, 1); c.fillStyle = sky[3]; for (var i = 0; i < 3; i++) c.fillRect(46, 62 + i * 3, 30, 1);
    var r = rng(3); c.fillStyle = '#E8D8A8'; for (i = 0; i < 18; i++) c.fillRect(R(r() * W), R(r() * 30), 1, 1);
    c.fillStyle = '#123A5C'; c.fillRect(0, 70, W, 30); c.fillStyle = '#0C2A44'; c.fillRect(0, 86, W, 14);
    var wr = rng(9); for (i = 0; i < 22; i++) { var y = 71 + Math.floor(wr() * 26), x = ((wr() * 600 - g * 0.01 * (0.5 + (y - 70) / 26)) % 300 + 300) % 300 - 22; c.fillStyle = i & 1 ? '#3A86B8' : '#9A4A50'; c.fillRect(R(x), y, 4 + (i % 4) * 3, 1); }
    swirl(c, { cx: 192, cy: 84, sq: 0.22, rx: 46, eyeR: 4, pal: ['#071230', '#0B1A40', '#145F88', '#1C76A0'], foam: '#C8F4FF', eye: '#000000', t: g * 0.0012 * (o.spin || 1), arms: 3, twist: 2.2, y0: 72, y1: 98, clipR: 46 });
    if (o.behind) o.behind(c);
    // deck
    var y0 = 96; c.fillStyle = COL.woodD; c.fillRect(0, y0, W, 12); c.fillStyle = '#5A3A22'; c.fillRect(0, y0 + 3, W, 1); c.fillStyle = COL.wood; for (i = 0; i < W; i += 20) c.fillRect(i, y0 + 2, 3, 9); c.fillStyle = COL.woodL; c.fillRect(0, y0, W, 2);
    c.fillStyle = '#5A3A22'; c.fillRect(0, y0 + 12, W, 6); c.fillStyle = COL.wood; c.fillRect(0, y0 + 18, W, 40); c.fillStyle = '#7A4E2C'; c.fillRect(0, y0 + 18, W, 2);
    c.fillStyle = COL.woodD; for (i = 0; i < 4; i++) c.fillRect(0, y0 + 24 + i * 7, W, 1); for (i = 0; i < 24; i++) c.fillRect((i * 53) % W, y0 + 24 + (i % 4) * 7, 1, 7);
  }

  /* ============================================================ boon pictures (24 x 24, level-aware) */
  function boonPic(c, id, lv, x, y, g) {
    x = R(x); y = R(y); var i;
    if (id === 'split') {
      var n = lv + 1, sx = x - 8, sy = y + 7;
      for (i = 0; i < n; i++) { var ang = -0.9 + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.2), ex = sx + Math.cos(ang) * 17, ey = sy + Math.sin(ang) * 17; c.fillStyle = COL.redD; pline(c, sx, sy, ex, ey, 2); c.fillStyle = COL.orange; pline(c, lerp(sx, ex, 0.4), lerp(sy, ey, 0.4), ex, ey, 1); c.fillStyle = COL.ink; disc(c, ex, ey, 4, 1); c.fillStyle = COL.red; disc(c, ex, ey, 3, 1); c.fillStyle = COL.fire; disc(c, ex + 1, ey - 1, 1, 1); }
      c.fillStyle = COL.ink; disc(c, sx, sy, 5, 1); c.fillStyle = COL.orange; disc(c, sx, sy, 4, 1); c.fillStyle = COL.fire; disc(c, sx + 1, sy - 1, 2, 1); c.fillStyle = COL.pale; c.fillRect(sx + 1, sy - 2, 1, 1);
    }
    if (id === 'burn') {
      var hot = lv >= 2, fcol = hot ? [COL.cyanD, COL.cyan, COL.cyanL, COL.white] : [COL.redD, COL.red, COL.orange, COL.fire];
      for (i = -10; i <= 10; i++) { var fh = 3 + R(Math.abs(Math.sin(i * 1.3 + (g || 0) / 90)) * (hot ? 8 : 6)); for (var k = 0; k < 4; k++) { c.fillStyle = fcol[k]; c.fillRect(x + i, y + 10 - R(fh * (1 - k * 0.25)), 1, R(fh * (1 - k * 0.25)) || 1); } }
      c.fillStyle = COL.ink; pline(c, x - 9, y + 4, x + 10, y - 11, 3); c.fillStyle = COL.cyanL; pline(c, x - 8, y + 3, x + 9, y - 10, 1); c.fillStyle = COL.white; pline(c, x + 3, y - 4, x + 8, y - 9, 1);
      c.fillStyle = '#7A4E2C'; pline(c, x - 11, y + 6, x - 8, y + 3, 2); c.fillStyle = COL.gold; c.fillRect(x - 9, y + 2, 3, 1);
    }
    if (id === 'chain') {
      var n2 = lv + 1, pts = []; for (i = 0; i < n2; i++) pts.push([x - 9 + i * (18 / Math.max(1, n2 - 1 || 1)) * (n2 === 1 ? 0 : 1), y + (i & 1 ? -6 : 6)]);
      if (n2 === 2) pts = [[x - 8, y + 6], [x + 8, y - 6]];
      for (i = 0; i < pts.length - 1; i++) { var rr = rng(i + Math.floor((g || 0) / 70)), a = pts[i], b = pts[i + 1], lx = a[0], ly = a[1]; for (var s = 1; s <= 5; s++) { var nx = lerp(a[0], b[0], s / 5) + (s < 5 ? (rr() - 0.5) * 6 : 0), ny = lerp(a[1], b[1], s / 5) + (s < 5 ? (rr() - 0.5) * 6 : 0); c.fillStyle = COL.cyanD; pline(c, lx, ly + 1, nx, ny + 1, 2); c.fillStyle = COL.cyanL; pline(c, lx, ly, nx, ny, 1); lx = nx; ly = ny; } }
      pts.forEach(function (q) { c.fillStyle = COL.ink; disc(c, q[0], q[1], 4, 1); c.fillStyle = '#C9C0D8'; disc(c, q[0], q[1], 3, 1); c.fillStyle = COL.ink; c.fillRect(q[0] - 2, q[1] - 1, 1, 2); c.fillRect(q[0] + 1, q[1] - 1, 1, 2); c.fillStyle = COL.cyanL; c.fillRect(q[0] - 1, q[1] - 4, 2, 1); });
    }
  }

  /* ============================================================ the three boon pickers */
  function pickerHero(g) {   // where the hero is during the pick
    var c = C(), h = c.home(), pk = S.picker, a = S.T - S.phT, sp = c.pickSpots();
    if (S.c === 2) h = { x: 70, y: 100 };
    if (pk === 'B') h = { x: 40, y: sp[0].y };
    if (pk === 'B' && S.pickIdx < 0) { var qa = clamp(a / 400, 0, 1); return qa < 1 ? { anim: 'walkin', tick: Math.floor(S.T / 60), x: lerp(S.hx, h.x, eo(qa)), y: lerp(S.hy, h.y, eo(qa)) } : { anim: 'idle', tick: Math.floor(g / 100) % 8, x: h.x, y: h.y }; }
    if (pk === 'B' && S.pickIdx >= 0) { var tgt = sp[S.pickIdx], q = (S.T - S.pickT) / 600, from = h; if (q < 1) return { anim: 'walkin', tick: Math.floor(S.T / 60), x: lerp(from.x, tgt.x - 30, eo(q)), y: tgt.y }; if (q < 1.3) return { anim: 'flurry_c', tick: q < 1.1 ? 0 : 2, x: tgt.x - 30, y: tgt.y }; return { anim: 'victory', tick: Math.min(10, Math.floor((S.T - S.pickT - 780) / 60)), x: tgt.x - 30, y: tgt.y }; }
    if (pk === 'C' && S.pickIdx >= 0) { var q2 = S.T - S.pickT; return { anim: q2 < 400 ? 'palm' : 'victory', tick: q2 < 400 ? 3 : Math.min(10, Math.floor((q2 - 400) / 60)), x: h.x, y: h.y, outline: (Math.floor(S.T / 60) & 1) ? BOONS[S.pickIdx].col2 : BOONS[S.pickIdx].col }; }
    if (pk === 'A' && S.pickIdx >= 0) { var q3 = S.T - S.pickT; return { anim: 'victory', tick: Math.min(10, Math.floor(q3 / 60)), x: h.x, y: h.y, outline: q3 > 500 && q3 < 1200 && (Math.floor(S.T / 60) & 1) ? BOONS[S.pickIdx].col : null }; }
    return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: h.x, y: h.y };
  }
  function cardRect(i) { var a = S.T - S.phT, d = a - i * 130, u = eob(clamp(d / 520, 0, 1)), x = 64 + i * 64, y = R(lerp(200, 58, u)) + R(Math.sin((S.T + i * 400) / 500) * 1.5); if (S.hover === i && S.pickIdx < 0) y -= 4; return { x: x, y: y, w: 54, h: 72 }; }
  function orbPos(i) { var h = pickerHero(S.G), a = (S.pickIdx >= 0 ? S.pickT : S.T) / 1400 + i * Math.PI * 2 / 3, rise = clamp((S.T - S.phT) / 500, 0, 1); return { x: h.x + Math.cos(a) * 62 * eo(rise), y: h.y - 32 + Math.sin(a) * 20 * eo(rise), z: Math.sin(a) }; }
  function chestPos(i) { return C().pickSpots()[i]; }
  function pickerHit(x, y) {
    if (S.phase !== 'boon' || S.pickIdx >= 0) return -1;
    for (var i = 0; i < 3; i++) {
      if (S.picker === 'A') { var r = cardRect(i); if (x >= r.x - r.w / 2 && x <= r.x + r.w / 2 && y >= r.y - r.h / 2 && y <= r.y + r.h / 2) return i; }
      if (S.picker === 'B') { var p = chestPos(i); if (Math.abs(x - p.x) < 22 && y > p.y - 80 && y < p.y + 4) return i; }
      if (S.picker === 'C') { var o = orbPos(i); if ((x - o.x) * (x - o.x) + (y - o.y) * (y - o.y) < 20 * 20) return i; }
    }
    return -1;
  }
  function choiceCentre(i) { if (S.picker === 'A') { var r = cardRect(i); return { x: r.x, y: r.y }; } if (S.picker === 'B') { var p = chestPos(i); return { x: p.x, y: p.y - 40 }; } var o = orbPos(i); return { x: o.x, y: o.y }; }
  function iconXY(skill) { if (skill === 'light') return { x: S.hx, y: S.hy - 30 }; var i = KN.order.indexOf(skill); return { x: ICX[i] + IS / 2, y: ICY + IS / 2 }; }
  function drawCard(c, i, r, lv) {
    var b = BOONS[i], gone = S.pickIdx >= 0 && S.pickIdx !== i, chosen = S.pickIdx === i, q = chosen ? (S.T - S.pickT) : 0, x = r.x, y = r.y, sx = 1;
    if (gone) { var d = (S.T - S.pickT) / 500; y += R(ei(d) * 120); }
    if (chosen) { if (q < 240) sx = Math.abs(Math.cos(q / 240 * Math.PI)); else if (q > 700) { var u = clamp((q - 700) / 500, 0, 1), to = iconXY(b.skill); x = lerp(x, to.x, ei(u)); y = lerp(y, to.y, ei(u)); sx = 1 - u * 0.8; if (u >= 1) return; } }
    var w = Math.max(2, R(r.w * sx)), h = R(r.h * (chosen && q > 700 ? sx : 1)), x0 = R(x - w / 2), y0 = R(y - h / 2);
    c.fillStyle = COL.ink; c.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    c.fillStyle = '#1A1430'; c.fillRect(x0, y0, w, h); c.fillStyle = b.col; c.fillRect(x0, y0, w, 6); c.fillStyle = '#2A2048'; c.fillRect(x0, y0 + h - 14, w, 14);
    var hov = S.hover === i && S.pickIdx < 0; c.fillStyle = hov || chosen ? COL.gold : '#3A3260'; c.fillRect(x0, y0, w, 1); c.fillRect(x0, y0 + h - 1, w, 1); c.fillRect(x0, y0, 1, h); c.fillRect(x0 + w - 1, y0, 1, h);
    if (sx > 0.7 && (!chosen || q < 700)) { c.save(); c.translate(x, y - 6); c.scale(2, 2); boonPic(c, b.id, lv, 0, 0, S.T); c.restore(); }
    if (chosen && q < 700) { c.fillStyle = b.col2; ring(c, x, y, 20 + q / 12, 2, 1, q > 400 ? 0.5 : 1); }
    if (!gone && !(chosen && q > 700) && sx > 0.7) S.plates.push({ x: x, y: y0 + h - 7, w: b.word, col: b.col2 });
  }
  function drawPicker(c, layer) {
    if (S.phase !== 'boon') return;
    var lvOf = function (i) { return S.choice[i].lv; }, i;
    if (S.picker === 'A' && layer === 'top') { c.fillStyle = 'rgba(6,4,14,' + (0.45 * clamp((S.T - S.phT) / 300, 0, 1)).toFixed(2) + ')'; c.fillRect(0, 0, W, DOCK); for (i = 0; i < 3; i++) drawCard(c, i, cardRect(i), lvOf(i)); }
    if (S.picker === 'B' && layer === 'world') for (i = 0; i < 3; i++) drawChest(c, i, lvOf(i));
    if (S.picker === 'C' && (layer === 'back' || layer === 'front')) for (i = 0; i < 3; i++) { var o = orbPos(i); if ((o.z < 0) === (layer === 'back')) drawOrb(c, i, o, lvOf(i)); }
  }
  function drawChest(c, i, lv) {
    var p = chestPos(i), b = BOONS[i], a = S.T - S.phT - i * 150, up = eo(clamp(a / 400, 0, 1)), x = R(p.x), y = R(p.y), chosen = S.pickIdx === i, gone = S.pickIdx >= 0 && !chosen, q = S.T - S.pickT;
    if (a < 0) return;
    if (gone) { var d = clamp(q / 600, 0, 1); if (d >= 1) return; }
    var lvl = gone ? 1 - clamp(q / 600, 0, 1) : 1, open = chosen && q > 760;
    // the beam and the picture above it
    if (!open) { c.fillStyle = b.col; for (var yy = 0; yy < 30; yy++) { dpx(c, x - 3 + (yy & 1), y - 24 - yy, 0.5 * lvl * up, 2); dpx(c, x + 1 + (yy & 1), y - 24 - yy, 0.5 * lvl * up, 2); } var bob = R(Math.sin((S.T + i * 300) / 400) * 2); if (lvl > 0.5) { var py = y - 76 + bob; c.fillStyle = COL.ink; c.fillRect(x - 15, py - 1, 30, 30); c.fillStyle = '#1A1430'; c.fillRect(x - 14, py, 28, 28); c.fillStyle = b.col; c.fillRect(x - 14, py, 28, 2); boonPic(c, b.id, lv, x, py + 15, S.T); if (S.hover === i && S.pickIdx < 0) { c.fillStyle = COL.gold; c.fillRect(x - 15, py - 1, 30, 1); c.fillRect(x - 15, py + 28, 30, 1); c.fillRect(x - 15, py - 1, 1, 30); c.fillRect(x + 14, py - 1, 1, 30); } S.plates.push({ x: x, y: py - 7, w: b.word, col: b.col2 }); } }
    // the chest rising out of the floor
    var cy = R(-12 * up) + (gone ? R(ei(clamp(q / 600, 0, 1)) * 14) : 0), wx = x, wy = y; x = 0;
    c.save(); c.beginPath(); c.rect(0, 0, W, wy + 1); c.clip(); c.translate(wx, wy); c.scale(2, 2);
    c.fillStyle = COL.ink; c.fillRect(x - 11, cy - 1, 22, 14); c.fillStyle = COL.woodD; c.fillRect(x - 10, cy, 20, 12); c.fillStyle = COL.wood; c.fillRect(x - 10, cy + 5, 20, 2); c.fillStyle = b.col; c.fillRect(x - 10, cy, 20, 1); c.fillRect(x - 10, cy + 11, 20, 1); c.fillStyle = COL.gold; c.fillRect(x - 2, cy + 4, 4, 4);
    if (!open) { c.fillStyle = COL.ink; c.fillRect(x - 11, cy - 6, 22, 6); c.fillStyle = COL.woodL; c.fillRect(x - 10, cy - 5, 20, 4); c.fillStyle = b.col; c.fillRect(x - 10, cy - 5, 20, 1); }
    c.restore(); x = wx; cy = wy + cy * 2;
    if (open) { var o2 = q - 760, lid = o2 / 1000; c.fillStyle = COL.woodL; c.fillRect(R(x - 20 - lid * 60), R(cy - 12 - lid * 90 + lid * lid * 120), 40, 8); c.fillStyle = b.col2; disc(c, x, cy - 2, 10 - o2 / 80, 0.5); c.fillStyle = b.col2; for (var k = 0; k < 6; k++) { var an = -Math.PI / 2 + (k - 2.5) * 0.25; if (o2 < 500) pline(c, x, cy, x + Math.cos(an) * (20 + o2 / 8), cy + Math.sin(an) * (20 + o2 / 8), 1); } if (o2 < 600) { var u = clamp(o2 / 600, 0, 1), hp = pickerHero(S.G); boonPic(c, b.id, lv, lerp(x, hp.x, ei(u)), lerp(cy - 20, hp.y - 30, ei(u)), S.T); } }
  }
  function drawOrb(c, i, o, lv) {
    var b = BOONS[i], chosen = S.pickIdx === i, gone = S.pickIdx >= 0 && !chosen, q = S.T - S.pickT, x = o.x, y = o.y, r = 17;
    if (gone) { if (q > 500) return; S.fx.length; c.fillStyle = b.col; for (var k = 0; k < 10; k++) { var an = k * 0.63, d = q / 6; dpx(c, x + Math.cos(an) * d, y + Math.sin(an) * d, 1 - q / 500, 2); } if (q > 80) return; }
    if (chosen) { var hp = pickerHero(S.G), u = clamp(q / 380, 0, 1); x = lerp(x, hp.x + 14, ei(u)); y = lerp(y, hp.y - 30, ei(u)); if (u >= 1) { c.fillStyle = b.col2; ring(c, x, y, 6 + (q - 380) / 10, 2, 1, q > 700 ? 0.5 : 1); if (q > 900) return; return; } }
    var dark = o.z < 0 ? 0.75 : 1;
    c.fillStyle = COL.ink; disc(c, x, y, r + 1, 1); c.fillStyle = '#120E24'; disc(c, x, y, r, 1); c.fillStyle = b.col; ring(c, x, y, r - 1, 1, 1, 1); c.fillStyle = b.col2; ring(c, x, y, r - 2, 1, 1, 0.5);
    boonPic(c, b.id, lv, x, y, S.T);
    c.fillStyle = COL.pale; c.fillRect(R(x) - 7, R(y) - 9, 3, 1); c.fillRect(R(x) - 8, R(y) - 8, 1, 2);
    if (S.hover === i && S.pickIdx < 0) { c.fillStyle = COL.gold; ring(c, x, y, r + 2, 1, 1, 1); }
    if (dark < 1) { c.fillStyle = 'rgba(6,4,14,0.35)'; disc(c, x, y, r + 1, 1); }
    if (!chosen) S.plates.push({ x: x, y: y + r + 6, w: b.word, col: b.col2 });
  }

  /* ============================================================ effects (game time) */
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }
  function drawFx(c, f, g) {
    var a = g - f.g0, u, lv, i;
    if (a < 0 || a > (f.life || 300)) return;
    u = a / (f.life || 300);
    switch (f.type) {
      case 'arc': { var rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (f.life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
        for (i = 0; i <= N; i++) { var qq = i / N; if (qq > rev) break; var ang = f.a0 + (f.a1 - f.a0) * qq, th = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, qq / rev)) * thin)), co = Math.cos(ang), si = Math.sin(ang);
          for (var dd = 0; dd < th; dd++) { c.fillStyle = dd === 0 ? (f.edge || COL.cyanL) : dd >= th - 1 && th > 2 ? (f.deep || COL.cyanD) : (f.col || COL.cyan); if (thin < 0.4 && !dith(0.5, R(f.x + co * (f.r - dd)), R(f.y + si * (f.r - dd)))) continue; px(c, f.x + co * (f.r - dd), f.y + si * (f.r - dd)); } } break; }
      case 'line': { var len = a < 40 ? eo(a / 40) : 1, w = a < 40 ? 1 : a < 110 ? (f.w || 3) : a < 170 ? 2 : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len; lv = a > 170 ? 0.5 : 1;
        c.fillStyle = f.deep || COL.cyanD; pline(c, mx - hx + 1, my - hy + 1, mx + hx + 1, my + hy + 1, w, lv); c.fillStyle = f.col || COL.cyanL; pline(c, mx - hx, my - hy, mx + hx, my + hy, w, lv); break; }
      case 'star': { var sc = a < 33 ? 1.25 : a < 70 ? 1 : 1 - (a - 70) / (f.life - 70), Lg = f.L * sc, Ws = Math.max(1, R(f.L / 4 * sc));
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg, Ws, f.col, a); }); [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg * 0.5, Math.max(1, Ws - 1), f.col, a); });
        c.fillStyle = a < 33 ? COL.pale : f.col; disc(c, f.x, f.y, Math.max(1, Ws), 1); break; }
      case 'ring': { var r2 = lerp(f.r0, f.r1, eo(u)), th2 = Math.max(1, R((f.th || 3) * (1 - u))); c.fillStyle = f.col; ring(c, f.x, f.y, r2, th2, f.sq || 1, u > 0.7 ? 0.5 : 1); if (f.col2 && r2 > 3) { c.fillStyle = f.col2; ring(c, f.x, f.y, r2 - th2, 1, f.sq || 1, u > 0.6 ? 0.5 : 1); } break; }
      case 'parts': { var rr = rng(f.seed); lv = u > 0.75 ? 0.5 : 1;
        for (i = 0; i < f.n; i++) { var an = lerp(f.ang[0], f.ang[1], rr()), sp = lerp(f.spd[0], f.spd[1], rr()), col = f.cols[Math.floor(rr() * f.cols.length)], sz = f.size + (rr() < 0.3 ? 1 : 0), s = a / 1000, vx = Math.cos(an) * sp, vy = Math.sin(an) * sp, x = f.x + vx * s, y = f.y + vy * s + 0.5 * f.grav * s * s;
          c.fillStyle = col; if (f.streak && a < 140) { var vy2 = vy + f.grav * s; pline(c, x, y, x - vx * f.streak, y - vy2 * f.streak, sz, lv); } else dpx(c, x, y, lv, sz); } break; }
      case 'gather': { var rg = rng(f.seed), ca = [COL.pale, COL.fire, COL.orange];
        for (i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an2 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue; var d2 = rad * (1 - ei(q2)), gx = f.x + Math.cos(an2) * d2, gy = f.y + Math.sin(an2) * d2; c.fillStyle = ca[i % 3]; pline(c, gx, gy, f.x + Math.cos(an2) * (d2 + 6), f.y + Math.sin(an2) * (d2 + 6), 2); }
        c.fillStyle = ca[1]; disc(c, f.x, f.y, 1 + 3 * u, 1); c.fillStyle = ca[0]; disc(c, f.x, f.y, 1 + 1.5 * u, 1); break; }
      case 'ball': { var q3 = clamp(a / f.dur, 0, 1), arc = f.arc ? Math.sin(Math.PI * q3) * f.arc : 0, bx = lerp(f.x0, f.x1, q3), by = lerp(f.y0, f.y1, q3) - arc; if (q3 >= 1) break; var br = f.r || 7;
        for (i = 5; i >= 1; i--) { var tq = Math.max(0, q3 - i * 0.07); c.fillStyle = i > 3 ? COL.redD : i > 1 ? COL.red : COL.orange; disc(c, lerp(f.x0, f.x1, tq), lerp(f.y0, f.y1, tq) - (f.arc ? Math.sin(Math.PI * tq) * f.arc : 0) + ((i * 3 + Math.floor(a / 33)) % 3 - 1), br - 2 - i * 0.6, i > 3 ? 0.5 : 1); }
        c.fillStyle = COL.ink; disc(c, bx, by, br + 1, 1); c.fillStyle = COL.red; disc(c, bx, by, br, 1); c.fillStyle = COL.orange; disc(c, bx + 1, by, br - 2, 1); c.fillStyle = COL.fire; disc(c, bx + 2, by, Math.max(1, br - 4), 1); c.fillStyle = COL.pale; disc(c, bx + 3, by - 1, 1, 1); break; }
      case 'pillar': { var hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (f.life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u), rp = rng(f.seed + Math.floor(a / 40));
        (f.pal || [[COL.redD, 1], [COL.red, 0.8], [COL.orange, 0.55], [COL.fire, 0.3]]).forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R(f.base - hh), 2, R(hh)); } }); break; }
      case 'beam': { var bw = a < 60 ? f.w : Math.max(1, R(f.w * (1 - (a - 60) / (f.life - 60)))), lvb = a > f.life * 0.6 ? 0.5 : 1; c.fillStyle = f.deep; for (var yb = f.y0; yb < f.y1; yb++) if (dith(lvb, R(f.x), yb)) c.fillRect(R(f.x - bw / 2 - 1), yb, bw + 2, 1); c.fillStyle = f.col; for (yb = f.y0; yb < f.y1; yb++) if (dith(lvb, R(f.x) + 1, yb)) c.fillRect(R(f.x - bw / 2 + 1), yb, Math.max(1, bw - 2), 1); break; }
      case 'speed': { var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL; for (i = 0; i < f.n; i++) { var yy = lerp(f.y0, f.y1, rs()), l2 = 20 + rs() * 50, xs = lerp(f.x0, f.x1, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xs), R(yy))) c.fillRect(R(xs), R(yy), R(l2), 1); } break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40); c.fillStyle = f.col || COL.pale; pline(c, f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(c, f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); break; }
      case 'bolt': { var rb = rng(f.seed + Math.floor(a / 40) * 13), n = 7, lx = f.x0, ly = f.y0, fade = u > 0.6 ? 0.5 : 1, thick = f.lv >= 2 ? 2 : 1;
        for (i = 1; i <= n; i++) { var nx = lerp(f.x0, f.x1, i / n) + (i < n ? (rb() - 0.5) * 12 : 0), ny = lerp(f.y0, f.y1, i / n) + (i < n ? (rb() - 0.5) * 12 : 0); c.fillStyle = COL.cyanD; pline(c, lx, ly + 1, nx, ny + 1, thick + 1, fade); c.fillStyle = a < 40 ? COL.white : COL.cyanL; pline(c, lx, ly, nx, ny, thick, fade); lx = nx; ly = ny; }
        c.fillStyle = COL.cyanL; disc(c, f.x1, f.y1, a < 60 ? 3 : 2, fade); break; }
      case 'flame': { var hot = f.lv >= 2, pal = hot ? [COL.cyanD, COL.cyan, COL.cyanL, COL.white] : [COL.redD, COL.red, COL.orange, COL.fire], dx = f.x1 - f.x0, dy = f.y1 - f.y0, Ln = Math.max(1, Math.hypot(dx, dy)), grow = clamp(a / 90, 0, 1), fadeL = u > 0.8 ? 0.5 : 1, rf = rng(f.seed + Math.floor(a / 60));
        for (var sI = 0; sI <= Ln * grow; sI += 2) { var fx = f.x0 + dx * sI / Ln, fy = f.y0 + dy * sI / Ln, hgt2 = (hot ? 7 : 5) + rf() * (hot ? 7 : 5); hgt2 *= u < 0.1 ? u / 0.1 : u > 0.75 ? (1 - u) / 0.25 : 1; for (var k = 0; k < 4; k++) { var hk = R(hgt2 * (1 - k * 0.24)); if (hk <= 0) continue; c.fillStyle = pal[k]; for (var yy2 = 0; yy2 < hk; yy2++) if (dith(fadeL, R(fx), R(fy) - yy2)) c.fillRect(R(fx) + (k > 1 ? 0 : -1 + (k & 1)), R(fy) - yy2, k > 1 ? 1 : 2, 1); } }
        c.fillStyle = hot ? COL.cyanD : COL.redD; pline(c, f.x0, f.y0 + 1, f.x0 + dx * grow, f.y0 + dy * grow + 1, 1, fadeL); break; }
      case 'wave': { var wx = lerp(f.x0, f.x1, eo(u)); for (i = 0; i < 18; i++) { var hh2 = R(14 * Math.sin(Math.PI * i / 18) * (1 - u * 0.5)); c.fillStyle = i < 6 ? COL.cyanD : i < 12 ? COL.cyan : COL.cyanL; c.fillRect(R(wx - 18 + i), f.y - hh2, 1, hh2); } c.fillStyle = COL.pale; for (i = 0; i < 6; i++) dpx(c, wx - 4 + i * 2, f.y - 12 - (i & 1), 1, 1); break; }
      case 'shatter': { var bl = blocks(f.h, f.flip), rs2 = rng(f.seed), sec = a / 1000, fade2 = u > 0.7 ? 0.5 : 1; for (i = 0; i < bl.length; i++) { var bk = bl[i], ox = f.x + bk[0], oy = f.y + bk[1], ddx = ox - f.hx, ddy = oy - f.hy, dl = Math.hypot(ddx, ddy) || 1, spd = 60 + rs2() * (f.big ? 220 : 160), vx2 = ddx / dl * spd + (rs2() - 0.5) * 40, vy3 = ddy / dl * spd - 80 - rs2() * 80; if (a < 60) { vx2 *= 0.2; vy3 *= 0.2; } var bx2 = ox + vx2 * sec, by2 = oy + vy3 * sec + 0.5 * 500 * sec * sec; c.fillStyle = a < 50 ? COL.white : bk[2]; if (dith(fade2, R(bx2), R(by2))) c.fillRect(R(bx2), R(by2), 2, 2); } break; }
    }
  }

  /* ============================================================ HUD */
  var ICONS = {
    fruit: ['.....gg.....', '....gGg.....', '...ooGoooo..', '..oyooooooo.', '.oyoodddoooo', '.oooddoddooo', '.ooodoooddoo', '.oooddddoooo', '.ooooooodooo', '..oooodddoo.', '...oooooooo.', '....ooooo...'],
    style: ['............', '...ss.ss....', '..sSSsSSs...', '..sSSsSSss..', '.ssssssssss.', '.sSSSSSSSss.', '.ssssssssss.', '..sssssssss.', '...ssssss...', '....cccc....', '...cccccc...', '...cc..cc...'],
    weapon: ['..........ww', '.........wlw', '........wlw.', '.......wlw..', '......wlw...', '.....wlw....', '..g.wlw.....', '...gww......', '...bgg......', '..bb..g.....', '.bb.........', 'bb..........'],
    ult: ['.....y......', '.....Y......', '....yYy.....', '....YWY.....', 'yyyYYWYYyyy.', '.yYYWWWYYy..', '..yYYWYYy...', '...yYYYy....', '..yYy.yYy...', '..yy...yy...', '.y.......y..', '............']
  };
  var ICOL = { g: '#4CC06A', G: '#2A7A40', o: '#FF8A2C', y: '#FFD0A0', d: '#B0401C', s: '#FFD0A0', S: '#C98A5C', c: '#5FD4FF', w: '#C8F4FF', l: '#FFFFFF', b: '#7A4E2C', Y: '#FFD23C', W: '#FFF4D8' };
  var WBURN = { w: '#FFB03C', l: '#FFF0A0' };
  function iconMap(c, map, x, y, over) { for (var r = 0; r < map.length; r++) for (var q = 0; q < map[r].length; q++) { var ch = map[r][q]; if (ch === '.') continue; c.fillStyle = (over && over[ch]) || ICOL[ch] || '#fff'; c.fillRect(x + q, y + r, 1, 1); } }
  var ICX = [84, 108, 132, 156], ICY = 106, IS = 20;
  function drawIcons(c) {
    var wf = S.phase === 'floor' ? windowFoe(S.G) : null;
    KN.order.forEach(function (n, i) {
      var x = ICX[i], y = ICY, rdy = S.phase === 'floor' && ready(n), cd = KN.sk[n].cd, left = Math.max(0, (S.cdEnd[n] || 0) - S.G), prog = S.phase === 'floor' ? 1 - clamp(left / cd, 0, 1) : 1;
      var pa = S.T - (S.pop[n] || -9999), pr = S.T - (S.press[n] || -9999), da = S.T - (S.deny[n] || -9999), call = rdy && wf;
      var pop = pr < 110 ? 2 : pa < 160 ? -2 : call ? -1 - (Math.floor(S.T / 90) & 1) : 0;
      if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;
      c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + pop, IS + 2, IS + 2);
      c.fillStyle = call ? '#5A3A10' : rdy ? '#2A3A78' : '#151C3A'; c.fillRect(x, y + pop, IS, IS);
      if (n === 'fruit' && S.boon.split) { iconMap(c, ICONS.fruit, x + 1, y + 5 + pop); iconMap(c, ICONS.fruit, x + 7, y + 2 + pop); if (S.boon.split > 1) iconMap(c, ICONS.fruit, x + 4, y + 7 + pop); }
      else iconMap(c, ICONS[n], x + 4, y + 4 + pop, n === 'weapon' && S.boon.burn ? WBURN : null);
      if (n === 'weapon' && S.boon.burn) { var fc = S.boon.burn > 1 ? [COL.cyan, COL.cyanL] : [COL.red, COL.fire]; for (var k = 0; k < 8; k++) { var hh = 1 + ((k * 3 + Math.floor(S.T / 90)) % 4); c.fillStyle = fc[k & 1]; c.fillRect(x + 6 + k, y + IS - 2 - hh + pop, 1, hh); } }
      if (!rdy) { c.fillStyle = 'rgba(8,6,18,0.7)'; for (var yy = 0; yy < IS; yy++) for (var xx = 0; xx < IS; xx++) { var an = Math.atan2(xx - IS / 2 + 0.5, -(yy - IS / 2 + 0.5)); an = (an + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2); if (an > prog) c.fillRect(x + xx, y + yy + pop, 1, 1); } }
      var bc = call ? ((Math.floor(S.T / 80) & 1) ? COL.goldL : COL.gold) : rdy ? COL.gold : '#3A4680'; if (pa < 120 || pr < 110) bc = COL.pale;
      c.fillStyle = bc; c.fillRect(x, y + pop, IS, 1); c.fillRect(x, y + IS - 1 + pop, IS, 1); c.fillRect(x, y + pop, 1, IS); c.fillRect(x + IS - 1, y + pop, 1, IS);
      if (call) { c.fillStyle = COL.gold; c.fillRect(x - 2, y - 2 + pop, IS + 4, 1); c.fillRect(x - 2, y + IS + 1 + pop, IS + 4, 1); c.fillRect(x - 2, y - 2 + pop, 1, IS + 4); c.fillRect(x + IS + 1, y - 2 + pop, 1, IS + 4); }
      if (pa < 260) { c.fillStyle = COL.pale; ring(c, x + IS / 2, y + IS / 2 + pop, 11 + pa / 20, 1, 1, pa > 160 ? 0.5 : 1); }
      if (rdy && S.phase === 'floor' && S.G - S.cdEnd[n] > KN.autoAfter - 900) { var u = clamp((S.G - S.cdEnd[n] - (KN.autoAfter - 900)) / 900, 0, 1); c.fillStyle = '#8A93B0'; c.fillRect(x + 2, y + IS + 2, R((IS - 4) * u), 1); }   // the auto fallback is coming
    });
    if (S.boon.chain) { var cx = ICX[0] - 14, cy = ICY + 4; c.fillStyle = COL.ink; c.fillRect(cx - 1, cy - 1, 12, 12); c.fillStyle = '#151C3A'; c.fillRect(cx, cy, 10, 10); c.fillStyle = COL.cyanL; pline(c, cx + 2, cy + 8, cx + 5, cy + 4, 1); pline(c, cx + 5, cy + 4, cx + 4, cy + 6, 1); pline(c, cx + 4, cy + 6, cx + 8, cy + 2, 1); if (S.boon.chain > 1) { c.fillStyle = COL.cyan; c.fillRect(cx + 1, cy + 1, 2, 2); } }
  }
  function drawSack(c, x, y, n, best, bump, scale) {   // a lumpy cloth sack, tied at the neck; it grows with what is inside; the rarest colour peeks out of the top
    var s = scale || 1, w = R((12 + Math.min(18, Math.floor(Math.sqrt(n) * 2.4))) * s), ba = S.T - bump, sq = ba < 120 ? s : 0, rx = w / 2 + sq, ry = R(w * 0.4) - sq, cy = y - ry, yy, ww;
    x = R(x); y = R(y);
    function row(yy, r0, col) { var q = yy / (r0 + 0.01); if (q < -1 || q > 1) return; var k = Math.sqrt(1 - q * q) * (yy > 0 ? 1.04 : 0.92); ww = R(rx * k + (yy > ry * 0.5 ? 1 : 0)); c.fillStyle = col; c.fillRect(x - ww, R(cy + yy), 2 * ww + 1, 1); }
    for (yy = -ry - 1; yy <= ry + 1; yy++) { var keep = rx; rx += 1; row(yy, ry + 1, COL.ink); rx = keep; }
    for (yy = -ry; yy <= ry; yy++) { row(yy, ry, '#8A5A34'); c.fillStyle = '#5A3A22'; c.fillRect(x + ww - R(ww * 0.4), R(cy + yy), R(ww * 0.4) + 1, 1); if (yy < -ry * 0.2 && yy > -ry * 0.8) { c.fillStyle = '#B07A48'; c.fillRect(x - ww + 2 * s, R(cy + yy), 2 * s, 1); } }
    c.fillStyle = '#5A3A22'; for (var k2 = 0; k2 < 3; k2++) c.fillRect(x - R(w * 0.2) + k2 * 3 * s, R(cy + ry * 0.35), s, s);   // a stitched patch
    var nw = Math.max(3, R(w * 0.2)), top = R(cy - ry - 3 * s);
    c.fillStyle = COL.ink; c.fillRect(x - nw - 1, top - 4 * s, 2 * nw + 2, 7 * s + 1); c.fillRect(x - nw - 3 * s, top - 5 * s, 2 * nw + 6 * s, 3 * s);
    c.fillStyle = '#8A5A34'; c.fillRect(x - nw, top - 3 * s, 2 * nw, 6 * s); c.fillRect(x - nw - 2 * s, top - 4 * s, 2 * nw + 4 * s, 2 * s);
    c.fillStyle = COL.dust; c.fillRect(x - nw - s, top + s, 2 * nw + 2 * s, s); c.fillRect(x + nw, top + 2 * s, s, 2 * s);   // the rope
    if (best >= 0) { c.fillStyle = RC[best]; c.fillRect(x - nw + s, top - 4 * s, 2 * nw - 2 * s, s); if (best >= 3 && (Math.floor(S.T / 150) & 1)) { c.fillStyle = RA[best][0]; c.fillRect(x - s, top - 6 * s, 2 * s, s); c.fillRect(x - 3 * s, top - 7 * s, s, s); c.fillRect(x + 2 * s, top - 7 * s, s, s); } }
    return { w: w, h: y - top + 5 * s, top: top - 5 * s };
  }
  function drawDepth(c) {
    var x = 246, y0 = 12, y1 = 100, i;
    for (var y = y0; y <= y1; y++) { var k = Math.floor((y - y0) / ((y1 - y0) / 3)); c.fillStyle = ['#2A9AC0', '#163066', '#120E24', '#120E24'][Math.min(3, k)]; c.fillRect(x - 2, y, 5, 1); }
    c.fillStyle = COL.ink; c.fillRect(x - 3, y0 - 1, 1, y1 - y0 + 2); c.fillRect(x + 3, y0 - 1, 1, y1 - y0 + 2);
    for (i = 0; i < 3; i++) { var yy = y0 + R((i + 1) * (y1 - y0) / 3); c.fillStyle = COL.ink; c.fillRect(x - 4, yy, 9, 1); }
    c.fillStyle = COL.red; disc(c, x, y1 + 6, 4, 1); c.fillStyle = COL.ink; c.fillRect(x - 2, y1 + 5, 1, 2); c.fillRect(x + 1, y1 + 5, 1, 2); c.fillRect(x - 1, y1 + 8, 3, 1);
    var prog = 0; if (S.phase === 'floor') prog = (S.floor - 1 + (S.floor === 3 && S.boss ? 0.92 : clamp((S.G - S.floorG0) / pace().floor, 0, 0.95))) / 3; else if (S.phase === 'clear' || S.phase === 'boon') prog = S.floor / 3; else if (S.phase === 'dive') prog = (S.floor + clamp((S.T - S.phT) / KN.dive, 0, 1) * 0.05) / 3; else if (S.phase === 'won') prog = 1;
    var my = R(lerp(y0, y1 + 4, prog));
    c.fillStyle = COL.ink; c.fillRect(x - 5, my - 3, 11, 7); c.fillStyle = COL.gold; c.fillRect(x - 4, my - 2, 9, 5); c.fillStyle = COL.pale; c.fillRect(x - 3, my - 1, 2, 1);
  }
  function drawDock(c) { c.fillStyle = '#0C0A16'; c.fillRect(0, DOCK, W, H - DOCK); c.fillStyle = '#2A2440'; c.fillRect(0, DOCK, W, 1); for (var i = 0; i < 7; i++) { c.fillStyle = '#1A1630'; c.fillRect(56 + i * 22, DOCK + 3, 14, 9); } }
  function drawNum(c, n, g) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return;
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 300 ? 0.00012 * (a - 300) * (a - 300) : 0), x = n.x + a * 0.01;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    if (n.plate) { var w = n.v.length * 4 * s, cx = R(x), cy = R(y - s * 2.5 + s * 2.5); c.fillStyle = COL.ink; burst(c, cx, cy, w * 0.75 + 7, 1); c.fillStyle = COL.redD; burst(c, cx, cy, w * 0.75 + 5, 0); c.fillStyle = COL.red; burst(c, cx, cy, w * 0.75 + 2, 0); }
    digits(c, n.v, x, Math.max(6, y - s * 2.5), s, n.col, n.shade, true);
  }
  function burst(c, x, y, r, out) { for (var i = 0; i < 360; i += 3) { var a = i * Math.PI / 180, rr = r * (i % 30 < 15 ? 1 : 0.7) + out; pline(c, x, y, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.62, 1); } }

  /* ============================================================ render */
  function textOn(s, x, y, size, col, align) {
    D.font = size + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle';
    var o = Math.max(3, R(size / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o]].forEach(function (d) { D.fillText(s, x + d[0], y + d[1]); });
    D.fillStyle = col; D.fillText(s, x, y); S.texts.push(s);
  }
  function heroPose(g) {
    if (S.phase === 'floor') return S.act ? S.act.pose(g) : idleP(g);
    if (S.phase === 'intro') return null;
    if (S.phase === 'clear') { if (S.c === 2) { var u3 = clamp((S.T - S.phT) / 700, 0, 1); return { anim: u3 < 1 ? 'fall' : 'land', tick: u3 < 1 ? Math.floor(S.T / 90) : 2, x: R(lerp(S.hx, 70, eo(u3))), y: R(lerp(S.hy, 100, eo(u3))) }; } return { anim: 'victory', tick: Math.min(10, Math.floor((S.T - S.phT) / 70)), x: S.hx, y: S.hy }; }
    if (S.phase === 'boon') return pickerHero(g);
    if (S.phase === 'dive') return C().diveHero(clamp((S.T - S.phT) / KN.dive, 0, 1));
    if (S.phase === 'won') return { anim: 'victory', tick: Math.min(10, Math.floor((S.T - S.phT) / 70)), x: S.hx, y: S.hy };
    return null;
  }
  function render() {
    var g = S.G, t = S.T, i;
    S.texts = []; S.plates = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy' || s.dir === 'y') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    var inv = null; S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) inv = fl; });
    var black = inv && inv.kind === 'invert';
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (S.phase === 'intro' || S.phase === 'end') { renderDeck(g, t, ox, oy); finish(t, black, inv); return; }
    if (black) { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); }
    else {
      X.setTransform(1, 0, 0, 1, ox, oy);
      C().draw(X, g);
      var dm = S.act && S.act.dim ? S.act.dim(g) : 0; if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(-8, -8, W + 16, H + 16); }
      if (C().cue) C().cue(X, g);
    }
    X.setTransform(1, 0, 0, 1, ox, oy);
    // world objects sorted by feet (depth)
    var list = [];
    S.foes.forEach(function (f) { if (f.dead !== null && f.death && f.death.kind !== 'launch') return; if (f.dead !== null && g - f.dead > 900) return; var p = f.posAt(g); list.push({ y: p.y, f: f, p: p }); });
    var hp = heroPose(g); if (hp) list.push({ y: hp.y + 0.5, hero: hp });
    list.sort(function (a, b) { return a.y - b.y; });
    if (!black) drawPicker(X, 'world');
    if (!black) drawPicker(X, 'back');
    if (!black) drawWindowCue(X, g);
    list.forEach(function (o) { if (o.hero) drawHero(o.hero, g, black); else drawFoe(o.f, o.p, g, t, black); });
    if (!black) drawPicker(X, 'front');
    S.fx.forEach(function (f) { if (black && f.type !== 'line' && f.type !== 'star' && f.type !== 'beam' && f.type !== 'bolt') return; if (black) { var k1 = f.col, k2 = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g); f.col = k1; f.deep = k2; } else drawFx(X, f, g); });
    if (!black && inv && inv.kind === 'screen') { X.fillStyle = inv.col; for (var y2 = 0; y2 < H; y2++) for (var x2 = (y2 & 1); x2 < W; x2 += 2) X.fillRect(x2 - ox, y2 - oy, 1, 1); }
    S.drops.forEach(function (d) { if (d.flyT !== null) return; var p = dropPos(d, g); if (!p) return; itemDraw(X, d.it, p.x, p.y, d.r >= 3 ? 2 : 1); if (d.r >= 2 && (Math.floor(t / 120) & 1)) { X.fillStyle = RA[d.r][0]; X.fillRect(R(p.x) + 2, R(p.y) - 4, 1, 1); } });
    S.nums.forEach(function (n) { drawNum(X, n, g); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (S.boss && S.phase === 'floor') drawBossBar(X);
    drawPicker(X, 'top');
    finish(t, black, inv);
  }
  function finish(t, black, inv) {
    L.drawImage(wc, 0, 0);
    if (S.phase !== 'intro' && S.phase !== 'end') {
      // drops flying to the sack (no shake), the sack, icons, depth
      S.drops.forEach(function (d) { if (d.flyT === null) return; var u = clamp((t - d.flyT) / 420, 0, 1), e = ei(u), x = lerp(d.fx0, SACK.x, e), y = lerp(d.fy0, SACK.y - 10, e) - Math.sin(Math.PI * u) * 24; itemDraw(L, d.it, x, y, d.r >= 3 ? 2 : 1); });
      var sk = drawSack(L, SACK.x, SACK.y, S.sack.n, S.sack.best, S.sack.bump);
      digits(L, String(S.sack.n), SACK.x + sk.w / 2 + 4, SACK.y - 8, 1, COL.pale, COL.gold, false);
      drawIcons(L); drawDepth(L);
      var cut = S.freeze && S.freeze.kind === 'cutin' ? S.freeze.d - S.freeze.left : null; if (cut !== null) cutin(cut);
    }
    drawDock(L);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W * K, H * K);
    S.plates.forEach(function (p) { plate(p.w, p.x * K, p.y * K, p.col); });
    if (S.banner && t - S.banner.T0 < 1300 && S.phase === 'floor') floorBanner(t - S.banner.T0, S.banner.n);
    if (S.phase === 'end') endWords();
  }
  function plate(w, x, y, col) { D.font = "30px 'Jersey 25', monospace"; var tw = D.measureText(w).width + 20; D.fillStyle = COL.ink; D.fillRect(R(x - tw / 2) - 5, R(y - 20), R(tw) + 10, 40); D.fillStyle = '#241C3C'; D.fillRect(R(x - tw / 2), R(y - 15), R(tw), 30); textOn(w, x, y + 1, 30, col); }
  function floorBanner(a, n) {   // the depth number slams in (a digit, no word), the deeper the darker its plate
    var s = a < 120 ? 14 : a < 200 ? 11 : 10, y = a < 120 ? lerp(-60, 46, eo(a / 120)) : 46; if (a > 1000) y = lerp(46, -60, ei((a - 1000) / 300));
    var c = L; L.clearRect(0, 0, W, H);
    var w = 4 * s * 1 - s, x0 = 128 - w / 2 - 8, y0 = R(y) - 6;
    c.fillStyle = COL.ink; c.fillRect(R(x0) - 2, y0 - 2, w + 20, 5 * s + 16); c.fillStyle = ['#145F88', '#0F2452', '#2A0A18'][n - 1]; c.fillRect(R(x0), y0, w + 16, 5 * s + 12);
    if (n === 3) { c.fillStyle = COL.red; c.fillRect(R(x0), y0, w + 16, 2); }
    digits(c, String(n), 128, y0 + 6, s, COL.pale, ['#8FE6FF', '#5FD4FF', '#FF3D78'][n - 1], true);
    D.drawImage(lo, 0, 0, W * K, H * K); L.clearRect(0, 0, W, H);
  }
  function drawWindowCue(c, g) {
    if (S.phase !== 'floor') return;
    var f = S.boss ? S.boss : (S.c === 0 ? C1.target(g) : null); if (!f || !f.ready(g)) return;
    var p = pulse(f, g); if (!p) return; var hp = f.hitPt(g);
    if (p.a < KN.pulse.close) { c.fillStyle = p.a > KN.pulse.close - 250 ? COL.gold : COL.goldD; ring(c, hp.x, hp.y, p.r * (f.big ? 1.6 : 1), 1, 1, p.a < 300 ? 0.5 : 1); }
    if (p.open) { var r = 9 * (f.big ? 1.6 : 1) + ((Math.floor(S.T / 60) & 1)); c.fillStyle = COL.goldL; ring(c, hp.x, hp.y, r, 2, 1, 1); c.fillStyle = COL.gold; ring(c, hp.x, hp.y, r + 2, 1, 1, 0.5); }
  }
  function drawBossBar(c) { var f = S.boss, x = 68, y = 6, w = 120, hp = clamp(f.hp / f.max, 0, 1), a = S.T - (f.bossHitT || -9999); c.fillStyle = COL.ink; c.fillRect(x - 12, y - 2, w + 14, 9); c.fillStyle = '#3A0A10'; c.fillRect(x, y, w, 5); c.fillStyle = a < 80 ? COL.pale : COL.red; c.fillRect(x, y, R(w * hp), 5); c.fillStyle = '#FF7A60'; c.fillRect(x, y, R(w * hp), 1); c.fillStyle = COL.red; disc(c, x - 6, y + 2, 4, 1); c.fillStyle = COL.ink; c.fillRect(x - 8, y + 1, 1, 2); c.fillRect(x - 5, y + 1, 1, 2); }
  function drawHero(p, g, black) {
    if (p.ghosts && !black && S.act) for (var i = 1; i <= 2; i++) { var q = S.act.pose(g - i * 30); if (!q || Math.abs(q.x - p.x) < 8) continue; fig(X, hero, { anim: q.anim, tick: q.tick, x: q.x, y: q.y, flip: q.flip, sx: q.sx, sy: q.sy, mode: 'ghost:#5FD4FF:' + (i === 1 ? 0.5 : 0.25) }); }
    var mode = black ? 'fill:' + COL.ink : p.ghost ? 'ghost:#5FD4FF:' + p.ghost : '';
    fig(X, hero, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, sx: p.sx, sy: p.sy, rot: p.rot, outline: black ? null : p.outline, mode: mode });
    if (p.smear && !black) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1; for (var k = 0; k < 5; k++) { var ly = p.y - 8 - k * 10 - (k & 1) * 3, l = 10 + ((k * 7) % 11); X.fillRect(R(p.x + f * (16 + (k % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  }
  function drawFoe(f, p, g, t, black) {
    if (g < f.born) return;
    var anim = 'idle', tick = ((Math.floor(g / 100 + f.n * 3) % 8) + 8) % 8, mode = '', x = p.x, last = null, out = null, sx = 1, sy = 1;
    if (g < (f.arriveG || 0)) { anim = S.c === 2 && !f.big ? 'jump' : 'walkin'; tick = Math.floor(g / 60) & 3; }
    if (S.c >= 1 && !f.big && !f.leaving) { anim = g < f.arriveG ? 'jump' : 'idle'; }
    if (f.leaving) { anim = 'walkin'; tick = Math.floor(g / 50) & 3; }
    for (var i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) last = f.hits[i];
    if (last) { var ha = g - last.g; if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; if (!f.big) { sx = 1 - 0.14 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); } } if (t - last.T < last.white) mode = f.big ? '' : 'tint:#FFFFFF:0.55'; if (f.big && t - last.T < 50) out = COL.white; if (S.freeze && S.freeze.s === last.g) x += (Math.floor((S.freeze.d - S.freeze.left) / 33) & 1) ? 1 : -1; }
    if (f.dead !== null && g >= f.dead) { anim = 'hurt_air'; tick = 1; if (t - (last ? last.T : 0) < 45) mode = 'fill:#FFFFFF'; }
    if (g - f.burnT < 260 && !mode) mode = 'tint:#FF8A2C:0.35';
    if (f.big && !out) out = (Math.floor(t / 160) & 1) ? COL.red : COL.redD;
    if (S.c === 1 && !f.big && p.depth < -0.2 && !mode) mode = 'tint:#06040E:0.35';
    if (black) { mode = 'fill:' + COL.ink; out = null; }
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: p.flip, sx: sx, sy: sy, rot: p.rot, mode: mode, outline: out });
    if (f.big && f.dead === null && f.born + 200 > g - 1400 && !black) { }
  }
  function cutin(age) {
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 430 ? lerp(0, W, ei((age - 430) / 90)) : 0, y0 = 34, h = 46; ix = R(ix);
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6); L.fillStyle = '#0E3E66'; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#2A6FB0'; for (var i = 0; i < 9; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var bx = ix + 100 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0);
    L.save(); L.beginPath(); L.rect(bx - 2, y0 + 2, 60, h - 4); L.clip(); P.draw(L, hero, bx - 12, y0 - 6, { size: 'bust', k: 2 }); L.restore();
  }

  /* deck scenes: intro (jump into the whirlpool) and end (burst out, the tally) */
  function renderDeck(g, t, ox, oy) {
    X.setTransform(1, 0, 0, 1, ox, oy);
    if (S.phase === 'intro') {
      var a = t - S.phT, J0 = 700, J1 = 1400, IN = 1900;
      var hp; if (a < J0 - 250) hp = { anim: 'idle', tick: Math.floor(t / 100) % 8, x: 64, y: 112 }; else if (a < J0) hp = { anim: 'crouch', tick: 2, x: 64, y: 112 }; else if (a < J1) { var u = (a - J0) / (J1 - J0); hp = { anim: u < 0.5 ? 'jump' : 'fall', tick: 1, x: lerp(64, 192, u), y: R(lerp(112, 86, u) - Math.sin(Math.PI * u) * 50) }; } else hp = null;
      var behind = hp && a > J0 + (J1 - J0) * 0.6 ? hp : null;
      deckScene(X, t, { spin: a > J1 ? 1 + (a - J1) / 60 : 1, behind: function (c) { if (behind) fig(c, hero, behind); if (a > J1 && a < J1 + 500) { c.fillStyle = COL.cyanL; ring(c, 192, 86, (a - J1) / 10, 1, 0.3, a - J1 > 300 ? 0.5 : 1); S.fx.length; } } });
      if (hp && !behind) fig(X, hero, hp);
      if (a > J1 && a < J1 + 400) { var rs = rng(5); X.fillStyle = COL.cyanL; for (var i = 0; i < 16; i++) { var an = -Math.PI * rs(), sp = 40 + rs() * 60, s = (a - J1) / 1000; dpx(X, 192 + Math.cos(an) * sp * s, 84 + Math.sin(an) * sp * s + 200 * s * s, 1, 2); } }
      if (a > IN) {   // sucked in: the whole screen becomes the whirlpool, then the concept's first floor arrives
        var q = clamp((a - IN) / (KN.intro - IN), 0, 1);
        if (q < 0.55) swirl(X, { cx: 192, cy: 86, sq: lerp(0.22, 1, q / 0.55), rx: 260, eyeR: 2, pal: ['#071230', '#0B1A40', '#145F88', '#1C76A0'], foam: '#C8F4FF', eye: '#000000', t: t * 0.004, arms: 3, twist: 2.6, y0: 0, y1: H, clipR: ei(q / 0.55) * 300 });
        else { var u2 = (q - 0.55) / 0.45; C().bg ? (S.c === 1 ? C2.bg(X, 0, g) : C().bg(X, 0, g)) : 0; swirl(X, { cx: 128, cy: 72, sq: 1, rx: 260, eyeR: 0, pal: ['#071230', '#0B1A40', '#145F88', '#1C76A0'], foam: '#C8F4FF', eye: '#000000', t: t * 0.004, arms: 3, twist: 2.6, y0: 0, y1: H }); arriveOver(u2, g); }
      }
    } else endScene(g, t);
    X.setTransform(1, 0, 0, 1, 0, 0);
  }
  function arriveOver(u, g) {   // the floor opens from the centre as the swirl clears
    X.save(); X.beginPath(); X.ellipse(128, 72, eo(u) * 200, eo(u) * 130, 0, 0, Math.PI * 2); X.clip();
    if (S.c === 1) C2.bg(X, 0, g); else C().bg(X, 0, g);
    var hp = C().arrive(u); if (hp) fig(X, hero, hp);
    X.restore();
  }
  function endScene(g, t) {
    var a = t - S.endT, pl = endPlan(), i;
    if (a < END_T.out) {   // the floor spirals away
      if (S.c === 1) C2.bg(X, 2, g); else C().bg(X, 2, g);
      swirl(X, { cx: 128, cy: 72, sq: 1, rx: 260, eyeR: 0, pal: ['#030208', '#0B1A40', '#145F88', '#1C76A0'], foam: '#C8F4FF', eye: '#000000', t: t * 0.005, arms: 3, twist: 2.6, y0: 0, y1: H, clipR: ei(a / END_T.out) * 300 });
      return;
    }
    var hp, bt = a - END_T.out;
    if (bt < 600) { var u = bt / 600; hp = { anim: u < 0.5 ? 'jump' : 'fall', tick: 1, x: lerp(192, 70, u), y: R(lerp(86, 112, u) - Math.sin(Math.PI * u) * 60) }; }
    else hp = { anim: bt < 800 ? 'land' : (a > pl.doneT ? 'victory' : 'idle'), tick: bt < 800 ? 1 : (a > pl.doneT ? Math.min(10, Math.floor((a - pl.doneT) / 70)) : Math.floor(t / 100) % 8), x: 70, y: 112 };
    deckScene(X, t, { spin: bt < 300 ? 4 : 1 });
    if (bt < 300) { X.fillStyle = COL.cyanL; for (i = 0; i < 18; i++) dpx(X, 192 + Math.cos(i) * bt / 6, 84 - Math.abs(Math.sin(i * 1.7)) * bt / 4, 1, 2); }
    fig(X, hero, hp);
    // the sack
    var sx = 150, sy = 120, burst2 = a >= END_T.burst;
    if (a >= END_T.sackIn && !burst2) { var q = clamp((a - END_T.sackIn) / 300, 0, 1); sx = lerp(192, 150, q); sy = R(lerp(80, 120, q) - Math.sin(Math.PI * q) * 40); var wob = a > END_T.wobble ? R(Math.sin(a / 30) * Math.min(3, (a - END_T.wobble) / 180)) : 0; X.save(); X.translate(wob, 0); drawSack(X, sx, sy, S.sack.n, -1, a < END_T.sackIn + 420 && a > END_T.sackIn + 300 ? t : -9999, 2); X.restore(); }
    if (burst2) {
      var ba = a - END_T.burst; if (ba < 700) { var rf = rng(31); for (i = 0; i < 26; i++) { var r6 = Math.floor(rf() * 2), vx6 = (rf() - 0.5) * 220, vy6 = -180 - rf() * 160, s6 = ba / 1000; itemDraw(X, ITEMS[r6], sx + vx6 * s6, sy - 16 + vy6 * s6 + 0.5 * 700 * s6 * s6, r6 >= 3 ? 2 : 1); } }
      if (ba < 500) { X.fillStyle = COL.dust; for (i = 0; i < 24; i++) { var an = i / 24 * Math.PI * 2; dpx(X, sx + Math.cos(an) * ba / 8, sy - 14 + Math.sin(an) * ba / 12, 1 - ba / 500, 2); } X.fillStyle = '#8A5A34'; for (i = 0; i < 6; i++) X.fillRect(R(sx + (i - 3) * 6 + (i - 3) * ba / 30), R(sy - 10 + ba * ba / 4000), 4, 2); }
    }
    // tally plates
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (burst2) tally(a, pl);
  }
  function slotX(k, n) { return 128 + (k - (n - 1) / 2) * 34; }
  function tally(a, pl) {
    var n = pl.groups.length, dimA = pl.rare >= 3 ? clamp((a - pl.rareT) / 200, 0, 1) * (a < pl.landT ? 1 : clamp(1 - (a - pl.landT) / 300, 0, 1)) : 0;
    X.fillStyle = 'rgba(6,4,14,' + (0.35 + 0.4 * dimA).toFixed(2) + ')'; X.fillRect(0, 0, W, DOCK);
    pl.groups.forEach(function (gp, k) {
      var x = slotX(k, n), y = 50, it = ITEMS[gp.r], t0 = gp.t; if (a < t0) { if (!gp.last) return; }
      if (gp.last && a < pl.landT) return;
      var q = clamp((a - t0) / 260, 0, 1), sl = R((1 - eob(q)) * -20);
      X.fillStyle = COL.ink; X.fillRect(x - 15, y - 17 + sl, 30, 40); X.fillStyle = '#1A1430'; X.fillRect(x - 14, y - 16 + sl, 28, 38); X.fillStyle = RC[gp.r]; X.fillRect(x - 14, y - 16 + sl, 28, 2); X.fillRect(x - 14, y + 20 + sl, 28, 2);
      itemDraw(X, it, x, y - 3 + sl, 3);
      digits(X, 'x' + S.sack.by[gp.r], x, y + 12 + sl, 1, COL.pale, RC[gp.r], true);
      // the items fly in from the sack
      if (a - t0 < 400) { var u = clamp((a - t0) / 400, 0, 1); for (var j = 0; j < Math.min(5, S.sack.by[gp.r]); j++) { var e = eo(clamp(u * 1.4 - j * 0.1, 0, 1)); itemDraw(X, it, lerp(150, x, e), lerp(104, y, e) - Math.sin(Math.PI * e) * 30, 1); } }
    });
    // the rarest: its colour first (climbing honestly to the true tier and stopping there), held only for epic and above, then the item
    if (a >= pl.rareT && a < pl.landT) {
      var r = pl.rare, ca = a - pl.rareT, colR = r, BX = R(slotX(n - 1, n));
      if (r >= 3 && ca < pl.climb) colR = Math.min(r, 2 + Math.floor(ca / 260));
      var bw = r >= 3 ? 10 + (colR - 2) * 4 : 6;
      if (r >= 3) { X.fillStyle = RA[colR][2]; for (var yb = 0; yb < DOCK; yb++) X.fillRect(BX - bw / 2 - 2, yb, bw + 4, 1); X.fillStyle = RA[colR][1]; X.fillRect(BX - bw / 2, 0, bw, DOCK); X.fillStyle = RA[colR][0]; X.fillRect(BX - 1, 0, 3, DOCK); if (r >= 4) { X.fillStyle = RA[colR][1]; for (var k = 0; k < 12; k++) { var an = k / 12 * Math.PI * 2 + a / 900; pline(X, BX + Math.cos(an) * 20, 50 + Math.sin(an) * 20, BX + Math.cos(an) * 160, 50 + Math.sin(an) * 160, 1, 0.5); } } }
      if (a >= pl.revealT) { var ra = a - pl.revealT, sc = ra < 80 ? 6 : ra < 160 ? 5 : 4, mv = clamp((ra - 500) / 400, 0, 1), xi = BX, yi = lerp(70, 47, ei(mv)); if (ra < 120) { X.fillStyle = COL.white; disc(X, BX, 70, 30 - ra / 6, 1); } X.fillStyle = RA[r][1]; for (var k2 = 0; k2 < 8; k2++) { var an2 = k2 / 8 * Math.PI * 2; pline(X, xi + Math.cos(an2) * 18, yi + Math.sin(an2) * 18, xi + Math.cos(an2) * (26 + (ra % 300) / 20), yi + Math.sin(an2) * (26 + (ra % 300) / 20), 2, mv > 0.5 ? 0.5 : 1); } itemDraw(X, ITEMS[r], xi, yi, R(lerp(sc, 3, mv))); }
    }
    // the total: every drop kept (equals every drop dropped)
    if (a > pl.doneT - 200) { drawSack(X, 112, 100, S.sack.n, S.sack.best, -9999, 1); digits(X, String(S.sack.n), 132, 88, 2, COL.pale, COL.gold, false); }
  }
  function endWords() { }

  /* ============================================================ loop, input, API */
  function step(d) {
    var rem = d, guard = 0;
    while (rem > 0 && guard++ < 50) {
      if (S.freeze) { var use = Math.min(rem, S.freeze.left); S.freeze.left -= use; rem -= use; if (S.freeze.left <= 0) S.freeze = null; continue; }
      while (S.stops.length && S.stops[0].s < S.G) S.stops.shift();
      var st = null; if (S.stops.length && S.stops[0].s <= S.G + rem) st = S.stops.shift();
      if (st) { rem -= st.s - S.G; S.G = st.s; runEvents(); S.freeze = { s: st.s, left: st.d, d: st.d, kind: st.kind }; continue; }
      S.G += rem; rem = 0;
    }
    runEvents(); logic();
  }
  function runEvents() { var n = 0; while (S.events.length && S.events[0].g <= S.G && n++ < 300) { var e = S.events.shift(); e.fn(); } }
  function tick(dt) { S.T += dt; if (S.c === 2 && S.phase === 'floor' && !S.boss) S.fallY = (S.fallY || 0) + dt * 0.11 * (S.freeze ? 0.2 : 1); else if (S.c === 2 && (S.phase === 'clear' || S.phase === 'boon')) S.fallY = (S.fallY || 0) + dt * 0.11 * Math.max(0, 1 - (S.T - S.phT) / 700); else if (S.c === 2 && S.phase === 'dive') S.fallY = (S.fallY || 0) + dt * 0.16; step(dt); }
  var film = null;
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now; S.fps.push(dt); if (S.fps.length > 600) S.fps.shift();
    if (!S.paused) { var sp = S.speed, d2 = dt * sp; while (d2 > 0) { var st = Math.min(25, d2); tick(st); d2 -= st; } }
    render(); if (film) filmFrame();
    requestAnimationFrame(frame);
  }
  function filmFrame() { if (S.T < film.next || film.done) return; var k = film.n++, col = k % film.cols, row = Math.floor(k / film.cols); if (row >= film.rows) { film.done = true; return; } film.ctx.drawImage(disp, col * film.cw, row * film.ch + film.top, film.cw, film.ch); film.ctx.fillStyle = '#FFD23C'; film.ctx.font = "22px 'Jersey 25', monospace"; film.ctx.fillText((S.T / 1000).toFixed(0) + 's ' + S.phase + (S.floor ? ' F' + S.floor : ''), col * film.cw + 6, row * film.ch + film.top + 20); film.next += film.every; }
  function toArt(e) { var r = disp.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function iconAt(x, y) { for (var i = 0; i < 4; i++) if (x >= ICX[i] - 2 && x <= ICX[i] + IS + 2 && y >= ICY - 3 && y <= ICY + IS + 3) return i; return -1; }
  function onClick(e) { var a = toArt(e); S.clicks = (S.clicks || 0) + 1; var pi = pickerHit(a.x, a.y); if (pi >= 0) { pick(pi); return; } var ic = iconAt(a.x, a.y); if (ic >= 0) tap(ic); }
  function onMove(e) { var a = toArt(e); S.hover = pickerHit(a.x, a.y); disp.style.cursor = S.hover >= 0 || iconAt(a.x, a.y) >= 0 ? 'pointer' : 'default'; }
  function warm(done) {
    var jobs = [], an = ['idle', 'dash', 'crouch', 'jump', 'fall', 'land', 'palm', 'flurry_a', 'flurry_b', 'flurry_c', 'victory', 'walkin', 'downslash', 'tumble'];
    function add(h, a, fl) { for (var i = 0; i < P.len(h, a); i++) jobs.push([h, a, i, fl]); }
    an.forEach(function (a) { add(hero, a, false); add(hero, a, true); });
    KN.foes.forEach(function (set) { set.forEach(function (id) { ['idle', 'walkin', 'hit', 'jump'].forEach(function (a) { add(foeH(id), a, true); add(foeH(id), a, false); }); }); });
    ['idle', 'walkin', 'hit'].forEach(function (a) { add(foeH(KN.boss), a, true); });
    var i = 0, bar = document.getElementById('load');
    (function stepW() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++]; spr(j[0], j[1], j[2], j[3], ''); } if (bar) bar.style.width = (100 * i / jobs.length) + '%'; if (i < jobs.length) setTimeout(stepW, 0); else done(); })();
  }
  function syncUI() {
    document.querySelectorAll('[data-c]').forEach(function (b) { b.className = +b.getAttribute('data-c') === S.c ? 'on' : ''; });
    document.querySelectorAll('[data-p]').forEach(function (b) { b.className = b.getAttribute('data-p') === S.picker ? 'on' : ''; });
    document.querySelectorAll('[data-s]').forEach(function (b) { b.className = b.getAttribute('data-s') === S.pace ? 'on' : ''; });
  }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    disp = document.getElementById('toy'); D = disp.getContext('2d'); D.imageSmoothingEnabled = false;
    wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    lo = document.createElement('canvas'); lo.width = W; lo.height = H; L = lo.getContext('2d'); L.imageSmoothingEnabled = false;
    swc = document.createElement('canvas'); swc.width = W; swc.height = H; SWX = swc.getContext('2d');
    var q = new URLSearchParams(location.search), c0 = q.get('c') ? (+q.get('c') - 1) : 0;
    fresh({ c: clamp(c0, 0, 2), picker: q.get('pick') || null, pace: q.get('pace') || 'P1', seed: +(q.get('seed') || KN.seed) });
    disp.addEventListener('click', onClick); disp.addEventListener('mousemove', onMove);
    window.addEventListener('keydown', function (e) { var k = '1234'.indexOf(e.key); if (k >= 0) tap(k); });
    document.getElementById('again').addEventListener('click', restart);
    document.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { TOY.concept(+b.getAttribute('data-c')); }); });
    document.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { TOY.variant(b.getAttribute('data-p')); }); });
    document.querySelectorAll('[data-s]').forEach(function (b) { b.addEventListener('click', function () { TOY.pace(b.getAttribute('data-s')); }); });
    syncUI();
    var go = function () { warm(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; TOY.ready = true; S.T = 0; requestAnimationFrame(frame); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
  }
  function advance(ms) { var n = 0; while (ms > 0 && n++ < 100000) { var d = Math.min(16.667, ms); tick(d); ms -= d; } render(); }

  window.TOY = {
    ready: false, knobs: KN, hold: false, mute: false,
    variant: function (n) { if (n !== undefined) { if (typeof n === 'number') n = 'ABC'[n] || 'A'; n = String(n).toUpperCase(); if ('ABC'.indexOf(n) >= 0 && n.length === 1) S.picker = n; syncUI(); } return S.picker; },
    concept: function (n) { if (n !== undefined) { fresh({ c: clamp(+n, 0, 2), picker: CONCEPTS[clamp(+n, 0, 2)].picker, pace: S.pace, speed: S.speed, seed: S.seed }); syncUI(); } return S.c; },
    pace: function (n) { if (n !== undefined) { if (typeof n === 'number') n = 'P' + n; if (KN.pace[n]) S.pace = n; syncUI(); } return S.pace; },
    pick: function (n) { return pick(n); },
    tap: function (slot) { return tap(slot); },
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    pause: function (on) { S.paused = !!on; if (on) render(); return S.paused; },
    restart: function (seed) { var k = { c: S.c, picker: S.picker, pace: S.pace, speed: S.speed, seed: seed || S.seed }; fresh(k); syncUI(); var bt = document.getElementById('again'); if (bt) bt.className = ''; return true; },
    state: function () {
      var wf = windowFoe(S.G); return { concept: S.c + 1, conceptKey: C().key, picker: S.picker, pace: S.pace, phase: S.phase, floor: S.floor, T: R(S.T), G: R(S.G), window: !!wf, ready: KN.order.map(ready), foes: alive().length, boss: S.boss ? { hp: S.boss.hp, max: S.boss.max } : null, boon: Object.assign({}, S.boon), pickIdx: S.pickIdx,
        sack: S.sack.n, by: S.sack.by.slice(), dropped: S.dropped, inFlight: S.drops.length, stats: S.stats, log: S.log.slice(-60), act: S.act && S.act.name, clicks: S.clicks || 0, done: !!(S.endFlags && S.endFlags.done) };
    },
    words: function () { var w = []; S.texts.forEach(function (s) { w = w.concat(s.split(/\s+/).filter(function (x) { return /[A-Za-z]/.test(x); })); }); return w; },
    uiWords: function () { var w = []; document.querySelectorAll('button').forEach(function (b) { if (b.offsetParent !== null && getComputedStyle(b).display !== 'none') w.push(b.textContent.trim()); }); return w; },
    targets: function () { var r = disp.getBoundingClientRect(), k = r.width / W, o = { icons: [], choices: [] }; for (var i = 0; i < 4; i++) o.icons.push([r.left + (ICX[i] + IS / 2) * k, r.top + (ICY + IS / 2) * k]); if (S.phase === 'boon' && S.pickIdx < 0) for (i = 0; i < 3; i++) { var c = choiceCentre(i); o.choices.push([r.left + c.x * k, r.top + c.y * k]); } return o; },
    fps: function () { var a = S.fps.slice(), s = 0; a.forEach(function (v) { s += v; }); var srt = a.slice().sort(function (x, y) { return y - x; }); return { avg: a.length ? +(1000 / (s / a.length)).toFixed(1) : 0, worstMs: srt[0], p95ms: srt[Math.floor(a.length * 0.05)], n: a.length }; },
    errors: function () { return P ? P.errors.slice() : []; },
    film: function (o) { var cv = document.createElement('canvas'); cv.width = o.cols * o.cw; cv.height = o.rows * o.ch + (o.top || 0); var c = cv.getContext('2d'); c.fillStyle = '#05070F'; c.fillRect(0, 0, cv.width, cv.height); if (o.title) { c.fillStyle = '#FFF4D8'; c.font = "30px 'Jersey 25', monospace"; c.fillText(o.title, 10, 30); } c.imageSmoothingEnabled = true; film = { ctx: c, cv: cv, cols: o.cols, rows: o.rows, cw: o.cw, ch: o.ch, top: o.top || 0, every: o.every, next: S.T + (o.first || 0), n: 0, done: false }; return true; },
    filmOut: function () { if (!film) return null; var u = film.cv.toDataURL('image/png'); film = null; return u; },
    snapTo: function (ctx, x, y, w, h, label) { ctx.drawImage(disp, x, y, w, h); if (label) { ctx.fillStyle = '#FFD23C'; ctx.font = "22px 'Jersey 25', monospace"; ctx.fillText(label, x + 6, y + 22); } },
    test: {
      floor: function (n) { S.picked = []; if (n >= 2 && !S.boon.split && !S.boon.burn && !S.boon.chain) { } flushDrops(); startFloor(clamp(n, 1, 3)); return true; },
      boon: function () { S.floor = Math.max(1, S.floor || 1); S.foes = []; S.act = null; setPhase('boon'); S.choice = BOONS.map(function (b, i) { return { i: i, lv: S.boon[b.id] + 1 }; }); S.pickIdx = -1; S.hover = -1; return true; },
      end: function (fill) { if (fill) fill.forEach(function (n, r) { for (var i = 0; i < n; i++) { S.dropped++; S.sack.n++; S.sack.by[r]++; if (r > S.sack.best) S.sack.best = r; } }); flushDrops(); S.endPlan = null; S.endFlags = null; setPhase('end'); S.endT = S.T; return true; },
      bossNow: function () { if (S.floor !== 3) startFloor(3); S.floorG0 = S.G - pace().bossAt; return true; },
      setBoon: function (id, lv) { S.boon[id] = lv; return true; },
      scene: function (fixed) { S.banner = null; S.foes = []; S.events = []; S.stops = []; S.fx = []; S.nums = []; S.act = null; S.spawnOn = false; S.queued = null; KN.order.forEach(function (k) { S.cdEnd[k] = S.G + 1e9; }); var out = []; (fixed || []).forEach(function (x) { var f = spawnFoe(); f.arriveG = S.G; if (S.c === 0) { f.fx = x; f.tx = x; f.mt = S.G - 1000; } out.push(f); }); var h = C().home(); S.hx = h.x; S.hy = h.y; return out.length; },
      fire: function (name, perfect) { var f = C().target(S.G); if (!f) return false; if (name === 'light') { actLight(f); return true; } fire(name, f, true, !!perfect); return true; },
      advance: advance, freeze: function (on) { S.paused = !!on; return true; },
      hold: function (on) { TOY.hold = !!on; return true; },
      state: function () { return S; }
    }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
