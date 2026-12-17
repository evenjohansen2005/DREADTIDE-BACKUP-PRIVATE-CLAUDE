/* THUNDERSTRUCK (brief 095): lightning strikes the chest slowly, then faster, until it TURNS INTO the Lightning chest. Three variants.
   window.THUNDER = { variants: ['climb','stack','tap'], play(ctx, opts, done), frame(ctx, opts, ms), plan(opts), tap(), chestBox(opts, ms) }
   opts = { variant, strikes (2..7, rolled BEFORE the animation), seed, taps (variant tap, tests only: delay in ms after each 'ready') }.
   Brief 099a ADDED (old calls unchanged): opts.luck (the chest's luck, default 1; the pill shows luck x the storm), opts.host (THE HOST CONTRACT:
   { backdrop(ctx, ms), chest(ctx, x, y, scale, t, state), chestPos { x, y, scale }, captain(ctx, ms, pose)?, space: 'art' (default, the 640 x 360
   art canvas, the deck-*.png space) | 'screen' (1280 x 720; ctx is then pre-scaled by 0.5 and chestPos is read in screen px) }),
   THUNDER.drawLightningChest(ctx, x, y, scale, t, o) (scale as CHESTS.draw: 1 = the bake, about 220 px wide), STRIKES (tools/chain-sim.py).
   Variant 'stack': N strikes in all = N-1 strikes + the final bolt; the pill climbs the STRIKES table (x2, x3, x5, x8, x12, x20, x30).
   A 640 x 360 art canvas, shown at 2x; text at screen resolution. Every frame is a pure function of (schedule, ms).
   Reuses (copied, read-only source): the fight-page deck layers deck-*.png and the captain (PEOPLE), as chest.js does. */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hx(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, u) { var x = hx(a), y = hx(b); u = clamp(u, 0, 1); return 'rgb(' + R(lerp(x[0], y[0], u)) + ',' + R(lerp(x[1], y[1], u)) + ',' + R(lerp(x[2], y[2], u)) + ')'; }
  function rgba(c, a) { var x = hx(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ------------------------------------------------ KNOBS (sample numbers, one place) */
  var GAPS = { stack: [1200, 900, 600, 400, 300, 250, 220], climb: [1200, 1000, 850, 700, 600, 500, 450] };   // ms before strike k
  var WIND = 550, HOLD = 300, TAIL = 2700;               // final wind-up, the HOLD on the newborn Lightning chest before the title, the idle shown before done()
  var FLASH = 120;                                         // brief 099a: the final flash, at most 120 ms; then the old chest BURSTS
  var STRIKES = { 2: 3, 3: 5, 4: 8, 5: 12, 6: 20, 7: 30 }; // tools/chain-sim.py STRIKES: strikes -> luck multiplier
  var TAP_READY0 = 900, TAP_READY = 300, TAP_AUTO = 1500;   // variant tap: first bolt callable at 0.9 s, next 0.3 s after a strike, auto after 1.5 s idle
  var LUCK = [1, 2, 3, 4, 5, 6, 8, 10], FINAL = [0, 0, 5, 6, 8, 10, 12, 15];      // stack / tap: luck after k strikes; after the final bolt (by N)
  var LUCK_A = [1, 2, 4, 8, 20, 25, 30, 40];                                       // climb: the tier bases (brainstorm 59 s.2), then +
  var GROW = 1.08, END_S = 1.6;
  var CX = 330, CBY = 262, CAPX = 150, FEET = 252, MAST = [61, 128];

  /* ------------------------------------------------ palettes */
  var INK = '#140C1C';
  var BOLT = { glow: '#8A4CFF', mid: '#4FC3FF', core: '#EAF8FF' };
  var SKINS = [
    { n: 'REGULAR', kind: 'wood', d: '#4A2E1A', m: '#6B4428', l: '#86592C', h: '#AC7A40', bi: INK, bm: '#4A5468', bl: '#9AA6B8', bd: '#262A36', tm: '#C98A1C', tl: '#FFE27A', td: '#8A5A14', glow: '#9FD8FF' },
    { n: 'GOLD', kind: 'wood', d: '#2E180E', m: '#4A2A18', l: '#62391F', h: '#7E4C2A', bi: INK, bm: '#D9961E', bl: '#FFE680', bd: '#8A5A14', tm: '#FFC83A', tl: '#FFF4B0', td: '#9A6410', glow: '#FFD23C' },
    { n: 'DIAMOND', kind: 'crystal', d: '#2E7AB8', m: '#5FB4E8', l: '#9EDCFF', h: '#E2F8FF', bi: INK, bm: '#B8C6DA', bl: '#FFFFFF', bd: '#6A7A92', tm: '#DCE6F4', tl: '#FFFFFF', td: '#7A8AA0', glow: '#8FE8FF' },
    { n: 'RUBY', kind: 'lacquer', d: '#5A0616', m: '#A0142C', l: '#D0304A', h: '#F27088', bi: INK, bm: '#2A2230', bl: '#56485E', bd: '#120C18', tm: '#E0A22A', tl: '#FFE27A', td: '#8A5A14', glow: '#FF3A5A' },
    { n: 'ABYSS', kind: 'abyss', d: '#08161C', m: '#0F2A32', l: '#184048', h: '#24606A', bi: INK, bm: '#2A4A50', bl: '#5A8A88', bd: '#102428', tm: '#3A7A78', tl: '#8AE8D8', td: '#1A3A3A', glow: '#38F0E0' }];

  /* ------------------------------------------------ the schedule */
  function plan(opts) {
    var v = opts.variant || 'stack', N = clamp(opts.strikes | 0 || 6, 2, 7), seed = (opts.seed === undefined ? 7 : opts.seed) | 0;
    var S = { v: v, N: N, seed: seed, st: [], fin: null, wStart: null, ready: [], base: Math.max(1, +opts.luck || 1), host: opts.host || null };
    hostSetup(S);
    if (v === 'tap') {
      if (opts.taps) {   // a full schedule from scripted taps (tests); null entries = nobody taps (auto)
        var t = 0, ready = TAP_READY0;
        for (var k = 0; k <= N; k++) { var d = opts.taps[k]; var at = ready + (d === null || d === undefined || d > TAP_AUTO ? TAP_AUTO : d); S.ready.push(ready); if (k < N) S.st.push(at); else S.fin = at; ready = at + TAP_READY; }
        S.wStart = S.st[N - 1] + TAP_READY;
      }
    } else {
      var g = GAPS[v], acc = 0, M = v === 'stack' ? N - 1 : N; for (k = 0; k < M; k++) { acc += g[k]; S.st.push(acc); }
      S.fin = acc + WIND; S.wStart = acc;
    }
    if (S.fin !== null) S.end = S.fin + FLASH + HOLD + tailOf(S);
    return S;
  }
  /* brief 101 (lead's urgent change: nothing shorter): hosted keeps the full 2.7 s idle after the title; one knob if it is ever trimmed */
  var TAIL_HOSTED = 2700; function tailOf(S) { return S.host ? TAIL_HOSTED : TAIL; }
  function count(S, t) { var n = 0; for (var i = 0; i < S.st.length; i++) if (t >= S.st[i]) n++; return n; }
  function luckAt(S, t) {
    var k = count(S, t), fin = S.fin !== null && t >= S.fin;
    if (S.v === 'climb') return fin ? R(LUCK_A[S.N] * 1.5) : LUCK_A[k];
    if (S.v === 'stack') return S.base * (fin ? STRIKES[S.N] : k === 0 ? 1 : k === 1 ? 2 : STRIKES[k]);   // the ladder IS the STRIKES table
    return fin ? FINAL[S.N] : LUCK[k];
  }
  /* the chest's scale at t: stack/tap grow 8% per hit from strike 4; climb 4% per tier; the Lightning chest is END_S */
  function scaleAt(S, t) {
    var k = count(S, t), base = 1;
    if (S.v !== 'climb') return stepScale(S, t);
    base = Math.pow(1.06, k);
    if (k > 0) { var a = t - S.st[k - 1]; if (a < 220) base *= 1 + 0.12 * (1 - eo(a / 220)); }
    return base;
  }
  /* brief 101: stack/tap GROW IN WHOLE-PIXEL STEPS: fight size (2 screen px per art px) -> 3 px at strike 3 -> 4 px at the last strike
     (fewer strikes: the last two strikes). Each step is PUNCHED: 140 ms anticipation (squash, see squashAt), a 90 ms hit one whole px per
     art px ABOVE the new step (3 -> 4 px, 4 -> 5 px: the nearest whole-pixel 1.15x), then it settles on the step. */
  var STEPS = [1, 1.5, 2], ANTIC = 140, HIT = 90;
  function stepStrikes(S) { var M = S.v === 'stack' ? S.N - 1 : S.N, s2 = M, s1 = M >= 4 ? 3 : M - 1; return [s1 >= 1 ? s1 : 0, s2 >= 1 ? s2 : 0]; }
  function stepScale(S, t) {
    var ss = stepStrikes(S), k = count(S, t), lv = (ss[1] && k >= ss[1]) ? 2 : (ss[0] && k >= ss[0]) ? 1 : 0, sc = STEPS[lv];
    if (lv > 0) { var at = S.st[ss[lv - 1] - 1]; if (at !== undefined && t - at < HIT) sc += 0.5; }
    return sc;
  }
  /* the anticipation squash (x, y factors) in the 140 ms before a STEP strike (schedule known: stack only) */
  function squashAt(S, t) {
    if (S.v !== 'stack') return null; var ss = stepStrikes(S);
    for (var i = 0; i < 2; i++) { var at = ss[i] ? S.st[ss[i] - 1] : undefined; if (at === undefined) continue; var a = at - t; if (a > 0 && a <= ANTIC) { var u = Math.sin(Math.PI * (1 - a / ANTIC) * 0.5); return [1 + 0.08 * u, 1 - 0.12 * u]; } }
    return null;
  }

  /* ------------------------------------------------ canvases */
  /* brief 101: the work canvas is SCREEN size (1280 x 720) drawn with a 2x transform: every art-unit shape lands on the same 2-px grid as before,
     but a 'screen' host's chest is now drawn at its OWN whole screen px (the 3-px step was 1.5 art units before: uneven rows). */
  var art = document.createElement('canvas'); art.width = AW * 2; art.height = AH * 2; var X = art.getContext('2d'); X.imageSmoothingEnabled = false;
  var XMAIN = X, XP = new Proxy(X, { get: function (o, k) { if (k === 'canvas') return { width: AW, height: AH }; var v = o[k]; return typeof v === 'function' ? v.bind(o) : v; }, set: function (o, k, v) { o[k] = v; return true; } });   // chests.js sees a 640-wide canvas (no forced even multiple: we already draw at 2x)
  var IMG = {}, me = null, loaded = 0, ERR = [];
  var here = (document.currentScript && document.currentScript.src || '').replace(/thunder\.js.*$/, '');
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.onload = function () { loaded++; }; im.src = here + 'deck-' + k + '.png'; IMG[k] = im; });
  var ART_X = X;   // X is swapped while drawing into other canvases (snapshots, drawLightningChest)
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ------------------------------------------------ pixel helpers (whole pixels only) */
  function rect(x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(x, y, r, c, a, sy) { sy = sy || 1; X.fillStyle = a === undefined ? c : rgba(c, a); var ry = Math.max(1, R(r * sy)); for (var dy = -ry; dy <= ry; dy++) { var w = Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))) * r; if (w >= 0.5) X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } }
  function ring(x, y, r, th, c, a, sy) { sy = sy || 1; X.fillStyle = rgba(c, a); var ry = Math.max(1, R(r * sy)), ri = r - th, riy = Math.max(0, ri * sy);
    for (var dy = -ry; dy <= ry; dy++) { var wo = Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))) * r, wi = riy > 0 && Math.abs(dy) < riy ? Math.sqrt(Math.max(0, 1 - dy * dy / (riy * riy))) * ri : 0;
      if (wo - wi < 0.5) continue; X.fillRect(R(x - wo), R(y + dy), R(wo - wi) || 1, 1); X.fillRect(R(x + wi), R(y + dy), R(wo - wi) || 1, 1); } }
  function stampLine(x0, y0, x1, y1, sz, c) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); X.fillStyle = c; var h = sz / 2;
    for (var i = 0; i <= n; i++) X.fillRect(R(lerp(x0, x1, i / n) - h), R(lerp(y0, y1, i / n) - h), sz, sz); }
  function poly(pts, sz, c) { for (var i = 1; i < pts.length; i++) stampLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], sz, c); }
  function inPoly(px, py, P) { var ins = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { if (((P[i][1] > py) !== (P[j][1] > py)) && (px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) ins = !ins; } return ins; }
  function fillPoly(P, c) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    X.fillStyle = c; for (var y = Math.floor(y0); y <= y1; y++) { var run = -1; for (var x = Math.floor(x0); x <= x1 + 1; x++) { var on = x <= x1 && inPoly(x + 0.5, y + 0.5, P); if (on && run < 0) run = x; if (!on && run >= 0) { X.fillRect(run, y, x - run, 1); run = -1; } } } }
  function scalePoly(P, k, cx, cy) { return P.map(function (p) { return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; }); }

  /* ------------------------------------------------ BOLTS: thick, branching, glowing, in colour (never a thin line on black) */
  function boltPath(x0, y0, x1, y1, seed, segs, amp) {
    var rr = rng(seed), pts = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, br = [];
    for (var i = 1; i < segs; i++) { var u = i / segs, o = (rr() - 0.5) * 2 * amp * Math.sin(Math.PI * u) + (i % 2 ? amp * 0.35 : -amp * 0.35); pts.push([x0 + dx * u + nx * o, y0 + dy * u + ny * o]);
      if (rr() < 0.38 && i < segs - 1) { var bx = pts[i][0], by = pts[i][1], side = rr() < 0.5 ? -1 : 1, bl = [[bx, by]], n2 = 2 + Math.floor(rr() * 3);
        for (var j = 1; j <= n2; j++) bl.push([bx + side * (8 + rr() * 10) * j * 0.8 + (rr() - 0.5) * 6, by + (L / segs) * j * 0.7]); br.push(bl); } }
    pts.push([x1, y1]); return { pts: pts, br: br };
  }
  function drawBolt(B, w, a, coreCol) {
    X.globalAlpha = a * 0.5; poly(B.pts, w * 2 + 3, BOLT.glow); B.br.forEach(function (b) { poly(b, w * 2 + 1, BOLT.glow); });
    X.globalAlpha = a; poly(B.pts, w + 1, BOLT.mid); B.br.forEach(function (b) { poly(b, Math.max(2, w), BOLT.mid); });
    poly(B.pts, Math.max(1, w - 1), coreCol || BOLT.core); B.br.forEach(function (b) { poly(b, 1, BOLT.core); });
    X.globalAlpha = 1;
  }

  /* ------------------------------------------------ the storm cell */
  /* brief 099a: a DARK STORM CELL (deep blue-grey, three layers, one light top-left); its UNDERSIDE lights violet-white for ~150 ms per strike */
  function cloud(cx, cy, w, t, lit, charge, seed) {
    var rr = rng(seed), puffs = [], n = 11;
    for (var i = 0; i < n; i++) { var u = i / (n - 1) - 0.5, r = (0.14 + 0.11 * Math.cos(u * Math.PI) + rr() * 0.05) * w; puffs.push([cx + u * w * 0.86 + Math.sin(t / 900 + i) * 2, cy - Math.cos(u * Math.PI) * w * 0.08 + (rr() - 0.5) * 6, r]); }
    var bl = lit * 0.35;
    puffs.forEach(function (p, i) { disc(p[0] + p[2] * 0.25 * (i % 2 ? 1 : -1), p[1] - p[2] * 0.5, p[2] * 1.02, mix('#10131C', '#2A2450', bl), undefined, 0.6); });   // the back layer, higher
    puffs.forEach(function (p) { disc(p[0], p[1] + 4, p[2], mix('#0A0C14', '#2A2060', bl), undefined, 0.62); });                                           // the belly shadow
    puffs.forEach(function (p) { disc(p[0], p[1], p[2] * 0.95, mix('#1C2230', '#3C3478', bl), undefined, 0.6); });                                          // the body
    puffs.forEach(function (p) { disc(p[0] - p[2] * 0.18, p[1] - p[2] * 0.28, p[2] * 0.6, mix('#2C3446', '#5A5098', bl), undefined, 0.5); });             // the lit tops
    puffs.forEach(function (p) { disc(p[0] - p[2] * 0.28, p[1] - p[2] * 0.38, p[2] * 0.3, mix('#3C465C', '#8A80C8', bl), undefined, 0.45); });
    /* the underside, lit by the strike (clipped below the cell's middle line) */
    if (lit > 0.02) { X.save(); X.beginPath(); X.rect(R(cx - w), R(cy + w * 0.01), R(2 * w), R(w)); X.clip();
      puffs.forEach(function (p) { disc(p[0], p[1] + p[2] * 0.1, p[2] * 0.92, mix('#4A3A9A', '#E6DEFF', lit), 0.95 * lit, 0.6); });
      puffs.forEach(function (p) { disc(p[0], p[1] + p[2] * 0.3, p[2] * 0.55, '#FFFFFF', 0.55 * lit, 0.5); }); X.restore(); }
    /* inner flickers: the cell charges (local, small) */
    var fl = Math.floor(t / 70); for (var k = 0; k < 2; k++) { if (hash(fl, k + seed) < 0.12 + 0.45 * charge) { var p = puffs[Math.floor(hash(fl, k + 9) * n)]; disc(p[0], p[1] + p[2] * 0.15, p[2] * 0.5, '#7A62E8', 0.3 + 0.35 * charge, 0.55); } }
    return puffs;
  }
  function rain(cx, w, topY, t, a) {
    if (a <= 0) return; X.fillStyle = rgba('#A8C8FF', 0.55 * a);
    for (var i = 0; i < 46; i++) { var h0 = hash(i, 3), x = cx - w / 2 + h0 * w, sp = 0.32 + hash(i, 5) * 0.12, y = topY + ((t * sp + hash(i, 7) * 300) % (CBY + 20 - topY)); X.fillRect(R(x - (y - topY) * 0.12), R(y), 2, 6); }
  }

  /* ------------------------------------------------ a tier chest (parametric, whole pixels at any scale) */
  var CRACKS = [[[0.30, 0.10], [0.34, 0.38], [0.28, 0.62], [0.33, 0.92]], [[0.62, 0.05], [0.58, 0.30], [0.66, 0.55], [0.60, 0.80]], [[0.44, 0.50], [0.50, 0.70], [0.46, 0.96]], [[0.08, 0.40], [0.16, 0.55], [0.12, 0.80]], [[0.86, 0.20], [0.80, 0.45], [0.90, 0.70]]];
  function box(cx, by, s, sk, fx) {
    var W = R(70 * s), Hb = R(34 * s), Hl = R(20 * s), bw = Math.max(4, R(6 * s)), x0 = R(cx - W / 2 + (fx.jx || 0)), bt = by - Hb, lt = bt - Hl, g = fx.bandGlow || 0, t = fx.t || 0;
    var bands = [x0 + R(8 * s), x0 + W - R(8 * s) - bw];
    var bm = g > 0 ? mix(sk.bm, '#8FE0FF', g) : sk.bm, bl = g > 0 ? mix(sk.bl, '#F4FDFF', g) : sk.bl;
    /* body */
    rect(x0, bt, W, Hb, INK); rect(x0 + 1, bt + 1, W - 2, Hb - 2, sk.m);
    if (sk.kind === 'crystal') { for (var y = bt + 1; y < by - 1; y++) { var f = (y - bt) / Hb; rect(x0 + 1, y, R((W - 2) * (0.45 - f * 0.4)), 1, sk.l); rect(x0 + R(W * 0.55 - f * W * 0.2), y, R(W * 0.12), 1, sk.h); } rect(x0 + 1, by - R(6 * s), W - 2, R(5 * s), sk.d); }
    else if (sk.kind === 'abyss') { rect(x0 + 1, bt + 1, W - 2, R(4 * s), sk.l);
      var vp = 0.5 + 0.5 * Math.sin(t / 220); [[0.2, 0.2, 0.35, 0.6, 0.25, 0.95], [0.7, 0.1, 0.62, 0.5, 0.78, 0.9]].forEach(function (v) { poly([[x0 + W * v[0], bt + Hb * v[1]], [x0 + W * v[2], bt + Hb * v[3]], [x0 + W * v[4], bt + Hb * v[5]]], Math.max(1, R(s)), mix('#1A6A6A', '#38F0E0', vp)); });
      [[0.12, 0.75, 3], [0.18, 0.86, 2], [0.88, 0.8, 3], [0.5, 0.88, 2]].forEach(function (b) { disc(x0 + W * b[0], bt + Hb * b[1], b[2] * s, '#7A8A84'); disc(x0 + W * b[0] - 1, bt + Hb * b[1] - 1, b[2] * s * 0.5, '#B8C4B8'); }); }
    else { var pl = Math.max(5, R(8 * s)); for (y = bt + 1; y < by - 2; y += pl) { rect(x0 + 1, y, W - 2, 1, sk.l); if (y + pl - 1 < by - 1) rect(x0 + 1, y + pl - 1, W - 2, 1, sk.d); }
      if (sk.kind === 'lacquer') rect(x0 + 3, bt + 3, W - 6, 1, sk.h); }
    rect(x0 + 1, bt + 1, 1, Hb - 2, sk.l); rect(x0 + W - 2, bt + 1, 1, Hb - 2, sk.d); rect(x0 + 1, by - 3, W - 2, 2, sk.d);   // one light from the top left
    bands.forEach(function (bx) { rect(bx, bt, bw, Hb, INK); rect(bx + 1, bt + 1, bw - 2, Hb - 2, bm); rect(bx + 1, bt + 1, 1, Hb - 2, bl); rect(bx + bw - 2, bt + 1, 1, Hb - 2, sk.bd);
      for (var ry = bt + 4; ry < by - 3; ry += Math.max(5, R(7 * s))) rect(bx + 2, ry, Math.max(1, bw - 4), 2, bl); });
    var cw = Math.max(5, R(7 * s)); [x0, x0 + W - cw].forEach(function (qx) { rect(qx, by - cw, cw, cw, INK); rect(qx + 1, by - cw + 1, cw - 2, cw - 2, sk.tm); rect(qx + 1, by - cw + 1, cw - 2, 1, sk.tl); });
    /* lid */
    for (var j = 0; j < Hl; j++) { var ins = j < 3 * s ? R((3 * s - j) * 1.3) : 0; rect(x0 + ins, lt + j, W - 2 * ins, 1, INK);
      if (j > 0 && j < Hl - 1) { var lc = j < 4 * s ? sk.h : sk.kind === 'crystal' ? (j % 5 === 0 ? sk.l : sk.m) : (j % 6 === 0 ? sk.d : j % 6 === 1 ? sk.l : sk.m); rect(x0 + ins + 1, lt + j, W - 2 * ins - 2, 1, lc); } }
    bands.forEach(function (bx) { rect(bx, lt + 1, bw, Hl - 1, INK); rect(bx + 1, lt + 2, bw - 2, Hl - 3, bm); rect(bx + 1, lt + 2, 1, Hl - 3, bl); });
    rect(x0 + 1, bt - 3, W - 2, 3, sk.td); rect(x0 + 1, bt - 3, W - 2, 1, sk.tl); rect(x0 + 1, bt - 2, W - 2, 1, sk.tm);
    if (sk.n === 'RUBY') { var ex = x0 + W / 2, ey = lt + Hl * 0.45; disc(ex, ey, 6 * s, INK, undefined, 0.75); disc(ex, ey, 5 * s, '#E0A22A', undefined, 0.7); disc(ex, ey, 3.6 * s, '#FF2A48', undefined, 0.8); disc(ex - 1, ey - 1, 1.2 * s, '#FFD0D8'); }
    /* the gap and the glow leaking out */
    var gl = fx.glow || 0; if (gl > 0) { rect(x0 + 2, bt - 1, W - 4, 1, mix(sk.glow, '#FFFFFF', gl * 0.6)); }
    /* lock plate */
    var lw = R(14 * s), lh = R(17 * s), lx = R(x0 + W / 2 - lw / 2), ly = bt - R(4 * s); rect(lx, ly, lw, lh, INK); rect(lx + 1, ly + 1, lw - 2, lh - 2, sk.tm); rect(lx + 1, ly + 1, lw - 2, 1, sk.tl); rect(lx + 1, ly + lh - 3, lw - 2, 2, sk.td);
    var kc = gl > 0 ? mix(sk.glow, '#FFFFFF', gl * 0.5) : INK; rect(x0 + W / 2 - 2 * s, ly + 4 * s, 4 * s, 4 * s, kc); rect(x0 + W / 2 - s, ly + 8 * s, 2 * s, 5 * s, kc);
    /* scorch */
    if (fx.scorch) { var rr = rng(fx.seed + 5); for (var i = 0; i < 5; i++) { var sx = x0 + 6 + rr() * (W - 12), sy = lt + 3 + rr() * (Hl + Hb - 8); disc(sx, sy, (2 + rr() * 3) * s, '#140A08', 0.55, 0.7); } }
    /* cracks: dark split, the light inside showing through */
    var nc = fx.cracks || 0; for (i = 0; i < Math.min(nc, CRACKS.length); i++) { var P = CRACKS[i].map(function (q) { return [x0 + q[0] * W, lt + q[1] * (Hl + Hb)]; });
      var cg = fx.crackGlow || 0; if (cg > 0) { X.globalAlpha = 0.35 * cg; poly(P, R(5 * s), '#6AD0FF'); X.globalAlpha = 1; }
      poly(P, Math.max(2, R(2 * s)), INK); if (cg > 0) poly(P, Math.max(1, R(s)), mix('#4FC3FF', '#F4FDFF', cg)); }
    /* sparks crawling along the bands */
    if (fx.sparks) { for (i = 0; i < fx.sparks; i++) { var bx = bands[i % 2] + bw / 2, yy = lt + ((t * (0.09 + 0.03 * (i % 3)) + i * 23) % (Hb + Hl)), jx = (hash(i, Math.floor(t / 60)) - 0.5) * 4;
      X.fillStyle = rgba('#4FC3FF', 0.5); X.fillRect(R(bx + jx - 2), R(yy - 2), 4, 4); rect(bx + jx - 1, yy - 1, 2, 2, '#EAF8FF'); } }
    return { x: x0, y: lt, w: W, h: Hl + Hb, top: lt };
  }

  /* ------------------------------------------------ THE LIGHTNING CHEST (careful pixel shading: one light top-left, depth, a dark outline) */
  var GLYPH = [[0.60, 0.02], [0.24, 0.56], [0.47, 0.56], [0.34, 0.98], [0.80, 0.40], [0.55, 0.40], [0.74, 0.02]];
  var FR = { m: '#1E2152', l: '#3A4290', d: '#0E0F2E', e: '#86DCFF' }, ST = { m: '#9AAAD8', l: '#E4EEFF', d: '#4A5688' };
  function ringPts(cx, cy, rx, ry, t, front, seed) {
    var out = [], tick = Math.floor(t / 70), seg = [];
    for (var a = 0; a <= 6.2832 + 0.01; a += 0.11) { var sn = Math.sin(a), isF = sn >= 0; if (isF !== front) { if (seg.length > 1) out.push(seg); seg = []; continue; }
      var gap = hash(Math.floor((a + t / 600) * 3), tick + seed) < 0.16; if (gap) { if (seg.length > 1) out.push(seg); seg = []; continue; }
      var j = (hash(R(a * 100), tick) - 0.5) * 4; seg.push([cx + Math.cos(a) * (rx + j), cy + sn * (ry + j * 0.4)]); }
    if (seg.length > 1) out.push(seg); return out;
  }
  function drawRing(cx, cy, rx, ry, t, front, a) {
    ringPts(cx, cy, rx, ry, t, front, 3).forEach(function (sg) { X.globalAlpha = 0.5 * a; poly(sg, 7, BOLT.glow); X.globalAlpha = a; poly(sg, 3, BOLT.mid); poly(sg, 1, BOLT.core); X.globalAlpha = 1; });
  }
  function lightningChest(cx, by, s, t, pop) {
    var W = R(70 * s), Hb = R(34 * s), Hl = R(20 * s), x0 = R(cx - W / 2), bt = by - Hb, lt = bt - Hl, f = Math.max(5, R(4.4 * s)), fl = Math.floor(t / 90);
    var ringY = by - 2, rx = W * 0.78, ry = Math.max(9, R(7 * s));
    drawRing(cx, ringY, rx, ry, t, false, 0.9);
    /* body frame */
    rect(x0, bt, W, Hb, INK); rect(x0 + 1, bt + 1, W - 2, Hb - 2, FR.m); rect(x0 + 1, bt + 1, W - 2, 1, FR.e); rect(x0 + 1, bt + 2, W - 2, 1, FR.l); rect(x0 + 1, bt + 1, 2, Hb - 2, FR.l); rect(x0 + W - 3, bt + 1, 2, Hb - 2, FR.d); rect(x0 + 1, by - 3, W - 2, 2, FR.d);
    /* the storm-glass panel */
    var gx = x0 + f, gy = bt + 4, gw = W - 2 * f, gh = Hb - 9; rect(gx - 1, gy - 1, gw + 2, gh + 2, INK);
    var GB = ['#6A5CF0', '#5848D6', '#4838B8', '#38289A', '#2A1E7C', '#20175E'];
    for (var y = 0; y < gh; y++) rect(gx, gy + y, gw, 1, GB[Math.min(GB.length - 1, Math.floor(y / gh * GB.length))]);
    X.save(); X.beginPath(); X.rect(gx, gy, gw, gh); X.clip();
    for (var i = 0; i < 6; i++) { var px = gx + ((i * 31 + t * (0.012 + i * 0.003)) % (gw + 30)) - 15, py = gy + 6 + (i * 13) % (gh - 8); disc(px, py, 7 + (i % 3) * 3, i % 2 ? '#3A2C98' : '#5242C4', 0.7, 0.55); }
    /* the trapped bolt: a big glyph, flickering */
    var jit = (hash(fl, 1) - 0.5) * 2, bright = 0.75 + 0.25 * hash(fl, 2), gcx = gx + gw / 2 + jit, G = GLYPH.map(function (q) { return [gx + (q[0] - 0.5) * gh * 1.25 + gw / 2 + jit, gy + 1 + q[1] * (gh - 2)]; });
    var gc = [gcx, gy + gh / 2]; disc(gc[0], gc[1], gh * 0.62, '#6AD0FF', 0.22 + 0.1 * bright, 1); disc(gc[0], gc[1], gh * 0.4, '#9FE8FF', 0.25 + 0.1 * bright, 1);
    X.globalAlpha = 0.45 * bright; fillPoly(scalePoly(G, 1.55, gc[0], gc[1]), BOLT.glow); X.globalAlpha = 0.8; fillPoly(scalePoly(G, 1.2, gc[0], gc[1]), BOLT.mid); X.globalAlpha = 1;
    fillPoly(G, bright > 0.82 ? '#F4FDFF' : '#BFEAFF');
    for (i = 0; i < 3; i++) if (hash(fl, i + 20) < 0.6) { var e = G[[0, 3, 4][i]], tx = i === 1 ? gx + 3 : i === 2 ? gx + gw - 3 : gx + gw * hash(fl, 30); var ty = i === 0 ? gy : gy + gh * hash(fl, i + 40);
      drawBolt(boltPath(e[0], e[1], tx, ty, fl * 7 + i, 4, 4), 2, 0.9); }
    X.restore();
    /* glass sheen: two diagonal strips (the light is top-left) */
    for (y = 0; y < gh; y++) { var sx = gx + 4 + (gh - y) * 0.55; X.fillStyle = 'rgba(214,236,255,0.30)'; X.fillRect(R(sx), gy + y, 3, 1); X.fillRect(R(sx + 6), gy + y, 1, 1); }
    /* rivets, corner brackets */
    for (var rx2 = x0 + f + 4; rx2 < x0 + W - f - 2; rx2 += 9) { rect(rx2, bt + Hb - 4, 2, 2, ST.m); }
    var cb = Math.max(9, R(8 * s)); [[x0, bt, 1, 1], [x0 + W, bt, -1, 1], [x0, by, 1, -1], [x0 + W, by, -1, -1]].forEach(function (c) {
      var bx = c[2] > 0 ? c[0] - 1 : c[0] - cb + 1, byy = c[3] > 0 ? c[1] - 1 : c[1] - cb + 1; rect(bx, byy, cb, cb, INK);
      rect(bx + 1, byy + 1, cb - 2, cb - 2, ST.m); rect(bx + 1, byy + 1, cb - 2, 1, ST.l); rect(bx + 1, byy + 1, 1, cb - 2, ST.l); rect(bx + cb - 2, byy + 1, 1, cb - 2, ST.d); rect(bx + 1, byy + cb - 2, cb - 2, 1, ST.d);
      rect(bx + cb / 2 - 1, byy + cb / 2 - 1, 3, 3, '#4FC3FF'); rect(bx + cb / 2 - 1, byy + cb / 2 - 1, 1, 1, '#FFFFFF'); });
    /* lid: domed frame with a glass strip */
    for (var j = 0; j < Hl; j++) { var ins = j < 10 ? [18, 12, 9, 6, 4, 3, 2, 1, 1, 0][j] : 0; rect(x0 + ins, lt + j, W - 2 * ins, 1, INK);
      if (j > 0 && j < Hl - 1) { rect(x0 + ins + 1, lt + j, W - 2 * ins - 2, 1, j < 3 ? FR.e : j < 5 ? FR.l : FR.m); rect(x0 + ins + 1, lt + j, 2, 1, FR.l); rect(x0 + W - ins - 3, lt + j, 2, 1, FR.d); } }
    var sy0 = lt + 10, sh = Hl - 15; rect(gx - 1, sy0 - 1, gw + 2, sh + 2, INK); for (y = 0; y < sh; y++) rect(gx, sy0 + y, gw, 1, ['#8A7CFF', '#6A5CF0', '#5848D6', '#4838B8'][Math.min(3, Math.floor(y / sh * 4))]);
    X.save(); X.beginPath(); X.rect(gx, sy0, gw, sh); X.clip(); var lb = boltPath(gx, sy0 + sh / 2, gx + gw, sy0 + sh / 2, fl * 3 + 1, 9, 3); drawBolt(lb, 2, 0.85); X.restore();
    for (y = 0; y < sh; y++) { X.fillStyle = 'rgba(214,236,255,0.28)'; X.fillRect(R(gx + 6 + (sh - y) * 0.6), sy0 + y, 3, 1); }
    /* rim band */
    rect(x0 - 2, bt - 6, W + 4, 8, INK); rect(x0 - 1, bt - 5, W + 2, 6, ST.m); rect(x0 - 1, bt - 5, W + 2, 1, '#FFFFFF'); rect(x0 - 1, bt - 4, W + 2, 1, ST.l); rect(x0 - 1, bt, W + 2, 1, ST.d);
    /* the lock: a steel shield with a bolt in it */
    var lw = R(13 * s), lh = R(16 * s), lx = R(cx - lw / 2), ly = bt - lh + R(3 * s); var SH = [[lx, ly], [lx + lw, ly], [lx + lw, ly + lh * 0.6], [lx + lw / 2, ly + lh], [lx, ly + lh * 0.6]];
    fillPoly(scalePoly(SH, 1.12, lx + lw / 2, ly + lh / 2), INK); fillPoly(SH, ST.m); fillPoly([[lx + 1, ly + 1], [lx + lw - 1, ly + 1], [lx + lw - 1, ly + 3], [lx + 1, ly + 3]], ST.l);
    var LG = GLYPH.map(function (q) { return [lx + lw * 0.18 + q[0] * lw * 0.64, ly + 3 + q[1] * lh * 0.72]; }); X.globalAlpha = 0.6; fillPoly(scalePoly(LG, 1.4, lx + lw / 2, ly + lh * 0.4), '#4FC3FF'); X.globalAlpha = 1; fillPoly(LG, '#F4FDFF');
    /* lightning rods on the lid corners, an arc jumping between their tips */
    var rods = [[x0 + 14, lt + 2], [x0 + W - 14, lt + 2]], rh = R(11 * s);
    rods.forEach(function (r) { rect(r[0] - 2, r[1] - rh, 4, rh, INK); rect(r[0] - 1, r[1] - rh + 1, 2, rh - 1, ST.m); rect(r[0] - 1, r[1] - rh + 1, 1, rh - 1, ST.l);
      disc(r[0], r[1] - rh - 2, 5, BOLT.glow, 0.5); disc(r[0], r[1] - rh - 2, 3.4, INK); disc(r[0], r[1] - rh - 2, 2.6, BOLT.mid); disc(r[0] - 1, r[1] - rh - 3, 1.2, '#FFFFFF'); });
    if (hash(Math.floor(t / 110), 5) < 0.55) drawBolt(boltPath(rods[0][0], rods[0][1] - rh - 2, rods[1][0], rods[1][1] - rh - 2, Math.floor(t / 110), 8, 7), 2, 0.95);
    /* arcs crawling on the frame */
    for (i = 0; i < 2; i++) { var ph = ((t / 700 + i * 0.5) % 1), ex = x0 + ph * W, ey = i ? by - 1 : bt - 2; if (hash(Math.floor(t / 80), i + 60) < 0.7) drawBolt(boltPath(ex - 10, ey, ex + 10, ey + (i ? -6 : 6), Math.floor(t / 80) + i, 4, 3), 1, 0.9); }
    drawRing(cx, ringY, rx, ry, t, true, 1);
    return { x: x0 - 8, y: lt - rh - 8, w: W + 16, h: Hl + Hb + rh + 8 };
  }

  /* ------------------------------------------------ brief 099a: THE HOST CONTRACT */
  function hostSetup(S) {
    var H = S.host; S.cx = 330; S.cby = 262; S.kw = 1; S.hw = 70; S.hh = 54;
    if (!H) return;
    var k = H.space === 'screen' ? 0.5 : 1, P = H.chestPos || { x: 330, y: 262, scale: 1 };
    S.hk = k; S.cx = R(P.x * k); S.cby = R(P.y * k); S.hs = P.scale || 1;
    /* measure the host's chest once (its box at the start scale), so cracks, bolts, halos and the burst fit it */
    var c = document.createElement('canvas'); c.width = 480; c.height = 400; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    try { g.save(); g.scale(k, k); H.chest(g, 240 / k, 360 / k, S.hs, 0, 'closed'); g.restore(); } catch (e) { ERR.push('host.chest: ' + e.message); }
    var d = g.getImageData(0, 0, 480, 400).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (var y = 0; y < 400; y++) for (var x = 0; x < 480; x++) if (d[(y * 480 + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0) { S.hw = Math.max(16, x1 - x0 + 1); S.hh = Math.max(12, 360 - y0); S.hdx = (x0 + x1) / 2 - 240; }
    S.kw = clamp(S.hw / 70, 0.35, 3);
  }
  /* host calls in art px: with space 'screen' the ctx is scaled by 0.5 and the host's own coordinates are screen px */
  function hostCall(S, fn) { var H = S.host, k = S.hk || 1; X.save(); if (k !== 1) X.scale(k, k); try { fn(H, 1 / k); } catch (e) { ERR.push('host: ' + e.message); } X.restore(); }
  function hostChest(S, cx, by, sc, t) { hostCall(S, function (H, u) { H.chest(X, cx * u, by * u, S.hs * sc, t, 'closed'); });
    var W = S.hw * sc, Hh = S.hh * sc, x0 = cx + (S.hdx || 0) * sc - W / 2; return { x: x0, y: by - Hh, w: W, h: Hh, top: by - Hh }; }
  /* the storm's marks ON the host's chest: glowing cracks across its box, sparks crawling on its edges */
  function hostMarks(b, t, fx) {
    var nc = fx.cracks || 0, cg = fx.crackGlow || 0, th = Math.max(1, R(b.w / 40));
    for (var i = 0; i < Math.min(nc, CRACKS.length); i++) { var P = CRACKS[i].map(function (q) { return [b.x + q[0] * b.w, b.y + q[1] * b.h]; });
      if (cg > 0) { X.globalAlpha = 0.4 * cg; poly(P, th * 4 + 1, '#6AD0FF'); X.globalAlpha = 1; } poly(P, th + 1, INK); if (cg > 0) poly(P, th, mix('#4FC3FF', '#F4FDFF', cg)); }
    for (i = 0; i < (fx.sparks || 0); i++) { var u = ((t * (0.0006 + 0.0002 * (i % 3)) + i * 0.29) % 1), side = i % 2, ex = side ? b.x + b.w : b.x, ey = b.y + u * b.h, jx = (hash(i, Math.floor(t / 60)) - 0.5) * 4;
      X.fillStyle = rgba('#4FC3FF', 0.5); X.fillRect(R(ex + jx - 2), R(ey - 2), 4, 4); rect(ex + jx - 1, ey - 1, 2, 2, '#EAF8FF'); }
    if (fx.tint > 0) { X.globalCompositeOperation = 'lighter'; disc(b.x + b.w / 2, b.y + b.h / 2, b.w * 0.6, '#4FC3FF', 0.35 * fx.tint, b.h / b.w); X.globalCompositeOperation = 'source-over'; }
  }

  /* ------------------------------------------------ brief 099a: THE LIGHTNING CHEST as a MODEL (chests.js 'lightning' A, sculpt kit) + its LIVE storm */
  function hasModel() { return !!(window.CHESTS && CHESTS._models && CHESTS._models['lightning/A']); }
  var LBAKE = null; function modelW() { if (!LBAKE && hasModel()) LBAKE = CHESTS.info('lightning', 'A'); return LBAKE ? LBAKE.w : 218; }
  function clipQuad(Q) { X.beginPath(); X.moveTo(R(Q[0].x), R(Q[0].y)); for (var i = 1; i < 4; i++) X.lineTo(R(Q[i].x), R(Q[i].y)); X.closePath(); X.clip(); }
  /* the trapped bolt: branching, white-blue core, violet glow, a new shape every 80 ms, inside the pane Q */
  function trapped(Q, t, a, seed, w) {
    var fl = Math.floor(t / 80), x0 = Math.min(Q[0].x, Q[3].x), x1 = Math.max(Q[1].x, Q[2].x), yT = (Q[0].y + Q[1].y) / 2, yB = (Q[2].y + Q[3].y) / 2, cx = (x0 + x1) / 2, cy = (yT + yB) / 2, pw = x1 - x0, ph = yB - yT;
    X.save(); clipQuad(Q); X.globalCompositeOperation = 'lighter';
    disc(cx, cy, Math.max(pw, ph) * 0.55, '#6A4CFF', 0.28 * a, ph / Math.max(pw, ph) * 1.2); disc(cx, cy, Math.max(pw, ph) * 0.32, '#4FC3FF', (0.18 + 0.12 * hash(fl, 3)) * a, 0.9);
    var tx = cx + (hash(fl, seed) - 0.5) * pw * 0.5, bx = cx + (hash(fl, seed + 1) - 0.5) * pw * 0.6;
    var B = boltPath(tx, yT - 2, bx, yB + 2, fl * 11 + seed, 6, Math.max(3, pw * 0.12)); drawBolt(B, w, a * (0.8 + 0.2 * hash(fl, 4)));
    for (var i = 0; i < 2; i++) if (hash(fl, seed + 10 + i) < 0.75) { var e = B.pts[2 + i * 2], ex = i ? x1 + 2 : x0 - 2, ey = yT + ph * hash(fl, seed + 20 + i); drawBolt(boltPath(e[0], e[1], ex, ey, fl * 5 + i + seed, 4, 3), Math.max(1, w - 1), a * 0.9); }
    X.globalCompositeOperation = 'source-over';
    /* the glass in front of it: two reflection streaks (light top-left) */
    X.fillStyle = 'rgba(220,232,255,0.22)'; for (var y = 0; y < ph + 4; y++) { var sx = x0 + pw * 0.12 + (ph - y) * 0.7; X.fillRect(R(sx), R(yT + y), Math.max(2, R(pw * 0.05)), 1); X.fillRect(R(sx + pw * 0.1), R(yT + y), 1, 1); }
    X.restore();
  }
  /* brief 101: THE TRAPPED BOLT, FAT and on the chest's own art grid (m canvas px per art px): one bold zigzag from the top of the pane to the
     bottom, a 2-art-px WHITE-BLUE core, a 1-art-px blue rim each side, a violet glow 2 art px beyond that; a new shape every 120 ms, a fork on
     some shapes. Readable as "a bolt in a glass box" even at fight size (m = 1: the core is 4 screen px). */
  function fatBolt(A, t, a) {
    var m = A._m, Q = [A.gf0, A.gf1, A.gf2, A.gf3], gx0 = Q[0].x, gy0 = Q[0].y, gw = R((Q[1].x - Q[0].x) / m), gh = R((Q[3].y - Q[0].y) / m), fl = Math.floor(t / 120);
    if (gw < 6 || gh < 4) return;
    var cxA = gw / 2, pts = [[R(cxA + (hash(fl, 1) - 0.5) * gw * 0.3), 0]], segs = 3, amp = Math.max(3, gw * 0.18);
    for (var i = 1; i < segs; i++) pts.push([R(cxA + (i % 2 ? 1 : -1) * amp * (0.7 + 0.5 * hash(fl, i + 2))), R(gh * i / segs)]);
    pts.push([R(cxA + (hash(fl, 9) - 0.5) * gw * 0.3), gh]);
    var cells = {}, fork = hash(fl, 11) < 0.55 ? [pts[1], [pts[1][0] + (pts[1][0] < cxA ? -1 : 1) * R(gw * 0.3), gh]] : null;
    function seg(p0, p1, rad, lvl) { var n = Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1])) * 2; for (var j = 0; j <= n; j++) { var u = n ? j / n : 0, x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u;
      for (var dx = -rad; dx <= rad; dx++) for (var dy = -rad; dy <= rad; dy++) { var v = Math.max(Math.abs(dx), Math.abs(dy)) + lvl, k = Math.floor(x + 0.5 + dx) + ',' + Math.floor(y + 0.5 + dy); if (cells[k] === undefined || cells[k] > v) cells[k] = v; } } }
    for (i = 1; i < pts.length; i++) seg(pts[i - 1], pts[i], 3, 0);
    if (fork) seg(fork[0], fork[1], 2, 1);
    /* cells: value = distance from the centre line (square brush): 0-1 core (3 art px wide), 2 blue rim, 3 violet glow */
    var cols = ['#F4FDFF', '#F4FDFF', '#4FC3FF', '#8A4CFF'], bright = 0.8 + 0.2 * hash(fl, 4);
    X.save(); X.beginPath(); X.rect(gx0, gy0, gw * m, gh * m); X.clip();
    X.globalCompositeOperation = 'lighter'; X.fillStyle = rgba('#6A4CFF', 0.32 * a); X.fillRect(gx0, gy0, gw * m, gh * m); X.globalCompositeOperation = 'source-over';
    [3, 2, 1].forEach(function (lv) { X.globalAlpha = (lv === 3 ? 0.75 : 1) * a * bright; X.fillStyle = cols[lv]; Object.keys(cells).forEach(function (k) { var v = cells[k], tier = v <= 1 ? 1 : v === 2 ? 2 : 3; if (tier !== lv) return; var c2 = k.split(','); X.fillRect(gx0 + (+c2[0]) * m, gy0 + (+c2[1]) * m, m, m); }); });
    X.globalAlpha = 1; X.restore();
  }
  /* o: { ring (default true), halo (default true), a (strength 0..1) } */
  function lightningModel(cx, by, sc, t, o) {
    o = o || {}; var a = o.a === undefined ? 1 : o.a, mw = modelW() * sc, rx = mw * 0.56, ry = Math.max(6, R(mw * 0.09)), ringOn = o.ring !== false;
    if (!hasModel()) return lightningChest(cx, by, sc * 218 / 70, t);
    var A = CHESTS.anchors('lightning', 'A', cx, by, sc, 'closed'), w = Math.max(1, R(sc * 5));
    if (o.halo !== false) { var pul = 0.85 + 0.15 * Math.sin(t / 160), hc = A.core || { x: cx, y: by - mw * 0.3 }; [[1, 0.10], [0.75, 0.13], [0.5, 0.18]].forEach(function (q) { disc(hc.x, hc.y, mw * 0.62 * q[0] * pul, '#5A3CFF', q[1] * a, 0.9); }); }
    if (ringOn) drawRing(cx, by - 1, rx, ry, t, false, 0.9 * a);
    CHESTS.draw(X === XMAIN ? XP : X, 'lightning', 'A', cx, by, sc, t, 'closed', { noShadow: true });
    if (A.gf0) { if (A._m) fatBolt(A, t, a); else trapped([A.gf0, A.gf1, A.gf2, A.gf3], t, a, 1, w); }
    if (A.gs0) trapped([A.gs0, A.gs1, A.gs2, A.gs3], t + 37, 0.7 * a, 7, Math.max(1, w - 1));
    /* the rods: an arc jumps between the orbs */
    if (A.rodL && A.rodR) { var rt = Math.floor(t / 110); [A.rodL, A.rodR].forEach(function (r, i) { X.globalCompositeOperation = 'lighter'; disc(r.x, r.y, Math.max(3, mw * 0.05), '#6A4CFF', 0.5 * a); disc(r.x, r.y, Math.max(2, mw * 0.025), '#BFEAFF', 0.6 * a * (0.6 + 0.4 * hash(rt, i))); X.globalCompositeOperation = 'source-over'; });
      if (hash(rt, 5) < 0.6) drawBolt(boltPath(A.rodL.x, A.rodL.y, A.rodR.x, A.rodR.y, rt, 8, Math.max(3, mw * 0.05)), Math.max(1, w - 1), 0.95 * a); }
    /* arcs crawling along the base rail and the lid seam */
    var bx = A._box; for (var i = 0; i < 2; i++) { var ph = ((t / 700 + i * 0.5) % 1), ex = bx.x + bx.w * (0.1 + 0.8 * ph), ey = i ? by - mw * 0.03 : (A.gf0 ? A.gf0.y : by - mw * 0.4) - 2;
      if (hash(Math.floor(t / 80), i + 60) < 0.7) drawBolt(boltPath(ex - mw * 0.06, ey, ex + mw * 0.06, ey + (i ? -1 : 1) * mw * 0.03, Math.floor(t / 80) + i, 4, 3), 1, 0.9 * a); }
    if (ringOn) drawRing(cx, by - 1, rx, ry, t, true, a);
    return { x: bx.x, y: bx.y, w: bx.w, h: bx.h, top: bx.y };
  }

  /* ------------------------------------------------ brief 099a: the old chest, the snapshot, and the BURST (its planks and bands fly off) */
  function liftAt(S, t) { var k = count(S, t); return S.v !== 'climb' && k >= 3 ? eo((t - S.st[2]) / 420) * 26 * S.kw : 0; }
  function oldChest(S, t, cx, by, cs, fx) {
    var sq = fx.noSquash ? null : squashAt(S, t); if (sq) { X.save(); X.translate(cx, by); X.scale(sq[0], sq[1]); X.translate(-cx, -by); }
    try {
      if (S.host) { var b = hostChest(S, cx + (fx.jx || 0), by, S.v === 'climb' ? cs : stepScale(S, t), t); hostMarks(b, t, fx); return b; }   // hosted: the host's pixel chest in whole steps (1 / 1.5 / 2 = 2 / 3 / 4 px)
      var skin = S.v === 'climb' ? SKINS[Math.min(count(S, t), 4)] : SKINS[0]; return box(cx, by, cs, skin, fx);
    } finally { if (sq) X.restore(); }
  }
  var FULL = function (S) { return { t: S.fin, seed: S.seed, scorch: true, cracks: 5, crackGlow: 1, bandGlow: 1, glow: 1, tint: 1 }; };
  function snapshot(S) {
    if (S.snap) return S.snap;
    var c = document.createElement('canvas'); c.width = 420; c.height = 360; var g = c.getContext('2d'), keep = X; g.imageSmoothingEnabled = false; X = g;
    var cs = scaleAt(S, S.fin); oldChest(S, S.fin, 210, 320, cs, FULL(S)); X = keep;
    var d = g.getImageData(0, 0, 420, 360).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (var y = 0; y < 360; y++) for (var x = 0; x < 420; x++) if (d[(y * 420 + x) * 4 + 3] > 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < x0) { x0 = 180; x1 = 240; y0 = 270; y1 = 320; }
    /* brief 101: the burst is REAL PLANKS and BANDS (not cut-outs, not specks): 9 planks (7-8 art px long, 3 thick) in the chest's own wood tones,
       5 iron/gold bands (5-6 long, 2 thick) with a rivet, 2 corner brackets; drawn on the chest's art grid (g canvas px per art px), outlined, spinning,
       bouncing on the deck, fading out from 600 to 1000 ms. Colours sampled from the old chest itself (most common mid tone = wood, the brightest
       saturated common tone = band metal, the darkest = ink). */
    /* the palette from a CLEAN copy (no cracks, no storm tint) */
    var c2 = document.createElement('canvas'); c2.width = 420; c2.height = 360; var g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = false; X = g2;
    try { oldChest(S, S.fin, 210, 320, cs, { t: S.fin, seed: S.seed, noSquash: true }); } finally { X = keep; }
    d = g2.getImageData(0, 0, 420, 360).data;
    var hist = {}; for (var i2 = 0; i2 < d.length; i2 += 4) { if (d[i2 + 3] < 200) continue; var key = (d[i2] << 16) | (d[i2 + 1] << 8) | d[i2 + 2]; hist[key] = (hist[key] || 0) + 1; }
    var cols0 = Object.keys(hist).map(function (k2) { k2 = +k2; var r0 = (k2 >> 16) & 255, g0 = (k2 >> 8) & 255, b0 = k2 & 255; return { c: '#' + ('00000' + k2.toString(16)).slice(-6), n: hist[k2], l: 0.3 * r0 + 0.59 * g0 + 0.11 * b0, s: Math.max(r0, g0, b0) - Math.min(r0, g0, b0) }; }).sort(function (a, b) { return b.n - a.n; });
    var mids = cols0.filter(function (q) { return q.l > 40 && q.l < 150; }), wood = mids[0] || { c: '#6B4428', l: 90 }, woodL = mids.filter(function (q) { return q.l > wood.l + 12 && q.l < wood.l + 70; })[0] || { c: '#86592C' };
    var metal = cols0.filter(function (q) { return q.l > wood.l + 40 && q.s > 60 && q.n > 6; })[0] || { c: '#D9961E' }, metalL = cols0.filter(function (q) { return q.l > metal.l + 25 && q.n > 2; })[0] || { c: '#FFE680' };
    var ink = cols0.filter(function (q) { return q.l < 30 && q.n > 6; })[0] || { c: INK };
    var rr = rng(S.seed + 404), W = x1 - x0 + 1, H = y1 - y0 + 1, P = [], gp = S.host ? Math.max(1, R((S.hs || 1) * STEPS[2])) : 2;
    var lift = liftAt(S, S.fin), ccx = 210, ccy = y0 + H / 2;
    for (var n = 0; n < 16; n++) { var kind = n < 9 ? 'plank' : n < 14 ? 'band' : 'bracket', len = kind === 'plank' ? 7 + Math.floor(rr() * 2) : kind === 'band' ? 5 + Math.floor(rr() * 2) : 2;
      var hx = x0 + W * (0.1 + 0.8 * rr()), hy = y0 + H * (0.15 + 0.75 * rr()), dx = hx - ccx, dy = hy - ccy, L = Math.hypot(dx, dy) || 1, sp = 200 + rr() * 220;
      P.push({ kind: kind, len: len, th: kind === 'plank' ? 3 : 2, g: gp, sh: 2 * gp, x: S.cx + hx - 210, y: S.cby - lift + hy - 320, a0: rr() * 3.14, vx: dx / L * sp + (rr() - 0.5) * 80, vy: dy / L * sp * 0.5 - 180 - rr() * 160,
        sp: (rr() < 0.5 ? -1 : 1) * (6 + rr() * 12), floor: S.cby + 2 + rr() * 14 * S.kw,
        c: kind === 'plank' ? [wood.c, woodL.c] : [metal.c, metalL.c] }); }
    S.snap = { c: c, P: P, w: W, h: H, ink: ink.c }; return S.snap;
  }
  /* each piece is simulated from the burst (fixed 1/120 s steps: the same ms gives the same frame) */
  function pieceAt(p, ms) {
    var x = p.x, y = p.y, vx = p.vx, vy = p.vy, a = p.a0 || 0, sp = p.sp, n = Math.floor(ms / 8.333), bounces = 0;
    for (var i = 0; i < n; i++) { var dt = 1 / 120; vy += 900 * dt; x += vx * dt; y += vy * dt; a += sp * dt;
      if (y + p.sh * 0.3 > p.floor && vy > 0) { y = p.floor - p.sh * 0.3; if (bounces < 2) { vy *= -0.32; vx *= 0.55; sp *= 0.5; bounces++; } else { vy = 0; vx *= 0.8; sp *= 0.7; } } }
    if (bounces >= 2) a = Math.round(a / (Math.PI / 2)) * (Math.PI / 2);   // at rest it lies flat (or on its end), on the grid
    return { x: x, y: y, a: a, rest: bounces >= 2 };
  }
  /* one piece on its art grid: cells of g canvas px along the rotated bar, ink outline around, a lit top row, a rivet on bands */
  function drawPiece(p, q, cols, ink) {
    var g = p.g, ca = Math.cos(q.a), sa = Math.sin(q.a), cells = {}, ox = Math.floor(q.x / g), oy = Math.floor(q.y / g), L = p.len, th = p.th || 2;
    for (var u = -L / 2 + 0.25; u < L / 2; u += 0.5) for (var v = -th / 2 + 0.25; v < th / 2; v += 0.5) { var cx = Math.floor(u * ca - v * sa + 0.5), cy = Math.floor(u * sa + v * ca + 0.5), k = cx + ',' + cy; if (!(k in cells) || v < cells[k]) cells[k] = v; }
    var keys = Object.keys(cells); X.fillStyle = ink;
    keys.forEach(function (k) { var a = k.split(','), cx = +a[0], cy = +a[1]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!((cx + d[0]) + ',' + (cy + d[1]) in cells)) X.fillRect((ox + cx + d[0]) * g, (oy + cy + d[1]) * g, g, g); }); });
    keys.forEach(function (k) { var a = k.split(','), cx = +a[0], cy = +a[1], top = !(cx + ',' + (cy - 1) in cells); X.fillStyle = top ? cols[1] : cols[0]; X.fillRect((ox + cx) * g, (oy + cy) * g, g, g); });
    if (p.kind !== 'plank') { X.fillStyle = cols[1]; X.fillRect(ox * g, oy * g, g, g); }
  }
  function burst(S, after) {
    var sn = snapshot(S); if (after > 1000) return;
    var fade = after < 600 ? 1 : 1 - (after - 600) / 400;
    sn.P.forEach(function (p, i) { var q = pieceAt(p, after); X.globalAlpha = fade;
      drawPiece(p, q, after < 110 ? ['#8FD8FF', '#EAF8FF'] : p.c, after < 110 ? '#2A1E6A' : sn.ink); X.globalAlpha = 1; });
  }

  /* ------------------------------------------------ one frame */
  function capPose(S, t, k) {
    var fin = S.fin !== null && t >= S.fin, last = k > 0 ? t - S.st[k - 1] : 1e9, me0 = me;
    if (fin && t >= S.fin + FLASH + HOLD + 200) { var vl = me0 ? Math.max(1, PEOPLE.len(me0, 'victory')) : 8; return { anim: 'victory', tick: Math.min(vl - 1, Math.floor((t - S.fin - FLASH - HOLD - 200) / 100)) }; }
    if (S.v === 'tap' && last < 300) return { anim: 'cast', tick: Math.min((me0 ? PEOPLE.len(me0, 'cast') : 4) - 1, Math.floor(last / 90)) };
    if (last < 260 || (fin && t < S.fin + FLASH + HOLD + 200)) return { anim: 'crouch', tick: 0 };
    return { anim: 'idle', tick: Math.floor(t / 100) % Math.max(1, me0 ? PEOPLE.len(me0, 'idle') : 1) };
  }
  function shakeOf(S, t) {
    var ev = S.st.map(function (s, k) { return [s, 4 + 5 * k / Math.max(1, S.N - 1)]; }); if (S.fin !== null) ev.push([S.fin, 10], [S.fin + FLASH, 8]);
    var dx = 0, dy = 0; ev.forEach(function (e, i) { var d = 80 + hash(S.seed + i, 11) * 70, a = t - e[0] - d; if (a < 0 || a > 300) return; var amp = e[1] * (1 - a / 300), b = Math.floor(a / 33);
      dx += (hash(b + i * 50, 1) - 0.5) * 2 * amp; dy += (hash(b + i * 50, 2) - 0.5) * 2 * amp; });
    return [R(clamp(dx, -10, 10)), R(clamp(dy, -10, 10))];
  }
  /* the Lightning chest's size: standalone 112 art px wide (as before); hosted 2x the host's chest (brief 101: the old chest ends at 2x, so the newborn never shrinks), 90..160 art px */
  function endScale(S) { var tw = S.host ? clamp(S.hw * 2, 90, 160) : END_S * 70; return tw / (hasModel() ? modelW() : 70 * 218 / 70); }

  function render(S, t, out) {
    CX = S.cx; CBY = S.cby;
    var k = count(S, t), N = S.N, fin = S.fin !== null && t >= S.fin, flash = fin && t < S.fin + FLASH, after = fin ? t - S.fin - FLASH : -1, kw = S.kw;
    var tf = flash ? S.fin : t;   // the flash: the world stops for 120 ms
    var wind = S.wStart !== null && t >= S.wStart && !fin ? clamp((t - S.wStart) / WIND, 0, 1) : (S.v === 'tap' && k >= N && !fin ? clamp((t - S.st[N - 1] - TAP_READY) / WIND, 0, 1) : 0);
    var charge = clamp(k / N, 0, 1);
    var since = k > 0 ? tf - S.st[k - 1] : 1e9;
    var cs = scaleAt(S, tf), skin = S.v === 'climb' ? SKINS[Math.min(k, 4)] : SKINS[0];
    var lift = liftAt(S, tf), float = S.v !== 'climb' && k >= 3 ? Math.sin(tf / 260) * 2 : 0, L0 = liftAt(S, S.fin === null ? tf : S.fin);
    if (fin) { lift = after < 0 ? L0 : lerp(L0, 30, eo(after / 400)); float = after < 0 ? 0 : Math.sin(t / 380) * 3; }
    var cby = R(CBY - lift + float), jx = 0;
    if (!fin && k < 3 && t > 300) jx = (hash(Math.floor(t / 50), 4) < 0.5 ? -1 : 1) * (k + 1 > 0 ? 1 : 0);
    if (wind > 0) jx = R((hash(Math.floor(t / 33), 6) - 0.5) * 6 * wind);

    /* ---- the scene (the host's, or the deck layers), dimmed by the storm: the storm's mood is a TINT OVERLAY (dark scene, one strong glow: the Maw rule) */
    X.setTransform(2, 0, 0, 2, 0, 0); X.imageSmoothingEnabled = false; X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
    if (S.host) { X.fillStyle = '#05030A'; X.fillRect(0, 0, AW, AH); hostCall(S, function (H) { H.backdrop(X, t); }); }
    else { X.drawImage(IMG.sky, 0, 0); X.drawImage(IMG.ship, 0, 0); X.drawImage(IMG.us, 0, 0); X.drawImage(IMG.deck, 0, 0); }
    var form = clamp(t / 900, 0, 1), dim = 0.12 * form + 0.32 * charge + 0.12 * wind; if (fin) dim = after < 0 ? 0.62 : lerp(0.62, 0.5, eo(after / 1200));
    X.fillStyle = 'rgba(10,8,34,' + dim.toFixed(3) + ')'; X.fillRect(0, 0, AW, AH);
    var cw = (110 + 40 * charge + 50 * wind) * eo(form), ccx = CX, ccy = 66 - 6 * wind;
    if (!fin || after < 900) { var ca = fin ? 1 - eo(Math.max(0, after) / 900) : 1; X.fillStyle = 'rgba(8,6,26,' + (0.25 * eo(form) * ca).toFixed(3) + ')'; X.fillRect(R(ccx - cw * 0.45), 0, R(cw * 0.9), CBY + 4); }

    /* ---- light pool on the deck + halo behind the chest */
    var glowCol = S.v === 'climb' && !fin ? skin.glow : '#6AB8FF', gk = fin ? 1 : clamp(0.25 + 0.75 * charge, 0, 1) * (k > 0 ? 1 : 0.2);
    var flare = k > 0 ? Math.exp(-Math.max(0, since) / 160) : 0;
    var pr = (28 + 26 * gk) * kw * (fin ? 1.25 : 1); disc(CX, CBY + 2, pr, glowCol, 0.10 + 0.10 * gk + 0.2 * flare, 0.16); disc(CX, CBY + 2, pr * 0.6, glowCol, 0.10 + 0.12 * gk + 0.2 * flare, 0.16);
    var hcY = cby - 34 * cs * kw;
    if ((k > 0 || fin) && !(fin && after >= 0)) { var hr = (40 + 30 * gk) * cs * kw;
      [[1, 0.10], [0.78, 0.12], [0.58, 0.16]].forEach(function (q) { disc(CX, hcY, hr * q[0], glowCol, (q[1] + 0.12 * flare) * (0.6 + 0.6 * gk), 0.9); }); }
    var shw = 64 * cs * kw * (1 - lift / (90 * kw)); disc(CX, CBY + 1, shw / 2, '#05030C', 0.45, 0.16);

    /* ---- the captain (the host's, if it gives one) */
    var ps = capPose(S, tf, k);
    if (S.host) { if (S.host.captain) hostCall(S, function (H) { H.captain(X, t, ps.anim); }); }
    else PEOPLE.draw(X, me, CAPX, FEET, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true });

    /* ---- static arcs to the mast (from strike 3; standalone only: the host's mast is unknown) */
    var cbox = null;
    if (!fin && k >= 3 && !S.host) { var mt = Math.floor(tf / 240); if (hash(mt, 9) < 0.5 + 0.4 * charge && (tf % 240) < 120) drawBolt(boltPath(CX - 34 * cs, cby - 30 * cs, MAST[0], MAST[1] + hash(mt, 10) * 50, mt, 9, 9), 2, 0.9); }

    /* ---- the chest */
    var lsc = endScale(S);
    if (!fin) {
      cbox = oldChest(S, tf, CX, cby, cs, { jx: jx, t: tf, seed: S.seed, scorch: k >= 1 && S.v !== 'climb', sparks: k >= 1 ? 2 + k : 0, bandGlow: S.v === 'climb' ? (k >= 1 ? 0.25 + 0.1 * k : 0) : clamp((k - 1) * 0.5, 0, 1),
        glow: k >= 1 ? clamp(0.3 + 0.15 * k + 0.4 * flare + 0.3 * wind, 0, 1) : 0, cracks: S.v === 'climb' ? 0 : (k >= 2 ? k - 1 : 0), crackGlow: clamp(0.4 + 0.12 * k + 0.4 * flare + 0.3 * wind, 0, 1), tint: flare });
      if (wind > 0) { for (var i = 0; i < 14; i++) { var u = ((tf / 500 + hash(i, 12)) % 1), sx = CX + (hash(i, 13) - 0.5) * 80 * cs * kw, sy = lerp(cby - 30 * cs * kw, ccy + 20, u); rect(sx, sy, 2, 3, i % 3 ? '#4FC3FF' : '#EAF8FF'); } }
    } else if (after < 0) {
      /* the flash (<= 120 ms): the old chest, every crack blazing */
      cbox = oldChest(S, S.fin, CX, R(CBY - L0), scaleAt(S, S.fin), FULL(S));
    } else {
      /* THE BIRTH: the old chest's planks and bands burst off; the Lightning chest is inside, already crackling */
      if (after < 180) { var sr = 20 + 70 * eo(after / 180) * kw, sa = 1 - after / 180; disc(CX, cby - 30 * kw, sr, '#6A4CFF', 0.3 * sa, 0.8); disc(CX, cby - 30 * kw, sr * 0.55, '#BFEAFF', 0.45 * sa, 0.8); }
      var pop = after < 300 ? lerp(0.8, 1, eo(after / 300)) + 0.1 * Math.sin(Math.PI * clamp(after / 300, 0, 1)) : 1;
      cbox = lightningModel(CX, cby, lsc * pop, t, {});
      burst(S, after);
      for (i = 0; i < 12; i++) { var mu = ((t / 1600 + hash(i, 21)) % 1), mx = CX + (hash(i, 22) - 0.5) * 140 * kw + Math.sin(t / 300 + i) * 4, my = cby - 10 - mu * 120 * kw; if (mu < 0.9) { X.fillStyle = rgba('#4FC3FF', 0.5); X.fillRect(R(mx - 1), R(my - 1), 4, 4); rect(mx, my, 2, 2, '#EAF8FF'); } }
    }

    /* ---- the cell, the rain, the bolts */
    var puffs = null, lit = 0;
    for (var q = 0; q < k; q++) { var a2 = tf - S.st[q]; if (a2 >= 0 && a2 < 150) lit = Math.max(lit, 1 - a2 / 150); }
    if (fin) lit = flash ? 1 : Math.max(0, 1 - after / 150);
    var cloudA = fin ? 1 - eo(Math.max(0, after - 300) / 900) : 1;
    if (form > 0 && cloudA > 0) {
      rain(ccx, cw * 0.9, ccy + 12, tf, eo(form) * (fin ? 1 - eo(Math.max(0, after) / 700) : 1));
      X.globalAlpha = cloudA; puffs = cloud(ccx, ccy - (fin ? eo(Math.max(0, after) / 1200) * 30 : 0), cw * (0.4 + 0.6 * eo(form)), tf, lit, Math.max(charge, wind), S.seed); X.globalAlpha = 1;
    }
    var chestTop = cbox ? cbox.top : cby - 54 * cs;
    for (q = 0; q < k; q++) { var a3 = tf - S.st[q]; if (a3 < 0 || a3 > 170) continue; var vis = a3 < 45 || (a3 > 70 && a3 < 170), al = a3 < 70 ? 1 : 1 - (a3 - 70) / 100; if (!vis) continue;
      var B = boltPath(ccx + (hash(q, S.seed) - 0.5) * 30, ccy + 14, CX + (hash(q, 31) - 0.5) * 10, chestTop + 4, S.seed * 13 + q * 7, 8 + Math.min(q, 3), 13); drawBolt(B, 3 + (q >= 3 ? 1 : 0), al);
      if (a3 < 90) { var lf = 1 - a3 / 90, lr = (46 + 6 * q) * kw; disc(CX, chestTop + 20 * kw, lr, '#9FD8FF', 0.28 * lf); disc(CX, chestTop + 20 * kw, lr * 0.6, '#EAF8FF', 0.3 * lf); }
    }
    if (S.v === 'climb') for (q = 0; q < k; q++) { var a4 = tf - S.st[q]; if (a4 < 0 || a4 > 520) continue; var sk2 = SKINS[Math.min(q + 1, 4)], rr2 = rng(S.seed + q * 17), u3 = a4 / 1000;
      ring(CX, cby - 30 * cs, 52 + 130 * eo(a4 / 520), 8, sk2.glow, 0.85 * (1 - a4 / 520));
      for (var p2 = 0; p2 < 14; p2++) { var an2 = rr2() * 6.283, v2 = 90 + rr2() * 150, ppx = CX + Math.cos(an2) * v2 * u3, ppy = cby - 30 * cs + Math.sin(an2) * v2 * u3 + 200 * u3 * u3; rect(ppx - 2, ppy - 2, 5, 5, INK); rect(ppx - 1, ppy - 1, 3, 3, p2 % 3 ? sk2.l : sk2.h); } }
    /* the FINAL bolt: giant, from the top of the sky, through the cell (during the flash and 100 ms into the birth) */
    if (fin && (flash || after < 100)) { var fa = flash ? 1 : 1 - after / 100, FB = boltPath(ccx - 8, -10, CX, R(CBY - L0) - 50 * kw, S.seed * 31 + 5, 12, 18); drawBolt(FB, 5, fa, '#F4FDFF');
      [[-1, 0.4], [1, 0.55]].forEach(function (sd, i) { drawBolt(boltPath(FB.pts[3][0], FB.pts[3][1], FB.pts[3][0] + sd[0] * 120, CBY - 6, S.seed + 40 + i, 7, 12), 2, fa * 0.9); }); }
    /* the ONE full-screen flash, in colour (blue-violet), at most 120 ms */
    if (fin && t - S.fin < FLASH) { X.fillStyle = rgba('#6A4CFF', 0.6 * (1 - (t - S.fin) / FLASH)); X.fillRect(0, 0, AW, AH); }
    if (out) { out.k = k; out.fin = fin; out.after = after; out.box = cbox; out.ccx = ccx; out.ccy = ccy; out.ready = !fin && (S.v === 'tap'); out.cby = cby; out.lsc = lsc; }
    return cbox;
  }

  /* ------------------------------------------------ screen layer: the LUCK pill, TAP, the tag */
  function pill(V, S, t) {
    var k = count(S, t), fin = S.fin !== null && t >= S.fin, after = fin ? t - S.fin - FLASH : -1, L = luckAt(S, t);
    if (after >= HOLD) return;
    if (fin && S.v === 'stack') k = S.N;   // the final bolt pops the pill too
    var since = fin && S.v === 'stack' ? t - S.fin : k > 0 ? t - S.st[k - 1] : 1e9, pop = since < 200 ? 1 + 0.35 * (1 - eo(since / 200)) : 1;
    var label = (S.v === 'climb' ? SKINS[Math.min(k, 4)].n + '  ' : 'LUCK ') + 'x' + fmt(L);
    V.save(); V.font = '40px "Jersey 25"'; var w = V.measureText(label).width + 44, h = 54; V.translate(640, 52); V.scale(pop, pop);
    var col = S.v === 'climb' ? SKINS[Math.min(k, 4)].glow : '#4FC3FF';
    V.fillStyle = '#05030A'; V.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8); V.fillStyle = '#16123A'; V.fillRect(-w / 2, -h / 2, w, h);
    V.fillStyle = col; V.fillRect(-w / 2, -h / 2, w, 4); V.fillRect(-w / 2, h / 2 - 4, w, 4);
    V.textAlign = 'center'; V.textBaseline = 'middle'; V.fillStyle = '#05030A'; V.fillText(label, 3, 3); V.fillStyle = since < 140 ? '#FFFFFF' : col; V.fillText(label, 0, 0); V.restore();
  }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function tapPrompt(V, S, t, info) {
    if (S.v !== 'tap' || !info || info.fin) return; var k = count(S, t), ready = k < S.N ? (k === 0 ? TAP_READY0 : S.st[k - 1] + TAP_READY) : S.st[S.N - 1] + TAP_READY; if (t < ready) return;
    var a = t - ready, p = 1 + 0.12 * Math.sin(a / 110), x = info.ccx * 2, y = info.ccy * 2 + 6, big = k >= S.N;
    V.save(); V.translate(x, y); V.scale(p * (big ? 1.3 : 1), p * (big ? 1.3 : 1)); V.strokeStyle = 'rgba(79,195,255,0.9)'; V.lineWidth = 6; V.beginPath(); V.arc(0, 0, 46 + 10 * ((a % 700) / 700), 0, 6.283); V.stroke();
    V.font = '48px "Jersey 25"'; V.textAlign = 'center'; V.textBaseline = 'middle'; V.fillStyle = '#05030A'; V.fillText('TAP', 3, 3); V.fillStyle = '#EAF8FF'; V.fillText('TAP', 0, 0); V.restore();
  }
  function tag(V, S, t) {
    if (S.fin === null) return; var a = t - S.fin - FLASH - HOLD; if (a < 0) return; var pop = a < 220 ? 1 + 0.6 * (1 - eo(a / 220)) : 1, sh = a < 220 ? 0 : 1;
    V.save(); V.translate(640, 70); V.scale(pop, pop); V.textAlign = 'center'; V.textBaseline = 'middle';
    var txt = 'THUNDERSTRUCK x' + (S.v === 'stack' ? STRIKES[S.N] : luckAt(S, t)); V.font = '76px "Jersey 25"';
    if (S.v === 'stack' && S.base !== 1) { V.save(); V.font = '44px "Jersey 25"'; var t2 = 'LUCK x' + fmt(luckAt(S, t)); V.fillStyle = '#05030A'; V.fillText(t2, 3, 70); V.fillStyle = '#BFEAFF'; V.fillText(t2, 0, 67); V.restore(); }
    for (var dx = -5; dx <= 5; dx += 5) for (var dy = -5; dy <= 5; dy += 5) { V.fillStyle = '#05030A'; V.fillText(txt, dx, dy + 3); }
    V.fillStyle = '#6A3CFF'; V.fillText(txt, 0, 4); V.fillStyle = '#4FC3FF'; V.fillText(txt, 0, 0);
    V.save(); V.beginPath(); V.rect(-500, -40, 1000, 30); V.clip(); V.fillStyle = '#EAF8FF'; V.fillText(txt, 0, 0); V.restore();
    if (sh) { var gx = ((a / 4) % 1400) - 700; V.save(); V.beginPath(); V.rect(gx, -40, 40, 80); V.clip(); V.fillStyle = '#FFFFFF'; V.fillText(txt, 0, 0); V.restore(); }
    V.restore();
  }
  function blit(V, S, t, info) {
    var s = shakeOf(S, t); V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.fillStyle = '#05030A'; V.fillRect(0, 0, 1280, 720);
    V.drawImage(art, 0, 0, 1280, 720, 0, 0, 1280, 720);   // 1:1 behind, so a shake never shows an empty edge
    if (s[0] || s[1]) V.drawImage(art, 0, 0, 1280, 720, s[0], s[1], 1280, 720);
    pill(V, S, t); tapPrompt(V, S, t, info); tag(V, S, t); return s;
  }

  /* ------------------------------------------------ live play */
  var live = null;
  function play(ctx, opts, done) {
    if (live) live.stop = true; var S = plan(opts), me2 = { S: S, t0: null, virt: 0, stop: false, done: false, taps: 0 }; live = me2;
    function frame(now) {
      if (me2.stop) return; requestAnimationFrame(frame); if (!readyFor(S)) return;
      if (me2.t0 === null) me2.t0 = now; var dt = me2.last ? Math.min(50, now - me2.last) : 16; me2.last = now; me2.virt += dt; var t = me2.virt;
      if (S.v === 'tap') autoTap(S, t);
      var info = {}; render(S, t, info); blit(ctx, S, t, info);
      if (!me2.done && S.end !== undefined && t >= S.end) { me2.done = true; me2.ms = R(now - me2.t0);
        if (S.host) me2.stop = true;   // hosted: the host takes its canvas back on the next frame
        if (done) done({ ms: me2.ms, strikes: S.N, luck: luckAt(S, t), mult: S.v === 'stack' ? STRIKES[S.N] : undefined, chest: 'lightning', pos: endPos(S, t, info) }); }
    }
    requestAnimationFrame(frame); return me2;
  }
  function nextReady(S) { var k = S.st.length; return k === 0 ? TAP_READY0 : S.st[k - 1] + TAP_READY; }
  function strikeNow(S, t) { if (S.fin !== null) return false; if (t < nextReady(S)) return false; if (S.st.length < S.N) { S.st.push(t); if (S.st.length === S.N) S.wStart = t + TAP_READY; } else { S.fin = t; S.end = t + FLASH + HOLD + tailOf(S); } return true; }
  function autoTap(S, t) { if (S.fin === null && t >= nextReady(S) + TAP_AUTO) strikeNow(S, nextReady(S) + TAP_AUTO); }
  function tap() { if (!live || live.S.v !== 'tap') return false; return strikeNow(live.S, live.virt); }
  function ready() { return loaded >= 4 && me; }
  function readyFor(S) { return S.host ? true : ready(); }
  /* where the Lightning chest is at the end (host space): draw it with THUNDER.drawLightningChest(ctx, pos.x, pos.y, pos.scale, t) */
  function endPos(S, t, info) { var u = S.host && S.host.space === 'screen' ? 2 : 1; return { x: S.cx * u, y: (info && info.cby !== undefined ? info.cby : S.cby - 30) * u, floor: S.cby * u, lift: 30 * u, scale: endScale(S) * u, space: S.host && S.host.space || 'art' }; }
  /* brief 099a: the Lightning chest for other pages (x, y = floor point under it; scale as CHESTS.draw; o: { ring, halo, a }) */
  function drawLightningChest(ctx, x, y, scale, t, o) { var keep = X, sm = ctx.imageSmoothingEnabled; X = ctx; ctx.imageSmoothingEnabled = false; var b = null; try { b = lightningModel(x, y, scale, t || 0, o); } finally { X = keep; ctx.imageSmoothingEnabled = sm; } return b; }

  if (window.PEOPLE) PEOPLE.ready(function () { me = PEOPLE.avatar(); });

  window.THUNDER = {
    variants: ['climb', 'stack', 'tap'], play: play, tap: tap, plan: plan, ready: ready, errors: function () { return ERR.slice(); },
    knobs: { GAPS: GAPS, WIND: WIND, HOLD: HOLD, TAIL: TAIL, LUCK: LUCK, FINAL: FINAL, LUCK_A: LUCK_A, GROW: GROW, END_S: END_S, TAP_AUTO: TAP_AUTO, FLASH: FLASH },
    STRIKES: STRIKES, drawLightningChest: drawLightningChest, model: hasModel,
    stop: function () { if (live) live.stop = true; live = null; },
    live: function () { return live ? { t: live.virt, st: live.S.st.slice(), fin: live.S.fin, end: live.S.end, done: live.done, ms: live.ms } : null; },
    /* deterministic frame for tests: returns the chest's screen box (for luminance) and the shake */
    frame: function (ctx, opts, ms) { if (live) live.stop = true; live = null; var S = plan(opts); var info = {}; var b = render(S, ms, info); var s = blit(ctx, S, ms, info);
      return { box: b ? { x: b.x * 2 + s[0], y: b.y * 2 + s[1], w: b.w * 2, h: b.h * 2 } : null, k: info.k, fin: info.fin, end: S.end, st: S.st, finT: S.fin, flash: FLASH, pos: endPos(S, ms, info) }; }
  };
})();
