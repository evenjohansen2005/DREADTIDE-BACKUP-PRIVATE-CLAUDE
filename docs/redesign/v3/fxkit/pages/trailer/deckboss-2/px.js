// px.js: a tiny art-resolution rasteriser for deck-size bosses (DECK-BOSS DB2, Opus 5.5, 2026-12-16).
// Every shape is filled pixel by pixel at ART resolution (1 art px = 2 screen px on the deck), shaded in FLAT tones from a palette ramp by
// a point light (the boss's ONE STORY LIGHT) plus a dim dusk sky; each part gets a dark inner line where it overlaps an earlier part,
// and the whole sprite gets the game's shared 1-art-px outline #0A1226. No anti-aliasing, no blur, no dither.
(function () {
  var OUT = [10, 18, 38];
  function H(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function ramp(a) { return a.map(H); }
  function PX(w, h, ox, oy) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.c = new Uint8ClampedArray(w * h * 4); this.id = new Int16Array(w * h).fill(-1); this.dark = []; this.noLine = []; this.n = 0; this.L = []; }
  PX.prototype.part = function (r, noLine) { this.dark[this.n] = r[0]; this.noLine[this.n] = !!noLine; return this.n++; };
  PX.prototype.put = function (bx, by, col, p) { if (bx < 0 || by < 0 || bx >= this.w || by >= this.h) return; var i = by * this.w + bx; this.c[i * 4] = col[0]; this.c[i * 4 + 1] = col[1]; this.c[i * 4 + 2] = col[2]; this.c[i * 4 + 3] = 255; this.id[i] = p; };
  // light: I = base + sky(from above) + sum of point lights (Lambert * falloff) + subsurface lights (falloff only)
  PX.prototype.light = function (nx, ny, nz, x, y, z, o) {
    var I = (o && o.base !== undefined ? o.base : 0.1) + Math.max(0, -ny * 0.55 + nz * 0.35) * (this.sky !== undefined ? this.sky : 0.32);
    for (var k = 0; k < this.L.length; k++) { var L = this.L[k], lx = L.x - x, ly = L.y - y, lz = L.z - z, d2 = lx * lx + ly * ly + lz * lz, d = Math.sqrt(d2) || 1, f = L.r * L.r / (L.r * L.r + d2);
      if (L.sss) I += L.k * f; else I += L.k * f * Math.max(0, (nx * lx + ny * ly + nz * lz) / d); }
    return I;
  };
  PX.prototype.tone = function (r, I, o) { var i = Math.floor(I * (r.length - 1) * (o && o.gain || 1) + (o && o.lift || 0)); return Math.max(o && o.min || 0, Math.min(r.length - 1 - (o && o.cap || 0), i)); };
  // ellipse (optionally rotated), a sphere-ish normal; o.clip(x,y) keeps a pixel; o.pat(x,y,i,I) may change the tone index; o.emit = flat colour
  PX.prototype.ell = function (cx, cy, rx, ry, r, o) {
    o = o || {}; var p = this.part(r, o.noLine), rot = o.rot || 0, c = Math.cos(rot), s = Math.sin(rot), m = Math.max(rx, ry) + 1, zr = Math.min(rx, ry) * (o.zk || 1);
    var x0 = Math.floor(cx - m + this.ox), x1 = Math.ceil(cx + m + this.ox), y0 = Math.floor(cy - m + this.oy), y1 = Math.ceil(cy + m + this.oy);
    for (var by = y0; by <= y1; by++) for (var bx = x0; bx <= x1; bx++) {
      var x = bx - this.ox + 0.5, y = by - this.oy + 0.5, dx0 = x - cx, dy0 = y - cy, dx = (dx0 * c + dy0 * s) / rx, dy = (-dx0 * s + dy0 * c) / ry, q = dx * dx + dy * dy;
      if (q > 1) continue; if (o.clip && !o.clip(x, y)) continue;
      if (o.emit) { this.put(bx, by, o.emit, p); continue; }
      var nz = Math.sqrt(1 - q), nx = dx * c - dy * s, ny = dx * s + dy * c, I = this.light(nx, ny, nz, x, y, nz * zr, o), i = this.tone(r, I, o);
      if (o.pat) i = Math.max(0, Math.min(r.length - 1, o.pat(x, y, i, I)));
      this.put(bx, by, r[i], p);
    }
    return p;
  };
  // tube along a polyline, radius from r0 to r1 (or a function of the param u), a round normal across it
  PX.prototype.tube = function (pts, r0, r1, r, o) {
    o = o || {}; var p = this.part(r, o.noLine), segs = [], tot = 0, i, k;
    for (i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001; segs.push([a, b, l, tot]); tot += l; }
    var rad = typeof r0 === 'function' ? r0 : function (u) { return r0 + (r1 - r0) * u; }, mr = 0; for (k = 0; k <= 20; k++) mr = Math.max(mr, rad(k / 20));
    var xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; });
    var x0 = Math.floor(Math.min.apply(0, xs) - mr - 1 + this.ox), x1 = Math.ceil(Math.max.apply(0, xs) + mr + 1 + this.ox), y0 = Math.floor(Math.min.apply(0, ys) - mr - 1 + this.oy), y1 = Math.ceil(Math.max.apply(0, ys) + mr + 1 + this.oy);
    for (var by = y0; by <= y1; by++) for (var bx = x0; bx <= x1; bx++) {
      var x = bx - this.ox + 0.5, y = by - this.oy + 0.5, best = 1e9, bnx = 0, bny = 0, bu = 0, brr = 0;
      for (k = 0; k < segs.length; k++) { var S = segs[k], ax = S[0][0], ay = S[0][1], vx = S[1][0] - ax, vy = S[1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (S[2] * S[2]))), px = ax + vx * t, py = ay + vy * t, d = Math.hypot(x - px, y - py), u = (S[3] + t * S[2]) / tot, rr = rad(u);
        if (d <= rr && d / rr < best) { best = d / rr; bnx = (x - px) / (rr || 1); bny = (y - py) / (rr || 1); bu = u; brr = rr; } }
      if (best > 1) continue; if (o.clip && !o.clip(x, y)) continue;
      if (o.emit) { this.put(bx, by, typeof o.emit === 'function' ? o.emit(bu, best) : o.emit, p); continue; }
      var nz = Math.sqrt(Math.max(0, 1 - bnx * bnx - bny * bny)), I = this.light(bnx, bny, nz, x, y, nz * brr, o), ii = this.tone(r, I, o);
      if (o.pat) ii = Math.max(0, Math.min(r.length - 1, o.pat(x, y, ii, I, bu)));
      this.put(bx, by, r[ii], p);
    }
    return p;
  };
  // polygon (even-odd), shaded with a dome normal over its bounding box (o.flat: one normal [nx,ny,nz])
  PX.prototype.poly = function (pts, r, o) {
    o = o || {}; var p = this.part(r, o.noLine), xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; });
    var mnx = Math.min.apply(0, xs), mxx = Math.max.apply(0, xs), mny = Math.min.apply(0, ys), mxy = Math.max.apply(0, ys), cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2, hw = (mxx - mnx) / 2 + 0.5, hh = (mxy - mny) / 2 + 0.5;
    for (var by = Math.floor(mny + this.oy); by <= Math.ceil(mxy + this.oy); by++) for (var bx = Math.floor(mnx + this.ox); bx <= Math.ceil(mxx + this.ox); bx++) {
      var x = bx - this.ox + 0.5, y = by - this.oy + 0.5, ins = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var yi = pts[i][1], yj = pts[j][1]; if ((yi > y) !== (yj > y) && x < (pts[j][0] - pts[i][0]) * (y - yi) / (yj - yi) + pts[i][0]) ins = !ins; }
      if (!ins) continue; if (o.clip && !o.clip(x, y)) continue;
      if (o.emit) { this.put(bx, by, typeof o.emit === 'function' ? o.emit(x, y) : o.emit, p); continue; }
      var nx, ny, nz; if (o.flat) { nx = o.flat[0]; ny = o.flat[1]; nz = o.flat[2]; } else { nx = (x - cx) / hw * 0.8; ny = (y - cy) / hh * 0.8; nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)); }
      var I = this.light(nx, ny, nz, x, y, nz * Math.min(hw, hh) * 0.6, o), ii = this.tone(r, I, o);
      if (o.pat) ii = Math.max(0, Math.min(r.length - 1, o.pat(x, y, ii, I)));
      this.put(bx, by, r[ii], p);
    }
    return p;
  };
  PX.prototype.dot = function (x, y, col, noLine) { var p = this.part([col], noLine === undefined ? true : noLine); this.put(Math.floor(x + this.ox), Math.floor(y + this.oy), col, p); };
  // finish: inner lines (a part's edge over an earlier part takes the part's darkest tone), then the outline; returns a canvas at art res
  PX.prototype.canvas = function (cv) {
    var w = this.w, h = this.h, c = this.c, id = this.id, o = new Uint8ClampedArray(c), i, x, y;
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; var p = id[i]; if (p < 0 || this.noLine[p]) continue;
      var nb = [id[i - 1], id[i + 1], id[i - w], id[i + w]]; for (var k = 0; k < 4; k++) if (nb[k] >= 0 && nb[k] < p && !this.noLine[nb[k]]) { var d = this.dark[p]; o[i * 4] = d[0]; o[i * 4 + 1] = d[1]; o[i * 4 + 2] = d[2]; break; } }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (id[i] >= 0) continue;
      if ((x > 0 && id[i - 1] >= 0) || (x < w - 1 && id[i + 1] >= 0) || (y > 0 && id[i - w] >= 0) || (y < h - 1 && id[i + w] >= 0)) { o[i * 4] = OUT[0]; o[i * 4 + 1] = OUT[1]; o[i * 4 + 2] = OUT[2]; o[i * 4 + 3] = 255; } }
    cv = cv || document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(new ImageData(o, w, h), 0, 0); return cv;
  };
  window.PXK = { PX: PX, ramp: ramp, H: H, OUT: OUT };
})();
