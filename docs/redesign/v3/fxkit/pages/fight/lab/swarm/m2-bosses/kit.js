/* M2 BOSSES (swarm lane, brief 039): the kit. Self-contained: a 320 x 180 world (the house size) shown at 4x, a golden-hour deck,
   the hero from PEOPLE, a pixel painter for bosses drawn from shapes (rim light + shadow + inner outlines), the boss HUD and a hi-res text overlay.
   Every boss registers M2.reg({ id, name, dur, keys, best, scene(t), bg/back/deck/front/fx(ctx,t,K), hero(t), hp(t), text(t), portrait }).
   Nothing outside this folder is edited. */
(function () {
  'use strict';
  var W = 320, H = 180, S = 4, GY = 160, HX = 78;
  /* ---------------------------------------------------------------- colour + maths */
  var CC = {};
  function C(hex) { if (CC[hex] !== undefined) return CC[hex]; var h = hex.replace('#', ''), r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16); return (CC[hex] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(p) { return 1 - (1 - p) * (1 - p); }
  function eo3(p) { return 1 - Math.pow(1 - p, 3); }
  function ei(p) { return p * p; }
  function eio(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function back(p) { var c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function wob(t, f, a) { return Math.round(Math.sin(t * f) * a); }
  var OL = '#1A0E1E';

  /* ---------------------------------------------------------------- shapes (inside functions with a bounding box) */
  function bb(f, x0, y0, x1, y1) { f.bb = [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)]; return f; }
  function E(cx, cy, rx, ry) { return bb(function (x, y) { var a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; return a * a + b * b <= 1; }, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1); }
  function R(x, y, w, h) { return bb(function (px, py) { return px >= x && px < x + w && py >= y && py < y + h; }, x, y, x + w, y + h); }
  function P(pts) { var xs = pts.filter(function (v, i) { return !(i % 2); }), ys = pts.filter(function (v, i) { return i % 2; });
    return bb(function (x, y) { var px = x + .5, py = y + .5, ins = false, n = pts.length / 2; for (var i = 0, j = n - 1; i < n; j = i++) { var xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins; } return ins; }, Math.min.apply(0, xs) - 1, Math.min.apply(0, ys) - 1, Math.max.apply(0, xs) + 1, Math.max.apply(0, ys) + 1); }
  function U() { var fs = [].slice.call(arguments).filter(Boolean); var b = [1e9, 1e9, -1e9, -1e9]; fs.forEach(function (f) { b[0] = Math.min(b[0], f.bb[0]); b[1] = Math.min(b[1], f.bb[1]); b[2] = Math.max(b[2], f.bb[2]); b[3] = Math.max(b[3], f.bb[3]); });
    return bb(function (x, y) { for (var i = 0; i < fs.length; i++) if (fs[i](x, y)) return true; return false; }, b[0], b[1], b[2], b[3]); }
  function D(a, b) { return bb(function (x, y) { return a(x, y) && !b(x, y); }, a.bb[0], a.bb[1], a.bb[2], a.bb[3]); }
  function I(a, b) { return bb(function (x, y) { return a(x, y) && b(x, y); }, Math.max(a.bb[0], b.bb[0]), Math.max(a.bb[1], b.bb[1]), Math.min(a.bb[2], b.bb[2]), Math.min(a.bb[3], b.bb[3])); }
  /* rotate a shape about (cx, cy) by ang radians */
  function T(f, cx, cy, ang) { var c = Math.cos(-ang), s = Math.sin(-ang), b = f.bb, xs = [], ys = [];
    [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].forEach(function (p) { var dx = p[0] - cx, dy = p[1] - cy; xs.push(cx + dx * Math.cos(ang) - dy * Math.sin(ang)); ys.push(cy + dx * Math.sin(ang) + dy * Math.cos(ang)); });
    return bb(function (x, y) { var dx = x + .5 - cx, dy = y + .5 - cy; return f(cx + dx * c - dy * s - .5, cy + dx * s + dy * c - .5); }, Math.min.apply(0, xs) - 1, Math.min.apply(0, ys) - 1, Math.max.apply(0, xs) + 1, Math.max.apply(0, ys) + 1); }
  function M(f, dx, dy) { return bb(function (x, y) { return f(x - dx, y - dy); }, f.bb[0] + dx, f.bb[1] + dy, f.bb[2] + dx, f.bb[3] + dy); }
  /* a thick line (capsule) */
  function L(x0, y0, x1, y1, r) { var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    return bb(function (x, y) { var px = x + .5 - x0, py = y + .5 - y0, k = clamp((px * dx + py * dy) / l2, 0, 1), qx = px - k * dx, qy = py - k * dy; return qx * qx + qy * qy <= r * r; }, Math.min(x0, x1) - r - 1, Math.min(y0, y1) - r - 1, Math.max(x0, x1) + r + 1, Math.max(y0, y1) + r + 1); }

  /* ---------------------------------------------------------------- the painter: a pixel buffer for one boss layer */
  function Painter(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d');
    this.img = this.g.createImageData(w, h); this.b = new Uint32Array(this.img.data.buffer); }
  Painter.prototype.clear = function () { this.b.fill(0); return this; };
  Painter.prototype.px = function (x, y, col) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.b[y * this.w + x] = typeof col === 'number' ? col : C(col); };
  Painter.prototype.rect = function (x, y, w, h, col) { var c = C(col); for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.px(x + i, y + j, c); };
  Painter.prototype.line = function (x0, y0, x1, y1, col) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var c = C(col), dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (var n = 0; n < 2000; n++) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
  /* fill a shape: tones = [light, base, shadow(, deep)]; o.ol inner outline colour ('' = none), o.lx/ly light direction (default top right), o.rim light width, o.sh shadow depth, o.band: horizontal band fn(y)->tone index override */
  Painter.prototype.fill = function (f, tones, o) { o = o || {}; var b = f.bb, w = this.w, hh = this.h, lx = o.lx === undefined ? 1 : o.lx, ly = o.ly === undefined ? -1 : o.ly, rim = o.rim === undefined ? 1 : o.rim, sh = o.sh === undefined ? 3 : o.sh,
      ol = o.ol === undefined ? C(OL) : (o.ol ? C(o.ol) : 0), T = tones.map(C), x0 = Math.max(0, b[0]), y0 = Math.max(0, b[1]), x1 = Math.min(w - 1, b[2]), y1 = Math.min(hh - 1, b[3]);
    if (typeof tones === 'string') T = [C(tones), C(tones), C(tones)];
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { if (!f(x, y)) continue; var c;
      if (ol && (!f(x - 1, y) || !f(x + 1, y) || !f(x, y - 1) || !f(x, y + 1))) c = ol;
      else if (rim && !f(x + lx * rim, y + ly * rim)) c = T[0];
      else if (sh && T.length > 3 && !f(x - lx * sh * 2, y - ly * sh * 2) && !f(x - lx * sh, y - ly * sh)) c = T[3];
      else if (sh && !f(x - lx * sh, y - ly * sh)) c = T[2];
      else c = T[1];
      if (o.tex) { var k = o.tex(x, y); if (k !== null && k !== undefined) c = T[k]; if (ol && c === T[k] && (!f(x - 1, y) || !f(x + 1, y) || !f(x, y - 1) || !f(x, y + 1))) c = ol; }
      this.b[y * w + x] = c; } return this; };
  Painter.prototype.flat = function (f, col) { var b = f.bb, c = C(col); for (var y = Math.max(0, b[1]); y <= Math.min(this.h - 1, b[3]); y++) for (var x = Math.max(0, b[0]); x <= Math.min(this.w - 1, b[2]); x++) if (f(x, y)) this.b[y * this.w + x] = c; return this; };
  /* outline the whole layer (outside silhouette) and put it on a 2d context at ox, oy */
  Painter.prototype.out = function (ctx, ox, oy, o) { o = o || {}; var w = this.w, h = this.h, b = this.b, oc = C(o.white ? '#FFFFFF' : (o.ol || OL)), add = [], i, x, y;
    if (o.ol !== false) { for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (b[i]) continue; if ((x > 0 && b[i - 1]) || (x < w - 1 && b[i + 1]) || (y > 0 && b[i - w]) || (y < h - 1 && b[i + w])) add.push(i); }
      for (i = 0; i < add.length; i++) b[add[i]] = oc;
      if (o.white) { add = []; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (b[i]) continue; if ((x > 0 && b[i - 1] === oc) || (x < w - 1 && b[i + 1] === oc) || (y > 0 && b[i - w] === oc) || (y < h - 1 && b[i + w] === oc)) add.push(i); } for (i = 0; i < add.length; i++) b[add[i]] = oc; } }
    if (o.shear) { var cp = new Uint32Array(b); b.fill(0); for (y = 0; y < h; y++) { var dx = o.shear(y) | 0; for (x = 0; x < w; x++) { var sx = x - dx; if (sx >= 0 && sx < w) b[y * w + x] = cp[y * w + sx]; } } }
    if (o.flipX) { for (y = 0; y < h; y++) { var row = b.subarray(y * w, y * w + w); row.reverse(); } }
    this.g.putImageData(this.img, 0, 0); ctx.drawImage(this.c, Math.round(ox), Math.round(oy)); };

  /* ---------------------------------------------------------------- the golden-hour deck */
  var SKY = [['#2B1B47', 0], ['#3B1F55', 12], ['#55265E', 24], ['#7A2F62', 36], ['#A63E60', 48], ['#CF5658', 60], ['#EB7650', 70], ['#F79C52', 80], ['#FFC468', 88], ['#FFDE8E', 93]];
  var SKY_FOG = ['#3A3550', '#433C58', '#4C4360', '#554A66', '#5E526C', '#685A70', '#726274', '#7C6A78', '#88747C', '#927E80'];
  var SKY_NIGHT = ['#0B0C24', '#0F1230', '#13163A', '#181B44', '#1D204C', '#232654', '#2A2C5C', '#323366', '#3B3B70', '#45447A'];
  function mixHex(a, b, p) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), r = Math.round(lerp(A >> 16, B >> 16, p)), g = Math.round(lerp((A >> 8) & 255, (B >> 8) & 255, p)), bl = Math.round(lerp(A & 255, B & 255, p)); return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1); }
  /* p quantised so a recolour is a few planned frames (portable: pre-made palettes) */
  function q(p) { return Math.round(clamp(p, 0, 1) * 4) / 4; }
  function skyCol(i, o) { var c = SKY[i][0]; if (o.fog) c = mixHex(c, SKY_FOG[i], q(o.fog)); if (o.night) c = mixHex(c, SKY_NIGHT[i], q(o.night)); if (o.red) c = mixHex(c, ['#3A0A14', '#4A0C18', '#5A0E1C', '#6A1220', '#7C1624', '#901C26', '#A82428', '#C0302A', '#D8442C', '#EC5A30'][i], q(o.red)); if (o.sepia) c = mixHex(c, sepiaOf(c), q(o.sepia)); return c; }
  function sepiaOf(c) { var A = parseInt(c.slice(1), 16), l = (0.3 * (A >> 16) + 0.59 * ((A >> 8) & 255) + 0.11 * (A & 255)) / 255; return mixHex('#2A1A10', '#F4DCA8', l); }
  function tone(c, o) { if (o.sepia) c = mixHex(c, sepiaOf(c), q(o.sepia)); if (o.fog) c = mixHex(c, '#6A6070', q(o.fog) * .55); if (o.night) c = mixHex(c, '#1A1C3A', q(o.night) * .6); if (o.red) c = mixHex(c, '#5A1018', q(o.red) * .45); return c; }
  function sky(ctx, t, o) {
    for (var i = 0; i < SKY.length; i++) { var y0 = SKY[i][1], y1 = i + 1 < SKY.length ? SKY[i + 1][1] : 96; ctx.fillStyle = skyCol(i, o); ctx.fillRect(0, y0, W, y1 - y0); }
    if (!o.noSun) { var sx = 238, sy = 95, r = 17, sc = o.night ? ['#E8E4FF', '#C8C4F0'] : ['#FFF1B8', '#FFE08A'];
      for (var y = -r; y <= 0; y++) { var hw = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillStyle = y < -10 ? sc[0] : sc[1]; if (o.fog) ctx.fillStyle = mixHex(ctx.fillStyle, '#9A8C8A', q(o.fog) * .7); ctx.fillRect(sx - hw, sy + y, hw * 2 + 1, 1); }
      ctx.fillStyle = skyCol(8, o); ctx.fillRect(sx - r, 86, 2 * r + 1, 1); ctx.fillRect(sx - r, 90, 2 * r + 1, 1); }
    /* long cloud strips, lit from below */
    var cl = [[18, 30, 70, 4], [150, 22, 90, 3], [250, 40, 60, 3], [96, 52, 80, 3], [200, 64, 46, 2]];
    cl.forEach(function (c, k) { var x = Math.round(c[0] + ((t * .002 * (1 + k * .3)) % 360)) % 380 - 30; ctx.fillStyle = tone(k < 2 ? '#6A2A5E' : '#9A3A5E', o); ctx.fillRect(x, c[1], c[2], c[3]); ctx.fillStyle = tone(k < 2 ? '#C85A60' : '#F09060', o); ctx.fillRect(x + 4, c[1] + c[3], c[2] - 10, 1); });
  }
  function sea(ctx, t, o) { var bands = ['#4A2F62', '#3E2958', '#35244F', '#2C1F46']; for (var i = 0; i < 4; i++) { ctx.fillStyle = tone(bands[i], o); ctx.fillRect(0, 96 + i * 6, W, 6); }
    ctx.fillStyle = tone('#5E3A6C', o); for (var k = 0; k < 14; k++) { var x = ((k * 53 + Math.floor(t / 90)) % 340) - 10, y = 98 + (k * 7) % 20; ctx.fillRect(x, y, 6 + (k % 3) * 3, 1); }
    if (!o.noSun) { ctx.fillStyle = o.night ? '#C8C4F0' : '#FFD27A'; for (var j = 0; j < 9; j++) { var w = 16 - j * 1.2 + ((Math.floor(t / 140) + j) % 3) * 2, yy = 97 + j * 2.4; ctx.fillRect(Math.round(238 - w / 2 + ((j * 5 + Math.floor(t / 200)) % 5) - 2), Math.round(yy), Math.round(w), 1); } } }
  function isle(ctx, o) { ctx.fillStyle = tone('#2E1C45', o); ctx.fillRect(40, 92, 74, 4); ctx.fillRect(52, 88, 46, 4); ctx.fillRect(62, 84, 22, 4); ctx.fillRect(70, 81, 8, 3);
    ctx.fillRect(88, 74, 1, 14); ctx.fillRect(84, 73, 9, 1); ctx.fillRect(82, 74, 3, 1); ctx.fillRect(92, 74, 3, 1); }
  function bulwark(ctx, t, o) { ctx.fillStyle = tone('#4E2C20', o); ctx.fillRect(0, 121, W, 14); ctx.fillStyle = tone('#3A2018', o); for (var x = 6; x < W; x += 34) ctx.fillRect(x, 121, 4, 14);
    ctx.fillStyle = tone('#5E3828', o); ctx.fillRect(0, 126, W, 1); ctx.fillRect(0, 131, W, 1);
    ctx.fillStyle = tone('#8A5432', o); ctx.fillRect(0, 117, W, 4); ctx.fillStyle = tone(o.night ? '#7A6A9A' : '#E0A05C', o); ctx.fillRect(0, 117, W, 1); ctx.fillStyle = tone('#2A160F', o); ctx.fillRect(0, 121, W, 1); }
  function deck(ctx, t, o) { var rows = [['#7C4A2C', 135, 6], ['#73442A', 141, 7], ['#7C4A2C', 148, 8], ['#73442A', 156, 9], ['#7C4A2C', 165, 15]];
    rows.forEach(function (r, i) { ctx.fillStyle = tone(r[0], o); ctx.fillRect(0, r[1], W, r[2]); ctx.fillStyle = tone('#4A2A1A', o); ctx.fillRect(0, r[1], W, 1); ctx.fillStyle = tone(o.night ? '#6A5070' : '#A8683C', o); ctx.fillRect(0, r[1] + 1, W, 1);
      ctx.fillStyle = tone('#4A2A1A', o); for (var x = (i * 37) % 70; x < W; x += 70) ctx.fillRect(x, r[1], 1, r[2]); ctx.fillStyle = tone('#3E2216', o); for (var n = 0; n < 4; n++) ctx.fillRect(((i * 91 + n * 83) % W), r[1] + 3, 1, 1); });
    ctx.fillStyle = tone('#2A160F', o); ctx.fillRect(0, 135, W, 1); }
  function mast(ctx, t, o) { if (o.noMast) return; ctx.fillStyle = tone('#3E2618', o); ctx.fillRect(26, 0, 8, 136); ctx.fillStyle = tone('#6A4228', o); ctx.fillRect(31, 0, 2, 136); ctx.fillStyle = tone('#22130C', o); ctx.fillRect(26, 0, 1, 136);
    ctx.fillStyle = tone('#3E2618', o); ctx.fillRect(4, 12, 96, 4); ctx.fillStyle = tone('#6A4228', o); ctx.fillRect(4, 12, 96, 1);
    if (!o.noSail) sail(ctx, t, o, 0); ctx.fillStyle = tone('#2A1A12', o); ctx.fillRect(34, 16, 1, 104); ctx.fillRect(10, 16, 1, 1); }
  function sail(ctx, t, o, rip) { var b = Math.sin(t / 700) * 2; for (var y = 16; y < 64; y++) { var p = (y - 16) / 48, bul = Math.round(Math.sin(p * Math.PI) * (8 + b)), x0 = 6 + Math.round(p * 8) + Math.round(Math.sin(p * Math.PI) * 3), x1 = 98 + bul - Math.round(p * 4), w = x1 - x0;
      var seam = (y - 16) % 12 === 11; ctx.fillStyle = tone(seam ? '#B89468' : '#E8D0A0', o); ctx.fillRect(x0, y, w, 1);
      ctx.fillStyle = tone(seam ? '#9A7A54' : '#C8AC7C', o); ctx.fillRect(x0, y, Math.round(w * .22), 1); ctx.fillStyle = tone(seam ? '#8A6A48' : '#A88C60', o); ctx.fillRect(x0, y, Math.round(w * .08), 1);
      ctx.fillStyle = tone(seam ? '#D8BC8C' : '#FFF0CC', o); ctx.fillRect(x0 + Math.round(w * .62), y, Math.round(w * .2), 1); ctx.fillStyle = tone('#FFF8E0', o); ctx.fillRect(x1 - 3, y, 2, 1);
      ctx.fillStyle = tone('#5A3E28', o); ctx.fillRect(x0 - 1, y, 1, 1); ctx.fillRect(x1, y, 1, 1); }
    ctx.fillStyle = tone('#5A3E28', o); ctx.fillRect(12, 64, 86, 1); ctx.fillStyle = tone('#8C6E48', o); for (var x = 16; x < 96; x += 8) ctx.fillRect(x, 17, 1, 2); ctx.fillStyle = tone('#2A1A12', o); ctx.fillRect(97, 64, 1, 1); for (var k = 0; k < 18; k++) ctx.fillRect(Math.round(97 + k * 2.2), 64 + k * 3, 1, 3); }
  function lantern(ctx, x, y, t, lit, o) { ctx.fillStyle = '#2A160F'; ctx.fillRect(x, y - 6, 1, 6); ctx.fillStyle = '#3E2618'; ctx.fillRect(x - 3, y, 7, 9); ctx.fillStyle = lit ? (Math.floor(t / 120) % 5 ? '#FFD86A' : '#FFF0B0') : '#3A3448'; ctx.fillRect(x - 2, y + 1, 5, 7); ctx.fillStyle = '#2A160F'; ctx.fillRect(x - 3, y + 4, 7, 1); }
  function shadow(ctx, x, w, y) { ctx.fillStyle = 'rgba(30,10,20,0.38)'; var hw = Math.round(w / 2); ctx.fillRect(x - hw + 2, (y || GY), hw * 2 - 4, 1); ctx.fillRect(x - hw, (y || GY) + 1, hw * 2, 2); ctx.fillRect(x - hw + 3, (y || GY) + 3, hw * 2 - 6, 1); }

  /* ---------------------------------------------------------------- hero (PEOPLE) */
  var HERO = null;
  /* keys: [[t, x, y, anim, flip, arc]] ; a segment interpolates x/y to the next key (eased), arc lifts y by a parabola */
  function path(t, keys) { var k = 0; while (k + 1 < keys.length && keys[k + 1][0] <= t) k++; var a = keys[k], b = keys[k + 1], x = a[1], y = a[2];
    if (b) { var p = seg(t, a[0], b[0]), e = a[6] === 'lin' ? p : eo(p); x = lerp(a[1], b[1], e); y = lerp(a[2], b[2], e) - (a[5] ? Math.sin(p * Math.PI) * a[5] : 0); }
    return { x: Math.round(x), y: Math.round(y), anim: a[3] || 'idle', tick: (t - a[0]) / 100, flip: !!a[4], air: !!(a[5]) }; }
  function hero(ctx, st) { if (!st || st.hide || !HERO) return; if (!st.air && st.y >= GY - 2) shadow(ctx, st.x, 22); else shadow(ctx, st.x, Math.max(10, 22 - (GY - st.y) / 4));
    window.PEOPLE.draw(ctx, HERO, st.x, st.y, { size: 'stage', anim: st.anim, tick: Math.max(0, st.tick), flip: st.flip, noWeapon: st.noWeapon, white: st.white || 0 }); }
  /* the standard counter: dash in, three flurry poses, a finisher, hop home. Returns the key list and hit times. */
  function counter(t0, tx, o) { o = o || {}; var y = o.y || GY, k = [[t0, HX, GY, 'crouch'], [t0 + 140, HX + 8, GY, 'dash'], [t0 + 260, tx, y, o.jump ? 'jump' : 'dash', false, o.jump || 0]];
    var tt = t0 + 260, an = ['flurry_a', 'flurry_b', 'flurry_c'], hits = []; for (var i = 0; i < 3; i++) { k.push([tt, tx, y, an[i]]); hits.push(tt + 40); tt += o.step || 170; }
    k.push([tt, tx, y, 'downslash']); hits.push(tt + 90); tt += 420; k.push([tt, tx, y, 'jump', false, 26]); k.push([tt + 300, HX, GY, 'land']); k.push([tt + 500, HX, GY, 'idle']);
    return { keys: k, hits: hits, end: tt + 500 }; }

  /* ---------------------------------------------------------------- the boss HUD */
  function hud(ctx, B, t, o) { if (o.noHud) return; var hp = B.hp ? B.hp(t) : 1, x0 = 94, y0 = 3, w = 132;
    ctx.fillStyle = '#0E0A1C'; ctx.fillRect(x0, y0, w, 24); ctx.fillStyle = '#8A1622'; ctx.fillRect(x0, y0, w, 1); ctx.fillRect(x0, y0 + 23, w, 1); ctx.fillRect(x0, y0, 1, 24); ctx.fillRect(x0 + w - 1, y0, 1, 24);
    ctx.fillStyle = '#1C1430'; ctx.fillRect(x0 + 2, y0 + 2, 20, 20);
    if (B._pt) ctx.drawImage(B._pt, x0 + 2, y0 + 2);
    ctx.fillStyle = '#3A0A12'; ctx.fillRect(x0 + 25, y0 + 15, w - 29, 6); ctx.fillStyle = '#E8343C'; var hw = Math.round((w - 31) * clamp(hp, 0, 1)); ctx.fillRect(x0 + 26, y0 + 16, hw, 4); ctx.fillStyle = '#FF8A70'; ctx.fillRect(x0 + 26, y0 + 16, hw, 1);
    if (B.guard) { var g = B.guard(t); if (g !== null && g !== undefined) { ctx.fillStyle = '#20304A'; ctx.fillRect(x0 + 25, y0 + 21, w - 29, 2); ctx.fillStyle = g >= 1 ? '#FFFFFF' : '#7FD8FF'; ctx.fillRect(x0 + 26, y0 + 21, Math.round((w - 31) * clamp(g, 0, 1)), 1); } } }

  /* ---------------------------------------------------------------- registry + render */
  var M2 = window.M2 = { list: [], W: W, H: H, S: S, GY: GY, HX: HX, C: C, clamp: clamp, seg: seg, eo: eo, eo3: eo3, ei: ei, eio: eio, lerp: lerp, back: back, rng: rng, wob: wob, OL: OL,
    E: E, R: R, P: P, U: U, D: D, I: I, T: T, M: M, L: L, Painter: Painter, path: path, counter: counter, shadow: shadow, lantern: lantern, tone: tone, mixHex: mixHex, sail: sail, isle: isle, q: q,
    reg: function (b) { b.keys = b.keys || {}; M2.list.push(b); }, get: function (id) { return M2.list.filter(function (b) { return b.id === id; })[0]; } };
  /* text overlay items: { s, x, y (world px), size (world px), col, stroke, align, rot } */
  function texts(oc, items) { items.forEach(function (it) { if (!it || !it.s) return; var sz = Math.round((it.size || 10) * S); oc.save(); oc.font = sz + "px 'Jersey 25', monospace"; oc.textAlign = it.align || 'center'; oc.textBaseline = 'middle';
    oc.lineJoin = 'round'; oc.translate(Math.round(it.x * S), Math.round(it.y * S)); if (it.scale) oc.scale(it.scale, it.scale);
    if (it.stroke !== false) { oc.lineWidth = Math.max(6, sz / 5); oc.strokeStyle = it.stroke || '#140C1C'; oc.strokeText(it.s, 0, 0); }
    oc.fillStyle = it.col || '#FFFFFF'; oc.fillText(it.s, 0, 0); if (it.hi) { oc.save(); oc.beginPath(); oc.rect(-2000, -sz, 4000, sz * .55); oc.clip(); oc.fillStyle = it.hi; oc.fillText(it.s, 0, 0); oc.restore(); } oc.restore(); }); }
  /* damage number helper: n at (x,y) born at t0 */
  M2.num = function (t, t0, n, x, y, col, size) { var a = t - t0; if (a < 0 || a > 650) return null; var p = a < 100 ? 1 + .35 * Math.sin(a / 100 * Math.PI) : 1; return { s: String(n), x: x, y: y - Math.min(a, 300) / 30, size: (size || 11) * p, col: col || '#FFF2C0' }; };
  M2.word = function (t, t0, dur, s, x, y, col, size) { var a = t - t0; if (a < 0 || a > dur) return null; var p = a < 120 ? back(a / 120) : 1; return { s: s, x: x, y: y, size: (size || 16) * p, col: col || '#FFFFFF' }; };
  /* spark star at (x,y) */
  M2.spark = function (ctx, x, y, r, col) { ctx.fillStyle = col || '#FFFFFF'; ctx.fillRect(x - r, y, 2 * r + 1, 1); ctx.fillRect(x, y - r, 1, 2 * r + 1); if (r > 3) { ctx.fillRect(x - 1, y - 1, 3, 3); } };
  M2.burst = function (ctx, t, t0, x, y, n, col, len) { var a = t - t0; if (a < 0 || a > 260) return; var p = a / 260; ctx.fillStyle = col || '#FFF6D0'; for (var i = 0; i < n; i++) { var an = i / n * Math.PI * 2 + .3, r0 = 4 + p * (len || 18), r1 = r0 + (1 - p) * 6; for (var r = r0; r < r1; r++) ctx.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), 1, 1); } if (a < 60) M2.spark(ctx, x, y, 6, '#FFFFFF'); };
  M2.debris = function (ctx, t, t0, x, y, n, cols, seed) { var a = t - t0; if (a < 0 || a > 800) return; var r = rng(seed || 7); for (var i = 0; i < n; i++) { var vx = (r() - .5) * 120, vy = -40 - r() * 90, s = a / 1000, px = x + vx * s, py = y + vy * s + 260 * s * s; if (py > GY + 4) py = GY + 4; ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(Math.round(px), Math.round(py), 2, 2); } };
  M2.dizzy = function (ctx, t, x, y, rx, col) { for (var i = 0; i < 3; i++) { var a = t / 260 + i * 2.09, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * rx * .3; M2.spark(ctx, Math.round(px), Math.round(py), 2, col || '#FFE070'); } };
  M2.telegraphLine = function (ctx, t, x0, y0, x1, y1, col) { var on = Math.floor(t / 80) % 2; ctx.fillStyle = on ? (col || '#FF3A3A') : '#FFD0C0'; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (var i = 0; i < n; i += 1) { if ((i + Math.floor(t / 40)) % 6 > 3) continue; ctx.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), 1, 1); } };
  /* a solid red danger band on the deck (stripes march) */
  M2.zone = function (ctx, t, x0, x1, y0, y1, p) { ctx.fillStyle = 'rgba(200,20,30,' + (0.18 + 0.2 * p) + ')'; ctx.fillRect(Math.round(x0), y0, Math.round(x1 - x0), y1 - y0); ctx.fillStyle = Math.floor(t / 90) % 2 ? '#FF4040' : '#FFB0A0'; ctx.fillRect(Math.round(x0), y0, Math.round(x1 - x0), 1); ctx.fillRect(Math.round(x0), y1 - 1, Math.round(x1 - x0), 1); };

  var world = document.createElement('canvas'); world.width = W; world.height = H; var wc = world.getContext('2d'); wc.imageSmoothingEnabled = false;
  var cur = null, t0 = performance.now(), frozen = null, errs = [], playAll = false;
  M2.render = function (B, t, oc) {
    var o = B.scene ? (B.scene(t) || {}) : {}; wc.setTransform(1, 0, 0, 1, 0, 0); wc.fillStyle = '#000'; wc.fillRect(0, 0, W, H);
    var sh = o.shake ? Math.round(o.shake) : 0, sx = sh ? Math.round(Math.sin(t * 0.21) * sh) : 0, sy = sh ? Math.round(Math.cos(t * 0.17) * sh * .6) : 0; if (o.kick) sx += o.kick;
    wc.setTransform(1, 0, 0, 1, sx, sy);
    sky(wc, t, o); if (B.bg) B.bg(wc, t, o); sea(wc, t, o); if (!o.noIsle) isle(wc, o); if (B.back) B.back(wc, t, o);
    bulwark(wc, t, o); lantern(wc, 128, 104, t, o.lamp1 !== false, o); lantern(wc, 300, 104, t, o.lamp2 !== false, o); deck(wc, t, o); mast(wc, t, o); if (B.deck) B.deck(wc, t, o);
    var hs = B.hero ? B.hero(t) : { x: HX, y: GY, anim: 'idle', tick: t / 100 }; if (!o.heroOver) hero(wc, hs); if (B.front) B.front(wc, t, o); if (o.heroOver) hero(wc, hs); if (B.fx) B.fx(wc, t, o);
    if (o.flash) { wc.fillStyle = o.flash; wc.fillRect(-8, -8, W + 16, H + 16); }
    wc.setTransform(1, 0, 0, 1, 0, 0); hud(wc, B, t, o); if (B.hudx) B.hudx(wc, t, o);
    oc.imageSmoothingEnabled = false; oc.setTransform(1, 0, 0, 1, 0, 0); oc.drawImage(world, 0, 0, W * S, H * S);
    var tx = B.text ? (B.text(t) || []) : []; if (!o.noHud) tx.unshift({ s: B.name, x: 121, y: 10.5, size: 8.5, col: '#FFE8D0', align: 'left' }); texts(oc, tx); };
  M2.portrait = function (B) { if (B._pt || !B.portrait) return; var c = document.createElement('canvas'); c.width = 20; c.height = 20; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; B.portrait(g); B._pt = c; };
  M2.errors = errs;
  M2.H_ = hero;
  M2.heroOf = function () { return HERO; };
  M2.boot = function (cb) { window.PEOPLE.ready(function () { HERO = window.PEOPLE.avatar(); M2.list.forEach(function (b) { try { if (b.init) b.init(); M2.portrait(b); } catch (e) { errs.push(b.id + ': ' + e); } }); cb && cb(); }); };
})();
