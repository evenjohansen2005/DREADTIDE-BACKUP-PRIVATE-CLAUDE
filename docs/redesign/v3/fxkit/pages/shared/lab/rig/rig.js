/* rig.js: a 2D BONE RIG that stays true pixel art.
   A character = bones (any number, any proportions) + hand-pixelled sprites pinned to bones + limbs drawn as pixel-perfect strokes.
   A frame is made on the ART-PIXEL grid: no blur, no blending. Sprites turn only in 22.5 degree steps: 90 degree turns are lossless, the
   steps between come from a hand-drawn angle set when the part has one, else from a RotSprite-style turn on the letter grid (never on colours).
   After all parts are down a clean-up pass draws the dark outside line, a shade line where one part lies on another, and removes dirt.
   API (ten lines, see NOTES.md):  RIG.make(spec) -> character;  RIG.pose(ch, anim, frame) -> pose;  RIG.render(ch, pose, t) -> frame;
   RIG.draw(ctx, frame, x, y, px, flip);  RIG.S(name, pivot, rows, opt) defines a sprite;  RIG.item(id, def), RIG.foe(id, def), RIG.anim(set, name, def). */
(function (root) {
  'use strict';
  var R = {}; root.RIG = R;
  var D2R = Math.PI / 180;

  /* ---------- colour ---------- */
  function h2i(h) { if (typeof h === 'number') return h; h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return parseInt(h, 16); }
  function hsl(i) { var r = (i >> 16 & 255) / 255, g = (i >> 8 & 255) / 255, b = (i & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s, l]; }
  function rgb(h, s, l) { s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l)); var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0; h = ((h % 360) + 360) % 360; if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; } return (Math.round((r + m) * 255) << 16) | (Math.round((g + m) * 255) << 8) | Math.round((b + m) * 255); }
  function toward(h, t, by) { var d = ((t - h + 540) % 360) - 180; return h + Math.max(-by, Math.min(by, d)); }
  /* a three-tone ramp from one colour: the light leans to yellow, the shadow leans to blue-violet (never just darker) */
  R.ramp = function (base) { if (base instanceof Array) return base.map(h2i); var b = h2i(base), q = hsl(b); return [rgb(toward(q[0], 55, 10), q[1] * .95, q[2] + (1 - q[2]) * .3 + .03), b, rgb(toward(q[0], 265, 12), Math.min(1, q[1] * 1.02), q[2] * .7)]; };
  R.dark = function (i, k) { var q = hsl(i); return rgb(toward(q[0], 255, 20), q[1], q[2] * (k || .5)); };
  var TRI = { A: 'ABC', D: 'DEF', G: 'GHI', M: 'MNO', X: 'XYZ', P: 'PQR', s: 'stu', h: 'hij' };
  R.pal = function (mats, parent) { var p = parent ? Object.create(parent) : {}, k, r; for (k in mats) { if (TRI[k]) { r = R.ramp(mats[k]); p[TRI[k][0]] = r[0]; p[TRI[k][1]] = r[1]; p[TRI[k][2]] = r[2]; } else p[k] = h2i(mats[k]); } return p; };
  R.RAR = [['Common', '#9aa4b0'], ['Uncommon', '#4cc35c'], ['Rare', '#3d8df2'], ['Epic', '#a65cf0'], ['Legendary', '#f5b83a'], ['Mythical', '#ff3f74'], ['Secret', '#ffffff']];
  R.INK = h2i('#1b1426');

  /* ---------- sprites: rows of letters, one letter = one art pixel = one palette slot ---------- */
  R.sprites = {};
  function grid(rows, p) { var w = 0, i; for (i = 0; i < rows.length; i++) w = Math.max(w, rows[i].length); var d = ''; for (i = 0; i < rows.length; i++) { var s = rows[i]; while (s.length < w) s += '.'; d += s; } return { w: w, h: rows.length, d: d.split(''), px: p[0], py: p[1] }; }
  /* opt: dir = the angle the drawn art points along its bone (0 right, 90 down, -90 up); set = {22:{p,rows},45:..,67:..} hand-drawn turned versions (clockwise) */
  R.S = function (name, p, rows, opt) { opt = opt || {}; var s = { name: name, dir: opt.dir || 0, g: [grid(rows, p), null, null, null], hand: [1, 0, 0, 0], cache: {} }, k; if (opt.set) for (k in opt.set) { var i = k / 22.5 | 0; s.g[i] = grid(opt.set[k].rows, opt.set[k].p); s.hand[i] = 1; } R.sprites[name] = s; return s; };
  /* a copy of a sprite with its top n rows emptied (hair under a hat) */
  R.clipped = function (name, n) { var k = name + '#' + n, s = R.sprites[name]; if (R.sprites[k]) return k; var g = s.g[0], d = g.d.slice(), i; for (i = 0; i < Math.min(d.length, n * g.w); i++) d[i] = '.'; R.sprites[k] = { name: k, dir: s.dir, g: [{ w: g.w, h: g.h, d: d, px: g.px, py: g.py }, null, null, null], hand: [1, 0, 0, 0], cache: {} }; return k; };
  /* a twice-as-big copy of a sprite for giant props (EPX: still one art pixel per pixel, stair-steps smoothed, no new colours) */
  R.double = function (name, as) { var s = R.sprites[name], g = scale2x(s.g[0]); g.px = s.g[0].px * 2; g.py = s.g[0].py * 2; R.sprites[as] = { name: as, dir: s.dir, g: [g, null, null, null], hand: [1, 0, 0, 0], cache: {} }; return as; };
  function scale2x(g) { var w = g.w, h = g.h, d = g.d, o = new Array(w * h * 4), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var P = d[y * w + x], A = y ? d[(y - 1) * w + x] : '.', B = x < w - 1 ? d[y * w + x + 1] : '.', C = x ? d[y * w + x - 1] : '.', E = y < h - 1 ? d[(y + 1) * w + x] : '.', i = (y * 2) * w * 2 + x * 2; o[i] = (C === A && C !== E && A !== B) ? A : P; o[i + 1] = (A === B && A !== C && B !== E) ? B : P; o[i + w * 2] = (E === C && E !== B && C !== A) ? C : P; o[i + w * 2 + 1] = (B === E && B !== A && E !== C) ? B : P; } return { w: w * 2, h: h * 2, d: o }; }
  function turn(g, deg, how) {          /* how: 'rs' RotSprite-style (default), 'nn' naive nearest (only to show why not) */
    var S = 1, G = g; if (how !== 'nn') { G = scale2x(scale2x(scale2x(g))); S = 8; }
    var cs = Math.cos(deg * D2R), sn = Math.sin(deg * D2R), rr = 0, i, cx = g.px + .5, cy = g.py + .5;
    [[0, 0], [g.w, 0], [0, g.h], [g.w, g.h]].forEach(function (c) { rr = Math.max(rr, Math.hypot(c[0] - cx, c[1] - cy)); }); rr = Math.ceil(rr) + 1;
    var n = rr * 2 + 1, o = new Array(n * n), X, Y;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var vx = X - rr, vy = Y - rr, sx = cx + vx * cs + vy * sn, sy = cy - vx * sn + vy * cs, ix = Math.floor(sx * S), iy = Math.floor(sy * S); o[Y * n + X] = (ix < 0 || iy < 0 || ix >= G.w || iy >= G.h) ? '.' : G.d[iy * G.w + ix]; }
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { i = Y * n + X; if (o[i] !== '.' && (X ? o[i - 1] : '.') === '.' && (X < n - 1 ? o[i + 1] : '.') === '.' && (Y ? o[i - n] : '.') === '.' && (Y < n - 1 ? o[i + n] : '.') === '.') o[i] = '.'; }
    return { w: n, h: n, d: o, px: rr, py: rr };
  }
  function rot90(g) { var w = g.w, h = g.h, o = new Array(w * h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) o[x * h + (h - 1 - y)] = g.d[y * w + x]; return { w: h, h: w, d: o, px: h - 1 - g.py, py: g.px }; }
  R.turned = function (s, n, how) {      /* n = sixteenth turns clockwise */
    n = ((n % 16) + 16) % 16; var key = n + (how || ''); if (s.cache[key]) return s.cache[key];
    var sub = n & 3, q = n >> 2, g = (how ? null : s.g[sub]) || (sub ? turn(s.g[0], sub * 22.5, how) : s.g[0]); while (q--) g = rot90(g); return (s.cache[key] = g);
  };

  /* ---------- the frame buffer (art pixels) ---------- */
  function Buf(w, h) { this.w = w; this.h = h; this.c = new Int32Array(w * h).fill(-1); this.g = new Uint16Array(w * h); this.o = new Uint16Array(w * h); this.f = new Uint8Array(w * h); }
  var FX = 1, NOSEP = 2, GLOW = 4;
  function mix(a, b, u) { return (Math.round((a >> 16 & 255) * (1 - u) + (b >> 16 & 255) * u) << 16) | (Math.round((a >> 8 & 255) * (1 - u) + (b >> 8 & 255) * u) << 8) | Math.round((a & 255) * (1 - u) + (b & 255) * u); }
  R.mix = mix;
  Buf.prototype.set = function (x, y, c, g, o, f) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; var i = y * this.w + x; this.c[i] = c; this.g[i] = g; this.o[i] = o; this.f[i] = f | 0; };
  Buf.prototype.blit = function (g, X, Y, pal, gid, oi, fl, shear, sq) {
    var W2 = g.w + (sq ? sq[0] : 0), H2 = g.h + (sq ? sq[1] : 0), pxs = Math.round(g.px * W2 / g.w), pys = sq && sq[1] ? H2 - (g.h - g.py) : g.py, dx, dy;
    for (dy = 0; dy < H2; dy++) { var sy = Math.min(g.h - 1, Math.floor(dy * g.h / H2)), sh = shear ? Math.round((pys - dy) * shear) : 0; for (dx = 0; dx < W2; dx++) { var c = pal[g.d[sy * g.w + Math.min(g.w - 1, Math.floor(dx * g.w / W2))]]; if (c === undefined) continue; this.set(X - pxs + dx + sh, Y - pys + dy, c, gid, oi, fl); } }
  };
  function brush(w) { var o = [], c = (w - 1) / 2, r2 = w * w / 4 - .3, x, y; if (w <= 1) return [[0, 0]]; for (y = 0; y < w; y++) for (x = 0; x < w; x++) if ((x - c) * (x - c) + (y - c) * (y - c) <= r2) o.push([x - Math.floor(c), y - Math.floor(c)]); return o; }
  var BR = {}; function br(w) { return BR[w] || (BR[w] = brush(w)); }
  function line(x0, y0, x1, y1, fn) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy, n = Math.max(dx, dy), i = 0; for (; ;) { fn(x0, y0, n ? i / n : 0); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } i++; } }
  /* a limb: one or more strokes that share one shading (so an elbow or a knee has no seam and no hole) */
  Buf.prototype.limb = function (segs, gid, oi, fl) {
    var m = {}, W = this.w, k, self = this;
    segs.forEach(function (s) { line(s.x0, s.y0, s.x1, s.y1, function (x, y, t) { var w = Math.max(1, Math.round(s.w0 + (s.w1 - s.w0) * t)), b = s.bands, mat = b[b.length - 1][1], j, B = br(w); for (j = 0; j < b.length; j++) if (t <= b[j][0]) { mat = b[j][1]; break; } for (j = 0; j < B.length; j++) m[(y + B[j][1]) * W + x + B[j][0]] = [mat, s.pal, w]; }); });
    for (k in m) { k = +k; var e = m[k], t3 = TRI[e[0]] || (e[0] + e[0] + e[0]), up = m[k - W], lf = m[k - 1], dn = m[k + W], rt = m[k + 1], c = ((!dn || !rt) && e[2] >= 3) ? t3[2] : (!up && e[2] >= 4) ? t3[0] : t3[1], col = e[1][c]; if (col !== undefined) self.set(k % W, (k / W) | 0, col, gid, oi, fl); }
  };
  Buf.prototype.poly = function (pts, col, gid, oi, fl) { var y0 = 1e9, y1 = -1e9, i, y; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); for (y = Math.floor(y0); y <= Math.ceil(y1); y++) { var xs = [], yc = y + .5; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.ceil(xs[i] - .5); x + .5 <= xs[i + 1]; x++) this.set(x, y, col, gid, oi, fl); } };
  function hash(a, b, c) { var n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  R.hash = hash;

  /* ---------- skeleton ---------- */
  /* bone: {n, p parent, at [x,y] from the parent's start (tip:1 = from its end; the offset turns with the parent), len, a rest angle (world, degrees),
     inh:1 = angle follows the parent, z, L [layers], ik {child, target, rest [x,y], bend}, chain {n, seg, curl, amp, lag, per, w0, w1, mat} } */
  function num(v) { return typeof v === 'number'; }
  R.solve = function (ch, pose, t, vel) {
    var W = {}, over = {}, i, B = ch.bones, K = ch.ps || 1; t = t || 0;
    for (i = 0; i < B.length; i++) {
      var b = B[i], P = b.p ? W[b.p] : null, pd = P ? P.d : 0, at = b.at || [0, 0], cs = Math.cos(pd * D2R), sn = Math.sin(pd * D2R);
      var bx = P ? (b.tip ? P.tx : P.x) : 0, by = P ? (b.tip ? P.ty : P.y) : 0, x = bx + at[0] * cs - at[1] * sn, y = by + at[0] * sn + at[1] * cs;
      if (b.root) { y += ch.groundY || 0; if (pose.root) { x += pose.root[0] * K; y += pose.root[1] * K; } }
      var pv = pose[b.n], a = over[b.n] !== undefined ? over[b.n] : b.inh ? b.a + pd + (num(pv) ? pv : 0) : (num(pv) ? pv : b.a + (b.lean ? pd : 0));
      var L = b.len + (pose.len && pose.len[b.n] || 0), w = { x: x, y: y, a: a, d: a - b.a, b: b };
      if (b.ik) {
        var c = ch.bone[b.ik.child], tg = pose[b.ik.target] || b.ik.rest, tx = (pose[b.ik.target] ? tg[0] * K : tg[0]), ty = (pose[b.ik.target] ? tg[1] * K : tg[1]) + (ch.groundY || 0);
        if (b.ik.rel) { tx += x; ty += y - (ch.groundY || 0); }
        var L2 = c.len + (pose.len && pose.len[c.n] || 0), dx = tx - x, dy = ty - y, d = Math.max(.01, Math.min(L + L2 - .01, Math.hypot(dx, dy))), th = Math.atan2(dy, dx), ph = Math.acos(Math.max(-1, Math.min(1, (L * L + d * d - L2 * L2) / (2 * L * d))));
        a = (th - (b.ik.bend || 1) * ph) / D2R; var kx = x + L * Math.cos(a * D2R), ky = y + L * Math.sin(a * D2R); over[c.n] = Math.atan2(y + Math.sin(th) * d - ky, x + Math.cos(th) * d - kx) / D2R; w.a = a; w.d = a - b.a;
      }
      if (b.chain) {
        var q = b.chain, pts = [[x, y]], cu = num(pose[b.n + '.curl']) ? pose[b.n + '.curl'] : q.curl || 0, am = num(pose[b.n + '.amp']) ? pose[b.n + '.amp'] : q.amp || 0, j, ang = a;
        for (j = 0; j < q.n; j++) { ang = a + cu * j + am * ((j + 1) / q.n) * Math.sin(2 * Math.PI * t / (q.per || 12) - j * (q.lag || .9) + (q.ph || 0)) + (q.drag || 0) * (vel || 0) * (j + 1); var l = pts[j]; pts.push([l[0] + q.seg * Math.cos(ang * D2R), l[1] + q.seg * Math.sin(ang * D2R)]); }
        w.pts = pts; w.tx = pts[q.n][0]; w.ty = pts[q.n][1]; w.ta = ang;
      } else { w.tx = x + L * Math.cos(w.a * D2R); w.ty = y + L * Math.sin(w.a * D2R); }
      W[b.n] = w;
    }
    return W;
  };

  /* ---------- render one frame ---------- */
  var GID = {}, gidN = 1; function gid(n) { return GID[n] || (GID[n] = gidN++); }
  R.render = function (ch, pose, t, opt) {
    opt = opt || {}; t = t || 0; pose = pose || {}; var bx = ch.box, buf = new Buf(bx.w, bx.h), W = R.solve(ch, pose, t, opt.vel), ops = [], limbs = {}, i, j, ox = bx.ox, oy = bx.oy, V = pose.v || {}, Z = pose.z || {}, SQ = pose.sq || {}, glows = [];
    ch.bones.forEach(function (b) {
      var w = W[b.n], z0 = Z[b.n] !== undefined ? Z[b.n] : b.z || 0; if (pose.hide && pose.hide[b.n]) return;
      (b.L || []).forEach(function (L) {
        if ((L.hideIf && ch.flags[L.hideIf]) || (L.showIf && !ch.flags[L.showIf])) return;
        var z = z0 + (L.dz || 0), pal = L.pal || ch.pal;
        if (L.t === 'seg') { var k = (L.grp || b.n) + '|' + z, o = limbs[k]; if (!o) { o = limbs[k] = { z: z, segs: [], grp: L.grp || b.n, fl: L.fl || 0 }; ops.push(o); } o.segs.push({ x0: ox + w.x, y0: oy + w.y, x1: ox + w.tx, y1: oy + w.ty, w0: L.w0, w1: L.w1 === undefined ? L.w0 : L.w1, bands: L.bands, pal: pal }); return; }
        if (L.t === 'chain') { var o2 = { z: z, segs: [], grp: L.grp || b.n, fl: L.fl || 0 }, n = w.pts.length - 1; for (j = 0; j < n; j++) o2.segs.push({ x0: ox + w.pts[j][0], y0: oy + w.pts[j][1], x1: ox + w.pts[j + 1][0], y1: oy + w.pts[j + 1][1], w0: L.w0 + (L.w1 - L.w0) * j / n, w1: L.w0 + (L.w1 - L.w0) * (j + 1) / n, bands: L.bands, pal: pal }); ops.push(o2); if (L.end) ops.push({ z: z + .1, spr: R.sprites[L.end], n: Math.round((w.ta - R.sprites[L.end].dir) / 22.5), x: Math.round(ox + w.tx), y: Math.round(oy + w.ty), pal: pal, grp: L.grp || b.n, fl: L.fl || 0 }); return; }
        var name = L.s; if (L.v) name = L.v[V[b.n] || ''] || L.v[''] || L.s; if (L.clipKey && ch.vals[L.clipKey] !== undefined && name) name = R.clipped(name, ch.vals[L.clipKey] + (L.clipOff || 0)); if (L.frames) name = L.frames[Math.floor(t / (L.rate || 2)) % L.frames.length]; if (!name) return;
        var s = R.sprites[name]; if (!s) throw new Error('no sprite ' + name);
        var rot = L.rot || b.rot || '16', step = rot === '8' ? 2 : (rot === '4' || rot === 'lean') ? 4 : 1, fixed = rot === 'none' || rot === 'shear';
        var sdir = L.dir !== undefined ? L.dir : b.dir !== undefined ? b.dir : s.dir, wa = (L.tip && w.ta !== undefined ? w.ta : w.a), nn = fixed ? 0 : Math.round((wa - sdir) / 22.5 / step) * step, n0 = fixed ? 0 : Math.round((b.a - sdir) / 22.5 / step) * step, d = (nn - n0) * 22.5;
        var shear = rot === 'shear' ? Math.tan(Math.max(-40, Math.min(40, w.d)) * D2R) : (rot === 'lean' && nn === n0) ? Math.tan(Math.max(-40, Math.min(40, w.d)) * D2R) : 0, at = L.at || [0, 0], ax = at[0] - at[1] * shear * (rot === 'lean' || rot === 'shear' ? 1 : 0), cs = Math.cos(d * D2R), sn = Math.sin(d * D2R), px = (L.tip ? w.tx : w.x) + ax * cs - at[1] * sn, py = (L.tip ? w.ty : w.y) + ax * sn + at[1] * cs;
        if (L.bob) py += Math.round(Math.sin(2 * Math.PI * t / L.bob[1]) * L.bob[0]);
        ops.push({ z: z, spr: s, n: nn, x: Math.round(ox + px), y: Math.round(oy + py), pal: pal, grp: L.grp || b.n, fl: (L.fl || 0) | (L.glow ? GLOW : 0), shear: shear, sq: SQ[b.n], glow: L.glow });
      });
    });
    ops.forEach(function (o, k) { o.k = k; }); ops.sort(function (a, b) { return a.z - b.z || a.k - b.k; });
    if (opt.smear) { var sm = opt.smear, c1 = sm.col || 0xffffff, c2 = sm.col2 || 0xdfe8f4, A = sm.tip.map(function (p) { return [ox + p[0], oy + p[1]]; }), Bp = sm.mid.map(function (p) { return [ox + p[0], oy + p[1]]; }), Cp = sm.base.map(function (p) { return [ox + p[0], oy + p[1]]; }); buf.poly(Bp.concat(Cp.slice().reverse()), c2, 0, 0, FX); buf.poly(A.concat(Bp.slice().reverse()), c1, 0, 0, FX); }
    for (i = 0; i < ops.length; i++) { var o = ops[i], oi = i + 1; if (o.glow) glows[oi] = h2i(o.glow); if (o.segs) buf.limb(o.segs, gid(o.grp), oi, o.fl); else buf.blit(R.turned(o.spr, o.n), o.x, o.y, o.pal, gid(o.grp), oi, o.fl, o.shear, o.sq); }
    if (opt.under) { var ub = opt.under.buf, ud = opt.under.dx || 0, uy, ux; for (uy = 0; uy < buf.h; uy++) for (ux = 0; ux < buf.w; ux++) { var sx2 = ux - ud; if (sx2 < 0 || sx2 >= ub.w) continue; var uc = ub.c[uy * ub.w + sx2]; if (uc !== -1 && buf.c[uy * buf.w + ux] === -1) { buf.c[uy * buf.w + ux] = uc; buf.f[uy * buf.w + ux] = FX; } } }
    if (pose.cast) { var cb = W[pose.cast[0]], cr = pose.cast[1], cc = pose.cast[2] ? h2i(pose.cast[2]) : (ch.aura ? h2i(ch.aura.col) : 0xfff2b0), cx0 = Math.round(ox + cb.tx + (pose.cast[3] || 0) * Math.cos(cb.a * D2R)), cy0 = Math.round(oy + cb.ty + (pose.cast[3] || 0) * Math.sin(cb.a * D2R)), q; for (q = -cr; q <= cr; q++) { buf.set(cx0 + q, cy0, Math.abs(q) < cr * .6 ? 0xffffff : cc, 0, 999, FX); buf.set(cx0, cy0 + q, Math.abs(q) < cr * .6 ? 0xffffff : cc, 0, 999, FX); if (Math.abs(q) <= cr >> 1) { buf.set(cx0 + q, cy0 + q, cc, 0, 999, FX); buf.set(cx0 + q, cy0 - q, cc, 0, 999, FX); } } if (cr > 2) { buf.set(cx0 + 1, cy0 + 1, 0xffffff, 0, 999, FX); buf.set(cx0 - 1, cy0 - 1, 0xffffff, 0, 999, FX); buf.set(cx0 + 1, cy0 - 1, 0xffffff, 0, 999, FX); buf.set(cx0 - 1, cy0 + 1, 0xffffff, 0, 999, FX); } }
    if (ch.aura && !opt.noAura) aura(buf, ch.aura, t, ch, pose.burst || 0);
    cleanup(buf, ch, glows, t);
    if (ch.flat) for (i = 0; i < buf.c.length; i++) if (buf.c[i] !== -1) buf.c[i] = (buf.f[i] === 8) ? ch.flat[1] : (buf.f[i] & FX) ? -1 : ch.flat[0];
    if (pose.flash) for (i = 0; i < buf.c.length; i++) if (buf.c[i] !== -1 && !(buf.f[i] & FX) && buf.f[i] !== 8) buf.c[i] = 0xffffff;
    if (ch.aura && !opt.noAura) auraFront(buf, ch.aura, t, ch);
    return { buf: buf, ox: ox, oy: oy, W: W };
  };
  /* the clean-up pass: dirt out, a shade line under every part that lies on another, one dark line round the outside, a hard glow rim for glowing parts */
  function cleanup(buf, ch, glows, t) {
    var w = buf.w, h = buf.h, c = buf.c, g = buf.g, o = buf.o, f = buf.f, x, y, i, ink = ch.ink === undefined ? R.INK : ch.ink, N = [-1, 1, -w, w], k, j;
    var solid = function (q) { return c[q] !== -1 && !(f[q] & FX); };
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (solid(i) && !solid(i - 1) && !solid(i + 1) && !solid(i - w) && !solid(i + w)) c[i] = -1; }
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (!solid(i) && solid(i - 1) && solid(i + 1) && solid(i - w) && solid(i + w)) { c[i] = c[i - 1]; g[i] = g[i - 1]; o[i] = o[i - 1]; f[i] = f[i - 1]; } }   /* one-pixel holes at joints are filled */
    var dk = new Uint8Array(w * h);
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (!solid(i)) continue; for (k = 0; k < 4; k++) { j = i + N[k]; if (solid(j) && g[j] !== g[i] && o[j] > o[i] && !(f[j] & NOSEP)) { dk[i] = 1; break; } } }
    for (i = 0; i < w * h; i++) if (dk[i]) c[i] = mix(c[i], ink, .42);
    if (ch.rim !== undefined && ch.rim !== null) { var rm = []; for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (solid(i) && !solid(i - 1) && !dk[i] && c[i] !== ink) rm.push(i); } rm.forEach(function (q) { c[q] = mix(c[q], ch.rim, .6); }); }
    var ol = new Uint16Array(w * h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (solid(i)) continue; for (k = 0; k < 4; k++) { j = i + N[k]; if ((k === 0 && !x) || (k === 1 && x === w - 1) || j < 0 || j >= w * h) continue; if (solid(j)) { ol[i] = o[j] || 1; break; } } }
    for (i = 0; i < w * h; i++) if (ol[i]) { c[i] = ink; f[i] = 8; o[i] = ol[i]; }
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (c[i] !== -1 && !(f[i] & FX)) continue; for (k = 0; k < 4; k++) { j = i + N[k]; if (f[j] === 8 && glows[o[j]] !== undefined && hash(x, y, Math.floor(t / 2)) > .22) { c[i] = glows[o[j]]; f[i] = FX | 16; break; } } }
  }
  /* auras: pixel flames grown from the outline of the figure (behind it), by kind. Colour = the rarity colour of the aura item. */
  function aura(buf, au, t, ch, burst) {
    var w = buf.w, h = buf.h, c = buf.c, x, y, i, r = R.ramp(au.col), lv = au.lv + burst, T = Math.floor(t), top = new Int16Array(w).fill(-1), bot = new Int16Array(w).fill(-1), minx = w, maxx = 0;
    for (x = 0; x < w; x++) for (y = 0; y < h; y++) if (c[y * w + x] !== -1 && !(buf.f[y * w + x] & FX)) { if (top[x] < 0) top[x] = y; bot[x] = y; minx = Math.min(minx, x); maxx = Math.max(maxx, x); }
    if (maxx < minx) return; var put = function (X, Y, col) { if (X < 0 || Y < 0 || X >= w || Y >= h) return; var q = Y * w + X; if (c[q] === -1) { c[q] = col; buf.f[q] = FX; } };
    if (au.kind === 'wisp' || lv >= 5) { var n = au.kind === 'wisp' ? 5 + lv * 2 : 10; for (i = 0; i < n; i++) { var life = 8, ph = (T + i * 3) % life, sx = minx - 3 + Math.floor(hash(i, Math.floor((T + i * 3) / life), 7) * (maxx - minx + 7)), sy = ch.box.oy - 2 - ph * 3 - Math.floor(hash(i, 3) * 20); put(sx, sy, ph < 5 ? r[0] : r[1]); if (ph < 3) put(sx, sy + 1, r[1]); if (lv >= 5 && ph < 2) { put(sx - 1, sy, r[1]); put(sx + 1, sy, r[1]); } } }
    if (au.kind === 'flame' || au.kind === 'blaze') {
      /* tongues: triangles of flame standing on the top contour of the figure; they re-roll every 2 frames and lean with time */
      var big = au.kind === 'blaze', amp = (big ? 9 : 5) + lv + burst * 3, gap = big ? 4 : 5, H = new Float32Array(w), k, T2 = Math.floor(T / 2);
      for (k = Math.floor((minx - 6) / gap); k <= Math.ceil((maxx + 6) / gap); k++) { var xk = k * gap + Math.floor(hash(k, T2, 5) * 3) - 1, hk = amp * (.35 + .65 * hash(k, T2, 6)) * ((k + T2) % 3 === 0 ? 1.35 : 1), sl = 1.6 + hash(k, 9) * 1.2; for (x = Math.max(0, xk - 8); x <= Math.min(w - 1, xk + 8); x++) H[x] = Math.max(H[x], hk - Math.abs(x - xk) * sl); }
      var tp = function (X) { var best = 999, d; for (d = -4; d <= 4; d++) { var q = X + d; if (q >= 0 && q < w && top[q] >= 0) best = Math.min(best, top[q] + Math.abs(d) * 3); } return best; };
      for (x = Math.max(0, minx - 4); x <= Math.min(w - 1, maxx + 4); x++) { var ty = tp(x); if (ty > 900) continue; var hh = Math.round(H[x] + 1); for (y = 1; y <= hh; y++) { var Y = ty - y; put(x, Y, y === hh ? r[2] : y > hh * .55 ? r[1] : (y <= 2 && hh > 4 ? 0xffffff : r[0])); } }
      for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (c[i] !== -1) continue; var near = (c[i - 1] !== -1 && !(buf.f[i - 1] & FX)) || (c[i + 1] !== -1 && !(buf.f[i + 1] & FX)); if (near && hash(x, Math.floor((y + T * 2) / 3), 4) > .45) { put(x, y, r[1]); if (big && hash(x, y, T2) > .5) put(x + (c[i - 1] !== -1 && !(buf.f[i - 1] & FX) ? 1 : -1), y - 1, r[2]); } }
    }
    if (au.kind === 'bolt' || lv >= 5) { var nb = au.kind === 'bolt' ? 2 + lv : 3; for (i = 0; i < nb; i++) { var seed = Math.floor(T / 2) * 13 + i, X = minx + Math.floor(hash(seed, 1) * (maxx - minx)), Y0 = top[X] < 0 ? 20 : top[X] + Math.floor(hash(seed, 2) * Math.max(1, bot[X] - top[X])), dirx = hash(seed, 3) > .5 ? 1 : -1, px = dirx > 0 ? maxx + 1 : minx - 1, len = 5 + Math.floor(hash(seed, 4) * 6), yy = Y0; if (T % 2 && hash(seed, 9) > .6) continue; for (j = 0; j < len; j++) { put(px, yy, j < len - 2 ? (au.core !== undefined ? h2i(au.core) : 0xffffff) : r[0]); if (hash(seed, 10 + j) > .5) { put(px, yy - 1, r[0]); yy -= 1; } else if (hash(seed, 30 + j) > .6) yy += 1; px += dirx; } } }
  }
  var j;
  function auraFront(buf, au, t, ch) {   /* the ground ring of the two top auras, drawn as flat pixels on the floor line */
    if (au.lv < 4) return; var r = R.ramp(au.col), y = ch.box.oy + 1, w = buf.w, T = Math.floor(t), x, cx = ch.box.ox, rad = (ch.auraR || 14) + (T % 6 < 3 ? 1 : 0);
    for (x = cx - rad; x <= cx + rad; x++) { if (x < 0 || x >= w) continue; var q = (y) * w + x; if (buf.c[q] === -1 && (Math.abs(x - cx) > rad - 4 || (x + T) % 3 === 0)) { buf.c[q] = Math.abs(x - cx) > rad - 2 ? r[2] : r[0]; buf.f[q] = FX; } }
  }

  /* ---------- draw a frame on a canvas (px screen pixels per art pixel, whole numbers only) ---------- */
  R.canvas = function (fr) { var b = fr.buf, cv = document.createElement('canvas'); cv.width = b.w; cv.height = b.h; var x = cv.getContext('2d'), im = x.createImageData(b.w, b.h), d = im.data, i; for (i = 0; i < b.w * b.h; i++) { var c = b.c[i]; if (c === -1) continue; d[i * 4] = c >> 16 & 255; d[i * 4 + 1] = c >> 8 & 255; d[i * 4 + 2] = c & 255; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return cv; };
  R.draw = function (ctx, fr, x, y, px, flip) { var cv = fr.cv || (fr.cv = R.canvas(fr)); ctx.imageSmoothingEnabled = false; if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(cv, -fr.ox * px - px, y - fr.oy * px, cv.width * px, cv.height * px); ctx.restore(); } else ctx.drawImage(cv, x - fr.ox * px, y - fr.oy * px, cv.width * px, cv.height * px); };
  R.sprCanvas = function (name, pal, n, how) { var s = R.sprites[name], g = R.turned(s, n || 0, how), b = new Buf(g.w + 2, g.h + 2); b.blit(g, 1 + g.px, 1 + g.py, pal, 1, 1, 0); cleanup(b, { ink: R.INK }, [], 0); return R.canvas({ buf: b }); };

  /* ---------- animation: key poses, held for d frames, with `in` in-between frames before a key; smears between keys ---------- */
  R.anims = {};
  R.anim = function (set, name, def) { (R.anims[set] || (R.anims[set] = {}))[name] = def; var n = 0; def.keys.forEach(function (k) { n += (k.in || 0) + (k.d || 1); }); def.n = n; };
  function lerpPose(a, b, u) { var o = {}, k; for (k in b) o[k] = b[k]; for (k in a) if (!(k in o) && (num(a[k]) || a[k] instanceof Array)) o[k] = null; for (k in o) { var p = a[k], q = b[k]; if (num(p) && num(q)) o[k] = p + (q - p) * u; else if (p instanceof Array && q instanceof Array) o[k] = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; else if (o[k] === null) o[k] = p; } return o; }
  function full(ch, p) { var o = {}, k, r = ch.rest; for (k in r) o[k] = r[k]; for (k in p) o[k] = p[k]; if (!o.root) o.root = [0, 0]; return o; }
  /* -> {pose, smear, key index, hold index}. Any rig whose bones carry the names an animation uses can play it: that is the retargeting. */
  R.pose = function (ch, name, f) {
    var A = (ch.anims && ch.anims[name]) || R.anims[ch.animSet][name] || R.anims.human[name], K = A.keys, n = A.n, i, acc = 0; f = A.loop ? ((f % n) + n) % n : Math.min(n - 1, Math.max(0, f));
    for (i = 0; i < K.length; i++) { var k = K[i], ni = k.in || 0, d = k.d || 1, prev = full(ch, K[(i - 1 + K.length) % K.length].p), cur = full(ch, k.p); if (f < acc + ni) return { pose: lerpPose(prev, cur, (f - acc + 1) / (ni + 1)), key: i, anim: A }; if (f < acc + ni + d) { var out = { pose: cur, key: i, hold: f - acc - ni, anim: A }; if (k.smear && f === acc + ni) out.smear = smear(ch, prev, cur, k.smear); return out; } acc += ni + d; }
  };
  function smear(ch, a, b, sm) { var o = { tip: [], mid: [], base: [], col: sm.col, col2: sm.col2 }, i, n = 7, bone = sm.bone || 'weapon'; for (i = 0; i <= n; i++) { var w = R.solve(ch, lerpPose(a, b, i / n), 0)[bone]; if (!w) return null; var L = ch.reach || Math.hypot(w.tx - w.x, w.ty - w.y), dx = Math.cos(w.a * D2R), dy = Math.sin(w.a * D2R), f0 = sm.from === undefined ? .35 : sm.from; o.tip.push([w.x + dx * L, w.y + dy * L]); o.mid.push([w.x + dx * L * (f0 + (1 - f0) * .55), w.y + dy * L * (f0 + (1 - f0) * .55)]); o.base.push([w.x + dx * L * (f0 + (1 - f0) * (i / n) * .5), w.y + dy * L * (f0 + (1 - f0) * (i / n) * .5)]); } return o; }
  R.frame = function (ch, name, f, t) { var p = R.pose(ch, name, f), pp = R.pose(ch, name, f - 1), vel = (p.pose.root ? p.pose.root[0] : 0) - (pp && pp.pose.root ? pp.pose.root[0] : 0), under = null; if (ch.shadow) under = { buf: R.render(ch.shadow, R.pose(ch.shadow, name, f - 2).pose, (t === undefined ? f : t) - 2, { noAura: 1 }).buf, dx: -15 }; var fr = R.render(ch, p.pose, t === undefined ? f : t, { smear: p.smear, vel: vel, under: under }); fr.key = p.key; fr.info = p; return fr; };

  /* ---------- characters: a rig + a look + gear. Gear adds sprites to bones, restyles limbs, adds bones (tails, plumes, capes), sets an aura. ---------- */
  R.items = {}; R.rigs = {}; R.foes = {}; R.SLOTS = ['hat', 'coat', 'boots', 'trinket', 'weapon', 'aura']; R.races = {}; R.stances = {};
  R.item = function (id, def) { def.id = id; R.items[id] = def; return def; };
  R.foe = function (id, def) { def.id = id; R.foes[id] = def; return def; };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  R.make = function (spec) {
    if (typeof spec === 'string') spec = R.foes[spec];
    var race = R.races[spec.race] || null; if (race) spec = Object.assign({}, spec, { P: Object.assign({}, race.P || {}, spec.P || {}), pal: Object.assign({}, race.pal || {}, spec.pal || {}) });
    var rig = R.rigs[spec.rig || 'human'](spec), ch = { spec: spec, bones: rig.bones, box: rig.box, ps: rig.ps || 1, animSet: rig.anims || 'human', rest: rig.rest || {}, bone: {}, flags: {}, vals: {}, rim: spec.rim === undefined ? 0xffe2a8 : spec.rim === null ? null : h2i(spec.rim), anims: null, reach: 0, name: spec.name, groundY: 0, auraR: rig.auraR };
    ch.pal = R.pal(spec.pal || {}, R.pal({ k: R.INK, w: '#ffffff', s: '#f0b890', h: '#2b2230', e: '#2b2230', r: '#c8503c' }));
    if (spec.ink) ch.ink = h2i(spec.ink);
    var apply = function (def, rar) {
      var mats = {}, k; for (k in (def.mats || {})) mats[k] = def.mats[k]; if (rar !== undefined && !mats.X) mats.X = R.RAR[rar][1];
      var pal = R.pal(mats, ch.pal);
      (def.bones || []).forEach(function (b) { b = clone(b); (b.L || []).forEach(function (L) { L.pal = pal; }); var at = ch.bones.length; if (b.after) { at = ch.bones.findIndex(function (q) { return q.n === b.after; }) + 1; } ch.bones.splice(at, 0, b); });
      ch.bones.forEach(function (b) { ch.bone[b.n] = b; });
      for (k in (def.on || {})) { var b = ch.bone[k]; if (!b) continue; def.on[k].forEach(function (L) { L = clone(L); L.pal = pal; if (L.glow === true) L.glow = R.RAR[rar][1]; b.L = (b.L || []).concat([L]); }); }
      for (k in (def.seg || {})) { var bb = ch.bone[k]; if (!bb) continue; bb.L = bb.L.map(function (L) { if (L.t !== 'seg') return L; L = Object.assign({}, L, def.seg[k]); L.pal = pal; return L; }); }
      for (k in (def.set || {})) { if (ch.bone[k]) Object.assign(ch.bone[k], def.set[k]); }
      if (def.flags) def.flags.forEach(function (f) { ch.flags[f] = 1; });
      if (def.aura) ch.aura = { kind: def.aura, col: def.col || R.RAR[rar][1], lv: rar, core: def.core };
      if (def.lift) ch.groundY = -def.lift;
      if (def.shadow) ch.wantShadow = R.RAR[rar][1];
      if (def.reach) ch.reach = def.reach;
      if (def.vals) Object.assign(ch.vals, def.vals);
      if (def.anim) { ch.anims = ch.anims || {}; for (k in def.anim) ch.anims[k] = R.anims[ch.animSet][def.anim[k]] || R.anims.human[def.anim[k]]; }
      if (def.rest) Object.assign(ch.rest, def.rest);
    };
    ch.bones.forEach(function (b) { ch.bone[b.n] = b; });
    (rig.base || []).forEach(function (d) { apply(d); });
    if (race && race.base) race.base.forEach(function (d) { apply(d); });
    var st = R.stances[spec.style]; if (st) apply(st);
    R.SLOTS.forEach(function (s) { var id = spec.gear && spec.gear[s], it = id && R.items[id]; if (it) apply(it, it.rar); });
    (spec.extra || []).forEach(function (d) { apply(d, d.rar); });
    if (ch.wantShadow && !spec.isShadow) { var g2 = { hat: spec.gear.hat, weapon: spec.gear.weapon }; ch.shadow = R.make(Object.assign({}, spec, { gear: g2, race: 'giant', isShadow: 1, P: null })); ch.shadow.flat = [h2i('#141a2a'), h2i('#141a2a')]; }
    return ch;
  };
})(typeof window !== 'undefined' ? window : globalThis);
