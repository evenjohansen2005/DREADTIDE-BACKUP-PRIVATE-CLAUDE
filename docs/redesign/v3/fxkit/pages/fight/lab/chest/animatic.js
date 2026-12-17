/* THE ANIMATIC (brief 105, Opus 5.5 helper, 2026-12-16). Three reveals as FILMS, one still per SHOT (1280 x 720), each with its ms range,
   what moves, and the bible rule it serves. STILLS ONLY: nothing here animates; every shot is a pure function.
   Films: regular (REGULAR -> COMMON -> D, 2 shots), gold (GOLD -> LEGENDARY -> A, 11 shots), kraken (KRAKEN'S -> CALAMITY -> S, 16 shots).
   Read only (never edited): evo/genome.js + chestgen.js + chestbig.js (the chests: big bake for medium/close, v1 bake for the ladder),
   boards2.js (B2.dressed = the tier dress on m4 weapons; its sea painters are COPIED below), deck-*.png, slice2/hud-card-tide.png (the face),
   shared/people.js (captain + crew).
   Grid: the world is painted on a 640 x 360 ART canvas and shown at 2x (z=1), 4x (z=2) or 6x (z=3) by whole steps; close-up objects are drawn on
   the screen at whole k (4, 6, 8). Light and glow may be smooth; objects may not.
   window.ANIM = { ready, films, shot(film, i) -> canvas 1280x720, caption(shot), sheet(film) -> canvas, errors() } */
