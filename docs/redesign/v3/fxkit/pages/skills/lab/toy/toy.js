/* SKILLS TOY (brief 016, toy-maker): the training mat on deck before a big mirror. The hero, a straw dummy, FOUR skill slots that show where each
   skill comes from (fist = style, cutlass = weapon, tide fruit = fruit, the fruit glowing = ultimate), three mastery evolutions per slot and a fifth,
   chained MASTER slot that needs the fruit AND the weapon.
   Every clip is a pure function of (clip, real ms): beats in game ms, hit-stops stretch real time (copied from pages/fight/lab/animlab/lab.js).
   window.TOY = { variant(n, sil), sil(s), play(slot), master(slot), unlockMaster(), state, seek(...), pause(), resume() } */
(function () {
  'use strict';
  /* ------------------------------------------------------------ knobs (all in one place) */
  var W = 424, H = 212, K = 3;              // the world in art pixels; shown at 3 screen px per art px (1272 x 636)
  var RY = 24;                              // how far up the reflection sits in the glass
  var PIP_ANIM = 'one';                     // 'one': only one slot's earned pips move at a time (Roblox: about 10 animated figures); 'all'
  var AUTO_IDLE = 5000;                     // the toy plays itself after this much idle time
  var VOL = 0.25;
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C',
    smoke: '#5A5068', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', navy: '#131C40', navyL: '#3A4680', plate: '#0A1226',
    tideD: '#1A3A8A', tide: '#3F8CFF', foam: '#E8FBFF', myth: '#FF3D78', mythD: '#8A1240', mythL: '#FFB3CC', straw: '#E0C060', strawD: '#A8863A', sack: '#C9A87C', sackD: '#8C6B4A' };
  var SK = [   // the four slots: where each comes from, its colours, its four names (base + three evolutions; names are only ever a shout)
    { id: 'style', src: 'fist', col: '#7CF0A0', edge: '#E6FFEC', deep: '#2F9A5A', names: ['GALE STEP', 'GALE RISE', 'GALE FALL', 'GALE STORM'] },
    { id: 'weapon', src: 'cutlass', col: '#5FD4FF', edge: '#C8F4FF', deep: '#2A6FB0', names: ['SEA CUT', 'CROSS CUT', 'TRIPLE CUT', 'SPLIT CUT'] },
    { id: 'fruit', src: 'fruit', col: '#3F8CFF', edge: '#E8FBFF', deep: '#1A3A8A', names: ['TIDE SHOT', 'TIDE VOLLEY', 'TWIN GEYSER', 'GREAT WAVE'] },
    { id: 'ult', src: 'fruitglow', col: '#FFD23C', edge: '#FFF4D8', deep: '#C98A1C', names: ['TIDE BREAKER!', 'TIDE BREAKER!', 'TIDE BREAKER!', 'TIDE BREAKER!'] }
  ];
  var MASTER_NAME = 'MAELSTROM EDGE!';
  var WATER = [COL.tideD, COL.tide, COL.cyan, COL.foam];
  /* layouts: A = slots in a row under the mirror, B = slots hung on the mirror frame, C = four practice dummies on the mat */
  var LAY = {
    A: { GY: 144, HX: 182, FX: 226, glass: [118, 10, 188, 96], slots: [[12, 148], [94, 148], [176, 148], [258, 148]], master: [342, 148, 70, 62] },
    B: { GY: 176, HX: 182, FX: 226, glass: [104, 16, 216, 112], slots: [[8, 18], [8, 92], [342, 18], [342, 92]], master: [177, 0, 70, 50], hang: true },
    C: { GY: 150, HX: 40, FX: 90, glass: [24, 12, 312, 88], dummies: [92, 164, 236, 308], mdummy: 376, master: [4, 4, 74, 56] }
  };
  var SW = 74, SH = 36, PW = 22, PH = 24;   // slot panel and pip cell sizes (art px)

  /* ------------------------------------------------------------ helpers (from animlab) */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv === undefined || lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(R(x), R(y), R(w), R(h)); }
  function box(c, x, y, w, h, fill, edge) { rect(c, x, y, w, h, COL.ink); rect(c, x + 1, y + 1, w - 2, h - 2, edge); rect(c, x + 2, y + 2, w - 4, h - 4, fill); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }

  var P, hero, SPR = {}, MINI = {};
  var TOY = window.TOY = { errors: [], ready: false };
  window.addEventListener('error', function (e) { TOY.errors.push(String(e.message)); });

  /* ------------------------------------------------------------ sound (existing files, quiet) */
  var SROOT = '../../../../../game/assets/', SND = { hit: 's_hit.wav', crit: 's_crit.wav', star: 's_star.wav', lvl: 's_levelup.wav', roar: 's_roar.wav', rise: 's_rise.mp3', shatter: 's_shatter.wav', open: 's_open.wav', tap: 's_tap.wav' };
  function snd(n) { if (TOY.muted || S.paused || !SND[n]) return; try { var a = new Audio(SROOT + SND[n]); a.volume = VOL; a.play().catch(function () { }); } catch (e) { } }

  /* ------------------------------------------------------------ sprites: PEOPLE.draw into a cached canvas, feet at (100, 130) */
  function spr(h, anim, tick, flip, trail, mode) {
    if (anim !== 'attack' && anim !== 'cast') trail = '';
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    var c = mk(200, 150), g = c.getContext('2d');
    if (!mode) P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined });
    else {
      g.drawImage(spr(h, anim, tick, flip, trail, ''), 0, 0);
      var m = mode.split(':');
      if (m[0] === 'fill' || m[0] === 'ghost') { g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'ghost') { var lv = +m[2], im = g.getImageData(0, 0, 200, 150), d = im.data; for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) if (!dith(lv, x, y)) d[(y * 200 + x) * 4 + 3] = 0; g.putImageData(im, 0, 0); }
    }
    SPR[key] = c; return c;
  }
  /* a figure shrunk by a whole number n (a block keeps its most common colour; a 1 px ink outline is put back around it). mode: '' | 'dark' | 'ghost' */
  function mini(anim, tick, flip, n, mode) {
    var key = anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + n + '|' + (mode || ''); if (MINI[key]) return MINI[key];
    var src = spr(hero, anim, tick, flip, '', ''), sd = src.getContext('2d').getImageData(0, 0, 200, 150).data, w = Math.ceil(200 / n), h = Math.ceil(150 / n), c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, on = new Uint8Array(w * h);
    for (var by = 0; by < h; by++) for (var bx = 0; bx < w; bx++) {
      var cnt = {}, best = null, bn = 0, op = 0, ink = 0;
      for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) { var X0 = bx * n + xx, Y0 = by * n + yy; if (X0 >= 200 || Y0 >= 150) continue; var o = (Y0 * 200 + X0) * 4; if (sd[o + 3] < 128) continue; op++;
        var r = sd[o], gg = sd[o + 1], b = sd[o + 2]; if (r + gg + b < 110) { ink++; continue; } var k2 = r + ',' + gg + ',' + b; cnt[k2] = (cnt[k2] || 0) + 1; if (cnt[k2] > bn) { bn = cnt[k2]; best = k2; } }
      if (op * 3 < n * n) continue;
      var q = (by * w + bx) * 4, col = best && bn >= ink * 0.5 ? best.split(',') : [20, 12, 28]; d[q] = +col[0]; d[q + 1] = +col[1]; d[q + 2] = +col[2]; d[q + 3] = 255; on[by * w + bx] = 1;
    }
    for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) { if (on[y2 * w + x2]) continue; var nb = (x2 > 0 && on[y2 * w + x2 - 1]) || (x2 < w - 1 && on[y2 * w + x2 + 1]) || (y2 > 0 && on[(y2 - 1) * w + x2]) || (y2 < h - 1 && on[(y2 + 1) * w + x2]); if (nb) { var q2 = (y2 * w + x2) * 4; d[q2] = 20; d[q2 + 1] = 12; d[q2 + 2] = 28; d[q2 + 3] = 255; on[y2 * w + x2] = 2; } }
    if (mode === 'dark') for (var i = 0; i < w * h; i++) if (on[i]) { d[i * 4] = 8; d[i * 4 + 1] = 6; d[i * 4 + 2] = 18; d[i * 4 + 3] = 255; }
    if (mode === 'ghost') for (var j = 0; j < w * h; j++) { if (on[j] === 2) { d[j * 4] = 143; d[j * 4 + 1] = 163; d[j * 4 + 2] = 216; d[j * 4 + 3] = 255; } else d[j * 4 + 3] = 0; }
    g.putImageData(im, 0, 0); MINI[key] = c; return c;
  }
  function fig(c, h, o) {
    var x = R(o.x), y = R(o.y === undefined ? GY : o.y), sx = o.sx || 1, sy = o.sy || 1, img;
    if (o.outline) { img = spr(h, o.anim, o.tick, o.flip, o.trail, 'fill:' + o.outline); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { draw1(c, img, x + d[0], y + d[1], sx, sy, o.rot); }); }
    img = spr(h, o.anim, o.tick, o.flip, o.trail, o.mode || '');
    draw1(c, img, x, y, sx, sy, o.rot);
  }
  function draw1(c, img, x, y, sx, sy, rot) {
    if (sx === 1 && sy === 1 && !rot) { c.drawImage(img, x - 100, y - 130); return; }
    c.save(); if (rot) { c.translate(x, y - 28); c.rotate(rot); c.scale(sx, sy); c.drawImage(img, -100, -102); } else { c.translate(x, y); c.scale(sx, sy); c.drawImage(img, -100, -130); } c.restore();
  }

  /* ------------------------------------------------------------ pixel digits (3 x 5) */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111' };
  function digits(c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2); x = R(x); y = R(y);
    c.fillStyle = COL.ink; for (var pass = 0; pass < 2; pass++) for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
      var X0 = x + i * 4 * s + q * s, Y0 = y + r * s; if (pass === 0) { var ow = s >= 3 ? 2 : 1; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); } else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
  }

  /* ------------------------------------------------------------ the source icons (14 x 14, drawn by rule) */
  var ICON = {};
  function iconCanvas(id, ph) {
    var key = id + '|' + (ph || 0); if (ICON[key]) return ICON[key];
    var c = mk(18, 18), g = c.getContext('2d'), o = 2;
    function p(x, y, col) { g.fillStyle = col; g.fillRect(x + o, y + o, 1, 1); }
    function map(rows, pal) { rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (pal[r[x]]) p(x, y, pal[r[x]]); }); }
    if (id === 'fist') map([
      '..............',
      '...OOOOOOOO...',
      '..OSSOSSOSSO..',
      '..OSsOSsOSsOO.',
      '..OssOssOssOSO',
      '.OOOOOOOOOOSsO',
      '.OSSSSSSSSOSsO',
      '.OSSSSSSSSSssO',
      '.OsSSSSSSSsssO',
      '..OssssssssO..',
      '..OWWWWWWWWO..',
      '..OwwWwwWwwO..',
      '..OOOOOOOOOO..',
      '..............'], { O: COL.ink, S: '#F0C090', s: '#B87A58', W: '#F4F4F4', w: '#A8B4C8' });
    if (id === 'cutlass') map([
      '...........OO.',
      '..........OEO.',
      '.........OEBO.',
      '........OEBO..',
      '.......OEBbO..',
      '......OEBbO...',
      '.....OEBbO....',
      '..OO.OBbO.....',
      '..OGOBbO......',
      '...OGGO.......',
      '..OGOGGO......',
      '.OLO.OOO......',
      'OLO...........',
      'OO............'], { O: COL.ink, E: '#FFFFFF', B: '#C8D4E8', b: '#7A88A6', G: COL.gold, L: '#8A5A34' });
    if (id === 'fruit' || id === 'fruitglow' || id === 'fused') {
      var glow = id !== 'fruit';
      if (glow) { var rr = 7 + (ph & 1); g.fillStyle = id === 'fused' ? COL.myth : COL.gold; for (var a = 0; a < 8; a++) { var an = a * Math.PI / 4 + (ph % 2) * Math.PI / 8; g.fillRect(R(9 + Math.cos(an) * (rr + 1)), R(9 + Math.sin(an) * (rr + 1)), 1, 1); } g.fillStyle = id === 'fused' ? COL.mythL : COL.pale; ring(g, 9, 10, 7.5, 1, 1, 0.5); }
      for (var y = 0; y < 14; y++) for (var x = 0; x < 14; x++) { var dx = x - 6.5, dy = y - 7.5, d = Math.sqrt(dx * dx + dy * dy); if (d > 6.2) continue;
        var ang = Math.atan2(dy, dx), sw = ((ang / Math.PI * 1.5 + d * 0.42) % 1 + 1) % 1, col = d > 5.4 ? COL.ink : (dx < -1 && dy < -1 && d < 4 && d > 2.2) ? COL.foam : sw < 0.5 ? (glow ? '#7FD8FF' : COL.tide) : (glow ? COL.tide : COL.tideD);
        p(x, y, col); }
      map(['......OO', '.....OgO.OO', '....OgOOggO', '.....O..OO'], { O: COL.ink, g: '#5FCF6A' });
      if (id === 'fused') { g.fillStyle = COL.ink; pline(g, 3, 15, 15, 3, 3); g.fillStyle = '#C8D4E8'; pline(g, 3, 15, 15, 3, 1); g.fillStyle = COL.gold; g.fillRect(4, 12, 3, 3); }
    }
    ICON[key] = c; return c;
  }

  /* ------------------------------------------------------------ the straw dummy (drawn by rule; base at (30, 76) of a 60 x 80 canvas) */
  var DSPR = {};
  function dummySprite(mode, plate) {
    var key = (mode || '') + '|' + (plate || ''); if (DSPR[key]) return DSPR[key];
    var c = mk(60, 80), g = c.getContext('2d');
    if (!mode) {
      rect(g, 18, 73, 24, 4, COL.ink); rect(g, 19, 74, 22, 2, COL.wood);                       // foot plank
      rect(g, 27, 20, 6, 55, COL.ink); rect(g, 28, 21, 4, 53, COL.wood); rect(g, 28, 21, 1, 53, COL.woodL);   // post
      rect(g, 8, 27, 44, 5, COL.ink); rect(g, 9, 28, 42, 3, COL.wood); rect(g, 9, 28, 42, 1, COL.woodL);       // arms
      [[5, 26], [51, 26]].forEach(function (t) { rect(g, t[0], t[1], 5, 7, COL.ink); rect(g, t[0] + 1, t[1] + 1, 3, 5, COL.straw); rect(g, t[0] + (t[0] < 20 ? 0 : 4), t[1] + 2, 1, 1, COL.strawD); });
      rect(g, 19, 24, 22, 26, COL.ink); rect(g, 20, 25, 20, 24, COL.sack); rect(g, 20, 45, 20, 4, COL.sackD); rect(g, 20, 25, 1, 24, COL.pale);
      for (var i = 0; i < 6; i++) rect(g, 22 + i * 3, 49, 1, 3 + (i & 1), COL.straw);                          // straw spilling at the hem
      if (!plate) { g.fillStyle = COL.red; ring(g, 30, 36, 6, 1); ring(g, 30, 36, 5, 1); g.fillStyle = COL.pale; disc(g, 30, 36, 3); g.fillStyle = COL.red; disc(g, 30, 36, 1); }
      rect(g, 23, 8, 14, 15, COL.ink); rect(g, 24, 9, 12, 13, COL.sack); rect(g, 24, 19, 12, 3, COL.sackD); rect(g, 24, 9, 1, 13, COL.pale);  // head
      rect(g, 22, 21, 16, 3, COL.ink); rect(g, 23, 22, 14, 1, COL.strawD);                                   // rope at the neck
      g.fillStyle = COL.ink; [[26, 12], [32, 12]].forEach(function (e) { g.fillRect(e[0], e[1], 1, 1); g.fillRect(e[0] + 2, e[1], 1, 1); g.fillRect(e[0] + 1, e[1] + 1, 1, 1); g.fillRect(e[0], e[1] + 2, 1, 1); g.fillRect(e[0] + 2, e[1] + 2, 1, 1); });
      rect(g, 27, 17, 6, 1, COL.ink);
      if (plate) { rect(g, 21, 28, 18, 18, COL.ink); rect(g, 22, 29, 16, 16, COL.plate); g.drawImage(iconCanvas(plate, 0), 21, 28); }
    } else {
      g.drawImage(dummySprite('', plate), 0, 0); var m = mode.split(':');
      if (m[0] === 'fill') { g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, 60, 80); }
      if (m[0] === 'tint') { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = +m[2]; g.fillStyle = m[1]; g.fillRect(0, 0, 60, 80); }
    }
    DSPR[key] = c; return c;
  }
  function Dummy(x, plate) { this.x = x; this.plate = plate || ''; this.hits = []; this.split = null; this.soak = null; }
  Dummy.prototype.tiltAt = function (g) {
    var r = 0; for (var i = 0; i < this.hits.length; i++) { var h = this.hits[i], a = g - h.g; if (a < 0) continue; var per = h.big ? 380 : 170, dec = h.big ? 520 : 200, amp = h.amp * (h.dir || 1);
      r += a < 30 ? amp * Math.sin(Math.PI / 2 * a / 30) : amp * Math.exp(-(a - 30) / dec) * Math.cos(2 * Math.PI * (a - 30) / per); }
    return clamp(r, -1.3, 1.3);
  };
  function drawDummy(c, d, g, t, clip, mode) {
    var tilt = d.tiltAt(g), sx = 1, sy = 1, m = mode || '', last = null, x = d.x;
    for (var i = 0; i < d.hits.length; i++) if (g >= d.hits[i].g) last = d.hits[i];
    if (last && !mode) { var ha = g - last.g; if (ha < 90) { sx = 1 + 0.12 * (1 - ha / 90); sy = 1 - 0.1 * (1 - ha / 90); }
      var ra = clip && t >= 0 ? t - clip.realOf(last.g) : 999; if (ra >= 0 && ra < (last.wd || 50)) m = 'fill:#FFFFFF';
      var st = clip && t >= 0 ? clip.stopAt(t) : null; if (st && st.st.s === last.g) x += (Math.floor(st.age / 33) & 1) ? 1 : -1; }
    if (!m && d.soak !== null && g >= d.soak) { var sa = g - d.soak; if (sa < 1600) m = 'tint:' + COL.tide + ':' + (sa < 900 ? 0.5 : sa < 1300 ? 0.3 : 0.15); }
    var img = dummySprite(m, d.plate);
    function put(clipFn, ox, oy) { c.save(); c.translate(R(x), GY); c.rotate(tilt); c.scale(sx, sy); if (clipFn) { c.beginPath(); clipFn(c); c.clip(); } c.drawImage(img, -30 + (ox || 0), -76 + (oy || 0)); c.restore(); }
    if (d.split && g >= d.split.g && g < d.split.g + d.split.dur) {
      var a2 = g - d.split.g, q = a2 < 140 ? 0 : a2 < 520 ? eo((a2 - 140) / 380) : 1 - eo((a2 - 520) / 120), ox = R(9 * q), oy = R(5 * q);
      put(function (k) { k.moveTo(-40, -22); k.lineTo(40, -44); k.lineTo(40, 10); k.lineTo(-40, 10); k.closePath(); }, 0, 0);
      put(function (k) { k.moveTo(-40 + ox, -22 + oy); k.lineTo(40 + ox, -44 + oy); k.lineTo(40 + ox, -90); k.lineTo(-40 + ox, -90); k.closePath(); }, ox, oy);
    } else put(null);
  }

  /* ------------------------------------------------------------ a clip: beats in game ms; stops stretch real time */
  var GY, HX, FX;
  function Clip(slot, L) { this.slot = slot; this.L = L; this.fx = []; this.nums = []; this.stops = []; this.shakes = []; this.flashes = []; this.keys = []; this.snd = []; this.dur = 1000; this.dummy = new Dummy(FX); this.home = HX; }
  Clip.prototype.realOf = function (g) { var acc = 0; for (var i = 0; i < this.stops.length; i++) if (this.stops[i].s < g) acc += this.stops[i].d; return g + acc; };
  Clip.prototype.warp = function (t) { var acc = 0; for (var i = 0; i < this.stops.length; i++) { var st = this.stops[i], a = st.s + acc; if (t < a) break; if (t < a + st.d) return st.s; acc += st.d; } return t - acc; };
  Clip.prototype.stopAt = function (t) { var acc = 0; for (var i = 0; i < this.stops.length; i++) { var st = this.stops[i], a = st.s + acc; if (t >= a && t < a + st.d) return { st: st, age: t - a }; acc += st.d; } return null; };
  Clip.prototype.realDur = function () { return this.realOf(this.dur + 0.001); };
  Clip.prototype.stop = function (g, d, kind) { this.stops.push({ s: g, d: d, kind: kind || 'hit' }); this.stops.sort(function (a, b) { return a.s - b.s; }); };
  /* one hit on the dummy: o = { dmg, size, stop, shake, star, col, sparks, big, amp, dir, num:[dx,dy], ncol, nshade } */
  Clip.prototype.hit = function (g, o) {
    var d = this.dummy, cx = d.x - 2 + (o.hx || 0), cy = GY - 30 + (o.hy || 0);
    d.hits.push({ g: g, amp: o.amp || (o.big ? 0.85 : 0.14), big: !!o.big, wd: o.white || 50, dir: o.dir2 || 1 });
    if (o.stop) this.stop(g, o.stop);
    if (o.shake) this.shakes.push({ g: g, amp: o.shake, dur: o.shakeDur || (o.shake * 50 + 60), dir: o.dir || 'x' });
    if (o.star !== 0) this.fx.push({ type: 'star', g0: g, x: cx, y: cy, L: o.star || 8, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) this.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg) { var ns = o.size || 2; this.nums.push({ g0: g, x: cx + 10 + (o.num ? o.num[0] : 0), y: Math.max(6 + ns * 2.5, GY - 66 - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(o.dmg), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 900 : 560) }); }
    this.snd.push({ g: g, n: o.big ? 'crit' : 'hit' });
  };
  function idleP(g, x) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x }; }
  /* a flurry strike: crouch anticipation, the swing frame (stretched), the follow-through */
  function strikeP(g, b, o) {
    var a = g - b, A = o.ant || 45, S2 = o.str || 30, f = o.flip ? -1 : 1, x = o.x, Lg = o.lunge === undefined ? 6 : o.lunge;
    if (a < A) return { anim: 'crouch', tick: 0, x: x - 2 * f, y: o.y, flip: o.flip, sx: 1.06, sy: 0.94 };
    if (a < A + S2) return { anim: o.anim, tick: 0, x: x + Lg * 0.7 * f, y: o.y, flip: o.flip, sx: 1.14, sy: 0.92, smear: o.scol || 1, ghosts: o.ghosts };
    if (a < A + S2 + 130) return { anim: o.anim, tick: 1, x: x + Lg * f, y: o.y, flip: o.flip };
    return { anim: 'idle', tick: 0, x: x + Lg * 0.4 * f, y: o.y, flip: o.flip };
  }
  function swingP(g, b, o) {   // the engine's attack swing (animlab): used by the ultimate flurry
    var a = g - b, A = o.ant || 60, S2 = o.str || 35, x = o.x, L2 = o.lunge === undefined ? 7 : o.lunge, f = o.flip ? -1 : 1, y = o.y, an = o.anim || 'attack';
    if (a < A) return { anim: an, tick: an === 'attack' ? 2 : 0, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip, trail: o.trail };
    if (a < A + S2) return { anim: an, tick: an === 'attack' ? 4 : 0, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, trail: o.trail, smear: 1 };
    if (a < A + S2 + 90) return { anim: an, tick: an === 'attack' ? 5 : 1, x: x + L2 * f, y: y, flip: o.flip, trail: o.trail };
    return { anim: an, tick: an === 'attack' ? 7 : 2, x: x + L2 * 0.6 * f, y: y, flip: o.flip, trail: o.trail };
  }
  function hopP(g, b, x0, x1, dur, hgt) {   // a hop from x0 to x1: jump, fall, land
    var q = clamp((g - b) / dur, 0, 1), x = lerp(x0, x1, eo(q)), y = GY - Math.sin(Math.PI * q) * (hgt || 14), f = x1 < x0;
    if (q < 0.45) return { anim: 'jump', tick: 0, x: x, y: y, flip: f };
    if (q < 1) return { anim: 'fall', tick: 0, x: x, y: y, flip: f };
    var la = g - b - dur; if (la < 110) return { anim: 'land', tick: la < 50 ? 0 : 2, x: x1, flip: false };
    return idleP(g, x1);
  }
  function arcFx(c, g, x, y, r, a0, a1, th, k, life) { c.fx.push({ type: 'arc', g0: g, x: x, y: y, r: r, a0: a0, a1: a1, th: th, life: life || 140, col: k.col, edge: k.edge, deep: k.deep }); }

  /* ------------------------------------------------------------ STYLE (fist): a string of flurry swings; each evolution adds a hit and a new finisher */
  function bStyle(L) {
    var k = SK[0], c = new Clip(0, L), n = [2, 3, 4, 5][L], Pd = [250, 225, 205, 180][L], seq = ['flurry_a', 'flurry_b'], beats = [], i, ghosts = L >= 2 ? 1 : 0;
    for (i = 0; i < n; i++) { var b = i * Pd, ct = b + 55; beats.push({ b: b, anim: seq[i % 2] });
      c.hit(ct, { dmg: 12 + i * 2 + L * 5, kb: 4, stop: 45, shake: 2, star: 7, sparks: 6, col: k.col, sparkCols: [k.col, k.edge, COL.pale], num: [(i % 2) * 8, -i * 3] });
      c.fx.push({ type: 'speed', g0: ct, x0: FX - 40, x1: FX + 40, y0: GY - 50, y1: GY - 10, n: 3, seed: i + 3, life: 110, col: k.edge, len: 14 }); }
    var F = n * Pd, FIN, fin = {};
    if (L === 0) { FIN = F + 60; c.fx.push({ type: 'line', g0: FIN - 15, x0: HX + 10, y0: GY - 31, x1: FX + 46, y1: GY - 31, w: 3, life: 180, col: k.edge, deep: k.deep }); fin = { anim: 'flurry_c', tick: 1 }; }
    if (L === 1) { FIN = F + 80; arcFx(c, FIN - 20, FX - 10, GY - 30, 30, 0.9, -2.1, 7, k, 170); fin = { anim: 'jump', tick: 0 }; }
    if (L >= 2) { FIN = F + 250; arcFx(c, FIN - 25, FX - 6, GY - 40, 34, -2.4, 0.6, 8, k, 180); fin = L === 2 ? { anim: 'downslash', tick: 2 } : { anim: 'victory', tick: 4 };
      c.fx.push({ type: 'ring', g0: FIN, x: FX - 6, y: GY, r0: 4, r1: 58, th: 3, sq: 0.25, col: k.col, col2: k.edge, life: 340 });
      c.fx.push({ type: 'dust', g0: FIN, x: FX - 14, y: GY, n: 7, dir: -1, seed: 4, life: 320 }); c.fx.push({ type: 'dust', g0: FIN, x: FX + 4, y: GY, n: 7, dir: 1, seed: 6, life: 320 }); }
    c.hit(FIN, { dmg: [31, 58, 96, 160][L], size: 3, ncol: k.edge, nshade: k.col, big: 1, stop: [95, 110, 130, 150][L], shake: 4 + L, dir: 'xy', star: 12 + L * 2, sparks: 12 + L * 3, col: k.col, sparkCols: [k.col, k.edge, COL.pale], num: [0, -8] });
    c.fx.push({ type: 'ring', g0: FIN, x: FX - 2, y: GY - 30, r0: 5, r1: 30 + L * 6, th: 3, col: k.col, col2: k.edge, life: 260 });
    if (L === 3) { c.fx.push({ type: 'pillar', g0: FIN + 40, x: FX, w: 12, h: 96, seed: 5, life: 520, cols: [k.deep, k.col, k.edge, COL.pale] });
      c.hit(FIN + 180, { dmg: 40, star: 6, sparks: 5, col: k.col, amp: 0.4, num: [10, -20] }); c.hit(FIN + 330, { dmg: 40, star: 6, sparks: 5, col: k.col, amp: 0.4, dir2: -1, num: [-6, -26] });
      c.fx.push({ type: 'parts', g0: FIN + 40, x: FX, y: GY - 40, n: 22, seed: 9, spd: [60, 180], ang: [-3.1, 0], grav: -60, life: 480, cols: [k.col, k.edge, COL.pale], streak: 0.04, size: 1 }); }
    var END = FIN + (L === 3 ? 700 : L >= 2 ? 520 : 420), back = L >= 2 ? FIN + 160 : null;
    c.dur = END + (back ? 260 : 0);
    c.hero = function (g) {
      for (var j = 0; j < n; j++) if (g < beats[j].b + Pd) return strikeP(g, beats[j].b, { anim: beats[j].anim, x: HX, lunge: 6, ghosts: ghosts && g - beats[j].b > 40 });
      var a = g - F;
      if (L === 0) return a < 45 ? { anim: 'crouch', tick: 2, x: HX - 3, sx: 1.1, sy: 0.9 } : a < 75 ? { anim: 'flurry_c', tick: 0, x: HX + 8, sx: 1.25, sy: 0.88, smear: 1 } : a < 380 ? { anim: 'flurry_c', tick: 1, x: HX + 12 } : idleP(g, HX + 12 * (1 - eo((a - 380) / 100)));
      if (L === 1) { if (a < 60) return { anim: 'crouch', tick: 2, x: HX, sx: 1.12, sy: 0.88 }; if (a < 240) { var q = (a - 60) / 180; return { anim: 'jump', tick: 0, x: HX + 10, y: GY - 36 * eo(q), smear: q < 0.3 ? 1 : 0, ghosts: 1 }; }
        if (a < 400) return { anim: 'fall', tick: 0, x: HX + 6, y: GY - 36 * (1 - ei((a - 240) / 160)) }; if (a < 500) return { anim: 'land', tick: a < 450 ? 0 : 2, x: HX + 6 }; return idleP(g, HX + 6); }
      if (a < 50) return { anim: 'crouch', tick: 2, x: HX, sx: 1.12, sy: 0.88 };
      if (a < 200) { var q2 = (a - 50) / 150; return { anim: 'jump', tick: 0, x: lerp(HX, FX - 18, eo(q2)), y: GY - 48 * eo(q2), ghosts: ghosts }; }
      if (a < 225) return { anim: 'downslash', tick: 0, x: FX - 18, y: GY - 50 };
      if (a < 250) return { anim: 'downslash', tick: 1, x: FX - 16, y: lerp(GY - 50, GY, (a - 225) / 25), sx: 0.9, sy: 1.2, smear: 1, ghosts: 1 };
      if (g < END) { var la = a - 250; return la < 90 ? { anim: 'land', tick: 0, x: FX - 16, sx: 1.15, sy: 0.85 } : L === 3 && la > 260 ? { anim: 'victory', tick: Math.min(5, Math.floor((la - 260) / 70)), x: FX - 16 } : { anim: 'downslash', tick: 2, x: FX - 16 }; }
      return hopP(g, END, FX - 16, HX, 200, 12);
    };
    c.final = fin; c.minis = [{ anim: 'flurry_a', tick: 0 }, { anim: 'flurry_b', tick: 0 }, { anim: L ? 'crouch' : 'flurry_c', tick: L ? 2 : 0 }, fin];
    c.keys = [30, 60, Pd + 60, F + 30, FIN - 30, FIN, FIN + 0.5, FIN + 60, FIN + 200, c.dur - 40];
    return c;
  }

  /* ------------------------------------------------------------ WEAPON (cutlass): dash-through cuts, the cut lands after a held beat; each evolution adds a pass */
  var LINES = [[-26, -52, 30, -6], [-30, -8, 28, -52], [-38, -30, 38, -28]];
  function bWeapon(L) {
    var k = SK[1], c = new Clip(1, L), np = [1, 2, 3, 3][L], ER = FX + 70, EL = HX - 16, t = 0, passes = [], p;
    c.fx.push({ type: 'glint', g0: 110, x: HX - 14, y: GY - 58, life: 90 });
    for (p = 0; p < np; p++) {
      var dir = p % 2 === 0 ? 1 : -1, x0 = p === 0 ? HX : dir > 0 ? EL : ER, x1 = dir > 0 ? ER : EL, cr = p === 0 ? 190 : 100, air = p === 2;
      passes.push({ t0: t, cr: cr, x0: x0, x1: x1, dir: dir, air: air });
      var D0 = t + cr, Ln = LINES[p];
      c.fx.push({ type: 'dust', g0: D0, x: x0, y: GY, n: 6, dir: -dir, seed: 9 + p, life: 300 });
      c.fx.push({ type: 'speed', g0: D0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 10, seed: 4 + p, life: 170, col: k.edge });
      passes[p].line = { type: 'line', g0: D0 + 30, hold: 0, x0: FX + Ln[0], y0: GY + Ln[1], x1: FX + Ln[2], y1: GY + Ln[3], w: 3 + (L >= 2 ? 1 : 0), life: 0, col: k.edge, deep: k.deep };
      c.fx.push(passes[p].line);
      t = D0 + 75 + 60;
    }
    var CUT = t + 90;
    passes.forEach(function (ps) { ps.line.hold = CUT - 40 - ps.line.g0; ps.line.life = ps.line.hold + 260; });
    c.hit(CUT, { dmg: [87, 170, 260, 410][L], size: 3, ncol: COL.pale, nshade: k.col, big: 1, stop: 130 + L * 20, shake: 5 + L, dir: 'xy', star: 15 + L * 2, sparks: 16, col: k.edge, sparkCols: [k.col, k.edge, COL.pale], num: [-4, -6] });
    c.fx.push({ type: 'ring', g0: CUT, x: FX, y: GY - 28, r0: 6, r1: 34 + L * 8, th: 3, col: k.col, col2: k.edge, life: 260 });
    c.fx.push({ type: 'debris', g0: CUT, x: FX, y: GY - 20, n: 8 + L * 3, seed: 21, spd: [120, 260], ang: [-2.6, -0.4], grav: 900, life: 520, cols: [COL.straw, COL.strawD, COL.sack], size: 2 });
    if (L === 3) { c.dummy.split = { g: CUT, dur: 760 }; arcFx(c, CUT - 10, FX, GY - 34, 56, -2.6, 0.5, 9, k, 260); c.fx.push({ type: 'speed', g0: CUT, x0: 0, x1: W, y0: 20, y1: H - 30, n: 14, seed: 17, life: 240, col: k.edge });
      c.fx.push({ type: 'dust', g0: CUT + 640, x: FX, y: GY - 30, n: 6, dir: 1, seed: 3, life: 260 }); }
    var last = passes[np - 1], endX = last.x1, endFlip = last.dir < 0, HOLD = CUT + (L === 3 ? 640 : 160);
    c.dur = HOLD + 330;
    c.hero = function (g) {
      for (var j = 0; j < np; j++) { var ps = passes[j], a = g - ps.t0, f = ps.dir < 0, D = ps.cr;
        if (a < D) { var u = a / D; return ps.air ? { anim: 'jump', tick: 0, x: ps.x0, y: GY - 26 * eo(u), flip: f } : { anim: 'crouch', tick: u < 0.4 ? 0 : 2, x: ps.x0 - 4 * eo(u) * ps.dir, sx: 1 + 0.12 * eo(u), sy: 1 - 0.14 * eo(u), flip: f }; }
        if (a < D + 75) { var q = (a - D) / 75; return { anim: 'dash', tick: 0, x: lerp(ps.x0, ps.x1, eo(q)), y: ps.air ? GY - 26 * (1 - q) : GY, sx: 1.5, sy: 0.82, flip: f, smear: 1, ghosts: 1 }; }
        if (a < D + 135) return { anim: 'land', tick: 0, x: ps.x1 + 4 * ps.dir * eo((a - D - 75) / 60), sx: 1.08, sy: 0.92, flip: f }; }
      if (g < HOLD) { if (L === 3 && g > CUT + 220) return { anim: 'victory', tick: Math.min(5, Math.floor((g - CUT - 220) / 70)), x: endX + 4 * last.dir }; return L === 2 ? { anim: 'land', tick: 2, x: endX + 4 * last.dir, flip: endFlip } : { anim: 'attack', tick: 7, x: endX + 4 * last.dir, flip: endFlip, trail: k.col }; }
      return hopP(g, HOLD, endX + 4 * last.dir, HX, 240, 14);
    };
    c.final = L === 0 ? { anim: 'attack', tick: 7 } : L === 1 ? { anim: 'attack', tick: 7, flip: true } : L === 2 ? { anim: 'land', tick: 2 } : { anim: 'victory', tick: 4 };
    c.minis = [{ anim: 'crouch', tick: 2 }, { anim: 'dash', tick: 0 }, { anim: 'land', tick: 0 }, c.final];
    c.keys = [60, 150, passes[0].t0 + 200, CUT - 120, CUT - 50, CUT, CUT + 0.5, CUT + 60, CUT + 200, L === 3 ? CUT + 400 : CUT + 140, c.dur - 40];
    return c;
  }

  /* ------------------------------------------------------------ FRUIT (tide fruit): step back, gather the sea in an open palm, water hits; evolutions: volley, twin geysers, the great wave */
  function bFruit(L) {
    var k = SK[2], c = new Clip(2, L), BX = HX - 30, CH = [360, 300, 420, 460][L], REL = 120 + CH, rel = L === 1 ? [REL, REL + 110, REL + 220] : [REL], TR = 70, IMP = rel[rel.length - 1] + TR, i;
    c.fx.push({ type: 'gather', g0: 120, x: BX + 16, y: GY - 32, r: 50, n: 44, seed: 3, life: CH, cols: [COL.foam, COL.cyan, COL.tide] });
    c.fx.push({ type: 'ring', g0: 120, x: BX, y: GY, r0: 30, r1: 6, th: 2, sq: 0.3, col: COL.tide, life: CH });
    rel.forEach(function (r, j) { c.fx.push({ type: 'ball', g0: r, x0: BX + 22, y0: GY - 32, x1: FX - 4, y1: GY - 30, dur: TR, life: TR, cols: [COL.tideD, COL.tide, COL.cyan, COL.foam] });
      c.fx.push({ type: 'star', g0: r, x: BX + 22, y: GY - 32, L: 7, col: COL.cyan, life: 80 });
      if (j < rel.length - 1) c.hit(r + TR, { dmg: 90 + j * 14, col: COL.cyan, star: 9, sparks: 8, sparkCols: WATER, stop: 40, shake: 2, num: [j * 8, -j * 6] }); });
    var GH = [72, 80, 92, 60][L];
    c.hit(IMP, { dmg: [248, 180, 520, 300][L], size: 3, ncol: COL.foam, nshade: COL.tide, big: 1, stop: 100, shake: 6, dir: 'xy', star: 16, sparks: 0, col: COL.cyan, num: [0, -8] });
    c.dummy.soak = IMP;
    c.flashes.push({ g0: IMP, dur: 50, col: '#BFEFFF', kind: 'invert' });
    c.fx.push({ type: 'ring', g0: IMP, x: FX - 2, y: GY - 28, r0: 6, r1: 46, th: 4, col: COL.tide, col2: COL.foam, life: 300 });
    c.fx.push({ type: 'ring', g0: IMP + 40, x: FX - 2, y: GY, r0: 4, r1: 60, th: 3, sq: 0.25, col: COL.cyan, life: 320 });
    c.fx.push({ type: 'pillar', g0: IMP + 10, x: FX, w: 16, h: GH, seed: 8, life: 360, cols: WATER });
    c.fx.push({ type: 'parts', g0: IMP, x: FX, y: GY - 40, n: 22, seed: 44, spd: [100, 260], ang: [-3.1, 0], grav: 700, life: 560, cols: WATER, size: 1 });
    c.fx.push({ type: 'drip', g0: IMP + 200, x: FX, life: 900 });
    var END = IMP + 420;
    if (L === 2) { [[-26, 140], [26, 230]].forEach(function (s2, j) { c.fx.push({ type: 'pillar', g0: IMP + s2[1], x: FX + s2[0], w: 13, h: 70, seed: 12 + j, life: 340, cols: WATER }); c.hit(IMP + s2[1] + 10, { dmg: 130 + j * 22, star: 8, sparks: 6, sparkCols: WATER, col: COL.cyan, amp: 0.35, dir2: j ? -1 : 1, num: [s2[0], -18] }); });
      c.fx.push({ type: 'pillar', g0: IMP + 300, x: BX, w: 10, h: 34, seed: 30, life: 380, cols: WATER }); END = IMP + 760; }
    if (L === 3) { var WV = IMP + 160, WD = 700; c.fx.push({ type: 'wave', g0: WV, x0: -40, x1: W + 90, h: 84, life: WD });
      var pass = WV + WD * 0.42; c.hit(pass, { dmg: 880, size: 4, ncol: COL.foam, nshade: COL.tide, big: 1, stop: 120, shake: 7, dir: 'xy', star: 18, sparks: 14, sparkCols: WATER, col: COL.foam, num: [0, -12] });
      c.shakes.push({ g: WV, amp: 2, dur: 600, dir: 'x' }); END = WV + WD + 120; c.snd.push({ g: WV, n: 'rise' }); }
    c.dur = END + 260;
    c.hero = function (g) {
      if (g < 120) { var q0 = g / 120; return { anim: q0 < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(HX, BX, eo(q0)), y: GY - Math.sin(Math.PI * q0) * 8, flip: false }; }
      if (g < REL) { var a = g - 120, tr = (Math.floor(g / 33) & 1) && a > 150 ? 1 : 0; return { anim: 'palm', tick: 0, x: BX + tr, sx: 1 + 0.05 * (a / CH), sy: 1 - 0.05 * (a / CH), outline: a > 180 && (Math.floor(a / 50) & 1) ? COL.cyan : null }; }
      for (var j = 0; j < rel.length; j++) if (g < rel[j] + (j < rel.length - 1 ? 110 : 0)) { var ra = g - rel[j]; return { anim: 'palm', tick: ra < 50 ? 3 : 5, x: BX + (ra < 50 ? 3 : 0), sx: ra < 50 ? 1.12 : 1, sy: ra < 50 ? 0.9 : 1 }; }
      if (L === 2 && g >= IMP + 300 && g < END) { var u = (g - IMP - 300) / (END - IMP - 300); return { anim: u < 0.5 ? 'jump' : 'fall', tick: 0, x: BX, y: GY - Math.sin(Math.PI * u) * 34 }; }
      if (L === 3 && g >= IMP + 60 && g < END) return { anim: g < IMP + 140 ? 'palm' : 'victory', tick: g < IMP + 140 ? 3 : Math.min(5, Math.floor((g - IMP - 140) / 60)), x: BX, outline: (Math.floor(g / 60) & 1) ? COL.cyan : null };
      if (g < END) return { anim: 'palm', tick: L === 1 ? 3 : 5, x: BX - (g < IMP + 120 ? 3 : 0) };
      return hopP(g, END, BX, HX, 220, 10);
    };
    c.final = [{ anim: 'palm', tick: 5 }, { anim: 'palm', tick: 3 }, { anim: 'jump', tick: 0 }, { anim: 'victory', tick: 4 }][L];
    c.minis = [{ anim: 'palm', tick: 0 }, { anim: 'palm', tick: 3 }, { anim: 'palm', tick: 5 }, c.final];
    c.keys = [60, 250, REL - 40, rel[0] + 30, IMP, IMP + 0.5, IMP + 60, IMP + 160, L === 3 ? IMP + 360 : IMP + 260, L === 3 ? IMP + 560 : END - 100, c.dur - 40];
    return c;
  }

  /* ------------------------------------------------------------ ULTIMATE (the fruit glowing): TIDE BREAKER from the lab; evolutions add hits and a bigger finish */
  function bUlt(L) {
    var k = SK[3], c = new Clip(3, L), NH = [5, 7, 9, 12][L], GAP = [80, 72, 64, 56][L], CH = 150, IN = CH + 90, hits = [], i;
    var sides = [[-34, 0, false], [34, 0, true], [-30, -14, false], [32, -18, true], [-26, -30, false], [30, -34, true]];
    c.stop(CH, 640, 'cutin'); c.cutin = CH; c.shout = SK[3].names[L];
    for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    var RISE = [110, 110, 150, 190][L], FIN = hits[NH - 1] + 60 + RISE, TOPY = [GY - 62, GY - 66, GY - 84, GY - 96][L];
    hits.forEach(function (h, j) { var sd = sides[j % 6], hx = FX + sd[0], hy = GY + sd[1];
      c.fx.push({ type: 'arc', g0: h - 25, x: hx + (sd[2] ? -6 : 6), y: hy - 30, r: 26, a0: sd[2] ? Math.PI + 1.9 : -1.9, a1: sd[2] ? Math.PI - 0.9 : 0.9, th: 5, life: 120, col: COL.cyan, edge: COL.cyanL, deep: COL.cyanD });
      c.hit(h, { dmg: 44 + ((j * 7) % 19), size: 2, stop: 22, shake: 2, star: 8, sparks: 5, white: 30, col: COL.gold, amp: 0.22, dir2: sd[2] ? -1 : 1, num: [18 + (j & 1) * 14 - 24, 6 - (j % 5) * 5], numLife: 380 }); });
    c.fx.push({ type: 'line', g0: FIN - 10, x0: FX - 70, y0: GY - 100, x1: FX + 60, y1: GY + 10, w: 5, life: 320, col: COL.gold, deep: COL.orange });
    c.hit(FIN, { dmg: [9999, 19999, 49999, 99999][L], size: L >= 2 ? 5 : 4, ncol: COL.gold, nshade: COL.orange, big: 1, stop: 190 + L * 20, shake: 8, shakeDur: 450, dir: 'xy', star: 22 + L * 2, starLife: 220, sparks: 22, col: COL.gold, num: [-20, -6], numDelay: 70, numLife: 900 });
    c.flashes.push({ g0: FIN, dur: 66, kind: 'invert' });
    c.fx.push({ type: 'ring', g0: FIN, x: FX, y: GY - 30, r0: 8, r1: 70 + L * 10, th: 5, col: COL.gold, col2: COL.orange, life: 380 });
    c.fx.push({ type: 'ring', g0: FIN + 60, x: FX, y: GY, r0: 6, r1: 90 + L * 15, th: 3, sq: 0.22, col: COL.dust, life: 380 });
    c.fx.push({ type: 'debris', g0: FIN, x: FX, y: GY - 10, n: 18, seed: 61, spd: [160, 340], ang: [-2.9, -0.2], grav: 900, life: 650, cols: [COL.straw, COL.strawD, COL.sack, COL.dust], size: 2 });
    c.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 20, y1: H - 20, n: 16, seed: 17, life: 260, col: COL.gold });
    c.fx.push({ type: 'speed', g0: CH - 1, x0: 0, x1: W, y0: 30, y1: H - 10, n: 10, seed: 2, life: 120, col: COL.cyanL });
    var END = FIN + 400;
    if (L >= 2) c.fx.push({ type: 'ring', g0: FIN + 120, x: FX, y: GY - 30, r0: 8, r1: 110, th: 4, col: COL.cyan, col2: COL.cyanL, life: 420 });
    if (L === 3) { c.fx.push({ type: 'wave', g0: FIN + 80, x0: -40, x1: W + 90, h: 96, life: 640 }); END = FIN + 760; }
    c.dur = END;
    c.dim = function (g) { if (g < CH) return 0.6 * g / CH; if (g < FIN + 200) return 0.6; return 0.6 * Math.max(0, 1 - (g - FIN - 200) / 150); };
    var fin = [{ anim: 'victory', tick: 5 }, { anim: 'flurry_c', tick: 1 }, { anim: 'downslash', tick: 2 }, { anim: 'jump', tick: 0 }][L];
    c.hero = function (g) {
      if (g <= CH) return { anim: 'crouch', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'dash', tick: 0, x: lerp(HX, FX + sides[0][0], eo(q)), sx: 1.5, sy: 0.82, smear: 1, ghosts: 1 }; }
      for (var j = 0; j < NH; j++) { var h = hits[j], sd = sides[j % 6]; if (g < h + GAP - 40 || (j === NH - 1 && g < FIN - RISE)) {
        var an = ['attack', 'flurry_a', 'flurry_b'][j % 3]; var p = an === 'attack' ? swingP(g, h - 40, { x: FX + sd[0] - (sd[2] ? -6 : 6), y: GY + sd[1], flip: sd[2], ant: 18, str: 22, lunge: 6, trail: COL.cyan }) : strikeP(g, h - 40, { anim: an, x: FX + sd[0] - (sd[2] ? -6 : 6), y: GY + sd[1], flip: sd[2], ant: 18, str: 22, lunge: 6 });
        p.ghosts = g - (h - 40) < 30 ? 1 : 0; return p; } }
      if (g < FIN - 12) { var q2 = clamp((g - (FIN - RISE)) / (RISE - 12), 0, 1); return { anim: L === 1 ? 'crouch' : 'jump', tick: L === 1 ? 2 : 0, x: lerp(FX - 26, L === 1 ? FX - 50 : FX - 34, eo(q2)), y: lerp(GY - 30, L === 1 ? GY : TOPY, eo(q2)), outline: COL.gold, ghosts: 1 }; }
      if (L === 1) { if (g < FIN + 5) return { anim: 'flurry_c', tick: 0, x: FX - 30, sx: 1.3, sy: 0.86, smear: 1 }; if (g < FIN + 200) return { anim: 'flurry_c', tick: 1, x: FX - 22 }; }
      else if (L >= 2) { if (g < FIN + 5) return { anim: 'downslash', tick: 1, x: FX - 22, y: lerp(TOPY, GY - 10, 0.8), sx: 0.9, sy: 1.25, smear: 1, ghosts: 1 }; if (g < FIN + 160) return { anim: g < FIN + 60 ? 'land' : 'downslash', tick: g < FIN + 60 ? 0 : 2, x: FX - 20 }; }
      else { if (g < FIN + 5) return { anim: 'attack', tick: 4, x: FX - 22, y: GY - 38, sx: 1.2, sy: 1.15, trail: COL.cyan, smear: 1 }; if (g < FIN + 160) return { anim: 'attack', tick: 6, x: FX - 18, y: lerp(GY - 34, GY, eo((g - FIN) / 160)), trail: COL.cyan }; }
      if (L === 3 && g < END - 220) { var u3 = (g - FIN - 160) / 300; return u3 < 1 ? { anim: 'jump', tick: 0, x: FX - 20, y: GY - Math.sin(Math.PI * clamp(u3, 0, 1)) * 40 } : { anim: 'victory', tick: Math.min(5, Math.floor((g - FIN - 460) / 60)), x: FX - 20 }; }
      var st = L === 3 ? END - 220 : FIN + 160, r = clamp((g - st) / 200, 0, 1);
      return { anim: r < 1 ? 'fall' : 'victory', tick: r < 1 ? 0 : Math.min(5, Math.floor((g - st - 200) / 60)), x: lerp(FX - 20, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10) };
    };
    c.final = fin; c.minis = [{ anim: 'crouch', tick: 2 }, { anim: 'dash', tick: 0 }, { anim: 'flurry_a', tick: 0 }, fin];
    c.keys = [60, CH, CH + 0.4, CH + 0.8, IN - 20, hits[0], hits[2], hits[NH - 1], FIN - 60, FIN, FIN + 0.5, FIN + 80, FIN + 220, L === 3 ? FIN + 400 : FIN + 330];
    return c;
  }

  /* ------------------------------------------------------------ MASTER: tide fruit + cutlass fuse (mythical: black + pink cracks, a cut-in of its own, the sky rewritten) */
  function bMaster() {
    var c = new Clip(4, 3), BL = 260, CI = BL, k = { col: COL.myth, edge: COL.mythL, deep: COL.mythD }, i;
    c.stop(CI, 900, 'cutin'); c.cutin = CI; c.master = true; c.shout = MASTER_NAME;
    var D0 = CI + 20, IN = D0 + 90, NH = 8, GAP = 62, hits = [];
    for (i = 0; i < NH; i++) hits.push(IN + 30 + i * GAP);
    var RISE = hits[NH - 1] + 260, FIN = RISE + 120, END = FIN + 900;
    c.fx.push({ type: 'vortex', g0: IN, x: FX, y: GY - 30, life: FIN - IN + 500 });
    hits.forEach(function (h, j) { var s = j & 1 ? 1 : -1;
      c.fx.push({ type: 'arc', g0: h - 22, x: FX - s * 8, y: GY - 30 - (j % 3) * 8, r: 22 + (j % 3) * 6, a0: s < 0 ? -1.9 : Math.PI + 1.9, a1: s < 0 ? 0.9 : Math.PI - 0.9, th: 5, life: 140, col: j % 2 ? COL.cyan : COL.myth, edge: COL.pale, deep: j % 2 ? COL.tideD : COL.mythD });
      c.hit(h, { dmg: 120 + ((j * 37) % 90), stop: 20, shake: 2, star: 8, sparks: 6, white: 30, col: COL.myth, sparkCols: [COL.myth, COL.mythL, COL.cyan], amp: 0.25, dir2: -s, num: [s * 26, -(j % 4) * 9], numLife: 360 }); });
    c.fx.push({ type: 'pillar', g0: RISE, x: FX, w: 18, h: 190, seed: 77, life: FIN - RISE + 520, cols: [COL.mythD, COL.myth, COL.cyan, COL.foam] });
    c.hit(FIN, { dmg: 999999, size: 5, ncol: COL.mythL, nshade: COL.myth, big: 1, stop: 240, shake: 9, shakeDur: 520, dir: 'xy', star: 26, starLife: 240, sparks: 26, col: COL.myth, sparkCols: [COL.myth, COL.mythL, COL.cyan, COL.pale], num: [-26, -4], numDelay: 70, numLife: 1100 });
    c.flashes.push({ g0: FIN, dur: 70, col: COL.mythL, kind: 'invert' });
    c.fx.push({ type: 'ring', g0: FIN, x: FX, y: GY - 30, r0: 8, r1: 110, th: 6, col: COL.myth, col2: COL.mythL, life: 420 });
    c.fx.push({ type: 'ring', g0: FIN + 90, x: FX, y: GY - 30, r0: 8, r1: 150, th: 4, col: COL.cyan, col2: COL.foam, life: 460 });
    c.fx.push({ type: 'ring', g0: FIN + 40, x: FX, y: GY, r0: 6, r1: 140, th: 3, sq: 0.22, col: COL.myth, life: 420 });
    c.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 10, y1: H - 10, n: 22, seed: 19, life: 300, col: COL.mythL });
    c.fx.push({ type: 'wave', g0: FIN + 160, x0: -40, x1: W + 90, h: 70, life: 640, myth: 1 });
    c.dur = END;
    c.black = function (g) { return g < BL ? clamp(g / 60, 0, 1) : 0; };
    c.sky = function (g) { if (g < CI) return 0; if (g < END - 260) return 1; return clamp((END - g) / 260, 0, 1); };
    c.dim = function () { return 0; };
    c.snd.push({ g: 0, n: 'shatter' }); c.snd.push({ g: CI + 1, n: 'roar' }); c.snd.push({ g: RISE, n: 'rise' });
    c.hero = function (g) {
      if (g <= CI) return { anim: 'crouch', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.myth : COL.mythL };
      if (g < IN) { var q = (g - D0) / (IN - D0); return { anim: 'dash', tick: 0, x: lerp(HX, FX - 30, eo(q)), sx: 1.5, sy: 0.82, smear: 1, ghosts: 1 }; }
      for (var j = 0; j < NH; j++) { var h = hits[j], s = j & 1 ? 1 : -1; if (g < h + GAP - 30) { var an = ['flurry_a', 'flurry_b', 'flurry_c'][j % 3], p = strikeP(g, h - 30, { anim: an, x: FX + s * 26, y: GY - (j % 3) * 10, flip: s > 0, ant: 12, str: 20, lunge: 6 }); p.ghosts = 1; return p; } }
      if (g < FIN - 12) { var q2 = clamp((g - hits[NH - 1] - 32) / (FIN - 12 - hits[NH - 1] - 32), 0, 1); return { anim: 'jump', tick: 0, x: lerp(FX - 26, FX - 22, q2), y: lerp(GY, GY - 110, eo(q2)), outline: COL.myth, ghosts: 1 }; }
      if (g < FIN + 5) return { anim: 'downslash', tick: 1, x: FX - 20, y: GY - 20, sx: 0.88, sy: 1.3, smear: 1, ghosts: 1 };
      if (g < FIN + 120) return { anim: 'land', tick: 0, x: FX - 20, sx: 1.15, sy: 0.85 };
      if (g < FIN + 520) return { anim: 'downslash', tick: 2, x: FX - 20 };
      var r = clamp((g - FIN - 520) / 220, 0, 1); return { anim: r < 1 ? 'fall' : 'victory', tick: r < 1 ? 0 : Math.min(5, Math.floor((g - FIN - 740) / 60)), x: lerp(FX - 20, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 12) };
    };
    c.final = { anim: 'downslash', tick: 2 }; c.minis = [{ anim: 'dash', tick: 0 }, { anim: 'flurry_a', tick: 0 }, { anim: 'jump', tick: 0 }, c.final];
    c.keys = [40, 150, CI, CI + 0.15, CI + 0.5, CI + 0.85, IN - 20, hits[2], hits[6], RISE + 60, FIN - 40, FIN, FIN + 0.5, FIN + 120, FIN + 400, END - 120];
    return c;
  }
  var BUILD = [bStyle, bWeapon, bFruit, bUlt];

  /* ------------------------------------------------------------ effects (from animlab, colours made parameters; wave, drip, vortex added) */
  function drawFx(c, f, g, t, cl) {
    var a = g - f.g0, u, lv, i, r2;
    if (a < 0 || a > (f.life || 300)) return;
    u = a / (f.life || 300);
    switch (f.type) {
      case 'arc': {
        var rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (f.life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
        for (i = 0; i <= N; i++) { var q = i / N; if (q > rev) break; var ang = f.a0 + (f.a1 - f.a0) * q, th = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, q / rev)) * thin)), co = Math.cos(ang), si = Math.sin(ang);
          for (var dd = 0; dd < th; dd++) { c.fillStyle = dd === 0 ? (f.edge || COL.cyanL) : dd >= th - 1 && th > 2 ? (f.deep || COL.cyanD) : (f.col || COL.cyan); if (thin < 0.4 && !dith(0.5, R(f.x + co * (f.r - dd)), R(f.y + si * (f.r - dd)))) continue; px(c, f.x + co * (f.r - dd), f.y + si * (f.r - dd) * (f.sq || 1)); } }
        break; }
      case 'line': {  // a hair line that waits (hold), then the thick cut, then it splits and thins
        var hold = f.hold || 0;
        if (a < hold) { var gl = eo(a / 40), mx0 = (f.x1 + f.x0) / 2, my0 = (f.y1 + f.y0) / 2; c.fillStyle = f.col || COL.cyanL; pline(c, mx0 - (f.x1 - f.x0) / 2 * gl, my0 - (f.y1 - f.y0) / 2 * gl, mx0 + (f.x1 - f.x0) / 2 * gl, my0 + (f.y1 - f.y0) / 2 * gl, 1, a > 60 ? 0.5 : 1); break; }
        var b = hold ? a - hold + 40 : a;
        var len = b < 40 ? eo(b / 40) : 1, w = b < 40 ? 1 : b < 110 ? (f.w || 3) : b < 170 ? 2 : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len;
        lv = b > 170 ? 0.5 : 1;
        c.fillStyle = f.deep || COL.cyanD; pline(c, mx - hx, my - hy + 1, mx + hx, my + hy + 1, w, lv);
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
          if (f.streak && a < 140) { var vy2 = vy + f.grav * s; pline(c, x, y, x - vx * f.streak, y - vy2 * f.streak, sz, lv); } else dpx(c, x, y, lv, sz);
        }
        break; }
      case 'dust': {
        var rd = rng(f.seed);
        for (i = 0; i < f.n; i++) { var dx = (rd() - 0.3) * 10 * f.dir, rise = rd() * 5, r0 = 1 + rd() * 2, sp2 = 14 + rd() * 26;
          c.fillStyle = i % 3 ? COL.dust : COL.dustD; disc(c, f.x + dx + f.dir * sp2 * eo(u) * 1.2, f.y - 2 - rise * u - 3 * eo(u), r0 + 3 * eo(u), u < 0.45 ? 1 : u < 0.7 ? 0.75 : 0.5); }
        break; }
      case 'gather': {
        var rg = rng(f.seed), gc = f.cols || [COL.pale, COL.fire, COL.orange];
        for (i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an2 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue;
          var d2 = rad * (1 - ei(q2)), gx = f.x + Math.cos(an2) * d2, gy = f.y + Math.sin(an2) * d2; c.fillStyle = gc[i % 3]; pline(c, gx, gy, f.x + Math.cos(an2) * (d2 + 6), f.y + Math.sin(an2) * (d2 + 6), 2); }
        c.fillStyle = gc[2]; disc(c, f.x, f.y, 1 + 3 * u, 1); c.fillStyle = gc[0]; disc(c, f.x, f.y, 1 + 1.5 * u, 1);
        if ((Math.floor(a / 50) & 1) && u > 0.5) { c.fillStyle = gc[1]; ring(c, f.x, f.y, 10 * (1 - u) + 5, 1, 1, 1); }
        break; }
      case 'ball': {
        var bc = f.cols || [COL.redD, COL.red, COL.orange, COL.fire], q3 = clamp(a / f.dur, 0, 1), bx = lerp(f.x0, f.x1, q3), by = lerp(f.y0, f.y1, q3);
        if (q3 >= 1) break;
        for (i = 5; i >= 1; i--) { var tq = Math.max(0, q3 - i * 0.07); c.fillStyle = i > 3 ? bc[0] : i > 1 ? bc[1] : bc[2]; disc(c, lerp(f.x0, f.x1, tq), lerp(f.y0, f.y1, tq) + ((i * 3 + Math.floor(a / 33)) % 3 - 1), 5 - i * 0.7, i > 3 ? 0.5 : 1); }
        c.fillStyle = bc[0]; disc(c, bx, by, 7, 1); c.fillStyle = bc[1]; disc(c, bx + 1, by, 5, 1); c.fillStyle = bc[2]; disc(c, bx + 2, by, 3, 1); c.fillStyle = bc[3]; disc(c, bx + 3, by - 1, 1, 1);
        break; }
      case 'pillar': {
        var pc = f.cols || [COL.redD, COL.red, COL.orange, COL.fire], hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (f.life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u), rp = rng(f.seed + Math.floor(a / 40));
        [[pc[0], 1], [pc[1], 0.8], [pc[2], 0.55], [pc[3], 0.3]].forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R(GY - hh), 2, R(hh)); } });
        break; }
      case 'speed': {
        var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL;
        for (i = 0; i < f.n; i++) { var yy = lerp(f.y0, f.y1, rs()), l2 = (f.len || 20) + rs() * (f.len ? f.len : 50), xs = lerp(f.x0, f.x1, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xs), R(yy))) c.fillRect(R(xs), R(yy), R(l2), 1); }
        break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40); c.fillStyle = COL.pale; pline(c, f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(c, f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); break; }
      case 'drip': {   // water running off the soaked dummy
        var dm = cl && cl.dummy; if (!dm) break; var tl = dm.tiltAt(g);
        for (i = 0; i < 7; i++) { var sg = (i * 131) % 700, da = (a - sg) % 700; if (da < 0) continue; var dq = da / 420; if (dq > 1) continue; c.fillStyle = i & 1 ? COL.cyan : COL.foam; px(c, dm.x - 9 + (i * 5) % 18 + Math.sin(tl) * 30, GY - 26 + dq * dq * 26, 1, 2); }
        break; }
      case 'wave': {   // a wall of water sweeps the deck from left to right, then falls back
        var cx2 = lerp(f.x0, f.x1, eo(u * 1.1)), hw = f.h * (u < 0.15 ? eo(u / 0.15) : u > 0.75 ? 1 - ei((u - 0.75) / 0.25) : 1), wc = f.myth ? [COL.mythD, COL.myth, COL.cyan, COL.foam] : WATER;
        for (var xx2 = Math.max(0, R(cx2 - 220)); xx2 < Math.min(W, cx2 + 6); xx2 += 2) {
          var dxw = cx2 - xx2, prof = dxw < 30 ? Math.sqrt(dxw / 30) : 1 - (dxw - 30) / 260, hh2 = hw * clamp(prof, 0, 1) * (0.92 + 0.08 * Math.sin(xx2 * 0.3 + a * 0.02)); if (hh2 < 1) continue;
          var top = GY + 6 - hh2;
          c.fillStyle = wc[0]; c.fillRect(xx2, R(top), 2, R(hh2));
          c.fillStyle = wc[1]; c.fillRect(xx2, R(top), 2, R(hh2 * 0.6));
          c.fillStyle = wc[2]; c.fillRect(xx2, R(top), 2, R(Math.min(6, hh2 * 0.25)));
          c.fillStyle = wc[3]; c.fillRect(xx2, R(top), 2, 2); if (dxw < 10 && ((xx2 >> 1) & 1)) c.fillRect(xx2 + 2, R(top - 3), 2, 2);
        }
        var rw = rng(f.seed || 5); c.fillStyle = wc[3]; for (i = 0; i < 16; i++) { var fxp = cx2 + rw() * 10, fyp = GY + 6 - hw * 0.95 - rw() * 14 + a * 0.01; if (hw > 8) dpx(c, fxp, fyp, 0.75, 2); }
        break; }
      case 'vortex': {   // the maelstrom spins round the dummy: two arms of water and pink
        var grow = Math.min(1, a / 300), fade = u > 0.85 ? (1 - u) / 0.15 : 1;
        for (i = 0; i < 46; i++) { var arm = i & 1, tt = (i >> 1) / 23, ang2 = tt * 7 + a * 0.012 + arm * Math.PI, rad2 = (8 + tt * 46) * grow, vx2 = f.x + Math.cos(ang2) * rad2, vy2 = f.y + Math.sin(ang2) * rad2 * 0.45 - tt * 18 * grow;
          c.fillStyle = arm ? (tt < 0.5 ? COL.foam : COL.cyan) : (tt < 0.5 ? COL.mythL : COL.myth); dpx(c, vx2, vy2, fade < 0.5 ? 0.5 : 1, tt > 0.6 ? 1 : 2); }
        break; }
    }
  }
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }

  /* ------------------------------------------------------------ the place: deck, mat, mirror (cached per variant) */
  var BGC = {}, FRAMEC = {};
  function lay() { return LAY[S.v]; }
  function background(v) {
    if (BGC[v]) return BGC[v];
    var Lz = LAY[v], c = mk(W + 24, H + 24), b = c.getContext('2d'), i, o = 12, gy = Lz.GY, horizon = gy - 44, gl = Lz.glass;
    b.fillStyle = '#0E1430'; b.fillRect(0, 0, W + 24, H + 24); b.fillStyle = '#141C44'; b.fillRect(0, 30 + o, W + 24, 40); b.fillStyle = '#1B2350'; b.fillRect(0, 60 + o, W + 24, 60);
    b.fillStyle = '#E8D8A8'; for (i = 0; i < 26; i++) b.fillRect((i * 71 + 13) % (W + 24), 4 + (i * 17) % 50, 1, 1);
    b.fillStyle = '#F4E8C0'; disc(b, 360 + o, 26 + o, 9); b.fillStyle = '#C8B888'; disc(b, 357 + o, 24 + o, 2); disc(b, 363 + o, 29 + o, 1);                 // the moon
    b.fillStyle = '#18457A'; b.fillRect(0, horizon - 16 + o, W + 24, 18); b.fillStyle = '#2A6A9A'; for (i = 0; i < 40; i++) b.fillRect((i * 37) % (W + 24), horizon - 14 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    // ship rail
    b.fillStyle = COL.woodD; b.fillRect(0, horizon + 2 + o, W + 24, 6); b.fillStyle = COL.wood; for (i = 0; i < W + 24; i += 22) b.fillRect(i, horizon - 8 + o, 3, 10); b.fillStyle = COL.woodL; b.fillRect(0, horizon - 8 + o, W + 24, 2);
    // the deck
    b.fillStyle = '#5A3A22'; b.fillRect(0, horizon + 8 + o, W + 24, 6); b.fillStyle = COL.wood; b.fillRect(0, horizon + 14 + o, W + 24, H); b.fillStyle = '#7A4E2C'; b.fillRect(0, horizon + 14 + o, W + 24, 2);
    b.fillStyle = COL.woodD; for (i = 0; i < 12; i++) b.fillRect(0, horizon + 20 + o + i * 7, W + 24, 1); for (i = 0; i < 70; i++) b.fillRect((i * 53) % (W + 24), horizon + 20 + o + (i % 12) * 7, 1, 7);
    // the mast (left) with a lantern; barrels (right)
    if (v !== 'C') { b.fillStyle = COL.ink; b.fillRect(40 + o, 0, 12, horizon + 16 + o); b.fillStyle = COL.wood; b.fillRect(41 + o, 0, 10, horizon + 15 + o); b.fillStyle = COL.woodL; b.fillRect(41 + o, 0, 2, horizon + 15 + o);
      b.fillStyle = COL.ink; b.fillRect(52 + o, 40 + o, 8, 12); b.fillStyle = COL.fire; b.fillRect(53 + o, 42 + o, 6, 8); b.fillStyle = COL.pale; b.fillRect(55 + o, 44 + o, 2, 4); }
    // the training mat
    var mx0 = v === 'C' ? 14 : Lz.HX - 74, mx1 = v === 'C' ? W - 4 : Lz.FX + 96, my0 = gy - 10, my1 = gy + 8;
    b.fillStyle = COL.ink; b.fillRect(mx0 - 4 + o, my0 - 1 + o, mx1 - mx0 + 8, my1 - my0 + 2);
    b.fillStyle = '#6A1C2A'; b.fillRect(mx0 - 3 + o, my0 + o, mx1 - mx0 + 6, my1 - my0); b.fillStyle = '#8A2A36'; b.fillRect(mx0 + o, my0 + 2 + o, mx1 - mx0, my1 - my0 - 4);
    b.fillStyle = '#6A1C2A'; for (i = mx0; i < mx1; i += 6) b.fillRect(i + o, my0 + 2 + o, 1, my1 - my0 - 4); b.fillStyle = COL.dust; b.fillRect(mx0 + o, my0 + 2 + o, mx1 - mx0, 1); b.fillRect(mx0 + o, my1 - 3 + o, mx1 - mx0, 1);
    // the mirror's back (stands on the deck): legs
    b.fillStyle = COL.ink; b.fillRect(gl[0] + 10 + o, gl[1] + gl[3] + o, 5, gy - 8 - gl[1] - gl[3]); b.fillRect(gl[0] + gl[2] - 15 + o, gl[1] + gl[3] + o, 5, gy - 8 - gl[1] - gl[3]);
    b.fillStyle = COL.woodD; b.fillRect(gl[0] + 11 + o, gl[1] + gl[3] + o, 3, gy - 9 - gl[1] - gl[3]); b.fillRect(gl[0] + gl[2] - 14 + o, gl[1] + gl[3] + o, 3, gy - 9 - gl[1] - gl[3]);
    BGC[v] = c; return c;
  }
  function mirrorFrame(v) {   // the ornate frame around the glass (a separate layer drawn over the reflection)
    if (FRAMEC[v]) return FRAMEC[v];
    var gl = LAY[v].glass, c = mk(W, H), b = c.getContext('2d'), x = gl[0], y = gl[1], w = gl[2], h = gl[3];
    rect(b, x - 7, y - 7, w + 14, 7, COL.ink); rect(b, x - 7, y + h, w + 14, 7, COL.ink); rect(b, x - 7, y, 7, h, COL.ink); rect(b, x + w, y, 7, h, COL.ink);
    rect(b, x - 6, y - 6, w + 12, 5, COL.wood); rect(b, x - 6, y + h + 1, w + 12, 5, COL.wood); rect(b, x - 6, y - 1, 5, h + 2, COL.wood); rect(b, x + w + 1, y - 1, 5, h + 2, COL.wood);
    rect(b, x - 6, y - 6, w + 12, 1, COL.woodL); rect(b, x - 6, y - 6, 1, h + 12, COL.woodL); rect(b, x - 2, y - 2, w + 4, 1, COL.goldD); rect(b, x - 2, y + h + 1, w + 4, 1, COL.goldD); rect(b, x - 2, y - 2, 1, h + 4, COL.goldD); rect(b, x + w + 1, y - 2, 1, h + 4, COL.goldD);
    [[x - 7, y - 7], [x + w - 2, y - 7], [x - 7, y + h - 2], [x + w - 2, y + h - 2]].forEach(function (p) { rect(b, p[0], p[1], 9, 9, COL.ink); rect(b, p[0] + 1, p[1] + 1, 7, 7, COL.goldD); rect(b, p[0] + 2, p[1] + 2, 4, 4, COL.gold); rect(b, p[0] + 3, p[1] + 3, 2, 2, COL.pale); });
    // a crest on top
    var cx = x + w / 2; rect(b, cx - 10, y - 12, 20, 7, COL.ink); rect(b, cx - 9, y - 11, 18, 5, COL.wood); rect(b, cx - 3, y - 15, 6, 5, COL.ink); rect(b, cx - 2, y - 14, 4, 4, COL.gold);
    FRAMEC[v] = c; return c;
  }
  var GLASS = {};
  function glassOverlay(v) {   // the glass tint: a checker of the glass colour (no blend modes) + two shine streaks
    if (GLASS[v]) return GLASS[v];
    var gl = LAY[v].glass, c = mk(W, H), b = c.getContext('2d');
    b.fillStyle = '#1E2A5A'; for (var y = gl[1]; y < gl[1] + gl[3]; y++) for (var x = gl[0] + (y & 1); x < gl[0] + gl[2]; x += 2) b.fillRect(x, y, 1, 1);
    b.fillStyle = '#9AB4E8'; [[0.18, 6], [0.3, 2]].forEach(function (s) { var x0 = gl[0] + gl[2] * s[0]; for (var y2 = gl[1]; y2 < gl[1] + gl[3]; y2++) { var xx = R(x0 + (gl[1] + gl[3] - y2) * 0.5); for (var k = 0; k < s[1]; k++) if (((xx + k + y2) & 1) === 0 && xx + k < gl[0] + gl[2]) b.fillRect(xx + k, y2, 1, 1); } });
    GLASS[v] = c; return c;
  }
  function otherworld(c, g, ox, oy) {   // mythical: the sky is rewritten: a crimson sky, a whirlpool in the sea, pink stars
    c.fillStyle = '#2A0818'; c.fillRect(0, 0, W, H); c.fillStyle = '#3E0C24'; c.fillRect(0, 30, W, 40); c.fillStyle = '#5A1030'; c.fillRect(0, 70, W, 40);
    c.fillStyle = COL.mythL; for (var i = 0; i < 30; i++) c.fillRect((i * 71 + 13) % W, 4 + (i * 23) % 70, 1 + (i % 7 === 0 ? 1 : 0), 1 + (i % 7 === 0 ? 1 : 0));
    var cx = W / 2 + ox, cy = 52 + oy;
    for (var r = 6; r < 120; r += 6) { c.fillStyle = (r / 6) & 1 ? COL.myth : COL.mythD; var n = Math.ceil(r * 3); for (var j = 0; j < n; j += 2) { var a = j / n * Math.PI * 2 + g * 0.004 * (130 - r) / 40 + r * 0.15; c.fillRect(R(cx + Math.cos(a) * r * 1.6), R(cy + Math.sin(a) * r * 0.5), 2, 1); } }
    c.fillStyle = COL.pale; disc(c, cx, cy, 3); c.fillStyle = COL.ink; disc(c, cx, cy, 1);
    var bg = background(S.v); c.drawImage(bg, 0, LAY[S.v].GY - 30 + 12, W + 24, H, -12 + ox, LAY[S.v].GY - 30 + oy, W + 24, H);   // keep the deck
  }

  /* ------------------------------------------------------------ the toy state */
  var S = { v: 'A', sil: 'dark', m: [0, 0, 0, 0], masterOn: false, clip: null, t: 0, T: 0, last: 0, paused: false, heroX: 182, dIdx: 0, pops: [], unlock: null, pending: null, idleSince: 0, auto: true, demo: 0, words: 0, maxFig: 0, lat: [], touchAt: null, active: -1, travel: null, seekT: null };
  var disp, D, WC, X, ACT, A, INK, IK, NUM, NB;
  function setLayout() { var Lz = lay(); GY = Lz.GY; HX = Lz.HX; FX = Lz.FX; if (S.v !== 'C') S.heroX = HX; else S.heroX = Lz.HX; }
  function clipFor(slot, L, dIdx) {
    var Lz = lay(), keep = [HX, FX];
    if (S.v === 'C' && slot !== undefined) { var dx = slot === 4 ? Lz.mdummy : Lz.dummies[dIdx]; FX = dx; HX = dx - 44; }
    var c = slot === 4 ? bMaster() : BUILD[slot](L); if (S.v === 'C') c.dummy.plate = slot === 4 ? 'fused' : SK[slot].src;
    c.HX = HX; c.FX = FX; HX = keep[0]; FX = keep[1]; return c;
  }
  function start(c, touch) {
    S.clip = c; S.t = 0; S.active = c.slot; S.touchAt = touch || performance.now(); S.firstFrame = null; S.idleSince = S.T;
    if (S.v === 'C') { var hx = c.HX; if (Math.abs(S.heroX - hx) > 2) S.travel = { from: S.heroX, to: hx, t: 0, dur: 160 }; else S.travel = null; }
    showShout(c);
  }
  function play(slot, touch) {
    if (slot === 4) { if (!S.masterOn) { S.wiggle = S.T; snd('tap'); return false; } start(clipFor(4, 3), touch); return true; }
    if (slot < 0 || slot > 3) return false;
    start(clipFor(slot, S.m[slot], slot), touch); return true;
  }
  function master(slot) {
    if (slot < 0 || slot > 3) return false;
    if (S.m[slot] < 3) { S.m[slot]++; S.pops.push({ slot: slot, pip: S.m[slot] - 1, T: S.T }); snd('lvl'); }
    play(slot); return S.m[slot];
  }
  function unlockMaster() {
    if (S.masterOn) { play(4); return true; }
    S.unlock = { T: S.T, need: [3 - S.m[2], 3 - S.m[1]] };
    var FILL = (S.m[2] < 3 || S.m[1] < 3) ? 420 : 0;
    S.unlock.fillEnd = S.T + FILL; S.unlock.breakAt = S.T + FILL + 420; S.unlock.done = S.T + FILL + 760;
    S.pending = { at: S.unlock.done, fn: function () { S.m[1] = 3; S.m[2] = 3; S.masterOn = true; start(clipFor(4, 3)); } };
    snd('open'); return true;
  }

  /* ------------------------------------------------------------ the shout (names only ever appear here) */
  function showShout(c) {
    var name = c.slot === 4 ? MASTER_NAME : SK[c.slot].names[c.L];
    S.shout = { text: name, T: S.T, big: c.slot >= 3, col: c.slot === 4 ? COL.myth : c.slot === 3 ? COL.gold : SK[c.slot].col, clip: c };
  }

  /* ------------------------------------------------------------ rendering */
  function frameOf(c, t) {
    var g = c.warp(t), ox = 0, oy = 0, inv = null, cut = null;
    c.shakes.forEach(function (s) { var ra = t - c.realOf(s.g); if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy') oy += R(s.amp * 0.6 * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    c.flashes.forEach(function (fl) { var ra = t - c.realOf(fl.g0); if (ra >= 0 && ra < fl.dur) inv = fl; });
    if (c.cutin !== undefined) { var st = c.stopAt(t); if (st && st.st.kind === 'cutin') cut = st.age; }
    return { g: g, ox: ox, oy: oy, inv: inv, cut: cut };
  }
  var figs = 0;
  function drawHero(p, ghostFn, g, col) {
    if (p.ghosts && ghostFn) { var cur = p, lastX = cur.x; for (var i = 1; i <= 2; i++) { var q = ghostFn(g - i * 30); if (!q || Math.abs(q.x - lastX) + Math.abs((q.y || GY) - (cur.y || GY)) < 10) continue; lastX = q.x; fig(A, hero, { anim: q.anim, tick: q.tick, x: q.x, y: q.y, flip: q.flip, trail: q.trail, sx: q.sx, sy: q.sy, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
    fig(A, hero, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: p.outline });
    if (p.smear) { A.fillStyle = typeof p.smear === 'string' ? p.smear : COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var j = 0; j < 5; j++) { var ly = y - 8 - j * 10 - (j & 1) * 3, l = 10 + ((j * 7) % 11); A.fillRect(R(p.x + f * (16 + (j % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
    figs++;
  }
  function render() {
    var Lz = lay(), c = S.clip, fr = c ? frameOf(c, S.t) : { g: S.T, ox: 0, oy: 0, inv: null, cut: null }, g = fr.g, T = S.T, i;
    figs = 0;
    GY = Lz.GY;
    // the action layer: dummies, hero, effects
    A.setTransform(1, 0, 0, 1, 0, 0); A.clearRect(0, 0, W, H); NB.clearRect(0, 0, W, H);
    if (S.v === 'C') { Lz.dummies.forEach(function (x, j) { if (c && c.slot === j) return; var d = DUM[j]; drawDummy(A, d, T, -1, null); figs++; }); if (!(c && c.slot === 4)) { drawDummy(A, DUM[4], T, -1, null); figs++; if (!S.masterOn) chainWrap(A, DUM[4].x, T); } }
    if (c) { if (S.v !== 'C' || true) { drawDummy(A, c.dummy, g, S.t, c); figs++; } }
    else if (S.v !== 'C') { drawDummy(A, IDLE_D, T, -1, null); figs++; }
    var hp, kHX = HX, kFX = FX; if (c) { HX = c.HX; FX = c.FX; }
    if (S.travel) { var tq = clamp(S.travel.t / S.travel.dur, 0, 1); hp = { anim: tq < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(S.travel.from, S.travel.to, eo(tq)), y: GY - Math.sin(Math.PI * tq) * 16, flip: S.travel.to < S.travel.from }; }
    else if (c) hp = c.hero(g); else hp = idleP(T, S.heroX);
    drawHero(hp, c && !S.travel ? c.hero : null, g, c && c.slot === 4 ? COL.myth : c ? SK[c.slot].col : COL.cyan);
    if (c && !S.travel) { c.fx.forEach(function (f) { drawFx(A, f, g, S.t, c); }); c.nums.forEach(function (n) { drawNum(n, g, S.t, c); }); }
    HX = kHX; FX = kFX;
    // compose the world
    var ox = fr.ox, oy = fr.oy, sky = c && c.sky ? c.sky(g) : 0, black = c && c.black ? c.black(g) : 0;
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (fr.inv) { X.fillStyle = fr.inv.col || COL.pale; X.fillRect(0, 0, W, H); IK.clearRect(0, 0, W, H); IK.globalCompositeOperation = 'source-over'; IK.drawImage(ACT, 0, 0); IK.globalCompositeOperation = 'source-in'; IK.fillStyle = COL.ink; IK.fillRect(0, 0, W, H); IK.globalCompositeOperation = 'source-over'; X.drawImage(INK, ox, oy); drawUI(X, T); }
    else {
      X.drawImage(background(S.v), -12 + ox, -12 + oy);
      if (sky > 0) { X.save(); X.beginPath(); X.rect(0, 0, R(W * Math.min(1, sky * 1.0) / 8) * 8, H); X.clip(); otherworld(X, g, ox, oy); X.restore(); }
      // the mirror: glass, reflection, tint, frame
      var gl = Lz.glass;
      X.fillStyle = sky > 0.5 ? '#3A0E28' : '#24305E'; X.fillRect(gl[0] + ox, gl[1] + oy, gl[2], gl[3]);
      X.fillStyle = sky > 0.5 ? '#4A1430' : '#2E2A3A'; X.fillRect(gl[0] + ox, GY - RY - 6 + oy, gl[2], gl[1] + gl[3] - (GY - RY - 6));
      X.save(); X.beginPath(); X.rect(gl[0] + ox, gl[1] + oy, gl[2], gl[3]); X.clip(); if (sky > 0.5) otherworld(X, g, ox, oy - 20); X.drawImage(ACT, ox, -RY + oy); X.drawImage(glassOverlay(S.v), ox, oy); X.restore();
      figs *= 2;
      X.drawImage(mirrorFrame(S.v), ox, oy);
      drawUI(X, T);
      var dm = c && c.dim ? c.dim(g) : 0; if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(0, 0, W, H); }
      if (black > 0) { X.fillStyle = COL.ink; X.fillRect(0, 0, W, H); cracks(X, g, Lz); }
      X.drawImage(ACT, ox, oy);
      X.drawImage(NUM, ox, oy);
    }
    if (fr.cut !== null) { if (c.master) masterCutin(X, fr.cut); else cutin(X, fr.cut); }
    D.imageSmoothingEnabled = false; D.drawImage(WC, 0, 0, W * K, H * K);
    if (fr.cut !== null) shoutCut(fr.cut, c); else drawShout(T);
    chrome();
    S.figs = figs + S.animMinis; if (S.figs > S.maxFig) S.maxFig = S.figs;
  }
  function cracks(c, g, Lz) {   // pink cracks run out from the master slot across the black
    var ms = Lz.master, sx = ms[0] + ms[2] / 2, sy = ms[1] + 20, rc = rng(11), grow = clamp(g / 220, 0, 1);
    c.fillStyle = COL.myth;
    for (var i = 0; i < 9; i++) { var a = rc() * Math.PI * 2, x = sx, y = sy, L = (120 + rc() * 220) * grow; for (var s = 0; s < L; s += 3) { a += (rc() - 0.5) * 0.9; x += Math.cos(a) * 3; y += Math.sin(a) * 3; c.fillRect(R(x), R(y), 1 + (s < 30 ? 1 : 0), 1); if (s < 40) { c.fillStyle = COL.mythL; c.fillRect(R(x), R(y), 1, 1); c.fillStyle = COL.myth; } } }
  }
  function drawNum(n, g, t, c) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return; if (n.rd && t >= 0 && t - c.realOf(n.g0) < n.rd) return;
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 260 ? (n.s >= 4 ? 0.00008 : 0.0002) * (a - 260) * (a - 260) : 0), x = n.x + a * 0.012;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    var w = n.v.length * 4 * s; x = clamp(x, w / 2 + 3, W - w / 2 - 3);
    digits(NB, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
  }
  function cutin(L, age) {   // the lab's slanted band with the hero's face
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, y0 = 8, h = 62; ix = R(ix);
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6); L.fillStyle = COL.redD; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#A3202E'; for (var i = 0; i < 11; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var bx = ix + 18 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0); L.fillStyle = COL.ink; L.fillRect(bx - 2, y0 + 2, 28 * 2 + 4, h - 4);
    P.draw(L, hero, bx, y0 + 3, { size: 'bust', k: 2 });
  }
  function masterCutin(L, age) {   // the master's own cut-in: the screen splits, the fruit and the cutlass slam together and fuse
    var q = eo(age / 140), out = age > 780 ? ei((age - 780) / 120) : 0, y0 = 10, h = 80, mid = W / 2;
    L.fillStyle = COL.ink; L.fillRect(0, y0 - 3 - R(out * 100), W, h + 6);
    L.fillStyle = COL.mythD; L.fillRect(R(lerp(-W / 2, 0, q)), y0 - R(out * 100), W / 2, h); L.fillStyle = '#1A2A6A'; L.fillRect(R(lerp(W, W / 2, q)), y0 - R(out * 100), W / 2, h);
    var yy = y0 + 8 - R(out * 100);
    L.fillStyle = COL.myth; for (var i = 0; i < 10; i++) { var sx = ((i * 53 + age * 1.3) % (W + 60)) - 30; L.fillRect(R(sx), yy + (i * 17) % (h - 16), 24 + (i * 7) % 26, 2); }
    var meet = clamp((age - 160) / 140, 0, 1), fx2 = lerp(-40, mid - 40, eo(meet)), wx = lerp(W + 10, mid + 8, eo(meet));
    if (age < 330) { L.drawImage(iconCanvas('fruit', 0), R(fx2), yy + 18, 36, 36); L.drawImage(iconCanvas('cutlass', 0), R(wx), yy + 18, 36, 36); }
    else { var ph = Math.floor(age / 80); L.drawImage(iconCanvas('fused', ph), R(mid - 27), yy + 10, 54, 54); if (age < 380) { L.fillStyle = COL.pale; disc(L, mid, yy + 36, 30 - (age - 330) * 0.4); } }
    L.fillStyle = COL.ink; L.fillRect(18 - 2, yy - 2, 60, 64); P.draw(L, hero, 18, yy, { size: 'bust', k: 2 });
    L.fillStyle = COL.mythL; L.fillRect(0, y0 - R(out * 100), W, 1); L.fillRect(0, y0 + h - 1 - R(out * 100), W, 1);
  }
  function shoutCut(age, c) {
    var master = c.master, ix = master ? 0 : age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, sc = age > 90 && age < 150 ? 1.15 : 1, text = c.shout;
    if (master && age < 360) return; if (master && age > 780) return;
    D.save(); D.font = R((master ? 92 : 84) * sc) + "px 'Jersey 25', monospace"; D.textBaseline = 'middle'; D.textAlign = master ? 'center' : 'left';
    var tx = master ? W * K / 2 + 40 : R(ix * K) + 210, ty = master ? (10 + 80 + 26) * K : (8 + 31) * K;
    if (master) { D.fillStyle = COL.ink; D.fillRect(W * K / 2 - 340, ty - 52, 760, 104); }
    D.fillStyle = COL.ink; [[-6, 0], [6, 0], [0, -6], [0, 6], [6, 6]].forEach(function (d) { D.fillText(text, tx + d[0], ty + d[1]); });
    D.fillStyle = master ? COL.mythL : COL.gold; D.fillText(text, tx, ty); D.restore();
    S.words = text.split(' ').length;
  }
  function drawShout(T) {   // ordinary skills: a short shout above the action that slides in, holds, blinks away
    S.words = 0; var s = S.shout; if (!s || s.big) return; var a = T - s.T; if (a > 1100) return; if (a > 900 && (Math.floor(a / 60) & 1)) return;
    var Lz = lay(), x = (S.clip ? S.clip.dummy.x : Lz.FX) - 44 - 120, slide = a < 120 ? (1 - Math.floor(a / 40) / 3) * -60 : 0;
    D.save(); D.font = "48px 'Jersey 25', monospace"; D.textBaseline = 'middle'; var tx = R((x + slide) * K), ty = R((Lz.GY - 100) * K);
    tx = clamp(tx, 20, W * K - D.measureText(s.text).width - 20); ty = Math.max(40, ty);
    D.fillStyle = COL.ink; [[-4, 0], [4, 0], [0, -4], [0, 4], [4, 4]].forEach(function (d) { D.fillText(s.text, tx + d[0], ty + d[1]); });
    D.fillStyle = s.col; D.fillText(s.text, tx, ty); D.restore();
    S.words = s.text.split(' ').length;
  }

  /* ------------------------------------------------------------ the slots (UI on the world, whole art pixels) */
  var RECTS = [];
  function slotPicture(c, i, x, y, w, h, T, lit) {   // the slot's picture: the hero in the current evolution's final pose, small, with its colour
    var k = SK[i], L = S.m[i], cl = MINIS[i][L];
    rect(c, x, y, w, h, k.deep); c.fillStyle = COL.navy; for (var yy = y; yy < y + h; yy++) for (var xx = x + (yy & 1); xx < x + w; xx += 2) c.fillRect(xx, yy, 1, 1);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    var fp = cl.final, im = mini(fp.anim, fp.tick, fp.flip, 2, '');
    // the skill's mark behind the figure
    c.fillStyle = k.col;
    if (i === 0) { ring(c, x + w - 22, y + h / 2, 9, 1, 1, 1); c.fillStyle = k.edge; pline(c, x + w - 34, y + h / 2 + 2, x + w - 10, y + h / 2 - 4, 1); }
    if (i === 1) { c.fillStyle = k.edge; pline(c, x + w - 34, y + 6, x + w - 8, y + h - 6, 2); c.fillStyle = k.deep; pline(c, x + w - 34, y + 8, x + w - 8, y + h - 4, 1); }
    if (i === 2) { c.fillStyle = COL.tideD; disc(c, x + w - 18, y + h / 2, 7); c.fillStyle = COL.tide; disc(c, x + w - 17, y + h / 2, 5); c.fillStyle = COL.foam; disc(c, x + w - 15, y + h / 2 - 2, 1); }
    if (i === 3) { c.fillStyle = COL.gold; for (var r = 0; r < 8; r++) { var an = r * Math.PI / 4; pline(c, x + w - 18 + Math.cos(an) * 5, y + h / 2 + Math.sin(an) * 5, x + w - 18 + Math.cos(an) * 11, y + h / 2 + Math.sin(an) * 11, 1); } c.fillStyle = COL.pale; disc(c, x + w - 18, y + h / 2, 3); }
    c.drawImage(im, R(x + 30 - 50), R(y + h - 2 - 65));
    c.restore();
  }
  function iconBadge(c, id, x, y, T) { c.fillStyle = COL.ink; disc(c, x + 8, y + 8, 10); c.fillStyle = COL.plate; disc(c, x + 8, y + 8, 9); c.drawImage(iconCanvas(id, id === 'fruitglow' || id === 'fused' ? Math.floor(T / 180) & 3 : 0), x - 1, y - 1); }
  function pip(c, i, j, x, y, T, moving) {   // one mastery mark: earned = a small moving picture, next = the silhouette of its final pose, later = empty
    var k = SK[i], m = S.m[i], cl = MINIS[i][j + 1], pop = null;
    S.pops.forEach(function (p) { if (p.slot === i && p.pip === j && T - p.T < 420) pop = T - p.T; });
    if (j < m) {
      box(c, x, y, PW, PH, k.deep, k.col);
      var fr2 = moving ? cl.minis[Math.floor(T / 160) % cl.minis.length] : cl.final, im = mini(fr2.anim, fr2.tick, fr2.flip, 3, '');
      c.save(); c.beginPath(); c.rect(x + 2, y + 2, PW - 4, PH - 4); c.clip();
      if (pop !== null && pop < 160) c.drawImage(im, 0, 0, im.width, im.height, R(x + PW / 2 - 66), R(y + PH - 1 - 86 - 20), im.width * 2, im.height * 2);
      else c.drawImage(im, R(x + PW / 2 - 33), R(y + PH - 1 - 43 - 1));
      c.restore();
      if (pop !== null) { if (pop < 70) rect(c, x, y, PW, PH, '#FFFFFF'); c.fillStyle = k.col; ring(c, x + PW / 2, y + PH / 2, 6 + pop * 0.08, 2, 1, pop > 250 ? 0.5 : 1); c.fillStyle = k.edge; ring(c, x + PW / 2, y + PH / 2, 4 + pop * 0.12, 1, 1, 0.5); }
      if (moving) S.animMinis++;
    } else if (j === m) {
      box(c, x, y, PW, PH, '#2E3A70', COL.navyL);
      var f3 = cl.final, sil = mini(f3.anim, f3.tick, f3.flip, 3, S.sil === 'ghost' ? 'ghost' : 'dark');
      c.save(); c.beginPath(); c.rect(x + 2, y + 2, PW - 4, PH - 4); c.clip(); c.drawImage(sil, R(x + PW / 2 - 33), R(y + PH - 1 - 43 - 1)); c.restore();
    } else { box(c, x, y, PW, PH, COL.plate, '#232C58'); rect(c, x + PW / 2 - 1, y + PH / 2 - 1, 2, 2, COL.navyL); }
  }
  function slot(c, i, x, y, T) {
    var lit = S.clip && S.clip.slot === i && S.t < S.clip.realDur(), k = SK[i];
    box(c, x, y, SW, SH, COL.navy, lit && (Math.floor(T / 90) & 1) ? k.edge : lit ? k.col : COL.navyL);
    slotPicture(c, i, x + 2, y + 2, SW - 4, SH - 4, T, lit);
    iconBadge(c, k.src, x - 3, y - 3, T);
    RECTS.push({ x: x, y: y, w: SW, h: SH + PH + 2, slot: i });
  }
  function pips(c, i, x, y, T) { var gap = S.v === 'C' ? 1 : 4; PW = S.v === 'C' ? 20 : 22; var moving = PIP_ANIM === 'all' || (Math.floor(T / 1600) % 4) === i || (S.clip && S.clip.slot === i); for (var j = 0; j < 3; j++) pip(c, i, j, x + j * (PW + gap), y, T, moving); }
  function masterSlot(c, x, y, w, h, T) {
    var u = S.unlock, wig = S.wiggle !== undefined && T - S.wiggle < 300 ? (Math.floor((T - S.wiggle) / 40) & 1 ? 1 : -1) : 0, rattle = 0;
    if (u && T < u.breakAt && T > u.fillEnd) rattle = (Math.floor(T / 30) & 1) ? 1 : -1;
    x += wig + rattle;
    if (S.masterOn) {   // alive: a pink plate, the fused emblem, the hero in the master's final pose
      var pulse = Math.floor(T / 140) & 1;
      box(c, x, y, w, h, '#2A0818', pulse ? COL.myth : COL.mythL);
      c.save(); c.beginPath(); c.rect(x + 2, y + 2, w - 4, h - 4); c.clip();
      c.fillStyle = COL.mythD; for (var r = 0; r < 3; r++) { var rr = ((T / 30 + r * 10) % 30) + 4; ring(c, x + w / 2, y + h - 12, rr, 1, 0.4, 0.5); }
      var fp = MASTERMINI.final, mi = mini(fp.anim, fp.tick, fp.flip, 2, ''); c.drawImage(mi, R(x + w / 2 - 50 + 6), R(y + h - 4 - 65)); c.restore();
      iconBadge(c, 'fused', x - 3, y - 3, T);
      S.animMinis++;
    } else {
      box(c, x, y, w, h, '#160A1A', '#3A2440');
      var ic = [['fruit', 2], ['cutlass', 1]];
      ic.forEach(function (q, j) { var ix = x + 6 + j * (w / 2 - 2), iy = y + 6, lv = S.m[q[1]];
        if (u && T < u.fillEnd) lv = Math.min(3, S.m[q[1]] + Math.floor((T - u.T) / 140));
        if (u && T >= u.fillEnd) lv = 3;
        rect(c, ix - 1, iy - 1, 20, 20, COL.ink); rect(c, ix, iy, 18, 18, COL.plate); c.drawImage(iconCanvas(q[0], 0), ix, iy);
        for (var s = 0; s < 3; s++) { rect(c, ix - 1 + s * 7, iy + 21, 7, 5, COL.ink); rect(c, ix + s * 7, iy + 22, 5, 3, s < lv ? SK[q[1]].col : '#232C58'); } });
      var gp = u && T >= u.breakAt ? T - u.breakAt : -1;
      if (gp < 0) {   // two chains in an X and a lock
        [[x - 2, y + 4, x + w + 2, y + h - 4], [x + w + 2, y + 4, x - 2, y + h - 4]].forEach(function (ch) { var n = Math.ceil(Math.hypot(ch[2] - ch[0], ch[3] - ch[1]) / 5); for (var s2 = 0; s2 <= n; s2++) { var lx = lerp(ch[0], ch[2], s2 / n), ly = lerp(ch[1], ch[3], s2 / n); rect(c, lx - 3, ly - 2, 6, 5, COL.ink); rect(c, lx - 2, ly - 1, 4, 3, s2 & 1 ? '#8592A6' : '#BFC8D8'); if (s2 & 1) rect(c, lx - 1, ly, 2, 1, COL.ink); } });
        var lx2 = x + w / 2, ly2 = y + h / 2 + 2; rect(c, lx2 - 7, ly2 - 4, 14, 12, COL.ink); rect(c, lx2 - 6, ly2 - 3, 12, 10, '#8592A6'); rect(c, lx2 - 6, ly2 - 3, 12, 2, '#BFC8D8'); rect(c, lx2 - 5, ly2 - 10, 10, 7, COL.ink); rect(c, lx2 - 3, ly2 - 8, 6, 5, '#140C1C'); rect(c, lx2 - 4, ly2 - 9, 1, 6, '#8592A6'); rect(c, lx2 + 3, ly2 - 9, 1, 6, '#8592A6');
        rect(c, lx2 - 1, ly2, 2, 4, COL.myth);
      } else if (gp < 600) {   // the chains burst: links fly
        var rl = rng(5); for (var q2 = 0; q2 < 22; q2++) { var an = rl() * Math.PI * 2, sp = 60 + rl() * 140, s3 = gp / 1000; c.fillStyle = q2 & 1 ? '#BFC8D8' : '#8592A6'; dpx(c, x + w / 2 + Math.cos(an) * sp * s3, y + h / 2 + Math.sin(an) * sp * s3 + 300 * s3 * s3, gp > 400 ? 0.5 : 1, 3); }
        if (gp < 60) rect(c, x, y, w, h, COL.mythL); c.fillStyle = COL.myth; ring(c, x + w / 2, y + h / 2, 6 + gp * 0.1, 2, 1, gp > 300 ? 0.5 : 1);
      }
    }
    RECTS.push({ x: x, y: y, w: w, h: h, slot: 4 });
  }
  function drawUI(c, T) {
    RECTS = []; S.animMinis = 0; var Lz = lay();
    if (S.v === 'C') {   // the dummies are the slots: pips on the mat under each, the master dummy chained at the end
      Lz.dummies.forEach(function (dx, i) { pips(c, i, dx - 31, Lz.GY + 12, T); RECTS.push({ x: dx - 18, y: Lz.GY - 60, w: 36, h: 60 + 12 + PH, slot: i }); });
      var ms = Lz.master; masterSlotC(c, ms, T);
    } else {
      Lz.slots.forEach(function (p, i) { if (Lz.hang) { c.fillStyle = COL.ink; pline(c, p[0] + 12, p[1], p[0] + 37, p[1] - 12, 1); pline(c, p[0] + SW - 12, p[1], p[0] + 37, p[1] - 12, 1); rect(c, p[0] + 35, p[1] - 14, 4, 4, COL.gold); }
        slot(c, i, p[0], p[1], T); pips(c, i, p[0], p[1] + SH + 2, T); });
      var m = Lz.master; if (Lz.hang) { c.fillStyle = COL.ink; } masterSlot(c, m[0], m[1], m[2], m[3], T);
    }
  }
  function masterSlotC(c, ms, T) {   // C: the master is a fifth dummy wrapped in chains; its needs hang on a board beside it
    masterSlot(c, ms[0], ms[1], ms[2], ms[3], T);
    RECTS.push({ x: DUM[4].x - 18, y: GY - 60, w: 36, h: 60, slot: 4 });
  }
  function chainWrap(c, x, T) {   // C: the master dummy is wrapped in chains until it is unlocked
    var u = S.unlock; if (u && T >= u.breakAt) return; var sh = u && T > u.fillEnd ? ((Math.floor(T / 30) & 1) ? 1 : -1) : 0;
    for (var s = 0; s < 3; s++) { var y = GY - 50 + s * 13; for (var k = -16; k <= 16; k += 4) { var yy = y + R(k * 0.15); rect(c, x + k - 2 + sh, yy - 1, 5, 4, COL.ink); rect(c, x + k - 1 + sh, yy, 3, 2, (k / 4) & 1 ? '#8592A6' : '#BFC8D8'); } }
    rect(c, x - 6 + sh, GY - 30, 12, 11, COL.ink); rect(c, x - 5 + sh, GY - 29, 10, 9, '#8592A6'); rect(c, x - 1 + sh, GY - 27, 2, 4, COL.myth);
  }
  function chrome() {   // the lab switch (not part of the page): A B C and the silhouette kind, top right
    var x0 = W * K - 4 * 40 - 10, y0 = 8; D.save(); D.font = "28px 'Jersey 25', monospace"; D.textBaseline = 'top';
    ['A', 'B', 'C', S.sil === 'dark' ? '■' : '□'].forEach(function (s, i) { var on = i < 3 ? S.v === s : false; D.fillStyle = COL.ink; D.fillRect(x0 + i * 40, y0, 34, 32); D.fillStyle = on ? '#9C2A30' : '#131C40'; D.fillRect(x0 + i * 40 + 2, y0 + 2, 30, 28); D.fillStyle = on ? '#FFE9B0' : '#8FA3D8'; D.fillText(s, x0 + i * 40 + 10, y0 + 2); });
    D.restore(); S.chrome = { x: x0, y: y0 };
  }

  /* ------------------------------------------------------------ the loop */
  var DUM = [], IDLE_D, MINIS = [], MASTERMINI;
  function buildDummies() { var Lz = lay(); IDLE_D = new Dummy(Lz.FX); DUM = []; if (S.v === 'C') { Lz.dummies.forEach(function (x, i) { DUM.push(new Dummy(x, SK[i].src)); }); DUM.push(new Dummy(Lz.mdummy, 'fused')); } }
  function step(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now;
    if (!S.paused) {
      S.T += dt;
      if (S.travel) { S.travel.t += dt; if (S.travel.t >= S.travel.dur) { S.heroX = S.travel.to; S.travel = null; } }
      else if (S.clip) { var c = S.clip, t0 = S.t; S.t += dt; c.snd.forEach(function (e) { var r = c.realOf(e.g); if (r >= t0 && r < S.t) snd(e.n); }); if (S.t >= c.realDur()) { S.heroX = c.HX; S.clip = null; S.idleSince = S.T; } }
      if (S.pending && S.T >= S.pending.at) { var f = S.pending.fn; S.pending = null; f(); }
      autoplay();
    }
    render();
    if (S.touchAt !== null && S.firstFrame === null) { S.firstFrame = performance.now() - S.touchAt; S.lat.push(Math.round(S.firstFrame)); S.touchAt = null; }
    requestAnimationFrame(step);
  }
  var DEMO = [['p', 0], ['p', 1], ['p', 2], ['p', 3], ['m', 0], ['m', 1], ['m', 2], ['m', 1], ['m', 2], ['m', 3], ['u'], ['p', 0], ['m', 0], ['p', 3], ['m', 3], ['p', 4]];
  function autoplay() {
    if (!S.auto || S.clip || S.pending || S.travel) return;
    if (S.T - S.idleSince < (S.demo === 0 ? 1500 : 900)) return;
    if (S.T - S.userAt < AUTO_IDLE) return;
    var d = DEMO[S.demo % DEMO.length]; S.demo++; if (S.demo >= DEMO.length) S.demo = 11;
    if (d[0] === 'p') play(d[1]); else if (d[0] === 'm') master(d[1]); else unlockMaster();
  }
  S.userAt = -1e9;

  function warm(done) {
    var jobs = [], anims = ['idle', 'crouch', 'dash', 'jump', 'fall', 'land', 'downslash', 'palm', 'flurry_a', 'flurry_b', 'flurry_c', 'victory'];
    anims.forEach(function (an) { for (var i = 0; i < P.len(hero, an); i++) { jobs.push([an, i, false, '']); jobs.push([an, i, true, '']); } });
    for (var i = 0; i < P.len(hero, 'attack'); i++) { jobs.push(['attack', i, false, COL.cyan]); jobs.push(['attack', i, true, COL.cyan]); }
    var n = 0, bar = document.getElementById('load');
    (function stp() { var t0 = performance.now(); while (n < jobs.length && performance.now() - t0 < 30) { var j = jobs[n++]; spr(hero, j[0], j[1], j[2], j[3], ''); } if (bar) bar.style.width = (100 * n / jobs.length) + '%'; if (n < jobs.length) setTimeout(stp, 0); else done(); })();
  }
  function buildMinis() { MINIS = []; for (var i = 0; i < 4; i++) { MINIS.push([]); for (var L = 0; L < 4; L++) MINIS[i].push(BUILD[i](L)); } MASTERMINI = bMaster(); }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    disp = document.getElementById('c'); D = disp.getContext('2d'); D.imageSmoothingEnabled = false;
    WC = mk(W, H); X = WC.getContext('2d'); ACT = mk(W, H); A = ACT.getContext('2d'); INK = mk(W, H); IK = INK.getContext('2d'); NUM = mk(W, H); NB = NUM.getContext('2d');
    var q = new URLSearchParams(location.search); S.v = (q.get('v') || 'A').toUpperCase(); if (!LAY[S.v]) S.v = 'A'; S.sil = q.get('sil') === 'ghost' ? 'ghost' : 'dark'; S.auto = q.get('auto') !== '0';
    setLayout(); buildDummies(); buildMinis();
    warm(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; TOY.ready = true; S.idleSince = S.T; requestAnimationFrame(step); });
    disp.addEventListener('pointerdown', function (e) {
      var r = disp.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W * K, sy = (e.clientY - r.top) / r.height * H * K, now = performance.now(); S.userAt = S.T;
      if (S.chrome && sy >= S.chrome.y && sy < S.chrome.y + 32 && sx >= S.chrome.x) { var b = Math.floor((sx - S.chrome.x) / 40); if (b < 3) TOY.variant('ABC'[b]); else TOY.sil(S.sil === 'dark' ? 'ghost' : 'dark'); return; }
      var ax = sx / K, ay = sy / K; for (var i = RECTS.length - 1; i >= 0; i--) { var rc = RECTS[i]; if (ax >= rc.x && ax < rc.x + rc.w && ay >= rc.y && ay < rc.y + rc.h) { play(rc.slot, now); return; } }
    });
    window.addEventListener('keydown', function (e) { S.userAt = S.T; var k = e.key.toUpperCase(); if ('ABC'.indexOf(k) >= 0 && k.length === 1) TOY.variant(k); if (k === 'S') TOY.sil(S.sil === 'dark' ? 'ghost' : 'dark'); if ('12345'.indexOf(k) >= 0 && k.length === 1) play(+k - 1); if (k === 'M' && S.clip) master(S.clip.slot); if (k === 'U') unlockMaster(); });
  }

  /* ------------------------------------------------------------ the API */
  TOY.variant = function (n, sil) { if (typeof n === 'number') n = 'ABC'[n] || 'A'; n = String(n || 'A').toUpperCase(); if (!LAY[n]) return S.v; S.v = n; S.clip = null; S.travel = null; setLayout(); buildDummies(); buildMinis(); if (sil) TOY.sil(sil); return S.v; };
  TOY.sil = function (s) { S.sil = s === 'ghost' ? 'ghost' : 'dark'; return S.sil; };
  TOY.play = function (slot) { S.userAt = S.T; return play(slot); };
  TOY.master = function (slot) { S.userAt = S.T; return master(slot); };
  TOY.unlockMaster = function () { S.userAt = S.T; return unlockMaster(); };
  TOY.auto = function (on) { S.auto = !!on; return S.auto; };
  TOY.pause = function () { S.paused = true; }; TOY.resume = function () { S.paused = false; };
  TOY.state = S;
  /* for strips: set mastery directly, seek a slot's clip at a real ms (paused), list its key moments */
  TOY.set = function (o) { if (o.m) S.m = o.m.slice(); if (o.masterOn !== undefined) S.masterOn = o.masterOn; if (o.unlock === null) S.unlock = null; S.pops = []; S.clip = null; S.shout = null; S.travel = null; S.heroX = lay().HX; render(); };
  TOY.seek = function (slot, L, realMs, dIdx) { S.paused = true; var keep = S.m[slot]; var c = slot === 4 ? clipFor(4, 3) : (S.m[slot] = L, clipFor(slot, L, slot)); if (slot !== 4) S.m[slot] = keep; S.clip = c; S.t = realMs; S.travel = null; S.heroX = c.HX; S.shout = { text: slot === 4 ? MASTER_NAME : SK[slot].names[L], T: S.T - Math.min(realMs, 300), big: slot >= 3, col: slot === 4 ? COL.myth : SK[slot].col }; render(); return c.warp(realMs); };
  TOY.keys = function (slot, L) { var c = slot === 4 ? clipFor(4, 3) : clipFor(slot, L, slot); return c.keys.map(function (g) { var g0 = Math.floor(g), fr = g - g0, st = c.stops.filter(function (x) { return x.s === g0; })[0]; return Math.round(c.realOf(g0) + (fr && st ? fr * st.d : 0)); }); };
  TOY.info = function (slot, L) { var c = slot === 4 ? clipFor(4, 3) : clipFor(slot, L, slot); return { real: Math.round(c.realDur()), hits: c.dummy.hits.length, name: slot === 4 ? MASTER_NAME : SK[slot].names[L] }; };
  TOY.at = function (T) { S.T = T; render(); };   // set the global clock (pip animations, unlock) and draw
  TOY.rects = function () { return RECTS.slice(); };
  TOY.errorsPeople = function () { return P ? P.errors.slice() : []; };

  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
