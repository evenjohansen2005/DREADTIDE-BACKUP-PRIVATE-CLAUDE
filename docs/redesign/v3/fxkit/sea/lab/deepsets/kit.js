// lab copy of the helper kit (the same code is inlined in ../../deepsets.js)
(function () {
  function q4(v) { return Math.round(v / 4) * 4; }
  function hs(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function Grid(w, h) { this.w = w; this.h = h; this.a = new Uint8Array(w * h); }
  var GP = Grid.prototype;
  GP.set = function (x, y, v) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = v; return this; };
  GP.get = function (x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.a[y * this.w + x]; };
  GP.rect = function (x, y, w, h, v) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, v); return this; };
  GP.ell = function (cx, cy, rx, ry, v) { for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var dx = (x - cx) / (rx + .4), dy = (y - cy) / (ry + .4); if (dx * dx + dy * dy <= 1) this.set(x, y, v); } return this; };
  GP.line = function (x0, y0, x1, y1, th, v) { var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 1.5); for (var k = 0; k <= n; k++) { var p = k / n; this.rect(Math.round(x0 + (x1 - x0) * p - th / 2), Math.round(y0 + (y1 - y0) * p - th / 2), th, th, v); } return this; };
  GP.curve = function (pts, t0, t1, v) { for (var i = 0; i < pts.length - 1; i++) { var p = i / (pts.length - 1), th = Math.max(1, Math.round(t0 + (t1 - t0) * p)); this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], th, v); } return this; };
  GP.poly = function (p, v) { var y, i, j, n = p.length, y0 = 1e9, y1 = -1e9; for (i = 0; i < n; i++) { y0 = Math.min(y0, p[i][1]); y1 = Math.max(y1, p[i][1]); } for (y = Math.floor(y0); y <= y1; y++) { var xs = []; for (i = 0, j = n - 1; i < n; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y + .5) !== (b[1] > y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, v); } return this; };
  GP.each = function (f) { for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) { var r = f(x, y, this.a[y * this.w + x]); if (r !== undefined) this.a[y * this.w + x] = r; } return this; };
  GP.flip = function () { var g = new Grid(this.w, this.h); for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) g.a[y * this.w + x] = this.a[y * this.w + this.w - 1 - x]; return g; };
  // bake: pal[m] = [dark, mid, light] (shaded: lit edge, shadow edge, dither band, specks) or 'colour' (flat). o.light: -1 lit from the left (default), 1 from the right
  GP.bake = function (pal, o) { o = o || {}; var L = o.light || -1, nz = o.noise === undefined ? .05 : o.noise, c = document.createElement('canvas'), g, x, y, m; c.width = this.w; c.height = this.h; g = c.getContext('2d');
    for (y = 0; y < this.h; y++) for (x = 0; x < this.w; x++) { m = this.a[y * this.w + x]; if (!m) continue; var p = pal[m], col; if (!p) continue; if (typeof p === 'string') col = p; else {
      var up = this.get(x, y - 1), sd = this.get(x + L, y), dn = this.get(x, y + 1), os = this.get(x - L, y), E = function (q) { return q === 0; };
      if (E(up) || E(sd)) col = p[2]; else if (E(dn) || E(os)) col = p[0];
      else if ((E(this.get(x, y - 2)) || E(this.get(x + 2 * L, y)) || E(this.get(x + L, y - 1))) && (x + y) % 2 === 0) col = p[2];
      else if (E(this.get(x, y + 2)) || E(this.get(x - 2 * L, y)) || ((E(this.get(x, y + 3)) || E(this.get(x - 3 * L, y))) && (x + y) % 2)) col = p[0];
      else col = hs(x, y * 7 + m) < nz ? p[0] : hs(x * 3, y + m) < nz * .5 ? p[2] : p[1]; }
      g.fillStyle = col; g.fillRect(x, y, 1, 1); } return c; };
  var CA = {}; function cache(k, f) { return CA[k] || (CA[k] = f()); }
  function blit(x, cv, px, py, a) { var s = x.imageSmoothingEnabled; x.imageSmoothingEnabled = false; if (a !== undefined) x.globalAlpha = a; x.drawImage(cv, q4(px), q4(py), cv.width * 4, cv.height * 4); if (a !== undefined) x.globalAlpha = 1; x.imageSmoothingEnabled = s; }
  function B(x, c, px, py, w, h) { x.fillStyle = c; x.fillRect(q4(px), q4(py), w, h); }
  window.DSKIT = { q4: q4, hs: hs, Grid: Grid, cache: cache, blit: blit, B: B };
})();
