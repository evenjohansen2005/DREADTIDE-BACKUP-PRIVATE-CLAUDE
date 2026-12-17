/* w1 weapon loader (Opus 5.5, weapon artist w1, 2026-12-16). Loads weapons/<name>.png (1 px per art px, tip up) + <name>-fill.png (the temper mask:
   grey = fill order 1..255, alpha 0 = never filled) and gives b13's piece what it used from the m4 rasteriser:
   raster(ang) / sil(ang, col) / pix(ang) at any angle, rotated NATIVELY (nearest pixel about the grip, then the 1 px ink outline re-drawn), cached per angle.
   Angles: degrees clockwise from straight up, quantised to 64 steps as in b13. */
(function () {
  'use strict';
  var INK = [20, 12, 28];
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : ''; })();
  function q64(a) { a = ((a % 360) + 360) % 360; return Math.round(a / 5.625) * 5.625 % 360; }
  function W1W(name, meta) { this.name = name; this.meta = meta; this.len = meta.len; this.R = {}; this.S = {}; this.P = {}; }
  W1W.load = function (name, cb) {
    var meta = null, im = new Image(), mk = new Image(), n = 0, done = function () { if (++n === 3) { var w = new W1W(name, meta); w.boot(im, mk); cb(w); } };
    fetch(BASE + 'weapons/meta.json').then(function (r) { return r.json(); }).then(function (j) { meta = j[name]; done(); });
    im.onload = done; mk.onload = done; im.src = BASE + 'weapons/' + name + '.png'; mk.src = BASE + 'weapons/' + name + '-fill.png';
  };
  W1W.prototype.boot = function (im, mk) {
    var w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    g.drawImage(im, 0, 0); var d = g.getImageData(0, 0, w, h).data; g.clearRect(0, 0, w, h); g.drawImage(mk, 0, 0); var m = g.getImageData(0, 0, w, h).data;
    var A = function (x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0; };
    /* the colour pixels without their outline (outline = an INK pixel touching the outside) */
    this.src = []; var lo = 1e9, hi = -1e9;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (!d[o + 3]) continue;
      var isInk = d[o] === INK[0] && d[o + 1] === INK[1] && d[o + 2] === INK[2], edge = !A(x - 1, y) || !A(x + 1, y) || !A(x, y - 1) || !A(x, y + 1);
      if (isInk && edge) continue;
      var q = m[o + 3] ? (m[o] - 1) / 254 : -1; this.src.push({ x: x - this.meta.gx, y: y - this.meta.gy, rgb: [d[o], d[o + 1], d[o + 2]], q: q });
      if (q >= 0) { lo = Math.min(lo, this.meta.gy - y); hi = Math.max(hi, this.meta.gy - y); } }
    this.U0 = lo; this.U1 = hi;   /* the masked part's height range above the grip (for the F..S ruler) */
    var M = {}; this.src.forEach(function (p) { M[p.x + ',' + p.y] = p; }); this.map = M;
  };
  /* the rotated pixel list: every destination pixel samples the nearest source pixel (no gaps, no blur) */
  W1W.prototype.pix = function (ang) {
    ang = q64(ang); if (this.P[ang]) return this.P[ang];
    var a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), M = this.map, out = [], R = 0;
    this.src.forEach(function (p) { R = Math.max(R, Math.abs(p.x) + 1, Math.abs(p.y) + 1); });
    for (var y = -R - 1; y <= R + 1; y++) for (var x = -R - 1; x <= R + 1; x++) {
      /* inverse rotation (screen y down, clockwise positive) */
      var sx = Math.round(x * ca + y * sa), sy = Math.round(-x * sa + y * ca), p = M[sx + ',' + sy]; if (!p) continue;
      out.push({ x: x, y: y, u: -y * ca + x * sa, q: p.q, rgb: p.rgb, c: 'rgb(' + p.rgb[0] + ',' + p.rgb[1] + ',' + p.rgb[2] + ')' });
    }
    /* u: distance along the weapon from the grip (b13's ignite uses it) */
    out.forEach(function (p) { p.u = p.x * Math.sin(a) - p.y * Math.cos(a); });
    return (this.P[ang] = out);
  };
  function canvasOf(list, col, outline) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; list.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    var c = document.createElement('canvas'); c.width = x1 - x0 + 3; c.height = y1 - y0 + 3; var g = c.getContext('2d'), has = {};
    list.forEach(function (p) { has[p.x + ',' + p.y] = 1; });
    if (outline) { g.fillStyle = outline; list.forEach(function (p) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { var k = (p.x + v[0]) + ',' + (p.y + v[1]); if (!has[k]) g.fillRect(p.x + v[0] - x0 + 1, p.y + v[1] - y0 + 1, 1, 1); }); }); }
    list.forEach(function (p) { g.fillStyle = col || p.c; g.fillRect(p.x - x0 + 1, p.y - y0 + 1, 1, 1); });
    return { c: c, ox: 1 - x0, oy: 1 - y0 };
  }
  W1W.prototype.raster = function (ang) { ang = q64(ang); return this.R[ang] || (this.R[ang] = canvasOf(this.pix(ang), null, 'rgb(20,12,28)')); };
  W1W.prototype.sil = function (ang, col) { ang = q64(ang); var k = ang + col; return this.S[k] || (this.S[k] = canvasOf(this.pix(ang), col, col)); };
  window.W1W = W1W;
})();
