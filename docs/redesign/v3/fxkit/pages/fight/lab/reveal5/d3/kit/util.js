/* REVEALKIT util (d3, THE HAND). Shared maths, colours and hard-pixel primitives for every module.
   Everything here is pure: no state, no time. window.RK = the kit namespace; modules add themselves to it (RK.CAM, RK.FX, ...). */
(function () {
  'use strict';
  var RK = window.RK = window.RK || {};
  var R = Math.round, PI2 = Math.PI * 2;
  var U = RK.U = {};
  U.R = R; U.PI2 = PI2;
  U.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  U.lerp = function (a, b, u) { return a + (b - a) * u; };
  U.eo = function (u) { u = U.clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); };
  U.ei = function (u) { u = U.clamp(u, 0, 1); return u * u * u; };
  U.eio = function (u) { u = U.clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  U.sm = function (u) { u = U.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  U.back = function (u, k) { u = U.clamp(u, 0, 1); k = k || 1.7; var c3 = k + 1; return 1 + c3 * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); };
  /* a bounce landing: 0 -> 1 with a damped overshoot */
  U.bounce = function (u) { u = U.clamp(u, 0, 1); return 1 - Math.cos(u * Math.PI * 2.5) * Math.exp(-u * 5) * (1 - u); };
  U.hash = function (a, b) { var h = ((a | 0) * 374761393 + (b | 0) * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  U.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  U.rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + U.clamp(a, 0, 1).toFixed(3) + ')'; };
  U.mix = function (h1, h2, u) { var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), o = '#'; [16, 8, 0].forEach(function (s) { var v = R(U.lerp((a >> s) & 255, (b >> s) & 255, U.clamp(u, 0, 1))); o += (v < 16 ? '0' : '') + v.toString(16); }); return o; };
  U.fmt = function (n) { return String(R(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* hard steps: quantise u to n levels (the pixel way to "fade") */
  U.step = function (u, n) { return Math.floor(U.clamp(u, 0, 0.9999) * n) / (n - 1 || 1); };

  /* the rarity ladder (ART-DIRECTION rule 3; CALAMITY = the sea: navy/teal/foam, never used below it) */
  RK.TIERS = [
    { n: 'COMMON', c: '#C8D0DC', d: '#3A4660', l: '#FFFFFF' },
    { n: 'UNCOMMON', c: '#5CE06A', d: '#1E6A34', l: '#D8FFB8' },
    { n: 'RARE', c: '#4AA0FF', d: '#1E3E7A', l: '#CDE8FF' },
    { n: 'EPIC', c: '#B060FF', d: '#3A1670', l: '#EAD0FF' },
    { n: 'LEGENDARY', c: '#FFD23C', d: '#8A4A08', l: '#FFF6C8' },
    { n: 'MYTHICAL', c: '#FF2E63', d: '#6A0A26', l: '#FFC0CC' },
    { n: 'CALAMITY', c: '#19D3C5', d: '#0B1026', l: '#E8FFF9' }];
  RK.NAVY = '#0B1026'; RK.TEAL = '#19D3C5'; RK.FOAM = '#E8FFF9'; RK.INK = '#140C1C'; RK.CREAM = '#F4ECD8';

  /* ---- hard-pixel primitives. "q" = the pixel size of the layer (2 on the 640x360 world = 1 art px; 1 for world-pixel detail; 4 on the screen) */
  var P = RK.P = {};
  P.rect = function (g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); };
  P.px = function (g, x, y, q, c) { g.fillStyle = c; g.fillRect(Math.floor(x / q) * q, Math.floor(y / q) * q, q, q); };
  /* a filled disc snapped to a q grid */
  P.disc = function (g, cx, cy, r, c, q, sy) {
    q = q || 1; sy = sy || 1; if (r <= 0) return; g.fillStyle = c;
    var ry = r * sy;
    for (var y = -Math.ceil(ry / q) * q; y <= ry; y += q) {
      var t = y / ry, w = r * Math.sqrt(Math.max(0, 1 - t * t)); if (w <= 0) continue;
      var x0 = Math.floor((cx - w) / q) * q, x1 = Math.ceil((cx + w) / q) * q;
      g.fillRect(x0, Math.floor((cy + y) / q) * q, x1 - x0, q);
    }
  };
  /* a ring of square dots on an ellipse */
  P.ring = function (g, cx, cy, r, th, sy, c, q) {
    if (r <= 1) return; q = q || 1; g.fillStyle = c; var n = Math.max(24, R(r * 2.2 / Math.max(1, th * 0.5)));
    for (var i = 0; i < n; i++) { var a = i / n * PI2; g.fillRect(Math.floor((cx + Math.cos(a) * r - th / 2) / q) * q, Math.floor((cy + Math.sin(a) * r * (sy || 1) - th / 2) / q) * q, th, th); }
  };
  /* a thick pixel line */
  P.line = function (g, x0, y0, x1, y1, w, c) {
    g.fillStyle = c; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / Math.max(1, w * 0.5)));
    for (var i = 0; i <= n; i++) g.fillRect(R(U.lerp(x0, x1, i / n) - w / 2), R(U.lerp(y0, y1, i / n) - w / 2), w, w);
  };
  P.path = function (g, pts, w, c) { for (var i = 1; i < pts.length; i++) P.line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c); };
  /* wedges (rays) from a centre: n wedges of half-width hw (radians) */
  P.rays = function (g, x, y, n, len, hw, cols, a, rot, r0, jit) {
    for (var i = 0; i < n; i++) {
      var an = rot + i * PI2 / n, h = hw * (jit ? 0.7 + 0.6 * U.hash(i, 3) : 1), l = len * (jit ? 0.75 + 0.5 * U.hash(i, 9) : 1), q = r0 || 0;
      g.fillStyle = U.rgba(cols[i % cols.length], a);
      g.beginPath(); g.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q); g.lineTo(x + Math.cos(an - h) * l, y + Math.sin(an - h) * l); g.lineTo(x + Math.cos(an + h) * l, y + Math.sin(an + h) * l); g.closePath(); g.fill();
    }
  };
  /* a tinted silhouette copy of an image (cached by image + colour) */
  var SIL = new Map();
  P.sil = function (img, col) {
    if (!img || !img.width) return null;
    var m = SIL.get(img); if (!m) { m = {}; SIL.set(img, m); }
    if (m[col]) return m[col];
    var c = document.createElement('canvas'); c.width = img.width; c.height = img.height; var g = c.getContext('2d');
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    return (m[col] = c);
  };
  /* an outline ring around an image's silhouette (o px, square), cached */
  var OUT = new Map();
  P.outline = function (img, col, o) {
    var key = col + o; var m = OUT.get(img); if (!m) { m = {}; OUT.set(img, m); }
    if (m[key]) return m[key];
    var s = P.sil(img, col), c = document.createElement('canvas'); c.width = img.width + o * 2; c.height = img.height + o * 2; var g = c.getContext('2d');
    for (var dy = -o; dy <= o; dy++) for (var dx = -o; dx <= o; dx++) if (Math.abs(dx) + Math.abs(dy) <= o + (o > 1 ? 1 : 0)) g.drawImage(s, o + dx, o + dy);
    return (m[key] = c);
  };
  P.canvas = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; };
})();
