/* a02 THE BREAK: SHATTER (army round 1, Opus 5.5 soldier a02, 2026-12-16).
   MYTHICAL is alive -> the last seal strains -> EVERYTHING STOPS -> the colour drains to grey, only the chest's lock turns teal
   -> the glass cracks out from the lock -> the world falls away in hard shards, outer first, the chest last -> 1.2 s of black
   -> the teal pixel lights where the lock was -> it cracks the BLACK itself -> the black glass bursts outward onto the maelstrom
   -> the fall -> CALAMITY is assembled from flying shards. Three shatter verbs: the old world FALLS, the black BURSTS, the word GATHERS.
   Everything is drawn into one 640x360 art buffer and blown up x2 (one pixel size on every frame). All glass is pre-baked in init. */
(function () {
  'use strict';
  var AW = 640, AH = 360;
  var LAB = '../../';
  var T = {
    STRAIN: 1700, SURGE: 2400, ROLLBACK: 2450, COUNTER_CRACK: 2800, FREEZE: 3000, DESAT1: 3200, DESAT2: 3300, GEM: 3400,
    CRACK0: 3700, CRACK_END: 4300, FALL: 4500, BLACK: 6350, PIXEL: 7600, TEAL_CRACK: 8200, BURST: 9000,
    FALL1: 11150, FALL2: 11800, FALL3: 12450, WORD0: 12900, WORD_LOCK: 13900, DUR: 16700
  };
  var CX = 320, BY = 213, G = { x: 320, y: 184 }; // chest bottom-centre and its lock gem (ladder-6 gem at sprite (40,39))
  var B, b; // the art buffer
  var A = {}; // pre-baked art
  var ext = {}; // extra images
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function seg(t, a, b2) { return t <= a ? 0 : t >= b2 ? 1 : (t - a) / (b2 - a); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k; }

  /* ---------------- hard-pixel helpers ---------------- */
  function mapPalette(img, ramp, gamma) { // luminance -> a hue-shifted ramp, alpha kept hard
    var c = cv(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data, R = ramp.map(hex), n = R.length;
    for (var i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 100) { p[i + 3] = 0; continue; }
      var L = (0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2]) / 255; L = Math.pow(L, gamma || 1);
      var k = Math.min(n - 1, Math.floor(L * n)); p[i] = R[k][0]; p[i + 1] = R[k][1]; p[i + 2] = R[k][2]; p[i + 3] = 255;
    }
    x.putImageData(d, 0, 0); return c;
  }
  function makeText(str, px, ramp, outline, ow, extraOutline) { // crisp pixel text: threshold, banded ramp, dilated outline
    var pad = 8 + ow * 2, mc = cv(10, 10), mx = mc.getContext('2d'); mx.font = px + "px 'Jersey 25'";
    var w = Math.ceil(mx.measureText(str).width) + pad * 2, h = Math.ceil(px * 1.3) + pad * 2;
    var c = cv(w, h), x = c.getContext('2d'); x.font = px + "px 'Jersey 25'"; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(str, pad, h / 2);
    var d = x.getImageData(0, 0, w, h), p = d.data, m = new Uint8Array(w * h), y0 = h, y1 = 0, i, X, Y;
    for (i = 0; i < w * h; i++) { m[i] = p[i * 4 + 3] > 110 ? 1 : 0; if (m[i]) { Y = (i / w) | 0; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
    var o = new Uint8Array(w * h);
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { if (m[Y * w + X]) continue; var hit = 0;
      for (var dy = -ow; dy <= ow && !hit; dy++) for (var dx = -ow; dx <= ow; dx++) { var xx = X + dx, yy = Y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) { hit = 1; break; } }
      o[Y * w + X] = hit; }
    var o2 = new Uint8Array(w * h);
    if (extraOutline) for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { var j = Y * w + X; if (m[j] || o[j]) continue;
      if ((X > 0 && o[j - 1]) || (X < w - 1 && o[j + 1]) || (Y > 0 && o[j - w]) || (Y < h - 1 && o[j + w])) o2[j] = 1; }
    var RR = ramp.map(hex), OC = hex(outline), EC = extraOutline ? hex(extraOutline) : null, span = Math.max(1, y1 - y0 + 1);
    for (i = 0; i < w * h; i++) { var q = i * 4; Y = (i / w) | 0;
      if (m[i]) { var k = Math.min(RR.length - 1, Math.floor((Y - y0) / span * RR.length)); p[q] = RR[k][0]; p[q + 1] = RR[k][1]; p[q + 2] = RR[k][2]; p[q + 3] = 255; }
      else if (o[i]) { p[q] = OC[0]; p[q + 1] = OC[1]; p[q + 2] = OC[2]; p[q + 3] = 255; }
      else if (o2[i]) { p[q] = EC[0]; p[q + 1] = EC[1]; p[q + 2] = EC[2]; p[q + 3] = 255; }
      else p[q + 3] = 0; }
    x.putImageData(d, 0, 0); c.mask = m; return c;
  }
  function line(set, x0, y0, x1, y1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { set(x0, y0); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function inPoly(px, py, P) { var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      if (((P[i][1] > py) !== (P[j][1] > py)) && (px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) c = !c; } return c; }
  function rotate(src, w, h, px, py, deg) { // nearest-neighbour rotation about (px,py) of an RGBA array -> {c, ox, oy}
    var a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), r = Math.ceil(Math.sqrt(Math.max(px, w - px) ** 2 + Math.max(py, h - py) ** 2)) + 1;
    var W2 = r * 2 + 1, c = cv(W2, W2), x = c.getContext('2d'), d = x.createImageData(W2, W2), p = d.data;
    for (var Y = 0; Y < W2; Y++) for (var X = 0; X < W2; X++) { var dx = X - r, dy = Y - r, sx = Math.round(px + dx * cs + dy * sn), sy = Math.round(py - dx * sn + dy * cs);
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue; var s = (sy * w + sx) * 4; if (!src[s + 3]) continue; var q = (Y * W2 + X) * 4; p[q] = src[s]; p[q + 1] = src[s + 1]; p[q + 2] = src[s + 2]; p[q + 3] = 255; }
    x.putImageData(d, 0, 0); return { c: c, ox: r, oy: r };
  }

  /* ---------------- glass: radial + ring cells around a point, rasterised to pixel shards ---------------- */
  function glassGeom(seed, cx, cy, N, rings, jit) {
    var R = rng(seed), ang = [], v = [], i, j, edges = {};
    for (j = 0; j < N; j++) ang.push((j + 0.5 * (R() - 0.5)) / N * Math.PI * 2 + 0.3);
    for (i = 0; i < rings.length; i++) { v.push([]); for (j = 0; j < N; j++) { var aj = ang[j] + (R() - 0.5) * 0.16 * (i > 0 ? 1 : 0), rr = rings[i] * (1 + (R() - 0.5) * jit);
      v[i].push([cx + Math.cos(aj) * rr, cy + Math.sin(aj) * rr * 0.92]); } }
    // an edge is a jagged polyline, identical for both cells that share it (seeded by its end points)
    function edge(a, b2, type, ring) {
      var ka = Math.round(a[0]) + ',' + Math.round(a[1]), kb = Math.round(b2[0]) + ',' + Math.round(b2[1]), key = ka < kb ? ka + '|' + kb : kb + '|' + ka, rev = !(ka < kb);
      if (!edges[key]) { var p0 = rev ? b2 : a, p1 = rev ? a : b2, L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.max(1, Math.floor(L / 11)), h = 0;
        for (var c = 0; c < key.length; c++) h = (h * 31 + key.charCodeAt(c)) | 0; var r2 = rng(h ^ seed), nx = -(p1[1] - p0[1]) / (L || 1), ny = (p1[0] - p0[0]) / (L || 1), pts = [p0];
        for (var q = 1; q < n; q++) { var f = q / n, o = (r2() - 0.5) * Math.min(9, L / n * 0.55); pts.push([p0[0] + (p1[0] - p0[0]) * f + nx * o, p0[1] + (p1[1] - p0[1]) * f + ny * o]); }
        pts.push(p1); edges[key] = { pts: pts, type: type, ring: ring }; }
      var e = edges[key].pts; return rev ? e.slice().reverse() : e.slice();
    }
    function polyOf(list) { var out = []; for (var q = 0; q < list.length; q++) { var e = edge(list[q][0], list[q][1], list[q][2], list[q][3]); e.pop(); out = out.concat(e); } return out; }
    var cl = []; for (j = 0; j < N; j++) cl.push([v[0][j], v[0][(j + 1) % N], 'ring', 0]);
    var cells = [{ poly: polyOf(cl), ring: 0 }];
    for (i = 0; i < rings.length - 1; i++) for (j = 0; j < N; j++) { var j2 = (j + 1) % N, q = [v[i][j], v[i][j2], v[i + 1][j2], v[i + 1][j]];
      var E = [[q[0], q[1], 'ring', i], [q[1], q[2], 'radial', i], [q[2], q[3], 'ring', i + 1], [q[3], q[0], 'radial', i]];
      if (i >= 2 && R() < 0.55) { // split big outer cells on a diagonal: more, sharper shards
        if (R() < 0.5) { cells.push({ poly: polyOf([E[0], E[1], [q[2], q[0], 'diag', i]]), ring: i + 1 }); cells.push({ poly: polyOf([[q[0], q[2], 'diag', i], E[2], E[3]]), ring: i + 1 }); }
        else { cells.push({ poly: polyOf([E[0], [q[1], q[3], 'diag', i], E[3]]), ring: i + 1 }); cells.push({ poly: polyOf([E[1], E[2], [q[3], q[1], 'diag', i]]), ring: i + 1 }); } }
      else cells.push({ poly: polyOf(E), ring: i + 1 }); }
    return { v: v, cells: cells, N: N, cx: cx, cy: cy, rings: rings, edges: Object.keys(edges).map(function (k) { return edges[k]; }) };
  }
  function bakeShards(geom, srcData, style, seed) { // srcData: RGBA of the 640x360 picture (or null = black glass)
    var own = new Int16Array(AW * AH).fill(-1), cells = geom.cells, k, X, Y, R = rng(seed);
    for (k = 0; k < cells.length; k++) { var P = cells[k].poly, x0 = AW, y0 = AH, x1 = 0, y1 = 0;
      P.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(AW - 1, Math.ceil(x1)); y1 = Math.min(AH - 1, Math.ceil(y1));
      for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) if (own[Y * AW + X] < 0 && inPoly(X + 0.5, Y + 0.5, P)) own[Y * AW + X] = k; }
    var out = [], HI = hex('#C9CDD8'), LO = hex('#06070A'), TE = hex('#19D3C5'), FO = hex('#E8FFF9'), DT = hex('#0B5E66');
    for (k = 0; k < cells.length; k++) {
      var bx0 = AW, by0 = AH, bx1 = -1, by1 = -1, n = 0, sx = 0, sy = 0;
      for (Y = 0; Y < AH; Y++) for (X = 0; X < AW; X++) if (own[Y * AW + X] === k) { n++; sx += X; sy += Y; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
      if (!n) continue;
      var w = bx1 - bx0 + 1, h = by1 - by0 + 1, arr = new Uint8ClampedArray(w * h * 4);
      for (Y = by0; Y <= by1; Y++) for (X = bx0; X <= bx1; X++) { var gi = Y * AW + X; if (own[gi] !== k) continue; var q = ((Y - by0) * w + (X - bx0)) * 4, col;
        var nl = X > 0 ? own[gi - 1] : k, nu = Y > 0 ? own[gi - AW] : k, nr = X < AW - 1 ? own[gi + 1] : k, nd = Y < AH - 1 ? own[gi + AW] : k;
        if (style === 'grey') {
          if (nl !== k || nu !== k) col = HI; else if (nr !== k || nd !== k) col = LO; else col = [srcData[gi * 4], srcData[gi * 4 + 1], srcData[gi * 4 + 2]];
        } else { // black glass: the edge that faces the light (the lock) is foam, the rest of the rim teal, the body black
          var fx = Math.sign(geom.cx - X), fy = Math.sign(geom.cy - Y), nf = (X + fx >= 0 && X + fx < AW) ? own[gi + fx] : k, nf2 = (Y + fy >= 0 && Y + fy < AH) ? own[gi + fy * AW] : k;
          if (nf !== k || nf2 !== k) col = FO; else if (nl !== k || nu !== k || nr !== k || nd !== k) col = TE;
          else { var ix = X - 1 >= 0 && own[gi - 1] === k && X - 2 >= 0 && own[gi - 2] !== k; col = ix ? DT : [0, 0, 0]; }
        }
        arr[q] = col[0]; arr[q + 1] = col[1]; arr[q + 2] = col[2]; arr[q + 3] = 255; }
      var cxk = sx / n - bx0, cyk = sy / n - by0, spin = (R() < 0.5 ? -1 : 1) * (0.05 + R() * 0.09), rot = [];
      for (var s = 0; s <= 7; s++) rot.push(rotate(arr, w, h, cxk, cyk, s * 15 * Math.sign(spin)));
      out.push({ k: k, ring: cells[k].ring, x: bx0 + cxk, y: by0 + cyk, rot: rot, spin: Math.abs(spin), r1: R(), r2: R(), r3: R(), n: n });
    }
    return out;
  }
  function bakeCracks(geom, stages, style) { // stage s: radial cracks reach ring s, ring cracks lag two behind, the last stage = every shard edge
    var res = [];
    for (var s = 1; s <= stages; s++) {
      var c = cv(AW, AH), x = c.getContext('2d'), d = x.createImageData(AW, AH), p = d.data;
      var core = style === 'grey' ? hex('#050608') : hex('#E8FFF9'), side = style === 'grey' ? hex('#A4A8B6') : hex('#19D3C5'), side2 = hex('#0E7C80');
      var put = function (X, Y, col) { if (X < 0 || Y < 0 || X >= AW || Y >= AH) return; var q = (Y * AW + X) * 4; if (p[q + 3] && col !== core) return; p[q] = col[0]; p[q + 1] = col[1]; p[q + 2] = col[2]; p[q + 3] = 255; };
      var pts = [];
      geom.edges.forEach(function (e) {
        var on = (s === stages && style === 'grey') || (e.type === 'radial' && e.ring < s) || (e.type === 'ring' && e.ring < s - 1 && e.ring <= (style === 'grey' ? 2 : 1));
        if (!on) return; for (var i = 0; i < e.pts.length - 1; i++) line(function (X, Y) { pts.push([X, Y]); }, e.pts[i][0], e.pts[i][1], e.pts[i + 1][0], e.pts[i + 1][1]); });
      pts.forEach(function (q) { put(q[0], q[1], core); });
      pts.forEach(function (q, n) { if (style === 'grey') { if ((q[0] + q[1]) % 3) put(q[0] + 1, q[1] - 1, side); } else { put(q[0] + 1, q[1], side); put(q[0] - 1, q[1], side); put(q[0], q[1] + 1, side); put(q[0], q[1] - 1, side); } });
      if (style !== 'grey') pts.forEach(function (q) { put(q[0] + 2, q[1], side2); put(q[0] - 2, q[1], side2); put(q[0], q[1] + 2, side2); put(q[0], q[1] - 2, side2); });
      x.putImageData(d, 0, 0); res.push(c);
    }
    return res;
  }

  /* ---------------- the MYTHICAL world (alive until FREEZE) ---------------- */
  var BLOOD = ['#0A0208', '#1A0511', '#2E081A', '#4A0C24', '#701430', '#A0203E', '#D63A56', '#FF7A86'];
  function bakeWorld(S) {
    var layers = ['sky', 'ship', 'deck', 'us'];
    layers.forEach(function (n) { var im = S.img('deck-' + n); var c = cv(AW, AH); c.getContext('2d').drawImage(im, 0, 0, AW, AH); A['col-' + n] = c; A['red-' + n] = mapPalette(c, BLOOD, n === 'sky' ? 1.25 : 0.95); });
    // the red moon (hard pixels, hue-shifted ramp, craters)
    var r = 26, mc = cv(r * 2 + 8, r * 2 + 8), mx = mc.getContext('2d'), md = mx.createImageData(mc.width, mc.height), mp = md.data, MR = ['#5A0C22', '#8E1632', '#C82A44', '#F05A5E', '#FF9A84'].map(hex);
    for (var Y = 0; Y < mc.height; Y++) for (var X = 0; X < mc.width; X++) { var dx = X - r - 4, dy = Y - r - 4, dd = Math.sqrt(dx * dx + dy * dy), q = (Y * mc.width + X) * 4;
      if (dd <= r) { var l = 0.55 + 0.45 * (-dx * 0.6 - dy * 0.5) / r; var cr = Math.hypot(dx - 7, dy + 5) < 5 || Math.hypot(dx + 9, dy - 8) < 4 || Math.hypot(dx - 4, dy - 12) < 3; if (cr) l -= 0.28;
        if (dd > r - 1.5) l = 0.15; var k = Math.max(0, Math.min(4, Math.floor(l * 5))); mp[q] = MR[k][0]; mp[q + 1] = MR[k][1]; mp[q + 2] = MR[k][2]; mp[q + 3] = 255; }
      else if (dd <= r + 3 && ((X + Y) & 1)) { mp[q] = 0x70; mp[q + 1] = 0x14; mp[q + 2] = 0x30; mp[q + 3] = 255; } }
    mx.putImageData(md, 0, 0); A.moon = mc;
    // the red ray fan behind the chest: 12 hard-edged frames of a slow turn
    A.fan = [];
    for (var f = 0; f < 12; f++) { var fc = cv(AW, AH), fx = fc.getContext('2d'), fd = fx.createImageData(AW, AH), fp = fd.data, C1 = hex('#3A0A1C'), C2 = hex('#5A0E28'), C3 = hex('#8A1A38');
      for (var Y2 = 0; Y2 < AH; Y2++) for (var X2 = 0; X2 < AW; X2++) { var a = Math.atan2(Y2 - (G.y - 6), X2 - G.x) + f * (Math.PI * 2 / 10 / 12); var s = Math.floor((a / (Math.PI * 2)) * 20 + 100) % 2;
        var d2 = Math.hypot(X2 - G.x, (Y2 - G.y + 6) * 1.15); if (d2 > 165 || d2 < 30) continue; if (s === 0) { var q2 = (Y2 * AW + X2) * 4, cc = d2 < 70 ? C3 : d2 < 120 ? C2 : C1; fp[q2] = cc[0]; fp[q2 + 1] = cc[1]; fp[q2 + 2] = cc[2]; fp[q2 + 3] = 255; } }
      fx.putImageData(fd, 0, 0); A.fan.push(fc); }
    // the captain's terror panel: a tilted comic panel, red speed lines, the redhigh terror bust
    var pw = 132, ph = 136, pc = cv(pw, ph), px = pc.getContext('2d'), pd = px.createImageData(pw, ph), pp = pd.data, sk = 18;
    var inside = function (X, Y, m) { var l = sk * (1 - Y / ph) + m, rr = pw - sk * (Y / ph) - m; return X >= l && X < rr && Y >= m && Y < ph - m; };
    for (var Y3 = 0; Y3 < ph; Y3++) for (var X3 = 0; X3 < pw; X3++) { var q3 = (Y3 * pw + X3) * 4, col = null;
      if (inside(X3, Y3, 3)) { var ang = Math.atan2(Y3 - ph * 0.55, X3 - pw / 2), st = Math.floor((ang + 4) * 13) % 3; col = st === 0 ? hex('#8A1A38') : hex('#4A0C24'); }
      else if (inside(X3, Y3, 0)) col = hex('#0A0208');
      if (col) { pp[q3] = col[0]; pp[q3 + 1] = col[1]; pp[q3 + 2] = col[2]; pp[q3 + 3] = 255; } }
    px.putImageData(pd, 0, 0);
    var bust = ext.busts; // row 2 col 0 = captain_terror_redhigh, 96x112
    var tmp = cv(pw, ph), tx = tmp.getContext('2d'); tx.drawImage(bust, 0, 224, 96, 112, 22, ph - 3 - 112, 96, 112);
    var td = tx.getImageData(0, 0, pw, ph), tp = td.data, pd2 = px.getImageData(0, 0, pw, ph), pp2 = pd2.data;
    for (var Y4 = 0; Y4 < ph; Y4++) for (var X4 = 0; X4 < pw; X4++) { var q4 = (Y4 * pw + X4) * 4; if (tp[q4 + 3] > 100 && inside(X4, Y4, 3)) { pp2[q4] = tp[q4]; pp2[q4 + 1] = tp[q4 + 1]; pp2[q4 + 2] = tp[q4 + 2]; pp2[q4 + 3] = 255; } }
    px.putImageData(pd2, 0, 0); A.panel = pc;
    // words and the counter glyphs
    A.myth = makeText('MYTHICAL', 46, ['#FFC0B8', '#FF7A86', '#FF2E63', '#D01848', '#8E0C30'], '#1A0410', 2, '#FF2E63');
    // a crack through MYTHICAL (the word already breaks: it was cracked from the start of MYTHICAL)
    (function () { var c = A.myth, x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, R = rng(7), X = Math.floor(c.width * 0.58), w = c.width;
      for (var Y = 0; Y < c.height; Y++) { X += Math.round((R() - 0.5) * 2.2); [0, 1].forEach(function (o) { var q = (Y * w + X + o) * 4; if (p[q + 3]) { p[q] = o ? 0xFF : 0x1A; p[q + 1] = o ? 0x9A : 0x04; p[q + 2] = o ? 0xA8 : 0x10; } }); }
      x.putImageData(d, 0, 0); })();
    A.luck = makeText('LUCK', 15, ['#E8FFB0', '#9AF07A', '#4CC85A'], '#0A2410', 1);
    A.dig = {}; '0123456789x,'.split('').forEach(function (ch) { A.dig[ch] = makeText(ch, 30, ['#E8FFB0', '#B6F58A', '#7EE070', '#4CC85A', '#2E9A44'], '#0A2410', 2); });
    A.eye = ext.eye;
  }
  function drawCounter(x, t, frozen) {
    var s = 'x311,040', X = 14, Y = 12, shake = frozen ? 0 : (t > T.STRAIN ? 1 + Math.floor(seg(t, T.STRAIN, T.FREEZE) * 2) : 1), sx = (Math.floor(t / 33) % 2 ? 1 : -1) * shake, sy = (Math.floor(t / 50) % 2 ? -1 : 0) * shake;
    // the green fire behind the digits (it has burned since MYTHICAL landed)
    for (var i = 0; i < 46; i++) { var fx = X + 6 + i * 3, ph = Math.sin(i * 1.7 + t * 0.013) + Math.sin(i * 0.6 - t * 0.021), hgt = 8 + Math.round((ph + 2) * 5);
      x.fillStyle = '#1E6A2A'; x.fillRect(fx + sx, Y + 20 - hgt + sy, 3, hgt + 4); x.fillStyle = '#4CC85A'; x.fillRect(fx + sx + 1, Y + 24 - Math.round(hgt * 0.6) + sy, 1, Math.round(hgt * 0.6)); }
    x.drawImage(A.luck, X + 44 + sx - 8, Y - 12 + sy);
    var cx0 = X + sx;
    for (var j = 0; j < s.length; j++) { var ch = s[j];
      if (/[0-9]/.test(ch) && t > T.ROLLBACK) { var steps = Math.floor((t - T.ROLLBACK) / 40) + j; ch = String((+ch - steps % 10 + 20) % 10); }
      var g = A.dig[ch], roll = (/[0-9]/.test(s[j]) && t > T.ROLLBACK && !frozen) ? ((Math.floor(t / 40) + j) % 2 ? -2 : 2) : 0;
      x.drawImage(g, cx0 - 8, Y + 6 + sy + roll - 4); cx0 += g.width - 16 - (ch === ',' ? 4 : 0); }
    if (t >= T.COUNTER_CRACK) { // the counter breaks its limit: a crack runs across it, 3 steps
      var k = Math.min(3, 1 + Math.floor((t - T.COUNTER_CRACK) / 60)), R = rng(11), yy = Y + 22, xx = X + 4;
      for (var n = 0; n < 40 * k; n++) { x.fillStyle = '#06070A'; x.fillRect(xx + sx, yy + sy, 1, 2); x.fillStyle = '#E8FFB0'; x.fillRect(xx + sx, yy + sy - 1, 1, 1); xx += 1; yy += Math.round((R() - 0.5) * 3); if (yy < Y + 8) yy = Y + 8; if (yy > Y + 36) yy = Y + 36; }
    }
  }
  function drawMyth(x, t) { // t is frozen at FREEZE by the caller
    var str = seg(t, T.STRAIN, T.FREEZE), shk = t > T.STRAIN ? Math.round(str * 2) : 0, wx = (Math.floor(t / 33) % 2 ? 1 : -1) * shk, wy = (Math.floor(t / 66) % 2 ? 1 : 0) * shk;
    x.fillStyle = '#0A0208'; x.fillRect(0, 0, AW, AH);
    x.drawImage(A['red-sky'], 0, 0);
    // lightning (behind the wall, twice; each bolt a 2-frame hard line, sky lifts one ramp step)
    [[520, 140], [1650, 470]].forEach(function (L) { var dt = t - L[0]; if (dt < 0 || dt > 120) return; var R = rng(L[1]), X = L[1], Y = 0;
      if (dt < 70) { x.fillStyle = '#2E081A'; x.fillRect(0, 0, AW, 150); }
      x.fillStyle = dt < 70 ? '#FFB4A8' : '#A0203E'; while (Y < 150) { var nx = X + Math.round((R() - 0.5) * 10); line(function (a, c) { x.fillRect(a, c, 2, 1); }, X, Y, nx, Y + 10); X = nx; Y += 10; } });
    x.drawImage(A.moon, 168, 30);
    // the sea wall rising behind the ship (hard columns)
    var rise = 8 + Math.round(seg(t, 0, T.FREEZE) * 10);
    for (var X5 = 0; X5 < AW; X5++) { var top = Math.round(132 - rise + 5 * Math.sin(X5 * 0.031 + t * 0.0021) + 3 * Math.sin(X5 * 0.083 - t * 0.0033));
      x.fillStyle = '#58122A'; x.fillRect(X5, top, 1, 210 - top); x.fillStyle = (X5 + Math.floor(t / 90)) % 9 < 2 ? '#7A1A36' : '#3A0A1C'; x.fillRect(X5, top + 8 + ((X5 * 7) % 23), 1, 6);
      x.fillStyle = '#C0304C'; x.fillRect(X5, top, 1, 2); if ((X5 + Math.floor(t / 70)) % 13 < 3) { x.fillStyle = '#FF7A86'; x.fillRect(X5, top - 1, 1, 1); } }
    // THE KRAKEN'S EYE in the wall: it witnesses (frame 3 open, frame 4 glint now and then)
    var ef = (Math.floor(t / 900) % 3 === 2 && t % 900 < 180) ? 4 : 3, ey = 12 + Math.round(Math.sin(t * 0.0017) * 2) + 14 - Math.round(seg(t, 0, T.FREEZE) * 10);
    x.save(); x.translate(wx, wy);
    x.drawImage(A['red-ship'], 0, 0);
    x.restore(); x.drawImage(A.eye, ef * 224, 0, 224, 144, 392, ey, 224, 144); x.save(); x.translate(wx, wy); // the eye rises in front of the far rigging: it owns the right of the frame
    x.drawImage(A['red-deck'], 0, 0);
    // the chest: red fan, strain, the chest itself
    x.drawImage(A.fan[Math.floor(t / 70) % 12], 0, 0);
    var sp = (Math.floor(t / 33) % 2 ? 1 : -1) * (t > T.STRAIN ? 1 + Math.floor(str * 2) : 0), bob = Math.round(Math.sin(t * 0.004) * 2);
    var shw = 30 - bob * 2; x.fillStyle = '#12030A'; x.fillRect(CX - shw, 300, shw * 2, 4); x.fillRect(CX - shw + 6, 299, shw * 2 - 12, 6);
    var ch = S0.chest('r2d', 6); x.drawImage(ch, CX - 40 + sp, BY - 68 + bob);
    // the pulse in the lock: faster and faster through the strain (5/s -> 12/s)
    var rate = 5 + str * 7, on = Math.sin(t * 0.001 * rate * Math.PI * 2) > 0.2; if (on) { x.fillStyle = '#FF7A86'; x.fillRect(G.x - 1 + sp, G.y - 1 + bob, 3, 3); x.fillStyle = '#FFE0E4'; x.fillRect(G.x + sp, G.y + bob, 1, 1); }
    // THE RESOLVE (2400): the seal SURGES. Up to here the strain is identical whether or not the step comes; everything after it is the CALAMITY-only path
    if (t >= T.SURGE && t < T.SURGE + 130) { var fl = t < T.SURGE + 66 ? 26 : 14, gx = G.x + sp, gy = G.y + bob, rr2 = Math.round(10 + (t - T.SURGE) * 0.25);
      x.fillStyle = '#1A0410'; x.fillRect(gx - fl, gy - 1, fl * 2 + 1, 3); x.fillRect(gx - 1, gy - fl, 3, fl * 2 + 1);
      x.fillStyle = '#FFB4A8'; x.fillRect(gx - fl + 1, gy, fl * 2 - 1, 1); x.fillRect(gx, gy - fl + 1, 1, fl * 2 - 1); x.fillStyle = '#FFE0E4'; x.fillRect(gx - 2, gy - 2, 5, 5);
      x.fillStyle = '#FF7A86'; for (var a9 = 0; a9 < 32; a9++) { var an = a9 / 32 * Math.PI * 2; x.fillRect(Math.round(gx + Math.cos(an) * rr2), Math.round(gy + Math.sin(an) * rr2 * 0.8), 2, 1); } }
    // red embers rising off the chest
    for (var e = 0; e < 26; e++) { var R2 = rng(100 + e), ph = (t * (0.03 + R2() * 0.03) + R2() * 400) % 200, ex = CX - 44 + Math.round(R2() * 88 + Math.sin(ph * 0.05 + e) * 4), eyy = BY - 20 - Math.round(ph);
      x.fillStyle = ph < 60 ? '#FF7A86' : ph < 130 ? '#D63A56' : '#701430'; x.fillRect(ex, eyy, ph < 60 ? 2 : 1, ph < 60 ? 2 : 1); }
    x.drawImage(A['red-us'], 0, 0);
    x.restore();
    // rain (hard diagonal streaks)
    x.fillStyle = '#8E2A48';
    for (var r = 0; r < 70; r++) { var R3 = rng(300 + r), rx = Math.round((R3() * 760 + t * 0.32) % 760) - 60, ry = Math.round((R3() * 420 + t * 0.62) % 420) - 30;
      for (var s = 0; s < 6; s++) x.fillRect(rx + Math.round(s * 0.5), ry + s, 1, 1); }
    // the captain's panel (terror, shaking)
    var pj = (Math.floor(t / 33) % 2 ? 1 : 0); x.drawImage(A.panel, 16 + pj, 176 - pj);
    // MYTHICAL (shaking, cracked)
    var mj = Math.floor(t / 40) % 3 - 1; x.drawImage(A.myth, Math.round(AW / 2 - A.myth.width / 2) + mj, 2 - (mj & 1));
    drawCounter(x, t, false);
    // the heartbeat vignette: thickness throbs with the pulse
    var vb = on ? 4 : 2; x.fillStyle = '#12030A'; x.fillRect(0, 0, AW, vb); x.fillRect(0, AH - vb, AW, vb); x.fillRect(0, 0, vb, AH); x.fillRect(AW - vb, 0, vb, AH);
  }

  /* ---------------- CALAMITY side ---------------- */
  function drawMael(x, t, speed) {
    x.drawImage(ext.mbase, 0, 0);
    [['m3', 4], ['m2', 6], ['m1', 10], ['m0', 16]].forEach(function (r) { var f = Math.floor(t * r[1] * speed / 1000) % 12; x.drawImage(ext[r[0]], f * 640, 0, 640, 360, 0, 0, 640, 360); });
    // our ship, a speck on the outer current, sliding along it
    var a = -2.6 + t * 0.00009, sx = Math.round(320 + Math.cos(a) * 262), sy = Math.round(184 + Math.sin(a) * 150), hd = ((Math.round(((a + Math.PI / 2) * 180 / Math.PI) / 45) % 8) + 8) % 8;
    x.drawImage(ext.mship, hd * 32, 0, 32, 32, sx - 16, sy - 16, 32, 32);
  }
  function drawFall(x, t, stage) { var im = ext['f' + stage], f = Math.floor(t * (10 + stage * 3) / 1000) % 8; x.drawImage(im, f * 640, 0, 640, 360, 0, 0, 640, 360); }

  var S0;
  var P = {
    dur: T.DUR,
    load: function (S) {
      S0 = S; B = cv(AW, AH); b = B.getContext('2d');
      var need = { busts: 'revealkit-art/busts/busts_captain.png', eye: 'revealkit-art/creatures/kraken_eye.png', mbase: 'revealkit-art/world/maelstrom_base.png',
        m0: 'revealkit-art/world/maelstrom_ring0.png', m1: 'revealkit-art/world/maelstrom_ring1.png', m2: 'revealkit-art/world/maelstrom_ring2.png', m3: 'revealkit-art/world/maelstrom_ring3.png',
        mship: 'revealkit-art/world/maelstrom_ship.png', mstill: 'revealkit-art/world/maelstrom_still.png', f1: 'revealkit-art/world/maelstrom_fall1.png', f2: 'revealkit-art/world/maelstrom_fall2.png', f3: 'revealkit-art/world/maelstrom_fall3.png' };
      var keys = Object.keys(need), left = keys.length, self = this;
      keys.forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (--left === 0) self.bake(S); }; im.src = LAB + need[k]; ext[k] = im; });
    },
    bake: function (S) {
      var t0 = performance.now();
      bakeWorld(S);
      // the frozen MYTHICAL frame -> colour, half-drained, grey (5 tones, no white)
      drawMyth(b, T.FREEZE); var F0 = cv(AW, AH); F0.getContext('2d').drawImage(B, 0, 0); A.F0 = F0;
      var d = F0.getContext('2d').getImageData(0, 0, AW, AH), GREY = ['#0C0D12', '#2C2E37', '#555966', '#868A98', '#BCC0CC'].map(hex);
      var half = new ImageData(AW, AH), grey = new ImageData(AW, AH), hist = [], lo, hi;
      for (var i0 = 0; i0 < d.data.length; i0 += 16) hist.push(0.7 * Math.max(d.data[i0], d.data[i0 + 1], d.data[i0 + 2]) + 0.3 * (d.data[i0] + d.data[i0 + 1] + d.data[i0 + 2]) / 3);
      hist.sort(function (a, c) { return a - c; }); lo = hist[Math.floor(hist.length * 0.02)]; hi = hist[Math.floor(hist.length * 0.97)];
      for (var i = 0; i < d.data.length; i += 4) { var p = d.data, L = Math.max(0, Math.min(1, ((0.7 * Math.max(p[i], p[i + 1], p[i + 2]) + 0.3 * (p[i] + p[i + 1] + p[i + 2]) / 3) - lo) / (hi - lo))), k = Math.min(4, Math.floor(L * 5)), g = GREY[k];
        grey.data[i] = g[0]; grey.data[i + 1] = g[1]; grey.data[i + 2] = g[2]; grey.data[i + 3] = 255;
        half.data[i] = (p[i] + g[0] * 2) / 3; half.data[i + 1] = (p[i + 1] + g[1] * 2) / 3; half.data[i + 2] = (p[i + 2] + g[2] * 2) / 3; half.data[i + 3] = 255; }
      var light = new ImageData(AW, AH), GL = ['#2C2E37', '#555966', '#868A98', '#BCC0CC', '#D6DAE2'].map(hex);
      for (var i1 = 0; i1 < grey.data.length; i1 += 4) { var gk = GREY.findIndex(function (g) { return g[0] === grey.data[i1]; }); var g2 = GL[Math.max(0, gk)]; light.data[i1] = g2[0]; light.data[i1 + 1] = g2[1]; light.data[i1 + 2] = g2[2]; light.data[i1 + 3] = 255; }
      A.F2L = cv(AW, AH); A.F2L.getContext('2d').putImageData(light, 0, 0);
      var F1 = cv(AW, AH); F1.getContext('2d').putImageData(half, 0, 0); A.F1 = F1; var F2 = cv(AW, AH); F2.getContext('2d').putImageData(grey, 0, 0); A.F2 = F2;
      // ACT 1 glass: the frozen grey world, cracked out from the lock
      A.g1 = glassGeom(4242, G.x, G.y, 11, [9, 30, 64, 118, 200, 300, 470], 0.32);
      A.s1 = bakeShards(A.g1, grey.data, 'grey', 99);
      A.c1 = bakeCracks(A.g1, 5, 'grey');
      // ACT 2 glass: the black itself, cracked by the teal pixel
      A.g2 = glassGeom(777, G.x, G.y, 9, [5, 22, 54, 104, 180, 290, 470], 0.36);
      A.s2 = bakeShards(A.g2, null, 'black', 55);
      A.c2 = bakeCracks(A.g2, 5, 'teal');
      // the two-tone burst impact (navy / teal from the maelstrom still)
      A.imp = mapPalette(ext.mstill, ['#0B1026', '#0B1026', '#19D3C5', '#19D3C5', '#E8FFF9'], 0.7);
      // CALAMITY, assembled from shards
      var word = makeText('CALAMITY', 80, ['#E8FFF9', '#8AF2E6', '#19D3C5', '#12A8A2', '#0B6E78'], '#0B1026', 3, '#19D3C5');
      A.wordFlash = mapPalette(word, ['#E8FFF9', '#0B1026', '#0B1026', '#0B1026'], 1);
      A.word = word; A.wordX = Math.round(AW / 2 - word.width / 2); A.wordY = 0;
      var wg = { cells: [], cx: word.width / 2, cy: word.height / 2 }, R = rng(31), cols = 9, wv = [];
      for (var ci = 0; ci <= cols; ci++) { var xx = ci / cols * word.width, j1 = ci === 0 || ci === cols ? 0 : (R() - 0.5) * 18; wv.push([[xx + j1 + 6, -2], [xx + (R() - 0.5) * 10, word.height / 2 + (R() - 0.5) * 12], [xx + j1 - 6, word.height + 2]]); }
      for (ci = 0; ci < cols; ci++) for (var ri = 0; ri < 2; ri++) wg.cells.push({ poly: [wv[ci][ri], wv[ci + 1][ri], wv[ci + 1][ri + 1], wv[ci][ri + 1]], ring: ci });
      var wd = word.getContext('2d').getImageData(0, 0, word.width, word.height).data, ww = word.width, wh = word.height, own = new Int16Array(ww * wh).fill(-1);
      wg.cells.forEach(function (c, k) { for (var Y = 0; Y < wh; Y++) for (var X = 0; X < ww; X++) if (own[Y * ww + X] < 0 && inPoly(X + 0.5, Y + 0.5, c.poly)) own[Y * ww + X] = k; });
      A.ws = wg.cells.map(function (c, k) { var x0 = ww, y0 = wh, x1 = -1, y1 = -1, n = 0, sx = 0, sy = 0, X, Y;
        for (Y = 0; Y < wh; Y++) for (X = 0; X < ww; X++) if (own[Y * ww + X] === k && wd[(Y * ww + X) * 4 + 3]) { n++; sx += X; sy += Y; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
        if (!n) return null; var w = x1 - x0 + 1, h = y1 - y0 + 1, arr = new Uint8ClampedArray(w * h * 4);
        for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) { var gi = Y * ww + X; if (own[gi] !== k || !wd[gi * 4 + 3]) continue; var q = ((Y - y0) * w + X - x0) * 4;
          var edge = (X > 0 && own[gi - 1] !== k) || (Y > 0 && own[gi - ww] !== k) || (X < ww - 1 && own[gi + 1] !== k) || (Y < wh - 1 && own[gi + ww] !== k);
          arr[q] = edge ? 0xE8 : wd[gi * 4]; arr[q + 1] = edge ? 0xFF : wd[gi * 4 + 1]; arr[q + 2] = edge ? 0xF9 : wd[gi * 4 + 2]; arr[q + 3] = 255; }
        var rr = rng(500 + k), sg = rr() < 0.5 ? -1 : 1, rot = []; for (var s = 0; s <= 6; s++) rot.push(rotate(arr, w, h, sx / n - x0, sy / n - y0, s * 15 * sg));
        var ang = Math.atan2((sy / n) - wh / 2, (sx / n) - ww / 2) + (rr() - 0.5) * 0.9; if (Math.abs(Math.sin(ang)) < 0.3) ang += 0.6 * sg;
        return { x: sx / n, y: sy / n, rot: rot, ang: ang, dist: 240 + rr() * 160, r: rr(), order: k, delay: (Math.abs(c.ring - (cols - 1) / 2)) * 55 + rr() * 60 }; }).filter(Boolean);
      // the clean word for the hold, and its moving foam current (pattern above colour)
      A.ready = true; A.bakeMs = Math.round(performance.now() - t0); window.A02_BAKE_MS = A.bakeMs; window.PIECE = { dur: P.dur, draw: P.draw };
    },
    draw: function (ctx, t, S) {
      if (!A.ready) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S.W, S.H); return; }
      var x = b, cam = { x: 0, y: 0 };
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH);
      if (t < T.FREEZE) drawMyth(x, t);
      else if (t < T.DESAT1) x.drawImage(A.F0, 0, 0);                 // DEAD STOP: the frame holds in full colour (6 frames)
      else if (t < T.DESAT2) x.drawImage(A.F1, 0, 0);                 // the colour drains in two hard steps
      else if (t < T.CRACK_END) {
        x.drawImage(A.F2, 0, 0);
        glare(x, t);
        if (t >= T.CRACK0) { var st = Math.min(4, Math.floor((t - T.CRACK0) / ((T.CRACK_END - T.CRACK0) / 5))); x.drawImage(A.c1[st], 0, 0); }
        gem(x, t, 0, 0);
      }
      else if (t < T.BLACK) act1Fall(x, t);
      else if (t < T.PIXEL) { /* black: nothing at all, no counter, no UI (1.2 s) */ }
      else if (t < T.BURST) act2Black(x, t);
      else act3(x, t, cam);
      if (cam.x || cam.y) { ctx.fillStyle = t >= T.BURST ? '#0B1026' : '#000'; ctx.fillRect(0, 0, S.W, S.H); }
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(B, 0, 0, AW, AH, cam.x * 2, cam.y * 2, AW * 2, AH * 2); ctx.restore();
    }
  };
  window.STAGE.ready(function () { P.load(window.STAGE); });
  function glare(x, t) { // a pane of glass: one light band slides across the frozen grey picture before it cracks
    var k = seg(t, T.GEM + 20, T.CRACK0 + 40); if (k <= 0 || k >= 1) return; var x0 = Math.round(-200 + k * (AW + 260));
    for (var y = 0; y < AH; y++) { var sx = x0 + Math.round(y * 0.55), w = 22; if (sx + w < 0 || sx > AW) continue; var a = Math.max(0, sx), w2 = Math.min(AW, sx + w) - a; if (w2 > 0) x.drawImage(A.F2L, a, y, w2, 1, a, y, w2, 1);
      var sx2 = sx + 30, w3 = 5, a2 = Math.max(0, sx2), w4 = Math.min(AW, sx2 + w3) - a2; if (w4 > 0) x.drawImage(A.F2L, a2, y, w4, 1, a2, y, w4, 1); }
  }
  function gem(x, t, ox, oy) { // the ONE colour in the grey: the lock wakes teal, then glints
    if (t < T.GEM) return; var k = t - T.GEM, X = Math.round(G.x + ox), Y = Math.round(G.y + oy);
    x.fillStyle = '#19D3C5'; x.fillRect(X - 1, Y - 1, 3, 3); x.fillStyle = '#E8FFF9'; x.fillRect(X, Y, 1, 1);
    var arm = k < 300 ? Math.round(eo(seg(k, 0, 300)) * 7) : 3 + (Math.floor(k / 120) % 2) * 2;
    x.fillStyle = '#19D3C5'; x.fillRect(X - arm - 1, Y, arm, 1); x.fillRect(X + 2, Y, arm, 1); x.fillRect(X, Y - arm - 1, 1, arm); x.fillRect(X, Y + 2, 1, arm);
  }
  function act1Fall(x, t) {
    var shards = A.s1, maxRing = 0; shards.forEach(function (s) { if (s.ring > maxRing) maxRing = s.ring; });
    var dark = false;
    shards.forEach(function (s) {
      // outer rings let go first, the chest's own piece last; each piece first sags 1 px, waits, then drops
      var rel = T.FALL + (maxRing - s.ring) * 150 + s.r1 * 320 + (s.ring === 0 ? 300 : 0), dt = t - rel, ox = 0, oy = 0, rs = 0;
      if (t < T.FALL) { oy = 0; var dx = s.x - G.x, dy = s.y - G.y, L = Math.hypot(dx, dy) || 1; ox = Math.round(dx / L); oy = Math.round(dy / L); if (Math.floor(t / 33) % 2 && s.r2 < 0.5) oy += 1; }
      else if (dt < 0) { var dx2 = s.x - G.x, dy2 = s.y - G.y, L2 = Math.hypot(dx2, dy2) || 1; ox = Math.round(dx2 / L2); oy = Math.round(dy2 / L2) + (dt > -90 ? 1 : 0); }
      else { var dx3 = s.x - G.x, L3 = Math.hypot(dx3, s.y - G.y) || 1; ox = Math.round(dx3 / L3 + (dx3 / L3) * dt * (0.02 + s.r2 * 0.03)); oy = 1 + Math.round(0.00085 * dt * dt - dt * 0.02 * s.r3); rs = Math.min(7, Math.floor(dt * s.spin / 15)); }
      var R = s.rot[rs], px = Math.round(s.x + ox - R.ox), py = Math.round(s.y + oy - R.oy);
      if (py > AH) return; x.drawImage(R.c, px, py);
      if (s.ring === 0) gem(x, t, ox, oy);
    });
    if (t < T.FALL) x.drawImage(A.c1[4], 0, 0);
  }
  function act2Black(x, t) {
    var k = t - T.PIXEL;
    if (t < T.TEAL_CRACK) { // the quiet lamp: ONE teal pixel held 300 ms, then it breathes twice (plus -> star -> plus -> pixel -> star)
      var ph = k < 300 ? 0 : [1, 2, 1, 0, 2, 3][Math.min(5, Math.floor((k - 300) / 50))];
      x.fillStyle = '#0B5E66'; if (ph === 0) { x.fillRect(G.x - 1, G.y, 3, 1); x.fillRect(G.x, G.y - 1, 1, 3); }
      x.fillStyle = '#19D3C5'; x.fillRect(G.x, G.y, 1, 1);
      if (ph >= 1) { x.fillRect(G.x - 1, G.y, 3, 1); x.fillRect(G.x, G.y - 1, 1, 3); }
      if (ph >= 2) { x.fillRect(G.x - 3, G.y, 7, 1); x.fillRect(G.x, G.y - 3, 1, 7); x.fillStyle = '#E8FFF9'; x.fillRect(G.x, G.y, 1, 1); }
      if (ph >= 3) { x.fillStyle = '#19D3C5'; x.fillRect(G.x - 6, G.y, 13, 1); x.fillRect(G.x, G.y - 6, 1, 13); x.fillRect(G.x - 1, G.y - 1, 3, 3); x.fillStyle = '#E8FFF9'; x.fillRect(G.x, G.y, 1, 1); }
      return;
    }
    // the black is glass too: the pixel cracks it, in five steps, then the cracks throb
    var st = Math.min(4, Math.floor((t - T.TEAL_CRACK) / 130));
    var throb = t > T.BURST - 260 && Math.floor(t / 66) % 2;
    if (throb) x.drawImage(A.c2[4], 1, 0), x.drawImage(A.c2[4], -1, 0), x.drawImage(A.c2[4], 0, 1), x.drawImage(A.c2[4], 0, -1);
    x.drawImage(A.c2[st], 0, 0);
    x.fillStyle = '#E8FFF9'; x.fillRect(G.x - 1, G.y - 1, 3, 3);
    if (t > T.TEAL_CRACK + 650 && Math.floor(t / 66) % 2) { x.fillStyle = '#19D3C5'; x.fillRect(G.x - 3, G.y - 3, 7, 7); x.fillStyle = '#E8FFF9'; x.fillRect(G.x - 2, G.y - 2, 5, 5); }
  }
  function act3(x, t, cam) {
    var k = t - T.BURST;
    // the world behind the black: the maelstrom from above (and the fall, in two hard cuts under foam streaks)
    if (t < T.FALL1) drawMael(x, t, 1 + seg(t, T.BURST, T.FALL1) * 0.8);
    else if (t < T.FALL2) drawFall(x, t, 1); else if (t < T.FALL3) drawFall(x, t, 2); else drawFall(x, t, 3);
    if (k < 66) { x.drawImage(A.imp, 0, 0); } // 2 frames two-tone navy/teal: the burst impact (one brightness flip)
    // the black glass bursts OUTWARD: inner pieces first, pushed by the light
    if (k < 1000) A.s2.forEach(function (s) {
      if (s.ring === 0) return; var dt = k - (s.ring - 1) * 35; if (dt < 0) dt = 0;
      var dx = s.x - G.x, dy = s.y - G.y, L = Math.hypot(dx, dy) || 1, d = dt * (0.22 + s.r1 * 0.14) + dt * dt * 0.0012;
      var R = s.rot[Math.min(7, Math.floor(dt * s.spin / 12))], px = Math.round(s.x + dx / L * d - R.ox), py = Math.round(s.y + dy / L * d - R.oy);
      x.drawImage(R.c, px, py);
    });
    if (k < 300) { var sh = Math.round((1 - k / 300) * 4); cam.x = (Math.floor(k / 33) % 2 ? 1 : -1) * sh; cam.y = (Math.floor(k / 50) % 2 ? 1 : -1) * Math.round(sh / 2); }
    // foam streaks over each fall cut (the camera drops through spray)
    [T.FALL1, T.FALL2, T.FALL3].forEach(function (c0) { var d = t - (c0 - 140); if (d < 0 || d > 300) return; var R = rng(c0);
      for (var i = 0; i < 130; i++) { var a = R() * Math.PI * 2, r0 = 24 + R() * 170 + d * (0.7 + R() * 1.1), len = 22 + R() * 50, wd = i % 4 ? 1 : 2;
        x.fillStyle = i % 3 ? '#19D3C5' : '#E8FFF9'; line(function (X, Y) { x.fillRect(X, Y, wd, wd); }, 320 + Math.cos(a) * r0, 184 + Math.sin(a) * r0 * 0.6, 320 + Math.cos(a) * (r0 + len), 184 + Math.sin(a) * (r0 + len) * 0.6); } });
    // in the eye: the CALAMITY chest rises out of the black core
    if (t >= T.FALL3) { var rk = eo(seg(t, T.FALL3, T.FALL3 + 700)), cy = Math.round(214 + (1 - rk) * 40) + Math.round(Math.sin(t * 0.003) * 1), ch = S0.chest('r2d', 7);
      // a ring of foam turning around the chest
      for (var i2 = 0; i2 < 28; i2++) { var a2 = i2 / 28 * Math.PI * 2 + t * 0.0016, rx = Math.round(320 + Math.cos(a2) * 66), ry = Math.round(cy - 30 + Math.sin(a2) * 22); if (Math.sin(a2) < 0) { x.fillStyle = i2 % 2 ? '#19D3C5' : '#0E7C80'; x.fillRect(rx, ry, 2, 1); } }
      x.save(); x.beginPath(); x.rect(0, 0, AW, 216); x.clip(); x.drawImage(ch, 320 - 40, cy - 71); x.restore();
      for (var i3 = 0; i3 < 28; i3++) { var a3 = i3 / 28 * Math.PI * 2 + t * 0.0016, rx3 = Math.round(320 + Math.cos(a3) * 66), ry3 = Math.round(cy - 30 + Math.sin(a3) * 22); if (Math.sin(a3) >= 0) { x.fillStyle = i3 % 2 ? '#E8FFF9' : '#19D3C5'; x.fillRect(rx3, ry3, 2, 1); } }
    }
    // CALAMITY: the shards of the word fly in from everywhere and lock together
    if (t >= T.WORD0) word(x, t, cam);
  }
  function word(x, t, cam) {
    var span = T.WORD_LOCK - T.WORD0 - 120, wx = A.wordX, wy = A.wordY;
    if (t < T.WORD_LOCK) {
      A.ws.forEach(function (s) { var end = T.WORD_LOCK - 40 - s.r * 70, k = seg(t, T.WORD0 + s.delay, end), e = k * k, d = (1 - e) * s.dist;
        if (k <= 0) return; var R = s.rot[Math.min(6, Math.round((1 - e) * 6))], px = Math.round(wx + s.x + Math.cos(s.ang) * d - R.ox), py = Math.round(wy + s.y + Math.sin(s.ang) * d - R.oy);
        x.drawImage(R.c, px, py);
        if (k >= 1 && t < end + 110) { x.fillStyle = '#E8FFF9'; x.fillRect(Math.round(wx + s.x) - 1, Math.round(wy + s.y) - 6, 2, 2); x.fillRect(Math.round(wx + s.x) - 4, Math.round(wy + s.y), 2, 1); x.fillRect(Math.round(wx + s.x) + 3, Math.round(wy + s.y), 2, 1); }
      });
      return;
    }
    var k2 = t - T.WORD_LOCK;
    x.drawImage(A.word, wx, wy);
    if (k2 < 360) { var sh = Math.round((1 - k2 / 360) * 3); cam.y += (Math.floor(k2 / 33) % 2 ? 1 : -1) * sh; }
    // the sea runs through the letters: two wavy current lines drift sideways (the pattern above the colour; CALAMITY only)
    var tmp = A.tmpW || (A.tmpW = cv(A.word.width, A.word.height)), tx = tmp.getContext('2d'), H = tmp.height;
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, tmp.width, H); tx.drawImage(A.word, 0, 0); tx.globalCompositeOperation = 'source-atop';
    for (var X = 0; X < tmp.width; X++) { var y1 = Math.round(H * 0.42 + 2 * Math.sin(X * 0.13 - k2 * 0.006)), y2 = Math.round(H * 0.62 + 2 * Math.sin(X * 0.11 + 1.7 - k2 * 0.0045));
      tx.fillStyle = '#E8FFF9'; tx.fillRect(X, y1, 1, 1); tx.fillStyle = '#0B6E78'; tx.fillRect(X, y2, 1, 1); tx.fillStyle = '#8AF2E6'; tx.fillRect(X, y2 - 1, 1, 1); }
    x.drawImage(tmp, wx, wy);
    if (k2 < 66) { // the lock: 2 frames, the letters turn navy inside a foam outline (two-tone impact), with a hard kick down
      x.drawImage(A.wordFlash, wx, wy);
    }
  }
})();
