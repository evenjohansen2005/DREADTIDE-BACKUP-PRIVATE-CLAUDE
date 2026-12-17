/* CHEST EVENTS (brief 124, experiment E14, 2026-12-16). The SAME chest, upgraded by what happens to it: eight sea-born events, each an
   INTRO with a visible cause (1.5-3 s of continuous motion) that ends in a living AURA layered on the untouched chest bitmap.
   window.CHEV = { events, ids, intro(ctx, ev, t, box), aura(ctx, evs, t, box), luckOf(ev), luckAt(ev, t), analyze(img) }
   ctx  = an ART-resolution canvas (1 art px = 1 ctx px; the host blits it at a WHOLE factor: 2x in game, 4x in a reveal close-up).
   box  = { x, y, w, h, img, scene? } : the chest bitmap and its top-left in ctx px. ANY chest bitmap works (chests.js, CHESTBIG, the new
          chestart): everything is derived from its alpha (outline, top contour, sides) and its bright metal pixels (bands, sheen).
   box.scene (optional) = { top, horizon, rail, deckTop, back(ctx), mid(ctx), front(ctx) }: the host's backdrop split so causes can sit
          behind the rail or behind the ship (sky -> back, ship + our mast -> mid, deck + rail -> front). Without it intro() draws over
          whatever the host already drew.
   intro(ctx, ev, t, box) draws the whole frame (scene + cause + chest + growing aura) for 0 <= t < ev.ms and returns { dx, dy, luck, s }.
          At t >= ev.ms it equals aura(ctx, ev, t - ev.ms, box) over the scene, so intro -> aura is seamless.
   aura(ctx, evs, t, box) draws back layers, the chest (moved by the events' poses: rocking, bobbing), front layers. evs = one event
          (object or id) or an array (STACKING). Returns { dx, dy }.
   Rules kept: one pixel size (everything is drawn in whole art px), solid effect pixels; only light pools / full-scene tints use alpha,
   as 3-4 flat rings. No CALAMITY navy/teal/foam: water here is the scene's own dusk-lilac sea. No #FFD23C areas. */
