// px.js: a tiny pixel rasteriser for deck bosses (Fable, 2026-12-16). Everything is drawn as whole art pixels into a
// Uint32 buffer (no anti-aliasing), each body part gets the game's shared 1-px outline (#0A1226), and one RIM pass
// lights the edges that face the boss's own light. Drawn per frame, so limbs move without rotating bitmaps.
(function () {
  'use strict';
  function H(s) { var n = parseInt(s.slice(1), 16); return (0xFF000000 | ((n & 255) << 16) | (n & 0xFF00) | (n >> 16)) >>> 0; }
  function mix(a, b, k) { var r = (a & 255) + ((b & 255) - (a & 255)) * k, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k, bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k; return (0xFF000000 | (bl << 16) | (g << 8) | r) >>> 0; }
  var OL = H('#0A1226');
  function PX(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.m = null; }
  PX.prototype = {
    on: function () { this.m = Array.prototype.slice.call(arguments); return this; },   // next draws only change pixels of these colours
    off: function () { this.m = null; return this; },
    set: function (x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; var i = y * this.w + x; if (this.m && this.m.indexOf(this.d[i]) < 0) return; this.d[i] = c; },
    get: function (x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[y * this.w + x]; },
    rect: function (x, y, w, h, c) { x = Math.round(x); y = Math.round(y); for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c); return this; },
    ell: function (cx, cy, rx, ry, c) { for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v <= 1) this.set(x, y, c); } return this; },
    ring: function (cx, cy, r, th, c) { for (var y = Math.floor(cy - r); y <= cy + r; y++) for (var x = Math.floor(cx - r); x <= cx + r; x++) { var d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d <= r && d >= r - th) this.set(x, y, c); } return this; },
    limb: function (x0, y0, x1, y1, r0, r1, c) {   // a capsule whose radius goes r0 -> r1
      var dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
      for (var y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (var x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        var t = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; var r = r0 + (r1 - r0) * t;
        if (Math.hypot(x + 0.5 - x0 - dx * t, y + 0.5 - y0 - dy * t) <= r) this.set(x, y, c); } return this; },
    line: function (x0, y0, x1, y1, th, c) { return this.limb(x0, y0, x1, y1, th / 2, th / 2, c); },
    poly: function (p, c) { var ys = p.map(function (q) { return q[1]; }), y0 = Math.floor(Math.min.apply(null, ys)), y1 = Math.ceil(Math.max.apply(null, ys)), n = p.length;
      for (var y = y0; y <= y1; y++) { var yc = y + 0.5, xs = []; for (var i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort(function (a, b) { return a - b; }); for (var k = 0; k + 1 < xs.length; k += 2) for (var x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.set(x, y, c); } return this; },
    curve: function (pts, r0, r1, c) { var n = pts.length - 1; for (var i = 0; i < n; i++) this.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c); return this; },
    outline: function (c) { c = c || OL; var w = this.w, h = this.h, d = this.d, o = new Uint32Array(d);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = y * w + x; if (d[i]) continue; if ((x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w])) o[i] = c; } this.d = o; return this; },
    blit: function (s, dx, dy) { dx = dx | 0; dy = dy | 0; for (var y = 0; y < s.h; y++) { var Y = y + dy; if (Y < 0 || Y >= this.h) continue; for (var x = 0; x < s.w; x++) { var v = s.d[y * s.w + x]; if (!v) continue; var X = x + dx; if (X < 0 || X >= this.w) continue; this.d[Y * this.w + X] = v; } } return this; },
    part: function (fn) { var q = new PX(this.w, this.h); fn(q); q.off(); q.outline(); this.blit(q, 0, 0); return this; },   // one body part with its own outline
    rim: function (lx, ly, R, col, skip) {   // edges that face the light at (lx,ly) take its colour: near = strong, far = weak (two flat steps)
      var w = this.w, h = this.h, d = this.d, o = new Uint32Array(d);
      for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) { var i = y * w + x, v = d[i]; if (!v || v === OL || (skip && skip.indexOf(v) >= 0)) continue;
        var dx = lx - x, dy = ly - y, D = Math.hypot(dx, dy); if (D > R || D < 1) continue; var sx = Math.abs(dx) > Math.abs(dy) * 0.4 ? (dx > 0 ? 1 : -1) : 0, sy = Math.abs(dy) > Math.abs(dx) * 0.4 ? (dy > 0 ? 1 : -1) : 0;
        var n1 = d[(y + sy) * w + x + sx]; if (n1 === OL || !n1) o[i] = mix(v, col, D < R * 0.5 ? 0.7 : 0.4); }
      this.d = o; return this; },
    tint: function (col, k) { var d = this.d; for (var i = 0; i < d.length; i++) if (d[i]) d[i] = mix(d[i], col, k); return this; },
    toCanvas: function (cv) { cv = cv || document.createElement('canvas'); cv.width = this.w; cv.height = this.h; var g = cv.getContext('2d'), im = g.createImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.d); g.putImageData(im, 0, 0); return cv; }
  };
  window.PX = PX; PX.H = H; PX.mix = mix; PX.OL = OL;
})();