(function () {
  'use strict';
  var AW = 640, AH = 360, SW = 1280, SH = 720, R = Math.round, PI = Math.PI, TAU = PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function frac(v) { return v - Math.floor(v); }
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var RGB = {};
  function rgb(h) { if (RGB[h]) return RGB[h]; var n = parseInt(h.slice(1), 16); return (RGB[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  function rgba(h, a) { var c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mixh(h1, h2, u) { var a = rgb(h1), b = rgb(h2); return '#' + [0, 1, 2].map(function (i) { return ('0' + R(lerp(a[i], b[i], u)).toString(16)).slice(-2); }).join(''); }
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  /* ------------------------------------------------ colours */
  var INK = '#05030A', NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9';
  var SEA = { abyss: '#050817', navy: NAVY, navy2: '#111A3C', navy3: '#1A2A55', navy4: '#22386A', tealD: '#0B4F5E', tealM: '#118E92', teal: TEAL, tealL: '#86F2E6', foam: FOAM };
  var LAD = [{ n: 'COMMON', c: '#C8D0DC', d: '#6A7488' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E7A34' }, { n: 'RARE', c: '#4AA0FF', d: '#1E4E8A' }, { n: 'EPIC', c: '#B060FF', d: '#4A2080' },
    { n: 'LEGENDARY', c: '#FFD23C', d: '#A86A10' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#7A0A28' }, { n: 'CALAMITY', c: TEAL, d: NAVY, e: FOAM }];

  /* ------------------------------------------------ canvases */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  /* ------------------------------------------------ pixel primitives (whole art px, no anti-aliasing) */
  function rect(G, x, y, w, h, c) { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(G, x, y, rx, ry, c) { G.fillStyle = c; var n = Math.ceil(ry); for (var dy = -n; dy <= n; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q <= 0) continue; var hw = rx * Math.sqrt(q); if (hw < 0.5) continue; G.fillRect(R(x - hw), R(y + dy), R(x + hw) - R(x - hw), 1); } }
  function disc(G, x, y, r, c) { ell(G, x, y, r, r, c); }
  function fillPoly(G, pts, c) { G.fillStyle = c; var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) G.fillRect(xa, y, xb - xa, 1); } } }
  function thick(G, pts, w, c, w2) {   // a filled polyline (quads + round joints); w2 = end width (taper)
    for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1), wa = lerp(w, w2 === undefined ? w : w2, u0) / 2, wb = lerp(w, w2 === undefined ? w : w2, u1) / 2;
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      fillPoly(G, [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c); if (wa > 1) disc(G, a[0], a[1], wa, c); } }
  /* stepped glow (light may be soft, but we keep it in whole px bands so it sits on the grid) */
  function glow(G, x, y, rx, ry, c, a) { var p = G.globalCompositeOperation; G.globalCompositeOperation = 'lighter'; [[1, 0.12], [0.78, 0.16], [0.55, 0.24], [0.32, 0.4]].forEach(function (s) { ell(G, x, y, rx * s[0], ry * s[0], rgba(c, a * s[1])); }); G.globalCompositeOperation = p; }
  function shade(G, x, y, rx, ry, c, a) { [[1, 0.25], [0.7, 0.3], [0.45, 0.35]].forEach(function (s) { ell(G, x, y, rx * s[0], ry * s[0], rgba(c, a * s[1])); }); }
  /* per-pixel painter: fn(x, y) -> hex | null */
  function paint(G, x0, y0, x1, y1, fn) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(G.canvas.width, Math.ceil(x1)); y1 = Math.min(G.canvas.height, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return;
    var im = G.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data, w = x1 - x0;
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) { var h = fn(x, y); if (!h) continue; var c = rgb(h), o = ((y - y0) * w + (x - x0)) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
    G.putImageData(im, x0, y0); }
  function ring(G, x, y, rx, ry, th, c, a0, a1) { G.fillStyle = c; var put = function (px, py) { G.fillRect(px, py, 1, 1); }; loopPx(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, G, put, function (px, py) { var nx = (px + 0.5 - x) / rx, ny = (py + 0.5 - y) / ry; if (nx * nx + ny * ny > 1) return null;
    var ix = (px + 0.5 - x) / Math.max(0.5, rx - th), iy = (py + 0.5 - y) / Math.max(0.5, ry - th * Math.max(0.5, ry / rx)); if (ix * ix + iy * iy < 1) return null;
    if (a0 !== undefined) { var an = (Math.atan2(ny, nx) + TAU) % TAU, s0 = (a0 + TAU * 4) % TAU, s1 = (a1 + TAU * 4) % TAU; if (s0 < s1 ? (an < s0 || an > s1) : (an < s0 && an > s1)) return null; } return c; }); }
  function loopPx(x0, y0, x1, y1, G, put, fn) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(G.canvas.width, Math.ceil(x1)); y1 = Math.min(G.canvas.height, Math.ceil(y1)); for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) if (fn(x, y)) put(x, y); }
  function blk(G, x, y, s, c) { G.fillStyle = c; G.fillRect(R(x - s / 2), R(y - s / 2), s, s); }
  function rhomb(G, x, y, r, c) { fillPoly(G, [[x, y - r], [x + r * 0.6, y], [x, y + r], [x - r * 0.6, y]], c); }
  function sparkle(G, x, y, r, c, core) { fillPoly(G, [[x, y - r], [x + 1.5, y - 1.5], [x + r, y], [x + 1.5, y + 1.5], [x, y + r], [x - 1.5, y + 1.5], [x - r, y], [x - 1.5, y - 1.5]], c); if (core) rect(G, x - 1, y - 1, 2, 2, core); }
  /* the night sky + sea of the CALAMITY (navy bands, flat; hz = the horizon, tilt = the ship heeling) */
  var SKYN = ['#020309', '#04060F', '#060918', '#080D20', '#0B1026', '#0E1430', '#121A3A'];
  function hzAt(hz, tilt, x) { return hz + (x - 320) * tilt; }
  function nightSky(hz, tilt, stars) { for (var x = 0; x < AW; x++) { var h = hzAt(hz, tilt, x); for (var k = 0; k < SKYN.length; k++) { var y0 = R(h * k / SKYN.length), y1 = R(h * (k + 1) / SKYN.length); rect(X, x, y0, 1, y1 - y0 + 1, SKYN[k]); } }
    for (var i = 0; i < (stars === undefined ? 40 : stars); i++) { var sx = hash(i, 3, 9) * AW, sy = hash(i, 4, 9) * (hzAt(hz, tilt, sx) - 24); if (sy > 4) rect(X, sx, sy, 1, 1, i % 5 ? '#3A4670' : '#8A9AC8'); } }
  function nightSea(hz, tilt, y1, glints) { for (var x = 0; x < AW; x++) { var h = R(hzAt(hz, tilt, x)); rect(X, x, h, 1, y1 - h, SEA.navy); rect(X, x, h, 1, 1, SEA.navy4); }
    for (var i = 0; i < (glints === undefined ? 70 : glints); i++) { var gx = hash(i, 7, 2) * AW, gy0 = hzAt(hz, tilt, gx), gy = gy0 + 3 + Math.pow(hash(i, 8, 2), 1.6) * (y1 - gy0 - 3), w = 4 + R(hash(i, 9, 2) * 10 * (gy - gy0) / 40); rect(X, gx, gy, Math.min(w, 22), 1, i % 4 ? SEA.navy3 : SEA.navy4); } }
  function moon(G, x, y, r, col) { col = col || ['#3A5878', '#9CC0CC', '#D4ECEC', '#F4FFFC'];
    glow(G, x, y, r * 2.6, r * 2.6, col[2], 0.35); disc(G, x, y, r + 1, INK); disc(G, x, y, r, col[1]); disc(G, x - r * 0.12, y - r * 0.12, r * 0.86, col[2]); disc(G, x - r * 0.3, y - r * 0.3, r * 0.35, col[3]);
    [[0.3, 0.2, 0.18], [-0.25, 0.35, 0.12], [0.1, -0.4, 0.1], [0.45, -0.15, 0.08]].forEach(function (k) { disc(G, x + k[0] * r, y + k[1] * r, k[2] * r, col[1]); }); }

  /* ================================================ SEA PAINTERS (CALAMITY) */
  /* THE MAELSTROM: a log spiral seen at a low angle; open 0..1; the eye glows from the abyss */
  var DIM = { '#E8FFF9': '#19D3C5', '#86F2E6': '#118E92', '#19D3C5': '#118E92' };
  function maelstrom(G, cx, cy, rx, ry, open, rot, hz, tilt, dim) {
    var g = 0.42 * open, f0 = mael0(cx, cy, rx, ry, open, rot, hz, tilt, g);
    paint(G, cx - rx * 1.1, cy - ry * 1.1, cx + rx * 1.1, cy + ry * 1.1, dim ? function (x, y) { var h = f0(x, y), r2 = Math.hypot((x - cx) / rx, (y - cy) / ry); return h && r2 > 0.25 ? (DIM[h] || h) : h; } : f0); }
  function mael0(cx, cy, rx, ry, open, rot, hz, tilt, g) {
    return (function (x, y) {
      if (hz !== undefined && y < hzAt(hz, tilt || 0, x) + 2) return null;
      var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = Math.sqrt(nx * nx + ny * ny); if (r > 1.1) return null;
      var th = Math.atan2(ny, nx), s = frac(3 * th / TAU - 2.4 * Math.log(Math.max(r, 0.03)) + rot), arm = 0.16 + 0.12 * open;
      if (r > 1) return (s < arm * 0.8 && open > 0.4) ? SEA.navy4 : null;
      if (r < g * 0.16) return FOAM; if (r < g * 0.3) return SEA.tealL; if (r < g * 0.5) return s < 0.5 ? SEA.teal : SEA.tealL; if (r < g * 0.75) return s < arm * 1.6 ? SEA.teal : SEA.tealM;
      if (r < g) return s < arm * 1.4 ? SEA.tealM : SEA.tealD;
      var deep = r < 0.55 ? (open > 0.5 ? SEA.tealD : SEA.navy3) : r < 0.8 ? SEA.navy3 : SEA.navy2;
      if (s < arm) return open > 0.55 ? (r > 0.78 ? FOAM : r > 0.45 ? SEA.tealL : SEA.teal) : (open > 0.25 ? SEA.navy4 : SEA.navy3);
      if (s < arm + 0.07) return open > 0.55 ? SEA.teal : SEA.navy4;
      return deep; }); }
  /* a twisting column of water from the eye up to the chest */
  function column(G, cx, ybot, ytop, w0, w1, rot) {
    paint(G, cx - w0 - 8, ytop, cx + w0 + 8, ybot, function (x, y) { var u = (y - ytop) / (ybot - ytop), w = lerp(w1, w0, u * u), c0 = cx + Math.sin(y / 15 + rot) * 3 * u, dx = x + 0.5 - c0; if (Math.abs(dx) > w) return null;
      if (Math.abs(dx) > w - 2) return SEA.tealD; var s = frac(dx / w * 0.55 + y / 13 + rot); if (u > 0.75) return s < 0.25 ? SEA.teal : SEA.tealM;
      return s < 0.14 ? SEA.tealL : s < 0.38 ? SEA.teal : s < 0.75 ? SEA.tealM : SEA.tealD; }); }
  function spray(G, x, y, n, rad, seed, cols, up) { for (var i = 0; i < n; i++) { var a = (up ? -PI / 2 : 0) + (hash(i, seed, 1) - 0.5) * (up ? 2.6 : TAU), d = rad * (0.35 + 0.65 * hash(i, seed, 2)), s = hash(i, seed, 3) < 0.4 ? 3 : 2;
    blk(G, x + Math.cos(a) * d, y + Math.sin(a) * d * (up ? 1 : 0.6), s, cols[i % cols.length]); } }
  /* THE WALL OF WATER: top profile + body; mx/my/mr = the moon seen through it */

  /* copied from boards2.js (read only there): THE WALL OF WATER */
  function wallTop(x, hz, h, crestX) { var b = 0.82 + 0.18 * Math.sin(x / 70 + 1.3) - 0.1 * Math.abs((x - crestX) / 320); return hz - h * clamp(b, 0.3, 1); }
  function wall(G, hz, h, crestX, moonP, chestGlow, dim) { var FM = dim ? SEA.tealL : FOAM;
    paint(G, 0, hz - h - 10, AW, hz + 2, function (x, y) { var top = wallTop(x, hz, h, crestX); if (y < top) return null; var d = y - top, rel = (y - top) / (hz - top + 1);
      if (d < 3) return FM; if (d < 6) return (x + y) % 9 < 5 ? FM : SEA.tealL; if (d < 10) return SEA.tealL;
      if (moonP) { var mx = (x + 0.5 - moonP[0]) / moonP[2], my = (y + 0.5 - moonP[1]) / moonP[2], mr = mx * mx + my * my; if (mr < 1) return mr < 0.55 ? SEA.tealL : SEA.teal; if (mr < 1.9) return SEA.tealM; }
      if (chestGlow) { var cx2 = (x + 0.5 - chestGlow[0]) / chestGlow[2], cy2 = (y + 0.5 - chestGlow[1]) / (chestGlow[2] * 0.9), cr = cx2 * cx2 + cy2 * cy2; if (cr < 1) return cr < 0.45 ? SEA.tealL : SEA.teal; if (cr < 1.8) return SEA.tealM; }
      var streak = hash(Math.floor(x / 4), 3, 1) > 0.8 && frac((y + x * 0.2) / 40) < 0.5;
      if (rel < 0.07) return SEA.teal; if (rel < 0.2) return streak ? SEA.teal : SEA.tealM; if (rel < 0.45) return streak ? SEA.tealM : SEA.tealD; if (rel < 0.7) return streak ? SEA.tealD : SEA.navy3; return streak ? SEA.navy3 : SEA.navy2; });
    /* the curling lip: foam teeth leaning back toward the ship */
    for (var x = 8; x < AW; x += 13) { var t = wallTop(x, hz, h, crestX), k = hash(x, 5, 5); fillPoly(G, [[x - 5, t + 2], [x + 6 + k * 6, t - 7 - k * 8], [x + 5, t + 3]], FM); }
  }

  /* ================================================ MY CODE (brief 105) */
  var A = cv(AW, AH), X = A.getContext('2d'), S = cv(SW, SH), V = S.getContext('2d');
  var IMG = {}, me = null, crew = [], HANDS = {}, FACE = {};
  var GOLD = '#FFD23C', GOLDL = '#FFF2A8', GRADE = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  var CAPX = 150, FEET = 252;
  var TYPES = [{ n: 'REGULAR', c: '#C8D0DC' }, { n: 'GOLD', c: GOLD }, { n: 'ICEBOUND', c: '#8CC2F8' }, { n: 'RUBY', c: '#FF2E63' }, { n: 'DEEP-SEA', c: '#86F2E0' }, { n: "KRAKEN'S", c: TEAL }];
  function seed(i) { return GENOME.parse(GENOME.seeds[i]); }

  /* ---------- the world on the art canvas */
  function deckLayer(tint, a) { var k = 'd' + tint + a; if (IMG[k]) return IMG[k]; var c = cv(AW, AH), g = c.getContext('2d'); g.drawImage(IMG.us, 0, 0); g.drawImage(IMG.deck, 0, 0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(tint, a); g.fillRect(0, 0, AW, AH); } return (IMG[k] = c); }
  function dusk(tint, a) { X.drawImage(IMG.sky, 0, 0); if (tint) { X.fillStyle = rgba(tint, a); X.fillRect(0, 0, AW, 222); } }
  function night(hz, tilt, stars) { nightSky(hz, tilt, stars); nightSea(hz, tilt, AH, 40); }
  function deck(tint, a) { X.drawImage(deckLayer(tint || '', a || 0), 0, 0); }
  function captain(G, x, feet, anim, tick, k) { PEOPLE.draw(G, me, x, feet, { size: 'stage', anim: anim || 'idle', tick: tick || 0, noWeapon: true, k: k || 1 }); }
  function lastTick(anim) { return Math.max(0, PEOPLE.len(me, anim) - 1); }
  function hand(anim, tick) {   /* copied from boards2.js: the captain with and without his cutlass gives the grip + angle */
    var key = anim + tick; if (HANDS[key]) return HANDS[key];
    var a = cv(200, 150), b = cv(200, 150);
    PEOPLE.draw(a.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick });
    PEOPLE.draw(b.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick, noWeapon: true });
    var da = a.getContext('2d').getImageData(0, 0, 200, 150).data, db = b.getContext('2d').getImageData(0, 0, 200, 150).data, pts = [];
    for (var i = 0; i < da.length; i += 4) if (da[i + 3] > 100 && (db[i + 3] < 100 || da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2])) pts.push([(i / 4) % 200, Math.floor(i / 800)]);
    var res = { dx: 10, dy: -30, ang: 30 };
    if (pts.length > 4) { var g = pts[0], bd = 1e9; pts.forEach(function (q) { var d = (q[0] - 100) * (q[0] - 100) + (q[1] - 110) * (q[1] - 110); if (d < bd) { bd = d; g = q; } });
      var tip = g, fd = -1; pts.forEach(function (q) { var d = (q[0] - g[0]) * (q[0] - g[0]) + (q[1] - g[1]) * (q[1] - g[1]); if (d > fd) { fd = d; tip = q; } });
      res = { dx: g[0] - 100, dy: g[1] - 140, ang: Math.atan2(tip[0] - g[0], -(tip[1] - g[1])) * 180 / PI }; }
    return (HANDS[key] = res); }

  /* ---------- camera: whole-step zoom of the art canvas onto the screen (z=1 -> 2 px, z=2 -> 4 px, z=3 -> 6 px per art px) */
  function cam(z, cx, cy) { z = z || 1; var k = 2 * z, w = Math.ceil(SW / k), h = Math.ceil(SH / k), sx = clamp(R(cx - w / 2), 0, AW - w), sy = clamp(R(cy - h / 2), 0, AH - h);
    V.imageSmoothingEnabled = false; V.drawImage(A, sx, sy, w, h, 0, 0, w * k, h * k); return { k: k, sx: sx, sy: sy, at: function (ax, ay) { return [(ax - sx) * k, (ay - sy) * k]; } }; }

  /* ---------- canvas helpers */
  function tinted(src, col) { var c = cv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function outlined(src, col, n) { var c = cv(src.width + 2 * n, src.height + 2 * n), g = c.getContext('2d'), t = tinted(src, col);
    for (var dy = -n; dy <= n; dy++) for (var dx = -n; dx <= n; dx++) if (Math.abs(dx) + Math.abs(dy) <= n) g.drawImage(t, n + dx, n + dy); g.drawImage(src, n, n); return c; }
  function put(G, src, x, y, k) { G.imageSmoothingEnabled = false; G.drawImage(src, R(x), R(y), src.width * k, src.height * k); }
  /* a sprite painted at art px with an ink outline added around it */
  function sprite(w, h, fn) { var c = cv(w, h); fn(c.getContext('2d')); var o = outlined(c, INK, 1); o.ox = 1; return o; }
  function vignette(a, col) { var g = V.createRadialGradient(SW / 2, SH / 2, SH * 0.3, SW / 2, SH / 2, SW * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col || 'rgba(3,2,8,' + a + ')'); V.fillStyle = g; V.fillRect(0, 0, SW, SH); }
  function dimAll(a, col) { V.fillStyle = rgba(col || '#05030A', a); V.fillRect(0, 0, SW, SH); }
  function letterbox(h) { V.fillStyle = '#000'; V.fillRect(0, 0, SW, h); V.fillRect(0, SH - h, SW, h); }
  function sglow(x, y, r, col, a) { var g = V.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.45, rgba(col, a * 0.45)); g.addColorStop(1, rgba(col, 0)); V.save(); V.globalCompositeOperation = 'lighter'; V.fillStyle = g; V.fillRect(x - r, y - r, 2 * r, 2 * r); V.restore(); }
  /* filled speed rays (each wedge >= 6 px wide at its thin end; no thin lines) */
  function rays(G, cx, cy, n, r0, r1, col, a, seedN) { G.save(); G.fillStyle = rgba(col, a); for (var i = 0; i < n; i++) { var an = (i + hash(i, seedN || 1, 2) * 0.6) / n * TAU, w = 0.02 + hash(i, seedN || 1, 3) * 0.035, rr0 = r0 * (0.8 + hash(i, 5, seedN || 1) * 0.5);
    G.beginPath(); G.moveTo(cx + Math.cos(an - w) * rr0, cy + Math.sin(an - w) * rr0); G.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); G.lineTo(cx + Math.cos(an + w) * rr0, cy + Math.sin(an + w) * rr0); G.fill(); } G.restore(); }

  /* ---------- words (screen px) */
  function word(s, x, y, size, fill, o) { o = o || {}; V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = o.align || 'center'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round';
    if (o.alpha !== undefined) V.globalAlpha = o.alpha;
    V.strokeStyle = o.ink || INK; V.lineWidth = o.edge ? 18 : (o.lw || Math.max(8, size / 8)); V.strokeText(s, x, y + (o.drop || Math.max(4, size / 16))); V.strokeText(s, x, y);
    if (o.edge) { V.strokeStyle = o.edge; V.lineWidth = 8; V.strokeText(s, x, y); }
    V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }
  function tierWord(t, x, y, size, o) { var L = LAD[t]; o = o || {}; if (t === 6) { o.edge = FOAM; o.ink = NAVY; } word(o.text || L.n, x, y, size, L.c, o); }

  /* ================================================ CHESTS */
  var BIG = {}, V1 = {};
  function big(i) { return BIG[i] || (BIG[i] = CHESTBIG.bake(seed(i))); }
  function small(i) { return V1[i] || (V1[i] = CHESTGEN.bakeV1(seed(i))); }
  /* the big chest at whole scale m on G; floor at (cx, fy). o.lift = lid lifted by n art px; o.leak = colour of light in the seam; o.dx = shake */
  function chestAt(G, i, cx, fy, m, o) { o = o || {}; var B = big(i), top = B.body.top, ox = R(cx - B.FX * m + (o.dx || 0) * m), oy = R(fy - B.FY * m), lift = o.lift || 0, bb = B.bbox;
    G.imageSmoothingEnabled = false;
    if (lift > 0) { /* the open mouth: dark inside, then the light */
      var mx0 = ox + (bb.x0 + 3) * m, mx1 = ox + (bb.x1 - 3) * m, my = oy + top * m;
      G.fillStyle = INK; G.fillRect(mx0, my - lift * m, mx1 - mx0, lift * m + 4 * m); }
    G.drawImage(B.cv, 0, top, B.NW, B.NH - top, ox, oy + top * m, B.NW * m, (B.NH - top) * m);
    if (o.leak && lift > 0) { G.fillStyle = o.leak; G.fillRect(ox + (bb.x0 + 4) * m, oy + top * m - 2 * m, (bb.x1 - bb.x0 - 8) * m, 2 * m); }
    G.drawImage(B.cv, 0, 0, B.NW, top, ox, oy - lift * m, B.NW * m, top * m);
    if (o.leak && !lift) { G.fillStyle = o.leak; G.fillRect(ox + (bb.x0 + 3) * m, oy + (top - 1) * m, (bb.x1 - bb.x0 - 6) * m, m * 2); }
    return { x0: ox + bb.x0 * m, x1: ox + bb.x1 * m, y0: oy + bb.y0 * m - lift * m, y1: oy + bb.y1 * m, top: oy + top * m, lock: lockOf(B, ox, oy, m) }; }
  function lockOf(B, ox, oy, m) { var a = B.anchors.filter(function (q) { return q.name === 'lock' || q.name === 'eye' || q.name === 'pearl'; })[0]; if (!a) return [ox + B.FX * m, oy + (B.body.top + 10) * m]; return [ox + a.x * m, oy + a.y * m]; }
  function shadowOn(G, cx, fy, w, m) { G.fillStyle = 'rgba(5,3,10,0.45)'; G.fillRect(R(cx - w / 2), R(fy - m), R(w), 2 * m); G.fillRect(R(cx - w / 2 + 3 * m), R(fy + m), R(w - 6 * m), m); }
  /* a light pillar out of an open chest (smooth light: allowed), with a solid core >= 6 px */
  function pillar(x0, x1, ybase, ytop, col, a, core) { V.save(); V.globalCompositeOperation = 'lighter'; var spread = (x1 - x0) * 0.35, g = V.createLinearGradient(0, ybase, 0, ytop); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
    V.fillStyle = g; V.beginPath(); V.moveTo(x0, ybase); V.lineTo(x0 - spread, ytop); V.lineTo(x1 + spread, ytop); V.lineTo(x1, ybase); V.fill();
    if (core) { var cxm = (x0 + x1) / 2, cw = Math.max(6, R((x1 - x0) * 0.11) * 2), g2 = V.createLinearGradient(0, ybase, 0, ytop); g2.addColorStop(0, rgba(core, 0.95)); g2.addColorStop(1, rgba(core, 0)); V.fillStyle = g2; V.fillRect(R(cxm - cw / 2), ytop, cw, ybase - ytop); }
    V.restore(); }

  /* ---------- THE LADDER: the six chests as a row of real (v1) chests; the arriving one lights its place */
  function ladder(lit, o) { o = o || {}; var k = o.k || 2, gap = o.gap || 26, y = o.y || 18, cells = [], tot = 0;
    for (var i = 0; i < 6; i++) { var B = small(i), bb = B.bbox, w = (bb.x1 - bb.x0 + 2) * k; cells.push({ B: B, w: w, h: (bb.y1 - bb.y0 + 2) * k }); tot += w + (i ? gap : 0); }
    var x = R((SW - tot) / 2 / 2) * 2, hmax = Math.max.apply(null, cells.map(function (c) { return c.h; })), base = y + hmax;
    if (!o.bare) { V.fillStyle = 'rgba(5,3,10,0.62)'; V.fillRect(x - 24, y - 10, tot + 48, hmax + (o.names ? 54 : 22)); }
    cells.forEach(function (c, i) { var bb = c.B.bbox, src = c.B.cv, dx = x - (bb.x0 - 1) * k, dy = base - (bb.y1 + 1) * k, cx = x + c.w / 2;
      var crop = cv(bb.x1 - bb.x0 + 2, bb.y1 - bb.y0 + 2); crop.getContext('2d').drawImage(src, -(bb.x0 - 1), -(bb.y0 - 1));
      if (i === lit) { sglow(cx, base - c.h / 2, c.w * (o.big ? 1.3 : 0.9), TYPES[i].c, 0.75); put(V, outlined(crop, TYPES[i].c, 1), x - k, base - c.h - k, k); }
      else if (i < lit) put(V, outlined(tinted(crop, '#2A2438'), rgba(TYPES[i].c, 0.7), 1), x - k, base - c.h - k, k);
      else put(V, outlined(tinted(crop, '#0C0A14'), '#2A2640', 1), x - k, base - c.h - k, k);
      if (o.names) { var on = i === lit; word(on ? TYPES[i].n : (i > lit ? '?' : TYPES[i].n), cx, base + 38, on ? 32 : 24, on ? TYPES[i].c : '#5A5470', { lw: 6, drop: 3 }); }
      if (i === lit && !o.noRank) word((i + 1) + ' / 6', cx, base + (o.names ? 72 : 30), 26, '#F4ECD8', { lw: 6, drop: 3 });
      x += c.w + gap; });
  }

  /* ---------- THE RARITY CLIMB: seven gems up the right edge; the current one big, the next one dark */
  function gemShape(x, y, r, fill, edge) { V.fillStyle = edge || INK; V.beginPath(); V.moveTo(x, y - r - 6); V.lineTo(x + r * 0.8 + 6, y); V.lineTo(x, y + r + 6); V.lineTo(x - r * 0.8 - 6, y); V.fill();
    V.fillStyle = fill; V.beginPath(); V.moveTo(x, y - r); V.lineTo(x + r * 0.8, y); V.lineTo(x, y + r); V.lineTo(x - r * 0.8, y); V.fill(); }
  function climb(cur, o) { o = o || {}; var x = o.x || 1196, y0 = o.y0 || 610, step = o.step || 74;
    V.fillStyle = 'rgba(5,3,10,0.55)'; V.fillRect(x - 46, y0 - step * 6 - 50, 92, step * 6 + 100);
    for (var t = 0; t < 7; t++) { var y = y0 - t * step, L = LAD[t];
      if (t < cur) { gemShape(x, y, 18, L.c); V.fillStyle = 'rgba(255,255,255,0.5)'; V.fillRect(x - 6, y - 12, 6, 6); }
      else if (t === cur) { sglow(x, y, 110, t === 6 ? TEAL : L.c, 0.8); gemShape(x, y, 30, L.c, t === 6 ? FOAM : INK); if (t === 6) gemShape(x, y, 18, NAVY); V.fillStyle = 'rgba(255,255,255,0.7)'; V.fillRect(x - 10, y - 20, 8, 8);
        if (!o.noWord) tierWord(t, x - 70, y + 20, o.size || 64, { align: 'right' }); }
      else if (t === cur + 1 && o.crack) { gemShape(x + (o.shake || 0), y, 18, '#140F22', '#3A3450'); V.fillStyle = LAD[t].c; V.beginPath(); V.moveTo(x - 4, y - 18); V.lineTo(x + 6, y - 2); V.lineTo(x - 2, y + 2); V.lineTo(x + 4, y + 18); V.lineTo(x - 6, y + 4); V.lineTo(x + 2, y); V.closePath(); V.fill(); sglow(x, y, 60, LAD[t].c, 0.5); }
      else gemShape(x, y, 16, '#140F22', '#2A2640'); }
  }

  /* ================================================ FACES (the skill-card portrait style: slice2/hud-card-tide.png) */
  function face(mood) { if (FACE[mood]) return FACE[mood]; var c = cv(60, 58), g = c.getContext('2d'); g.drawImage(IMG.card, -10, -8);
    var skin = '#E8B48A', skinD = '#C87048', W = '#F4FFFC', inkc = '#0A1020', iris = mood === 'cal' ? '#19D3C5' : '#3EB4A8';
    function eye(x0, w) { rect(g, x0 - 1, 30, w + 2, 12, skin); rect(g, x0, 30, w, 11, inkc); rect(g, x0 + 1, 31, w - 2, 9, W); rect(g, x0 + R(w / 2) - 1, 34, 3, 3, iris); rect(g, x0 + R(w / 2), 35, 1, 1, inkc); rect(g, x0 + 1, 31, 2, 2, '#FFFFFF'); }
    if (mood !== 'calm') { eye(20, 9); eye(41, 8); /* brows jump up */ rect(g, 19, 27, 11, 2, inkc); rect(g, 40, 27, 10, 2, inkc); }
    if (mood === 'shock' || mood === 'cal') { rect(g, 31, 45, 6, 5, inkc); rect(g, 32, 46, 4, 3, '#8A2A2A'); /* sweat */ rect(g, 52, 28, 3, 4, '#BFE8FF'); rect(g, 51, 31, 5, 4, '#BFE8FF'); rect(g, 52, 32, 2, 2, '#FFFFFF'); }
    if (mood === 'grin') { rect(g, 27, 45, 14, 4, inkc); rect(g, 28, 45, 12, 2, '#FFFFFF'); }
    if (mood === 'grit') { rect(g, 27, 45, 14, 4, inkc); rect(g, 28, 46, 12, 2, '#F4FFFC'); for (var i = 29; i < 40; i += 3) rect(g, i, 46, 1, 2, inkc); rect(g, 52, 28, 3, 4, '#BFE8FF'); rect(g, 51, 31, 5, 4, '#BFE8FF'); }
    return (FACE[mood] = c); }
  /* a slanted manga cut-in panel; content(x, y, w, h) draws inside the clip */
  function panel(x, y, w, h, slant, rim, bg, content) { function path(p) { V.beginPath(); V.moveTo(x + slant - p, y - p); V.lineTo(x + w + p, y - p); V.lineTo(x + w - slant + p, y + h + p); V.lineTo(x - p, y + h + p); V.closePath(); }
    V.save(); path(10); V.fillStyle = INK; V.fill(); path(6); V.fillStyle = rim; V.fill(); path(0); V.fillStyle = bg; V.fill(); V.clip();
    rays(V, x + w / 2, y + h / 2, 22, 30, w, '#FFFFFF', 0.08, 7); content(x, y, w, h); V.restore(); }
  function facePanel(x, y, w, h, mood, rim, bg, k) { panel(x, y, w, h, 40, rim, bg, function () { var f = face(mood); k = k || 5; put(V, f, x + w / 2 - 30 * k, y + h / 2 - 31 * k + 10, k); }); }
  function crewPanel(x, y, w, h, who, rim, bg, k) { panel(x, y, w, h, 40, rim, bg, function () { k = k || 7; PEOPLE.draw(V, who, x + w / 2 - 14 * k, y + h / 2 - 15 * k, { size: 'bust', k: k }); }); }

  /* ================================================ WEAPONS (B2.dressed = the tier dress on any m4 weapon) */
  function wpn(G, id, x, y, ang, tier, m) { var d = B2.dressed(M4ART[id], ang, tier, 0); G.imageSmoothingEnabled = false; G.drawImage(d.c, R(x - d.gx * m), R(y - d.gy * m), d.c.width * m, d.c.height * m); return d; }
  function wpnSil(G, id, x, y, ang, m, col, rim) { var d = B2.dressed(M4ART[id], ang, 0, 0), r = M4.raster(M4ART[id], ang, 0, 0, false), c = outlined(tinted(r.c, col), rim, 1);
    G.imageSmoothingEnabled = false; G.drawImage(c, R(x - (r.ox + 1) * m), R(y - (r.oy + 1) * m), c.width * m, c.height * m); }

  /* ================================================ THE TEST CUT: seven targets, one per grade (F rope .. S iron cannon) */
  var WOOD = ['#4e2c16', '#76461f', '#a0662e', '#d29a5a'], IRON = ['#2c2f38', '#474c57', '#6e7480', '#b4bac2'], BRONZE = ['#6a3a10', '#a8661c', '#e0a040', '#ffe08a'], ROPE = ['#6a4a1e', '#a07a40', '#d4b070'];
  var TGT = {}, TX = [232, 272, 314, 356, 400, 446, 520], TFY = 262;
  function mkTargets() {
    TGT[0] = sprite(22, 46, function (g) { rect(g, 2, 2, 4, 44, WOOD[1]); rect(g, 2, 2, 1, 44, WOOD[2]); rect(g, 2, 2, 20, 4, WOOD[1]); rect(g, 2, 2, 20, 1, WOOD[3]);
      for (var y = 6; y < 38; y++) { rect(g, 16, y, 3, 1, (y >> 1) % 2 ? ROPE[1] : ROPE[2]); rect(g, 18, y, 1, 1, ROPE[0]); } rect(g, 15, 37, 5, 4, ROPE[1]); rect(g, 15, 37, 5, 1, ROPE[2]); });
    TGT[1] = sprite(22, 28, function (g) { for (var y = 0; y < 28; y++) { var w = R(18 + 3 * Math.sin(PI * y / 27)), x0 = R(11 - w / 2); rect(g, x0, y, w, 1, WOOD[1]); rect(g, x0, y, 3, 1, WOOD[2]); rect(g, x0 + w - 3, y, 3, 1, WOOD[0]); }
      [3, 12, 23].forEach(function (y) { rect(g, 0, y, 22, 2, IRON[1]); rect(g, 0, y, 22, 1, IRON[2]); }); for (var x = 6; x < 18; x += 5) rect(g, x, 0, 1, 28, WOOD[0]); });
    TGT[2] = sprite(26, 26, function (g) { rect(g, 0, 0, 26, 26, WOOD[1]); rect(g, 0, 0, 26, 3, WOOD[2]); rect(g, 0, 23, 26, 3, WOOD[0]); rect(g, 0, 0, 3, 26, WOOD[2]); rect(g, 23, 0, 3, 26, WOOD[0]);
      for (var i = 3; i < 23; i++) { rect(g, i, i, 3, 1, WOOD[2]); rect(g, 25 - i - 2, i, 3, 1, WOOD[0]); } rect(g, 3, 12, 20, 1, WOOD[0]); });
    TGT[3] = sprite(16, 48, function (g) { rect(g, 2, 0, 12, 48, WOOD[1]); rect(g, 2, 0, 3, 48, WOOD[2]); rect(g, 11, 0, 3, 48, WOOD[0]); rect(g, 2, 0, 12, 2, WOOD[3]);
      [10, 30].forEach(function (y) { for (var k = 0; k < 6; k++) { rect(g, 1, y + k, 14, 1, k % 2 ? ROPE[1] : ROPE[2]); } }); });
    TGT[4] = sprite(30, 38, function (g) { rect(g, 13, 0, 4, 4, IRON[2]); rect(g, 12, 4, 6, 2, IRON[1]); rect(g, 13, 6, 4, 28, IRON[1]); rect(g, 13, 6, 1, 28, IRON[3]); rect(g, 6, 8, 18, 3, IRON[1]); rect(g, 6, 8, 18, 1, IRON[2]);
      for (var x = 0; x < 30; x++) { var y = R(30 + 6 * Math.cos((x - 15) / 15 * PI / 2) * -1 + 6); rect(g, x, y - 2, 1, 4, IRON[1]); rect(g, x, y - 2, 1, 1, IRON[2]); } rect(g, 0, 24, 4, 6, IRON[1]); rect(g, 26, 24, 4, 6, IRON[1]); rect(g, 0, 24, 1, 6, IRON[3]); });
    TGT[5] = sprite(30, 40, function (g) { rect(g, 2, 0, 3, 40, WOOD[1]); rect(g, 25, 0, 3, 40, WOOD[0]); rect(g, 2, 0, 26, 3, WOOD[1]); rect(g, 2, 0, 26, 1, WOOD[3]); rect(g, 14, 3, 2, 4, IRON[1]);
      for (var y = 7; y < 31; y++) { var u = (y - 7) / 23, w = R(8 + 14 * u * u + (y > 28 ? 2 : 0)), x0 = 15 - (w >> 1); rect(g, x0, y, w, 1, BRONZE[1]); rect(g, x0, y, Math.max(2, w >> 2), 1, BRONZE[2]); rect(g, x0 + w - 2, y, 2, 1, BRONZE[0]); if (y === 12 || y === 27) rect(g, x0, y, w, 1, BRONZE[3]); }
      rect(g, 14, 31, 3, 4, BRONZE[0]); });
    TGT[6] = sprite(54, 34, function (g) { /* the carriage */ rect(g, 8, 18, 38, 9, WOOD[1]); rect(g, 8, 18, 38, 2, WOOD[2]); rect(g, 8, 25, 38, 2, WOOD[0]); [14, 40].forEach(function (x) { disc(g, x, 28, 5, WOOD[0]); disc(g, x, 28, 3, WOOD[1]); rect(g, x - 1, 27, 2, 2, IRON[1]); });
      /* the barrel points LEFT at him: thick breech on the right, the muzzle ring on the left */
      for (var x = 2; x < 52; x++) { var h = R(lerp(9, 14, (x - 2) / 50)), y0 = 13 - (h >> 1); rect(g, x, y0, 1, h, IRON[1]); rect(g, x, y0, 1, 2, IRON[2]); rect(g, x, y0 + 1, 1, 1, IRON[3]); rect(g, x, y0 + h - 3, 1, 3, IRON[0]); }
      rect(g, 0, 6, 5, 14, IRON[1]); rect(g, 0, 6, 5, 2, IRON[3]); rect(g, 1, 10, 2, 6, '#05030A'); [20, 34].forEach(function (x) { rect(g, x, 5, 3, 16, IRON[0]); rect(g, x, 5, 1, 16, IRON[2]); }); disc(g, 52, 13, 3, IRON[1]); });
  }
  /* split a sprite along a line through (cx, cy) at angle a: returns [near part, far part] (pixel exact) */
  function split(spr, cx, cy, a) { var w = spr.width, h = spr.height, d = spr.getContext('2d').getImageData(0, 0, w, h), P = [cv(w, h), cv(w, h)], I = P.map(function (c) { return c.getContext('2d').createImageData(w, h); });
    var s = Math.sin(a), c = Math.cos(a); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (!d.data[o + 3]) continue; var side = ((x + 0.5 - cx) * s - (y + 0.5 - cy) * c) > 0 ? 1 : 0; for (var j = 0; j < 4; j++) I[side].data[o + j] = d.data[o + j]; }
    P.forEach(function (q, i) { q.getContext('2d').putImageData(I[i], 0, 0); }); return P; }
  function shards(spr, n, sd) { var w = spr.width, h = spr.height, d = spr.getContext('2d').getImageData(0, 0, w, h), pts = [], out = [];
    for (var i = 0; i < n; i++) pts.push([hash(i, sd, 1) * w, hash(i, sd, 2) * h]);
    var I = pts.map(function () { return new ImageData(w, h); });
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (!d.data[o + 3]) continue; var b = 0, bd = 1e9; pts.forEach(function (p, k) { var q = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (q < bd) { bd = q; b = k; } }); for (var j = 0; j < 4; j++) I[b].data[o + j] = d.data[o + j]; }
    I.forEach(function (im, k) { var c = cv(w, h); c.getContext('2d').putImageData(im, 0, 0); out.push({ c: c, p: pts[k] }); }); return out; }
  /* draw target t on G at its slot; st: 'whole' | 'cut' (u = how far apart 0..1) | 'shatter' (u) | 'dent' */
  function target(G, t, st, u, col) { var spr = TGT[t], x = R(TX[t] - spr.width / 2), y = TFY - spr.height; u = u || 0;
    if (st === 'whole' || st === 'dent') { G.drawImage(spr, x, y); if (st === 'dent') { var my = y + 13; glow(G, x + 2, my, 22, 18, col, 0.9); sparkle(G, x - 2, my, 9, col, '#FFFFFF'); for (var i = 0; i < 9; i++) { var an = PI + (hash(i, 4, 4) - 0.5) * 2.2, d = 8 + hash(i, 5, 4) * 16; blk(G, x - 2 + Math.cos(an) * d, my + Math.sin(an) * d, i % 3 ? 2 : 3, i % 2 ? col : '#FFFFFF'); } } return; }
    if (st === 'cut') { var a = t === 0 ? 0.08 : -0.5, cx = spr.width / 2, cy = t === 0 ? 24 : spr.height * 0.45, P = split(spr, cx, cy, a);
      G.drawImage(P[0], x, y); var fall = t === 0 ? [0, R(12 * u)] : [R(6 * u), R(-10 * u)]; G.drawImage(P[1], x + fall[0], y + fall[1]);
      var s = Math.sin(a), c = Math.cos(a); thick(G, [[x + cx - c * 24, y + cy - s * 24], [x + cx + c * 24, y + cy + s * 24]], 3, col, 1); return; }
    if (st === 'shatter') { shards(spr, 6, t + 3).forEach(function (q, k) { var dx = (q.p[0] - spr.width / 2) * 0.9 * u + 18 * u, dy = (q.p[1] - spr.height / 2) * 0.6 * u - 10 * u * hash(k, t, 9); G.drawImage(q.c, R(x + dx), R(y + dy)); }); }
  }
  function gradeRow(passed, cur, o) { o = o || {}; var c = o.cam; for (var t = 0; t < 7; t++) { var p = c ? c.at(TX[t], TFY + 14) : [TX[t] * 2, (TFY + 14) * 2];
      if (t < passed) word(GRADE[t], p[0], p[1], 40, LAD[t].c, { lw: 8 }); else if (t === cur) { sglow(p[0], p[1] - 16, 70, LAD[t].c, 0.6); word(GRADE[t], p[0], p[1] + 6, 64, LAD[t].c, t === 6 ? { edge: FOAM, ink: NAVY } : {}); } else word(GRADE[t], p[0], p[1], 36, '#2A2640', { lw: 6 }); } }
  /* the grade seal: a brass ship's medallion with the letter cut into it */
  function seal(t, x, y, r) { var L = LAD[t]; sglow(x, y, r * 2.6, t === 6 ? TEAL : L.c, 0.85); V.fillStyle = INK; V.beginPath(); V.arc(x, y, r + 10, 0, TAU); V.fill();
    V.fillStyle = t === 6 ? FOAM : L.c; V.beginPath(); V.arc(x, y, r + 4, 0, TAU); V.fill(); V.fillStyle = t === 6 ? NAVY : '#1A1424'; V.beginPath(); V.arc(x, y, r - 4, 0, TAU); V.fill();
    if (t === 6) { var mc = cv(64, 64), mg = mc.getContext('2d'); maelstrom(mg, 32, 32, 30, 30, 1, 0.3); V.save(); V.beginPath(); V.arc(x, y, r - 4, 0, TAU); V.clip(); V.imageSmoothingEnabled = false; var kk = Math.max(2, 2 * R((r - 4) / 30)); V.globalAlpha = 0.55; V.drawImage(mc, x - 32 * kk, y - 32 * kk, 64 * kk, 64 * kk); V.restore(); }
    for (var i = 0; i < 12; i++) { var an = i / 12 * TAU; V.fillStyle = t === 6 ? TEAL : L.d; V.fillRect(R(x + Math.cos(an) * (r - 14) - 3), R(y + Math.sin(an) * (r - 14) - 3), 6, 6); }
    word(GRADE[t], x, y + r * 0.42, R(r * 1.35), t === 6 ? TEAL : L.c, t === 6 ? { edge: FOAM, ink: NAVY } : { lw: 14 }); }

  /* the gold-lit water spout (the GOLD chest is thrown up by the sea) */
  var GW = ['#FFF2A8', '#FFD23C', '#E09A1C', '#A05A08'];
  function goldSpout(G, cx, ybot, ytop, w0, w1) { paint(G, cx - w0 - 6, ytop, cx + w0 + 6, ybot, function (x, y) { var u = (y - ytop) / (ybot - ytop), w = lerp(w1, w0, u * u), c0 = cx + Math.sin(y / 12) * 2 * u, dx = x + 0.5 - c0; if (Math.abs(dx) > w) return null;
      if (Math.abs(dx) > w - 2) return GW[3]; var s = frac(dx / w * 0.5 + y / 11); return s < 0.15 ? GW[0] : s < 0.4 ? GW[1] : s < 0.8 ? GW[2] : GW[3]; }); }
  function coins(G, x, y, n, rad, sd, m, up) { m = m || 1; for (var i = 0; i < n; i++) { var a = (up ? -PI / 2 : 0) + (hash(i, sd, 1) - 0.5) * (up ? 2.4 : TAU), d = rad * (0.3 + 0.7 * hash(i, sd, 2)), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, s = (hash(i, sd, 3) < 0.5 ? 2 : 3) * m;
      rect(G, cx - s, cy - s, 2 * s, 2 * s, INK); rect(G, cx - s + m, cy - s + m, 2 * s - 2 * m, 2 * s - 2 * m, i % 3 ? GW[1] : GW[0]); rect(G, cx - s + m, cy - s + m, m, m, '#FFFFFF'); } }

  /* the kraken: one huge eye in the water (the focal glow of the establishing shots) and its arm */
  function seaEye(G, cx, cy, rx, open, col) { col = col || TEAL; var ry = rx * 0.42 * open; glow(G, cx, cy, rx * 2.2, rx * 1.1, col, 0.55);
    ell(G, cx, cy, rx + 3, ry + 3, '#04060F'); if (ry < 1) { rect(G, cx - rx, cy, 2 * rx, 2, col); return; }
    ell(G, cx, cy, rx, ry, '#0B4F5E'); ell(G, cx, cy, rx * 0.62, Math.min(ry, rx * 0.62 * 0.9), col); ell(G, cx, cy, rx * 0.4, Math.min(ry * 0.8, rx * 0.4), '#86F2E6'); ell(G, cx, cy, rx * 0.09, Math.min(ry * 0.92, rx * 0.4), '#04060F');
    rect(G, cx - rx * 0.3, cy - ry * 0.5, 3, 3, FOAM); }
  function tentacle(G, pts, w0, w1, glowSuck) { var FL = ['#1e0614', '#3e0e2a', '#6a1c44', '#9a3462'];
    thick(G, pts, w0 + 2, INK, w1 + 2); thick(G, pts, w0, FL[1], w1); thick(G, pts.map(function (p) { return [p[0] - 1, p[1] - w0 * 0.18]; }), w0 * 0.55, FL[2], w1 * 0.5);
    for (var i = 1; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (pts.length - 1), w = lerp(w0, w1, u), nx = -dy / l, ny = dx / l;
      var sx = a[0] + nx * w * 0.32, sy = a[1] + ny * w * 0.32, r = Math.max(1.5, w * 0.16); disc(G, sx, sy, r + 1, FL[0]); disc(G, sx, sy, r, glowSuck ? TEAL : FL[3]); if (glowSuck && r > 2) disc(G, sx - 0.5, sy - 0.5, r * 0.45, FOAM); } }

  /* ================================================ FILMS */
  function SHOT(t0, t1, type, moves, rule, fn) { return { t0: t0, t1: t1, type: type, moves: moves, rule: rule, fn: fn }; }
  function clear() { X.clearRect(0, 0, AW, AH); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.globalCompositeOperation = 'source-over'; V.fillStyle = '#000'; V.fillRect(0, 0, SW, SH); }
  function goldSea(G, x, y, s) { glow(G, x, y, 70 * s, 16 * s, GOLD, 0.9); for (var i = 0; i < 3; i++) ring(G, x, y, (16 + i * 16) * s, (4 + i * 3.5) * s, 2, i ? GW[2] : GW[0]); ell(G, x, y, 10 * s, 3 * s, GW[0]); }
  function annotateArrow(x0, y0, x1, y1, col) { V.save(); V.fillStyle = col || 'rgba(255,90,240,0.85)'; var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w = 5;
    V.beginPath(); V.moveTo(x0 + nx * w, y0 + ny * w); V.lineTo(x1 - dx / l * 22 + nx * w, y1 - dy / l * 22 + ny * w); V.lineTo(x1 - dx / l * 22 + nx * 16, y1 - dy / l * 22 + ny * 16); V.lineTo(x1, y1); V.lineTo(x1 - dx / l * 22 - nx * 16, y1 - dy / l * 22 - ny * 16); V.lineTo(x1 - dx / l * 22 - nx * w, y1 - dy / l * 22 - ny * w); V.lineTo(x0 - nx * w, y0 - ny * w); V.fill(); V.restore(); }

  /* ---------------- GOLD -> LEGENDARY -> A */
  var gold = [
    SHOT(0, 600, 'WIDE (the deck, after the fight)', 'gold light swells under the water off the rail, one ring every 200 ms; the ladder slides down from the top (150 ms) and slot 2 lights (GOLD 2 / 6). Nothing else moves: the light is the only news.', 'THE TELL before the object + THE LADDER (bible 3; AD 18, 19)', function () {
      dusk(); goldSea(X, 430, 186, 1); deck(); captain(X, CAPX, FEET, 'idle', 0); var c = cam(1, 320, 180); sglow(860, 372, 220, GOLD, 0.35); ladder(1); }),
    SHOT(600, 1100, 'WIDE, camera tilts up 1 step', 'the sea throws the chest UP: a gold spout bursts at the rail, the chest spins once in the air (in-betweens 60-100 ms, smeared), coins spray off it. The captain looks up.', 'MOVE FAST: in-betweens are free (AD 14)', function () {
      dusk('#FFB040', 0.12); goldSea(X, 430, 186, 1.4); goldSpout(X, 430, 196, 120, 20, 10); spray(X, 430, 124, 30, 40, 4, GW, true); deck();
      [0.12, 0.25, 0.45].forEach(function (a, i) { X.globalAlpha = a; X.drawImage(tinted(big(1).cv, GW[1]), R(300 + i * 18 - 108), R(108 - i * 14 - 168 + 60)); }); X.globalAlpha = 1;
      chestAt(X, 1, 356, 100, 1); coins(X, 360, 80, 14, 40, 2, 1); captain(X, CAPX, FEET, 'idle', 0); cam(1, 320, 170); ladder(1, { noRank: true }); }),
    SHOT(1100, 1800, 'CLOSE-UP (the chest fills 48% of the frame height)', 'it lands: 1 frame squash (the deck boards jump 1 px), hit-stop 120 ms, a dust ring, coins bounce once and settle; then HOLD 500 ms so the shape reads. GOLD CHEST + 2 / 6 come with the landing, after it.', 'THE SUBJECT FILLS THE FRAME (bible 4, AD 22); LAND SLOW (AD 14)', function () {
      dusk(); deck(); cam(2, 330, 236); dimAll(0.25); sglow(640, 480, 520, GOLD, 0.5); vignette(0.65);
      shadowOn(V, 640, 676, 600, 6); var b = chestAt(V, 1, 640, 676, 6); for (var i = 0; i < 16; i++) { var s = (hash(i, 2, 8) < 0.5 ? 2 : 3) * 6, x = 640 + (hash(i, 3, 8) - 0.5) * 900, y = 676 - hash(i, 4, 8) * 60; V.fillStyle = rgba('#E8C8A0', 0.5); V.fillRect(R(x / 6) * 6, R(y / 6) * 6, s, s); }
      coins(V, 640, 650, 10, 380, 6, 6); word('GOLD CHEST', 640, 112, 84, GOLD); word('2 / 6', 640, 160, 40, '#F4ECD8', { lw: 7 }); }),
    SHOT(1800, 2700, 'EXTREME CLOSE-UP (the keyhole); camera creeps in 1 whole step', 'THE HELD BREATH: the keyhole pulses at 400 -> 300 -> 220 -> 160 ms (the rings are the beats, closer together = faster); gold light leaks from the lid seam a little more on each beat; everything else is FROZEN and dark.', 'A DELAY RAMP before the rarity (bible 1: Fiorillo; AD 20)', function () {
      dusk(); deck(); cam(3, 300, 250); dimAll(0.6); var B = big(1), lk = B.anchors.filter(function (q) { return q.name === 'lock'; })[0] || { x: 108, y: 150 }, k = 10, cx = 640 - (lk.x - 108) * k, fy = 360 + (168 - lk.y) * k;
      var b = chestAt(V, 1, cx, fy, k, { leak: GOLDL }); sglow(b.lock[0], b.lock[1], 260, GOLD, 0.7); sglow(640, b.top, 520, GOLD, 0.35);
      [140, 210, 262, 300].forEach(function (r, i) { V.strokeStyle = rgba(GOLDL, 0.85 - i * 0.18); V.lineWidth = 10 - i; V.beginPath(); V.arc(b.lock[0], b.lock[1], r, 0, TAU); V.stroke(); });
      vignette(0.9); }),
    SHOT(2700, 3900, 'MEDIUM (the chest cracks open), right: THE CLIMB', 'the lid lifts a finger-width and light pours out: COMMON (grey) -> UNCOMMON (green) pass as in-betweens (150 ms each), RARE lands with a push-in (held 450 ms), EPIC lands with a SHOT CHANGE to this angle (held 700 ms). Each rung lifts the lid 2 px more and adds 4 motes.', 'ESCALATION: each step adds ONE layer (bible 5; AD 21)', function () {
      dusk('#3A1A60', 0.35); deck('#2A1040', 0.35); cam(2, 330, 236); dimAll(0.35); var b = chestAt(V, 1, 600, 660, 4, { lift: 6, leak: '#E0C0FF' });
      pillar(b.x0 + 40, b.x1 - 40, b.top - 24, 0, '#B060FF', 0.7, '#E0C0FF'); sglow(600, b.top, 300, '#B060FF', 0.6);
      for (var i = 0; i < 16; i++) { var x = 600 + (hash(i, 1, 3) - 0.5) * 300, y = b.top - 40 - hash(i, 2, 3) * 420; V.fillStyle = i % 2 ? '#E0C0FF' : '#B060FF'; V.fillRect(R(x / 4) * 4, R(y / 4) * 4, 8, 8); }
      climb(3); vignette(0.5); }),
    SHOT(3900, 4400, 'REACTION (a manga cut-in panel over the frozen shot)', 'the beam starts to turn GOLD from the bottom up; CUT IN: the captain\'s eyes go wide (pupils shrink, brows jump, 1 frame of shake). The main shot stays frozen behind the panel: is it going to climb again?', 'A REACTION SHOT: we feel what he feels (bible 4 ACTING; AD 22)', function () {
      dusk('#3A1A60', 0.35); deck('#2A1040', 0.35); cam(2, 330, 236); dimAll(0.5); var b = chestAt(V, 1, 760, 660, 4, { lift: 8, leak: GOLDL });
      pillar(b.x0 + 40, b.x1 - 40, b.top - 24, 300, GOLD, 0.8, GOLDL); pillar(b.x0 + 30, b.x1 - 30, 300, 0, '#B060FF', 0.5, '#E0C0FF'); climb(3, { crack: 1, noWord: 1 });
      facePanel(70, 150, 560, 380, 'wide', GOLD, '#2A1A0A', 6); }),
    SHOT(4400, 5400, 'MEDIUM, SLOW MOTION + LETTERBOX (the first time the film changes its shape)', 'LEGENDARY: the lid blows open in slow motion (25% speed: the coins hang in the air), the gold beam punches up through the frame top, the letterbox bars slide in (200 ms). The word lands AFTER the light and holds 900 ms; 1 in 400 under it.', 'LEGENDARY gets slow motion + letterbox (brief; bible 5; AD 16)', function () {
      dusk('#FFB040', 0.25); deck('#FFB040', 0.12); captain(X, 196, FEET, 'hit', 0); cam(1, 320, 180); dimAll(0.3);
      var b = chestAt(V, 1, 700, 590, 4, { lift: 26, leak: GOLDL }); rays(V, 700, b.top - 40, 26, 80, 900, GOLD, 0.22, 3); pillar(b.x0 + 30, b.x1 - 30, b.top - 30, 0, GOLD, 0.9, '#FFFFFF'); sglow(700, b.top - 40, 360, GOLD, 0.8);
      coins(V, 700, b.top - 120, 22, 300, 9, 4); letterbox(84); tierWord(4, 700, 214, 104); word('1 in 400', 700, 262, 36, '#F4ECD8', { lw: 7 }); climb(4, { noWord: 1, x: 1210, y0: 560, step: 66 }); }),
    SHOT(5400, 6100, 'CLOSE-UP INSIDE THE LIGHT (the clues)', 'CLUE 2, a CLASS: a long black POLEARM silhouette rises out of the light (300 ms, held 400); CLUE 3, its ELEMENT: the lamp at its tip ignites (a gold sun in the black shape). No word: the guess is the player\'s.', 'CLUES, NOT ANNOUNCEMENTS (bible 6; AD 23)', function () {
      V.fillStyle = '#2A1A06'; V.fillRect(0, 0, SW, SH); pillar(440, 840, 720, 0, GOLD, 0.95, GOLDL); rays(V, 640, 360, 30, 60, 900, GOLD, 0.18, 5); sglow(640, 380, 520, GOLD, 0.55);
      wpnSil(V, 'lighthouse', 640 - 18, 640, 6, 8, '#140C04', GOLD); var d = B2.dressed(M4ART.lighthouse, 6, 0, 0); sglow(640 - 18 + (d.tipX - d.gx) * 8, 640 + (d.tipY - d.gy) * 8 + 60, 140, GOLDL, 1); letterbox(84); }),
    SHOT(6100, 6900, 'MEDIUM (THE TEST CUT), with 3 insert panels', 'he lunges; the lance\'s lamp throws a beam down the row of targets: the rope (F), the barrel (E), the crate (D), the spar (C) are cut one after another (each cut 120 ms, a 60 ms hit-stop on each, the grade letter under it lights as it falls); the inserts are the close-ups of the cuts.', 'THE GRADE AS A FILM: events, not words (AD 15, 16)', function () {
      dusk('#FFB040', 0.15); deck(); var h = hand('attack', 2); captain(X, 170, FEET, 'attack', 2); wpn(X, 'lighthouse', 170 + h.dx, FEET + h.dy, 90, 4, 1);
      thick(X, [[226, FEET - 30], [410, FEET - 28]], 5, rgba(GOLD, 0.8), 3); thick(X, [[226, FEET - 30], [410, FEET - 28]], 2, GOLDL, 1);
      [0, 1, 2, 3].forEach(function (t) { target(X, t, 'cut', 0.7, GOLD); }); target(X, 4, 'dent', 0, GOLD); target(X, 5, 'whole'); target(X, 6, 'whole'); var c = cam(1, 320, 180);
      gradeRow(4, 4, { cam: c }); [0, 1, 2].forEach(function (t, i) { panel(70 + i * 380, 34, 330, 190, 34, LAD[t].c, '#1A1208', function (x, y, w, hh) { V.imageSmoothingEnabled = false; V.drawImage(A, TX[t] - 42, TFY - 50, 84, 48, x, y, 336, 192); }); }); }),
    SHOT(6900, 7900, 'EXTREME CLOSE-UP, SLOW MOTION, then FREEZE + REACTION', 'the beam splits the anchor (B) and the bell (A) in slow motion, hits the iron CANNON and STOPS: sparks, a dent, the cannon rocks back 1 px and HOLDS. Freeze 600 ms (the held breath: will it give?). The S under it flickers once and stays dark. Cut-in: he grits his teeth.', 'AN HONEST NEAR-MISS at the top (bible 1: Clark 2009; AD 9) + the held breath before the grade', function () {
      dusk('#FFB040', 0.15); deck(); thick(X, [[300, FEET - 30], [500, FEET - 24]], 5, rgba(GOLD, 0.85), 4); thick(X, [[300, FEET - 30], [500, FEET - 24]], 2, GOLDL, 1); target(X, 4, 'cut', 0.9, GOLD); target(X, 5, 'cut', 0.5, GOLD); target(X, 6, 'dent', 0, GOLD);
      var c = cam(2, 470, 236); gradeRow(6, 5, { cam: c }); vignette(0.6); facePanel(860, 70, 380, 300, 'grit', LAD[5].c, '#2A0A12', 4); }),
    SHOT(7900, 9400, 'THE RESULT (a still card, built in 4 beats)', '0 ms the weapon as a silhouette, 300 ms it fills with its colours and its LEGENDARY dress (gold rim, light trail), 600 ms the NAME, 900 ms the stats, 1,200 ms "+38% vs yours" punches in green; the A seal stamps on its beat with a 100 ms hit-stop. HELD 1,500 ms.', 'THE RESULT IS EARNED: silhouette -> name -> stats -> +% (bible 2; brainstorm 64 J)', function () {
      dusk('#FFB040', 0.3); deck('#000', 0.3); cam(1, 320, 180); dimAll(0.55); rays(V, 400, 380, 28, 60, 1000, GOLD, 0.12, 2); sglow(400, 380, 460, GOLD, 0.6);
      wpn(V, 'lighthouse', 260, 600, 45, 4, 6); seal(5, 1060, 236, 110); word('LIGHTHOUSE LANCE', 860, 450, 80, GOLD); word('ATK 1,240', 860, 520, 52, '#F4ECD8', { lw: 9 });
      word('+38% vs yours', 860, 600, 64, '#5CE06A'); word('1 in 400', 860, 650, 30, '#B8B2D0', { lw: 6 }); }),
    SHOT(9400, 10800, 'WIDE (THE VICTORY HOLD)', 'he raises the lance; its lamp sweeps a beam across the dusk sky once (1,000 ms), two crewmates jump and cheer, coins rain and settle. No new information: time to enjoy it. Skippable; tap to continue.', 'A VICTORY HOLD (AD 24; bible 7)', function () {
      dusk('#FFB040', 0.18); var bx = 230, by = 110; X.save(); X.globalCompositeOperation = 'lighter'; fillPoly(X, [[bx, by], [640, 10], [640, 80]], 'rgba(255,240,168,0.22)'); X.restore(); deck();
      var h = hand('victory', lastTick('victory')); captain(X, 300, FEET, 'victory', lastTick('victory')); wpn(X, 'lighthouse', 300 + h.dx, FEET + h.dy, 10, 4, 1);
      PEOPLE.draw(X, crew[0], 210, FEET, { size: 'stage', anim: 'victory', tick: 2 }); PEOPLE.draw(X, crew[1], 400, FEET, { size: 'stage', anim: 'victory', tick: 1 }); coins(X, 320, 150, 26, 140, 12, 1); cam(1, 320, 180); ladder(1, { noRank: true }); })
  ];

  /* ---------------- KRAKEN'S -> CALAMITY -> S */
  var HZ = 150;
  function nightDeck(a) { deck(NAVY, a === undefined ? 0.55 : a); }
  var kraken = [
    SHOT(0, 1500, 'ESTABLISHING (thin letterbox from the first frame: the bars ARE the tell that this is rare)', 'nothing. The sea goes dead flat and silent at night, the moon a perfect mirror; the wind dies (the sail stops). 1,500 ms of stillness: with no sound, stillness is our silence. The ladder at the top: every slot dark.', 'STILLNESS IS OUR SILENCE (bible 4); the SIZE OF THE SHOW = the rank (bible 3)', function () {
      night(HZ, 0, 60); moon(X, 470, 74, 22); for (var k = 0; k < 12; k++) rect(X, 470 - 10 - k * 2, HZ + 4 + k * 5, 20 + k * 4, 2, k % 2 ? '#9CC0CC' : '#D4ECEC'); nightDeck(); captain(X, CAPX, FEET, 'idle', 0); cam(1, 320, 180); letterbox(40); ladder(-1, { y: 52 }); }),
    SHOT(1500, 2700, 'WIDE (the same frame), a slow push-in of 1 whole step', 'THE TELL: out in the black water a single TEAL EYE opens (600 ms, slow ease-in), as wide as the enemy ship; teal suckers light up in a curve under the surface one by one. The captain takes a step back.', 'THE TELL is the top band of the language: teal = the sea itself (AD 3, 18); one focal glow like the Lantern Maw (HIS-TASTE A)', function () {
      night(HZ, 0, 60); moon(X, 470, 74, 22); seaEye(X, 400, HZ + 22, 64, 0.9); for (var i = 0; i < 9; i++) { var u = i / 8, x = 210 + u * 380, y = HZ + 40 - Math.sin(u * PI) * 14; disc(X, x, y, 3, '#0B4F5E'); disc(X, x, y, 2, TEAL); }
      nightDeck(); captain(X, CAPX - 8, FEET, 'idle', 0); cam(1, 320, 180); letterbox(40); }),
    SHOT(2700, 3700, 'INSERT: THE LADDER, full screen', 'the six chests as a row; a light runs up the ladder REGULAR -> GOLD -> ICEBOUND -> RUBY -> DEEP-SEA (in-betweens, 120 ms each) and does not stop; KRAKEN\'S (6 / 6) ignites teal and holds 600 ms. Now he KNOWS this is the top chest before he has seen it.', 'VALUE IS A POSITION ON THE LADDER (bible 3; AD 19); answers his "Gold vs KRAKEN" (165)', function () {
      V.fillStyle = '#05060F'; V.fillRect(0, 0, SW, SH); sglow(1080, 330, 420, TEAL, 0.5); ladder(5, { k: 4, gap: 24, y: 150, names: true, big: true }); letterbox(40);
      V.fillStyle = rgba(TEAL, 0.9); for (var x = 90; x < 1060; x += 44) V.fillRect(x, 470, 26, 8); }),
    SHOT(3700, 4900, 'WIDE, camera tilts up (the gift)', 'an ARM as thick as the mast rises out of the sea over the rail (800 ms, slow, water pouring off it in sheets), its tip curled around the KRAKEN\'S CHEST like a hand offering it; it lowers it towards the deck. The moon backlights it. Suckers glow teal in sequence.', 'THE REWARD IS THE CHARACTER; the kraken must feel like a GIFT (his 157; AD 2)', function () {
      night(HZ, 0, 60); moon(X, 470, 64, 22); seaEye(X, 520, HZ + 18, 40, 0.7);
      tentacle(X, [[600, 240], [560, 160], [520, 90], [450, 50], [380, 50], [345, 75]], 34, 12, true); nightDeck(); chestAt(X, 5, 340, 140, 1);
      tentacle(X, [[392, 150], [384, 124], [368, 110], [350, 108]], 10, 5, true); spray(X, 520, 150, 30, 50, 7, [FOAM, SEA.tealL], false); for (var i = 0; i < 6; i++) rect(X, 540 + i * 10, 100 + i * 12, 3, 30 - i * 3, SEA.tealL);
      captain(X, CAPX, FEET, 'idle', 0); cam(1, 320, 170); letterbox(40); }),
    SHOT(4900, 5900, 'CLOSE-UP (the chest fills 52% of the frame height)', 'the arm sets it down GENTLY (no slam: it is a gift), the deck boards creak down 1 px, seawater runs off it and spreads in a ring; the arm slides back out of frame top-right. Hold 600 ms on the chest: the beak lock, the black pearl, the coral crown.', 'THE SUBJECT FILLS THE FRAME (AD 22); a landing held (AD 14)', function () {
      night(HZ, 0, 0); nightDeck(0.45); cam(2, 330, 240); dimAll(0.25); sglow(640, 470, 560, TEAL, 0.4);
      V.fillStyle = rgba(SEA.tealL, 0.35); V.fillRect(200, 676, 880, 8); V.fillRect(280, 688, 720, 8); shadowOn(V, 640, 676, 560, 4); var b = chestAt(V, 5, 640, 676, 4);
      for (var i = 0; i < 10; i++) { V.fillStyle = i % 2 ? SEA.tealL : FOAM; V.fillRect(R((b.x0 + 20 + hash(i, 3, 3) * (b.x1 - b.x0 - 40)) / 4) * 4, R((b.top + hash(i, 4, 3) * 120) / 4) * 4, 8, 16); }
      tentacleV(); vignette(0.75); word("KRAKEN'S CHEST", 640, 100, 84, TEAL, { edge: FOAM, ink: NAVY }); word('6 / 6', 640, 146, 38, FOAM, { lw: 7 }); }),
    SHOT(5900, 6700, 'REACTION x3 (three cut-in panels, 260 ms apart)', 'Brakka drops his wrench, Tide covers her mouth, the captain\'s eyes go wide; each panel slams in from a different side. Behind them the chest breathes teal.', 'THE CREW REACTS (bible 4; brainstorm 64 H)', function () {
      night(HZ, 0, 0); nightDeck(0.45); cam(2, 330, 240); dimAll(0.55); chestAt(V, 5, 640, 676, 4); sglow(640, 470, 400, TEAL, 0.4);
      crewPanel(40, 70, 380, 290, crew[0], TEAL, '#0B1026', 8); crewPanel(860, 70, 380, 290, crew[1], TEAL, '#0B1026', 8); facePanel(420, 380, 440, 300, 'shock', FOAM, '#0B2A3A', 5); }),
    SHOT(6700, 8700, 'EXTREME CLOSE-UP (the beak lock), the camera creeps 2 whole steps in 2 s', 'THE LONGEST HELD BREATH SO FAR: the beak lock trembles; the teal pulses come at 500 -> 400 -> 300 -> 220 -> 160 -> 120 ms; light leaks through the lid seam; drops of seawater fall off the lid and hang (slow motion). 2,000 ms.', 'A DELAY RAMP that grows with rarity (bible 2: 2-3 s at the top)', function () {
      V.fillStyle = '#04060F'; V.fillRect(0, 0, SW, SH); var B = big(5), lk = lockOf(B, 0, 0, 1), k = 8, cx = 640 - (lk[0] - 108) * k, fy = 380 + (168 - lk[1]) * k;
      var b = chestAt(V, 5, cx, fy, k, { leak: FOAM }); sglow(b.lock[0], b.lock[1], 300, TEAL, 0.7); sglow(640, b.top, 640, TEAL, 0.3);
      [120, 180, 228, 266, 294, 314].forEach(function (r, i) { V.strokeStyle = rgba(FOAM, 0.9 - i * 0.13); V.lineWidth = 10 - i; V.beginPath(); V.arc(b.lock[0], b.lock[1], r, 0, TAU); V.stroke(); });
      for (var i = 0; i < 5; i++) { V.fillStyle = SEA.tealL; V.fillRect(300 + i * 170, b.top + 40 + (i % 2) * 70, 8, 16); V.fillStyle = FOAM; V.fillRect(300 + i * 170, b.top + 40 + (i % 2) * 70, 8, 8); }
      vignette(0.95); letterbox(40); }),
    SHOT(8700, 10100, 'MEDIUM (the chest opening), right: THE CLIMB', 'it climbs FAST through the low rungs (COMMON..RARE as in-betweens, 120 ms), EPIC (push-in, held 400), LEGENDARY (slow motion, held 600), MYTHICAL: a WORLD EVENT, the moon turns crimson and the sea reflects it red (held 800). Every rung opens the lid 3 px more.', 'ESCALATION, one layer per rung; MYTHICAL adds the world reacting (brainstorm 64 table)', function () {
      night(HZ, 0, 40); X.fillStyle = 'rgba(122,10,40,0.35)'; X.fillRect(0, 0, AW, AH); moon(X, 470, 64, 26, ['#5A0A1E', '#C8204A', '#FF5A7A', '#FFC0CC']); for (var k = 0; k < 10; k++) rect(X, 460 - k * 2, HZ + 4 + k * 5, 20 + k * 4, 2, k % 2 ? '#7A0A28' : '#FF2E63');
      nightDeck(0.5); cam(1, 320, 180); var b = chestAt(V, 5, 600, 680, 4, { lift: 14, leak: '#FFC0CC' }); pillar(b.x0 + 60, b.x1 - 60, b.top - 50, 0, '#FF2E63', 0.85, '#FFC0CC'); sglow(600, b.top - 40, 360, '#FF2E63', 0.6);
      climb(5); letterbox(56); }),
    SHOT(10100, 11300, 'FREEZE FRAME (the stall) + REACTION', 'everything STOPS on MYTHICAL for 1,200 ms: the beam, the drops, the crew. Only one thing moves: the CALAMITY gem above it cracks, a teal light shows in the crack, the chest shakes 1 px left, 1 px right. Cut-in: the captain, sweating. (It WILL break: this is the ramp, not a lie.)', 'THE BIGGEST DELAY RAMP before the biggest step (bible 1); near-miss honesty (AD 9)', function () {
      night(HZ, 0, 40); X.fillStyle = 'rgba(122,10,40,0.35)'; X.fillRect(0, 0, AW, AH); moon(X, 470, 64, 26, ['#5A0A1E', '#C8204A', '#FF5A7A', '#FFC0CC']); nightDeck(0.5); cam(1, 320, 180); dimAll(0.45, '#05030A');
      var b = chestAt(V, 5, 600, 680, 4, { lift: 14, leak: '#FFC0CC', dx: 1 }); pillar(b.x0 + 60, b.x1 - 60, b.top - 50, 0, '#FF2E63', 0.55, '#FFC0CC'); climb(5, { crack: 1, shake: 4 }); letterbox(56);
      facePanel(40, 90, 470, 330, 'grit', '#FF2E63', '#2A0A12', 5); }),
    SHOT(11300, 13300, 'WIDE, the horizon TILTS (the world event): CALAMITY', 'the crack bursts: the sea itself breaks. A MAELSTROM opens around the ship (the horizon heels 3 degrees), a column of water lifts the chest out of the eye; the bars grow to full letterbox. CALAMITY lands with a foam edge and holds 1,200 ms; 1 in 80,000.', 'CALAMITY = THE SEA BREAKING (AD 3, 13; his 161: no molten sky)', function () {
      var hz = 118, tilt = 0.04; nightSky(hz, tilt); nightSea(hz, tilt, AH, 20); maelstrom(X, 330, 200, 330, 64, 1, 0.6, hz, tilt, 1); glow(X, 330, 200, 120, 40, TEAL, 0.8); column(X, 330, 204, 132, 34, 20, 0.4);
      glow(X, 330, 100, 75, 65, FOAM, 0.8); glow(X, 330, 100, 130, 110, TEAL, 0.5); spray(X, 330, 132, 40, 80, 11, [FOAM, SEA.tealL, SEA.teal], true); X.save(); X.translate(0, 52); deck(NAVY, 0.5); X.restore(); chestAt(X, 5, 330, 136, 1);
      cam(1, 320, 180); letterbox(84); tierWord(6, 640, 652, 104); word('1 in 80,000', 1090, 620, 36, FOAM, { lw: 7 }); }),
    SHOT(13300, 14500, 'CLOSE-UP inside the eye of the maelstrom (the clues)', 'CLUE 2, the CLASS: something HUGE sinks down the column out of the open chest, black against the teal: an ANCHOR, as tall as the screen (500 ms, held). CLUE 3, the ELEMENT: the sea spirals around it and its outline lights foam-white.', 'CLUES, each one guessable (bible 6; AD 23)', function () {
      V.fillStyle = NAVY; V.fillRect(0, 0, SW, SH); var mc = cv(320, 180), mg = mc.getContext('2d'); maelstrom(mg, 160, 120, 170, 60, 1, 1.1); V.imageSmoothingEnabled = false; V.drawImage(mc, 0, 0, 1280, 720);
      sglow(640, 480, 520, TEAL, 0.7); wpnSil(V, 'worldanchor', 640 + 30, 70, 180, 6, '#04060F', FOAM); letterbox(84); }),
    SHOT(14500, 15500, 'MEDIUM (THE TEST CUT), with 3 insert panels', 'he swings the World Anchor on its chain: the rope, the barrel, the crate, the spar, the anchor and the bell do not get CUT, they SHATTER, one after another (90 ms each: faster than the Gold one, because it is not in doubt yet), the letters F..A light under them.', 'THE GRADE AS A FILM; contrast with the Gold run (AD 15, 21)', function () {
      var hz = 150; nightSky(hz, 0, 30); nightSea(hz, 0, AH, 30); X.save(); X.globalAlpha = 0.7; maelstrom(X, 380, 176, 260, 26, 0.6, 0.9, hz, 0); X.restore(); nightDeck(0.45);
      var h = hand('attack', 2); captain(X, 150, FEET, 'attack', 2); for (var i = 0; i < 8; i++) { var u = i / 8; ell(X, 150 + h.dx + u * 240, FEET + h.dy - Math.sin(u * PI) * 20, 3, 2, IRON[2]); }
      [0, 1, 2, 3, 4, 5].forEach(function (t) { target(X, t, 'shatter', 0.8 + t * 0.05, TEAL); }); target(X, 6, 'whole'); wpn(X, 'worldanchor', 410, FEET - 40, 110, 6, 1);
      var c = cam(1, 320, 180); gradeRow(6, 6, { cam: c }); [1, 3, 5].forEach(function (t, i) { panel(70 + i * 380, 34, 330, 190, 34, TEAL, '#0B1026', function (x, y) { V.imageSmoothingEnabled = false; V.drawImage(A, TX[t] - 42, TFY - 50, 84, 48, x, y, 336, 192); }); }); }),
    SHOT(15500, 17300, 'EXTREME CLOSE-UP on the cannon, FROZEN (the longest held breath: 1,800 ms)', 'the anchor\'s fluke has just touched the cannon\'s muzzle and the film STOPS: a freeze frame, colour drains to navy, the crew\'s faces in two panels. One crack of teal light opens in the iron (filled, 8 px wide), then another. Will it hold, like the Gold one did?', 'THE LONGEST HELD BREATH before the biggest outcome (bible 2); the near-miss MEMORY of the Gold run raises the doubt', function () {
      var hz = 150; nightSky(hz, 0, 0); nightSea(hz, 0, AH, 0); nightDeck(0.6); target(X, 6, 'whole'); wpn(X, 'worldanchor', 470, FEET - 22, 110, 6, 1); glow(X, 500, FEET - 20, 30, 24, TEAL, 0.9);
      thick(X, [[506, FEET - 30], [512, FEET - 22], [508, FEET - 14], [516, FEET - 6]], 4, TEAL, 3); thick(X, [[506, FEET - 30], [512, FEET - 22], [508, FEET - 14], [516, FEET - 6]], 2, FOAM, 1);
      var c = cam(3, 500, 232); dimAll(0.25, NAVY); vignette(0.85); crewPanel(40, 430, 330, 240, crew[0], TEAL, '#0B1026', 7); facePanel(930, 430, 330, 240, 'cal', TEAL, '#0B2A3A', 4); letterbox(56); }),
    SHOT(17300, 18300, 'IMPACT FRAME (2 frames, two-tone navy/teal, never white) then WIDE: S', 'the cannon SPLITS IN TWO along the teal crack, the halves slide apart and the sea behind it erupts in a foam wall; a 2-frame two-tone impact frame (flash-safe: coloured), shake 8 px decaying over 400 ms. No near-miss this time. The S seal slams down in the gap.', 'THE PAYOFF IN PROPORTION: S = the cannon split (brief); FLASH SAFETY (AD 10)', function () {
      var hz = 150; nightSky(hz, 0, 0); nightSea(hz, 0, AH, 0); wall(X, hz + 8, 90, 500, null, null); nightDeck(0.5); target(X, 6, 'cut', 1, TEAL); wpn(X, 'worldanchor', 470, FEET - 10, 120, 6, 1); spray(X, 520, FEET - 20, 50, 90, 3, [FOAM, SEA.tealL, TEAL], true);
      cam(1, 380, 180); var im = V.getImageData(0, 0, SW, SH), d = im.data; for (var i = 0; i < d.length; i += 4) { var l = d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1, hi = l > 90; d[i] = hi ? 0x19 : 0x0B; d[i + 1] = hi ? 0xD3 : 0x10; d[i + 2] = hi ? 0xC5 : 0x26; } V.putImageData(im, 0, 0);
      seal(6, 640, 330, 150); }),
    SHOT(18300, 20100, 'THE RESULT (built in 4 beats)', '0 ms the anchor fills with its CALAMITY dress (the sea spiralling through it, foam veins), 300 ms THE WORLD ANCHOR, 600 ms stats, 900 ms "+212% vs yours" punches in, the S seal turns slowly behind (a maelstrom in it). HELD 1,800 ms.', 'THE RESULT IS EARNED + readable in one glance (bible 7)', function () {
      V.fillStyle = NAVY; V.fillRect(0, 0, SW, SH); var mc = cv(320, 180), mg = mc.getContext('2d'); maelstrom(mg, 100, 100, 150, 70, 0.9, 0.4); V.imageSmoothingEnabled = false; V.globalAlpha = 0.6; V.drawImage(mc, 0, 0, 1280, 720); V.globalAlpha = 1;
      sglow(330, 380, 420, TEAL, 0.6); wpn(V, 'worldanchor', 250, 640, 30, 6, 4); seal(6, 1080, 220, 104); word('THE WORLD ANCHOR', 860, 450, 80, TEAL, { edge: FOAM, ink: NAVY }); word('ATK 9,860', 860, 524, 52, FOAM, { lw: 9 });
      word('+212% vs yours', 860, 606, 66, '#5CE06A'); word('1 in 80,000', 860, 656, 30, '#86F2E6', { lw: 6 }); letterbox(40); }),
    SHOT(20100, 22000, 'WIDE (THE VICTORY HOLD): the sea calms into a ring', 'he hoists the World Anchor onto his shoulder; the maelstrom closes into a calm teal ring around the ship and the moon comes back; the crew cheers (Brakka throws his wrench up), seawater rains down as glitter. 1,900 ms. The ladder\'s top slot stays lit: the story of the run.', 'A VICTORY HOLD with the weapon ALIVE (brief; AD 24)', function () {
      night(HZ, 0, 60); moon(X, 520, 60, 22); X.save(); X.globalAlpha = 0.9; maelstrom(X, 330, HZ + 30, 330, 30, 0.35, 0.2, HZ, 0); X.restore(); nightDeck(0.4);
      var h = hand('victory', lastTick('victory')); captain(X, 300, FEET, 'victory', lastTick('victory')); wpn(X, 'worldanchor', 300 + h.dx, FEET + h.dy, 330, 6, 1);
      PEOPLE.draw(X, crew[0], 200, FEET, { size: 'stage', anim: 'victory', tick: 2 }); PEOPLE.draw(X, crew[1], 420, FEET, { size: 'stage', anim: 'victory', tick: 1 }); spray(X, 320, 120, 40, 150, 21, [FOAM, SEA.tealL], false);
      cam(1, 320, 180); letterbox(40); ladder(5, { noRank: true, y: 52 }); })
  ];
  function tentacleV() { var c = cv(160, 90), g = c.getContext('2d'); tentacle(g, [[170, -10], [140, 10], [120, 18], [108, 16]], 18, 8, true); put(V, c, 640, 0, 4); }

  /* ---------------- REGULAR -> COMMON -> D */
  var regular = [
    SHOT(0, 900, 'WIDE (one shot, no camera moves)', 'the plain chest is already on deck by the captain; a tiny HELD BREATH (the padlock rattles twice, 300 ms apart, 600 ms in all), the lid pops (120 ms), a grey puff, COMMON (48 px, grey) holds 300 ms. The ladder strip shows slot 1 of 6: plain, and the player knows it.', 'SHORT WHEN SMALL: respect his time, 36 chests an hour (bible 2, 7); even small outcomes get a held breath (AD 20)', function () {
      dusk(); deck(); captain(X, CAPX, FEET, 'idle', 0); chestAt(X, 0, 260, FEET + 2, 1, { lift: 6, leak: '#E8ECF2' }); spray(X, 260, FEET - 30, 10, 18, 2, ['#C8D0DC', '#8A94A8'], true); cam(1, 320, 180);
      ladder(0); tierWord(0, 520, 380, 48); }),
    SHOT(900, 1800, 'THE SAME WIDE (no cut: small results do not earn a new shot)', 'the item pops up out of the chest and turns once (200 ms): a RUSTED CUTLASS; the grade is a quick stamp, no test cut (D, blue, 300 ms); the line under it reads plainly. Tap anywhere: gone. Total 1.8 s.', 'CONTRAST TEACHES VALUE: the small one is quick and plain so the big ones feel big (bible 3)', function () {
      dusk(); deck(); captain(X, CAPX, FEET, 'idle', 0); chestAt(X, 0, 260, FEET + 2, 1, { lift: 6 }); wpn(X, 'rustcut', 256, 160, 45, 0, 1); cam(1, 320, 180); ladder(0, { noRank: true });
      word('RUSTED CUTLASS', 760, 330, 56, '#C8D0DC'); seal(2, 1080, 330, 48); word('-8% vs yours', 760, 392, 36, '#8A94A8', { lw: 7 }); })
  ];

  /* ================================================ API, contact sheets, boot */
  var FILMS = { regular: { title: 'REGULAR -> COMMON -> D', shots: regular }, gold: { title: 'GOLD -> LEGENDARY -> A', shots: gold }, kraken: { title: "KRAKEN'S -> CALAMITY -> S", shots: kraken } };
  function shot(film, i) { var s = FILMS[film].shots[i]; clear(); try { s.fn(); } catch (e) { ERR.push(film + ' ' + (i + 1) + ': ' + e.message); } return S; }
  function caption(s) { return s.t0 + '-' + s.t1 + ' ms (' + (s.t1 - s.t0) + ' ms) | ' + s.type + ' | MOVES: ' + s.moves + ' | SERVES: ' + s.rule; }
  function wrap(G, text, maxW) { var ws = text.split(' '), lines = [], cur = ''; ws.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (G.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function sheet(film) { var F = FILMS[film], TW = 400, TH = 225, COLS = 3, GP = 20, MG = 20, CAPH = 150, rows = Math.ceil(F.shots.length / COLS), W = MG * 2 + COLS * TW + (COLS - 1) * GP, H = 70 + rows * (TH + CAPH + GP);
    var c = cv(W, H), g = c.getContext('2d'); g.fillStyle = '#0B0A14'; g.fillRect(0, 0, W, H); var T = F.shots[F.shots.length - 1].t1;
    g.font = '34px "Jersey 25"'; g.fillStyle = '#FFD23C'; g.fillText(F.title + '  |  ' + F.shots.length + ' shots, ' + (T / 1000).toFixed(1) + ' s', MG, 44);
    F.shots.forEach(function (s, i) { var x = MG + (i % COLS) * (TW + GP), y = 70 + Math.floor(i / COLS) * (TH + CAPH + GP); shot(film, i); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(S, x, y, TW, TH);
      g.strokeStyle = '#2A2640'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, TW + 2, TH + 2);
      g.font = '22px "Jersey 25"'; g.fillStyle = '#FFD23C'; g.fillText((i + 1) + '. ' + s.t0 + '-' + s.t1 + ' ms', x, y + TH + 22);
      g.font = '17px "Jersey 25"'; g.fillStyle = '#F4ECD8'; var ln = wrap(g, s.type, TW), yy = y + TH + 42; ln.slice(0, 2).forEach(function (l) { g.fillText(l, x, yy); yy += 18; });
      g.fillStyle = '#B8B2D0'; g.font = '15px "Jersey 25"'; wrap(g, s.moves, TW).slice(0, 4).forEach(function (l) { g.fillText(l, x, yy); yy += 16; });
      g.fillStyle = '#86F2E6'; wrap(g, 'SERVES: ' + s.rule, TW).slice(0, 2).forEach(function (l) { g.fillText(l, x, yy); yy += 16; }); });
    return c; }
  var ANIM = window.ANIM = { ready: false, films: FILMS, shot: shot, caption: caption, sheet: sheet, errors: function () { return ERR.slice(); } };
  function boot() { var ks = { sky: 'deck-sky.png', us: 'deck-us.png', deck: 'deck-deck.png', card: '../slice2/hud-card-tide.png' }, n = 0, N = Object.keys(ks).length;
    Object.keys(ks).forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (++n === N) go(); }; im.src = ks[k]; IMG[k] = im; }); }
  function go() { PEOPLE.ready(function () { me = PEOPLE.avatar(); crew = [PEOPLE.crewmate('brakka'), PEOPLE.crewmate('tide')]; mkTargets();
    function wait() { if (!window.B2 || !B2.ready) return setTimeout(wait, 50); document.fonts.load('40px "Jersey 25"').then(function () { ANIM.ready = true; if (window.ANIMonready) window.ANIMonready(); }); } wait(); }); }
  boot();
})();
