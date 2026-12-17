/* FX4: the small kit under reveal 4 (brief 135): easing, a seeded RNG, hard-pixel shapes (no anti-aliasing anywhere),
   baked ray bursts, baked text sprites (Jersey 25, alpha-thresholded, square ink outline), particles.
   Everything that reads pixels back does so ONCE at bake time; drawing per frame is fillRect / drawImage only. */
(function () {
  'use strict';
  var F = window.FX4 = {};
  var R = Math.round, PI2 = Math.PI * 2;
  F.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  F.lerp = function (a, b, u) { return a + (b - a) * u; };
  F.eo = function (u) { u = F.clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); };           // ease out
  F.eo5 = function (u) { u = F.clamp(u, 0, 1); return 1 - Math.pow(1 - u, 5); };
  F.ei = function (u) { u = F.clamp(u, 0, 1); return u * u * u; };                         // ease in
  F.eio = function (u) { u = F.clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  F.eb = function (u, c) { u = F.clamp(u, 0, 1); c = c === undefined ? 1.9 : c; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // back (overshoot)
  F.spring = function (u, n, d) { u = F.clamp(u, 0, 1); return 1 - Math.cos(u * Math.PI * (n || 3)) * Math.exp(-u * (d || 5)); };                      // damped settle to 1
  F.punch = function (u, n, d) { u = F.clamp(u, 0, 1); return Math.sin(u * Math.PI * (n || 3)) * Math.exp(-u * (d || 5)); };                           // a kick that dies to 0
  F.hash = function (a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  F.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  F.hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  F.mix = function (h1, h2, u) { var a = F.hex(h1), b = F.hex(h2), o = '#'; for (var i = 0; i < 3; i++) { var v = R(F.lerp(a[i], b[i], F.clamp(u, 0, 1))); o += (v < 16 ? '0' : '') + v.toString(16); } return o; };
  F.rgba = function (h, a) { var c = F.hex(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + F.clamp(a, 0, 1).toFixed(3) + ')'; };
  F.fmt = function (n) { n = Math.round(n); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* a LUCK value: two decimals under 10, one under 100, whole numbers with commas above (never rounded UP past the real value) */
  F.fmtL = function (v) { if (v < 9.995) return (Math.floor(v * 100 + 1e-6) / 100).toFixed(2); if (v < 99.95) return (Math.floor(v * 10 + 1e-6) / 10).toFixed(1); return F.fmt(Math.floor(v + 1e-6)); };
  F.fmtM = function (m) { return m >= 99.5 ? F.fmt(m) : m >= 9.95 ? m.toFixed(1) : m.toFixed(2).replace(/0$/, ''); };
  F.canvas = function (w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

  /* ------------------------------------------------ hard-pixel shapes (rows of rects) */
  F.disc = function (g, cx, cy, r, col) { if (r < 0.5) return; g.fillStyle = col; cx = R(cx); cy = R(cy); var r2 = r * r; for (var y = -Math.ceil(r); y <= Math.ceil(r); y++) { var w = Math.floor(Math.sqrt(Math.max(0, r2 - y * y))); if (r2 - y * y < 0) continue; g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } };
  F.ell = function (g, cx, cy, rx, ry, col) { if (rx < 0.5 || ry < 0.5) return; g.fillStyle = col; cx = R(cx); cy = R(cy); for (var y = -Math.ceil(ry); y <= Math.ceil(ry); y++) { var q = 1 - (y * y) / (ry * ry); if (q < 0) continue; var w = Math.floor(rx * Math.sqrt(q)); g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } };
  F.ring = function (g, cx, cy, r, th, col) { if (r < 1) return; g.fillStyle = col; cx = R(cx); cy = R(cy); var ri = Math.max(0, r - th), r2 = r * r, ri2 = ri * ri; for (var y = -Math.ceil(r); y <= Math.ceil(r); y++) { var y2 = y * y; if (y2 > r2) continue; var wo = Math.floor(Math.sqrt(r2 - y2)); if (y2 >= ri2) g.fillRect(cx - wo, cy + y, 2 * wo + 1, 1); else { var wi = Math.floor(Math.sqrt(ri2 - y2)); g.fillRect(cx - wo, cy + y, wo - wi, 1); g.fillRect(cx + wi + 1, cy + y, wo - wi, 1); } } };
  F.ellRing = function (g, cx, cy, rx, ry, th, col) { if (rx < 1 || ry < 1) return; g.fillStyle = col; cx = R(cx); cy = R(cy); var rxi = Math.max(0, rx - th), ryi = Math.max(0, ry - th * ry / rx); for (var y = -Math.ceil(ry); y <= Math.ceil(ry); y++) { var q = 1 - (y * y) / (ry * ry); if (q < 0) continue; var wo = Math.floor(rx * Math.sqrt(q)), qi = ryi > 0.5 ? 1 - (y * y) / (ryi * ryi) : -1; if (qi <= 0) g.fillRect(cx - wo, cy + y, 2 * wo + 1, 1); else { var wi = Math.floor(rxi * Math.sqrt(qi)); g.fillRect(cx - wo, cy + y, wo - wi, 1); g.fillRect(cx + wi + 1, cy + y, wo - wi, 1); } } };
  F.poly = function (g, pts, col) { g.fillStyle = col; var y0 = 1e9, y1 = -1e9, i, j; for (i = 0; i < pts.length; i++) { if (pts[i][1] < y0) y0 = pts[i][1]; if (pts[i][1] > y1) y1 = pts[i][1]; }
    y0 = Math.max(-50, Math.floor(y0)); y1 = Math.min(800, Math.ceil(y1));
    for (var y = y0; y <= y1; y++) { var xs = [], yy = y + 0.5; for (i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } };
  F.line = function (g, x0, y0, x1, y1, w, col) { g.fillStyle = col; var dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), h = Math.floor(w / 2); for (var i = 0; i <= n; i++) g.fillRect(R(x0 + dx * i / n) - h, R(y0 + dy * i / n) - h, w, w); };
  /* a tapering tube through points (tentacles, water): discs stamped along a polyline */
  F.tube = function (g, pts, r0, r1, col) { var n = pts.length; for (var i = 0; i < n - 1; i++) { var a = pts[i], b = pts[i + 1], L = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), st = Math.max(1, ((r0 + r1) / 2) * 0.6); for (var s = 0; s <= L; s += st) { var u = (i + s / L) / (n - 1); F.disc(g, a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, r0 + (r1 - r0) * u, col); } } };
  F.spline = function (pts, n) { var out = []; for (var i = 0; i < pts.length - 1; i++) { var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (var s = 0; s < n; s++) { var t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } out.push(pts[pts.length - 1]); return out; };
  /* a pixel "+" sparkle */
  F.spark = function (g, x, y, s, col, core) { x = R(x); y = R(y); g.fillStyle = col; g.fillRect(x - s, y, 2 * s + 1, 1); g.fillRect(x, y - s, 1, 2 * s + 1); if (s > 1) { g.fillStyle = core || '#FFFFFF'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } else { g.fillStyle = core || '#FFFFFF'; g.fillRect(x, y, 1, 1); } };
  /* a jagged bolt from (x0,y0) to (x1,y1): returns the points; draw with F.bolt */
  F.boltPts = function (x0, y0, x1, y1, seed, jag) { var n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14)), pts = [[x0, y0]]; for (var i = 1; i < n; i++) { var u = i / n; pts.push([F.lerp(x0, x1, u) + (F.hash(seed, i) - 0.5) * 2 * (jag || 12), F.lerp(y0, y1, u) + (F.hash(seed + 7, i) - 0.5) * 6]); } pts.push([x1, y1]); return pts; };
  F.bolt = function (g, pts, w, col, core) { for (var i = 0; i < pts.length - 1; i++) F.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, col); if (core) for (i = 0; i < pts.length - 1; i++) F.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], Math.max(1, w - 2), core); };

  /* ------------------------------------------------ baked ray bursts: 1-bit masks, N rotation frames over one period */
  var RAYS = {};
  F.rays = function (key, n, duty, r0, W, H, frames, taper) { if (RAYS[key]) return RAYS[key]; var out = [], per = PI2 / n;
    for (var f = 0; f < frames; f++) { var c = F.canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, rot = per * f / frames, cx = W / 2, cy = H / 2;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.sqrt(dx * dx + dy * dy); if (rr < r0) continue; var a = Math.atan2(dy, dx) + rot + 40, ph = (a % per) / per, k = Math.floor(a / per) % 2, dd = duty * (taper ? (k ? 1 : 0.55) : 1); if (Math.abs(ph - 0.5) < dd / 2) { var o = (y * W + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = 255; } }
      g.putImageData(im, 0, 0); out.push(c); }
    return (RAYS[key] = { frames: out, W: W, H: H, n: frames }); };
  var TINT = null;
  /* draw a white mask sprite tinted: uses one shared scratch canvas (no read-back) */
  F.tinted = function (g, mask, col, x, y, alpha, w, h) { if (!TINT || TINT.width < mask.width || TINT.height < mask.height) TINT = F.canvas(Math.max(mask.width, TINT ? TINT.width : 0), Math.max(mask.height, TINT ? TINT.height : 0)); var t = TINT.getContext('2d'); t.globalCompositeOperation = 'copy'; t.drawImage(mask, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, mask.width, mask.height);
    var ga = g.globalAlpha; g.globalAlpha = ga * (alpha === undefined ? 1 : alpha); g.drawImage(TINT, 0, 0, mask.width, mask.height, R(x), R(y), w || mask.width, h || mask.height); g.globalAlpha = ga; };

  /* ------------------------------------------------ baked text (Jersey 25): hard pixels, square ink outline, optional rim + shadow, banded fill
     o = { size, fill ('#hex' or [top, bottom] two flat bands), ink, inkW, rim, rimW, shadow (px down, ink colour), font } -> { c, w, h, pad } */
  var TXT = {}, TXTN = 0, MEAS = null;
  F.text = function (str, o) { var key = str + '|' + o.size + '|' + (Array.isArray(o.fill) ? o.fill.join(',') : o.fill) + '|' + (o.ink || '') + '|' + (o.inkW || 0) + '|' + (o.rim || '') + '|' + (o.rimW || 0) + '|' + (o.shadow || 0);
    if (TXT[key]) return TXT[key]; if (TXTN > 1400) { TXT = {}; TXTN = 0; } TXTN++;
    var size = o.size, iw = o.inkW === undefined ? Math.max(2, R(size / 12)) : o.inkW, rw = o.rim ? (o.rimW || 2) : 0, sh = o.shadow || 0, pad = iw + rw + 2;
    var m = MEAS || (MEAS = F.canvas(8, 8).getContext('2d')); m.font = size + 'px "Jersey 25", monospace'; var tw = Math.ceil(m.measureText(str).width), W = tw + pad * 2, H = Math.ceil(size * 1.05) + pad * 2 + sh;
    var c = F.canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.font = m.font; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(str, pad, pad + R(size * 0.82));
    var im = g.getImageData(0, 0, W, H), d = im.data, n = W * H, A = new Uint8Array(n), i, x, y;
    for (i = 0; i < n; i++) A[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    function dil(src, r) { if (r <= 0) return src; var t = new Uint8Array(n), o2 = new Uint8Array(n), k; for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var v = 0; for (k = -r; k <= r && !v; k++) { var xx = x + k; if (xx >= 0 && xx < W && src[y * W + xx]) v = 1; } t[y * W + x] = v; }
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var v2 = 0; for (k = -r; k <= r && !v2; k++) { var yy = y + k; if (yy >= 0 && yy < H && t[yy * W + x]) v2 = 1; } o2[y * W + x] = v2; } return o2; }
    var INK = dil(A, iw), RIM = rw ? dil(INK, rw) : null, fills = Array.isArray(o.fill) ? o.fill.map(F.hex) : [F.hex(o.fill)], ink = F.hex(o.ink || '#140C1C'), rim = o.rim ? F.hex(o.rim) : null;
    var top = pad + R(size * 0.82) - R(size * 0.62), bot = pad + R(size * 0.82), split = top + (bot - top) * 0.52;
    function put(idx, col) { d[idx * 4] = col[0]; d[idx * 4 + 1] = col[1]; d[idx * 4 + 2] = col[2]; d[idx * 4 + 3] = 255; }
    for (i = 0; i < n; i++) d[i * 4 + 3] = 0;
    if (sh) for (y = H - 1; y >= sh; y--) for (x = 0; x < W; x++) if ((RIM || INK)[(y - sh) * W + x]) put(y * W + x, ink);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (A[i]) put(i, fills.length > 1 ? (y < split ? fills[0] : fills[1]) : fills[0]); else if (INK[i]) put(i, ink); else if (RIM && RIM[i]) put(i, rim); }
    if (fills.length > 2) for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (A[i] && (y === 0 || !A[i - W])) put(i, fills[2]); }      // a glint row on the top edge of every stroke
    g.putImageData(im, 0, 0); return (TXT[key] = { c: c, w: W, h: H, pad: pad, tw: tw }); };
  /* draw a text sprite centred at (x, y) (ax, ay = anchor 0..1), scaled s (nearest) */
  F.drawText = function (g, T, x, y, s, ax, ay, alpha) { s = s === undefined ? 1 : s; ax = ax === undefined ? 0.5 : ax; ay = ay === undefined ? 0.5 : ay; if (ax === 0.5 && s > 1) s = Math.min(s, Math.max(1, (2 * Math.min(x, g.canvas.width - x) - 16) / T.w)); var w = R(T.w * s), h = R(T.h * s); if (w < 1 || h < 1) return; var ga = g.globalAlpha; if (alpha !== undefined) g.globalAlpha = ga * alpha; g.imageSmoothingEnabled = false; g.drawImage(T.c, R(x - w * ax), R(y - h * ay), w, h); g.globalAlpha = ga; };

  /* ------------------------------------------------ particles (world space, art px). Kinds: 'sq' square spark, 'coin', 'mote' (homes on a target), 'drop', 'plus' */
  function Parts() { this.a = []; }
  Parts.prototype.add = function (p) { if (this.a.length < 900) { p.age = 0; this.a.push(p); } };
  Parts.prototype.step = function (dt) { var a = this.a, s = dt / 1000; for (var i = a.length - 1; i >= 0; i--) { var p = a[i]; p.age += dt; if (p.age >= p.life) { a[i] = a[a.length - 1]; a.pop(); continue; }
      if (p.k === 'mote') { var u = p.age / p.life, e = u * u * (p.fast ? u : 1); p.x = p.x0 + (p.tx - p.x0) * e + Math.sin(u * 9 + p.ph) * p.wob * (1 - u); p.y = p.y0 + (p.ty - p.y0) * e + Math.cos(u * 7 + p.ph) * p.wob * (1 - u); continue; }
      p.vy += (p.g || 0) * s; if (p.drag) { p.vx *= Math.pow(p.drag, s * 60); p.vy *= Math.pow(p.drag, s * 60); } p.x += p.vx * s; p.y += p.vy * s; if (p.floor !== undefined && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.42; p.vx *= 0.7; if (Math.abs(p.vy) < 14) { p.vy = 0; p.g = 0; p.vx = 0; } } } };
  Parts.prototype.draw = function (g, layer) { var a = this.a; for (var i = 0; i < a.length; i++) { var p = a[i]; if ((p.layer || 0) !== layer) continue; var u = p.age / p.life, x = R(p.x), y = R(p.y);
      if (p.k === 'coin') { var ph = Math.floor((p.age / 70 + p.ph) % 4), w = ph === 0 ? 4 : ph === 2 ? 1 : 3; g.fillStyle = '#5A2A06'; g.fillRect(x - (w >> 1) - 1, y - 2, w + 2, 6); g.fillStyle = ph === 2 ? '#FFF6B0' : '#F2A81D'; g.fillRect(x - (w >> 1), y - 1, w, 4); if (w > 1) { g.fillStyle = '#FFD23C'; g.fillRect(x - (w >> 1), y - 1, w - 1, 1); g.fillStyle = '#FFF6B0'; g.fillRect(x - (w >> 1), y - 1, 1, 1); } continue; }
      if (p.k === 'plus') { var s = u > 0.6 ? 1 : (p.s || 2); F.spark(g, x, y, s, p.col, p.core); continue; }
      if (p.k === 'drop') { g.fillStyle = p.col; g.fillRect(x, y, 1, 2 + (Math.abs(p.vy) > 60 ? 1 : 0)); continue; }
      var sz = p.s || 2; if (p.shrink !== 0 && u > 0.55) sz = Math.max(1, sz - 1); if (p.shrink !== 0 && u > 0.82) sz = 1; g.fillStyle = (p.col2 && u > 0.5) ? p.col2 : p.col; g.fillRect(x - (sz >> 1), y - (sz >> 1), sz, sz); } };
  F.Parts = Parts;
})();
