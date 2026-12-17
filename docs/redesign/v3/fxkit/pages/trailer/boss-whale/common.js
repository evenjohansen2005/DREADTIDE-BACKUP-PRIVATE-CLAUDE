/* DREADTIDE trailer shots: shared pixel helpers (art drawn at low res, shown at an integer scale, nearest neighbour).
   Each page calls SHOT.setup(artW, artH, scale, render, boot). ?t=<ms> freezes one frame; window.SHOT.frame(t) is used by film.js. */
(function () {
  'use strict';
  var R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(x, y, s) { var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s || 0) | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function rng(s) { var a = (s * 2654435761) >>> 0 || 1; return function () { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; }
  /* value noise periodic in x with period px (lattice units) */
  function pn(x, y, px, s) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px;
    var a = hash(x0, yi, s), b = hash(x1, yi, s), c = hash(x0, yi + 1, s), d = hash(x1, yi + 1, s), u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function pfbm(x, y, px, s) { return (pn(x, y, px, s) * 0.55 + pn(x * 2, y * 2, px * 2, s + 7) * 0.3 + pn(x * 4, y * 4, px * 4, s + 13) * 0.15); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(a, b, u) { var A = hex(a), B = hex(b); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { var v = R(A[i] + (B[i] - A[i]) * u).toString(16); return v.length < 2 ? '0' + v : v; }).join(''); }
  function disc(g, x, y, r, col) { g.fillStyle = col; x = R(x); y = R(y); r = Math.max(0.5, r); var ri = Math.ceil(r); for (var dy = -ri; dy <= ri; dy++) { var w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) + 0.25); if (r * r - dy * dy < 0) continue; g.fillRect(x - w, y + dy, w * 2 + 1, 1); } }
  function ell(g, x, y, rx, ry, col) { g.fillStyle = col; x = R(x); y = R(y); var ri = Math.ceil(ry); for (var dy = -ri; dy <= ri; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q < 0) continue; var w = Math.floor(rx * Math.sqrt(q) + 0.25); g.fillRect(x - w, y + dy, w * 2 + 1, 1); } }
  /* soft-looking glow made of hard banded discs (pixel style) */
  function glow(g, x, y, r, col, a, n) { n = n || 6; g.save(); for (var k = 0; k < n; k++) { var q = 1 - k / n; g.globalAlpha = clamp(a * (0.35 + 0.65 * k / n) / n * 2.2, 0, 1); disc(g, x, y, r * q, col); } g.restore(); }
  function eglow(g, x, y, rx, ry, col, a, n) { n = n || 6; g.save(); for (var k = 0; k < n; k++) { var q = 1 - k / n; g.globalAlpha = clamp(a * (0.35 + 0.65 * k / n) / n * 2.2, 0, 1); ell(g, x, y, rx * q, ry * q, col); } g.restore(); }
  /* a tube silhouette along points, radius from r0 to r1 */
  function tube(g, pts, r0, r1, col) { for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 1.5)); for (var k = 0; k < n; k++) { var u = (i + k / n) / (pts.length - 1); disc(g, lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), lerp(r0, r1, u), col); } } }
  function bolt(g, x, y0, y1, seed, col, w) { var r = rng(seed), pts = [[x, y0]], y = y0, xx = x; while (y < y1) { y += 6 + r() * 10; xx += (r() - 0.5) * 18; pts.push([xx, Math.min(y, y1)]); }
    g.fillStyle = col; for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], n = Math.ceil(Math.abs(b[1] - a[1])); for (var k = 0; k <= n; k++) g.fillRect(R(lerp(a[0], b[0], k / n)), R(lerp(a[1], b[1], k / n)), w || 1, 1);
      if (r() < 0.35) { var bx = a[0], by = a[1], dir = r() < 0.5 ? -1 : 1; for (var j = 0; j < 10 + r() * 14; j++) { bx += dir * (0.5 + r()); by += 1; g.fillRect(R(bx), R(by), 1, 1); } } } }
  /* a small pirate ship, side view, as a silhouette with lit windows and a lantern; rim = 'L' or 'R' teal rim on that side */
  function ship(rim, rimCol) {
    var W = 64, H = 60, c = mk(W, H), g = c.getContext('2d'), base = '#04050B', ox = 8, wl = 50;
    function px(x, y, w, h, col) { g.fillStyle = col || base; g.fillRect(x, y, w, h); }
    // hull: raised stern at left, bow at right with a bowsprit
    for (var x = 0; x < 46; x++) { var top = x < 10 ? 36 : x < 14 ? 38 : x > 40 ? 39 - (x - 40) : 40, bot = wl + 2 - (x < 4 ? 4 - x : 0) - (x > 38 ? Math.floor((x - 38) * 0.8) : 0); px(ox + x, top, 1, bot - top); }
    for (x = 0; x < 16; x++) px(ox + 46 + x, 38 - Math.floor(x / 3), 1, 1);   // bowsprit
    px(ox + 2, 33, 9, 3); px(ox + 1, 32, 1, 1); px(ox + 11, 33, 1, 1);   // stern castle rail
    // masts
    px(ox + 16, 6, 1, 34); px(ox + 29, 2, 1, 38); px(ox + 40, 12, 1, 27);
    // sails (tattered)
    function sail(cx, y0, w, h) { for (var y = 0; y < h; y++) { var bulge = Math.round(Math.sin((y / h) * Math.PI) * 2), ww = w + bulge; for (var xx = -ww; xx <= ww; xx++) { if (y > h - 3 && hash(xx + cx, y, 5) < 0.35) continue; px(ox + cx + xx + bulge, y0 + y, 1, 1, '#0B0E1C'); } } }
    sail(16, 9, 6, 13); sail(29, 5, 7, 16); sail(29, 23, 8, 9); sail(40, 15, 5, 11);
    px(ox + 9, 20, 15, 1); px(ox + 21, 3, 16, 1); px(ox + 34, 13, 12, 1);   // yards
    // flag
    px(ox + 29, 0, 6, 3, '#0B0E1C'); px(ox + 31, 1, 1, 1, '#E8FFF9');
    // rigging lines
    g.fillStyle = base; for (var k = 0; k < 14; k++) { g.fillRect(ox + 16 + k, 6 + Math.floor(k * 2.4), 1, 1); g.fillRect(ox + 29 + k * 1.2 | 0, 2 + Math.floor(k * 2.6), 1, 1); }
    // windows and lantern
    [[3, 40], [6, 40], [9, 40]].forEach(function (w) { px(ox + w[0], w[1], 2, 2, '#FFD23C'); });
    px(ox + 0, 30, 2, 3, '#FFB03C'); px(ox + 0, 29, 2, 1, '#FFF4C0');
    for (x = 14; x < 38; x += 4) px(ox + x, 43, 2, 1, '#2A1E10');   // gunports
    if (rim) { var d = g.getImageData(0, 0, W, H).data, out = g.createImageData(W, H), o = out.data, rc = hex(rimCol || '#19D3C5'), dx = rim === 'L' ? -1 : 1;
      for (var y = 0; y < H; y++) for (x = 0; x < W; x++) { var i = (y * W + x) * 4; if (d[i + 3] === 0 || d[i] > 60) continue; var nx = x + dx, ny = y - 1, side = nx < 0 || nx >= W || d[(y * W + nx) * 4 + 3] === 0, up = ny < 0 || d[(ny * W + x) * 4 + 3] === 0; if (side || (up && hash(x, y, 3) < 0.5)) { o[i] = rc[0]; o[i + 1] = rc[1]; o[i + 2] = rc[2]; o[i + 3] = side ? 255 : 160; } }
      var c2 = mk(W, H), g2 = c2.getContext('2d'); g2.putImageData(out, 0, 0); g.drawImage(c2, 0, 0); }
    c.wl = wl; c.ox = ox; return c;
  }
  function sil(cv, col) { var c = mk(cv.width, cv.height), g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  var SHOT = { R: R, clamp: clamp, lerp: lerp, eo: eo, ei: ei, eio: eio, seg: seg, hash: hash, rng: rng, pn: pn, pfbm: pfbm, mk: mk, hex: hex, mix: mix, disc: disc, ell: ell, glow: glow, eglow: eglow, tube: tube, bolt: bolt, ship: ship, sil: sil };
  SHOT.setup = function (W, H, S, render, boot) {
    var D = document.getElementById('view'); D.width = W * S; D.height = H * S; var dg = D.getContext('2d'); dg.imageSmoothingEnabled = false;
    var A = mk(W, H), ag = A.getContext('2d');
    var q = new URLSearchParams(location.search), tq = q.get('t'), film = q.get('film');
    function frame(t) { ag.setTransform(1, 0, 0, 1, 0, 0); ag.globalAlpha = 1; ag.globalCompositeOperation = 'source-over'; ag.imageSmoothingEnabled = false; render(ag, t, W, H); dg.imageSmoothingEnabled = false; dg.drawImage(A, 0, 0, W * S, H * S); }
    SHOT.frame = frame; SHOT.art = A; SHOT.W = W; SHOT.H = H; SHOT.S = S;
    SHOT.png = function (t) { frame(t); return A.toDataURL('image/png'); };
    setTimeout(function () { boot && boot(); SHOT.ready = true; if (tq !== null) frame(+tq); else if (!film) { var t0 = performance.now(); (function loop() { frame((performance.now() - t0) % (SHOT.dur || 20000)); requestAnimationFrame(loop); })(); } }, 0);
  };
  window.SHOT = SHOT;
})();
