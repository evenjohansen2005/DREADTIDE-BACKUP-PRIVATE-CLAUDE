/* ANIMATION LAB: how a hit should feel. Everything is a pure function of (clip, time): clips are lists of beats (game ms), hit-stops stretch real time.
   World: a 256 x 144 pixel canvas shown at 5x, nearest-neighbour. Figures come from PEOPLE.draw; squash, smear, ghosts, slashes and particles are drawn here.
   window.LAB = { play(name), speed(x), clips, seek(name, realMs), keys(name), stats(), old(on) } */
(function () {
  'use strict';
  var W = 256, H = 144, K = 5, GY = 126, HX = 92, FX = 136;
  var P, hero, mate, FOES = {}, SPR = {};
  var disp, D, wc, X, lo, L;
  var TRAIL = '#5FD4FF', MATE_TRAIL = '#FFB03C';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8' };

  /* ------------------------------------------------------------ helpers */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }       // ease out cubic
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }

  /* ------------------------------------------------------------ sprites: PEOPLE.draw into a cached canvas, feet at (100, 130) */
  function spr(h, anim, tick, flip, trail, mode) {
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    var c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (!mode) { P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined }); }
    else {
      g.drawImage(spr(h, anim, tick, flip, trail, ''), 0, 0);
      var m = mode.split(':');
      if (m[0] === 'fill' || m[0] === 'ghost' || m[0] === 'edge') { g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'tint') { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = +m[2]; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); }
      if (m[0] === 'ghost') { var lv = +m[2], im = g.getImageData(0, 0, 200, 150), d = im.data; for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) if (!dith(lv, x, y)) d[(y * 200 + x) * 4 + 3] = 0; g.putImageData(im, 0, 0); }
      if (m[0] === 'edge') { var ie = g.getImageData(0, 0, 200, 150), de = ie.data, keep = new Uint8Array(200 * 150); for (var yy = 1; yy < 149; yy++) for (var xx = 1; xx < 199; xx++) { var o = (yy * 200 + xx) * 4; if (de[o + 3] && (!de[o - 1] || !de[o + 7] || !de[o - 797] || !de[o + 803])) keep[yy * 200 + xx] = 1; } for (var q = 0; q < 200 * 150; q++) if (!keep[q]) de[q * 4 + 3] = 0; g.putImageData(ie, 0, 0); }
      if (m[0] === 'tint') { var im2 = g.getImageData(0, 0, 200, 150), d2 = im2.data; for (var i = 3; i < d2.length; i += 4) d2[i] = d2[i] > 60 ? 255 : 0; g.putImageData(im2, 0, 0); }
    }
    SPR[key] = c; return c;
  }
  /* draw a figure: o = { anim, tick, x, y, flip, trail, sx, sy, rot (about the body middle), mode, outline } */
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

  /* ------------------------------------------------------------ pixel digits (3 x 5) */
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
  }

  /* ------------------------------------------------------------ a clip: beats in game ms; stops stretch real time */
  function Clip(name, cap) { this.name = name; this.cap = cap; this.foes = []; this.fx = []; this.nums = []; this.stops = []; this.shakes = []; this.flashes = []; this.keys = []; this.kills = []; this.dur = 1000; this.hero = function (g) { return idle(g); }; }
  Clip.prototype.realOf = function (g) { var acc = 0; for (var i = 0; i < this.stops.length; i++) if (this.stops[i].s < g) acc += this.stops[i].d; return g + acc; };
  Clip.prototype.warp = function (t) { var acc = 0; for (var i = 0; i < this.stops.length; i++) { var st = this.stops[i], a = st.s + acc; if (t < a) break; if (t < a + st.d) return st.s; acc += st.d; } return t - acc; };
  Clip.prototype.stopAt = function (t) { var acc = 0; for (var i = 0; i < this.stops.length; i++) { var st = this.stops[i], a = st.s + acc; if (t >= a && t < a + st.d) return { st: st, age: t - a }; acc += st.d; } return null; };
  Clip.prototype.realDur = function () { return this.realOf(this.dur + 0.001); };
  Clip.prototype.stop = function (g, d, kind) { this.stops.push({ s: g, d: d, kind: kind || 'hit' }); this.stops.sort(function (a, b) { return a.s - b.s; }); };
  /* one hit: o = { dmg, size, kb, stop, shake, star, col, sparks, dir, kill, launch:[vx,vy,spin], num:[dx,dy] } */
  Clip.prototype.hit = function (foe, g, o) {
    o = o || {}; var cx = foe.posAt(g).x - 6, cy = GY - 30 + (foe.posAt(g).y - GY);
    foe.hits.push({ g: g, kb: o.kb === undefined ? 4 : o.kb, wd: o.white || 50 });
    if (o.stop) this.stop(g, o.stop);
    if (o.shake) this.shakes.push({ g: g, amp: o.shake, dur: o.shakeDur || (o.shake * 50 + 60), dir: o.dir || 'x' });
    if (o.star !== 0) this.fx.push({ type: 'star', g0: g, x: cx + (o.sx || 0), y: cy + (o.sy || 0), L: o.star || 9, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) this.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg) { var ns = o.size || 2, top = foe.posAt(g).y - 64; this.nums.push({ g0: g, x: cx + 8 + (o.num ? o.num[0] : 0), y: Math.max(4 + ns * 2.5, top - ns * 2.5 + (o.num ? o.num[1] : 0)), v: String(o.dmg), s: ns, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, rd: o.numDelay || 0, life: o.numLife || (ns >= 4 ? 800 : 560) }); }
    if (o.kill) { foe.death = { g: g, vx: o.launch ? o.launch[0] : 260, vy: o.launch ? o.launch[1] : -260, spin: o.launch ? o.launch[2] : 9 }; this.kills.push(g); }
  };

  function idle(g, x) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x }; }

  /* a foe: slides in fast, reacts to hits (white flash, recoil, push), dies by being launched */
  function Foe(h, x, enter, slide) { this.h = h; this.x = x; this.enter = enter; this.slide = slide || 200; this.hits = []; this.death = null; this.scorch = null; this.lift = null; this.oldWalk = 0; }
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90); } return o; };
  Foe.prototype.posAt = function (g) {
    var x, y = GY, rot = 0, a;
    if (this.oldWalk) { x = Math.max(this.x, W + 14 - (g - this.enter) * this.oldWalk / 1000); }
    else { a = (g - this.enter) / this.slide; x = lerp(W + 24, this.x, eo(a)); }
    x += this.kbAt(g);
    if (this.lift) y += this.lift(g);
    if (this.death && g >= this.death.g) { var s = (g - this.death.g) / 1000, d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; rot = d.spin * s; if (y > GY && d.vy > 0) y = GY; }
    return { x: x, y: y, rot: rot };
  };
  Foe.prototype.visible = function (g) { if (g < this.enter) return false; if (this.death) { var p = this.posAt(g); if (p.x > W + 40 || p.y > H + 50 || p.y < -60 || p.x < -40) return false; if (this.death.fall && g - this.death.g > this.death.fall) return false; } return true; };

  /* ------------------------------------------------------------ effects */
  function drawFx(c, f, g, t) {
    var a = g - f.g0, u, lv, i, r2;
    if (a < 0 || a > (f.life || 300)) return;
    u = a / (f.life || 300);
    switch (f.type) {
      case 'arc': {   // a crescent: sweeps open in 2 frames, holds, thins away
        var rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (f.life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
        for (i = 0; i <= N; i++) { var q = i / N; if (q > rev) break; var ang = f.a0 + (f.a1 - f.a0) * q, th = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, q / rev)) * thin)), co = Math.cos(ang), si = Math.sin(ang);
          for (var dd = 0; dd < th; dd++) { c.fillStyle = dd === 0 ? (f.edge || COL.cyanL) : dd >= th - 1 && th > 2 ? (f.deep || COL.cyanD) : (f.col || COL.cyan); if (thin < 0.4 && !dith(0.5, R(f.x + co * (f.r - dd)), R(f.y + si * (f.r - dd)))) continue; px(c, f.x + co * (f.r - dd), f.y + si * (f.r - dd) * (f.sq || 1)); } }
        break; }
      case 'line': {  // the delayed slash: a hair line, then a thick cut, then it splits and thins
        var len = a < 40 ? eo(a / 40) : 1, w = a < 40 ? 1 : a < 110 ? (f.w || 3) : a < 170 ? 2 : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len;
        lv = a > 170 ? 0.5 : 1;
        c.fillStyle = f.deep || COL.cyanD; pline(c, mx - hx, my - hy + 1, mx + hx, my + hy + 1, w, lv);
        c.fillStyle = f.col || COL.cyanL; pline(c, mx - hx, my - hy, mx + hx, my + hy, w, lv);
        break; }
      case 'star': {  // impact star: 4 long spikes, 4 short, big for 2 frames then shrinks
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
      case 'gather': {   // charge: sparks pulled into the hand
        var rg = rng(f.seed);
        for (i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an2 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue;
          var d2 = rad * (1 - ei(q2)), gx = f.x + Math.cos(an2) * d2, gy = f.y + Math.sin(an2) * d2; c.fillStyle = i % 3 === 0 ? COL.pale : i % 3 === 1 ? COL.fire : COL.orange; pline(c, gx, gy, f.x + Math.cos(an2) * (d2 + 6), f.y + Math.sin(an2) * (d2 + 6), 2); }
        c.fillStyle = COL.fire; disc(c, f.x, f.y, 1 + 3 * u, 1); c.fillStyle = COL.pale; disc(c, f.x, f.y, 1 + 1.5 * u, 1);
        if ((Math.floor(a / 50) & 1) && u > 0.5) { c.fillStyle = COL.orange; ring(c, f.x, f.y, 10 * (1 - u) + 5, 1, 1, 1); }
        break; }
      case 'ball': {    // fireball with a pixel trail
        var q3 = clamp(a / f.dur, 0, 1), bx = lerp(f.x0, f.x1, q3), by = lerp(f.y0, f.y1, q3);
        if (q3 >= 1) break;
        for (i = 5; i >= 1; i--) { var tq = Math.max(0, q3 - i * 0.07); c.fillStyle = i > 3 ? COL.redD : i > 1 ? COL.red : COL.orange; disc(c, lerp(f.x0, f.x1, tq), lerp(f.y0, f.y1, tq) + ((i * 3 + Math.floor(a / 33)) % 3 - 1), 5 - i * 0.7, i > 3 ? 0.5 : 1); }
        c.fillStyle = COL.red; disc(c, bx, by, 7, 1); c.fillStyle = COL.orange; disc(c, bx + 1, by, 5, 1); c.fillStyle = COL.fire; disc(c, bx + 2, by, 3, 1); c.fillStyle = COL.pale; disc(c, bx + 3, by, 1, 1);
        break; }
      case 'pillar': {  // eruption: a jagged flame column out of the deck
        var hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (f.life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u);
        var rp = rng(f.seed + Math.floor(a / 40));
        [[COL.redD, 1], [COL.red, 0.8], [COL.orange, 0.55], [COL.fire, 0.3]].forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R(GY - hh), 2, R(hh)); } });
        break; }
      case 'speed': {  // speed lines, horizontal
        var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL;
        for (i = 0; i < f.n; i++) { var yy = lerp(f.y0, f.y1, rs()), l2 = 20 + rs() * 50, xs = lerp(f.x0, f.x1, (rs() + u * 2.2) % 1); if (dith(u > 0.6 ? 0.5 : 1, R(xs), R(yy))) c.fillRect(R(xs), R(yy), R(l2), 1); }
        break; }
      case 'smoke': {  // smoke puffs rising off a scorched foe
        var foe = f.foe;
        for (i = 0; i < 10; i++) { var sg = f.g0 + i * 45; if (g < sg || g - sg > 420) continue; var sa = (g - sg) / 420, fp = foe.posAt(sg); c.fillStyle = i & 1 ? COL.smoke : COL.smokeL; disc(c, fp.x - 6 + (i % 3) * 5, fp.y - 40 - sa * 26, 2 + 4 * sa, sa < 0.5 ? 1 : sa < 0.75 ? 0.5 : 0.25); }
        break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40); c.fillStyle = COL.pale; pline(c, f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(c, f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); break; }
    }
  }
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }

  /* ------------------------------------------------------------ hero swings (the light hit as a reusable beat) */
  /* returns the hero pose for a swing that starts at b; contact = b + ant + str. o = { x, lunge, stab, ant, str, flip, y } */
  function swing(g, b, o) {
    var a = g - b, A = o.ant || 60, S = o.str || 35, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, an = o.stab ? 'cast' : 'attack', f = o.flip ? -1 : 1, y = o.y;
    if (a < A) return { anim: an, tick: o.stab ? 1 : 2, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip, trail: TRAIL };
    if (a < A + S) return { anim: an, tick: o.stab ? 3 : 4, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, trail: TRAIL, smear: 1 };
    if (a < A + S + 90) return { anim: an, tick: 5, x: x + L2 * f, y: y, flip: o.flip, trail: TRAIL };
    if (a < A + S + 170) return { anim: an, tick: 7, x: x + L2 * 0.6 * f, y: y, flip: o.flip, trail: TRAIL };
    return { anim: an, tick: 9, x: x + L2 * 0.2 * f, y: y, flip: o.flip, trail: TRAIL };
  }
  function arcFx(c, g, x, y, big, flip, down) {   // the crescent that goes with a swing (drawn by us, bigger than the engine's)
    var f = flip ? -1 : 1, a0 = down ? -2.3 : -1.9, a1 = down ? 0.5 : 0.9;
    if (flip) { a0 = Math.PI - a0; a1 = Math.PI - a1; }
    c.fx.push({ type: 'arc', g0: g, x: x + 6 * f, y: y - 30, r: big ? 34 : 26, a0: a0, a1: a1, th: big ? 8 : 5, life: big ? 170 : 120 });
  }

  /* ------------------------------------------------------------ the clips */
  var CLIPS = {}, ORDER = ['light', 'sword', 'fruit', 'ult', 'ultshort', 'assist', 'farm'];
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }

  function buildLight() {
    var c = new Clip('light', 'LIGHT STRING'), f = new Foe(foeH('recruit'), FX, -260, 200), Pd = 300;
    c.foes.push(f);
    var beats = [{ b: 0 }, { b: Pd, stab: 1 }, { b: Pd * 2, big: 1 }];
    beats.forEach(function (bt, i) { var ct = bt.b + 95; arcFx(c, ct - 30, HX + 7, GY, !!bt.big, false, i === 2);
      if (bt.stab) c.fx.push({ type: 'line', g0: ct - 20, x0: HX + 10, y0: GY - 31, x1: FX + 18, y1: GY - 31, w: 2, life: 140 });
      c.hit(f, ct, i < 2 ? { dmg: [12, 14][i], kb: 5, stop: 50, shake: 2, star: 7, sparks: 6 } : { dmg: 31, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 95, shake: 4, star: 12, sparks: 12, kill: 1, launch: [230, -330, 10] });
      c.keys.push(bt.b + 20, bt.b + 75, ct); });
    c.fx.push({ type: 'dust', g0: 695, x: FX, y: GY, n: 6, dir: 1, seed: 5, life: 320 });
    c.dur = 900; c.keys.push(700, 760, 840);
    c.hero = function (g) { if (g < Pd) return swing(g, 0, {}); if (g < Pd * 2) return swing(g, Pd, { stab: 1, lunge: 9 }); return swing(g, Pd * 2, { lunge: 11 }); };
    return c;
  }

  function buildSword() {
    var c = new Clip('sword', 'SWORD SKILL'), f = new Foe(foeH('cadet'), FX + 6, -250, 200), DASH0 = 190, DASH1 = 265, END_X = 206, CUT = 400;
    c.foes.push(f);
    c.fx.push({ type: 'glint', g0: 110, x: HX - 14, y: GY - 58, life: 90 });
    c.fx.push({ type: 'dust', g0: DASH0, x: HX, y: GY, n: 6, dir: -1, seed: 9, life: 300 });
    c.fx.push({ type: 'speed', g0: DASH0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: 4, life: 180 });
    c.fx.push({ type: 'dust', g0: DASH1, x: END_X, y: GY, n: 5, dir: 1, seed: 11, life: 300 });
    c.fx.push({ type: 'line', g0: CUT - 80, x0: FX - 26, y0: GY - 52, x1: FX + 30, y1: GY - 6, w: 4, life: 260 });   // the hair line appears, then the cut
    c.hit(f, CUT, { dmg: 87, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 130, shake: 5, dir: 'xy', star: 15, sparks: 16, col: COL.cyanL, kill: 1, launch: [330, -380, 12], num: [-4, -6] });
    c.fx.push({ type: 'ring', g0: CUT, x: FX, y: GY - 28, r0: 6, r1: 34, th: 3, col: COL.cyan, col2: COL.cyanL, life: 260 });
    c.fx.push({ type: 'debris', g0: CUT, x: FX, y: GY - 20, n: 10, seed: 21, spd: [120, 260], ang: [-2.6, -0.4], grav: 900, life: 520, cols: [COL.wood, COL.woodD, COL.dust], size: 2 });
    c.dur = 820;
    c.keys = [60, 150, DASH0 + 10, DASH0 + 40, DASH1 + 10, CUT - 70, CUT - 30, CUT, CUT + 40, CUT + 120, 560, 680];
    c.hero = function (g) {
      if (g < DASH0) { var u = g / DASH0; return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.14 * eo(u), sy: 1 - 0.16 * eo(u), trail: TRAIL }; }            // crouch-in
      if (g < DASH1) { var q = (g - DASH0) / (DASH1 - DASH0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, END_X, eo(q)), sx: 1.7, sy: 0.78, trail: TRAIL, smear: 1, ghosts: 1 }; }   // dash-through: smear + after-images
      if (g < DASH1 + 60) return { anim: 'attack', tick: 7, x: END_X + 4 * eo((g - DASH1) / 60), sx: 1.06, sy: 0.94, trail: TRAIL };
      if (g < CUT + 60) return { anim: 'attack', tick: 7, x: END_X + 4, trail: TRAIL };                              // the held beat: nothing moves, then the cut lands
      if (g < 560) return { anim: 'attack', tick: 9, x: END_X + 4, trail: TRAIL };
      var r = (g - 560) / 170; return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(END_X + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * clamp(r, 0, 1)) * 14), trail: TRAIL };   // hop back home
    };
    return c;
  }

  function buildFruit() {
    var c = new Clip('fruit', 'FRUIT SKILL'), f = new Foe(foeH('smuggler'), FX + 40, -250, 200), REL = 360, IMP = 455;
    c.foes.push(f);
    c.fx.push({ type: 'gather', g0: 0, x: HX + 16, y: GY - 30, r: 50, n: 44, seed: 3, life: REL });
    c.fx.push({ type: 'ring', g0: 0, x: HX, y: GY, r0: 30, r1: 6, th: 2, sq: 0.3, col: COL.orange, life: REL });
    c.fx.push({ type: 'ball', g0: REL, x0: HX + 22, y0: GY - 30, x1: f.x - 4, y1: GY - 30, dur: IMP - REL, life: IMP - REL });
    c.fx.push({ type: 'star', g0: REL, x: HX + 22, y: GY - 30, L: 8, col: COL.fire, life: 90 });
    c.hit(f, IMP, { dmg: 248, size: 3, ncol: COL.fire, nshade: COL.red, kb: 0, stop: 100, shake: 6, dir: 'xy', star: 16, sparks: 0, col: COL.fire, kill: 1, launch: [360, -220, 7], num: [0, -8] });
    f.scorch = IMP;
    c.flashes.push({ g0: IMP, dur: 50, col: '#FFC46A', kind: 'invert' });
    c.fx.push({ type: 'ring', g0: IMP, x: f.x - 2, y: GY - 28, r0: 6, r1: 46, th: 4, col: COL.orange, col2: COL.fire, life: 300 });
    c.fx.push({ type: 'ring', g0: IMP + 40, x: f.x - 2, y: GY, r0: 4, r1: 60, th: 3, sq: 0.25, col: COL.dust, life: 320 });
    c.fx.push({ type: 'pillar', g0: IMP + 10, x: f.x, w: 16, h: 72, seed: 8, life: 330 });
    c.fx.push({ type: 'debris', g0: IMP, x: f.x, y: GY - 10, n: 14, seed: 33, spd: [140, 300], ang: [-2.8, -0.3], grav: 900, life: 600, cols: [COL.wood, COL.woodD, COL.woodL, COL.smoke], size: 2 });
    c.fx.push({ type: 'parts', g0: IMP, x: f.x, y: GY - 28, n: 18, seed: 44, spd: [100, 260], ang: [-3.1, 0.5], grav: 300, life: 380, cols: [COL.fire, COL.orange, COL.red, COL.pale], streak: 0.03, size: 1 });
    c.fx.push({ type: 'smoke', g0: IMP + 40, foe: f, life: 820 });
    c.dur = 1000;
    c.keys = [40, 160, 290, REL, REL + 45, IMP, IMP + 30, IMP + 90, IMP + 170, 720, 860];
    c.hero = function (g) {
      if (g < REL) { var tr = Math.floor(g / 33) & 1 && g > 150 ? 1 : 0; return { anim: 'cast', tick: Math.min(2, Math.floor(g / 120)), x: HX + tr - 2, sx: 1 + 0.05 * (g / REL), sy: 1 - 0.05 * (g / REL), trail: COL.orange, outline: g > 200 && (Math.floor(g / 50) & 1) ? COL.orange : null }; }
      if (g < REL + 60) return { anim: 'cast', tick: 4, x: HX + 3, sx: 1.15, sy: 0.9, trail: COL.orange };
      if (g < IMP + 120) return { anim: 'cast', tick: 5, x: HX - 3, trail: COL.orange };                         // recoil
      if (g < IMP + 300) return { anim: 'cast', tick: 7, x: HX - 2, trail: COL.orange };
      return { anim: 'cast', tick: 9, x: HX, trail: COL.orange };
    };
    return c;
  }

  /* ultimate: dim, cut-in (a world stop), flurry with blinks, final blow with an inverted white frame */
  function buildUlt(short) {
    var c = new Clip(short ? 'ultshort' : 'ult', short ? 'ULTIMATE SHORT' : 'ULTIMATE'), f = new Foe(foeH('bruiser'), FX + 8, -250, 200);
    c.foes.push(f);
    var CH = short ? 90 : 150, IN = CH + 90, NH = short ? 3 : 5, GAP = short ? 75 : 80, FIN, i, sides = [[-34, 0, false], [34, 0, true], [-30, -14, false], [32, -18, true], [-26, -30, false]];
    if (!short) { c.stop(CH, 640, 'cutin'); c.cutin = CH; }
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    FIN = hits[NH - 1] + (short ? 140 : 170);
    f.lift = function (g) { if (g < IN) return 0; if (g < FIN) return -Math.min(34, (g - IN) * 0.09); if (g < FIN + 20) return -34 + 34 * (g - FIN) / 20; return 0; };
    hits.forEach(function (h, k) { var sd = sides[k % 5], hx = f.x + sd[0], hy = GY + sd[1] + f.lift(h); arcFx(c, h - 25, hx, hy, false, sd[2], k & 1);
      c.hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 2, kb: 0, stop: 22, shake: 2, star: 8, sparks: 5, white: 30, num: [18 + (k & 1) * 14, 6 - k * 4], numLife: 380 }); });
    var fx0 = f.x, fy0 = GY - 30;
    c.fx.push({ type: 'line', g0: FIN - 10, x0: fx0 - 70, y0: fy0 - 70, x1: fx0 + 60, y1: fy0 + 40, w: 5, life: 320, col: COL.gold, deep: COL.orange });
    c.hit(f, FIN, { dmg: 9999, size: short ? 4 : 5, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: short ? 130 : 190, shake: 8, shakeDur: 450, dir: 'xy', star: 22, starLife: 220, sparks: 22, col: COL.gold, kill: 1, launch: [520, -200, 16], num: [-20, -6], numDelay: 70, numLife: 760 });
    c.flashes.push({ g0: FIN, dur: 66, kind: 'invert' });
    c.fx.push({ type: 'ring', g0: FIN, x: fx0, y: fy0, r0: 8, r1: 70, th: 5, col: COL.gold, col2: COL.orange, life: 380 });
    c.fx.push({ type: 'ring', g0: FIN + 60, x: fx0, y: GY, r0: 6, r1: 90, th: 3, sq: 0.22, col: COL.dust, life: 380 });
    c.fx.push({ type: 'debris', g0: FIN, x: fx0, y: GY - 10, n: 18, seed: 61, spd: [160, 340], ang: [-2.9, -0.2], grav: 900, life: 650, cols: [COL.wood, COL.woodD, COL.woodL, COL.dust], size: 2 });
    c.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 20, y1: H - 20, n: 16, seed: 17, life: 260, col: COL.gold });
    if (!short) c.fx.push({ type: 'speed', g0: CH - 1, x0: 0, x1: W, y0: 30, y1: H - 10, n: 10, seed: 2, life: 120 });
    c.dur = FIN + (short ? 320 : 400);
    c.dim = function (g, t) { if (g < CH) return 0.6 * g / CH; if (g < FIN + 200) return 0.6; return 0.6 * Math.max(0, 1 - (g - FIN - 200) / 150); };
    c.keys = short ? [40, IN - 30, hits[0], hits[1], hits[2], FIN - 60, FIN - 15, FIN, FIN + 0.6, FIN + 60, FIN + 160, FIN + 300] : [60, CH, CH + 0.4, CH + 0.8, IN - 20, hits[0], hits[2], hits[4], FIN - 60, FIN, FIN + 0.5, FIN + 80, FIN + 220, FIN + 380];
    c.hero = function (g) {
      if (g <= CH) return { anim: 'attack', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange, trail: TRAIL };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'attack', tick: 5, x: lerp(HX, f.x + sides[0][0], eo(q)), sx: 1.6, sy: 0.8, trail: TRAIL, smear: 1, ghosts: 1 }; }
      for (var k = 0; k < NH; k++) { var h = hits[k], sd = sides[k % 5]; if (g < h + GAP - 40 || k === NH - 1 && g < FIN - 110) { var ly = GY + sd[1] + f.lift(h); var p = swing(g, h - 40, { x: f.x + sd[0] - (sd[2] ? -6 : 6), y: ly, flip: sd[2], ant: 18, str: 22, lunge: 6 }); p.ghosts = g - (h - 40) < 30 ? 1 : 0; return p; } }
      if (g < FIN - 12) { var q2 = (g - (FIN - 110)) / 98; return { anim: 'attack', tick: 2, x: lerp(f.x - 26, f.x - 34, eo(q2)), y: lerp(GY - 30, GY - 62, eo(q2)), outline: COL.gold, trail: TRAIL, ghosts: 1 }; }   // rise above, the last wind-up
      if (g < FIN + 5) return { anim: 'attack', tick: 4, x: f.x - 22, y: GY - 38, sx: 1.2, sy: 1.15, trail: TRAIL, smear: 1 };
      if (g < FIN + 160) return { anim: 'attack', tick: 6, x: f.x - 18, y: lerp(GY - 34, GY, eo((g - FIN) / 160)), trail: TRAIL };
      var r = clamp((g - FIN - 160) / 200, 0, 1); return { anim: r < 1 ? 'attack' : 'victory', tick: r < 1 ? 9 : Math.min(5, Math.floor((g - FIN - 360) / 60)), x: lerp(f.x - 18, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL };
    };
    return c;
  }

  function buildAssist() {
    var c = new Clip('assist', 'CREW ASSIST'), f = new Foe(foeH('fencer'), FX + 4, -250, 200), SLAM = 355, LAND = 300;
    c.foes.push(f);
    arcFx(c, 65, HX + 7, GY, false, false, false);
    c.hit(f, 95, { dmg: 13, kb: 4, stop: 40, shake: 2, star: 7, sparks: 6 });
    arcFx(c, SLAM - 30, HX + 7, GY, true, false, true);
    c.hit(f, SLAM, { dmg: 26, kb: 0, stop: 0, shake: 0, star: 9, sparks: 6, sx: -4, sy: -6, num: [-16, 0] });
    c.hit(f, SLAM, { dmg: 140, size: 3, ncol: COL.fire, nshade: COL.orange, kb: 0, stop: 90, shake: 6, dir: 'xy', star: 13, sparks: 10, col: COL.fire, kill: 1, launch: [90, -520, 8], num: [12, -10] });
    c.fx.push({ type: 'ring', g0: SLAM, x: FX + 14, y: GY, r0: 4, r1: 54, th: 3, sq: 0.25, col: COL.fire, col2: COL.dust, life: 320 });
    c.fx.push({ type: 'debris', g0: SLAM, x: FX + 14, y: GY - 4, n: 12, seed: 71, spd: [120, 260], ang: [-2.8, -0.4], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
    c.fx.push({ type: 'arc', g0: SLAM - 40, x: FX + 24, y: GY - 40, r: 30, a0: Math.PI + 2.4, a1: Math.PI - 1.1, th: 7, life: 150, col: COL.fire, edge: COL.pale, deep: COL.orange });
    c.dur = 820;
    c.keys = [30, 120, 200, 280, SLAM - 30, SLAM, SLAM + 0.5, SLAM + 60, 500, 620, 740];
    c.hero = function (g) { if (g < 260) return swing(g, 0, {}); return swing(g, 260, { lunge: 10 }); };
    c.mate = function (g) {   // leap in from off-screen left, one hammer slam, leap out
      if (g < 0) return null;
      var MX = FX + 30, MY = GY - 34;   // over everyone's heads, lands behind the foe facing left, hammer straight down
      if (g < LAND) { var q = g / LAND; return { anim: 'attack', tick: q < 0.7 ? 1 : 2, x: lerp(-40, MX + 2, q), y: lerp(GY, MY, q) - Math.sin(Math.PI * q) * 62, flip: true, sx: q > 0.75 ? 0.9 : 1, sy: q > 0.75 ? 1.12 : 1, trail: MATE_TRAIL, ghosts: q > 0.2 ? 1 : 0 }; }
      if (g < SLAM) return { anim: 'attack', tick: 4, x: MX, y: lerp(MY, GY, (g - LAND) / (SLAM - LAND)), flip: true, sx: 1.1, sy: 1.2, trail: MATE_TRAIL, smear: 1 };
      if (g < SLAM + 110) return { anim: 'attack', tick: 6, x: MX, y: GY, flip: true, sx: g < SLAM + 40 ? 1.2 : 1, sy: g < SLAM + 40 ? 0.8 : 1, trail: MATE_TRAIL };
      var r = (g - SLAM - 110) / 300; if (r > 1) return null;
      return { anim: 'attack', tick: 9, x: lerp(MX, W + 50, ei(r)), y: GY - Math.sin(Math.PI * Math.min(1, r * 0.7)) * 90 - r * 30, rot: -r * 6.5, flip: true, trail: MATE_TRAIL, ghosts: 1 };
    };
    return c;
  }

  /* farm: weak foes, one cut each, next one already sliding in; coins fly to a counter */
  var FARM_IDS = ['recruit', 'urchin', 'cadet', 'skeleton', 'juggler', 'smuggler', 'runner', 'lampcharm'];
  function buildFarm() {
    var c = new Clip('farm', 'FARM SPEED'), g = 300, k = 0, prev = -250, CNT = [W - 20, 12];
    c.coins = []; c.swings = [];
    while (g < 13900) {
      var crit = k % 6 === 5, f = new Foe(foeH(FARM_IDS[k % FARM_IDS.length]), FX + (k % 2) * 4, prev + 10, 170);
      c.foes.push(f);
      var stab = k % 3 === 1, base = g - 75;
      c.swings.push({ b: base, stab: stab });
      if (!stab) arcFx(c, g - 30, HX + 7, GY, crit, false, k & 1); else c.fx.push({ type: 'line', g0: g - 20, x0: HX + 10, y0: GY - 31, x1: f.x + 16, y1: GY - 31, w: 2, life: 120 });
      c.hit(f, g, { dmg: crit ? 88 : 20 + (k * 7) % 13, size: crit ? 3 : 2, ncol: crit ? COL.gold : COL.pale, nshade: crit ? COL.orange : COL.gold, kb: 0, stop: crit ? 60 : 28, shake: crit ? 4 : 2, star: crit ? 11 : 7, sparks: crit ? 9 : 5, kill: 1, launch: [200 + (k % 3) * 60, -260 - (k % 4) * 40, 9 + (k % 3)] });
      var n = crit ? 6 : 3, rc = rng(k * 13 + 1);
      for (var j = 0; j < n; j++) c.coins.push({ g0: g, x: f.x - 4, y: GY - 30, vx: -40 + rc() * 120, vy: -140 - rc() * 120, burst: 200 + rc() * 60, fly: 260 + j * 25, tx: CNT[0], ty: CNT[1] });
      prev = g; var I = lerp(450, 340, g / 14000); g = Math.round(g + I); k++;
    }
    c.dur = prev + 520;
    c.keys = [];
    var kk = c.kills; [4, 5].forEach(function (i) { c.keys.push(kk[i] - 60, kk[i] - 30, kk[i], kk[i] + 50, kk[i] + 140); }); c.keys.push(kk[11], kk[17] + 200, kk[30] + 100, c.dur - 20);
    c.hero = function (g2) { var s = null; for (var i = c.swings.length - 1; i >= 0; i--) if (g2 >= c.swings[i].b) { s = c.swings[i]; break; } if (!s) return idle(g2); return swing(g2, s.b, { stab: s.stab, ant: 45, str: 30, lunge: 6 }); };
    c.coinAt = function (cn, g2) { var a = g2 - cn.g0; if (a < 0) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, cn.tx, e), y: lerp(by, cn.ty, e) - Math.sin(Math.PI * q) * 20 }; };
    c.count = function (g2) { var n2 = 0, last = -9999; c.coins.forEach(function (cn) { var arr = cn.g0 + cn.burst + cn.fly; if (arr <= g2) { n2++; last = Math.max(last, arr); } }); return { n: n2, bump: g2 - last < 90 }; };
    return c;
  }

  /* the old way: the current page's plain attack (white tell 0.4 s, 10 ticks a second, hot tint, 4 sparks, a 2 s walk-in, a lying body) */
  function buildOld() {
    var c = new Clip('old', 'OLD WAY'), f = new Foe(foeH('recruit'), FX, 0, 0);
    f.oldWalk = 78; f.old = 1; c.foes.push(f);
    var walk = (W + 14 - FX) / 78 * 1000, t0 = walk + 200, i;
    for (i = 0; i < 3; i++) { var ct = t0 + i * 1000 + 400; c.fx.push({ type: 'parts', g0: ct, x: FX - 4, y: GY - 38, n: 4, seed: i + 5, spd: [40, 80], ang: [-2.4, -0.6], grav: 300, life: 300, cols: [COL.gold, COL.fire, COL.orange], size: 1 }); f.hits.push({ g: ct, kb: 0, old: 1 }); c.nums.push({ g0: ct, x: FX, y: GY - 70, v: String([12, 14, 31][i]), s: 2, col: COL.pale, shade: COL.gold, flat: 1 }); }
    var kill = t0 + 2000 + 400; f.oldDeath = kill; c.shakes.push({ g: kill, amp: 2, dur: 160, dir: 'x' });
    c.dur = kill + 1500;
    c.keys = [500, 1500, walk, t0 + 100, t0 + 300, t0 + 400, t0 + 450, t0 + 700, t0 + 1400, kill, kill + 500, kill + 1200];
    c.hero = function (g) { if (g < t0) return idle(g); var a = g - t0; if (a < 3000) return { anim: 'attack', tick: Math.floor((a % 1000) / 100), x: HX }; return idle(g); };
    return c;
  }

  /* ------------------------------------------------------------ the renderer */
  function render(c, t, next, tNext, prev, tPrev) {
    var g = c.warp(t), i;
    // camera: shake (real time), whole pixels
    var ox = 0, oy = 0;
    c.shakes.forEach(function (s) { var ra = t - c.realOf(s.g); if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir === 'xy') oy += R(s.amp * 0.6 * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    var inv = null; c.flashes.forEach(function (fl) { var ra = t - c.realOf(fl.g0); if (ra >= 0 && ra < fl.dur) inv = fl; });
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (inv && inv.kind === 'invert') { X.fillStyle = inv.col || COL.pale; X.fillRect(0, 0, W, H); }
    else { background(X, ox, oy); var dm = c.dim ? c.dim(g, t) : 0; if (dm > 0) { X.fillStyle = 'rgba(6,4,14,' + dm.toFixed(2) + ')'; X.fillRect(0, 0, W, H); } }
    X.setTransform(1, 0, 0, 1, ox, oy);
    var black = inv && inv.kind === 'invert';
    // next clip's foes slide in early (overlap)
    if (next) next.foes.forEach(function (f) { if (f.enter < 0 && tNext >= f.enter) drawFoe(next, f, tNext, -1, black); });
    var gp = null; if (prev && tPrev !== undefined && tPrev < prev.realDur() + 1500) { gp = prev.warp(tPrev); prev.foes.forEach(function (f) { if (f.death || f.old) drawFoe(prev, f, gp, -1, black); }); }
    c.foes.forEach(function (f) { drawFoe(c, f, g, t, black); });
    var hp = c.hero(g); if (hp.ghosts && !black) ghosts(c.hero, hero, g, '#5FD4FF'); drawPose(hero, hp, black);
    if (hp.smear && !black) smearLines(hp);
    if (c.mate) { var mp = c.mate(g); if (mp) { if (mp.ghosts && !black) ghosts(c.mate, mate, g, MATE_TRAIL, 1); drawPose(mate, mp, black); } }
    if (black) X.globalCompositeOperation = 'source-over';
    c.fx.forEach(function (f) { if (black && f.type !== 'line' && f.type !== 'star') return; if (black) { var keep = f.col, kd = f.deep; f.col = COL.ink; f.deep = COL.ink; drawFx(X, f, g, t); f.col = keep; f.deep = kd; } else drawFx(X, f, g, t); });
    if (!black && inv && inv.kind === 'screen') { X.fillStyle = inv.col; for (var yy = 0; yy < H; yy++) for (var xx = (yy & 1); xx < W; xx += 2) X.fillRect(xx - ox, yy - oy, 1, 1); }
    if (gp !== null && !black) { prev.fx.forEach(function (f) { drawFx(X, f, gp, -1); }); prev.nums.forEach(function (n) { drawNum(n, gp, -1, prev); }); }
    // numbers
    c.nums.forEach(function (n) { drawNum(n, g, t, c); });
    if (c.coins) { c.coins.forEach(function (cn) { var p = c.coinAt(cn, g); if (p) { X.fillStyle = COL.goldD; X.fillRect(R(p.x) - 1, R(p.y) - 1, 3, 3); X.fillStyle = COL.gold; X.fillRect(R(p.x) - 1, R(p.y) - 1, 2, 2); } }); }
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (c.count) { var cnt = c.count(g), s = cnt.bump ? 3 : 2; X.fillStyle = COL.goldD; disc(X, W - 16, 12, 4, 1); X.fillStyle = COL.gold; disc(X, W - 17, 11, 3, 1); digits(X, String(cnt.n), W - 26 - String(cnt.n).length * 4 * s, 12 - Math.floor(5 * s / 2), s, COL.gold, COL.orange, false); }
    // the cut-in strip (drawn during the world stop)
    var cut = null; if (c.cutin !== undefined) { var st = c.stopAt(t); if (st && st.st.kind === 'cutin') cut = st.age; }
    L.drawImage(wc, 0, 0);
    if (cut !== null) cutin(cut);
    D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, W * K, H * K);
    if (cut !== null) shout(cut);
  }
  function drawPose(h, p, black) { fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, outline: black ? null : p.outline, mode: black ? 'fill:' + COL.ink : '' }); }
  function ghosts(fn, h, g, col, n) { var cur = fn(g), lastX = cur ? cur.x : 0; for (var i = 1; i <= (n || 2); i++) { var p = fn(g - i * 30); if (!p || Math.abs(p.x - lastX) + Math.abs((p.y || GY) - (cur && cur.y || GY)) < 10) continue; lastX = p.x; fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, mode: 'ghost:' + col + ':' + (i === 1 ? 0.5 : 0.25) }); } }
  function smearLines(p) { X.fillStyle = COL.cyanL; var f = p.flip ? 1 : -1, y = p.y === undefined ? GY : p.y; for (var i = 0; i < 5; i++) { var ly = y - 8 - i * 10 - (i & 1) * 3, l = 10 + ((i * 7) % 11); X.fillRect(R(p.x + f * (16 + (i % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
  function drawFoe(c, f, g, t, black) {
    if (!f.visible(g)) return; if (f.old) return drawOldFoe(c, f, g, black);
    var p = f.posAt(g), anim = 'idle', tick = ((Math.floor(g / 100 + f.enter) % 8) + 8) % 8, sx = 1, sy = 1, mode = '', x = p.x, hitG = null, i;
    var a = (g - f.enter) / f.slide; if (a < 1) { anim = 'walkin'; tick = Math.floor(g / 45) & 3; sx = 1.08; sy = 0.95; }
    else if (a < 1 + 80 / f.slide) { var q = (g - f.enter - f.slide) / 80; sx = 1 + 0.12 * (1 - q); sy = 1 - 0.1 * (1 - q); }   // brake squash
    var wd = 50; for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) { hitG = f.hits[i].g; wd = f.hits[i].wd || 50; }
    if (hitG !== null && t >= 0) { var ra = t - c.realOf(hitG), ha = g - hitG;
      if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; sx = 1 - 0.16 * Math.max(0, 1 - ha / 90); sy = 1 + 0.1 * Math.max(0, 1 - ha / 90); }
      if (ra >= 0 && ra < wd) mode = 'fill:#FFFFFF';
      var st = c.stopAt(t); if (st && st.st.s === hitG) x += (Math.floor(st.age / 33) & 1) ? 1 : -1;   // jitter while frozen
    }
    if (f.death && g >= f.death.g) { anim = 'hit'; tick = 2; if (f.scorch !== null && g >= f.scorch && !mode) mode = 'tint:#2A1008:0.6'; }
    if (black) mode = 'fill:' + COL.ink;
    fig(X, f.h, { anim: anim, tick: tick, x: x, y: p.y, flip: true, sx: sx, sy: sy, rot: p.rot, mode: mode });
  }
  function drawOldFoe(c, f, g, black) {
    var p = f.posAt(g), anim = 'walkin', tick = Math.floor(g / 125) & 3, mode = '', hitG = null;
    if (p.x <= f.x + 0.5) { anim = 'idle'; tick = Math.floor(g / 100) % 8; }
    f.hits.forEach(function (h) { if (g >= h.g) hitG = h.g; });
    if (hitG !== null && g - hitG < 500) { anim = 'hit'; tick = Math.min(4, 1 + Math.floor((g - hitG) / 100)); if (g - hitG < 70) mode = 'tint:#FF5A2C:0.55'; }
    if (g >= f.oldDeath) { var dt = g - f.oldDeath; if (dt > 1500) return; anim = 'defeated'; tick = Math.min(11, Math.floor(dt / 100)); }
    fig(X, f.h, { anim: anim, tick: tick, x: p.x, flip: true, mode: black ? 'fill:' + COL.ink : mode });
  }
  function drawNum(n, g, t, c) {
    var a = g - n.g0, life = n.life || 600; if (a < 0 || a > life) return; if (n.rd && t >= 0 && t - c.realOf(n.g0) < n.rd) return;
    if (n.flat) { if (a > 600) return; digits(X, n.v, n.x, n.y - a * 0.02, n.s, n.col, n.shade, true); return; }
    var s = n.s + (a < 45 ? 2 : a < 90 ? 1 : 0), y = n.y - 10 * eo(a / 120) + (a > 260 ? (n.s >= 4 ? 0.00008 : 0.0002) * (a - 260) * (a - 260) : 0), x = n.x + a * 0.012;
    if (a > life - 160 && (Math.floor(a / 40) & 1)) return;
    digits(X, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
  }
  function cutin(age) {   // a slanted band slides in, the bust, speed lines; slides out
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, y0 = 6, h = 62; ix = R(ix);
    L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, W, h + 6);
    L.fillStyle = COL.redD; L.fillRect(ix, y0, W, h);
    L.fillStyle = '#A3202E'; for (var i = 0; i < 9; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 1); L.fillRect(ix, y0 + h - 1, W, 1);
    var bz = 2, bx = ix + 18 + R(age < 120 ? (1 - eo(age / 120)) * -20 : 0);
    L.fillStyle = COL.ink; L.fillRect(bx - 2, y0 + 2, 28 * bz + 4, h - 4);
    P.draw(L, hero, bx, y0 + 3, { size: 'bust', k: bz });
  }
  function shout(age) {
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 550 ? lerp(0, W, ei((age - 550) / 90)) : 0, sc = age > 90 && age < 150 ? 1.15 : 1;
    D.save(); D.font = R(84 * sc) + "px 'Jersey 25', monospace"; D.textBaseline = 'middle'; var tx = R(ix * K) + 360, ty = (6 + 31) * K;
    D.fillStyle = COL.ink; [[-6, 0], [6, 0], [0, -6], [0, 6], [6, 6]].forEach(function (d) { D.fillText('TIDE BREAKER!', tx + d[0], ty + d[1]); });
    D.fillStyle = COL.gold; D.fillText('TIDE BREAKER!', tx, ty); D.restore();
  }
  var BG = null;
  function background(c, ox, oy) {
    if (!BG) { BG = document.createElement('canvas'); BG.width = W + 24; BG.height = H + 24; var b = BG.getContext('2d'), i, o = GY - 150 + 12, WW = W + 24;
      b.fillStyle = '#1B2350'; b.fillRect(0, 0, WW, H + 24); b.fillStyle = '#26306A'; b.fillRect(0, 60 + o, WW, 40); b.fillStyle = '#32407E'; b.fillRect(0, 88 + o, WW, 22);
      b.fillStyle = '#18457A'; b.fillRect(0, 110 + o, WW, 20); b.fillStyle = '#2A6A9A'; for (i = 0; i < 30; i++) b.fillRect((i * 37) % WW, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      b.fillStyle = COL.woodD; b.fillRect(0, 124 + o, WW, 6); b.fillStyle = COL.wood; for (i = 0; i < WW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = COL.woodL; b.fillRect(0, 116 + o, WW, 2);
      b.fillStyle = '#5A3A22'; b.fillRect(0, 130 + o, WW, 12);
      b.fillStyle = COL.wood; b.fillRect(0, 142 + o, WW, 80); b.fillStyle = '#7A4E2C'; b.fillRect(0, 142 + o, WW, 2); b.fillStyle = COL.woodD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, WW, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % WW, 148 + o + (i % 8) * 7, 1, 7);
      b.fillStyle = '#E8D8A8'; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % WW, 6 + (i * 17) % 40, 1, 1); }
    c.drawImage(BG, -12 + ox, -12 + oy);
  }

  /* ------------------------------------------------------------ the player loop */
  var S = { clip: null, idx: 0, t: 0, speed: 1, paused: false, old: false, last: 0, farmKills: 0, farmStart: null, live: true };
  function clipByName(n) { return CLIPS[n]; }
  function nextOf(i) { return S.old ? CLIPS.old : CLIPS[ORDER[(i + 1) % ORDER.length]]; }
  function setClip(name) { S.prev = S.clip && S.clip !== CLIPS[name] ? S.clip : null; S.prevDur = S.prev ? S.prev.realDur() : 0; S.clip = CLIPS[name]; S.idx = Math.max(0, ORDER.indexOf(name)); S.t = 0; caption(S.clip.cap); if (name === 'farm') S.farmKills = 0; }
  function caption(s) { var e = document.getElementById('cap'); if (e) { e.textContent = s; e.className = ''; void e.offsetWidth; e.className = 'on'; } }
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now;
    if (!S.paused && S.clip) {
      var c = S.clip, t0 = S.t; S.t += dt * S.speed;
      if (c.name === 'farm') c.kills.forEach(function (k) { var r = c.realOf(k); if (r > t0 && r <= S.t) S.farmKills++; });
      if (S.t >= c.realDur()) { if (S.old) setClip('old'); else if (S.single) { S.single = false; setClip(ORDER[(S.idx + 1) % ORDER.length]); } else setClip(ORDER[(S.idx + 1) % ORDER.length]); }
    }
    draw();
    requestAnimationFrame(frame);
  }
  function draw() { var c = S.clip, n = S.old ? null : nextOf(S.idx), rd = c.realDur(), tn = S.t - rd; render(c, S.t, (n && n !== c) ? n : null, tn, S.prev, S.prev ? S.prevDur + S.t : undefined); }

  function warmAll(done) {
    var jobs = [], anims = ['idle', 'attack', 'cast', 'hit', 'walkin', 'victory', 'defeated'];
    function add(h, an, fl, tr) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, fl, tr]); }
    ['attack', 'cast', 'idle', 'walkin', 'victory'].forEach(function (an) { add(hero, an, false, TRAIL); add(hero, an, true, TRAIL); add(hero, an, false, COL.orange); });
    add(hero, 'attack', false, null); add(hero, 'idle', false, null);
    add(mate, 'attack', false, MATE_TRAIL);
    Object.keys(FOES).forEach(function (id) { ['idle', 'walkin', 'hit'].forEach(function (an) { add(FOES[id], an, true); }); });
    add(FOES.recruit, 'defeated', true);
    var i = 0, bar = document.getElementById('load');
    (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++]; spr(j[0], j[1], j[2], j[3], j[4], ''); } if (bar) bar.style.width = (100 * i / jobs.length) + '%'; if (i < jobs.length) setTimeout(step, 0); else done(); })();
  }

  function boot() {
    P = window.PEOPLE; hero = P.avatar(); mate = P.crewmate('brakka');
    disp = document.getElementById('lab'); D = disp.getContext('2d'); D.imageSmoothingEnabled = false;
    wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    lo = document.createElement('canvas'); lo.width = W; lo.height = H; L = lo.getContext('2d'); L.imageSmoothingEnabled = false;
    CLIPS.light = buildLight(); CLIPS.sword = buildSword(); CLIPS.fruit = buildFruit(); CLIPS.ult = buildUlt(false); CLIPS.ultshort = buildUlt(true); CLIPS.assist = buildAssist(); CLIPS.farm = buildFarm(); CLIPS.old = buildOld();
    warmAll(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; setClip('light'); LAB.ready = true; requestAnimationFrame(frame); });
  }

  window.LAB = {
    ready: false, clips: ORDER.concat(['old']),
    play: function (name) { if (!CLIPS[name]) return false; S.paused = false; S.old = name === 'old' ? S.old : false; setClip(name); syncOld(); return true; },
    speed: function (x) { if (x !== undefined) { S.speed = clamp(+x, 0.25, 1); var sl = document.getElementById('spd'); if (sl) sl.value = S.speed; } return S.speed; },
    old: function (on) { S.old = !!on; setClip(S.old ? 'old' : 'light'); syncOld(); return S.old; },
    seek: function (name, realMs) { S.paused = true; var ix = ORDER.indexOf(name); S.prev = ix > 0 ? CLIPS[ORDER[ix - 1]] : null; S.prevDur = S.prev ? S.prev.realDur() : 0; S.clip = CLIPS[name]; S.idx = Math.max(0, ORDER.indexOf(name)); S.t = realMs; caption(S.clip.cap); draw(); return CLIPS[name].warp(realMs); },
    resume: function () { S.paused = false; },
    keys: function (name) { var c = CLIPS[name]; return c.keys.map(function (g) { var g0 = Math.floor(g), fr = g - g0, st = c.stops.filter(function (x) { return x.s === g0; })[0]; return Math.round(c.realOf(g0) + (fr && st ? fr * st.d : 0)); }); },
    info: function (name) { var c = CLIPS[name]; return { game: c.dur, real: Math.round(c.realDur()), stops: c.stops.map(function (s) { return [s.s, s.d, s.kind]; }), kills: c.kills.length }; },
    stats: function () { var f = CLIPS.farm; return { farmKillsLive: S.farmKills, farmKills: f.kills.length, farmRealMs: Math.round(f.realDur()), killsPerSec: +(f.kills.length / (f.realDur() / 1000)).toFixed(2), clip: S.clip && S.clip.name, t: Math.round(S.t) }; },
    errors: function () { return P ? P.errors.slice() : []; }
  };
  function syncOld() { var b = document.getElementById('oldb'); if (b) b.className = S.old ? 'on' : ''; }

  window.addEventListener('DOMContentLoaded', function () {
    document.getElementById('spd').addEventListener('input', function (e) { LAB.speed(e.target.value); });
    document.querySelectorAll('[data-clip]').forEach(function (b) { b.addEventListener('click', function () { LAB.play(b.getAttribute('data-clip')); }); });
    document.getElementById('oldb').addEventListener('click', function () { LAB.old(!S.old); });
    window.PEOPLE.ready(boot);
  });
})();
