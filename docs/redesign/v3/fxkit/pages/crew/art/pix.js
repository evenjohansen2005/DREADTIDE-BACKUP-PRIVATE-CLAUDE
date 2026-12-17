/* c276 pix.js: a tiny hard-edged pixel rasteriser (no anti-aliasing, whole art pixels) for the crew busts and props.
   A Layer is a grid of colours; shapes are filled by scanline; outline() adds the 1-art-px dark rim. */
(function () {
  'use strict';
  var CC = {};
  function col(c) { if (typeof c === 'number') return c; var v = CC[c]; if (v !== undefined) return v; var h = c.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; v = (0xFF000000 | (parseInt(h.slice(4, 6), 16) << 16) | (parseInt(h.slice(2, 4), 16) << 8) | parseInt(h.slice(0, 2), 16)) >>> 0; CC[c] = v; return v; }
  function Layer(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.mode = 0; this.msk = null; }
  var P = Layer.prototype;
  P.set = function (x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; var i = y * this.w + x; if (this.mode === 1 && !this.d[i]) return; if (this.mode === 2 && this.d[i]) return; if (this.msk && !this.msk[i]) return; this.d[i] = c; };
  P.px = function (x, y, c) { this.set(x, y, col(c)); return this; };
  P.get = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[y * this.w + x]; };
  P.rect = function (x, y, w, h, c) { c = col(c); x = Math.round(x); y = Math.round(y); for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c); return this; };
  P.poly = function (pts, c) { c = col(c); var n = pts.length, y0 = 1e9, y1 = -1e9, i, y; for (i = 0; i < n; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (y = Math.floor(y0); y <= Math.ceil(y1); y++) { var sy = y + 0.5, xs = []; for (i = 0; i < n; i++) { var a = pts[i], b = pts[(i + 1) % n]; if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) { for (var x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c); } } return this; };
  P.ell = function (cx, cy, rx, ry, c) { c = col(c); for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) this.set(x, y, c); } return this; };
  P.ring = function (cx, cy, rx, ry, t, c) { c = col(c); for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var dx = (x + 0.5 - cx), dy = (y + 0.5 - cy), o = dx * dx / (rx * rx) + dy * dy / (ry * ry), i2 = dx * dx / ((rx - t) * (rx - t)) + dy * dy / ((ry - t) * (ry - t)); if (o <= 1 && i2 > 1) this.set(x, y, c); } return this; };
  P.line = function (x0, y0, x1, y1, c, t) { c = col(c); t = t || 1; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1, i; for (i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (t === 1) this.set(Math.round(x), Math.round(y), c); else for (var a = 0; a < t; a++) for (var b = 0; b < t; b++) this.set(Math.round(x - t / 2 + a + .5), Math.round(y - t / 2 + b + .5), c); } return this; };
  P.curve = function (p0, p1, p2, c, t) { var prev = p0, i; for (i = 1; i <= 16; i++) { var u = i / 16, x = (1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], y = (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]; this.line(prev[0], prev[1], x, y, c, t); prev = [x, y]; } return this; };
  /* atop(fn): paint only where the layer already has pixels (shading). under(fn): only where it is empty. */
  P.atop = function (fn) { var m = this.mode; this.mode = 1; fn(this); this.mode = m; return this; };
  P.under = function (fn) { var m = this.mode; this.mode = 2; fn(this); this.mode = m; return this; };
  /* only(colour, fn): paint only on pixels that currently have that colour */
  P.only = function (c, fn) { c = col(c); var m = new Uint8Array(this.d.length), i; for (i = 0; i < m.length; i++) m[i] = this.d[i] === c ? 1 : 0; var o = this.msk; this.msk = m; fn(this); this.msk = o; return this; };
  P.outline = function (c, diag) { c = col(c); var w = this.w, h = this.h, d = this.d, add = [], x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { if (d[y * w + x]) continue; var n = (x > 0 && d[y * w + x - 1]) || (x < w - 1 && d[y * w + x + 1]) || (y > 0 && d[(y - 1) * w + x]) || (y < h - 1 && d[(y + 1) * w + x]); if (n) add.push(y * w + x); } for (x = 0; x < add.length; x++) d[add[x]] = c; return this; };
  P.onto = function (dst, dx, dy) { dx = dx || 0; dy = dy || 0; for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) { var v = this.d[y * this.w + x]; if (v) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < dst.w && Y < dst.h) dst.d[Y * dst.w + X] = v; } } return dst; };
  P.flip = function () { var o = new Layer(this.w, this.h); for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) o.d[y * this.w + (this.w - 1 - x)] = this.d[y * this.w + x]; return o; };
  P.recolor = function (map) { var o = new Layer(this.w, this.h), k, m = {}; for (k in map) m[col(k)] = col(map[k]); for (var i = 0; i < this.d.length; i++) { var v = this.d[i]; o.d[i] = v && m[v] !== undefined ? m[v] : v; } return o; };
  P.canvas = function () { var c = document.createElement('canvas'); c.width = this.w; c.height = this.h; var g = c.getContext('2d'), im = g.createImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.d); g.putImageData(im, 0, 0); return c; };
  /* draw at whole scale k with nearest neighbour; alpha optional */
  P.draw = function (ctx, x, y, k, alpha) { var c = this._c || (this._c = this.canvas()); ctx.save(); ctx.imageSmoothingEnabled = false; if (alpha !== undefined) ctx.globalAlpha = alpha; ctx.drawImage(c, 0, 0, this.w, this.h, Math.round(x), Math.round(y), this.w * k, this.h * k); ctx.restore(); };
  window.PIX = { Layer: Layer, L: function (w, h) { return new Layer(w, h); }, col: col, OUT: '#0A1226' };
})();
