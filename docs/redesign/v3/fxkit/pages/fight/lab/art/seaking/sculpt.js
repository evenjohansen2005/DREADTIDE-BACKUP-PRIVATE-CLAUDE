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
    var RCF = window.SCULPT && typeof window.SCULPT.recolor === 'function' ? window.SCULPT.recolor : null;   // recolor hook (kit colourways): f(rgb, slot, mat) -> rgb; null = colours as written
    function C(c, slot, m) { var v = hex(c); return RCF ? RCF(v, slot, m) : v; }
    var RM = mats.map(function (m) { return { r: m.ramp.map(function (c) { return C(c, 'ramp', m); }), er: (m.emisRamp || []).map(function (c) { return C(c, 'emis', m); }), ink: C(m.ink || '#0A0612', 'ink', m), hi: m.hi ? C(m.hi, 'hi', m) : null, m: m }; });
    var amb = o.amb === undefined ? 0.16 : o.amb, wrap = o.wrap === undefined ? 0.25 : o.wrap, fog = o.fog ? [hex(o.fog[0]), o.fog[1]] : null;
    var L0 = o.light || [-0.6, -0.65, 0.55], ll = Math.hypot(L0[0], L0[1], L0[2]); L0 = [L0[0] / ll, L0[1] / ll, L0[2] / ll];
    var RIM = o.rim ? C(o.rim.col, 'rim', null) : null;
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
  window.SCULPT = { recolor: null, make: function (w, h, ox, oy) { return new S(w, h, ox, oy); }, hex: hex, noise: vnoise, fbm: fbm, hash: hash, white: white, dark: dark };
})();
