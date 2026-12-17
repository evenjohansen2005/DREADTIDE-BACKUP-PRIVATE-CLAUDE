/* ==== LIFTED for brief 054 (THE LANTERN MAW), unchanged except where marked: fight/lab/art/seaking/sculpt.js (whole) and the angler of fight/lab/art/seaking/kings.js
   (its helpers + angler(); the part bakes are split into steps so the toy can bake one per idle slice; the near-bow tentacle B is left out: the Maw attacks with its lure here).
   Kept inside toy.js so the game bundle's v4 file list stays frames.js icons.js index.html toy.js. */
/* SCULPT: bakes large pixel-art sprite parts ONCE at load from 3D-ish primitives (brief 037, seaking).
   Primitives (ellipsoids, sphere-swept tubes, flat membranes, blocks) write into a depth buffer; one light (a direction or a point)
   shades them, with cast shadows, crevice darkening, a palette ramp per material, ordered dither only at band edges,
   ink lines where a nearer surface overlaps a farther one, and a dark outline. The result is a plain image: in the game the
   monster is a handful of these images moved and swapped (nothing here runs per frame).
   window.SCULPT = { make(w, h, ox, oy) -> sculpt, hex(c), noise(x, y, s), fbm(x, y, s, oct), white(canvas, th), dark(canvas, col, lv) } */
(function () {
  'use strict';
  function hash(x, y, s) { var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vnoise(x, y, s) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s), u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function fbm(x, y, s, o) { o = o || 3; var t = 0, a = 0.5, f = 1, n = 0; for (var i = 0; i < o; i++) { t += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2; } return t / n; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function R(v) { return Math.round(v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var BAY = [0, 0.5, 0.75, 0.25];   // 2 x 2 ordered dither

  function S(w, h, ox, oy) {
    this.w = w; this.h = h; this.ox = ox || 0; this.oy = oy || 0; var n = w * h;
    this.Z = new Float32Array(n).fill(-1e9); this.M = new Int16Array(n).fill(-1); this.NX = new Float32Array(n); this.NY = new Float32Array(n); this.NZ = new Float32Array(n);
    this.U = new Float32Array(n); this.V = new Float32Array(n); this.P = new Int32Array(n); this.serial = 0;
  }
  /* write one pixel if nearer */
  S.prototype.put = function (i, z, m, nx, ny, nz, u, v, p) { if (z <= this.Z[i]) return; this.Z[i] = z; this.M[i] = m; this.NX[i] = nx; this.NY[i] = ny; this.NZ[i] = nz; this.U[i] = u; this.V[i] = v; this.P[i] = p; };
  /* ellipsoid: centre (x, y) in local units, radii rx ry, depth radius o.dz, base depth o.z, rotation o.rot, material o.m */
  S.prototype.ell = function (x, y, rx, ry, o) {
    o = o || {}; var dz = o.dz || Math.min(rx, ry), z0 = o.z || 0, m = o.m || 0, rot = o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot), p = ++this.serial, R = Math.max(rx, ry) + 1;
    var X0 = Math.max(0, Math.floor(x + this.ox - R)), X1 = Math.min(this.w - 1, Math.ceil(x + this.ox + R)), Y0 = Math.max(0, Math.floor(y + this.oy - R)), Y1 = Math.min(this.h - 1, Math.ceil(y + this.oy + R));
    for (var py = Y0; py <= Y1; py++) for (var px = X0; px <= X1; px++) {
      var gx = px - this.ox + 0.5 - x, gy = py - this.oy + 0.5 - y, lx = (gx * cr + gy * sr) / rx, ly = (-gx * sr + gy * cr) / ry, d2 = lx * lx + ly * ly;
      if (d2 >= 1) continue; if (o.clip && o.clip(px - this.ox, py - this.oy, lx, ly)) continue;
      var hh = Math.sqrt(1 - d2), nlx = lx * dz / rx, nly = ly * dz / ry, nx = nlx * cr - nly * sr, ny = nlx * sr + nly * cr, nz = hh, L = Math.sqrt(nx * nx + ny * ny + nz * nz);
      var uv = o.uv ? o.uv(lx, ly) : null;
      this.put(py * this.w + px, z0 + hh * dz, m, nx / L, ny / L, nz / L, uv ? uv[0] : px - this.ox, uv ? uv[1] : py - this.oy, p);
    }
    return this;
  };
  /* tube: a sphere swept along path(t) -> [x, y] with radius rad(t), depth o.z(t) (number or function), material o.m (number or function of t, v) */
  S.prototype.tube = function (path, rad, o) {
    o = o || {}; var N = 240, pts = [], len = [0], i, L = 0;
    for (i = 0; i <= N; i++) { pts.push(path(i / N)); if (i) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(L); } }
    var p = ++this.serial, s = 0, dzk = o.dzk || 1;
    while (s <= L) {
      var k = 1; while (k < N && len[k] < s) k++; var a = (s - len[k - 1]) / Math.max(1e-6, len[k] - len[k - 1]), t = (k - 1 + a) / N;
      var x = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * a, y = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * a, tx = pts[k][0] - pts[k - 1][0], ty = pts[k][1] - pts[k - 1][1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      var r = rad(t), z0 = typeof o.z === 'function' ? o.z(t) : (o.z || 0), dz = r * dzk, R = r + 1;
      var X0 = Math.max(0, Math.floor(x + this.ox - R)), X1 = Math.min(this.w - 1, Math.ceil(x + this.ox + R)), Y0 = Math.max(0, Math.floor(y + this.oy - R)), Y1 = Math.min(this.h - 1, Math.ceil(y + this.oy + R));
      for (var py = Y0; py <= Y1; py++) for (var px = X0; px <= X1; px++) {
        var gx = px - this.ox + 0.5 - x, gy = py - this.oy + 0.5 - y, d2 = (gx * gx + gy * gy) / (r * r); if (d2 >= 1) continue;
        var along = gx * tx + gy * ty; if (o.capped && ((t <= 0.001 && along < 0) || (t >= 0.999 && along > 0))) continue;
        var hh = Math.sqrt(1 - d2), v = (gx * -ty + gy * tx) / r, nx = gx / r * dzk, ny = gy / r * dzk, nz = hh, nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
        var m = typeof o.m === 'function' ? o.m(t, v) : (o.m || 0);
        if (m < 0) continue;
        this.put(py * this.w + px, z0 + hh * dz, m, nx / nl, ny / nl, nz / nl, s, v, p);
      }
      s += Math.max(0.5, r / 5);
    }
    return this;
  };
  /* flat polygon (fins, membranes, flags): constant depth o.z or o.zf(x, y), one normal o.n */
  S.prototype.poly = function (pts, o) {
    o = o || {}; var n = o.n || [0, 0, 1], nl = Math.hypot(n[0], n[1], n[2]), p = ++this.serial, m = o.m || 0, i, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    for (var py = Math.max(0, Math.floor(y0 + this.oy)); py <= Math.min(this.h - 1, Math.ceil(y1 + this.oy)); py++) for (var px = Math.max(0, Math.floor(x0 + this.ox)); px <= Math.min(this.w - 1, Math.ceil(x1 + this.ox)); px++) {
      var X = px - this.ox + 0.5, Y = py - this.oy + 0.5, inside = false;
      for (i = 0, j = pts.length - 1; i < pts.length; j = i++) { var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside; }
      if (!inside) continue; var j;
      this.put(py * this.w + px, o.zf ? o.zf(X, Y) : (o.z || 0), m, n[0] / nl, n[1] / nl, n[2] / nl, X, Y, p);
    }
    return this;
  };
  /* box seen from the front-left-top: front face, a top face o.top px deep, a right side face o.side px wide (stone blocks, towers) */
  S.prototype.box = function (x, y, w, h, o) {
    o = o || {}; var z = o.z || 0, m = o.m || 0, top = o.top || 0, side = o.side || 0;
    this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { z: z, m: m, n: [0, 0, 1] });
    if (top) this.poly([[x, y], [x + side, y - top], [x + w + side, y - top], [x + w, y]], { z: z - 1, m: o.mt === undefined ? m : o.mt, n: [0, -1, 0.5] });
    if (side) this.poly([[x + w, y], [x + w + side, y - top], [x + w + side, y + h - top], [x + w, y + h]], { z: z - 1, m: o.ms === undefined ? m : o.ms, n: [1, 0, 0.4] });
    return this;
  };
  /* bake: mats = [{ ramp: [dark..light hex], ink, tex(c) -> lum delta (c = {u, v, x, y, nx, ny, nz, lum, i}), emis(c) -> ramp index or -1, spec: 0..1, hi: hex, shadow: true }]
     o = { light: [lx, ly, lz] or pointLight: [x, y, z, power], amb, wrap, fog: [hex, amount], inkThr, outline: true } */
  S.prototype.bake = function (mats, o) {
    o = o || {}; var w = this.w, h = this.h, Z = this.Z, M = this.M, n = w * h, i, x, y;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    var RM = mats.map(function (m) { return { r: m.ramp.map(hex), er: (m.emisRamp || []).map(hex), ink: hex(m.ink || '#0A0612'), hi: m.hi ? hex(m.hi) : null, m: m }; });
    var amb = o.amb === undefined ? 0.16 : o.amb, wrap = o.wrap === undefined ? 0.25 : o.wrap, fog = o.fog ? [hex(o.fog[0]), o.fog[1]] : null;
    var L0 = o.light || [-0.6, -0.65, 0.55], ll = Math.hypot(L0[0], L0[1], L0[2]); L0 = [L0[0] / ll, L0[1] / ll, L0[2] / ll];
    var RIM = o.rim ? hex(o.rim.col) : null;
    var LUM = new Float32Array(n), IDX = new Int16Array(n).fill(-1), thr = o.inkThr || 7;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; var m = M[i]; if (m < 0) continue; if (!RM[m]) throw new Error("bad material " + m + " of " + RM.length); var mt = RM[m].m, nx = this.NX[i], ny = this.NY[i], nz = this.NZ[i], L = L0, att = 1;
      if (o.pointLight) { var pl = o.pointLight, lx = pl[0] - (x - this.ox), ly = pl[1] - (y - this.oy), lz = pl[2] - Z[i], lq = Math.hypot(lx, ly, lz); L = [lx / lq, ly / lq, lz / lq]; att = clamp(pl[3] / (lq + 1), 0.15, 1.4); }
      var dif = (nx * L[0] + ny * L[1] + nz * L[2] + wrap) / (1 + wrap); if (dif < 0) dif = 0;
      /* cast shadow: march toward the light in screen space */
      if (mt.shadow !== false && dif > 0) { var lxy = Math.hypot(L[0], L[1]) || 1e-3, sx = L[0] / lxy, sy = L[1] / lxy, slope = L[2] / lxy, zz = Z[i];
        for (var k = 2; k < (o.shadowLen || 40); k += 2) { var qx = Math.round(x + sx * k), qy = Math.round(y + sy * k); if (qx < 0 || qy < 0 || qx >= w || qy >= h) break; var q = qy * w + qx; if (M[q] >= 0 && Z[q] > zz + slope * k + 2) { dif *= 0.12; break; } } }
      /* crevices */
      var occ = 0; if (o.ao !== false) { for (var a = 0; a < 8; a++) { var ca = Math.cos(a * 0.785), sa = Math.sin(a * 0.785); for (var rr = 4; rr <= 10; rr += 6) { var ax = Math.round(x + ca * rr), ay = Math.round(y + sa * rr); if (ax < 0 || ay < 0 || ax >= w || ay >= h) continue; var aq = ay * w + ax; if (M[aq] >= 0) occ += clamp((Z[aq] - Z[i] - 1) / 14, 0, 1); } } occ /= 16; }
      var lum = (amb + (1 - amb) * dif * att) * (1 - 0.75 * occ);
      var c = { u: this.U[i], v: this.V[i], x: x - this.ox, y: y - this.oy, nx: nx, ny: ny, nz: nz, lum: lum, dif: dif, i: i, z: Z[i] };
      if (mt.tex) lum += mt.tex(c);
      LUM[i] = lum;
      var N = RM[m].r.length, em = mt.emis ? mt.emis(c) : -1, idx;
      if (em >= 100) idx = 200 + Math.round(em - 100);
      else if (em >= 0) idx = Math.min(N - 1, Math.round(em));
      else { idx = Math.round(clamp(lum, 0, 1.2) * (N - 1) + (BAY[(x & 1) + ((y & 1) << 1)] - 0.375) * (o.dither === undefined ? 0 : o.dither)); idx = clamp(idx, 0, N - 1); }
      if (mt.spec && em < 0 && dif > 0.2 && idx < 200) { var hx = L[0], hy = L[1], hz = L[2] + 1, hl = Math.hypot(hx, hy, hz), nh = (nx * hx + ny * hy + nz * hz) / hl; if (nh > 1 - mt.spec * 0.06) idx = 99; }
      if (o.rim && em < 0 && idx < 200 && nz < (o.rim.nz || 0.5) && (((nx * L[0] + ny * L[1]) > 0.28 && dif > 0.3) || (o.rim.up && ny < -0.6 && nz < 0.22))) idx = 98;   // rim light: grazing surfaces that face the light
      IDX[i] = idx;
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; var o4 = i * 4, m2 = M[i];
      if (m2 < 0) {   // outline outside the silhouette
        if (o.outline === false) continue; var nb = -1;
        if (x > 0 && M[i - 1] >= 0) nb = M[i - 1]; else if (x < w - 1 && M[i + 1] >= 0) nb = M[i + 1]; else if (y > 0 && M[i - w] >= 0) nb = M[i - w]; else if (y < h - 1 && M[i + w] >= 0) nb = M[i + w];
        if (nb >= 0 && !RM[nb].m.noOutline) { var ik = RM[nb].ink; d[o4] = ik[0]; d[o4 + 1] = ik[1]; d[o4 + 2] = ik[2]; d[o4 + 3] = 255; }
        continue;
      }
      var R2 = RM[m2], col = IDX[i] >= 200 ? R2.er[IDX[i] - 200] : IDX[i] === 98 ? RIM : IDX[i] === 99 ? (R2.hi || R2.r[R2.r.length - 1]) : R2.r[IDX[i]], ink = false, zz2 = Z[i];
      if (IDX[i] >= 200) { d[o4] = col[0]; d[o4 + 1] = col[1]; d[o4 + 2] = col[2]; d[o4 + 3] = 255; continue; }
      if (!R2.m.noInk) { [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (dd) { var qx = x + dd[0], qy = y + dd[1]; if (qx < 0 || qy < 0 || qx >= w || qy >= h) return; var q = qy * w + qx; if (M[q] >= 0 && Z[q] - zz2 > thr && !RM[M[q]].m.noInk) ink = true; }); }
      if (ink) col = R2.ink;
      var r = col[0], gg = col[1], b = col[2];
      if (o.fogX) { var fx = clamp(((x - this.ox) - o.fogX[0]) / (o.fogX[1] - o.fogX[0]), 0, 1), fq = Math.floor(fx * 4) / 4 * (o.fogX[3] || 0.8), fc = hex(o.fogX[2]); if (fq > 0 && IDX[i] < 200) { r = R(r + (fc[0] - r) * fq); gg = R(gg + (fc[1] - gg) * fq); b = R(b + (fc[2] - b) * fq); } }
      if (fog && !(R2.m.emis && R2.m.emis({ u: this.U[i], v: this.V[i], x: x - this.ox, y: y - this.oy, nx: 0, ny: 0, nz: 1, lum: 1, dif: 1, i: i, z: zz2 }) >= 0)) { r = Math.round(r + (fog[0][0] - r) * fog[1]); gg = Math.round(gg + (fog[0][1] - gg) * fog[1]); b = Math.round(b + (fog[0][2] - b) * fog[1]); }
      d[o4] = r; d[o4 + 1] = gg; d[o4 + 2] = b; d[o4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return { cv: cv, ox: this.ox, oy: this.oy, w: w, h: h };
  };

  /* a white outline copy (hit flash: big foes flash with an OUTLINE, never a fill): th px wide */
  function white(cv, th, col) {
    th = th || 2; var w = cv.width, h = cv.height, src = cv.getContext('2d').getImageData(0, 0, w, h).data, o = document.createElement('canvas'); o.width = w + 2 * th; o.height = h + 2 * th;
    var g = o.getContext('2d'), im = g.createImageData(o.width, o.height), d = im.data, W2 = o.width, c = hex(col || '#FFFFFF');
    function A(x, y) { x -= th; y -= th; return x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0; }
    for (var y = 0; y < o.height; y++) for (var x = 0; x < W2; x++) { if (A(x, y)) continue; var near = false; for (var dy = -th; dy <= th && !near; dy++) for (var dx = -th; dx <= th; dx++) if (Math.abs(dx) + Math.abs(dy) <= th && A(x + dx, y + dy)) { near = true; break; } if (near) { var q = (y * W2 + x) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; } }
    g.putImageData(im, 0, 0); return o;
  }
  /* a dark dithered silhouette (the shadow under the water) */
  function dark(cv, col, lv) {
    var w = cv.width, h = cv.height, src = cv.getContext('2d').getImageData(0, 0, w, h).data, o = document.createElement('canvas'); o.width = w; o.height = h;
    var g = o.getContext('2d'), im = g.createImageData(w, h), d = im.data, c = hex(col);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var q = (y * w + x) * 4; if (src[q + 3] === 0) continue; var on = lv >= 1 ? true : lv >= 0.5 ? ((x + y) & 1) === 0 : ((x & 1) === 0 && (y & 1) === 0); if (!on) continue; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; }
    g.putImageData(im, 0, 0); return o;
  }
  window.SCULPT = { make: function (w, h, ox, oy) { return new S(w, h, ox, oy); }, hex: hex, noise: vnoise, fbm: fbm, hash: hash, white: white, dark: dark };
})();

(function () {
  'use strict';
  var SC = window.SCULPT, fbm = SC.fbm, noise = SC.noise, hash = SC.hash;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function bez(p0, p1, p2, p3) { return function (t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }; }
  function poly(ptsFn, n) { var o = []; for (var i = 0; i <= n; i++) o.push(ptsFn(i / n)); return o; }
  function rotP(p, c, a) { var dx = p[0] - c[0], dy = p[1] - c[1], ca = Math.cos(a), sa = Math.sin(a); return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca]; }
  /* bake one part: bounds [x0, y0, x1, y1] in monster-local px */
  function part(b, build, mats, o) {
    b = b.map(Math.round);
    var s = SC.make(b[2] - b[0], b[3] - b[1], -b[0], -b[1]); build(s); var r = s.bake(mats, o || {});
    return { cv: r.cv, x0: b[0], y0: b[1], wh: SC.white(r.cv, 2) };
  }
  /* a sculpt seen through a scale (to bake a part bigger without rewriting it) */
  function scaled(s, k) {
    function zo(o) { var q = {}; for (var key in o) q[key] = o[key]; if (typeof q.z === 'number') q.z *= k; else if (typeof q.z === 'function') { var zf = q.z; q.z = function (t) { return zf(t) * k; }; } if (q.dz) q.dz *= k; if (q.clip) { var cf = q.clip; q.clip = function (x, y, lx, ly) { return cf(x / k, y / k, lx, ly); }; } return q; }
    return { ell: function (x, y, rx, ry, o) { return s.ell(x * k, y * k, rx * k, ry * k, zo(o || {})); },
      tube: function (path, rad, o) { return s.tube(function (t) { var p = path(t); return [p[0] * k, p[1] * k]; }, function (t) { return rad(t) * k; }, zo(o || {})); },
      poly: function (pts, o) { return s.poly(pts.map(function (p) { return [p[0] * k, p[1] * k]; }), zo(o || {})); } };
  }
  /* ---------- textures ---------- */
  function scales(c, cw, ch, k) {   // overlapping scales in (u along, v across) space
    var su = c.u / cw, sv = c.v * ch, row = Math.floor(su), fu = su - row, col = sv + (row & 1) * 0.5, fv = col - Math.floor(col);
    var d = Math.hypot((fv - 0.5) * 1.15, fu * 0.95);
    return (d > 0.92 ? -0.28 : 0.16 * (0.55 - d)) * (k || 1);
  }
  function pebble(c, cw, k) {   // hex pebbles in plain x, y (heads, rocks)
    var ch = cw * 0.8, row = Math.floor(c.y / ch), xs = c.x + (row & 1) * cw / 2, cx = Math.floor(xs / cw), fx = xs / cw - cx, fy = c.y / ch - row, d = Math.hypot(fx - 0.5, (fy - 0.5) * 1.1);
    return (d > 0.5 ? -0.22 : 0.12 * (0.35 - d) + (hash(cx, row, 3) - 0.5) * 0.08) * (k || 1);
  }
  function plates(c, step) { var f = (c.u / step) % 1; if (f < 0) f += 1; return f < 0.16 ? -0.3 : f < 0.4 ? 0.1 : 0; }
  function rings(c, step) { var f = (c.u / step) % 1; if (f < 0) f += 1; return f < 0.22 ? -0.22 : f > 0.75 ? 0.08 : 0; }

  /* ====================================================== 2. THE ABYSSAL ANGLER-KRAKEN (lit only by its own lure) */
  var LURE = [-236, -262];   // where the lure hangs at rest (monster-local); the light source of the whole scene
  function angler() {
    var dots = function (c, sz, thr) { var cx = Math.floor(c.x / sz), cy = Math.floor(c.y / sz); if (hash(cx, cy, 21) < thr) return false; var px = (cx + 0.5) * sz + (hash(cx, cy, 4) - 0.5) * sz * 0.5, py = (cy + 0.5) * sz + (hash(cx, cy, 8) - 0.5) * sz * 0.5; return Math.hypot(c.x - px, c.y - py) < 1.6 + hash(cx, cy, 2) * 1.2; };
    var M = {
      skin: { ramp: ['#040309', '#0A0814', '#110F1F', '#18182A', '#202434', '#2A343E', '#38484C', '#4E665E', '#709078'], ink: '#020106', spec: 0.45, hi: '#A8FFF0' },
      fang: { ramp: ['#141A22', '#2C3642', '#4E5E6C', '#7A8E9C', '#AAC0CA', '#D6E8EE', '#FFFFFF'], ink: '#05070A', spec: 0.6, hi: '#FFFFFF' },
      mouth: { ramp: ['#030104', '#0C0208', '#1A040E', '#2E0814', '#4A0E1A'], ink: '#010002', shadow: false, ao: false },
      sclera: { ramp: ['#1E1606', '#7A1A10', '#6E6014', '#A69A28', '#D2CC50', '#EEEC98', '#FFFFE0'], ink: '#0A0602', noInk: true },
      iris: { ramp: ['#1A0100', '#420500', '#781000', '#B02404', '#E04A14', '#FF8A3A'], ink: '#100100', noInk: true },
      lid: null, rod: null,
      sucker: { ramp: ['#08070C', '#121018', '#1C1822', '#26222C', '#322C36', '#403840'], ink: '#05020A', spec: 0.3, hi: '#A8B8B0' },
      bio: { ramp: ['#06141A', '#0C3A40', '#18787C', '#3CC8C0', '#9AF4EA'], ink: '#020106', noInk: true, emis: function (c) { var d = Math.hypot(c.u, c.v); return d < 0.35 ? 4 : d < 0.6 ? 3 : d < 0.85 ? 2 : 1; } }
    };
    M.skin.tex = function (c) { return (fbm(c.x / 9, c.y / 9, 30) - 0.5) * 0.16 + (fbm(c.x / 30, c.y / 30, 31) - 0.5) * 0.3; };
    M.skin.emis = function (c) { return dots(c, 14, 0.82) ? -2 : -1; };
    M.fang.tex = function (c) { return (fbm(c.x / 4, c.y / 9, 5) - 0.5) * 0.2; };
    M.sclera.emis = function (c) { var d = Math.hypot(c.x - c.ex, c.y - c.ey) / 40; var vein = fbm(c.x / 5, c.y / 5, 40) > 0.62 && d > 0.45; return vein ? 1 : clamp(6 - d * 5.4, 1, 6); };
    M.iris.emis = function (c) { var a = Math.atan2(c.y - c.ey, c.x - c.ex), r = Math.hypot(c.x - c.ex, c.y - c.ey) / 22; return clamp(5 - r * 3 + Math.sin(a * 9) * 0.6, 0, 5); };
    M.mouth.emis = function (c) { var d = Math.hypot(c.x + 20, (c.y + 100) * 1.6) / 120; return clamp(4.2 - d * 5, 0, 4); };
    M.sucker.tex = function (c) { var f = (c.u / 11) % 1; var r = Math.hypot((f - 0.5) * 11, (c.v + 0.62) * 14); return r < 2 ? -0.35 : r < 4.2 ? 0.22 : r < 5 ? -0.18 : 0; };
    var MATS = [M.skin, M.fang, M.mouth, M.sclera, M.iris, M.sucker, M.bio];
    var SKIN = 0, FANG = 1, MOUTH = 2, SCL = 3, IRIS = 4, SUCK = 5, BIO = 6;
    /* the skin's light comes from the lure: a point light */
    var LIT = { pointLight: [LURE[0], LURE[1], 150, 260], amb: 0.1, wrap: 0.15, shadowLen: 60, rim: { col: '#7AF0DC', nz: 0.55, up: true } }, LITB = { pointLight: LIT.pointLight, amb: 0.1, wrap: 0.15, shadowLen: 60, rim: LIT.rim, fogX: [110, 330, '#04070B', 0.85] };
    // skin emissive dots: the emis hook returns -2 for a dot, handled here by swapping to the bio ramp after bake (simple: dots get index of a bright skin tone)
    M.skin.emisRamp = ['#127A80', '#4AE0DA', '#D8FFFA'];
    M.skin.emis = function () { return -1; };
    var P = {}, steps = [];
    var EYE = [-78, -196];
    steps.push(function () { P.body = part([-260, -340, 340, 60], function (s) {
      // ragged dorsal rays with a web, breaking the round back
      var web = [[-10, -250]]; for (var r = 0; r < 6; r++) { var b = [10 + r * 34, -262 + r * 22], tp = [b[0] + 30 + r * 6, b[1] - 60 + r * 4 - (r === 1 ? 20 : 0)]; (function (b, tp) { s.tube(function (u) { return [lerp(b[0], tp[0], u), lerp(b[1], tp[1], u) + Math.sin(u * 3) * 4]; }, function (u) { return Math.max(0.8, 5 * (1 - u)); }, { z: -30, m: FANG, capped: true }); })(b, tp); web.push(tp); web.push([b[0] + 24, b[1] - 12]); }
      web.push([230, -100]); s.poly(web, { z: -50, m: SUCK, n: [0.2, -0.4, 1] });
      s.ell(50, -130, 205, 150, { z: 0, dz: 130, m: SKIN });   // the great head
      s.ell(170, -60, 110, 110, { z: -20, dz: 90, m: SKIN });  // the bulk behind
      s.ell(-40, -262, 70, 34, { z: 100, dz: 30, m: SKIN, rot: -0.2 });   // the brow mass over the eye
      s.ell(EYE[0], EYE[1], 56, 54, { z: 70, dz: 48, m: SKIN });   // the eye socket bulge
      s.ell(EYE[0] + 6, EYE[1] - 50, 60, 18, { z: 118, dz: 16, m: SKIN, rot: -0.15 });   // heavy upper lid fold
      s.ell(-150, -150, 44, 30, { z: 92, dz: 26, m: SKIN, rot: 0.3 });   // the upper lip lump
      for (var gr = 0; gr < 4; gr++) s.tube(bez([30 + gr * 22, -210 + gr * 8], [56 + gr * 22, -160], [60 + gr * 20, -100], [44 + gr * 18, -46 + gr * 4]), function () { return 7; }, { z: 104 - gr * 6, m: SKIN });   // gill ridges
      for (gr = 0; gr < 3; gr++) { (function (k) { var p0 = [124 + k * 26, -196 + k * 6]; s.tube(bez(p0, [p0[0] + 16, p0[1] + 40], [p0[0] + 18, p0[1] + 90], [p0[0] + 4, p0[1] + 128]), function (t) { return 6.5 * Math.sin(Math.PI * (0.08 + t * 0.84)); }, { z: 140, m: SKIN });
        s.tube(bez([p0[0] + 7, p0[1] + 6], [p0[0] + 21, p0[1] + 44], [p0[0] + 23, p0[1] + 90], [p0[0] + 10, p0[1] + 124]), function (t) { return 3.4 * Math.sin(Math.PI * (0.08 + t * 0.84)); }, { z: 141, m: MOUTH }); })(gr); }   // gill slits with raised lips
      [[[-20, -40], [80, -20], [200, -60], [300, -120]], [[60, -250], [130, -262], [200, -230], [290, -200]], [[180, -150], [230, -130], [270, -100], [320, -60]]].forEach(function (b, k) { s.tube(bez(b[0], b[1], b[2], b[3]), function (t) { return 3.5 + Math.sin(t * 9 + k) * 0.8; }, { z: 128 - k * 4, m: SKIN }); });   // scar ridges
      var fw = [[150, -70]]; for (var fr2 = 0; fr2 < 5; fr2++) { var ang = -0.2 + fr2 * 0.32, tp = [150 + Math.cos(ang) * 120, -70 + Math.sin(ang) * 90]; (function (tp) { s.tube(function (u) { return [lerp(150, tp[0], u), lerp(-70, tp[1], u) - Math.sin(u * 3) * 6]; }, function (u) { return Math.max(0.8, 4 * (1 - u)); }, { z: 150, m: FANG, capped: true }); })(tp); fw.push(tp); if (fr2 < 4) { var a2 = ang + 0.16; fw.push([150 + Math.cos(a2) * 90, -70 + Math.sin(a2) * 70]); } }
      s.poly(fw, { z: 146, m: SUCK, n: [0.3, -0.5, 1] });   // pectoral fin
      for (var lo = 0; lo < 9; lo++) { var lt = lo / 8, lx = lerp(-30, 260, lt), ly = -70 - Math.sin(lt * 2.6) * 70 - lt * 20; s.ell(lx, ly, 4.5, 4.5, { z: 170, dz: 2, m: BIO, uv: function (a, b2) { return [a, b2]; } }); }   // light organs along the flank
      for (var i = 0; i < 9; i++) { var a = -2.6 + i * 0.32; s.ell(40 + Math.cos(a) * 172, -140 + Math.sin(a) * 160, 14 + (i % 3) * 5, 10 + (i % 2) * 4, { z: 40, dz: 14, m: SKIN, rot: a }); }   // warts along the crown
      // the maw: a dark cave under the eye
      s.poly([[-196, -118], [-150, -132], [-60, -128], [40, -104], [90, -70], [40, -40], [-60, -46], [-160, -64], [-205, -92]], { z: 96, m: MOUTH, n: [0, 0, 1] });
      // upper fangs hanging down
      [[-188, -112, 30], [-170, -120, 46], [-150, -124, 26], [-128, -124, 54], [-104, -122, 32], [-80, -120, 44], [-54, -118, 24], [-30, -114, 38], [-6, -108, 22], [20, -100, 30], [46, -92, 18]].forEach(function (f, k) {
        s.tube(function (u) { return [f[0] + u * u * (k & 1 ? 6 : -4), f[1] + u * f[2]]; }, function (u) { return Math.max(0.6, (f[2] > 40 ? 5 : 3.8) * (1 - u)); }, { z: 104, m: FANG, capped: true }); });
      // the underbite: a huge lower jaw jutting forward, its fangs crossing the lip
      s.tube(bez([120, -10], [40, 10], [-120, -10], [-214, -66]), function (t) { return lerp(52, 30, t); }, { z: 70, dzk: 0.8, m: SKIN });
      [[-206, -84, 62], [-190, -76, 40], [-170, -66, 70], [-146, -58, 34], [-122, -52, 58], [-96, -48, 30], [-70, -44, 48], [-44, -42, 26], [-18, -40, 40], [8, -38, 22], [34, -40, 30], [60, -44, 18]].forEach(function (f, k) {
        s.tube(function (u) { return [f[0] + u * u * (k & 1 ? -8 : 7), f[1] - u * f[2]]; }, function (u) { return Math.max(0.6, (f[2] > 45 ? 6 : 4.2) * (1 - u)); }, { z: 112, m: FANG, capped: true }); });
    }, MATS, LITB); });
    /* the eye: open, half shut (hit), dead */
    var EB = [-46, -46, 46, 46];
    function eyeGeo(s, lid, dead) {
      var ec = { ex: 0, ey: 0 };
      M.sclera.emis = dead ? function () { return 1; } : function (c) { var d = Math.hypot(c.x, c.y) / 42; var vein = Math.abs(fbm(c.x / 7, c.y / 7, 40) - 0.5) < 0.035 && d > 0.6; return vein ? 1 : d > 0.93 ? 3 : clamp(7.2 - d * 4.4, 3, 6); };
      s.ell(0, 0, 42, 42, { z: 0, dz: 40, m: SCL });
      if (!dead) { s.ell(-14, -16, 5, 4, { z: 44, dz: 1, m: FANG }); s.ell(12, 14, 2, 2, { z: 44, dz: 1, m: FANG }); }   // wet glints
      if (!dead) s.ell(0, 0, 27, 27, { z: 41, dz: 2, m: IRIS });
      if (lid > 0) { s.ell(0, -44 + lid * 46, 46, 30, { z: 60, dz: 20, m: SKIN }); s.ell(0, 50 - lid * 24, 46, 26, { z: 60, dz: 20, m: SKIN }); }
      else { s.ell(0, -48, 46, 16, { z: 60, dz: 18, m: SKIN }); }
    }
    M.iris.emis = function (c) { var a = Math.atan2(c.y, c.x), r = Math.hypot(c.x, c.y) / 27; return clamp(4.6 - r * 3.4 + (fbm(a * 6, r * 3, 61) - 0.5) * 2.4, 0, 5); };
    var deadScl = { ramp: ['#16161A', '#2A2A30', '#44444C', '#62626A', '#8A8A90'], ink: '#060608', noInk: true, emis: function (c) { return clamp(4 - Math.hypot(c.x, c.y) / 12, 0, 4); } };
    var ELIT = { pointLight: [LURE[0] - EYE[0], LURE[1] - EYE[1], 150, 260], amb: 0.1, wrap: 0.15 };
    steps.push(function () { P.eye = [part(EB, function (s) { eyeGeo(s, 0); }, MATS, ELIT), part(EB, function (s) { eyeGeo(s, 0.7); }, MATS, ELIT), part(EB, function (s) { eyeGeo(s, 0.15, true); }, [deadScl, M.fang, M.mouth, deadScl, deadScl, M.sucker, M.bio].map(function (m, i) { return i === 0 ? M.skin : m; }), ELIT)]; });
    var pup = { ramp: ['#040002'], ink: '#040002', noInk: true, noOutline: true, emis: function () { return 0; } };
    steps.push(function () { P.pupil = part([-5, -18, 5, 18], function (s) { s.ell(0, 0, 3.5, 16, { m: 0 }); }, [pup], { outline: false }); });
    /* the lure rod: three sway frames; the lure itself is its own glowing part */
    var ROOT = [-6, -292];
    steps.push(function () { P.rod = [-1, 0, 1].map(function (k) { var tip = [LURE[0] + k * 18, LURE[1] - 14 - Math.abs(k) * 3];
      return part([-300, -380, 20, -230], function (s) { s.tube(bez(ROOT, [-20, -372], [-150 + k * 10, -384], tip), function (t) { return lerp(9, 3, t); }, { z: 40, m: SKIN }); }, MATS, LIT); }); });
    P.rodTip = [-1, 0, 1].map(function (k) { return [LURE[0] + k * 18, LURE[1] - 14 - Math.abs(k) * 3]; });
    var lureM = { ramp: ['#0A3A40', '#1A8A90', '#4ADCD8', '#A8FFF4', '#FFFFFF'], ink: '#021014', noInk: true, emis: function (c) { return clamp(4.6 - Math.hypot(c.x + 3, c.y + 4) / 4.2, 0, 4); } };
    steps.push(function () { P.lure = [1, 1.25].map(function (k) { return part([-26, -28, 26, 28], function (s) { s.ell(0, 0, 16 * k, 17 * k, { m: 0 }); s.tube(function (u) { return [Math.sin(u * 4) * 2, -12 - u * 6]; }, function () { return 2.5; }, { z: -2, m: 0 }); }, [lureM], { outline: true }); }); });
    /* tentacles: rising, curling at the tip, suckers on the inner side. side: -1 curls left */
    function tentacle(h, side, r0, fog, seed, curl) {
      var pts = function (t) {
        if (t < 0.72) { var u = t / 0.72; return [side * (Math.sin(u * 2.4 + seed) * 26 - 10 * u), 60 - u * h]; }
        var q = (t - 0.72) / 0.28, a = q * Math.PI * (1.3 + curl), R = 34 * (1 - q * 0.55), top = [side * (Math.sin(2.4 + seed) * 26 - 10), 60 - h];
        return [top[0] + side * (R - Math.cos(a) * R) * -1, top[1] - Math.sin(a) * R];
      };
      return part([-150, -h - 120, 150, 70], function (s) { s.tube(pts, function (t) { return Math.max(1.5, r0 * (1 - t * 0.86)); }, { z: 0, m: function (t, v) { return v * side > 0.3 ? SUCK : SKIN; } }); }, MATS, { pointLight: fog.L, amb: 0.1, wrap: 0.2, fog: fog.f, rim: { col: '#5ACCB8', nz: 0.5, up: true } });
    }
    steps.push(function () { P.tentA = [0, 1].map(function (k) { return tentacle(250, 1, 30, { L: [-80, -150, 120, 240], f: ['#08101C', 0.35] }, 0.4, k * 0.25); });   }); // behind the ship, left
    steps.push(function () { P.tentC = [0, 1].map(function (k) { return tentacle(220, -1, 28, { L: [-200, -150, 120, 200], f: ['#08101C', 0.45] }, 2.2, k * 0.3); });   }); // far right
    return { id: 'angler', name: 'THE LANTERN MAW', col: '#5AF0E8', parts: P, steps: steps, EYE: EYE, LURE: LURE, eyeAt: EYE, mouthAt: [-120, -90] };
  }
  /* THE HORNED DEEP (brief 057, SEA 2's Sea King): leviathan() lifted unchanged from fight/lab/art/seaking/kings.js */
  function leviathan() {
    var M = {
      body: { ramp: ['#010405', '#030909', '#050E0E', '#081413', '#0C1B19', '#122420', '#1A3029', '#294236'], ink: '#000203', spec: 0.06, hi: '#8FB0A4' },
      belly: { ramp: ['#0C0B0A', '#1E1C18', '#34302A', '#4E4A40', '#6C685A', '#8E8A78', '#B4B09C', '#D6D2C0'], ink: '#050403', spec: 0.2, hi: '#F4F0E0' },
      bone: { ramp: ['#120C0A', '#261C16', '#403224', '#604C36', '#86704E', '#AE9870', '#D6C49A', '#F4E8C8'], ink: '#080403', spec: 0.4, hi: '#FFFFFF' },
      fin: { ramp: ['#050102', '#0E0205', '#1A040A', '#280710', '#380B16', '#4C101C', '#661822'], ink: '#030001' },
      mouth: { ramp: ['#050106', '#12030A', '#280612', '#46091C'], ink: '#020003', shadow: false },
      eye: { ramp: ['#3A0800', '#8A1C00', '#E04A00', '#FF9A1C', '#FFE070', '#FFFCE0'], ink: '#1A0400', noInk: true, emis: function (c) { return 5 - Math.min(5, Math.floor(c.r || 0)); } },
      glow: { ramp: ['#46091C', '#8A1A18', '#D24A14', '#FF9A2C', '#FFE08A', '#FFFFFF'], ink: '#140208', emis: null }
    };
    M.skin = { ramp: M.body.ramp, ink: M.body.ink, spec: 0.12, hi: M.body.hi, tex: function (c) { return (Math.abs(fbm(c.x / 20, c.y / 7, 17) - 0.5) < 0.018 ? 0.36 : 0) + pebble(c, 6) + (fbm(c.x / 20, c.y / 20, 6) - 0.5) * 0.14 + (fbm(c.x / 5, c.y / 30, 12) > 0.72 ? 0.12 : 0); } };
    M.body.tex = function (c) { var scar = Math.abs(fbm(c.x / 26, c.y / 9, 15) - 0.5) < 0.02, step = 9 + clamp(-c.y / 28, 0, 9) + fbm(c.x / 50, c.y / 50, 19) * 5, w = c.u + (fbm(c.u / 40, c.v * 2, 18) - 0.5) * 14, pi = Math.floor(w / step), f = w / step - pi, t = 0;
      if (!scar && Math.abs(c.v) < 0.9) t += f < 0.13 ? -0.3 : f < 0.36 ? 0.09 : 0; t += (hash(pi, 1, 20) - 0.5) * 0.12; if (scar) t += 0.3; if (c.v > 0.55) t -= 0.05; if (c.y > -40 && hash(Math.floor(c.x / 5), Math.floor(c.y / 5), 16) > 0.975) t += 0.22; return t + (fbm(c.x / 30, c.y / 30, 3) - 0.5) * 0.14; };
    M.belly.tex = function (c) { return plates(c, 9); };
    M.bone.tex = function (c) { return rings(c, 7) + (fbm(c.x / 6, c.y / 6, 9) - 0.5) * 0.12; };
    M.fin.tex = function (c) { var s = Math.sin(c.u * 0.0) ; return ((Math.floor((c.x * 0.7 + c.y * 0.7) / 6) & 1) ? -0.06 : 0.02) + (fbm(c.x / 12, c.y / 12, 4) - 0.5) * 0.2; };
    var MATS = [M.body, M.belly, M.bone, M.fin, M.mouth, M.eye, M.glow, M.skin];
    var BODY = 0, BELLY = 1, BONE = 2, FIN = 3, MOUTH = 4, EYE = 5, GLOW = 6, SKIN = 7;
    var LIGHT = { light: [-0.74, -0.56, 0.38], amb: 0.1, wrap: 0.08, shadowLen: 70, rim: { col: '#8FBCAA', nz: 0.42, up: true } };

    /* spines with a torn red web along a tube's back. side = +1 if the back is +v */
    function spineRow(s, path, rad, t0, t1, n, side, len0, len1, z) {
      var tips = [], bases = [];
      for (var i = 0; i <= n; i++) {
        var t = lerp(t0, t1, i / n), p = path(t), q = path(Math.min(1, t + 0.01)), tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        var nx = -ty * side, ny = tx * side, r = rad(t), L = lerp(len0, len1, i / n) * (0.8 + 0.4 * hash(i, 3, 7));
        var bx = p[0] + nx * r * 0.7, by = p[1] + ny * r * 0.7, dx = nx * 0.8 - tx * 0.6, dy = ny * 0.8 - ty * 0.6, dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        var tip = [bx + dx * L, by + dy * L]; tips.push(tip); bases.push([p[0] + nx * r * 0.3, p[1] + ny * r * 0.3]);
        (function (bx, by, tip, r0) { s.tube(function (u) { return [lerp(bx, tip[0], u), lerp(by, tip[1], u)]; }, function (u) { return Math.max(0.7, r0 * (1 - u)); }, { z: z + 4, m: BONE, capped: true }); })(bx, by, tip, Math.max(2, L / 9));
      }
      var web = [bases[0]];
      for (i = 0; i < tips.length; i++) { web.push(tips[i]); if (i < tips.length - 1) { var mx = (tips[i][0] + tips[i + 1][0]) / 2, my = (tips[i][1] + tips[i + 1][1]) / 2, bm = [(bases[i][0] + bases[i + 1][0]) / 2, (bases[i][1] + bases[i + 1][1]) / 2]; web.push([lerp(mx, bm[0], 0.45), lerp(my, bm[1], 0.45)]); } }
      for (i = bases.length - 1; i >= 0; i--) web.push(bases[i]);
      s.poly(web, { z: z - 30, m: FIN, n: [0.2, -0.3, 1] });
    }
    var P = {};
    /* the neck: an S rising out of the water, the back on the right with a crest of spines, the belly plates toward the ship */
    var neckPath = bez([70, 70], [110, -100], [-80, -140], [-28, -258]), neckR = function (t) { return lerp(54, 34, t) + Math.sin(t * Math.PI) * 6; };
    P.neck = part([-150, -330, 220, 90], function (s) {
      spineRow(s, neckPath, neckR, 0.1, 0.96, 12, 1, 64, 30, 0);
      s.tube(neckPath, neckR, { z: 0, m: function (t, v) { return v < -0.42 ? BELLY : BODY; } });
    }, MATS, LIGHT);
    /* the head (local to the head pivot; drawn at the neck's top) */
    var HP = [-40, -270];   // head pivot in monster space
    function headGeo(s, o) {
      // far horn (behind), skull, cheek, wedge snout, brow, near horns, ridge spikes, teeth
      s.tube(bez([12, -34], [60, -96], [132, -86], [178, -122]), function (t) { return Math.max(1, 13 * (1 - t) + 1); }, { z: -24, m: BONE, capped: true });
      s.tube(bez([36, 6], [80, 16], [116, 4], [146, -20]), function (t) { return Math.max(1, 9 * (1 - t) + 1); }, { z: -10, m: BONE, capped: true });
      spineRowHead(s);
      s.ell(26, -6, 46, 34, { z: 6, dz: 34, m: SKIN });   // skull
      s.ell(8, 14, 38, 22, { z: 14, dz: 28, m: SKIN, rot: 0.1 });   // cheek muscle
      s.tube(function (t) { return [lerp(-4, -116, t), lerp(-6, 8, t) + t * t * 4]; }, function (t) { return lerp(27, 12, t); }, { z: 10, dzk: 0.7, m: SKIN });   // snout
      s.ell(-108, 8, 13, 10, { z: 14, dz: 9, m: SKIN });   // snout tip
      s.ell(-104, -1, 4, 1.6, { z: 24, dz: 2, m: MOUTH, rot: -0.3 });   // nostril
      s.ell(-34, -24, 46, 15, { z: 36, dz: 18, m: SKIN, rot: -0.32 });   // heavy brow ridge, sloping down to the snout (anger), overhanging the eye
      s.ell(-54, -18, 22, 8, { z: 44, dz: 8, m: BONE, rot: -0.35 });   // bone shelf over the eye
      s.ell(-6, -38, 18, 9, { z: 36, dz: 10, m: BONE, rot: -0.5 });   // brow horn knob
      // the great horn: back from above the brow, then up and forward at the tip
      s.tube(bez([-4, -36], [44, -108], [122, -96], [168, -136]), function (t) { return Math.max(1, 16 * (1 - t) + 1.2); }, { z: 44, m: BONE, capped: true });
      s.tube(bez([30, 8], [70, 22], [106, 14], [132, -8]), function (t) { return Math.max(1, 10 * (1 - t) + 1); }, { z: 40, m: BONE, capped: true });   // jaw horn
      // ridge spikes along the snout
      for (var i = 0; i < 5; i++) { (function (bx, by, L) { s.tube(function (u) { return [bx + u * L * 0.7, by - u * L]; }, function (u) { return Math.max(0.7, 3 * (1 - u)); }, { z: 26 + i, m: BONE, capped: true }); })(-94 + i * 15, -12 - i * 3.6, 7 + i * 2.6); }
      // upper teeth: two long fangs in front, the rest ragged
      var TL = [14, 28, 12, 18, 10, 16, 11, 14, 9, 12, 8, 10, 7], TX = [-114, -105, -97, -89, -81, -73, -65, -57, -49, -41, -33, -25, -17];
      for (i = 0; i < TL.length; i++) { (function (tx, ty, tl, bend) { s.tube(function (u) { return [tx + u * u * bend, ty + u * tl]; }, function (u) { return Math.max(0.5, (tl > 15 ? 5 : 2.2 + hash(i, 4, 2) * 1.8) * Math.pow(1 - u, 1.4)); }, { z: 32, m: BONE, capped: true }); })(TX[i], 16 + i * 0.7, TL[i], 4 + (i % 3) * 2); }
    }
    function spineRowHead(s) {   // cheek frill: bony rays with red web, fanned back from behind the jaw hinge
      var base = [34, 18], tips = [[118, -18], [128, 16], [116, 50], [92, 76]], web = [base];
      tips.forEach(function (tp, i) { s.tube(function (u) { return [lerp(base[0], tp[0], u), lerp(base[1], tp[1], u) + Math.sin(u * 3.1) * 4]; }, function (u) { return Math.max(0.8, 4.5 * (1 - u)); }, { z: -4, m: BONE, capped: true }); web.push(tp); if (i < tips.length - 1) web.push([lerp((tp[0] + tips[i + 1][0]) / 2, base[0], 0.35), lerp((tp[1] + tips[i + 1][1]) / 2, base[1], 0.35)]); });
      s.poly(web, { z: -20, m: FIN, n: [0.3, -0.2, 1] });
    }
    var HB = [-140, -150, 200, 110];
    P.head = part(HB, function (s) { headGeo(s); }, MATS, LIGHT);
    /* lower jaw frames (closed, half, open, open + burning throat) */
    var hinge = [30, 22];
    function jawGeo(s, a, glow) {
      function R2(p) { return rotP(p, hinge, -a); }
      if (a > 0.05) { // mouth inside
        var up = [[34, 16], [-112, 18], R2([-104, 34]), R2([34, 30])];
        s.poly(up, { z: -40, m: glow ? GLOW : MOUTH, n: [0, 0, 1] });
      }
      s.tube(function (t) { return R2([lerp(34, -104, t), lerp(28, 32, t) + Math.sin(t * Math.PI) * 5]); }, function (t) { return lerp(18, 9, t); }, { z: 6, dzk: 0.75, m: function (t, v) { return v > 0.4 ? BELLY : SKIN; } });
      for (var i = 0; i < 11; i++) { var p = R2([-100 + i * 10, 26 + i * 0.3]), q = R2([-100 + i * 10 + 2, 26 + i * 0.3 - [20, 10, 16, 9, 14, 8, 12, 7, 10, 6, 8][i]]); (function (p, q, rb) { s.tube(function (u) { return [lerp(p[0], q[0], u) + u * u * 4, lerp(p[1], q[1], u)]; }, function (u) { return Math.max(0.5, rb * Math.pow(1 - u, 1.4)); }, { z: 14, m: BONE, capped: true }); })(p, q, i === 0 ? 4.6 : 2 + hash(i, 7, 3) * 2); }
      // barbels hanging from the chin
      [[-86, 40, 0], [-66, 42, 1]].forEach(function (b) { var p0 = R2([b[0], b[1]]); s.tube(function (u) { return [p0[0] + 4 * u + Math.sin(u * 5 + b[2]) * 4, p0[1] + u * (64 - b[2] * 18)]; }, function (u) { return Math.max(0.8, 3.2 * (1 - u)); }, { z: 16, m: BODY, capped: true }); });
    }
    if (true) { M.glow.emis = function (c) { var d = Math.hypot(c.x - 30, c.y - 26) / 120; return clamp(5 - d * 5.5, 0, 5); }; }
    P.jaw = [0, 0.28, 0.62].map(function (a) { return part(HB, function (s) { jawGeo(s, a, false); }, MATS, LIGHT); });
    P.jaw.push(part(HB, function (s) { jawGeo(s, 0.62, true); }, MATS, LIGHT));
    /* eye: open, squint, dead (emissive, drawn over the head) */
    M.eye.emis = function (c) { var d = Math.hypot(c.x / 1.0, c.y / 0.5); return d < 2 ? 5 : d < 4.5 ? 4 : d < 7.5 ? 3 : 2; };
    var deadEye = { ramp: ['#0A0A0C', '#1C1A1E', '#2E2C30', '#3E3A3C'], ink: '#040304', noInk: true, emis: function () { return 1; } };
    function eyeGeo(s, sq, m) { s.ell(0, 0, 11, sq, { z: 0, dz: sq, m: m || 0, rot: -0.34, clip: function (x, y, lx, ly) { return ly < -0.35 && lx < 0.2; } }); }
    P.eye = [part([-18, -12, 18, 12], function (s) { eyeGeo(s, 5); }, [M.eye], { light: [0, 0, 1] }), part([-18, -12, 18, 12], function (s) { eyeGeo(s, 2.5); }, [M.eye], { light: [0, 0, 1] }), part([-18, -12, 18, 12], function (s) { eyeGeo(s, 5); }, [deadEye], { light: [0, 0, 1] })];
    var pup = { ramp: ['#0A0204'], ink: '#0A0204', noInk: true, noOutline: true, emis: function () { return 0; } };
    P.pupil = part([-3, -7, 3, 7], function (s) { s.ell(0, 0, 0.7, 5.5, { m: 0 }); }, [pup], { outline: false });
    /* coils across the horizon: far ones fogged */
    function coil(w, h, r, fog, lean) {
      var path = bez([-w, 60], [-w * (0.95 - lean), -h * 1.3], [w * (0.55 + lean), -h * 1.32], [w, 60]);
      var rad = function (t) { return r * (0.82 + 0.26 * t) * (0.92 + 0.12 * Math.sin(t * Math.PI)); };
      var pc = part([-w - r - 60, -h - r - 70, w + r + 60, 70], function (s) {
        spineRow(s, path, rad, 0.25, 0.8, Math.round(w / 24), -1, r * 1.3, r * 1.0, 0);
        s.tube(path, rad, { z: 0, m: function (t, v) { return v > 0.42 ? BELLY : BODY; } });
      }, MATS, { light: LIGHT.light, amb: 0.1, wrap: 0.08, fog: fog, shadowLen: 70, rim: LIGHT.rim });
      pc.span = w; pc.thick = r; return pc;
    }
    P.coilFar = coil(70, 58, 22, ['#141C34', 0.55], 0.1);
    P.coilMid = coil(96, 84, 30, ['#0A1020', 0.12], -0.15);
    P.coilNear = coil(118, 96, 40, null, 0.2);
    return { id: 'leviathan', name: 'THE HORNED DEEP', col: '#FF7A2C', parts: P, HP: HP, eyeAt: [-44, -15], mouthAt: [-60, 40], mats: M };
  }
  window.MAWART = { build: angler, lev: leviathan };
})();

/* FIGHT v4 BASE (brief 048, toy-maker, 2026-12-14). Brainstorm 26: CUTAWAY (my ship, rooms, the hold) + CLASH (their ship locked at my bow,
   a wide gangplank, it burns and sinks, the fleet waits, the red flagship last) + DIRECTOR (a breathing camera) + GOLDEN HOUR (the light).
   ONE world canvas (WW x WH art px, one pixel scale) seen through a camera. Two views: SHIP (the whole cutaway and their ship, the default)
   and DECK (the duel large). The camera eases IN for a skill, a crit, an elite or a captain boarding, and back OUT in calm seconds and whenever
   loot falls into the hold. Variant B (switch): SPLIT = the deck on top (60 %), the lower decks as a strip below.
   Text and HUD never zoom: damage numbers, YOU, "!", the counter and the buttons live on a fixed HUD canvas, placed through the camera.
   Clocks: game time G (hit-stops freeze it: the duel), real time T (ships, crew, coins, camera).
   Hooks for later jobs: TOY.hooks.spawnElite(), TOY.hooks.dropToHold(item, tier), TOY.hooks.camera(view, ms, reason).
   window.TOY = { ready, state(), pause(on), speed(x), advance(ms), view(v), layout(v), targets(), hooks, test } */
(function () {
  'use strict';
  /* ============================================================ THE WORLD (art px). Our deck: feet at GY. Every figure, room and ship shares this grid. */
  var WW = 700, WH = 360, HZ = 128, WL = 226, GY = 160, RAIL = 146, T1 = 168, F1 = 208, T2 = 212, F2 = 252, KEEL = 272;
  var HX = 336, SLOTS = [370, 396, 422], HATCH = 253, PLK = { x0: 424, x1: 498, y: 144 }, EX = 480, SUN = { x: 458, y: 119 };
  var MZ = 80, MM = 196, MF = 300, NEST = { x: 196, y: 40 }, GUNPORT = { x: 428, y: 192 };
  var FL = HX - 110, FR = HX + 190;   // the fight's own left and right (speed lines, flashes)
  var P, hero, FOES = {}, SPR = {}, BOSSH = null, CREWH = {};
  var disp, D, wc, X, lo, L, KD = 1, DPR = 1, HW = 312, HH = 144, HS = { x0: 21, y0: 15, x1: 291, y1: 129 }, SUP = null, SUPG = null;
  var TRAIL = '#5FD4FF';
  var COL = { ink: '#1A0E1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#4A3448', smokeL: '#7A5A70', dust: '#D8A878', dustD: '#9A6A48', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', violetD: '#5A2A9A', rim: '#FFB060', sunL: '#FFE7A8' };

  /* ============================================================ KNOBS (every number in one place) */
  var KN = {
    hp: 2, period: 290, ant: 32, str: 22, stop: 16, bigStop: 40, shake: 1, bigShake: 3, ts: 0.7, ss: 0.55, sh: 0.8, lightsBetween: 2,
    order: ['style', 'weapon', 'fruit', 'ult'], icon: { style: 'fist', weapon: 'sword', fruit: 'fruit', ult: 'ult' },
    cd: { style: 3200, weapon: 4200, fruit: 4800, ult: 8500 }, cd0: { style: 5200, weapon: 8800, fruit: 2600, ult: 12500 }, autoGrace: 1200, tapHold: 3000,
    coins: [3, 6], capCoins: 18, critEvery: 7,
    crew: { toll: 5, fog: 5, armada: 5, flag: 5 }, fleet: ['toll', 'fog', 'armada', 'toll', 'fog', 'flag'],   // one VOYAGE: five ships, the flagship sixth (the goal: SHIP n/6, BOSS IN k)
    rooms: { guns: { word: 'GUNS', prices: [20, 160, 400] }, galley: { word: 'GALLEY', prices: [60, 220, 520] }, bunks: { word: 'BUNKS', prices: [140, 300, 640] } }, roomOrder: ['guns', 'galley', 'bunks'],   // brief 054: every room has three levels; HIRE shows the cheapest next one
    autoBuy: 5000, bounty: 30, bossBounty: 100, deckZoom: 1.35, words: { style: 'PUNCH', weapon: 'SLASH', fruit: 'FRUIT', ult: 'ULT' },
    capHp: 6, bossHp: 12, inReach: 2,   // boarders on our deck or crossing at once (the brief allows three; two reads cleaner in a still)
     strag: 3, sendGap: 420, plankSpeed: 105, slide: 1100,
    sinkAt: 1500, sinkDur: 2000, nextAt: 2350, tilt: 0.3, sinkDrop: 120,
    gunEvery: [3400, 4600], mealEvery: [3600, 4800], gunNum: 40,   /* brief 051: a bought job works for the rest of the run, reaching the deck every few seconds */
    mealFirst: 7000, buffMs: 3600, holesMax: 8,
    roomCd: 5500, popMs: 4500, tapQuiet: 1000, tapFirst: 60000,   /* brief 051: rooms are buttons; no camera move from or within 1 s of a tap in the first 60 s */
    cam: { inMs: 750, outMs: 1100, critIn: 320, calm: 2600, skillHold: 900, critHold: 1000, lootHold: 3400, breathe: 0.012 },
    youMs: 1200, vol: 0.3, autoSkills: { style: false, weapon: false, fruit: false, ult: false }, nudgeMs: 6000, denyMs: 1100,
    maw: { deckMs: 600, pullMs: 2000, riseMs: 2400, hp: 3000, sweep: 460, slow: 0.3, slowMs: 1200, firstAtk: 2600, atkEvery: 6500, wind: 1500, strike: 260, rec: 700, lossPct: 0.1, lossMin: 5, chestAt: 1600, chestFly: 1100, chestCoins: 200, doneMs: 3200 },   /* brief 054: the Sea King */
    choiceAuto: 8000, choiceDeaf: 1000, chestAuto: 6000, strongerMs: 8000,   /* brief 057 */
    open: { askAt: 1100, auto: 2600, step: 380, hold: 820, fly: 520, sendAt: 1500, tapHold: 6000, waitTap: 2500 }, cdAfter: { style: 2600, weapon: 5600, ult: 10500 }
  };
  var LOOKS = {
    toll: { crew: ['recruit', 'cadet', 'fencer'], cap: 'officer', len: 188, hull: ['#1A0E1C', '#40141E', '#5E2028', '#7E3234', '#FF9A50'], trim: '#D8963A', sail: ['#1A0E1C', '#8A6650', '#B89474', '#E0BE94', '#FFB868'], stripe: '#8A2230', flag: '#B8323A', mark: 'coin' },
    fog: { crew: ['smuggler', 'stalker'], cap: 'lampcharm', len: 184, hull: ['#1A0E1C', '#1C2A24', '#2C4034', '#46604A', '#FFA860'], trim: '#C8B068', sail: ['#1A0E1C', '#7A6A48', '#A8946A', '#D2BC8C', '#FFB868'], stripe: '#4A5A34', flag: '#2A3236', mark: 'lamp', patches: 1 },
    armada: { crew: ['mate', 'bruiser'], cap: 'warder', len: 192, hull: ['#1A0E1C', '#182040', '#283862', '#3C528A', '#FFA868'], trim: '#E8ECF4', sail: ['#1A0E1C', '#8A90A8', '#B8C0D4', '#E8ECF4', '#FFC890'], stripe: '#2A4A9A', flag: '#2E4488', mark: 'anchor' },
    flag: { crew: ['mate', 'bruiser'], cap: 'brasswick', len: 210, big: 1, hull: ['#1A0E1C', '#16121C', '#2A2234', '#443A52', '#FFB060'], trim: '#FFD23C', sail: ['#1A0E1C', '#6A1420', '#A8242A', '#D8402E', '#FF8A5A'], stripe: '#2A0A10', flag: '#E8402C', mark: 'skull' }
  };
  var VLOOK = { brute: { mode: 'tint:#7A3AC0:0.38', scale: 1.15 } };

  /* ============================================================ helpers */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function disc(c, x, y, r, sq) { x = R(x); y = R(y); sq = sq || 1; var ry = Math.max(0, R(r * sq)); for (var dy = -ry; dy <= ry; dy++) { var v = ry ? dy / (r * sq) : 0, w = Math.floor(Math.sqrt(Math.max(0, 1 - v * v)) * r + 0.35); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function pline(c, x0, y0, x1, y1, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) c.fillRect(R(lerp(x0, x1, i / n)) - o, R(lerp(y0, y1, i / n)) - o, w || 1, w || 1); }
  function ring(c, x, y, r, th, sq) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; c.fillRect(R(x + Math.cos(a) * r), R(y + Math.sin(a) * r * (sq || 1)), th || 1, th || 1); } }
  /* Ras: write pixels into ImageData once (build time), shaded shapes lit from a direction (from art/deckart) */
  var CC = {};
  function cc(h) { var v = CC[h]; if (v !== undefined) return v; var n = parseInt(h.slice(1), 16); v = CC[h] = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0; return v; }
  function Ras(w, h) { this.w = w | 0; this.h = h | 0; this.c = mk(this.w, this.h); this.g = this.c.getContext('2d'); this.im = this.g.createImageData(this.w, this.h); this.d = new Uint32Array(this.im.data.buffer); }
  var RP = Ras.prototype;
  RP.p = function (x, y, c) { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || c == null) return; this.d[y * this.w + x] = cc(c); };
  RP.get = function (x, y) { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[y * this.w + x]; };
  RP.rect = function (x, y, w, h, c) { var v = cc(c); x = R(x); y = R(y); for (var yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) for (var xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) this.d[yy * this.w + xx] = v; };
  RP.line = function (x0, y0, x1, y1, c, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) { var x = R(x0 + (x1 - x0) * i / n), y = R(y0 + (y1 - y0) * i / n); if (w > 1) this.rect(x - (w >> 1), y - (w >> 1), w, w, c); else this.p(x, y, c); } };
  RP.disc = function (x, y, r, c, sq) { sq = sq || 1; for (var dy = -Math.ceil(r * sq); dy <= Math.ceil(r * sq); dy++) for (var dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) { var u = dx / r, v = dy / (r * sq); if (u * u + v * v <= 1.02) this.p(x + dx, y + dy, c); } };
  RP.shape = function (x0, y0, x1, y1, t, cols, lx, ly, k) {   // cols: [outline, dark, mid, light, highlight]; (lx, ly) points TO the light
    k = k || 2;
    for (var y = Math.floor(y0); y <= y1; y++) for (var x = Math.floor(x0); x <= x1; x++) {
      if (!t(x, y)) continue; var col = cols[2];
      if (cols[0] != null && (!t(x - 1, y) || !t(x + 1, y) || !t(x, y - 1) || !t(x, y + 1))) col = cols[0];
      else if (cols[4] != null && !t(x + lx, y + ly)) col = cols[4];
      else if (cols[3] != null && !t(x + lx * k, y + ly * k)) col = cols[3];
      else if (cols[1] != null && !t(x - lx * k, y - ly * k)) col = cols[1];
      this.p(x, y, col);
    }
  };
  RP.done = function () { this.g.putImageData(this.im, 0, 0); return this.c; };

  /* ============================================================ sprites: PEOPLE.draw cached (feet at 100, 130); bosses halved; light by mode */
  function halve(src) {
    var w = src.width / 2, h = src.height / 2, si = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, c = mk(w, h);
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
  /* modes: '' as drawn . 'sun' = the hero: a warm rim of sunlight on the edges that face the sun (right) . 'back' = a boarder against the sun:
     body darkened, a hot rim on the sun side (their back) . 'tint:#rrggbb:a' . 'flash' = a hit: lifted toward white (never a full-white silhouette) */
  function spr(h, anim, tick, flip, trail, mode) {
    var key = h.id + (h.half ? 'H' : '') + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    var c = mk(200, 150), g = c.getContext('2d');
    if (!mode) {
      if (h.half) { var big = mk(400, 300); P.draw(big.getContext('2d'), h, 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip }); g.drawImage(halve(big), 0, 0); }
      else P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined });
    } else {
      var base = mode.split('+'), m0 = base[0], extra = base[1];
      g.drawImage(spr(h, anim, tick, flip, trail, ''), 0, 0);
      var im = g.getImageData(0, 0, 200, 150), d = im.data, A = function (x, y) { return x >= 0 && y >= 0 && x < 200 && y < 150 && d[(y * 200 + x) * 4 + 3] > 60; };
      var out = new Uint8ClampedArray(d), i, x, y;
      function mixTo(o, r, gg, b, a) { out[o] = R(out[o] + (r - out[o]) * a); out[o + 1] = R(out[o + 1] + (gg - out[o + 1]) * a); out[o + 2] = R(out[o + 2] + (b - out[o + 2]) * a); }
      if (m0 === 'back' || m0 === 'sun' || m0 === 'flash' || m0 === 'brute') {
        var dark = m0 === 'back' ? 0.34 : m0 === 'brute' ? 0.55 : 0, rim = m0 === 'sun' ? [255, 214, 140] : m0 === 'brute' ? [224, 160, 255] : [255, 150, 80], rimA = m0 === 'sun' ? 0.85 : 0.9;
        for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) { var o = (y * 200 + x) * 4; if (!A(x, y)) { out[o + 3] = 0; continue; } out[o + 3] = 255;
          if (m0 === 'flash') { mixTo(o, 255, 236, 200, 0.3); continue; }
          if (dark) { if (m0 === 'brute') mixTo(o, 64, 18, 128, dark); else mixTo(o, 34, 16, 44, dark); }
          if (!A(x + 1, y) || (!A(x + 1, y - 1) && !A(x, y - 1))) { var lum = d[o] + d[o + 1] + d[o + 2]; if (lum > 90) mixTo(o, rim[0], rim[1], rim[2], rimA); }   // the sun is behind them, low on the right
        }
      } else if (m0.indexOf('tint') === 0) { var t = m0.split(':'), n = parseInt(t[1].slice(1), 16), a = +t[2]; for (i = 0; i < out.length; i += 4) { if (d[i + 3] > 60) { mixTo(i, n >> 16, (n >> 8) & 255, n & 255, a); out[i + 3] = 255; } else out[i + 3] = 0; } }
      g.putImageData(new ImageData(out, 200, 150), 0, 0);
      if (extra) { var c2 = spr(h, anim, tick, flip, trail, extra); g.clearRect(0, 0, 200, 150); g.drawImage(c2, 0, 0); }
    }
    SPR[key] = c; return c;
  }
  function fig(c, h, o) {
    var x = R(o.x), y = R(o.y === undefined ? GY : o.y), sx = o.sx || 1, sy = o.sy || 1, img = spr(h, o.anim, o.tick, o.flip, o.trail, o.mode || '');
    if (sx === 1 && sy === 1 && !o.rot) { c.drawImage(img, x - 100, y - 130); return; }
    c.save();
    if (o.rot) { c.translate(x, y - 28); c.rotate(o.rot); c.scale(sx, sy); c.drawImage(img, -100, -102); }
    else { c.translate(x, y); c.scale(sx, sy); c.drawImage(img, -100, -130); }
    c.restore();
  }
  var SMALL = {};
  function smallSpr(h, anim, tick, flip) { var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0), s = SMALL[key]; if (s) return s; s = SMALL[key] = mk(40, 42); P.draw(s.getContext('2d'), h, 20, 38, { size: 'small', anim: anim, tick: tick, flip: flip }); return s; }
  function small(c, h, anim, tick, x, fl, flip) { c.drawImage(smallSpr(h, anim, ((tick % 4) + 4) % 4, flip), R(x) - 20, R(fl) - 38); }

  /* pixel digits (3 x 5) */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', '!': '010010010000010', '/': '001001010100100' };
  function digits(c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2);
    x = R(x); y = R(y); noteText(5 * s);
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
        var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
        if (pass === 0) { c.fillStyle = COL.ink; var ow = s >= 3 ? 2 : 1; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); }
        else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
    }
    return w;
  }
  function noteText(hudH) { var u = hudH * KD / DPR; if (u < S.minText) S.minText = u; }

  /* ============================================================ sound: the approved fishing page's files, quiet */
  var SROOT = '../../../../sea/out/sfx/', SND = {}, sndOk = false;
  function snd(n, vol, rate) { if (!sndOk || S.muteSnd) return; try { var a = SND[n]; if (!a) a = SND[n] = new Audio(SROOT + n + '.webm'); var b = a.cloneNode(); b.volume = clamp((vol || 1) * KN.vol, 0, KN.vol); b.playbackRate = rate || 1; b.play().catch(function () {}); } catch (e) {} }

  /* ============================================================ state */
  var S = {
    G: 0, T: 0, speed: 1, paused: false, last: 0, frames: 0,
    stops: [], freeze: null, events: [], tev: [], shakes: [], flashes: [],
    fx: [], bfx: [], nums: [], coins: [], foes: [], act: null,
    mode: 'open', kills: 0, coinTotal: 0, bump: -9999, deny: {}, press: {}, pop: {}, nextSkill: 0, lightsSince: 0, cdEnd: {}, queued: null, string: 0, critN: 0,
    used: {}, firstReady: {}, ship: null, wreck: null, fleet: [], fleetI: 0, fleetShiftT: -9999, sent: 0, lastSend: -9999, shipsBeaten: 0,
    brig: [], drags: [], hold: [], holdGlow: null, gun: { next: 4200, kickT: -9999, aimT: -9999 }, meal: { next: 0, st: null }, buffT: -9999, bangT: -9999,
    cam: { cx: 330, cy: 170, h: 300, from: null, T0: -9999, dur: 900, view: 'ship', req: null, lastOut: -9999, lock: null }, layout: 'full',
    job: { buy: null, aff: 0, done: {}, flash: {}, lv: {}, lvT: {} }, hudCoins: [], tapT: -9999, roomPop: null, roomCd: {}, plateR: null, seabed: [], gunLv: 1, loader: false,
    log: [], texts: [], killTimes: [], minText: 999, heroIdleMax: 0, heroIdleFrom: 0, eliteNext: false, tints: [], glass: null, open: { climbT: null, landT: null, send: false, done: 0 }, finale: null, maw: null, voyage: 1, sea: 1, kings: 0, slots: { style: 'style', weapon: 'weapon', fruit: 'fruit', ult: 'ult' }
  };
  var RNG = rng(77);
  function note(kind, n) { S.log.push({ T: Math.round(S.T), kind: kind, n: n }); if (S.log.length > 6000) S.log.splice(0, 1000); }
  function addStop(g, d, kind) { if (g < S.G) return; for (var i = 0; i < S.stops.length; i++) if (S.stops[i].s === g) { S.stops[i].d = Math.max(S.stops[i].d, d); return; } S.stops.push({ s: g, d: d, kind: kind || 'hit' }); S.stops.sort(function (a, b) { return a.s - b.s; }); }
  function ev(g, fn) { S.events.push({ g: g, fn: fn }); S.events.sort(function (a, b) { return a.g - b.g; }); }
  function tev(t, fn) { S.tev.push({ t: t, fn: fn }); S.tev.sort(function (a, b) { return a.t - b.t; }); }
  function shake(amp, dur, dir) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || (amp * 50 + 60), dir: dir || 'x' }); }
  function flash(col, dur, a) { S.flashes.push({ T0: S.T, dur: dur, col: col, a: a || 0.22 }); }

  /* ============================================================ FOES: a boarder is a list of moves (hop up onto the plank, walk it, hop down to a slot on our deck) */
  function Foe(h, id) { this.h = h; this.id = id; this.mv = []; this.hits = []; this.death = null; this.lift = null; this.hx = -6; this.hy = 30; this.hpLeft = KN.hp; this.slot = -1; this.sc = 1; this.landT = 0; }
  Foe.prototype.add = function (g0, dur, x1, y1, kind, arc) { var p = this.mv.length ? this.mv[this.mv.length - 1] : null, x0 = p ? p.x1 : this.x0, y0 = p ? p.y1 : this.y0; if (p) g0 = Math.max(g0, p.g1); this.mv.push({ g0: g0, g1: g0 + dur, x0: x0, y0: y0, x1: x1, y1: y1, kind: kind, arc: arc || 0 }); return g0 + dur; };
  Foe.prototype.end = function () { return this.mv.length ? this.mv[this.mv.length - 1].g1 : 0; };
  Foe.prototype.base = function (g) {
    var m = null; for (var i = 0; i < this.mv.length; i++) { if (g < this.mv[i].g0) { if (!m) return { x: this.x0, y: this.y0, kind: 'wait' }; break; } m = this.mv[i]; }
    if (!m) return { x: this.x0, y: this.y0, kind: 'wait' };
    if (g >= m.g1) return { x: m.x1, y: m.y1, kind: 'stand', after: g - m.g1, last: m.kind };
    var u = (g - m.g0) / (m.g1 - m.g0), e = m.kind === 'walk' ? u : m.kind === 'step' ? eio(u) : u;
    return { x: lerp(m.x0, m.x1, e), y: lerp(m.y0, m.y1, e) - (m.arc ? Math.sin(Math.PI * u) * m.arc : 0), kind: m.kind, u: u };
  };
  Foe.prototype.kbAt = function (g) { var o = 0; for (var i = 0; i < this.hits.length; i++) { var a = g - this.hits[i].g; if (a >= 0) o += this.hits[i].kb * eo(a / 90) * (1 - clamp((a - 300) / 400, 0, 1)); } return o; };
  Foe.prototype.posAt = function (g) {
    var b = this.base(g), x = b.x + (this.big ? Math.min(6, this.kbAt(g)) : this.kbAt(g)), y = b.y, rot = 0;
    if (this.lift) y += this.lift(g);
    if (this.death && g >= this.death.g && !this.lies) { var s = (g - this.death.g) / 1000, d = this.death; x += d.vx * s; y += d.vy * s + 0.5 * 1400 * s * s; }   // thrown overboard: no spin (a figure hanging upside down in a still reads as a glitch)
    if (this.drag) { var dp = this.drag.pos(); x = dp.x; y = dp.y; }
    return { x: x, y: y, rot: rot, kind: b.kind, u: b.u, after: b.after, last: b.last };
  };
  Foe.prototype.arrive = function () { return this.landT; };
  Foe.prototype.tx = function () { return this.base(1e12).x + (this.big ? this.hx : 0); };
  Foe.prototype.onDeck = function (g) { return this.landT <= g + 1 && !this.death; };
  Foe.prototype.gone = function (g) { if (this.lies) return this.inBrig; if (!this.death || g < this.death.g) return false; var p = this.posAt(g); return p.y > WL + 2 || g - this.death.g > 2600; };

  function hit(f, g, o) {
    o = o || {}; var p = f.posAt(g), cx = p.x + f.hx + (o.sx || 0), cy = p.y - f.hy * f.sc + (o.sy || 0), shown = o.dmg ? R(o.dmg) : 0;
    var rec = { g: g, kb: o.kb === undefined ? 4 : o.kb, T: null }; f.hits.push(rec);
    if (o.stop) addStop(g, Math.round(o.stop * (o.noScale ? 1 : KN.ss)), o.kind);
    ev(g, function () { rec.T = S.T; if (o.shake) shake(Math.max(1, R(o.shake * KN.sh)), o.shakeDur, o.dir); snd('hit', o.kill ? 0.7 : 0.35, o.kill ? 1 : 1.2 + (S.string % 4) * 0.06); });
    if (o.star !== 0) S.fx.push({ type: 'star', g0: g, x: cx, y: cy, L: o.star || 9, col: o.col || COL.gold, life: o.starLife || 110 });
    if (o.sparks !== 0) S.fx.push({ type: 'parts', g0: g, x: cx, y: cy, n: o.sparks || 7, seed: g * 7 + 3, spd: [90, 220], ang: [-1.2, 0.9], grav: 500, life: 260, cols: o.sparkCols || [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 });
    if (shown && !o.noNum) S.nums = S.nums.filter(function (q) { return !(Math.abs(q.hx - cx) < 40 && S.G - q.g0 < (q.life || 600)); });
    if (shown && !o.noNum) S.nums.push({ g0: g, hx: cx, hy: cy, x: cx + 6 + (o.num ? o.num[0] : 0), y: p.y - (f.big ? 100 : 66) * f.sc + (o.num ? o.num[1] : 0), v: String(shown), s: o.size || 2, big: o.big, col: o.ncol || COL.pale, shade: o.nshade || COL.gold, life: o.numLife || ((o.size || 2) >= 3 ? 760 : 520), crit: o.crit });
    if (o.kill && !f.big && !f.cap) f.death = { g: g, vx: Math.max(240, o.launch ? o.launch[0] : 260), vy: o.big && o.launch ? o.launch[1] : Math.max(-330, o.launch ? o.launch[1] : -260), spin: 0 };
    return { x: cx, y: cy };
  }
  function kill(f, g, o) {
    o.kill = 1; f.doomed = true; f.hpLeft = 0;
    if (f.cap) { o.stop = Math.max(o.stop || 0, 220); o.noScale = 1; f.death = { g: g, vx: 0, vy: 0, spin: 0 }; f.lies = true; ev(g, function () { captainDown(f); }); }
    var at = hit(f, g, o);
    if (!f.cap) ev(g, function () { onKill(f, at); });
    if (f.vari) { addStop(g, 120, 'hit'); S.fx.push({ type: 'star', g0: g, x: at.x, y: at.y, L: 16, col: COL.violetL, life: 200 }); ev(g, function () { shake(4, 260, 'xy'); }); }
    return at;
  }
  function finish(f, g, o) {   // a skill's last blow: kills a boarder; on a captain it takes 3 of his hits
    if (f.cap || f.vari) { f.hpLeft -= o.power || 3; if (f.hpLeft > 0) { delete o.launch; return hit(f, g, o); } }
    return kill(f, g, o);
  }

  /* ============================================================ effects (game time; S.bfx run on real time) */
  function drawFx(c, f, g) {
    var a = g - f.g0, u, i;
    if (a < 0 || a > (f.life || 300)) return;
    u = a / (f.life || 300);
    switch (f.type) {
      case 'arc': {
        var rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (f.life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
        for (i = 0; i <= N; i++) { var q = i / N; if (q > rev) break; if (thin < 0.4 && (i & 1)) continue; var ang = f.a0 + (f.a1 - f.a0) * q, th = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, q / rev)) * thin)), co = Math.cos(ang), si = Math.sin(ang);
          for (var dd = 0; dd < th; dd++) { c.fillStyle = dd === 0 ? (f.edge || COL.cyanL) : dd >= th - 1 && th > 2 ? (f.deep || COL.cyanD) : (f.col || COL.cyan); px(c, f.x + co * (f.r - dd), f.y + si * (f.r - dd) * (f.sq || 1)); } }
        break; }
      case 'line': {
        var len = a < 40 ? eo(a / 40) : 1, w = a < 40 ? 1 : a < 110 ? (f.w || 3) : a < 170 ? 2 : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len;
        c.fillStyle = f.deep || COL.cyanD; pline(c, mx - hx + 1, my - hy + 1, mx + hx + 1, my + hy + 1, w);
        c.fillStyle = f.col || COL.cyanL; pline(c, mx - hx, my - hy, mx + hx, my + hy, w);
        break; }
      case 'star': {
        var sc = a < 33 ? 1.25 : a < 70 ? 1 : 1 - (a - 70) / (f.life - 70), Lg = f.L * sc, Ws = Math.max(1, R(f.L / 4 * sc));
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg, Ws, f.col, a); });
        [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d) { spike(c, f.x, f.y, d[0], d[1], Lg * 0.5, Math.max(1, Ws - 1), f.col, a); });
        c.fillStyle = a < 33 ? COL.pale : f.col; disc(c, f.x, f.y, Math.max(1, Ws));
        break; }
      case 'ring': {
        var r2 = lerp(f.r0, f.r1, eo(u)), th2 = Math.max(1, R((f.th || 3) * (1 - u))); c.fillStyle = f.col; ring(c, f.x, f.y, r2, th2, f.sq || 1);
        if (f.col2 && r2 > 3 && u < 0.7) { c.fillStyle = f.col2; ring(c, f.x, f.y, r2 - th2, 1, f.sq || 1); }
        break; }
      case 'parts': {
        var rr = rng(f.seed);
        for (i = 0; i < f.n; i++) {
          var an = lerp(f.ang[0], f.ang[1], rr()), sp = lerp(f.spd[0], f.spd[1], rr()), col = f.cols[Math.floor(rr() * f.cols.length)], sz = f.size + (rr() < 0.3 ? 1 : 0), s = a / 1000, vx = Math.cos(an) * sp, vy = Math.sin(an) * sp;
          var x = f.x + vx * s, y = f.y + vy * s + 0.5 * f.grav * s * s; if (f.floor && y > f.floor) y = f.floor;
          if (u > 0.8 && (i & 1)) continue;
          c.fillStyle = col;
          if (f.streak && a < 140) { var vy2 = vy + f.grav * s; pline(c, x, y, x - vx * f.streak, y - vy2 * f.streak, sz); }
          else c.fillRect(R(x), R(y), sz, sz);
        }
        break; }
      case 'dust': {   // solid puffs that grow and thin out (no dither)
        var rd = rng(f.seed);
        for (i = 0; i < f.n; i++) { var dx = (rd() - 0.3) * 10 * f.dir, rise = rd() * 5, r0 = 1 + rd() * 2, sp2 = 14 + rd() * 26; if (u > 0.6 && i % 3 === 0) continue; if (u > 0.8 && i % 3 === 1) continue;
          c.fillStyle = i % 3 ? COL.dust : COL.dustD; disc(c, f.x + dx + f.dir * sp2 * eo(u) * 1.2, f.y - 2 - rise * u - 3 * eo(u), (r0 + 3 * eo(u)) * (u > 0.7 ? (1 - u) * 3.3 : 1)); }
        break; }
      case 'gather': {
        var rg = rng(f.seed), ca = f.cols || [COL.pale, COL.fire, COL.orange];
        for (i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an2 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue;
          var d2 = rad * (1 - ei(q2)), gx = f.x + Math.cos(an2) * d2, gy = f.y + Math.sin(an2) * d2; c.fillStyle = ca[i % 3]; pline(c, gx, gy, f.x + Math.cos(an2) * (d2 + 6), f.y + Math.sin(an2) * (d2 + 6), 2); }
        c.fillStyle = ca[1]; disc(c, f.x, f.y, 1 + 3 * u); c.fillStyle = ca[0]; disc(c, f.x, f.y, 1 + 1.5 * u);
        break; }
      case 'ball': {
        var q3 = clamp(a / f.dur, 0, 1), bx = lerp(f.x0, f.x1, q3), by = lerp(f.y0, f.y1, q3);
        if (q3 >= 1) break;
        for (i = 4; i >= 1; i--) { var tq = Math.max(0, q3 - i * 0.07); c.fillStyle = i > 2 ? COL.red : COL.orange; disc(c, lerp(f.x0, f.x1, tq), lerp(f.y0, f.y1, tq), 4.5 - i * 0.8); }
        c.fillStyle = COL.red; disc(c, bx, by, 7); c.fillStyle = COL.orange; disc(c, bx + 1, by, 5); c.fillStyle = COL.fire; disc(c, bx + 2, by, 3); c.fillStyle = COL.pale; disc(c, bx + 3, by, 1);
        break; }
      case 'pillar': {
        var hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (f.life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u), rp = rng(f.seed + Math.floor(a / 40));
        (f.pal || [[COL.redD, 1], [COL.red, 0.8], [COL.orange, 0.55], [COL.fire, 0.3]]).forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R((f.base || GY) - hh), 2, R(hh)); } });
        break; }
      case 'speed': {
        var rs = rng(f.seed); c.fillStyle = f.col || COL.cyanL;
        for (i = 0; i < f.n; i++) { if (u > 0.6 && (i & 1)) continue; var yy = lerp(f.y0, f.y1, rs()), l2 = 20 + rs() * 50, xs = lerp(f.x0, f.x1, (rs() + u * 2.2) % 1); c.fillRect(R(xs), R(yy), R(l2), 1); }
        break; }
      case 'smoke': {
        var foe = f.foe;
        for (i = 0; i < 8; i++) { var sg = f.g0 + i * 50; if (g < sg || g - sg > 420) continue; var sa = (g - sg) / 420, fp = foe.posAt(sg); c.fillStyle = i & 1 ? COL.smoke : COL.smokeL; disc(c, fp.x - 6 + (i % 3) * 5, fp.y - 40 - sa * 26, (2 + 4 * sa) * (sa > 0.75 ? (1 - sa) * 4 : 1)); }
        break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (f.life - 40); c.fillStyle = f.col || COL.pale; pline(c, f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(c, f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); px(c, f.x - 1, f.y - 1, 3, 3); break; }
      case 'puff': {   // cannon smoke: three solid two-tone balls that rise and shrink
        var rp2 = rng(f.seed);
        for (i = 0; i < 3; i++) { var du = clamp(u * 1.2 - i * 0.08, 0, 1); if (du <= 0 || du >= 1) continue; var r3 = (3 + i * 1.5 + rp2() * 2) * (du < 0.3 ? du / 0.3 : 1 - (du - 0.3) / 0.7 * 0.8), xx2 = f.x + f.dir * (4 + i * 5) * eo(du) + (rp2() - 0.5) * 4, yy2 = f.y - i * 2 - du * 12;
          c.fillStyle = f.dark ? '#2A1A2C' : '#9A7A86'; disc(c, xx2, yy2, r3); c.fillStyle = f.dark ? '#4A3448' : '#E8C8B0'; disc(c, xx2 - 1, yy2 - 1, Math.max(1, r3 - 1.5)); }
        break; }
      case 'plank': {   // KEEL BREAKER: the deck plank under him flips up like a catapult (pivot at its left end), then drops back
        var ang = a < 60 ? -0.75 * eo(a / 60) : a < 260 ? -0.75 : -0.75 * (1 - eo((a - 260) / 200)), px0 = f.x - 22, ca = Math.cos(ang), sa = Math.sin(ang);
        for (i = 0; i <= f.len; i++) { var bx2 = px0 + ca * i, by2 = GY + sa * i; c.fillStyle = COL.ink; c.fillRect(R(bx2) - 1, R(by2) - 1, 3, 6); c.fillStyle = i % 12 === 6 ? '#8A5632' : '#E8A868'; c.fillRect(R(bx2), R(by2), 1, 1); c.fillStyle = '#B07440'; c.fillRect(R(bx2), R(by2) + 1, 1, 2); c.fillStyle = '#5A3420'; c.fillRect(R(bx2), R(by2) + 3, 1, 1); }
        if (a < 300) { c.fillStyle = '#1A0E1C'; c.fillRect(R(px0), GY, f.len, 3); }   // the hole it left in the deck
        break; }
      case 'wave': {   // a skill's shape flying across the gap to the Sea King: a crescent that travels, lands, then thins
        var q4 = clamp(a / f.dur, 0, 1), wx = lerp(f.x0, f.x1, eo(q4)), wy = lerp(f.y0, f.y1, eo(q4)) - Math.sin(Math.PI * q4) * 20, held = a - f.dur;
        drawFx(c, { type: 'arc', g0: g - 100, life: held > 0 ? 100 + Math.max(0, 260 - held) * 4 : 100000, x: wx, y: wy, r: f.r * (0.6 + 0.4 * eo(q4)), a0: -1.35, a1: 1.35, th: f.th, col: f.col, edge: f.edge, deep: f.deep }, g);
        if (held < 0) { c.fillStyle = f.col; for (i = 1; i < 5; i++) { var tq = Math.max(0, q4 - i * 0.06); c.fillRect(R(lerp(f.x0, f.x1, eo(tq))) - 6, R(lerp(f.y0, f.y1, eo(tq)) - Math.sin(Math.PI * tq) * 20) + (i * 7) % 15 - 7, 10 - i * 2, 1); } }
        break; }
      case 'keg': {   // KEG KICK: the keg rolls in to his feet, he kicks it, it flies spinning at the foe
        var kx, ky, kq;
        if (g < f.KT - 40) { var ru = eo((g - f.b) / (f.KT - 40 - f.b)); kx = lerp(HX - 46, HX + 16, ru); ky = GY; kq = Math.floor(ru * 6) & 3; }
        else if (g < f.KT) { kx = HX + 16 + ((Math.floor(g / 40) & 1)); ky = GY; kq = 0; }
        else { var fu = clamp((g - f.KT) / (f.HIT - f.KT), 0, 1); kx = lerp(HX + 16, f.x1, fu); ky = lerp(GY, f.y1 + 8, fu) - Math.sin(Math.PI * fu) * 16; kq = Math.floor((g - f.KT) / 35) & 3;
          c.fillStyle = COL.pale; for (i = 1; i < 4; i++) c.fillRect(R(kx - 10 - i * 7), R(ky - 8 + i * 3), 6, 1); }
        keg(c, kx, ky, kq); break; }
      case 'blast': {   // KEG KICK: ONE big lit cloud (solid bands, no dither): core, gold, orange, a dark smoke rim; the core goes out first, the smoke rises and breaks up
        var br2 = rng(f.seed), grow = a < 90 ? 0.45 + 0.55 * eo(a / 90) : 1, rr2 = f.r * grow, lumps = [];
        for (i = 0; i < 10; i++) { var la = i / 10 * 6.283 + br2() * 0.5, ld = (0.45 + br2() * 0.25) * rr2; lumps.push([Math.cos(la) * ld, Math.sin(la) * ld * 0.85, (0.42 + br2() * 0.2) * rr2]); }
        var rise = a > 260 ? (a - 260) * 0.05 : 0, LAY = [['#6A4A5A', 1, 0], ['#FF6A2C', 0.86, 300], ['#FFB03C', 0.66, 220], ['#FFE8A0', 0.42, 150], ['#FFFFFF', 0.2, 90]];
        LAY.forEach(function (L5, k) { if (k > 0 && a > L5[2] + 160) return; var shrink = k > 0 && a > L5[2] ? 1 - (a - L5[2]) / 160 : 1; c.fillStyle = L5[0];
          if (k === 0 && a > 300) { lumps.forEach(function (lp, j) { var lu2 = clamp((a - 300) / (f.life - 300), 0, 1); if (lu2 > 0.6 && (j & 1)) return; disc(c, f.x + lp[0] * (1 + lu2 * 0.5), f.y + lp[1] - rise - lu2 * 18, Math.max(1, lp[2] * (1 - lu2 * 0.8))); }); return; }
          disc(c, f.x, f.y - rise * (k ? 0.3 : 1), rr2 * L5[1] * 0.62 * shrink); lumps.forEach(function (lp) { disc(c, f.x + lp[0] * L5[1], f.y + lp[1] * L5[1] - rise * (k ? 0.3 : 1), lp[2] * L5[1] * shrink); }); });
        break; }
      case 'hourglass': {   // HOURGLASS: sand to the knees, a tall glass forms round him, the top runs out in three ticks, the glass bursts
        var hb = 52, wb = 28, ny = f.base - hb - 5, hcx = R(f.x), tk = f.TICK, form = clamp((g - f.FORM0) / (f.FORM1 - f.FORM0), 0, 1), burst = g >= f.BURST;
        if (f.foe && g >= f.SINK0 && !burst) { var mh = R(4 + 14 * eo((g - f.SINK0) / 220)); for (var mc = -20; mc <= 20; mc++) { var hh2 = R(mh * (1 - Math.pow(Math.abs(mc) / 21, 2))); c.fillStyle = SANDC[1]; c.fillRect(hcx + mc, f.base - hh2, 1, hh2 + 2); c.fillStyle = SANDC[2]; c.fillRect(hcx + mc, f.base - hh2, 1, 1); } }
        if (burst) { var ba = g - f.BURST, sh2 = rng(f.base + hcx); for (i = 0; i < 18; i++) { var an3 = -3.0 + sh2() * 2.9, sp3 = 90 + sh2() * 200, ts = ba / 1000, sx3 = hcx + Math.cos(an3) * sp3 * ts, sy3 = ny + (sh2() - 0.5) * 80 + Math.sin(an3) * sp3 * ts + 420 * ts * ts; if (ba > 480 && (i & 1)) continue; c.fillStyle = i % 3 ? '#C8F4FF' : COL.pale; pline(c, sx3, sy3, sx3 + 3 + (i % 3), sy3 + 1 + (i % 2), 1 + (i % 2)); }
          if (ba < 360) { var sp4 = eo(ba / 360); c.fillStyle = SANDC[1]; for (var sc2 = -26; sc2 <= 26; sc2++) { var hh3 = R((1 - sp4) * 30 * (1 - Math.pow(Math.abs(sc2) / 27, 2))); if (hh3 > 0) c.fillRect(hcx + R(sc2 * (1 + sp4)), f.base - hh3, 1, hh3); } }
          break; }
        if (form <= 0) break;
        var topAmt = g < tk[0] ? 1 : g < tk[1] ? 0.66 - 0.0 * ((g - tk[0]) / (tk[1] - tk[0])) : g < tk[2] ? 0.33 : g < f.BURST - 40 ? 0.05 : 0, botAmt = g < tk[0] ? 0.08 : g < tk[1] ? 0.4 : g < tk[2] ? 0.72 : 1;
        function wAt(y) { var k = y / hb; return R(lerp(3, wb, Math.pow(Math.sin(Math.PI / 2 * k), 0.8))); }
        var y2;
        for (y2 = 0; y2 <= hb; y2++) { var w3 = wAt(y2) - 2; if (w3 < 1) continue;   // the sand: top half (what is left) and bottom half (what fell, over him)
          if (form >= 1 && y2 >= hb * (1 - topAmt) && topAmt > 0) { c.fillStyle = (y2 % 4 === 0) ? SANDC[1] : SANDC[2]; c.fillRect(hcx - w3, ny - y2, 2 * w3 + 1, 1); }
          if (y2 >= hb * (1 - botAmt)) { c.fillStyle = (y2 % 4 === 1) ? SANDC[1] : SANDC[2]; c.fillRect(hcx - w3, ny + hb - y2 + 1, 2 * w3 + 1, 1); } }
        if (form >= 1 && g >= tk[0] && g < f.BURST) { c.fillStyle = SANDC[3]; c.fillRect(hcx, ny - 2, 1, R(hb * (1 - botAmt)) + 3); c.fillStyle = SANDC[1]; for (i = 0; i < 5; i++) c.fillRect(hcx, ny + R((g / 5 + i * 11) % Math.max(1, hb * (1 - botAmt))), 1, 2); }
        for (var sgn = -1; sgn <= 1; sgn += 2) for (y2 = 0; y2 <= hb; y2++) { if (y2 / hb > form * 1.02 && sgn < 0) continue; var w4 = wAt(y2), yy3 = ny + sgn * y2;   // the glass: 2 px, a cold rim outside, pale inside
          c.fillStyle = COL.ink; c.fillRect(hcx - w4 - 2, yy3, 1, 1); c.fillRect(hcx + w4 + 2, yy3, 1, 1); c.fillStyle = '#7AC8E8'; c.fillRect(hcx - w4 - 1, yy3, 1, 1); c.fillRect(hcx + w4 + 1, yy3, 1, 1); c.fillStyle = '#FFFFFF'; c.fillRect(hcx - w4, yy3, 1, 1); c.fillRect(hcx + w4, yy3, 1, 1); }
        if (form >= 1) { c.fillStyle = COL.ink; c.fillRect(hcx - wb - 5, ny - hb - 6, 2 * wb + 11, 6); c.fillRect(hcx - wb - 5, ny + hb + 1, 2 * wb + 11, 6); c.fillStyle = COL.wood; c.fillRect(hcx - wb - 4, ny - hb - 5, 2 * wb + 9, 4); c.fillRect(hcx - wb - 4, ny + hb + 2, 2 * wb + 9, 4); c.fillStyle = COL.gold; c.fillRect(hcx - wb - 4, ny - hb - 5, 2 * wb + 9, 1); c.fillRect(hcx - wb - 4, ny + hb + 2, 2 * wb + 9, 1);
          c.fillStyle = '#FFFFFF'; c.fillRect(hcx - wb + 6, ny - hb + 8, 1, 10); c.fillRect(hcx - wb + 7, ny + 12, 1, 12);
          tk.forEach(function (tg) { var ta = g - tg; if (ta >= 0 && ta < 90) { c.fillStyle = COL.gold; pline(c, hcx + wb + 6, ny - 6, hcx + wb + 14, ny - 6, 1); pline(c, hcx + wb + 10, ny - 10, hcx + wb + 10, ny - 2, 1); } }); }
        if (g > f.BURST - 60) { c.fillStyle = '#FFFFFF'; pline(c, hcx - 6, ny - 20, hcx - 16, ny - 34, 1); pline(c, hcx + 8, ny + 18, hcx + 18, ny + 36, 1); pline(c, hcx + 2, ny - 26, hcx + 12, ny - 42, 1); }
        break; }
      case 'puddle': {   // MOONWELL: a puddle on the deck that holds the moon
        var pw2 = R(34 * eo(Math.min(1, a / 200))); c.fillStyle = '#1A3A68'; disc(c, f.x, f.y, pw2, 0.2); c.fillStyle = '#3A7AC8'; disc(c, f.x, f.y, Math.max(1, pw2 - 3), 0.2); c.fillStyle = '#E8F4FF'; disc(c, f.x + 6, f.y - 1, 4, 0.5); c.fillStyle = '#3A7AC8'; disc(c, f.x + 8, f.y - 2, 3, 0.5);
        break; }
      case 'lava': {   // FORGE FLOOR: a lava pool opens in the deck (squashed solid rings), bubbles
        var lr = f.r * eo(Math.min(1, a / 160)) * (u > 0.75 ? (1 - u) * 4 : 1); [['#3A0A0A', 1], ['#C8281C', 0.86], ['#FF6A2C', 0.66], ['#FFB03C', 0.42], ['#FFF0A0', 0.2]].forEach(function (L6) { c.fillStyle = L6[0]; disc(c, f.x, f.y, Math.max(1, lr * L6[1]), 0.22); });
        var lb = rng(f.g0 | 0); for (i = 0; i < 8; i++) { var bq = ((a / 300) + lb()) % 1; c.fillStyle = '#FFD23C'; c.fillRect(R(f.x + (lb() - 0.5) * lr * 1.4), R(f.y - bq * 16), 2, 2); }
        break; }
      case 'tent': {   // KRAKEN GRIP: a tentacle bursts up through the deck under him, curling at the tip
        var th4 = f.h * (a < 200 ? eo(a / 200) : 1) * (u > 0.85 ? (1 - u) * 6.6 : 1); for (i = 0; i < th4; i += 1) { var q5 = i / f.h, xw = Math.sin(q5 * 4 + a / 120) * 8 * q5, rad3 = Math.max(2, 13 * (1 - q5 * 0.8)); c.fillStyle = COL.ink; c.fillRect(R(f.x + xw - rad3 - 1), R(f.y - i), R(2 * rad3 + 2), 1); c.fillStyle = i % 9 < 2 ? '#7ACCC0' : '#2A8A80'; c.fillRect(R(f.x + xw - rad3), R(f.y - i), R(2 * rad3), 1); if (i % 11 === 5) { c.fillStyle = '#C8F0E8'; c.fillRect(R(f.x + xw + rad3 * 0.3), R(f.y - i), 2, 2); } }
        c.fillStyle = '#3A2414'; for (i = 0; i < 6; i++) c.fillRect(R(f.x - 18 + i * 7), f.y - 2 - (i & 1) * 3, 5, 2);   // splintered planks
        break; }
      case 'shade': {   // LANTERN SHADE: the hero's shadow stands up behind the foe at twice his size, white eyes, and strikes
        var up = clamp(a / 300, 0, 1), sk2 = spr(hero, a > f.IMP - f.g0 - 80 ? 'attack' : 'idle', a > f.IMP - f.g0 - 80 ? 4 : 0, true, '', 'tint:#0A0614:0.96');
        c.save(); c.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; c.translate(R(f.x), R(f.y)); c.scale(2, 2 * up); c.drawImage(sk2, -100, -130); c.restore();
        if (up >= 1 && u < 0.8) { c.fillStyle = '#FFFFFF'; c.fillRect(R(f.x) - 10, R(f.y) - 104, 4, 3); c.fillRect(R(f.x) - 2, R(f.y) - 104, 4, 3); }
        break; }
      case 'rocket': {   // SKYFIRE: the trail of sparks under the foe as he goes up
        var rq = clamp(a / f.dur, 0, 1), ry = lerp(f.y0, f.y1, eo(rq)), rr3 = rng(f.g0 | 0); for (i = 0; i < 14; i++) { var ty = ry + 8 + i * 5 * rq + rr3() * 4; if (ty > f.y0) continue; c.fillStyle = i % 3 === 0 ? COL.pale : i & 1 ? MYTH : COL.gold; c.fillRect(R(f.x + (rr3() - 0.5) * 6), R(ty), 2, 2); }
        break; }
      case 'firework': {   // SKYFIRE: ONE huge firework: streaks fly out in a ring, droop, fade (solid pixels, no dither)
        var fr2 = rng(f.seed), ts2 = a / 1000;
        for (i = 0; i < 28; i++) { var an4 = i / 28 * Math.PI * 2 + fr2() * 0.1, d4 = f.r * (0.75 + fr2() * 0.35) * eo(Math.min(1, a / 260)), x4 = f.x + Math.cos(an4) * d4, y4 = f.y + Math.sin(an4) * d4 * 0.8 + 40 * ts2 * ts2; if (u > 0.75 && (i & 1)) continue;
          c.fillStyle = i % 3 === 0 ? COL.gold : i % 3 === 1 ? MYTH : MYTHL; pline(c, x4, y4, x4 - Math.cos(an4) * 16, y4 - Math.sin(an4) * 13, u < 0.5 ? 3 : 2); c.fillStyle = COL.pale; c.fillRect(R(x4), R(y4), 1, 1); }
        if (a < 120) { c.fillStyle = COL.pale; disc(c, f.x, f.y, 10 * (1 - a / 120) + 3); }
        break; }
      case 'splash': {   // a body or a ball into the sea: a column of water and drops
        var hs = f.h * (a < 120 ? eo(a / 120) : 1 - ei((a - 120) / (f.life - 120)));
        c.fillStyle = '#F0C8D0'; for (var j = -1; j <= 1; j += 2) pline(c, f.x + j * 2, WL, f.x + j * (4 + hs * 0.35), WL - hs * 0.7, 2); c.fillRect(R(f.x - 1), R(WL - hs), 3, R(hs)); c.fillStyle = '#FFFFFF'; c.fillRect(R(f.x), R(WL - hs), 1, R(hs * 0.6)); c.fillRect(R(f.x - 6), WL - 1, 13, 1);   // a crown of water, not a column
        var rsp = rng(f.seed); c.fillStyle = '#FFE0C0'; for (i = 0; i < 8; i++) { var vx3 = (rsp() - 0.5) * 120, vy3 = -60 - rsp() * 120, t3 = a / 1000; var yd = WL + vy3 * t3 + 450 * t3 * t3; if (yd < WL) c.fillRect(R(f.x + vx3 * t3), R(yd), 2, 2); }
        break; }
    }
  }
  function keg(c, x, y, q) { x = R(x); y = R(y); var lying = q & 1, w = lying ? 16 : 13, h = lying ? 12 : 15, x0 = x - (w >> 1), y0 = y - h; c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); c.fillStyle = '#8A5A34'; c.fillRect(x0, y0, w, h); c.fillStyle = '#B07A44'; if (lying) c.fillRect(x0, y0 + 2, w, 3); else c.fillRect(x0 + 2, y0, 3, h); c.fillStyle = '#4A4654'; if (lying) { c.fillRect(x0 + 3, y0, 2, h); c.fillRect(x0 + w - 5, y0, 2, h); } else { c.fillRect(x0, y0 + 3, w, 2); c.fillRect(x0, y0 + h - 5, w, 2); } if (q === 2 || q === 0) { c.fillStyle = COL.orange; c.fillRect(x0 + (w >> 1), y0 - 3, 1, 2); } }
  function spike(c, x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }

  /* ============================================================ the hero: poses (the swing from animlab) */
  function idle(g, x, y) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x, y: y }; }
  function swing(g, b, o) {
    var a = g - b, A = o.ant || 60, Sx = o.str || 35, x = o.x === undefined ? HX : o.x, L2 = o.lunge === undefined ? 7 : o.lunge, an = o.stab ? 'cast' : 'attack', f = o.flip ? -1 : 1, y = o.y;
    if (a < A) return { anim: an, tick: o.stab ? 1 : 2, x: x - 3 * f, y: y, sx: 1.08, sy: 0.92, flip: o.flip };
    if (a < A + Sx) return { anim: an, tick: o.stab ? 3 : 4, x: x + L2 * 0.7 * f, y: y, sx: 1.22, sy: 0.88, flip: o.flip, smear: 1 };
    if (a < A + Sx + 90) return { anim: an, tick: 5, x: x + L2 * f, y: y, flip: o.flip };
    if (a < A + Sx + 170) return { anim: an, tick: 7, x: x + L2 * 0.6 * f, y: y, flip: o.flip };
    return { anim: an, tick: 9, x: x + L2 * 0.2 * f, y: y, flip: o.flip };
  }
  function arcFx(g, x, y, big, flip, down) {
    var f = flip ? -1 : 1, a0 = down ? -2.3 : -1.9, a1 = down ? 0.5 : 0.9;
    if (flip) { a0 = Math.PI - a0; a1 = Math.PI - a1; }
    S.fx.push({ type: 'arc', g0: g, x: x + 6 * f, y: y - 30, r: big ? 34 : 26, a0: a0, a1: a1, th: big ? 8 : 5, life: big ? 170 : 120 });
  }
  function buffOn() { return S.T - S.buffT < KN.buffMs; }

  /* ============================================================ actions */
  function actLight(f) {
    var b = Math.max(S.G, f.arrive() - KN.ant - KN.str + 15), ct = b + KN.ant + KN.str, idx = S.string++ % 3;
    f.hpLeft--; var fin = f.hpLeft <= 0, stab = idx === 1 && !fin, lunge = stab ? 9 : fin ? 11 : 7;
    if (!stab) arcFx(ct - 30, HX + 7, GY, fin || idx === 2, false, fin && (S.string & 1)); else S.fx.push({ type: 'line', g0: ct - 20, x0: HX + 10, y0: GY - 31, x1: f.tx() + 16, y1: GY - 31, w: 2, life: 130 });
    if (fin) {
      var crit = !f.cap && !f.vari && (++S.critN % KN.critEvery === 0);
      if (crit) { note('crit'); kill(f, ct, { dmg: 80 + (S.kills * 13) % 19, size: 3, crit: 1, ncol: COL.pale, nshade: '#FF9A6A', kb: 0, stop: 110, noScale: 1, shake: 4, dir: 'xy', star: 18, starLife: 160, sparks: 16, col: COL.red, sparkCols: [COL.red, COL.pale, COL.orange], launch: [380, -420, 13] }); ev(ct - 80, function () { camReq('deck', KN.cam.critHold, 'crit', 2, KN.cam.critIn); }); }
      else kill(f, ct, { dmg: 25 + (S.kills * 7) % 11, size: 2, ncol: COL.pale, nshade: COL.dust, kb: 0, stop: KN.bigStop, shake: KN.bigShake, star: 12, sparks: 11, launch: [220 + (S.kills % 3) * 50, -300 - (S.kills % 4) * 40, 9 + (S.kills % 3)] });
    }
    else hit(f, ct, { dmg: f.cap || f.vari ? 40 + (S.string * 13) % 30 : 10, size: 2, noNum: !(f.cap || f.vari), kb: f.cap ? 2 : 5, stop: KN.stop, shake: KN.shake, star: 7, sparks: 6 });
    S.lightsSince++;
    S.act = { name: 'light', start: b, end: b + KN.period, hero: function (g) { return g < b ? idle(g) : swing(g, b, { stab: stab, ant: KN.ant, str: KN.str, lunge: lunge }); } };
  }
  function actSkill(name, f, byTap) {
    var sk = slotSk(name); S.cdEnd[name] = S.G + skCd(name); S.pop[name] = S.T; S.lightsSince = 0; note('skill', name + (sk !== name ? '=' + sk : '') + (byTap ? ':tap' : ''));
    if (sk === 'fruit') skFruit(f); else if (sk === 'style') skStyle(f); else if (sk === 'weapon') skSword(f); else if (sk === 'snuff') skSnuff(f); else if (sk === 'skyfire') skSkyfire(f); else if (MOVES[sk]) genMove(f, MOVES[sk]); else skUlt(f);
    var len = S.act ? S.act.end - S.G : 600;
    if (!(byTap && S.T < KN.tapFirst)) camReq('deck', len + KN.cam.skillHold, 'skill', byTap ? 3 : 2); else note('camskip', 'tap');
  }
  function sayShout(txt, col) { S.shout = { txt: txt, T0: S.T, col: col || COL.gold }; }
  /* ============================================================ THE FOUR SKILLS (brief 054): the judged swarm winners, each with THE BIG-HIT TREATMENT (COMMON 32):
     ONE big shape (about a third of the screen), a screen tint in its colour, ONE big number, the enemy visibly struck with space between him and the hero.
     One big effect at a time (COMMON 30): no pillars, rings or extra flashes on top of the shape.
       SLASH = KEEL BREAKER (s1-blades): drag, leap, slam a huge gold crescent into the deck in front of him; the plank flips and fires him off the screen.
       PUNCH = KEG KICK (s2-body-powder): a keg rolls to his feet, a front kick, it bursts on the foe as one big lit cloud.
       FRUIT = HOURGLASS (s3-element, cell 9): he sinks to the knees in sand, a tall hourglass forms round him, the top runs out in three ticks, the glass bursts.
       ULT   = FOURTH WALL (s6-ultimates, cell 5): the punch throws him AT YOU: he smacks into the screen glass, it cracks in a spiderweb, he slides down and drops out.
     Every skill also works on the SEA KING (no foe on the deck): the same shape flies across the gap and lands on the Maw. */
  var MYTH = '#FF3C6E', MYTHL = '#FFB0C8', SANDC = ['#5A3A18', '#C07A30', '#F0B050', '#FFE8B0'];
  function tgtOf(f) { if (f) return { f: f, x: f.tx(), y: GY - 30 }; var m = mawHitPt(); return { f: null, x: m.x, y: m.y }; }
  function strike(T, g, o) { o.big = 1; if (T.f) return finish(T.f, g, o); mawDamage(g, o); return { x: T.x, y: T.y }; }
  function tintAt(g, col, a, dur) { ev(g, function () { S.tints.push({ T0: S.T, dur: dur, col: col, a: a }); }); }
  function homeWalk(g, x0, A, B2) { var r = clamp((g - A) / Math.max(1, B2 - A), 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(x0, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10) }; }
  function skSword(f) {   // KEEL BREAKER (gold)
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - 470) : S.G, LIFT = b + 170, LEAP = b + 290, SL = b + 450, END = SL + 560, i;
    var XS = T.f ? HX - 14 : HX + 6, PX = T.f ? T.x - 10 : 0;   // he lands BACK from the foe: the crescent fills the space between them
    for (i = 0; i < 4; i++) S.fx.push({ type: 'parts', g0: b + 20 + i * 40, x: HX - 24 - i * 2, y: GY - 1, n: 5, seed: b + i, spd: [60, 150], ang: [-2.9, -2.2], grav: 600, life: 220, cols: [COL.fire, COL.pale, COL.orange], streak: 0.04, size: 1 });   // the blade drags: sparks
    S.fx.push({ type: 'gather', g0: LIFT, x: HX - 6, y: GY - 62, r: 28, n: 22, seed: b + 5, life: LEAP - LIFT, cols: [COL.pale, COL.gold, COL.orange] });
    if (T.f) {   // THE SHAPE: a huge gold crescent slammed down in front of him; the plank under him flips up like a catapult
      S.fx.push({ type: 'arc', g0: SL - 50, x: T.x - 30, y: GY - 40, r: 82, a0: -2.5, a1: 0.85, th: 16, life: 460, col: COL.gold, edge: COL.pale, deep: COL.orange });
      S.fx.push({ type: 'plank', g0: SL, x: PX, len: 46, life: 560 });
    } else S.fx.push({ type: 'wave', g0: SL - 40, x0: HX + 34, y0: GY - 44, x1: T.x, y1: T.y, r: 82, th: 16, dur: 280, life: 620, col: COL.gold, edge: COL.pale, deep: COL.orange });
    tintAt(T.f ? SL : SL + 240, COL.gold, 0.3, 420);
    strike(T, T.f ? SL + 30 : SL + 240, { dmg: 640, size: 4, ncol: COL.goldL, nshade: COL.orange, kb: 0, stop: 150, noScale: 1, shake: 8, dir: 'xy', star: 0, sparks: 12, sparkCols: [COL.gold, COL.goldL, COL.pale], col: COL.gold, launch: [330, -760], num: [0, -4], numLife: 900 });
    S.act = { name: 'weapon', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g < LIFT) { var u = (g - b) / (LIFT - b); return { anim: 'crouch', tick: 3, x: HX - 6 * eo(u), sx: 1.06, sy: 0.94 }; }
      if (g < LEAP) return { anim: 'downslash', tick: 0, x: HX - 6 };
      if (g < SL) { var q = (g - LEAP) / (SL - LEAP); return { anim: q < 0.5 ? 'jump' : 'downslash', tick: q < 0.5 ? 0 : 1, x: lerp(HX - 6, XS, eo(q)), y: GY - R(Math.sin(Math.PI * q) * 40) }; }
      if (g < SL + 140) return { anim: 'downslash', tick: g < SL + 50 ? 2 : 3, x: XS, smear: g < SL + 40 ? 1 : 0 };
      if (g < SL + 300) return { anim: 'land', tick: 2, x: XS };
      return homeWalk(g, XS, SL + 300, END); } };
  }
  function skStyle(f) {   // KEG KICK (orange)
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - 470) : S.G, KT = b + 240, HIT = KT + (T.f ? 130 : 330), END = KT + 560;
    S.fx.push({ type: 'keg', g0: b, life: HIT - b, b: b, KT: KT, HIT: HIT, x1: T.x - 8, y1: T.y + 6 });
    S.fx.push({ type: 'blast', g0: HIT, x: T.x, y: T.y - 6, r: 64, seed: HIT, life: 600 });   // THE SHAPE: one big lit cloud
    tintAt(HIT, COL.orange, 0.3, 380);
    ev(KT, function () { snd('hit', 0.5, 0.8); });
    strike(T, HIT, { dmg: 420, size: 4, ncol: COL.goldL, nshade: COL.orange, kb: 0, stop: 130, noScale: 1, shake: 7, dir: 'xy', star: 0, sparks: 0, col: COL.orange, launch: [470, -420], num: [6, -34], numLife: 900 });
    S.act = { name: 'style', end: END, hero: function (g) {
      if (g < b + 60) return idle(g);
      if (g < KT - 30) return { anim: 'crouch', tick: 3, x: HX - 3, sx: 1.06, sy: 0.94 };
      if (g < KT + 170) return { anim: 'flurry_c', tick: g < KT + 30 ? 0 : 1, x: HX + 4, sx: g < KT + 20 ? 1.12 : 1, smear: g < KT + 30 ? 1 : 0 };
      if (g < KT + 380) return { anim: 'land', tick: 2, x: HX + 4 };
      return homeWalk(g, HX + 4, KT + 380, END); } };
  }
  function skFruit(f) {   // HOURGLASS (sand): the SAND FRUIT, the legendary the run opens with
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - 380) : S.G, SINK0 = b + 240, FORM0 = b + 340, FORM1 = b + 540, TICK = [FORM1 + 70, FORM1 + 200, FORM1 + 330], BURST = FORM1 + 430, END = BURST + 320;
    var base = T.f ? GY + 2 : T.y + 58;
    S.fx.push({ type: 'parts', g0: b + 120, x: HX + 18, y: GY - 30, n: 26, seed: b + 3, spd: [90, 180], ang: [-0.5, 0.25], grav: 260, life: 520, cols: SANDC.slice(1), size: 1 });
    S.fx.push({ type: 'hourglass', g0: b, life: BURST - b + 520, x: T.x, base: base, foe: !!T.f, SINK0: SINK0, FORM0: FORM0, FORM1: FORM1, TICK: TICK, BURST: BURST });   // THE SHAPE: a hourglass 112 px tall
    if (T.f) f.lift = function (g) { return g < SINK0 ? 0 : g < BURST ? 16 * eo((g - SINK0) / 220) : 0; };
    TICK.forEach(function (tg, i) { addStop(tg, 70, 'hit'); ev(tg, function () { shake(2, 90, 'y'); snd('hit', 0.3, 1.5 + i * 0.15); }); });
    tintAt(FORM1, '#E8B860', 0.24, BURST - FORM1 + 300);
    ev(BURST, function () { snd('ice', 0.5, 0.9); });
    strike(T, BURST, { dmg: 880, size: 4, ncol: SANDC[3], nshade: '#D89A3C', kb: 0, stop: 140, noScale: 1, shake: 7, dir: 'xy', star: 0, sparks: 0, col: SANDC[2], launch: [380, -560], num: [0, -26], numLife: 900 });
    S.act = { name: 'fruit', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g < b + 160) return { anim: 'palm', tick: 1, x: HX - 2, sx: 1.04, sy: 0.96, trail: SANDC[2] };
      if (g < BURST + 80) return { anim: 'palm', tick: g < TICK[0] ? 3 : 4 + (Math.floor(g / 160) & 1), x: HX + 2, trail: SANDC[2] };
      return { anim: 'palm', tick: 6, x: HX, trail: SANDC[2] }; } };
  }
  function skUlt(f) {   // FOURTH WALL (mythical): he is punched INTO THE SCREEN GLASS
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - 260) : S.G, CH = b + 230, PUNCH = CH + 90, SMACK = PUNCH + 270, SLD = SMACK + 420, DROP = SLD + 140, HEAL0 = DROP + 40, HEAL1 = HEAL0 + 260, END = PUNCH + 420;
    var flies = !!T.f && (!(T.f.cap || T.f.vari) || T.f.hpLeft <= 4), tx = T.x;
    ev(b, function () { snd('reveal_mythic', 0.45); });
    S.fx.push({ type: 'gather', g0: b, x: HX + 14, y: GY - 34, r: 50, n: 40, seed: b + 4, life: CH - b, cols: [COL.pale, MYTH, MYTHL] });
    S.fx.push({ type: 'speed', g0: CH, x0: FL, x1: FR, y0: GY - 60, y1: GY - 6, n: 10, seed: b + 6, life: 160, col: MYTHL });
    if (T.f) hit(T.f, PUNCH, { kb: 0, stop: 90, noScale: 1, star: 12, sparks: 10, col: MYTHL, sparkCols: [MYTH, MYTHL, COL.pale], shake: 3 });
    S.glass = { PUNCH: PUNCH, SMACK: SMACK, SLD: SLD, DROP: DROP, HEAL0: HEAL0, HEAL1: HEAL1, foe: flies ? T.f : null, maw: !T.f, x0: tx, seed: b | 0 };   // THE SHAPE: the cracks (drawn on the HUD: the glass of YOUR screen)
    if (flies) { T.f.glassed = true; T.f.splashed = true; }
    ev(SMACK, function () { snd('thunder', 0.5, 1.3); snd('hit', 0.8, 0.5); S.tints.push({ T0: S.T, dur: 520, col: MYTH, a: 0.26 }); });
    addStop(SMACK, 240, 'hit'); ev(SMACK, function () { shake(8, 340, 'xy'); });
    strike(T, SMACK, { dmg: 2500, size: 4, noNum: 1, kb: 0, stop: 0, star: 0, sparks: 0, col: MYTHL, launch: [0, 0], power: 4 });
    S.nums.push({ g0: SMACK, hud: 1, v: '2500', s: 4, big: 1, col: COL.pale, shade: MYTH, life: 1000 });
    if (T.f) S.foes.forEach(function (o2, k) { if (o2 === T.f || o2.doomed || o2.cap || o2.vari || !o2.onDeck(SMACK)) return; kill(o2, SMACK + 60 + k * 30, { dmg: 160 + k * 17, size: 2, kb: 0, stop: 0, star: 0, sparks: 6, col: MYTHL, launch: [420 + k * 40, -340] }); });
    S.act = { name: 'ult', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g < CH) return { anim: 'palm', tick: 2, x: HX - 2, sx: 1.06, sy: 0.94, trail: MYTH };
      var PX2 = T.f ? Math.max(HX, tx - 30) : HX + 6;
      if (g < PUNCH) return { anim: 'dash', tick: 0, x: lerp(HX, PX2, eo((g - CH) / (PUNCH - CH))), sx: 1.3, sy: 0.88, smear: 1, trail: MYTH };
      if (g < PUNCH + 260) return { anim: 'palm', tick: g < PUNCH + 40 ? 3 : 4, x: PX2, sx: g < PUNCH + 40 ? 1.15 : 1, trail: MYTH };
      return homeWalk(g, PX2, PUNCH + 260, END); } };
  }

  /* ============================================================ THE SEA KING FINALE (brief 054): THE LANTERN MAW (art and rise lifted from fight/lab/art/seaking).
     The flagship sinks -> the last boarders jump overboard -> the sky darkens during a 2 s pull-back -> the Maw rises (solid water sheets that break into drops,
     never straight bars) -> its big bar; skills and GUNS hurt it -> ONE telegraphed attack: the lure swings out over the deck, a light pool marks where it will land,
     a tap dodges (the hero hops aside), a hit only costs coins -> it sinks, a chest surfaces and flies into the HOLD, "VOYAGE 1 DONE", voyage 2 begins at SHIP 1/6.
     The parts are baked once at boot by SCULPT and halved to this world's grain (the hero's pixel size); per frame they are only moved and swapped. */
  var MAWP = null, MAWL = null, MA = { x: 594, y: WL - 3 };
  function stk() { return isDeep() ? KN.maw.sweep : KN.maw.strike; }
  function isDeep() { return S.maw && S.maw.king === 'deep'; }
  function halfPart(p) { var h = halve(p.cv); return { cv: h, x0: R(p.x0 / 2), y0: R(p.y0 / 2) }; }
  function bakeMaw() {
    if (MAWP || !window.MAWART) return; var K = MAWART.build(); K.steps.forEach(function (f) { f(); }); var P = K.parts, H = {};
    H.body = halfPart(P.body); H.eye = P.eye.map(halfPart); H.pupil = halfPart(P.pupil); H.rod = P.rod.map(halfPart); H.lure = P.lure.map(halfPart); H.tentA = P.tentA.map(halfPart); H.tentC = P.tentC.map(halfPart);
    H.rodTip = P.rodTip.map(function (q) { return [R(q[0] / 2), R(q[1] / 2)]; }); H.EYE = [R(K.EYE[0] / 2), R(K.EYE[1] / 2)];
    ['body', 'tentA', 'tentC'].forEach(function (k) { (Array.isArray(H[k]) ? H[k] : [H[k]]).forEach(function (p) { wetOf(p); }); });
    MAWP = H;
    if (MAWART.lev) { var L2 = MAWART.lev(), Q = L2.parts, HL = {}; ['neck', 'head', 'pupil', 'coilMid', 'coilNear'].forEach(function (k) { HL[k] = halfPart(Q[k]); }); HL.jaw = Q.jaw.map(halfPart); HL.eye = Q.eye.map(halfPart); HL.HP = [R(L2.HP[0] / 2), R(L2.HP[1] / 2)]; HL.eyeAt = [R(L2.eyeAt[0] / 2), R(L2.eyeAt[1] / 2)]; ['neck', 'coilMid'].forEach(function (k) { wetOf(HL[k]); }); MAWL = HL; }
  }
  /* WATER (lifted from seaking wetOf, scaled to this grain): a few SOLID sheets that start on the part's top contour, follow it down, narrow to a thread and end in a drop
     that lets go. 3 frames + 3 thin frames, baked once. No straight bars, no loose pixels. */
  function wetOf(p) {
    if (p.wet) return p.wet; var w = p.cv.width, h = p.cv.height, a = p.cv.getContext('2d').getImageData(0, 0, w, h).data, out = { full: [], thin: [] };
    function A(x, y) { return x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0; }
    var tops = []; for (var x = 0; x < w; x++) { var y0 = -1; for (var y = 0; y < h; y++) if (A(x, y)) { y0 = y; break; } tops.push(y0); }
    var sheets = [], rr = rng(w * 7 + h); for (x = 5; x < w - 5; x += 14 + R(rr() * 16)) { if (tops[x] < 0) continue; sheets.push({ x: x, w: 2 + R(rr() * 3), L: 18 + rr() * 46, ph: rr() }); }
    ['full', 'thin'].forEach(function (mode) { for (var f = 0; f < 3; f++) {
      var c = mk(w, h + 14), g = c.getContext('2d');
      sheets.forEach(function (sh, k) { if (mode === 'thin' && k % 2) return; var L = sh.L * (0.75 + ((f + sh.ph * 3) % 3) * 0.14), cx = sh.x, y0 = tops[cx], endY = y0;
        for (var y = y0; y < y0 + L; y++) { var q = (y - y0) / L, ww = Math.max(1, R(sh.w * (1 - q * 0.8))); while (!A(cx, y) && Math.abs(cx - sh.x) < 6) cx += (A(cx - 1, y) ? -1 : 1); if (!A(cx, y)) break; endY = y;
          g.fillStyle = '#4A7A96'; g.fillRect(cx - (ww >> 1) - 1, y, ww + 2, 1); g.fillStyle = '#9CCCE0'; g.fillRect(cx - (ww >> 1), y, ww, 1); if (ww > 2) { g.fillStyle = '#E8F8FF'; g.fillRect(cx - (ww >> 1), y, 1, 1); } }
        var dy = endY + 3 + ((f * 5 + k) % 7); g.fillStyle = '#4A7A96'; g.fillRect(cx - 1, dy - 1, 3, 4); g.fillStyle = '#C8E8F4'; g.fillRect(cx, dy, 1, 2); });
      out[mode].push(c); } });
    return (p.wet = out);
  }
  var POOLC = null;
  function poolImg() { if (POOLC) return POOLC; var r = 70, c = mk(r * 2, r * 2), g = c.getContext('2d'); for (var k = 0; k < 7; k++) { var q = 1 - k / 7; g.fillStyle = 'rgba(110,250,232,' + (0.03 + k * 0.012).toFixed(3) + ')'; disc(g, r, r, R(r * q * q * 0.55 + r * q * 0.45)); } return (POOLC = c); }
  function darkLv() {   // the night as whole palette steps (pixel-art fades): 0..4
    var F = S.finale; if (!F) return 0; var up = clamp((S.T - F.T0 - KN.maw.deckMs) / KN.maw.pullMs, 0, 1), down = F.lightT ? clamp((S.T - F.lightT) / 1200, 0, 1) : 0; return Math.round(Math.min(up, 1 - down) * 4);
  }
  function startFinale() {
    if (S.finale) return; S.finale = { T0: S.T, view: 'deck' }; note('finale', 'pullback');
    S.foes.forEach(function (f) { if (f.death || f.doomed || f.cap || f.lies) return; f.doomed = true; f.death = { g: S.G, vx: 220 + (f.slot + 1) * 40, vy: -300, spin: 0 }; f.splashWait = true; note('overboard', f.id); });   // the last boarders jump overboard
    S.queued = null; camForce('deck', 350);
    tev(S.T + KN.maw.deckMs, function () { camForce('wide', KN.maw.pullMs); snd('heartbeat', 0.4, 0.8); });
    tev(S.T + KN.maw.deckMs + KN.maw.pullMs, function () { S.maw = { king: S.sea === 2 ? 'deep' : 'maw', awake: S.sea === 3, T0: S.T, hp: KN.maw.hp * (S.sea === 2 ? 1.25 : S.sea === 3 ? 1.6 : 1), max: KN.maw.hp * (S.sea === 2 ? 1.25 : S.sea === 3 ? 1.6 : 1), live: false, hitT: -9999, big: false, atk: null, nextAtk: 0, eye: { x: MA.x, y: MA.y }, hit: { x: MA.x - 40, y: MA.y - 80 }, lure: { x: MA.x - 118, y: MA.y - 120 } }; note('maw', 'rise'); snd('thunder', 0.6, 0.6); snd('splash', 0.7, 0.6); shake(3, 1400, 'y');
      [[-150, 0], [-40, 250], [90, 450]].forEach(function (q) { tev(S.T + q[1], function () { S.bfx.push({ type: 'splash', g0: S.T, x: MA.x + q[0], h: 46, seed: q[1] + 3, life: 700 }); }); }); });
  }
  function camForce(v, ms) { var c = S.cam; S.finale.view = v; c.from = camNow(); c.T0 = S.T; c.dur = S.reduce ? 250 : ms; c.view = v; note('view', v); }
  function mawRise() { var m = S.maw; if (!m) return 260; var r = clamp((S.T - m.T0) / KN.maw.riseMs, 0, 1), d = m.deadT ? ei(clamp((S.T - m.deadT - 700) / 2600, 0, 1)) * 280 : 0; return R((1 - eo(r)) * 260) + R(d); }
  function mawHitPt() { var m = S.maw; return m ? { x: m.hit.x, y: m.hit.y } : { x: MA.x - 40, y: MA.y - 80 }; }
  function mawDamage(g, o) {
    ev(g, function () { var m = S.maw; if (!m || m.deadT) return; m.hp = Math.max(0, m.hp - o.dmg); m.hitT = S.T; m.big = !!o.big; if (o.shake) shake(Math.max(1, R(o.shake * KN.sh)), o.shakeDur, o.dir); snd('hit', o.big ? 0.8 : 0.35, o.big ? 0.7 : 1.1);
      var hp = mawHitPt(); if (!o.noNum) S.nums.push({ g0: S.G, hx: hp.x, hy: hp.y, x: hp.x + 8, y: hp.y - 30, v: String(o.dmg), s: o.big ? 4 : 2, big: o.big, col: o.ncol || COL.pale, shade: o.nshade || COL.cyan, life: o.big ? 900 : 480 });
      S.bfx.push({ type: 'star', g0: S.T, x: hp.x + (RNG() - 0.5) * 16, y: hp.y + (RNG() - 0.5) * 16, L: o.big ? 14 : 7, col: o.col || COL.cyanL, life: 120 });
      if (m.hp <= 0) mawDie(); });
  }
  function mawLight() {   // between skills: the hero's slash flies across as a small crescent (lifted idea: seaking's slash waves)
    var b = S.G, ARR = b + 200 + 240, k = S.mawN = (S.mawN || 0) + 1, hp = mawHitPt(), dmg = 38 + (k * 17) % 27;
    S.fx.push({ type: 'wave', g0: b + 150, x0: HX + 26, y0: GY - 34, x1: hp.x + (k % 3 - 1) * 10, y1: hp.y + ((k * 7) % 5 - 2) * 4, r: 20, th: 5, dur: 260, life: 380, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    mawDamage(ARR, { dmg: dmg, ncol: COL.pale, nshade: COL.cyan, shake: 1 });
    S.act = { name: 'light', start: b, end: b + 520, hero: function (g) { return swing(g, b + 40, { ant: 60, str: 30, lunge: 4 }); } };
  }
  function mawBrain() {   // returns true when the Maw fight owns the hero this tick
    var m = S.maw; if (!S.finale) return false;
    if (S.act && S.G < S.act.end) return true; S.act = null;
    if (!m || !m.live || m.deadT || m.atk) return true;
    if (m.atkWant) { m.atkWant = false; m.atkN = (m.atkN || 0) + 1; S.slowT = S.T + KN.maw.slowMs * KN.maw.slow; m.atk = { T0: S.T, x: HX, dodged: false, lesson: m.atkN === 1 }; note('mawatk', 'wind'); snd('ring_lock', 0.5, 0.5); return true; }
    var q = S.queued; if (q && ready(q)) { S.queued = null; S.used[q] = 1; actSkill(q, null, true); return true; }
    for (var i = 0; i < 4; i++) { var n = KN.order[(S.nextSkill + i) % 4]; if (autoOK(n) && ready(n) && !tapWanted(n) && S.G - S.cdEnd[n] >= KN.autoGrace) { S.nextSkill = (KN.order.indexOf(n) + 1) % 4; S.used[n] = 1; actSkill(n, null, false); return true; } }
    mawLight(); return true;
  }
  function mawLogic() {
    var F = S.finale, m = S.maw; if (!F) return;
    if (m && !m.live && !m.deadT && S.T - m.T0 > KN.maw.riseMs) { m.live = true; m.liveT = S.T; m.nextAtk = S.T + KN.maw.firstAtk; note('maw', 'fight'); snd('reveal_mythic', 0.5, 0.6); shake(5, 700, 'xy'); }
    if (m && m.live && !m.deadT) {
      if (!m.atk && S.T >= m.nextAtk) m.atkWant = true;   // the attack starts as soon as the hero's current move ends (mawBrain)
      var A = m.atk; if (A) { var a = S.T - A.T0;
        if (a >= KN.maw.wind + (isDeep() ? stk() * 0.45 : 0) && !A.struck) { A.struck = true; var hit = !A.dodged; snd('thunder', 0.5, 1.1); shake(hit ? 7 : 4, 420, 'xy'); S.bfx.push({ type: 'parts', g0: S.T, x: A.x, y: GY - 2, n: 20, seed: S.T | 0, spd: [90, 230], ang: [-2.9, -0.2], grav: 600, life: 600, cols: [COL.wood, COL.woodL, '#9AF4EA', COL.pale], size: 2, streak: 0.02 });
          if (hit) { var loss = A.lesson ? 0 : Math.min(S.coinTotal, Math.max(KN.maw.lossMin, R(S.coinTotal * KN.maw.lossPct))); /* the first bite is the lesson: it cannot hurt */ S.coinTotal -= loss; S.bump = S.T; A.loss = loss; S.heroHitT = S.T; note('mawhit', loss); S.bfx.push({ type: 'parts', g0: S.T, x: HX, y: GY - 30, n: Math.min(14, 4 + loss), seed: S.T | 0, spd: [120, 260], ang: [-2.6, -1.2], grav: 700, life: 900, cols: [COL.gold, COL.goldL, COL.goldD], size: 2 }); S.act = { name: 'hurt', end: S.G + 520, hero: function () { return { anim: 'hit', tick: 1, x: HX - 4 }; } }; S.lossPop = { v: loss, T: S.T }; }
          else note('mawhit', 'dodged'); }
        if (a >= KN.maw.wind + stk() + KN.maw.rec) { m.atk = null; m.nextAtk = S.T + KN.maw.atkEvery * (m.awake ? 0.75 : 1); } }
    }
    if (m && m.deadT) { var da = S.T - m.deadT;
      if (da >= KN.maw.chestAt && !m.chest) { m.chest = { T0: S.T }; note('chest', 'surface'); snd('reveal_legend', 0.5); }
      if (m.chest && !m.chest.opened && chestPos(m).st === 'deck' && !m.chest.landT) { m.chest.landT = S.T; S.voyDone = S.T; if (m.chest.want) tev(S.T + 250, function () { openChest(true); }); snd('hit', 0.6, 0.6); shake(3, 200, 'y'); note('chest', 'deck'); camForce('ship', 1200); }
      if (m.chest && m.chest.landT && !m.chest.opened && S.T - m.chest.landT >= KN.chestAuto) openChest(false);   // untouched: it opens itself after 6 s
      if (S.choice && S.T - S.choice.T0 >= KN.choiceAuto) choose(null);   // untouched: KEEP MINE
      if (S.stronger && S.T - S.stronger.T0 >= KN.strongerMs) closeStronger();
    }
  }
  function chestCollect(byTap) {   // the chest lands in the hold by itself, or opens at once when tapped (a coin burst and its amount)
    var m = S.maw, F = S.finale; if (!m || !m.chest || m.chest.got) return false; { m.chest.got = true; S.chestW = null; S.coinTotal += KN.maw.chestCoins; S.tipPop = { txt: 'CHEST: +' + KN.maw.chestCoins + ' coins', T: S.T }; if (byTap) S.bfx.push({ type: 'parts', g0: S.T, x: m.chestAt.x, y: m.chestAt.y - 8, n: 30, seed: 9, spd: [90, 240], ang: [-3.0, -0.1], grav: 500, life: 900, cols: [COL.gold, COL.goldL, COL.pale], size: 2 }); S.bump = S.T; S.holdHit = S.T; S.hold.push({ item: 'haul', tier: 5, T: S.T }); if (S.hold.length > 5) S.hold.shift(); S.holdGlow = { T: S.T, tier: 5 }; coinBurst(HATCH + 30, GY - 20, 14, 0, 40, 20); snd('stash', 0.6); snd('fanfare', 0.4); note('chest', byTap ? 'tap' : 'hold'); S.voyDone = S.T; F.lightT = S.T; camForce('ship', 1400); } return true;
  }
  /* BUNKS tapped (round 3): a second swordsman climbs up the shaft and fights beside the hero for 5 s. He never takes the last hit (the hero's
     swing decides kills), he wears the boarder down so the hero's next swing finishes him. */
  function mateLogic() {
    var m = S.mate; if (!m) return; var a = S.T - m.T0; if (a > 6800) { S.mate = null; return; }
    if (a > 1200 && a < 6200 && S.T >= m.next) { m.next = S.T + 650; m.swingT = S.T; var f = front(); if (f && f.onDeck(S.G) && !f.doomed && f.hpLeft > 1) { f.hpLeft--; hit(f, S.G + 120, { dmg: 18, size: 2, kb: 3, stop: 12, shake: 1, star: 7, sparks: 5, col: COL.pale }); } snd('hit', 0.25, 1.4); }
  }
  function matePos() { var m = S.mate; if (!m) return null; var a = S.T - m.T0, x, y, anim = 'walkin', tick = Math.floor(S.T / 60);
    if (a < 600) { x = HATCH; y = lerp(F1, GY, eo(a / 600)); anim = 'jump'; tick = 0; }
    else if (a < 1200) { x = lerp(HATCH, HX - 26, eo((a - 600) / 600)); y = GY; }
    else if (a < 6200) { var sa = S.T - (m.swingT || 0); x = HX - 26 + (sa < 200 ? R(14 * Math.sin(Math.PI * sa / 200)) : 0); y = GY; anim = sa < 200 ? 'attack' : 'idle'; tick = sa < 200 ? 2 + Math.floor(sa / 40) : Math.floor(S.T / 100) % 8; }
    else { x = lerp(HX - 26, HATCH, eo((a - 6200) / 600)); y = a > 6600 ? lerp(GY, F1, (a - 6600) / 200) : GY; }
    return { x: x, y: y, anim: anim, tick: tick }; }
  function mawDodge() { var m = S.maw, A = m && m.atk; if (!A || A.dodged || S.T - A.T0 >= KN.maw.wind) return false; A.dodged = true; S.dodgedT = S.T; note('dodge'); snd('cast', 0.5, 1.2); var g0 = S.G, rem = KN.maw.wind - (S.T - A.T0) + stk() + 260, END = g0 + rem + 300;
    if (isDeep()) { var J0 = g0 + rem - stk() - 200; S.act = { name: 'jump', end: END, hero: function (g) { if (g < J0) return { anim: 'crouch', tick: 3, x: HX }; var u = clamp((g - J0) / (stk() + 460), 0, 1); return { anim: u < 0.5 ? 'jump' : 'fall', tick: 0, x: HX, y: GY - R(Math.sin(Math.PI * u) * 50) }; } }; return true; }   // THE HORNED DEEP: jump over the tail
    S.act = { name: 'dodge', end: END, hero: function (g) { var a = g - g0; if (a < 220) { var u = a / 220; return { anim: u < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(HX, HX - 46, eo(u)), y: GY - R(Math.sin(Math.PI * u) * 22) }; } if (g < END - 300) return { anim: 'crouch', tick: 3, x: HX - 46 }; var r = clamp((g - END + 300) / 300, 0, 1); return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(HX - 46, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 8) }; } }; return true; }
  function mawDie() { var m = S.maw; m.deadT = S.T; S.kings = (S.kings || 0) + 1; m.live = false; m.atk = null; note('maw', 'dead'); snd('glory', 0.7, 0.7); snd('splash', 0.7, 0.5); shake(9, 900, 'xy'); flash(COL.cyanL, 90, 0.25); S.queued = null;
    [[-120, 600], [60, 900]].forEach(function (q) { tev(S.T + q[1], function () { S.bfx.push({ type: 'splash', g0: S.T, x: MA.x + q[0], h: 50, seed: q[1], life: 760 }); snd('splash', 0.5, 0.7); }); }); }
  function mawDraws() {   // what to draw this frame, in monster-local px (halved), each { p, x, y, tag }
    var P = MAWP, m = S.maw, o = []; if (!P || !m) return o;
    if (m.king === 'deep') return deepDraws(m);
    var t = S.T, ra = mawRise(), b = Math.sin(t / 1100), dead = !!m.deadT, da = dead ? t - m.deadT : -1, ha = t - m.hitT, recoil = ha < 220 ? (1 - ha / 220) * (m.big ? 6 : 3) : 0;
    [[P.tentA, -172, -4, 0.2], [P.tentC, 128, -2, 1.6]].forEach(function (c2, i) { var stag = clamp((t - m.T0 - 200 - i * 220) / 2200, 0, 1), fr = (Math.floor(t / 1300 + i) & 1), ty = c2[2] + R((1 - eo(stag)) * 150) + R(Math.sin(t / 900 + c2[3]) * 2) + (dead ? R(ei((da - 300 - i * 150) / 2400) * 160) : 0);
      o.push({ p: c2[0][fr], x: c2[1] + R(Math.sin(t / 1200 + c2[3]) * 3), y: ty + ra, tag: i ? 'tentC' : 'tentA' }); });
    var bx = R(recoil * 0.8), by = R(b * 1.5) - R(recoil * 0.3), sway = Math.sin(t / 900), rf = sway < -0.35 ? 0 : sway > 0.35 ? 2 : 1;
    o.push({ p: P.rod[rf], x: bx, y: by + ra, tag: 'rod' });
    o.push({ p: P.body, x: bx, y: by + ra, tag: 'body' });
    var eye = ha < 260 && m.big ? 1 : 0; if (dead) eye = da > 650 ? 2 : 1;
    o.push({ p: P.eye[eye], x: bx + P.EYE[0], y: by + P.EYE[1] + ra, tag: 'eye' });
    var look = [HX - (MA.x + P.EYE[0]), GY - 40 - (MA.y + P.EYE[1])], ll = Math.hypot(look[0], look[1]) || 1;
    if (eye === 0) o.push({ p: P.pupil, x: bx + P.EYE[0] - 1 + R(look[0] / ll * 5), y: by + P.EYE[1] + R(look[1] / ll * 3) + ra, tag: 'pupil' });
    var tip = P.rodTip[rf]; m.tip = { x: MA.x + bx + tip[0], y: MA.y + by + tip[1] + ra };
    m.eye = { x: MA.x + bx + P.EYE[0], y: MA.y + by + P.EYE[1] + ra }; m.hit = { x: m.eye.x + 16, y: m.eye.y + 22 };
    return o;
  }
  function lurePos() {   /* the Maw only */
    if (isDeep()) return null;   // the lure on its filament: at rest under the rod tip; in the attack it swings out over the deck, hangs over the light pool, then slams down
    var m = S.maw, t = S.T; if (!m || !m.tip) return null; var rest = { x: m.tip.x, y: m.tip.y + 10 + R(Math.sin(t / 400) * 2) }, A = m.atk;
    if (!A) return rest; var a = t - A.T0, W = KN.maw.wind, over = { x: A.x + 4, y: GY - 74 };
    if (a < W * 0.55) { var u = eo(a / (W * 0.55)); return { x: lerp(rest.x, over.x, u), y: lerp(rest.y, over.y, u) - Math.sin(Math.PI * u) * 34 }; }
    if (a < W) return { x: over.x + R(Math.sin(a / 70) * 2), y: over.y + R(Math.sin(a / 90) * 2) };
    if (a < W + KN.maw.strike) return { x: over.x, y: lerp(over.y, GY - 8, ei((a - W) / KN.maw.strike)) };
    var r = clamp((a - W - KN.maw.strike) / KN.maw.rec, 0, 1); return { x: lerp(over.x, rest.x, eo(r)), y: lerp(GY - 8, rest.y, eo(r)) };
  }
  function drawMawBack(c) {   // behind our ship: the shadow under the sea during the pull-back, tentacles, rod, body, eye; water sheets; foam where it meets the sea
    var F = S.finale; if (!F) return; var t = S.T;
    var su = (t - F.T0 - KN.maw.deckMs) / KN.maw.pullMs; if (su > 0.2 && su < 1.3 && !S.maw) { var sx = lerp(WW + 60, MA.x - 40, eo(clamp((su - 0.2) / 1.1, 0, 1))); c.fillStyle = 'rgba(0,2,8,0.45)'; for (var i = -90; i < 90; i++) { var hh = R(16 * Math.sqrt(Math.max(0, 1 - (i / 90) * (i / 90)))); c.fillRect(R(sx + i), WL + 18 - hh, 1, 2 * hh); } }
    var m = S.maw, ds = mawDraws(); if (!ds.length) return;
    var rising = t - m.T0 < KN.maw.riseMs + 1400, dying = m.deadT && t - m.deadT > 300 && t - m.deadT < 3200, fr = Math.floor(t / 90) % 3, thin = rising ? t - m.T0 > KN.maw.riseMs + 500 : m.deadT && t - m.deadT > 2300;
    c.save(); c.beginPath(); c.rect(0, 0, WW, WL + 1); c.clip();
    ds.forEach(function (d) { var x = R(MA.x + d.x + d.p.x0), y = R(MA.y + d.y + d.p.y0); c.drawImage(d.p.cv, x, y); if ((rising || dying) && (d.tag === 'body' || d.tag === 'tentA' || d.tag === 'tentC' || d.tag === 'neck' || d.tag === 'coil') && d.p.wet) c.drawImage(d.p.wet[thin ? 'thin' : 'full'][fr], x, y); });
    c.restore();
    c.save(); c.beginPath(); c.rect(0, WL + 1, WW, WH - WL); c.clip(); c.globalAlpha = 0.3; ds.forEach(function (d) { if (d.tag === 'body' || d.tag === 'tentC' || d.tag === 'neck') c.drawImage(d.p.cv, R(MA.x + d.x + d.p.x0), R(MA.y + d.y + d.p.y0)); }); c.restore();   // what is under the surface, seen through the water
    var big = rising || dying || (m.atk && t - m.atk.T0 > KN.maw.wind), f2 = Math.floor(t / 110) % 3;   // foam where the body meets the sea: solid mounds
    [[-10, 1], [-178, 0.5], [128, 0.5]].forEach(function (q, k) { var w = R(170 * q[1] * (big ? 1.2 : 0.8)); for (var j = 0; j < w; j += 5) { var rad = R(1.5 + (1 - Math.abs(j / w - 0.5) * 2) * (big ? 3.5 : 2) + ((j + f2 * 3 + k) % 3)); var fx = MA.x + q[0] - w / 2 + j; c.fillStyle = '#7AAAC4'; disc(c, fx, WL + 1, rad); c.fillStyle = '#DCF2FA'; disc(c, fx, WL, Math.max(1, rad - 1)); } });
  }
  function deepDraws(m) {   // THE HORNED DEEP (halved): a far coil, the neck rising out of the sea, the horned head with its jaw frames, the eye that follows the hero
    var P = MAWL, o = [], t = S.T, ra = mawRise() + 30,   /* round 7: 30 px lower so the horned head fits the frame */ b = Math.sin(t / 1100), dead = !!m.deadT, da = dead ? t - m.deadT : -1, ha = t - m.hitT, recoil = ha < 220 ? (1 - ha / 220) * (m.big ? 6 : 3) : 0; if (!P) return o;
    var stag = clamp((t - m.T0 - 200) / 2400, 0, 1); o.push({ p: P.coilMid, x: 70 + R(Math.sin(t / 1500) * 3), y: 6 + R((1 - eo(stag)) * 130) + ra + (dead ? R(ei((da - 200) / 2600) * 150) : 0), tag: 'coil' });
    var hx = P.HP[0] - R(b) + recoil, hy = P.HP[1] + R(b * 2.5) - recoil * 0.5, jaw = (t % 3200) < 400 ? 1 : 0, eye = 0, A = m.atk;
    if (A) { var a = t - A.T0, W = KN.maw.wind; if (a < W) { var u = eo(a / W); hx += u * 14; hy -= u * 12; jaw = u < 0.3 ? 2 : 3; } else if (a < W + stk() + KN.maw.rec) jaw = 2; }
    if (ha < 240 && m.big) { eye = 1; jaw = Math.max(jaw, 2); }
    if (dead) { var dj = clamp(da / 500, 0, 1); hx += dj * 7; hy -= dj * 12; jaw = da < 1600 ? 2 : 1; eye = da > 650 ? 2 : 1; }
    o.push({ p: P.neck, x: 0, y: R(b) + ra, tag: 'neck' });
    o.push({ p: P.jaw[Math.min(jaw, P.jaw.length - 1)], x: hx, y: hy + ra, tag: 'jaw' }); o.push({ p: P.head, x: hx, y: hy + ra, tag: 'head' });
    o.push({ p: P.eye[eye], x: hx + P.eyeAt[0], y: hy + P.eyeAt[1] + ra, tag: 'eye' });
    var look = [HX - (MA.x + hx + P.eyeAt[0]), GY - 40 - (MA.y + hy + P.eyeAt[1])], ll = Math.hypot(look[0], look[1]) || 1;
    if (eye !== 2) o.push({ p: P.pupil, x: hx + P.eyeAt[0] + R(look[0] / ll * 3), y: hy + P.eyeAt[1] + R(look[1] / ll * 1) + ra, tag: 'pupil' });
    m.tip = null; m.eye = { x: MA.x + hx + P.eyeAt[0], y: MA.y + hy + P.eyeAt[1] + ra }; m.hit = { x: m.eye.x + 10, y: m.eye.y + 16 };
    return o;
  }
  function drawDeepFront(c) {   // THE HORNED DEEP's one attack: a red band runs along our deck, its tail rises at the bow, then SWEEPS the deck from bow to stern
    var m = S.maw, A = m && m.atk, P = MAWL; if (!A || !P) return; var a = S.T - A.T0, W = KN.maw.wind;
    if (a < W + stk()) { var pul = (Math.floor(a / 160) & 1); c.fillStyle = pul ? '#FF3C3C' : '#C81E28'; c.fillRect(150, GY - 1, 290, 3); c.fillStyle = pul ? '#FFB0A0' : '#FF6A50'; c.fillRect(150, GY, 290, 1);
      for (var x = 160; x < 440; x += 24) { var ax = x + ((S.T / 6) % 24); c.fillStyle = '#FFE0D0'; pline(c, ax, GY - 4, ax - 4, GY - 1, 1); pline(c, ax, GY - 4, ax - 4, GY - 7, 1); } }   // arrows pointing the way it will sweep
    var cx, cy; if (a < W) { cx = 470; cy = lerp(WL + 40, GY - 6, eo(a / W)); } else if (a < W + stk()) { var u = ei((a - W) / stk()); cx = lerp(470, 90, u); cy = GY - 6; } else { var r = clamp((a - W - stk()) / KN.maw.rec, 0, 1); cx = lerp(90, -60, r); cy = lerp(GY - 6, WL + 40, r); }
    var cp = P.coilNear; c.drawImage(cp.cv, R(cx + cp.x0), R(cy + cp.y0));
    if (a >= W && a < W + stk()) { c.fillStyle = '#FFFFFF'; for (var k = 0; k < 6; k++) c.fillRect(R(cx + 40 + k * 9), GY - 3 - (k & 1) * 3, 6, 1); }
  }
  function drawMawFront(c) {   // in front of our ship and the fight: the lure, its filament, its light, and the pool that marks where it will land
    var m = S.maw; if (!m || !MAWP || (m.deadT && S.T - m.deadT > 1300 && (Math.floor(S.T / 70) & 1)) || (m.deadT && S.T - m.deadT > 1700)) return;
    if (m.king === 'deep') return drawDeepFront(c);
    var L2 = lurePos(); if (!L2) return; var A = m.atk, pl = poolImg();
    if (A && S.T - A.T0 < KN.maw.wind + KN.maw.strike) { var a = S.T - A.T0, gr = clamp(a / 500, 0, 1), pul = (Math.floor(a / 160) & 1) ? 1 : 0.75; c.fillStyle = pul > 0.9 ? '#FF3C3C' : '#C81E28'; disc(c, A.x + 4, GY + 1, R(30 * gr), 0.22); c.fillStyle = pul > 0.9 ? '#FFB0A0' : '#FF6A50'; disc(c, A.x + 4, GY + 1, R(15 * gr), 0.22); }   // round 3: a bright red pool on the deck: where it will land
    c.drawImage(pl, R(L2.x - pl.width / 2), R(L2.y - pl.height / 2));
    c.fillStyle = '#1A2A30'; pline(c, m.tip.x, m.tip.y, L2.x, L2.y - 6, 1); c.fillStyle = '#3A6A70'; pline(c, m.tip.x + 1, m.tip.y, L2.x + 1, L2.y - 6, 1);
    var big = A && S.T - A.T0 < KN.maw.wind && (Math.floor(S.T / 90) & 1) ? 1 : 0, lp = MAWP.lure[big]; c.drawImage(lp.cv, R(L2.x + lp.x0), R(L2.y + lp.y0));
  }
  function drawChest(c) {   // after the Maw: a chest surfaces where it sank, bobs, then flies in an arc down the hatch into the HOLD
    var m = S.maw; if (!m || !m.chest || m.chest.got) { S.chestW = null; return; } var a = S.T - m.chest.T0, x, y, F2y = pileTop() - 6;
    if (a < 900) { x = MA.x - 30; y = WL - 4 - R(eo(a / 500) * 10) + R(Math.sin(a / 160) * 2); }
    else { var u = clamp((a - 900) / KN.maw.chestFly, 0, 1); x = lerp(MA.x - 30, HATCH, eio(u)); y = lerp(WL - 14, u < 0.8 ? GY - 4 : F2y, u < 0.8 ? eio(u / 0.8) : 1) - Math.sin(Math.PI * Math.min(1, u / 0.8)) * 90 + (u >= 0.8 ? lerp(GY - 4, F2y, (u - 0.8) / 0.2) - F2y : 0); }
    x = R(x); y = R(y); S.chestW = { x: x, y: y }; m.chestAt = { x: x, y: y }; c.fillStyle = COL.ink; c.fillRect(x - 10, y - 13, 21, 15); c.fillStyle = '#8A5A34'; c.fillRect(x - 9, y - 12, 19, 13); c.fillStyle = '#B07A44'; c.fillRect(x - 9, y - 12, 19, 4); c.fillStyle = COL.ink; c.fillRect(x - 9, y - 8, 19, 1);
    c.fillStyle = COL.gold; c.fillRect(x - 7, y - 12, 2, 13); c.fillRect(x + 6, y - 12, 2, 13); c.fillStyle = COL.goldL; c.fillRect(x - 1, y - 9, 3, 4);
    if (a < 900 || (Math.floor(a / 80) & 1)) { c.fillStyle = COL.goldL; for (var i = 0; i < 6; i++) { var an = i * 1.047 + a / 300; c.fillRect(R(x + Math.cos(an) * 16), R(y - 6 + Math.sin(an) * 10), 1, 2); } }
  }
  /* a one-line plate (HUD px): x is its RIGHT edge when align = 'right' (so it grows away from the red pool); an arrow up to `to` */
  function tipPlate(c, txt, x, y, align, to) { var sz = 11, w = R(textW(txt, sz)) + 10, h = 15, x0 = align === 'right' ? x - w : R(x - w / 2); x0 = clamp(x0, HS.x0 - 10, HW - w - 2); y = clamp(y, HS.y0 + 30, rowY() - h - 4);
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y - 1, w + 2, h + 2); c.fillStyle = '#3A2E10'; c.fillRect(x0, y, w, h); c.fillStyle = COL.gold; c.fillRect(x0, y, w, 1); c.fillRect(x0, y + h - 1, w, 1); S.late.push([txt, x0 + 5, y + 7, sz, COL.goldL, 'left']);
    if (to) { var ax = R(Math.min(x0 + w - 6, to.x)); c.fillStyle = COL.goldL; pline(c, ax, y - 1, to.x, to.y + 8, 1); c.fillRect(R(to.x) - 2, R(to.y) + 8, 5, 1); } }
  function drawRoomHint(c) {   // round 8: once, after the first UPGRADE bought by the button: the hand points at a room, "or tap the room"
    var q = S.roomHint; if (!q) return; var a = S.T - q.T; if (a < 0) return; if (a > 3500) { S.roomHint = null; return; } var j = nextJob(), rm = j ? j.room : 'galley', p = signXY(rm), hb = R(Math.abs(Math.sin(a / 200)) * 4);
    FRAMES.hand(c, R(p.x - 4), R(p.y + 6 + hb), 2); tipPlate(c, 'or tap the room', R(p.x + 40), R(p.y + 26), 'center', null); }
  function drawSwapLine(c) { var q = S.swapLine; if (!q || S.stronger) return; var a = S.T - q.T; if (a > 2000) { S.swapLine = null; return; } var sp = skillXY(KN.order.indexOf(q.n)); tipPlate(c, q.txt, R(sp.x + sp.B / 2), R(sp.y - 24), 'center', { x: sp.x + sp.B / 2, y: sp.y - 14 }); }
  /* round 8: nothing refuses silently: a word that shakes, at the tap */
  function say(word, at) { S.sayW = { w: word, T: S.T, x: at ? at[0] : HW / 2, y: at ? at[1] : HH / 2 }; snd('ui_tap', 0.25, 0.7); }
  function drawSay(c) { var q = S.sayW; if (!q) return; var a = S.T - q.T; if (a > 900) { S.sayW = null; return; } var dx = a < 280 ? ([-3, 3, -2, 2, -1, 1, 0][Math.floor(a / 40)] || 0) : 0; S.late.push([q.w, clamp(q.x + dx, 30, HW - 30), clamp(q.y - 12 - R(eo(a / 300) * 4), 20, HH - 20), 13, COL.pale]); }
  function drawTip(c) { var q = S.tipPop; if (!q) return; if (S.T - q.T > 3000) { S.tipPop = null; return; } tipPlate(c, q.txt, R(HW / 2), rowY() - 22, 'center', null); }
  function drawMawHud(c) {   // the Sea King's big bar (top middle), the name once, the dodge hint, the coins it took
    var m = S.maw, t = S.T; if (!m) return;
    if (!m.deadT || t - m.deadT < 900) {
      var bx = R((S.goalR || HS.x0 + 140) + 24), bw = R(Math.max(50, HS.x1 - 30 - String(S.coinTotal).length * 12 - 10 - bx)), by = HS.y0 + 4,   /* the bar sits in the top strip between the goal and the counter, above the fight */ left = m.hp / m.max, inn = clamp((t - m.T0 - KN.maw.riseMs + 300) / 400, 0, 1); if (inn <= 0) return;
      var w = R(bw * inn); c.fillStyle = COL.ink; c.fillRect(bx - 2, by - 2, w + 4, 12); c.fillStyle = '#2A0A14'; c.fillRect(bx, by, w, 8); c.fillStyle = t - m.hitT < 90 ? '#FFFFFF' : '#E8402C'; c.fillRect(bx, by, R(w * left), 8); c.fillStyle = '#FF9A8A'; c.fillRect(bx, by, R(w * left), 2);
      c.fillStyle = COL.gold; c.fillRect(bx - 2, by - 2, w + 4, 1); c.fillRect(bx - 2, by + 9, w + 4, 1);
      c.drawImage(FRAMES.ic('boss', 16), bx - 20, by - 5);
      var na = t - m.T0 - KN.maw.riseMs; if (na > -200 && na < 1800 && !(na > 1500 && (Math.floor(na / 60) & 1))) S.late.push([m.king === 'deep' ? 'THE HORNED DEEP' : m.awake ? 'THE LANTERN MAW, AWAKENED' : 'THE LANTERN MAW', bx + bw / 2, by + 20, 15, m.king === 'deep' ? '#FFB070' : '#9AF4EA']);
    }
    var A = m.atk; if (A && t - A.T0 < KN.maw.wind && !A.dodged && m.king === 'deep') { var jp = w2h(HX, GY - 64), jt = (t % 700) / 700; FRAMES.hand(c, R(jp.x - 4), R(jp.y + 20 + (jt < 0.5 ? 5 * (1 - jt * 2) : 5 * (jt - 0.5) * 2)), 2); tipPlate(c, 'JUMP: tap here', R(jp.x - 12), R(jp.y + 44), 'right', null); }
    else if (A && t - A.T0 < KN.maw.wind && !A.dodged) { var pp = w2h(A.x + 4, GY + 2), sp = w2h(HX - 46, GY - 10), tp = (t % 700) / 700, hy = R(sp.y + (tp < 0.5 ? 5 * (1 - tp * 2) : 5 * (tp - 0.5) * 2));   // DODGE on the red pool, the hand + TAP on the safe side of the deck (where he will hop)
      FRAMES.hand(c, R(sp.x - 6), hy, 2); tipPlate(c, 'DODGE: tap here', R(sp.x - 8), R(sp.y + 22), 'right', sp); }   // round 4: the plate sits on the safe side, below the deck, its arrow up to the safe spot, never over the red pool
    if (S.dodgedT && t - S.dodgedT < 3500) { var sq = w2h(HX - 46, GY - 10); tipPlate(c, (isDeep() ? 'JUMPED!' : 'DODGED!') + ' no coins lost', R(sq.x - 8), R(sq.y + 22), 'right', null); }
    if (S.lossPop && t - S.lossPop.T < 1300) { var cp = { x: HS.x1 - 30, y: HS.y0 + 30 }; S.late.push(['-' + S.lossPop.v, cp.x, cp.y + R(eo((t - S.lossPop.T) / 400) * 8), 13, '#FF9A8A']); }
  }
  /* ============================================================ BRIEF 057: WHY SAIL AGAIN. The chest is a roll (a NEW SKILL you may swap in), the ship remembers
     ("YOU ARE STRONGER"), and voyage 2 is another sea (tropical noon, other boarders, THE HORNED DEEP with its own tail sweep). Placeholder economy. */
  var SKD = {   // what each button slot can hold: the four you start with, and the chest's skills (judged TOP cells of the swarm, re-staged here)
    style: { name: 'KEG KICK', word: 'PUNCH', icon: 'fist', cd: 3200 }, weapon: { name: 'KEEL BREAKER', word: 'SLASH', icon: 'sword', cd: 4200 },
    fruit: { name: 'HOURGLASS', word: 'FRUIT', icon: 'fruit', cd: 4800 }, ult: { name: 'FOURTH WALL', word: 'ULT', icon: 'ult', cd: 8500 },
    snuff: { name: 'LANTERN SNUFF', word: 'SNUFF', icon: 'sword', own: 'snuff', cd: 5000, rar: 'legendary' },   // s1-blades TOP 3/3
    skyfire: { name: 'SKYFIRE SALUTE', word: 'SKYFIRE', icon: 'fist', own: 'skyfire', cd: 7000, rar: 'mythical' },   // s2-body-powder TOP 3/3
    moonwell: { name: 'MOONWELL', word: 'MOON', icon: 'sword', own: 'moonwell', cd: 6500, rar: 'mythical' },   // s1-blades TOP 3/3
    smokefan: { name: 'SMOKE FAN', word: 'SMOKE', icon: 'fist', own: 'smokefan', cd: 3800, rar: 'rare' },   // s2-body-powder TOP 3/3
    forge: { name: 'FORGE FLOOR', word: 'FORGE', icon: 'fruit', own: 'forge', cd: 5200, rar: 'legendary' },   // s3-element TOP (cell 3)
    lighthouse: { name: 'LIGHTHOUSE', word: 'LIGHT', icon: 'fruit', own: 'lighthouse', cd: 5400, rar: 'legendary' },   // s3-element TOP (cell 14)
    kraken: { name: 'KRAKEN GRIP', word: 'KRAKEN', icon: 'fist', own: 'kraken', cd: 4600, rar: 'epic' },   // s5-beast TOP (cell 2)
    shade: { name: 'LANTERN SHADE', word: 'SHADE', icon: 'fist', own: 'shade', cd: 4600, rar: 'epic' }   // s4-strange TOP (cell 14)
  };
  var RARODDS = [['rare', 0.30], ['epic', 0.30], ['legendary', 0.28], ['mythical', 0.12]];   // placeholder odds; the first chest is always at least EPIC; never a skill you already hold
  var RARC2 = { rare: ['#3C96FF', '#B8DCFF', '#1A4AA0'], epic: ['#AF5AFF', '#E0C0FF', '#5A2A9A'], legendary: ['#FFB428', '#FFF0A0', '#A86410'], mythical: ['#FF3C6E', '#FFB0C8', '#8A1030'] };
  var RARW = { rare: 'RARE', epic: 'EPIC', legendary: 'LEGENDARY', mythical: 'MYTHICAL' };
  function slotSk(n) { return (S.slots && S.slots[n]) || n; }
  function skCd(n) { return SKD[slotSk(n)].cd; }
  var OWNIC = {};
  function ownIcon(id) {   // 16 x 16 pictures for the chest's skills (drawn here: the icon set has no lantern or firework)
    if (OWNIC[id]) return OWNIC[id]; var c = mk(16, 16), g = c.getContext('2d'), k = COL.ink;
    if (MOVES[id]) ownIcon2(id, g);
    else if (id === 'snuff') { g.fillStyle = k; g.fillRect(5, 3, 7, 10); g.fillRect(7, 1, 3, 2); g.fillStyle = '#4A4654'; g.fillRect(6, 4, 5, 8); g.fillStyle = '#FFD23C'; g.fillRect(7, 6, 3, 4); g.fillStyle = '#FFFFFF'; g.fillRect(8, 7, 1, 2); g.fillStyle = '#FFFFFF'; pline(g, 1, 14, 14, 1, 1); g.fillStyle = '#C8F4FF'; pline(g, 2, 14, 15, 1, 1); }
    else { g.fillStyle = '#FF3C6E'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; pline(g, 8 + Math.cos(a) * 2, 7 + Math.sin(a) * 2, 8 + Math.cos(a) * 7, 7 + Math.sin(a) * 6, 1); } g.fillStyle = '#FFD23C'; for (i = 0; i < 8; i++) { var b = i * Math.PI / 4 + 0.39; g.fillRect(R(8 + Math.cos(b) * 5), R(7 + Math.sin(b) * 4), 1, 1); } g.fillStyle = '#FFFFFF'; g.fillRect(7, 6, 3, 3); g.fillStyle = k; g.fillRect(7, 12, 2, 4); }
    return (OWNIC[id] = c);
  }
  function skButton(c, x, y, n, st, blink) {   // a row button for whatever skill the slot holds
    var sk = SKD[slotSk(n)]; if (st === 'tap') FRAMES.slot(c, x, y, 'tile', sk.icon, NB, 'tap', 0, '', blink); else FRAMES.button(c, x, y, 'tile', sk.icon, NB, st);
    if (sk.own) { var G0 = FRAMES.geo(NB), lift = st === 'tap' && blink ? 1 : 0, pr = st === 'pressed' ? 1 : 0; c.fillStyle = '#131C40'; c.fillRect(x + G0.pad, y + G0.pad - lift + pr, G0.N, G0.N); c.drawImage(ownIcon(sk.own), x + G0.pad, y + G0.pad - lift + pr); }
  }
  /* LANTERN SNUFF (legendary, s1-blades): the cut happens in the dark: the deck goes black in three steps (the lanterns going out), ONE white hair line
     crosses the whole screen through the foe, the lights come back and he is already behind the foe; the foe splits and flies. */
  function skSnuff(f) {
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - 420) : S.G, D1 = b + 120, D2 = b + 240, D3 = b + 360, CUT = b + 480, LIT = CUT + 260, END = LIT + 420;
    [D1, D2, D3].forEach(function (g, k) { ev(g, function () { S.tints.push({ T0: S.T, dur: LIT - g + 80, col: '#05030A', a: 0.45 + k * 0.2 }); snd('hit', 0.25, 0.5 + k * 0.1); }); });
    S.fx.push({ type: 'line', g0: CUT - 30, x0: T.x - 260, y0: T.y + 20, x1: T.x + 260, y1: T.y - 20, w: 3, life: 520, col: '#FFFFFF', deep: '#C8F4FF' });   // THE SHAPE: one line across the whole screen
    S.fx.push({ type: 'line', g0: CUT - 20, x0: T.x - 220, y0: T.y + 22, x1: T.x + 220, y1: T.y - 14, w: 1, life: 420, col: '#C8F4FF', deep: '#FFFFFF' });
    strike(T, CUT + 160, { dmg: 1200, size: 4, ncol: '#FFFFFF', nshade: '#9AE8FF', kb: 0, stop: 160, noScale: 1, shake: 7, dir: 'x', star: 0, sparks: 10, sparkCols: ['#FFFFFF', '#C8F4FF'], col: '#FFFFFF', launch: [520, -380], num: [0, -20], numLife: 900 });
    var BX = T.f ? T.x + 30 : HX + 10;
    S.act = { name: 'snuff', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g < CUT) return { anim: 'crouch', tick: 3, x: HX - 2 };
      if (g < LIT) return { anim: 'attack', tick: 7, x: BX, flip: !!T.f };   // he is already past the foe when the light comes back
      if (g < LIT + 200) return { anim: 'attack', tick: 9, x: BX, flip: !!T.f };
      return homeWalk(g, BX, LIT + 200, END); } };
  }
  /* SKYFIRE SALUTE (mythical, s2-body-powder): the foe becomes the firework: an uppercut launches him straight up on a trail of sparks; high above the deck he
     bursts into ONE huge firework (a ring of pink and gold streaks), the sky flashes pink. */
  function skSkyfire(f) {
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - 300) : S.G, UP = b + 220, BURST = UP + 520, END = UP + 700, bx = T.x, by = T.f ? GY - 100 : T.y - 40;
    if (T.f) { hit(T.f, UP, { kb: 0, stop: 70, noScale: 1, star: 10, sparks: 8, col: MYTHL, sparkCols: [MYTH, COL.gold, COL.pale], shake: 3 });
      T.f.lift = function (g) { if (g < UP) return 0; if (g < BURST) return -70 * eo((g - UP) / (BURST - UP)); return -70; }; }
    S.fx.push({ type: 'rocket', g0: UP, x: bx, y0: T.f ? GY - 30 : GY - 40, y1: by, x0: T.f ? bx : HX + 20, dur: BURST - UP, life: BURST - UP });
    S.fx.push({ type: 'firework', g0: BURST, x: bx, y: by, r: 100, seed: BURST, life: 900 });   // THE SHAPE: a firework 140 px across
    tintAt(BURST, MYTH, 0.28, 420); ev(BURST, function () { snd('thunder', 0.5, 1.4); snd('reveal_mythic', 0.4, 1.2); });
    if (T.f) T.f.hideAfter = BURST;   // he IS the firework
    strike(T, BURST, { dmg: 1800, size: 4, ncol: COL.pale, nshade: MYTH, kb: 0, stop: 150, noScale: 1, shake: 8, dir: 'xy', star: 0, sparks: 0, col: MYTHL, launch: [200, -100], noNum: 1 });
    ev(BURST, function () { S.nums.push({ g0: S.G, hx: bx, hy: by + 60, x: bx - 30, y: GY + 30, v: '1800', s: 4, big: 1, col: COL.pale, shade: MYTH, life: 900, low: 1 }); });   // the number sits UNDER the firework
    S.act = { name: 'skyfire', end: END, hero: function (g) {
      if (g < b) return idle(g);
      if (g < UP - 60) return { anim: 'crouch', tick: 3, x: HX, sx: 1.06, sy: 0.94 };
      if (g < UP + 200) return { anim: 'flurry_c', tick: g < UP ? 0 : 1, x: HX + 6, smear: g < UP + 30 ? 1 : 0 };
      return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX + 6 }; } };
  }

  /* ---------------- THE CHEST IS A ROLL (Sky Tear reveal, lifted from swarm/m6-rewards: the prize climbs, the sky tears open, a beam brings it down to the hero) */
  var CHX = HX + 48;
  function chestPos(m) {   // world position of the chest: surfaces, bobs, flies onto OUR DECK in front of the hero, lands
    var a = S.T - m.chest.T0; if (a < 900) return { x: MA.x - 30, y: WL - 4 - R(eo(a / 500) * 10) + R(Math.sin(a / 160) * 2), st: 'sea' };
    var u = clamp((a - 900) / KN.maw.chestFly, 0, 1); if (u < 1) return { x: R(lerp(MA.x - 30, CHX, eio(u))), y: R(lerp(WL - 14, GY, eio(u)) - Math.sin(Math.PI * u) * 80), st: 'fly' };
    return { x: CHX, y: GY, st: 'deck' };
  }
  function rollPick() {
    var rr = rng(77 + (S.rollN || 0) * 31), held = {}, k; KN.order.forEach(function (n) { held[slotSk(n)] = 1; });
    var odds = RARODDS.filter(function (o) { return S.rollN > 1 || o[0] !== 'rare'; }), tot = odds.reduce(function (a, o) { return a + o[1]; }, 0), r = rr() * tot, acc = 0, rar = odds[odds.length - 1][0];
    for (k = 0; k < odds.length; k++) { acc += odds[k][1]; if (r <= acc) { rar = odds[k][0]; break; } }
    var seen = S.offered || {}, all = Object.keys(SKD).filter(function (id) { return SKD[id].rar && !held[id] && !seen[id]; }); if (!all.length) all = Object.keys(SKD).filter(function (id) { return SKD[id].rar && !held[id]; }); var list = all.filter(function (id) { return SKD[id].rar === rar; });
    if (!list.length) list = all; var pick = list[Math.floor(rr() * list.length)] || 'snuff'; S.offered = S.offered || {}; S.offered[pick] = 1; return pick; }   // never one you hold, and never the same offer twice
  function openChest(byTap) {
    var m = S.maw; if (!m || !m.chest || m.chest.opened) return false;
    if (chestPos(m).st !== 'deck') { if (byTap) { m.chest.want = true; m.chest.wobT = S.T; say('NOTED!', S.lastDown); note('chest', 'noted'); return true; } return false; }   // round 8: a tap in flight is remembered; it opens the moment it lands
    m.chest.opened = S.T; S.chestW = null; S.rollN = (S.rollN || 0) + 1; var sk = rollPick(); S.roll = { T0: S.T, sk: sk, rar: SKD[sk].rar };
    S.coinTotal += KN.maw.chestCoins; S.bump = S.T; snd('pop', 0.6, 0.8); note('chest', 'open:' + (byTap ? 'tap' : 'auto') + ':' + sk);
    S.bfx.push({ type: 'parts', g0: S.T, x: CHX, y: GY - 10, n: 26, seed: 9, spd: [90, 240], ang: [-3.0, -0.1], grav: 500, life: 900, cols: [COL.gold, COL.goldL, COL.pale], size: 2 });
    var steps = { rare: 1, epic: 2, legendary: 3, mythical: 4 }[S.roll.rar] || 3; S.roll.steps = steps; S.roll.TEAR = 700 + steps * 260 + 300; S.roll.CHOICE = S.roll.TEAR + 2300;
    for (var k = 0; k < steps; k++) (function (k) { tev(S.T + 700 + k * 260, function () { snd('ding', 0.35, 0.9 + k * 0.12); }); })(k);
    tev(S.T + S.roll.TEAR, function () { snd(S.roll.rar === 'mythical' ? 'reveal_mythic' : 'reveal_legend', 0.6); shake(4, 300, 'x'); flash(RARC2[S.roll.rar][1], 80, 0.2); note('roll', S.roll.rar + ':' + S.roll.sk); });
    tev(S.T + S.roll.CHOICE, function () { S.choice = { sk: S.roll.sk, T0: S.T }; note('choice', 'open'); });
    S.finale.lightT = S.finale.lightT || S.T; return true;
  }
  function rollStepCol(a) { var r = S.roll, order = ['rare', 'epic', 'legendary', 'mythical'], k = clamp(Math.floor((a - 700) / 260), 0, r.steps - 1); return RARC2[order[k]]; }
  function drawRollWorld(c) {   // world: the chest on the deck, the orb climbing, the tear in the sky, the beam, the skill coming down to the hero
    var m = S.maw;
    if (m && m.chest && !m.chest.opened) { var cp = chestPos(m), x = cp.x, y = cp.y; S.chestW = { x: x, y: y }; m.chestAt = { x: x, y: y };
      if (m.chest.wobT && S.T - m.chest.wobT < 400) x += [-2, 2, -1, 1, -1, 1, 0, 0, 0, 0][Math.floor((S.T - m.chest.wobT) / 40)] || 0;   // it wobbles: it heard you
      if (cp.st === 'deck') { var la = S.T - m.chest.T0 - 900 - KN.maw.chestFly; if (la < 200) y -= R(Math.sin(Math.PI * la / 200) * 6); shadow(c, x, GY, 12); }
      c.fillStyle = COL.ink; c.fillRect(x - 13, y - 17, 27, 19); c.fillStyle = '#8A5A34'; c.fillRect(x - 12, y - 16, 25, 17); c.fillStyle = '#B07A44'; c.fillRect(x - 12, y - 16, 25, 5); c.fillStyle = COL.ink; c.fillRect(x - 12, y - 11, 25, 1);
      c.fillStyle = COL.gold; c.fillRect(x - 9, y - 16, 3, 17); c.fillRect(x + 7, y - 16, 3, 17); c.fillStyle = COL.goldL; c.fillRect(x - 1, y - 12, 3, 5);
      c.fillStyle = COL.goldL; for (var i = 0; i < 6; i++) { var an = i * 1.047 + S.T / 300; c.fillRect(R(x + Math.cos(an) * 20), R(y - 8 + Math.sin(an) * 12), 1, 2); }
      return; }
    var r = S.roll; if (!r) return; var a = S.T - r.T0, top = { x: 420, y: 34 };
    if (a < r.TEAR) { var q = eo(clamp(a / 700, 0, 1)), ox = R(lerp(CHX, top.x, q)), oy = R(lerp(GY - 14, top.y + 10, q) - Math.sin(Math.PI * q) * 10), col = a < 700 ? ['#C3CBD8', '#FFFFFF', '#7A8496'] : rollStepCol(a), tr = a > r.TEAR - 300 ? ((Math.floor(a / 30) & 1) ? 1 : -1) : 0, rad = a < 700 ? 7 : 9 + 3 * Math.min(4, Math.floor((a - 700) / 260));
      c.fillStyle = col[2]; disc(c, ox + tr, oy, rad + 2); c.fillStyle = col[0]; disc(c, ox + tr, oy, rad); c.fillStyle = col[1]; disc(c, ox + tr - 1, oy - 1, Math.max(1, rad - 3)); return; }
    var RC = RARC2[r.rar], ta = a - r.TEAR, open = eo(clamp(ta / 220, 0, 1)), close = r.choiceShut ? 1 - eo(clamp((S.T - r.choiceShut) / 300, 0, 1)) : 1, hw = 160, hh = R(36 * open * close);   /* round 7: the tear is as big as the number */
    if (hh > 0) { var jr = rng(5); c.fillStyle = RC[2]; for (var xx = -hw; xx <= hw; xx += 2) { var e = 1 - Math.pow(Math.abs(xx) / hw, 2), j = R((jr() - 0.5) * 6), h2 = R(hh * e) + 1; c.fillRect(top.x + xx, top.y - h2 + j, 2, 2 * h2); }   // the tear: a jagged rift in the sky, the rarity's colour inside
      c.fillStyle = RC[0]; for (xx = -hw + 6; xx <= hw - 6; xx += 2) { var e2 = 1 - Math.pow(Math.abs(xx) / hw, 2), h3 = R(hh * e2 * 0.6); if (h3 > 0) c.fillRect(top.x + xx, top.y - h3, 2, 2 * h3); }
      c.fillStyle = RC[1]; c.fillRect(top.x - R(hw * 0.6 * open), top.y, R(hw * 1.2 * open), 1); }
    var BEAM = 300, DOWN = 1300; if (ta > BEAM && close > 0) { var bw = R(24 * Math.min(1, (ta - BEAM) / 120) * close); c.globalAlpha = 0.55; c.fillStyle = RC[0]; c.fillRect(HX - bw, top.y, 2 * bw, GY - top.y); c.globalAlpha = 1; c.fillStyle = RC[1]; c.fillRect(HX - 1, top.y, 2, GY - top.y); }
    if (ta > BEAM && ta < DOWN + 200) { var du = eo(clamp((ta - BEAM) / (DOWN - BEAM), 0, 1)), iy = R(lerp(top.y + 8, GY - 40, du)); S.rollIcon = { x: HX, y: iy }; } else S.rollIcon = null;
  }
  function drawRollHud(c) {   // HUD: the chest's TAP + OPEN; the skill's icon in the beam, its NAME and rarity word, then the choice plate
    var m = S.maw; if (m && m.chest && m.chest.landT && !m.chest.opened) { var p0 = w2h(CHX, GY - 10), t = S.T, tp = (t % 900) / 900, hy = R(p0.y + 2 + (tp < 0.5 ? 5 * (1 - tp * 2) : 5 * (tp - 0.5) * 2)); FRAMES.hand(c, R(p0.x + 8), hy - 8, 2); FRAMES.pxText(c, 'TAP', R(p0.x + 26), R(p0.y - 14), '#FFF0A0', 2); S.late.push(['OPEN', R(p0.x + 38), R(p0.y + 6), 15, COL.goldL]); S.late.push(['?', p0.x, p0.y - 2, (Math.floor(t / 300) & 1) ? 19 : 17, (Math.floor(t / 300) & 1) ? '#FFFFFF' : COL.goldL]); }
    var r = S.roll; if (!r) return; var a = S.T - r.T0, ta = a - r.TEAR, RC = RARC2[r.rar];
    if (S.rollIcon) { var p = w2h(S.rollIcon.x, S.rollIcon.y), sz = 24; c.fillStyle = COL.ink; c.fillRect(R(p.x - sz / 2) - 2, R(p.y - sz / 2) - 2, sz + 4, sz + 4); c.fillStyle = RC[0]; c.fillRect(R(p.x - sz / 2) - 1, R(p.y - sz / 2) - 1, sz + 2, sz + 2); c.fillStyle = '#131C40'; c.fillRect(R(p.x - sz / 2), R(p.y - sz / 2), sz, sz); var ic = SKD[r.sk].own ? ownIcon(SKD[r.sk].own) : FRAMES.ic(SKD[r.sk].icon, 16); c.drawImage(ic, 0, 0, 16, 16, R(p.x - sz / 2) + 4, R(p.y - sz / 2) + 4, 16, 16); }
    if (ta > 1300 && !S.choice) { var y0 = R(HH * 0.36); S.late.push([RARW[r.rar], HW / 2, y0, ta < 1400 ? 19 : 17, RC[1]]); S.late.push(['NEW SKILL: ' + SKD[r.sk].name, HW / 2, y0 + 18, 15, COL.pale]); }
    var ch = S.choice; if (!ch) return; var ca = S.T - ch.T0, left = Math.max(0, Math.ceil((KN.choiceAuto - ca) / 1000));
    var pw = Math.min(HW - 20, 230), ph = 86, px0 = R(HW / 2 - pw / 2), py0 = R(Math.max(HS.y0 + 2, rowY() - ph - 14));
    c.fillStyle = COL.ink; c.fillRect(px0 - 2, py0 - 2, pw + 4, ph + 4); c.fillStyle = '#1A1430'; c.fillRect(px0, py0, pw, ph); c.fillStyle = RC[0]; c.fillRect(px0, py0, pw, 2); c.fillRect(px0, py0 + ph - 2, pw, 2);
    var bx = px0 + 10, by = py0 + 10, B2 = 34; c.fillStyle = (Math.floor(S.T / 260) & 1) ? RC[1] : RC[0]; c.fillRect(bx - 2, by - 2, B2 + 4, B2 + 4); c.fillStyle = '#131C40'; c.fillRect(bx, by, B2, B2);
    var ic2 = SKD[ch.sk].own ? ownIcon(SKD[ch.sk].own) : FRAMES.ic(SKD[ch.sk].icon, 16); c.drawImage(ic2, 0, 0, 16, 16, bx + 1, by + 1, 32, 32);
    S.late.push([SKD[ch.sk].name, bx + B2 + 8, by + 7, 13, RC[1], 'left']); S.late.push([RARW[r.rar], bx + B2 + 8, by + 22, 11, RC[0], 'left']);
    var sel = ch.sel, deaf = ca < KN.choiceDeaf;
    S.late.push([sel ? 'REPLACE ' + SKD[slotSk(sel)].word + ' WITH ' + SKD[ch.sk].word + '?' : 'TAP A BUTTON TO REPLACE IT', px0 + pw / 2, py0 + ph - 30, 11, sel ? COL.goldL : COL.pale]);
    var bw2 = R((pw - 30) / 2), bh = 18, kx = px0 + 10, ky = py0 + ph - 22; S.keepR = { x0: kx, y0: ky, w: bw2, h: bh };   // KEEP MINE and CONFIRM: equally big, side by side
    c.fillStyle = COL.ink; c.fillRect(kx - 1, ky - 1, bw2 + 2, bh + 2); c.fillStyle = '#3A2E10'; c.fillRect(kx, ky, bw2, bh); c.fillStyle = COL.gold; c.fillRect(kx, ky, bw2, 1); c.fillRect(kx, ky + bh - 1, bw2, 1); S.late.push(['KEEP MINE', kx + bw2 / 2, ky + 9, 11, deaf ? '#8A8070' : COL.goldL]);
    var cx2 = kx + bw2 + 10; S.confR = { x0: cx2, y0: ky, w: bw2, h: bh }; c.fillStyle = COL.ink; c.fillRect(cx2 - 1, ky - 1, bw2 + 2, bh + 2); c.fillStyle = sel ? ((Math.floor(S.T / 300) & 1) ? '#FFC440' : COL.gold) : '#2A2436'; c.fillRect(cx2, ky, bw2, bh); S.late.push(['CONFIRM', cx2 + bw2 / 2, ky + 9, 11, sel ? '#FFFFFF' : '#6A6478']);
    S.late.push([left + 's', px0 + pw - 14, py0 + 10, 10, '#B8BCC8']);
    if (ch.shakeT && S.T - ch.shakeT < 300) { var dx = [-3, 3, -2, 2, -1, 1, 0][Math.floor((S.T - ch.shakeT) / 40)] || 0; c.fillStyle = COL.gold; c.fillRect(px0 + dx, py0 - 3, pw, 1); }
    if (sel) { var ps2 = skillXY(KN.order.indexOf(sel)), lift = 4 + R(Math.sin(S.T / 150) * 2); c.fillStyle = COL.goldL; c.fillRect(ps2.x - 4, ps2.y - 4 - lift, ps2.B + 8, 3); pline(c, ps2.x + ps2.B / 2, ps2.y - 6 - lift, ps2.x + ps2.B / 2, py0 + ph + 1, 1); }
    KN.order.forEach(function (n, i) { var p2 = skillXY(i); c.fillStyle = (Math.floor(S.T / 200) & 1) ? RC[1] : RC[0]; c.fillRect(p2.x - 3, p2.y - 3, p2.B + 6, 2); c.fillRect(p2.x - 3, p2.y + p2.B + 1, p2.B + 6, 2); c.fillRect(p2.x - 3, p2.y - 3, 2, p2.B + 6); c.fillRect(p2.x + p2.B + 1, p2.y - 3, 2, p2.B + 6); });
    c.fillStyle = COL.goldL; for (var k = 0; k < 4; k++) { var p3 = skillXY(k); pline(c, p3.x + p3.B / 2, py0 + ph + 2, p3.x + p3.B / 2, p3.y - 5, 1); }
  }
  function choose(n) {   // n = a slot (replace it) or null (KEEP MINE)
    var ch = S.choice; if (!ch) return false; var r = S.roll; S.choice = null; r.choiceShut = S.T; S.keepR = null;
    if (n) { var old = slotSk(n); S.slots[n] = ch.sk; S.cdEnd[n] = S.G; S.used[n] = 0; S.firstReady[n] = 0; S.swapped = { slot: n, sk: ch.sk, old: old }; S.swapLine = { T: S.T, n: n, txt: SKD[old].word + ' -> ' + SKD[ch.sk].word }; note('swap', n + ':' + old + '>' + ch.sk); snd('stash', 0.6); }
    else { S.swapped = null; note('swap', 'keep'); snd('ui_tap', 0.4); }
    tev(S.T + 500, function () { S.roll = null; S.stronger = { T0: S.T }; note('stronger', 'open'); snd('fanfare', 0.35); });
    return true;
  }
  /* "YOU ARE STRONGER" (3 s or a tap): what carries over, with small pictures */
  function drawStronger(c) {   // round 7: a scroll over the LOWER half (the ship stays visible above), one line at a time with its picture, it waits for SAIL ON (untouched: 8 s)
    var q = S.stronger; if (!q) return; var a = S.T - q.T0, pw = Math.min(HW - 16, 270), rows = [], lv = S.job.lv;
    rows.push(['ship', 'ROOMS: GUNS' + (ROMAN[lv.guns || 0] || '') + (lv.guns ? '' : ' -') + '  GALLEY' + (ROMAN[lv.galley || 0] || '') + (lv.galley ? '' : ' -') + '  BUNKS' + (ROMAN[lv.bunks || 0] || '') + (lv.bunks ? '' : ' -')]);
    var nb = S.brig.length, bv = S.brig.reduce(function (s0, b) { return s0 + (b.big ? KN.bossBounty : KN.bounty); }, 0); rows.push(['bounty', nb + ' CAPTAINS IN THE BRIG: +' + bv + ' coins each voyage']);
    rows.push([S.swapped ? 'new' : 'fruit', S.swapped ? 'NEW SKILL: ' + SKD[S.swapped.sk].name : 'YOUR FOUR SKILLS STAY']);
    rows.push(['boss', 'SEA KINGS BEATEN ' + S.kings]);
    var ph = 22 + rows.length * 15 + 6, px0 = R(HW / 2 - pw / 2), py0 = R(Math.max(HH * 0.36, HH - ph - 4)), slide = a < 300 ? R((1 - eo(a / 300)) * 40) : 0; py0 += slide;
    c.fillStyle = COL.ink; c.fillRect(px0 - 2, py0 - 2, pw + 4, ph + 4); c.fillStyle = '#3A2414'; c.fillRect(px0, py0, pw, ph); c.fillStyle = '#C8A070'; c.fillRect(px0, py0, pw, 2); c.fillRect(px0, py0 + ph - 2, pw, 2);   // a scroll: rolled ends on both sides
    c.fillStyle = '#8A5A34'; c.fillRect(px0 - 6, py0 - 3, 5, ph + 6); c.fillRect(px0 + pw + 1, py0 - 3, 5, ph + 6); c.fillStyle = '#C8A070'; c.fillRect(px0 - 5, py0 - 3, 1, ph + 6); c.fillRect(px0 + pw + 4, py0 - 3, 1, ph + 6);
    S.late.push(['YOU ARE STRONGER', px0 + 8, py0 + 10, 13, COL.goldL, 'left']);
    rows.forEach(function (rw, i) { var y = py0 + 20 + i * 15, ra = a - 400 - i * 650; if (ra < 0) return; var pop = ra < 160 ? R((1 - ra / 160) * 4) : 0; var ic = rw[0] === 'new' ? ownOrIc(S.swapped.sk) : FRAMES.ic(rw[0], 16); c.drawImage(ic, 0, 0, ic.width, ic.height, px0 + 8 - pop, y - pop, 13 + 2 * pop, 13 + 2 * pop); S.late.push([rw[1], px0 + 26, y + 6, 10, COL.pale, 'left']);
      if (rw[0] === 'boss') { c.fillStyle = COL.goldL; for (var k = 0; k < S.kings; k++) c.fillRect(px0 + pw - 14 - k * 4, y + 1, 2, 10); } });
    var sw = R(textW('SAIL ON', 13)) + 18, sx = px0 + pw - sw - 6, sy = py0 + 3; S.sailR = { x0: sx, y0: sy - slide, w: sw, h: 16 + slide };   /* the button answers where it lands, even while it slides in */
    c.fillStyle = COL.ink; c.fillRect(sx - 1, sy - 1, sw + 2, 18); c.fillStyle = (Math.floor(S.T / 300) & 1) ? '#FFC440' : COL.gold; c.fillRect(sx, sy, sw, 16); S.late.push(['SAIL ON', sx + sw / 2, sy + 8, 13, '#FFFFFF']);
    S.late.push([Math.max(0, Math.ceil((KN.strongerMs - a) / 1000)) + 's', sx - 10, sy + 8, 10, '#C8B088']);
  }
  function ownOrIc(sk) { return SKD[sk].own ? ownIcon(SKD[sk].own) : FRAMES.ic(SKD[sk].icon, 16); }
  function closeStronger() { if (!S.stronger) return false; S.stronger = null; startVoyage(); return true; }
  function startVoyage() {   // the next voyage: another sea; the captains in the brig pay their bounty again
    var F = S.finale; note('voyage', S.voyage + 1); S.voyage++; S.sea = (S.sea % 3) + 1; S.seaPlate = { T0: S.T + 300, n: S.sea }; note('sea', S.sea); S.maw = null; S.finale = null; S.voyDone = 0; S.cam.from = camNow(); S.cam.T0 = S.T; S.cam.dur = 600; S.shipN = 0; S.wreck = null;
    S.goalT = S.T; if (S.swapLine) S.swapLine.T = S.T + 2200; S.brig.forEach(function (b, k) { tev(S.T + 600 + k * 350, function () { brigBounty(b); }); });
    newShip(false);
  }
  /* the stern remembers: a small plate with one tally mark per Sea King beaten */
  function drawTally(c) { if (!S.kings) return; var x = 40, y = 150; c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1, 10 + S.kings * 4, 12); c.fillStyle = '#3A2414'; c.fillRect(x, y, 8 + S.kings * 4, 10); c.fillStyle = COL.gold; c.fillRect(x, y, 8 + S.kings * 4, 1); c.fillStyle = '#E8E0D0'; c.fillRect(x + 2, y + 3, 3, 3); c.fillRect(x + 2, y + 6, 1, 1); c.fillRect(x + 4, y + 6, 1, 1); c.fillStyle = COL.goldL; for (var k = 0; k < S.kings; k++) c.fillRect(x + 7 + k * 4, y + 2, 2, 7); }
  /* SEA 2's boarders: two TOP enemies of swarm/m1-enemies (Powder Monkey 3/3, Boiler Golem 3/3), their recipes lifted and added to the builder at run time */
  function installM1() { var R2 = window.RIG; if (!R2 || !R2.FOE || R2.FOE.m1_powder) return; var TAR = '#2E2A36', RUST = '#B0522C';
    [{ id: 'm1_powder', fam: 'tar', name: 'Powder Monkey', build: 'chunkK', skin: 'skin4', hair: ['mop', 'hbrown'], top: { k: 'vest', c: RUST }, bottom: { c: 'tan', len: .5 }, barefoot: 1, weapon: { k: 'stamp', s: 'w_ball', m: 'iron' }, st: 'carry', stance: { lean: 6 }, face: { e: 'wide', m: 'grin' }, prop: {} },
     { id: 'm1_furnace', fam: 'tick', name: 'Boiler Golem', build: 'chunkB', scale: 1.2, skin: 'iron', headM: 'iron', head: 'square', hair: ['bald'], top: { k: 'plate', c: 'iron', trim: 'brass', pads: 2, padc: 'brass' }, bottom: { c: 'iron', len: 1, shoe: 'iron' }, st: 'fist', face: { e: 'glow', m: 'grit' }, glowM: 'f_molten', noear: 1, abs: 0, prop: {}, stance: {} }
    ].forEach(function (f) { if (!R2.FOE[f.id]) { R2.FOES.push(f); R2.FOE[f.id] = f; } }); }
  /* ---------------- round 7: where you are. A sea-change plate for 2 s at every new sea; the goal plate answers a tap with a tiny chart of the seas so far. */
  var SEANAME = ['', 'GOLDEN SEA', 'NOON SEA', 'STORM SEA'], SEAKING = ['', 'THE LANTERN MAW', 'THE HORNED DEEP', 'THE MAW, AWAKENED'];
  function drawSeaPlate(c) { var q = S.seaPlate; if (!q) return; var a = S.T - q.T0; if (a < 0) return; if (a > 2000) { S.seaPlate = null; return; }
    var sl = a < 200 ? R((1 - eo(a / 200)) * 30) : a > 1800 ? R(ei((a - 1800) / 200) * 30) : 0, w = 150, h = 44, x0 = R(HW / 2 - w / 2), y0 = R(HH * 0.3) - sl;
    c.fillStyle = COL.ink; c.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); c.fillStyle = q.n === 3 ? '#101828' : q.n === 2 ? '#0E5A78' : '#3A1C30'; c.fillRect(x0, y0, w, h); c.fillStyle = COL.gold; c.fillRect(x0, y0, w, 2); c.fillRect(x0, y0 + h - 2, w, 2);
    S.late.push(['SEA ' + q.n, HW / 2, y0 + 16, 21, COL.goldL]); S.late.push([SEANAME[q.n] || '', HW / 2, y0 + 33, 11, COL.pale]); }
  function drawChart(c) {   // the seas so far: a dotted course, each sea a dot with its number; done = gold, here = the ship, ahead = grey "?"
    var q = S.chartT; if (q === undefined || S.T - q > 3500) return; var g = S.goalRect || [HS.x0, HS.y0, HS.x0 + 140, HS.y0 + 20], n = Math.max(3, S.sea + 1), w = 30 + n * 34, h = 40, x0 = g[0], y0 = g[3] + 4;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); c.fillStyle = '#1E2A40'; c.fillRect(x0, y0, w, h); c.fillStyle = COL.gold; c.fillRect(x0, y0, w, 1); c.fillRect(x0, y0 + h - 1, w, 1);
    var done = S.voyage - 1;   // seas behind us (by voyage count)
    for (var i = 0; i < n; i++) { var cx = x0 + 20 + i * 34, cy = y0 + 16, sea = (i % 3) + 1, past = i < done, here = i === done;
      if (i < n - 1) { c.fillStyle = past ? COL.gold : '#5A6478'; for (var d = 8; d < 30; d += 4) c.fillRect(cx + d, cy, 2, 1); }
      c.fillStyle = COL.ink; disc(c, cx, cy, 7); c.fillStyle = past ? COL.gold : here ? '#5FD4FF' : '#5A6478'; disc(c, cx, cy, 6);
      S.late.push([past ? String(sea) : here ? String(sea) : '?', cx, cy, 11, here ? COL.ink : COL.ink]);
      if (here) { c.fillStyle = COL.goldL; c.fillRect(cx - 3, cy - 12 - (Math.floor(S.T / 300) & 1), 7, 3); }
      S.late.push([past ? 'DONE' : here ? 'HERE' : '', cx, cy + 15, 9, past ? COL.goldL : '#C8F4FF']); } }
  /* ---------------- round 7: eight chest skills (TOP cells of the swarm lanes, re-staged here with ONE big shape each) */
  function genMove(f, d) {   // a chest skill: a short wind-up, then ONE shape at the target, a tint, one big number
    var T = tgtOf(f), b = T.f ? Math.max(S.G, f.arrive() - d.lead) : S.G, IMP = b + d.imp, END = IMP + 520;
    if (d.pre) d.pre(T, b, IMP);
    d.shape(T, IMP, b); tintAt(IMP, d.tint, d.ta || 0.28, 420); ev(IMP, function () { snd(d.snd || 'thunder', 0.5, d.rate || 1.2); });
    if (d.lift && T.f) T.f.lift = d.lift(IMP);
    strike(T, IMP + (d.late || 0), { dmg: d.dmg, size: 4, ncol: COL.pale, nshade: d.tint, kb: 0, stop: 140, noScale: 1, shake: 7, dir: 'xy', star: 0, sparks: 10, sparkCols: [d.tint, COL.pale], col: d.tint, launch: d.launch || [420, -420], num: [0, -24], numLife: 900 });
    S.act = { name: d.id, end: END, hero: function (g) { if (g < b) return idle(g); if (g < IMP) return { anim: d.pose || 'palm', tick: Math.min(3, 1 + Math.floor((g - b) / 120)), x: HX - 2, trail: d.tint, sx: 1.04, sy: 0.96 }; if (g < IMP + 260) return { anim: d.pose || 'palm', tick: 5, x: HX + 2, trail: d.tint }; return idle(g); } };
  }
  var MOVES = {
    moonwell: { id: 'moonwell', lead: 360, imp: 420, tint: '#9AD0FF', dmg: 1500, snd: 'ice', pose: 'attack',   // MOONWELL (s1-blades TOP): a puddle holds the moon; the cut on the reflection rises as a crescent through the foe
      shape: function (T, IMP, b) { S.fx.push({ type: 'puddle', g0: b + 60, x: T.x, y: T.f ? GY + 1 : T.y + 50, life: IMP - b + 600 }); S.fx.push({ type: 'arc', g0: IMP - 40, x: T.x, y: (T.f ? GY : T.y + 40) - 60, r: 76, a0: 0.4, a1: 2.75, th: 15, life: 520, col: '#E8F4FF', edge: '#FFFFFF', deep: '#7AB0E8' }); } },
    smokefan: { id: 'smokefan', lead: 420, imp: 520, tint: '#FF8A2C', dmg: 700, snd: 'thunder', pose: 'cast',   // SMOKE FAN (s2 TOP): six shots build a smoke wall, the last one lights it
      shape: function (T, IMP, b) { for (var k = 0; k < 6; k++) { S.fx.push({ type: 'star', g0: b + 60 + k * 70, x: lerp(HX + 30, T.x, k / 5), y: T.y - 10 + (k & 1) * 12, L: 7, col: COL.fire, life: 90 }); S.fx.push({ type: 'puff', g0: b + 60 + k * 70, x: lerp(HX + 30, T.x, k / 5), y: T.y, dir: 1, seed: k + 3, life: 900, dark: 0 }); } S.fx.push({ type: 'blast', g0: IMP, x: T.x, y: T.y - 6, r: 70, seed: IMP + 5, life: 640 }); } },
    forge: { id: 'forge', lead: 400, imp: 460, tint: '#FF5A1C', dmg: 1300, snd: 'thunder', rate: 0.8, pose: 'palm',   // FORGE FLOOR (s3 TOP): the seams glow and race to him, a lava pool opens, he sinks
      shape: function (T, IMP, b) { S.fx.push({ type: 'line', g0: b + 80, x0: HX + 14, y0: GY + 1, x1: T.x, y1: GY + 1, w: 2, life: IMP - b, col: COL.fire, deep: COL.red }); S.fx.push({ type: 'lava', g0: IMP - 20, x: T.x, y: T.f ? GY + 2 : T.y + 30, r: 64, life: 900 }); },
      lift: function (IMP) { return function (g) { return g < IMP ? 0 : Math.min(40, (g - IMP) * 0.08); }; }, launch: [0, 0] },
    lighthouse: { id: 'lighthouse', lead: 380, imp: 480, tint: '#FFE080', dmg: 1400, snd: 'reveal_legend', rate: 1, pose: 'cast',   // LIGHTHOUSE (s3 TOP): the night falls, then one huge beam strikes down on him
      pre: function (T, b, IMP) { ev(b, function () { S.tints.push({ T0: S.T, dur: IMP - b + 300, col: '#05040E', a: 0.6 }); }); },
      shape: function (T, IMP) { S.fx.push({ type: 'pillar', g0: IMP, x: T.x, w: 30, h: 170, seed: 11, life: 520, base: T.f ? GY : T.y + 40, pal: [['#C89A2C', 1], ['#FFD23C', 0.8], ['#FFF0A0', 0.55], ['#FFFFFF', 0.28]] }); } },
    kraken: { id: 'kraken', lead: 380, imp: 520, tint: '#3AB0A0', dmg: 900, snd: 'splash', rate: 0.7, pose: 'palm',   // KRAKEN GRIP (s5 TOP): a tentacle bursts up under the foe, wraps him, lifts him high and slams
      shape: function (T, IMP, b) { S.fx.push({ type: 'tent', g0: b + 200, x: T.x, y: T.f ? GY + 4 : T.y + 50, h: 110, life: IMP - b + 300 }); },
      lift: function (IMP) { return function (g) { return g < IMP - 300 ? 0 : g < IMP ? -80 * eo((g - IMP + 300) / 300) : -80 + 80 * ei(Math.min(1, (g - IMP) / 120)); }; }, launch: [380, -300] },
    shade: { id: 'shade', lead: 400, imp: 560, tint: '#2A1A3A', ta: 0.4, dmg: 1000, snd: 'hit', rate: 0.6, pose: 'idle',   // LANTERN SHADE (s4 TOP): his shadow peels off the deck, stands up BEHIND the foe twice his size, white eyes, and strikes
      shape: function (T, IMP, b) { S.fx.push({ type: 'shade', g0: b + 100, x: T.x + 26, y: T.f ? GY : T.y + 50, IMP: IMP, life: IMP - b + 300 }); } }
  };
  ['moonwell', 'smokefan', 'forge', 'lighthouse', 'kraken', 'shade'].forEach(function (k) { MOVES[k].id = k; });
  function ownIcon2(id, g) {   // tiny pictures for the eight chest skills
    var k = COL.ink, i;
    if (id === 'moonwell') { g.fillStyle = '#E8F4FF'; disc(g, 8, 6, 5); g.fillStyle = '#131C40'; disc(g, 10, 5, 4); g.fillStyle = '#3A7AC8'; g.fillRect(2, 13, 12, 2); g.fillStyle = '#9AD0FF'; g.fillRect(4, 13, 6, 1); }
    else if (id === 'smokefan') { g.fillStyle = '#8A7A88'; disc(g, 5, 9, 4); disc(g, 10, 8, 4); disc(g, 8, 5, 3); g.fillStyle = '#FF8A2C'; disc(g, 8, 9, 2); g.fillStyle = '#FFF0A0'; g.fillRect(8, 9, 1, 1); }
    else if (id === 'forge') { g.fillStyle = '#7A1622'; g.fillRect(1, 10, 14, 5); g.fillStyle = '#FF5A1C'; g.fillRect(3, 11, 10, 3); g.fillStyle = '#FFD23C'; g.fillRect(5, 12, 6, 1); g.fillStyle = '#FF8A2C'; for (i = 0; i < 3; i++) g.fillRect(3 + i * 5, 4 + (i & 1) * 2, 2, 5); }
    else if (id === 'lighthouse') { g.fillStyle = '#FFF0A0'; for (i = 0; i < 6; i++) g.fillRect(6 - (i >> 1), 2 + i * 2, 4 + (i >> 1) * 2, 2); g.fillStyle = '#FFFFFF'; g.fillRect(7, 2, 2, 12); }
    else if (id === 'kraken') { g.fillStyle = '#2A8A80'; for (i = 0; i < 14; i++) { var x = 8 + Math.sin(i / 2.2) * 4; g.fillRect(R(x) - (i > 10 ? 0 : 1), 15 - i, i > 10 ? 2 : 3, 1); } g.fillStyle = '#C8F0E8'; g.fillRect(9, 7, 1, 1); g.fillRect(6, 11, 1, 1); }
    else if (id === 'shade') { g.fillStyle = '#1A0E24'; disc(g, 8, 4, 3); g.fillRect(5, 7, 7, 7); g.fillRect(4, 8, 2, 5); g.fillRect(11, 8, 2, 5); g.fillStyle = '#FFFFFF'; g.fillRect(7, 4, 1, 1); g.fillRect(9, 4, 1, 1); }
  }
  /* ============================================================ THEIR SHIP: locked at our bow; its crew cross the plank; the captain last; it burns and sinks; the next one slides in */
  function refillFleet() { while (S.fleet.length < 6) { S.fleet.push(KN.fleet[S.fleetI % KN.fleet.length]); S.fleetI++; } }
  function shipX(s) { if (!s) return WW + 300; if (s.state === 'slide') return R(lerp(EX + 240, EX, eo((S.T - s.T0) / KN.slide))); return EX; }
  function shipBob(s) { return s && s.state !== 'slide' && s.state !== 'sinking' ? R(Math.sin(S.T / 700 + s.n) * 1) : 0; }
  function newShip(first) {
    refillFleet(); var look = S.fleet.shift(); refillFleet(); S.fleetShiftT = S.T;
    S.shipN = (S.shipN || 0) + 1;
    var s = { look: look, L: LOOKS[look], T0: first ? S.T - KN.slide : S.T, state: 'slide', holes: [], crew: KN.crew[look] + (S.sea === 2 ? 1 : 0), sea: S.sea, sent: 0, capOut: false, n: S.shipN, fires: [], burnt: false, plankT: -9999, wait: [] };
    S.ship = s; S.sent = 0; if (!first) S.goalT = S.T;
    for (var i = 0; i < 2; i++) s.wait.push(newSpec(s, i));
    note('ship', look); if (!first) snd('splash', 0.35, 0.7);
    if (look === 'flag') { snd('ring_lock', 0.6, 0.6); note('flagship'); }
    if (first) lockShip(s, true); else tev(S.T + KN.slide, function () { lockShip(s); });
    return s;
  }
  function newSpec(s, i) { var L = s.L, cr = s.sea === 2 ? ['m1_powder', 'm1_furnace'] : L.crew; return { id: cr[(i * 2 + s.n) % cr.length], vari: null }; }   // SEA 2: Powder Monkeys and Boiler Golems
  function lockShip(s, first) {
    if (S.ship !== s) return;
    s.state = 'locked'; s.lockT = S.T; s.plankT = first ? S.T - 1000 : S.T; note('lock', s.look);
    if (!first) { snd('letgo', 0.5, 1.2); tev(S.T + 220, function () { shake(3, 180, 'y'); snd('hit', 0.6, 0.6); S.bfx.push({ type: 'dust', g0: S.T, x: PLK.x0 + 6, y: PLK.y, n: 5, dir: -1, seed: s.n, life: 300 }); S.bfx.push({ type: 'dust', g0: S.T, x: PLK.x1 - 6, y: PLK.y, n: 5, dir: 1, seed: s.n + 3, life: 300 }); }); }
    S.lastSend = first ? -9999 : S.T + 60;
  }
  function plankDown() { var s = S.ship; return s && (s.state === 'locked' || s.state === 'beaten') && S.T - s.plankT > 220; }
  function deckFoes(g) { return S.foes.filter(function (f) { return !f.death && !f.doomed && f.slot >= 0; }); }
  function freeSlot() { var used = {}; S.foes.forEach(function (f) { if (!f.death && !f.doomed && f.slot >= 0) used[f.slot] = 1; }); for (var i = 0; i < 3; i++) if (!used[i]) return i; return -1; }
  /* a boarder crosses: from their deck, hop onto the plank, walk it, hop down onto our deck into a free slot (at most three in reach) */
  function sendCrew(spec, strag) {
    var s = S.ship, slot = freeSlot(); if (slot < 0) return null;
    var h = foeH(spec.id), f = new Foe(h, spec.id), g = S.G, ready0 = s.next && S.T - s.next.T0 > 280;
    f.x0 = PLK.x1 - 8; f.y0 = PLK.y; f.slot = slot; f.vari = spec.vari; f.strag = strag;
    if (f.vari) { f.hpLeft = KN.hp + 3; f.sc = VLOOK.brute.scale; } else if (S.sea === 2) f.hpLeft = KN.hp + 1;   // SEA 2: a little tougher
    var t = g; if (!ready0) { f.x0 = EX + 30; f.y0 = GY; t = f.add(g, 240, PLK.x1 - 8, PLK.y, 'hop', 10); }   // nobody was waiting at the plank: he climbs over their rail first
    s.next = null;
    t = f.add(t, R((PLK.x1 - 8 - (PLK.x0 + 10)) / KN.plankSpeed * 1000), PLK.x0 + 10, PLK.y, 'walk');
    var sx = SLOTS[slot]; t = f.add(t, 200 + R(Math.abs(PLK.x0 + 10 - sx) * 2.2), sx, GY, 'hop', 12);
    f.landT = t; S.foes.push(f); S.lastSend = S.T;
    ev(t, function () { S.fx.push({ type: 'dust', g0: S.G, x: sx, y: GY, n: 5, dir: 1, seed: S.kills + slot, life: 240 }); snd('hit', 0.2, 1.6); if (!S.firstLandT) S.firstLandT = S.T; });
    if (f.vari) { note('elite'); ev(g + 300, function () { camReq('deck', 99999, 'elite', 3, null, function () { return !f.death; }); }); }
    note('board', spec.id + (strag ? ':strag' : ''));
    return f;
  }
  /* the captain: out of his cabin when his last man has gone, onto the plank (the camera goes in), waits at its end until our deck is clear, then leaps */
  function captainOut() {
    var s = S.ship, L = s.L, big = !!L.big; s.capOut = true; s.capT = S.T; note('captain', L.cap);
    var h = big ? bossH() : foeH(L.cap), f = new Foe(h, L.cap), g = S.G;
    f.cap = true; f.big = big; f.hpLeft = (big ? KN.bossHp : KN.capHp) + (S.sea === 2 ? 2 : 0); f.sc = big ? 1 : 1.12; f.slot = -1; if (big) { f.hx = -30; f.hy = 46; }
    f.x0 = EX + 62; f.y0 = GY + 8; f.wait = true;   // he climbs up onto their rail (in full view, feet on the rail cap), then down onto the plank
    var t = f.add(g + 200, 320, EX + 40, RAIL, 'hop', 16);
    t = f.add(t + 700, 320, PLK.x1 - 8, PLK.y, 'hop', 12);
    f.onPlankT = t; t = f.add(t, R((PLK.x1 - 8 - (PLK.x0 + 14)) / 80 * 1000), PLK.x0 + 14, PLK.y, 'walk');
    f.landT = 1e12; f.atEnd = t; S.cap = f; S.foes.push(f);
    S.lookT = S.T; snd('ring_lock', 0.5, big ? 0.6 : 0.9);
    ev(f.onPlankT, function () { camReq('deck', 99999, 'captain', 3, null, function () { return S.cap === f && !f.death; }); });
    return f;
  }
  function captainLeap() {
    var f = S.cap, g = Math.max(S.G, f.atEnd); f.slot = 0; f.wait = false;
    var t = f.add(g, f.big ? 520 : 420, SLOTS[0] + (f.big ? 16 : 6), GY, 'hop', f.big ? 30 : 22); f.landT = t; note('capleap');
    ev(t, function () { shake(f.big ? 8 : 5, 380, 'y'); snd('hit', 0.8, 0.6); S.fx.push({ type: 'ring', g0: S.G, x: SLOTS[0], y: GY, r0: 6, r1: f.big ? 80 : 54, th: 3, sq: 0.25, col: COL.dust, life: 420 }); S.fx.push({ type: 'dust', g0: S.G, x: SLOTS[0], y: GY, n: 8, dir: 1, seed: 5, life: 360 }); S.fx.push({ type: 'dust', g0: S.G, x: SLOTS[0], y: GY, n: 8, dir: -1, seed: 6, life: 360 }); });
  }
  function shipLogic() {
    var s = S.ship; if (!s) return;
    if (s.state === 'locked' && plankDown()) {
      var onDeck = S.foes.filter(function (f) { return !f.death && !f.doomed && !f.cap; }).length;
      if ((S.mode !== 'open' || (S.open.send && s.sent < 1)) && s.sent < s.crew && onDeck < KN.inReach && S.T - S.lastSend >= KN.sendGap && freeSlot() >= 0) {
        var spec = s.wait.shift() || newSpec(s, s.sent); if (S.eliteNext) { spec.vari = 'brute'; S.eliteNext = false; }
        if (sendCrew(spec, false)) { s.sent++; if (s.sent + s.wait.length < s.crew) s.wait.push(newSpec(s, s.sent + s.wait.length)); }
      }
      if (s.sent >= s.crew && !s.capOut) captainOut();
      if (S.cap && S.cap.wait && S.G >= S.cap.atEnd - 50 && !S.foes.some(function (f) { return !f.death && !f.doomed && !f.cap; })) captainLeap();
    }
    if (s.state === 'beaten' && s.strag > 0 && plankDown() && S.T - S.lastSend >= KN.sendGap && freeSlot() >= 0 && S.T - s.beatT > 300) { if (sendCrew(newSpec(s, 7 + s.strag), true)) s.strag--; }
  }
  /* the captain falls: his purse pours into the hold (the camera pulls OUT to watch), he is dragged to the brig, their ship burns, the plank falls, it tilts and sinks, the next slides in */
  function captainDown(f) {
    var s = S.ship; S.cap = null; note('capdown', f.id); S.shipsBeaten++;
    camReq('ship', KN.cam.lootHold, 'loot', 4);
    coinBurst(f.posAt(S.G).x - 4, GY - 40, KN.capCoins + (f.big ? 20 : 0), 2, 140, 280);
    shake(f.big ? 9 : 6, 500, 'xy'); flash(COL.goldL, 80, 0.25); snd('glory', 0.6);
    S.fx.push({ type: 'star', g0: S.G, x: f.posAt(S.G).x - 4, y: GY - 34, L: 20, col: COL.gold, life: 260 });
    startDrag(f);
    if (!s) return;
    s.state = 'beaten'; s.beatT = S.T; s.strag = f.big ? 0 : KN.strag; S.wreck = s; if (f.big) S.finaleNext = true;   // the flagship: no stragglers; when she sinks the Sea King comes
    if (S.job.done.guns) [220, 520].forEach(function (d) { tev(S.T + d, function () { gunFire(s, true); }); });
    tev(S.T + 760, function () {   // the powder room
      var bx = EX + 60, by = GY - 8; s.burnt = true; S.bangT = S.T;
      flash(COL.fire, 60, 0.3); shake(f.big ? 9 : 6, f.big ? 700 : 420, 'xy'); snd('thunder', 0.6, 0.8); snd('hit', 0.8, 0.5);
      S.bfx.push({ type: 'star', g0: S.T, x: bx, y: by, L: f.big ? 18 : 13, col: COL.fire, life: 220 });   // one effect at a time: a flash and flying planks, no pillar, no ring
      S.bfx.push({ type: 'parts', g0: S.T, x: bx, y: by, n: f.big ? 46 : 30, seed: 7, spd: [120, 340], ang: [-3.0, -0.1], grav: 420, life: 1000, cols: [COL.wood, COL.woodD, COL.woodL, COL.fire, s.L.sail[2]], streak: 0.03, size: 2 });
      s.fires = [[24, -6, 0], [70, -8, 120], [48, -70, 260], [116, -8, 380], [56, -40, 500], [118, -90, 600], [150, -20, 700]].map(function (q) { return { x: q[0], y: q[1], T0: S.T + q[2] }; });
    });
    tev(S.T + KN.sinkAt, function () { s.state = 'sinking'; s.sinkT = S.T; S.plankFall = S.T; snd('splash', 0.7, 0.8); snd('letgo', 0.5, 0.7); note('sink', s.look); if (S.finaleNext) { S.finaleNext = false; startFinale(); } });
    tev(S.T + KN.sinkAt + 520, function () { S.bfx.push({ type: 'splash', g0: S.T, x: (PLK.x0 + PLK.x1) / 2, h: 26, seed: 4, life: 520 }); snd('splash', 0.5, 1.1); });
    tev(S.T + KN.sinkAt + KN.sinkDur + 600, function () { if (S.wreck === s) S.wreck = null; note('sunk', s.look); S.seabed.push({ look: s.look, n: s.n, holes: s.holes }); if (S.seabed.length > 3) S.seabed.shift(); });
    tev(S.T + KN.nextAt, function () { if (S.ship === s && !S.finale) newShip(false); });
  }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }
  function bossH() { if (!BOSSH) { var b0 = P.boss('brasswick'); BOSSH = { rc: b0.rc, kind: 'boss', id: b0.id, half: true }; } return BOSSH; }
  function front() { var best = null; S.foes.forEach(function (f) { if (f.death || f.doomed || f.slot < 0) return; if (!best || f.slot < best.slot) best = f; }); return best; }
  /* boarders step up to the front slots when the one ahead falls */
  function closeRanks() {
    var live = S.foes.filter(function (f) { return !f.death && !f.doomed && f.slot >= 0 && !f.lies; }).sort(function (a, b) { return a.slot - b.slot; });
    live.forEach(function (f, i) { if (f.slot > i && S.G >= f.landT) { f.slot = i; var t = f.add(S.G + 60, 260, SLOTS[i] + (f.big ? 16 : 0), GY, 'step'); f.landT = t; } });
  }

  /* ============================================================ THE GUNNER: our bow gun fires out of the gun port at their hull now and then; the hole stays */
  function gunFire(s, quick) {
    if (S.maw && S.maw.live) { var hp0 = mawHitPt(); S.gun.kickT = S.T; note('gun', 'maw'); snd('hit', 0.45, 0.45); S.bfx.push({ type: 'star', g0: S.T, x: GUNPORT.x + 4, y: GUNPORT.y, L: 8, col: COL.fire, life: 100 }); S.bfx.push({ type: 'puff', g0: S.T, x: GUNPORT.x + 6, y: GUNPORT.y - 2, dir: 1, seed: S.T | 0, life: 1300 }); S.balls = S.balls || []; S.balls.push({ T0: S.T, maw: 1, x1: hp0.x + (RNG() - 0.5) * 30, y1: hp0.y + (RNG() - 0.5) * 30, dur: 420 }); return; }
    if (!s || s.state === 'slide' || s.state === 'sinking') return;
    var r = rng(S.T | 0), lx = 16 + r() * 110, ly = 18 + r() * 34; S.gun.kickT = S.T; note('gun');
    snd('hit', 0.45, 0.45); S.bfx.push({ type: 'star', g0: S.T, x: GUNPORT.x + 4, y: GUNPORT.y, L: 8, col: COL.fire, life: 100 }); S.bfx.push({ type: 'puff', g0: S.T, x: GUNPORT.x + 6, y: GUNPORT.y - 2, dir: 1, seed: S.T | 0, life: 1300 });
    var dur = 240 + lx * 1.2; S.balls = S.balls || []; S.balls.push({ T0: S.T, s: s, lx: R(lx), ly: R(ly), dur: dur });
    if (!quick) shake(1, 100, 'x');
  }
  function gunLogic() {
    var s = S.ship;
    if (S.job.done.guns && s && (s.state === 'locked' || s.state === 'beaten') && S.T >= S.gun.next) { fireSalvo(); S.gun.next = S.T + lerp(KN.gunEvery[0], KN.gunEvery[1], RNG()) ; }
    if (S.job.done.guns && S.maw && S.maw.live && S.T >= S.gun.next) { fireSalvo(); S.gun.next = S.T + lerp(KN.gunEvery[0], KN.gunEvery[1], RNG()); }
    S.balls = (S.balls || []).filter(function (b) {
      if (S.T - b.T0 < b.dur) return true;
      if (b.maw) { S.bfx.push({ type: 'puff', g0: S.T, x: b.x1, y: b.y1, dir: 1, seed: (b.T0 | 0) + 1, life: 900, dark: 1 }); mawDamage(S.G, { dmg: gunDmg(), ncol: COL.fire, nshade: COL.red, col: COL.fire }); return false; }
      var x = shipX(b.s) + b.lx, y = GY + b.ly + shipBob(b.s);
      S.bfx.push({ type: 'star', g0: S.T, x: x, y: y, L: 9, col: COL.fire, life: 110 });
      S.bfx.push({ type: 'parts', g0: S.T, x: x, y: y, n: 12, seed: b.T0 | 0, spd: [80, 220], ang: [-2.9, -0.3], grav: 500, life: 600, cols: [COL.wood, COL.woodL, b.s.L.hull[3], COL.fire], size: 1, streak: 0.03 });
      S.bfx.push({ type: 'puff', g0: S.T, x: x, y: y, dir: 1, seed: (b.T0 | 0) + 1, life: 1200, dark: 1 });
      if (b.s.holes.length < KN.holesMax) b.s.holes.push({ x: b.lx, y: b.ly, seed: b.T0 | 0 });
      S.hullNums = (S.hullNums || []).filter(function (h) { return S.T - h.T < 1200; }).concat([{ T: S.T, x: x, y: y, v: gunDmg() }]);   // the ball's number on their hull (brief 051)
      snd('hit', 0.4, 0.6); return false;
    });
  }
  function gunDmg() { return KN.gunNum * ((S.job.lv.guns || 0) >= 3 ? 2 : 1); }
  function ballPos(b) { var u = clamp((S.T - b.T0) / b.dur, 0, 1), x1 = b.maw ? b.x1 : shipX(b.s) + b.lx, y1 = b.maw ? b.y1 : GY + b.ly; return { x: lerp(GUNPORT.x + 6, x1, u), y: lerp(GUNPORT.y, y1, u) - Math.sin(Math.PI * u) * 6 }; }

  /* ============================================================ THE COOK: tosses a glowing meal up the shaft to the hero (a short buff glow) */
  var COOK = { x: 226, y: F1 };
  function mealLogic() {
    var m = S.meal;
    if (S.job.done.galley && !m.st && S.T >= m.next && S.mode === 'farm') { m.st = { T0: S.T }; note('meal'); }
    if (m.st) { var a = S.T - m.st.T0;
      if (a >= 700 && !m.st.thrown) { m.st.thrown = true; snd('pop', 0.5, 1.3); }
      if (a >= 1900 && !m.st.ate) { m.st.ate = true; S.buffT = S.T; note('heal'); snd('luck_on', 0.6, 1.1); var hp0 = S.heroAt || { x: HX, y: GY }; S.heals = (S.heals || []).concat([{ T: S.T, x: hp0.x, y: hp0.y - 66, v: 15 * (S.job.lv.galley || 1) }]); }
      if (a >= 2200) { m.st = null; m.next = S.T + lerp(KN.mealEvery[0], KN.mealEvery[1], RNG()) / [1, 1, 1.6, 2][S.job.lv.galley || 1]; } }
  }
  function mealPos(a) {   // 0..700 the cook stirs; 700..1100 up the shaft; 1100..1900 an arc out of the hatch to the hero's hands
    if (a < 700) return null;
    if (a < 900) { var u = (a - 700) / 200; return { x: lerp(COOK.x + 6, HATCH, u), y: lerp(F1 - 18, F1 - 24, u) - Math.sin(Math.PI * u) * 6 }; }
    if (a < 1150) { var v = (a - 900) / 250; return { x: HATCH, y: lerp(F1 - 24, GY - 6, ei(v)) }; }
    var w = clamp((a - 1150) / 750, 0, 1), hx = (S.act ? S.act.hero(S.G).x : HX) + 4; return { x: lerp(HATCH, hx, w), y: lerp(GY - 6, GY - 34, w) - Math.sin(Math.PI * w) * 44, air: 1 };
  }

  /* ============================================================ THE BRIG: a crewmate climbs out of the hatch and drags the beaten captain down to the cells */
  function startDrag(f) {
    var d = { f: f, T0: S.T, bx: f.posAt(S.G).x, who: f.big ? ['hale', 'oro'] : ['hale'] };
    d.pos = function () { var a = S.T - d.T0, t1 = 700, walkIn = Math.abs(d.bx - 12 - HATCH) / 0.1, t2 = t1 + 260 + walkIn, t3 = t2 + 300, t4 = t3 + Math.abs(d.bx - HATCH) / 0.075, x = d.bx, y = GY;
      if (a > t3) x = lerp(d.bx, HATCH + 4, clamp((a - t3) / (t4 - t3), 0, 1));
      if (a > t4) y = GY + ei((a - t4) / 380) * 50;
      return { x: x, y: y }; };
    d.crewPos = function (k) { var a = S.T - d.T0, t1 = 700, walkIn = Math.abs(d.bx - 12 - HATCH) / 0.1, t2 = t1 + 260 + walkIn, t3 = t2 + 300, t4 = t3 + Math.abs(d.bx - HATCH) / 0.075, off = k * 10;
      if (a < t1) return null;
      if (a < t1 + 260) return { x: HATCH - off, y: GY + R((1 - eo((a - t1) / 260)) * 26), anim: 'walk', flip: false };
      if (a < t2) return { x: lerp(HATCH, d.bx - 18 - off, (a - t1 - 260) / walkIn), y: GY, anim: 'walk', flip: false };
      if (a < t3) return { x: d.bx - 18 - off, y: GY, anim: 'carry', flip: false };
      if (a < t4) { var u = (a - t3) / (t4 - t3); return { x: lerp(d.bx - 18 - off, HATCH - 6 - off, u), y: GY, anim: 'carry', flip: false }; }
      var dn = (a - t4) / 380; if (dn > 1) return null; return { x: HATCH - 4 - off, y: GY + ei(dn) * 40, anim: 'carry' }; };
    d.endT = function () { var walkIn = Math.abs(d.bx - 12 - HATCH) / 0.1; return 700 + 260 + walkIn + 300 + Math.abs(d.bx - HATCH) / 0.075 + 380; };
    f.drag = d; S.drags.push(d);
  }
  function dragLogic() {
    S.drags = S.drags.filter(function (d) { if (S.T - d.T0 < d.endT()) return true; d.f.inBrig = true; S.brig.push({ id: d.f.id, big: !!d.f.big, T: S.T }); brigBounty(S.brig[S.brig.length - 1]); if (S.brig.length > 4) S.brig.shift(); note('brig', d.f.id); snd('unlock', 0.5, 0.8); return false; });
  }

  /* ============================================================ LOOT: coins burst from a body, bounce on the deck, ROLL to the hatch, fall down the shaft onto the pile */
  var CFALL = 360;
  function coinBurst(x, y, n, val, spread, up) {
    var rc = rng((S.kills + 1) * 131 + n + R(x) + R(S.T));
    for (var j = 0; j < n; j++) { var xl = clamp(x + (rc() - 0.45) * spread, HATCH + 20, PLK.x0 - 4), tb = 340 + rc() * 160, roll = Math.abs(xl - HATCH) / (0.17 + rc() * 0.06);
      S.coins.push({ T0: S.T + j * 18, x0: x, y0: y, xl: xl, tb: tb, hgt: (up || 30) * (0.5 + rc() * 0.7) * 0.2 + 10, roll: roll, jit: R((rc() - 0.5) * 8), val: val, big: val > 1 }); }
  }
  function coinAt(cn) {
    var a = S.T - cn.T0; if (a < 0 || cn.got) return null;
    if (a < cn.tb) { var u = a / cn.tb; return { x: lerp(cn.x0, cn.xl, u), y: lerp(cn.y0, GY - 1, u) - cn.hgt * 4 * u * (1 - u), ph: 'air' }; }
    a -= cn.tb; if (a < 140) return { x: cn.xl - a * 0.03, y: GY - 1 - R(Math.sin(Math.PI * a / 140) * 3), ph: 'bounce' };
    a -= 140; if (a < cn.roll) { var q = a / cn.roll; return { x: lerp(cn.xl - 4, HATCH + cn.jit, q * q * 0.35 + q * 0.65), y: GY - 1, ph: 'roll' }; }
    a -= cn.roll; var f = a / CFALL; if (f >= 1) return null; return { x: HATCH + cn.jit * 0.5, y: lerp(GY + 2, pileTop() - 1, f * f), ph: 'fall' };
  }
  function coinLogic() {
    S.coins.forEach(function (c) { if (c.got) return; var a = S.T - c.T0; if (a >= c.tb + 140 + c.roll + CFALL) { c.got = 1; S.coinTotal += c.val; S.holdHit = S.T; S.bump = S.T; if ((S.coinTick = (S.coinTick || 0) + 1) % 4 === 0) snd('coins', 0.22, 1 + (S.coinTick % 12) * 0.03); } });
  }
  function onKill(f, at) {
    S.kills++; S.killTimes.push(S.T); note('kill', f.id); if (S.mode === 'open') endOpening();
    var rc = rng(S.kills * 17 + 3), n = R((KN.coins[0] + Math.floor(rc() * (KN.coins[1] - KN.coins[0] + 1)) + (f.vari ? 8 : 0)) * (S.sea >= 2 ? 1.4 : 1));   // SEA 2: a little richer
    coinBurst(at.x, at.y, n, 1, 60, 30);
    S.fx.push({ type: 'parts', g0: S.G, x: at.x, y: at.y, n: 6, seed: S.kills, spd: [120, 220], ang: [-2.2, -0.9], grav: 500, life: 360, cols: [COL.gold, COL.goldL], size: 1 });
    S.splashQ = S.splashQ || []; S.splashQ.push(f);
    closeRanks();
  }
  /* COINS BUY A ROOM'S JOB (fix round 1, rule 25: one visible chain). The next job's room shows its price; the buy button (first in the row) shows it too.
     When the player can afford it: gold price, hand + TAP (if nobody taps, it buys itself after KN.autoBuy). Buying: coins fly from the COUNTER to the room's
     sign (the counter drops coin by coin), the room LIGHTS UP, its crewmate starts a visibly different job, and an object travels from the room to the
     fight: GUNS = a cannonball into their hull; GALLEY = a plate up the shaft that heals the hero (green +); BUNKS = two loaders, two balls a salvo. */
  var ROOMR = { bunks: { x0: 40, x1: 148, y0: T1, y1: F1, sx: 95 }, galley: { x0: 152, x1: 238, y0: T1, y1: F1, sx: 192 }, brig: { x0: 268, x1: 336, y0: T1, y1: F1, sx: 302 }, guns: { x0: 340, x1: 424, y0: T1, y1: F1, sx: 380 }, hold: { x0: 154, x1: 400, y0: T2, y1: F2, sx: 304 } };
  var SIGNS = [['bunks', 'BUNKS'], ['galley', 'GALLEY'], ['brig', 'BRIG'], ['guns', 'GUNS'], ['hold', 'HOLD']];
  /* ALWAYS SOMETHING TO BUY (brief 054): after the three jobs every room has levels II and III (a bigger price, visibly more). The HIRE button always shows the
     CHEAPEST next thing and its price; a tap on a room buys THAT room's next level when you can pay. Nothing piles up with nothing to spend on. */
  var ROMAN = ['', '', ' II', ' III'];
  function jobOf(rm) { if (!KN.rooms[rm]) return null; var lv = S.job.lv[rm] || 0, pr = KN.rooms[rm].prices; if (lv >= pr.length) return null; return { room: rm, lv: lv + 1, word: KN.rooms[rm].word + ROMAN[lv + 1], price: pr[lv] }; }
  function nextJob() { if (S.job.buy) return null; var best = null; KN.roomOrder.forEach(function (rm) { var j = jobOf(rm); if (j && (!best || j.price < best.price)) best = j; }); return best; }
  function canBuy() { var nx = nextJob(); return !!nx && S.coinTotal >= nx.price; }
  function buyJob(byTap, rm) {
    var nx = rm ? (S.job.buy ? null : jobOf(rm)) : nextJob(); if (!nx || S.coinTotal < nx.price) return false;
    S.job.buy = { j: nx, T0: S.T, n: 12, paid: 0, k: 0 }; S.job.aff = 0; note('buy', nx.room + nx.lv + (byTap ? ':tap' : ':auto')); if (!(byTap && S.T < KN.tapFirst)) camReq('ship', 3400, 'buy', 4); snd('stash', 0.5, 0.9); return true;
  }
  function salvo() { return 1 + ((S.job.lv.guns || 0) >= 2 ? 1 : 0) + (S.job.lv.bunks || 0); }   // balls a salvo: a second cannon, one more per bunk level
  function jobLogic() {
    var J = S.job, nx = nextJob();
    if (nx && S.coinTotal >= nx.price && S.mode !== 'open') { if (!J.aff) { J.aff = S.T; note('afford', nx.room + nx.lv); } if (S.voyage > 1 && S.T - J.aff > KN.autoBuy && S.T - (S.tapT || -99999) > 10000) buyJob(false); }   // round 4: no auto-buy in voyage 1, and never while the player is tapping else if (nx) J.aff = 0;
    var bu = J.buy; if (!bu) return;
    var a = S.T - bu.T0;
    while (bu.k < bu.n && a >= bu.k * 70) { var part = bu.k === bu.n - 1 ? bu.j.price - bu.paid : Math.floor(bu.j.price / bu.n); bu.paid += part; S.coinTotal -= part; S.bump = S.T; S.hudCoins.push({ T0: S.T, k: bu.k, room: bu.j.room, dir: 1 }); bu.k++; if (bu.k % 3 === 0) snd('coins', 0.2, 0.8 + bu.k * 0.03); }
    if (a >= bu.n * 70 + 520 && !bu.done) { bu.done = true; var rm = bu.j.room, R0 = ROOMR[rm], lv = bu.j.lv;
      J.lv[rm] = lv; if (!J.done[rm]) J.done[rm] = S.T; J.lvT[rm] = S.T; J.flash[rm] = S.T; note('job', rm + lv); snd('reveal_rare', 0.6); shake(2, 160, 'y');
      S.bfx.push({ type: 'parts', g0: S.T, x: R0.sx, y: R0.y0 + 14, n: 22, seed: 3, spd: [60, 170], ang: [-3.1, 0], grav: 300, life: 650, cols: [COL.gold, COL.goldL, COL.pale], size: 1 });
      S.roomPop = { rm: rm, txt: ROOMSAY[rm][lv - 1], price: 0, T: S.T };   // one line says what it gives
      if (rm === 'guns') S.gun.next = S.T + 500; else if (rm === 'galley') S.meal.next = S.T + 600; else { S.loader = true; S.loaderT = S.T; S.gun.next = Math.min(S.gun.next, S.T + 900); } }
    if (a >= bu.n * 70 + 1500) J.buy = null;
  }
  function brigBounty(b) { var v = b.big ? KN.bossBounty : KN.bounty; S.coinTotal += v; S.bump = S.T; S.bountyPop = { v: v, T: S.T }; for (var k = 0; k < 8; k++) S.hudCoins.push({ T0: S.T + k * 50, k: k, room: 'brig', dir: -1 }); snd('coins', 0.4, 1.1); note('bounty', v); }
  function pileH() { return Math.min(36, 5 + Math.floor(Math.sqrt(S.coinTotal) * 0.62)); }
  function pileTop() { return F2 - pileH(); }

  /* ============================================================ THE CAMERA. A request: { view, until, reason, pri, keep() }. SHIP is home. Calm seconds between pushes. */
  function camReq(view, ms, reason, pri, inMs, keep) {
    var c = S.cam, cur = c.req && reqLive(c.req) ? c.req : null;
    if (S.phone && view === 'deck' && reason !== 'finale') { note('camskip', 'phone:' + reason); return; }   // brief 054: no DECK view on the phone (rooms would slide off)
    if (S.finale && reason !== 'finale' && reason !== 'loot') return;   // the Sea King fight keeps its own wide frame
    if (view === 'deck' && pri < 3 && S.T - c.lastOut < KN.cam.calm && c.view === 'ship') { note('camskip', reason); return; }   // calm seconds: small pushes wait
    if (cur && cur.pri > pri) return;
    c.req = { view: view, until: S.T + ms, reason: reason, pri: pri, keep: keep || null, inMs: inMs };
    note('cam', view + ':' + reason);
  }
  function reqLive(r) { return r && (S.T < r.until) && (!r.keep || r.keep()); }
  function viewRect(v) {
    var asp = disp.width / disp.height;
    if (v === 'deck') { var h = Math.max(148, viewRect('ship').h / KN.deckZoom), w = h * asp, fx = front(), mid = fx ? (HX + fx.posAt(S.G).x) / 2 : HX + 40; var cx = clamp(mid + 26, HX - w * 0.5 + 60, PLK.x1 + 40 - w * 0.5 + w * 0.42); return { cx: cx, cy: GY - h * 0.6 + h / 2, h: h }; }
    if (v === 'split') { var hs = 128; return { cx: HX + 64, cy: GY - hs * 0.9 + hs / 2, h: hs }; }
    if (v === 'wide') { var hw = Math.min(WH, WW / asp); return { cx: WW / 2, cy: WH - hw / 2, h: hw }; }   // the finale's pull-back: all the world there is
    var need = 646, hh = Math.max(286, need / asp); return { cx: 30 + need / 2 - (S.phone ? 30 : 0), cy: S.flat ? WH - hh / 2 : Math.min(WH - hh / 2, 146), h: hh };   // SHIP: the whole cutaway and their whole ship (phone: bottom-aligned, so the row sits on the sea under the keel)
  }
  function camTarget() {
    var c = S.cam; if (S.finale) return S.finale.view; if (c.lock) return c.lock;
    if (c.req && !reqLive(c.req)) { if (c.req.view === 'deck') c.lastOut = S.T; c.req = null; }
    return c.req ? c.req.view : 'ship';
  }
  function camUpdate() {
    var c = S.cam;
    if (S.T < KN.tapFirst && S.T - S.tapT < KN.tapQuiet && !c.lock && S.layout !== 'split') { c.frozen = true; return; }   // brief 051: the camera holds still for 1 s after a tap (first minute); big moments wait
    if (c.frozen) { c.frozen = false; c.from = camNow(); c.T0 = S.T; c.dur = 500; }
    var v = S.layout === 'split' ? 'split' : camTarget();
    if (v !== c.view) { var cur = camNow(); c.from = cur; c.T0 = S.T; c.dur = S.reduce ? 250 : v === 'deck' ? (c.req && c.req.inMs) || KN.cam.inMs : KN.cam.outMs; if (c.view === 'deck' && v === 'ship') c.lastOut = S.T; c.view = v; note('view', v); }
    var to = viewRect(v), br = S.reduce ? 0 : KN.cam.breathe;
    to.h *= 1 + br * Math.sin(S.T / 2300) + (v === 'ship' ? br * 0.5 : 0); to.cx += S.reduce ? 0 : Math.sin(S.T / 3100) * (v === 'deck' ? 1.2 : 2);
    var out = to;
    if (c.from) { var u = clamp((S.T - c.T0) / c.dur, 0, 1), e = eio(u); out = { cx: lerp(c.from.cx, to.cx, e), cy: lerp(c.from.cy, to.cy, e), h: Math.exp(lerp(Math.log(c.from.h), Math.log(to.h), e)) }; if (u >= 1) c.from = null; }
    var asp = disp.width / disp.height * (S.layout === 'split' ? 1 / 0.6 : 1), w = out.h * asp; if (w > WW) { w = WW; out.h = w / asp; } if (out.h > WH) { out.h = WH; w = out.h * asp; }
    // the hero is always in frame (after every blend)
    var hb = heroBox(), pad = 10; if (hb.x0 - pad < out.cx - w / 2) out.cx = hb.x0 - pad + w / 2; if (hb.x1 + pad > out.cx + w / 2) out.cx = hb.x1 + pad - w / 2;
    if (hb.y0 - pad < out.cy - out.h / 2) out.cy = hb.y0 - pad + out.h / 2;
    out.cx = clamp(out.cx, w / 2, WW - w / 2); out.cy = clamp(out.cy, out.h / 2, WH - out.h / 2);
    c.cx = out.cx; c.cy = out.cy; c.h = out.h; c.w = w;
  }
  function camNow() { var c = S.cam; return { cx: c.cx, cy: c.cy, h: c.h }; }
  function heroBox() { var p = S.act ? S.act.hero(S.G) : idle(S.G); var x = p.x === undefined ? HX : p.x, y = p.y === undefined ? GY : p.y; return { x0: x - 18, x1: x + 22, y0: y - 60, y1: y + 4 }; }

  /* ============================================================ THE OPENING (brief 054; judged winner O3 of core/openings, lifted): a barrel on the deck, hand + TAP;
     it bursts and the colour climbs white, green, blue, purple, GOLD (one ding each); LEGENDARY + the fruit's NAME; the fruit flies to the FRUIT button; the first
     boarder arrives; hand + TAP on FRUIT; HOURGLASS with the big-hit treatment. All inside 10 s, then the normal voyage. Untouched, every TAP answers itself. */
  var BRL = { x: HX + 36, y: GY }, RARC = [['#C3CBD8', '#FFFFFF', '#7A8496'], ['#50D76E', '#B8FFC8', '#1E7A3A'], ['#3C96FF', '#B8DCFF', '#1A4AA0'], ['#AF5AFF', '#E0C0FF', '#5A2A9A'], ['#FFB428', '#FFF0A0', '#A86410']];
  function openStep(a) { return Math.min(4, Math.floor(a / KN.open.step)); }
  function openBarrel(byTap) {
    var O = S.open; if (!O || O.climbT !== null) return false; O.climbT = S.T; note('barrel', byTap ? 'tap' : 'auto'); snd('pop', 0.6, 0.9);
    S.bfx.push({ type: 'parts', g0: S.T, x: BRL.x, y: BRL.y - 12, n: 18, seed: 41, spd: [90, 230], ang: [-2.9, -0.2], grav: 600, life: 700, cols: [COL.wood, COL.woodL, COL.woodD, COL.goldD], streak: 0.02, size: 2 });
    for (var k = 0; k < 5; k++) (function (k) { tev(S.T + k * KN.open.step, function () { snd(k < 4 ? 'ding' : 'reveal_legend', k < 4 ? 0.35 : 0.6, 0.8 + k * 0.12); if (k === 4) { snd('fanfare', 0.35); shake(5, 380, 'xy'); flash(RARC[4][1], 80, 0.22); note('legendary', 'SAND FRUIT'); } }); })(k);
    var land = 4 * KN.open.step + KN.open.hold + KN.open.fly; O.landT = S.T + land;
    tev(S.T + KN.open.sendAt, function () { O.send = true; });
    tev(O.landT, function () { S.tipPop = { txt: 'LEGENDARY FRUIT: tap FRUIT to use it', T: S.T }; newShip(false); S.goalT = -9999; S.cdEnd.fruit = S.G; S.pop.fruit = S.T; S.fruitLand = S.T; snd('stash', 0.6); note('fruitLand'); });
    return true;
  }
  function openLogic() { var O = S.open; if (!O) return; if (O.climbT === null && S.T >= KN.open.auto) openBarrel(false); }
  function endOpening() { if (S.mode !== 'open') return; S.mode = 'farm'; S.open.done = S.T; note('openDone', R(S.T)); ['style', 'weapon', 'ult'].forEach(function (n) { S.cdEnd[n] = S.G + KN.cdAfter[n]; }); S.lastSend = S.T - KN.sendGap + 300; }
  function drawBarrelWorld(c) {   // the barrel (world): its lid glows white until tapped; then it bursts and a column of light climbs in the rarity colour
    var O = S.open; if (!O) return; var t = S.T, x0 = BRL.x - 15, y0 = BRL.y - 36, y;
    if (O.climbT === null) {   // round 3: a big barrel (30 x 36) whose open top glows
      var gl = (Math.floor(t / 200) & 1) ? '#FFFFFF' : RARC[0][0]; c.fillStyle = 'rgba(255,244,216,0.22)'; disc(c, BRL.x, y0 - 6, 22, 0.8);
      c.fillStyle = COL.ink; c.fillRect(x0 - 3, y0 - 1, 36, 38);
      for (y = 0; y < 36; y++) { var bul = R(Math.sin(Math.PI * y / 35) * 3); c.fillStyle = y % 11 === 4 || y % 11 === 5 ? COL.goldD : (y & 1 ? COL.wood : COL.woodL); c.fillRect(x0 - bul, y0 + y, 30 + 2 * bul, 1); c.fillStyle = COL.woodD; c.fillRect(x0 - bul, y0 + y, 3, 1); c.fillRect(x0 + 27 + bul, y0 + y, 3, 1); }
      c.fillStyle = '#2A1410'; c.fillRect(x0 + 1, y0, 28, 4); c.fillStyle = gl; c.fillRect(x0 + 2, y0, 26, 2);
      var r = rng(Math.floor(t / 90)); for (var i = 0; i < 10; i++) c.fillRect(R(x0 + 3 + r() * 24), R(y0 - 2 - r() * 22), 1, 2);
      shadow(c, BRL.x, GY, 14); return; }
    var a = t - O.climbT, st = openStep(a), hold0 = 4 * KN.open.step; if (a >= hold0 + KN.open.hold) return;
    var top = openTopW(a), bw = 2 + st * 2, RC = RARC[st];
    c.fillStyle = RC[2]; c.fillRect(BRL.x - bw - 1, top, 2 * bw + 3, GY - top); c.fillStyle = RC[0]; c.fillRect(BRL.x - bw, top, 2 * bw + 1, GY - top); c.fillStyle = RC[1]; c.fillRect(BRL.x - Math.max(0, bw - 2), top, Math.max(1, 2 * bw - 3), GY - top);
    c.fillStyle = RC[2]; disc(c, BRL.x, GY - 2, 10 + st * 3, 0.35); c.fillStyle = RC[0]; disc(c, BRL.x, GY - 2, 7 + st * 2, 0.35);
  }
  function openTopW(a) { var vt = S.flat ? GY - 40 : VIEWRECT ? VIEWRECT.y + (HS.y0 + 44) * KD / VIEWRECT.s : 0; return R(lerp(GY - 20, Math.max(GY - 118, vt), eo(clamp(a / 500, 0, 1)))); }   // the column stops under the top of the screen (the phone view is bottom-aligned)
  function openTop() { if (S.flat) { var a = S.T - S.open.climbT, b0 = w2h(BRL.x, GY - 30), u = eo(clamp(a / 500, 0, 1)); return { x: R(lerp(b0.x, HW * 0.5, u)), y: R(lerp(b0.y, HH * 0.46, u)) }; } return w2h(BRL.x, openTopW(S.T - S.open.climbT)); }   // the phone: the fight sits under the top HUD, so the reveal rises to the middle of the screen
  function drawOpenHud(c) {   // HUD: hand + TAP on the barrel; the fruit at the top of the column (rays, LEGENDARY, its name), then its flight to the FRUIT button
    var O = S.open; if (!O) return; var t = S.T;
    if (O.climbT === null) { var qp = w2h(BRL.x, BRL.y - 16); S.late.push(['?', qp.x, qp.y, (Math.floor(t / 300) & 1) ? 19 : 17, (Math.floor(t / 300) & 1) ? '#FFFFFF' : COL.goldL]); }   // a glowing ? on the barrel
    if (O.climbT === null) { if (t < KN.open.askAt) return; var p = w2h(BRL.x, BRL.y - 18), bl = Math.floor(t / 260) & 1, tp = (t % 900) / 900, hy = R(p.y + 2 + (tp < 0.5 ? 5 * (1 - tp * 2) : 5 * (tp - 0.5) * 2));
      c.fillStyle = bl ? '#FFFFFF' : COL.goldL; [[-13, -13], [12, -13], [-13, 12], [12, 12]].forEach(function (q) { c.fillRect(R(p.x + q[0]), R(p.y + q[1]), 2, 2); });
      FRAMES.hand(c, R(p.x + 6), hy - 8, 2); FRAMES.pxText(c, 'TAP', R(p.x + 24), R(p.y - 14), '#FFF0A0', 2); S.late.push(['OPEN', R(p.x + 36), R(p.y + 6), 15, COL.goldL]); return; }
   // beside the barrel, away from YOU over the hero
    var a = t - O.climbT, st = openStep(a), hold0 = 4 * KN.open.step, fly0 = hold0 + KN.open.hold, tp2 = openTop();
    if (a < fly0) {
      var sz = st === 4 ? 24 : 16, sa = a - st * KN.open.step;
      if (S.flat && a > 300) { c.fillStyle = 'rgba(14,8,26,0.72)'; c.fillRect(R(tp2.x - 52), R(tp2.y - 42), 104, 78); }
      if (sa < 200) { c.fillStyle = RARC[st][1]; ring(c, tp2.x, tp2.y, 8 + sa / 9, 1); }
      if (st === 4) { var ra = a / 700; c.fillStyle = RARC[4][0]; for (var i = 0; i < 12; i++) { var an = ra + i * Math.PI / 6; pline(c, tp2.x + Math.cos(an) * 14, tp2.y + Math.sin(an) * 14, tp2.x + Math.cos(an) * (28 + (i & 1) * 6), tp2.y + Math.sin(an) * (28 + (i & 1) * 6), i & 1 ? 1 : 2); }
        c.drawImage(FRAMES.ic('fruit', sz), R(tp2.x - sz / 2), R(tp2.y - sz / 2));
        var la = a - hold0; S.late.push(['LEGENDARY', tp2.x, R(tp2.y - 32), la < 90 ? 19 : 17, RARC[4][1]]); S.late.push(['SAND FRUIT', tp2.x, R(tp2.y + 24), 13, COL.pale]); }
      else { c.fillStyle = RARC[st][2]; disc(c, tp2.x, tp2.y, 7); c.fillStyle = RARC[st][0]; disc(c, tp2.x, tp2.y, 5); c.fillStyle = RARC[st][1]; disc(c, tp2.x - 1, tp2.y - 1, 2); }
      return; }
    var q = clamp((a - fly0) / KN.open.fly, 0, 1), sp = skillXY(2), ex = sp.x + sp.B / 2, ey = sp.y + sp.B / 2;
    if (q < 1) { var sz2 = q < 0.6 ? 24 : 16, fx = lerp(tp2.x, ex, ei(q)), fy = lerp(tp2.y, ey, ei(q)) - Math.sin(Math.PI * q) * 30; c.fillStyle = RARC[4][0]; for (var k = 1; k < 5; k++) { var tq = Math.max(0, q - k * 0.05); c.fillRect(R(lerp(tp2.x, ex, ei(tq))) - 1, R(lerp(tp2.y, ey, ei(tq)) - Math.sin(Math.PI * tq) * 30) - 1, 3 - (k > 2 ? 1 : 0), 3 - (k > 2 ? 1 : 0)); } c.drawImage(FRAMES.ic('fruit', sz2), R(fx - sz2 / 2), R(fy - sz2 / 2)); }
    else if (a - fly0 - KN.open.fly < 500) { var la2 = a - fly0 - KN.open.fly; c.fillStyle = RARC[4][1]; ring(c, ex, ey, 14 + la2 / 20, 1); }
  }
  /* ============================================================ the brain */
  /* coordinator round 2 (C): in the first voyage the game never fires ULT or FRUIT by itself: they wait, pulsing READY, for the player. Auto for skills is
     something bought later: KN.autoSkills / TOY.hooks.autoSkill(name, on) is the hook, not a feature. */
  function slotShown(n) { return S.mode !== 'open' || (n === 'fruit' ? !!S.fruitLand : !!S.firstLandT); }
  function autoOK(n) { return !!KN.autoSkills[n]; }   // round 3: PUNCH, SLASH, FRUIT and ULT fire ONLY on the player's tap, in every voyage (the hook stays for a bought auto later)
  function ready(n) { return S.G >= (S.cdEnd[n] || 0); }
  function tapWanted(n) { return ready(n) && !S.used[n] && S.T - (S.firstReady[n] || S.T) < (S.mode === 'open' ? KN.open.tapHold : KN.tapHold); }
  function nudgeSkill() { if (S.mode === 'open' || (S.finale && !(S.maw && S.maw.live))) return null; if (S.T - Math.max(S.lastSkillTap || 0, S.open.done || 0) < KN.nudgeMs) return null; for (var i = 0; i < 4; i++) { var n = KN.order[(Math.floor(S.T / 6000) + i) % 4]; if (ready(n)) return n; } return null; }   // nothing tapped for 6 s: the hand + TAP comes back on one ready skill
  function brain() {
    if (mawBrain()) return;
    if (S.act && S.G < S.act.end) return;
    S.act = null;
    var f = front(); if (!f) return;
    if (f.arrive() > S.G + 600) return;
    if (S.mode === 'open') { if (ready('fruit') && S.queued === 'fruit') { S.queued = null; S.used.fruit = 1; return actSkill('fruit', f, true); } if (!S.fruitLand || S.G - f.arrive() < KN.open.waitTap) return; return actLight(f); }   // the boarder waits for the fruit; untouched, the hero beats him with plain attacks after a while (the fruit stays READY)   // the opening: the boarder waits for the fruit
    var q = S.queued; if (q && ready(q)) { S.queued = null; S.used[q] = 1; if (KN.order[S.nextSkill] === q) S.nextSkill = (S.nextSkill + 1) % 4; return actSkill(q, f, true); }
    var n = KN.order[S.nextSkill];
    if (!autoOK(n)) { S.nextSkill = (S.nextSkill + 1) % 4; n = KN.order[S.nextSkill]; }
    if (autoOK(n) && ready(n) && !tapWanted(n) && S.G - S.cdEnd[n] >= KN.autoGrace && S.lightsSince >= KN.lightsBetween && (f.cap || f.hpLeft === KN.hp || f.vari)) { S.nextSkill = (S.nextSkill + 1) % 4; S.used[n] = 1; return actSkill(n, f, false); }
    if (!ready(n)) { for (var i = 0; i < 4; i++) { var m = KN.order[i]; if (m !== 'ult' && autoOK(m) && ready(m) && !tapWanted(m) && S.G - S.cdEnd[m] >= KN.autoGrace && S.lightsSince >= KN.lightsBetween + 2 && f.hpLeft === KN.hp) { S.used[m] = 1; return actSkill(m, f, false); } } }
    return actLight(f);
  }

  /* ============================================================ time */
  function step(d) {
    var rem = d, guard = 0;
    while (rem > 0 && guard++ < 50) {
      if (S.freeze) { var use = Math.min(rem, S.freeze.left); S.freeze.left -= use; rem -= use; if (S.freeze.left <= 0) S.freeze = null; continue; }
      var st = null; while (S.stops.length && S.stops[0].s < S.G) S.stops.shift();
      if (S.stops.length && S.stops[0].s <= S.G + rem) st = S.stops.shift();
      if (st) { rem -= st.s - S.G; S.G = st.s; runEvents(); S.freeze = { s: st.s, left: st.d, d: st.d, kind: st.kind }; continue; }
      S.G += rem; rem = 0;
    }
    runEvents();
  }
  function runEvents() { var n = 0; while (S.events.length && S.events[0].g <= S.G && n++ < 300) { var e = S.events.shift(); e.fn(); } }
  function runTev() { var n = 0; while (S.tev.length && S.tev[0].t <= S.T && n++ < 100) { var e = S.tev.shift(); e.fn(); } }
  function tick(dt) {
    if (S.choice) { S.T += dt; if (S.T - S.choice.T0 >= KN.choiceAuto) choose(null); return; }   // round 7: while the choice plate is open, time stands still
    S.T += dt; step(dt); runTev(); brain(); logic(dt); camUpdate();
    // the longest stretch with nobody to hit (measured for the brief's "no dead gap longer than 1.5 s")
    if (S.mode !== 'open') { S.rdyAll = (S.rdyAll || 0) + 1; if (KN.order.some(ready)) S.rdyAny = (S.rdyAny || 0) + 1; }
    var busy = S.mode === 'open' || !!S.finale || (S.act && S.G < S.act.end) || front() || S.foes.some(function (f) { return !f.death && !f.doomed && !f.lies && f.landT < S.G + 900; });
    if (busy) S.heroIdleFrom = S.T; else if (S.T - S.heroIdleFrom > S.heroIdleMax && S.T > 3000) { S.heroIdleMax = S.T - S.heroIdleFrom; S.heroIdleAt = S.T; }
  }
  function logic(dt) {
    openLogic(); mawLogic(); mateLogic(); shipLogic(); gunLogic(); mealLogic(); dragLogic(); coinLogic(); jobLogic();
    KN.order.forEach(function (n) { if (ready(n) && !S.firstReady[n]) S.firstReady[n] = S.T; });
    (S.splashQ || []).forEach(function (f) { f.splashWait = true; }); S.splashQ = [];
    S.foes.forEach(function (f) { if (f.death && !f.lies && !f.splashed && f.splashWait) { var p = f.posAt(S.G); if (p.y > WL - 10) { f.splashed = true; S.bfx.push({ type: 'splash', g0: S.T, x: p.x, h: 20 + (S.kills % 3) * 4, seed: S.kills, life: 460 }); snd('splash', 0.25, 1.3); } } });
    if ((S.frames = S.frames + 1) % 60 === 0) {
      S.fx = S.fx.filter(function (f) { return f.g0 + (f.life || 300) > S.G - 100; });
      S.bfx = S.bfx.filter(function (f) { return f.g0 + (f.life || 300) > S.T - 100; });
      S.nums = S.nums.filter(function (n) { return n.g0 + (n.life || 600) > S.G - 100; });
      S.coins = S.coins.filter(function (c) { return !c.got; });
      S.foes = S.foes.filter(function (f) { return !f.gone(S.G); });
      S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
      S.flashes = S.flashes.filter(function (s) { return S.T - s.T0 < s.dur; });
    }
  }

  /* ============================================================ THE WORLD PICTURES (built once; each frame only moves and swaps them) */
  var IMG = {};
  /* SEA 2 (brief 057): the TROPICAL NOON palette lifted from fight/lab/art/deckart (direction 3): sky bands, turquoise sea, a turquoise deep, white sun high up */
  var NOONF = false, STORMF = false, IMG1 = null, IMG2 = null, IMG3 = null;
  /* SEA 3 (round 7): the STORM NIGHT palette lifted from fight/lab/art/deckart (direction 2): near-black navy sky, dark clouds, a dark teal sea; rain and lightning per frame */
  var SKYB3 = [['#04050A', 18], ['#070A14', 16], ['#0B101E', 16], ['#101828', 16], ['#16223A', 18], ['#1C2C48', 46]], SEAB3 = [['#2A4252', 1], ['#16303C', 4], ['#0E2430', 20], ['#0A1A22', 80]], DEEP3 = [['#08141A', 26], ['#061016', 30], ['#050C12', 34], ['#04080C', 60]];
  function buildSea3() { var a = [SKYB, SEAB, DEEP]; IMG1 = IMG; IMG = {}; SKYB = SKYB3; SEAB = SEAB3; DEEP = DEEP3; STORMF = true; buildSky(); IMG3 = IMG; IMG = IMG1; SKYB = a[0]; SEAB = a[1]; DEEP = a[2]; STORMF = false; }
  var SKYB2 = [['#2470C8', 18], ['#3486DC', 16], ['#4A9EEA', 16], ['#64B6F2', 16], ['#86CCF6', 16], ['#AEE0FA', 16], ['#D6F2FC', 30]];
  var SEAB2 = [['#FFFFFF', 1], ['#4AAAD8', 3], ['#2A96C8', 8], ['#1AA8C8', 18], ['#12B4C8', 30], ['#0EA0BE', 40]];
  var DEEP2 = [['#0E8AAE', 26], ['#0C789E', 30], ['#0A6688', 34], ['#08506E', 60]];
  function buildSea2() { var a = [SKYB, SEAB, DEEP]; IMG1 = IMG; IMG = {}; SKYB = SKYB2; SEAB = SEAB2; DEEP = DEEP2; NOONF = true; buildSky(); IMG2 = IMG; IMG = IMG1; SKYB = a[0]; SEAB = a[1]; DEEP = a[2]; NOONF = false; }
  var SKYB = [['#2B1B4A', 16], ['#3E2052', 14], ['#5A2558', 14], ['#7A2E5E', 14], ['#A33E5C', 14], ['#CF5A50', 14], ['#EE8446', 14], ['#F9AE52', 14], ['#FFCF6A', 14]];
  var SEAB = [['#E88A7A', 1], ['#C8607A', 3], ['#9A4466', 6], ['#7A3460', 12], ['#5A2858', 22], ['#46204E', 52]];
  var DEEP = [['#3A1C4A', 26], ['#30183F', 30], ['#271436', 34], ['#1E102C', 60]];
  function buildSky() {
    var r = new Ras(WW, HZ + 2), y = 0, i, x;
    SKYB.forEach(function (b) { r.rect(0, y, WW, b[1], b[0]); y += b[1]; }); r.rect(0, y, WW, HZ + 2 - y, SKYB[SKYB.length - 1][0]);
    // the sun: solid rings, no dots; its lower edge cut by the horizon haze
    var SX = NOONF ? 560 : STORMF ? 120 : SUN.x, SY = NOONF ? 26 : STORMF ? 30 : SUN.y; (NOONF ? [[20, '#E8F8FF'], [16, '#FFFFFF']] : STORMF ? [[9, '#3A4A6A'], [7, '#8A9AB8']] : [[24, '#FFD878'], [19, '#FFE38E'], [15, '#FFEDB0'], [12, '#FFF6D8']]).forEach(function (q) { r.disc(SX, SY, q[0], q[1]); });   /* SEA 2: the noon sun is high and white (deckart TROPICAL NOON) */
    if (!NOONF && !STORMF) for (i = 0; i < 3; i++) r.rect(SUN.x - 26, SUN.y + 6 + i * 4, 53, 1 + (i > 0 ? 1 : 0), '#FFCF6A');
    var rs = rng(3); for (i = 0; i < 26; i++) if (!NOONF && !STORMF) r.p(Math.floor(rs() * WW), Math.floor(rs() * 28), i % 3 ? '#8A6AA8' : '#C8A8D8');
    // far islands on the left, lit rims toward the sun
    var isl = function (x0, x1, hmax, col, rim) { for (x = x0; x < x1; x++) { var u = (x - x0) / (x1 - x0), hh = R(hmax * Math.sin(Math.PI * Math.pow(u, 0.85)) + (u > 0.55 && u < 0.7 ? 2 : 0)); for (var yy = 0; yy < hh; yy++) r.p(x, HZ - 1 - yy, yy === hh - 1 && u > 0.5 ? rim : col); } };
    if (STORMF) { isl(10, 170, 12, '#0A101C', '#26344F'); isl(600, 700, 6, '#0A101C', '#1C2840'); } else if (NOONF) { isl(10, 190, 16, '#2E8A4A', '#8ADA6A'); isl(140, 260, 8, '#4CB060', '#8ADA6A'); isl(600, 700, 6, '#86BCE0', '#A8D0EC'); } else { isl(10, 170, 12, '#4A2350', '#B5425A'); isl(120, 260, 7, '#5A2858', '#C8506A'); isl(600, 700, 6, '#5A2858', '#E0705A'); }
    IMG.sky = r.done();
    var cl = new Ras(WW * 2, 90), list = [[90, 40, 90, 6, 1], [300, 26, 120, 7, 2], [520, 50, 70, 5, 3], [760, 20, 110, 7, 4], [980, 46, 90, 5, 5], [1210, 30, 120, 6, 6]];
    list.forEach(function (q) { [-WW * 2, 0, WW * 2].forEach(function (off) { var t = puffs(q[0] + off, q[1], q[2], q[3], q[4]); cl.shape(q[0] + off - q[2] / 2 - q[3] * 2, q[1] - q[3] * 3, q[0] + off + q[2] / 2 + q[3] * 2, q[1], t, (STORMF ? [null, '#080B16', '#0E1424', '#18223A', '#26344F'] : NOONF ? [null, '#8AB0CC', '#DCECF6', '#FFFFFF', null] : ['#3E2052', '#5A2558', '#7A2E5E', '#E2694A', '#FFB060']), 0, 1, 1); }); });
    IMG.cloud = cl.done();
    var sea = new Ras(WW, WL - HZ + 2); y = 0; SEAB.forEach(function (b) { sea.rect(0, y, WW, b[1], b[0]); y += b[1]; }); sea.rect(0, y, WW, 200, SEAB[SEAB.length - 1][0]); IMG.sea = sea.done();
    var deep = new Ras(WW, WH - WL); y = 0; DEEP.forEach(function (b) { deep.rect(0, y, WW, b[1], b[0]); y += b[1]; }); deep.rect(0, y, WW, 200, DEEP[DEEP.length - 1][0]);
    for (i = 0; i < 6; i++) { var rx = 40 + i * 120; for (y = 0; y < 70; y++) { var w2 = 14 - y / 6; if (w2 < 1) break; deep.rect(R(rx + y * 0.3), y, R(w2), 1, STORMF ? (i & 1 ? '#0E2028' : '#0C1C24') : NOONF ? (i & 1 ? '#1E9AB8' : '#1A94B2') : i & 1 ? '#40204F' : '#3E1E4C'); } }   // light shafts into the deep: solid slanted bands
    IMG.deep = deep.done();
    var fl = new Ras(WW, 24); for (x = 0; x < WW; x++) { var hf = R(9 + 4 * Math.sin(x / 37) + 3 * Math.sin(x / 13 + 1)); for (y = 24 - hf; y < 24; y++) fl.p(x, y, STORMF ? (y === 24 - hf ? '#1C2C38' : '#0A1218') : NOONF ? (y === 24 - hf ? '#E8D8A0' : '#B8A878') : y === 24 - hf ? '#4A2A50' : '#1A0E22'); if (x % 53 === 7) for (y = 0; y < 14; y++) fl.p(x + R(Math.sin(y / 3) * 1.5), 24 - hf - y, '#2E4A3A'); } IMG.floor = fl.done();
    IMG.crests = []; for (var f = 0; f < 4; f++) { var cr = new Ras(160, WL - HZ), rr = rng(11); for (i = 0; i < 46; i++) { var cy = 3 + Math.floor(rr() * (WL - HZ - 6)), Lc = (2 + rr() * 5) * (0.6 + cy / 50), ph = rr(), k = 0.5 + 0.5 * Math.sin((f / 4 + ph) * Math.PI * 2), l = R(Lc * k); if (l < 1) continue; var cx = Math.floor(rr() * 160); for (var j = 0; j < l; j++) cr.p((cx + j) % 160, cy, STORMF ? (cy < 30 ? '#8AA0B8' : cy < 60 ? '#4A6478' : '#2A4252') : NOONF ? (cy < 30 ? '#D8FFFF' : cy < 60 ? '#8AE8F0' : '#4ACCD8') : cy < 30 ? '#E8907E' : cy < 60 ? '#B05478' : '#8A3C6C'); } IMG.crests.push(cr.done()); }
    IMG.glit = []; for (f = 0; f < 4; f++) { var gr = new Ras(70, 60), r2 = rng(40 + f); for (i = 0; i < 60; i++) { var yy = Math.floor(r2() * 60), wd = 10 + yy * 0.8, xg = 35 + R((r2() - 0.5) * wd), l2 = 1 + Math.floor(r2() * (7 - yy / 12)); gr.rect(xg, yy, Math.max(1, l2), 1, STORMF ? (yy < 12 ? '#3A4A5A' : '#1C2C38') : NOONF ? (yy < 12 || r2() < 0.3 ? '#FFFFFF' : '#C8FFFF') : yy < 12 || r2() < 0.3 ? '#FFF1B8' : '#FFB060'); } IMG.glit.push(gr.done()); }
  }
  function puffs(cx, base, w, h, seed) {
    var rr = rng(seed), n = Math.max(3, R(w / 9)), cs = [];
    for (var i = 0; i < n; i++) { var u = i / (n - 1), rad = h * (0.35 + 0.65 * Math.sin(Math.PI * (0.1 + u * 0.8))) * (0.75 + rr() * 0.35); cs.push([cx - w / 2 + u * w, base - rad * 0.55, rad]); }
    return function (x, y) { if (y > base) return false; for (var k = 0; k < cs.length; k++) { var dx = x - cs[k][0], dy = y - cs[k][1]; if (dx * dx + dy * dy <= cs[k][2] * cs[k][2]) return true; } return false; };
  }

  /* OUR SHIP, cut open like a doll's house. Back layer: masts, rigging, far bulwark, cabin, rooms' back walls with their lamp light, furniture */
  function hullL(y) { return y <= 172 ? 34 : 34 + Math.pow((y - 172) / (KEEL - 172), 1.6) * 40; }
  function hullR(y) { return 438 - Math.pow(Math.max(0, y - RAIL) / (KEEL - RAIL), 1.5) * 58; }
  var LANTS = [[94, 180], [190, 180], [300, 182], [386, 182], [112, 224], [222, 224], [340, 224]];
  var WD = { back: '#3A2216', backD: '#2C190F', lit1: '#4A2C1C', lit2: '#5C3822', lit3: '#6E4428', beam: '#5A3A22', floor: '#8A5632', floorL: '#B07A44', floorD: '#5A3420', cut: '#B07E4E', cutD: '#6B4428', cutL: '#E0AC70' };
  function buildShipBack() {
    var r = new Ras(WW, WH), x, y, i;
    // rigging: shrouds from the mast tops to the deck edges, ratlines; stays between the masts and to the bowsprit
    var rope = '#2A1620';
    [[MM, 14, 150, RAIL], [MM, 14, 248, RAIL], [MF, 34, 262, RAIL], [MF, 34, 344, RAIL], [MZ, 48, 46, 124], [MZ, 48, 114, 124]].forEach(function (l) { r.line(l[0], l[1], l[2], l[3], rope); for (var k = 2; k < 9; k++) { var u = k / 9; r.line(R(lerp(l[0], l[2], u)) - 2, R(lerp(l[1], l[3], u)), R(lerp(l[0], l[2], u)) + 2, R(lerp(l[1], l[3], u)), rope); } });
    r.line(MM, 12, MF, 34, rope); r.line(MM, 12, MZ, 48, rope);
    // masts: trunks from the sky down through the rooms to the keel
    [[MZ, 44, 5, 132], [MM, 8, 7, KEEL - 6], [MF, 28, 6, KEEL - 6]].forEach(function (m) { var mx = m[0] - (m[2] >> 1); r.rect(mx - 1, m[1], m[2] + 2, m[3] - m[1], COL.ink); r.rect(mx, m[1], m[2], m[3] - m[1], COL.woodD); r.rect(mx + 1, m[1], m[2] - 3, m[3] - m[1], COL.wood); r.rect(mx + m[2] - 2, m[1], 1, m[3] - m[1], '#C08048'); for (y = m[1] + 8; y < m[3]; y += 12) r.rect(mx, y, m[2], 1, COL.ink); });
    // the crow's nest on the main mast
    r.rect(NEST.x - 12, NEST.y, 25, 7, COL.ink); r.rect(NEST.x - 11, NEST.y + 1, 23, 5, COL.wood); r.rect(NEST.x - 11, NEST.y + 1, 23, 1, COL.woodL); for (x = NEST.x - 10; x < NEST.x + 11; x += 4) r.rect(x, NEST.y + 2, 1, 4, COL.woodD); r.rect(NEST.x + 9, NEST.y + 1, 3, 5, '#C08048');
    // the far bulwark behind the fighters (inside face), lit warm near the bow where the sun comes through the gap
    for (x = 124; x < 436; x++) { var lit = clamp((x - 300) / 130, 0, 1); for (y = RAIL; y < GY - 4; y++) { var row = y - RAIL, c = row === 0 ? COL.ink : row === 1 ? (lit > 0.5 ? '#E8A060' : '#B07A44') : row === 2 ? '#8A5632' : row % 4 === 1 ? '#4A2A18' : (lit > 0.6 ? '#7A4A2C' : '#62381F'); r.p(x, y, c); } if ((x - 128) % 26 === 0) { r.rect(x, RAIL - 2, 4, GY - 4 - RAIL + 2, COL.ink); r.rect(x + 1, RAIL - 1, 2, GY - 5 - RAIL + 1, '#7A4A2C'); r.rect(x + 1, RAIL - 1, 2, 1, '#C08048'); } }
    // the cabin at the stern: its own deck (poop) on top with the wheel, two lit windows
    r.rect(30, 122, 96, 2, COL.ink); r.rect(30, 124, 96, 2, '#B07A44');   // poop rail
    r.rect(32, 132, 92, GY - 132, COL.ink); r.rect(33, 133, 90, GY - 133, '#5C3822'); for (y = 137; y < GY; y += 5) r.rect(33, y, 90, 1, '#4A2C1C');
    r.rect(32, 130, 94, 3, COL.ink); r.rect(33, 130, 92, 1, '#D8A060');
    [[52, 140], [86, 140]].forEach(function (w) { r.rect(w[0] - 1, w[1] - 1, 14, 12, COL.ink); r.rect(w[0], w[1], 12, 10, '#FFB03C'); r.rect(w[0], w[1], 12, 3, '#FFE08A'); r.rect(w[0] + 5, w[1], 1, 10, COL.ink); r.rect(w[0], w[1] + 5, 12, 1, COL.ink); });
    r.rect(112, 136, 12, 24, COL.ink); r.rect(113, 137, 10, 23, '#3A2216'); r.rect(120, 148, 2, 2, '#FFD23C');   // cabin door
    // the rooms' back walls: plank rows, darker at the edges, lamp light as solid ellipses (three steps, no dither)
    for (y = T1; y < KEEL - 6; y++) { var l = Math.ceil(hullL(y)) + 5, rr2 = Math.floor(hullR(y)) - 5; r.rect(l, y, rr2 - l, 1, (y - T1) % 7 === 6 ? WD.backD : WD.back); }
    var rs = rng(12); for (y = T1 + 6; y < KEEL - 6; y += 7) { var l2 = Math.ceil(hullL(y)) + 5, r2 = Math.floor(hullR(y)) - 5; for (x = l2 + R(rs() * 20); x < r2; x += 24 + R(rs() * 22)) r.rect(x, y - 6, 1, 6, WD.backD); }
    LANTS.forEach(function (lp) { var top = lp[1] < 200 ? T1 : T2, bot = lp[1] < 200 ? F1 : F2; [[34, WD.lit1], [24, WD.lit2], [14, WD.lit3]].forEach(function (q) { for (y = top; y < bot; y++) for (x = lp[0] - q[0]; x <= lp[0] + q[0]; x++) { var dx = (x - lp[0]) / q[0], dy = (y - lp[1] - 4) / (q[0] * 0.8); if (dx * dx + dy * dy <= 1 && x > hullL(y) + 5 && x < hullR(y) - 5) { var cur = r.get(x, y); r.p(x, y, (cur === cc(WD.backD) && q[1] !== WD.lit3) ? (q[1] === WD.lit1 ? WD.backD : WD.lit1) : q[1]); } } }); });
    // bulkheads between rooms
    function post(x0, y0, y1) { r.rect(x0 - 1, y0, 6, y1 - y0, COL.ink); r.rect(x0, y0, 4, y1 - y0, WD.beam); r.rect(x0, y0, 1, y1 - y0, WD.floorL); }
    post(148, T1, F1); post(238, T1, F1); post(264, T1, F1); post(336, T1, F1); post(150, T2, F2);
    // HAMMOCKS (left): ceiling hooks, a sea chest. GALLEY: stove with chimney, a pot, pans, a shelf of jars
    [52, 74, 92, 114, 122, 142].forEach(function (hx) { r.rect(hx - 1, T1, 3, 4, COL.ink); r.p(hx, T1 + 1, '#8A8A9A'); });
    chest(r, 126, F1, '#7A4E2C');
    r.rect(160, 180, 26, 28, COL.ink); r.rect(161, 181, 24, 27, '#2E2A34'); r.rect(161, 181, 24, 2, '#4A4654'); r.rect(168, T1, 8, 14, COL.ink); r.rect(169, T1, 6, 14, '#2E2A34');
    r.rect(165, 193, 16, 10, COL.ink); r.rect(166, 194, 14, 8, '#7A1622');
    r.rect(176, 172, 14, 9, COL.ink); r.rect(177, 173, 12, 7, '#5A5A6A'); r.rect(177, 173, 12, 1, '#C8E4FF');
    [[198, 184, 5], [208, 186, 4]].forEach(function (p) { r.rect(p[0], T1, 1, p[1] - T1 - p[2], '#20120A'); r.disc(p[0], p[1], p[2], COL.ink); r.disc(p[0], p[1], p[2] - 1, '#4A4654'); r.rect(p[0] - 2, p[1] - 2, 2, 1, '#7A7686'); });
    r.rect(196, 196, 38, 2, COL.ink); [[198, '#3C96FF'], [204, '#50D76E'], [210, '#E8402C'], [216, '#FFD23C'], [222, '#C3CBD8'], [228, '#FF8A2C']].forEach(function (j) { r.rect(j[0], 189, 5, 7, COL.ink); r.rect(j[0] + 1, 190, 3, 6, j[1]); r.rect(j[0] + 1, 191, 1, 2, COL.pale); });
    // THE SHAFT: a ladder from the hatch down to the hold
    r.rect(242, T1, 22, F1 - T1 + 4, '#1A0E08'); for (y = T1; y < F2 - 4; y++) { r.rect(244, y, 2, 1, COL.ink); r.rect(260, y, 2, 1, COL.ink); } for (y = T1 + 3; y < F2 - 6; y += 6) { r.rect(244, y, 18, 2, COL.ink); r.rect(245, y, 16, 1, COL.wood); }
    // BRIG: a chain on the wall, straw, a bucket
    for (i = 0; i < 6; i++) r.rect(322 + (i & 1), 186 + i * 3, 2, 2, '#6A6676'); r.rect(320, 203, 6, 4, COL.ink);
    for (i = 0; i < 18; i++) r.rect(272 + (i * 13) % 60, F1 - 1 - (i % 2), 3, 1, '#C9A84C');
    // GUN ROOM: the bow gun's balls; the port in the bow (the gun itself is drawn live: it recoils)
    for (i = 0; i < 3; i++) { r.disc(350 + i * 6, F1 - 3, 3, COL.ink); r.rect(349 + i * 6, F1 - 5, 2, 1, '#4A4654'); } r.disc(353, F1 - 8, 3, COL.ink);
    // STORE: barrels, crates, a coil of rope, sacks
    barrel(r, 72, F2); barrel(r, 90, F2); barrel(r, 81, F2 - 18); crate(r, 110, F2, 16); crate(r, 128, F2, 12); crate(r, 112, F2 - 16, 12);
    // THE HOLD: old chests and sacks of earlier voyages (the pile in the middle grows live)
    chest(r, 178, F2, '#5A3A22'); chest(r, 360, F2, '#5A3A22'); sack(r, 196, F2); sack(r, 342, F2); sack(r, 380, F2 - 1);
    IMG.shipBack = r.done();
  }
  function barrel(r, cx, fl) { r.rect(cx - 7, fl - 18, 14, 18, COL.ink); r.rect(cx - 6, fl - 17, 12, 16, '#8A5A34'); r.rect(cx - 4, fl - 17, 3, 16, '#A8784A'); r.rect(cx - 6, fl - 14, 12, 2, '#4A4654'); r.rect(cx - 6, fl - 5, 12, 2, '#4A4654'); }
  function crate(r, cx, fl, w) { var x = cx - (w >> 1), y = fl - w; r.rect(x, y, w, w, COL.ink); r.rect(x + 1, y + 1, w - 2, w - 2, '#9A6A3C'); r.line(x + 2, y + 2, x + w - 3, y + w - 3, '#6B4428'); r.line(x + w - 3, y + 2, x + 2, y + w - 3, '#6B4428'); r.rect(x + 1, y + 1, w - 2, 1, '#C9A87C'); }
  function chest(r, cx, fl, wood) { var x = cx - 9, y = fl - 12; r.rect(x - 1, y - 1, 20, 13, COL.ink); r.rect(x, y, 18, 11, wood); r.rect(x, y, 18, 4, COL.woodL); r.rect(x, y + 4, 18, 1, COL.ink); r.rect(x + 2, y, 2, 11, COL.goldD); r.rect(x + 14, y, 2, 11, COL.goldD); r.rect(x + 8, y + 3, 2, 3, COL.gold); }
  function sack(r, cx, fl) { r.disc(cx, fl - 6, 6, COL.ink); r.rect(cx - 2, fl - 14, 4, 4, COL.ink); r.disc(cx, fl - 6, 5, '#C9A87C'); r.rect(cx - 3, fl - 9, 2, 2, '#E8D0A0'); r.rect(cx - 1, fl - 13, 2, 3, '#8C6B4A'); }
  /* front layer: the deck (planks seen from a little above: the fighters' feet stand on it), the floors, the cut edge of the hull, the brig's bars, the bow */
  function buildShipFront() {
    var r = new Ras(WW, WH), x, y, i;
    // THE DECK: rows of planks y GY-5 .. GY+5; the sun lights the bow end
    var rows = [[GY - 5, 2], [GY - 3, 3], [GY, 3], [GY + 3, 3]];
    for (x = 120; x < 438; x++) { var lit = clamp((x - 300) / 120, 0, 1); rows.forEach(function (rw, k) { for (var yy = 0; yy < rw[1]; yy++) { var seamX = ((x + k * 17) % (40 + k * 6)) === 0, c = yy === 0 ? '#4A2A18' : seamX ? '#4A2A18' : (lit > 0.55 && k < 3 ? (k === 0 ? '#E8A868' : '#C8864C') : k === 0 ? '#9A6438' : k === 3 ? '#7A4A2C' : '#8A5632'); r.p(x, rw[0] + yy, c); } }); r.p(x, GY + 6, COL.ink); r.rect(x, GY + 7, 1, 3, WD.cutD); r.p(x, GY + 7, WD.cut); }
    // the poop deck (on the cabin), steps down to the main deck
    r.rect(30, 130, 96, 3, COL.ink); for (i = 0; i < 3; i++) { r.rect(124 + i * 4, 136 + i * 8, 8, 2, COL.ink); r.rect(124 + i * 4, 136 + i * 8, 7, 1, WD.floorL); }
    // the hatch (open) and its lid; a grate edge
    for (y = GY - 5; y < GY + 10; y++) r.rect(HATCH - 10, y, 20, 1, '#120804'); r.rect(HATCH - 12, GY - 5, 2, 15, COL.ink); r.rect(HATCH + 10, GY - 5, 2, 15, COL.ink);
    r.rect(HATCH - 26, GY - 13, 12, 3, COL.ink); r.rect(HATCH - 25, GY - 12, 10, 1, '#8A5632');   // the lid, lying open behind it
    // floors between the decks
    function floor(x0, x1, y0, th) { r.rect(x0, y0, x1 - x0, th, COL.ink); r.rect(x0, y0 + 1, x1 - x0, th - 2, WD.floor); r.rect(x0, y0, x1 - x0, 1, WD.floorL); for (var xx = x0 + 4; xx < x1; xx += 13) r.rect(xx, y0 + 1, 1, th - 2, WD.floorD); }
    floor(R(hullL(F1)) + 2, R(hullR(F1)) - 2, F1, 4); floor(R(hullL(F2)) + 2, R(hullR(F2)) - 2, F2, 4);
    for (y = F1; y < F1 + 4; y++) r.rect(242, y, 22, 1, '#120804');
    // the brig's bars and door
    for (x = 270; x < 336; x += 8) { r.rect(x - 1, T1, 3, F1 - T1, COL.ink); r.rect(x, T1, 1, F1 - T1, '#A8A8B8'); }
    r.rect(268, 182, 68, 4, COL.ink); r.rect(268, 183, 68, 2, '#6A6676'); r.rect(298, 188, 7, 8, COL.ink); r.rect(299, 189, 5, 6, COL.gold); r.rect(301, 191, 1, 3, COL.ink);
    // the cut edge of the hull: plank ends in bands; copper on the keel
    for (y = GY + 6; y <= KEEL; y++) { var l = R(hullL(y)), rr2 = R(hullR(y)), band = (Math.floor(y / 4) & 1), ed = 5;
      r.rect(l - 1, y, ed + 2, 1, COL.ink); r.rect(l, y, ed, 1, band ? WD.cut : WD.cutL); r.p(l + ed - 1, y, WD.cutD);
      r.rect(rr2 - ed - 1, y, ed + 2, 1, COL.ink); r.rect(rr2 - ed, y, ed, 1, band ? '#E0A060' : '#FFC888'); r.p(rr2 - ed, y, WD.cutD); }   // the bow's edge faces the sun: hotter
    for (x = R(hullL(KEEL)); x <= R(hullR(KEEL)); x++) { r.rect(x, KEEL - 4, 1, 7, COL.ink); r.rect(x, KEEL - 3, 1, 5, (x >> 2) & 1 ? '#4FA08A' : '#2E6E6A'); }
    // our bow: the stem rising past the rail, gold trim (gold = ours), the gun port, the bowsprit over the gap
    for (y = RAIL - 8; y < GY + 6; y++) { var bx = R(434 + (RAIL - y) * 0.15); r.rect(bx, y, 6, 1, COL.ink); r.rect(bx + 1, y, 4, 1, y < RAIL ? '#E8B040' : '#B07A44'); r.p(bx + 4, y, '#FFD86A'); }
    r.rect(GUNPORT.x - 6, GUNPORT.y - 6, 10, 11, COL.ink); r.rect(GUNPORT.x - 5, GUNPORT.y - 5, 8, 9, '#120804'); r.rect(GUNPORT.x - 6, GUNPORT.y - 8, 10, 2, '#E8B040');
    r.line(436, RAIL - 4, 476, RAIL - 28, COL.ink, 4); r.line(436, RAIL - 4, 474, RAIL - 27, '#8A5632', 2); r.line(438, RAIL - 6, 472, RAIL - 28, '#FFC888');
    // the stern post and its lantern hook
    r.rect(28, 116, 4, 44, COL.ink); r.rect(29, 117, 2, 43, COL.wood); r.rect(24, 114, 10, 4, COL.ink);
    IMG.shipFront = r.done();
  }
  /* our sails: two frames (the cloth breathes); set topsails, furled courses (the fight and the far fleet stay in view under them); our gold-sun flag */
  function buildSails() {
    IMG.sails = [0, 1].map(function (k) {
      var r = new Ras(WW, 140);
      function square(cx, yT, yB, hwT, hwB, bul, mark) {
        var t = function (x, y) { if (y < yT || y > yB) return false; var fr = (y - yT) / (yB - yT), hw = lerp(hwT, hwB, fr), b = (bul + k) * Math.sin(Math.PI * fr); return x >= cx - hw - b * 0.3 && x <= cx + hw + b; };
        r.shape(cx - hwB - 6, yT, cx + hwB + 8, yB, t, [COL.ink, '#B8A078', '#E8D8B0', '#FFF2D0', '#FFD890'], 1, 0, 3);
        for (var x = cx - hwB; x < cx + hwB; x += 9) for (var y = yT + 2; y < yB - 1; y++) if (t(x, y) && t(x + 1, y) && t(x - 1, y)) r.p(x, y, '#C8B488');
        r.rect(cx - hwT - 3, yT - 1, hwT * 2 + 6, 3, COL.ink); r.rect(cx - hwT - 2, yT, hwT * 2 + 4, 1, COL.wood);
        if (mark) { var mx = cx + 1, my = R((yT + yB) / 2) + 1; r.disc(mx, my, 6, COL.ink); r.disc(mx, my, 5, COL.goldD); r.disc(mx - 1, my - 1, 4, COL.gold); r.rect(mx - 2, my - 3, 2, 1, COL.goldL); for (var q = 0; q < 8; q++) { var an = q / 8 * 6.283; r.line(R(mx + Math.cos(an) * 8), R(my + Math.sin(an) * 8), R(mx + Math.cos(an) * 9), R(my + Math.sin(an) * 9), COL.goldD); } }
      }
      function furled(cx, y, w) { var x0 = cx - (w >> 1); r.rect(x0 - 2, y - 1, w + 4, 7, COL.ink); r.rect(x0 - 1, y, w + 2, 2, COL.woodD); for (var yy = y + 2; yy < y + 5; yy++) r.rect(x0, yy, w, 1, yy === y + 2 ? '#FFF2D0' : '#D8C8A0'); for (var xx = x0 + 4; xx < x0 + w; xx += 8) r.rect(xx, y + 2, 2, 3, '#8A5632'); }
      square(MM, 18, 50, 24, 30, 2, false); square(MM, 58, 92, 32, 38, 3, true); furled(MM, 102, 84);
      square(MF, 38, 66, 22, 27, 2, false); square(MF, 72, 100, 28, 32, 2, false); furled(MF, 108, 70);
      var tL = function (x, y) { return y >= 52 && y <= 118 && x >= MZ && x <= MZ + R((y - 52) * 0.62) + k * R(Math.sin((y - 52) / 66 * Math.PI) * 2); };   // the mizzen: a fore-and-aft sail
      r.shape(MZ - 1, 50, MZ + 46, 119, tL, [COL.ink, '#B8A078', '#E8D8B0', '#FFF2D0', '#FFD890'], 1, 0, 3);
      for (var fy = 0; fy < 9; fy++) { var fw = 16 + R(Math.sin(fy / 2 + k * 1.5) * 1.5); r.rect(MM + 1, 2 + fy, fw + 1, 1, COL.ink); r.rect(MM + 1, 2 + fy, fw, 1, fy > 6 ? '#C98A1C' : '#FFC440'); } r.rect(MM, 0, 1, 14, COL.ink); r.disc(MM + 9, 6, 2, '#FFF4D8');
      return r.done();
    });
  }

  /* THEIR SHIP: one picture per look and state (sails a/b, burnt), lit from behind by the low sun (dark face, a hot rim on every top and right edge).
     Its own coordinates: x from the bow stem at deck height (world EX), y from our deck (world GY). Also a picture of just its bulwark (drawn over
     the crew waiting on its deck) and a "wet" copy for the part under the water. */
  var ESHIP = {}, SOX = 40, SOY = 150, SHW = 270, SHH = 270;
  function eShip(look, v) {
    var key = look + '|' + v; if (ESHIP[key]) return ESHIP[key];
    var L = LOOKS[look], r = new Ras(SHW, SHH), burnt = v === 'burnt', k = v === 'n1' ? 1 : 0, len = L.len, big = !!L.big, x, y, i, H = L.hull;
    var X = function (lx) { return lx + SOX; }, Y = function (ly) { return ly + SOY; };
    var CAS = len - 62, sc = big ? 1.12 : 1;
    function stem(ly) { return Math.pow(clamp((ly + 14) / 116, 0, 1), 1.5) * 30; }
    function stern(ly) { return len - Math.pow(clamp((ly + 30) / 132, 0, 1), 2) * 16; }
    function top(lx) { if (lx >= CAS + 4) return -30 - (lx > len - 14 ? 2 : 0); if (lx >= CAS - 2) return R(lerp(-16, -30, (lx - CAS + 2) / 6)); return -14 - R(9 * Math.pow(Math.max(0, 1 - lx / 56), 2)); }   // the sheer: the rail rises to the bow, steps up to the castle
    function stemB(ly) { return Math.pow(clamp((ly + 23) / 125, 0, 1), 1.5) * 34; }
    var tH = function (lx, ly) { if (ly > 102 || ly < -32) return false; if (lx < stemB(ly) || lx > stern(ly)) return false; return ly >= top(lx); };
    // rigging behind
    var mast = [[46, -124 * sc], [118, -144 * sc], [len - 26, -102 * sc]], rope = '#1A0E1C';
    mast.forEach(function (m, j) { var base = j === 2 ? -28 : -12; r.line(X(m[0]), Y(m[1] + 6), X(m[0] - 22), Y(base), rope); r.line(X(m[0]), Y(m[1] + 6), X(m[0] + 18), Y(base), rope); for (y = m[1] + 20; y < base - 4; y += 6) { var u = (y - m[1]) / (base - m[1]); r.line(X(R(m[0] - 22 * u)), Y(y), X(R(m[0] - 14 * u)), Y(y), rope); } });
    r.line(X(mast[0][0]), Y(mast[0][1]), X(mast[1][0]), Y(mast[1][1] + 10), rope); r.line(X(mast[1][0]), Y(mast[1][1]), X(mast[2][0]), Y(mast[2][1] + 10), rope);
    mast.forEach(function (m, j) { var base = j === 2 ? -28 : -12; r.rect(X(m[0] - 2), Y(m[1]), 5, base - m[1], COL.ink); r.rect(X(m[0] - 1), Y(m[1]), 3, base - m[1], H[2]); r.rect(X(m[0] + 1), Y(m[1]), 1, base - m[1], H[4]); });
    // the hull
    r.shape(X(-2), Y(-34), X(len + 2), Y(104), function (xx, yy) { return tH(xx - SOX, yy - SOY); }, [COL.ink, H[1], H[2], H[3], H[4]], -1, -1, 2);   // lit from behind-left: the sun sits in the gap between the bows
    var inn = function (x2, y2) { return tH(x2, y2) && tH(x2 - 1, y2) && tH(x2 + 1, y2) && tH(x2, y2 - 1) && tH(x2, y2 + 1); };
    for (y = -12; y < 102; y += 4) { var off = (y * 7) % 23; for (x = 0; x < len; x++) if (inn(x, y) && inn(x, y + 2)) { r.p(X(x), Y(y), H[1]); if ((x + off) % 37 === 0) r.rect(X(x), Y(y + 1), 1, 3, H[1]); } }   // planks with butt joints
    function band(y0, h, col, colD) { for (var xx = 0; xx < len; xx++) { for (var k2 = 0; k2 < h; k2++) if (inn(xx, y0 + k2)) r.p(X(xx), Y(y0 + k2), k2 === 0 ? col : colD || col); if (inn(xx, y0 + h)) r.p(X(xx), Y(y0 + h), COL.ink); } }
    band(3, 3, L.trim, H[3]); band(30, 2, L.trim, H[3]); band(60, 3, H[3], H[2]);   // two wales and the boot top at the water line


    for (x = 2; x < len; x++) { var tp = top(x); if (!tH(x, tp + 1)) continue; r.p(X(x), Y(tp), COL.ink); r.p(X(x), Y(tp + 1), H[4]); r.p(X(x), Y(tp + 2), H[3]); if (x % 9 === 0 && tH(x, tp + 4)) r.rect(X(x), Y(tp + 3), 2, Math.max(2, -2 - tp), H[1]); }   // rail cap, hot on top
    for (x = 24; x < len - 14; x += 21) { if (!inn(x, 12) || !inn(x + 8, 22)) continue; r.rect(X(x - 1), Y(13), 10, 10, COL.ink); r.rect(X(x), Y(14), 8, 8, '#0E080E'); r.rect(X(x + 2), Y(17), 4, 3, '#3A3040'); r.p(X(x + 2), Y(17), '#8A7A88');
      r.rect(X(x - 1), Y(8), 10, 4, COL.ink); r.rect(X(x), Y(9), 8, 2, burnt ? '#2A1410' : L.trim); }   // gun ports, their lids hinged up open
    for (i = 0; i < 4; i++) { x = CAS + 10 + i * 11; r.rect(X(x - 1), Y(-24), 8, 8, COL.ink); r.rect(X(x), Y(-23), 6, 6, burnt ? '#3A1A10' : '#FFB03C'); r.rect(X(x), Y(-23), 6, 2, burnt ? '#5A2A18' : '#FFE08A'); }
    if (!burnt) r.rect(X(CAS + 2), Y(-28), 2, 16, COL.ink);
    // the cabin door (the captain comes out of it)
    r.rect(X(CAS - 2), Y(-28), 10, 18, COL.ink); r.rect(X(CAS - 1), Y(-27), 8, 17, H[1]); r.rect(X(CAS + 5), Y(-19), 1, 2, L.trim);
    // a short bowsprit stub with a figurehead
    r.line(X(4), Y(-8), X(-22), Y(-26), COL.ink, 3); r.line(X(4), Y(-8), X(-21), Y(-25), H[3]);
    r.disc(X(-1), Y(-6), 4, COL.ink); r.disc(X(-1), Y(-6), 3, L.trim);
    // sails: set topsails high, furled courses (lit from behind: the light comes THROUGH the cloth at its edges)
    var sp = L.sail;
    function sail(cx, yT, yB, hwT, hwB, bul, mark) {
      var holes = burnt ? [[cx - hwB * 0.4, (yT + yB) / 2, hwB * 0.28], [cx + hwB * 0.3, yT + (yB - yT) * 0.35, hwB * 0.22], [cx, yB - 4, hwB * 0.3]] : [];
      var t = function (xx, yy) { var lx = xx - SOX, ly = yy - SOY; if (ly < yT || ly > yB) return false; var fr = (ly - yT) / (yB - yT), hw = lerp(hwT, hwB, fr), b = (bul + k) * Math.sin(Math.PI * fr); if (lx < cx - hw - b || lx > cx + hw + b * 0.3) return false;
        if (burnt) { if (ly > yB - 2 - Math.abs(R(Math.sin(lx * 1.3) * 3 + Math.sin(lx * 0.4) * 3))) return false; for (var q = 0; q < holes.length; q++) { var dx = lx - holes[q][0], dy = ly - holes[q][1]; if (dx * dx + dy * dy < holes[q][2] * holes[q][2]) return false; } } return true; };
      r.shape(X(cx - hwB - 8), Y(yT), X(cx + hwB + 6), Y(yB), t, burnt ? [COL.ink, '#1A0E10', '#2E1A14', '#4A2618', '#C0603A'] : [sp[0], sp[1], sp[2], sp[3], sp[4]], 1, -1, 2);
      if (!burnt && L.stripe) for (var xx2 = cx - hwB; xx2 <= cx + hwB; xx2++) for (var yy2 = R(lerp(yT, yB, 0.45)); yy2 < R(lerp(yT, yB, 0.55)); yy2++) if (t(X(xx2), Y(yy2)) && t(X(xx2 + 1), Y(yy2)) && t(X(xx2 - 1), Y(yy2))) r.p(X(xx2), Y(yy2), L.stripe);
      if (L.patches && !burnt) for (var pq = 0; pq < 2; pq++) { var pxq = cx - hwB * 0.5 + pq * hwB * 0.7, pyq = yT + 5 + pq * 9; r.rect(X(pxq), Y(pyq), 6, 5, sp[1]); r.rect(X(pxq), Y(pyq), 6, 1, COL.ink); }
      r.rect(X(cx - hwT - 3), Y(yT - 1), hwT * 2 + 6, 3, COL.ink); r.rect(X(cx - hwT - 2), Y(yT), hwT * 2 + 4, 1, H[3]);
      if (mark && !burnt) emblem(r, X(cx) - 3, Y(R((yT + yB) / 2)) - 3, L.mark, look === 'flag' ? '#FFF4D8' : '#FFD23C');
    }
    var m0 = mast[0], m1 = mast[1];
    sail(m0[0], m0[1] + 6, m0[1] + 32, 18 * sc, 24 * sc, 2, false); sail(m0[0], m0[1] + 36, m0[1] + 66 * sc, 26 * sc, 30 * sc, 3, true);   // set high: the horizon and the fleet on it stay in view under them
    sail(m1[0], m1[1] + 8, m1[1] + 38, 22 * sc, 28 * sc, 2, false); sail(m1[0], m1[1] + 42, m1[1] + 76 * sc, 30 * sc, 36 * sc, 3, true);
    [[m0[0], -46, 56], [m1[0], -46, 68]].forEach(function (f) { var x0 = X(f[0] - f[2] / 2); r.rect(x0 - 2, Y(f[1]) - 1, f[2] + 4, 3, COL.ink); r.rect(x0, Y(f[1]), f[2], 1, burnt ? '#2E1A14' : H[3]); });   // bare lower yards: the horizon (and the fleet on it) shows under them
    var mz = mast[2], tS = function (xx, yy) { var lx = xx - SOX, ly = yy - SOY; return ly >= mz[1] + 12 && ly <= -62 && lx >= mz[0] && lx <= mz[0] + R((ly - mz[1] - 12) * 0.45) && !(burnt && ly > -50); };
    r.shape(X(mz[0] - 1), Y(mz[1] + 10), X(mz[0] + 40), Y(-60), tS, burnt ? [COL.ink, '#1A0E10', '#2E1A14', '#4A2618', '#C0603A'] : [sp[0], sp[1], sp[2], sp[3], sp[4]], 1, -1, 2);
    if (!burnt) { var fl = m1[1]; for (var q = 0; q < 16; q++) { var dy = R(Math.sin(q * 0.55 + k * 1.7) * 1.1); r.rect(X(m1[0] + 1 + q), Y(fl - 9 + dy), 1, 7, COL.ink); r.rect(X(m1[0] + 1 + q), Y(fl - 8 + dy), 1, 5, q > 5 && q < 10 ? '#FFF4D8' : L.flag); } r.rect(X(m1[0]), Y(fl - 10), 1, 10, COL.ink); }
    if (burnt) for (i = 0; i < 40; i++) { var bx = R(10 + (i * 53) % (len - 20)), by = -10 + (i * 7) % 50; if (tH(bx, by) && tH(bx + 3, by + 2)) r.rect(X(bx), Y(by), 3 + (i % 3), 2, '#120808'); }   // scorch, solid patches
    var img = r.done();
    // the bulwark band alone (drawn over the crew who wait on its deck: their feet are behind it)
    var rail = mk(SHW, SHH), rg = rail.getContext('2d'); rg.drawImage(img, 0, Y(-15), SHW, 16, 0, Y(-15), SHW, 16);
    // the wet copy: the same ship seen through the water (sinking)
    var wet = mk(SHW, SHH), wg = wet.getContext('2d'); wg.drawImage(img, 0, 0); var wd = wg.getImageData(0, 0, SHW, SHH), dd = wd.data; for (i = 0; i < dd.length; i += 4) if (dd[i + 3]) { dd[i] = R(dd[i] * 0.35 + 0x3A * 0.65); dd[i + 1] = R(dd[i + 1] * 0.35 + 0x1C * 0.65); dd[i + 2] = R(dd[i + 2] * 0.35 + 0x4A * 0.65); } wg.putImageData(wd, 0, 0);
    ESHIP[key] = { img: img, rail: rail, wet: wet }; return ESHIP[key];
  }
  var MARKS = { anchor: ['...x...', '..xyx..', '...y...', 'xxxyxxx', '...y...', 'yx.y.xy', '.yyyyy.'], coin: ['..xxx..', '.xyyyx.', 'xyyxyyx', 'xyxxxyx', 'xyyxyyx', '.xyyyx.', '..xxx..'], skull: ['.xxxxx.', 'xyyyyyx', 'xyxyxyx', 'xyyyyyx', '.xyxyx.', '.xxxxx.', '..x.x..'], lamp: ['...x...', '..xxx..', '.xyyyx.', '.xyyyx.', '.xyyyx.', '..xxx..', '...x...'] };
  function emblem(r, x, y, m, col) { var map = MARKS[m]; for (var q = 0; q < 7; q++) for (var p = 0; p < 7; p++) { var ch = map[q][p]; if (ch !== '.') r.p(x + p, y + q, ch === 'x' ? COL.ink : col); } }
  /* the fleet on the horizon: dark silhouettes with a hot rim; the red FLAGSHIP last and larger, its flag blinking */
  var FSIL = {};
  function fleetSil(look) {
    if (FSIL[look]) return FSIL[look];
    var L = LOOKS[look], big = !!L.big, w = big ? 40 : 26, h = big ? 30 : 20, r = new Ras(w + 4, h + 4), dark = '#24102E', rim = '#FFC878';
    var t = function (x, y) { var hy = h - (big ? 9 : 6); if (y >= hy && y <= h && x >= 2 + (y - hy) * 0.6 && x <= w - 2 - (y - hy) * 0.3) return true;
      var ms = big ? [10, 21, 31] : [8, 17], tops = big ? [4, 0, 8] : [4, 1];
      for (var i = 0; i < ms.length; i++) { if (x === ms[i] && y >= tops[i] && y < hy) return true; var sw = big ? 6 : 4; if (y >= tops[i] + 3 && y <= hy - 4 && Math.abs(x - ms[i]) <= sw - (y - tops[i]) * 0.05) return true; }
      return false; };
    r.shape(0, 0, w + 3, h + 3, t, [null, dark, dark, dark, rim], 1, -1, 2);
    if (!big) { for (var y0 = 5; y0 < h - 8; y0++) for (var x0 = 3; x0 < w; x0++) if (t(x0, y0) && t(x0 - 1, y0) && t(x0 + 1, y0) && t(x0, y0 - 1)) r.p(x0, y0, (x0 + y0) % 7 === 0 ? '#C87858' : '#E8A070'); }   // their sails catch the low sun
    if (big) { for (var y = 4; y < h - 12; y++) for (var x = 4; x < w; x++) if (t(x, y) && t(x - 1, y) && t(x + 1, y) && (y < h - 9)) r.p(x, y, y > 18 ? '#8A1A22' : '#B8282A'); r.rect(21, 0, 1, 5, dark); r.rect(22, 0, 6, 3, '#E8402C'); }
    FSIL[look] = r.done(); return FSIL[look];
  }

  /* ============================================================ drawing the world */
  function tile(c, img, x, y) { var w = img.width; x = ((R(x) % w) + w) % w - w; for (; x < WW; x += w) c.drawImage(img, x, R(y)); }
  function drawSkySea(c) {
    var IM = S.sea === 2 && IMG2 ? IMG2 : S.sea === 3 && IMG3 ? IMG3 : IMG;   // brief 057: SEA 2 is the tropical noon
    var t = S.T;
    c.drawImage(IM.sky, 0, 0);
    tile(c, IM.cloud, -t * 0.003, 0);
    drawFleet(c);
    c.drawImage(IM.sea, 0, HZ);
    var cf = Math.floor(t / 220) % 4; tile(c, IM.crests[cf], -t * 0.006, HZ + 1);
    c.drawImage(IM.glit[Math.floor(t / 160) % 4], SUN.x - 35, HZ + 1);
    c.drawImage(IM.deep, 0, WL);
    S.seabed.forEach(function (w, k) { var E = eShip(w.look, 'burnt'), dx = EX - 30 + (S.seabed.length - 1 - k) * 70, pxv = dx + 20, pyv = GY + 40 + KN.sinkDrop + 4; c.save(); c.translate(pxv, pyv); c.rotate(-KN.tilt * (k & 1 ? 0.8 : 1)); c.translate(-pxv, -GY - 40); c.globalAlpha = 0.85; c.drawImage(E.wet, dx - SOX, GY - SOY); c.globalAlpha = 1; c.restore(); });   // the ships you sank rest on the sea floor
    c.drawImage(IM.floor, 0, WH - 24);
    c.fillStyle = '#6A3A6A'; var br = rng(31); for (var i = 0; i < 16; i++) { var bx = br() * WW, sp2 = 10 + br() * 14, by = WH - ((t / 1000 * sp2 + br() * 200) % (WH - WL)); c.fillRect(R(bx + Math.sin(t / 400 + i) * 2), R(by), 1, 1); }
  }
  function drawFleet(c) {
    if (S.finale) return;
    var sh = clamp((S.T - S.fleetShiftT) / 1400, 0, 1), list = [], k;
    for (k = 0; k < S.fleet.length && list.length < 5; k++) { list.push(S.fleet[k]); if (S.fleet[k] === 'flag') break; }
    var xs = [552, 576, 600, 624, 650], p = eo(sh);
    for (k = list.length - 1; k >= 0; k--) {
      var im = fleetSil(list[k]), x = lerp(xs[k + 1] || xs[k] + 28, xs[k], p), bob = R(Math.sin(S.T / 800 + k * 2) * 0.6);
      if (list[k] === 'flag') x = Math.max(x, xs[Math.min(4, k)] + 6);
      c.drawImage(im, R(x - im.width / 2), HZ + 1 - im.height + 2 + bob);
      if (list[k] === 'flag' && (Math.floor(S.T / 400) & 1)) { c.fillStyle = '#FFE08A'; c.fillRect(R(x - im.width / 2) + 22, HZ + 1 - im.height + 2 + bob, 6, 1); }
    }
  }
  function drawEnemy(c, s, layer) {   // layer: 'body' | 'rail'
    if (!s) return;
    var x = shipX(s), y = shipBob(s), rot = 0, drop = 0, img, fr = (Math.floor(S.T / 420) + s.n) & 1;
    if (s.state === 'sinking') { var u = clamp((S.T - s.sinkT) / KN.sinkDur, 0, 1); rot = KN.tilt * eo(Math.min(1, u * 1.3)); drop = KN.sinkDrop * ei(u) + (s.L.big ? 10 * u : 0); }
    var E = eShip(s.look, s.burnt ? 'burnt' : fr ? 'n1' : 'n0');
    c.save();
    if (rot || drop) { var pxv = x + 20, pyv = GY + 40; c.translate(pxv, pyv + drop); c.rotate(-rot); c.translate(-pxv, -pyv); }   // bow first into the gap, her stern rising away from the fight
    var dx = x - SOX, dy = GY + y - SOY;
    if (layer === 'rail') { c.drawImage(E.rail, dx, dy); c.restore(); return; }
    // above the water as it is, below the water the wet copy (two rectangle clips: two ClipsDescendants frames in Roblox)
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, 0, WW, WL); c.restore(); c.save(); c.clip(); c.drawImage(E.img, dx, dy); c.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, WL, WW, WH - WL); c.restore(); c.save(); c.clip(); c.drawImage(E.wet, dx, dy); c.restore();
    s.holes.forEach(function (h) { hole(c, x + h.x, GY + y + h.y, h.seed); });
    s.fires.forEach(function (f, i) { fire(c, x + f.x, GY + y + f.y, i * 13 + s.n, S.T - f.T0, !!s.L.big); });
    c.restore();
  }
  function hole(c, x, y, seed) { var r = rng(seed); c.fillStyle = COL.ink; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5); c.fillStyle = '#0A0608'; c.fillRect(x - 1, y - 1, 3, 3); c.fillStyle = '#FFB060'; for (var i = 0; i < 3; i++) c.fillRect(x - 3 + R(r() * 6), y - 3 + R(r() * 6), 1, 1); }
  function fire(c, x, y, seed, age, big) {
    if (age < 0) return; var gs = Math.min(1, age / 300) * (big ? 1.4 : 1), fr = Math.floor((S.T + seed * 37) / 90) % 3, h = R((9 + [0, 3, 1][fr]) * gs), hw = 3.5 * gs;
    for (var i = 0; i < 4; i++) { var a2 = (S.T + seed * 97 + i * 600) % 2400, u = a2 / 2400; c.fillStyle = i & 1 ? '#2A1A2C' : '#4A3448'; disc(c, x - u * 18 + Math.sin(u * 6 + seed) * 2, y - h - u * 54, (1.5 + u * 6 * gs) * (u > 0.75 ? (1 - u) * 4 : 1)); }
    var cols = [COL.redD, COL.red, COL.orange, COL.fire, COL.pale];
    for (var k = 0; k < 4; k++) { var hh = R(h * (1 - k * 0.22)), ww = Math.max(1, R(hw * (1 - k * 0.25))); c.fillStyle = cols[k]; for (var r2 = 0; r2 < hh; r2++) { var w2 = Math.max(0, R(ww * Math.pow(1 - r2 / hh, 0.7))), wob = ((r2 + fr) % 3) - 1; c.fillRect(R(x - w2 + wob * (r2 > hh / 2 ? 1 : 0)), R(y - r2), 2 * w2 + 1, 1); } }
  }
  /* the gangplank: a WIDE board laid across both rails (its lit top face, its edge, cleats, a hand rope); thrown down when they lock, it falls when they sink */
  function drawPlank(c) {
    var s = S.ship && S.ship.state !== 'slide' ? S.ship : S.wreck; if (!s || s.state === 'slide') return;
    var la = S.T - s.plankT, pf = s.state === 'sinking' ? (S.T - s.sinkT) / 600 : -1; if (pf >= 1) return;
    var x0 = PLK.x0, x1 = PLK.x1, y0 = PLK.y, y1 = PLK.y + shipBob(s), rot = 0;
    if (la < 220) { rot = -(1 - ei(la / 220)) * 1.2; }
    if (pf >= 0) { rot = ei(pf) * 0.9; }
    c.save(); c.translate(x0, y0); c.rotate(rot); var L2 = x1 - x0, dy = y1 - y0;
    for (var i = 0; i <= L2; i++) { var yy = R(dy * i / L2); c.fillStyle = COL.ink; c.fillRect(i, yy - 1, 1, 8); c.fillStyle = i % 11 === 5 ? '#8A5632' : '#E8A868'; c.fillRect(i, yy, 1, 1); c.fillStyle = '#C8864C'; c.fillRect(i, yy + 1, 1, 2); c.fillStyle = '#7A4A2C'; c.fillRect(i, yy + 3, 1, 2); c.fillStyle = '#4A2A18'; c.fillRect(i, yy + 5, 1, 1); if (i % 9 === 4 && i > 3 && i < L2 - 3) { c.fillStyle = '#5A3420'; c.fillRect(i, yy, 2, 1); } }
    c.fillStyle = COL.ink; [10, L2 - 10].forEach(function (sx) { c.fillRect(sx, -11, 2, 11); }); c.fillStyle = '#C8A86C'; for (i = 10; i <= L2 - 10; i++) c.fillRect(i, -11 + R(Math.sin(Math.PI * (i - 10) / (L2 - 20)) * 3), 1, 1);
    c.restore();
  }
  function drawLanternsAndLife(c) {
    var t = S.T, i, ph = Math.floor(t / 250);
    LANTS.forEach(function (lp, k) { var fl = (Math.floor(t / 90) + k * 3) % 5; c.fillStyle = COL.ink; c.fillRect(lp[0], lp[1] - 10, 1, 4); c.fillRect(lp[0] - 3, lp[1] - 7, 7, 10); c.fillStyle = fl === 2 ? COL.goldL : COL.fire; c.fillRect(lp[0] - 2, lp[1] - 6, 5, 8); c.fillStyle = COL.pale; c.fillRect(lp[0], lp[1] - 4 + (fl & 1), 1, 3); });
    // GALLEY: fire in the stove, steam from the pot, the COOK (stirs, then throws the meal into the shaft)
    var ff = Math.floor(t / 80) % 3; c.fillStyle = ff ? COL.orange : COL.fire; c.fillRect(167, 196 + (ff & 1), 12, 5 - (ff & 1)); c.fillStyle = COL.goldL; c.fillRect(170 + ff * 2, 198, 2, 2);
    for (i = 0; i < 4; i++) { var sa = ((t / 1400 + i / 4) % 1), sx = 183 + Math.sin(sa * 6 + i) * 3, sy = 168 - sa * 10; if (sy < T1 + 1) continue; c.fillStyle = i & 1 ? '#C8D0E0' : '#9AA4B8'; disc(c, sx, sy, (1 + sa * 2.5) * (sa > 0.7 ? (1 - sa) * 3.3 : 1)); }
    var gl2 = S.job.lv.galley || 0; if (gl2 >= 2) bigPot(c, 183, 196, S.job.lvT.galley); if (gl2 >= 3) bigPot(c, 206, 196, S.job.lvT.galley);   // GALLEY II: a bigger pot; III: a second one
    var m = S.meal.st, ma = m ? t - m.T0 : -1, cookAnim = !S.job.done.galley ? (Math.floor(t / 1600) % 3 === 2 ? 'carry' : 'train') : ma >= 0 && ma < 700 ? 'train' : ma >= 700 && ma < 1000 ? 'cheer' : 'carry';   // before GALLEY: she chops; after: she cooks plates and throws them up the shaft
    small(c, CREWH.cook, cookAnim, Math.floor(t / (S.job.done.galley ? 120 : 200)), COOK.x, F1, false);
    // HAMMOCKS: two asleep, swaying
    if (!S.loader) { ['tide', 'oro'].forEach(function (id, k) { if (!dragBusy(id)) small(c, CREWH[id], Math.floor(t / 2200 + k) % 3 === 2 ? 'cheer' : 'train', Math.floor(t / 180) + k, 70 + k * 40, F1, k === 1); }); }   // BUNKS: they drill (nobody sleeps in minute one); once bought they go to the guns
    [[60, 52, 74, null], [104, 92, 114, null], [132, 122, 142, null]].forEach(function (hm, k) { var sw = R(Math.sin(t / 900 + k * 1.7) * 2), bot = 190 + (k & 1);
      c.fillStyle = COL.ink; pline(c, hm[1], T1 + 3, hm[0] + sw - 9, bot - 2, 1); pline(c, hm[2], T1 + 3, hm[0] + sw + 9, bot - 2, 1);
      var cl = k === 1 ? ['#9AB8FF', '#5A6AB0', '#C8D8FF'] : ['#D8C8A0', '#A8946A', '#F0E4C0'];
      for (var x = -11; x <= 11; x++) { var yb = bot + 3 - R((x * x) / 40), yt = bot - 7 + R((x * x) / 30) - (Math.abs(x) > 8 ? 2 : 0), hx2 = hm[0] + sw + x;
        c.fillStyle = COL.ink; c.fillRect(hx2, yt - 1, 1, yb - yt + 2); c.fillStyle = cl[0]; c.fillRect(hx2, yt, 1, yb - yt); c.fillStyle = cl[1]; c.fillRect(hx2, yb - 2, 1, 2); c.fillStyle = cl[2]; c.fillRect(hx2, yt, 1, 1); } });
    // BRIG: the beaten captains, behind the bars (bars are on the front layer)
    S.brig.forEach(function (b, k) { var bx = 280 + k * 16 + (b.big ? 0 : 0);
      if (b.big) { c.save(); c.beginPath(); c.rect(268, T1, 68, F1 - T1); c.clip(); c.drawImage(spr(bossH(), 'idle', Math.floor(t / 400) % 8, true, '', ''), 312 - 100, F1 + 30 - 130); c.restore(); }
      else small(c, foeH(b.id), (Math.floor(t / 3000) + k) % 4 === 3 ? 'idle' : 'sit', ph + k, bx, F1, true);
      var tx = b.big ? 312 : bx; c.fillStyle = COL.ink; c.fillRect(tx - 4, T1 + 3, 9, 11); c.fillStyle = '#EFE4C8'; c.fillRect(tx - 3, T1 + 4, 7, 9); c.fillStyle = COL.gold; c.fillRect(tx - 1, T1 + 7, 3, 3); c.fillStyle = COL.goldD; c.fillRect(tx - 2, T1 + 11, 5, 1); c.fillStyle = '#8A8A9A'; c.fillRect(tx, T1, 1, 3);   // his bounty tag, pinned to the bars
      if ((t - b.T < 1000 || t - (S.brigFlash || -9999) < 1200) && (Math.floor(t / 90) & 1)) { c.fillStyle = COL.goldL; c.fillRect(tx - 5, T1 + 2, 11, 1); c.fillRect(tx - 5, T1 + 14, 11, 1); } });   // a tag flashes when paid, and when the BRIG is tapped (brief 051)
    // GUN ROOM: the GUNNER and the bow gun (it rolls back when it fires)
    var kick = t - S.gun.kickT, rec = kick < 260 ? R(-5 * (1 - kick / 260)) : 0, aim = t - S.gun.aimT < 400;
    if ((S.job.lv.guns || 0) >= 2) cannonLive(c, 366 + (kick > 300 && kick < 560 ? R(-5 * (1 - (kick - 300) / 260)) : 0), F1, S.job.lvT.guns);   // GUNS II: a second cannon
    cannonLive(c, 402 + rec, F1);
    if (!S.job.done.guns) small(c, CREWH.gunner, 'carry', Math.floor(t / 300), 372 + R(Math.sin(t / 700) * 3), F1, false);   // before GUNS: he polishes the cold gun
    else small(c, CREWH.gunner, aim ? 'train' : kick < 500 ? 'cheer' : 'carry', aim ? Math.floor(t / 100) : Math.floor(t / 150), ((S.job.lv.guns || 0) >= 2 ? 386 : 372) + (aim || kick < 500 ? 0 : R(Math.sin(t / 400) * 4)), F1, false);   // after GUNS: he aims, fires, then loads the next ball (a loop for the rest of the run)
    ['hale', 'nav'].forEach(function (id, k) { if ((S.job.lv.bunks || 0) >= k + 2) small(c, CREWH[id], t - (S.job.lvT.bunks || 0) < 1200 ? 'cheer' : 'carry', Math.floor(t / 150) + k + 2, 344 + k * 8 + R(Math.sin(t / 420 + k) * 3), F1, false); });   // BUNKS II / III: a third and a fourth hand
    if (S.loader) ['oro', 'tide'].forEach(function (id, k) { if (!dragBusy(id)) small(c, CREWH[id], t - S.loaderT < 1200 ? 'cheer' : 'carry', Math.floor(t / 150) + k, k ? lerp(352, 362, (Math.sin(t / 500) + 1) / 2) : 350, F1, false); });   // BUNKS bought: two loaders carry balls to the gun
    // THE HOLD: the glow of the gold (solid bands), the pile, the loot on it; the carrier walks crates
    var h = pileH(), hitP = t - (S.holdHit || -999) < 90, gl = S.holdGlow && t - S.holdGlow.T < 1500 ? S.holdGlow : null;
    drawPile(c, h, hitP, gl);
    var cyc = (t / 8000) % 1, toPile = cyc < 0.5, cu = toPile ? cyc * 2 : (cyc - 0.5) * 2, cxp = toPile ? lerp(370, 300, cu) : lerp(300, 370, cu);
    small(c, CREWH.carrier, toPile ? 'carry' : 'walk', Math.floor(t / 160), cxp, F2, toPile);
    // STORE: a rat now and then
    var ra = t % 9000; if (ra < 1800) { var rx = lerp(60, 146, ra / 1800), rf = Math.floor(t / 70) & 1; c.fillStyle = COL.ink; c.fillRect(R(rx) - 1, F2 - 5, 8, 5); c.fillStyle = '#6A6676'; c.fillRect(R(rx), F2 - 4, 6, 3); c.fillStyle = COL.pale; c.fillRect(R(rx) + 5, F2 - 4, 1, 1); c.fillStyle = '#C88A9A'; c.fillRect(R(rx) - 4, F2 - 2 - rf, 3, 1); }
  }
  function foamLine(c, x0, x1, seed) {   // a broken white line with small crests that run along the hull
    var t = S.T; for (var x = x0; x < x1; x++) { var w = Math.sin(x / 7 + t / 300 + seed) + Math.sin(x / 3 - t / 210); if (w > 0.2) { c.fillStyle = w > 1.1 ? '#FFFFFF' : '#FFD8D0'; c.fillRect(x, WL - (w > 1.3 ? 1 : 0), 1, 1); } if (((x + Math.floor(t / 120)) % 17) === 0) { c.fillStyle = '#FFE8E0'; c.fillRect(x, WL + 2, 2, 1); } }
  }
  function bigPot(c, cx, by, T0) { var t = S.T, w = 9, h = 11, pop = t - (T0 || 0) < 400 ? R(3 * Math.sin(Math.PI * (t - T0) / 400)) : 0; by -= pop; c.fillStyle = COL.ink; c.fillRect(cx - w - 1, by - h - 1, 2 * w + 3, h + 2); c.fillRect(cx - w - 3, by - h - 2, 2 * w + 7, 3); c.fillStyle = '#3A3644'; c.fillRect(cx - w, by - h, 2 * w + 1, h); c.fillStyle = '#6A6676'; c.fillRect(cx - w, by - h, 2 * w + 1, 2); c.fillStyle = '#8A8696'; c.fillRect(cx - w - 2, by - h - 1, 2 * w + 5, 1); c.fillStyle = '#E8A040'; c.fillRect(cx - w + 2, by - h + 1, 2 * w - 3, 1);
    for (var i = 0; i < 3; i++) { var sa = ((t / 1100 + i / 3) % 1); c.fillStyle = i & 1 ? '#E8ECF4' : '#B8C0D0'; disc(c, cx - 4 + i * 4 + Math.sin(sa * 6 + i) * 2, by - h - 3 - sa * 12, (1 + sa * 2.5) * (sa > 0.7 ? (1 - sa) * 3.3 : 1)); } }
  function dragBusy(id) { return S.drags.some(function (d) { return d.who.indexOf(id) >= 0; }); }
  function cannonLive(c, cx, fl, newT) {
    c.fillStyle = COL.ink; c.fillRect(cx - 12, fl - 8, 22, 8); c.fillStyle = '#8A2A1C'; c.fillRect(cx - 11, fl - 7, 20, 6); c.fillStyle = COL.ink; disc(c, cx - 8, fl - 2, 3); disc(c, cx + 6, fl - 2, 3); c.fillStyle = '#4A4654'; disc(c, cx - 8, fl - 2, 2); disc(c, cx + 6, fl - 2, 2);
var gold = (S.job.lv.guns || 0) >= 3, ln = gold ? 6 : 0;   /* GUNS III: the guns turn gold */ c.fillStyle = COL.ink; c.fillRect(cx - 14, fl - 16, 34 + ln, 9); c.fillRect(cx + 19 + ln, fl - 17, 3, 11); c.fillStyle = gold ? '#C98A1C' : '#2E2A34'; c.fillRect(cx - 13, fl - 15, 32 + ln, 7); c.fillStyle = gold ? '#FFF0A0' : '#6A6676'; c.fillRect(cx - 13, fl - 15, 32 + ln, 2); c.fillStyle = gold ? '#FFD23C' : COL.goldD; c.fillRect(cx - 4, fl - 15, 2, 7); c.fillRect(cx + 10, fl - 15, 2, 7); if (gold && (Math.floor(S.T / 700) % 4 === 0)) { c.fillStyle = '#FFFFFF'; c.fillRect(cx - 8 + (Math.floor(S.T / 90) % 6) * 4, fl - 14, 2, 1); }
  }
  var PILEC = {};
  function drawPile(c, h, hitP, gl) {
    var key = h, P0 = PILEC[key];
    if (!P0) { var w = R(h * 2.4 + 16), r = new Ras(2 * w + 2, h + 2), rr = rng(h * 7), x, y;
      for (x = -w; x <= w; x++) { var u = x / w, top = R(h * Math.pow(Math.max(0, 1 - u * u), 0.7)); for (y = 0; y < top; y++) r.p(x + w + 1, h - y, y === top - 1 ? COL.ink : y > top - 3 ? COL.goldL : ((x * 3 + y * 7) % 11 === 0 ? COL.goldL : (x + y) % 5 === 0 ? COL.goldD : COL.gold)); }
      for (var i = 0; i < h * 3; i++) { var cx = R((rr() - 0.5) * w * 1.6), ct = R(h * Math.pow(Math.max(0, 1 - (cx / w) * (cx / w)), 0.7)), cy = h - R(rr() * ct); if (ct < 3) continue; r.rect(cx + w, cy - 1, 3, 2, COL.goldD); r.p(cx + w, cy - 1, COL.goldL); }
      var gw = w + 18, gr = new Ras(2 * gw + 2, h + 22);   // the light the gold throws: two solid domes
      [[1, '#5A3A20'], [0.72, '#7A5028']].forEach(function (q) { for (y = 0; y < h + 22; y++) for (x = -gw; x <= gw; x++) { var a = x / (gw * q[0]), b = (h + 22 - y) / ((h + 22) * q[0]); if (a * a + b * b < 1) gr.p(x + gw, y, q[1]); } });
      P0 = PILEC[key] = { img: r.done(), glow: gr.done(), w: w, gw: gw };
    }
    c.drawImage(P0.glow, HATCH - P0.gw, F2 - h - 22);
    var jmp = S.T - (S.holdJump || -9999) < 360 ? R(Math.sin(Math.PI * (S.T - S.holdJump) / 360) * 7) : 0; c.drawImage(P0.img, HATCH - P0.w - 1, F2 - h - 1 + (hitP ? 1 : 0) - jmp);   // HOLD tapped: the pile jumps
    S.hold.forEach(function (it, k) { var sl = [[-12, 0.8], [12, 0.85], [-26, 0.5], [26, 0.5], [0, 1]][k % 5], ix = HATCH + sl[0], iy = F2 - 1 - R(h * sl[1] * 0.8) - 5, a = S.T - it.T; drawItem(c, it, ix, iy - (a < 300 ? R(Math.sin(Math.PI * a / 300) * 8) : 0)); if (a < 700) { c.fillStyle = TIERC[it.tier] || COL.gold; ring(c, ix, iy, 6 + a / 30, 1); } });
    if (gl && S.T - gl.T < 700) { c.fillStyle = COL.goldL; for (var j = 0; j < 8; j++) { var an = j / 8 * 6.283, L4 = 8 + (S.T - gl.T) / 25; c.fillRect(R(HATCH + Math.cos(an) * L4), R(F2 - h - 4 + Math.sin(an) * L4 * 0.6), 1, 2); } }
  }
  var TIERC = ['#C3CBD8', '#50D76E', '#3C96FF', '#AF5AFF', '#FFB428', '#FF3C6E'];
  function drawItem(c, it, x, y) { var I = window.FRAMES ? FRAMES.ic(it.item || 'gem', 12) : null; if (I) c.drawImage(I, R(x) - 6, R(y) - 6); }

  /* ============================================================ figures */
  function drawHero(c, g) {
    var hp = S.act ? S.act.hero(g) : idle(g), x = hp.x === undefined ? HX : hp.x, y = hp.y === undefined ? GY : hp.y;
    shadow(c, x, y);
    var ba = S.T - S.buffT; if (ba < 1500) { for (var i = 0; i < 7; i++) { var q = clamp(ba / 1500 - i * 0.06, 0, 1); if (q <= 0 || q >= 1) continue; var px3 = R(x - 12 + (i * 9) % 28), py3 = R(y - 10 - q * 50); c.fillStyle = COL.ink; c.fillRect(px3 - 2, py3 - 1, 5, 3); c.fillRect(px3 - 1, py3 - 2, 3, 5); c.fillStyle = '#5AE07A'; c.fillRect(px3 - 1, py3, 3, 1); c.fillRect(px3, py3 - 1, 1, 3); } }   // the plate heals: green + signs rise off him
    fig(c, hero, { anim: hp.anim, tick: hp.tick, x: x, y: y, flip: hp.flip, trail: hp.trail || TRAIL, sx: hp.sx, sy: hp.sy, mode: 'sun' });
    if (hp.smear) { c.fillStyle = COL.cyanL; var f = hp.flip ? 1 : -1; for (var k = 0; k < 5; k++) { var ly = y - 8 - k * 10 - (k & 1) * 3, l = 10 + ((k * 7) % 11); c.fillRect(R(x + f * (16 + (k % 2) * 4)) - (f < 0 ? l : 0), R(ly), l, 1); } }
    return { x: x, y: y };
  }
  var SHADOW = null;
  function shadow(c, x, y, wide) { if (y < GY - 3 || y > GY + 6) { if (y < GY - 3 && y > GY - 60) { c.fillStyle = '#4A2620'; c.fillRect(R(x) - 6, GY - 1, 12, 2); } return; } c.fillStyle = '#4A2620'; var w = wide || 14; c.fillRect(R(x) - w - 14, GY - 1, w + 22, 2); c.fillRect(R(x) - w + 2, GY - 2, w + 10, 1); c.fillStyle = '#3A1C18'; c.fillRect(R(x) - 6, GY - 1, 14, 2); }   // a long flat shadow away from the sun (to the left), solid
  function drawFoe(c, f, g, t) {
    if (f.inBrig) return; if (f.hideAfter && g >= f.hideAfter) return; if (f.glassed && S.glass && g >= S.glass.PUNCH) return; var p = f.posAt(g); if (f.drag && f.drag.pos().y > GY + 30) return; if (f.death && !f.lies && g >= f.death.g && p.y > WL + 2) return;
    var anim = 'idle', tick = ((Math.floor(g / 100 + f.x0) % 8) + 8) % 8, sx = f.sc, sy = f.sc, mode = f.vari ? 'brute' : S.sea === 2 ? '' : 'back', last = null, i, flip = true;
    if (p.kind === 'hop') { anim = p.u < 0.5 ? 'jump' : 'fall'; tick = 0; }
    else if (p.kind === 'walk' || p.kind === 'step') { anim = 'walkin'; tick = Math.floor(g / 60); }
    else if (p.kind === 'stand' && p.after < 70 && p.last === 'hop') { anim = 'land'; tick = 0; sx *= 1.08; sy *= 0.92; }
    else if (p.kind === 'stand' && f.slot > 0) { anim = 'crouch'; tick = Math.floor(g / 300) & 1; }
    if (f.cap && f.wait && p.kind === 'stand') { anim = 'crouch'; tick = Math.floor(g / 260) & 1; }
    for (i = 0; i < f.hits.length; i++) if (g >= f.hits[i].g) last = f.hits[i];
    if (last) { var ha = g - last.g; if (ha < 200) { anim = 'hit'; tick = ha < 100 ? 1 : 2; if (!f.big) { sx *= 1 - 0.14 * Math.max(0, 1 - ha / 90); sy *= 1 + 0.08 * Math.max(0, 1 - ha / 90); } }
      var lastKill = f.death && last.g === f.death.g; if (last.T !== null && t - last.T < (lastKill ? 45 : 35)) mode = 'flash'; }
    if (f.death && g >= f.death.g) { if (f.lies) { var da = g - f.death.g; anim = 'defeated'; tick = Math.min((f.defLen || P.len(f.h, 'defeated')) - 1, 2 + Math.floor(da / 90)); } else { anim = 'hurt_air'; tick = g - f.death.g < 100 ? 0 : 1; thrownTrail(c, f, g); } }
    if (f.wait && !f.cap) mode = S.sea === 2 ? '' : 'back';
    if (!f.death && p.y >= GY - 1) shadow(c, p.x, GY, f.big ? 24 : 12);
    else if (!f.death && (Math.abs(p.y - PLK.y) < 1.5 || Math.abs(p.y - RAIL) < 1.5)) { c.fillStyle = '#4A2620'; c.fillRect(R(p.x) - 12, R(p.y) - 1, 22, 2); }   // a shadow on the plank or the rail cap he stands on
    if (f.lies && f.drag) shadow(c, p.x, GY, 18);
    fig(c, f.h, { anim: anim, tick: tick, x: p.x, y: p.y, flip: flip, sx: sx, sy: sy, rot: p.rot, mode: mode });
  }
  /* a thrown boarder: two after-images along his arc and speed lines behind him, so a frozen frame still reads as "flying off" */
  function thrownTrail(c, f, g) {
    var a = g - f.death.g; if (a < 30) return;
    var q0 = f.posAt(g - 70); fig(c, f.h, { anim: 'hurt_air', tick: 1, x: q0.x, y: q0.y, flip: true, sx: f.sc, sy: f.sc, mode: 'tint:#5A2448:0.85' });   // one dark after-image, not a smear
    var p = f.posAt(g), p2 = f.posAt(g - 40), vx = p.x - p2.x, vy = p.y - p2.y, n = Math.max(1, Math.sqrt(vx * vx + vy * vy)); vx /= n; vy /= n;
    c.fillStyle = COL.pale; for (var k = 0; k < 4; k++) { var ox = -vy * (k * 7 - 10), oy = vx * (k * 7 - 10) - 28, L2 = 10 + (k % 2) * 6; pline(c, p.x + ox - vx * 18, p.y + oy - vy * 18, p.x + ox - vx * (18 + L2), p.y + oy - vy * (18 + L2), 1); }
  }
  function drawWaiting(c) {   // the next boarder waits crouched on the far end of the plank, in full view, his shadow on the board (he climbed over their rail to get there)
    var s = S.ship; if (!s || s.state !== 'locked' || !plankDown() || s.sent >= s.crew) return;
    if (!s.next) s.next = { id: (s.wait[0] || newSpec(s, s.sent)).id, T0: S.T };
    var a = S.T - s.next.T0, h = foeH(s.next.id), u = clamp(a / 260, 0, 1), x = lerp(EX + 30, PLK.x1 - 8, u), y = lerp(GY + 6, PLK.y, u) - Math.sin(Math.PI * u) * 10;
    if (u >= 1) { c.fillStyle = '#4A2620'; c.fillRect(R(x) - 12, PLK.y - 1, 22, 2); }
    fig(c, h, { anim: u < 1 ? (u < 0.5 ? 'jump' : 'fall') : 'crouch', tick: u < 1 ? 0 : Math.floor(S.T / 300) & 1, x: x, y: y, flip: true, mode: S.sea === 2 ? '' : 'back' });
  }

  /* ============================================================ the renderer */
  var DEPTH = null;
  function renderWorld() {
    var g = S.G, t = S.T, c = X;
    c.setTransform(1, 0, 0, 1, 0, 0);
    drawSkySea(c);
    var dl = darkLv(); if (dl) { c.fillStyle = 'rgba(6,8,30,' + (dl * 0.15).toFixed(2) + ')'; c.fillRect(0, 0, WW, WH); }   // the night falls in four solid steps
    // their ships (the wreck sinking in front of the one sliding in), then the crew waiting on the live one, then its bulwark over their feet
    if (S.ship && S.ship.state === 'slide') drawEnemy(c, S.ship, 'body');
    if (S.wreck && S.wreck !== S.ship) drawEnemy(c, S.wreck, 'body');
    if (S.ship && S.ship.state !== 'slide') drawEnemy(c, S.ship, 'body');
    S.foes.forEach(function (f) { if (f.cap && f.wait && f.base(g).kind !== 'hop' && f.posAt(g).y >= GY - 1 && f.posAt(g).x > PLK.x1 - 4) drawFoe(c, f, g, t); });
    if (S.ship && S.ship.state !== 'slide') drawEnemy(c, S.ship, 'rail');
    drawMawBack(c);
    c.fillStyle = '#FFC0A0'; for (var x = R(hullR(WL)) - 4; x < WW; x += 2) c.fillRect(x, WL + R(Math.sin(x / 11 + t / 380) * 1.2), 2, 1);
    // our ship
    c.drawImage(IMG.shipBack, 0, 0); c.drawImage(IMG.sails[Math.floor(t / 520) & 1], 0, 0);
    drawLanternsAndLife(c);
    S.coins.forEach(function (cn) { var p = coinAt(cn); if (p && p.ph === 'fall') coin(c, p, cn); });
    var m = S.meal.st; if (m) { var mp = mealPos(t - m.T0); if (mp && !mp.air) meal(c, mp); }
    ['bunks', 'galley', 'guns'].forEach(function (rm) { var R0 = ROOMR[rm], dn = S.job.done[rm], fa = dn ? t - dn : -1;
      if (!dn) { c.fillStyle = 'rgba(14,6,26,0.34)'; c.fillRect(R0.x0, R0.y0, R0.x1 - R0.x0, R0.y1 - R0.y0); }
      else if (fa < 900) { c.fillStyle = 'rgba(255,214,140,' + (0.45 * (1 - fa / 900)).toFixed(2) + ')'; c.fillRect(R0.x0, R0.y0, R0.x1 - R0.x0, R0.y1 - R0.y0); } });   // the room LIGHTS UP when its job is bought
    c.drawImage(IMG.shipFront, 0, 0); drawTally(c);
    // the sea seen through: below the water line our cut-open hull is tinted (a see-through frame), with foam along the line on both hulls
    foamLine(c, R(hullL(WL)) - 14, R(hullL(WL)) + 2, 0); foamLine(c, R(hullR(WL)) - 3, R(hullR(WL)) + 14, 2); if (S.ship && S.ship.state !== 'sinking') foamLine(c, shipX(S.ship) + 8, shipX(S.ship) + S.ship.L.len + 4, 1);   // foam where the water meets both hulls (the cut-open rooms stay dry; this statement had been swallowed by a comment since fix round 1)
    // the lookout in the crow's nest: points and shouts "!" when a captain is about to cross
    var look = t - (S.lookT || -9999) < 2200; small(c, CREWH.lookout, look ? 'wave' : (Math.floor(t / 2600) % 3 === 2 ? 'wave' : 'idle'), Math.floor(t / (look ? 140 : 260)), NEST.x - 2, NEST.y + 1, false);
    c.fillStyle = COL.ink; c.fillRect(NEST.x - 12, NEST.y + 1, 25, 6); c.fillStyle = COL.wood; c.fillRect(NEST.x - 11, NEST.y + 2, 23, 4); c.fillStyle = '#C08048'; c.fillRect(NEST.x - 11, NEST.y + 2, 23, 1);
    // the navigator at the wheel on the poop deck
    c.fillStyle = COL.ink; c.fillRect(103, 112, 3, 18); ring(c, 104, 110, 8, 2); c.fillStyle = COL.wood; ring(c, 104, 110, 7, 1); c.fillStyle = COL.gold; c.fillRect(103, 109, 3, 3);
    small(c, CREWH.nav, 'idle', Math.floor(t / 300), 92, 130, false);
    drawPlank(c); drawWaiting(c); drawBarrelWorld(c);
    // the fight
    S.tints = S.tints.filter(function (tn) { return t - tn.T0 < tn.dur; }); S.tints.forEach(function (tn) { var ra = t - tn.T0, k = ra < 60 ? 1 : 1 - (ra - 60) / (tn.dur - 60); c.globalAlpha = clamp(tn.a * k, 0, 1); c.fillStyle = tn.col; c.fillRect(0, 0, WW, WH); c.globalAlpha = 1; });   // a skill's screen tint (COMMON 32), under the fighters and the shape
    S.drags.forEach(function (d) { d.who.forEach(function (id, k) { var cp = d.crewPos(k); if (cp) small(c, CREWH[id], cp.anim, Math.floor(t / 140), cp.x, cp.y, cp.flip); }); });
    S.foes.forEach(function (f) { if (f.lies) drawFoe(c, f, g, t); });
    S.foes.forEach(function (f) { if (!f.lies && !(f.cap && f.wait && f.posAt(g).x > PLK.x1 - 4 && f.posAt(g).y >= GY - 1) && f.slot !== 0) drawFoe(c, f, g, t); });
    var mp3 = matePos(); if (mp3) { shadow(c, mp3.x, mp3.y); fig(c, CREWH.tide, { anim: mp3.anim, tick: mp3.tick, x: mp3.x, y: mp3.y, mode: 'sun' }); }
    var hpos = drawHero(c, g); S.heroAt = hpos;
    S.foes.forEach(function (f) { if (!f.lies && f.slot === 0 && !(f.cap && f.wait && f.posAt(g).x > PLK.x1 - 4)) drawFoe(c, f, g, t); });
    S.fx.forEach(function (f) { drawFx(c, f, g); });
    S.bfx.forEach(function (f) { drawFx(c, f, t); });
    (S.balls || []).forEach(function (b) { var p = ballPos(b), pq = ballPos({ T0: b.T0 + 60, dur: b.dur, maw: b.maw, x1: b.x1, y1: b.y1, s: b.s, lx: b.lx, ly: b.ly }); c.fillStyle = COL.pale; pline(c, pq.x, pq.y, p.x, p.y, 1); c.fillStyle = COL.ink; disc(c, p.x, p.y, 3); c.fillStyle = '#6A6676'; c.fillRect(R(p.x) - 1, R(p.y) - 1, 1, 1); });
    S.coins.forEach(function (cn) { var p = coinAt(cn); if (p && p.ph !== 'fall') coin(c, p, cn); });
    drawMawFront(c); drawRollWorld(c);
    if (S.sea === 3) { var rr4 = rng(Math.floor(t / 70)); c.fillStyle = '#8AA0C0'; for (var ri = 0; ri < 70; ri++) { var rx4 = rr4() * (WW + 60), ry4 = rr4() * WH; c.fillRect(R(rx4 - ry4 * 0.25), R(ry4), 1, 4); } if (t % 5200 < 90) { c.globalAlpha = 0.28; c.fillStyle = '#E8F0FF'; c.fillRect(0, 0, WW, WH); c.globalAlpha = 1; } }   // SEA 3: rain, and lightning every ~5 s
    if (m) { var mp2 = mealPos(t - m.T0); if (mp2 && mp2.air) meal(c, mp2); }
    // a flash: a see-through colour over the world for a few frames (no dither)
    S.flashes.forEach(function (fl) { var ra = t - fl.T0; if (ra >= 0 && ra < fl.dur) { c.fillStyle = fl.col; c.globalAlpha = fl.a * (1 - ra / fl.dur); c.fillRect(0, 0, WW, WH); c.globalAlpha = 1; } });
  }
  function coin(c, p, cn) { var sp = (Math.floor((S.T + cn.T0) / 90) & 3), x = R(p.x), y = R(p.y), w = sp === 1 ? 1 : sp === 3 ? 2 : 3;   // a round coin that spins (its width breathes)
    c.fillStyle = COL.ink; c.fillRect(x - w + 1 - 1, y - 3, 2 * w - 1 + 2, 5); c.fillRect(x - w + 1, y - 4, 2 * w - 1, 7); c.fillStyle = COL.goldD; c.fillRect(x - w + 1, y - 3, 2 * w - 1, 5); c.fillStyle = cn.big ? COL.goldL : COL.gold; c.fillRect(x - w + 1, y - 3, Math.max(1, 2 * w - 2), 4); c.fillStyle = COL.pale; c.fillRect(x - w + 1, y - 3, 1, 1); }
  function meal(c, p) { var x = R(p.x), y = R(p.y), t = S.T; c.fillStyle = '#C86A2A'; disc(c, x, y + 1, 7); c.fillStyle = '#FFD06A'; disc(c, x, y + 1, 5); c.fillStyle = COL.ink; c.fillRect(x - 6, y + 1, 13, 4); c.fillStyle = '#E8E0D0'; c.fillRect(x - 5, y + 1, 11, 3); c.fillStyle = '#B8A890'; c.fillRect(x - 4, y + 3, 9, 1); c.fillStyle = '#FF8A3C'; c.fillRect(x - 3, y - 1, 7, 2); c.fillStyle = '#FFF4D8'; for (var i = 0; i < 3; i++) { var q = ((t / 500) + i / 3) % 1; c.fillRect(x - 3 + i * 3, R(y - 3 - q * 8), 1, 2); } }

  /* the world through the camera: pixel art scaled to a non-whole factor would make uneven pixels, so it is drawn at the next whole factor and
     then scaled down smoothly (even pixels, soft edges by a fraction of a pixel) */
  function present(rect, dx, dy, dw, dh) {
    var s = dh / rect.h, k = Math.ceil(s - 0.02), sx0 = Math.floor(rect.x), sy0 = Math.floor(rect.y), sw = Math.min(WW - sx0, Math.ceil(rect.w) + 2), sh = Math.min(WH - sy0, Math.ceil(rect.h) + 2);
    if (Math.abs(s - Math.round(s)) < 0.02) { D.imageSmoothingEnabled = false; D.drawImage(wc, sx0, sy0, sw, sh, dx + (sx0 - rect.x) * s, dy + (sy0 - rect.y) * s, sw * s, sh * s); return; }
    var need = [sw * k, sh * k]; if (!SUP || SUP.width < need[0] || SUP.height < need[1]) { SUP = mk(Math.max(need[0], SUP ? SUP.width : 0), Math.max(need[1], SUP ? SUP.height : 0)); SUPG = SUP.getContext('2d'); }
    SUPG.imageSmoothingEnabled = false; SUPG.clearRect(0, 0, need[0], need[1]); SUPG.drawImage(wc, sx0, sy0, sw, sh, 0, 0, need[0], need[1]);
    D.imageSmoothingEnabled = true; D.imageSmoothingQuality = 'high'; D.drawImage(SUP, 0, 0, need[0], need[1], dx + (sx0 - rect.x) * s, dy + (sy0 - rect.y) * s, sw * s, sh * s);
    D.imageSmoothingEnabled = false;
  }
  var VIEWRECT = null, STRIP = null;
  function render() {
    var t = S.T; S.texts = [];
    var ox = 0, oy = 0;
    S.shakes.forEach(function (s) { var ra = t - s.T0; if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * (idx & 1 ? -1 : 1)); if (s.dir !== 'x') oy += R(s.amp * (s.dir === 'y' ? 1 : 0.6) * fall * ((idx >> 1) & 1 ? 1 : -1)); });
    if (S.reduce) { ox = clamp(ox, -1, 1); oy = clamp(oy, -1, 1); }
    renderWorld();
    var c = S.cam, Wd = disp.width, Hd = disp.height;
    D.setTransform(1, 0, 0, 1, 0, 0); D.fillStyle = '#120A18'; D.fillRect(0, 0, Wd, Hd);
    if (S.layout === 'split') {
      var topH = Math.round(Hd * 0.6), r1 = { x: c.cx - c.w / 2 + ox, y: c.cy - c.h / 2 + oy, w: c.w, h: c.h };
      present(r1, 0, 0, Wd, topH); VIEWRECT = { x: r1.x, y: r1.y, s: topH / r1.h, dy: 0 };
      var bh = Hd - topH, sh2 = 112, sw2 = sh2 * Wd / bh, r2 = { x: clamp(238 - sw2 / 2, 0, WW - sw2), y: T1 - 6, w: sw2, h: sh2 };
      present(r2, 0, topH, Wd, bh); STRIP = { x: r2.x, y: r2.y, s: bh / r2.h, dy: topH };
      D.fillStyle = COL.ink; D.fillRect(0, topH - Math.round(2 * DPR), Wd, Math.round(4 * DPR)); D.fillStyle = '#C98A1C'; D.fillRect(0, topH - Math.round(1 * DPR), Wd, Math.max(1, Math.round(DPR)));
    } else {
      var rr = { x: c.cx - c.w / 2 + ox, y: c.cy - c.h / 2 + oy, w: c.w, h: c.h };
      present(rr, 0, 0, Wd, Hd); VIEWRECT = { x: rr.x, y: rr.y, s: Hd / rr.h, dy: 0 }; STRIP = null;
    }
    drawHud();
  }
  function w2s(x, y, strip) { var V = strip && STRIP ? STRIP : VIEWRECT; return { x: (x - V.x) * V.s, y: (y - V.y) * V.s + V.dy }; }   // world art px -> display px
  function w2h(x, y, strip) { var p = w2s(x, y, strip); return { x: p.x / KD, y: p.y / KD }; }   // world art px -> HUD art px

  /* ============================================================ HUD (fixed size: never zooms) */
  var NB = 16, BTN = null, VB = 18;
  var WORD = 9, ROWGAP = 7;   // the word under each button (9 HUD px: 15 CSS px cap height on a 844 x 390 phone)
  function rowY() { var G0 = FRAMES.geo(NB); return HS.y1 - G0.B - G0.L - WORD - 1; }
  function skillXY(i) { var G0 = FRAMES.geo(NB), n = 5, x0 = HS.x1 - n * G0.B - (n - 1) * ROWGAP - 3; return { x: x0 + (i + 1) * (G0.B + ROWGAP), y: rowY(), B: G0.B }; }   // slot 0 is the BUY button (the next room's job, later the ship's wheel), then the four skills
  function wheelXY() { var G0 = FRAMES.geo(NB), n = 5, x0 = HS.x1 - n * G0.B - (n - 1) * ROWGAP - 3; return { x: x0, y: rowY(), B: G0.B }; }
  var TXC = {};
  function textOn(s, x, y, size, col, align) {   // HUD art px; drawn sharp on the display canvas in the pixel font. Each (word, size, colour) is drawn ONCE into its own canvas (a text image in Roblox), then only placed
    var fs = R(size * KD), key = s + '|' + fs + '|' + col, im = TXC[key];
    if (!im) { var o = Math.max(2, R(fs / 12)), g0 = mk(4, 4).getContext('2d'); g0.font = fs + "px 'Jersey 25', monospace"; var tw = Math.ceil(g0.measureText(s).width) + 2 * o + 4, th = fs + 2 * o + 4;
      im = mk(tw, th); var g = im.getContext('2d'); g.font = fs + "px 'Jersey 25', monospace"; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = COL.ink;
      [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { g.fillText(s, o + 2 + d[0], th / 2 + d[1]); }); g.fillStyle = col; g.fillText(s, o + 2, th / 2);
      if (document.fonts && document.fonts.check && document.fonts.check(fs + "px 'Jersey 25'")) TXC[key] = im; }
    var X0 = x * KD, Y0 = y * KD, ax = align === 'left' ? 0 : align === 'right' ? 1 : 0.5;
    D.drawImage(im, R(X0 - (im.width - 4 - 2 * Math.max(2, R(fs / 12))) * ax - Math.max(2, R(fs / 12)) - 2), R(Y0 - im.height / 2));
    S.texts.push(s); noteText(size * 0.62);
  }
  function drawHud() {
    var c = L, t = S.T; c.clearRect(0, 0, HW, HH); S.bigLate = [];
    drawGlass(c);
    // damage numbers: placed through the camera, never scaled by it
    S.nums.forEach(function (n) { var a = S.G - n.g0, life = n.life || 600; if (a < 0 || a > life) return; if (a > life - 140 && (Math.floor(a / 40) & 1)) return; var phone = HH <= 144, s = n.big ? 4 + (a < 45 ? 1 : 0) : (n.s >= 4 || n.crit ? (phone ? 2 : 3) : 2) + (a < 45 ? 1 : 0);
      if (n.hud) { var gc = glassAt(); S.bigLate.push([n.v, gc.x, gc.y - 52 - R(eo(a / 200) * 6), s, n.col, n.shade]); return; }
      var to = w2h(n.x + a * 0.012, n.y - 10 * eo(a / 120)), from = w2h(n.hx, n.hy), q = eo(a / 90), px2 = lerp(from.x, to.x, q), py2 = lerp(from.y, Math.max(HS.y0 + 46, to.y - s * 2.5), q);
      if (n.big && !n.low) { var hw2 = n.v.length * 2 * s + 2; px2 = clamp(px2, (S.goalR || 0) + hw2 + 4, HW - 74 - hw2); py2 = lerp(from.y, Math.max(HS.y0 + 8, to.y - s * 5), q); }   // a big number goes up into the free sky between the goal and the counter, never over the room signs   // the number bursts OUT of the hit spark on the enemy and rises (never reads as a timer)
      if (n.big) S.bigLate.push([n.v, px2, py2, s, n.col, n.shade]); else digits(c, n.v, px2, py2, s, n.col, n.shade, true); });
    // the lookout's "!" over the crow's nest (and over their cabin door) while a captain gets ready
    if (t - (S.lookT || -9999) < 2200 && (Math.floor((t - S.lookT) / 160) & 1) === 0) { var pl = w2h(NEST.x + 4, NEST.y - 30); bang(c, pl.x, Math.max(HS.y0 + 34, pl.y)); }
    // YOU + arrow over the hero for the first two seconds
    S.late = [];
    if (t < KN.youMs + 500 && !(t > KN.youMs && (Math.floor(t / 90) & 1))) { var hp = S.heroAt || { x: HX, y: GY }, yp = w2h(hp.x + 1, hp.y - 58), yb = R(Math.sin(t / 160) * 1.5);   // YOU directly over his head: a small dark plate, the word, an arrow down to him
      c.fillStyle = COL.ink; c.fillRect(R(yp.x) - 13, R(yp.y) - 21 + yb, 27, 12); c.fillStyle = '#3A2E10'; c.fillRect(R(yp.x) - 12, R(yp.y) - 20 + yb, 25, 10); youArrow(c, yp.x, yp.y - 8 + yb); S.late.push(['YOU', yp.x, yp.y - 15 + yb, 10, COL.goldL]); S.youShown = true; }
    drawSigns(c); drawGoal(c); drawCounter(c); drawButtons(c); drawViews(c); drawHudCoins(c); drawRoomPop(c); drawOpenHud(c); drawMawHud(c); drawTip(c); drawRollHud(c); drawStronger(c); drawSeaPlate(c); drawChart(c); drawRoomHint(c); drawSwapLine(c); drawSay(c);
    S.heals = (S.heals || []).filter(function (h) { return t - h.T < 1200; });
    (S.hullNums || []).forEach(function (h) { var a2 = t - h.T; if (a2 > 1100) return; var p2 = w2h(h.x, h.y - 8); S.late.push([String(h.v), p2.x, Math.min(p2.y, rowY() - 22) - R(eo(a2 / 400) * 10), 12, COL.fire]); });
    (S.heals || []).forEach(function (h) { var a2 = t - h.T; if (a2 > 1100) return; var p2 = w2h(h.x, h.y); S.late.push(['+' + h.v, p2.x, p2.y - R(eo(a2 / 400) * 8), 12, '#7CF29A']); });
    if (S.bountyPop && t - S.bountyPop.T < 1300) { var bp = signXY('brig'), a3 = t - S.bountyPop.T; S.late.push(['+' + S.bountyPop.v, bp.x, bp.y - 12 - R(eo(a3 / 400) * 8), 12, COL.goldL]); }
    D.setTransform(1, 0, 0, 1, 0, 0); D.imageSmoothingEnabled = false; D.drawImage(lo, 0, 0, HW, HH, 0, 0, HW * KD, HH * KD);
    S.late.forEach(function (q) { textOn(q[0], q[1], q[2], q[3], q[4], q[5]); });
    if (S.bigLate.length) { D.setTransform(KD, 0, 0, KD, 0, 0); S.bigLate.forEach(function (q) { digits(D, q[0], q[1], q[2], q[3], q[4], q[5], true); }); D.setTransform(1, 0, 0, 1, 0, 0); }   // a skill's big number sits above the room signs and the plates
    if (S.shout && t - S.shout.T0 < 850) { var a = t - S.shout.T0, xs = a < 90 ? lerp(-60, HW / 2, eo(a / 90)) : a > 700 ? lerp(HW / 2, HW + 90, ei((a - 700) / 150)) : HW / 2; textOn(S.shout.txt, xs, R(HH * 0.36), a > 90 && a < 150 ? 17 : 15, S.shout.col); }
    S.wordsNow = countWords(); if (S.wordsNow > (S.wordsMax || 0)) S.wordsMax = S.wordsNow;
  }
  /* FOURTH WALL on the HUD (the glass of YOUR screen): the foe flies at you, smacks the glass, spiderweb cracks, he slides down and drops out, the cracks heal into a point */
  function glassAt() { var q = S.glass; if (q && q.maw && S.maw) { var e = w2h(S.maw.eye.x, S.maw.eye.y); return { x: R(e.x), y: R(e.y) }; } return { x: R(HW * 0.6), y: R(HH * 0.46) }; }
  function cracks(X, cx0, cy0, u, seed, L0) { var rr = rng(seed), n = 10, i, j; for (i = 0; i < n; i++) { var an = i / n * Math.PI * 2 + rr() * 0.4, Lm = L0 * (0.6 + rr() * 0.5) * u, x = cx0, y = cy0, segs = 5;
      for (j = 0; j < segs; j++) { var a2 = an + (rr() - 0.5) * 0.5, l2 = Lm / segs, nx = x + Math.cos(a2) * l2, ny = y + Math.sin(a2) * l2; X.fillStyle = '#0A1226'; pline(X, x + 1, y + 1, nx + 1, ny + 1, 1); X.fillStyle = j < 2 ? '#FFFFFF' : '#C8F4FF'; pline(X, x, y, nx, ny, 1); x = nx; y = ny; } }
    [L0 * 0.16, L0 * 0.34].forEach(function (r0, k) { var r1 = r0 * u; if (r1 < 4) return; var pts = [], m = 12; for (i = 0; i <= m; i++) { var a = i / m * Math.PI * 2, rr2 = r1 * (0.8 + 0.4 * ((i * 7 + k * 3) % 5) / 5); pts.push([cx0 + Math.cos(a) * rr2, cy0 + Math.sin(a) * rr2 * 0.8]); } for (i = 0; i < m; i++) { if ((i + k) % 3 === 0) continue; X.fillStyle = '#0A1226'; pline(X, pts[i][0] + 1, pts[i][1] + 1, pts[i + 1][0] + 1, pts[i + 1][1] + 1, 1); X.fillStyle = '#C8F4FF'; pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1); } });
    X.fillStyle = '#FFFFFF'; X.fillRect(R(cx0) - 2, R(cy0) - 2, 5, 5); }
  function drawGlass(c) {
    var q = S.glass; if (!q) return; var g = S.G; if (g > q.HEAL1 + 200) { S.glass = null; return; } if (g < q.PUNCH) return;
    var gc = glassAt(), f = q.foe;
    if (f && g < q.DROP + 160) {
      var img, k, x, y, sx = 1, sy = 1;
      if (g < q.SMACK) { var u = clamp((g - q.PUNCH) / (q.SMACK - q.PUNCH), 0, 1), from = w2h(q.x0, GY - 30), s0 = VIEWRECT.s / KD; k = lerp(s0, HH >= 180 ? 2 : 1, eo(u)); x = lerp(from.x, gc.x, eo(u)); y = lerp(from.y, gc.y, eo(u)) - Math.sin(Math.PI * u) * 14; img = spr(f.h, 'tumble', Math.floor(g / 50) & 3, true, '', '');
        c.fillStyle = MYTHL; for (var i = 0; i < 8 && u > 0.4; i++) { var an = i * 0.785, r0 = 34 + (g % 40); pline(c, gc.x + Math.cos(an) * r0, gc.y + Math.sin(an) * r0 * 0.6, gc.x + Math.cos(an) * (r0 + 16), gc.y + Math.sin(an) * (r0 + 16) * 0.6, 1); } }
      else { var sl = g < q.SLD ? ei((g - q.SMACK) / (q.SLD - q.SMACK)) * 22 : 22 + Math.pow((g - q.SLD) / 100, 2) * 70; k = HH >= 180 ? 2 : 1; x = gc.x; y = gc.y + R(sl); img = spr(f.h, 'hit', 2, true, '', g < q.SMACK + 50 ? 'flash' : ''); if (g < q.SMACK + 70) { sx = 1.18; sy = 0.84; } }
      c.save(); c.translate(R(x), R(y)); c.scale(k * sx, k * sy); c.drawImage(img, -100, -100); c.restore();
    }
    var hu = 0; if (g >= q.SMACK) { hu = 0.6 + 0.4 * eo(clamp((g - q.SMACK) / 70, 0, 1)); if (g >= q.HEAL0) hu *= 1 - eo(clamp((g - q.HEAL0) / (q.HEAL1 - q.HEAL0), 0, 1)); }
    if (hu > 0.02) { c.fillStyle = 'rgba(200,244,255,0.10)'; c.fillRect(0, 0, HW, HH); cracks(c, gc.x, gc.y, hu, q.seed, HH * 0.62); }
    else if (g >= q.HEAL1 && g < q.HEAL1 + 160) { c.fillStyle = COL.pale; pline(c, gc.x - 6, gc.y, gc.x + 6, gc.y, 1); pline(c, gc.x, gc.y - 6, gc.x, gc.y + 6, 1); }
  }
  /* THE GOAL (COMMON 29, judged: G3 of core/goal won): a NUMBER with a word, always on screen. "SHIP 2/6" with the flagship captain's face at the 6, "BOSS IN 4" under it.
     The number flips when the next ship slides in. Lifted from core/goal goalNumber(). */
  var VOY = 6;
  var TWC = {};
  function textW(s2, size) { var k = s2 + '|' + size + '|' + KD, v = TWC[k]; if (v !== undefined) return v; D.font = R(size * KD) + "px 'Jersey 25', monospace"; v = D.measureText(s2).width / KD; if (document.fonts && document.fonts.check(R(size * KD) + "px 'Jersey 25'")) TWC[k] = v; return v; }
  function drawGoal(c) {
    if (S.stronger || S.choice) return;   // the plates own the screen
    var n = ((Math.max(1, S.shipN || 1) - 1) % VOY) + 1, ga = S.T - (S.goalT || -9999), fresh = ga >= 0 && ga < 500, ds = 3, numS = String(n), totS = '/' + VOY;
    var gw = S.sea >= 2 ? 'SEA ' + S.sea + '  SHIP' : 'SHIP', ws = textW(gw, 15), dw = numS.length * 4 * ds + 12 + 3 * ds, face = 20, wTot = ws + 5 + dw + 4 + face;
    var cx = R(HS.x0 + 6 + wTot / 2), x0 = R(cx - wTot / 2) - 6, x1 = R(cx + wTot / 2) + 6, y0 = HS.y0 - 2, y1 = y0 + 22; S.goalR = x1; S.goalRect = [x0, y0, x1, y1];
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); c.fillStyle = fresh ? '#3A2E10' : '#131C40'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = fresh && (Math.floor(ga / 70) & 1) ? COL.goldL : '#C98A1C'; c.fillRect(x0, y0, x1 - x0, 1); c.fillRect(x0, y1 - 1, x1 - x0, 1); c.fillRect(x0, y0, 1, y1 - y0); c.fillRect(x1 - 1, y0, 1, y1 - y0);
    S.late.push([gw, x0 + 6, y0 + 11, 15, COL.pale, 'left']);
    var dx = x0 + 6 + ws + 5, dy = y0 + 4;
    if (fresh && ga < 320 && n > 1) { c.save(); c.beginPath(); c.rect(dx - 2, y0 + 1, numS.length * 12 + 2, 20); c.clip(); digits(c, String(n - 1), dx, dy - R(eo(ga / 160) * 20), ds, COL.pale, COL.cyan, false); digits(c, numS, dx, dy + R((1 - eo(ga / 320)) * -18), ds, COL.goldL, COL.gold, false); c.restore(); }
    else digits(c, numS, dx, dy, ds, fresh ? COL.goldL : COL.pale, fresh ? COL.gold : COL.cyan, false);
    var sx0 = dx + numS.length * 4 * ds; c.fillStyle = COL.ink; pline(c, sx0 + 8, dy - 1, sx0 + 1, dy + 15, 5); c.fillStyle = COL.pale; pline(c, sx0 + 8, dy, sx0 + 2, dy + 14, 2);   // a clean slash
    digits(c, String(VOY), sx0 + 12, dy, ds, '#FF9A8A', COL.red, false);
    var fx = dx + dw + 4, bnow = n === VOY; c.drawImage(FRAMES.ic('boss', 20), fx, y0 + 1 + (bnow && (Math.floor(S.T / 200) & 1) ? -1 : 0));
    var left = VOY - n;
    if (left > 0) { var big = fresh && ga < 350; S.late.push(['BOSS IN ' + left, cx, y1 + 9 - (big ? 1 : 0), big ? 17 : 15, big ? COL.goldL : '#FFB0A0']); }
    else S.late.push([S.finale ? 'SEA KING' : 'BOSS', cx, y1 + 9, 17, (Math.floor(S.T / 200) & 1) ? COL.red : '#FF9A8A']);
    if (S.voyDone && S.T - S.voyDone < KN.maw.doneMs + 200) { var va = S.T - S.voyDone, vw = R(textW('VOYAGE ' + S.voyage + ' DONE', 17)) + 16, vx0 = x0, vy0 = y0; c.fillStyle = COL.ink; c.fillRect(vx0 - 1, vy0 - 1, Math.max(vw, x1 - x0) + 2, 36); c.fillStyle = '#3A2E10'; c.fillRect(vx0, vy0, Math.max(vw, x1 - x0), 34); c.fillStyle = (Math.floor(va / 120) & 1) && va < 900 ? COL.goldL : COL.gold; c.fillRect(vx0, vy0, Math.max(vw, x1 - x0), 1); c.fillRect(vx0, vy0 + 33, Math.max(vw, x1 - x0), 1);
      S.late = S.late.filter(function (q) { return !(/SHIP$/.test(q[0]) || /^BOSS|^SEA KING/.test(q[0])); }); S.late.push(['VOYAGE ' + S.voyage + ' DONE', vx0 + Math.max(vw, x1 - x0) / 2, vy0 + 17, va < 120 ? 19 : 17, COL.goldL]); }   // the goal display: VOYAGE n DONE, then voyage n+1 starts at SHIP 1/6
  }
  function countWords() { var n = 0; S.texts.forEach(function (s) { n += s.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length; }); return n; }
  function bang(c, x, y) { x = R(x); y = R(y); c.fillStyle = COL.ink; c.fillRect(x - 6, y - 9, 13, 19); c.fillStyle = '#E8402C'; c.fillRect(x - 5, y - 8, 11, 17); c.fillStyle = COL.ink; c.fillRect(x - 1, y - 6, 3, 9); c.fillRect(x - 1, y + 5, 3, 3); c.fillStyle = '#FFF4D8'; c.fillRect(x - 1, y - 6, 3, 8); c.fillRect(x - 1, y + 5, 3, 2); noteText(17); }
  function youArrow(c, x, y) { var M = ['kkkkkkkkk', 'kgggggggk', '.kgggggk.', '..kgggk..', '...kgk...', '....k....']; x = R(x); y = R(y); for (var r = 0; r < M.length; r++) for (var q = 0; q < 9; q++) { var ch = M[r][q]; if (ch === '.') continue; c.fillStyle = ch === 'k' ? COL.ink : COL.gold; c.fillRect(x - 4 + q, y + r, 1, 1); } }
  function drawCounter(c) {
    var bigb = S.T - S.bump < 120, s = 3, str = String(S.coinTotal), I = FRAMES.ic('coin', 16), cx = HS.x1 - 16, cy = HS.y0;
    c.drawImage(I, cx, cy + (bigb ? -1 : 0));
    digits(c, str, cx - 5 - str.length * 4 * s + s, cy + 1 + (bigb ? -1 : 0), s, bigb ? COL.pale : COL.gold, bigb ? COL.goldL : COL.goldD, false);
  }
  /* THE ROW: five buttons, ONE word under each (fix round 1). Three states you cannot mix up:
     READY = bright icon, gold rim, a gentle gold pulse . CHARGING = bright icon, bronze rim, a cyan fill rising from the bottom (never dark)
     LOCKED / CAN'T AFFORD (the buy button) = grey icon, its PRICE and a coin on top; the price turns gold and the button gold when you can pay. */
    function rowWord(x, B, w, col) { S.late.push([w, x + B / 2, rowY() + B + FRAMES.geo(NB).L + WORD / 2 + 1, WORD, col]); }
  function drawButtons(c) {
    if (S.stronger) { S.plateR = null; return; }   // the scroll covers the row
    S.tapOn = null; var blink = Math.floor(S.T / 260) & 1, pulse = (Math.sin(S.T / 260) + 1) / 2;
    var wp = wheelXY(), wpr = S.T - (S.press.wheel || -9999) < 140, nx = nextJob(), bu = S.job.buy;
    {   // THE HIRE BUTTON (brief 051): always the crew icon and the word HIRE (players read CREW as a crew list); its price line names what comes next (GUNS 20, GALLEY 60, BUNKS 140), then MAX, bright. Never grey.
      var jb = bu ? bu.j : nx, aff = !!nx && !bu && S.coinTotal >= nx.price;
      if (aff) { c.fillStyle = 'rgba(255,214,90,' + (0.35 + 0.4 * pulse).toFixed(2) + ')'; c.fillRect(wp.x - 2, wp.y - 2, wp.B + 4, wp.B + 5); FRAMES.slot(c, wp.x, wp.y, 'tile', 'crew', NB, 'tap', 0, '', blink); S.tapOn = { buy: 1 }; }
      else FRAMES.button(c, wp.x, wp.y, 'tile', 'crew', NB, bu || wpr ? 'pressed' : jb ? 'cool' : 'idle');
      var py0 = wp.y + R(wp.B / 2) - 5;   // brief 054: the price plate sits BESIDE the HIRE button (on the sea strip), never over a room
      if (jb) {   // the price line: the next room's word, a coin, the price
        var ps = String(jb.price), ww = R(textW(jb.word, WORD)), pw = ww + 3 + 10 + ps.length * 8 - 2, dsh = S.T - (S.deny.buy || -9999), px0 = wp.x - 7 - pw + (dsh < 320 ? [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(dsh / 40)] || 0 : 0); S.plateR = { x0: px0 - 2, y0: py0 - 2, w: pw + 4, h: 14 };
        c.fillStyle = COL.ink; c.fillRect(px0 - 2, py0 - 2, pw + 4, 14); c.fillStyle = aff || bu ? '#3A2E10' : '#131C40'; c.fillRect(px0 - 1, py0 - 1, pw + 2, 12);
        S.late.push([jb.word, px0, py0 + 5, WORD, aff || bu ? COL.goldL : COL.pale, 'left']);
        c.drawImage(FRAMES.ic('coin', 8), px0 + ww + 3, py0 + 1); digits(c, ps, px0 + ww + 13, py0, 2, aff || bu ? COL.goldL : COL.pale, aff || bu ? COL.gold : COL.cyan, false);
      } else {   // nothing left to buy: MAX, bright gold
        var mw = R(textW('MAX', WORD)) + 6, mx0 = wp.x - 7 - mw, cxb = mx0 + mw / 2; S.plateR = { x0: mx0 - 2, y0: py0 - 2, w: mw + 4, h: 14 };
        c.fillStyle = COL.ink; c.fillRect(mx0 - 2, py0 - 2, mw + 4, 14); c.fillStyle = '#3A2E10'; c.fillRect(mx0 - 1, py0 - 1, mw + 2, 12); c.fillStyle = COL.gold; c.fillRect(mx0 - 1, py0 - 1, mw + 2, 1); c.fillRect(mx0 - 1, py0 + 10, mw + 2, 1);
        S.late.push(['MAX', cxb, py0 + 5, WORD, COL.goldL]);
      }
      rowWord(wp.x - 4, wp.B, 'UPGRADE', COL.goldL);   /* round 4: the buy button says what it does */
      var dbu = S.T - (S.deny.buy || -9999); if (dbu < KN.denyMs && jb && !bu && S.coinTotal < jb.price && S.plateR) S.late.push(['NEED ' + (jb.price - S.coinTotal) + ' MORE', S.plateR.x0 + S.plateR.w / 2, S.plateR.y0 - 8 - R(eo(dbu / 300) * 4), 13, '#FF9A8A']);   // how many coins are missing
    }
    KN.order.forEach(function (n, i) {
      if (!slotShown(n)) return;   // brief 057: a skill button does not exist until it is earned in the opening
      var p = skillXY(i), rdy = ready(n), left = Math.max(0, (S.cdEnd[n] || 0) - S.G), u = clamp(left / skCd(n), 0, 1), x = p.x, da = S.T - (S.deny[n] || -9999), pr = S.T - (S.press[n] || -9999);
      if (da < 320) x += [-2, 2, -1, 1, -1, 1, 0, 0][Math.floor(da / 40)] || 0;
      var tap = rdy && (tapWanted(n) || nudgeSkill() === n) && !S.tapOn;
      if (rdy) { c.fillStyle = 'rgba(255,214,90,' + (0.18 + 0.32 * pulse).toFixed(2) + ')'; c.fillRect(x - 2, p.y - 2, p.B + 4, p.B + 5); }   // READY: a gentle gold pulse round it
      if (tap) { skButton(c, x, p.y, n, 'tap', blink); S.tapOn = { x: x + p.B / 2, y: p.y - 7 }; }
      else if (rdy) skButton(c, x, p.y, n, pr < 120 ? 'pressed' : 'idle');
      else {   // CHARGING: bright icon, bronze rim, a cyan fill rising from the bottom
        skButton(c, x, p.y, n, 'cool');
        var inX = x + 3, inW = p.B - 6, inY = p.y + 3, inH = p.B - 6, lvl = R(inH * (1 - u));
        c.fillStyle = 'rgba(4,6,16,0.45)'; c.fillRect(x + 1, p.y + 1, p.B - 2, p.B - 2);   /* round 4: CHARGING is clearly dimmer (55 %) */
        c.globalAlpha = 0.45; c.fillStyle = '#3CC8F0'; c.fillRect(inX, inY + inH - lvl, inW, lvl); c.globalAlpha = 1;
        c.fillStyle = '#E8FCFF'; c.fillRect(inX, inY + inH - lvl, inW, 2); c.fillStyle = '#FFFFFF'; c.fillRect(inX + ((S.T / 40) % inW | 0), inY + inH - lvl - 1, 3, 1);
        if ((S.cdEnd[n] || 0) < 1e8) digits(c, String(Math.ceil(left / 1000)), x + p.B / 2, p.y + 4, 3, COL.pale, '#9AE8FF', true);   /* its seconds, big, the whole time */
      }
      rowWord(x, p.B, SKD[slotSk(n)].word, rdy ? COL.goldL : '#C8F4FF');
      if (!rdy && da < KN.denyMs && (S.cdEnd[n] || 0) > 1e8) S.late.push(['SOON', x + p.B / 2, p.y - 6, 12, COL.pale]);   // a refusal is never silent: the time left, on the button
    });
  }
  /* ROOM SIGNS (fix round 1): one word per room, on the HUD (never zooms), pinned to the room through the camera. The next job's room shows its price. */
  function signXY(rm) { var R0 = ROOMR[rm], strip = S.layout === 'split'; return w2h(R0.sx, R0.y0 + 7, strip); }
  function drawSigns(c) {
    if (S.choice || S.stronger || S.seaPlate) return;   // the plates own the screen
    var nx = nextJob(), bu = S.job.buy;
    SIGNS.forEach(function (sg) { var rm = sg[0], word = sg[1] + (ROMAN[S.job.lv[rm] || 0] || ''), p = signXY(rm), w = R(textW(word, WORD)) + 8, x0 = R(p.x - w / 2), y0 = R(p.y - 6), job = KN.rooms[rm], dn = S.job.done[rm], next = nx && nx.room === rm, aff = next && S.coinTotal >= nx.price, fl = dn && S.T - (S.job.lvT[rm] || dn) < 900;
      if (p.x < -20 || p.x > HW + 20 || p.y < 0 || p.y > HH) return;
      var zr = S.plateR; if (zr && x0 + w > zr.x0 - 4 && x0 < zr.x0 + zr.w + 4 && y0 + 13 > zr.y0 - 2 && y0 < zr.y0 + zr.h + 2) return;   // a sign never sits under the HIRE plate and its TAP word (brief 051); the room itself still answers a tap
      c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, w + 2, 14); c.fillStyle = fl && (Math.floor(S.T / 90) & 1) ? '#FFC440' : job && !dn ? '#2A2436' : '#3A2414'; c.fillRect(x0, y0, w, 12); c.fillStyle = job && !dn ? (aff ? COL.gold : '#5A5068') : '#C98A1C'; c.fillRect(x0, y0, w, 1); c.fillRect(x0, y0 + 11, w, 1);
      S.late.push([word, p.x, y0 + 6, WORD, job && !dn ? (aff ? COL.goldL : '#B8BCC8') : COL.goldL]);
      if (next && aff && (Math.floor(S.T / 300) & 1)) { c.fillStyle = COL.goldL; c.fillRect(x0 - 2, y0 - 2, w + 4, 1); c.fillRect(x0 - 2, y0 + 13, w + 4, 1); }   // the room you can afford blinks gold (its price is on the buy button)
      if (KN.rooms[rm]) roomBits(c, rm, x0, y0, w, p);
    });
  }
  /* round 8: ROOMS LOOK LIKE BUTTONS. Under the sign: a price tag (gold + a bobbing hand + TAP when you can pay; dim "NEED n MORE" when not).
     On the sign: once bought, a small round action button (cannon ball / plate / sword) that pulses when the room can act again. */
  var ROOMIC = { guns: function (c, x, y) { c.fillStyle = COL.ink; disc(c, x, y, 3); c.fillStyle = '#6A6676'; c.fillRect(x - 1, y - 2, 1, 1); }, galley: function (c, x, y) { c.fillStyle = '#E8E0D0'; c.fillRect(x - 3, y, 7, 2); c.fillStyle = '#FF8A3C'; c.fillRect(x - 2, y - 2, 5, 2); }, bunks: function (c, x, y) { c.fillStyle = '#E8ECF4'; pline(c, x - 3, y + 3, x + 3, y - 3, 1); c.fillStyle = COL.gold; c.fillRect(x - 3, y + 1, 3, 1); } };
  function roomBits(c, rm, x0, y0, w, p) {
    var j = jobOf(rm), dn = S.job.done[rm], t = S.T, popHere = S.roomPop && S.roomPop.rm === rm && t - S.roomPop.T < KN.popMs;
    if (dn) { var bx = x0 + w + 7, by = y0 + 6, rdy = t - (S.roomCd[rm] || -99999) >= KN.roomCd, pul = rdy && (Math.floor(t / 300) & 1); c.fillStyle = COL.ink; disc(c, bx, by, 7); c.fillStyle = rdy ? (pul ? '#FFC440' : COL.gold) : '#5A5068'; disc(c, bx, by, 6); c.fillStyle = rdy ? '#3A2E10' : '#2A2436'; disc(c, bx, by, 4); ROOMIC[rm](c, bx, by); S.roomBtn = S.roomBtn || {}; S.roomBtn[rm] = { x: bx, y: by }; }
    if (!j || S.job.buy || popHere) return;
    var aff = S.coinTotal >= j.price, txt = aff ? String(j.price) : 'NEED ' + (j.price - S.coinTotal) + ' MORE', tw = R(textW(txt, 9)) + (aff ? 22 : 8), tx = R(p.x - tw / 2), ty = y0 + 15;
    c.fillStyle = COL.ink; c.fillRect(tx - 1, ty - 1, tw + 2, 12); c.fillStyle = aff ? '#3A2E10' : '#1E1A28'; c.fillRect(tx, ty, tw, 10); c.fillStyle = aff ? COL.gold : '#4A4458'; c.fillRect(tx, ty, tw, 1);
    if (aff) { c.drawImage(FRAMES.ic('coin', 8), tx + 2, ty + 1); S.late.push([txt, tx + 12, ty + 5, 9, COL.goldL, 'left']); var hb = R(Math.sin(t / 160) * 2); FRAMES.hand(c, tx + tw - 9, ty + 2 + hb, 1); FRAMES.pxText(c, 'TAP', tx + tw + 2, ty + 2, '#FFF0A0', 1); }
    else S.late.push([txt, tx + tw / 2, ty + 5, 9, '#8A8498']);
  }
  /* the one-line room label (brief 051): 1.5 s over the room's sign; a price shakes */
  function drawRoomPop(c) {
    var q = S.roomPop; if (!q) return; var a = S.T - q.T; if (a > KN.popMs) { S.roomPop = null; return; }
    var sp = signXY(q.rm), sz = 10, tw = R(textW(q.txt, sz)), ps = q.price ? String(q.price) : '', pw = ps ? 3 + 10 + ps.length * 8 - 2 : 0, w = tw + pw + 10, h = 15;
    var sh = q.price && a < 360 ? [-3, 3, -2, 2, -1, 1, 0, 0, 0][Math.floor(a / 40)] || 0 : 0, x0 = R(clamp(sp.x - w / 2, HS.x0 - 10, HW - w - 4)) + sh, y0 = R(clamp(sp.y + 9, HS.y0 + 40, rowY() - h - 18));   // round 3: the answer hangs UNDER the room's sign, inside the ship (never over the HUD), 3.5 s
    if (q.at) { x0 = R(HW / 2 - w / 2); y0 = R(HH * 0.42); }
    c.fillStyle = COL.ink; c.fillRect(R(sp.x) - 1, y0 - 4, 3, 4); c.fillStyle = COL.gold; c.fillRect(R(sp.x), y0 - 4, 1, 4);   // a little hanger from the sign: the plate belongs to the room
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); c.fillStyle = '#3A2E10'; c.fillRect(x0, y0, w, h); c.fillStyle = COL.gold; c.fillRect(x0, y0, w, 1); c.fillRect(x0, y0 + h - 1, w, 1);
    S.late.push([q.txt, x0 + 5, y0 + 7, sz, COL.goldL, 'left']);
    if (ps) { c.drawImage(FRAMES.ic('coin', 8), x0 + 5 + tw + 3, y0 + 3); digits(c, ps, x0 + 5 + tw + 13, y0 + 2, 2, S.coinTotal >= q.price ? COL.goldL : '#FF9A8A', S.coinTotal >= q.price ? COL.gold : COL.red, false); }
  }
  /* coins that fly on the HUD: from the counter to a room's sign when a job is bought, from the brig's sign to the counter when a bounty is paid */
  function drawHudCoins(c) {
    var cp = { x: HS.x1 - 8, y: HS.y0 + 8 };
    S.hudCoins = S.hudCoins.filter(function (h) { var a = S.T - h.T0; if (a > 520) return false; if (a < 0) return true; var sp = signXY(h.room), u = eo(a / 500), A = h.dir > 0 ? cp : sp, B2 = h.dir > 0 ? sp : cp, x = lerp(A.x, B2.x, u) + ((h.k * 7) % 9 - 4), y = lerp(A.y, B2.y, u) - Math.sin(Math.PI * u) * 22, sp2 = Math.floor(a / 80) & 1;
      c.fillStyle = COL.ink; c.fillRect(R(x) - 3, R(y) - 3, 7, 7); c.fillStyle = COL.goldD; c.fillRect(R(x) - 2, R(y) - 2, 5, 5); c.fillStyle = COL.gold; c.fillRect(R(x) - 2, R(y) - 2, sp2 ? 2 : 4, 3); c.fillStyle = COL.pale; c.fillRect(R(x) - 1, R(y) - 2, 1, 1); return true; });
  }
  /* the camera switch: ONE small button (top right, under the counter; COMMON 28: at most five buttons in the bottom row). Each tap moves on:
     AUTO (the camera breathes by itself) -> SHIP locked -> DECK locked -> SPLIT (variant B) -> AUTO. The icon shows the current state; a red pin = locked. */
  var CAMSEQ = ['auto', 'ship', 'deck', 'split'];
  function camState() { return S.layout === 'split' ? 'split' : S.cam.lock || 'auto'; }
  function camBtnXY() { return { x: HS.x1 - VB, y: HS.y0 + 22 }; }
  function drawViews(c) {
    if (S.phone) return;   // brief 054: no DECK view on the phone, so no VIEW button
    var p = camBtnXY(), x = p.x, y = p.y, st = camState(), pr = S.T - (S.vpress || -9999) < 120 ? 1 : 0, on = st !== 'auto';
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1 + pr, VB + 2, VB + 3); c.fillStyle = on ? '#FFC440' : '#C98A1C'; c.fillRect(x, y + pr, VB, VB); c.fillStyle = on ? '#24336A' : '#131C40'; c.fillRect(x + 1, y + 1 + pr, VB - 2, VB - 2);
    var cx = x + 9, cy = y + 9 + pr, v = st === 'auto' ? (S.cam.view === 'deck' ? 'deck' : 'ship') : st;
    if (v === 'ship') { c.fillStyle = COL.ink; c.fillRect(cx - 7, cy + 1, 15, 6); c.fillStyle = '#B07A44'; c.fillRect(cx - 6, cy + 1, 13, 1); c.fillStyle = '#5C3822'; c.fillRect(cx - 5, cy + 2, 11, 4); c.fillStyle = COL.fire; c.fillRect(cx - 4, cy + 3, 2, 2); c.fillRect(cx + 2, cy + 3, 2, 2); c.fillStyle = COL.gold; c.fillRect(cx - 1, cy + 4, 2, 2); c.fillStyle = COL.ink; c.fillRect(cx, cy - 7, 1, 8); c.fillStyle = COL.pale; c.fillRect(cx - 4, cy - 6, 4, 5); c.fillRect(cx + 1, cy - 5, 3, 4); }
    if (v === 'deck') { c.fillStyle = COL.ink; pline(c, cx - 5, cy - 5, cx + 4, cy + 4, 3); pline(c, cx + 4, cy - 5, cx - 5, cy + 4, 3); c.fillStyle = '#E8ECF4'; pline(c, cx - 5, cy - 5, cx + 4, cy + 4, 1); pline(c, cx + 4, cy - 5, cx - 5, cy + 4, 1); c.fillStyle = COL.gold; c.fillRect(cx - 6, cy + 3, 3, 2); c.fillRect(cx + 3, cy + 3, 3, 2); }
    if (v === 'split') { c.fillStyle = '#5FD4FF'; c.fillRect(cx - 6, cy - 6, 13, 7); c.fillStyle = COL.ink; c.fillRect(cx - 6, cy + 1, 13, 1); c.fillStyle = '#5C3822'; c.fillRect(cx - 6, cy + 2, 13, 5); c.fillStyle = COL.gold; c.fillRect(cx - 1, cy + 4, 3, 2); c.fillStyle = COL.pale; c.fillRect(cx - 2, cy - 4, 2, 4); }
    if (st === 'ship' || st === 'deck') { c.fillStyle = COL.ink; c.fillRect(x + VB - 6, y - 3 + pr, 7, 7); c.fillStyle = '#E8402C'; c.fillRect(x + VB - 5, y - 2 + pr, 5, 5); c.fillStyle = COL.pale; c.fillRect(x + VB - 4, y - 1 + pr, 2, 2); }   // a pin: locked
    S.late.push(['VIEW', x + VB / 2, y + VB + 7, WORD, COL.goldL]);
    if (st === 'auto') { var b = (Math.floor(S.T / 600) & 1); c.fillStyle = COL.goldL; c.fillRect(x + 2 - b, y + 2 + pr - b, 3, 1); c.fillRect(x + 2 - b, y + 2 + pr - b, 1, 3); c.fillRect(x + VB - 5 + b, y + VB - 3 + pr + b, 3, 1); c.fillRect(x + VB - 3 + b, y + VB - 5 + pr + b, 1, 3); }   // two corners that breathe: the camera moves by itself
  }
  function setCam(st) { S.layout = st === 'split' ? 'split' : 'full'; S.cam.lock = st === 'ship' || st === 'deck' ? st : null; return st; }

  /* ============================================================ loop, input, API */
  function frame(now) {
    var dt = S.last ? Math.min(50, now - S.last) : 16; S.last = now; S.fpsN = (S.fpsN || 0) + 1;
    if (!S.paused) { var rem = dt * S.speed * (S.T < (S.slowT || 0) ? KN.maw.slow : 1); /* the Sea King's bite: time slows to 30 % for 1.2 s */ while (rem > 0) { var d = Math.min(20, rem); tick(d); rem -= d; } }
    render(); requestAnimationFrame(frame);
  }
  function target(hx, hy) {
    var i, p;
    if (S.stronger) { var sr = S.sailR; if (sr && hx >= sr.x0 - 3 && hx <= sr.x0 + sr.w + 3 && hy >= sr.y0 - 3 && hy <= sr.y0 + sr.h + 3) return 'sail'; return 'stronger'; }   // the summary waits for SAIL ON
    if (S.choice && S.keepR) { var kr = S.keepR; if (hx >= kr.x0 - 3 && hx <= kr.x0 + kr.w + 3 && hy >= kr.y0 - 3 && hy <= kr.y0 + kr.h + 3) return 'keep'; var cf = S.confR; if (cf && S.choice.sel && hx >= cf.x0 - 3 && hx <= cf.x0 + cf.w + 3 && hy >= cf.y0 - 3 && hy <= cf.y0 + cf.h + 3) return 'confirm'; }
    if (S.chestW) { var cq = w2h(S.chestW.x, S.chestW.y - 6); if (hx >= cq.x - 20 && hx <= cq.x + 60 && Math.abs(hy - cq.y) <= 20) return 'chest'; }   // the chest, its TAP and OPEN are one target
    if (S.open && S.open.climbT === null) { var bp = w2h(BRL.x, BRL.y - 18); if (hx >= bp.x - 22 && hx <= bp.x + 60 && Math.abs(hy - bp.y) <= 24) return 'barrel'; }   // the barrel, its TAP and the word OPEN are one target
    for (i = 0; i < 4; i++) { if (!slotShown(KN.order[i])) continue; p = skillXY(i); if (hx >= p.x - 4 && hx <= p.x + p.B + 4 && hy >= p.y - 3 && hy <= p.y + p.B + WORD + 6) return KN.order[i]; }
    p = wheelXY(); if (hx >= p.x - 2 && hx <= p.x + p.B + 2 && hy >= p.y - 14 && hy <= p.y + p.B + 12) return 'buy';
    var pr = S.plateR; if (pr && hx >= pr.x0 - 2 && hx <= pr.x0 + pr.w + 2 && hy >= pr.y0 - 3 && hy <= pr.y0 + pr.h + 2) return 'buy';   // the price plate is the button too (brief 051)
    if (hx >= HS.x1 - 70 && hx <= HS.x1 + 4 && hy >= HS.y0 - 4 && hy <= HS.y0 + 20) return 'counter';
    var gr2 = S.goalRect; if (gr2 && hx >= gr2[0] && hx <= gr2[2] && hy >= gr2[1] - 2 && hy <= gr2[3] + 14) return 'goal';   // the goal plate answers: a tiny chart of the seas   // the coin counter answers
    p = camBtnXY(); if (!S.phone && hx >= p.x - 3 && hx <= p.x + VB + 3 && hy >= p.y - 2 && hy <= p.y + VB + 4) return 'cam';
    if (S.maw && S.maw.atk && !S.maw.atk.dodged && S.T - S.maw.atk.T0 < KN.maw.wind) return 'dodge';   // the Sea King's lure: any tap on the scene dodges
    return roomAt(hx, hy);
  }
  /* ROOMS ARE BUTTONS (brief 051, blind-player test: 33 of 74 taps hit rooms and did nothing). A sign or a room body: buys its job if it is next and
     affordable; else its price shakes on the room; once bought the crewmate acts at once (short cooldown) and one line says what the room gives.
     HOLD: the pile jingles + the total; BRIG: the captains and their bounty; anywhere else on our ship: a hint. No tap on the ship does nothing. */
  var ROOMS = ['bunks', 'galley', 'brig', 'guns', 'hold'];
  function roomAt(hx, hy) {
    var strip = S.layout === 'split', i, rm, R0, a, b;
    for (i = 0; i < ROOMS.length; i++) { rm = ROOMS[i]; var sp = signXY(rm), sw = R(textW(SIGNS[i][1], WORD)) / 2 + 6 + (S.job.done[rm] ? 14 : 0); if (Math.abs(hx - sp.x) <= sw && hy >= sp.y - 8 && hy <= sp.y + 9) return 'room:' + rm; }
    for (i = 0; i < ROOMS.length; i++) { rm = ROOMS[i]; R0 = ROOMR[rm]; a = w2h(R0.x0, R0.y0, strip); b = w2h(R0.x1, R0.y1, strip); if (hx >= a.x && hx <= b.x && hy >= a.y && hy <= b.y) return 'room:' + rm; }
    a = w2h(10, 96, strip); b = w2h(434, KEEL, strip); if (hx >= a.x && hx <= b.x && hy >= a.y && hy <= b.y) return 'ship';
    return null;
  }
  function gunNow() { var s = S.ship; if (!(S.maw && S.maw.live) && !(s && (s.state === 'locked' || s.state === 'beaten'))) return false; fireSalvo(); S.gun.next = Math.max(S.gun.next, S.T + 2400); return true; }
  function fireSalvo() { S.gun.aimT = S.T; for (var k = 0; k < salvo(); k++) (function (k) { tev(S.T + 380 + k * 300, function () { gunFire(S.ship, k > 0, k); }); })(k); }
  var ROOMSAY = { guns: ['GUNS: cannon fires at their ship', 'GUNS II: a second cannon', 'GUNS III: golden guns, double hits'], galley: ['GALLEY: a plate heals you', 'GALLEY II: a bigger pot, more plates', 'GALLEY III: a second pot, big heals'], bunks: ['BUNKS: two loaders, two shots', 'BUNKS II: a third hand, one more shot', 'BUNKS III: a fourth hand, one more shot'] };
  function roomSay(rm) { return ROOMSAY[rm][Math.max(0, (S.job.lv[rm] || 1) - 1)]; }
  function roomTap(rm) {
    var J = S.job, job = jobOf(rm), pop = function (txt, price) { S.roomPop = { rm: rm, txt: txt, price: price || 0, T: S.T }; };
    if (rm === 'hold') { S.holdHit = S.T; S.holdJump = S.T; S.bump = S.T; snd('coins', 0.4, 1.1); S.bfx.push({ type: 'parts', g0: S.T, x: HATCH, y: pileTop(), n: 14, seed: S.T | 0, spd: [60, 150], ang: [-2.6, -0.5], grav: 500, life: 600, cols: [COL.gold, COL.goldL, COL.pale], size: 2 }); pop('HOLD: ' + S.coinTotal + ' coins'); return 'hold'; }
    if (rm === 'brig') { var n = S.brig.length, v = S.brig.reduce(function (a, b) { return a + (b.big ? KN.bossBounty : KN.bounty); }, 0); S.brigFlash = S.T; S.brigRattle = S.T; snd('unlock', 0.35, 1.2); shake(1, 160, 'x');
      if (n && S.T - (S.roomCd.brig || -99999) >= KN.roomCd) { S.roomCd.brig = S.T; S.coinTotal += n; S.bump = S.T; for (var k = 0; k < Math.min(4, n); k++) S.hudCoins.push({ T0: S.T + k * 80, k: k, room: 'brig', dir: -1 }); }   // a bounty coin per captain flies to the counter
      pop(n ? 'BRIG: ' + n + (n > 1 ? ' captains, ' : ' captain, ') + v + ' bounty' : 'BRIG: beat a captain, he pays ' + KN.bounty); return 'brig'; }
    if (J.buy && J.buy.j.room === rm) { pop(ROOMSAY[rm][J.buy.j.lv - 1]); return 'busy'; }
    if (job && !J.buy && S.coinTotal >= job.price) { buyJob(true, rm); pop(ROOMSAY[rm][job.lv - 1]); return 'bought'; }   // a tap on the room buys its next level when you can pay
    if (J.done[rm]) {
      if (S.T - (S.roomCd[rm] || -99999) < KN.roomCd) { pop({ guns: 'GUNS: reloading, soon', galley: 'GALLEY: cooking, soon', bunks: 'BUNKS: a hand is out' }[rm]); return 'cool'; }
      S.roomCd[rm] = S.T;   // it acts at once, big, and says so at the room
      if (rm === 'galley') { pop('GALLEY: a plate for you'); if (!S.meal.st) { S.meal.st = { T0: S.T - 450 }; note('meal'); } return 'act'; }
      if (rm === 'bunks') { pop('BUNKS: a hand joins the fight'); S.mate = { T0: S.T, next: S.T + 1200 }; note('mate'); snd('ui_tap', 0.4, 1.3); return 'act'; }
      pop('GUNS: FIRE!'); return gunNow() ? 'act' : 'wait';
    }
    S.deny['room:' + rm] = S.T; snd('ui_tap', 0.3, 0.8); pop(job.word + ': NEED ' + (job.price - S.coinTotal) + ' MORE', 0); return 'deny';   // the price shakes and says how many coins are missing
  }
  function tap(tg) {
    var res = 'none'; if (!tg) { say('...', S.lastDown); note('tap', 'none'); return null; }   // round 8: even a tap on empty sky answers (a shaking word)
    if (tg !== 'cam' && tg.indexOf('view:') !== 0) S.tapT = S.T;   // (f) a tap holds the camera still for a second
    if (S.choice && S.T - S.choice.T0 < KN.choiceDeaf) { S.choice.shakeT = S.T; say('LOOK FIRST', S.lastDown); res = 'early'; }   // round 8: the first second of the plate ignores taps (an impatient tap cannot swap)
    else if (S.choice && KN.order.indexOf(tg) >= 0) { S.choice.sel = tg; S.choice.selT = S.T; snd('ui_tap', 0.5, 1.2); res = 'select'; }   // a slot is only SELECTED; CONFIRM swaps
    else if (S.choice && tg === 'confirm') res = S.choice.sel ? (choose(S.choice.sel) ? 'swap' : 'late') : 'late';
    else if (S.choice && tg !== 'keep') { S.choice.shakeT = S.T; S.tipPop = { txt: 'CHOOSE FIRST: tap a button or KEEP MINE', T: S.T }; res = 'choose'; }
    else if (KN.order.indexOf(tg) >= 0) {
      if (ready(tg)) { S.queued = tg; S.press[tg] = S.T; S.lastSkillTap = S.T; if (S.act && S.act.name === 'light' && S.G < S.act.start) S.act.end = S.G; res = 'fire'; snd('ui_tap', 0.4); }
      else if (tg === 'fruit' && S.mode === 'open' && S.open.climbT !== null && !S.fruitLand) { S.queued = 'fruit'; S.press.fruit = S.T; res = 'queued'; snd('ui_tap', 0.4); }   // the fruit is on its way: the tap is kept
      else { S.deny[tg] = S.T; res = 'deny'; snd('ui_tap', 0.25, 0.7); }
    } else if (tg === 'buy') { S.press.wheel = S.T; res = buyJob(true) ? 'bought' : !nextJob() && !S.job.buy ? 'max' : 'deny'; if (res === 'bought' && S.voyage === 1 && !S.roomHintDone) { S.roomHintDone = true; S.roomHint = { T: S.T + 2200 }; } if (res === 'deny') S.deny.buy = S.T;
      var jq = S.job.buy ? S.job.buy.j : nextJob(); S.roomPop = res === 'max' ? { rm: 'bunks', txt: 'MAX: every room at III', price: 0, T: S.T } : res === 'deny' && jq ? (S.job.buy ? { rm: jq.room, txt: ROOMSAY[jq.room][jq.lv - 1], price: 0, T: S.T } : { rm: jq.room, txt: jq.word, price: jq.price, T: S.T }) : S.roomPop; snd('ui_tap', 0.4); }   // never a silent tap
    else if (tg === 'wheel') { S.press.wheel = S.T; res = 'menu'; snd('ui_tap', 0.4); if (TOY.hooks.onMenu) TOY.hooks.onMenu(); }
    else if (tg === 'barrel') { res = openBarrel(true) ? 'open' : 'late'; if (res === 'late') say('OPEN!', S.lastDown); }
    else if (tg === 'dodge') { res = mawDodge() ? 'dodged' : 'late'; if (res === 'late') say('TOO LATE', S.lastDown); }
    else if (tg === 'chest') res = openChest(true) ? 'opened' : 'late';
    else if (tg === 'keep') res = choose(null) ? 'keep' : 'late';
    else if (tg === 'sail') res = closeStronger() ? 'sail' : 'late';
    if (res === 'late') say('WAIT', S.lastDown);
    else if (tg === 'stronger') { S.tipPop = { txt: 'tap SAIL ON when you are ready', T: S.T }; res = 'read'; }
    else if (tg === 'goal') { S.chartT = S.T; snd('ui_tap', 0.4); res = 'chart'; }
    else if (tg === 'counter') { S.bump = S.T; snd('coins', 0.4, 1.2); S.tipPop = { txt: 'COINS: spend these in the rooms', T: S.T }; res = 'coins'; }
    else if (tg.indexOf('room:') === 0) res = roomTap(tg.slice(5));
    else if (tg === 'ship') { S.roomPop = { rm: 'galley', txt: 'YOUR SHIP: tap a room', price: 0, T: S.T, at: 1 }; snd('ui_tap', 0.3); res = 'hint'; }
    else if (tg === 'cam') { S.vpress = S.T; snd('ui_tap', 0.4); res = setCam(CAMSEQ[(CAMSEQ.indexOf(camState()) + 1) % 4]); }
    else if (tg.indexOf('view:') === 0) { var v = tg.slice(5); S.vpress = S.T; res = setCam(camState() === v ? 'auto' : v); }
    note('tap', tg + ':' + res); return res;
  }
  function toHud(e) { var r = disp.getBoundingClientRect(), k = disp.width / r.width; return { hx: (e.clientX - r.left) * k / KD, hy: (e.clientY - r.top) * k / KD }; }
  function onDown(e) { sndOk = true; var a = toHud(e); S.lastDown = [R(a.hx), R(a.hy), target(a.hx, a.hy)]; tap(target(a.hx, a.hy)); }
  function onMove(e) { var a = toHud(e); disp.style.cursor = target(a.hx, a.hy) ? 'pointer' : 'default'; }
  function onKey(e) { if (e.key === '1') tap('view:ship'); if (e.key === '2') tap('view:deck'); if (e.key === '3' || e.key === 'b' || e.key === 'B') tap('view:split'); }
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight; DPR = window.devicePixelRatio || 1;
    disp.style.width = vw + 'px'; disp.style.height = vh + 'px'; disp.width = Math.round(vw * DPR); disp.height = Math.round(vh * DPR);
    HH = vh <= 520 ? 144 : Math.round(clamp(vh / 4.4, 144, 230)); KD = disp.height / HH; HW = Math.round(disp.width / KD);
    var phone = vw / vh > 1.9 || vh <= 520, ix = phone ? Math.ceil(0.05 * HW) : 8, iy = phone ? (vh <= 520 ? 4 : Math.ceil(0.07 * HH)) : 8;   // round 4: on a phone the HUD sits 4 px from the top, so the hero's head never touches the goal
    S.flat = phone; S.phone = vh <= 520;   /* brief 054: on a wide screen the button row sits on a strip of sea under the keel (the SHIP view is bottom-aligned); on a PHONE (height <= 520) the DECK view does not exist */
    HS = { x0: ix, y0: iy, x1: HW - ix, y1: HH - (phone ? 4 : iy) };
    lo.width = HW; lo.height = HH; L.imageSmoothingEnabled = false;
  }
  function warm(list, done) { var i = 0; (function stepW() { var t0 = performance.now(); while (i < list.length && performance.now() - t0 < 12) { var j = list[i++]; spr(j[0], j[1], j[2], j[3], j[4], j[5] || ''); } if (i < list.length) setTimeout(stepW, 0); else if (done) done(); })(); }
  function jobs(h, anims, fl, tr, md) { var o = []; anims.forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) o.push([h, an, i, fl, tr, md]); }); return o; }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    ['cook:sorrel', 'gunner:brakka', 'lookout:pim', 'hale:hale', 'oro:oro', 'tide:tide', 'carrier:quill', 'nav:wren'].forEach(function (s) { var q = s.split(':'); CREWH[q[0]] = P.crewmate(q[1]); });
    S.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var qs = new URLSearchParams(location.search); if (qs.get('layout') === 'split') S.layout = 'split'; if (qs.get('motion') === 'still') S.reduce = true;
    disp = document.getElementById('toy'); D = disp.getContext('2d');
    wc = mk(WW, WH); X = wc.getContext('2d'); lo = mk(312, 144); L = lo.getContext('2d');
    layout(); window.addEventListener('resize', layout);
    buildSky(); buildShipBack(); buildShipFront(); buildSails();
    buildSea2(); buildSea3(); installM1();
    var tb0 = performance.now(); bakeMaw(); S.mawBakeMs = R(performance.now() - tb0);   // brief 054: the Lantern Maw, baked once (about 1 s)
    window.addEventListener('keydown', onKey);
    KN.order.forEach(function (n) { S.cdEnd[n] = 1e9; });   // nothing is charging before the opening ends (endOpening sets them)
    S.meal.next = KN.mealFirst;
    disp.addEventListener('pointerdown', onDown); disp.addEventListener('mousemove', onMove);
    // round 3: the run opens with NO enemy on screen: the hero, the glowing barrel, hand + TAP + OPEN. Their ship slides in when the fruit lands in its button.
    refillFleet();
    S.lastSend = -9999;   // brief 054: the run opens on the barrel; the first boarder waits on the plank until the fruit is out
    S.cam.view = S.layout === 'split' ? 'split' : 'ship'; var vr = viewRect(S.cam.view); S.cam.cx = vr.cx; S.cam.cy = vr.cy; S.cam.h = vr.h; S.cam.w = vr.h * disp.width / disp.height / (S.layout === 'split' ? 0.6 : 1);
    ['toll', 'fog', 'armada', 'flag'].forEach(function (k) { eShip(k, 'n0'); eShip(k, 'n1'); fleetSil(k); });
    var fids = ['recruit', 'cadet', 'fencer'];
    var first = jobs(hero, ['idle', 'attack', 'cast'], false, TRAIL, 'sun').concat(fids.reduce(function (o, id) { return o.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch', 'walkin'], true, '', 'back')); }, []));
    warm(first, function () {
      TOY.ready = true; requestAnimationFrame(frame);
      var later = jobs(hero, ['walkin', 'palm'], false, TRAIL, 'sun').concat(jobs(hero, ['palm'], false, COL.orange, 'sun'));
      ['smuggler', 'stalker', 'mate', 'bruiser', 'officer', 'lampcharm', 'warder'].forEach(function (id) { later = later.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch', 'walkin'], true, '', 'back')); });
      ['toll', 'fog', 'armada', 'flag'].forEach(function (k) { eShip(k, 'burnt'); });
      ['m1_powder', 'm1_furnace'].forEach(function (id) { later = later.concat(jobs(foeH(id), ['idle', 'hit', 'jump', 'fall', 'land', 'crouch', 'walkin', 'hurt_air'], true, '', '')); });   // SEA 2's boarders, lit by the noon sun
      warm(later, function () { S.warmDone = true; });
    });
  }
  function advance(ms) { var n = Math.ceil(ms / 16); for (var i = 0; i < n; i++) tick(16); render(); }
  window.TOY = {
    ready: false, knobs: KN,
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    pause: function (on) { S.paused = !!on; if (on) render(); return S.paused; },
    advance: advance,
    view: function (v) { setCam(v); note('tap', 'view:' + v + ':api'); return v; },
    state: function () {
      return { T: Math.round(S.T), G: Math.round(S.G), kills: S.kills, coins: S.coinTotal, pile: pileH(), brig: S.brig.map(function (b) { return b.id; }), ships: S.shipsBeaten, ship: S.ship ? S.ship.look + ':' + S.ship.state : null, fleet: S.fleet.slice(0, 5),
        view: S.cam.view, lock: S.cam.lock, layout: S.layout, cam: { cx: R(S.cam.cx), cy: R(S.cam.cy), h: R(S.cam.h) }, words: S.wordsNow, wordsMax: S.wordsMax || 0, minText: +S.minText.toFixed(1), heroIdleMax: R(S.heroIdleMax), heroIdleAt: R(S.heroIdleAt || 0),
        lastDown: S.lastDown || null, onDeck: deckFoes().length, maxOnDeck: S.maxOnDeck || 0, buff: buffOn(), log: S.log.slice(), ready: KN.order.map(ready), frames: S.fpsN || 0, warm: !!S.warmDone, readyShare: S.rdyAll ? +(S.rdyAny / S.rdyAll).toFixed(3) : null, voyage: S.voyage, sea: S.sea, kings: S.kings, slots: S.slots, choice: !!S.choice, stronger: !!S.stronger, chest: S.maw && S.maw.chest ? (S.maw.chest.opened ? 'open' : S.maw.chest.landT ? 'deck' : 'fly') : null, maw: S.maw ? { hp: S.maw.hp, live: S.maw.live, dead: !!S.maw.deadT, atk: !!S.maw.atk } : null, finale: !!S.finale, mode: S.mode, mawBakeMs: S.mawBakeMs, lv: S.job.lv, KD: +KD.toFixed(3), HW: HW, HH: HH };
    },
    words: function () { return S.texts.slice(); },
    resetMinText: function () { S.minText = 999; },
    targets: function () {
      var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width), o = {};
      function at(x, y) { return [r.left + x * k, r.top + y * k]; }
      KN.order.forEach(function (n, i) { if (!slotShown(n)) return; var p = skillXY(i); o[n] = at(p.x + p.B / 2, p.y + p.B / 2); });
      var w = wheelXY(); o.buy = at(w.x + w.B / 2, w.y + w.B / 2); var nj = nextJob(); if (nj) { var sp = signXY(nj.room); o.sign = at(sp.x, sp.y); } ROOMS.forEach(function (rm) { var sp2 = signXY(rm), R0 = ROOMR[rm], st = S.layout === 'split', cand = [[sp2.x, sp2.y]], i, j;   // a point where a tap really reaches the room (the sign, or its body if the sign is covered)
        for (j = 0; j < 8; j++) for (i = 0; i < 10; i++) { var q = w2h(lerp(R0.x0, R0.x1, (i + 0.5) / 10), lerp(R0.y0, R0.y1, (j + 0.5) / 8), st); cand.push([q.x, q.y]); }
        for (i = 0; i < cand.length; i++) if (cand[i][0] > 3 && cand[i][0] < HW - 3 && cand[i][1] > 3 && cand[i][1] < HH - 3 && target(cand[i][0], cand[i][1]) === 'room:' + rm) { o['room:' + rm] = at(cand[i][0], cand[i][1]); break; } });
      if (S.open && S.open.climbT === null) { var bq = w2h(BRL.x, BRL.y - 18); o.barrel = at(bq.x, bq.y); }
      if (S.maw && S.maw.atk && !S.maw.atk.dodged && S.T - S.maw.atk.T0 < KN.maw.wind) { var dq = w2h(HX, GY - 30); o.dodge = at(dq.x, dq.y); }
      if (S.chestW && S.maw && S.maw.chest && !S.maw.chest.opened) { var cq2 = w2h(S.chestW.x, S.chestW.y - 6); o.chest = at(cq2.x, cq2.y); }
      if (S.choice && S.keepR) o.keep = at(S.keepR.x0 + S.keepR.w / 2, S.keepR.y0 + S.keepR.h / 2); if (S.choice && S.choice.sel && S.confR) o.confirm = at(S.confR.x0 + S.confR.w / 2, S.confR.y0 + S.confR.h / 2); if (S.stronger) o.stronger = at(HW / 2, HH / 2); o.counter = at(HS.x1 - 30, HS.y0 + 8); if (S.goalRect) o.goal = at((S.goalRect[0] + S.goalRect[2]) / 2, S.goalRect[1] + 8); if (S.stronger && S.sailR) o.sail = at(S.sailR.x0 + S.sailR.w / 2, S.sailR.y0 + S.sailR.h / 2);
      if (S.plateR) o.plate = at(S.plateR.x0 + S.plateR.w / 2, S.plateR.y0 + S.plateR.h / 2); var cb = camBtnXY(); if (!S.phone) o.cam = at(cb.x + VB / 2, cb.y + VB / 2);
      return o;
    },
    sizes: function () { var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width), p = skillXY(0); return { skillCss: +(p.B * k).toFixed(1), camCss: +(VB * k).toFixed(1), heroCssShip: +(60 * (disp.height / viewRect('ship').h) / (disp.width / r.width)).toFixed(1), heroCssDeck: +(60 * (disp.height / viewRect('deck').h) / (disp.width / r.width)).toFixed(1) }; },
    errors: function () { return P ? P.errors.slice() : []; },
    hooks: {
      spawnElite: function () { S.eliteNext = true; note('hook', 'elite'); return true; },
      dropToHold: function (item, tier) { var it = { item: item || 'gem', tier: tier || 3, T: S.T + 900 }; tev(S.T + 900, function () { S.hold.push(it); if (S.hold.length > 5) S.hold.shift(); S.holdGlow = { T: S.T, tier: it.tier }; snd('stash', 0.5); note('hold', it.item); }); camReq('ship', 2600, 'loot', 4); return true; },
      camera: function (view, ms, reason) { camReq(view, ms || 1500, reason || 'hook', 3); return true; },
      autoSkill: function (n, on) { KN.autoSkills[n] = on !== false; return KN.autoSkills[n]; },
      onMenu: null
    },
    test: { targetAt: function (cx, cy) { var r = disp.getBoundingClientRect(), k = disp.width / r.width; return target((cx - r.left) * k / KD, (cy - r.top) * k / KD); }, jump: function (ms) { advance(ms); return Math.round(S.T); }, mute: function (on) { S.muteSnd = on; }, force: function (n) { S.cdEnd[n] = S.G; S.used[n] = 1; S.queued = n; if (S.act && S.act.name === 'light') S.act.end = S.G; return n; },
      prof: function (n) { var o = { tick: 0, world: 0, hud: 0, all: 0 }, t0; for (var i = 0; i < n; i++) { t0 = performance.now(); tick(16); o.tick += performance.now() - t0; t0 = performance.now(); renderWorld(); o.world += performance.now() - t0; t0 = performance.now(); drawHud(); o.hud += performance.now() - t0; t0 = performance.now(); render(); o.all += performance.now() - t0; } for (var k in o) o[k] = +(o[k] / n).toFixed(2); return o; } }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
