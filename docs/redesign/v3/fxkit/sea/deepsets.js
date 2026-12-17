/* DEEPSETS: six set pieces for the deep zones, each bigger, more alive and brighter than the one above it.
   4 THE WRECK      a lighthouse fallen against the wall, its lamp still sweeping a beam through the water
   5 THE ABYSS      two colossal chained stone hands rise from below; an eye in each palm follows the hook
   6 THE TRENCH     a colossal anglerfish in the right wall: its lure dangles by the line, its jaw breathes and snaps
   7 THE VENTS      a magma titan: a horned face in the left wall that vomits a lava fall and roars out fire bombs
   8 THE GRAVEYARD  the ghost of a whale: a skeleton that swims across, a soul burning in its ribs, bone fish in tow
   9 THE VOID       a black hole with a turning disc of light and two jets, eating a ringed planet
   Use: DEEPSETS.draw(x, t, env)   env = { sy, ZY, W, H, glow, hookX, hookY, hsh }.  Sprites are built once (cells of 4 px) and cached; everything that moves is fillRect on the 4 px grid. */
(function () {
  'use strict';
  function q4(v) { return Math.round(v / 4) * 4; }
  function hs(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function Grid(w, h) { this.w = w; this.h = h; this.a = new Uint8Array(w * h); }
  var GP = Grid.prototype;
  GP.set = function (x, y, v) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = v; return this; };
  GP.get = function (x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.a[y * this.w + x]; };
  GP.rect = function (x, y, w, h, v) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, v); return this; };
  GP.ell = function (cx, cy, rx, ry, v) { for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var dx = (x - cx) / (rx + .4), dy = (y - cy) / (ry + .4); if (dx * dx + dy * dy <= 1) this.set(x, y, v); } return this; };
  GP.line = function (x0, y0, x1, y1, th, v) { var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 1.5); for (var k = 0; k <= n; k++) { var p = k / n; this.rect(Math.round(x0 + (x1 - x0) * p - th / 2), Math.round(y0 + (y1 - y0) * p - th / 2), th, th, v); } return this; };
  GP.curve = function (pts, t0, t1, v) { for (var i = 0; i < pts.length - 1; i++) { var p = i / (pts.length - 1), th = Math.max(1, Math.round(t0 + (t1 - t0) * p)); this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], th, v); } return this; };
  GP.poly = function (p, v) { var y, i, j, n = p.length, y0 = 1e9, y1 = -1e9; for (i = 0; i < n; i++) { y0 = Math.min(y0, p[i][1]); y1 = Math.max(y1, p[i][1]); } for (y = Math.floor(y0); y <= y1; y++) { var xs = []; for (i = 0, j = n - 1; i < n; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y + .5) !== (b[1] > y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, v); } return this; };
  GP.each = function (f) { for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) { var r = f(x, y, this.a[y * this.w + x]); if (r !== undefined) this.a[y * this.w + x] = r; } return this; };
  GP.flip = function () { var g = new Grid(this.w, this.h); for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) g.a[y * this.w + x] = this.a[y * this.w + this.w - 1 - x]; return g; };
  // bake: pal[m] = [dark, mid, light] (shaded: lit edge, shadow edge, dither band, specks) or 'colour' (flat). o.light: -1 lit from the left (default), 1 from the right
  GP.bake = function (pal, o) { o = o || {}; var L = o.light || -1, nz = o.noise === undefined ? .05 : o.noise, c = document.createElement('canvas'), g, x, y, m; c.width = this.w; c.height = this.h; g = c.getContext('2d');
    for (y = 0; y < this.h; y++) for (x = 0; x < this.w; x++) { m = this.a[y * this.w + x]; if (!m) continue; var p = pal[m], col; if (!p) continue; if (typeof p === 'string') col = p; else {
      var up = this.get(x, y - 1), sd = this.get(x + L, y), dn = this.get(x, y + 1), os = this.get(x - L, y), E = function (q) { return q === 0; };
      if (E(up) || E(sd)) col = p[2]; else if (E(dn) || E(os)) col = p[0];
      else if ((E(this.get(x, y - 2)) || E(this.get(x + 2 * L, y)) || E(this.get(x + L, y - 1))) && (x + y) % 2 === 0) col = p[2];
      else if (E(this.get(x, y + 2)) || E(this.get(x - 2 * L, y)) || ((E(this.get(x, y + 3)) || E(this.get(x - 3 * L, y))) && (x + y) % 2)) col = p[0];
      else col = hs(x, y * 7 + m) < nz ? p[0] : hs(x * 3, y + m) < nz * .5 ? p[2] : p[1]; }
      g.fillStyle = col; g.fillRect(x, y, 1, 1); } return c; };
  var CA = {}; function cache(k, f) { return CA[k] || (CA[k] = f()); }
  function blit(x, cv, px, py, a) { var s = x.imageSmoothingEnabled; x.imageSmoothingEnabled = false; if (a !== undefined) x.globalAlpha = a; x.drawImage(cv, q4(px), q4(py), cv.width * 4, cv.height * 4); if (a !== undefined) x.globalAlpha = 1; x.imageSmoothingEnabled = s; }
  function B(x, c, px, py, w, h) { x.fillStyle = c; x.fillRect(q4(px), q4(py), w, h); }
  function L(a, b, k) { return a + (b - a) * k; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ---------- 4 THE WRECK: the fallen lighthouse ----------
  var STEEL = ['#16304A', '#34587A', '#7AB0D0'], ROCK4 = ['#143048', '#2C5672', '#6CA6C4'];
  function lighthouse() { var g = new Grid(136, 126), ux = .798, uy = -.603, nx = .603, ny = .798, i, s;
    function P(sx, w) { return [14 + ux * sx + nx * w, 104 + uy * sx + ny * w]; }
    g.poly([P(-6, 16), P(-6, -16), P(113, -9), P(113, 9)], 1);
    g.each(function (X, Y, v) { if (v !== 1) return; var sv = (X - 14) * ux + (Y - 104) * uy, wv = (X - 14) * nx + (Y - 104) * ny; if (wv > 3 + (1 - sv / 113) * 5) return (Math.floor(sv / 19) % 2) ? 7 : 8; return (Math.floor(sv / 19) % 2) ? 2 : 1; });
    for (i = 0; i < 3; i++) { s = P(30 + i * 27, -3); g.rect(Math.round(s[0]), Math.round(s[1]) - 2, 3, 5, 5); g.rect(Math.round(s[0]) - 1, Math.round(s[1]) + 3, 5, 1, 3); }
    for (i = 0; i < 34; i++) { s = P(62 + hs(i, 1) * 9 - i * .1, 16 - i * .5 + hs(i, 2) * 2); g.rect(Math.round(s[0]), Math.round(s[1]), 2, 2, 0); }      // a bite out of the wall
    for (i = 0; i < 16; i++) { s = P(40 + i * .9 + hs(i, 3) * 2, -12 + i * 1.3); g.set(s[0], s[1], 5); }                                                   // a crack
    g.poly([P(111, -14), P(111, 14), P(116, 14), P(116, -14)], 3);                                                                                         // the gallery
    g.poly([P(116, -7), P(116, 7), P(133, 7), P(133, -7)], 4); for (i = 0; i < 4; i++) { var a = P(116 + i * 5.6, -7), b = P(116 + i * 5.6, 7); g.line(a[0], a[1], b[0], b[1], 1, 3); } a = P(116, 0); b = P(133, 0); g.line(a[0], a[1], b[0], b[1], 1, 3);
    g.poly([P(133, -10), P(133, 10), P(145, 0)], 3); a = P(145, 0); b = P(151, 0); g.line(a[0], a[1], b[0], b[1], 2, 3);
    g.poly([[0, 70], [10, 74], [20, 88], [30, 96], [42, 112], [50, 126], [0, 126]], 6); g.poly([[40, 126], [50, 112], [62, 116], [70, 126]], 6); g.poly([[0, 58], [6, 62], [8, 72], [0, 76]], 6);
    return g.bake({ 1: ['#5A7A94', '#A8C4D4', '#EAF6FA'], 2: ['#5A1E2E', '#A83A48', '#E87A84'], 7: ['#34101E', '#5A1E2E', '#5A1E2E'], 8: ['#3A566E', '#5A7A94', '#5A7A94'], 3: STEEL, 4: '#FFF2B0', 5: '#0A2038', 6: ROCK4 }, { noise: .03 }); }
  function wreck(x, t, env) { var yc = env.sy(env.ZY[4] + 400); if (yc < -300 || yc > env.H + 300) return;
    var oy = q4(yc - 260), cv = cache('lh', lighthouse), lx = 4 * 113, ly = oy + 4 * 29, fl = hs(Math.floor(t / 90), 7) < .05 ? .35 : 1, a = -.28 + Math.sin(t / 2100) * .46, ta = Math.tan(a), i, k;
    for (i = 1; i < 46; i++) { var dx = i * 16, cy = ly + ta * dx, hf = 10 + dx * .17; x.fillStyle = '#FFF2B0'; x.globalAlpha = .15 * (1 - i / 46) * fl; x.fillRect(q4(lx + dx), q4(cy - hf), 16, q4(hf * 2)); x.globalAlpha = .2 * (1 - i / 46) * fl; x.fillRect(q4(lx + dx), q4(cy - hf * .4), 16, Math.max(8, q4(hf * .8))); }
    for (i = 0; i < 14; i++) { var md = 60 + hs(i, 11) * 640, mo = (hs(i, 12) - .5) * (16 + md * .26) + Math.sin(t / 900 + i) * 6; x.globalAlpha = (.5 + .5 * Math.sin(t / 300 + i * 2)) * (1 - md / 760) * fl; B(x, '#FFFFFF', lx + md, ly + ta * md + mo, 4, 4); } x.globalAlpha = 1;
    blit(x, cv, 0, oy);
    for (i = 0; i < 5; i++) { var wx = 150 + i * 62, wy = oy + 4 * (104 - (wx / 4 - 14) * .756) + 62 - i * 3, wl = 5 + (i * 3) % 4; for (k = 0; k < wl; k++) B(x, k % 2 ? '#1E6A5A' : '#2E8E6E', wx + Math.sin(t / 800 + i + k * .5) * k * 2.2, wy + k * 12, 8, 12); }      // weed hanging from the tower
    for (i = 0; i < 4; i++) { var bp = ((t / 3800 + i * .25) % 1); x.globalAlpha = 1 - bp; B(x, '#BFE8F8', 330 + i * 9 + Math.sin(bp * 9 + i) * 8, oy + 250 - bp * 300, bp > .5 ? 8 : 4, bp > .5 ? 8 : 4); } x.globalAlpha = 1;
    B(x, '#FFFFFF', lx - 8, ly - 8, 16, 16); env.glow(x, lx, ly, 250 + Math.sin(t / 260) * 30, '#FFE9A8', .95 * fl); env.glow(x, lx + 300, ly + ta * 300, 520, '#FFE9A8', .22 * fl); env.glow(x, lx + 620, ly + ta * 620, 620, '#FFE9A8', .12 * fl); }

  // ---------- 5 THE ABYSS: the chained hands ----------
  var ST = ['#0C2030', '#1E4258', '#4A8098'], CY = '#67E8F9';
  function hand(flip) { var g = new Grid(110, 170), i, F = [[[28, 78], [20, 54], [19, 30], [26, 10]], [[43, 70], [41, 42], [44, 16], [54, 2]], [[60, 70], [62, 44], [68, 20], [78, 9]], [[75, 76], [82, 54], [90, 37], [100, 28]]];
    g.poly([[30, 170], [33, 100], [76, 100], [82, 170]], 1); g.ell(54, 86, 31, 23, 1);
    F.forEach(function (f) { g.curve(f, 13, 9, 1); var e = f[3], d = f[2]; g.rect(e[0] - 3 + (e[0] > d[0] ? 2 : 0), e[1] - 4, 6, 5, 6); g.rect(f[1][0] - 6, f[1][1] + 2, 12, 1, 2); g.rect(f[2][0] - 5, f[2][1] + 2, 10, 1, 2); g.rect(f[1][0] - 7, f[1][1], 1, 5, 1); });
    g.curve([[80, 94], [95, 88], [105, 73], [105, 58]], 13, 9, 1); g.rect(101, 55, 6, 5, 6); g.rect(92, 82, 9, 1, 2);
    g.curve([[30, 92], [44, 100], [62, 100], [76, 92]], 1, 1, 2); g.curve([[34, 76], [50, 72], [70, 76]], 1, 1, 2); g.ell(54, 86, 10, 7, 2);
    for (i = 0; i < 22; i++) g.set(40 + i * .5 + hs(i, 4) * 2, 104 + i * 1.4, 2); for (i = 0; i < 14; i++) g.set(70 - i * .4 + hs(i, 5) * 2, 110 + i * 1.2, 2);
    g.rect(28, 132, 56, 11, 5); g.rect(28, 136, 56, 1, 7); g.rect(50, 143, 6, 5, 5);
    if (flip) g = g.flip(); var c = g.bake({ 1: ST, 2: '#081824', 5: ['#06101A', '#16283A', '#3E6078'], 6: ['#1E4258', '#3A6E88', '#7AB4C8'], 7: '#06101A' }, { light: flip ? 1 : -1, noise: .035 }), cx = c.getContext('2d'), M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], X, Y;
    for (Y = 146; Y < 170; Y++) for (X = 0; X < 110; X++) if ((M[(Y & 3) * 4 + (X & 3)] + .5) / 16 < (Y - 145) / 24) cx.clearRect(X, Y, 1, 1); return c; }      // the forearm dithers away into the dark below
  function abyss(x, t, env) { var yc = env.sy(env.ZY[5] + 440); if (yc < -400 || yc > env.H + 440) return;
    var Lc = cache('hl', function () { return hand(false); }), Rc = cache('hr', function () { return hand(true); }), pu = .5 + .5 * Math.sin(t / 650), s, k;
    for (s = 0; s < 2; s++) { var ox = s ? 1280 - 40 - 440 : 40, oy = q4(yc - 300 + (s ? -100 : 0) + Math.sin(t / 2300 + s * 2.4) * 10), px = ox + (s ? 110 - 54 : 54) * 4, py = oy + 86 * 4, sg = s ? -1 : 1;
      blit(x, s ? Rc : Lc, ox, oy);
      var cxh = ox + (s ? 110 - 25 : 25) * 4; for (k = 0; k < 6; k++) { var sw = Math.sin(t / 1100 + s * 2 + k * .35) * k * 2.4, cyh = oy + 142 * 4 + k * 22; if (k % 2) { B(x, '#16283A', cxh + sw, cyh, 8, 24); B(x, '#3E6078', cxh + sw, cyh, 4, 24); } else { B(x, '#16283A', cxh - 8 + sw, cyh, 24, 24); B(x, '#06101A', cxh + sw, cyh + 8, 8, 8); B(x, '#3E6078', cxh - 8 + sw, cyh, 4, 24); } }
      var bl = (t + s * 1700) % 5200, lid = bl < 160 ? 1 - bl / 160 : bl < 320 ? (bl - 160) / 160 : 1, eh = Math.round(40 * lid / 8) * 8, dx = (env.hookX || 640) - px, dy = (env.hookY || 360) - py, dl = Math.hypot(dx, dy) || 1;
      env.glow(x, px, py, 190 + pu * 70, CY, .85 * lid); if (eh >= 8) { B(x, '#DFFBFF', px - 28, py - eh / 2, 56, eh); if (eh > 16) B(x, '#DFFBFF', px - 36, py - eh / 2 + 8, 72, eh - 16); B(x, '#18A0C0', px - 12 + dx / dl * 14, py - eh / 2, 24, eh); B(x, '#04141C', px - 4 + dx / dl * 16, py - Math.min(eh, 24) / 2 + dy / dl * 4, 8, Math.min(eh, 24)); }
      for (k = 0; k < 5; k++) { var ra = cl(Math.sin(t / 520 - k * .9 + s * 3)), rx = ox + (s ? 110 - 44 - k * 4 : 44 + k * 4) * 4, ry = oy + (106 + k * 5) * 4; x.globalAlpha = .25 + .75 * ra; B(x, CY, rx, ry, 16, 4); B(x, CY, rx + (k % 2 ? 0 : 12), ry + 4, 4, 8); if (k % 2) B(x, CY, rx, ry + 12, 16, 4); x.globalAlpha = 1; if (ra > .6) env.glow(x, rx + 8, ry + 6, 50, CY, ra * .6); }
      for (k = 0; k < 5; k++) { var tipx = ox + (s ? 110 - [26, 54, 78, 100, 104][k] : [26, 54, 78, 100, 104][k]) * 4, tipy = oy + [8, 0, 7, 26, 56][k] * 4; env.glow(x, tipx, tipy, 44 + 30 * cl(Math.sin(t / 700 + k * 1.3 + s)), CY, .5 * cl(Math.sin(t / 700 + k * 1.3 + s))); } }
    for (k = 0; k < 22; k++) { var p = ((t / 4200 + k / 22) % 1), ex = L(300, 980, p), ey = yc - 30 - Math.sin(p * Math.PI) * 210 + Math.sin(t / 300 + k * 2) * 6; x.globalAlpha = Math.sin(p * Math.PI) * (ex > 560 && ex < 720 ? .45 : .9); B(x, k % 3 ? CY : '#FFFFFF', ex, ey, k % 4 ? 4 : 8, 4); } x.globalAlpha = 1; env.glow(x, 640, yc - 240, 380, '#2AD0E8', .12 + .08 * pu); }

  // ---------- 6 THE TRENCH: the colossal anglerfish ----------
  var FL = ['#090514', '#1B112E', '#3E2A5E'], TOOTH = ['#8A8468', '#D8D2B0', '#FFFBE6'], AM = '#FFB02A';
  function angUp() { var g = new Grid(150, 96), i, k; g.ell(112, 92, 102, 82, 1); g.each(function (X, Y, v) { if (v && Y > 68 + (X - 10) * .16) return 0; });
    for (i = 0; i < 7; i++) g.poly([[84 + i * 10, 16 - i * .6], [93 + i * 10, 14 - i * .6], [92 + i * 10 + 3, -2 + (i % 2) * 5]], 1);
    for (i = 0; i < 10; i++) { var tx = 21 + i * 10.5, ty = 68 + (tx - 10) * .16, tl = [16, 9, 21, 12, 8, 18, 10, 14, 7, 11][i]; g.poly([[tx - 3, ty - 2], [tx + 3.5, ty - 2], [tx + .5, ty + tl]], 2); }
    g.ell(76, 40, 15, 15, 4); g.ell(76, 40, 12, 12, 3);
    for (i = 0; i < 3; i++) for (k = 0; k < 20; k++) g.set(124 + i * 7 - Math.sin(k / 20 * 3.1) * 4, 40 + k, 4);                         // gills
    for (i = 0; i < 4; i++) for (k = 0; k < 9 + i * 3; k++) g.set(40 + i * 13 + k, 34 - i * 4 + k * .5 + hs(i, k) * 1.2, 5);          // scars
    for (i = 0; i < 26; i++) { var wx = 30 + hs(i, 1) * 115, wy = 12 + hs(i, 2) * 50; if (g.get(Math.round(wx), Math.round(wy)) === 1 && g.get(Math.round(wx) + 1, Math.round(wy) + 1) === 1) { g.set(wx, wy, 6); g.set(wx + 1, wy + 1, 4); } }
    return g.bake({ 1: FL, 2: TOOTH, 3: '#05030A', 4: '#090514', 5: '#5A3A6E', 6: '#5E4488' }, { noise: .04 }); }
  function angLo() { var g = new Grid(150, 74), i; g.ell(106, -4, 98, 72, 1); g.each(function (X, Y, v) { if (v && Y < 14 - (X - 14) * .02) return 0; });
    for (i = 0; i < 9; i++) { var tx = 25 + i * 11, tl = [12, 19, 8, 15, 10, 20, 9, 13, 8][i]; g.poly([[tx - 3, 15], [tx + 3.5, 15], [tx, 15 - tl]], 2); }
    for (i = 0; i < 18; i++) g.set(40 + i * 5 + hs(i, 3) * 2, 30 + Math.sin(i * .5) * 3 + i * .6, 4); for (i = 0; i < 7; i++) { g.set(30 + i * 13, 24 + i * 2, 6); }
    return g.bake({ 1: FL, 2: TOOTH, 4: '#090514', 6: '#5E4488' }, { noise: .04 }); }
  function trench(x, t, env) { var yc = env.sy(env.ZY[6] + 350); if (yc < -420 || yc > env.H + 330) return;
    var up = cache('au', angUp), lo = cache('al', angLo), ox = 1280 - 580, br = Math.sin(t / 1400), oy = q4(yc - 300 + br * 6), c = t % 9000, open = 44 + 20 * br, jaw = c < 140 ? open * (1 - c / 140) : c < 1700 ? open * (1 - Math.pow(1 - (c - 140) / 1560, 2)) * 1 : open, k, pu = .5 + .5 * Math.sin(t / 330);
    jaw = q4(jaw); B(x, '#3A0A1E', ox + 190, oy + 296, 392, 100 + jaw); B(x, '#1A0410', ox + 270, oy + 300, 312, 96 + jaw); B(x, '#5E1430', ox + 200, oy + 336 + jaw, 152, 8); env.glow(x, ox + 330, oy + 350 + jaw / 2, 260, '#FF2A4A', .18 + .1 * pu);
    blit(x, lo, ox, oy + 352 + jaw); blit(x, up, ox, oy);
    var ex = ox + 76 * 4, ey = oy + 40 * 4, hx = env.hookX || 640, hy = env.hookY || 360, dx = hx - ex, dy = hy - ey, dl = Math.hypot(dx, dy) || 1, bl = t % 6100, lid = bl < 120 ? 1 - bl / 120 : bl < 260 ? (bl - 120) / 140 : 1, eh = Math.round(80 * lid / 8) * 8;
    env.glow(x, ex, ey, 230, AM, .55 * lid); if (eh >= 8) { B(x, '#C87A0A', ex - 32, ey - eh / 2, 64, eh); if (eh > 32) B(x, '#C87A0A', ex - 44, ey - eh / 2 + 16, 88, eh - 32); B(x, AM, ex - 32, ey - eh / 2, 56, Math.max(8, eh - 8)); if (eh > 32) B(x, AM, ex - 44, ey - eh / 2 + 16, 80, eh - 40); B(x, '#FFE9A8', ex - 24, ey - eh / 2, 40, 8); B(x, '#12060A', ex - 12 + dx / dl * 22, ey - Math.min(eh, 48) / 2 + dy / dl * 12, 24, Math.min(eh, 48)); B(x, '#FFFFFF', ex - 24 + dx / dl * 22, ey - 20 + dy / dl * 12, 8, 8); }
    var sx = ox + 92 * 4, sy0 = oy + 60, lx = 772 + Math.sin(t / 1300) * 14, ly = yc - 130 + Math.sin(t / 800) * 12, mx = (sx + lx) / 2 + 30, my = Math.min(sy0, ly) - 150;
    for (k = 0; k <= 22; k++) { var u = k / 22, qx = (1 - u) * (1 - u) * sx + 2 * u * (1 - u) * mx + u * u * lx, qy = (1 - u) * (1 - u) * sy0 + 2 * u * (1 - u) * my + u * u * ly, w = u < .3 ? 16 : u < .7 ? 12 : 8; B(x, FL[1], qx - w / 2, qy, w, 12); B(x, FL[2], qx - w / 2, qy, w, 4); }
    env.glow(x, lx, ly + 28, 300 + pu * 90, '#9CFFD0', .95); env.glow(x, lx, ly + 28, 620, '#2AD0A0', .22); B(x, '#2E8E7A', lx - 20, ly + 4, 40, 48); B(x, '#9CFFD0', lx - 16, ly + 8, 32, 40); B(x, '#FFFFFF', lx - 8, ly + 16, 16, 20); B(x, '#FFFFFF', lx - 12, ly + 20, 24, 12);
    for (k = 0; k < 7; k++) { var p = ((t / 2300 + k / 7) % 1); x.globalAlpha = 1 - p; B(x, '#9CFFD0', lx + Math.sin(p * 7 + k) * 46, ly + 30 - p * 170, 4, 4); } x.globalAlpha = 1;
    for (k = 0; k < 9; k++) { var da = cl(Math.sin(t / 420 - k * .7)), dxp = ox + (62 + k * 9.5) * 4, dyp = oy + (56 + Math.sin(k * .5) * 6 + k * 1.2) * 4; x.globalAlpha = .25 + .75 * da; B(x, '#7CF2FF', dxp, dyp, 8, 8); x.globalAlpha = 1; if (da > .5) env.glow(x, dxp + 4, dyp + 4, 46, '#7CF2FF', da * .7); }
    if (c < 900) for (k = 0; k < 10; k++) { var bp = c / 900; x.globalAlpha = 1 - bp; B(x, '#BFE8F8', ox + 110 + hs(k, 5) * 240 - bp * 90, oy + 340 + (hs(k, 6) - .5) * 80 - bp * 110 * hs(k, 8), k % 3 ? 4 : 8, k % 3 ? 4 : 8); } x.globalAlpha = 1; }

  // ---------- 7 THE VENTS: the magma titan ----------
  var RK = ['#12070A', '#2C100C', '#6A2A16'], HOT = ['#FF5A1E', '#FFB02A', '#FFF0A8'];
  function titanGrid() { var g = new Grid(124, 112), i, k;
    g.poly([[0, 22], [48, 16], [82, 26], [98, 42], [107, 60], [101, 68], [110, 78], [108, 92], [98, 102], [92, 112], [0, 112]], 1);
    g.poly([[18, 22], [8, 0], [40, 17]], 1); g.poly([[60, 18], [84, 0], [82, 27]], 1); g.poly([[10, 40], [50, 52], [50, 58], [10, 48]], 5); g.poly([[58, 58], [98, 44], [100, 50], [60, 64]], 5);
    g.poly([[18, 51], [46, 60], [44, 68], [22, 65]], 2); g.poly([[62, 61], [94, 52], [92, 65], [68, 68]], 2); g.rect(50, 74, 3, 5, 3); g.rect(57, 74, 3, 5, 3);
    g.poly([[14, 88], [30, 82], [94, 84], [102, 90], [98, 110], [20, 110]], 3); for (i = 0; i < 7; i++) { g.poly([[24 + i * 10, 82], [32 + i * 10, 83], [28 + i * 10, 92 + (i % 2) * 5]], 1); if (i < 6) g.poly([[30 + i * 11, 112], [38 + i * 11, 112], [34 + i * 11, 101 - (i % 2) * 3]], 1); }
    for (i = 0; i < 11; i++) { var px = 6 + hs(i, 1) * 92, py = 20 + hs(i, 2) * 26, n = 18 + hs(i, 6) * 26; for (k = 0; k < n; k++) { if (g.get(Math.round(px), Math.round(py)) === 1) g.set(px, py, 4); px += (hs(i, k + 5) - .5) * 2.6; py += .9; } }
    return g; }
  function fall(x, t, px, y0, y1, w) { for (var k = 0; k < (y1 - y0) / 8; k++) { var ly = y0 + k * 8, ph = ((Math.floor(k * 3 - t / 36) % 7) + 7) % 7, o = Math.round(Math.sin(k * .45 + t / 500)) * 4; x.fillStyle = ph === 0 ? HOT[2] : ph < 3 ? HOT[1] : HOT[0]; x.fillRect(q4(px) + o, q4(ly), w, 8); x.fillStyle = HOT[2]; if (ph === 3) x.fillRect(q4(px) + o + q4(w * .3), q4(ly), q4(w * .25), 8); x.fillStyle = '#B8341A'; x.fillRect(q4(px) - 4 + o, q4(ly), 4, 8); x.fillRect(q4(px) + w + o, q4(ly), 4, 8); } }
  function vents(x, t, env) { var y7 = env.sy(env.ZY[7]); if (y7 < -480 || y7 > env.H + 160) return;
    var cv = cache('ti', function () { return titanGrid().bake({ 1: RK, 2: '#FFB02A', 3: '#C83A12', 4: '#8A2410', 5: ['#060203', '#12070A', '#2C100C'] }, { noise: .07, light: 1 }); }),
      hot = cache('tih', function () { var g = titanGrid(); g.each(function (X, Y, v) { if (v !== 4 && v !== 2 && v !== 3) return 0; }); return g.bake({ 2: '#FFF0A8', 3: '#FF7A2A', 4: '#FF7A2A' }); });
    var oy = q4(y7 - 118), c = t % 6400, roar = c < 1500 ? Math.sin(c / 1500 * Math.PI) : 0, pu = .5 + .5 * Math.sin(t / 380), k, mx = 240, my = oy + 388, fy0 = oy + 432, fy1 = y7 + 436, fw = q4(76 + roar * 28);
    env.glow(x, 250, oy + 300, 900, '#FF3A0A', .22 + roar * .25);
    blit(x, cv, 0, oy); blit(x, hot, 0, oy, cl(.35 + .45 * pu + roar * .6));
    for (k = 0; k < 9; k++) { var fx = 70 + k * 36; B(x, (Math.floor(t / 90 + k) % 3) ? HOT[1] : HOT[2], fx, oy + 404 + (k % 2) * 8, 28, 24 - (k % 2) * 8); }
    fall(x, t, 320 - (fw - 76) / 2, fy0, fy1, fw); B(x, HOT[2], 300, fy0 - 12, 124, 16);
    for (k = 0; k < 8; k++) { var sp = ((t / 700 + hs(k, 2)) % 1); x.globalAlpha = 1 - sp; B(x, HOT[k % 3], 356 + (hs(k, 3) - .5) * 260 * sp, fy1 - 8 - Math.sin(sp * Math.PI) * 90 * hs(k, 4), 8, 8); } x.globalAlpha = 1;
    var ef = hs(Math.floor(t / 70), 3) < .12 ? .6 : 1; env.glow(x, 130, oy + 240, (210 + pu * 50 + roar * 120) * ef, HOT[1], .95); env.glow(x, 320, oy + 236, (210 + pu * 50 + roar * 120) * ef, HOT[1], .95); B(x, '#FFFFFF', 108, oy + 232, 40, 8); B(x, '#FFFFFF', 296, oy + 232, 44, 8);
    env.glow(x, mx, my, 520 + roar * 200, HOT[0], .8); env.glow(x, 356, (fy0 + fy1) / 2, 420, HOT[0], .55); env.glow(x, 356, fy1, 300 + Math.sin(t / 150) * 30, '#FFD24A', .8);
    for (k = 0; k < 12; k++) { var bp = (c - k * 45) / 2600; if (bp <= 0 || bp >= 1 || c > 3600) continue; var vx = 380 + hs(k, 5) * 620, bx = 400 + vx * bp, by = my - 20 - (260 + hs(k, 6) * 320) * bp + 760 * bp * bp, s = 8 + (k % 3) * 8; B(x, '#2C100C', bx, by, s, s); B(x, HOT[2], bx, by, s, 4); B(x, HOT[0], bx, by + 4, 4, s - 4); B(x, HOT[1], bx - 12, by - 8 + bp * 30, 8, 4); B(x, HOT[0], bx - 24, by - 14 + bp * 50, 4, 4); env.glow(x, bx + s / 2, by + s / 2, 90, HOT[0], .7); }
    for (k = 0; k < 8; k++) { var sm = ((t / 4200 + k / 8) % 1), sz = 8 + Math.floor(sm * 3) * 8, hx2 = k % 2 ? 40 : 330; x.globalAlpha = (1 - sm) * .4; B(x, k % 3 ? '#1A0A0C' : '#3A1612', hx2 + Math.sin(sm * 5 + k) * 20, oy - 6 - sm * 120, sz, sz); } x.globalAlpha = 1;
    for (k = 0; k < 10; k++) { var ep = ((t / (1500 + k * 210) + hs(k, 9)) % 1); x.globalAlpha = 1 - ep; B(x, k % 2 ? '#FFD24A' : '#FF5A2A', 60 + hs(k, 10) * 380 + Math.sin(ep * 8 + k) * 20, oy + 380 - ep * 420, 4, k % 3 ? 4 : 8); } x.globalAlpha = 1; }

  // ---------- 8 THE GRAVEYARD: the ghost of a whale ----------
  var BN = ['#5A7A74', '#B8D8CC', '#F4FFF8'], T8 = '#8CFFE0';
  function whaleBones() { var g = new Grid(236, 84), i;
    g.poly([[0, 36], [20, 24], [50, 17], [70, 21], [76, 34], [72, 43], [50, 48], [20, 46]], 1); g.poly([[4, 49], [50, 53], [74, 47], [62, 59], [24, 59]], 1); g.ell(56, 30, 6, 5, 2); g.rect(22, 34, 26, 1, 4); g.rect(30, 39, 18, 1, 4);
    for (i = 0; i < 9; i++) g.rect(10 + i * 6, 46, 2, 3, 1);
    for (i = 0; i < 40; i++) { var sx = 78 + i * 3.6, sy = 28 + Math.sin(i / 40 * 2.6) * -8 + i * .22; g.rect(Math.round(sx), Math.round(sy), 3, Math.max(2, 5 - (i > 28 ? 2 : 0)), 1); if (i % 2) g.rect(Math.round(sx), Math.round(sy) - (i < 24 ? 4 : 2), 2, i < 24 ? 4 : 2, 1); }
    for (i = 0; i < 10; i++) { var rx = 84 + i * 8, ry = 26 - Math.sin((i * 2.2) / 40 * 2.6) * 8, Ln = 42 - Math.abs(i - 3) * 3.4; g.curve([[rx, ry], [rx - 4, ry + Ln * .5], [rx + 2, ry + Ln * .85], [rx + 10, ry + Ln]], 3, 1, 1); }
    g.curve([[82, 46], [72, 62], [58, 72], [42, 77]], 3, 2, 1); g.curve([[80, 48], [76, 66], [66, 80]], 2, 1, 1); g.curve([[78, 48], [66, 60], [52, 66]], 2, 1, 1);
    g.curve([[220, 36], [228, 24], [234, 12]], 3, 1, 1); g.curve([[220, 38], [230, 44], [234, 56]], 3, 1, 1); return g.bake({ 1: BN, 2: '#04141A', 4: '#5A7A74' }, { noise: 0 }); }
  function whaleBody() { var g = new Grid(236, 84); g.poly([[0, 40], [16, 20], [56, 8], [110, 5], [160, 13], [200, 27], [220, 34], [220, 40], [190, 50], [150, 60], [100, 67], [60, 65], [24, 60], [4, 50]], 1); g.poly([[214, 36], [236, 6], [228, 36], [236, 62]], 1); g.poly([[70, 56], [38, 82], [62, 78], [84, 62]], 1);
    g.each(function (X, Y, v) { if (v && (X + Y) % 2) return 0; }); return g.bake({ 1: '#3AC8A8' }); }
  function boneFish() { var g = new Grid(18, 9); g.poly([[0, 4], [5, 1], [6, 7]], 1); g.rect(5, 4, 10, 1, 1); for (var i = 0; i < 4; i++) g.rect(7 + i * 2, 2 + (i > 2 ? 1 : 0), 1, 5 - (i > 2 ? 2 : 0), 1); g.poly([[14, 4], [18, 0], [18, 9]], 1); g.set(3, 3, 0); return g.bake({ 1: BN }, { noise: 0 }); }
  function grave(x, t, env) { var yc = env.sy(env.ZY[8] + 250); if (yc < -300 || yc > env.H + 300) return;
    var bones = cache('wb', whaleBones), body = cache('wy', whaleBody), fish = cache('bf', boneFish), gx = 1280 - ((t / 34) % 2900) + 120, gy = yc - 190 + Math.sin(t / 2600) * 26, i, s = x.imageSmoothingEnabled, pu = .5 + .5 * Math.sin(t / 520), off = [];
    if (gx > -1700 && gx < 1300) { env.glow(x, gx + 440, gy + 170, 1100, '#2AA08A', .28);
      x.imageSmoothingEnabled = false; for (i = 0; i < 24; i++) off[i] = q4(gy + Math.sin(t / 700 - i * .32) * (3 + i * 1.7));
      x.globalAlpha = .2 + .06 * pu; for (i = 0; i < 24; i++) x.drawImage(body, i * 10, 0, 10, 84, q4(gx) + i * 40, off[i], 40, 336);
      x.globalAlpha = .86; for (i = 0; i < 24; i++) x.drawImage(bones, i * 10, 0, 10, 84, q4(gx) + i * 40, off[i], 40, 336); x.globalAlpha = 1; x.imageSmoothingEnabled = s;
      var hxp = gx + 470, hyp = off[11] + 170; env.glow(x, hxp, hyp, 330 + pu * 70, T8, .8); B(x, T8, hxp - 16, hyp - 20 - pu * 4, 32, 40 + q4(pu * 8)); B(x, '#EFFFF8', hxp - 8, hyp - 12, 16, 24); B(x, T8, hxp - 8, hyp - 36 - pu * 8, 12, 16); B(x, T8, hxp + 4, hyp - 48 - pu * 12, 8, 12);
      env.glow(x, gx + 224, off[5] + 120, 110, T8, .95); B(x, '#EFFFF8', gx + 216, off[5] + 112, 16, 16); B(x, T8, gx + 232, off[5] + 108, 8, 8);
      for (i = 0; i < 14; i++) { var p = ((t / 2600 + i / 14) % 1); x.globalAlpha = (1 - p) * .8; B(x, i % 3 ? T8 : '#EFFFF8', hxp + p * (300 + hs(i, 1) * 500), hyp - 40 + (hs(i, 2) - .5) * 180 * p + Math.sin(p * 6 + i) * 22, p < .4 ? 8 : 4, p < .4 ? 8 : 4); } x.globalAlpha = 1; }
    for (i = 0; i < 7; i++) { var fx = gx + 960 + i * 86 + hs(i, 3) * 60, fy = gy + 60 + hs(i, 4) * 240 + Math.sin(t / 600 + i * 1.7) * 18; if (fx < -90 || fx > 1300) continue; blit(x, fish, fx, fy, .7); env.glow(x, fx + 36, fy + 18, 90, T8, .35); } }

  // ---------- 9 THE VOID: the black hole ----------
  function planet() { var g = new Grid(46, 46); g.ell(23, 23, 20, 20, 1); g.each(function (X, Y, v) { if (!v) return; if (X > 27 && hs(X, Y) < (X - 26) / 15) return 0; if (((Y + Math.sin(X * .4) * 1.6) | 0) % 8 < 2) return 2; if (Math.hypot(X - 15, Y - 27) < 3.4) return 3; });
    return g.bake({ 1: ['#1E4A6A', '#3A8AAA', '#B0ECF8'], 2: ['#14344E', '#2A6684', '#6AB8D0'], 3: ['#6A2A1E', '#C8603A', '#F0A070'] }, { noise: 0 }); }
  function voidp(x, t, env) { var yc = env.sy(env.ZY[9] + 260); if (yc < -420 || yc > env.H + 420) return;
    var cx = 940, cy = q4(yc), R = 88, tilt = .3, n = 430, i, k, pu = .5 + .5 * Math.sin(t / 900);
    env.glow(x, cx, cy, 1150, '#5A2AE0', .36); env.glow(x, cx, cy, 620, '#FF6AC8', .3 + .08 * pu); env.glow(x, cx - 150, cy + 10, 320, '#FFE0A8', .3);
    for (k = 0; k < 2; k++) for (i = 0; i < 11; i++) { var jy = R + 28 + i * 24, jw = 16 + i * 2, ph = ((Math.floor(i - t / 70) % 5) + 5) % 5; x.globalAlpha = (1 - i / 11) * (ph === 0 ? .75 : .28); B(x, ph === 0 ? '#FFFFFF' : '#A99CFF', cx - jw / 2, cy + (k ? jy : -jy - 24), q4(jw), 24); if (ph === 0) B(x, '#C9B8FF', cx - jw / 2 - 8, cy + (k ? jy : -jy - 24) + 8, q4(jw) + 16, 8); } x.globalAlpha = 1;
    function disc(front) { for (i = 0; i < n; i++) { var u = (Math.floor(hs(i, 1) * 13) + hs(i, 2) * .3) / 13, r = R + 28 + u * u * 330, a = hs(i, 3) * 6.2832 + t * 3.2 / Math.pow(r, 1.5) * 1.6, sn = Math.sin(a), cs = Math.cos(a); if ((sn > 0) !== front) continue; var px = cx + cs * r, py = cy + sn * r * tilt, near = cs < -.2;
      x.fillStyle = r < 136 ? '#FFFFFF' : r < 170 ? (near ? '#FFF6D8' : '#FFD890') : r < 230 ? (near ? '#FFB0DC' : '#E870B8') : r < 310 ? (near ? '#B890FF' : '#8A5AE8') : '#5A3AC0'; var st = Math.abs(sn) > .55 ? 2 : 1; x.fillRect(q4(px), q4(py), (r < 170 ? 16 : r < 260 ? 12 : 8) * st, r < 230 && st === 1 ? 8 : 4); } }
    var rp = (t / 4200) % 1, rr0 = 150 + rp * 520; x.globalAlpha = (1 - rp) * .5; x.fillStyle = '#C9B8FF'; for (i = 0; i < 56; i++) { if (i % 2) continue; var ra0 = i / 56 * 6.2832 + rp; x.fillRect(q4(cx + Math.cos(ra0) * rr0), q4(cy + Math.sin(ra0) * rr0 * .62), 8, 4); } x.globalAlpha = 1;
    disc(false);
    for (i = 0; i < 72; i++) { var an = i / 72 * 6.2832, top = Math.sin(an) < 0, rr = R + (top ? 22 : 12), sh = Math.floor(i + t / 60) % 4; B(x, sh ? '#FFE0A8' : '#FFFFFF', cx + Math.cos(an) * rr - 6, cy + Math.sin(an) * rr - 6, 12, 12); if (top) { B(x, sh === 1 ? '#FFB0DC' : '#E870B8', cx + Math.cos(an) * (rr + 16) - 6, cy + Math.sin(an) * (rr + 16) - 4, 12, 8); if (i % 2) B(x, '#8A5AE8', cx + Math.cos(an) * (rr + 30) - 4, cy + Math.sin(an) * (rr + 30) - 4, 8, 4); } }
    x.fillStyle = '#000000'; for (i = -R; i < R; i += 8) { var hw = q4(Math.sqrt(R * R - (i + 4) * (i + 4))); x.fillRect(cx - hw, cy + i, hw * 2, 8); }
    disc(true);
    var px0 = 170, py0 = yc - 250 + Math.sin(t / 1600) * 8, pc = cache('pl', planet);
    for (i = 0; i < 40; i++) { var ra = i / 40 * 6.2832; if (Math.sin(ra) < 0 && Math.abs(Math.cos(ra)) < .78) B(x, i % 3 ? '#F0D8A0' : '#C8A868', px0 + 92 + Math.cos(ra) * 138 - 4, py0 + 92 + Math.sin(ra) * 34 + Math.cos(ra) * 22, 8, 4); }
    env.glow(x, px0 + 92, py0 + 92, 330, '#3A8AAA', .35); blit(x, pc, px0, py0);
    for (i = 0; i < 40; i++) { var rb = i / 40 * 6.2832; if (Math.sin(rb) >= 0 && Math.cos(rb) < .55) B(x, i % 3 ? '#F0D8A0' : '#FFF2C8', px0 + 92 + Math.cos(rb) * 138 - 4, py0 + 92 + Math.sin(rb) * 34 + Math.cos(rb) * 22, 8, 4); }
    for (i = 0; i < 64; i++) { var p = ((t / 6500 + i / 64 + hs(i, 5) * .02) % 1), q = p * p * .35 + p * .65, sx = (1 - q) * (1 - q) * (px0 + 180) + 2 * q * (1 - q) * 640 + q * q * (cx - 150), sy2 = (1 - q) * (1 - q) * (py0 + 96) + 2 * q * (1 - q) * (yc - 330) + q * q * (cy - 14) + (hs(i, 7) - .5) * 56 * (1 - q), big = i % 9 === 0;
      if (big) { B(x, '#2A6684', sx, sy2, 16, 12); B(x, '#B0ECF8', sx, sy2, 16, 4); } else { x.globalAlpha = .55 + .45 * q; B(x, q > .8 ? '#FFFFFF' : i % 3 ? '#6AB8D0' : '#B0ECF8', sx, sy2, q > .6 ? 12 : 8, 4); x.globalAlpha = 1; } }
    for (i = 0; i < 16; i++) { var sp = ((t / (3600 + hs(i, 8) * 2400) + hs(i, 9)) % 1), a0 = hs(i, 10) * 6.2832; for (k = 0; k < 5; k++) { var e = sp - k * .012; if (e < 0) continue; var rr2 = 640 * (1 - e) * (1 - e) + R + 20, aa = a0 + e * 3.4; x.globalAlpha = e * (1 - k / 5); B(x, k ? '#C9B8FF' : '#FFFFFF', cx + Math.cos(aa) * rr2, cy + Math.sin(aa) * rr2 * .62, 4, 4); } } x.globalAlpha = 1; }

  var PIECES = [wreck, abyss, trench, vents, grave, voidp];
  window.DEEPSETS = {
    draw: function (x, t, env) { x.save(); x.globalAlpha = 1; for (var i = 0; i < 6; i++) PIECES[i](x, t, env); x.restore(); },
    piece: function (z, x, t, env) { if (PIECES[z - 4]) PIECES[z - 4](x, t, env); },
    anchors: { 4: 2160 + 400, 5: 2700 + 440, 6: 3240 + 350, 7: 3780 + 70, 8: 4360 + 250, 9: 4960 + 260 }
  };
})();
