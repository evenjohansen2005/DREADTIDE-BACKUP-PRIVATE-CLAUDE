/* STORYBOARDS 2 (brief 102, Opus 5.5 helper, 2026-12-15). STILLS ONLY: a sea-born CALAMITY (K1-K3), the CLIMBING NUMBER (N1-N3),
   weapons worthy of their titles (the 7-tier dress + 4 new sea-born weapons), CHEST AURAS.
   Every scene is painted on a 640 x 360 ART canvas and blitted at exactly 2x (1 art px = 2x2 screen px, the game's grid); words are drawn at
   screen resolution on top. Chests: CHESTS.draw (chests.js, the game-style pixel chests) and KRAKENGIFT.drawChest (kraken.js). Weapons: m4's
   native rasteriser (M4.raster) with the 4 new weapons written in m4's own primitive language. Nothing here is animated: every frame is a pure
   function. Read only: chests.js, kraken.js, deck-*.png, m4-weapons, shared/people.js.
   window.B2 = { ready, sections, sheet(name) -> canvas, full(sec, row, i) -> canvas 1280x720, errors() } */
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
  var A = cv(AW, AH), X = A.getContext('2d'), AF = cv(AW, AH), XF = AF.getContext('2d'), S = cv(SW, SH), V = S.getContext('2d');
  var IMG = {}, me = null, crew = [], HANDS = {};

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

  /* ------------------------------------------------ the world: sky, sea, deck, captain */
  function deckCache(dy, tint, a) { var k = dy + '|' + tint + '|' + a; deckCache.c = deckCache.c || {}; if (deckCache.c[k]) return deckCache.c[k];
    var c = cv(AW, AH), g = c.getContext('2d'); g.drawImage(IMG.us, 0, dy); g.drawImage(IMG.deck, 0, dy); if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(tint, a); g.fillRect(0, 0, AW, AH); } return (deckCache.c[k] = c); }
  function deck(dy, tint, a) { X.drawImage(deckCache(dy || 0, tint || '', a || 0), 0, 0); }
  function dusk(tint, a) { X.drawImage(IMG.sky, 0, 0); if (tint) { X.fillStyle = rgba(tint, a); X.fillRect(0, 0, AW, 222); } }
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
  var CAPX = 150, FEET = 252, CX = 268, CBY = 254;
  function captain(x, feet, anim, tick) { if (!me) return; PEOPLE.draw(X, me, x, feet, { size: 'stage', anim: anim || 'idle', tick: tick || 0, noWeapon: true }); }
  function lastTick(anim) { return Math.max(0, PEOPLE.len(me, anim) - 1); }
  function crewHaul(dy, still) { CREWX.forEach(function (c, i) { var h = crew[i]; if (h) PEOPLE.draw(X, h, c - (still ? 0 : (i ? 2 : 0)), FEET + (dy || 0), { size: 'stage', anim: 'crouch', tick: still ? 0 : i % 2, noWeapon: true }); }); }
  var CREWX = [44, 78];
  function hand(anim, tick) {   // copied from chest.js (read only there): the captain with and without his cutlass gives the grip + angle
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

  /* chests: m = whole art px per native px (1 = fight size on the deck) */
  function chestScale(m) { return m * 36 / 220; }
  function chest(G, type, x, fy, m, t, state) { CHESTS.draw(G, type, CHESTS.pick[type] || 'A', x, fy, chestScale(m), t || 0, state || 'closed'); }
  function chestBox(type, x, fy, m) { var a = CHESTS.anchors(type, CHESTS.pick[type] || 'A', x, fy, chestScale(m), 'closed', X); return a._box; }

  /* ------------------------------------------------ words (screen px) */
  function word(s, x, y, size, fill, o) { o = o || {}; V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = o.align || 'center'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round';
    if (o.alpha !== undefined) V.globalAlpha = o.alpha;
    V.strokeStyle = o.ink || INK; V.lineWidth = o.edge ? 18 : (o.lw || 9); V.strokeText(s, x, y + (o.drop || 4)); V.strokeText(s, x, y);
    if (o.edge) { V.strokeStyle = o.edge; V.lineWidth = 8; V.strokeText(s, x, y); }
    V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }
  function tierWord(t, x, y, size, o) { var L = LAD[t]; o = o || {}; if (t === 6) { o.edge = FOAM; o.ink = NAVY; } word(o.text || L.n, x, y, size, L.c, o); }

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
  /* the chest on a moving sea: a glass lens of light around it (the gem in glass) */
  function lensGlow(G, x, y, r) { glow(G, x, y, r * 1.5, r * 1.3, FOAM, 0.8); glow(G, x, y, r * 2.6, r * 2.2, TEAL, 0.5); }
  /* the teal sea-light ring on the deck under a CALAMITY chest: a small whirlpool of seawater */
  function deckPool(G, x, fy, m, rot) { maelstrom(G, x, fy + 1, 30 * m, 6 * m, 0.8, rot); }
  function calamityAura(G, GF, x, fy, m, t) {
    glow(G, x, fy - 20 * m, 44 * m, 40 * m, TEAL, 0.7); glow(G, x, fy - 20 * m, 22 * m, 20 * m, FOAM, 0.45); deckPool(G, x, fy, m, t / 900);
    for (var i = 0; i < 14; i++) { var ph = frac(t / 2600 + hash(i, 2, 7)), ax = x + (hash(i, 3, 7) - 0.5) * 60 * m + Math.sin(ph * 6 + i) * 3 * m, ay = fy - 4 * m - ph * 64 * m; blk(GF, ax, ay, i % 3 ? 2 * Math.min(m, 2) : 3 * Math.min(m, 2), i % 2 ? SEA.tealL : FOAM); }
    for (var j = 0; j < 6; j++) blk(GF, x + (hash(j, 9, 4) - 0.5) * 34 * m, fy - (6 + hash(j, 8, 4) * 24) * m, 2, SEA.teal); }

  /* ================================================ GENERIC RARITY AURA (the chest shows the climb) */
  function rarAura(G, GF, x, fy, m, tier, t) {
    if (tier === 6) return calamityAura(G, GF, x, fy, m, t);
    var c = LAD[tier].c, k = 0.4 + tier * 0.1, cy = fy - 20 * m;
    if (tier >= 1) glow(G, x, cy, (30 + tier * 4) * m, (28 + tier * 4) * m, c, k);
    if (tier >= 3) for (var s = -1; s <= 1; s++) fillPoly(G, [[x + s * 13 * m - 3 * m, cy], [x + s * 13 * m + 3 * m, cy], [x + s * 18 * m + 5 * m, cy - 70 * m], [x + s * 18 * m - 5 * m, cy - 70 * m]], rgba(c, 0.12 + tier * 0.02));
    if (tier >= 1) ring(G, x, fy, 24 * m, 5 * m, 2 * m, rgba(c, 0.8));
    var n = tier * 3; for (var i = 0; i < n; i++) { var ph = frac(t / 2200 + hash(i, tier, 5)), ax = x + (hash(i, 6, 5) - 0.5) * 50 * m, ay = fy - 6 * m - ph * (40 + tier * 6) * m; blk(GF, ax, ay, i % 3 ? 2 : 3, i % 2 ? c : mixh(c, '#FFFFFF', 0.5)); }
  }

  /* ================================================ TYPE AURAS (brief 102 section 4) */
  function coin(G, x, y, w) { var hw = Math.max(1, w); ell(G, x, y, hw + 1, 3, INK); ell(G, x, y, hw, 2, '#E0A020'); if (hw > 1.5) rect(G, x - hw + 1, y - 1, Math.max(1, hw - 1), 1, '#FFF4D8'); }
  var AURA = {
    regular: function () {},
    gold: function (G, GF, x, fy, m, t) { var cy = fy - 20 * m; glow(G, x, cy, 34 * m, 30 * m, '#FFD860', 0.6);
      for (var i = 0; i < 9; i++) { var a = t / 900 + i * TAU / 9, px = x + Math.cos(a) * 30 * m, py = cy + Math.sin(a) * 8 * m - 6 * m, w = Math.abs(Math.cos(a * 1.7 + i)) * 3 * Math.min(m, 2); coin(Math.sin(a) < 0 ? G : GF, px, py, Math.max(1, w)); }
      [[-14, -26, 6], [16, -14, 4], [4, -34, 5]].forEach(function (s, k) { sparkle(GF, x + s[0] * m, fy + s[1] * m, s[2] * Math.min(m, 2), '#FFF0A8', '#FFFFFF'); }); },
    diamond: function (G, GF, x, fy, m, t) { var cy = fy - 20 * m; glow(G, x, cy, 34 * m, 30 * m, '#BFF0FF', 0.6);
      for (var b = 0; b < 3; b++) ell(G, x, fy - 1 - b, (34 - b * 6) * m, (4 - b) * m, rgba('#DFF8FF', 0.18));
      for (var i = 0; i < 18; i++) { var ph = frac(t / 3200 + hash(i, 1, 3)), px = x + (hash(i, 2, 3) - 0.5) * 56 * m + Math.sin(ph * 5 + i) * 3 * m, py = fy - 2 * m - ph * 60 * m; var s = (i % 3 === 0 ? 3 : 2) + (m > 1 ? 1 : 0); if (i % 4 === 0) rhomb(GF, px, py, 3 * Math.min(m, 2), '#EEF8FF'); else blk(GF, px, py, s, i % 2 ? '#BFF0FF' : '#FFFFFF'); } },
    ruby: function (G, GF, x, fy, m, t) { var cy = fy - 18 * m, beat = 0.6 + 0.4 * Math.sin(t / 300);
      glow(G, x, cy, 34 * m, 32 * m, '#FF3A3A', 0.75 * beat); ring(G, x, fy, (20 + 10 * beat) * m, (4 + 2 * beat) * m, 2 * m, rgba('#FF5A5A', 0.55));
      [[-16, -30, 7], [18, -24, 5], [0, -40, 4]].forEach(function (s, k) { var px = x + s[0] * m, py = fy + s[1] * m, r = s[2] * Math.min(m, 2); fillPoly(GF, [[px, py - r], [px + r * 0.7, py - r * 0.2], [px, py + r], [px - r * 0.7, py - r * 0.2]], '#C40E22'); fillPoly(GF, [[px, py - r], [px + r * 0.7, py - r * 0.2], [px, py]], '#FF6A58'); rect(GF, px - 1, py - r * 0.5, 1, 2, '#FFE0D8'); }); },
    deepsea: function (G, GF, x, fy, m, t) { var cy = fy - 20 * m; glow(G, x, cy, 34 * m, 30 * m, '#19D3C5', 0.45);
      for (var i = 0; i < 9; i++) { var ph = frac(t / 2800 + hash(i, 4, 4)), px = x + (hash(i, 5, 4) - 0.5) * 44 * m + Math.sin(ph * 7 + i) * 3 * m, py = fy - 8 * m - ph * 64 * m, r = (1.5 + hash(i, 6, 4) * 2) * Math.min(m, 2);
        disc(GF, px, py, r + 1, '#0B4F5E'); disc(GF, px, py, r, '#86F2E6'); disc(GF, px, py, Math.max(0.6, r - 1.2), '#1A8A8A'); rect(GF, px - r * 0.5, py - r * 0.5, 1, 1, '#FFFFFF'); }
      for (var j = 0; j < 14; j++) { var sx = x + (hash(j, 7, 4) - 0.5) * 80 * m, sy = fy - hash(j, 8, 4) * 56 * m, on = frac(t / 1700 + hash(j, 9, 4)) < 0.6; if (on) { glow(G, sx, sy, 4, 4, '#19D3C5', 0.6); blk(GF, sx, sy, 2, j % 3 ? '#19D3C5' : '#B8FFD8'); } } },
    kraken: function (G, GF, x, fy, m, t) { var cy = fy - 20 * m; glow(G, x, cy, 36 * m, 30 * m, '#19D3C5', 0.4);
      [[-1, 0.0], [1, 1.7], [-1, 3.1]].forEach(function (tt, k) { var pts = [], base = x + tt[0] * (18 + k * 8) * m, sw = Math.sin(t / 700 + tt[1]);
        for (var i = 0; i <= 42; i++) { var u = i / 42; pts.push([base + tt[0] * (u * 14 * m + Math.sin(u * 4 + sw) * 6 * m * u), fy + 2 * m - u * (52 + k * 8) * m]); }
        for (var j = 0; j < pts.length; j++) { var r = lerp(6, 1.5, j / 42) * Math.min(m, 2) * 0.9; disc(G, pts[j][0], pts[j][1], r, rgba('#2A0A36', 0.55)); }
        for (var q = 6; q < pts.length - 4; q += 6) { var on = frac(t / 900 + q * 0.13 + k) < 0.7; if (on) { blk(G, pts[q][0] - tt[0] * 3 * Math.min(m, 2), pts[q][1], 2 * Math.min(m, 2), '#19D3C5'); glow(G, pts[q][0] - tt[0] * 3 * m, pts[q][1], 5, 5, '#19D3C5', 0.5); } } }); },
    lightning: function (G, GF, x, fy, m, t) { var cy = fy - 22 * m; glow(G, x, cy, 36 * m, 34 * m, '#8A6CFF', 0.65);
      [[-1, 0], [1, 1], [-1, 2]].forEach(function (s, k) { var a = hash(k, Math.floor(t / 120), 3), x0 = x + s[0] * 10 * m, y0 = cy - (6 + k * 6) * m, pts = [[x0, y0]];
        for (var i = 1; i <= 4; i++) pts.push([x0 + s[0] * i * 5 * m, y0 + (hash(i, k, Math.floor(t / 120)) - 0.5) * 10 * m - i * m]);
        thick(GF, pts, 3 * Math.min(m, 2), '#6A4CFF', 1); thick(GF, pts, 1.5 * Math.min(m, 2), '#DCD6FF', 1); }); }
  };

  /* ================================================ SEA EVENT CARDS (N1): pixel objects, 28 x 38 native */
  var CARDC = {};
  function cardCanvas(icon) { if (CARDC[icon]) return CARDC[icon]; var c = cv(30, 40), g = c.getContext('2d'), kr = icon === 'kraken';
    rect(g, 1, 1, 28, 38, INK); rect(g, 2, 2, 26, 36, kr ? '#118E92' : '#86592C'); rect(g, 2, 2, 26, 1, kr ? '#86F2E6' : '#AC7A40'); rect(g, 2, 2, 1, 36, kr ? '#86F2E6' : '#AC7A40'); rect(g, 2, 37, 26, 1, kr ? '#0B4F5E' : '#5A3A1C'); rect(g, 27, 2, 1, 36, kr ? '#0B4F5E' : '#5A3A1C');
    rect(g, 4, 4, 22, 32, INK); rect(g, 5, 5, 20, 30, kr ? NAVY : '#E8DCC0'); rect(g, 5, 31, 20, 4, kr ? '#111A3C' : '#D8C8A4');
    var ox = 5, oy = 7;
    if (icon === 'tailwind') { rect(g, ox + 5, oy + 1, 2, 22, '#4A2E1A'); fillPoly(g, [[ox + 7, oy + 2], [ox + 17, oy + 5], [ox + 15, oy + 12], [ox + 17, oy + 19], [ox + 7, oy + 20]], '#5A3A1C'); fillPoly(g, [[ox + 7, oy + 3], [ox + 16, oy + 6], [ox + 14, oy + 12], [ox + 16, oy + 18], [ox + 7, oy + 19]], '#FFF8E8');
      fillPoly(g, [[ox + 7, oy + 12], [ox + 14, oy + 12], [ox + 16, oy + 18], [ox + 7, oy + 19]], '#C8B890'); [[0, 4], [1, 10], [0, 16]].forEach(function (w) { rect(g, ox + w[0], oy + w[1], 4, 2, '#4AA0FF'); rect(g, ox + 3, oy + w[1] - 1, 2, 1, '#4AA0FF'); }); }
    if (icon === 'tide') { fillPoly(g, [[ox, oy + 22], [ox + 2, oy + 12], [ox + 8, oy + 4], [ox + 16, oy + 3], [ox + 20, oy + 8], [ox + 14, oy + 8], [ox + 12, oy + 14], [ox + 20, oy + 22]], '#0E3E66');
      fillPoly(g, [[ox + 3, oy + 13], [ox + 8, oy + 6], [ox + 15, oy + 5], [ox + 18, oy + 8], [ox + 13, oy + 7], [ox + 9, oy + 13], [ox + 7, oy + 22], [ox + 3, oy + 22]], '#1B6E9A');
      rect(g, ox + 9, oy + 4, 8, 2, '#E8FFF9'); rect(g, ox + 16, oy + 6, 3, 2, '#E8FFF9'); }
    if (icon === 'moon') { rect(g, ox, oy + 16, 20, 7, '#22306A'); rect(g, ox + 2, oy + 18, 6, 1, '#5A6EB8'); rect(g, ox + 11, oy + 20, 7, 1, '#5A6EB8'); disc(g, ox + 10, oy + 9, 8, INK); disc(g, ox + 10, oy + 9, 7, '#C8DCF4'); disc(g, ox + 9, oy + 8, 6, '#F4FFFC'); disc(g, ox + 12, oy + 11, 2, '#C8DCF4'); disc(g, ox + 7, oy + 6, 1.4, '#C8DCF4'); }
    if (icon === 'storm') { ell(g, ox + 10, oy + 5, 10, 5, '#1C1A50'); ell(g, ox + 8, oy + 4, 6, 3, '#2E2C78'); fillPoly(g, [[ox + 11, oy + 6], [ox + 6, oy + 15], [ox + 10, oy + 15], [ox + 7, oy + 24], [ox + 16, oy + 12], [ox + 12, oy + 12], [ox + 15, oy + 6]], INK);
      fillPoly(g, [[ox + 11.5, oy + 7], [ox + 7.5, oy + 14], [ox + 11, oy + 14], [ox + 9, oy + 21], [ox + 14.5, oy + 13], [ox + 11, oy + 13], [ox + 14, oy + 7]], '#FFE27A'); }
    if (icon === 'kraken') { var pts = []; for (var i = 0; i <= 12; i++) { var u = i / 12, a = u * 4.2; pts.push([ox + 10 + Math.cos(a) * (9 - u * 6) - 1, oy + 22 - u * 12 - Math.sin(a) * (6 - u * 3)]); }
      for (var j = 0; j < pts.length; j++) disc(g, pts[j][0], pts[j][1], lerp(3.6, 1.2, j / 12) + 0.8, INK); for (j = 0; j < pts.length; j++) disc(g, pts[j][0], pts[j][1], lerp(3.6, 1.2, j / 12), '#7E2A52');
      for (j = 1; j < pts.length - 2; j += 2) rect(g, pts[j][0], pts[j][1] + 1, 1, 1, '#19D3C5'); disc(g, ox + 10, oy + 9, 3, INK); disc(g, ox + 10, oy + 9, 2.2, '#FFD23C'); rect(g, ox + 9, oy + 8, 1, 1, '#FFF4D8'); }
    return (CARDC[icon] = c); }
  function card(G, icon, x, y, m) { var c = cardCanvas(icon); G.drawImage(c, R(x), R(y), c.width * m, c.height * m); }
  function slam(G, x, y, w, h, col) { [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.3], [-1.3, 0], [1.3, 0]].forEach(function (d, i) { var px = x + w / 2 + d[0] * (w / 2 + 6 + (i % 3) * 3), py = y + h / 2 + d[1] * (h / 2 + 5 + (i % 2) * 4); thick(G, [[px, py], [px + d[0] * 9, py + d[1] * 9]], 3, col, 1); }); }

  /* ================================================ THE DEPTH GAUGE (N3): a brass pressure gauge on a post */
  function gauge(G, x, y, r0, frac0, cracked, tier) {
    rect(G, x - 3, y + r0, 6, 200, INK); rect(G, x - 2, y + r0, 4, 200, '#5A3A1C'); rect(G, x - 2, y + r0, 1, 200, '#86592C');
    disc(G, x, y, r0 + 4, INK); disc(G, x, y, r0 + 3, '#8A5A14'); ring(G, x, y, r0 + 3, r0 + 3, 2, '#E8B840', PI * 1.0, PI * 1.6); disc(G, x, y, r0, INK); disc(G, x, y, r0 - 1, '#E8DCC0');
    ring(G, x, y, r0 - 1, r0 - 1, 2, '#D8C8A4', PI * 0.1, PI * 0.7);
    var a0 = PI * 0.75, span = PI * 1.5;
    for (var k = 0; k < 7; k++) ring(G, x, y, r0 - 3, r0 - 3, 4, LAD[k].c === TEAL ? TEAL : LAD[k].c, a0 + span * k / 7, a0 + span * (k + 1) / 7 - 0.04);
    for (var i = 0; i <= 7; i++) { var a = a0 + span * i / 7; rect(G, x + Math.cos(a) * (r0 - 9) - 1, y + Math.sin(a) * (r0 - 9) - 1, 2, 2, INK); }
    var na = a0 + span * clamp(frac0, -0.04, 1.08), nl = r0 - 6; thick(G, [[x - Math.cos(na) * 5, y - Math.sin(na) * 5], [x + Math.cos(na) * nl, y + Math.sin(na) * nl]], 3, INK, 1.2); thick(G, [[x, y], [x + Math.cos(na) * (nl - 1), y + Math.sin(na) * (nl - 1)]], 1.6, tier === 6 ? TEAL : '#A82030', 0.8);
    disc(G, x, y, 4, INK); disc(G, x, y, 3, '#C98A1C'); rect(G, x - 1, y - 2, 1, 1, '#FFE27A');
    fillPoly(G, [[x - r0 * 0.7, y - r0 * 0.55], [x - r0 * 0.45, y - r0 * 0.78], [x - r0 * 0.35, y - r0 * 0.7], [x - r0 * 0.6, y - r0 * 0.45]], 'rgba(255,255,255,0.55)');
    if (cracked) { [[[0.1, -0.2], [0.45, -0.55], [0.7, -0.35]], [[0.1, -0.2], [-0.35, 0.15], [-0.75, 0.05]], [[0.1, -0.2], [0.3, 0.4], [0.2, 0.8]], [[0.1, -0.2], [-0.2, -0.7]]].forEach(function (l) {
      thick(G, l.map(function (p) { return [x + p[0] * r0, y + p[1] * r0]; }), 3, FOAM, 1); }); }
  }
  function chain(G, x0, y0, x1, y1, col) { var n = Math.max(2, R(Math.hypot(x1 - x0, y1 - y0) / 4)); for (var i = 0; i < n; i++) { var u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u); if (i % 2) rect(G, x - 1, y - 2, 3, 4, INK), rect(G, x, y - 1, 1, 2, col || '#7A8498'); else rect(G, x - 2, y - 1, 4, 3, INK), rect(G, x - 1, y, 2, 1, col || '#B8C2D2'); } }

  /* ================================================ WEAPONS: materials + 4 new sea-born weapons (m4's primitive language) */
  var MATX = { b2teal: ['#05303A', '#0B4F5E', '#118E92', '#19D3C5', '#86F2E6'], b2foam: ['#0B4F5E', '#86F2E6', '#C8FFF6', '#E8FFF9', '#FFFFFF'], b2glow: ['#0B4F5E', '#19D3C5', '#86F2E6', '#E8FFF9', '#FFFFFF'],
    b2drift: ['#140C1C', '#1A2238', '#2C3A5C', '#46597E', '#7A90B8'], b2kelp: ['#140C1C', '#123A1E', '#1E5E2C', '#2E8A3A', '#6AC86A'], b2verd: ['#140C1C', '#1E4A40', '#2E7A62', '#5CB894', '#B8F0D0'],
    b2abyss: ['#140C1C', '#0B1026', '#1A2A55', '#2C4478', '#5A78B0'] };
  function cap(u0, u1, r, m, o) { var p = { t: 'cap', u0: u0, v0: 0, u1: u1, v1: 0, r: r, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function el(u, v, ru, rv, m, o) { var p = { t: 'ell', u: u, v: v, ru: ru, rv: rv, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function pl(pts, m, o) { var p = { t: 'poly', pts: pts, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function ln(pts, r, m, o) { var p = { t: 'line', pts: pts, r: r, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function rc(u0, v0, u1, v1, m, o) { var p = { t: 'rect', u0: u0, v0: v0, u1: u1, v1: v1, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function mirror(pts) { return pts.map(function (p) { return [p[0], -p[1]]; }); }
  var NEW = {
    /* THE MAELSTROM: a drift-wood trident; between its three prongs a ring of seawater turns around a glowing eye */
    maelstrom: { id: 'b2maelstrom', len: 60, name: 'THE MAELSTROM', parts: function () { var o = [cap(-10, 40, 1.3, 'b2drift', { shine: 1 }), el(-11, 0, 2.2, 2.2, 'brass'), el(-11, 0, 1, 1, 'b2glow'), rc(8, -1.7, 10, 1.7, 'brass'), rc(24, -1.7, 26, 1.7, 'brass')];
      o.push(el(51, 0, 5.4, 8.2, 'b2teal', { hole: 1.8 })); o.push(rc(49, -8.4, 51.5, -6.2, 'b2foam')); o.push(rc(52, 6.2, 54, 8.4, 'b2foam')); o.push(el(51, 0, 1.8, 2.6, 'b2glow'));
      var side = [[40, -6], [44, -9], [52, -10], [60, -12.6], [56, -8], [47, -6.6], [42, -4]]; o.push(pl(side, 'steel', { shine: 1 })); o.push(pl(mirror(side), 'steel'));
      o.push(pl([[38, -7], [41, -8.4], [43, -2], [43, 2], [41, 8.4], [38, 7], [40, 0]], 'brass', { shine: 1 })); o.push(el(40.5, 0, 1.4, 1.8, 'b2glow'));
      o.push(pl([[42, -1.8], [56, -1.4], [64, 0], [56, 1.4], [42, 1.8]], 'steel', { shine: 1 })); o.push(pl([[56, -1.4], [52, -3.6], [54, -1.2]], 'steel')); o.push(pl([[56, 1.4], [52, 3.6], [54, 1.2]], 'steel')); return o; } },
    /* LEVIATHAN'S SPINE: a sword of linked vertebrae; a teal marrow glows through the gaps; a fang for a tip */
    spine: { id: 'b2spine', len: 50, name: "LEVIATHAN'S SPINE", parts: function () { var o = [cap(-8, 0, 1.3, 'b2abyss'), el(-9.5, 0, 2.6, 2.4, 'bone'), el(-9.8, -0.6, 0.7, 0.7, 'b2glow'), ln([[0, 0], [46, 0]], 0.9, 'b2glow')];
      o.push(ln([[1, -1.5], [-1.5, -5.5], [1.5, -9]], 0.9, 'bone')); o.push(ln([[1, 1.5], [-1.5, 5.5], [1.5, 9]], 0.9, 'bone')); o.push(el(1, 0, 2.2, 3.2, 'bone', { shine: 1 }));
      for (var i = 0; i < 8; i++) { var u = 4.5 + i * 5.2, s = 1 - i * 0.075; o.push(el(u + 2.2, 0, 2.3 * s, 3 * s, 'bone', { shine: 1 })); o.push(pl([[u + 0.8, -2.2 * s], [u + 4.4, -7 * s], [u + 3.6, -2.2 * s]], 'bone', { shine: 1 })); o.push(pl([[u + 1.2, 2.2 * s], [u + 3.2, 4.6 * s], [u + 3.6, 2.2 * s]], 'bone')); }
      o.push(pl([[45, -2.4], [55, 0], [45, 2.4]], 'bone', { shine: 1 })); o.push(rc(44.4, -1.2, 45.6, 1.2, 'b2glow')); return o; } },
    /* THE DROWNED BELL: a ship's bell raised from a wreck (bronze + verdigris + barnacles) on a kelp-wrapped haft; the clapper is a glowing pearl */
    bell: { id: 'b2bell', len: 34, name: 'DROWNED BELL', parts: function () { var o = [cap(-8, 17, 1.3, 'b2drift')]; for (var u = -6; u < 14; u += 3) o.push(rc(u, -1.4, u + 1.2, 1.4, 'b2kelp', { tone: 2 })); o.push(el(-8.6, 0, 1.6, 1.6, 'brass'));
      var bell = [[15, -2.6], [17, -4.6], [22, -5.6], [27, -6.8], [30.4, -9.4], [31.4, -9.4], [31.4, 9.4], [30.4, 9.4], [27, 6.8], [22, 5.6], [17, 4.6], [15, 2.6]]; o.push(pl(bell, 'brass', { shine: 1 }));
      o.push(el(21, -3.4, 2.6, 1.8, 'b2verd')); o.push(el(26, 4.6, 2.8, 1.8, 'b2verd')); o.push(el(18.6, 2.4, 1.6, 1.2, 'b2verd')); o.push(rc(29.6, -9.6, 31.6, 9.6, 'gold'));
      o.push(el(24, -5.4, 1, 1, 'bone')); o.push(el(27.5, 6.4, 0.9, 0.9, 'bone')); o.push(el(20, 4.6, 0.8, 0.8, 'bone')); o.push(el(32.6, 0, 1.2, 8, 'b2teal')); o.push(el(33.4, 0, 2.2, 2.2, 'b2glow')); return o; } },
    /* THE LIGHTHOUSE LANCE: a striped tower for a shaft, a gallery for a guard, a lantern room for a tip: the lamp throws the beam */
    lance: { id: 'b2lance', len: 68, name: 'LIGHTHOUSE LANCE', parts: function () { var o = [cap(-10, 2, 1.3, 'leather')]; for (var u = -8; u < 1; u += 2.5) o.push(rc(u, -1.4, u + 1, 1.4, 'rope', { tone: 1 })); o.push(el(-10.5, 0, 1.6, 1.6, 'brass'));
      o.push(pl([[2, -2], [8, -7.4], [10, -7.4], [10, 7.4], [8, 7.4], [2, 2]], 'iron', { shine: 1 })); o.push(rc(9, -8, 10.6, 8, 'brass'));
      for (var i = 0; i < 7; i++) { var u0 = 10.6 + i * 6, u1 = u0 + 6, w0 = lerp(5, 2.8, (u0 - 10.6) / 42), w1 = lerp(5, 2.8, (u1 - 10.6) / 42); o.push(pl([[u0, -w0], [u1, -w1], [u1, w1], [u0, w0]], i & 1 ? 'bone' : 'red', { shine: 1 })); }
      o.push(rc(52.6, -4.4, 54.4, 4.4, 'iron')); o.push(rc(54.4, -3.2, 61, 3.2, 'glass')); o.push(rc(57, -3.2, 57.8, 3.2, 'iron')); o.push(el(57.7, 0, 2.2, 2.2, 'sun'));
      o.push(pl([[61, -3.8], [67, 0], [61, 3.8]], 'red', { shine: 1 })); o.push(el(68, 0, 1.3, 1.3, 'brass')); return o; } }
  };

  /* ---------------- THE TIER DRESS: a code overlay on ANY m4 weapon (raster -> per-pixel recolour + aura behind + fx in front) */
  var DRESS = {};
  function dilate(mask, w, h, n) { var a = mask; for (var k = 0; k < n; k++) { var b = new Uint8Array(w * h); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = y * w + x; if (a[i] || (x > 0 && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y > 0 && a[i - w]) || (y < h - 1 && a[i + w])) b[i] = 1; } a = b; } return a; }
  function dressed(def, ang, tier, t) {
    var key = def.id + '|' + ang + '|' + tier + '|' + t; if (DRESS[key]) return DRESS[key];
    var r = M4.raster(def, ang, 0, 0, false), pad = 20, W = r.S + pad * 2, c = cv(W, W), g = c.getContext('2d');
    var KS = def.k || M4.SCALE, aq = ((R(ang / (360 / 64)) % 64) + 64) % 64, a = aq * (360 / 64) * PI / 180, du = Math.sin(a), dv = -Math.cos(a), nu = Math.cos(a), nv = Math.sin(a);
    var ox = r.ox + pad, oy = r.oy + pad, L = def.lenAt ? def.lenAt(0) : def.len, tipX = ox + L * du * KS, tipY = oy + L * dv * KS, midX = ox + L * 0.62 * du * KS, midY = oy + L * 0.62 * dv * KS;
    var src = r.c.getContext('2d').getImageData(0, 0, r.S, r.S).data, mask = new Uint8Array(W * W);
    for (var y = 0; y < r.S; y++) for (var x = 0; x < r.S; x++) if (src[(y * r.S + x) * 4 + 3] > 0) mask[(y + pad) * W + x + pad] = 1;
    function uv(x, y) { var wx = x - ox + 0.5, wy = y - oy + 0.5; return [(wx * nv - wy * nu) / KS, (du * wy - dv * wx) / KS]; }
    function halo(n, col, al) { var d = dilate(mask, W, W, n); paint(g, 0, 0, W, W, function (x, y) { return d[y * W + x] && !mask[y * W + x] ? col : null; }); }
    /* --- behind */
    if (tier === 3) { glow(g, midX, midY, L * 0.7, L * 0.7, '#B060FF', 0.55); }
    if (tier === 4) { glow(g, midX, midY, L * 0.8, L * 0.8, '#FFD23C', 0.55);   /* the light trail: a filled crescent behind the swing */
      var tr = []; for (var i = 0; i <= 10; i++) { var aa = a - 1.2 + i * 0.12; tr.push([ox + Math.sin(aa) * L * KS * 0.98, oy - Math.cos(aa) * L * KS * 0.98]); } for (i = 10; i >= 0; i--) { var ab = a - 1.2 + i * 0.12; var rr2 = L * KS * (0.98 - 0.22 * Math.sin(PI * i / 10)); tr.push([ox + Math.sin(ab) * rr2, oy - Math.cos(ab) * rr2]); }
      fillPoly(g, tr, 'rgba(255,210,60,0.45)'); }
    if (tier === 5) { glow(g, midX, midY, L * 0.85, L * 0.85, '#FF2E63', 0.6); var d4 = dilate(mask, W, W, 4), d2 = dilate(mask, W, W, 2); paint(g, 0, 0, W, W, function (x, y) { var i = y * W + x; return mask[i] ? null : d2[i] ? '#FF2E63' : d4[i] ? '#7A0A28' : null; }); }
    if (tier === 6) { var hr = Math.max(12, L * KS * 0.36); glow(g, midX, midY, hr * 1.8, hr * 1.8, TEAL, 0.45);
      paint(g, midX - hr, midY - hr, midX + hr, midY + hr, function (x, y) { var nx = (x + 0.5 - midX) / hr, ny = (y + 0.5 - midY) / hr, r = Math.sqrt(nx * nx + ny * ny); if (r > 1) return null; var ss = frac(3 * Math.atan2(ny, nx) / TAU - 2.2 * Math.log(Math.max(r, 0.05)) + 0.3);
        if (r > 0.9) return ss < 0.3 ? SEA.teal : SEA.navy3; return ss < 0.16 ? SEA.tealM : ss < 0.22 ? SEA.teal : r < 0.25 ? SEA.tealD : SEA.navy2; }); }
    if (tier === 2) halo(1, '#4AA0FF'); if (tier === 3) halo(1, '#B060FF'); if (tier === 4) { var d1 = dilate(mask, W, W, 1), d2b = dilate(d1, W, W, 1); paint(g, 0, 0, W, W, function (x, y) { var i = y * W + x; return mask[i] ? null : d1[i] ? '#FFD23C' : d2b[i] ? '#A86A10' : null; }); }
    if (tier === 6) { var d1c = dilate(mask, W, W, 1); paint(g, 0, 0, W, W, function (x, y) { var i = y * W + x; return !mask[i] && d1c[i] ? SEA.tealL : null; }); }
    /* --- the weapon, recoloured per tier */
    g.drawImage(r.c, pad, pad);
    var inkC = rgb('#140C1C');
    paint(g, pad, pad, pad + r.S, pad + r.S, function (x, y) { var o = ((y - pad) * r.S + (x - pad)) * 4; if (!src[o + 3]) return null; var isInk = src[o] === inkC[0] && src[o + 1] === inkC[1] && src[o + 2] === inkC[2], q = uv(x, y), lum = (src[o] * 3 + src[o + 1] * 6 + src[o + 2]) / 10;
      if (isInk) return tier === 6 ? NAVY : null;
      if (tier === 1 && q[0] > -6.5 && q[0] < 1.5 && Math.abs(q[1]) < 2.2) return frac(q[0] / 2.4) < 0.55 ? '#5CE06A' : '#1E7A34';
      if (tier === 2 && lum > 170) return lum > 215 ? '#E4F2FF' : '#8CC8FF';
      if (tier === 3 && q[0] > L * 0.3 && q[0] < L * 0.95 && frac(q[0] / 7) < 0.3 && Math.abs(q[1]) < 1.3) return '#E0C0FF';
      if (tier === 4 && lum > 200) return '#FFF4D8';
      if (tier === 6) { var vv = Math.abs(q[1] - Math.sin(q[0] * 0.45) * 1.1), v2 = Math.abs(q[1] + 0.9 - Math.sin(q[0] * 0.31 + 2) * 1.6);
        if (q[0] > -4 && (vv < 0.45 || v2 < 0.35)) return vv < 0.2 ? '#E8FFF9' : TEAL;
        var cc = [src[o], src[o + 1], src[o + 2]], k2 = def.id.indexOf('b2') === 0 ? 0.12 : 0.4; return '#' + cc.map(function (v, j) { return ('0' + R(lerp(v, rgb(NAVY)[j] + (j ? 20 : 4), k2)).toString(16)).slice(-2); }).join(''); }
      return null; });
    /* --- in front */
    if (tier === 1) { var gx = ox - 1, gy = oy; thick(g, [[gx, gy], [gx - 4, gy + 6], [gx - 2, gy + 12], [gx - 6, gy + 16]], 3, '#1E7A34', 2); thick(g, [[gx, gy], [gx - 3, gy + 5], [gx - 1, gy + 11]], 2, '#5CE06A', 1); }
    if (tier === 2) sparkle(g, tipX, tipY, 6, '#8CC8FF', '#FFFFFF');
    if (tier === 3) for (var rn = 0; rn < 3; rn++) { var ru = L * (0.4 + rn * 0.2); blk(g, ox + ru * du * KS - 4 * nu, oy + ru * dv * KS - 4 * nv, 2, '#E0C0FF'); }
    if (tier === 4) { sparkle(g, tipX, tipY, 8, '#FFE27A', '#FFFFFF'); sparkle(g, ox + L * 0.45 * du * KS, oy + L * 0.45 * dv * KS, 5, '#FFE27A', '#FFFFFF'); }
    if (tier === 5) for (var sp = 0; sp < 9; sp++) { var su = L * hash(sp, 3, 3), sx = ox + su * du * KS + (hash(sp, 4, 3) - 0.5) * 10, sy = oy + su * dv * KS - 4 - hash(sp, 5, 3) * 14; blk(g, sx, sy, sp % 3 ? 2 : 3, sp % 2 ? '#FF2E63' : '#FFB0C0'); }
    if (tier === 6) { /* water swirling around it (filled arcs) + foam spraying off the edge */
      ring(g, midX, midY, L * KS * 0.36, L * KS * 0.14, 3, SEA.teal, PI * 0.1, PI * 0.9); ring(g, midX, midY, L * KS * 0.36, L * KS * 0.14, 3, FOAM, PI * 0.15, PI * 0.4);
      for (var fs = 0; fs < 10; fs++) { var fu = L * (0.35 + 0.6 * hash(fs, 7, 3)), side = fs % 2 ? 1 : -1, fx = ox + fu * du * KS + side * nu * (4 + hash(fs, 8, 3) * 8), fy = oy + fu * dv * KS + side * nv * (4 + hash(fs, 8, 3) * 8); blk(g, fx, fy, fs % 3 ? 2 : 3, fs % 3 ? SEA.tealL : FOAM); }
      sparkle(g, tipX, tipY, 7, SEA.tealL, '#FFFFFF'); }
    var bx0 = W, by0 = W, bx1 = 0, by1 = 0, dd = g.getImageData(0, 0, W, W).data; for (var yy = 0; yy < W; yy++) for (var xx = 0; xx < W; xx++) if (mask[yy * W + xx] && dd[(yy * W + xx) * 4 + 3]) { bx0 = Math.min(bx0, xx); bx1 = Math.max(bx1, xx); by0 = Math.min(by0, yy); by1 = Math.max(by1, yy); }
    return (DRESS[key] = { c: c, gx: ox, gy: oy, bcx: (bx0 + bx1) / 2, bcy: (by0 + by1) / 2, tipX: tipX, tipY: tipY, midX: midX, midY: midY }); }
  /* draw a dressed weapon with its grip at (x, y) in G, every art px = m px of G */
  function drawDressed(G, def, x, y, ang, tier, m, t) { var d = dressed(def, ang, tier, t || 0); G.imageSmoothingEnabled = false; G.drawImage(d.c, R(x - d.gx * m), R(y - d.gy * m), d.c.width * m, d.c.height * m); return d; }

  /* ================================================ FRAMES */
  function bltArt() { V.imageSmoothingEnabled = false; V.drawImage(A, 0, 0, SW, SH); }
  function bltFront() { V.imageSmoothingEnabled = false; V.drawImage(AF, 0, 0, SW, SH); }
  function clearAll() { X.clearRect(0, 0, AW, AH); XF.clearRect(0, 0, AW, AH); V.clearRect(0, 0, SW, SH); V.fillStyle = '#000'; V.fillRect(0, 0, SW, SH); }
  function F(cap, art, scr, mid) { return { cap: cap, art: art, scr: scr, mid: mid }; }
  function render(fr) { clearAll(); if (fr.art) fr.art(); bltArt(); if (fr.mid) fr.mid(); bltFront(); if (fr.scr) fr.scr(); return S; }

  /* ---------------- CALAMITY K1 THE MAELSTROM */
  function k1(stage) {
    var hz = 118, tilt = [0, 0.03, 0.045, 0.012][stage], dy = [0, 0, 52, 0][stage];
    return F(['K1 ANTICIPATION: the sea starts to TURN; a teal light deep below', 'K1 BUILD: a whirlpool opens, the horizon tilts, foam spirals in', 'K1 HIT: the chest rides up out of the eye; CALAMITY', 'K1 HOLD: on deck, the sea still turning under it'][stage], function () {
      nightSky(hz, tilt); nightSea(hz, tilt, AH, stage === 0 ? 60 : 20);
      if (stage === 0) { maelstrom(X, 360, 168, 250, 34, 0.22, 0.1, hz, tilt); glow(X, 360, 168, 26, 8, TEAL, 0.6); }
      if (stage === 1) { maelstrom(X, 350, 170, 300, 46, 0.75, 0.35, hz, tilt); glow(X, 350, 172, 60, 18, TEAL, 0.7);
      }
      if (stage === 2) { maelstrom(X, 330, 200, 330, 64, 1, 0.6, hz, tilt, 1); glow(X, 330, 200, 120, 40, TEAL, 0.8); column(X, 330, 204, 124, 34, 20, 0.4);
        lensGlow(X, 330, 96, 50); spray(XF, 330, 124, 36, 70, 11, [FOAM, SEA.tealL, SEA.teal], true); chest(X, 'ruby', 330, 124, 2, 300); }
      if (stage === 3) { maelstrom(X, 340, 168, 280, 40, 0.45, 0.9, hz, tilt); glow(X, 340, 170, 50, 14, TEAL, 0.5); }
      deck(dy, NAVY, stage === 2 ? 0.5 : 0.6);
      if (stage < 2) captain(CAPX, FEET, stage ? 'stagger' : 'idle', stage ? 1 : 0); else if (stage === 2) captain(CAPX, FEET + dy, 'hit', 3); else captain(CAPX, FEET, 'victory', lastTick('victory'));
      if (stage === 1) spray(XF, 300, 196, 18, 60, 4, [FOAM, SEA.tealL], true);
      if (stage === 3) { calamityAura(X, XF, 320, CBY + 4, 2, 600); chest(X, 'ruby', 320, CBY + 4, 2, 300); spray(XF, 320, CBY - 40, 10, 40, 21, [SEA.tealL, FOAM]); }
    }, function () { if (stage === 2) tierWord(6, 640, 684, 104); if (stage === 3) { tierWord(6, 640, 112, 84); word('1 in 80,000', 640, 160, 34, FOAM, { ink: NAVY, lw: 7 }); } }); }

  /* ---------------- CALAMITY K2 THE WALL OF WATER */
  function k2(stage) {
    var hz = 150;
    return F(['K2 ANTICIPATION: a dark ridge rises on the horizon', 'K2 BUILD: a wave taller than the mast, moon shining through', 'K2 HIT: frozen at its peak, the chest inside like a gem in glass', 'K2 HOLD: it broke over the ship; the chest is left on deck'][stage], function () {
      nightSky(hz, 0, 50);
      if (stage === 0) { moon(X, 430, 104, 22); nightSea(hz, 0, AH, 50); paint(X, 0, hz - 30, AW, hz + 1, function (x, y) { var top = hz - 14 - 10 * Math.sin(x / 80 + 1) - 6 * hash(Math.floor(x / 16), 2, 2); return y >= top ? (y < top + 2 ? SEA.navy4 : SEA.navy2) : null; });
        for (var i = 0; i < 26; i++) { var sx = hash(i, 1, 6) * AW, sy = hz + 6 + hash(i, 2, 6) * 40; fillPoly(X, [[sx, sy], [sx + 16, sy - 3], [sx + 16, sy - 1], [sx, sy + 2]], SEA.navy4); } }
      if (stage === 1) { moon(X, 430, 90, 22); nightSea(hz, 0, AH, 10); wall(X, hz + 40, 186, 420, [430, 80, 22]); spray(X, 400, 30, 30, 90, 5, [FOAM, SEA.tealL], false); }
      if (stage === 2) { nightSea(hz, 0, AH, 0); wall(X, hz + 40, 196, 420, [480, 56, 20], [330, 118, 54], 1); lensGlow(X, 330, 112, 40); for (var j = 0; j < 40; j++) blk(X, hash(j, 3, 8) * AW, 8 + hash(j, 4, 8) * 50, j % 3 ? 2 : 3, j % 2 ? SEA.teal : SEA.tealL);
        chest(X, 'ruby', 330, 146, 3, 300); }
      if (stage === 3) { moon(X, 470, 70, 18, ['#0B4F5E', '#118E92', '#86F2E6', '#E8FFF9']); nightSea(hz, 0, AH, 0);
        for (var fp = 0; fp < 22; fp++) { var fx = hash(fp, 1, 1) * AW, fy = hz + 4 + Math.pow(hash(fp, 2, 1), 1.4) * 52, fw = 10 + hash(fp, 3, 1) * 30 * (fy - hz) / 30; ell(X, fx, fy, fw, 1.5 + (fy - hz) / 30, SEA.tealM); ell(X, fx - 3, fy - 1, fw * 0.6, 1 + (fy - hz) / 50, FOAM); } }
      deck(0, NAVY, 0.6);
      if (stage === 3) { for (var p = 0; p < 7; p++) { var px = 40 + p * 90 + hash(p, 5, 5) * 30, py = 280 + hash(p, 6, 5) * 60, pw = 26 + hash(p, 7, 5) * 40; ell(X, px, py, pw, 3 + hash(p, 8, 5) * 3, rgba(SEA.tealL, 0.5)); ell(X, px - 4, py - 1, pw * 0.5, 1.5, rgba(FOAM, 0.8)); }
        calamityAura(X, XF, 320, CBY + 4, 2, 900); chest(X, 'ruby', 320, CBY + 4, 2, 300); for (var d = 0; d < 8; d++) blk(XF, 300 + d * 6, CBY - 30 + (d % 3) * 8, 2, SEA.tealL); }
      captain(CAPX, FEET, ['idle', 'stagger', 'hit', 'victory'][stage], [0, 1, 3, lastTick('victory')][stage]);
      if (stage === 3) for (var r = 0; r < 60; r++) blk(XF, hash(r, 1, 4) * AW, hash(r, 2, 4) * 200, 2, r % 3 ? rgba(SEA.tealL, 0.8) : FOAM);
    }, function () { if (stage === 2) tierWord(6, 640, 684, 104); if (stage === 3) { tierWord(6, 640, 112, 84); word('1 in 80,000', 640, 160, 34, FOAM, { ink: NAVY, lw: 7 }); } }); }

  /* ---------------- CALAMITY K3 THE DROWNED MOON */
  function k3(stage) {
    var hz = 140;
    return F(['K3 ANTICIPATION: a huge moon touches the sea', 'K3 BUILD: the moon sinks INTO the sea; the water lights up', 'K3 HIT: the moon is under the sea; the chest rises from its light', 'K3 HOLD: the moon comes back TEAL behind the chest'][stage], function () {
      nightSky(hz, 0, 60);
      var mx = 380, my = [86, 140, 200, 0][stage], mr = 54;
      if (stage === 0) { moon(X, mx, my, mr); nightSea(hz, 0, AH, 40); for (var i = 0; i < 9; i++) rect(X, mx - 30 + hash(i, 1, 1) * 30 - i * 2, hz + 4 + i * 6, 40 + i * 6 - hash(i, 2, 1) * 20, 2, i % 2 ? '#9CC0CC' : '#5A7A98'); }
      if (stage === 1) { moon(X, mx, my, mr); nightSea(hz, 0, AH, 10);
        paint(X, mx - 150, hz, mx + 150, 220, function (x, y) { var nx = (x + 0.5 - mx) / mr, ny = (y + 0.5 - hz) / (mr * 0.35); var r = nx * nx + ny * ny; if (r < 1) return r < 0.4 ? SEA.tealL : SEA.teal; var rr = Math.sqrt((x + 0.5 - mx) * (x + 0.5 - mx) / 4 + (y + 0.5 - hz) * (y + 0.5 - hz) * 2.2); return frac(rr / 22) < 0.14 ? FOAM : r < 2.4 ? SEA.tealM : null; });
        glow(X, mx, hz + 4, 140, 30, TEAL, 0.6); }
      if (stage === 2) { nightSea(hz, 0, AH, 0); glow(X, mx, 186, 240, 60, TEAL, 0.7);
        paint(X, 0, hz + 1, AW, 230, function (x, y) { var nx = (x + 0.5 - mx) / 170, ny = (y + 0.5 - 190) / 46, r = Math.sqrt(nx * nx + ny * ny); if (r < 1) return r < 0.5 ? SEA.tealL : r < 0.8 ? SEA.teal : SEA.tealM; return frac(r * 3.2) < 0.12 && r < 2.2 ? SEA.tealM : null; });
        fillPoly(X, [[mx - 40, 192], [mx - 14, 136], [mx + 14, 136], [mx + 40, 192]], SEA.teal); fillPoly(X, [[mx - 24, 190], [mx - 8, 140], [mx + 8, 140], [mx + 24, 190]], SEA.tealL);
        lensGlow(X, mx, 110, 46); spray(XF, mx, 140, 30, 60, 7, [SEA.tealL, SEA.teal], true); chest(X, 'ruby', mx, 140, 2, 300); }
      if (stage === 3) { moon(X, 480, 84, 44, ['#0B4F5E', '#118E92', '#86F2E6', '#E8FFF9']); nightSea(hz, 0, AH, 0); paint(X, 0, hz + 1, AW, 210, function (x, y) { return Math.abs(x - 480) < 44 - (y - hz) * 0.3 && frac((y - hz) / 6) < 0.5 ? SEA.tealM : null; }); }
      deck(stage === 2 ? 40 : 0, NAVY, 0.6);
      captain(CAPX, FEET + (stage === 2 ? 40 : 0), ['idle', 'stagger', 'hit', 'victory'][stage], [0, 1, 3, lastTick('victory')][stage]);
      if (stage === 3) { calamityAura(X, XF, 330, CBY + 4, 2, 1200); chest(X, 'ruby', 330, CBY + 4, 2, 300); }
    }, function () { if (stage === 2) tierWord(6, 640, 684, 104); if (stage === 3) { tierWord(6, 560, 112, 84); word('1 in 80,000', 560, 160, 34, FOAM, { ink: NAVY, lw: 7 }); } }); }

  /* ---------------- THE CLIMBING NUMBER */
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function bigNum(n, tier, size, o) { o = o || {}; var y = o.y || 196; if (o.ghost !== undefined) word(num(o.ghost), 640, y - size * 0.7, size * 0.7, LAD[0].c, { alpha: 0.35, lw: 6 });
    if (o.shake) [[-14, 0, TEAL], [14, 0, FOAM]].forEach(function (s) { word(num(n), 640 + s[0], y + s[1], size, s[2], { alpha: 0.35, lw: 0, drop: 0 }); });
    if (o.label !== false) word(o.label || 'LUCK', 640, y - size * 0.86, 34, '#F4ECD8', { lw: 7 });
    tierWord(tier, 640, y, size, { text: num(n) }); }
  function deckScene(tint, a, deckTint, deckA) { dusk(tint, a); deck(0, deckTint, deckA); }
  var EV = { tailwind: ['TAILWIND', 'x2'], tide: ['HIGH TIDE', 'x3'], moon: ['FULL MOON', 'x5'], storm: ['STORM SURGE', 'x10'], kraken: ["KRAKEN'S FAVOUR", 'x25'] };
  function cardScr(icon, x, y, m) { var e = EV[icon], w = 30 * m * 2, h = 40 * m * 2; word(e[0], x + w / 2, y - 12, 30, icon === 'kraken' ? TEAL : '#F4ECD8', { lw: 7, ink: icon === 'kraken' ? NAVY : INK }); word(e[1], x + w + 6, y + h - 10, 76, icon === 'kraken' ? FOAM : '#FFE27A', { align: 'left', ink: icon === 'kraken' ? NAVY : INK, edge: icon === 'kraken' ? TEAL : undefined }); }
  function n1(i) {
    var caps = ['N1 the luck counter rolls 1, 2, 3, 4, 5 ... fast', 'N1 TAILWIND card slams in: x2 -> 12, UNCOMMON lands', 'N1 (HIGH TIDE x3 = 36 RARE) FULL MOON x5 -> 180 EPIC', 'N1 STORM SURGE x10 -> 1,800 LEGENDARY',
      'IT KEEPS GOING 1: 600 ms of stillness. He thinks it is over', 'IT KEEPS GOING 2: the sea darkens; a tentacle brings one more card', 'IT KEEPS GOING 3: x25 -> 45,000: the number blows up', 'IT KEEPS GOING 4: CALAMITY, the chest grown 2x'];
    var tier = [0, 1, 3, 4, 4, 4, 6, 6][i], val = [5, 12, 180, 1800, 1800, 1800, 45000, 45000][i], icon = [null, 'tailwind', 'moon', 'storm', null, 'kraken', null, null][i];
    return F(caps[i], function () {
      if (i <= 2) deckScene(i === 2 ? '#1C1A50' : null, 0.35);
      if (i === 2) { moon(X, 520, 128, 26); X.drawImage(IMG.sky, 0, 156, AW, 66, 0, 156, AW, 66); X.fillStyle = rgba('#1C1A50', 0.35); X.fillRect(0, 156, AW, 66); for (var k = 0; k < 8; k++) rect(X, 500 - k * 3, 160 + k * 5, 40 + k * 6, 2, '#C8DCF4'); deck(0); }
      if (i === 3 || i === 4 || i === 5) { nightSky(150, 0, 0); X.fillStyle = rgba('#2E2C78', 0.4); X.fillRect(0, 0, AW, 150); nightSea(155, 0, AH, 60);
        if (i === 3) { thick(X, [[470, 0], [456, 40], [474, 60], [452, 110], [462, 150]], 5, '#8A6CFF', 3); thick(X, [[470, 0], [456, 40], [474, 60], [452, 110], [462, 150]], 2.5, '#FFE27A', 1.5); for (var rn = 0; rn < 60; rn++) { var rx2 = hash(rn, 1, 3) * AW, ry2 = hash(rn, 2, 3) * 340; fillPoly(XF, [[rx2, ry2], [rx2 + 3, ry2], [rx2 - 3, ry2 + 10], [rx2 - 6, ry2 + 10]], rgba('#8A9AC8', 0.55)); } }
        if (i === 5) { X.fillStyle = rgba(NAVY, 0.6); X.fillRect(0, 0, AW, 220); maelstrom(X, 470, 182, 140, 22, 0.35, 0.2, 155, 0); }
        deck(0, NAVY, i === 5 ? 0.45 : 0.3); }
      if (i >= 6) { nightSky(150, 0); nightSea(155, 0, AH, 20); maelstrom(X, 380, 182, 260, 26, 0.9, 0.5, 155, 0); deck(0, NAVY, 0.6); }
      if (i === 1) for (var w = 0; w < 6; w++) fillPoly(XF, [[40 + w * 30, 70 + w * 18], [140 + w * 30, 66 + w * 18], [140 + w * 30, 69 + w * 18], [40 + w * 30, 73 + w * 18]], rgba('#E8F4FF', 0.6));
      var m2 = i === 7 ? 2 : 1, cx = i === 7 ? 330 : CX; rarAura(X, XF, cx, CBY, m2, tier, 500 + i * 300); chest(X, 'gold', cx, CBY, m2, 600);
      captain(CAPX, FEET, i === 4 ? 'victory' : i >= 6 ? 'victory' : i === 5 ? 'hit' : 'idle', i === 4 || i >= 6 ? lastTick('victory') : i === 5 ? 3 : 0);
      if (icon && icon !== 'kraken') { card(XF, icon, 118, 46, 2); slam(XF, 118, 46, 60, 80, '#FFE27A'); }
      if (icon === 'kraken') { var pts = []; for (var t2 = 0; t2 <= 20; t2++) { var u = t2 / 20; pts.push([560 - u * 70 + Math.sin(u * 5) * 14, 214 - u * 150]); } for (var j = 0; j < pts.length; j++) disc(X, pts[j][0], pts[j][1], lerp(14, 5, j / 20) + 1, INK); for (j = 0; j < pts.length; j++) disc(X, pts[j][0], pts[j][1], lerp(14, 5, j / 20), j % 2 ? '#4A1640' : '#621E4A');
        for (j = 2; j < pts.length - 2; j += 2) { blk(X, pts[j][0] - 6, pts[j][1], 3, TEAL); } glow(X, 490, 56, 70, 70, TEAL, 0.5); card(X, 'kraken', 460, 16, 2); }
      if (i === 6) { ring(XF, 330, 180, 300, 160, 6, rgba(TEAL, 0.65)); ring(XF, 330, 180, 220, 110, 4, rgba(FOAM, 0.5)); }
    }, function () {
      if (icon && icon !== 'kraken') cardScr(icon, 236, 92, 2);
      if (icon === 'kraken') cardScr('kraken', 920, 32, 2);
      if (i === 0) bigNum(5, 0, 150, { ghost: 4 });
      else if (i <= 3) bigNum(val, tier, 150, { y: 210 });
      else if (i === 4) { bigNum(1800, 4, 150, { y: 210 }); word('LEGENDARY', 640, 300, 62, LAD[4].c); }
      else if (i === 5) bigNum(1800, 4, 150, { y: 210, shake: 1 });
      else if (i === 6) bigNum(45000, 6, 190, { y: 250 });
      else { bigNum(45000, 6, 110, { y: 150 }); tierWord(6, 640, 250, 90); }
    }); }
  function n2(i) { var od = [3, 40, 900, 80000][i], tier = [0, 2, 4, 6][i], size = [56, 84, 112, 150][i];
    return F(['N2 "1 in 3": small, grey, plain', 'N2 "1 in 40": RARE, bigger, the chest lights blue', 'N2 "1 in 900": LEGENDARY gold fills the deck', 'N2 "1 in 80,000": CALAMITY, the sea turns to abyss'][i], function () {
      if (i < 3) { deckScene(tier ? LAD[tier].d : null, 0.25 + i * 0.1, tier ? LAD[tier].d : null, 0.15 + i * 0.05); } else { nightSky(150, 0); nightSea(155, 0, AH, 20); maelstrom(X, 400, 182, 240, 24, 0.85, 0.4, 155, 0); deck(0, NAVY, 0.6); }
      var m2 = i === 3 ? 2 : 1; rarAura(X, XF, i === 3 ? 320 : CX, CBY, m2, tier, 700); chest(X, 'ruby', i === 3 ? 320 : CX, CBY, m2, 300); captain(CAPX, FEET, i >= 2 ? 'victory' : 'idle', i >= 2 ? lastTick('victory') : 0);
    }, function () { var y = [150, 170, 196, 220][i]; word('1 in', 640 - 0, y - size * 0.82, Math.max(30, size * 0.38), '#F4ECD8', { lw: 7 }); tierWord(tier, 640, y, size, { text: num(od) }); if (i === 3) tierWord(6, 640, 320, 70); }); }
  function n3(i) { var f = [10, 300, 2000, 11000][i], tier = [0, 2, 4, 6][i], fr = [0.06, 0.36, 0.64, 1.07][i];
    return F(['N3 the crew hauls the chain; the gauge reads 10 FATHOMS', 'N3 300 FATHOMS: a blue light far under the hull', 'N3 2,000 FATHOMS: gold light, the sea bulges', 'N3 11,000: the needle breaks the glass; the chest breaks the surface'][i], function () {
      if (i < 3) deckScene(tier ? LAD[tier].d : null, 0.2 + i * 0.08); else { nightSky(150, 0); nightSea(155, 0, AH, 20); }
      if (i > 0 && i < 3) { glow(X, 236, 200, 70 + i * 30, 16 + i * 6, LAD[tier].c, 0.5 + i * 0.15); ell(X, 236, 196, 30 + i * 14, 3, rgba(LAD[tier].c, 0.5)); }
      if (i === 3) { maelstrom(X, 236, 184, 160, 22, 0.9, 0.3, 155, 0); glow(X, 236, 160, 80, 60, TEAL, 0.7); lensGlow(X, 236, 150, 30); spray(XF, 236, 178, 30, 50, 9, [FOAM, SEA.tealL], true); }
      var ce = i === 3 ? 158 : 200; chain(X, 234, 92, 236, ce, i === 3 ? '#86F2E6' : null);
      if (i === 3) chest(X, 'deepsea', 236, 184, 2, 400);
      deck(0, i === 3 ? NAVY : null, i === 3 ? 0.45 : 0); crewHaul(0, i === 0);
      gauge(X, 540, 118, 34, fr, i === 3, tier);
      captain(CAPX + 40, FEET, i === 3 ? 'victory' : 'idle', i === 3 ? lastTick('victory') : 0);
    }, function () { tierWord(tier, 900, 140, i === 3 ? 120 : 96, { text: num(f), align: 'right' }); word('FATHOMS', 900, 186, 34, '#F4ECD8', { align: 'right', lw: 7 }); if (i === 3) tierWord(6, 640, 680, 70); }); }

  /* ---------------- WEAPONS */
  var TIER_W = [{ id: 'rustcut', m: 4, cap: 'small' }, { id: 'lighthouse', m: 3, cap: 'medium' }, { id: 'worldanchor', m: 2, cap: 'huge' }];
  var ANY = ['mop', 'belaypin', 'spyglass', 'coral', 'boardaxe', 'whale', 'mainmast'];
  function tileBack(G, w, h, tier) { G.fillStyle = '#0E0C1A'; G.fillRect(0, 0, w, h); if (tier === 6) { G.fillStyle = NAVY; G.fillRect(0, 0, w, h); } G.fillStyle = LAD[tier].c; G.fillRect(0, h - 8, w, 8); G.strokeStyle = INK; G.lineWidth = 6; G.strokeRect(3, 3, w - 6, h - 6); }
  function tierTile(id, m, tier) { return { cap: LAD[tier].n, tile: function (G, w, h) { tileBack(G, w, h, tier); var def = M4ART[id], ang = 45, d = dressed(def, ang, tier, 400), cx = w / 2 - (d.bcx - d.gx) * m, cy = h / 2 - 4 - (d.bcy - d.gy) * m;
    drawDressed(G, def, cx, cy, ang, tier, m, 400); } }; }
  function newWeaponFrame(key) { var def = NEW[key];
    return F(def.name + ': hand size (left) and card size 4x (right)', function () {
      nightSky(150, 0, 30); nightSea(155, 0, AH, 30); deck(0, NAVY, 0.4); var ps = 'victory', tk = lastTick('victory'), hd = hand(ps, tk);
      glow(X, CAPX, FEET - 30, 70, 60, TEAL, 0.35); captain(CAPX, FEET, ps, tk); drawDressed(X, def, CAPX + hd.dx, FEET + hd.dy, hd.ang, 6, 1, 400);
    }, function () { var px = 680, py = 90, pw = 480, ph = 460; V.fillStyle = INK; V.fillRect(px - 8, py - 8, pw + 16, ph + 16); V.fillStyle = TEAL; V.fillRect(px - 4, py - 4, pw + 8, ph + 8); V.fillStyle = FOAM; V.fillRect(px, py, pw, ph); V.fillStyle = NAVY; V.fillRect(px + 4, py + 4, pw - 8, ph - 8);
      var ang = 45, d = dressed(def, ang, 6, 400), m = 4, cx = px + pw / 2 - (d.bcx - d.gx) * m, cy = py + ph / 2 + 10 - (d.bcy - d.gy) * m; V.save(); V.beginPath(); V.rect(px + 4, py + 4, pw - 8, ph - 8); V.clip(); drawDressed(V, def, cx, cy, ang, 6, m, 400); V.restore();
      word(def.name, px + pw / 2, py + ph + 80, 72, TEAL, { edge: FOAM, ink: NAVY }); tierWord(6, px + pw / 2, py + 54, 40); }); }
  /* the signature moves (what makes the title worthy), stills */
  function moveFrame(key) { var def = NEW[key];
    var caps = { maelstrom: 'THE MAELSTROM: the prongs spin the sea into a waterspout', spine: "LEVIATHAN'S SPINE: the blade unlinks and whips like a sea serpent", bell: 'DROWNED BELL: one toll, rings of seawater', lance: 'LIGHTHOUSE LANCE: the lamp throws its beam across the sea' };
    return F(caps[key], function () {
      nightSky(150, 0, 30); nightSea(155, 0, AH, 30);
      var hd, ps = 'attack', tk = 3; hd = hand(ps, tk);
      if (key === 'maelstrom') { maelstrom(X, 420, 186, 170, 24, 0.9, 0.2, 155, 0); column(X, 420, 190, 20, 26, 12, 0.7); spray(XF, 420, 30, 26, 50, 3, [FOAM, SEA.tealL], false); }
      if (key === 'lance') { fillPoly(X, [[CAPX + 60, FEET - 56], [AW, 60], [AW, 190]], rgba('#FFF0A8', 0.22)); fillPoly(X, [[CAPX + 60, FEET - 54], [AW, 100], [AW, 150]], rgba('#FFF4D8', 0.35)); for (var b = 0; b < 30; b++) blk(X, 300 + hash(b, 1, 2) * 330, 120 + hash(b, 2, 2) * 60, 2, '#FFF0A8'); }
      deck(0, NAVY, 0.4);
      if (key === 'bell') { [3, 2, 1].forEach(function (k) { ring(X, CAPX + 40, FEET - 46, 40 * k, 34 * k, 7, rgba(k === 1 ? FOAM : TEAL, 1 - (k - 1) * 0.3), -PI * 0.45, PI * 0.45); ring(X, CAPX + 40, FEET - 46, 40 * k - 7, 34 * k - 7, 3, rgba(SEA.tealD, 0.8), -PI * 0.45, PI * 0.45); }); spray(XF, CAPX + 150, FEET - 46, 24, 40, 2, [FOAM, SEA.tealL], false); }
      if (key === 'spine') { var pts = []; for (var i = 0; i <= 16; i++) { var u = i / 16; pts.push([CAPX + 30 + u * 300, FEET - 60 - Math.sin(u * PI * 1.7) * 46 * u]); } glow(X, pts[16][0], pts[16][1], 40, 40, TEAL, 0.7); thick(X, pts, 5, SEA.tealD, 3); thick(X, pts, 3, TEAL, 1.5);
        for (var j = 0; j < pts.length; j++) { var rr3 = lerp(7, 3.4, j / 16); fillPoly(X, [[pts[j][0] - rr3 * 0.5, pts[j][1] - rr3 + 1], [pts[j][0] + rr3 * 0.3, pts[j][1] - rr3 * 2.4], [pts[j][0] + rr3 * 0.6, pts[j][1] - rr3 + 1]], INK); fillPoly(X, [[pts[j][0] - rr3 * 0.3, pts[j][1] - rr3 + 1], [pts[j][0] + rr3 * 0.3, pts[j][1] - rr3 * 2.1], [pts[j][0] + rr3 * 0.4, pts[j][1] - rr3 + 1]], '#E8DCC0');
          if (j % 1 === 0) { ell(X, pts[j][0], pts[j][1], rr3 * 0.75 + 1, rr3 + 1, INK); ell(X, pts[j][0], pts[j][1], rr3 * 0.75, rr3, '#E8DCC0'); rect(X, pts[j][0] - rr3 * 0.5, pts[j][1] - rr3 * 0.6, 1, rr3, '#FFFBEA'); rect(X, pts[j][0] + rr3 * 0.2, pts[j][1] - rr3 * 0.6, 1, rr3 * 1.2, '#C8B898'); } }
        fillPoly(X, [[pts[16][0] + 2, pts[16][1] - 5], [pts[16][0] + 18, pts[16][1]], [pts[16][0] + 2, pts[16][1] + 5]], '#E8DCC0'); }
      captain(CAPX, FEET, ps, tk);
      if (key !== 'spine') drawDressed(X, def, CAPX + hd.dx, FEET + hd.dy, key === 'maelstrom' ? 20 : key === 'lance' ? 75 : hd.ang, 6, 1, 400);
      else drawDressed(X, def, CAPX + hd.dx, FEET + hd.dy, 80, 6, 1, 400);
    }, function () { word(def.name, 640, 110, 72, TEAL, { edge: FOAM, ink: NAVY }); }); }

  /* ---------------- AURAS */
  function auraFrame(type, label) { return F(label, function () { deckScene(null, 0); captain(CAPX, FEET, 'idle', 0);
      if (type === 'kraken') { AURA.kraken(X, XF, 250, CBY, 1, 600); AURA.kraken(X, XF, 450, CBY + 6, 2, 900); return; }
      var tk = type === 'lightning' ? 'A' : (CHESTS.pick[type] || 'A');
      AURA[type](X, XF, 250, CBY, 1, 600); CHESTS.draw(X, type, tk, 250, CBY, chestScale(1), 600, 'closed');
      AURA[type](X, XF, 450, CBY + 6, 2, 900); CHESTS.draw(X, type, tk, 450, CBY + 6, chestScale(2), 900, 'closed');
    }, null, type === 'kraken' ? function () { KRAKENGIFT.drawChest(V, 500, (CBY) * 2, 1, 600, 'closed'); KRAKENGIFT.drawChest(V, 900, (CBY + 6) * 2, 2, 900, 'closed'); } : null); }
  function climbFrame(tier, m, label) { return F(label, function () { if (tier === 6) { nightSky(150, 0); nightSea(155, 0, AH, 20); maelstrom(X, 400, 182, 240, 24, 0.7, 0.4, 155, 0); deck(0, NAVY, 0.6); } else deckScene(tier ? LAD[tier].d : null, 0.12 + tier * 0.05);
      captain(CAPX, FEET, tier >= 4 ? 'victory' : 'idle', tier >= 4 ? lastTick('victory') : 0); var x = tier >= 4 ? 330 : CX; rarAura(X, XF, x, CBY + 2, m, tier, 800); chest(X, 'ruby', x, CBY + 2, m, 300);
    }, function () { tierWord(tier, 640, 120, 72); }); }

  /* ================================================ SECTIONS */
  var SECTIONS = {
    calamity: { title: 'CALAMITY x3: THE SEA ITSELF BREAKS (navy #0B1026, teal #19D3C5, foam #E8FFF9; the ruby chest is the only warm thing)', rows: [
      { title: 'K1 THE MAELSTROM (my pick)', frames: [0, 1, 2, 3].map(k1) }, { title: 'K2 THE WALL OF WATER', frames: [0, 1, 2, 3].map(k2) }, { title: 'K3 THE DROWNED MOON', frames: [0, 1, 2, 3].map(k3) }] },
    number: { title: 'THE CLIMBING NUMBER x3: one number, one word, one colour per moment', rows: [
      { title: 'N1 THE LUCK LOG: rolls, then a SEA EVENT card multiplies', frames: [0, 1, 2, 3].map(n1) }, { title: 'N1 continued: IT KEEPS GOING (the pause, then the next jump)', frames: [4, 5, 6, 7].map(n1) },
      { title: 'N2 THE ODDS CLIMB: the number IS the rarity', frames: [0, 1, 2, 3].map(n2) }, { title: 'N3 THE DEPTH GAUGE: hauled up from FATHOMS', frames: [0, 1, 2, 3].map(n3) }] },
    weapons: { title: 'WEAPONS WORTHY OF THEIR TITLES: the 7-tier dress (one code overlay) + 4 new sea-born weapons', rows: [
      { title: 'TIER DRESS on RUSTED CUTLASS (small, drawn 4x)', tiles: [0, 1, 2, 3, 4, 5, 6].map(function (t) { return tierTile('rustcut', 4, t); }) },
      { title: 'TIER DRESS on LIGHTHOUSE LANCE (m4, medium, 3x)', tiles: [0, 1, 2, 3, 4, 5, 6].map(function (t) { return tierTile('lighthouse', 3, t); }) },
      { title: 'TIER DRESS on THE WORLD ANCHOR (huge, 2x): the grey anchor is now ALIVE at CALAMITY', tiles: [0, 1, 2, 3, 4, 5, 6].map(function (t) { return tierTile('worldanchor', 2, t); }) },
      { title: 'the same CALAMITY overlay on 7 other m4 weapons, untouched code (it works on any weapon)', tiles: ANY.map(function (id) { var big = M4ART[id] && (M4ART[id].big || M4ART[id].len > 50); return { cap: id.toUpperCase(), tile: tierTile(id, big ? 2 : id === 'spyglass' || id === 'coral' || id === 'boardaxe' ? 3 : 4, 6).tile }; }) },
      { title: '4 NEW SEA-BORN TOP WEAPONS (m4 primitives, m4 rasteriser): in his hand + on the card', frames: ['maelstrom', 'spine', 'bell', 'lance'].map(newWeaponFrame) },
      { title: 'their signature moves (stills): why the title is earned', frames: ['maelstrom', 'spine', 'bell', 'lance'].map(moveFrame) }] },
    auras: { title: 'CHEST AURAS: each chest at fight size (left) and grown 2x (right)', rows: [
      { title: 'by TYPE (1)', frames: [auraFrame('regular', 'REGULAR: no aura (the baseline)'), auraFrame('gold', 'GOLD: coins orbit, glints'), auraFrame('diamond', 'ICEBOUND: frost motes rise, cold mist'), auraFrame('ruby', 'RUBY: a red gem pulse + gem glints (never lava)')] },
      { title: 'by TYPE (2)', frames: [auraFrame('deepsea', 'DEEP-SEA: bubbles + bioluminescent specks'), auraFrame('kraken', "KRAKEN'S: glowing suckers, swaying tentacle shadows"), auraFrame('lightning', 'STORM MARK: crackling arcs'), climbFrame(3, 1, 'mid-climb: the aura IS the rarity (EPIC)')] },
      { title: 'the RARITY aura during the climb (the chest grows 1x -> 2x -> 3x)', frames: [climbFrame(1, 1, 'UNCOMMON 1x'), climbFrame(4, 2, 'LEGENDARY 2x'), climbFrame(5, 2, 'MYTHICAL 2x'), climbFrame(6, 3, 'CALAMITY 3x: a whirlpool on the deck')] }] }
  };

  /* ================================================ CONTACT SHEETS (1400 px wide, frames 320 x 180, 1-line captions) */
  var SHW = 1400, FW = 320, FH = 180, MG = 24, GP = 24, TW = 180, TG = 15;
  var half = cv(640, 360), hg = half.getContext('2d');
  function thumb(G, x, y) { hg.imageSmoothingEnabled = true; hg.imageSmoothingQuality = 'high'; hg.clearRect(0, 0, 640, 360); hg.drawImage(S, 0, 0, 640, 360); G.imageSmoothingEnabled = true; G.imageSmoothingQuality = 'high'; G.drawImage(half, x, y, FW, FH); }
  function fitText(G, s, x, y, maxW, size, col) { var f = size; do { G.font = f + 'px "Jersey 25"'; f--; } while (G.measureText(s).width > maxW && f > 11); G.fillStyle = col; G.fillText(s, x, y); }
  function sheet(name) { var sec = SECTIONS[name], H = 70;
    sec.rows.forEach(function (r) { H += r.tiles ? 40 + TW + 30 + 14 : 40 + FH + 30 + 14; });
    var c = cv(SHW, H), g = c.getContext('2d'); g.fillStyle = '#0B0A14'; g.fillRect(0, 0, SHW, H); g.textBaseline = 'alphabetic'; fitText(g, sec.title, MG, 44, SHW - 2 * MG, 32, '#FFC440');
    var y = 70; sec.hits = [];
    sec.rows.forEach(function (r, ri) { fitText(g, r.title, MG, y + 28, SHW - 2 * MG, 26, '#F4ECD8'); y += 40;
      if (r.tiles) { var mg = (SHW - r.tiles.length * TW - (r.tiles.length - 1) * TG) / 2; r.tiles.forEach(function (t, i) { var x = mg + i * (TW + TG), tc = cv(TW, TW); t.tile(tc.getContext('2d'), TW, TW); g.drawImage(tc, x, y); g.textAlign = 'left'; fitText(g, t.cap, x + 2, y + TW + 22, TW - 4, 20, '#B8B2D0'); }); y += TW + 44; return; }
      r.frames.forEach(function (fr, i) { var x = MG + i * (FW + GP); render(fr); thumb(g, x, y); g.strokeStyle = '#2A2640'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, FW + 2, FH + 2); fitText(g, fr.cap, x, y + FH + 22, FW, 18, '#B8B2D0'); sec.hits.push({ x: x, y: y, w: FW, h: FH, fr: fr }); });
      y += FH + 44; });
    return c; }

  /* ================================================ boot */
  var B2 = window.B2 = { ready: false, sections: SECTIONS, sheet: sheet, render: function (sec, ri, i) { return render(SECTIONS[sec].rows[ri].frames[i]); }, errors: function () { return ERR.slice(); },
    dressed: dressed, NEW: NEW, LAD: LAD, renderFrame: render };
  function boot() { var n = 0, ks = ['sky', 'ship', 'us', 'deck']; ks.forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (++n === ks.length) go(); }; im.src = 'deck-' + k + '.png'; IMG[k] = im; }); }
  function go() { for (var k in MATX) M4.MAT[k] = MATX[k]; for (var w in NEW) NEW[w].k = 1.35;
    PEOPLE.ready(function () { me = PEOPLE.avatar(); crew = [PEOPLE.crewmate('brakka'), PEOPLE.crewmate('tide')];
      var kr = window.KRAKENGIFT ? new Promise(function (res) { KRAKENGIFT.ready(res); }) : Promise.resolve();
      Promise.all([document.fonts.load('40px "Jersey 25"'), kr]).then(function () { B2.ready = true; if (window.B2onready) window.B2onready(); }); }); }
  boot();
})();
