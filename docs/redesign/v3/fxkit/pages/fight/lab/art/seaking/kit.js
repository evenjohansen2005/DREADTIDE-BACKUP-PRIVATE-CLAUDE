/* SCULPT KIT v1 (brief 085). Parts that write 3D shapes into a SCULPT object, a joint rig, a yaw for views, colourways.
   Everything is baked ONCE per pose / view / colourway; the game only moves and swaps the images.
   Coordinates: art px, x right, y DOWN (negative is up), z toward the viewer. A recipe is written in 3D; the camera = pitch * yaw.
   window.KIT = { W (writer), F (frames), parts: { eye, fangRow, tentacle, finWeb, shell, horn, claw, leg, spines }, tex, q(c),
                  geo(recipe, pose, view) -> geometry, bake(geo, recipe) -> { cv, wh, x0, y0 }, recolor(way) -> f(rgb, slot, mat), crop(cv) } */
(function () {
  'use strict';
  var SC = window.SCULPT, fbm = SC.fbm, hash = SC.hash, D2R = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  /* ---------- frames: { m: 3x3 row-major, t: [x, y, z] } ---------- */
  var F = {
    I: function () { return { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }; },
    mul: function (a, b) { var r = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; },
    mv: function (m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; },
    mtv: function (m, v) { return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; },
    rot: function (ax, deg) { var a = deg * D2R, c = Math.cos(a), s = Math.sin(a);
      if (ax === 'x') return [1, 0, 0, 0, c, -s, 0, s, c]; if (ax === 'y') return [c, 0, s, 0, 1, 0, -s, 0, c]; return [c, -s, 0, s, c, 0, 0, 0, 1]; },
    /* child frame = parent * translate(at) * mirror * rotations */
    then: function (f, at, rots, mirror) { var m = f.m.slice(), t = F.ap(f, at || [0, 0, 0]);   // the mirror comes first, so a mirrored subtree moves as the mirror image
      if (mirror) m = F.mul(m, [-1, 0, 0, 0, 1, 0, 0, 0, 1]); (rots || []).forEach(function (r) { m = F.mul(m, F.rot(r[0], r[1])); }); return { m: m, t: t }; },
    ap: function (f, p) { var v = F.mv(f.m, p); return [v[0] + f.t[0], v[1] + f.t[1], v[2] + f.t[2]]; },
    inv3: function (m) { var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8], A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
      return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det]; }
  };

  /* ---------- the writer: 3D primitives into a sculpt, plus per-pixel object coords (textures stick to the part in every pose and view) ---------- */
  function W(s, f, A) { this.s = s; this.f = f || F.I(); this.A = A || { OB: new Float32Array(s.w * s.h * 3), H: new Float32Array(s.w * s.h * 3) }; }
  W.prototype.at = function (at, rots, mirror) { return new W(this.s, F.then(this.f, at, rots, mirror), this.A); };
  W.prototype.rec = function (i, p, X, Y, z, h) {   // after a put: remember object coords and unit coords if this primitive won the pixel
    var s = this.s; if (s.P[i] !== p || s.Z[i] !== Math.fround(z)) return; var f = this.f, d = [X - f.t[0], Y - f.t[1], z - f.t[2]], o = F.mtv(f.m, d), A = this.A;
    A.OB[i * 3] = o[0]; A.OB[i * 3 + 1] = o[1]; A.OB[i * 3 + 2] = o[2]; A.H[i * 3] = h[0]; A.H[i * 3 + 1] = h[1]; A.H[i * 3 + 2] = h[2];
  };
  /* ellipsoid: centre c, radii r [rx, ry, rz], o.R = extra local rotation matrix (columns = axes), o.m, o.clip(h) -> true to skip (h = unit coords), o.uv(h) */
  W.prototype.ell = function (c, r, o) {
    o = o || {}; var s = this.s, M = F.mul(this.f.m, o.R || [1, 0, 0, 0, 1, 0, 0, 0, 1]), A = [M[0] * r[0], M[1] * r[1], M[2] * r[2], M[3] * r[0], M[4] * r[1], M[5] * r[2], M[6] * r[0], M[7] * r[1], M[8] * r[2]];
    var C = F.ap(this.f, c), Ai = F.inv3(A), dx = Ai[2], dy = Ai[5], dz = Ai[8], aa = dx * dx + dy * dy + dz * dz, m = o.m || 0, p = ++s.serial;
    var ex = Math.hypot(A[0], A[1], A[2]) + 1, ey = Math.hypot(A[3], A[4], A[5]) + 1, rm = (r[0] + r[1] + r[2]) / 3;
    var X0 = Math.max(0, Math.floor(C[0] + s.ox - ex)), X1 = Math.min(s.w - 1, Math.ceil(C[0] + s.ox + ex)), Y0 = Math.max(0, Math.floor(C[1] + s.oy - ey)), Y1 = Math.min(s.h - 1, Math.ceil(C[1] + s.oy + ey));
    for (var py = Y0; py <= Y1; py++) for (var px = X0; px <= X1; px++) {
      var X = px - s.ox + 0.5, Y = py - s.oy + 0.5, gx = X - C[0], gy = Y - C[1], gz = -C[2];
      var q0 = Ai[0] * gx + Ai[1] * gy + Ai[2] * gz, q1 = Ai[3] * gx + Ai[4] * gy + Ai[5] * gz, q2 = Ai[6] * gx + Ai[7] * gy + Ai[8] * gz;
      var b = 2 * (q0 * dx + q1 * dy + q2 * dz), cc = q0 * q0 + q1 * q1 + q2 * q2 - 1, disc = b * b - 4 * aa * cc; if (disc < 0) continue;
      var t = (-b + Math.sqrt(disc)) / (2 * aa), h = [q0 + t * dx, q1 + t * dy, q2 + t * dz];
      if (o.clip && o.clip(h)) continue;
      var n = norm([Ai[0] * h[0] + Ai[3] * h[1] + Ai[6] * h[2], Ai[1] * h[0] + Ai[4] * h[1] + Ai[7] * h[2], Ai[2] * h[0] + Ai[5] * h[1] + Ai[8] * h[2]]);
      if (n[2] < 0.02) n = norm([n[0], n[1], 0.02]);
      var uv = o.uv ? o.uv(h) : [Math.atan2(h[0], h[2]) * rm, Math.asin(clamp(h[1], -1, 1)) * rm], i = py * s.w + px, mm = typeof m === 'function' ? m(h) : m; if (mm < 0) continue;
      s.put(i, t, mm, n[0], n[1], n[2], uv[0], uv[1], p); this.rec(i, p, X, Y, t, h);
    }
    return this;
  };
  /* tube: a sphere swept along path(t) -> [x, y, z] (local) with radius rad(t); o.m number or fn(t, v); o.dzk flattens depth; o.capped */
  W.prototype.tube = function (path, rad, o) {
    o = o || {}; var s = this.s, f = this.f, N = 160, P = [], len = [0], L = 0, i, dzk = o.dzk || 1, p = ++s.serial;
    for (i = 0; i <= N; i++) { P.push(F.ap(f, path(i / N))); if (i) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); len.push(L); } }
    var sd = 0, k = 1;
    while (sd <= L) {
      while (k < N && len[k] < sd) k++; var a = (sd - len[k - 1]) / Math.max(1e-6, len[k] - len[k - 1]), t = (k - 1 + a) / N, A0 = P[k - 1], A1 = P[k];
      var x = lerp(A0[0], A1[0], a), y = lerp(A0[1], A1[1], a), zc = lerp(A0[2], A1[2], a), tx = A1[0] - A0[0], ty = A1[1] - A0[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      var r = rad(t), R = r + 1;
      var X0 = Math.max(0, Math.floor(x + s.ox - R)), X1 = Math.min(s.w - 1, Math.ceil(x + s.ox + R)), Y0 = Math.max(0, Math.floor(y + s.oy - R)), Y1 = Math.min(s.h - 1, Math.ceil(y + s.oy + R));
      for (var py = Y0; py <= Y1; py++) for (var px = X0; px <= X1; px++) {
        var X = px - s.ox + 0.5, Y = py - s.oy + 0.5, gx = X - x, gy = Y - y, d2 = (gx * gx + gy * gy) / (r * r); if (d2 >= 1) continue;
        var along = gx * tx + gy * ty; if (o.capped && ((t <= 0.001 && along < 0) || (t >= 0.999 && along > 0))) continue;
        var hh = Math.sqrt(1 - d2), v = (gx * -ty + gy * tx) / r, n = norm([gx / r * dzk, gy / r * dzk, hh]), m = typeof o.m === 'function' ? o.m(t, v) : (o.m || 0); if (m < 0) continue;
        var z = zc + hh * r * dzk, ii = py * s.w + px;
        s.put(ii, z, m, n[0], n[1], n[2], sd, v, p); this.rec(ii, p, X, Y, z, [gx / r, gy / r, hh]);
      }
      sd += Math.max(0.5, r / 5);
    }
    return this;
  };
  /* flat polygon (webs, membranes): pts local [x, y, z]; the normal comes from the points (or o.n local), always turned to face the viewer */
  W.prototype.poly = function (pts, o) {
    o = o || {}; var s = this.s, f = this.f, P = pts.map(function (q) { return F.ap(f, q); }), n = [0, 0, 0], c = [0, 0, 0], m = o.m || 0, p = ++s.serial, i, j;
    for (i = 0; i < P.length; i++) { j = (i + 1) % P.length; n[0] += (P[i][1] - P[j][1]) * (P[i][2] + P[j][2]); n[1] += (P[i][2] - P[j][2]) * (P[i][0] + P[j][0]); n[2] += (P[i][0] - P[j][0]) * (P[i][1] + P[j][1]); c[0] += P[i][0] / P.length; c[1] += P[i][1] / P.length; c[2] += P[i][2] / P.length; }
    n = norm(n); var sn = o.n ? norm(F.mv(f.m, o.n)) : n; if (sn[2] < 0) sn = [-sn[0], -sn[1], -sn[2]]; if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    for (var py = Math.max(0, Math.floor(y0 + s.oy)); py <= Math.min(s.h - 1, Math.ceil(y1 + s.oy)); py++) for (var px = Math.max(0, Math.floor(x0 + s.ox)); px <= Math.min(s.w - 1, Math.ceil(x1 + s.ox)); px++) {
      var X = px - s.ox + 0.5, Y = py - s.oy + 0.5, inside = false;
      for (i = 0, j = P.length - 1; i < P.length; j = i++) { var xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside; }
      if (!inside) continue;
      var z = Math.abs(n[2]) > 0.05 ? c[2] - (n[0] * (X - c[0]) + n[1] * (Y - c[1])) / n[2] : c[2], ii = py * s.w + px;
      s.put(ii, z, m, sn[0], sn[1], sn[2], X, Y, p); this.rec(ii, p, X, Y, z, [0, 0, 1]);
    }
    return this;
  };
  /* a rotation matrix whose second column (local y) is n: for plates and bumps sitting on a surface */
  function onSurface(n) { var a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], t1 = norm(cross(a, n)), t2 = cross(t1, n); return [t1[0], n[0], t2[0], t1[1], n[1], t2[1], t1[2], n[2], t2[2]]; }

  /* ---------- per-pixel object coords for textures: KIT.q(c) -> { x, y, z (part-local px), hx, hy, hz (unit coords of the primitive) } ---------- */
  var CUR = null;
  function q(c) { var A = CUR, i = c.i * 3; return A ? { x: A.OB[i], y: A.OB[i + 1], z: A.OB[i + 2], hx: A.H[i], hy: A.H[i + 1], hz: A.H[i + 2] } : { x: c.x, y: c.y, z: 0, hx: 0, hy: 0, hz: 1 }; }

  /* ---------- textures (copied from kings.js and the turtle's scutes; all return a lum delta) ---------- */
  var tex = {
    scales: function (c, cw, ch, k) { var su = c.u / cw, sv = c.v * ch, row = Math.floor(su), fu = su - row, col = sv + (row & 1) * 0.5, fv = col - Math.floor(col), d = Math.hypot((fv - 0.5) * 1.15, fu * 0.95); return (d > 0.92 ? -0.28 : 0.16 * (0.55 - d)) * (k || 1); },
    pebble: function (x, y, cw, k) { var ch = cw * 0.8, row = Math.floor(y / ch), xs = x + (row & 1) * cw / 2, cx = Math.floor(xs / cw), fx = xs / cw - cx, fy = y / ch - row, d = Math.hypot(fx - 0.5, (fy - 0.5) * 1.1); return (d > 0.5 ? -0.22 : 0.12 * (0.35 - d) + (hash(cx, row, 3) - 0.5) * 0.08) * (k || 1); },
    plates: function (u, step) { var f = (u / step) % 1; if (f < 0) f += 1; return f < 0.16 ? -0.3 : f < 0.4 ? 0.1 : 0; },
    rings: function (u, step) { var f = (u / step) % 1; if (f < 0) f += 1; return f < 0.22 ? -0.22 : f > 0.75 ? 0.08 : 0; },
    cells: function (gx, gy, seed) {   // jittered cells (turtle scutes): returns { e: edge distance, d1, ring }
      var ix = Math.floor(gx), iy = Math.floor(gy), d1 = 9, d2 = 9;
      for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) { var px = ix + xx + 0.2 + hash(ix + xx, iy + yy, seed) * 0.6, py = iy + yy + 0.2 + hash(ix + xx, iy + yy, seed + 1) * 0.6, dd = Math.hypot(gx - px, gy - py); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; }
      return { e: d2 - d1, d1: d1 };
    },
    grain: function (x, y, s, k) { return (fbm(x / s, y / s, 7) - 0.5) * k; }
  };

  /* ---------- PARTS: each part(w, k) draws at w's frame; k = knobs, k.m = material indices ---------- */
  var parts = {};
  /* EYE looks along local +z. knobs: r, lid 0..1, veins, iris (fraction of r), pupil 'slit'|'round', m { sclera, iris, pupil, lid } */
  parts.eye = function (w, k) {
    var r = k.r || 10, ir = k.iris || 0.62, pr = k.pupilW || 0.16, lid = k.lid || 0;
    w.ell([0, 0, 0], [r, r, r], { m: k.m.sclera });
    w.ell([0, 0, 0], [r * 1.02, r * 1.02, r * 1.02], { m: k.m.iris, clip: function (h) { return h[2] < 0 || Math.hypot(h[0], h[1]) > ir; } });
    w.ell([0, 0, 0], [r * 1.04, r * 1.04, r * 1.04], { m: k.m.pupil, clip: function (h) { return h[2] < 0 || (k.pupil === 'round' ? Math.hypot(h[0], h[1]) > ir * 0.45 : Math.abs(h[0]) > pr * ir || Math.abs(h[1]) > ir * 0.85); } });
    w.ell([-r * 0.34, -r * 0.38, r * 0.86], [r * 0.16, r * 0.13, r * 0.1], { m: k.m.glint === undefined ? k.m.sclera : k.m.glint });
    if (k.m.lid !== undefined) { w.ell([0, -r * 1.05 + lid * r * 1.1, r * 0.1], [r * 1.18, r * 0.5 + lid * r * 0.5, r * 1.1], { m: k.m.lid }); if (lid > 0) w.ell([0, r * 1.1 - lid * r * 0.5, r * 0.1], [r * 1.15, r * 0.45, r * 1.05], { m: k.m.lid }); }
  };
  /* the eye's sclera / iris shading for materials: veins as in the Maw's eye (fbm cracks), emissive core */
  parts.eyeEmis = { sclera: function (veins) { return function (c) { var Q = q(c), d = Math.hypot(Q.hx, Q.hy) * (Q.hz > 0 ? 1 : 1.4); if (veins && Math.abs(fbm(Q.hx * 6, Q.hy * 6, 40) - 0.5) < 0.04 && d > 0.55) return 1; return d > 0.93 ? 2 : clamp(Math.round(6.2 - d * 4.4), 2, 5); }; },
    iris: function (c) { var Q = q(c), a = Math.atan2(Q.hy, Q.hx), rr = Math.hypot(Q.hx, Q.hy) / 0.62; return clamp(Math.round(4.6 - rr * 3.4 + (fbm(a * 6, rr * 3, 61) - 0.5) * 2.4), 0, 5); } };
  /* FANG ROW: k.path(t) -> base [x, y, z]; count, len [min, max], curve (px of sideways hook), dir 'down'|'up' or [x, y, z], r (base radius), m */
  parts.fangRow = function (w, k) {
    var n = k.count || 6, L = k.len || [8, 14], dir = k.dir === 'up' ? [0, -1, 0] : k.dir === 'down' || !k.dir ? [0, 1, 0] : norm(k.dir), side = norm(cross(dir, [0, 0, 1]));
    for (var i = 0; i < n; i++) { (function (i) {
      var b = k.path(n === 1 ? 0.5 : i / (n - 1)), h = hash(i, k.seed || 3, 77), len = lerp(L[0], L[1], (i % 2 ? 0.25 : 0.75) * 0.6 + h * 0.4), cu = (k.curve || 0) * (i & 1 ? 1 : -0.7), r0 = (k.r || 3) * (len > (L[0] + L[1]) / 2 ? 1.2 : 1);
      w.tube(function (u) { return [b[0] + dir[0] * u * len + side[0] * u * u * cu, b[1] + dir[1] * u * len + side[1] * u * u * cu, b[2] + dir[2] * u * len + side[2] * u * u * cu]; }, function (u) { return Math.max(0.6, r0 * (1 - u)); }, { m: k.m, capped: true });
    })(i); }
  };
  /* TENTACLE (the Maw's): h, r0 (root radius), curl, suckers on/off, side -1|1, seed, m { skin, sucker } */
  parts.tentacle = function (w, k) {
    var h = k.h || 200, side = k.side || 1, seed = k.seed || 0.4, curl = k.curl || 0, r0 = k.r0 || 30;
    var pts = function (t) {
      if (t < 0.72) { var u = t / 0.72; return [side * (Math.sin(u * 2.4 + seed) * 26 - 10 * u), 60 - u * h, 0]; }
      var qq = (t - 0.72) / 0.28, a = qq * Math.PI * (1.3 + curl), R = 34 * (1 - qq * 0.55), top = [side * (Math.sin(2.4 + seed) * 26 - 10), 60 - h];
      return [top[0] - side * (R - Math.cos(a) * R), top[1] - Math.sin(a) * R, 0];
    };
    w.tube(pts, function (t) { return Math.max(1.5, r0 * (1 - t * 0.86)); }, { m: function (t, v) { return k.suckers !== false && v * side > 0.3 ? k.m.sucker : k.m.skin; } });
  };
  /* FIN WEB (the Maw's pectoral fin): rays, spread [deg from, deg to], len, m { ray, web } */
  parts.finWeb = function (w, k) {
    var n = k.rays || 5, a0 = (k.spread || [-12, 80])[0] * D2R, a1 = (k.spread || [-12, 80])[1] * D2R, L = k.len || 100, web = [[0, 0, 0]];
    for (var i = 0; i < n; i++) { var a = lerp(a0, a1, n === 1 ? 0 : i / (n - 1)), ll = L * (1 - Math.abs(i - (n - 1) / 2) / n * 0.4), tp = [Math.cos(a) * ll, Math.sin(a) * ll * 0.8, -4];
      (function (tp) { w.tube(function (u) { return [tp[0] * u, tp[1] * u - Math.sin(u * 3) * 5, tp[2] * u]; }, function (u) { return Math.max(0.8, (k.r || 4) * (1 - u)); }, { m: k.m.ray, capped: true }); })(tp);
      web.push(tp); if (i < n - 1) { var am = a + (a1 - a0) / (n - 1) / 2; web.push([Math.cos(am) * ll * 0.74, Math.sin(am) * ll * 0.6, -4]); } }
    w.poly(web, { m: k.m.web });
  };
  /* SHELL: a dome (ellipsoid r [rx, ry, rz]) with raised plates over its top and barnacle bumps on its sides.
     knobs: r, plates (count), lift (px proud), bumps (count), cap (how far down the plates reach, rad), seed, m { shell, plate, bump } */
  parts.shell = function (w, k) {
    var r = k.r, n = k.plates || 9, cap = k.cap || 1.25, lift = k.lift || 3, seed = k.seed || 1;
    w.ell([0, 0, 0], r, { m: k.m.shell, clip: k.clip });
    if (k.cells) { cellPlates(w, k); n = 0; }   // big plates (one per seed direction) with seams between them
    var ps = Math.max(r[0], r[2]) * 2.1 / Math.sqrt(n || 1);
    for (var i = 0; i < n; i++) {
      var ph = cap * Math.sqrt((i + 0.5) / n), th = i * 2.39996 + seed, u = [Math.sin(ph) * Math.cos(th), -Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      var P = [u[0] * r[0], u[1] * r[1], u[2] * r[2]], N = norm([u[0] / r[0], u[1] / r[1], u[2] / r[2]]), sz = ps * (0.8 + hash(i, seed, 5) * 0.4), th2 = sz * 0.28;
      w.ell([P[0] + N[0] * (lift - th2), P[1] + N[1] * (lift - th2), P[2] + N[2] * (lift - th2)], [sz * 0.62, th2, sz * 0.52], { m: k.m.plate === undefined ? k.m.shell : k.m.plate, R: onSurface(N) });
    }
    for (i = 0; i < (k.bumps || 0); i++) {
      var ph2 = lerp(0.55, 1.35, hash(i, seed, 9)), th3 = hash(i, seed, 10) * Math.PI * 2, u2 = [Math.sin(ph2) * Math.cos(th3), -Math.cos(ph2), Math.sin(ph2) * Math.sin(th3)];
      if (u2[2] > (k.bumpFront === undefined ? 0.45 : k.bumpFront)) continue;   // keep the barnacles off the face
      var bl = k.cells && -u2[1] > (k.cellFloor || 0.25) ? (k.lift || 3) : 0, P2 = [u2[0] * (r[0] + bl), u2[1] * (r[1] + bl), u2[2] * (r[2] + bl)], N2 = norm([u2[0] / r[0], u2[1] / r[1], u2[2] / r[2]]), br = 2.6 + hash(i, seed, 11) * 2.8;
      w.ell([P2[0] + N2[0] * br * 0.3, P2[1] + N2[1] * br * 0.3, P2[2] + N2[2] * br * 0.3], [br, br * 0.9, br], { m: k.m.bump, R: onSurface(N2) });
    }
  };
  /* CELL PLATES: k.cells = seed directions (in the dome's unit space); each plate is a smaller, more curved dome (k.curve 0.6..0.9 of the shell)
     that touches the shell k.lift px above it at its seed and is clipped to its cell, k.seam px short of the neighbour: every plate gets its own
     lit side and shade side, the shell shows in the seams (crevice + ink where the step is deeper than inkThr). Plates only where -y > k.cellFloor. */
  function cellPlates(w, k) {
    var r = k.r, S = k.cells.map(norm), kk = k.curve || 0.75, lift = k.lift || 5, seam = k.seam || 0.09, floor = k.cellFloor || 0.25;
    S.forEach(function (sd, ci) {
      var n = norm([sd[0] / r[0], sd[1] / r[1], sd[2] / r[2]]), pr = [r[0] * kk, r[1] * kk, r[2] * kk], C = [(1 - kk) * r[0] * sd[0] + lift * n[0], (1 - kk) * r[1] * sd[1] + lift * n[1], (1 - kk) * r[2] * sd[2] + lift * n[2]];
      w.ell(C, pr, { m: k.m.plate === undefined ? k.m.shell : k.m.plate, clip: function (h) {
        var p = norm([(C[0] + h[0] * pr[0]) / r[0], (C[1] + h[1] * pr[1]) / r[1], (C[2] + h[2] * pr[2]) / r[2]]);
        if (-p[1] < floor) return true;
        var own = p[0] * sd[0] + p[1] * sd[1] + p[2] * sd[2], best = -9; for (var j = 0; j < S.length; j++) if (j !== ci) best = Math.max(best, p[0] * S[j][0] + p[1] * S[j][1] + p[2] * S[j][2]);
        return own - best < seam; } });
    });
  }
  /* barnacle bump shading: a dark crater on top, a pale lip around it (use as the bump material's tex) */
  parts.bumpTex = function (c) { var Q = q(c), rr = Math.hypot(Q.hx, Q.hz); return Q.hy > 0.7 && rr < 0.42 ? -0.6 : Q.hy > 0.45 && rr < 0.75 ? 0.22 : (hash(Math.floor(Q.x * 2), Math.floor(Q.z * 2), 13) - 0.5) * 0.2; };
  /* HORN along local +x: len, bend (px of upward hook at the tip), r0, rings (count of ridges, 0 = smooth), m */
  parts.horn = function (w, k) {
    var L = k.len || 60, B = k.bend || 20, r0 = k.r0 || 9, R = k.rings || 0;
    w.tube(function (t) { return [t * L, -t * t * B, 0]; }, function (t) { var f = (t * R) % 1, rr = r0 * (1 - t * 0.9); return Math.max(0.7, R && f < 0.22 && t < 0.85 ? rr * 0.88 : rr); }, { m: k.m, capped: true });
  };
  /* SPINES along a row: path(t) -> base, count, len [min, max], r, dir(t) -> [x, y, z] (or a fixed vector), lean (bend toward +x), m */
  parts.spines = function (w, k) {
    var n = k.count || 5, L = k.len || [5, 9];
    for (var i = 0; i < n; i++) { (function (i) {
      var t = n === 1 ? 0.5 : i / (n - 1), b = k.path(t), d = norm(typeof k.dir === 'function' ? k.dir(t) : (k.dir || [0, -1, 0])), len = lerp(L[0], L[1], hash(i, k.seed || 2, 31)), ln = k.lean || 0;
      w.tube(function (u) { return [b[0] + d[0] * u * len + ln * u * u, b[1] + d[1] * u * len, b[2] + d[2] * u * len]; }, function (u) { return Math.max(0.6, (k.r || 2.5) * (1 - u)); }, { m: k.m, capped: true });
    })(i); }
  };
  /* CLAW along local +x (palm, fixed finger below, hinged finger on top): size, open (deg), teeth (count per finger), m { shell, tip, tooth } */
  parts.claw = function (w, k) {
    var S = k.size || 1, op = k.open || 0, M = k.m, nT = k.teeth === undefined ? 4 : k.teeth;
    w.ell([22 * S, 2 * S, 0], [27 * S, 20 * S, 15 * S], { m: M.shell });   // the swollen palm
    w.ell([6 * S, -2 * S, 2 * S], [12 * S, 11 * S, 10 * S], { m: M.shell });   // the heel, where the wrist goes in
    var pol = function (t) { return [lerp(40, 88, t) * S, (lerp(10, 2, t) - Math.sin(t * Math.PI) * 3 - t * t * 5) * S, lerp(2, 0, t) * S]; };
    w.tube(pol, function (t) { return Math.max(1.2, lerp(11, 1.5, Math.pow(t, 0.8)) * S); }, { m: function (t) { return t > 0.6 ? M.tip : M.shell; }, capped: true, dzk: 0.85 });
    parts.fangRow(w, { path: function (t) { var p = pol(lerp(0.12, 0.62, t)); return [p[0], p[1] - lerp(7, 3.5, t) * S, p[2] + 2 * S]; }, count: nT, len: [3 * S, 5.5 * S], r: 2.6 * S, dir: 'up', m: M.tooth, seed: 5 });
    var dw = w.at([36 * S, -12 * S, 0], [['z', -op]]);
    var dac = function (t) { return [lerp(0, 54, t) * S, (-Math.sin(t * Math.PI) * 6 + t * t * 12) * S, 2 * S]; };
    dw.tube(dac, function (t) { return Math.max(1.2, lerp(10, 1.5, Math.pow(t, 0.8)) * S); }, { m: function (t) { return t > 0.62 ? M.tip : M.shell; }, capped: true, dzk: 0.85 });
    parts.fangRow(dw, { path: function (t) { var p = dac(lerp(0.15, 0.62, t)); return [p[0], p[1] + lerp(6, 3.5, t) * S, p[2] + 2 * S]; }, count: nT, len: [3 * S, 5 * S], r: 2.4 * S, dir: 'down', m: M.tooth, seed: 9 });
    parts.spines(w, { path: function (t) { return [lerp(4, 40, t) * S, (-17 + Math.sin(t * Math.PI) * -3) * S, 4 * S]; }, count: k.spines === undefined ? 4 : k.spines, len: [3 * S, 5.5 * S], r: 2.2 * S, dir: [0.3, -1, 0.2], lean: 2 * S, m: M.shell, seed: 4 });
  };
  /* LEG along local +x: l1, l2 (segment lengths), r, lift (deg: the first segment's angle, negative = up), knee (deg), spikes, m { seg, tip, joint } */
  parts.leg = function (w, k) {
    var l1 = k.l1 || 40, l2 = k.l2 || 44, r = k.r || 6, M = k.m;
    var a = w.at([0, 0, 0], [['z', k.lift || -30]]);
    a.tube(function (t) { return [t * l1, -Math.sin(t * Math.PI) * 2, 0]; }, function (t) { return r * lerp(1, 0.86, t) * (Math.sin(t * Math.PI) * 0.12 + 0.94); }, { m: M.seg, dzk: 0.7 });
    parts.spines(a, { path: function (t) { return [lerp(0.2, 0.85, t) * l1, -r * 0.85, 1]; }, count: k.spikes === undefined ? 3 : k.spikes, len: [2, 3.6], r: 1.5, dir: [0.4, -1, 0], m: M.seg, seed: 6 });
    a.ell([l1, 0, 0], [r * 0.95, r * 0.95, r * 0.75], { m: M.joint === undefined ? M.seg : M.joint });
    var b = a.at([l1, 0, 0], [['z', k.knee || 100]]);
    b.tube(function (t) { return [t * l2, Math.sin(t * Math.PI) * -1.5, 0]; }, function (t) { return Math.max(0.7, r * 0.86 * (1 - Math.pow(t, 1.6) * 0.88)); }, { m: function (t) { return t > 0.8 ? M.tip : M.seg; }, dzk: 0.7, capped: true });
  };

  /* ---------- RIG: node = { at: [x, y, z], rot: [[axis, deg or pose key, base]], mirror, draw(w, pose), kids: [...] } ---------- */
  function walk(node, w, pose, only, on) {
    on = on || !only || (node.tag && only.indexOf(node.tag) >= 0);
    var rots = (node.rot || []).map(function (r) { var v = typeof r[1] === 'string' ? (pose[r[1]] || 0) + (r[2] || 0) : r[1]; return [r[0], v]; });
    var cw = w.at(node.at || [0, 0, 0], rots, node.mirror);
    if (node.draw && on) node.draw(cw, pose);
    (node.kids || []).forEach(function (kd) { walk(kd, cw, pose, only, on); });
  }
  /* geometry of one pose at one view: camera = pitch (x) * yaw (y). Baked later, once per colourway (the buffers are only read by bake). */
  function geo(rc, pose, view, only) {   // only: a list of node tags to draw (with their subtrees), for measuring
    var b = rc.bounds, s = SC.make(b[2] - b[0], b[3] - b[1], -b[0], -b[1]), w = new W(s, F.then(F.I(), [0, 0, 0], [['x', rc.pitch || 0], ['y', (view && view.yaw) || 0]]));
    walk(rc.root, w, pose || {}, only);
    return { s: s, A: w.A, x0: b[0], y0: b[1] };
  }
  function bake(g, rc) { CUR = g.A; try { var r = g.s.bake(rc.mats, rc.light); if (rc.edgeRim) edgeRim(g, r.cv, rc); return { cv: r.cv, wh: SC.white(r.cv, 2), x0: g.x0, y0: g.y0 }; } finally { CUR = null; } }
  /* rim light ONLY on the outer silhouette edge: a body pixel whose neighbour toward the light (within o.w px, max 2) is empty, and whose normal faces the light.
     rc.edgeRim = { col, w, dir: [dx, dy] toward the light, face }. The colour goes through SCULPT.recolor as slot 'rim'. */
  function edgeRim(g, cv, rc) {
    var o = rc.edgeRim, s = g.s, W = s.w, H = s.h, M = s.M, wd = Math.min(2, o.w || 2), d = o.dir || [-1, -1], c = SC.hex(o.col), f = SC.recolor; if (typeof f === 'function') c = f(c, 'rim', null);
    var gx = cv.getContext('2d'), im = gx.getImageData(0, 0, W, H), D = im.data, dl = Math.hypot(d[0], d[1]);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var i = y * W + x; if (M[i] < 0 || rc.mats[M[i]].noRim) continue;
      if ((s.NX[i] * d[0] + s.NY[i] * d[1]) / dl < (o.face === undefined ? 0.25 : o.face)) continue;
      var edge = false; for (var k = 1; k <= wd && !edge; k++) { var qx = x + Math.round(d[0] / dl * k), qy = y + Math.round(d[1] / dl * k); if (qx < 0 || qy < 0 || qx >= W || qy >= H || M[qy * W + qx] < 0) edge = true; }
      if (edge) { D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; } }
    gx.putImageData(im, 0, 0);
  }

  /* ---------- COLOURWAYS through SCULPT.recolor: hue rotation that keeps each colour's HSL lightness.
     way = { body: {dh, spread, sat, c}, glow: {...}, light: {...} }; glow = emissive ramps (mat.glow, or noInk + emis), light = hi + rim.
     h' = c + dh + (h - c) * spread (spread 1 = plain rotation; negative flips the ramp's hue shift) ---------- */
  function rgb2hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d > 1e-6) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; function f(p, q2, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q2 - p) * 6 * t : t < 0.5 ? q2 : t < 2 / 3 ? p + (q2 - p) * (2 / 3 - t) * 6 : p; }
    if (s === 0) { var v = Math.round(l * 255); return [v, v, v]; } var q2 = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q2; return [Math.round(f(p, q2, h + 1 / 3) * 255), Math.round(f(p, q2, h) * 255), Math.round(f(p, q2, h - 1 / 3) * 255)]; }
  function shift(rgb, t) { if (!t) return rgb; var x = rgb2hsl(rgb), c = t.c === undefined ? 200 : t.c, dh = x[0] - c; dh = ((dh + 540) % 360) - 180; return hsl2rgb(c + (t.dh || 0) + dh * (t.spread === undefined ? 1 : t.spread), clamp(x[1] * (t.sat === undefined ? 1 : t.sat), 0, 1), t.gamma ? Math.pow(x[2], t.gamma) : x[2]); }   // gamma < 1 lifts the lights (more contrast on a desaturated way)
  function recolor(way) {
    if (!way) return null;
    return function (rgb, slot, m) { var glow = slot === 'emis' || (slot === 'ramp' && m && (m.glow || (m.noInk && m.emis))); return shift(rgb, glow ? way.glow : slot === 'hi' || slot === 'rim' ? (way.light || way.body) : way.body); };
  }
  /* opaque bounding box of a canvas */
  function crop(cv) { var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (var y = 0; y < cv.height; y++) for (var x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1]; }

  window.KIT = { W: W, F: F, q: q, tex: tex, parts: parts, onSurface: onSurface, geo: geo, bake: bake, recolor: recolor, shift: shift, crop: crop };
})();
