/* ANIMATION DOJO engine (copied from animlab/lab.js and extended, brief 007).
   Every clip is a pure function of (clip, time). Beats are in game ms; time segments stretch real time:
   a hit-stop (game frozen for d real ms) or slow motion (a game span played at a rate < 1).
   World: 256 x 144 art px shown at 5x. New here: time segments, camera zoom by whole numbers, scene palettes
   (pre-made recoloured backgrounds), death kinds, cut-in styles, name shouts, paint hooks per clip.
   Clip files register with DJ.def(clip, variant, builder). window.DJ exposes the parts. */
(function () {
  'use strict';
  var W = 256, H = 144, K = 5, GY = 126, HX = 92, FX = 136;
  var P, SPR = {}, FOES = {}, MATES = {};
  var D, wc, X, lo, L;
  var TRAIL = '#5FD4FF', MATE_TRAIL = '#FFB03C';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8',
    vio: '#7A3FD0', vioL: '#C9A0FF', vioD: '#3A1E6C', grn: '#3FBF5F', grnL: '#B8F07C', grnD: '#1E6A3A', sea: '#2FA4C8', seaL: '#9FE8FF', seaD: '#1B4E8A', white: '#FFFFFF', pink: '#FF6FA8', blk: '#06040C' };

  /* ------------------------------------------------------------ helpers */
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

  /* ------------------------------------------------------------ sprites (feet at 100, 130 of a 200 x 150 canvas). h.half = drawn at stage size then halved (bosses) */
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
  /* 2026-12-15 brief 084 (GPU cost): every sprite is painted and post-processed on ONE CPU-side scratch canvas (willReadFrequently), then copied
     once into its own cached canvas. No read-back from a GPU canvas, same pixels. The base sprite carries its pixel box: c.bb = { t, l, r } (alpha > 60), or null if empty */
  var SC = null, SG = null;
  function scratch() { if (!SC) { SC = document.createElement('canvas'); SC.width = 200; SC.height = 150; SG = SC.getContext('2d', { willReadFrequently: true }); } SG.setTransform(1, 0, 0, 1, 0, 0); SG.globalCompositeOperation = 'source-over'; SG.globalAlpha = 1; SG.imageSmoothingEnabled = false; SG.clearRect(0, 0, 200, 150); return SG; }
  function spr(h, anim, tick, flip, trail, mode, nw) {
    var key = h.id + (h.half ? 'H' : '') + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (nw ? 1 : 0) + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    var base = mode ? spr(h, anim, tick, flip, trail, '', nw) : null;   // made first: it uses the scratch canvas too
    var c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'), w = scratch(); g.imageSmoothingEnabled = false;
    if (!mode) {
      if (h.half) { var big = document.createElement('canvas'); big.width = 400; big.height = 300; var bg = big.getContext('2d', { willReadFrequently: true }); bg.imageSmoothingEnabled = false; P.draw(bg, h, 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip }); w.drawImage(halve(big), 0, 0); }
      else P.draw(w, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined, noWeapon: nw ? true : undefined });
      w.setTransform(1, 0, 0, 1, 0, 0); w.globalCompositeOperation = 'source-over'; w.globalAlpha = 1;
      var bd = w.getImageData(0, 0, 200, 150).data, t = 999, l = 999, r = -1, y, x;
      for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) if (bd[(y * 200 + x) * 4 + 3] > 60) { if (y < t) t = y; if (x < l) l = x; if (x > r) r = x; }
      c.bb = r >= 0 ? { t: t, l: l, r: r } : null;
    } else {
      w.drawImage(base, 0, 0);
      var m = mode.split(':');
      if (m[0] === 'fill' || m[0] === 'ghost' || m[0] === 'edge') { w.globalCompositeOperation = 'source-in'; w.fillStyle = m[1]; w.fillRect(0, 0, 200, 150); }
      if (m[0] === 'tint') { w.globalCompositeOperation = 'source-atop'; w.globalAlpha = +m[2]; w.fillStyle = m[1]; w.fillRect(0, 0, 200, 150); }
      w.globalCompositeOperation = 'source-over'; w.globalAlpha = 1;
      if (m[0] === 'ghost') { var lv = +m[2], im = w.getImageData(0, 0, 200, 150), d = im.data; for (var yy0 = 0; yy0 < 150; yy0++) for (var xx0 = 0; xx0 < 200; xx0++) if (!dith(lv, xx0, yy0)) d[(yy0 * 200 + xx0) * 4 + 3] = 0; w.putImageData(im, 0, 0); }
      if (m[0] === 'edge') { var ie = w.getImageData(0, 0, 200, 150), de = ie.data, keep = new Uint8Array(200 * 150); for (var yy = 1; yy < 149; yy++) for (var xx = 1; xx < 199; xx++) { var o = (yy * 200 + xx) * 4; if (de[o + 3] && (!de[o - 1] || !de[o + 7] || !de[o - 797] || !de[o + 803])) keep[yy * 200 + xx] = 1; } for (var q = 0; q < 200 * 150; q++) if (!keep[q]) de[q * 4 + 3] = 0; w.putImageData(ie, 0, 0); }
      if (m[0] === 'tint') { var im2 = w.getImageData(0, 0, 200, 150), d2 = im2.data; for (var i = 3; i < d2.length; i += 4) d2[i] = d2[i] > 60 ? 255 : 0; w.putImageData(im2, 0, 0); }
    }
    g.drawImage(SC, 0, 0);
    SPR[key] = c; return c;
  }
  /* o = { anim, tick, x, y, flip, trail, sx, sy, rot, mode, outline, nw, clipY: [top, bottom] (art rows of the sprite canvas) , dx2, dy2 } */
  function fig(c, h, o) {
    var x = R(o.x), y = R(o.y === undefined ? GY : o.y), sx = o.sx || 1, sy = o.sy || 1, img;
    if (o.outline) { img = spr(h, o.anim, o.tick, o.flip, o.trail, 'fill:' + o.outline, o.nw); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { draw1(c, img, x + d[0], y + d[1], sx, sy, o.rot, o.clipY); }); }
    img = spr(h, o.anim, o.tick, o.flip, o.trail, o.mode || '', o.nw);
    draw1(c, img, x, y, sx, sy, o.rot, o.clipY);
  }
  function draw1(c, img, x, y, sx, sy, rot, clipY) {
    if (clipY) { var t = clipY[0], b = clipY[1]; c.drawImage(img, 0, t, 200, b - t, x - 100, y - 130 + t, 200, b - t); return; }
    if (sx === 1 && sy === 1 && !rot) { c.drawImage(img, x - 100, y - 130); return; }
    c.save();
    if (rot) { c.translate(x, y - 28); c.rotate(rot); c.scale(sx, sy); c.drawImage(img, -100, -102); }
    else { c.translate(x, y); c.scale(sx, sy); c.drawImage(img, -100, -130); }
    c.restore();
  }

  /* ------------------------------------------------------------ pixel digits (3 x 5) */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', 'x': '000101010101000', ',': '000000000010100', '!': '010010010000010' };
  function digits(c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2);
    x = R(x); y = R(y);
    c.fillStyle = COL.ink; for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
        var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
        if (pass === 0) { var ow = s >= 3 ? 2 : 1; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); }
        else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
    }
  }

  /* ------------------------------------------------------------ a clip. Time segments: { s (game ms), len (game ms), real (real ms), kind } */
  function Clip(name, cap) { this.name = name; this.cap = cap; this.foes = []; this.fx = []; this.nums = []; this.segs = []; this.shakes = []; this.flashes = []; this.keys = []; this.kills = []; this.cutins = []; this.shouts = []; this.words = []; this.dur = 1000; this.hero = function (g) { return idle(g); }; this.more = []; }
  Clip.prototype.stop = function (g, d, kind) { this.segs.push({ s: g, len: 0, real: d, kind: kind || 'hit' }); this.segs.sort(function (a, b) { return a.s - b.s; }); };
  Clip.prototype.slow = function (g, len, rate) { this.segs.push({ s: g, len: len, real: len / rate, kind: 'slow' }); this.segs.sort(function (a, b) { return a.s - b.s; }); };
  Object.defineProperty(Clip.prototype, 'stops', { get: function () { return this.segs; } });
  Clip.prototype.realOf = function (g) { var acc = 0; for (var i = 0; i < this.segs.length; i++) { var s = this.segs[i]; if (s.len === 0) { if (s.s < g) acc += s.real; } else if (g >= s.s + s.len) acc += s.real - s.len; else if (g > s.s) acc += (g - s.s) * (s.real / s.len - 1); } return g + acc; };
  Clip.prototype.warp = function (t) { var acc = 0; for (var i = 0; i < this.segs.length; i++) { var s = this.segs[i], a = s.s + acc; if (t < a) break; if (t < a + s.real) return s.len === 0 ? s.s : s.s + (t - a) * s.len / s.real; acc += s.real - s.len; } return t - acc; };
  Clip.prototype.stopAt = function (t) { var acc = 0; for (var i = 0; i < this.segs.length; i++) { var s = this.segs[i], a = s.s + acc; if (t >= a && t < a + s.real) return s.len === 0 ? { st: s, age: t - a } : null; acc += s.real - s.len; } return null; };
  Clip.prototype.slowAt = function (t) { var acc = 0; for (var i = 0; i < this.segs.length; i++) { var s = this.segs[i], a = s.s + acc; if (t >= a && t < a + s.real && s.len > 0) return { st: s, age: t - a, u: (t - a) / s.real }; acc += s.real - s.len; } return null; };
  Clip.prototype.realDur = function () { return this.realOf(this.dur + 0.001); };
  /* one hit: o = { dmg, size, kb, stop, shake, star, col, sparks, dir, kill, launch:[vx,vy,spin], num:[dx,dy], death: kind, white, plate } */
  Clip.prototype.hit = function (foe, g, o) {
    o = o || {}; var pp = foe.posAt(g), cx = pp.x - 6, cy = GY - (foe.half ? 50 : 30) + (pp.y - GY);
    foe.hits.push({ g: g, kb: o.kb === undefined ? 4 : o.kb, wd: o.white === undefined ? 50 : o.white });
    if (o.stop) this.stop(g, o.stop);
    if (o.shake) this.shakes.push({ g: g, amp: o.shake, dur: o.shakeDur || (o.shake * 50 + 60), dir: o.dir || 'x' });
    if (o.star !== 0) this.fx.push({ type: 'star', g0: g, x: cx + (o.sx || 0), y: cy + (o.sy || 0), L: o.star || 9, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) this.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg) { var ns = o.size || 2, top = pp.y - (foe.half ? 100 : 64); this.nums.push({ g0: g, x: cx + 8 + (o.num ? o.num[0] : 0), y: Math.max(4 + ns * 2.5, top - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(o.dmg), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 800 : 560), plate: o.plate, tilt: o.tilt, count: o.count, from: o.countFrom, to: o.dmg }); }
    if (o.kill) { foe.death = { g: g, vx: o.launch ? o.launch[0] : 260, vy: o.launch ? o.launch[1] : -260, spin: o.launch ? o.launch[2] : 9, kind: o.death || 'launch', fall: o.fall }; this.kills.push(g); }
  };
  Clip.prototype.shoutAt = function (g, text, o) { o = o || {}; this.shouts.push({ g: g, text: text, col: o.col || COL.gold, band: o.band || COL.redD, dur: o.dur || 520, big: o.big, y: o.y }); };
  Clip.prototype.word = function (g, text, o) { o = o || {}; this.words.push({ g: g, text: text, x: o.x || 128, y: o.y || 40, col: o.col || COL.gold, sh: o.sh || COL.redD, size: o.size || 60, dur: o.dur || 600, tilt: o.tilt || 0 }); };

  function idle(g, x) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x }; }

  /* a foe: slides in fast, reacts to hits, dies by its death kind */
  function Foe(h, x, enter, slide) { this.h = h; this.half = !!h.half; this.x = x; this.enter = enter; this.slide = slide || 200; this.hits = []; this.death = null; this.scorch = null; this.lift = null; this.oldWalk = 0; this.pose = null; }
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90); } return o; };
  Foe.prototype.posAt = function (g) {
    var x, y = GY, rot = 0, a;
    if (this.oldWalk) { x = Math.max(this.x, W + 14 - (g - this.enter) * this.oldWalk / 1000); }
    else { a = (g - this.enter) / this.slide; x = lerp(W + (this.half ? 60 : 24), this.x, eo(a)); }
    x += this.kbAt(g);
    if (this.lift) y += this.lift(g);
    var d = this.death;
    if (d && g >= d.g && !d.inPlace) {
      var s = (g - d.g) / 1000;
      if (d.kind === 'bounce') { var t1 = 0.28; if (s < t1) { x += d.vx * s; y += d.vy * s + 0.5 * 1800 * s * s; } else { var s2 = s - t1, x1 = d.vx * t1, vy2 = -(d.vy + 1800 * t1) * 0.35; x += x1 + d.vx * 0.45 * s2; y = Math.min(GY, GY + vy2 * s2 + 0.5 * 1800 * s2 * s2); } rot = 0; }
      else if (d.kind === 'sink') { y = GY + 70 * ei(Math.min(1, s / 0.45)); }
      else if (d.kind === 'star') { x += d.vx * s * 1.3; y += d.vy * s * 1.3; rot = d.spin * s; }
      else { x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; rot = d.spin * s; if (y > GY && d.vy > 0) y = GY; }
    }
    return { x: x, y: y, rot: rot };
  };
  Foe.prototype.visible = function (g) { if (g < this.enter) return false; var d = this.death; if (d && g >= d.g) { if (d.fall && g - d.g > d.fall) return false; var p = this.posAt(g); if (p.x > W + 60 || p.y > H + 60 || p.y < -80 || p.x < -60) return false; } return true; };

  /* ------------------------------------------------------------ effects (type -> painter). Add your own with DJ.fxType(name, fn(c, f, a, u, g)) */
  var FXT = {};
  function drawFx(c, f, g, t) {
    var a = g - f.g0; if (f.real && t >= 0 && f.clip) a = t - f.clip.realOf(f.g0);
    if (a < 0 || a > (f.life || 300)) return;
    var fn = FXT[f.type]; if (fn) fn(c, f, a, a / (f.life || 300), g);
  }
  FXT.arc = function (c, f, a) {   // a crescent: sweeps open in 2 frames, holds, thins away
    var i, rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (f.life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
    for (i = 0; i <= N; i++) { var q = i / N; if (q > rev) break; var ang = f.a0 + (f.a1 - f.a0) * q, th = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, q / rev)) * thin)), co = Math.cos(ang), si = Math.sin(ang);
      for (var dd = 0; dd < th; dd++) { c.fillStyle = dd === 0 ? (f.edge || COL.cyanL) : dd >= th - 1 && th > 2 ? (f.deep || COL.cyanD) : (f.col || COL.cyan); if (thin < 0.4 && !dith(0.5, R(f.x + co * (f.r - dd)), R(f.y + si * (f.r - dd)))) continue; px(c, f.x + co * (f.r - dd), f.y + si * (f.r - dd) * (f.sq || 1)); } }
  };
  FXT.line = function (c, f, a) {  // the delayed slash: a hair line, then a thick cut, then it thins
    var len = a < 40 ? eo(a / 40) : 1, w = a < 40 ? 1 : a < 110 ? (f.w || 3) : a < 170 ? 2 : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len, lv = a > 170 ? 0.5 : 1;
    if (f.grow) { mx = f.x0 + hx; my = f.y0 + hy; }
    c.fillStyle = f.deep || COL.cyanD; pline(c, mx - hx, my - hy + 1, mx + hx, my + hy + 1, w, lv);
    c.fillStyle = f.col || COL.cyanL; pline(c, mx - hx, my - hy, mx + hx, my + hy, w, lv);
  };
  FXT.star = function (c, f, a) {  // impact star: 4 long spikes, 4 short, big for 2 frames then shrinks
    var sc = a < 33 ? 1.25 : a < 70 ? 1 : 1 - (a - 70) / (f.life - 70), Lg = f.L * sc, Ws = Math.max(1, R(f.L / 4 * sc));
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg, Ws, f.col, a); });
    [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg * 0.5, Math.max(1, Ws - 1), f.col, a); });
    c.fillStyle = a < 33 ? COL.pale : f.col; disc(c, f.x, f.y, Math.max(1, Ws), 1);
  };
  FXT.ring = function (c, f, a, u) { var r2 = lerp(f.r0, f.r1, eo(u)), th2 = Math.max(1, R((f.th || 3) * (1 - u))); c.fillStyle = f.col; ring(c, f.x, f.y, r2, th2, f.sq || 1, u > 0.7 ? 0.5 : 1); if (f.col2 && r2 > 3) { c.fillStyle = f.col2; ring(c, f.x, f.y, r2 - th2, 1, f.sq || 1, u > 0.6 ? 0.5 : 1); } };
  FXT.parts = FXT.debris = function (c, f, a, u) {
    var rr = rng(f.seed), lv = u > 0.75 ? 0.5 : 1;
    for (var i = 0; i < f.n; i++) {
      var an = lerp(f.ang[0], f.ang[1], rr()), sp = lerp(f.spd[0], f.spd[1], rr()), col = f.cols[Math.floor(rr() * f.cols.length)], sz = f.size + (rr() < 0.3 ? 1 : 0), s = a / 1000, vx = Math.cos(an) * sp, vy = Math.sin(an) * sp;
      var x = f.x + vx * s, y = f.y + vy * s + 0.5 * f.grav * s * s;
      if (f.type === 'debris' && y > GY) { var tHit = s * 0.6; y = GY - Math.abs(Math.sin(s * 9)) * 6 * (1 - u); x = f.x + vx * tHit + vx * 0.25 * (s - tHit); }
      c.fillStyle = col;
      if (f.streak && a < 140) { var vy2 = vy + f.grav * s; pline(c, x, y, x - vx * f.streak, y - vy2 * f.streak, sz, lv); }
      else dpx(c, x, y, lv, sz);
    }
  };
  FXT.dust = function (c, f, a, u) { var rd = rng(f.seed); for (var i = 0; i < f.n; i++) { var dx = (rd() - 0.3) * 10 * f.dir, rise = rd() * 5, r0 = 1 + rd() * 2, sp2 = 14 + rd() * 26; c.fillStyle = i % 3 ? COL.dust : COL.dustD; disc(c, f.x + dx + f.dir * sp2 * eo(u) * 1.2, f.y - 2 - rise * u - 3 * eo(u), r0 + 3 * eo(u), u < 0.45 ? 1 : u < 0.7 ? 0.75 : 0.5); } };
  FXT.gather = function (c, f, a, u) {   // charge: sparks pulled into a point
    var rg = rng(f.seed), cs = f.cols || [COL.pale, COL.fire, COL.orange];
    for (var i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an2 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue;
      var d2 = rad * (1 - ei(q2)), gx = f.x + Math.cos(an2) * d2, gy = f.y + Math.sin(an2) * d2; c.fillStyle = cs[i % cs.length]; pline(c, gx, gy, f.x + Math.cos(an2) * (d2 + 6), f.y + Math.sin(an2) * (d2 + 6), 2); }
    c.fillStyle = cs[1]; disc(c, f.x, f.y, 1 + 3 * u, 1); c.fillStyle = cs[0]; disc(c, f.x, f.y, 1 + 1.5 * u, 1);
    if ((Math.floor(a / 50) & 1) && u > 0.5) { c.fillStyle = cs[2]; ring(c, f.x, f.y, 10 * (1 - u) + 5, 1, 1, 1); }
  };
  FXT.ball = function (c, f, a) {    // a projectile with a pixel trail; cols = [dark, mid, light, core]
    var q3 = clamp(a / f.dur, 0, 1), bx = lerp(f.x0, f.x1, q3), by = lerp(f.y0, f.y1, q3) - (f.arc || 0) * Math.sin(Math.PI * q3), cs = f.cols || [COL.redD, COL.red, COL.orange, COL.fire], r = f.r || 7;
    if (q3 >= 1) return;
    for (var i = 5; i >= 1; i--) { var tq = Math.max(0, q3 - i * 0.07); c.fillStyle = i > 3 ? cs[0] : i > 1 ? cs[1] : cs[2]; disc(c, lerp(f.x0, f.x1, tq), lerp(f.y0, f.y1, tq) - (f.arc || 0) * Math.sin(Math.PI * tq) + ((i * 3 + Math.floor(a / 33)) % 3 - 1), r * (5 - i * 0.7) / 7, i > 3 ? 0.5 : 1); }
    c.fillStyle = cs[1]; disc(c, bx, by, r, 1); c.fillStyle = cs[2]; disc(c, bx + 1, by, r * 0.7, 1); c.fillStyle = cs[3]; disc(c, bx + 2, by, r * 0.4, 1); c.fillStyle = COL.pale; disc(c, bx + 3, by, 1, 1);
  };
  FXT.pillar = function (c, f, a, u) {  // eruption column out of the deck; cols dark -> light
    var hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (f.life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u), rp = rng(f.seed + Math.floor(a / 40)), cs = f.cols || [COL.redD, COL.red, COL.orange, COL.fire];
    [[cs[0], 1], [cs[1], 0.8], [cs[2], 0.55], [cs[3], 0.3]].forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R((f.base || GY) - hh), 2, R(hh)); } });
  };
  FXT.speed = function (c, f, a, u) { var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL; var dir = f.dir || 1; for (var i = 0; i < f.n; i++) { var yy = lerp(f.y0, f.y1, rs()), l2 = 20 + rs() * 50, xs = lerp(f.x0, f.x1, ((rs() + u * 2.2 * dir) % 1 + 1) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xs), R(yy))) c.fillRect(R(xs), R(yy), R(l2), 1); } };
  FXT.vspeed = function (c, f, a, u) { var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL; for (var i = 0; i < f.n; i++) { var xx = lerp(f.x0, f.x1, rs()), l2 = 14 + rs() * 40, ys = lerp(-40, H, ((rs() + u * 2.5 * (f.dir || 1)) % 1 + 1) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xx), R(ys))) c.fillRect(R(xx), R(ys), 1, R(l2)); } };
  FXT.smoke = function (c, f, a, u, g) { var foe = f.foe; for (var i = 0; i < 10; i++) { var sg = f.g0 + i * 45; if (g < sg || g - sg > 420) continue; var sa = (g - sg) / 420, fp = foe.posAt(sg); c.fillStyle = i & 1 ? COL.smoke : COL.smokeL; disc(c, fp.x - 6 + (i % 3) * 5, fp.y - 40 - sa * 26, 2 + 4 * sa, sa < 0.5 ? 1 : sa < 0.75 ? 0.5 : 0.25); } };
  FXT.puff = function (c, f, a, u) { var rd = rng(f.seed), cs = f.cols || [COL.smokeL, COL.smoke]; for (var i = 0; i < f.n; i++) { var an = rd() * Math.PI * 2, dd = (f.r || 12) * eo(u) * (0.5 + rd() * 0.6); c.fillStyle = cs[i % cs.length]; disc(c, f.x + Math.cos(an) * dd, f.y + Math.sin(an) * dd * 0.7 - u * 6, (2 + rd() * 3) * (1 - u * 0.6) + 1, u < 0.55 ? 1 : u < 0.8 ? 0.5 : 0.25); } };
  FXT.glint = function (c, f, a) { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40), s = f.s || 5; c.fillStyle = f.col || COL.pale; pline(c, f.x - s * gs, f.y, f.x + s * gs, f.y, 1); pline(c, f.x, f.y - s * gs, f.x, f.y + s * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); };
  FXT.bolt = function (c, f, a, u) {   // lightning from the sky to (x, y): jagged, redrawn every 33 ms
    var rb = rng(f.seed + Math.floor(a / 33)), x = f.x + (rb() - 0.5) * 10, y = f.top || -4, n = 9, i, pts = [[x, y]];
    for (i = 1; i <= n; i++) pts.push([lerp(x, f.x, i / n) + (i < n ? (rb() - 0.5) * 16 : 0), lerp(y, f.y, i / n)]);
    var w = a < 60 ? (f.w || 3) : a < 120 ? 2 : 1;
    for (i = 0; i < n; i++) { c.fillStyle = f.deep || COL.vio; pline(c, pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], w + 2, u > 0.7 ? 0.5 : 1); }
    for (i = 0; i < n; i++) { c.fillStyle = f.col || COL.pale; pline(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, u > 0.7 ? 0.5 : 1); }
  };
  FXT.crack = function (c, f, a, u) {  // deck cracks: lines out from (x, GY), squashed, stay a while
    var rc = rng(f.seed), lv = u > 0.8 ? 0.5 : 1, grow = eo(a / 60);
    for (var i = 0; i < (f.n || 5); i++) { var an = Math.PI * (0.05 + 0.9 * (i + rc() * 0.6) / (f.n || 5)), L2 = (f.r || 30) * (0.6 + rc() * 0.5) * grow, mx = f.x + Math.cos(an) * L2 * 0.5 + (rc() - 0.5) * 6, my = (f.y || GY) + Math.sin(an) * L2 * 0.18;
      c.fillStyle = f.col || COL.woodD; pline(c, f.x, f.y || GY, mx, my, 1, lv); pline(c, mx, my, f.x + Math.cos(an) * L2, (f.y || GY) + Math.sin(an) * L2 * 0.3, 1, lv);
      if (f.glow) { c.fillStyle = f.glow; px(c, mx, my); } }
  };
  FXT.wave = function (c, f, a, u) {   // a curling wall of water rolling from x0 to x1: a steep front, a white lip that curls over, foam
    var q = clamp(a / f.dur, 0, 1.4), x = lerp(f.x0, f.x1, eo(Math.min(1, q))), h = f.h * (q < 1 ? eo(Math.min(1, q * 1.6)) : 1 - (q - 1) / 0.4), dir = f.x1 > f.x0 ? 1 : -1;
    if (h <= 1) return;
    for (var dx = -6; dx < f.w; dx += 1) { var k = dx / f.w, prof = dx < 0 ? 0 : Math.pow(1 - k, 0.6) * Math.min(1, dx / 6 + 0.35), hh = h * prof, xx = R(x - dx * dir), rr2 = rng(xx * 3 + Math.floor(a / 50));
      if (hh <= 0) continue; c.fillStyle = COL.seaD; c.fillRect(xx, R(GY - hh), 1, R(hh) + 2); c.fillStyle = COL.sea; c.fillRect(xx, R(GY - hh), 1, R(hh * 0.62)); c.fillStyle = COL.seaL; c.fillRect(xx, R(GY - hh), 1, 2 + (rr2() < 0.3 ? 1 : 0));
      if (rr2() < 0.18) { c.fillStyle = COL.white; c.fillRect(xx, R(GY - hh * (0.2 + rr2() * 0.7)), 1, 1); } }
    var lip = h * 0.35; c.fillStyle = COL.seaL; for (var j = 0; j < 10; j++) { var t2 = j / 9, lx = x + dir * (lip * Math.sin(t2 * 2.6)), ly = GY - h + lip * (1 - Math.cos(t2 * 2.6)); c.fillRect(R(lx) - 1, R(ly) - 1, 3, 3); }
    c.fillStyle = COL.white; for (j = 0; j < 10; j++) { var t3 = j / 9; px(c, x + dir * (lip * Math.sin(t3 * 2.6)), GY - h - 1 + lip * (1 - Math.cos(t3 * 2.6)), 2, 1); }
    var rf = rng(Math.floor(a / 40)); for (j = 0; j < 8; j++) { c.fillStyle = j & 1 ? COL.white : COL.seaL; px(c, x + dir * (lip + 2 + rf() * 8), GY - h * (0.3 + rf() * 0.7), 2, 2); }
  };
  FXT.beam = function (c, f, a, u) {   // a horizontal beam from x0 to x1 at y: grows in 40 ms, holds, thins; cols [outer, mid, core]
    var grow = eo(a / 40), x1 = lerp(f.x0, f.x1, grow), th = (f.th || 10) * (a < f.life - 100 ? 1 : (f.life - a) / 100), cs = f.cols || [COL.vioD, COL.vio, COL.vioL, COL.pale], wob = (Math.floor(a / 33) & 1);
    for (var i = 0; i < cs.length; i++) { var t2 = Math.max(1, R(th * (1 - i / cs.length) + wob)); c.fillStyle = cs[i]; c.fillRect(R(Math.min(f.x0, x1)), R(f.y - t2 / 2), R(Math.abs(x1 - f.x0)), t2); }
    c.fillStyle = cs[cs.length - 1]; disc(c, f.x0, f.y, th * 0.7, 1);
  };
  FXT.vortex = function (c, f, a, u) { var n = f.n || 26; for (var i = 0; i < n; i++) { var q = i / n, an = q * Math.PI * 6 + a * 0.012 * (f.spin || 1), r2 = (f.r || 30) * (1 - q) * (1 - 0.6 * u) + 2; c.fillStyle = (f.cols || [COL.vioL, COL.vio, COL.vioD])[i % 3]; px(c, f.x + Math.cos(an) * r2, f.y + Math.sin(an) * r2 * (f.sq || 0.6), 2, 2); } };
  FXT.floor = function (c, f, a, u) {  // a spreading flat ellipse on the deck (shadow pool, ice, glow)
    var r2 = (f.r || 40) * (a < 120 ? eo(a / 120) : 1), lv = u > 0.75 ? 0.5 : 1; c.fillStyle = f.col || COL.vioD;
    for (var dy = -4; dy <= 4; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / 16)) * r2; for (var x = -w; x <= w; x++) if (dith(lv * (f.lv || 1), R(f.x + x), R((f.y || GY) + dy))) c.fillRect(R(f.x + x), R((f.y || GY) + dy), 1, 1); }
  };
  FXT.petals = function (c, f, a, u) { var rp = rng(f.seed); for (var i = 0; i < f.n; i++) { var x0 = f.x + (rp() - 0.5) * f.w, vy = 20 + rp() * 40, sw = rp() * 6.28, s = a / 1000, x = x0 + Math.sin(sw + s * 5) * 8 + (f.vx || 0) * s, y = f.y + vy * s - (f.up || 0) * s; c.fillStyle = (f.cols || [COL.pink, COL.pale])[i % 2]; dpx(c, x, y, u > 0.8 ? 0.5 : 1, (i % 3 === 0) ? 2 : 1); } };
  FXT.chain = function (c, f, a, u) { var len = (a < (f.grow || 60) ? eo(a / (f.grow || 60)) : 1), n = Math.floor(Math.hypot(f.x1 - f.x0, f.y1 - f.y0) / 4 * len); for (var i = 0; i < n; i++) { var x = lerp(f.x0, f.x1, i / Math.max(1, Math.hypot(f.x1 - f.x0, f.y1 - f.y0) / 4)), y = lerp(f.y0, f.y1, i / Math.max(1, Math.hypot(f.x1 - f.x0, f.y1 - f.y0) / 4)); c.fillStyle = COL.ink; c.fillRect(R(x) - 2, R(y) - 2, 5, 4); c.fillStyle = i & 1 ? '#9AA6B8' : '#D8E0EA'; c.fillRect(R(x) - 1, R(y) - 1, i & 1 ? 3 : 2, i & 1 ? 2 : 2); } };
  FXT.blade = function (c, f, a, u) {   // a giant sword silhouette dropping from the sky, tip at (x, y)
    var drop = a < f.fall ? ei(a / f.fall) : 1, ty = lerp(-f.L, f.y, drop), x = f.x, w = f.wd || 7;
    c.fillStyle = COL.ink; c.fillRect(x - w - 1, R(ty - f.L) , 2 * w + 3, R(f.L)); c.fillStyle = f.col || COL.cyanL; c.fillRect(x - w, R(ty - f.L), 2 * w + 1, R(f.L - 4)); c.fillStyle = f.deep || COL.cyan; c.fillRect(x + 1, R(ty - f.L), w, R(f.L - 4)); c.fillStyle = COL.white; c.fillRect(x - w + 1, R(ty - f.L), 1, R(f.L - 6));
    for (var k = 0; k < w + 1; k++) { c.fillStyle = f.col || COL.cyanL; c.fillRect(x - w + k, R(ty - 4 + k * 0.5), 2 * (w - k) + 1, 1); }
    c.fillStyle = f.guard || COL.gold; c.fillRect(x - w - 8, R(ty - f.L - 4), 2 * w + 17, 4); c.fillStyle = COL.woodD; c.fillRect(x - 2, R(ty - f.L - 22), 5, 18); c.fillStyle = f.guard || COL.gold; c.fillRect(x - 3, R(ty - f.L - 26), 7, 4);
  };
  FXT.dizzy = function (c, f, a, u) { for (var i = 0; i < 3; i++) { var an = a * 0.012 + i * 2.09, x = f.x + Math.cos(an) * 18, y = f.y + Math.sin(an) * 5; c.fillStyle = COL.ink; c.fillRect(R(x) - 3, R(y) - 3, 7, 7); c.fillStyle = Math.sin(an) > 0 ? COL.gold : COL.goldD; c.fillRect(R(x) - 2, R(y), 5, 1); c.fillRect(R(x), R(y) - 2, 1, 5); c.fillRect(R(x) - 1, R(y) - 1, 3, 3); } };
  FXT.moon = function (c, f, a, u) { var r2 = f.r * (a < 200 ? eo(a / 200) : 1); c.fillStyle = f.col || COL.pale; disc(c, f.x, f.y, r2, 1); c.fillStyle = f.cut || '#0A0614'; disc(c, f.x + r2 * 0.45, f.y - r2 * 0.2, r2 * 0.9, 1); };
  FXT.stamp = function (c, f, a, u) {  // a pixel bitmap (rows of '1') stamped big: pops 1.3x, holds, blinks out
    var s = f.s * (a < 50 ? 1.3 : 1), rows = f.bits, w = rows[0].length * s, h = rows.length * s, x0 = R(f.x - w / 2), y0 = R(f.y - h / 2); if (a > f.life - 120 && (Math.floor(a / 40) & 1)) return;
    for (var pass = 0; pass < 2; pass++) for (var r = 0; r < rows.length; r++) for (var q = 0; q < rows[r].length; q++) if (rows[r][q] === '1') { if (pass === 0) { c.fillStyle = COL.ink; c.fillRect(x0 + q * s - 1, y0 + r * s - 1, R(s) + 2, R(s) + 2); } else { c.fillStyle = r > rows.length * 0.6 ? (f.shade || f.col) : f.col; c.fillRect(x0 + R(q * s), y0 + R(r * s), R(s), R(s)); } }
  };
  FXT.shards = function (c, f, a, u) {  // a foe's sprite broken into blocks that fly apart (f.img, f.blocks precomputed by the death)
    var s = a / 1000;
    for (var i = 0; i < f.blocks.length; i++) { var b = f.blocks[i], x = b.x + b.vx * s, y = b.y + b.vy * s + 0.5 * 700 * s * s; if (y > GY + 4) y = GY + 4 - (i % 3); c.fillStyle = u > 0.7 && (i & 1) ? COL.ink : b.c; if (u > 0.85 && (i % 3)) continue; c.fillRect(R(x), R(y), b.s, b.s); }
  };
  FXT.halves = function (c, f, a, u) {   // a foe cut in two along a slanted line: the top slides off along the cut and drops, the bottom sinks; blink out
    if (a > f.life - 140 && (Math.floor(a / 35) & 1)) return; var s = a / 1000, img = f.img, cut = f.cut;
    var slide = 26 * eo(a / 120), tx = slide + 30 * Math.max(0, s - 0.1), ty = -slide * 0.4 + 0.5 * 900 * Math.max(0, s - 0.1) * Math.max(0, s - 0.1), sink = Math.min(5, a / 50);
    c.drawImage(img, 0, cut, 200, 150 - cut, R(f.x - 100), R(f.y - 130 + cut + sink), 200, 150 - cut);
    var tyy = Math.min(R(f.y - 130 + cut + ty), R(f.y - 130 + 150 - 2));
    c.save(); c.translate(R(f.x + tx), tyy); c.rotate(0.5 * Math.max(0, s - 0.12)); c.drawImage(img, 0, 0, 200, cut, -100, -cut, 200, cut); c.restore();
    if (a < 140) { c.fillStyle = f.col || COL.pale; pline(c, f.x - 26, f.y - 130 + cut + 3, f.x + 26, f.y - 130 + cut - 3, a < 60 ? 2 : 1); }
  };
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }
  function arcFx(c, g, x, y, big, flip, down, cols) {
    var f = flip ? -1 : 1, a0 = down ? -2.3 : -1.9, a1 = down ? 0.5 : 0.9; cols = cols || {};
    if (flip) { a0 = Math.PI - a0; a1 = Math.PI - a1; }
    c.fx.push({ type: 'arc', g0: g, x: x + 6 * f, y: y - 30, r: big ? 34 : 26, a0: a0, a1: a1, th: big ? 8 : 5, life: big ? 170 : 120, col: cols.col, edge: cols.edge, deep: cols.deep });
  }
  /* shatter blocks from a sprite: every 3 x 3 block with paint becomes a flying block, pushed away from (hx, hy) */
  function shatterBlocks(h, anim, tick, flip, x, y, hx, hy, seed, pow) {
    var img = spr(h, anim, tick, flip, '', ''), d = img.getContext('2d').getImageData(0, 0, 200, 150).data, out = [], rr = rng(seed), S = 3;
    for (var by = 0; by < 150; by += S) for (var bx = 0; bx < 200; bx += S) { var o = ((by + 1) * 200 + bx + 1) * 4; if (d[o + 3] < 100) continue; if (rr() < 0.12) continue;
      var wx = x - 100 + bx, wy = y - 130 + by, ang = Math.atan2(wy - hy, wx - hx), sp = (60 + rr() * 160) * (pow || 1);
      out.push({ x: wx, y: wy, vx: Math.cos(ang) * sp + 60, vy: Math.sin(ang) * sp - 90 - rr() * 80, s: rr() < 0.2 ? 2 : 3, c: 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')' }); }
    return out;
  }

  /* ------------------------------------------------------------ hero swing helpers */
  /* the first lab's swing (attack / cast ticks) */
  function swing(g, b, o) {
    var a = g - b, A = o.ant || 60, S = o.str || 35, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, an = o.stab ? 'cast' : 'attack', f = o.flip ? -1 : 1, y = o.y;
    if (a < A) return { anim: an, tick: o.stab ? 1 : 2, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip, trail: TRAIL };
    if (a < A + S) return { anim: an, tick: o.stab ? 3 : 4, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, trail: TRAIL, smear: 1 };
    if (a < A + S + 90) return { anim: an, tick: 5, x: x + L2 * f, y: y, flip: o.flip, trail: TRAIL };
    if (a < A + S + 170) return { anim: an, tick: 7, x: x + L2 * 0.6 * f, y: y, flip: o.flip, trail: TRAIL };
    return { anim: an, tick: 9, x: x + L2 * 0.2 * f, y: y, flip: o.flip, trail: TRAIL };
  }
  /* a swing with the new poses: kind 'a' rising cut, 'b' low chop, 'c' lunge thrust, 'd' downslash. Anticipation is crouch (or the kind's own wind) */
  function swing2(g, b, o) {
    var a = g - b, A = o.ant || 50, S = o.str || 30, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, f = o.flip ? -1 : 1, y = o.y, k = o.kind || 'a', tr = o.trail || TRAIL;
    var an = k === 'd' ? 'downslash' : 'flurry_' + k;
    if (a < A) return k === 'd' ? { anim: 'downslash', tick: 0, x: x - 2 * f, y: y, flip: o.flip, trail: tr, sx: 0.94, sy: 1.06 } : { anim: 'crouch', tick: k === 'c' ? 3 : 0, x: x - 3 * f, y: y, sx: 1.06, sy: 0.94, flip: o.flip, trail: tr };
    if (a < A + S) return { anim: an, tick: k === 'd' ? 2 : 0, x: x + L2 * 0.7 * f, y: y, sx: k === 'c' ? 1.25 : 1.12, sy: 0.92, flip: o.flip, trail: tr, smear: 1 };
    if (a < A + S + 100) return { anim: an, tick: k === 'd' ? 2 : 0, x: x + L2 * f, y: y, flip: o.flip, trail: tr };
    if (a < A + S + 200) return { anim: an, tick: k === 'd' ? 3 : 1, x: x + L2 * 0.7 * f, y: y, flip: o.flip, trail: tr };
    return { anim: an, tick: k === 'd' ? 4 : 2, x: x + L2 * 0.3 * f, y: y, flip: o.flip, trail: tr };
  }

  /* ------------------------------------------------------------ scene palettes: pre-made recoloured decks (portable: one image per palette) */
  var PAL = {
    deck: { sky: '#1B2350', sky2: '#26306A', sky3: '#32407E', sea: '#18457A', seaL: '#2A6A9A', rail: '#4A2E1A', post: '#6B4428', railL: '#8A5A34', under: '#5A3A22', deck: '#6B4428', deckL: '#7A4E2C', deckD: '#4A2E1A', star: '#E8D8A8' },
    night: { sky: '#0C1030', sky2: '#141A44', sky3: '#1C2458', sea: '#0E2A50', seaL: '#1C4A78', rail: '#2E1C12', post: '#432A18', railL: '#5A3A22', under: '#38241A', deck: '#432A18', deckL: '#4E3220', deckD: '#2E1C12', star: '#FFF4D8' },
    ember: { sky: '#3A0E14', sky2: '#5C1A1A', sky3: '#8A2A1C', sea: '#4A1410', seaL: '#9A3A1C', rail: '#2A0C0C', post: '#5A2014', railL: '#8A3A1C', under: '#3A1410', deck: '#5A2014', deckL: '#7A3018', deckD: '#2A0C0C', star: '#FFB03C' },
    tide: { sky: '#0A2A4A', sky2: '#0E3E66', sky3: '#14588A', sea: '#1B6E9A', seaL: '#5FD4FF', rail: '#0E2A3A', post: '#1C4A5E', railL: '#2E6A80', under: '#123444', deck: '#1C4A5E', deckL: '#2A6078', deckD: '#0E2A3A', star: '#C8F4FF' },
    void: { sky: '#0A0414', sky2: '#140828', sky3: '#20103C', sea: '#1A0C30', seaL: '#4A2A80', rail: '#0A0414', post: '#2A1648', railL: '#4A2A80', under: '#140828', deck: '#20103C', deckL: '#2E1A54', deckD: '#0A0414', star: '#C9A0FF' },
    gold: { sky: '#4A2A08', sky2: '#7A4A10', sky3: '#B07A1C', sea: '#8A5A14', seaL: '#FFD23C', rail: '#3A2208', post: '#7A4A10', railL: '#C98A1C', under: '#4A2A08', deck: '#7A4A10', deckL: '#9A6418', deckD: '#3A2208', star: '#FFF4D8' },
    bloom: { sky: '#123A24', sky2: '#1E5634', sky3: '#2E7A44', sea: '#1E5A40', seaL: '#7CE0A0', rail: '#0E2A18', post: '#2A5A2E', railL: '#4A8A3E', under: '#183A22', deck: '#2A5A2E', deckL: '#3A7038', deckD: '#0E2A18', star: '#FFC8E0' },
    storm: { sky: '#1A1A2A', sky2: '#26263C', sky3: '#34344E', sea: '#20283A', seaL: '#5A6A8A', rail: '#14141E', post: '#2E2A30', railL: '#4A4450', under: '#1E1C24', deck: '#2E2A30', deckL: '#3C3840', deckD: '#14141E', star: '#C8F4FF' },
    ink: { sky: '#E8DCC0', sky2: '#D8C8A4', sky3: '#C8B48C', sea: '#A8987C', seaL: '#140C1C', rail: '#140C1C', post: '#140C1C', railL: '#3A3040', under: '#140C1C', deck: '#B8A684', deckL: '#140C1C', deckD: '#7A6A54', star: '#140C1C' }
  };
  var BGS = {};
  function bgCanvas(name) {
    if (BGS[name]) return BGS[name];
    var p = PAL[name] || PAL.deck, BG = document.createElement('canvas'); BG.width = W + 24; BG.height = H + 24; var b = BG.getContext('2d'), i, o = GY - 150 + 12, WW = W + 24;
    b.fillStyle = p.sky; b.fillRect(0, 0, WW, H + 24); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, WW, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, WW, 22);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, WW, 20); b.fillStyle = p.seaL; for (i = 0; i < 30; i++) b.fillRect((i * 37) % WW, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, WW, 6); b.fillStyle = p.post; for (i = 0; i < WW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, WW, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, WW, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, WW, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, WW, 2); b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, WW, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % WW, 148 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % WW, 6 + (i * 17) % 40, 1, 1);
    BGS[name] = BG; return BG;
  }

  /* ------------------------------------------------------------ the renderer */
  var hero, mate;
  function render(c, t, next, tNext, prev, tPrev) {
    var g = c.warp(t);
    var ox = 0, oy = 0;
    c.shakes.forEach(function (s) { var ra = t - c.realOf(s.g); if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * fall * (idx & 1 ? -1 : 1) * (S.shake)); if (s.dir === 'xy') oy += R(s.amp * 0.6 * fall * fall * ((idx >> 1) & 1 ? 1 : -1) * S.shake); });
    var inv = null; c.flashes.forEach(function (fl) { var ra = t - c.realOf(fl.g0); if (ra >= 0 && ra < fl.dur) inv = fl; });
    X.setTransform(1, 0, 0, 1, 0, 0);
    var black = inv && (inv.kind === 'invert' || inv.kind === 'neg'), inkCol = inv && inv.kind === 'neg' ? (inv.ink || COL.pale) : COL.ink;
    if (black) { X.fillStyle = inv.col || (inv.kind === 'neg' ? COL.blk : COL.pale); X.fillRect(0, 0, W, H); }
    else { var bgn = c.bg ? c.bg(g, t) : 'deck'; X.drawImage(bgCanvas(bgn || 'deck'), -12 + ox, -12 + oy); if (c.paint) c.paint(X, g, t, 'bg', ox, oy); var dm = c.dim ? c.dim(g, t) : 0; if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(0, 0, W, H); } }
    X.setTransform(1, 0, 0, 1, ox, oy);
    if (!black) c.fx.forEach(function (f) { if (f.back) drawFx(X, f, g, t); });
    if (next) next.foes.forEach(function (f) { if (f.enter < 0 && tNext >= f.enter) drawFoe(next, f, tNext, -1, black, inkCol); });
    var gp = null; if (prev && tPrev !== undefined && tPrev < prev.realDur() + 1500) { gp = prev.warp(tPrev); prev.foes.forEach(function (f) { if (f.death || f.old) drawFoe(prev, f, gp, -1, black, inkCol); }); }
    if (c.paint && !black) c.paint(X, g, t, 'back', ox, oy);
    c.foes.forEach(function (f) { drawFoe(c, f, g, t, black, inkCol); });
    var hp = c.hero(g); if (hp && !hp.hide) { if (hp.ghosts && !black) ghosts(c.hero, hp.h || hero, g, hp.ghostCol || COL.cyanD); drawPose(hp.h || hero, hp, black, inkCol); if (hp.smear && !black) smearLines(hp); }
    if (c.mate) { var mp = c.mate(g); if (mp) { if (mp.ghosts && !black) ghosts(c.mate, mp.h || mate, g, mp.ghostCol || '#8A4A10', 1); drawPose(mp.h || mate, mp, black, inkCol); } }
    c.more.forEach(function (fn) { var p = fn(g); if (p) { if (p.ghosts && !black) ghosts(fn, p.h, g, p.ghostCol || COL.cyanD, 1); drawPose(p.h, p, black, inkCol); } });
    c.fx.forEach(function (f) { if (f.back) return; if (black && f.type !== 'line' && f.type !== 'star' && !f.inInvert) return; if (black && !f.keepCol) { var keep = f.col, kd = f.deep; f.col = inkCol; f.deep = inkCol; drawFx(X, f, g, t); f.col = keep; f.deep = kd; } else drawFx(X, f, g, t); });
    if (c.paint && !black) c.paint(X, g, t, 'front', ox, oy);
    if (gp !== null && !black) { prev.fx.forEach(function (f) { drawFx(X, f, gp, -1); }); prev.nums.forEach(function (n) { drawNum(n, gp, -1, prev); }); }
    c.nums.forEach(function (n) { drawNum(n, g, t, c); });
    if (c.coins) { c.coins.forEach(function (cn) { var p = c.coinAt(cn, g); if (p) { X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, 3, 3); X.fillStyle = COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, 2, 2); } }); }
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (c.count) { var cnt = c.count(g), s = cnt.bump ? 3 : 2; X.fillStyle = COL.goldD; disc(X, W - 16, 12, 4, 1); X.fillStyle = COL.gold; disc(X, W - 17, 11, 3, 1); digits(X, String(cnt.n), W - 26 - String(cnt.n).length * 4 * s, 12 - Math.floor(5 * s / 2), s, COL.gold, COL.orange, false); }
    // camera zoom (whole numbers) toward a point
    var cam = c.cam ? c.cam(g, t) : null;
    L.setTransform(1, 0, 0, 1, 0, 0);
    if (cam && cam.z > 1) { var z = cam.z, sw = W / z, sh = H / z, sx0 = R(clamp(cam.x - sw / 2, 0, W - sw)), sy0 = R(clamp(cam.y - sh / 2, 0, H - sh)); L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); L.drawImage(wc, sx0, sy0, sw, sh, 0, 0, W, H); }
    else L.drawImage(wc, 0, 0);
    if (c.paint) c.paint(L, g, t, 'top', 0, 0);
    var cut = null, cst = c.stopAt(t); if (cst && cst.st.kind === 'cutin') { cut = cst.age; var ci = c.cutins.filter(function (q) { return q.g === cst.st.s; })[0] || c.cutins[0]; }
    if (cut !== null && ci) cutin(ci, cut, cst.st.real);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W * K, H * K);
    if (cut !== null && ci) shoutText(ci, cut, cst.st.real);
    c.shouts.forEach(function (sh) { var ra = t - c.realOf(sh.g); if (ra >= 0 && ra < sh.dur) shoutBand(sh, ra); });
    c.words.forEach(function (w) { var ra = t - c.realOf(w.g); if (ra >= 0 && ra < w.dur) bigWord(w, ra); });
    if (c.paint) c.paint(D, g, t, 'hud', 0, 0);
  }
  function drawPose(h, p, black, inkCol) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw, outline: black ? (p.glow || null) : p.outline, mode: black ? (p.glow ? '' : 'fill:' + inkCol) : (p.mode || '') }); }
  /* after-images: SOLID, darker, at most 2 (bible: dithered ghosts blob) */
  function ghosts(fn, h, g, col, n) { if (fn(g) && fn(g).dg) return ghostsD(fn, h, g, fn(g).dg, n); var cur = fn(g), lastX = cur ? cur.x : 0, lastY = cur ? (cur.y || GY) : GY; for (var i = 1; i <= (n || 2); i++) { var p = fn(g - i * 28); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - lastY) < 12) continue; lastX = p.x; lastY = p.y || GY; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw, mode: (i === 1 ? 'fill:' : 'edge:') + col }); } }
  function ghostsD(fn, h, g, col, n) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 1; i <= (n || 2); i++) { var p = fn(g - i * 30); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; lastX = p.x; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
  function smearLines(p) { X.fillStyle = p.smearCol || COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function drawFoe(c, f, g, t, black, inkCol) {
    if (!f.visible(g)) return; if (f.old) return drawOldFoe(c, f, g, black);
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.enter) % 8) + 8) % 8, sx = 1, sy = 1, mode = '', x = p.x, hitG = null, i, rot = p.rot, d = f.death, outl = null;
    var a = (g - f.enter) / f.slide; if (a < 1) { anim = 'walkin'; tick = Math.floor(g / 45) & 3; sx = 1.08; sy = 0.95; }
    else if (a < 1 + 80 / f.slide) { var q = (g - f.enter - f.slide) / 80; sx = 1 + 0.12 * (1 - q); sy = 1 - 0.1 * (1 - q); }
    if (f.pose) { var fp = f.pose(g); if (fp) { anim = fp.anim; tick = fp.tick; if (fp.dx) x += fp.dx; } }
    var wd = 50; for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) { hitG = f.hits[i].g; wd = f.hits[i].wd; }
    if (hitG !== null && t >= 0) { var ra = t - c.realOf(hitG), ha = g - hitG;
      if (ha < 200 && !(f.pose && f.pose(g) && f.pose(g).keep)) { anim = 'hit'; tick = ha < 100 ? 1 : 2; sx = 1 - 0.16 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); }
      if (ra >= 0 && ra < wd) { if (f.half) outl = '#FFFFFF'; else mode = 'fill:#FFFFFF'; }
      var st = c.stopAt(t); if (st && st.st.s === hitG) x += (Math.floor(st.age / 33) & 1) ? 1 : -1;
    }
    if (d && g >= d.g) {
      var da = g - d.g;
      if (d.kind === 'shatter' || d.kind === 'split') { var held = t >= 0 ? t - c.realOf(d.g) : 1e9; if (held >= (d.hold || 0)) return; }
      else if (d.kind === 'pop') { if (da > 90) return; var pu = da / 90; sx = 1 + pu * 0.5; sy = 1 - pu * 0.7; mode = 'fill:' + (pu > 0.5 ? COL.pale : COL.gold); }
      else { anim = f.half ? 'stagger' : (da < 120 ? 'hurt_air' : (d.kind === 'launch' || d.kind === 'star') ? 'tumble' : 'hurt_air'); tick = anim === 'tumble' ? Math.floor(da / 50) & 3 : da < 60 ? 0 : 2; rot = (anim === 'tumble' || d.kind === 'bounce') ? 0 : rot * 0.3;
        if (d.kind === 'bounce' && da > 280) { anim = 'defeated'; tick = Math.min(11, 6 + Math.floor((da - 280) / 60)); if (da > 520 && (Math.floor(da / 40) & 1)) return; }
        if (d.kind === 'lab') { anim = 'hit'; tick = 2; rot = p.rot; }
        if (d.kind === 'sink') { anim = 'hurt_air'; tick = 2; rot = 0; var vis = 130 - R(p.y - GY); if (vis <= 0) return; fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: true, mode: black ? 'fill:' + (inkCol || COL.ink) : (d.tint || ''), clipY: [0, vis] }); return; }
        if (d.kind === 'star') { var sc2 = Math.max(0.15, 1 - da / 420); sx = sc2; sy = sc2; if (da > 380) return; }
        if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6';
        if (d.tint && !mode) mode = d.tint; }
    }
    if (black) mode = 'fill:' + (inkCol || COL.ink);
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: true, sx: sx, sy: sy, rot: rot, mode: mode, outline: black ? null : outl });
  }
  function drawOldFoe(c, f, g, black) {
    var p = f.posAt(g), anim = 'walkin', tick = Math.floor(g / 125) & 3, mode = '', hitG = null;
    if (p.x <= f.x + 0.5) { anim = 'idle'; tick = Math.floor(g / 100) % 8; }
    f.hits.forEach(function (h) { if (g >= h.g) hitG = h.g; });
    if (hitG !== null && g - hitG < 500) { anim = 'hit'; tick = Math.min(4, 1 + Math.floor((g - hitG) / 100)); if (g - hitG < 70) mode = 'tint:#FF5A2C:0.55'; }
    if (g >= f.oldDeath) { var dt = g - f.oldDeath; if (dt > 1500) return; anim = 'defeated'; tick = Math.min(11, Math.floor(dt / 100)); }
    fig(X, f.h, { anim: anim, tick: tick, x: p.x, flip: true, mode: black ? 'fill:' + COL.ink : mode });
  }
  var BURST = null;
  function drawNum(n, g, t, c) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return; if (n.rd && t >= 0 && t - c.realOf(n.g0) < n.rd) return;
    if (n.flat) { if (a > 600) return; digits(X, n.v, n.x, n.y - a * 0.02, n.s, n.col, n.shade, true); return; }
    if (n.count) { var cq = clamp(a / n.count, 0, 1); n.v = String(Math.round(lerp(n.from || 0, n.to, eo(cq)))); }
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 260 ? (n.s >= 4 ? 0.00008 : 0.0002) * (a - 260) * (a - 260) : 0), x = n.x + a * 0.012;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    if (n.plate === 'burst') {   // crit plate: a red jagged star filled pixel by pixel behind the number (shape, not only size)
      var hw = n.v.length * 2 * s + 6, hh = s * 2.5 + 6, cx = R(x), cy = R(Math.max(3, y - s * 2.5) + 2.5 * s);
      for (var py = -hh - 4; py <= hh + 4; py++) for (var qx = -hw - 4; qx <= hw + 4; qx++) { var an = Math.atan2(py / hh, qx / hw), rr0 = Math.hypot(qx / hw, py / hh), sp = 0.78 + 0.32 * Math.abs(Math.cos(an * 6)), sp2 = sp + 4 / hw;
        if (rr0 <= sp) { X.fillStyle = rr0 > sp - 0.16 ? COL.redD : COL.red; X.fillRect(cx + qx, cy + py, 1, 1); } else if (rr0 <= sp2) { X.fillStyle = COL.ink; X.fillRect(cx + qx, cy + py, 1, 1); } }
    }
    digits(X, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
  }
  /* cut-ins. ci = { g, style: 'band' | 'split' | 'eyes' | 'full', text, col, band, band2, bust: handle, bust2: handle, sub } */
  function cutin(ci, age, dur) {
    var out = dur - 90, ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > out ? lerp(0, W, ei((age - out) / 90)) : 0, i; ix = R(ix);
    if (ci.draw) { ci.draw(L, age, dur, ix, P); return; }
    var st = ci.style || 'band', band = ci.band || COL.redD, band2 = ci.band2 || '#A3202E', edge = ci.col || COL.gold;
    if (st === 'band') {
      var y0 = 6, h = 62; L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6); L.fillStyle = band; L.fillRect(ix, y0, W, h);
      L.fillStyle = band2; for (i = 0; i < 9; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
      L.fillStyle = edge; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
      var bx = ix + 18 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0); L.fillStyle = COL.ink; L.fillRect(bx - 2, y0 + 2, 60, h - 4); P.draw(L, ci.bust || hero, bx, y0 + 3, { size: 'bust', k: 2 });
    } else if (st === 'eyes') {   // a thin letterbox strip across the eyes only, then the whole screen goes dark
      var yy = 30, hh = 22, cl = clamp(age / 90, 0, 1); L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); L.fillStyle = band; L.fillRect(ix, yy - 2, W, hh + 4); L.fillStyle = edge; L.fillRect(ix, yy - 3, W, 1); L.fillRect(ix, yy + hh + 2, W, 1);
      var bc = document.createElement('canvas'); bc.width = 56; bc.height = 56; var bg = bc.getContext('2d'); bg.imageSmoothingEnabled = false; P.draw(bg, ci.bust || hero, 0, 0, { size: 'bust', k: 2 });
      L.fillStyle = COL.ink; L.fillRect(R(ix + 20), yy - 2, 116, hh + 4); L.drawImage(bc, 0, 26, 56, 11, R(ix + 22), yy, 112, 22);
      L.fillStyle = ci.col2 || COL.red; for (i = 0; i < 6; i++) L.fillRect(R(ix + 140 + i * 18), yy + 2 + (i % 3) * 7, 10, 1);
      if (cl < 1) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, R(yy * (1 - cl))); }
    } else if (st === 'split') {   // two panels: hero and partner, slanted, meeting in the middle
      var y1 = 8, h1 = 60, sl = 14; L.fillStyle = COL.ink; L.fillRect(0, y1 - 3, W, h1 + 6);
      for (var r = 0; r < h1; r++) { var mid = W / 2 + sl - r * sl * 2 / h1, a1 = R(lerp(-W / 2, 0, eo(age / 90))), a2 = R(lerp(W / 2, 0, eo(age / 90))); if (age > out) { a1 = R(lerp(0, -W / 2, ei((age - out) / 90))); a2 = R(lerp(0, W / 2, ei((age - out) / 90))); }
        L.fillStyle = band; L.fillRect(a1, y1 + r, R(mid) - 1, 1); L.fillStyle = ci.band2 || COL.seaD; L.fillRect(R(mid) + 1 + a2, y1 + r, W, 1); }
      var a1b = R(lerp(-W / 2, 0, eo(age / 90))), a2b = R(lerp(W / 2, 0, eo(age / 90))); if (age > out) { a1b = R(lerp(0, -W / 2, ei((age - out) / 90))); a2b = R(lerp(0, W / 2, ei((age - out) / 90))); }
      L.fillStyle = COL.ink; L.fillRect(a1b + 20, y1 + 2, 60, h1 - 4); P.draw(L, ci.bust || hero, a1b + 22, y1 + 3, { size: 'bust', k: 2 });
      L.fillStyle = COL.ink; L.fillRect(a2b + W - 80, y1 + 2, 60, h1 - 4); P.draw(L, ci.bust2 || mate, a2b + W - 78, y1 + 3, { size: 'bust', k: 2 });
      L.fillStyle = edge; L.fillRect(0, y1, W, 1); L.fillRect(0, y1 + h1 - 1, W, 1);
    } else if (st === 'full') {    // the whole screen: radial speed lines in two colours, the bust huge in the middle
      L.fillStyle = band; L.fillRect(0, 0, W, H); var rr = rng(Math.floor(age / 50) + 3); L.fillStyle = band2;
      for (i = 0; i < 40; i++) { var an = rr() * Math.PI * 2, r0 = 40 + rr() * 30; pline(L, 128 + Math.cos(an) * r0, 72 + Math.sin(an) * r0, 128 + Math.cos(an) * 200, 72 + Math.sin(an) * 200, 1 + (i % 2)); }
      var zz = age < 90 ? 3 : 4, bw = 28 * zz; L.fillStyle = COL.ink; L.fillRect(128 - bw / 2 - 3, 72 - bw / 2 - 3, bw + 6, bw + 6); L.fillStyle = edge; L.fillRect(128 - bw / 2 - 2, 72 - bw / 2 - 2, bw + 4, bw + 4); L.fillStyle = COL.ink; L.fillRect(128 - bw / 2, 72 - bw / 2, bw, bw); P.draw(L, ci.bust || hero, 128 - bw / 2, 72 - bw / 2, { size: 'bust', k: zz });
      if (age > out) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, R(H * ei((age - out) / 90))); }
    }
  }
  function shoutText(ci, age, dur) {
    var out = dur - 90, ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > out ? lerp(0, W, ei((age - out) / 90)) : 0, sc = age > 90 && age < 150 ? 1.15 : 1, st = ci.style || 'band';
    var tx = R(ix * K) + 360, ty = (6 + 31) * K, al = 'left', size = 84;
    if (st === 'eyes') { ty = 95 * K; tx = 640; al = 'center'; size = 92; }
    if (st === 'split') { ty = 38 * K; tx = 640; al = 'center'; size = 110; }
    if (st === 'full') { ty = 122 * K; tx = 640; al = 'center'; size = 96; }
    if (ci.tx !== undefined) { tx = ci.tx + (ci.slide === false ? 0 : R(ix * K)); ty = ci.ty; al = ci.al || 'center'; size = ci.size || size; }
    D.save(); D.font = R(size * sc) + "px 'Jersey 25', monospace"; D.textBaseline = 'middle'; D.textAlign = al;
    D.fillStyle = COL.ink; [[-6, 0], [6, 0], [0, -6], [0, 6], [6, 6], [8, 8]].forEach(function (d) { D.fillText(ci.text, tx + d[0], ty + d[1]); });
    D.fillStyle = ci.textCol || COL.gold; D.fillText(ci.text, tx, ty);
    if (ci.sub && age > 160) { D.font = "40px 'Jersey 25', monospace"; D.fillStyle = COL.ink; D.fillText(ci.sub, tx + 4, ty + 64 + 4); D.fillStyle = COL.pale; D.fillText(ci.sub, tx, ty + 64); }
    D.restore();
  }
  /* a name shout without stopping the world: a short band slides in at the top left and out */
  function shoutBand(sh, ra) {
    var out = sh.dur - 80, ix = ra < 70 ? lerp(-700, 0, eo(ra / 70)) : ra > out ? lerp(0, -700, ei((ra - out) / 80)) : 0, y = sh.y || 34, size = sh.big ? 64 : 48;
    D.save(); D.font = size + "px 'Jersey 25', monospace"; D.textBaseline = 'middle'; var w = D.measureText(sh.text).width + 60;
    D.fillStyle = COL.ink; D.fillRect(R(ix), y - size / 2 - 8, w + 10, size + 16); D.fillStyle = sh.band; D.fillRect(R(ix), y - size / 2 - 4, w, size + 8); D.fillStyle = sh.col; D.fillRect(R(ix), y + size / 2 + 2, w, 2);
    D.fillStyle = COL.ink; D.fillText(sh.text, R(ix) + 24 + 4, y + 4); D.fillStyle = sh.col; D.fillText(sh.text, R(ix) + 24, y); D.restore();
  }
  function bigWord(w, ra) {
    var sc = ra < 60 ? 1.4 - 0.4 * eo(ra / 60) : 1; if (ra > w.dur - 140 && (Math.floor(ra / 45) & 1)) return;
    D.save(); D.translate(w.x * K, w.y * K); D.rotate(w.tilt); D.font = R(w.size * sc) + "px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle';
    D.fillStyle = COL.ink; [[-6, 0], [6, 0], [0, -6], [0, 6], [6, 6], [9, 9]].forEach(function (d) { D.fillText(w.text, d[0], d[1]); });
    D.fillStyle = w.sh; D.fillText(w.text, 3, 3); D.fillStyle = w.col; D.fillText(w.text, 0, 0); D.restore();
  }

  /* ------------------------------------------------------------ registry */
  var DEFS = {};           // clip -> { variant: builder }
  var CLIPS = {};          // 'clip/variant' -> Clip
  function def(clip, v, fn) { (DEFS[clip] = DEFS[clip] || {})[v] = fn; }
  function get(clip, v) { var k = clip + '/' + v; if (!CLIPS[k]) { var c = DEFS[clip][v](); c.clipName = clip; c.variant = v; c.fx.forEach(function (f) { f.clip = c; }); CLIPS[k] = c; } return CLIPS[k]; }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function bossH(id) { var k = 'B' + id; if (!FOES[k]) { var b = P.boss(id); var hb = {}; for (var q in b) hb[q] = b[q]; hb.half = true; hb.id = b.id + 'H'; FOES[k] = hb; } return FOES[k]; }
  function mateH(id) { return MATES[id] || (MATES[id] = P.crewmate(id)); }

  /* ------------------------------------------------------------ the player */
  var S = { clip: null, list: [], idx: 0, t: 0, speed: 1, paused: false, last: 0, shake: 1, farmKills: 0 };
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now;
    if (!S.paused && S.clip) {
      var c = S.clip, t0 = S.t; S.t += dt * S.speed;
      if (c.name === 'farm') c.kills.forEach(function (k) { var r = c.realOf(k); if (r > t0 && r <= S.t) S.farmKills++; });
      if (S.t >= c.realDur()) { S.idx = (S.idx + 1) % S.list.length; setClip(S.list[S.idx]); }
    }
    if (S.clip) draw();
    requestAnimationFrame(frame);
  }
  function setClip(key) { var pr = S.clip; var sp = key.split('/'), c = get(sp[0], sp[1]); S.prev = pr && pr !== c ? pr : null; S.prevDur = S.prev ? S.prev.realDur() : 0; S.clip = c; S.t = 0; if (c.name === 'farm') S.farmKills = 0; if (DJ.onClip) DJ.onClip(c); }
  function nextClip() { if (!S.list.length) return null; var k = S.list[(S.idx + 1) % S.list.length].split('/'); var n = get(k[0], k[1]); return n === S.clip ? null : n; }
  function draw() { var c = S.clip, n = nextClip(), rd = c.realDur(); render(c, S.t, n, S.t - rd, S.prev, S.prev ? S.prevDur + S.t : undefined); }

  function warm(done) {
    var jobs = [], anims = ['attack', 'cast', 'idle', 'walkin', 'victory', 'crouch', 'dash', 'jump', 'fall', 'land', 'downslash', 'palm', 'flurry_a', 'flurry_b', 'flurry_c'];
    function add(h, an, fl, tr, nw) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, fl, tr, nw]); }
    anims.forEach(function (an) { add(hero, an, false, TRAIL); });
    ['palm', 'cast', 'idle'].forEach(function (an) { add(hero, an, false, COL.orange, 1); });
    ['recruit', 'cadet', 'smuggler', 'bruiser', 'fencer', 'urchin'].forEach(function (id) { ['idle', 'walkin', 'hit', 'hurt_air', 'tumble'].forEach(function (an) { add(foeH(id), an, true); }); });
    var i = 0, bar = document.getElementById('load');
    (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++]; spr(j[0], j[1], j[2], j[3], j[4], '', j[5]); } if (bar) bar.style.width = (100 * i / jobs.length) + '%'; if (i < jobs.length) setTimeout(step, 0); else done(); })();
  }
  function boot(cb) {
    P = window.PEOPLE; hero = P.avatar(); mate = P.crewmate('brakka'); DJ.hero = hero; DJ.mate = mate;
    var disp = document.getElementById('lab'); D = disp.getContext('2d'); D.imageSmoothingEnabled = false;
    wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    lo = document.createElement('canvas'); lo.width = W; lo.height = H; L = lo.getContext('2d'); L.imageSmoothingEnabled = false;
    warm(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { DJ.ready = true; if (cb) cb(); requestAnimationFrame(frame); }); });
  }

  var DJ = window.DJ = {
    SPR: SPR,   // brief 084: the sprite cache, read by checks (size, pixel hashes)
    W: W, H: H, K: K, GY: GY, HX: HX, FX: FX, COL: COL, TRAIL: TRAIL, MATE_TRAIL: MATE_TRAIL, PAL: PAL,
    rng: rng, clamp: clamp, eo: eo, ei: ei, lerp: lerp, R: R, dith: dith, px: px, disc: disc, pline: pline, ring: ring, digits: digits,
    Clip: Clip, Foe: Foe, idle: idle, swing: swing, swing2: swing2, arcFx: arcFx, shatterBlocks: shatterBlocks, spr: spr, fig: fig, FXT: FXT,
    foeH: foeH, bossH: bossH, mateH: mateH, def: def, get: get, DEFS: DEFS, S: S, boot: boot, setClip: setClip, draw: draw,
    playList: function (list, start) { S.list = list; S.idx = start || 0; S.paused = false; S.prev = null; S.clip = null; setClip(list[S.idx]); },
    seek: function (key, realMs, prevKey) { S.paused = true; var sp = key.split('/'); S.clip = get(sp[0], sp[1]); S.prev = prevKey ? get(prevKey.split('/')[0], prevKey.split('/')[1]) : null; S.prevDur = S.prev ? S.prev.realDur() : 0; S.t = realMs; S.list = [key]; S.idx = 0; draw(); return S.clip.warp(realMs); },   // paused on this clip alone (the loop resumes with play)
    keys: function (key) { var sp = key.split('/'), c = get(sp[0], sp[1]); return c.keys.map(function (g) { var g0 = Math.floor(g), fr = g - g0, st = c.segs.filter(function (x) { return x.s === g0 && x.len === 0; })[0]; return Math.round(c.realOf(g0) + (fr && st ? fr * st.real : 0)); }); },
    info: function (key) { var sp = key.split('/'), c = get(sp[0], sp[1]); return { game: c.dur, real: Math.round(c.realDur()), segs: c.segs.map(function (s) { return [s.s, s.len, Math.round(s.real), s.kind]; }), kills: c.kills.length, beats: c.beats || null }; },
    errors: function () { return P ? P.errors.slice() : []; }
  };
})();
