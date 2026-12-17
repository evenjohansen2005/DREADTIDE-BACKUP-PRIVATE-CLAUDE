/* LAB ONLY: a tiny pixel rasteriser and the six monster-mouth cats for the variant sheet. The winner is rebuilt inside ../../inventory.js. */
(function () {
  'use strict';
  var COL = { K: '#0A1226', O: '#E8862A', D: '#B85F18', L: '#FFB05A', W: '#FFF3E0', G: '#7CF29A', g: '#2FA85A', P: '#FF8FA0', R: '#F0405A', r: '#A8182E', M: '#5A0A1C', m: '#1E0410', T: '#FFFFFF', t: '#B9C6E0', Y: '#FFE27A', E: '#FF3A4A', B: '#6FD8FF' };
  var KEYS = Object.keys(COL), IDX = {}, RGB = [[0, 0, 0]]; KEYS.forEach(function (k, i) { IDX[k] = i + 1; var h = COL[k]; RGB.push([parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]); });
  function B(w, h) { return { w: w, h: h, d: new Uint8Array(w * h) }; }
  function px(b, x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = IDX[c] || 0; }
  function rect(b, x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) px(b, x + i, y + j, c); }
  function ell(b, cx, cy, rx, ry, c, ang) { var R = Math.max(rx, ry) + 1, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0); for (var y = Math.floor(cy - R); y <= cy + R; y++) for (var x = Math.floor(cx - R); x <= cx + R; x++) { var dx = x + .5 - cx, dy = y + .5 - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; if (u * u / (rx * rx) + v * v / (ry * ry) <= 1) px(b, x, y, c); } }
  function poly(b, p, c) { var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < p.length; i++) { y0 = Math.min(y0, p[i][1]); y1 = Math.max(y1, p[i][1]); } for (var y = Math.floor(y0); y <= y1; y++) { var Y = y + .5, xs = []; for (i = 0; i < p.length; i++) { var a = p[i], q = p[(i + 1) % p.length]; if ((a[1] <= Y && q[1] > Y) || (q[1] <= Y && a[1] > Y)) xs.push(a[0] + (Y - a[1]) / (q[1] - a[1]) * (q[0] - a[0])); } xs.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) px(b, x, y, c); } }
  function line(b, x0, y0, x1, y1, c, th) { th = th || 1; var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1, o = (th - 1) / 2; for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (th === 1) px(b, x, y, c); else ell(b, x + .5, y + .5, th / 2, th / 2, c); } }
  function curve(b, p, c, th) { for (var i = 0; i + 1 < p.length; i++) line(b, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, th); }
  function outline(b, c) { var s = b.d.slice(), w = b.w, h = b.h, k = IDX[c]; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (!s[y * w + x] && ((x > 0 && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y > 0 && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x]))) b.d[y * w + x] = k; }
  function blit(d, s) { for (var i = 0; i < s.d.length; i++) if (s.d[i]) d.d[i] = s.d[i]; }
  function part(b, fn, noOutline) { var L = B(b.w, b.h); fn(L); if (!noOutline) outline(L, 'K'); blit(b, L); }
  function tooth(b, x, y, dx, dy, len, wid, c) { var n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, px_ = -uy, py = ux; poly(b, [[x - px_ * wid / 2, y - py * wid / 2], [x + px_ * wid / 2, y + py * wid / 2], [x + ux * len, y + uy * len]], c || 'T'); }
  function teethLine(b, x0, y0, x1, y1, n, len, side, c) { var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * side, ny = dx / L * side, w = L / n; for (var i = 0; i < n; i++) { var t = (i + .5) / n; tooth(b, x0 + dx * t, y0 + dy * t, nx, ny, len * (i % 2 ? .75 : 1), w + 1, c); } }
  function teethArc(b, cx, cy, rx, ry, a0, a1, n, len, c) { for (var i = 0; i < n; i++) { var a = a0 + (a1 - a0) * (i + .5) / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, w = Math.abs(a1 - a0) / n * (rx + ry) / 2; tooth(b, x, y, cx - x, (cy - y), len * (i % 2 ? .7 : 1), w + 1, c); } }
  function toCanvas(b, k) { var c = document.createElement('canvas'), x, im, i; c.width = b.w; c.height = b.h; x = c.getContext('2d'); im = x.createImageData(b.w, b.h); for (i = 0; i < b.d.length; i++) if (b.d[i]) { var q = RGB[b.d[i]]; im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); c.style.cssText = 'image-rendering:pixelated;width:' + b.w * (k || 4) + 'px;height:' + b.h * (k || 4) + 'px;display:block'; return c; }

  // ---- the cat's body (shared): tail, haunch, body, belly, paws. bx = the middle of the seat, gy = the ground
  function body(b, bx, gy, o) {
    o = o || {}; var wag = o.wag || 0, fat = o.fat || 0;
    part(b, function (L) { curve(L, [[bx - 14, gy - 5], [bx - 27, gy - 5], [bx - 34, gy - 13], [bx - 33 + wag, gy - 25], [bx - 27 + wag * 1.6, gy - 32]], 'O', 6); curve(L, [[bx - 32 + wag, gy - 27], [bx - 27 + wag * 1.6, gy - 32]], 'D', 6); });
    part(b, function (L) { ell(L, bx, gy - 20, 19 + fat, 21, 'O'); ell(L, bx - 9, gy - 10, 12, 10, 'O'); ell(L, bx + 8 + fat * .5, gy - 17, 10 + fat * .7, 15, 'W'); rect(L, bx - 17, gy - 30, 5, 2, 'D'); rect(L, bx - 19, gy - 24, 6, 2, 'D'); rect(L, bx - 19, gy - 18, 5, 2, 'D'); curve(L, [[bx - 1, gy - 14], [bx + 1, gy - 7], [bx - 3, gy - 2]], 'D', 1); });
    part(b, function (L) { ell(L, bx + 4, gy - 3, 6, 4, 'W'); ell(L, bx + 17, gy - 3, 6, 4, 'W'); });
  }
  function ears(L, hx, hy, s, sp) { s = s || 1; sp = sp || 0; poly(L, [[hx - 21 * s - sp, hy - 8 * s], [hx - 17 * s - sp, hy - 31 * s], [hx - 3 * s - sp, hy - 17 * s]], 'O'); poly(L, [[hx + 5 * s + sp, hy - 18 * s], [hx + 18 * s + sp, hy - 32 * s], [hx + 23 * s + sp, hy - 9 * s]], 'O'); poly(L, [[hx - 17 * s - sp, hy - 13 * s], [hx - 15 * s - sp, hy - 25 * s], [hx - 8 * s - sp, hy - 17 * s]], 'P'); poly(L, [[hx + 10 * s + sp, hy - 18 * s], [hx + 17 * s + sp, hy - 26 * s], [hx + 19 * s + sp, hy - 13 * s]], 'P'); }
  function stripes(L, hx, hy, s) { s = s || 1; rect(L, hx - 2 * s, hy - 19 * s, 2, 6 * s, 'D'); rect(L, hx + 3 * s, hy - 20 * s, 2, 7 * s, 'D'); rect(L, hx + 8 * s, hy - 19 * s, 2, 6 * s, 'D'); }
  function evilEye(L, x, y, r, slant) { ell(L, x, y, r, r * .9, 'Y'); ell(L, x, y, r * .28, r * .85, 'K'); poly(L, [[x - r - 2, y - r - 1 - slant * r * .9], [x + r + 2, y - r - 1 + slant * r * .9], [x + r + 2, y - r * .3 + slant * r * .9], [x - r - 2, y - r * .3 - slant * r * .9]], 'O'); line(L, x - r - 2, y - r * .3 - slant * r * .9, x + r + 2, y - r * .3 + slant * r * .9, 'K', 2); }

  var V = {};
  V.idle = function (b, bx, gy) {
    body(b, bx, gy); var hx = bx + 8, hy = gy - 52;
    part(b, function (L) { ears(L, hx, hy); ell(L, hx, hy, 25, 20, 'O'); stripes(L, hx, hy); rect(L, hx - 24, hy + 2, 5, 2, 'D'); rect(L, hx - 23, hy + 7, 5, 2, 'D');
      ell(L, hx + 6, hy + 10, 10, 6, 'W'); ell(L, hx - 5, hy - 1, 5, 6, 'G'); ell(L, hx + 15, hy - 1, 5, 6, 'G'); ell(L, hx - 4, hy - 1, 2.5, 5, 'K'); ell(L, hx + 16, hy - 1, 2.5, 5, 'K'); rect(L, hx - 7, hy - 5, 2, 2, 'T'); rect(L, hx + 13, hy - 5, 2, 2, 'T');
      rect(L, hx + 5, hy + 5, 4, 2, 'P'); rect(L, hx + 6, hy + 7, 2, 1, 'P'); px(L, hx + 6, hy + 9, 'K'); px(L, hx + 7, hy + 9, 'K'); px(L, hx + 4, hy + 10, 'K'); px(L, hx + 5, hy + 11, 'K'); px(L, hx + 9, hy + 10, 'K'); px(L, hx + 8, hy + 11, 'K'); px(L, hx + 3, hy + 9, 'K'); px(L, hx + 10, hy + 9, 'K'); });
    line(b, hx + 18, hy + 9, hx + 30, hy + 6, 'T'); line(b, hx + 18, hy + 12, hx + 30, hy + 14, 'T'); line(b, hx - 8, hy + 9, hx - 22, hy + 7, 'T'); line(b, hx - 8, hy + 12, hx - 22, hy + 15, 'T');
  };
  // 1 CHOMPER: the head is one huge ball seen from the side, the mouth a wedge that opens to the right (the Pac-Man / chain-chomp read)
  V.chomper = function (b, bx, gy) {
    body(b, bx, gy); var hx = bx + 16, hy = gy - 62, R = 40, pvx = hx - 16, pvy = hy + 6, a0 = -.22, h = .62;
    part(b, function (L) { ears(L, hx - 10, hy - 14, 1.2); ell(L, hx, hy, R, R - 3, 'O');
      for (var y = hy - R; y <= hy + R; y++) for (var x = hx - R; x <= hx + R; x++) { var i = Math.floor(y) * L.w + Math.floor(x); if (!L.d[i]) continue; var a = Math.atan2(y - pvy, x - pvx), d = Math.hypot(x - pvx, y - pvy); if (Math.abs(a - a0) < h && d > 3) L.d[i] = d < 22 ? IDX.m : IDX.M; }
      var c0 = Math.cos(a0 - h), s0 = Math.sin(a0 - h), c1 = Math.cos(a0 + h), s1 = Math.sin(a0 + h);
      teethLine(L, pvx + c0 * 12, pvy + s0 * 12, pvx + c0 * 60, pvy + s0 * 60, 6, 11, 1); teethLine(L, pvx + c1 * 12, pvy + s1 * 12, pvx + c1 * 52, pvy + s1 * 52, 6, 9, -1);
      curve(L, [[pvx + 8, pvy + 6], [pvx + 30, pvy + 16], [pvx + 50, pvy + 22], [pvx + 62, pvy + 34], [pvx + 60, pvy + 46]], 'R', 11); curve(L, [[pvx + 14, pvy + 8], [pvx + 48, pvy + 21], [pvx + 60, pvy + 36]], 'r', 1);
      stripes(L, hx - 16, hy - 12, 1.3); evilEye(L, hx - 6, hy - 22, 7, .45); evilEye(L, hx + 17, hy - 27, 6, .45); });
  };
  // 2 FRONT MAW: the whole face is the mouth, seen from the front: a ring of teeth, a throat, the tongue rolled out over the chest
  V.maw = function (b, bx, gy) {
    body(b, bx, gy); var hx = bx + 10, hy = gy - 60;
    part(b, function (L) { ears(L, hx, hy - 12, 1.5, 6); ell(L, hx, hy, 44, 40, 'O'); stripes(L, hx - 4, hy - 16, 1.3);
      ell(L, hx + 2, hy + 8, 35, 28, 'M'); ell(L, hx + 2, hy + 4, 18, 14, 'm'); ell(L, hx + 2, hy - 12, 3, 5, 'R');
      teethArc(L, hx + 2, hy + 8, 35, 28, Math.PI * 1.08, Math.PI * 1.92, 9, 13); teethArc(L, hx + 2, hy + 8, 35, 28, Math.PI * .1, Math.PI * .9, 8, 10);
      evilEye(L, hx - 16, hy - 29, 6, .5); evilEye(L, hx + 18, hy - 29, 6, -.5); });
    part(b, function (L) { ell(L, hx + 4, hy + 36, 15, 20, 'R'); line(L, hx + 4, hy + 22, hx + 4, hy + 48, 'r', 1); });
  };
  // 3 SNAKE: the jaw unhinges, the top of the head tips back, two sabre fangs, the tongue unrolls along the floor like a carpet
  V.snake = function (b, bx, gy) {
    body(b, bx, gy); var px0 = bx + 2, py0 = gy - 46;
    part(b, function (L) { poly(L, [[px0, py0], [px0 + 30, py0 - 52], [px0 + 62, py0 + 30]], 'M'); ell(L, px0 + 10, py0 - 4, 12, 12, 'm');
      ell(L, px0 + 10, py0 - 34, 34, 15, 'O', -1.05); ell(L, px0 + 32, py0 + 20, 34, 11, 'O', .5);
      ears(L, px0 - 6, py0 - 34, 1); stripes(L, px0 - 2, py0 - 38, 1);
      tooth(L, px0 + 30, py0 - 48, .3, 1, 26, 8); tooth(L, px0 + 21, py0 - 34, .3, 1, 16, 6); teethLine(L, px0 + 20, py0 + 8, px0 + 60, py0 + 28, 6, 8, -1);
      evilEye(L, px0 + 4, py0 - 34, 6, .5); evilEye(L, px0 + 17, py0 - 50, 5, .5); });
    part(b, function (L) { curve(L, [[px0 + 14, py0 + 6], [px0 + 40, py0 + 26], [px0 + 62, py0 + 38], [px0 + 78, py0 + 43], [px0 + 92, py0 + 42], [px0 + 96, py0 + 36], [px0 + 91, py0 + 33]], 'R', 8); curve(L, [[px0 + 20, py0 + 10], [px0 + 62, py0 + 38], [px0 + 88, py0 + 42]], 'r', 1); });
  };
  // 4 SHARK GRIN: the head stretches wide, a grin with rows of shark teeth, mad white eyes
  V.shark = function (b, bx, gy) {
    body(b, bx, gy); var hx = bx + 12, hy = gy - 54;
    part(b, function (L) { ears(L, hx, hy - 4, 1.2, 14); ell(L, hx, hy, 54, 30, 'O'); stripes(L, hx - 4, hy - 8, 1.2);
      ell(L, hx, hy + 8, 47, 17, 'M'); teethLine(L, hx - 44, hy + 2, hx + 44, hy + 2, 13, 10, 1); teethLine(L, hx - 38, hy + 21, hx + 38, hy + 21, 11, 9, -1);
      rect(L, hx - 47, hy - 9, 94, 9, 'O');
      ell(L, hx - 20, hy - 14, 9, 9, 'T'); ell(L, hx + 22, hy - 14, 9, 9, 'T'); ell(L, hx - 18, hy - 13, 2, 2, 'K'); ell(L, hx + 20, hy - 13, 2, 2, 'K'); line(L, hx - 30, hy - 24, hx - 10, hy - 19, 'K', 2); line(L, hx + 32, hy - 24, hx + 12, hy - 19, 'K', 2); });
  };
  // 5 FLYTRAP: the head splits down the middle and opens like a book, the mouth faces the sky
  V.trap = function (b, bx, gy) {
    body(b, bx, gy); var hx = bx + 8, hy = gy - 44;
    part(b, function (L) { poly(L, [[hx - 34, hy - 46], [hx, hy - 4], [hx + 40, hy - 46]], 'M'); ell(L, hx + 1, hy - 14, 9, 9, 'm'); curve(L, [[hx + 1, hy - 8], [hx + 4, hy - 30], [hx - 2, hy - 48], [hx + 6, hy - 62]], 'R', 8); });
    part(b, function (L) { ell(L, hx - 26, hy - 26, 34, 15, 'O', .95); ell(L, hx + 30, hy - 26, 34, 15, 'O', -.95);
      teethLine(L, hx - 4, hy - 6, hx - 36, hy - 52, 6, 10, -1); teethLine(L, hx + 6, hy - 6, hx + 42, hy - 52, 6, 10, 1);
      poly(L, [[hx - 52, hy - 30], [hx - 62, hy - 52], [hx - 44, hy - 44]], 'O'); poly(L, [[hx + 56, hy - 30], [hx + 68, hy - 52], [hx + 50, hy - 44]], 'O');
      evilEye(L, hx - 34, hy - 20, 6, -.6); evilEye(L, hx + 40, hy - 20, 6, .6); });
  };
  // 6 MIMIC LID: the top of the head flips back like the lid of a treasure chest, square jaw, the tongue is a ramp
  V.mimic = function (b, bx, gy) {
    body(b, bx, gy); var hx = bx + 12, hy = gy - 40;
    part(b, function (L) { poly(L, [[hx - 30, hy - 8], [hx - 20, hy - 60], [hx + 44, hy - 34], [hx + 40, hy - 6]], 'M'); ell(L, hx - 8, hy - 22, 14, 12, 'm');
      poly(L, [[hx - 34, hy - 10], [hx + 42, hy - 10], [hx + 38, hy + 14], [hx - 30, hy + 14]], 'O'); ell(L, hx + 4, hy + 6, 18, 7, 'W');
      poly(L, [[hx - 36, hy - 8], [hx - 44, hy - 34], [hx - 4, hy - 76], [hx + 14, hy - 62], [hx - 22, hy - 22]], 'O');
      teethLine(L, hx - 26, hy - 10, hx + 40, hy - 10, 8, 10, -1); teethLine(L, hx - 22, hy - 24, hx + 12, hy - 60, 6, 11, 1);
      poly(L, [[hx - 44, hy - 40], [hx - 60, hy - 52], [hx - 34, hy - 54]], 'O'); poly(L, [[hx - 20, hy - 66], [hx - 30, hy - 84], [hx - 8, hy - 76]], 'O');
      evilEye(L, hx - 30, hy - 42, 5, .2); evilEye(L, hx - 14, hy - 60, 5, .2); });
    part(b, function (L) { curve(L, [[hx - 4, hy - 14], [hx + 24, hy - 16], [hx + 46, hy - 8], [hx + 54, hy + 6], [hx + 52, hy + 18]], 'R', 10); curve(L, [[hx, hy - 14], [hx + 44, hy - 9], [hx + 53, hy + 8]], 'r', 1); });
  };
  window.CATLAB = { B: B, V: V, toCanvas: toCanvas, COL: COL, draw: function (name, k, w, h, bx, gy) { var b = B(w || 130, h || 120); V[name](b, bx || 46, gy || (h || 120) - 4); return toCanvas(b, k || 4); } };
})();
