/* MAKER: the recipe maker's pixel engine (lab direction "maker", 2026-12-14).
   A character is a list of PARTS on the art-pixel grid: clean shapes (tapered limbs, ellipses, polygons) and HAND-MADE STAMPS (small typed pixel maps).
   Nothing is drawn smooth and shrunk: every art pixel asks "which part owns me" (9 sample points, the majority wins, never a blend), gets one of FIVE tones
   of that part's fixed colour ramp from the part's own form (a limb is a cylinder, a head is a ball), and then strict clean-up rules run.
   The result is INDEXED (material + tone per pixel), so a finish (gold, diamond, molten, ghost, frozen, flash, shadow) is only another ramp: free.
   API: MAKER.mat(name, hex, opts) | MAKER.stamp(rows, key) | MAKER.render(parts, opts) -> frame | MAKER.paint(frame, finish, step) -> canvas
        MAKER.aura(frame, kind, colour, step) -> canvas | MAKER.up(canvas, k) */
(function () {
  'use strict';
  var M = window.MAKER = { PX: 4 }, TAU = Math.PI * 2;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  M.cv = cv;
  // ---------- the palette: every material is a FIXED ramp of five tones [line, shadow, base, light, shine]; shadows lean to blue-violet, lights to warm yellow
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function toHsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function toRgb(h, s, l) { h = ((h % 360) + 360) % 360; s = cl(s, 0, 1); l = cl(l, 0, 1); var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0; if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; } return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]; }
  function toward(h, t, k) { var d = ((t - h + 540) % 360) - 180; return h + d * k; }
  M.ramp = function (base, o) {
    o = o || {}; var q = toHsl(hex(base)), h = q[0], s = q[1], l = q[2], grey = s < .1, ss = grey ? .16 : s, warm = h < 70 || h > 330;
    return [toRgb(toward(h, warm ? 300 : 250, grey ? 1 : .5), Math.min(.4, ss * .45 + .08), Math.max(.04, Math.min(.075, l * .12))),
            toRgb(toward(h, warm ? 350 : 255, grey ? 1 : warm ? .22 : .2), Math.min(1, l > .55 ? ss * .78 : ss * 1.06), l * (o.deep || (l > .55 ? .72 : .62))),
            toRgb(h, s, l),
            toRgb(toward(h, 50, grey ? 1 : .14), grey ? .12 : s * .95, l + (1 - l) * (o.metal ? .42 : .3)),
            toRgb(toward(h, 55, grey ? 1 : .25), grey ? .1 : s * .7, l + (1 - l) * (o.metal ? .86 : .62))];
  };
  M.MAT = {}; var MATN = [];
  M.mat = function (name, base, o) { if (M.MAT[name]) return M.MAT[name]; var m = { name: name, r: Array.isArray(base) ? base : M.ramp(base, o), metal: o && o.metal, glow: o && o.glow, i: MATN.length }; M.MAT[name] = m; MATN.push(m); return m; };
  function matOf(n) { var m = M.MAT[n]; if (!m) { if (n && n.charAt(0) === '#') return M.mat(n, n); throw new Error('no material ' + n); } return m; }
  // ---------- hand-made stamps. rows of letters; key says what a letter is: [material, tone]. digits 0-4 = material A, a-e = B, p q x z f = C (given when pinned)
  var FIX = { K: ['ink', 0], W: ['white', 4], w: ['white', 3], g: ['white', 2], h: ['white', 1], R: ['mouth', 2], r: ['mouth', 1], P: ['mouth', 3], I: ['$I', 2], i: ['$I', 3], j: ['$I', 1], G: ['$G', 4], H: ['$G', 3], J: ['$G', 2], Y: ['gold', 3], y: ['gold', 2], u: ['gold', 1], U: ['gold', 4], S: ['steel', 3], s: ['steel', 2], t: ['steel', 1], T: ['steel', 4], N: ['wood', 2], n: ['wood', 1], M: ['wood', 3], L: ['leather', 2], l: ['leather', 1], B: ['bone', 3], b: ['bone', 2], o: ['bone', 1] };
  M.STAMPS = {};
  M.stamp = function (name, rows, o) { var w = 0; rows.forEach(function (r) { if (r.length > w) w = r.length; }); var s = { name: name, rows: rows.map(function (r) { while (r.length < w) r += '.'; return r; }), w: w, h: rows.length, ax: 0, ay: 0 }; if (o) for (var k in o) s[k] = o[k]; M.STAMPS[name] = s; return s; };
  // a stamp turned without resampling: flip, quarter turns, and the two "clean" slopes (a shear of one pixel every two): 12 directions, every one pixel-true
  M.turn = function (s, o) {
    var rows = s.rows.map(function (r) { return r.split(''); }), ax = s.ax, ay = s.ay, w = s.w, h = s.h, x, y, n, k;
    function sync() { h = rows.length; w = rows[0].length; }
    if (o.flip) { rows = rows.map(function (r) { return r.slice().reverse(); }); ax = w - 1 - ax; }
    if (o.shear) {                      // lean a standing stamp: a row k above the anchor slides k*shear to the side
      var sh = o.shear, mn = 0, mx = 0; for (y = 0; y < h; y++) { k = Math.round((ay - y) * sh); if (k < mn) mn = k; if (k > mx) mx = k; }
      n = []; for (y = 0; y < h; y++) { k = Math.round((ay - y) * sh) - mn; var row = []; for (x = 0; x < w + mx - mn; x++) row.push('.'); for (x = 0; x < w; x++) row[x + k] = rows[y][x]; n.push(row); } rows = n; ax -= mn; sync();
    }
    for (k = 0; k < ((o.rot || 0) % 4 + 4) % 4; k++) {       // quarter turn clockwise
      n = []; for (x = 0; x < w; x++) { var r2 = []; for (y = h - 1; y >= 0; y--) r2.push(rows[y][x]); n.push(r2); }
      var nax = h - 1 - ay, nay = ax; rows = n; ax = nax; ay = nay; sync();
    }
    return { rows: rows.map(function (r) { return r.join(''); }), w: w, h: h, ax: ax, ay: ay };
  };
  // the 12 clean directions for a thing that points UP when it stands (angle in degrees, 0 = up, clockwise)
  var DIRS = [[0, 0, 0], [26.57, 0, .5], [63.43, 1, -.5], [90, 1, 0], [116.57, 1, .5], [153.43, 2, -.5], [180, 2, 0], [206.57, 2, .5], [243.43, 3, -.5], [270, 3, 0], [296.57, 3, .5], [333.43, 0, -.5]];
  M.point = function (s, ang) { ang = ((ang % 360) + 360) % 360; var best = 0, bd = 999, i, d; for (i = 0; i < DIRS.length; i++) { d = Math.abs(((ang - DIRS[i][0] + 540) % 360) - 180); if (d < bd) { bd = d; best = i; } } var key = '_p' + best; if (!s[key]) s[key] = M.turn(s, { shear: DIRS[best][2], rot: DIRS[best][1] }); s[key].ang = DIRS[best][0]; return s[key]; };
  M.snap = function (ang) { ang = ((ang % 360) + 360) % 360; var best = 0, bd = 999, i, d; for (i = 0; i < DIRS.length; i++) { d = Math.abs(((ang - DIRS[i][0] + 540) % 360) - 180); if (d < bd) { bd = d; best = i; } } return DIRS[best][0]; };

  // ---------- shapes
  function smooth(c, seg) { var o = [], n = c.length, i, j; seg = seg || 5; for (i = 0; i < n; i++) { var p0 = c[(i - 1 + n) % n], p1 = c[i], p2 = c[(i + 1) % n], p3 = c[(i + 2) % n]; for (j = 0; j < seg; j++) { var t = j / seg, t2 = t * t, t3 = t2 * t; o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } return o; }
  M.smooth = smooth;
  function prep(p) {
    var i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    if (p.t === 'cap') { var r = Math.max(p.r0, p.r1); x0 = Math.min(p.x0, p.x1) - r; x1 = Math.max(p.x0, p.x1) + r; y0 = Math.min(p.y0, p.y1) - r; y1 = Math.max(p.y0, p.y1) + r; p.dx = p.x1 - p.x0; p.dy = p.y1 - p.y0; p.l2 = p.dx * p.dx + p.dy * p.dy || 1e-9; }
    else if (p.t === 'ell') { var R = Math.max(p.rx, p.ry); x0 = p.x - R; x1 = p.x + R; y0 = p.y - R; y1 = p.y + R; p.cs = Math.cos((p.rot || 0) * Math.PI / 180); p.sn = Math.sin((p.rot || 0) * Math.PI / 180); }
    else if (p.t === 'poly') { if (p.sm) { p.q = smooth(p.q, p.sm === true ? 5 : p.sm); p.sm = 0; } for (i = 0; i < p.q.length; i++) { x0 = Math.min(x0, p.q[i][0]); x1 = Math.max(x1, p.q[i][0]); y0 = Math.min(y0, p.q[i][1]); y1 = Math.max(y1, p.q[i][1]); } }
    else if (p.t === 'st') { x0 = p.x; y0 = p.y; x1 = p.x + p.s.w; y1 = p.y + p.s.h; }
    if (p.clipY !== undefined) y1 = Math.min(y1, p.clipY); if (p.clipT !== undefined) y0 = Math.max(y0, p.clipT);
    p.bx0 = x0; p.by0 = y0; p.bx1 = x1; p.by1 = y1; p.cx = (x0 + x1) / 2; p.cy = (y0 + y1) / 2; p.hw = Math.max(.5, (x1 - x0) / 2); p.hh = Math.max(.5, (y1 - y0) / 2);
  }
  function inside(p, x, y) {
    if (x < p.bx0 || x > p.bx1 || y < p.by0 || y > p.by1) return false;
    if (p.t === 'cap') { var t = cl(((x - p.x0) * p.dx + (y - p.y0) * p.dy) / p.l2, 0, 1), r = p.r0 + (p.r1 - p.r0) * t, ex = x - p.x0 - p.dx * t, ey = y - p.y0 - p.dy * t; return ex * ex + ey * ey <= r * r; }
    if (p.t === 'ell') { var lx = (x - p.x) * p.cs + (y - p.y) * p.sn, ly = -(x - p.x) * p.sn + (y - p.y) * p.cs; return lx * lx / (p.rx * p.rx) + ly * ly / (p.ry * p.ry) <= 1; }
    if (p.t === 'poly') { var q = p.q, n = q.length, c = false, i, j; for (i = 0, j = n - 1; i < n; j = i++) if (((q[i][1] > y) !== (q[j][1] > y)) && (x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0])) c = !c; return c; }
    if (p.t === 'st') { var ch = p.s.rows[Math.floor(y - p.y)]; ch = ch && ch.charAt(Math.floor(x - p.x)); return !!ch && ch !== '.'; }
    return false;
  }
  var LX = -.47, LY = -.62, LZ = .63;
  function shade(p, x, y) {                 // how much this spot of the part faces the light: about -1 .. 1
    var nx = 0, ny = 0, nz = 1, r;
    if (p.t === 'cap') { var t = cl(((x - p.x0) * p.dx + (y - p.y0) * p.dy) / p.l2, 0, 1); r = p.r0 + (p.r1 - p.r0) * t; nx = (x - p.x0 - p.dx * t) / r; ny = (y - p.y0 - p.dy * t) / r; }
    else if (p.t === 'ell') { var lx = ((x - p.x) * p.cs + (y - p.y) * p.sn) / p.rx, ly = (-(x - p.x) * p.sn + (y - p.y) * p.cs) / p.ry; nx = lx * p.cs - ly * p.sn; ny = lx * p.sn + ly * p.cs; }
    else if (p.sh === 'bend') { nx = (x - (p.ax === undefined ? p.cx : p.ax)) / (p.aw || p.hw) * .96; }
    else if (p.sh === 'ball') { nx = (x - p.cx) / p.hw * .92; ny = (y - p.cy) / p.hh * .92; }
    else if (p.sh === 'drop') { nx = (x - p.cx) / p.hw * .6 + Math.sin((x - p.cx) * 1.15 + (y - p.by0) * .12) * .42 * Math.min(1, (y - p.by0) / (p.hh * .8)); ny = (y - p.by0) / (p.hh * 2) * .7 - .3; }       // cloth that hangs: darker toward the hem
    else if (p.n) { nx = p.n[0]; ny = p.n[1]; }
    r = nx * nx + ny * ny; if (r > 1) { r = Math.sqrt(r); nx /= r; ny /= r; nz = 0; } else nz = Math.sqrt(1 - r);
    return nx * LX + ny * LY + nz * LZ;
  }
  // ---------- the pixel pass. parts: [{t, ..., m: material, z, g: group, ln: draws a dark line on what it lies over, in: a part it must stay inside}]
  // o: {flip: mirror left-right (the light stays where it is), sx, sy: squash about the feet, rim: material name for a back light, pad}
  M.render = function (parts, o) {
    o = o || {}; var i, j, p, X, Y, pad = o.pad === undefined ? 2 : o.pad, fx = (o.flip ? -1 : 1) * (o.sx || 1), fy = o.sy || 1;
    parts = parts.filter(function (q) { return q; });
    if (fx !== 1 || fy !== 1) parts.forEach(function (q) {
      if (q.t === 'cap') { q.x0 *= fx; q.x1 *= fx; q.y0 *= fy; q.y1 *= fy; } else if (q.t === 'ell') { q.x *= fx; q.y *= fy; if (fx < 0) q.rot = -(q.rot || 0); } else if (q.t === 'poly') { q.q = q.q.map(function (a) { return [a[0] * fx, a[1] * fy]; }); if (q.ax !== undefined) q.ax *= fx; if (q.n) q.n = [q.n[0] * (fx < 0 ? -1 : 1), q.n[1]]; }
      else if (q.t === 'st') { if (fx < 0) { q.x = -(q.x + q.s.w); q.s = M.turn(q.s, { flip: 1 }); } q.x = Math.round(q.x * Math.abs(fx)); q.y = Math.round(q.y * fy); }
      if (q.clipY !== undefined) q.clipY *= fy; if (q.clipT !== undefined) q.clipT *= fy;
    });
    /* 2026-12-14 (brief 006): a cut-out (out) or clip shape (in) that is not itself a part was left unflipped, so a flipped figure's cast ring drew as a solid white disc
       and a flipped hero's limb shadow strips were clipped by the wrong shape. Move those shapes with the parts. */
    if (fx !== 1 || fy !== 1) { var own0 = new Set(parts); parts.forEach(function (q) { ['in', 'out'].forEach(function (key) { var r = q[key]; if (!r || own0.has(r) || r._tf) return; r._tf = 1;
      if (r.t === 'poly') { r.q = r.q.map(function (a) { return [a[0] * fx, a[1] * fy]; }); var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; r.q.forEach(function (a) { bx0 = Math.min(bx0, a[0]); bx1 = Math.max(bx1, a[0]); by0 = Math.min(by0, a[1]); by1 = Math.max(by1, a[1]); }); r.bx0 = bx0; r.bx1 = bx1; r.by0 = by0; r.by1 = by1; }
      else if (r.t === 'ell') { r.x *= fx; r.y *= fy; r.bx0 = r.x - r.rx; r.bx1 = r.x + r.rx; r.by0 = r.y - r.ry; r.by1 = r.y + r.ry; } }); }); }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, TELL = M.mat('tell', [[10, 18, 38], [176, 214, 255], [214, 234, 255], [255, 255, 255], [255, 255, 255]], { glow: 1 }).i;
    parts.forEach(function (q, k) { prep(q); q.k = k; q.M = q.t === 'st' ? null : matOf(q.m); if (q.bx0 < x0) x0 = q.bx0; if (q.by0 < y0) y0 = q.by0; if (q.bx1 > x1) x1 = q.bx1; if (q.by1 > y1) y1 = q.by1; });
    x0 = Math.floor(x0) - pad; y0 = Math.floor(y0) - pad; x1 = Math.ceil(x1) + pad; y1 = Math.ceil(y1) + pad;
    if (o.box) { x0 = o.box[0]; y0 = o.box[1]; x1 = o.box[2]; y1 = o.box[3]; }
    var w = x1 - x0, h = y1 - y0, N = w * h, pid = new Int16Array(N).fill(-1), tone = new Uint8Array(N), mt = new Int16Array(N), prot = new Uint8Array(N), zz = new Float32Array(N), grp = new Int16Array(N);
    var order = parts.slice().sort(function (a, b) { return b.z - a.z || b.k - a.k; }), S = [1 / 6, .5, 5 / 6], cnt = new Uint8Array(parts.length), touched = [];
    for (Y = 0; Y < h; Y++) {
      var wy = Y + y0, rowParts = order.filter(function (q) { return q.by1 >= wy && q.by0 <= wy + 1; });
      for (X = 0; X < w; X++) {
        var wx = X + x0, tot = 0, sx, sy; touched.length = 0;
        for (sy = 0; sy < 3; sy++) for (sx = 0; sx < 3; sx++) {
          var px = wx + S[sx], py = wy + S[sy];
          for (j = 0; j < rowParts.length; j++) { p = rowParts[j]; if (p.bx1 < wx || p.bx0 > wx + 1) continue; if (inside(p, px, py) && (!p.in || inside(p.in, px, py)) && (!p.out || !inside(p.out, px, py))) { if (!cnt[p.k]) touched.push(p); cnt[p.k]++; tot++; break; } }
        }
        if (tot >= 5) { var best = null; for (j = 0; j < touched.length; j++) if (!best || cnt[touched[j].k] > cnt[best.k] || (cnt[touched[j].k] === cnt[best.k] && touched[j].z > best.z)) best = touched[j];
          i = Y * w + X; pid[i] = best.k; zz[i] = best.z; grp[i] = best.g || 0;
          if (best.t === 'st') { var ch = best.s.rows[wy - best.y].charAt(wx - best.x), d = ch >= '0' && ch <= '4' ? [best.m, +ch] : ch >= 'a' && ch <= 'e' ? [best.m2 || best.m, ch.charCodeAt(0) - 97] : 'pqxzf'.indexOf(ch) >= 0 ? [best.m3 || best.m, 'pqxzf'.indexOf(ch)] : FIX[ch] || ['ink', 0], mn = d[0]; if (mn === '$I') mn = best.mI || 'ink'; if (mn === '$G') mn = best.mG || 'white'; mt[i] = matOf(mn).i; tone[i] = d[1]; prot[i] = best.soft ? 0 : best.lnok ? 2 : 1; if (best.wh) { mt[i] = TELL; tone[i] = d[1] <= 1 ? 2 : 4; } }
          else { var dd = shade(best, wx + .5, wy + .5) + (best.tb || 0), me = best.M.metal; mt[i] = best.M.i; tone[i] = best.tone !== undefined ? best.tone : me ? (dd > .93 ? 4 : dd > .66 ? 3 : dd > .22 ? 2 : 1) : (dd > .84 ? 3 : dd > .3 ? 2 : 1); if (best.wh) { mt[i] = TELL; tone[i] = dd > .25 ? 4 : 2; } }
        }
        for (j = 0; j < touched.length; j++) cnt[touched[j].k] = 0;
      }
    }
    // ----- the strict clean-up rules
    var nb = [-1, 1, -w, w], k, a, c;
    function at(i2, X2, Y2) { return X2 >= 0 && Y2 >= 0 && X2 < w && Y2 < h ? pid[i2] : -1; }
    for (var pass = 0; pass < 2; pass++) for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
      i = Y * w + X; var L = at(i - 1, X - 1, Y), R = at(i + 1, X + 1, Y), U = at(i - w, X, Y - 1), D = at(i + w, X, Y + 1), f = (L >= 0) + (R >= 0) + (U >= 0) + (D >= 0);
      if (pid[i] >= 0 && f === 0) { pid[i] = -1; continue; }                          // rule 1: no lonely pixel
      if (pid[i] < 0 && f === 4 && !o.holes) { k = i - 1; pid[i] = pid[k]; tone[i] = tone[k]; mt[i] = mt[k]; zz[i] = zz[k]; grp[i] = grp[k]; prot[i] = 0; continue; }   // rule 2: no one-pixel hole
      if (pid[i] >= 0 && !prot[i]) {                                                  // rule 3: no one-pixel island of another part or another tone
        var same = (L === pid[i]) + (R === pid[i]) + (U === pid[i]) + (D === pid[i]);
        if (same === 0 && f >= 3) { k = L >= 0 && !prot[i - 1] ? i - 1 : R >= 0 && !prot[i + 1] ? i + 1 : U >= 0 && !prot[i - w] ? i - w : -1; if (k >= 0 && mt[k] !== mt[i]) { pid[i] = pid[k]; tone[i] = tone[k]; mt[i] = mt[k]; zz[i] = zz[k]; grp[i] = grp[k]; } }
        else { var t0 = tone[i], dif = 0, tn = 0, sm = 0; for (a = 0; a < 4; a++) { k = i + nb[a]; var XX = X + (a === 0 ? -1 : a === 1 ? 1 : 0), YY = Y + (a === 2 ? -1 : a === 3 ? 1 : 0); if (XX < 0 || YY < 0 || XX >= w || YY >= h || pid[k] < 0 || mt[k] !== mt[i]) continue; sm++; if (tone[k] !== t0) { dif++; tn = tone[k]; } } if (sm >= 2 && dif === sm) tone[i] = tn; }
      }
    }
    // rule 4: a part lying on another: the lower one gets a line (ln) or a cast shadow under and right of it (the light is top left)
    var t2 = new Uint8Array(tone), m2 = o.layerLine ? new Int16Array(mt) : mt, INK0 = matOf('ink').i;
    if (o.layerLine) for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { i = Y * w + X; if (pid[i] < 0) continue; var lk0 = parts[pid[i]].lk; if (parts[pid[i]].fx) continue;
      for (a = 0; a < 4; a++) { var X4 = X + (a === 0 ? -1 : a === 1 ? 1 : 0), Y4 = Y + (a === 2 ? -1 : a === 3 ? 1 : 0); if (X4 < 0 || Y4 < 0 || X4 >= w || Y4 >= h) continue; k = i + nb[a]; if (pid[k] < 0) continue; var q4 = parts[pid[k]]; if (q4.lk !== lk0 && !q4.fx && (q4.lo > parts[pid[i]].lo)) { t2[i] = 0; m2[i] = INK0; prot[i] = 3; break; } } }
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { i = Y * w + X; if (pid[i] < 0 || prot[i] === 1 || prot[i] === 3) continue;
      for (a = 0; a < 4; a++) { var X3 = X + (a === 0 ? -1 : a === 1 ? 1 : 0), Y3 = Y + (a === 2 ? -1 : a === 3 ? 1 : 0); if (X3 < 0 || Y3 < 0 || X3 >= w || Y3 >= h) continue; k = i + nb[a]; if (pid[k] < 0 || grp[k] === grp[i] || zz[k] <= zz[i]) continue; var q2 = parts[pid[k]]; if (q2.noln) continue; if (o.layerLine && q2.lk !== parts[pid[i]].lk) continue;
        if (q2.ln && (mt[k] === mt[i] || q2.ln > 1)) t2[i] = 0; else if ((a === 0 || a === 2) && t2[i] > 1 && !q2.nosh) t2[i] = 1; } }
    tone = t2; mt = m2;
    // rule 5: the outside line, one art pixel, in the darkest tone of the colour it borders (never plain black), and the light edge on the top-left rim
    var INK = matOf('ink').i;
    function edge(i0, j0) { if (pid[j0] < 0) return true; if (!o.layerLine) return false; var A = parts[pid[i0]], B = parts[pid[j0]]; return A.lk !== B.lk && B.lo < A.lo; }
    var W2 = w + 2, H2 = h + 2, om = new Int16Array(W2 * H2).fill(-1), ot = new Uint8Array(W2 * H2), ol = new Uint8Array(W2 * H2);
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { i = Y * w + X; if (pid[i] < 0) continue; j = (Y + 1) * W2 + X + 1; om[j] = mt[i]; ot[j] = tone[i]; if (parts[pid[i]].fx) { ol[j] = 2; continue; }
      if (!prot[i] && !parts[pid[i]].norim) { var eU = Y === 0 || edge(i, i - w), eL = X === 0 || edge(i, i - 1), eD = Y === h - 1 || edge(i, i + w), eR = X === w - 1 || edge(i, i + 1); if (eU && !eD && ot[j] >= 2 && ot[j] < 4) ot[j] = Math.min(MATN[mt[i]].metal ? 4 : 3, ot[j] + 1); else if (eR && !eL && !eU) { if (o.rim) { om[j] = matOf(o.rim).i; ot[j] = 3; } else if (o.rimlight !== false && ot[j] < 3) ot[j] = 3; } else if (eD && !eU && !eR && o.rim) { om[j] = matOf(o.rim).i; ot[j] = 2; } } }
    if (o.line !== false) for (Y = 0; Y < H2; Y++) for (X = 0; X < W2; X++) { j = Y * W2 + X; if (om[j] >= 0) continue; var src = -1; if (Y < H2 - 1 && om[j + W2] >= 0 && !ol[j + W2]) src = j + W2; else if (X < W2 - 1 && om[j + 1] >= 0 && !ol[j + 1]) src = j + 1; else if (X > 0 && om[j - 1] >= 0 && !ol[j - 1]) src = j - 1; else if (Y > 0 && om[j - W2] >= 0 && !ol[j - W2]) src = j - W2; if (src >= 0) { if (om[src] === TELL) { om[j] = TELL; ot[j] = 4; ol[j] = 2; } else { om[j] = INK; ot[j] = 0; ol[j] = 1; } } }
    return { w: W2, h: H2, ox: -x0 + 1, oy: -y0 + 1, m: om, t: ot, line: ol, cache: {} };
  };
  // ---------- finishes: the same indexed picture with other ramps. st = step of the finish's own little loop
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  M.hash = hash;
  var FIN = M.FIN = {
    gold: { r: [[46, 22, 4], [150, 92, 18], [226, 160, 40], [255, 210, 74], [255, 244, 190]], cyc: 12, band: 1 },
    diamond: { r: [[18, 50, 96], [86, 170, 214], [160, 232, 250], [226, 252, 255], [255, 255, 255]], cyc: 10, facet: 1 },
    molten: { r: [[12, 4, 6], [44, 16, 14], [84, 28, 18], [224, 70, 20], [255, 190, 70]], cyc: 8, crack: 1 },
    ghost: { r: [[226, 255, 244], [40, 110, 110], [90, 190, 170], [150, 240, 214], [226, 255, 244]], cyc: 6, scan: 1 },
    frozen: { r: [[30, 70, 130], [60, 120, 190], [120, 190, 236], [180, 232, 255], [240, 252, 255]], cyc: 1 },
    shadow: { r: [[10, 14, 30], [10, 14, 30], [10, 14, 30], [10, 14, 30], [10, 14, 30]], cyc: 1 },
    flash: { r: [[255, 255, 255], [255, 255, 255], [255, 255, 255], [255, 255, 255], [255, 255, 255]], cyc: 1 },
    stone: { r: [[28, 30, 40], [78, 84, 98], [128, 134, 146], [176, 180, 188], [214, 216, 220]], cyc: 1 }
  };
  M.paint = function (fr, fin, st) {
    var F = fin && FIN[fin], cyc = F ? F.cyc : 1; st = F ? ((st | 0) % cyc + cyc) % cyc : 0; var key = (fin || '') + st; if (fr.cache[key]) return fr.cache[key];
    var w = fr.w, h = fr.h, c = cv(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data, X, Y, i, q, t, a;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { i = Y * w + X; if (fr.m[i] < 0) continue; t = fr.t[i]; a = 255; var mm = MATN[fr.m[i]];
      if (!F || mm.glow) q = mm.r[t];
      else { if (F.band && t > 0 && ((X + Y * .7 - st * (w + h) / 8) % (w + h) + (w + h)) % (w + h) < 2.4) t = Math.min(4, t + 1);
        if (F.facet && t > 0) { t = cl(t + (((Math.floor((X + Y) / 4) + Math.floor((X - Y + 400) / 5)) % 2) ? 0 : -1), 1, 4); if (hash(X, Y) > .975 && (st + ((X * 7 + Y * 3) % cyc)) % cyc < 2) t = 4; }
        if (F.crack && t > 0) { var gx = Math.floor(X / 5), gy = Math.floor(Y / 5), d1 = 99, d2 = 99, ix, iy; for (iy = -1; iy <= 1; iy++) for (ix = -1; ix <= 1; ix++) { var px = (gx + ix + hash(gx + ix, gy + iy)) * 5, py = (gy + iy + hash(gy + iy + 31, gx + ix + 17)) * 5, dd = Math.hypot(X - px, Y - py); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; } t = d2 - d1 < 1.0 ? ((st + Math.floor(hash(gx, gy) * 8)) % 8 < 3 ? 4 : 3) : Math.min(2, t); }
        if (F.scan) a = t === 0 ? 235 : ((Y + st) % 3 === 0 ? 90 : 175);
        q = F.r[t]; }
      d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = a; }
    x.putImageData(im, 0, 0); return (fr.cache[key] = c);
  };
  // ---------- the power aura: pixel flames that climb off the outline. Three flat colours [core, mid, edge]; kind: flame, spirit, storm, frost, wisp
  M.AURA = { wisp: { h: 3, sp: .5, n: .5, halo: 1 }, spirit: { h: 6, sp: .8, n: .34, halo: 1 }, storm: { h: 3, sp: 1.3, n: .6, bolt: 3, halo: 1, dark: 1 }, flame: { h: 11, sp: 1.1, n: .26, halo: 1, motes: { n: 7, rise: 1 } }, royal: { h: 15, sp: 1, n: .22, bolt: 1, halo: 1 }, void: { h: 19, sp: 1.2, n: .2, bolt: 3, dark: 1, halo: 1 },
    frost: { h: 0, motes: { n: 10, fall: 1, hex: 1 }, halo: 1 }, sand: { h: 0, motes: { n: 30, spiral: 1 } }, gloom: { h: 9, sp: .6, n: .3, down: 1, dark: 1, halo: 1 }, cinder: { h: 7, sp: .35, n: .13, dark: 1, halo: 1, motes: { n: 5, rise: 1, big: 1 } }, quake: { h: 0, bolt: 6, slow: 1, motes: { n: 6, hex: 1, still: 1 } }, wings: { h: 4, sp: .8, n: .4, halo: 1, motes: { n: 5, rise: 1 } } };
  function vn(x, s) { var i = Math.floor(x), f = x - i; f = f * f * (3 - 2 * f); return hash(i, s) * (1 - f) + hash(i + 1, s) * f; }
  M.aura = function (fr, kind, cols, st) {
    var A = M.AURA[kind]; if (!A) return null; var key = 'au' + kind + cols.join('') + st; if (fr.cache[key]) return fr.cache[key];
    var pd = Math.max(A.h, 8) + 4, w = fr.w + pd * 2, h = fr.h + pd, c = cv(w, h), x = c.getContext('2d'), X, Y, k, lv = new Uint8Array(w * h);
    function S(X2, Y2) { X2 -= pd; Y2 -= pd; return X2 >= 0 && Y2 >= 0 && X2 < fr.w && Y2 < fr.h && fr.m[Y2 * fr.w + X2] >= 0; }
    for (X = 0; X < w; X++) {
      var hgt = Math.round(A.h * (.25 + .75 * vn(X * A.n + st * A.sp * .7, 3) * (.55 + .45 * vn(X * 1.3 - st * A.sp, 9)))), lean = Math.round((vn(X * .2 + st * .4, 5) - .5) * 3);
      for (Y = 0; Y < h; Y++) { if (!hgt || !S(X, Y) || S(X, A.down ? Y + 1 : Y - 1)) continue;                     // a top edge of the figure in this column: a tongue grows from it
        for (k = 1; k <= hgt + 1; k++) { var XX = X + Math.round(lean * k / (hgt + 1)), YY = A.down ? Y + k : Y - k; if (YY < 0 || YY >= h || XX < 0 || XX >= w) break; var v = k <= hgt * .34 ? 3 : k <= hgt * .7 ? 2 : 1; if (lv[YY * w + XX] < v) lv[YY * w + XX] = v; } }
    }
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { if (S(X, Y)) { lv[Y * w + X] = 0; continue; } if (A.halo && !lv[Y * w + X] && (S(X - 1, Y) || S(X + 1, Y) || S(X, Y + 1) || S(X - 2, Y) || S(X + 2, Y))) lv[Y * w + X] = S(X - 1, Y) || S(X + 1, Y) || S(X, Y + 1) ? 2 : 1; }
    for (Y = 1; Y < h - 1; Y++) for (X = 1; X < w - 1; X++) { k = Y * w + X; if (lv[k] && !lv[k - 1] && !lv[k + 1] && !lv[k - w] && !S(X, Y + 1) && !lv[k + w]) lv[k] = 0; }      // no lonely sparks
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { k = lv[Y * w + X]; if (!k) continue; x.fillStyle = cols[A.dark ? (k === 3 ? 3 : k === 2 ? 0 : 1) : 3 - k]; x.fillRect(X, Y, 1, 1); }
    if (A.motes) { var mo = A.motes, cx = w / 2, n2; for (n2 = 0; n2 < mo.n; n2++) { var t = ((st * (mo.still ? 0 : .11) * (.6 + hash(n2, 2) * .8) + hash(n2, 1)) % 1), mx, my;
        if (mo.spiral) { var an = 6.2832 * (t * 2 + n2 / mo.n), rr = (w / 2 - 3) * (.25 + .75 * Math.abs(1 - t * 2)); mx = cx + Math.cos(an) * rr; my = h - 2 - t * (h - 6); }
        else { mx = 3 + hash(n2, 5) * (w - 6); my = mo.rise ? h - 4 - t * (h - 6) : mo.fall ? 2 + (t > .5 ? (t - .5) * 2 * (h - 6) : 0) + hash(n2, 9) * (h * .5) : 3 + hash(n2, 8) * (h - 8); }
        mx = Math.round(mx); my = Math.round(my); if (S(mx, my) || mx < 1 || my < 1 || mx > w - 3 || my > h - 3) continue; x.fillStyle = cols[n2 % 2];
        if (mo.hex) { x.fillRect(mx, my - 1, 1, 3); x.fillRect(mx - 1, my, 3, 1); x.fillStyle = cols[2]; x.fillRect(mx - 1, my + 1, 1, 1); x.fillRect(mx + 1, my + 1, 1, 1); } else if (mo.big) { x.fillStyle = cols[3]; x.fillRect(mx - 1, my - 1, 3, 3); x.fillStyle = cols[1]; x.fillRect(mx, my, 1, 1); } else x.fillRect(mx, my, 1, t > .7 ? 1 : 2); } }
    for (k = 0; k < (A.bolt || 0); k++) {                                                    // thin bolts that jump beside the figure, new every step
      var sb = A.slow ? (st >> 2) : st, bx = Math.floor(hash(sb * 7 + k, 11) * w), by = Math.floor(hash(sb * 3 + k, 5) * h * .5), n = 0; x.fillStyle = k % 2 ? cols[0] : '#FFFFFF';
      while (by < h - 2 && n++ < 10 + A.h) { if (!S(bx, by)) x.fillRect(bx, by, 1, 1); by++; bx += Math.round((hash(bx + sb * 13, by + k * 5) - .5) * 3); bx = cl(bx, 0, w - 1); }
    }
    c.pd = pd; return (fr.cache[key] = c);
  };
  M.up = function (c, k) { var o = cv(c.width * k, c.height * k), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; };
  // draw a frame with its feet at (x, y) in the target, k target pixels per art pixel; aura behind if asked
  M.put = function (ctx, fr, x, y, k, o) {
    o = o || {}; ctx.imageSmoothingEnabled = false;
    if (o.aura) { var a = M.aura(fr, o.aura, o.auraCols, o.st || 0); if (a) ctx.drawImage(a, x - (fr.ox + a.pd) * k, y - (fr.oy + a.pd) * k, a.width * k, a.height * k); }
    var c = M.paint(fr, o.finish, o.fst || 0); ctx.drawImage(c, x - fr.ox * k, y - fr.oy * k, c.width * k, c.height * k);
  };
  // the materials every character shares
  [['ink', [[10, 18, 38], [10, 18, 38], [22, 30, 54], [40, 50, 80], [70, 84, 120]]], ['white', '#e9edf2'], ['mouth', '#b8323c'], ['bone', '#d9cfb4'], ['wood', '#8a5a34'], ['leather', '#6b4630'], ['rope', '#c2a36a']].forEach(function (a) { M.mat(a[0], a[1]); });
  M.mat('steel', '#9aa7b8', { metal: 1 }); M.mat('iron', '#5c6676', { metal: 1 }); M.mat('gold', '#e0a630', { metal: 1 }); M.mat('brass', '#b98a3a', { metal: 1 }); M.mat('obsidian', '#3a3350', { metal: 1 });
})();
