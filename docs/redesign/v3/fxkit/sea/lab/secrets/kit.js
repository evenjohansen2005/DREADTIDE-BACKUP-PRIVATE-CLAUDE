/* lab copy of the helper kit of secrets.js (the same code is inlined there). 1 art pixel = 4 screen pixels; everything lands on the 4 px grid. */
(function () {
  'use strict';
  function q4(v) { return Math.round(v / 4) * 4; }
  function hs(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function L(a, b, k) { return a + (b - a) * k; }
  /* the tell: 0 most of the time; once every `per` ms it rises to 1 and falls again over `dur` ms */
  function pulse(t, per, dur, off) { var c = ((t + (off || 0)) % per + per) % per; return c < dur ? Math.sin(c / dur * Math.PI) : 0; }
  function phase(t, per, dur, off) { var c = ((t + (off || 0)) % per + per) % per; return c < dur ? c / dur : -1; }      /* 0..1 inside the window, -1 outside */
  var SP = {};
  /* a sprite from rows of letters; pal: letter -> colour; '.' is empty. Built once. */
  function spr(key, rows, pal) { if (SP[key]) return SP[key]; var c = document.createElement('canvas'), g, y, i; c.width = 0; for (y = 0; y < rows.length; y++) c.width = Math.max(c.width, rows[y].length); c.height = rows.length; g = c.getContext('2d');
    for (y = 0; y < rows.length; y++) for (i = 0; i < rows[y].length; i++) { var k = pal[rows[y][i]]; if (k) { g.fillStyle = k; g.fillRect(i, y, 1, 1); } } return (SP[key] = c); }
  var FONT = { '?': '111001011000010', '!': '010010010000010', Z: '111001010100111', M: '101111111101101', O: '111101101101111', E: '111100110100111', X: '101101010101101', I: '111010010010111', T: '111010010010010', P: '111101111100100', N: '111101101101101', S: '111100111001111', H: '101101111101101', B: '110101110101110', A: '111101111101101', R: '110101110101101', '.': '000000000000010' };
  /* a pen whose origin is a screen point; all its arguments are ART pixels */
  function pen(x, ox, oy, env) { ox = Math.round(ox); oy = Math.round(oy);
    var p = function (c, ax, ay, aw, ah) { x.fillStyle = c; x.fillRect(ox + Math.round(ax) * 4, oy + Math.round(ay) * 4, Math.round(aw === undefined ? 1 : aw) * 4, Math.round(ah === undefined ? 1 : ah) * 4); };
    p.x = x; p.ox = ox; p.oy = oy;
    p.a = function (v) { x.globalAlpha = cl(v); };
    p.ell = function (c, cx, cy, rx, ry) { for (var j = -ry; j <= ry; j++) { var hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - j * j / ((ry + .5) * (ry + .5))))); p(c, cx - hw, cy + j, hw * 2 + 1, 1); } };
    p.img = function (cv, ax, ay, flip, alpha) { var s = x.imageSmoothingEnabled, px = ox + Math.round(ax) * 4, py = oy + Math.round(ay) * 4; x.imageSmoothingEnabled = false; if (alpha !== undefined) x.globalAlpha = cl(alpha);
      if (flip) { x.save(); x.translate(px + cv.width * 4, py); x.scale(-1, 1); x.drawImage(cv, 0, 0, cv.width * 4, cv.height * 4); x.restore(); } else x.drawImage(cv, px, py, cv.width * 4, cv.height * 4); if (alpha !== undefined) x.globalAlpha = 1; x.imageSmoothingEnabled = s; };
    p.glow = function (ax, ay, size, col, a) { if (a > 0) env.glow(x, ox + ax * 4 + 2, oy + ay * 4 + 2, size, col, Math.min(1, a)); };
    p.txt = function (c, s, ax, ay) { for (var i = 0; i < s.length; i++) { var f = FONT[s[i]]; if (f) for (var k = 0; k < 15; k++) if (f[k] === '1') p(c, ax + i * 4 + k % 3, ay + Math.floor(k / 3)); } };
    p.line = function (c, x0, y0, x1, y1) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), k; for (k = 0; k <= n; k++) p(c, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); };
    return p; }
  window.SK = { q4: q4, hs: hs, cl: cl, L: L, pulse: pulse, phase: phase, spr: spr, pen: pen };
  window.SV = {};      /* the lab's variants: SV[zone] = [ { n, x, y (world, the middle), f(p, t, ph, e) } ]   ph: -1 not found, else ms since found.  e: { dx, dy (unit vector to the hook), near (0..1), env } */
})();
