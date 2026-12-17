/* K3 SAKUGA: THE KRAKEN FILM, round 1 (brief 134, Opus 5.5 director K3, 2026-12-16).
   The storyboard KRAKEN'S -> CALAMITY made to MOVE in anime language: anticipation then snap, two-tone impact frames (never white),
   focus lines, smears, manga cut-in panels, hold-then-snap, hand-drawn-feeling stepped FX.
   Every frame is a pure function of t (ms). Each SHOT has ONE pixel size k (2, 4, 5 or 8 screen px per art px): the shot is painted on an
   art canvas of ceil(1280/k) x ceil(720/k) and blown up by k. Only the words (Jersey 25) and the letterbox are drawn at screen resolution.
   THE CHEST is ONE swappable painter: window.K3CHEST.draw(g, x, y, st) (x, y = bottom-centre in art px; st below). To drop in new art,
   replace window.K3CHEST before film.js boots (same draw signature + w, h, sil(colour)).
   window.KFILM = { ready, dur, t(), seek(ms), shots(), play(), pause(), errors() }.  ?t=<ms> seeks and pauses.  */
(function () {
  'use strict';
  var SW = 1280, SH = 720, R = Math.round, PI = Math.PI, TAU = PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u) { u = clamp(u, 0, 1); var c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  function frac(v) { return v - Math.floor(v); }
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var RGB = {};
  function rgb(h) { if (RGB[h]) return RGB[h]; var n = parseInt(h.slice(1), 16); return (RGB[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  function rgba(h, a) { var c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = rgb(h1), b = rgb(h2); return '#' + [0, 1, 2].map(function (i) { return ('0' + R(lerp(a[i], b[i], clamp(u, 0, 1))).toString(16)).slice(-2); }).join(''); }
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ------------------------------------------------ colours */
  var INK = '#05030A', NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9', TEALL = '#86F2E6', TEALM = '#118E92', TEALD = '#0B4F5E';
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC', d: '#3A4256', l: '#F0F4FA' },
    { n: 'UNCOMMON', c: '#5CE06A', d: '#124A22', l: '#C4FFC8' },
    { n: 'RARE', c: '#4AA0FF', d: '#10306A', l: '#BEE0FF' },
    { n: 'EPIC', c: '#B060FF', d: '#331062', l: '#E6C8FF' },
    { n: 'LEGENDARY', c: '#FFD23C', d: '#5E3804', l: '#FFF2B0' },
    { n: 'MYTHICAL', c: '#FF2E63', d: '#520718', l: '#FFB8C8' },
    { n: 'CALAMITY', c: TEAL, d: NAVY, l: FOAM }];
  /* the step chances (atlas/CLIMB.md 3b): KRAKEN'S makes COMMON..LEGENDARY certain; what a REGULAR chest would need to reach each rung */
  var REG = ['', '1 in 2', '1 in 7', '1 in 52', '1 in 940', '1 in 9,900', '1 in 206,000'];
  var KRK = ['', 'CERTAIN', 'CERTAIN', 'CERTAIN', 'CERTAIN', '1 in 2', '1 in 10'];
  var SKY = ['#03040C', '#05071A', '#070B22', '#0A102C', '#0D1634', '#111C3C'];
  var SEA = ['#0B1026', '#0E1530', '#111A3C', '#16224A', '#1A2A55'];

  /* ------------------------------------------------ canvases */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  var view = document.getElementById('view'), V = view.getContext('2d'); V.imageSmoothingEnabled = false;
  var ART = {};   // one art canvas per pixel size
  function artFor(k) { if (!ART[k]) { var c = cv(Math.ceil(SW / k), Math.ceil(SH / k)); ART[k] = { c: c, g: c.getContext('2d'), W: c.width, H: c.height }; } return ART[k]; }

  /* ------------------------------------------------ pixel primitives (art px, hard edges) */
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(g, cx, cy, rx, ry, c) { if (rx < 0.5 || ry < 0.5) return; g.fillStyle = c; var n = Math.ceil(ry); for (var dy = -n; dy <= n; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q <= 0) continue; var hw = rx * Math.sqrt(q); if (hw < 0.5) continue; g.fillRect(R(cx - hw), R(cy + dy), R(cx + hw) - R(cx - hw), 1); } }
  function ringE(g, cx, cy, rx, ry, th, c) { if (rx < 1 || ry < 1) return; g.fillStyle = c; var n = Math.ceil(ry), ix = rx - th, iy = ry - th * (ry / rx);
    for (var dy = -n; dy <= n; dy++) { var q = 1 - dy * dy / (ry * ry); if (q <= 0) continue; var wo = rx * Math.sqrt(q), qi = iy > 0.5 ? 1 - dy * dy / (iy * iy) : -1, wi = qi > 0 && ix > 0 ? ix * Math.sqrt(qi) : 0;
      var a0 = R(cx - wo), a1 = R(cx - wi), b0 = R(cx + wi), b1 = R(cx + wo); if (wi <= 0) { g.fillRect(a0, R(cy + dy), b1 - a0, 1); } else { if (a1 > a0) g.fillRect(a0, R(cy + dy), a1 - a0, 1); if (b1 > b0) g.fillRect(b0, R(cy + dy), b1 - b0, 1); } } }
  function poly(g, pts, c) { g.fillStyle = c; var y0 = 1e9, y1 = -1e9, n = pts.length; for (var i = 0; i < n; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    y0 = Math.max(Math.floor(y0), -2); y1 = Math.min(Math.ceil(y1), 2000);
    for (var y = y0; y <= y1; y++) { var yy = y + 0.5, xs = []; for (var j = 0; j < n; j++) { var p = pts[j], q = pts[(j + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort(function (a, b) { return a - b; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } }
  function wedge(g, cx, cy, a, half, r0, r1, c) { poly(g, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a - half) * r1, cy + Math.sin(a - half) * r1], [cx + Math.cos(a + half) * r1, cy + Math.sin(a + half) * r1]], c); }
  /* a glow: stepped rings added with 'lighter' (light may blend; every edge is still a whole art pixel) */
  function glow(g, cx, cy, rx, ry, c, a) { if (a <= 0.01) return; var p = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; [[1, 0.10], [0.74, 0.14], [0.5, 0.2], [0.28, 0.32]].forEach(function (s) { ell(g, cx, cy, rx * s[0], ry * s[0], rgba(c, a * s[1])); }); g.globalCompositeOperation = p; }
  function dim(g, W, H, c, a) { if (a <= 0) return; g.fillStyle = rgba(c, a); g.fillRect(0, 0, W, H); }
  /* a stepped vignette: three dark frames, hard edged */
  function vig(g, W, H, a, cx, cy) { if (a <= 0) return; cx = cx === undefined ? W / 2 : cx; cy = cy === undefined ? H / 2 : cy; g.fillStyle = rgba(INK, a * 0.35);
    [1.0, 0.82, 0.66].forEach(function (s) { var rx = W * 0.62 * s * 1.15, ry = H * 0.62 * s * 1.15; for (var y = 0; y < H; y++) { var q = 1 - Math.pow((y + 0.5 - cy) / ry, 2); var hw = q > 0 ? rx * Math.sqrt(q) : 0; var a0 = R(cx - hw), a1 = R(cx + hw); if (hw <= 0) g.fillRect(0, y, W, 1); else { if (a0 > 0) g.fillRect(0, y, a0, 1); if (a1 < W) g.fillRect(a1, y, W - a1, 1); } } }); }
  /* 3-tone light rays out of a point (wedges: dark rim, colour, light core) */
  function rays(g, cx, cy, n, r0, r1, L, rot, a, seed, widthK) { if (a <= 0.01) return; var p = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; widthK = widthK || 1;
    for (var i = 0; i < n; i++) { var an = rot + (i + hash(i, seed, 2) * 0.5) / n * TAU, w = (0.05 + hash(i, seed, 3) * 0.05) * widthK, rr = r1 * (0.7 + 0.45 * hash(i, seed, 4));
      g.globalAlpha = a * 0.45; wedge(g, cx, cy, an, w, r0, rr, L.d); g.globalAlpha = a * 0.55; wedge(g, cx, cy, an, w * 0.6, r0, rr * 0.92, L.c); g.globalAlpha = a * 0.7; wedge(g, cx, cy, an, w * 0.22, r0, rr * 0.8, L.l); }
    g.globalAlpha = 1; g.globalCompositeOperation = p; }
  /* upward rays only (out of a lid seam) */
  function upRays(g, cx, cy, n, len, L, sway, a, seed) { if (a <= 0.01) return; var p = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < n; i++) { var an = -PI / 2 + (i / (n - 1) - 0.5) * 1.5 + Math.sin(sway + i * 1.7) * 0.06, w = 0.07 + 0.04 * hash(i, seed, 1), rr = len * (0.6 + 0.5 * hash(i, seed, 2));
      g.globalAlpha = a * 0.4; wedge(g, cx, cy, an, w, 2, rr, L.d); g.globalAlpha = a * 0.55; wedge(g, cx, cy, an, w * 0.55, 2, rr * 0.9, L.c); g.globalAlpha = a * 0.75; wedge(g, cx, cy, an, w * 0.2, 2, rr * 0.75, L.l); }
    g.globalAlpha = 1; g.globalCompositeOperation = p; }
  /* MANGA FOCUS LINES: thin wedges from the frame edge pointing at (cx, cy); they boil (re-seeded every 2 frames) */
  function focus(g, W, H, cx, cy, n, rIn, col, a, t, spread) { if (a <= 0.01) return; var fr = Math.floor(t / 66), far = Math.hypot(W, H); g.globalAlpha = a; spread = spread || 1;
    for (var i = 0; i < n; i++) { var an = (i + hash(i, fr, 7)) / n * TAU, r0 = rIn * (1 + 0.6 * hash(i, fr, 8)), w = (0.004 + 0.012 * hash(i, fr, 9)) * spread;
      poly(g, [[cx + Math.cos(an) * r0, cy + Math.sin(an) * r0], [cx + Math.cos(an - w) * far, cy + Math.sin(an - w) * far], [cx + Math.cos(an + w) * far, cy + Math.sin(an + w) * far]], col); }
    g.globalAlpha = 1; }
  /* SPEED LINES: horizontal streaks (for slams) */
  function speedH(g, W, H, y0, y1, col, a, t, dir) { var fr = Math.floor(t / 33); g.globalAlpha = a; for (var i = 0; i < 26; i++) { var y = R(lerp(y0, y1, hash(i, 3, 1))), len = 20 + 60 * hash(i, fr, 2), x = (hash(i, fr, 3) * (W + len)) - len; rect(g, x, y, len, 1, col); } g.globalAlpha = 1; }
  function tinted(src, col) { var c = cv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function outlined(src, col) { var c = cv(src.width + 2, src.height + 2), g = c.getContext('2d'), t = tinted(src, col); [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (d) { g.drawImage(t, d[0], d[1]); }); g.drawImage(src, 1, 1); return c; }
  var TINT = {}; function tintC(key, src, col) { var k = key + col; return TINT[k] || (TINT[k] = tinted(src, col)); }

  /* ================================================ THE KRAKEN'S CHEST (flat 2D pixel art, 64 x 58 art px, ONE swappable painter) */
  if (!window.K3CHEST) window.K3CHEST = (function () {
    var W = 64, H = 58;
    var S = ['#0E0A1C', '#1C1634', '#2C2450', '#40367A', '#6C5EAA', '#C08AC8'];   // black pearl shell: 5 tones + rose nacre
    var P = ['#1e0614', '#3e0e2a', '#6a1c44', '#9a3462', '#c85a86'];               // plum tentacle bands
    var CO = ['#5A0E1E', '#A02838', '#E0505A', '#FF9A7A'];                         // coral crown
    var KB = ['#0A0810', '#221C2C', '#3E3650', '#8A80A0'];                         // black beak
    function hwLid(y) { var u = (27.5 - y) / 18.5; if (u > 1 || u < 0) return -1; return 28.5 * Math.sqrt(1 - u * u * 0.9); }
    var lidC = cv(W, H), bodyC = cv(W, H), beakC = cv(W, H), L = lidC.getContext('2d'), B = bodyC.getContext('2d'), K = beakC.getContext('2d');
    function px(g, x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
    /* the lid: a scallop dome with ribs fanning from the hinge */
    for (var y = 9; y <= 27; y++) { var hw = hwLid(y); if (hw < 0) continue; var x0 = R(32 - hw), x1 = R(32 + hw);
      for (var x = x0; x < x1; x++) { var nx = (x + 0.5 - 32) / hw, v = (x + 0.5 - 32) / (44 - y), f = frac(v * 5 + 0.5), tone = nx < -0.45 ? 3 : nx < 0.25 ? 2 : 1;
        if (y < 13) tone++; if (f < 0.16) tone--; else if (f < 0.28) tone++; if (y >= 25) tone = y === 27 ? 1 : (((x >> 2) & 1) ? 4 : 3); px(L, x, y, S[clamp(tone, 0, 4)]); } }
    [[19, 15], [20, 14], [23, 12], [26, 11], [21, 17]].forEach(function (p) { px(L, p[0], p[1], S[5]); });
    /* the coral crown */
    function branch(pts, c) { pts.forEach(function (p) { L.fillStyle = c; L.fillRect(p[0], p[1], 2, 1); }); }
    branch([[31, 10], [31, 9], [31, 8], [31, 7], [31, 6], [31, 5], [31, 4], [31, 3]], CO[1]); branch([[30, 7], [29, 6], [28, 5], [27, 4], [27, 3]], CO[1]); branch([[33, 6], [34, 5], [35, 4], [36, 3], [36, 2]], CO[1]);
    [[31, 2], [26, 2], [37, 1], [29, 4], [34, 3]].forEach(function (p) { L.fillStyle = CO[2]; L.fillRect(p[0], p[1], 2, 2); px(L, p[0], p[1], CO[3]); });
    px(L, 31, 9, CO[0]); px(L, 32, 10, CO[0]);
    /* the body: a pearl-shell barrel with growth lines */
    for (y = 28; y <= 51; y++) for (x = 6; x < 58; x++) { var tn = x < 10 ? 3 : x > 53 ? 1 : 2; if (y >= 48 || y === 28) tn = 1; if ((y === 34 || y === 40 || y === 46) && (x + y) % 9 !== 0) tn = Math.max(0, tn - 1); if ((y === 35 || y === 41) && x % 7 === 3 && x < 40) tn = 4; px(B, x, y, S[tn]); }
    for (x = 8; x < 56; x++) { px(B, x, 52, S[0]); px(B, x, 53, S[0]); }
    [[11, 31], [12, 31], [8, 37], [13, 43]].forEach(function (p) { px(B, p[0], p[1], S[5]); });
    /* the bands: tentacles over the lid and down the front, suckers along the middle (lit at run time), tips curl into feet */
    var SUCK = [], BANDS = [];
    [15, 49].forEach(function (bx, side) { var top = 9; while (hwLid(top) < Math.abs(bx - 32) + 2 && top < 27) top++; BANDS.push({ x: bx, top: top });
      for (var y2 = top; y2 <= 51; y2++) { var g2 = y2 < 28 ? L : B; [[-3, P[1]], [-2, P[3]], [-1, P[2]], [0, P[2]], [1, P[2]], [2, P[1]], [3, P[0]]].forEach(function (c) { px(g2, bx + c[0], y2, c[1]); }); }
      for (var y3 = top + 2; y3 <= 49; y3 += 5) { var g3 = y3 < 27 ? L : B; g3.fillStyle = P[0]; g3.fillRect(bx - 2, y3 - 1, 5, 4); SUCK.push({ x: bx - 1, y: y3, lid: y3 < 27 }); }
      var dir = side ? 1 : -1; [[0, 52], [dir * 1, 54], [dir * 3, 55], [dir * 5, 55], [dir * 7, 54], [dir * 8, 52]].forEach(function (p, i) { B.fillStyle = i < 3 ? P[2] : P[3]; B.fillRect(bx + p[0] - 2, p[1], 4, 3); B.fillStyle = P[1]; B.fillRect(bx + p[0] - 2, p[1] + 2, 4, 1); });
    });
    SUCK.sort(function (a, b) { return b.y - a.y; });
    /* the beak lock: one hooked black beak over the seam, a teal rim (the kraken's mark) */
    var BK = [[24, 28, 36], [25, 27, 37], [26, 26, 38], [27, 26, 38], [28, 26, 38], [29, 26, 38], [30, 27, 37], [31, 28, 36], [32, 29, 35], [33, 30, 35], [34, 31, 35], [35, 32, 35], [36, 33, 35], [37, 33, 34]];
    BK.forEach(function (r) { for (var x2 = r[1]; x2 < r[2]; x2++) { var c = x2 < r[1] + 2 ? KB[2] : x2 === r[2] - 1 ? TEAL : x2 === 32 ? KB[1] : KB[0]; px(K, x2, r[0], c); } });
    [[28, 25], [28, 26], [29, 26], [28, 27]].forEach(function (p) { px(K, p[0], p[1], KB[3]); });
    for (y = 31; y <= 35; y++) for (x = 26; x < 30; x++) if (x - 26 < 36 - y) px(K, x, y, y > 33 ? P[1] : P[2]);
    var LID = outlined(lidC, INK), BODY = outlined(bodyC, INK), BEAK = outlined(beakC, INK);
    var whole = cv(W, H), wg = whole.getContext('2d'); wg.drawImage(bodyC, 0, 0); wg.drawImage(lidC, 0, 0); wg.drawImage(beakC, 0, 0); var WHOLE = outlined(whole, INK);
    /* teal cracks (CALAMITY): random walks out of the beak, precomputed */
    var CR = []; for (var i = 0; i < 7; i++) { var cx = 32 + (hash(i, 1, 1) - 0.5) * 8, cy = 30 + hash(i, 2, 1) * 6, a = (i / 7) * TAU + 0.3, pts = [];
      for (var s = 0; s < 22; s++) { a += (hash(i, s, 3) - 0.5) * 1.1; cx += Math.cos(a) * 1.3; cy += Math.sin(a) * 1.0; if (cx < 7 || cx > 56 || cy < 11 || cy > 51) break; pts.push([R(cx), R(cy)]); } CR.push(pts); }
    var SC = {}; function sil(col) { return SC[col] || (SC[col] = tinted(WHOLE, col)); }
    /* st = { tier, t, lid (gap px), lift, trem, sq (squash px), lit (0..1 suckers lit, bottom up), cracks (0..1), lidFly: [dx, dy] or null, noShadow, glow (0..1) } */
    function draw(g, x, y, st) { st = st || {}; var Lc = LAD[clamp(st.tier === undefined ? 6 : st.tier, 0, 6)], lift = st.lift || 0, sq = st.sq || 0, gap = st.lid || 0;
      var ox = R(x - 32 + (st.trem || 0)), oy = R(y - H - lift);
      if (!st.noShadow) { var sw = Math.max(10, 30 - lift * 0.5); ell(g, x, y - 1, sw, 3, 'rgba(2,2,8,0.55)'); }
      var tier = st.tier === undefined ? 6 : st.tier;
      if (tier >= 1 && !st.lidFly && !st.noRim) { var rs = sil(Lc.c); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(rs, ox - 1 + d[0], oy - 1 + sq + d[1]); }); if (tier >= 4) { var rl = sil(Lc.l); [[-1, 0], [1, 0]].forEach(function (d) { g.drawImage(rl, ox - 1 + d[0] * 2, oy - 1 + sq); }); } }
      g.drawImage(BODY, ox - 1, oy - 1 + sq);
      if (gap > 0 && !st.lidFly) { rect(g, ox + 7, oy + 27 - gap + sq, 50, gap + 1, Lc.c); rect(g, ox + 9, oy + 27 - gap + sq, 46, Math.max(1, gap - 1), Lc.l); }
      var ldx = st.lidFly ? st.lidFly[0] : 0, ldy = st.lidFly ? st.lidFly[1] : -gap;
      if (st.lidFly) { rect(g, ox + 7, oy + 26 + sq, 50, 2, Lc.l); }
      g.drawImage(LID, ox - 1 + ldx, oy - 1 + ldy + sq * 2);
      if (tier >= 1) BANDS.forEach(function (bd) { var lidY = ldy + sq * 2; rect(g, ox + bd.x - 1, oy + bd.top + lidY, 1, 27 - bd.top, Lc.c); rect(g, ox + bd.x - 1, oy + 28 + sq, 1, 24, Lc.c); if (tier >= 3) { rect(g, ox + bd.x, oy + bd.top + lidY, 1, 27 - bd.top, Lc.l); rect(g, ox + bd.x, oy + 28 + sq, 1, 24, Lc.l); } });
      var lit = st.lit === undefined ? 1 : st.lit, nl = R(lit * SUCK.length), pulse = st.t ? 0.5 + 0.5 * Math.sin(st.t / 140) : 1;
      SUCK.forEach(function (s, i) { var dy = s.lid ? ldy + sq * 2 : sq, dx = s.lid ? ldx : 0, on = i < nl; rect(g, ox + s.x + dx, oy + s.y + dy, 3, 2, on ? Lc.c : P[1]); if (on && Math.sin((st.t || 0) / 120 - i * 0.9) > -0.2) rect(g, ox + s.x + dx, oy + s.y + dy, 2, 1, Lc.l); });
      if (st.cracks > 0) CR.forEach(function (pts, i) { var n = R(pts.length * clamp(st.cracks * 1.4 - i * 0.06, 0, 1)); for (var j = 0; j < n; j++) { rect(g, ox + pts[j][0], oy + pts[j][1] + sq, 1, 1, j > n - 3 ? FOAM : TEAL); } });
      g.drawImage(BEAK, ox - 1, oy - 1 + sq);
      rect(g, ox + 30, oy + 27 + sq, 4, 2, Lc.c); rect(g, ox + 31, oy + 27 + sq, 2, 1, Lc.l);
      return { lock: [ox + 32, oy + 28 + sq], top: oy + 9, seam: oy + 27 + sq, x0: ox + 6, x1: ox + 58, ox: ox, oy: oy }; }
    return { w: W, h: H, draw: draw, sil: sil, whole: WHOLE };
  })();
  var CH = window.K3CHEST;

  /* ================================================ assets */
  var IMG = {}, me = null, crew = [], ready = false, CHOK = false;
  function img(n, src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { IMG[n] = i; res(); }; i.onerror = function () { ERR.push('img ' + src); res(); }; i.src = src; }); }
  var NIGHTDECK = null, NIGHTUS = null;
  function nightTint(src, a) { var c = cv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(NAVY, a); g.fillRect(0, 0, c.width, c.height); g.fillStyle = rgba('#19306A', 0.12); g.fillRect(0, 0, c.width, c.height); return c; }

  /* ================================================ world painters (art px) */
  function sky(g, W, H, hz, t, o) { o = o || {}; for (var k = 0; k < SKY.length; k++) { var y0 = R(hz * k / SKY.length), y1 = R(hz * (k + 1) / SKY.length); rect(g, 0, y0, W, y1 - y0, o.red ? mix(SKY[k], '#3A0614', o.red * (0.4 + k * 0.1)) : SKY[k]); }
    var n = o.stars === undefined ? 50 : o.stars; for (var i = 0; i < n; i++) { var x = R(hash(i, 11, 1) * W), y = R(hash(i, 12, 1) * hz * 0.9), tw = Math.sin(t / 380 + i * 2.1); if (tw > -0.4) rect(g, x, y, 1, 1, tw > 0.7 ? '#E8F0FF' : '#8090B8'); } }
  function moon(g, x, y, r, red) { var col = red ? ['#5A0A1E', '#C8204A', '#FF5A7A', '#FFC0CC'] : ['#3A5878', '#9CC0CC', '#D4ECEC', '#F4FFFC'];
    glow(g, x, y, r * 2.6, r * 2.6, red ? '#FF2E63' : '#9CC0CC', 0.5); ell(g, x, y, r + 1, r + 1, INK); ell(g, x, y, r, r, col[1]); ell(g, x - r * 0.15, y - r * 0.15, r * 0.82, r * 0.82, col[2]); ell(g, x - r * 0.35, y - r * 0.35, r * 0.35, r * 0.35, col[3]);
    [[0.3, 0.2, 0.18], [-0.25, 0.35, 0.12], [0.1, -0.4, 0.1]].forEach(function (q) { ell(g, x + q[0] * r, y + q[1] * r, q[2] * r, q[2] * r, col[1]); }); }
  function sea(g, W, H, hz, t, o) { o = o || {}; var y1 = o.y1 || H; for (var k = 0; k < SEA.length; k++) { var a = R(hz + (y1 - hz) * k / SEA.length), b = R(hz + (y1 - hz) * (k + 1) / SEA.length); rect(g, 0, a, W, b - a, o.red ? mix(SEA[k], '#4A0A1C', o.red * 0.7) : SEA[k]); }
    rect(g, 0, hz, W, 1, o.red ? '#7A1A34' : '#22386A');
    var sp = o.speed === undefined ? 1 : o.speed, ph = o.phase !== undefined ? o.phase : t * sp;
    for (var i = 0; i < (o.glints || 30); i++) { var y = R(hz + 3 + hash(i, 3, 3) * (y1 - hz - 4)), x = R(frac(hash(i, 4, 4) + ph / 9000 * (0.4 + hash(i, 5, 5))) * W), w = 2 + R(hash(i, 6, 6) * 5 * (y - hz) / (y1 - hz + 1)); rect(g, x, y, w, 1, o.red ? '#8A2040' : '#2E4A80'); }
    if (o.moonX !== undefined) { for (var j = 0; j < 9; j++) { var yy = hz + 2 + j * 3; if (yy > y1) break; var sh = Math.sin(ph / 260 + j * 1.3) * (2 * sp + 0.3); rect(g, o.moonX - 4 - j + sh, yy, 8 + j * 2, 1, o.red ? (j % 2 ? '#C8204A' : '#FF5A7A') : (j % 2 ? '#6C8CA8' : '#B8D8E0')); } } }
  /* deck (640 x 360 layers at 1 art px), placed so that deck point (dx, dy) lands at art (ax, ay) */
  function deck(g, ax, ay, dx, dy, withUs) { var ox = R(ax - dx), oy = R(ay - dy); if (withUs && NIGHTUS) g.drawImage(NIGHTUS, ox, oy); if (NIGHTDECK) g.drawImage(NIGHTDECK, ox, oy); return [ox, oy]; }
  function captain(g, x, feet, anim, tick, flip) { if (me) PEOPLE.draw(g, me, x, feet, { size: 'stage', anim: anim || 'idle', tick: tick || 0, noWeapon: true, flip: flip }); }
  /* a tentacle: discs along a polyline (ink rim, flesh, light stripe), suckers on the underside */
  function tentPts(ctrl, n) { var out = []; for (var i = 0; i <= n; i++) { var u = i / n, m = ctrl.length - 1, s = Math.min(m - 1, Math.floor(u * m)), f = u * m - s, p0 = ctrl[Math.max(0, s - 1)], p1 = ctrl[s], p2 = ctrl[s + 1], p3 = ctrl[Math.min(m, s + 2)];
    var f2 = f * f, f3 = f2 * f; out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3)]); } return out; }
  var TF = ['#1e0614', '#3e0e2a', '#6a1c44', '#9a3462', '#c85a86'];
  function tentacle(g, pts, r0, r1, t, i0, i1, suckLit) { var n = pts.length; i0 = i0 || 0; i1 = i1 === undefined ? n : i1; var rad = function (i) { return lerp(r0, r1, i / (n - 1)); };
    for (var i = i0; i < i1; i++) ell(g, pts[i][0], pts[i][1], rad(i) + 1, rad(i) + 1, INK);
    for (i = i0; i < i1; i++) ell(g, pts[i][0], pts[i][1], rad(i), rad(i), TF[1]);
    for (i = i0; i < i1; i++) ell(g, pts[i][0] - rad(i) * 0.25, pts[i][1] - rad(i) * 0.3, rad(i) * 0.55, rad(i) * 0.5, TF[2]);
    for (i = i0; i < i1; i++) if (i % 3 === 0) rect(g, pts[i][0] - rad(i) * 0.45, pts[i][1] - rad(i) * 0.55, Math.max(1, rad(i) * 0.4), 1, TF[3]);
    for (i = i0 + 2; i < i1 - 1; i += 4) { var a = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]) + PI / 2, rr = rad(i) * 0.75, sx = pts[i][0] + Math.cos(a) * rr, sy = pts[i][1] + Math.sin(a) * rr, on = suckLit ? suckLit(i / n) : 0;
      ell(g, sx, sy, Math.max(1, rad(i) * 0.3), Math.max(1, rad(i) * 0.25), on > 0.5 ? TEAL : TF[3]); if (on > 0.5) rect(g, sx, sy - 1, 1, 1, FOAM); } }
  function drips(g, x0, x1, ytop, ybot, t, n, seed, col) { for (var i = 0; i < n; i++) { var x = R(lerp(x0, x1, hash(i, seed, 1))), per = 500 + 500 * hash(i, seed, 2), u = frac(t / per + hash(i, seed, 3)), y = R(lerp(ytop, ybot, u * u)); rect(g, x, y, 1, 2 + R(2 * hash(i, seed, 4)), col || TEALL); rect(g, x, y, 1, 1, FOAM); } }
  function sparks(g, cx, cy, n, rad, u, seed, cols, up) { for (var i = 0; i < n; i++) { var a = (up ? -PI / 2 : 0) + (hash(i, seed, 1) - 0.5) * (up ? 2.6 : TAU), d = rad * (0.25 + 0.75 * hash(i, seed, 2)) * eo(u), gy = up ? 40 * u * u : 0, s = hash(i, seed, 3) < 0.35 ? 2 : 1;
    if (u >= 1) continue; rect(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d + gy, s, s, cols[i % cols.length]); } }
  /* light being drawn INTO the chest (the cause before every rung): motes on spirals converging */
  function inflow(g, cx, cy, n, rad, t, col, colL, a, seed) { if (a <= 0) return; g.globalAlpha = clamp(a, 0, 1); for (var i = 0; i < n; i++) { var per = 420 + 260 * hash(i, seed, 1), u = frac(t / per + hash(i, seed, 2)), ang = hash(i, seed, 3) * TAU + u * 1.6, d = rad * (1 - eo(u));
    var x = cx + Math.cos(ang) * d, y = cy + Math.sin(ang) * d * 0.8; rect(g, x, y, 2, 1, u > 0.7 ? colL : col); rect(g, x - Math.cos(ang) * 3, y - Math.sin(ang) * 2, 1, 1, col); } g.globalAlpha = 1; }
  function coin(g, x, y, s, ph) { var w = Math.abs(Math.cos(ph)) * s + 1; rect(g, x - w / 2 - 1, y - s / 2 - 1, w + 2, s + 2, '#3A1A02'); rect(g, x - w / 2, y - s / 2, w, s, '#FFD23C'); rect(g, x - w / 2, y - s / 2, Math.max(1, w / 3), s, '#FFF2B0'); }
  function gemLadder(g, x, y, step, cur, t, o) { o = o || {}; for (var i = 6; i >= 0; i--) { var gy = y + (6 - i) * step, on = i <= cur, L = LAD[i], r = i === cur ? 4 : 3, shk = (o.crack && i === 6) ? R(Math.sin(t / 30) * 1) : 0;
    poly(g, [[x + shk, gy - r - 1], [x + r + 1 + shk, gy], [x + shk, gy + r + 1], [x - r - 1 + shk, gy]], INK); poly(g, [[x + shk, gy - r], [x + r + shk, gy], [x + shk, gy + r], [x - r + shk, gy]], on ? L.c : '#1A1E30');
    if (on) rect(g, x - 1 + shk, gy - r + 1, 1, 2, L.l); if (i === cur) glow(g, x, gy, 12, 12, L.c, 0.6);
    if (o.crack && i === 6) { var n = R(o.crack * 6); for (var j = 0; j < n; j++) rect(g, x + shk + [0, 1, 0, -1, 0, 1][j], gy - 3 + j, 1, 1, j % 2 ? TEAL : FOAM); } } }

  /* the maelstrom: a spiral painted per pixel into a buffer (createImageData + putImageData; no getImageData) */
  var MB = {};
  function maelstrom(g, W, H, cx, cy, rx, ry, rot, open, y0) { var key = W + 'x' + H; if (!MB[key]) { MB[key] = { c: cv(W, H) }; MB[key].im = MB[key].c.getContext('2d').createImageData(W, H); } var mb = MB[key], d = mb.im.data;
    var cols = [[5, 8, 23], [11, 16, 38], [17, 26, 60], [17, 142, 146], [25, 211, 197], [134, 242, 230], [232, 255, 249]];
    d.fill(0); var ya = Math.max(0, Math.floor(y0 === undefined ? cy - ry * 1.2 : y0)), yb = Math.min(H, Math.ceil(cy + ry * 1.2));
    for (var y = ya; y < yb; y++) for (var x = Math.max(0, Math.floor(cx - rx * 1.2)); x < Math.min(W, Math.ceil(cx + rx * 1.2)); x++) { var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, r = Math.sqrt(dx * dx + dy * dy); if (r > 1.12) continue;
      var a = Math.atan2(dy, dx), b = frac(a / TAU * 3 + Math.log(r + 0.04) * 1.6 * open - rot), ci;
      if (r < 0.12 * open) ci = 0; else if (b < 0.34) ci = r < 0.4 ? 0 : 1; else if (b < 0.6) ci = 2; else if (b < 0.8) ci = 3; else if (b < 0.93) ci = 4; else ci = r > 0.45 ? 6 : 5;
      if (r > 1.0) ci = b < 0.5 ? 2 : 5; var o = (y * W + x) * 4, c = cols[ci]; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
    mb.c.getContext('2d').putImageData(mb.im, 0, 0); g.drawImage(mb.c, 0, 0); }

  /* an anime IMPACT FRAME: two tones only (the rung's dark + its colour), focus wedges, the chest as a silhouette. Never white. */
  function impact(g, W, H, cx, cy, chestX, chestY, L, t, inv, lift) { rect(g, 0, 0, W, H, L.d); var fr = Math.floor(t / 33);
    for (var i = 0; i < 44; i++) { var an = (i + hash(i, fr, 1) * 0.8) / 44 * TAU, r0 = 26 + 30 * hash(i, fr, 2); wedge(g, cx, cy, an, 0.008 + 0.02 * hash(i, fr, 3), r0, Math.hypot(W, H), L.c); }
    ell(g, cx, cy, 34, 30, L.d); ringE(g, cx, cy, 44 + (fr % 3) * 6, 38 + (fr % 3) * 5, 3, L.c);
    g.drawImage(CH.sil(inv ? L.d : L.c), R(chestX - 33), R(chestY - CH.h - 1 - (lift || 0))); if (inv) { /* rim */ } }

  /* ================================================ words (screen px) */
  function word(s, x, y, size, fill, o) { o = o || {}; V.save(); V.font = R(size) + 'px "Jersey 25"'; V.textAlign = o.align || 'center'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round'; V.globalAlpha = o.a === undefined ? 1 : o.a;
    var lw = o.lw || Math.max(6, R(size / 7)); V.lineWidth = lw + 6; V.strokeStyle = o.ink || INK; V.strokeText(s, x, y + 4); V.strokeText(s, x, y);
    if (o.edge) { V.lineWidth = lw; V.strokeStyle = o.edge; V.strokeText(s, x, y); } V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }
  /* a word that SLAMS in: big -> overshoot -> settle in whole steps (no smooth tween), plus a 3-frame shake */
  function slam(s, x, y, size, fill, age, o) { if (age < 0) return; var st = age < 33 ? 1.7 : age < 66 ? 1.35 : age < 100 ? 0.92 : age < 133 ? 1.06 : 1, sh = age < 160 ? R(Math.sin(age / 9) * 6) : 0; o = o || {};
    word(s, x + sh, y, size * st, fill, o); }
  function tierWord(i, x, y, size, age) { var L = LAD[i]; slam(L.n, x, y, size, L.c, age, i === 6 ? { edge: FOAM, ink: NAVY, lw: R(size / 6) } : { edge: i >= 4 ? L.l : null, lw: R(size / 7) }); }
  function odds(i, x, y, age, big) { if (age < 0) return; var k = KRK[i], L = LAD[i], s = big ? 40 : 32, a = age < 100 ? 0.5 : 1;
    word('NEXT: ' + L.n, x, y, s, '#E8ECF4', { a: a, lw: 5 }); slam(k, x, y + s + 6, s * 1.25, k === 'CERTAIN' ? '#7CFF8A' : L.c, age - 120, { lw: 6 });
    word('a regular chest: ' + REG[i], x, y + s * 2 + 22, 24, '#8A94A8', { a: a, lw: 5 }); }
  function bars(h) { if (h <= 0) return; V.fillStyle = '#000'; V.fillRect(0, 0, SW, R(h)); V.fillRect(0, SH - R(h), SW, R(h)); }

  /* ================================================ THE SHOTS */
  var CX0 = 322, CBY0 = 268, CAPX = 196, FEET = 252;   // deck points (640 x 360 deck layers)
  var SHOTS = [], CLIMB0 = 0;
  function SHOT(name, dur, k, fn, post, note) { SHOTS.push({ name: name, dur: dur, k: k, fn: fn, post: post || function () {}, note: note || '' }); }
  var cam = { sx: 0, sy: 0, bars: 0 };

  /* 1. STILL NIGHT -> THE TELL (k 2, wide): stillness, the wind dies, then one teal eye opens in the black water */
  SHOT('STILL NIGHT + THE TELL', 5200, 2, function (g, W, H, t) {
    var tilt = R(eio(seg(t, 0, 5200)) * 10), hz = 150 + tilt, sp = 1 - eo(seg(t, 0, 1800));
    sky(g, W, H, hz, t); moon(g, 470, 58 + tilt, 20); sea(g, W, H, hz, t, { moonX: 470, speed: sp, phase: 1800 * (1 - Math.pow(1 - clamp(t / 1800, 0, 1), 2)) * 1 + 0, glints: 40 });
    var ex = 420, ey = hz + 30;
    /* bubbles and a shadow (anticipation of the eye) */
    if (t > 2000) { var gb = seg(t, 2000, 3200); glow(g, ex, ey, 70 * gb + 10, 14 * gb + 3, TEAL, 0.35 * gb); for (var i = 0; i < 14; i++) { var u = frac((t - 2000) / (600 + 300 * hash(i, 1, 1)) + hash(i, 2, 2)), a = hash(i, 3, 3) * TAU; rect(g, ex + Math.cos(a) * (20 + 30 * hash(i, 4, 4)), ey + 4 - u * 6, 1, 1, u < 0.8 ? TEALL : FOAM); } }
    /* the eye: a slit trembles, squeezes shut (anticipation), SNAPS open with overshoot */
    if (t > 3000) { var open = t < 3500 ? 0.12 + Math.sin(t / 25) * 0.04 : t < 3680 ? 0.12 * (1 - seg(t, 3500, 3680)) + 0.02 : back(seg(t, 3680, 3900));
      var rx = 46, ry = 13 * open; ell(g, ex, ey, rx + 3, ry + 2, INK); ell(g, ex, ey, rx, ry, TEALD); ell(g, ex, ey, rx * 0.8, ry * 0.85, TEALM); ell(g, ex, ey, rx * 0.55, ry * 0.7, TEAL); ell(g, ex, ey, 4, Math.max(0.5, ry * 0.9), INK);
      if (ry > 4) { rect(g, ex - 18, ey - ry * 0.6, 3, 2, FOAM); } glow(g, ex, ey, rx * 2, ry * 3 + 8, TEAL, 0.5 * clamp(open, 0, 1));
      if (t > 3900) for (var rr = 0; rr < 3; rr++) { var ru = frac((t - 3900) / 1200 + rr / 3); ringE(g, ex, ey, rx + 6 + ru * 60, 4 + ru * 9, 1, rgba(TEALL, 0.8 * (1 - ru))); }
      for (var s = 0; s < 9; s++) { var on = t > 3950 + s * 80, sx = 250 + s * 42, sy = hz + 38 - Math.sin(s / 8 * PI) * 12; ell(g, sx, sy, 3, 2, on ? TEALD : '#121A38'); if (on) { ell(g, sx, sy, 2, 1, TEAL); glow(g, sx, sy, 8, 5, TEAL, 0.4); } } }
    deck(g, 0, 0, 0, -tilt, true);
    var stag = t > 3720 ? Math.min(PEOPLE.len(me, 'stagger') - 1, Math.floor((t - 3720) / 100)) : -1;
    captain(g, CAPX - (t > 3720 ? R(6 * eo(seg(t, 3720, 4000))) : 0), FEET + tilt, stag >= 0 ? 'stagger' : 'idle', stag >= 0 ? stag : Math.floor(t / 100));
    vig(g, W, H, 0.5);
    cam.bars = 40 * eo(seg(t, 0, 2000));
  }, function (t) { bars(cam.bars); }, 'the wind dies (sea glints slow to a stop), bars slide in; bubbles + a teal shadow; the eye: slit trembles, squeezes shut, SNAPS open with overshoot; suckers light one by one under the water; the captain staggers back');

  /* 2. CUT-IN: THE EYE (k 8): the pupil holds a slit, then snaps ROUND (gentle: a gift, not a threat) */
  SHOT('CUT-IN: THE EYE', 1600, 8, function (g, W, H, t) {
    rect(g, 0, 0, W, H, '#03050E'); for (var i = 0; i < 5; i++) { var u = frac(t / 1400 + i / 5); ringE(g, 80, 46, 30 + u * 70, 9 + u * 22, 1, rgba(TEALD, 1 - u)); }
    var cx = 80 + R(Math.sin(t / 400)), cy = 46; ell(g, cx, cy, 62, 26, INK); ell(g, cx, cy, 60, 24, '#0B2A3A');
    [[44, TEALD], [36, TEALM], [26, TEAL], [17, TEALL]].forEach(function (q, j) { ringE(g, cx, cy, q[0], q[0] * 0.58 + 6, 4, q[1]); });
    ell(g, cx, cy, 30, 24, TEALM); ell(g, cx, cy, 22, 18, TEAL);
    var pw = t < 700 ? 3 + Math.sin(t / 30) * 0.6 : 3 + 13 * back(seg(t, 700, 860)), ph = t < 700 ? 20 : 20 - 4 * back(seg(t, 700, 860));
    ell(g, cx, cy, pw, ph, INK); rect(g, cx - 10 - (t > 700 ? 4 : 0), cy - 12, 4, 3, FOAM); rect(g, cx - 6 - (t > 700 ? 4 : 0), cy - 13, 2, 2, FOAM);
    poly(g, [[0, 0], [W, 0], [W, 10 + R(Math.sin(t / 300) * 1)], [0, 14]], '#03050E'); poly(g, [[0, H], [W, H], [W, H - 12], [0, H - 9]], '#03050E');
    focus(g, W, H, cx, cy, 30, 66, rgba(TEALL, 0.5), t > 700 && t < 1100 ? 1 : 0.35, t);
  }, function (t) { }, 'hold: the slit trembles 700 ms; SNAP: it opens round in 160 ms with overshoot; ripples expand all the time');

  /* 3. THE STAKES (k 4): the six chests pop up one by one, a light runs up the ladder, KRAKEN'S slams down last */
  var LADX = [24, 66, 108, 150, 192], LADT = ['regular', 'gold', 'diamond', 'ruby', 'deepsea'], LADN = ['REGULAR', 'GOLD', 'DIAMOND', 'RUBY', 'DEEP-SEA'], LADC = ['#C8D0DC', '#FFD23C', '#8CC2F8', '#FF2E63', '#86F2E0'];
  SHOT('THE STAKES: SIX CHESTS', 3600, 4, function (g, W, H, t) {
    rect(g, 0, 0, W, H, '#05060F'); rect(g, 0, 120, W, 1, '#1A2040'); for (var y = 121; y < H; y += 6) rect(g, 0, y, W, 1, '#0A0D1C');
    var run = seg(t, 900, 1900) * 5;
    LADX.forEach(function (x, i) { var a0 = 100 + i * 140; if (t < a0) return; var u = seg(t, a0, a0 + 200), dy = R((1 - back(u)) * 60), lit = run > i && run < i + 1.4;
      if (u < 1) { rect(g, x - 6, 120 + dy - 20, 12, 50, rgba(LADC[i], 0.35)); rect(g, x - 2, 120 + dy - 10, 4, 50, rgba(LADC[i], 0.5)); }
      if (lit) glow(g, x, 104, 30, 30, LADC[i], 0.9);
      if (CHOK) try { CHESTS.draw(g, LADT[i], CHESTS.pick[LADT[i]], x, 120 + dy, 36 / 220, t, 'closed'); } catch (e) { ERR.push(String(e)); CHOK = false; } });
    /* the light runs along the floor and does not stop */
    if (t > 900 && t < 2100) { var lx = R(lerp(10, 262, eio(seg(t, 900, 2050)))); rect(g, lx - 14, 122, 28, 2, TEALL); rect(g, lx - 6, 121, 12, 4, FOAM); }
    /* slot 6: anticipation (focus lines into the empty slot), then the KRAKEN'S chest slams from above */
    var kx = 262; if (t > 1900 && t < 2300) focus(g, W, H, kx, 92, 34, 40, rgba(TEAL, 0.6), 1, t);
    if (t >= 2300) { var u2 = seg(t, 2300, 2420), y = R(lerp(-70, 120, ei(u2))) + (t > 2420 && t < 2500 ? 2 : 0);
      if (t >= 2420 && t < 2486) { impact(g, W, H, kx, 92, kx, 120, LAD[6], t); return; }
      if (t > 2420) { glow(g, kx, 98, 70 + 6 * Math.sin(t / 200), 60, TEAL, 0.9); rays(g, kx, 96, 10, 20, 90, LAD[6], t / 2400, 0.55, 3); var du = seg(t, 2486, 2900); ringE(g, kx, 121, 20 + 60 * eo(du), 3 + 8 * eo(du), 2, rgba(TEALL, 1 - du)); sparks(g, kx, 112, 24, 60, du, 5, [FOAM, TEALL, TEAL], true); }
      if (u2 < 1) { g.globalAlpha = 0.45; g.drawImage(CH.sil(TEALL), kx - 33, y - 120 - 2, 66, 120); g.globalAlpha = 1; }
      CH.draw(g, kx, y, { tier: 6, t: t, lit: 1 }); }
    cam.sx = t > 2486 && t < 2800 ? R(Math.sin(t / 20) * 3 * (1 - seg(t, 2486, 2800))) : 0;
  }, function (t) { bars(40); LADX.forEach(function (x, i) { if (t > 100 + i * 140 + 200) { word(LADN[i], x * 4, 560, 26, LADC[i], { lw: 4, a: 0.9 }); word(i + 1 + ' / 6', x * 4, 590, 20, '#8A94A8', { lw: 4 }); } });
    if (t > 100 + 200) word('LUCK x1', LADX[0] * 4, 640, 26, '#8A94A8', { lw: 5 });
    if (t > 2500) { slam("KRAKEN'S", 1048, 566, 40, TEAL, t - 2500, { edge: FOAM, ink: NAVY, lw: 6 }); word('6 / 6', 1048, 600, 24, FOAM, { lw: 5 }); slam('LUCK x10,000', 1048, 652, 40, '#7CFF8A', t - 2700, { lw: 6 }); }
    if (t > 600) word('THE SIX CHESTS OF THE SEA', 640, 110, 34, '#C8D0DC', { lw: 6, a: 0.9 }); }, 'chests pop up with a smear + overshoot (140 ms apart), a light runs along the floor 900-2050, focus lines into the empty slot, the KRAKEN\'S slams down: 2-frame teal impact frame, dust ring, sparks, shake');

  /* 4. THE OFFERING (k 4, a big medium-wide): the sea bulges, an arm as thick as the mast rises with the chest in its curled tip,
        holds it up against the moon, lowers it GENTLY in an arc, sets it down before the captain, uncurls and sinks */
  var OB = [270, 92], OHOLD = [182, 80], OLAND = [190, 150], ORAIL = 81;
  function armTip(t) { if (t < 500) return OB.slice(); if (t < 1700) { var u = eio(seg(t, 500, 1700)); return [lerp(OB[0], OHOLD[0], u), lerp(OB[1], OHOLD[1], u) - Math.sin(u * PI) * 26]; }
    if (t < 2500) return [OHOLD[0], OHOLD[1] + Math.sin((t - 1700) / 260) * 1.5]; if (t < 3500) { var v = eio(seg(t, 2500, 3500)); return [lerp(OHOLD[0], OLAND[0], v), lerp(OHOLD[1], OLAND[1], v) - Math.sin(v * PI) * 14]; }
    var w = eio(seg(t, 3700, 4600)); return [lerp(OLAND[0] + 10, OB[0], w), lerp(OLAND[1] + 2, OB[1] + 10, w) - Math.sin(w * PI) * 40]; }
  SHOT('THE OFFERING', 4900, 4, function (g, W, H, t) {
    var hz = 60; sky(g, W, H, hz, t, { stars: 40 }); moon(g, 196, 30, 14);
    var mb = seg(t, 1500, 1800) * (1 - seg(t, 2500, 2900)); if (mb > 0) { g.globalAlpha = 0.16 * mb; poly(g, [[184, 26], [208, 26], [232, H], [160, H]], '#9CC0CC'); g.globalAlpha = 0.22 * mb; poly(g, [[190, 26], [202, 26], [212, H], [180, H]], '#D4ECEC'); g.globalAlpha = 1; }
    sea(g, W, H, hz, t, { moonX: 196, glints: 30 });
    var bu = seg(t, 0, 600) * (1 - seg(t, 4300, 4900)); if (bu > 0) { ell(g, OB[0], 74, 30 * bu, 7 * bu, TEALD); ringE(g, OB[0], 74, 36 * bu + 4 * Math.sin(t / 90), 8 * bu, 2, FOAM); glow(g, OB[0], 72, 60, 18, TEAL, 0.5 * bu); }
    var tip = armTip(t), tx = tip[0], ty = tip[1], holding = t < 3600, ext = t >= 500 && t < 4800;
    var dn = seg(t, 3700, 4700), baseY = OB[1] + 20 + dn * 40;
    var mid1 = [OB[0] + 14, lerp(OB[1], ty, 0.4) - 18], mid2 = [lerp(OB[0], tx, 0.6), Math.min(ty, OB[1]) - 30 + dn * 20];
    var pts = tentPts([[OB[0] + 4, baseY], [OB[0], OB[1]], mid1, mid2, [tx + 16, ty + 4], [tx, ty + 6], [tx - 14, ty + 3]], 80), lit = function (u) { return frac(u * 3 - t / 700) < 0.3 ? 1 : 0; };
    var cross = pts.length; for (var i = 0; i < pts.length; i++) if (pts[i][1] < ORAIL - 4) { cross = i; break; }
    if (ext) { tentacle(g, pts, 17, 6, t, 0, pts.length, lit);
      for (var j = 0; j < 30; j++) { var p = pts[R(hash(j, 1, 1) * 60)], u = frac(t / 500 + hash(j, 2, 2)); if (p[1] < ORAIL) rect(g, p[0] + (hash(j, 3, 3) - 0.5) * 20, p[1] + u * 40, 1, 3, u < 0.6 ? TEALL : FOAM); } }
    deck(g, OLAND[0], OLAND[1], 340, 268, false);
    if (ext && cross < pts.length) tentacle(g, pts, 17, 6, t, cross, pts.length, lit);
    var cap = t > 3500 ? 'victory' : t > 1000 ? 'stagger' : 'idle', ctk = t > 3500 ? Math.min(3, Math.floor((t - 3500) / 140)) : t > 1000 ? Math.min(PEOPLE.len(me, 'stagger') - 1, Math.floor((t - 1000) / 110)) : Math.floor(t / 100);
    captain(g, 58, 134, cap, ctk);
    var cx = holding ? tx : OLAND[0], cyb = holding ? ty + 2 : OLAND[1], sq = t > 3500 && t < 3570 ? 1 : 0;
    if (t > 500) { if (holding) glow(g, cx, cyb - 30, 50, 40, TEAL, 0.35); CH.draw(g, R(cx), R(cyb), { tier: 6, t: t, noShadow: holding && t < 3400, sq: sq, lit: 1, noRim: true, lid: t > 3900 && frac(t / 900) < 0.35 ? 1 : 0 }); if (t > 3900) glow(g, cx, cyb - 26, 46 + 6 * Math.sin(t / 150), 36, TEAL, 0.4);
      if (holding) { var cp = tentPts([[tx + 20, ty + 2], [tx + 10, ty + 7], [tx - 8, ty + 7], [tx - 22, ty + 1]], 18); tentacle(g, cp, 7, 3, t, 0, cp.length, lit); }
      drips(g, cx - 26, cx + 26, cyb - 30, holding ? Math.min(H, cyb + 90) : cyb + 3, t, holding ? 14 : 6, 4); }
    if (t > 3500) { var ru = seg(t, 3500, 4500); ringE(g, OLAND[0], OLAND[1], 24 + 70 * eo(ru), 4 + 10 * eo(ru), 2, rgba(TEALL, 1 - ru)); ringE(g, OLAND[0], OLAND[1], 12 + 46 * eo(ru), 2 + 7 * eo(ru), 1, rgba(FOAM, 1 - ru)); sparks(g, OLAND[0], OLAND[1] - 4, 20, 50, ru, 31, [FOAM, TEALL], true); }
    if (t > 600 && t < 1800) sparks(g, OB[0], 74, 50, 70, seg(t, 600, 1500), 9, [FOAM, TEALL, TEAL], true);
    if (holding && t > 600 && t < 1700) { g.globalAlpha = 0.35; for (var k2 = 1; k2 <= 2; k2++) { var pt = armTip(t - k2 * 40); g.drawImage(CH.sil(TEALL), R(pt[0] - 33), R(pt[1] + 2 - CH.h - 1)); } g.globalAlpha = 1; }
    vig(g, W, H, 0.45);
    cam.sx = t > 3500 && t < 3700 ? R(Math.sin(t / 15) * 1) : 0;
  }, function (t) { bars(40); }, 'the sea bulges (600 ms anticipation), an arm as thick as the mast rises with the chest in its curled tip (smear on the fast part), the captain staggers back, it holds the chest against the moon (moonbeam, suckers glow in a running wave), lowers it in an arc, sets it down with a 1-px squash + water rings + spray, uncurls and sinks');

  /* 5. THE CHEST (k 5): close-up; water runs off; the name slams in */
  SHOT("THE KRAKEN'S CHEST", 2600, 5, function (g, W, H, t) {
    var fy = 124 - R(eo(seg(t, 0, 2600)) * 6), hz = 40; sky(g, W, H, hz, t, { stars: 20 }); sea(g, W, H, hz, t, { glints: 20 }); deck(g, 128, fy, CX0, CBY0);
    glow(g, 128, fy - 30, 90, 60, TEAL, 0.45 + 0.1 * Math.sin(t / 300));
    var ru = frac(t / 1300); ringE(g, 128, fy, 34 + 30 * ru, 4 + 5 * ru, 1, rgba(TEALL, 0.8 * (1 - ru)));
    CH.draw(g, 128, fy, { tier: 6, t: t, lit: 1, lid: frac(t / 900) < 0.35 ? 1 : 0 }); if (frac(t / 900) < 0.35) upRays(g, 128, fy - 31, 6, 26, LAD[6], t / 300, 0.45, 5); drips(g, 100, 156, fy - 46, fy + 2, t, 10, 8);
    vig(g, W, H, 0.6);
  }, function (t) { bars(40); slam("KRAKEN'S CHEST", 640, 120, 84, TEAL, t - 500, { edge: FOAM, ink: NAVY, lw: 10 }); if (t > 900) word('6 / 6', 640, 166, 34, FOAM, { lw: 6 }); slam('LUCK x10,000', 640, 660, 48, '#7CFF8A', t - 1300, { lw: 8 }); }, 'water runs off and drips, a ring spreads, the camera tilts up 6 art px, the name and LUCK x10,000 slam in');

  /* 6. A REGULAR CHEST (k 4, a memory panel): it struggles at its first step and stops at COMMON */
  SHOT('MEMORY: A REGULAR CHEST', 3000, 8, function (g, W, H, t) {
    rect(g, 0, 0, W, H, '#07060C'); var sl = R((1 - eo(seg(t, 0, 260))) * -110);
    var P = [[12 + sl, 10], [150 + sl, 7], [146 + sl, 84], [6 + sl, 86]]; poly(g, P.map(function (p) { return [p[0] - 3, p[1] - 3]; }).map(function (p, i) { return [P[i][0] + (i === 0 || i === 3 ? -3 : 3), P[i][1] + (i < 2 ? -3 : 3)]; }), '#8A94A8');
    poly(g, P, '#1A1822'); rect(g, 10 + sl, 64, 136, 20, '#24202C'); for (var y = 67; y < 84; y += 5) rect(g, 10 + sl, y, 136, 1, '#1A1620');
    if (t < 260) speedH(g, W, H, 6, 86, '#8A94A8', 0.6, t);
    var trem = t > 500 && t < 1800 ? R(Math.sin(t / 22) * (t % 400 < 200 ? 1 : 0)) : 0, ch = t > 500 && t < 1800 ? 0.5 + 0.5 * Math.sin((t - 500) / 130) : 0, drain = seg(t, 1800, 2200);
    var cx = 80 + sl, open = t > 2200;
    if (ch > 0) glow(g, cx, 50, 34, 26, '#C8D0DC', 0.4 * ch * (1 - drain)); if (t > 1800 && t < 2200) inflow(g, cx, 52, 10, 26, -t, '#8A94A8', '#C8D0DC', 1 - drain, 4);
    if (CHOK) try { CHESTS.draw(g, 'regular', 'A', cx + trem, 66, 36 / 220, t, open ? 'open' : 'closed'); } catch (e) { ERR.push(String(e)); }
    if (open) { for (var m = 0; m < 14; m++) { var mu = frac((t - 2200) / 1400 + hash(m, 3, 3)); rect(g, cx + (hash(m, 4, 4) - 0.5) * 40, 56 - mu * 40, 1, 1, rgba('#8A94A8', 1 - mu)); } var pu = seg(t, 2200, 2800); for (var i = 0; i < 12; i++) { var a = -PI / 2 + (hash(i, 7, 1) - 0.5) * 2.2, d = 30 * eo(pu) * (0.4 + 0.6 * hash(i, 7, 2)); ell(g, cx + Math.cos(a) * d, 46 + Math.sin(a) * d, 3 * (1 - pu) + 1, 3 * (1 - pu) + 1, rgba('#8A94A8', 1 - pu)); } }
    vig(g, W, H, 0.5);
  }, function (t) { bars(40); if (t > 200) word('MEANWHILE, A REGULAR CHEST...', 640, 110, 36, '#C8D0DC', { lw: 6 }); if (t > 400 && t < 2200) { word('NEXT: UNCOMMON', 640, 610, 30, '#C8D0DC', { lw: 5 }); word('1 in 2', 640, 650, 38, '#5CE06A', { lw: 6 }); }
    if (t > 2250) { slam('COMMON', 640, 200, 60, '#C8D0DC', t - 2250, { lw: 8 }); word('it stopped at its first step', 640, 640, 30, '#8A94A8', { lw: 5 }); } }, 'the panel slides in with speed lines; the plain chest trembles and charges grey 3 times (1 in 2), the light sinks back, the lid pops: a grey puff, COMMON');

  /* 7. THE CREW (k 8): three panels slam in from three sides */
  SHOT('CUT-IN: THE CREW', 1900, 8, function (g, W, H, t) {
    rect(g, 0, 0, W, H, NAVY); focus(g, W, H, 80, 45, 40, 30, TEALD, 1, t); glow(g, 80, 50, 60, 40, TEAL, 0.4);
    var pan = [{ x: 4, y: 6, w: 50, h: 44, who: crew[0], from: [-80, 0], at: 0, bg: '#0B2A3A' }, { x: 106, y: 6, w: 50, h: 44, who: crew[1], from: [80, 0], at: 260, bg: '#1A0E2A' }, { x: 52, y: 42, w: 56, h: 44, who: me, from: [0, 70], at: 520, bg: '#0B2A3A' }];
    pan.forEach(function (p, i) { if (t < p.at) return; var u = back(seg(t, p.at, p.at + 180)), dx = R(p.from[0] * (1 - u) + Math.sin(t / 300 + i) * 2), dy = R(p.from[1] * (1 - u) + Math.cos(t / 360 + i) * 1.5), x = p.x + dx, y = p.y + dy, sl = 6;
      if (t < p.at + 120) { g.globalAlpha = 0.4; rect(g, x - p.from[0] * 0.3, y + 6, p.w, p.h - 12, TEALL); g.globalAlpha = 1; }
      poly(g, [[x + sl - 2, y - 2], [x + p.w + 2, y - 2], [x + p.w - sl + 2, y + p.h + 2], [x - 2, y + p.h + 2]], INK); poly(g, [[x + sl - 1, y - 1], [x + p.w + 1, y - 1], [x + p.w - sl + 1, y + p.h + 1], [x - 1, y + p.h + 1]], i === 2 ? FOAM : TEAL);
      poly(g, [[x + sl, y], [x + p.w, y], [x + p.w - sl, y + p.h], [x, y + p.h]], p.bg);
      g.save(); g.beginPath(); g.rect(x + 2, y + 1, p.w - 4, p.h - 2); g.clip(); if (p.who) PEOPLE.draw(g, p.who, x + R(p.w / 2) - 14 + R(Math.sin(t / 90 + i) * (t - p.at < 400 ? 1 : 0)), y + p.h - 30, { size: 'bust', k: 1 });
      if (i === 2) { var su = frac(t / 900); rect(g, x + 36, y + 14 + R(su * 8), 2, 3, TEALL); rect(g, x + 36, y + 14 + R(su * 8), 1, 1, FOAM); } g.restore(); });
  }, function (t) { bars(30); }, 'Brakka panel slams from the left, Tide from the right (260 ms later), the captain from below (520 ms), each with a smear and overshoot; focus lines boil behind; a sweat drop slides');

  /* 8. THE HELD BREATH (k 8): extreme close-up on the beak lock; pulses come faster: 500 400 300 220 160 120 */
  var PUL = [300, 800, 1200, 1500, 1720, 1880, 2000, 2100, 2180];
  SHOT('THE HELD BREATH', 2500, 8, function (g, W, H, t) {
    rect(g, 0, 0, W, H, '#04060F'); var trem = R(Math.sin(t / 18) * (t > 1500 ? 1 : 0)), gap = t > 1000 ? 1 : 0;
    glow(g, 80, 44, 70, 50, TEAL, 0.25 + 0.25 * seg(t, 0, 2400));
    PUL.forEach(function (p, i) { var u = seg(t, p, p + 500); if (u > 0 && u < 1) ringE(g, 80, 44, 8 + 60 * eo(u), 8 + 50 * eo(u), 2, rgba(i % 2 ? TEALL : TEAL, 1 - u)); });
    var b = CH.draw(g, 80 + trem, 45 + 30, { tier: 6, t: t * 3, lid: gap + (t > 2000 ? 1 : 0), lit: 1, noShadow: true });
    if (gap) upRays(g, 80 + trem, b.seam, 7, 30 + 20 * seg(t, 1000, 2400), LAD[6], t / 300, 0.5, 2);
    drips(g, 52, 108, b.top + 4, H + 4, t * 0.35, 8, 12);
    if (t > 1600) focus(g, W, H, 80, 44, 36, 34, rgba(TEALL, 0.55), seg(t, 1600, 2000), t);
    vig(g, W, H, 0.9, 80, 44);
  }, function (t) { bars(56); if (t > 300) word('LUCK x10,000', 640, 690, 34, '#7CFF8A', { lw: 6, a: 0.85 }); }, 'pulse rings from the lock at 500 -> 120 ms, the lock trembles, the seam cracks 1 then 2 px, light leaks up, drips fall in slow motion, focus lines close in');

  /* 9. THE CLIMB, CERTAIN (k 4, one continuous shot): COMMON -> UNCOMMON -> RARE -> EPIC -> LEGENDARY with gathering momentum */
  var CB = [0, 1400, 2500, 3500, 5300];             // burst times (COMMON wakes at 0)
  var CC = [0, 700, 500, 420, 1300];                // charge lengths
  var HS = [0, 0, 60, 90, 140];                     // hit-stop before each burst
  var IMPF = [0, 0, 1, 2, 3];                       // impact frames per rung
  function climbState(t, bursts, charges, stops, base) { var cur = base, i; for (i = 0; i < bursts.length; i++) if (t >= bursts[i] && i >= 0) cur = base + i; var nx = cur - base + 1;
    var ch = nx < bursts.length ? seg(t, bursts[nx] - charges[nx], bursts[nx] - (stops[nx] || 0)) : 0; var stop = nx < bursts.length && t >= bursts[nx] - (stops[nx] || 0) && t < bursts[nx]; return { cur: cur, ch: ch, stop: stop, since: t - bursts[cur - base], nx: nx + base }; }
  function climbScene(g, W, H, t, s, o) {
    /* shared painter for the climb shots: the deck, the world reacting, the chest with every layer the rung has earned */
    var cur = s.cur, L = LAD[cur], tt = s.stop ? o.stopT : t, hz = o.hz, fy = o.fy, cx = o.cx;
    var red = o.red || 0; sky(g, W, H, hz, tt, { red: red, stars: 40 }); if (o.moon) moon(g, o.moon[0], o.moon[1], o.moon[2], red > 0.5);
    sea(g, W, H, hz, tt, { red: red, glints: 26, speed: o.seaSpeed === undefined ? 1 : o.seaSpeed });
    if (o.behind) o.behind(g, tt);
    deck(g, cx, fy, CX0, CBY0); if (o.captain) o.captain(g, tt);
    /* the world darkens around the chest from EPIC */
    if (cur >= 3) dim(g, W, H, INK, 0.25 + (cur >= 4 ? 0.1 : 0));
    var lift = cur >= 3 ? R(lerp(0, 12, eo(seg(s.cur === 3 ? s.since : 999, 0, 500))) + Math.sin(tt / 300) * 1.5) : 0; lift += (o.liftAdd || 0);
    var sqz = s.ch > 0.75 ? 1 : 0, trem = s.ch > 0 ? R(Math.sin(tt / (s.ch > 0.6 ? 14 : 24)) * (s.ch > 0.4 ? 1 : 0.6)) : 0, gap = cur >= 2 ? (Math.sin(tt / 60) > 0.2 ? 2 : 1) + (s.ch > 0.6 ? 1 : 0) : (cur >= 1 && s.ch > 0.5 ? 1 : 0);
    var ccy = fy - lift - 30, sb = seg(s.since, 0, 600);
    /* aura (grows every rung) + rays (from RARE) */
    glow(g, cx, ccy, 40 + cur * 16, 30 + cur * 12, L.c, 0.5 + 0.4 * (1 - sb) + (s.ch * 0.2));
    if (cur >= 2) rays(g, cx, ccy, 6 + cur * 2, 16, 70 + cur * 18, L, cur >= 3 ? tt / 3000 : 0.2, 0.45 + 0.3 * (1 - sb), cur, 1);
    if (cur >= 4) { for (var i = 0; i < 22; i++) { var per = 900 + 400 * hash(i, 9, 1), u = frac(tt / per + hash(i, 9, 2)), a = -PI / 2 + (hash(i, 9, 3) - 0.5) * 1.6, v = 120 * (0.6 + 0.4 * hash(i, 9, 4));
      coin(g, cx + Math.cos(a) * v * u * 0.8, ccy - 10 + Math.sin(a) * v * u + 140 * u * u, 4, tt / 90 + i); } }
    /* the CAUSE before the colour: the next rung's light charging into the seams */
    if (s.ch > 0 && s.nx <= 6) { var Ln = LAD[s.nx]; inflow(g, cx, ccy, 14 + s.nx * 4, 60 + s.nx * 8, tt, Ln.c, Ln.l, s.ch, s.nx); focus(g, W, H, cx, ccy, 30, 40 + (1 - s.ch) * 50, rgba(Ln.l, 0.5), s.ch > 0.3 ? s.ch : 0, tt); }
    var b = CH.draw(g, cx, fy, { tier: cur, t: tt, lid: gap, lift: lift, trem: trem, sq: sqz, lit: 1, noShadow: false });
    if (gap > 0) upRays(g, cx + trem, b.seam, 5 + cur, 26 + cur * 10, L, tt / 300, 0.55, cur);
    /* the burst of the new colour */
    if (s.since >= 0 && s.since < 700 && cur >= 1) { var u2 = seg(s.since, 0, 600); ringE(g, cx, ccy, 20 + 110 * eo(u2), 16 + 80 * eo(u2), 3, rgba(L.c, 1 - u2)); ringE(g, cx, ccy, 10 + 70 * eo(u2), 8 + 52 * eo(u2), 2, rgba(L.l, 1 - u2));
      sparks(g, cx, ccy, 24 + cur * 6, 70 + cur * 12, u2, cur, [L.l, L.c, L.c, FOAM]); }
    if (s.since >= 0 && s.since < 66 && cur === 1) { g.drawImage(CH.sil(L.l), R(cx - 33 + trem), R(fy - CH.h - 1 - lift)); g.drawImage(CH.sil(L.c), R(cx - 32 + trem), R(fy - CH.h - lift)); }
    if (cur >= 4 && s.ch > 0) dim(g, W, H, INK, 0.35 * s.ch);
    if (cur === 0) { var wu = seg(t, 0, 800); ringE(g, cx, ccy, 14 + 80 * eo(wu), 10 + 56 * eo(wu), 2, rgba('#F0F4FA', 1 - wu)); for (var m = 0; m < 16; m++) { var mu = frac(tt / 900 + hash(m, 8, 8)); rect(g, cx + (hash(m, 9, 9) - 0.5) * 60, ccy + 20 - mu * 60, 1, 2, rgba('#F0F4FA', 1 - mu)); } }
    if (o.after) o.after(g, tt, b);
    if (o.ladder) gemLadder(g, W - 10, 22, Math.floor(H / 11), cur, tt, { crack: o.crack || 0 });
    vig(g, W, H, 0.55 + cur * 0.05, cx, ccy);
    cam.sx = s.since >= 0 && s.since < 300 && cur >= 2 ? R(Math.sin(s.since / 16) * (cur >= 4 ? 3 : cur >= 3 ? 2 : 1) * (1 - s.since / 300)) : (s.ch > 0.6 ? R(Math.sin(tt / 20) * 1) : 0);
    return b; }
  SHOT('THE CLIMB: CERTAIN', 7200, 5, function (g, W, H, t) {
    var s = climbState(t, CB, CC, HS, 0), cur = s.cur;
    CLIMB0 = t;
    if (IMPF[cur] && s.since >= 0 && s.since < IMPF[cur] * 33) { var L = LAD[cur], lift = cur >= 3 ? 12 : 0; impact(g, W, H, 136, 122 - lift - 30, 136, 122, L, t, false, lift); cam.sx = 0; return; }
    climbScene(g, W, H, t, s, { hz: 44, fy: 122, cx: 136, stopT: CB[s.nx] - HS[s.nx], ladder: true, moon: [200, 16, 8],
      captain: function (g2, tt) { var look = cur >= 4; captain(g2, 28, 108, look ? 'victory' : cur >= 2 ? 'hit' : 'idle', look ? Math.min(6, Math.floor(s.since / 90)) : cur >= 2 ? 1 : Math.floor(tt / 100)); } });
    cam.bars = cur >= 4 ? lerp(40, 70, eo(seg(s.since, 0, 400))) : 40;
  }, function (t) { var s = climbState(t, CB, CC, HS, 0), cur = s.cur; bars(cam.bars);
    var na = s.since - (cur ? 220 : 150); if (na >= 0) tierWord(cur, 640, 112 + (cur >= 4 ? 26 : 0), cur >= 4 ? 96 : 64 + cur * 4, na);
    if (cur < 4) { var next = cur + 1, oa = t - (CB[next] - CC[next] - 200); if (s.since > 500 || cur === 0) odds(next, 1010, 380, Math.max(oa, t > 400 ? 1 : -1)); }
    if (cur === 4 && s.since > 800) word('a regular chest: 1 in 940', 1010, 460, 26, '#8A94A8', { lw: 5 }); },
  'COMMON wakes (pale seams), then each rung: CAUSE (light drawn in on spirals, focus lines, the chest trembles and squashes) -> hit-stop -> impact frame(s) -> colour floods, rings, sparks -> the word (220 ms after the colour). Adds: UNC sparks; RARE lid rattles + rays + shake; EPIC lifts and hovers, rays turn, deck darkens; LEG 140 ms hit-stop, 3 impact frames, coin geyser, the captain cheers, bars grow');

  /* 10. LEGENDARY -> MYTHICAL (k 5, low angle): the first real gamble, 1 in 2: a long charge, lightning, then the sea answers */
  var MB_ = [0, 2100], MC_ = [0, 2000], MS_ = [0, 160];
  SHOT('MYTHICAL: 1 in 2', 4600, 6, function (g, W, H, t) {
    var s = climbState(t, MB_, MC_, MS_, 4), cur = s.cur, red = cur >= 5 ? eo(seg(s.since, 0, 500)) : 0;
    if (cur === 5 && s.since < 99) { impact(g, W, H, 107, 62, 107, 104, LAD[5], t, false, 12); cam.sx = 0; return; }
    climbScene(g, W, H, t, s, { hz: 58, fy: 104, cx: 107, stopT: MB_[1] - MS_[1], red: red, moon: [178, 16, 8], ladder: true,
      behind: function (g2, tt) {
        /* lightning in the charge (the sky answering first) */
        [700, 1350, 1800].forEach(function (lt, j) { if (cur === 4 && t > lt && t < lt + 90) { var x = 24 + j * 66, y = 0, pts = []; for (var k2 = 0; k2 < 8; k2++) { pts.push([x, y]); x += (hash(k2, j, 5) - 0.5) * 18; y += 9; }
          for (var q = 0; q + 1 < pts.length; q++) { poly(g2, [[pts[q][0] - 1, pts[q][1]], [pts[q + 1][0] - 1, pts[q + 1][1]], [pts[q + 1][0] + 2, pts[q + 1][1]], [pts[q][0] + 2, pts[q][1]]], '#FF2E63'); rect(g2, pts[q][0], pts[q][1], 1, 9, '#FFB8C8'); } } });
        /* MYTHICAL: the sea rises past the rail */
        if (cur >= 5) { var wu = eo(seg(s.since, 0, 900)); for (var x2 = 0; x2 < W; x2 += 2) { var h = wu * (26 + 10 * Math.sin(x2 / 17 + tt / 260) + 6 * Math.sin(x2 / 7 - tt / 160)); rect(g2, x2, 58 - h, 2, h, '#3A0A24'); rect(g2, x2, 58 - h, 2, 2, '#FF5A7A'); if ((x2 + R(tt / 50)) % 9 === 0) rect(g2, x2, 58 - h - 1, 2, 1, '#FFB8C8'); } } },
      after: function (g2, tt, b) { if (cur === 4) { var c = s.ch; for (var i = 0; i < 18; i++) { var u = frac(tt / 600 + i / 18), a = i / 18 * TAU + tt / 400, d = 90 * (1 - u); rect(g2, 107 + Math.cos(a) * d, 70 + Math.sin(a) * d * 0.7, 2, 2, u > 0.6 ? '#FFB8C8' : '#FF2E63'); } } },
      liftAdd: 0 });
    if (red > 0) dim(g, W, H, '#FF2E63', 0.08 * red);
    cam.bars = cur >= 5 ? lerp(70, 90, eo(seg(s.since, 0, 300))) : 70;
  }, function (t) { var s = climbState(t, MB_, MC_, MS_, 4), cur = s.cur; bars(cam.bars);
    if (cur === 4) { tierWord(4, 640, 120, 72, 999); odds(5, 1010, 380, t - 200, true); }
    else { tierWord(5, 640, 140, 112, s.since - 260); if (s.since > 600) word('a regular chest: 1 in 9,900', 640, 666, 28, '#C8A0AC', { lw: 5 }); } },
  'the first real gamble: a 2000 ms charge, red motes spiral in, three lightning strikes in the sky, the chest trembles harder, 160 ms hit-stop, 3 red impact frames, then red floods, the moon turns crimson, the sea rises past the rail, MYTHICAL');

  /* 11. THE FREEZE on MYTHICAL (k 8): the held breath before the last gamble: the CALAMITY gem cracks */
  SHOT('THE FREEZE: CALAMITY 1 in 10', 2000, 8, function (g, W, H, t) {
    rect(g, 0, 0, W, H, '#1A0410'); focus(g, W, H, 116, 44, 40, 24, '#3A0A20', 1, 0);
    glow(g, 116, 44, 50, 40, TEAL, 0.15 + 0.35 * seg(t, 600, 2000));
    var cu = seg(t, 300, 1900), cx = 116 + R(Math.sin(t / 26) * (cu > 0.5 ? 1 : 0)), r = 22;
    poly(g, [[cx, 44 - r - 3], [cx + r * 0.75 + 3, 44], [cx, 44 + r + 3], [cx - r * 0.75 - 3, 44]], INK); poly(g, [[cx, 44 - r], [cx + r * 0.75, 44], [cx, 44 + r], [cx - r * 0.75, 44]], '#141A30'); poly(g, [[cx, 44 - r + 4], [cx + r * 0.4, 44], [cx, 44 + r - 4], [cx - r * 0.4, 44]], '#1E2848');
    var path = [[0, -20], [1, -16], [-1, -12], [2, -8], [0, -4], [-2, 0], [1, 4], [0, 8], [3, 12], [1, 16], [0, 20]]; var n = R(cu * path.length);
    for (var i = 0; i < n; i++) { rect(g, cx + path[i][0] - 1, 44 + path[i][1], 3, 4, TEAL); rect(g, cx + path[i][0], 44 + path[i][1], 1, 4, FOAM); }
    if (n > 3) glow(g, cx, 44, 20, 26, TEAL, 0.3 * cu);
    /* the captain's panel, sweating */
    var px = 6 + R((1 - back(seg(t, 0, 200))) * -60), py = 10; poly(g, [[px + 4, py - 2], [px + 62, py - 2], [px + 58, py + 72], [px - 2, py + 72]], '#FF2E63'); poly(g, [[px + 5, py], [px + 60, py], [px + 56, py + 70], [px, py + 70]], '#2A0A12');
    g.save(); g.beginPath(); g.rect(px + 2, py + 1, 56, 68); g.clip(); if (me) PEOPLE.draw(g, me, px + 16, py + 30, { size: 'bust', k: 1 }); var su = frac(t / 700); rect(g, px + 38, py + 40 + R(su * 10), 2, 3, TEALL); rect(g, px + 20, py + 44 + R(frac(t / 900 + 0.4) * 9), 2, 3, TEALL); g.restore();
  }, function (t) { bars(40); if (t > 400) { word('CALAMITY', 920, 120, 44, TEAL, { edge: FOAM, ink: NAVY, lw: 6, a: 0.85 }); slam('1 in 10', 920, 640, 64, TEAL, t - 600, { edge: FOAM, ink: NAVY, lw: 8 }); } }, 'THE PLANNED HELD BREATH (1): MYTHICAL is frozen; only the CALAMITY gem moves: a teal crack runs down it pixel by pixel, it trembles; the captain sweats');

  /* 12. CALAMITY (k 4, one continuous shot, ~12 s): the longest held breath, the kraken's touch, the SNAP, the sea breaks, the lid bursts, the weapon's light rises */
  var KB_ = 5400, KHS = 300;
  SHOT('CALAMITY: THE SEA BREAKS', 12600, 5, function (g, W, H, t) {
    var broke = t >= KB_, tt = (t >= KB_ - KHS && t < KB_) ? KB_ - KHS : t, since = t - KB_;
    if (broke && since < 132) { impact(g, W, H, 136, 70, 136, 122, LAD[6], t, false, 22); cam.sx = 0; return; }
    if (t >= 9300 && t < 9366) { impact(g, W, H, 136, 40, 136, 122, LAD[6], t, false, 60); cam.sx = 0; return; }
    var drain = eo(seg(t, 0, 900)), red = broke ? 0 : 1 - drain, cy = broke ? R(eo(seg(since, 150, 2600)) * 56) : 0;   // cy: the camera rises with the column
    var hz = 44 + R(cy * 0.2), fy = 122 + cy, cx = 136, tier = t < 300 ? 5 : 6;
    sky(g, W, H, hz, tt, { red: red, stars: broke ? 60 : 30 }); moon(g, 206, 16 + R(cy * 0.4), 8, red > 0.5);
    sea(g, W, H, hz, tt, { red: red, glints: 26, speed: broke ? 1 : 1 - seg(t, 600, 1600) });
    /* the kraken's eye wakes under the ship (the deep answers) */
    if (!broke && t > 900) { var eu = seg(t, 900, 2400); glow(g, 136, hz + 12, 100 * eu, 14 * eu, TEAL, 0.6 * eu); for (var i = 0; i < 4; i++) { var u = frac(tt / 1100 + i / 4); ringE(g, 136, hz + 10, 10 + u * 100 * eu, 2 + u * 10, 1, rgba(TEALL, (1 - u) * eu)); } }
    /* the BREAK: a maelstrom opens behind the ship, foam walls rise at both sides */
    if (broke) { var mo = eo(seg(since, 0, 1400)); maelstrom(g, W, H, 136, hz + 16, 30 + 190 * mo, 7 + 40 * mo, since / 700, 0.6 + 0.6 * mo, hz - 4 - R(24 * mo));
      var wu = eo(seg(since, 100, 1200)); [0, 1].forEach(function (side) { for (var x = 0; x < 58; x++) { var xx = side ? W - 1 - x : x, h = wu * (74 * Math.pow(1 - x / 58, 1.6) + 5 * Math.sin(x / 5 + since / 120)); if (h < 1) continue; rect(g, xx, hz + 4 - h, 1, h, x % 3 ? TEALM : TEALD); rect(g, xx, hz + 4 - h, 1, 2, FOAM); if ((x + R(since / 40)) % 7 === 0) rect(g, xx, hz + 4 - h - 2, 1, 2, TEALL); } }); }
    deck(g, cx, fy, CX0, CBY0); if (broke) dim(g, W, H, NAVY, 0.3);
    /* the cause: a kraken tentacle rises over the rail and TOUCHES the lock */
    var tu = seg(t, 2200, 3300) * (1 - seg(t, 4300, 5000)), touch = t > 3300 && t < 4300;
    if (tu > 0 && !broke) { var tx = lerp(268, 152, eo(tu)), ty = lerp(90, 84, eo(tu)), pts = tentPts([[268, 96], [244, 54], [204, 44], [tx + 16, ty - 16], [tx, ty]], 40); tentacle(g, pts, 8, 3, tt, 0, pts.length, function (u) { return u > 1 - tu ? 1 : 0; }); }
    /* the chest */
    var lit = t < 900 ? 1 - seg(t, 300, 900) : t < 3300 ? 0 : seg(t, 3300, 4100);
    var trem = !broke ? R(Math.sin(tt / (t > 4000 ? 12 : 22)) * (t > 3300 ? 1 : 0)) : 0, colLift = broke ? cy : 0, lift = 12 + colLift + R(Math.sin(tt / 300) * 1.5);
    var ccy = fy - lift - 30;
    /* pulses accelerate after the touch */
    if (!broke) { [3300, 3800, 4200, 4520, 4760, 4940].forEach(function (p, i) { var u = seg(tt, p, p + 600); if (u > 0 && u < 1) ringE(g, cx, ccy + 4, 10 + 80 * eo(u), 8 + 60 * eo(u), 2, rgba(i % 2 ? FOAM : TEAL, 1 - u)); }); }
    if (broke) { /* the water column lifting the chest */ var cw = 26 + 4 * Math.sin(since / 200); for (var y = R(fy - lift); y < H; y++) { var w = cw + (y - (fy - lift)) * 0.25, wob = Math.sin(y / 6 + since / 90) * 2; rect(g, cx - w + wob, y, w * 2, 1, TEALM); rect(g, cx - w * 0.5 + wob, y, w * 0.6, 1, TEAL); rect(g, cx - w * 0.15 + wob, y, 2, 1, FOAM); }
      rays(g, cx, ccy, 18, 20, 200, LAD[6], since / 2600, 0.5, 6, 1.2); glow(g, cx, ccy, 140, 90, TEAL, 0.7); sparks(g, cx, fy - lift, 60, 140, seg(since, 0, 1500), 3, [FOAM, TEALL, TEAL], true); }
    else glow(g, cx, ccy, 50 + 40 * seg(t, 3300, 5000), 40 + 30 * seg(t, 3300, 5000), t < 600 ? '#FF2E63' : TEAL, 0.5);
    var gap = broke ? 2 : t > 4000 ? 1 : 0, pre = t > 8600 && t < 9300, flown = t >= 9300, fu = seg(t, 9300, 10300);
    var lidFly = flown ? [R(lerp(0, 40, eo(fu))), R(lerp(-6, -200, eo(fu)))] : null;
    if (flown) { /* the light column of the weapon rising */ var lu = seg(t, 9366, 9900); for (var y2 = 0; y2 < ccy + 4; y2++) { var w2 = (14 + 3 * Math.sin(y2 / 5 + t / 120)) * eo(lu); rect(g, cx - w2, y2, w2 * 2, 1, rgba(TEAL, 0.55)); rect(g, cx - w2 * 0.5, y2, w2, 1, rgba(TEALL, 0.7)); rect(g, cx - w2 * 0.15, y2, w2 * 0.3, 1, FOAM); } }
    var b = CH.draw(g, cx, fy, { tier: tier, t: tt, lid: gap + (pre ? 1 + (Math.sin(t / 30) > 0 ? 1 : 0) : 0), lift: lift, trem: trem + (pre ? R(Math.sin(t / 15)) : 0), sq: pre && t > 9100 ? 1 : 0, lit: lit, cracks: broke ? 1 : seg(t, 3600, 5100), lidFly: lidFly, noShadow: broke });
    if (gap > 0 && !flown) upRays(g, cx, b.seam, 9, 40 + (pre ? 30 * seg(t, 8600, 9300) : 0), LAD[6], tt / 300, 0.6, 7);
    if (flown) { /* the lid's smear on the way up */ if (fu < 0.4) { g.globalAlpha = 0.4; g.drawImage(CH.sil(TEALL), 0, 0, 64, 28, R(cx - 32 + lidFly[0] * 0.5), R(fy - lift - 58 + lidFly[1] * 0.5), 64, 40); g.globalAlpha = 1; }
      /* the weapon rises in the light: an anchor, black against the teal, rimmed in foam */
      var au = eo(seg(t, 9600, 12000)), ay = R(lerp(ccy + 10, ccy - 66, au)); if (t > 9600) { g.save(); g.beginPath(); g.rect(0, 0, W, ccy - 4); g.clip(); g.drawImage(ANCHOR, R(cx - ANCHOR.width / 2), ay); g.restore(); glow(g, cx, ay + 20, 40, 50, FOAM, 0.25 * au); }
      for (var m = 0; m < 30; m++) { var mu = frac(t / 1600 + hash(m, 4, 4)); rect(g, cx + (hash(m, 5, 5) - 0.5) * 50, ccy - mu * 150, 1, 2, mu < 0.5 ? FOAM : TEALL); } }
    if (!broke && t > 1200) inflow(g, cx, ccy, 30, 110, tt, TEAL, FOAM, seg(t, 3300, 5000) * 0.9, 61);
    if (!broke && t > 4300) focus(g, W, H, cx, ccy, 46, 50 - 20 * seg(t, 4300, 5100), rgba(FOAM, 0.5), 1, tt);
    gemLadder(g, W - 10, 22, 13, broke ? 6 : 5, tt, { crack: broke ? 0 : seg(t, 3300, 5000) });
    vig(g, W, H, broke ? 0.4 : 0.6 + 0.3 * seg(t, 1000, 5000), cx, ccy);
    cam.sx = broke && since < 1600 ? R(Math.sin(since / 18) * 4 * (1 - since / 1600)) : flown && fu < 0.3 ? R(Math.sin(t / 15) * 3) : 0; cam.sy = broke && since < 800 ? R(Math.cos(since / 23) * 2 * (1 - since / 800)) : 0;
    cam.bars = broke ? lerp(56, 90, eo(seg(since, 0, 900))) : 56;
  }, function (t) { bars(cam.bars); var since = t - KB_;
    if (t < KB_) { if (t > 600) { word('NEXT: CALAMITY', 1010, 380, 40, '#E8ECF4', { lw: 6, a: 0.9 }); slam('1 in 10', 1010, 440, 60, TEAL, t - 900, { edge: FOAM, ink: NAVY, lw: 7 }); word('a regular chest: 1 in 206,000', 1010, 484, 24, '#8A94A8', { lw: 5 }); } if (t < 1600) tierWord(5, 640, 120, 60, 999); }
    else { tierWord(6, 640, 150, 150, since - 900); if (since > 1600) word('THE SEA ITSELF BROKE', 640, 664, 34, FOAM, { lw: 6, ink: NAVY }); if (t > 10400) slam('1 in 20 from this chest   ·   1 in 206,000 from a regular one', 640, 704, 22, TEALL, t - 10400, { lw: 4, ink: NAVY }); } },
  'THE LONGEST HELD BREATH (0-5100): red drains to navy, the sea goes still, the eye wakes under the ship, suckers go dark; a tentacle rises and TOUCHES the lock (3300, the cause), suckers relight teal, cracks run over the shell, pulses at 500 -> 180 ms, focus lines close, a 300 ms total freeze; SNAP at 5400: 4 navy/teal impact frames, the maelstrom opens, foam walls rise, a water column lifts the chest, the camera rises with it, CALAMITY (900 ms after the colour); 8600 anticipation (squash, seam beams), 9300 the lid BURSTS (2 impact frames, the lid flies off with a smear), the light column, the anchor rises in it and holds');

  /* the anchor silhouette (the weapon's clue, black against the light, foam rim) */
  var ANCHOR = (function () { var c = cv(40, 64), g = c.getContext('2d'), k = '#04060F'; ringE(g, 20, 6, 5, 5, 2, k); rect(g, 18, 10, 4, 46, k); rect(g, 8, 16, 24, 3, k); rect(g, 6, 15, 3, 5, k); rect(g, 31, 15, 3, 5, k);
    for (var a = 0; a <= 20; a++) { var an = PI * (a / 20), x = 20 - Math.cos(an) * 17, y = 46 + Math.sin(an) * 10; rect(g, x - 2, y - 2, 4, 4, k); } poly(g, [[0, 44], [6, 40], [7, 50]], k); poly(g, [[40, 44], [34, 40], [33, 50]], k); return outlined(c, FOAM); })();

  /* ================================================ timeline + render */
  var T0 = 0; SHOTS.forEach(function (s) { s.t0 = T0; T0 += s.dur; s.t1 = T0; }); var DUR = T0;
  function shotAt(ms) { for (var i = 0; i < SHOTS.length; i++) if (ms < SHOTS[i].t1) return SHOTS[i]; return SHOTS[SHOTS.length - 1]; }
  var curT = 0;
  function render(ms) { ms = clamp(ms, 0, DUR - 1); curT = ms; var s = shotAt(ms), lt = ms - s.t0, A = artFor(s.k); cam.sx = 0; cam.sy = 0; cam.bars = 0;
    A.g.setTransform(1, 0, 0, 1, 0, 0); A.g.globalAlpha = 1; A.g.globalCompositeOperation = 'source-over'; A.g.fillStyle = '#000'; A.g.fillRect(0, 0, A.W, A.H);
    try { s.fn(A.g, A.W, A.H, lt); } catch (e) { ERR.push(s.name + ': ' + (e && e.message || e)); }
    V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.fillStyle = '#000'; V.fillRect(0, 0, SW, SH); V.imageSmoothingEnabled = false;
    V.drawImage(A.c, cam.sx * s.k, cam.sy * s.k, A.W * s.k, A.H * s.k);
    try { s.post(lt); } catch (e) { ERR.push(s.name + ' post: ' + (e && e.message || e)); } }

  var playing = true, start = 0, raf = 0;
  function loop(now) { if (playing) render((now - start) % DUR); raf = requestAnimationFrame(loop); }
  var q = new URLSearchParams(location.search);
  function boot() {
    NIGHTDECK = nightTint(IMG.deck, 0.5); NIGHTUS = nightTint(IMG.us, 0.55);
    me = PEOPLE.avatar(); crew = [PEOPLE.crewmate(PEOPLE.crew[0].id), PEOPLE.crewmate(PEOPLE.crew[1 % PEOPLE.crew.length].id)];
    CHOK = !!window.CHESTS; ready = true; KFILM.ready = true;
    if (q.has('t')) { playing = false; render(+q.get('t')); } else { start = performance.now(); raf = requestAnimationFrame(loop); } }
  var KFILM = window.KFILM = { ready: false, dur: DUR, t: function () { return curT; }, seek: function (ms) { playing = false; render(ms); return curT; },
    play: function () { playing = true; start = performance.now() - curT; }, pause: function () { playing = false; },
    shots: function () { return SHOTS.map(function (s) { return { name: s.name, t0: s.t0, t1: s.t1, k: s.k, moves: s.note }; }); }, errors: function () { return ERR.concat(PEOPLE.errors || []); } };
  var base = '../../chest/';
  Promise.all([img('deck', base + 'deck-deck.png'), img('us', base + 'deck-us.png'), document.fonts.load('40px "Jersey 25"').catch(function () {}), new Promise(function (r) { PEOPLE.ready(function () { r(); }); })]).then(boot).catch(function (e) { ERR.push(String(e)); });
})();