(function () {
  'use strict';
  var R = Math.round, TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eob(u) { u = clamp(u, 0, 1); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }   // ease out back (overshoot)
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hx(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(c, a) { var x = hx(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  var F = 1000 / 30;   // one frame
  var KT = 100000;     // aura clock offset: intro and aura share one positive clock, so intro -> aura is seamless
  function fr(t) { return Math.floor(t / F); }

  /* ------------------------------------------------ pixel painters (whole art px) */
  function rect(g, x, y, w, h, c) { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  function px(g, x, y, c) { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); }
  function disc(g, cx, cy, r, c, sy) {
    sy = sy || 1; if (r < 0.5) { px(g, cx, cy, c); return; } g.fillStyle = c; var ry = Math.max(0, R(r * sy)), X = R(cx), Y = R(cy);
    for (var dy = -ry; dy <= ry; dy++) { var u = ry ? dy / (ry + 0.5) : 0, w = R(2 * r * Math.sqrt(Math.max(0, 1 - u * u))); if (w < 1) w = 1; g.fillRect(X - (w >> 1), Y + dy, w, 1); }
  }
  function pool(g, cx, cy, r, c, a, sy) {   // a light pool: 3 flat rings (alpha allowed for light only)
    if (a <= 0.004 || r < 1) return; disc(g, cx, cy, r, rgba(c, a * 0.45), sy); disc(g, cx, cy, r * 0.68, rgba(c, a * 0.55), sy); disc(g, cx, cy, r * 0.38, rgba(c, a * 0.8), sy);
  }
  function line(g, x0, y0, x1, y1, sz, c) {
    var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(sz / 2); g.fillStyle = c;
    for (var i = 0; i <= n; i++) { var u = i / n; g.fillRect(R(lerp(x0, x1, u)) - h, R(lerp(y0, y1, u)) - h, sz, sz); }
  }
  function poly(g, P, sz, c) { for (var i = 1; i < P.length; i++) line(g, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], sz, c); }
  function plus(g, x, y, L, c, core) { if (L < 1) { px(g, x, y, core || c); return; } rect(g, x - L, y, 2 * L + 1, 1, c); rect(g, x, y - L, 1, 2 * L + 1, c); px(g, x, y, core || c); }
  function fullTint(g, c, a) { if (a <= 0.004) return; g.fillStyle = rgba(c, a); g.fillRect(0, 0, g.canvas.width, g.canvas.height); }

  /* ------------------------------------------------ palettes (the THEME LAW: sea, storm, moon, sun, gulls, the Kraken) */
  var BOLT = { glow: '#8A4CFF', mid: '#4FC3FF', core: '#EAF8FF', rim: '#BFEAFF' };
  var SEA = { k: '#2A1E44', d: '#4A3A78', m: '#6E5EA6', l: '#A898D8', foam: '#E6DCF4' };   // the scene's own dusk sea (lilac), never CALAMITY navy/teal
  var STORMC = ['#15131F', '#1E1C2C', '#2E2A44', '#46406A'];
  var NIGHTC = ['#2A2842', '#3A3656', '#4E4A70', '#6A6690', '#9A96C0'];
  var SNOW = { o: '#4E5A7A', d: '#9CB0D0', m: '#DCE8F8', l: '#F6FAFF' };
  var GARL = { d: '#1E3A16', m: '#2E5A1E', l: '#4A8A2C' };
  var BULB = [['#FF5A4A', '#7A2A24'], ['#FFB03A', '#7A5418'], ['#FFF0C0', '#8A7A5A'], ['#6AD86A', '#2E5A2E']];
  var MOON = { o: '#6A6688', d: '#B8B4CC', m: '#E8E4F0', l: '#FFFDF4', beam: '#E8E6FF' };
  var SUN = { e: '#E8602E', b: '#FF8A3A', c: '#FFC070', h: '#FFE0A8', dust: '#FFC46A', dustH: '#FFE6A8', rim: '#FFB060', rimH: '#FFD9A0', pool: '#FF9A50' };
  var GULL = { o: '#2A2E3A', w: '#F2F0EA', g: '#B8BCC8', d: '#6A7080', k: '#2A2E3A', y: '#F0B030', e: '#1A1A22', l: '#E08A50' };
  var KRK = { k: '#220A26', d: '#4A1640', m: '#7E2A52', l: '#BC5060', h: '#E8A0B0', glow: '#F08CB8' };   // the Kraken's own plum-pink (kraken.js flesh ramp)
  var BARN = { o: '#1A201C', d: '#3A443E', m: '#727E6C', l: '#A0AA90' };
  var COIN = { d: '#A05A08', m: '#ECA422', l: '#FFE470' };

  /* ------------------------------------------------ chest analysis (any bitmap) */
  var CACHE = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function analyze(img) {
    if (CACHE && CACHE.has(img)) return CACHE.get(img);
    var w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h; var cg = c.getContext('2d'); cg.drawImage(img, 0, 0);
    var d = cg.getImageData(0, 0, w, h).data, A = new Uint8Array(w * h), i, x, y;
    for (i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] > 100 ? 1 : 0;
    function a(x, y) { return x >= 0 && y >= 0 && x < w && y < h && A[y * w + x]; }
    var top = [], bot = [], perim = [], rimOut = [], metal = [], inTop = [], inLeft = [], inRight = [], colMetal = [];
    for (x = 0; x < w; x++) { top[x] = -1; bot[x] = -1; for (y = 0; y < h; y++) if (A[y * w + x]) { if (top[x] < 0) top[x] = y; bot[x] = y; } }
    var x0 = w, x1 = -1; for (x = 0; x < w; x++) if (top[x] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x;
      if (A[i]) {
        if (!a(x - 1, y) || !a(x + 1, y) || !a(x, y - 1) || !a(x, y + 1)) perim.push([x, y]);
        var r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2], L = (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        var isMetal = (L > 0.42 && r >= gg && gg >= b && r - b > 90) || (L > 0.36 && mx - mn < 34);
        if (isMetal) metal.push([x, y]);
      } else if ((a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) && y < h - 2) rimOut.push([x, y]);
    }
    /* the inner rim (one pixel inside the outline): top contour, left side, right side */
    for (x = x0 + 1; x < x1; x++) if (top[x] >= 0 && a(x, top[x] + 1)) inTop.push([x, top[x] + 1]);
    for (y = 0; y < h; y++) { var lx = -1, rx = -1; for (x = 0; x < w; x++) if (A[y * w + x]) { if (lx < 0) lx = x; rx = x; } if (lx >= 0 && rx - lx > 3) { inLeft.push([lx + 1, y]); inRight.push([rx - 1, y]); } }
    /* bands: columns whose interior is mostly metal */
    var MM = new Uint8Array(w * h); metal.forEach(function (p) { MM[p[1] * w + p[0]] = 1; });
    for (x = 0; x < w; x++) { var n = 0, m = 0; if (top[x] >= 0) for (y = top[x] + 2; y <= bot[x] - 2; y++) { n++; m += MM[y * w + x]; } colMetal[x] = n ? m / n : 0; }
    var bands = [], run = -1;
    for (x = x0 + 2; x <= x1 - 1; x++) { var on = colMetal[x] > 0.5; if (on && run < 0) run = x; if ((!on || x === x1 - 1) && run >= 0) { var e = on ? x : x - 1; bands.push(R((run + e) / 2)); run = -1; } }
    bands = bands.filter(function (bx, k) { return (k === 0 || bx - bands[k - 1] > 4) && bx - x0 > 3 && x1 - bx > 3; });
    if (bands.length < 2) bands = [R(x0 + (x1 - x0) * 0.25), R(x0 + (x1 - x0) * 0.5), R(x0 + (x1 - x0) * 0.75)];
    if (bands.length > 5) bands = [bands[0], bands[R(bands.length / 2)], bands[bands.length - 1]];
    var o = { w: w, h: h, A: A, top: top, bot: bot, x0: x0, x1: x1, perim: perim, rimOut: rimOut, metal: metal, MM: MM, inTop: inTop, inLeft: inLeft, inRight: inRight, bands: bands, data: d,
      cx: (x0 + x1) / 2, yMin: Math.min.apply(null, top.filter(function (v) { return v >= 0; })), yMax: Math.max.apply(null, bot) };
    if (CACHE) CACHE.set(img, o);
    return o;
  }

  /* ------------------------------------------------ the box and the chest */
  function geo(B) {
    var Q = analyze(B.img), S = B.scene || {};
    return { Q: Q, k: clamp((Q.x1 - Q.x0 + 1) / 50, 1, 2.2), x: B.x, y: B.y, w: B.w, h: B.h, cx: B.x + Q.cx, top: B.y + Q.yMin, bot: B.y + Q.yMax, left: B.x + Q.x0, right: B.x + Q.x1,
      S: { top: S.top || 0, horizon: S.horizon || 156, rail: S.rail || 199, deckTop: S.deckTop || 222, back: S.back, mid: S.mid, front: S.front } };
  }
  function drawChest(g, G, img, P) {
    var X = R(G.x + P.dx), Y = R(G.y + P.dy);
    if (P.clipY !== undefined) { var vis = R(P.clipY) - Y; if (vis <= 0) return; if (vis < img.height) { g.drawImage(img, 0, 0, img.width, vis, X, Y, img.width, vis); return; } }
    g.drawImage(img, X, Y);
  }

  /* the chest's silhouette in one flat colour (the 1-frame hit flash: the classic pixel impact frame) */
  var TINT = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function flashChest(g, G, img, P, col, a) {
    if (a <= 0) return; var m = TINT && TINT.get(img); if (!m) { m = {}; if (TINT) TINT.set(img, m); }
    if (!m[col]) { var c = document.createElement('canvas'); c.width = img.width; c.height = img.height; var x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
      /* keep the outline dark so the shape still reads */ x.globalCompositeOperation = 'source-over'; var Q = analyze(img); x.fillStyle = '#1A1440'; Q.perim.forEach(function (p) { x.fillRect(p[0], p[1], 1, 1); }); m[col] = c; }
    var ga = g.globalAlpha; g.globalAlpha = a; g.drawImage(m[col], R(G.x + P.dx), R(G.y + P.dy)); g.globalAlpha = ga;
  }

  /* the chest's own outline, re-asserted over the aura's light and particle layers (the silhouette must stay readable: brief 124);
     only solid sprites drawn in an event's 'over' layer (gulls, moths) may pass in front of it */
  var OUTL = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function drawOutline(g, G, img, P) {
    var c = OUTL && OUTL.get(img); if (!c) { var Q = analyze(img); c = document.createElement('canvas'); c.width = img.width; c.height = img.height; var x = c.getContext('2d'), im = x.createImageData(img.width, img.height);
      Q.perim.forEach(function (p) { var i = (p[1] * img.width + p[0]) * 4; for (var k = 0; k < 4; k++) im.data[i + k] = Q.data[i + k]; }); x.putImageData(im, 0, 0); if (OUTL) OUTL.set(img, c); }
    g.drawImage(c, R(G.x + P.dx), R(G.y + P.dy));
  }

  /* ------------------------------------------------ shared effects */
  function cloud(g, cx, cy, w, C, lit, litCol, t, seed) {   // a pixel cloud: 5 puffs, back / body / tops; lit = underside light 0..1
    var P = [], n = 5; for (var i = 0; i < n; i++) { var u = i / (n - 1) - 0.5, r = w * (0.2 + 0.1 * (1 - Math.abs(u) * 2)) * (0.85 + 0.3 * hash(i, seed, 3)); P.push([cx + u * w * 0.8 + Math.sin(t / 700 + i) * 0.8, cy - r * 0.3 - Math.abs(Math.sin(i * 1.7)) * 2, r]); }
    P.forEach(function (p) { disc(g, p[0], p[1] - 2, p[2] * 1.02, C[0], 0.62); });
    P.forEach(function (p) { disc(g, p[0], p[1], p[2], C[1], 0.6); });
    P.forEach(function (p) { disc(g, p[0] - p[2] * 0.15, p[1] - p[2] * 0.22, p[2] * 0.66, C[2], 0.55); });
    P.forEach(function (p) { disc(g, p[0] - p[2] * 0.25, p[1] - p[2] * 0.3, p[2] * 0.32, C[3], 0.5); });
    if (lit > 0.05 && litCol) P.forEach(function (p, i) { var r = p[2] * 0.6, yb = R(p[1] + p[2] * 0.36); g.fillStyle = lit > 0.55 ? '#8C84D8' : '#5A5290'; for (var j = 0; j < 3; j++) { var w = R(r * (0.5 + 0.3 * hash(i, j, 41))); g.fillRect(R(p[0] - r + j * r * 0.7), yb - (j % 2), w, 1); } if (lit > 0.55) { g.fillStyle = litCol; g.fillRect(R(p[0] - r * 0.3), yb, R(r * 0.4), 1); } });
    return { bottom: cy + w * 0.17, left: cx - w * 0.5, right: cx + w * 0.5 };
  }
  function bolt(g, x0, y0, x1, y1, seed, w) {   // a jagged polyline with branches: violet glow, blue edge, white core (3+ art px: ART 7)
    var n = 7, P = [[x0, y0]], amp = Math.max(4, Math.abs(y1 - y0) * 0.14);
    for (var i = 1; i < n; i++) { var u = i / n; P.push([lerp(x0, x1, u) + (hash(i, seed, 1) - 0.5) * 2 * amp, lerp(y0, y1, u)]); } P.push([x1, y1]);
    var br = []; for (var b = 0; b < 2; b++) { var k = 2 + Math.floor(hash(b, seed, 2) * (n - 3)), s = P[k], dir = hash(b, seed, 3) > 0.5 ? 1 : -1; br.push([s, [s[0] + dir * (6 + hash(b, seed, 4) * 6), s[1] + 5], [s[0] + dir * (10 + hash(b, seed, 5) * 6), s[1] + 11]]); }
    poly(g, P, w + 4, BOLT.glow); br.forEach(function (q) { poly(g, q, 3, BOLT.glow); });
    poly(g, P, w + 2, BOLT.mid); br.forEach(function (q) { poly(g, q, 1, BOLT.mid); });
    poly(g, P, Math.max(1, w), BOLT.core);
  }
  function burst(g, x, y, f, c1, c2, n, seed, r0) {   // an impact: frame 0 solid star, 1 ring with holes, 2..6 shards fly out
    r0 = r0 || 4;
    if (f === 0) { disc(g, x, y, r0, c2); plus(g, x, y, r0 + 4, c2, c1); disc(g, x, y, r0 * 0.5, c1); return; }
    if (f === 1) { for (var a = 0; a < 12; a++) if (a % 4 !== 1) { var an = a / 12 * TAU; px(g, x + Math.cos(an) * (r0 + 2), y + Math.sin(an) * (r0 + 2) * 0.8, c2); } disc(g, x, y, r0 * 0.4, c1); }
    if (f >= 1 && f <= 6) for (var k = 0; k < n; k++) { var an2 = hash(k, seed, 7) * TAU, sp = 2 + hash(k, seed, 8) * 2, d = (f) * sp; var sz = f < 4 ? 2 : 1; rect(g, x + Math.cos(an2) * d, y + Math.sin(an2) * d * 0.8 + f * f * 0.15, sz, sz, f < 3 ? c1 : c2); }
  }
  function drops(g, x, y, t, n, seed, col, spread, up, life) {   // a splash: n droplets from (x, y), t ms since the splash
    if (t < 0 || t > life) return;
    for (var k = 0; k < n; k++) { var vx = (hash(k, seed, 1) - 0.5) * spread, vy = -(0.5 + hash(k, seed, 2)) * up, tt = t / 1000;
      var X = x + vx * tt, Y = y + vy * tt + 160 * tt * tt; var sz = t < life * 0.45 ? 2 : 1; rect(g, X, Y, sz, sz, k % 3 === 0 ? col[1] : col[0]); }
  }

  function streaks(g, G, t, n, col, slope, speed, a0, a1) {   // wind-driven rain / spray crossing the chest's space (the weather arrives before the event)
    var x0 = G.left - 40, w = G.right - G.left + 80, y0 = G.top - 40, h = G.bot - G.top + 44;
    for (var i = 0; i < n; i++) { if (hash(i, 9, 9) > a0 + (a1 - a0)) continue; var u = ((t * speed / 1000 + hash(i, 1, 9) * w) % w), v = (hash(i, 2, 9) * h + t * speed * slope / 1000) % h, x = x0 + u, y = y0 + v; px(g, x, y, col); px(g, x - 1, y - slope, col); }
  }
  /* ================================================================ THE EIGHT EVENTS ================================================================ */
  var EV = {};

  /* ---------- 1. THUNDERSTRUCK: strikes slow then faster; aura = hard arcs crawling down the bands, a blue-white rim ---------- */
  EV.thunder = {
    id: 'thunder', name: 'THUNDERSTRUCK', ms: 2800, hits: [900, 1550, 2050, 2400], steps: [3, 9, 27, 30], col: '#4FC3FF', note: 'x3 per strike, cap x30',
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { pool(g, G.cx + P.dx, G.bot - 1 + P.dy, G.w * 0.62, BOLT.mid, 0.16 * s * (0.85 + 0.15 * Math.sin(t / 90)), 0.3); },
    front: function (g, t, G, P, s) {
      var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, f = fr(t), f2 = Math.floor(t / 66);
      /* the rim: outside pixels flicker on in short runs (hard-edged), blue-white */
      Q.rimOut.forEach(function (p, i) { if (hash(i >> 2, f2, 11) < 0.62 * s) px(g, X + p[0], Y + p[1], (i >> 2) % 5 === 0 ? BOLT.mid : BOLT.rim); });
      /* arcs crawling DOWN each band: a 7-px zigzag head, new path every frame */
      Q.bands.forEach(function (bx, k) {
        var per = 720, u = ((t + k * 260) % per) / per; if (u > 0.62 || hash(k, Math.floor((t + k * 260) / per), 5) > 0.4 + 0.6 * s) return;
        var y0 = Q.top[bx] + 2, y1 = Q.bot[bx] - 2, head = lerp(y0, y1, u / 0.62), pts = [];
        for (var j = 0; j <= 7; j++) { var yy = head - j * 1.3 * G.k; if (yy < y0) break; pts.push([X + bx + R((hash(j, f, k + 20) - 0.5) * 4 * G.k), Y + yy]); }
        if (pts.length > 1) { if (G.k > 1.3) poly(g, pts, 5, BOLT.glow); poly(g, pts, 3, BOLT.mid); poly(g, pts, G.k > 1.3 ? 2 : 1, BOLT.core); }
      });
      /* every 0.9 s a short arc jumps off a top corner to the deck air */
      var jp = t % 900; if (jp < 100 && s > 0.5) { var side = Math.floor(t / 900) % 2, cxp = side ? X + Q.x1 - 1 : X + Q.x0 + 1, cyp = Y + Q.top[side ? Q.x1 - 1 : Q.x0 + 1] + 1;
        var P2 = [[cxp, cyp], [cxp + (side ? 3 : -3), cyp - 3 + (hash(f, 1, 3) - 0.5) * 3], [cxp + (side ? 6 : -6), cyp - 1], [cxp + (side ? 9 : -9), cyp - 5]]; poly(g, P2, 3, BOLT.glow); poly(g, P2, 1, BOLT.core); }
    },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, hit = -1; for (var i = 0; i < me.hits.length; i++) if (t >= me.hits[i]) hit = i;
      var s = (hit + 1) / me.hits.length, ta = t - me.ms + KT;
      stage(g, S, 'back'); stage(g, S, 'mid'); stage(g, S, 'front');
      var dark = 0.34 * eo(t / 700) * (1 - eio(seg(t, 2420, 2800)));
      fullTint(g, '#0E0C22', dark);
      /* the storm cell slides in over the chest, then leaves after the last strike */
      var ccx = lerp(G.cx - 160, G.cx, eo(t / 800)) + 190 * ei(seg(t, 2480, 2800)), ccy = G.top - 30 - 12 * G.k, cw = 60 + 22 * G.k;
      var lit = 0; me.hits.forEach(function (h) { var d = t - h; if (d > -180 && d < 0) lit = Math.max(lit, (d + 180) / 180 * 0.6); if (d >= 0 && d < 160) lit = Math.max(lit, 1 - d / 160); });
      /* rain under the cell */
      if (t > 250 && t < 2750) for (var k = 0; k < 18; k++) { var ry0 = ccy + 6, span = G.bot - ry0, yy = ry0 + ((t * 0.32 + hash(k, 2, 9) * 400) % span), xx = ccx - cw * 0.45 + hash(k, 3, 9) * cw * 0.9 - (yy - ry0) * 0.3; rect(g, xx, yy, 1, 2, '#7C84B4'); px(g, xx - 1, yy + 2, '#5A6090'); }
      streaks(g, G, t, R(26 * G.k), '#6A70A0', 2, 90, 0.35, 0.65 * (1 - seg(t, 2400, 2800)));
      var P = { dx: 0, dy: 0 };
      me.hits.forEach(function (h) { if (t >= h && t < h + 66) P.dy = 1; });
      if (t >= me.ms - 400) { var pa = me.pose(ta); P.dx += pa.dx; P.dy += pa.dy; }
      me.back(g, ta, G, P, s);
      /* charge: sparks pulled UP off the lid before each strike (the anticipation) */
      me.hits.forEach(function (h, j) { var d = t - h; if (d > -200 && d < 0) { var u = (d + 200) / 200; for (var q = 0; q < 4; q++) px(g, G.left + 4 + hash(q, j, 4) * (G.right - G.left - 8), G.top - 2 - u * (6 + hash(q, j, 5) * 10), u > 0.5 ? BOLT.core : BOLT.mid); } });
      drawChest(g, G, img, P);
      /* the hit frame: the chest flashes blue-white for one frame, half for the next (local, never full screen) */
      me.hits.forEach(function (h) { var d = t - h; if (d >= 0 && d < 67) flashChest(g, G, img, P, BOLT.rim, d < 34 ? 1 : 0.45); });
      if (s > 0) me.front(g, ta, G, P, s);
      /* the cell drawn in FRONT of the deck (a low storm cell over the chest) */
      var cl = cloud(g, ccx, ccy, cw, STORMC, lit, '#B8C4FF', t, 3);
      /* the strikes: 3 frames each, a new path every frame; they hit a band, the band's top bursts */
      me.hits.forEach(function (h, j) {
        var d = t - h; if (d < 0 || d >= 300) return; var Q = G.Q, bx = Q.bands[j % Q.bands.length], tx = G.x + bx, ty = G.y + Q.top[bx];
        if (d < 100) bolt(g, ccx + (hash(j, 1, 2) - 0.5) * 20, cl.bottom - 2, tx, ty, j * 31 + fr(d), R((d < 34 ? 3 : 2) * G.k));
        burst(g, tx, ty, Math.floor(d / 40), BOLT.core, BOLT.mid, 7, j + 9, R(4 * G.k));
      });
      return { dx: P.dx, dy: P.dy, s: s };
    }
  };

  /* ---------- 2. FESTIVE: a garland drops onto the lid and lights bulb by bulb; a snow puff forms; snow caps the lid ---------- */
  function garlandPts(G, P, sag) {
    var Q = G.Q, a = Q.x0 + 2, b = lidRight(G) - 2, X = G.x + P.dx, Y = G.y + P.dy, L = [X + a, Y + Q.top[a] + R(3 * G.k)], Rr = [X + b, Y + Q.top[b] + R(3 * G.k)], pts = [];
    var n = R(Rr[0] - L[0]); for (var i = 0; i <= n; i++) { var u = i / n; pts.push([L[0] + i, R(lerp(L[1], Rr[1], u) + sag * G.k * 4 * u * (1 - u))]); } return pts;
  }
  function lidRight(G) {   // the right end of the lid crown (skips piles or handles that stick out lower on the right)
    var Q = G.Q, lim = Q.yMin + (Q.yMax - Q.yMin) * 0.3, x = Q.x1; while (x > Q.x0 && (Q.top[x] < 0 || Q.top[x] > lim)) x--; return x;
  }
  function drawGarland(g, pts, litFn, k) {
    k = k || 1; var th = k > 1.3 ? 3 : 2, bs = k > 1.3 ? 3 : 2, sp = R(6 * k);
    pts.forEach(function (p, i) { rect(g, p[0], p[1], 1, th, GARL.m); px(g, p[0], p[1], (i % 3 === 0) ? GARL.l : GARL.m); if ((i % 4) === 1) px(g, p[0], p[1] - 1, GARL.l); px(g, p[0], p[1] + th, GARL.d); });
    var nb = 0; for (var i = 3; i < pts.length - 2; i += sp) { var p = pts[i], c = BULB[nb % 4], L = litFn(nb), y = p[1] + th;
      rect(g, p[0], y, bs, 1, GARL.d);
      rect(g, p[0], y + 1, bs, bs, L > 0.5 ? c[0] : c[1]); if (L > 0.5) px(g, p[0], y + 1, '#FFF6E0');
      if (L > 0.5) { var glw = L > 1.2 ? 1 : 0.5; pool(g, p[0] + bs / 2, y + 1 + bs / 2, (L > 1.2 ? 4 : 3) * k, c[0], 0.35 * glw); }
      if (L > 1.2) { px(g, p[0] - 1, y + 2, c[0]); px(g, p[0] + bs, y + 2, c[0]); px(g, p[0] + (bs >> 1), y + bs + 2, c[0]); }
      nb++; }
    return nb;
  }
  function snowCap(g, G, P, k) {
    if (k <= 0) return; var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, xr = lidRight(G);
    for (var x = Q.x0 + 1; x < xr; x++) { if (Q.top[x] < 0) continue; var edge = Math.min(x - Q.x0, xr - x), base = edge < 2 ? 1 : R(G.k * 2) + (hash(x >> 2, 1, 7) > 0.5 ? 1 : 0), hgt = R(k * base);
      if (hgt <= 0) continue; var ty = Y + Q.top[x];
      for (var j = 1; j <= hgt; j++) px(g, X + x, ty - j, j === 1 ? SNOW.d : j >= hgt - (G.k > 1.3 ? 1 : 0) ? SNOW.l : SNOW.m);
      px(g, X + x, ty - hgt - 1, SNOW.o); }
    /* snow spilling over the lid's two ends */
    if (k > 0.8) [Q.x0, xr].forEach(function (x, i) { var ty = Y + Q.top[x], sx = X + x + (i ? 1 : -1); px(g, sx, ty, SNOW.m); px(g, sx, ty + 1, SNOW.d); if (G.k > 1.3) px(g, sx, ty + 2, SNOW.d); });
  }
  function flakes(g, G, P, t, k, cy) {
    var n = R(22 * k * Math.min(1.4, G.k)), x0 = G.left - 10, x1 = G.right + 10, span = G.bot - cy;
    for (var i = 0; i < n; i++) { var y = cy + ((t * 0.024 + hash(i, 4, 1) * span) % span), x = x0 + hash(i, 5, 1) * (x1 - x0) + Math.sin(t / 400 + i) * 2; var big = i % 4 === 0;
      if (big) { px(g, x, y, SNOW.l); px(g, x - 1, y, SNOW.d); px(g, x + 1, y, SNOW.d); px(g, x, y - 1, SNOW.d); px(g, x, y + 1, SNOW.d); } else if (G.k > 1.3 && i % 2) rect(g, x, y, 2, 2, SNOW.m); else px(g, x, y, i % 2 ? SNOW.l : SNOW.m); }
  }
  EV.festive = {
    id: 'festive', name: 'FESTIVE', ms: 2600, hits: [2100], steps: [2], col: '#FF7A5A',
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { pool(g, G.cx + P.dx, G.bot - 2, G.w * 0.6, '#FFB07A', 0.13 * s, 0.35); },
    front: function (g, t, G, P, s, o) {
      o = o || {}; var ph = Math.floor(t / 150);
      snowCap(g, G, P, o.cap === undefined ? 1 : o.cap);
      drawGarland(g, garlandPts(G, P, o.sag === undefined ? 5 : o.sag), o.lit || function (i) { var on = (i + ph) % 3 === 0; return on ? (hash(i, ph, 3) > 0.8 ? 1.5 : 1) : 0.2; }, G.k);
      var cy = G.top - 14 - 8 * G.k + Math.sin(t / 500) * 1.2; if ((o.cloud === undefined ? 1 : o.cloud) > 0) cloud(g, G.cx + P.dx, cy, 22 * G.k * (o.cloud === undefined ? 1 : o.cloud), ['#6A6888', '#8A88A8', '#AEACC8', '#CFCDE2'], 0, null, t, 8);
      flakes(g, G, P, t, o.snow === undefined ? s : o.snow, cy + 2);
    },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT; stage(g, S, 'back'); stage(g, S, 'mid'); stage(g, S, 'front');
      var P = { dx: 0, dy: 0 }; if ((t >= 420 && t < 486) || (t >= 470 && t < 536)) P.dy = 1;
      var post = seg(t, 2100, 2600);
      me.back(g, ta, G, P, Math.max(eo(seg(t, 650, 1500)) * 0.6, post));
      drawChest(g, G, img, P);
      /* the garland: both ends fall from the rigging (gravity), the middle swings and settles (follow-through) */
      var pts = garlandPts(G, P, 0), fall = 46 * G.k;
      var yOffL = -fall * (1 - ei(t / 420)), yOffR = -fall * (1 - ei(t / 470));
      var sag = t < 420 ? 12 : 5 + 8 * Math.exp(-(t - 420) / 260) * Math.cos((t - 420) / 85);
      var n = pts.length - 1; pts = pts.map(function (p, i) { var u = i / n; return [p[0], R(p[1] + lerp(yOffL, yOffR, u) + sag * G.k * 4 * u * (1 - u))]; });
      snowCap(g, G, P, eo(seg(t, 1650, 2250)));
      var ph = Math.floor(ta / 150);
      drawGarland(g, pts, function (i) { var on = 650 + i * 80; if (t < on) return 0.2; if (t < on + 66) return 1.5; if (t >= 2100 && t < 2166) return 1.5; if (t >= 2166 && post > 0.15) return (i + ph) % 3 === 0 ? 1 : 0.2 + 0.8 * (1 - post); return 1; }, G.k);
      /* the snow puff forms above the chest, then snow falls only around it */
      var ck = eob(seg(t, 1250, 1600)), cy = G.top - 14 - 8 * G.k + Math.sin(ta / 500) * 1.2;
      if (ck > 0.02) cloud(g, G.cx, cy, 22 * G.k * ck, ['#6A6888', '#8A88A8', '#AEACC8', '#CFCDE2'], 0, null, ta, 8);
      if (t > 1450) flakes(g, G, P, ta, eo(seg(t, 1450, 2100)), cy + 2);
      /* the all-lights flash at 2.1 s: four warm sparkles */
      if (t >= 2100 && t < 2300) { var f = Math.floor((t - 2100) / 50); [[-1, -0.6], [1, -0.4], [-0.5, 0.4], [0.6, 0.5]].forEach(function (q, k) { plus(g, G.cx + q[0] * G.w * 0.45, G.top + 6 + q[1] * 10, [1, 3, 2, 1][f] || 0, BULB[k][0], '#FFF6E0'); }); }
      return { dx: P.dx, dy: P.dy, s: post };
    }
  };

  /* ---------- 3. MOONLIT: clouds part, the full moon's beam searches the deck and finds the chest; aura = a silver sheen sweeping the metal, moths ---------- */
  function moonPos(G) { return [G.cx - 66, G.S.top + 26]; }
  var MOONR = 11;
  function sheen(g, G, P, t, a) {   // a diagonal band of silver over the METAL pixels (light layer; the outline never changes)
    var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, per = 1500, u = (t % per) / 450; if (u > 1 || a <= 0) return;
    var span = (Q.x1 - Q.x0) + (Q.yMax - Q.yMin) * 0.6, p = lerp(-4, span + 4, u);
    var hw = 1.5 * G.k; Q.metal.forEach(function (m) { var d = (m[0] - Q.x0) + (Q.yMax - m[1]) * 0.6 - p; if (d > -hw && d < hw) px(g, X + m[0], Y + m[1], Math.abs(d) < hw * 0.5 ? '#F4F6FF' : '#C8D0E8'); });
  }
  function moth(g, x, y, f, a, k) {   // a moth of light: a bright body, two wings beating (up / level), a small light pool
    k = k || 1; pool(g, x, y, 4 * k, '#E8E4FF', 0.24 * a); var up = f % 2 === 0, big = k > 1.3;
    if (big) { rect(g, x, y - 1, 1, 3, '#FFFBEA'); if (up) { rect(g, x - 2, y - 2, 2, 1, '#D8D4FF'); rect(g, x + 1, y - 2, 2, 1, '#D8D4FF'); rect(g, x - 3, y - 3, 1, 1, '#B8B4E8'); rect(g, x + 3, y - 3, 1, 1, '#B8B4E8'); }
      else { rect(g, x - 3, y, 3, 1, '#D8D4FF'); rect(g, x + 1, y, 3, 1, '#D8D4FF'); px(g, x - 2, y + 1, '#B8B4E8'); px(g, x + 2, y + 1, '#B8B4E8'); } return; }
    px(g, x, y, '#FFFBEA'); px(g, x - 1, y - (up ? 1 : 0), '#D8D4FF'); px(g, x + 1, y - (up ? 1 : 0), '#D8D4FF'); if (up) { px(g, x - 2, y - 2, '#B8B4E8'); px(g, x + 2, y - 2, '#B8B4E8'); } else { px(g, x - 2, y, '#B8B4E8'); px(g, x + 2, y, '#B8B4E8'); } }
  function mothPos(G, P, t, i) { var ang = t / (1300 + i * 380) * TAU + i * 2.1, rx = G.w * 0.5 + 6 + i * 3, ry = (G.bot - G.top) * 0.55 + 4; return [G.cx + P.dx + Math.cos(ang) * rx, G.top + (G.bot - G.top) * 0.35 + P.dy + Math.sin(ang * 1.3) * ry * 0.6 - 4]; }
  EV.moonlit = {
    id: 'moonlit', name: 'MOONLIT', ms: 2800, hits: [1700], steps: [2], col: '#DCDCFF',
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { pool(g, G.cx + P.dx, G.bot - 1, G.w * 0.62, '#DCDCFF', 0.2 * s * (0.9 + 0.1 * Math.sin(t / 700)), 0.22); },
    front: function (g, t, G, P, s) { sheen(g, G, P, t, s); },
    over: function (g, t, G, P, s) { for (var i = 0; i < 3; i++) { var q = mothPos(G, P, t, i); moth(g, q[0], q[1], Math.floor(t / 70) + i, s, G.k); } },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT, M = moonPos(G), P = { dx: 0, dy: 0 };
      stage(g, S, 'back');
      var night = 0.3 * eo(t / 300) * (1 - eio(seg(t, 2300, 2800)));
      /* the moon behind two cloud banks that part */
      var part = eio(seg(t, 100, 800)), reveal = part;
      pool(g, M[0], M[1], 26, MOON.beam, 0.3 * reveal, 1);
      disc(g, M[0], M[1], MOONR + 1, MOON.o); disc(g, M[0], M[1], MOONR, MOON.m); disc(g, M[0] - 1, M[1] - 1, MOONR - 2, MOON.l); disc(g, M[0] + 4, M[1] + 3, 2, MOON.m); disc(g, M[0] - 4, M[1] + 4, 1.5, MOON.m); disc(g, M[0] + 2, M[1] - 4, 1, MOON.m); px(g, M[0] + 5, M[1] + 4, MOON.d);
      cloud(g, M[0] - 8 - 44 * part + Math.sin(t / 300) * 0.6, M[1] + 4, 40, NIGHTC.slice(0, 4), reveal * 0.5, '#9A96C0', t, 21);
      cloud(g, M[0] + 9 + 44 * part, M[1] + 1, 36, NIGHTC.slice(0, 4), reveal * 0.5, '#9A96C0', t, 22);
      stage(g, S, 'mid'); stage(g, S, 'front');
      fullTint(g, '#0E0C30', night);
      /* the clouds' shadows slide off the deck and the chest as the clouds part (the cause seen where the chest is) */
      var cs = 1 - eo(seg(t, 0, 1250)); if (cs > 0.02) { var sxL = G.cx - 30 * G.k - 60 * part * G.k, sxR = G.cx + 30 * G.k + 60 * part * G.k; pool(g, sxL, G.bot - 6, 46 * G.k, '#0A081E', 0.5 * cs, 0.45); pool(g, sxR, G.bot - 6, 42 * G.k, '#0A081E', 0.5 * cs, 0.45); }
      /* the beam: appears, its foot sweeps across the deck and lands on the chest with an overshoot */
      var ba = eo(seg(t, 600, 800)) * (1 - 0.85 * eio(seg(t, 2200, 2800))), fu = seg(t, 700, 1700), fx = t < 1700 ? lerp(G.cx - 50 - 30 * G.k, G.cx, eio(fu)) : G.cx + 6 * Math.exp(-(t - 1700) / 110) * Math.sin((t - 1700) / 38);
      if (ba > 0.01) { var fy = G.bot, W = G.w + 12, top = M[1] + 10;
        for (var y = R(top); y <= fy; y++) { var u = (y - top) / (fy - top), cx = lerp(M[0], fx, u), hw = lerp(5, W / 2, u);
          g.fillStyle = rgba(MOON.beam, 0.1 * ba); g.fillRect(R(cx - hw), y, R(2 * hw), 1); g.fillStyle = rgba(MOON.beam, 0.1 * ba); g.fillRect(R(cx - hw * 0.62), y, R(1.24 * hw), 1); g.fillStyle = rgba(MOON.beam, 0.12 * ba); g.fillRect(R(cx - hw * 0.3), y, R(0.6 * hw), 1); }
        pool(g, fx, fy - 1, W * 0.6, MOON.beam, 0.3 * ba, 0.3); }
      var s = eo(seg(t, 1700, 2300));
      me.back(g, ta, G, P, s);
      drawChest(g, G, img, P);
      if (t >= 1700) sheen(g, G, P, t - 1700, 1);
      /* the glint on the lid as the beam lands */
      if (t >= 1700 && t < 1900) { var gf = Math.floor((t - 1700) / 50); plus(g, G.cx - 4, G.top + 3, [1, 4, 6, 3][gf] || 0, '#DDE6FF', '#FFFFFF'); }
      /* moths drift out of the beam into their orbit */
      for (var i = 0; i < 3; i++) { var st = 1800 + i * 160; if (t < st) continue; var u2 = eo(seg(t, st, st + 600)), q = mothPos(G, P, ta, i), bx = lerp(M[0], fx, 0.55 + i * 0.12), by = lerp(M[1], G.bot, 0.55 + i * 0.12); moth(g, lerp(bx, q[0], u2), lerp(by, q[1], u2), Math.floor(t / 70) + i, u2, G.k); }
      return { dx: 0, dy: 0, s: s };
    }
  };

  /* ---------- 4. SUNKEN: the deck gives, the chest drops into the sea, a spout throws it back up, it lands dripping and barnacled ---------- */
  function barnacles(g, G, P, k) {
    var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, xr = lidRight(G), ins = R(2 + G.k), spots = [[Q.x0 + ins, Q.top[Q.x0 + ins] + ins + 1, 1], [xr - ins, Q.top[xr - ins] + ins + 1, -1], [Q.x0 + ins, Q.bot[Q.x0 + ins] - ins - 1, 1], [xr - ins, Q.bot[xr - ins] - ins - 1, -1], [R(Q.cx) + 6, Q.bot[R(Q.cx) + 6] - ins - 1, 1]];
    spots.forEach(function (s, i) { if (k <= i) return; var big = k - i < 1.15 && k - i > 1 ? 1 : 0, x = X + s[0], y = Y + s[1];
      /* a cluster: two cones and a small one, shaded from the top left, a dark mouth */
      var K = G.k > 1.3 ? G.k : 0.7; [[0, 0, 2 + big], [s[2] * 3, 1, 1 + big], [s[2] * 1, -2, 1]].forEach(function (c) { var cx = x + R(c[0] * K), cy = y + R(c[1] * K), r = c[2] * K; disc(g, cx, cy, r + 0.7, BARN.o); disc(g, cx, cy, r, BARN.m); disc(g, cx - r * 0.35, cy - r * 0.35, r * 0.45, BARN.l); disc(g, cx, cy, Math.max(0.4, r * 0.3), BARN.o); }); });
  }
  function puddle(g, G, P, k, t) { if (k <= 0) return; var rx = (G.w * 0.5 + 5) * k; disc(g, G.cx + P.dx * 0.5, G.bot + 1, rx, SEA.d, 0.12); var sh = Math.floor(t / 300) % 6; rect(g, G.cx - rx * 0.6 + sh * 3, G.bot + 1, 3, 1, SEA.l); rect(g, G.cx + rx * 0.3 - sh, G.bot + 2, 2, 1, SEA.m); }
  function drips(g, G, P, t, k) {
    var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, lip = R(Q.yMin + (Q.yMax - Q.yMin) * 0.35);
    [[Q.x0 - 1, 0], [Q.x1 + 1, 333], [R(Q.cx) - 5, 610]].forEach(function (d, i) {
      if (i === 2 && k < 1) return; var per = 1000, u = ((t + d[1]) % per), sx = X + d[0], sy = i === 2 ? Y + Q.yMax + 1 : Y + lip, floor = G.bot + 1;
      if (u < 450) { px(g, sx, sy, SEA.l); if (u > 250) px(g, sx, sy + 1, SEA.m); }
      else if (u < 450 + 220) { var fy = sy + 1 + ((u - 450) / 220) * ((u - 450) / 220) * (floor - sy - 1); rect(g, sx, fy, 1, 2, SEA.l); }
      else if (u < 450 + 300) { px(g, sx - 1, floor - 1, SEA.l); px(g, sx + 1, floor - 1, SEA.l); px(g, sx, floor - 2, SEA.foam); }
    });
  }
  function bubbles(g, G, P, t, n) {
    for (var i = 0; i < n; i++) { var per = 1400 + i * 260, u = ((t + i * 470) % per) / per, x = G.cx + P.dx + (hash(i, 3, 3) - 0.5) * G.w * 0.7 + Math.sin(u * 9 + i) * 1.5, y = G.top + P.dy - 1 - u * 22;
      if (u > 0.92) { px(g, x - 1, y, SEA.l); px(g, x + 1, y, SEA.l); continue; }
      if (i % 2) { px(g, x, y - 1, SEA.l); px(g, x - 1, y, SEA.l); px(g, x + 1, y, SEA.l); px(g, x, y + 1, SEA.m); px(g, x - 1, y - 1, SEA.foam); } else px(g, x, y, SEA.l); }
  }
  function gleam(g, G, P, t) { var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, u = (t % 1300) / 1300, n = Q.inTop.length; if (!n) return; var i0 = Math.floor(u * (n + 6)) - 3; for (var j = 0; j < 3; j++) { var p = Q.inTop[i0 + j]; if (p) px(g, X + p[0], Y + p[1], j === 1 ? '#F4F0FF' : '#CBC2EC'); } }
  EV.sunken = {
    id: 'sunken', name: 'SUNKEN', ms: 3000, hits: [1850], steps: [3], col: '#A898D8',
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { puddle(g, G, P, s, t); },
    front: function (g, t, G, P, s) { barnacles(g, G, P, 5 * s); gleam(g, G, P, t); drips(g, G, P, t, s); bubbles(g, G, P, t, R(3 * s)); },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT, h = G.bot - G.top; stage(g, S, 'back'); stage(g, S, 'mid'); stage(g, S, 'front');
      var P = { dx: 0, dy: 0 }, sink = h + 6;
      if (t < 300) P.dx = t > 50 ? (fr(t) % 4 < 2 ? 1 : -1) : 0;
      else if (t < 650) { P.dy = ei(seg(t, 300, 650)) * sink; P.clipY = G.bot + 1; }
      else if (t < 1500) { P.dy = sink; P.clipY = G.bot + 1; }
      else if (t < 1850) { P.dy = lerp(sink, -16, eo(seg(t, 1500, 1850))); P.clipY = G.bot + 1; }
      else if (t < 2050) P.dy = -16 + R(Math.sin((t - 1850) / 60));
      else if (t < 2300) P.dy = lerp(-16, 0, ei(seg(t, 2050, 2300)));
      else if (t < 2366) P.dy = 1;
      P.dy = R(P.dy);
      /* cracks run out from the footprint (anticipation) */
      var ck = eo(seg(t, 40, 300)) * (1 - seg(t, 2280, 2300));
      if (ck > 0 && t < 2300) [[-1, 0.4], [-0.6, 1], [0.2, 1], [0.8, 0.8], [1, 0.3]].forEach(function (c, i) { var x0 = G.cx + c[0] * G.w * 0.45, y0 = G.bot + 1; line(g, x0, y0, x0 + c[0] * 10 * ck, y0 + c[1] * 4 * ck, 1, '#2A170C'); });
      /* the hole in the deck: opens as it drops, closes as it lands */
      var hw = (G.w * 0.5 + 4) * eo(seg(t, 300, 420)) * (1 - ei(seg(t, 2180, 2300)));
      if (hw > 1) { disc(g, G.cx, G.bot + 1, hw + 1, '#2A170C', 0.12); disc(g, G.cx, G.bot + 1, hw, SEA.k, 0.1); var rp = Math.floor(t / 120) % 4; rect(g, G.cx - hw * 0.5 + rp * 2, G.bot + 1, 4, 1, SEA.d); rect(g, G.cx + hw * 0.2 - rp, G.bot + 2, 3, 1, SEA.d);
        for (var j = 0; j < 7; j++) px(g, G.cx - hw + j * hw / 3, G.bot - 1 + (j % 2), '#8E5E38'); }
      /* splinters fly when the deck gives */
      if (t >= 300 && t < 900) for (var k = 0; k < 6; k++) { var d = (t - 300) / 1000, vx = (hash(k, 1, 4) - 0.5) * 70, vy = -40 - hash(k, 2, 4) * 50; rect(g, G.cx + (hash(k, 3, 4) - 0.5) * G.w * 0.8 + vx * d, G.bot + vy * d + 200 * d * d, 3, 1, k % 2 ? '#A06A3C' : '#6A4024'); }
      /* under water: bubbles rise in the hole, the surface domes before the spout (anticipation) */
      if (t >= 650 && t < 1550) { var nb = R(2 + 6 * seg(t, 650, 1450)); for (var b = 0; b < nb; b++) { var u = ((t + b * 137) % 400) / 400; px(g, G.cx + (hash(b, 7, 2) - 0.5) * hw * 1.4, G.bot + 2 - u * 4, u > 0.7 ? SEA.foam : SEA.l); } }
      if (t >= 1250 && t < 1520) { var dome = eo(seg(t, 1250, 1500)) * 4; disc(g, G.cx, G.bot + 1 - dome * 0.5, hw * 0.7, SEA.m, dome / (hw * 0.7 + 1)); }
      drops(g, G.cx, G.bot, t - 640, R(12 * G.k), 3, [SEA.l, SEA.foam], 90 * G.k, 90 * G.k, 650);
      /* the spout: a lilac water column that lifts the chest, flowing upward, foam where it meets the chest */
      var colTop = G.bot + P.dy;
      if (t >= 1500 && t < 2250) { var cw = G.w * 0.7 * (1 - ei(seg(t, 2050, 2250)) * 0.6), ch2 = G.bot + 2 - colTop;
        /* the spout: wider at its foot, wobbling sides, bands of light flowing UP, a foam collar round the chest's base */
        for (var yy = 0; yy < ch2; yy++) { var u = yy / Math.max(1, ch2), hwid = cw / 2 * (0.8 + 0.5 * u) + Math.sin(yy / 3 + t / 60) * 1.2, Yr = colTop + yy;
          rect(g, G.cx - hwid, Yr, 2 * hwid, 1, SEA.m); rect(g, G.cx - hwid, Yr, 2, 1, SEA.d); rect(g, G.cx + hwid - 2, Yr, 2, 1, SEA.d);
          var fl = (yy + Math.floor(t / 33) * 3) % 9; if (fl < 2) { rect(g, G.cx - hwid * 0.6, Yr, 3, 1, SEA.l); rect(g, G.cx + hwid * 0.25, Yr, 2, 1, SEA.l); } }
        for (var fz = 0; fz < 13; fz++) { var fx = G.cx - cw / 2 - 4 + fz * (cw + 8) / 12, fh = 1 + (fz + fr(t)) % 3; disc(g, fx, colTop - fh * 0.5, 1.2 * G.k, fz % 2 ? SEA.foam : SEA.l); }
        if (t > 1700) for (var sd = 0; sd < 2; sd++) { var sx2 = sd ? G.right + 2 : G.left - 2; for (var q = 0; q < 4; q++) { var qy = colTop - 8 + ((t / 4 + q * 7) % 22); px(g, sx2 + (sd ? 1 : -1) * (q % 2), qy, SEA.l); } } }
      me.back(g, ta, G, P, eo(seg(t, 2300, 2800)));
      drawChest(g, G, img, P);
      /* apex: the water bursts out; barnacles pop on one by one; drips begin */
      drops(g, G.cx, G.top + P.dy + 4, t - 1850, R(16 * G.k), 9, [SEA.l, SEA.foam], 160 * G.k, 80 * G.k, 750);
      drops(g, G.cx, G.bot, t - 2300, R(10 * G.k), 13, [SEA.l, SEA.foam], 120 * G.k, 45, 450);
      if (t >= 1850) barnacles(g, G, P, (t - 1850) / 70);
      if (t >= 1900) { gleam(g, G, P, ta); drips(g, G, P, ta, seg(t, 2300, 2400)); bubbles(g, G, P, ta, R(3 * seg(t, 2300, 2900))); }
      return { dx: P.dx, dy: P.dy, s: eo(seg(t, 1850, 2400)) };
    }
  };

  /* ---------- 5. STORM-TOSSED: a wave swells behind the rail, breaks over it and crashes onto the chest; aura = rocking on a swell, spray ---------- */
  var ROCK = 1600;
  function rockPose(t, amp) { var u = (t % ROCK + ROCK) % ROCK / ROCK, s = Math.sin(u * TAU); return { dx: R(amp * s), dy: Math.abs(s) > 0.92 ? -1 : 0 }; }
  function spray(g, G, P, t) {   // at each extreme of the rock, droplets flick off the leading top corner
    var Q = G.Q, u = ((t % ROCK) + ROCK) % ROCK, half = ROCK / 2;
    [[ROCK * 0.25, 1], [ROCK * 0.75, -1]].forEach(function (e, k) { var d = u - e[0]; if (d < 0) d += ROCK; if (d > 420) return; var x = e[1] > 0 ? G.right + P.dx : G.left + P.dx, y = G.y + P.dy + Q.top[e[1] > 0 ? Q.x1 - 1 : Q.x0 + 1];
      for (var i = 0; i < 5; i++) { var tt = d / 1000, X = x + e[1] * (20 + i * 12) * tt * 3 * G.k, Y = y - (30 + i * 10) * tt * G.k + 180 * tt * tt; var sz = d < 160 ? R(1 + G.k) : 1; rect(g, X, Y, sz, sz, i % 2 ? SEA.foam : SEA.l); } });
  }
  function film(g, G, P, k, t) { if (k <= 0) return; var rx = G.w * 0.5 + 6 * k * G.k, lag = Math.round(P.dx * 0.6); rect(g, G.cx - rx + lag, G.bot - 1, 2 * rx, 3, SEA.d); rect(g, G.cx - rx + lag + 1, G.bot - 1, 2 * rx - 2, 1, SEA.m); rect(g, G.cx - rx + lag + 2, G.bot + 2, 2 * rx - 4, 1, SEA.k); var sh = Math.floor(t / 200) % 5; px(g, G.cx - rx + lag + 3 + sh * 4, G.bot - 1, SEA.l); px(g, G.cx + rx + lag - 2, G.bot - 1, SEA.foam); px(g, G.cx - rx + lag, G.bot - 1, SEA.foam); }
  EV.storm = {
    id: 'storm', name: 'STORM-TOSSED', ms: 2400, hits: [1000], steps: [2], col: '#A898D8',
    pose: function (t) { return rockPose(t, 2); },   // 2 art px either way (the swell)
    back: function (g, t, G, P, s) { film(g, G, P, s, t); },
    front: function (g, t, G, P, s) { spray(g, G, P, t); },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT; stage(g, S, 'back'); stage(g, S, 'mid');
      /* the swell rises behind the rail and travels toward the chest: a gentle back, a steep face; its crest curls into a lip */
      var wx = G.cx - 30 * G.k, rise = t < 650 ? eio(t / 650) : t < 760 ? 1 : 1 - eo(seg(t, 760, 1300)), Hh = (24 + 18 * G.k) * rise, WW = R(30 + 16 * G.k), c = lerp(-0.3, 0.25, eo(t / 760)) * WW;
      if (Hh > 0.5) { for (var x = -WW; x <= WW + 4; x++) { var hh = x < c ? Hh * (1 - Math.pow((c - x) / (c + WW), 2)) : Hh * Math.max(0, 1 - Math.pow((x - c) / (WW * 0.32), 1.6)); if (hh < 0.5) continue;
          var yT = S.rail - hh; rect(g, wx + x, yT, 1, S.rail + 6 - yT, SEA.d); rect(g, wx + x, yT, 1, 3, SEA.m); if (x < c) for (var by = yT + 6 + ((x + 60) % 3); by < S.rail; by += 6) px(g, wx + x, by, SEA.m);
          if (hh > Hh * 0.82 && Hh > 12) px(g, wx + x, yT, (x + fr(t)) % 3 ? SEA.foam : SEA.l); else if (x > c && hh > 3) px(g, wx + x, yT + 1, SEA.l); }
        /* the lip: a thick arc thrown forward from the crest, foam on its leading edge */
        var lip = t < 420 ? 0 : t < 760 ? eo(seg(t, 420, 760)) : 1, Rl = Hh * 0.42;
        if (lip > 0 && t < 820) for (var j = 0; j <= 10; j++) { var an = -Math.PI / 2 + lip * (Math.PI * 0.62) * j / 10, lx = wx + c + Math.cos(an) * Rl, ly = S.rail - Hh + Rl + Math.sin(an) * Rl, rr = lerp(3.2, 1.6, j / 10) * G.k; disc(g, lx, ly, rr + 0.8, SEA.d); disc(g, lx, ly, rr, SEA.m); if (j > 6) px(g, lx + 1, ly - rr, SEA.foam); } }
      stage(g, S, 'front');
      streaks(g, G, t, R(24 * G.k), SEA.l, 0.6, 140, 0.3, 0.7 * (1 - seg(t, 1400, 2400)));
      var P = { dx: 0, dy: 0 };
      if (t >= 300 && t < 1000) P.dx = (Math.floor(t / Math.max(40, 120 - (t - 450) / 6)) % 2) ? 1 : 0;
      else if (t >= 1000 && t < 1066) { P.dx = 3; P.dy = 1; }
      else if (t >= 1066) { var a = lerp(3, 2, seg(t, 1066, me.ms)), rp = rockPose(ta, a); P.dx = rp.dx; P.dy = rp.dy; }
      /* the flood sheet spreads out on impact, then shrinks to the film */
      var fk = t < 1000 ? 0 : t < 1300 ? 1 + 3 * eo(seg(t, 1000, 1300)) : 4 - 3 * eo(seg(t, 1300, 2100));
      film(g, G, P, fk, t);
      drawChest(g, G, img, P);
      /* the water mass arcs over the rail onto the chest (a smear trail of 4 blobs) */
      if (t >= 740 && t < 1010) { var u = seg(t, 740, 1000), x0 = wx + 30 * G.k * 0.4 + 10, y0 = S.rail - 30 * G.k, x1 = G.cx, y1 = G.top + 2;
        /* the thrown water: a smear trail (back to front, no outlines), then the head with foam on its leading edge */
        var path = function (uu) { uu = clamp(uu, 0, 1); return [lerp(x0, x1, uu), lerp(y0, y1, uu * uu) - 16 * Math.sin(uu * Math.PI) * (1 - uu)]; }, N2 = 16;
        for (var pass = 0; pass < 3; pass++) for (var k = N2; k >= 0; k--) { var q = path(u - k * 0.022), r = lerp(5.5, 1.5, k / N2) * G.k; if (pass === 0) disc(g, q[0], q[1], r + 1, SEA.d); else if (pass === 1) disc(g, q[0], q[1], r, SEA.m); else if (k % 3 === 0) disc(g, q[0] - r * 0.25, q[1] - r * 0.45, Math.max(0.5, r * 0.35), SEA.l); }
        var hq = path(u); for (var fq = 0; fq < 7; fq++) px(g, hq[0] + 4 * G.k + (fq % 3) - 1, hq[1] - 4 * G.k + fq * 1.4 * G.k, fq % 2 ? SEA.foam : SEA.l);
        for (var dq = 0; dq < 5; dq++) px(g, lerp(x0, x1, u * 0.7) + dq * 3, lerp(y0, y1, u * 0.5) + 6 + dq * 2 + u * 10, SEA.l); }
      /* impact: the crown of spray */
      drops(g, G.cx, G.top + 2, t - 1000, R(16 * G.k), 5, [SEA.l, SEA.foam], 160 * G.k, 90 * G.k, 750);
      drops(g, G.left + 3, G.top + 6, t - 1030, 6, 15, [SEA.m, SEA.foam], 60 * G.k, 50, 600); drops(g, G.right - 3, G.top + 6, t - 1030, 6, 16, [SEA.m, SEA.foam], 60 * G.k, 50, 600);
      if (t >= 1000 && t < 1100) { var f = Math.floor((t - 1000) / 33); burst(g, G.cx, G.top, f, SEA.foam, SEA.l, 0, 1, R(6 * G.k)); }
      if (t >= 1100) spray(g, G, P, ta);
      return { dx: P.dx, dy: P.dy, s: seg(t, 1000, 1300) };
    }
  };

  /* ---------- 6. GOLDEN HOUR: the sun dips to the horizon behind it; aura = a long warm rim, a long shadow, floating gold dust ---------- */
  function rim(g, G, P, a, t) {
    if (a <= 0) return; var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, n = R(Q.inTop.length * clamp(a, 0, 1));
    var th = G.k > 1.3 ? 2 : 1, sw = Math.floor(t / 90) % (n + 20);
    for (var i = 0; i < n; i++) { var p = Q.inTop[i], hot = Math.abs(i - sw) < 3; for (var r = 0; r < th; r++) if (Q.A[(p[1] + r) * Q.w + p[0]]) px(g, X + p[0], Y + p[1] + r, hot || r === 0 && i % 6 === 0 ? SUN.rimH : SUN.rim); }
    var m = R(Q.inLeft.length * clamp(a, 0, 1) * 0.7); for (var j = 0; j < m; j++) { var q = Q.inLeft[j]; px(g, X + q[0], Y + q[1], SUN.rim); }
  }
  function longShadow(g, G, P, k, skew) { if (k <= 0) return; skew = skew === undefined ? 0.9 : skew; var L = R(14 * k * G.k); g.fillStyle = 'rgba(40,14,30,0.4)'; for (var j = 0; j < L; j++) g.fillRect(R(G.left + 2 + j * skew + P.dx), G.bot + 1 + j, R(G.w * 0.85 - j * 0.6), 1); }
  function dust(g, G, P, t, k) {
    var n = R(22 * k); for (var i = 0; i < n; i++) { var per = 2600 + i * 230, u = ((t + i * 610) % per) / per, x = G.cx + (hash(i, 6, 1) - 0.5) * (G.w + 26) + Math.sin(u * 6 + i) * 3, y = G.bot - u * (G.bot - G.top + 28);
      var tw = ((t + i * 333) % 1300) < 130, big = i % 2; if (tw) plus(g, x, y, big ? 2 : 1, SUN.dust, SUN.dustH); else if (big) rect(g, x, y, 2, 2, SUN.dust); else px(g, x, y, i % 3 ? SUN.dust : SUN.dustH); }
  }
  function sunXY(G) { return [G.cx - 40, G.S.horizon]; }
  EV.golden = {
    id: 'golden', name: 'GOLDEN HOUR', ms: 2600, hits: [1700], steps: [2], col: '#FFA050',
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { pool(g, G.cx + P.dx - 4, G.top + (G.bot - G.top) * 0.25, G.w * 0.55, SUN.pool, 0.18 * s * (0.92 + 0.08 * Math.sin(t / 600)), 0.6); longShadow(g, G, P, s); },
    front: function (g, t, G, P, s) { rim(g, G, P, s, t); dust(g, G, P, t, s); },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT, sp = sunXY(G), sx = sp[0], hz = S.horizon, P = { dx: 0, dy: 0 };
      stage(g, S, 'back');
      var sy = t < 1700 ? lerp(S.top - 14, hz - 2, eio(t / 1700)) : hz - 2 + 8 * eo(seg(t, 1700, 2600)), squash = t >= 1700 && t < 1850 ? 1 : 0, glow = eo(t / 1700);
      pool(g, sx, sy, 30 + 10 * glow, SUN.pool, 0.18 + 0.2 * glow, 0.8);
      /* the sun disc, clipped at the horizon (it sinks INTO the sea) */
      g.save(); g.beginPath(); g.rect(0, 0, g.canvas.width, hz); g.clip();
      disc(g, sx, sy, 10 + squash, SUN.e, (10 - squash) / (10 + squash)); disc(g, sx, sy, 9 + squash, SUN.b, (9 - squash) / (9 + squash)); disc(g, sx - 1, sy - 1, 6, SUN.c); disc(g, sx - 2, sy - 2, 3, SUN.h);
      g.restore();
      /* the glitter path on the sea, flaring when the sun touches */
      var gl = seg(t, 1100, 1700), flare = t >= 1700 && t < 1900 ? 2 - (t - 1700) / 200 : 1;
      if (gl > 0) for (var y = hz + 1; y < S.rail; y += 2) { var u = (y - hz) / (S.rail - hz), w = R((2 + 6 * (1 - u)) * gl * flare), jx = (hash(y, Math.floor(t / 140), 2) - 0.5) * 6 * u; rect(g, sx - w / 2 + jx, y, w, 1, (y >> 1) % 3 ? SUN.c : SUN.h); }
      stage(g, S, 'mid'); stage(g, S, 'front');
      fullTint(g, '#FF7A3C', 0.12 * glow * (1 - 0.5 * eio(seg(t, 2100, 2600))));
      var s = eo(seg(t, 1700, 2100)), low = eio(t / 1700);
      /* the low sun's light lies in long warm bars across the deck; they slide toward the chest as it sinks */
      if (t < 2300) { var fade = 1 - seg(t, 1900, 2300); for (var j = 0; j < 3; j++) { var yb = R(lerp(S.deckTop + 2, G.bot - 4, clamp(t / 1700 * 1.1 - j * 0.12, 0, 1)) + j * 5); g.fillStyle = rgba(SUN.c, (0.16 - j * 0.04) * fade * Math.min(1, t / 300)); g.fillRect(R(G.left - 60 * G.k), yb, R(G.w + 120 * G.k), 2); } }
      if (t < 2100) { pool(g, G.cx - 4, G.top + (G.bot - G.top) * 0.25, G.w * 0.55, SUN.pool, 0.18 * Math.max(low * 0.6, s), 0.6); longShadow(g, G, P, 0.15 + 0.85 * low, lerp(-1.6, 0.9, low)); } else me.back(g, ta, G, P, 1);
      drawChest(g, G, img, P);
      rim(g, G, P, Math.max(s, low * 0.45), ta);
      if (t >= 1700 && t < 1900) { var f = Math.floor((t - 1700) / 50); plus(g, G.left + 2, G.top + 2, [2, 4, 3, 1][f] || 0, SUN.c, SUN.h); }
      if (t >= 1750) dust(g, G, P, ta, eo(seg(t, 1750, 2500)));
      return { dx: 0, dy: 0, s: s };
    }
  };

  /* ---------- 7. GULLS' PRIZE: two gulls fly in, land on the lid and squabble; a coin pops; aura = perched gulls, one pecks a coin ---------- */
  /* the gull is BAKED (not scaled) at the chest's size: shapes filled pixel by pixel, then a 1-art-px slate outline. Facing RIGHT; flip for left. */
  var GULLC = {}, GW = '#F2F0EA', GSH = '#D2D4DE', GG = '#B8BCC8', GD = '#2A2E3A';
  function gullBake(u, pose) {
    var key = u.toFixed(2) + pose; if (GULLC[key]) return GULLC[key];
    var ox = 3, oy = R(9 * u) + 3, W = R(23 * u) + 6, H = oy + R(17 * u) + 3, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    function P(px_, py_, col) { x.fillStyle = col; x.fillRect(px_, py_, 1, 1); }
    function E(cx, cy, rx, ry, col) { cx = ox + cx * u; cy = oy + cy * u; rx *= u; ry *= u; for (var yy = Math.floor(cy - ry); yy <= Math.ceil(cy + ry); yy++) for (var xx = Math.floor(cx - rx); xx <= Math.ceil(cx + rx); xx++) { var dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) P(xx, yy, typeof col === 'function' ? col(xx, yy) : col); } }
    function Pg(pts, col) { var q = pts.map(function (p) { return [ox + p[0] * u, oy + p[1] * u]; }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; q.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      for (var yy = Math.floor(y0); yy <= Math.ceil(y1); yy++) for (var xx = Math.floor(x0); xx <= Math.ceil(x1); xx++) { var X = xx + 0.5, Y = yy + 0.5, ins = false; for (var i = 0, j = q.length - 1; i < q.length; j = i++) if (((q[i][1] > Y) !== (q[j][1] > Y)) && (X < (q[j][0] - q[i][0]) * (Y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0])) ins = !ins; if (ins) P(xx, yy, typeof col === 'function' ? col(xx, yy) : col); } }
    var fly = pose.indexOf('fly') === 0, tipCol = function (sx, sy, len) { return function (xx, yy) { var d = Math.hypot(xx - (ox + sx * u), yy - (oy + sy * u)) / (len * u); return d > 0.62 ? GD : d > 0.5 ? '#6A7080' : GG; }; };
    if (!fly) {
      Pg([[0, 9], [4, 7.5], [4.2, 11]], function (xx) { return xx < ox + 1.6 * u ? GD : GW; });
      E(9, 9.6, 6.6, 3.6, GW); E(9.6, 11.2, 5.2, 1.6, GSH);
      if (pose !== 'flap') { E(7.6, 8.7, 5.6, 2.5, GG); Pg([[1, 8.6], [4.5, 7.8], [4.8, 10.2], [1.4, 10.4]], GD); P(ox + R(2.4 * u), oy + R(9.2 * u), GW); }
      else { Pg([[11, 8.2], [6, 8.2], [1.5, -7], [4.6, -8]], tipCol(8.5, 8, 16)); E(7.6, 9.2, 4.6, 1.6, GG); }
      if (pose === 'peck') { E(15, 8.4, 2.5, 2.5, GW); E(17, 10, 2.7, 2.4, GW); Pg([[18.6, 10.6], [20.8, 13.8], [17.6, 12]], '#F0B030'); P(ox + R(20 * u), oy + R(13 * u), '#D84A30'); P(ox + R(17.6 * u), oy + R(9.3 * u), '#1A1A22'); }
      else { E(13.6, 6.8, 2.3, 3.1, GW); E(15.2, 4.6, 2.9, 2.6, GW); Pg([[17.4, 4.4], [21, 5.2], [17.4, 6.4]], '#F0B030'); P(ox + R(20 * u), oy + R(5.6 * u), '#D84A30'); P(ox + R(16 * u), oy + R(4 * u), '#1A1A22'); }
      [8, 10.6].forEach(function (lx) { for (var yy = R(oy + 12.8 * u); yy <= R(oy + 15.5 * u); yy++) P(R(ox + lx * u), yy, '#E08A50'); P(R(ox + lx * u) + 1, R(oy + 15.5 * u), '#E08A50'); });
    } else {
      Pg([[0.4, 8.2], [3.4, 7.6], [3.4, 10.2]], function (xx) { return xx < ox + 1.4 * u ? GD : GW; });
      E(9, 9, 7, 2.6, GW); E(9.5, 10.2, 5.4, 1.2, GSH); E(16, 7.6, 2.5, 2.2, GW); Pg([[18.2, 7.3], [21.2, 8], [18.2, 8.9]], '#F0B030'); P(ox + R(16.8 * u), oy + R(7 * u), '#1A1A22');
      if (pose === 'fly0') Pg([[7, 8.2], [11.5, 8.2], [6.5, -2.5], [3.2, -3.2]], tipCol(9, 8, 12));
      if (pose === 'fly1') Pg([[6, 8.4], [11.5, 8.4], [3.6, 5.2], [-1.6, 4.6]], tipCol(9, 8.4, 12));
      if (pose === 'fly2') Pg([[7, 9.4], [11.5, 9.4], [8.6, 16], [5.2, 16.8]], tipCol(9, 9.4, 9));
    }
    /* the outline */
    var im = x.getImageData(0, 0, W, H), d = im.data, A = new Uint8Array(W * H), i; for (i = 0; i < W * H; i++) A[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    var oc = hx('#2A2E3A'); for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) { i = yy * W + xx; if (A[i]) continue; if ((xx > 0 && A[i - 1]) || (xx < W - 1 && A[i + 1]) || (yy > 0 && A[i - W]) || (yy < H - 1 && A[i + W])) { d[i * 4] = oc[0]; d[i * 4 + 1] = oc[1]; d[i * 4 + 2] = oc[2]; d[i * 4 + 3] = 255; } }
    x.putImageData(im, 0, 0);
    var f = document.createElement('canvas'); f.width = W; f.height = H; var fx = f.getContext('2d'); fx.translate(W, 0); fx.scale(-1, 1); fx.drawImage(c, 0, 0);
    return (GULLC[key] = { cv: c, fl: f, ax: R(ox + 9.3 * u), ay: R(oy + 15.5 * u), W: W });
  }
  function gull(g, G, pose, x, y, faceLeft) { var b = gullBake(Math.max(1, G.k), pose); if (faceLeft) g.drawImage(b.fl, R(x - (b.W - 1 - b.ax)), R(y - b.ay)); else g.drawImage(b.cv, R(x - b.ax), R(y - b.ay)); }
  function gullSpots(G, P) { var Q = G.Q, xr = lidRight(G), a = R(lerp(Q.x0, xr, 0.24)), b = R(lerp(Q.x0, xr, 0.78)); return [[G.x + P.dx + a, G.y + P.dy + Q.top[a]], [G.x + P.dx + b, G.y + P.dy + Q.top[b]]]; }
  function coinAt(g, x, y, f, k) { var s = k > 1.3 ? 2 : 1, w = [3, 2, 1, 2][f % 4] * s; rect(g, x - (w >> 1), y - 1 - s, w, 3 * s, COIN.m); px(g, x - (w >> 1), y - 1 - s, COIN.l); if (w > 1) rect(g, x - (w >> 1) + w - 1, y + s, 1, 1, COIN.d); }
  function perched(g, G, P, t, s) {
    var sp = gullSpots(G, P), per = 1600, u = t % per, cyc = Math.floor(t / per), K = Math.max(1, G.k);
    /* A (left, facing right) pecks a coin every 1.6 s; B (right, facing left) flaps now and then and shuffles */
    var pk = (u > 500 && u < 700) || (u > 900 && u < 1100);
    gull(g, G, pk ? 'peck' : 'stand', sp[0][0] + (pk ? 1 : 0), sp[0][1] - 1 - (Math.floor(t / 300) % 2), false);
    if (pk && u > 960 && u < 1030) plus(g, sp[0][0] + R(10 * K), sp[0][1] + 1, R(2 * K), COIN.l, '#FFF8D0');
    if (u > 1000 && u < 1400 && cyc % 2 === 0) { var cu = (u - 1000) / 400; coinAt(g, sp[0][0] + R(11 * K) + cu * 3, sp[0][1] - 1 - 9 * K * Math.sin(cu * Math.PI), Math.floor(t / 66), K); }
    var fl = (t % 2600) < 240, sh = (t % 2600) > 1300 && (t % 2600) < 1500 ? -1 : 0;
    gull(g, G, fl ? 'flap' : 'stand', sp[1][0] + sh, sp[1][1] - 1 - (Math.floor((t + 150) / 340) % 2), true);
  }
  EV.gulls = {
    id: 'gulls', name: "GULLS' PRIZE", ms: 2800, hits: [1900], steps: [2], col: '#F2F0EA',
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { },
    front: function (g, t, G, P, s) { },
    over: function (g, t, G, P, s) { perched(g, G, P, t, s); },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT, P = { dx: 0, dy: 0 }; stage(g, S, 'back'); stage(g, S, 'mid'); stage(g, S, 'front');
      if ((t >= 1000 && t < 1066) || (t >= 1300 && t < 1366)) P.dy = 1;
      /* first their SHADOWS: two gulls circling overhead, their shadows sweeping the deck round the chest */
      [0, 1].forEach(function (i) { var land = i ? 1300 : 1000, u = seg(t, 0, land); if (t >= land) return; var x = G.cx + Math.sin(t / 380 + i * 2.4) * (34 + 10 * i) * G.k * (1 - u) + (u * (i ? 0.3 : -0.3)) * G.w, w = R((8 + 4 * u) * G.k); g.fillStyle = 'rgba(30,14,24,0.32)'; g.fillRect(R(x - w / 2), G.bot + 2 + i, w, 2); g.fillRect(R(x - w / 2 + 2), G.bot + 1 + i, w - 4, 1); });
      drawChest(g, G, img, P);
      var sp = gullSpots(G, P);
      /* the flights: an arc in from the upper right, wings beating (3 frames, 90 ms); a flare (wings up) before touchdown; a squash on landing */
      var K = Math.max(1, G.k);
      [[0, 1000, 110, -70], [1, 1300, 130, -84]].forEach(function (q) {
        var i = q[0], land = q[1], st = land - 1000, tgt = sp[i]; if (t < st) return;
        if (t < land) { var u = seg(t, st, land), x = lerp(tgt[0] + q[2], tgt[0], eio(u)), y = lerp(tgt[1] + q[3], tgt[1] - 1, eo(u)) - 10 * Math.sin(u * Math.PI);
          if (land - t < 160) gull(g, G, 'flap', x, y, i === 1); else gull(g, G, 'fly' + (Math.floor(t / 90) % 3), x, y, true); return; }
        /* landed: the squabble (1.3-2.3 s): B lunges, A flaps up, feathers fly, they peck at the same spot */
        if (t < 2300) {
          if (i === 0) { var fl = t > 1500 && t < 1700, pk = t > 1760 && t < 1900; gull(g, G, fl ? 'flap' : pk ? 'peck' : 'stand', tgt[0] + (pk ? 1 : 0), tgt[1] - 1 - (fl ? 2 : 0) + (t < land + 66 ? 1 : 0) - (Math.floor(t / 130) % 2), false); }
          else { var lunge = t > 1400 && t < 1560 ? -R(3 * K) : 0, pk2 = (t > 1420 && t < 1540) || (t > 1800 && t < 1900); gull(g, G, pk2 ? 'peck' : 'stand', tgt[0] + lunge, tgt[1] - 1 + (t < land + 66 ? 1 : 0) - (Math.floor((t + 60) / 150) % 2), true); }
        }
      });
      if (t >= 2300) perched(g, G, P, ta, 1);
      /* feathers drift down */
      if (t > 1550 && t < 2500) for (var k = 0; k < 4; k++) { var d = (t - 1550) / 1000, fx = (sp[0][0] + sp[1][0]) / 2 + (k - 1.5) * 4 * K + Math.sin(d * 8 + k) * 3, fy = sp[0][1] - 14 * K + d * (18 + k * 5) * K; rect(g, fx, fy, K > 1.3 ? 2 : 1, 1, k % 2 ? GULL.w : GULL.g); }
      /* the coin pops up between them and lands with a sparkle */
      var mx = (sp[0][0] + sp[1][0]) / 2;
      if (t >= 1900 && t < 2250) { var cu = seg(t, 1900, 2250); coinAt(g, mx, sp[0][1] - 2 - 20 * K * Math.sin(cu * Math.PI), Math.floor(t / 50), K); }
      if (t >= 2250 && t < 2400) plus(g, mx, sp[0][1] - 2, ([2, 3, 2][Math.floor((t - 2250) / 50)] || 1) * K, COIN.l, '#FFF8D0');
      return { dx: 0, dy: P.dy, s: seg(t, 2300, 2400) };
    }
  };

  /* ---------- 8. KRAKEN-KISSED (rare): a tentacle rises over the rail, curls, presses the lid, withdraws; aura = sucker rings pulsing ---------- */
  function suckerSpots(G) { var Q = G.Q, pts = [], xr = lidRight(G), mid = (Q.x0 + xr) / 2, a = R(mid + (xr - Q.x0) * 0.24), b = R(mid - (xr - Q.x0) * 0.26);
    for (var i = 0; i < 5; i++) { var x = R(lerp(a, b, i / 4)), y = Q.top[x] + R((4 + i * 0.9) * G.k); if (Q.A[y * Q.w + x]) pts.push([x, y]); } return pts; }
  function ringAt(g, x, y, c, core, k) { if (k > 1.3) { disc(g, x, y, 2.6, c); disc(g, x, y, 1.2, core); return; } [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].forEach(function (o) { px(g, x + o[0], y + o[1], c); }); px(g, x, y, core); }
  function tentPath(G, S, reach, press) {
    var xr = G.x + lidRight(G), bx = xr + 20 + 6 * G.k, by = S.rail + 16, tx = (G.left + xr) / 2 - 4, ty = G.top + lerp(-9, 4, press) * G.k, P0 = [bx, by], P1 = [bx + 4, S.rail - 40 - 10 * G.k], P2 = [tx + 22 * G.k, G.top - 30 * G.k + 10 * press], P3 = [tx, ty], pts = [];
    var n = 80; for (var i = 0; i <= n; i++) { var u = i / n, v = 1 - u; pts.push([v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]]); }
    return { pts: pts, n: Math.max(1, R(n * reach)), bx: bx };
  }
  function drawTent(g, T, curl, K) {
    K = K || 1;
    var P = T.pts.slice(0, T.n + 1), N = T.pts.length - 1; if (P.length < 2) return;
    /* the tip curls: the last points wind round a small circle */
    var e = P[P.length - 1], pe = P[P.length - 2], ang = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
    for (var k = 1; k <= 10 && curl > 0; k++) { var a = ang + k * 0.45 * curl, r = 3.2 - k * 0.15; P.push([P[P.length - 1][0] + Math.cos(a) * 0.9 * r * 0.5, P[P.length - 1][1] + Math.sin(a) * 0.9 * r * 0.5]); }
    var rad = function (i) { return Math.max(1, lerp(4.6 * K + 1, 1.2, i / (N + 10))); };
    P.forEach(function (p, i) { disc(g, p[0], p[1], rad(i) + 1, KRK.k); });
    P.forEach(function (p, i) { disc(g, p[0], p[1], rad(i), KRK.d); });
    P.forEach(function (p, i) { if (rad(i) > 1.6) disc(g, p[0] - rad(i) * 0.3, p[1] - rad(i) * 0.35, rad(i) * 0.55, KRK.m); });
    P.forEach(function (p, i) { if (rad(i) > 2.4 && i % 2 === 0) px(g, p[0] - rad(i) * 0.5, p[1] - rad(i) * 0.6, KRK.l); });
    /* suckers on the underside, every 5th point */
    for (var i = 4; i < P.length - 4; i += 4) { var q = P[i], q2 = P[i + 1], an = Math.atan2(q2[1] - q[1], q2[0] - q[0]) - Math.PI / 2, r = rad(i); if (r < 2) continue; var sx = q[0] + Math.cos(an) * r * 0.62, sy = q[1] + Math.sin(an) * r * 0.62; if (r > 4) { disc(g, sx, sy, 1.3, KRK.h); px(g, sx, sy, KRK.l); } else px(g, sx, sy, KRK.h); }
  }
  EV.kraken = {
    id: 'kraken', name: 'KRAKEN-KISSED', ms: 3000, hits: [1400], steps: [5], col: '#F08CB8', rare: true,
    pose: function (t) { return { dx: 0, dy: 0 }; },
    back: function (g, t, G, P, s) { },
    front: function (g, t, G, P, s, k) {
      var Q = G.Q, X = G.x + P.dx, Y = G.y + P.dy, sp = suckerSpots(G), n = k === undefined ? sp.length : Math.min(sp.length, k);
      for (var i = 0; i < n; i++) { var ph = (t / 170 - i) % 7, lit = ph >= 0 && ph < 1.4; if (lit) pool(g, X + sp[i][0], Y + sp[i][1], 5 * G.k, KRK.glow, 0.35); ringAt(g, X + sp[i][0], Y + sp[i][1], lit ? KRK.glow : (s > 0.5 ? KRK.l : KRK.m), lit ? KRK.h : KRK.d, G.k); }
    },
    intro: function (g, t, G, img) {
      var me = this, S = G.S, ta = t - me.ms + KT, P = { dx: 0, dy: 0 };
      stage(g, S, 'back'); stage(g, S, 'mid');
      /* the sea stirs behind the rail: plum-pink bubbles break the surface (before anything rises) */
      if (t < 900) for (var b = 0; b < 6; b++) { var u = ((t + b * 150) % 450) / 450, bx = G.right + 16 + hash(b, 2, 5) * 22; if (u < 0.8) px(g, bx, S.rail - 1 - u * 5, b % 2 ? KRK.h : KRK.l); else { px(g, bx - 1, S.rail - 5, KRK.h); px(g, bx + 1, S.rail - 5, KRK.h); } }
      stage(g, S, 'front');
      fullTint(g, '#16061A', 0.4 * eo(t / 600) * (1 - eio(seg(t, 2300, 3000))));
      /* reach 0 -> 1 (rise, arc over), hover with the tip curling, PRESS at 1.4 s, slide back, withdraw */
      var reach = t < 1200 ? eio(t / 1200) : t < 1850 ? 1 : 1 - ei(seg(t, 1850, 2550)), press = t < 1150 ? 0 : t < 1400 ? ei(seg(t, 1150, 1400)) : t < 1800 ? 1 : 1 - eo(seg(t, 1800, 2000));
      var curl = t < 1150 ? 0.4 + 0.6 * seg(t, 700, 1150) : t < 1400 ? 1 - 0.7 * seg(t, 1150, 1400) : 0.3 + 0.7 * seg(t, 1800, 2100);
      if (t >= 1400 && t < 1466) P.dy = 1; else if (t > 120 && t < 1150) P.dx = (Math.floor(t / Math.max(50, 160 - t / 10)) % 2) ? 1 : 0;
      var k = t < 1400 ? 0 : t < 1800 ? 0 : 5 * seg(t, 1800, 2150);
      me.back(g, ta, G, P, eo(seg(t, 1400, 2200)));
      drawChest(g, G, img, P);
      if (k > 0) me.front(g, ta, G, P, eo(seg(t, 1800, 2400)), Math.floor(k));
      /* the press: a plum glow squeezes out round the tip */
      if (t >= 1400 && t < 1434) flashChest(g, G, img, P, KRK.h, 0.4);
      if (t >= 1400 && t < 1700) pool(g, G.cx - 3, G.top + 5, 14 * G.k, KRK.glow, 0.4 * (1 - seg(t, 1400, 1700)), 0.6);
      if (reach > 0.01) { var T = tentPath(G, S, reach, press); g.save(); g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height); g.rect(T.bx - 12, S.rail, 24, g.canvas.height - S.rail); g.clip('evenodd'); drawTent(g, T, curl, G.k); g.restore();
        if (t >= 1400 && t < 1640) { var tp = T.pts[T.n]; burst(g, tp[0] - 2, tp[1] + 1, Math.floor((t - 1400) / 40), '#FFE8F2', KRK.glow, 8, 77, R(4 * G.k)); } }
      return { dx: 0, dy: P.dy, s: eo(seg(t, 1800, 2400)) };
    }
  };

  /* ================================================================ API ================================================================ */
  var ORDER = ['thunder', 'festive', 'moonlit', 'sunken', 'storm', 'golden', 'gulls', 'kraken'];
  function P_OK(r) { return r && Math.abs(r.dy || 0) < 4; }
  function get(ev) { return typeof ev === 'string' ? EV[ev] : ev; }
  function stage(g, S, k) { if (S && typeof S[k] === 'function') S[k](g); }
  function luckAt(ev, t) { ev = get(ev); var L = 1; ev.hits.forEach(function (h, i) { if (t >= h + 200) L = ev.steps[i]; }); return L; }   // the meter jumps 200 ms AFTER the cause (brain map: 100-400 ms)
  function luckOf(ev) { if (Array.isArray(ev)) return ev.reduce(function (m, e) { return m * luckOf(e); }, 1); ev = get(ev); return ev.steps[ev.steps.length - 1]; }
  function intro(g, ev, t, box) {
    ev = get(ev); var G = geo(box); g.imageSmoothingEnabled = false;
    if (t >= ev.ms) { stage(g, G.S, 'back'); stage(g, G.S, 'mid'); stage(g, G.S, 'front'); var p = aura(g, ev, t - ev.ms, box); return { dx: p.dx, dy: p.dy, luck: luckOf(ev), s: 1 }; }
    var r = ev.intro(g, t, G, box.img); r.luck = luckAt(ev, t);
    if (t >= ev.ms - 400 && P_OK(r)) drawOutline(g, G, box.img, { dx: r.dx || 0, dy: r.dy || 0 });   // the aura's re-asserted outline fades in before the seam
    return r;
  }
  function aura(g, evs, t, box) {
    var L = (Array.isArray(evs) ? evs : [evs]).map(get), G = geo(box), P = { dx: 0, dy: 0 }; g.imageSmoothingEnabled = false;
    t += KT; L.forEach(function (e) { var p = e.pose(t); P.dx += p.dx; P.dy += p.dy; });
    L.forEach(function (e) { e.back(g, t, G, P, 1); });
    drawChest(g, G, box.img, P);
    L.forEach(function (e) { e.front(g, t, G, P, 1); });
    drawOutline(g, G, box.img, P);
    L.forEach(function (e) { if (e.over) e.over(g, t, G, P, 1); });
    return { dx: P.dx, dy: P.dy };
  }
  /* the chest's own pose for (evs, t): used by the silhouette test */
  function poseOf(evs, t) { t += KT; var P = { dx: 0, dy: 0 }; (Array.isArray(evs) ? evs : [evs]).map(get).forEach(function (e) { var p = e.pose(t); P.dx += p.dx; P.dy += p.dy; }); return P; }
  window.CHEV = { events: ORDER.map(function (k) { return EV[k]; }), ids: ORDER, byId: EV, intro: intro, aura: aura, luckOf: luckOf, luckAt: luckAt, analyze: analyze, poseOf: poseOf,
    outline: function (g, box, P) { drawOutline(g, geo(box), box.img, P); },
    _layers: function (evs, t, box, which) { var P0 = poseOf(evs, t); t += KT; var L = (Array.isArray(evs) ? evs : [evs]).map(get), G = geo(box), P = P0; return function (g) { L.forEach(function (e) { if (e[which]) e[which](g, t, G, P, 1); }); return P; }; } };
})();
