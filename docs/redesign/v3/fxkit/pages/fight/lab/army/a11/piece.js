/* a11 THE SEALS AND THE LOW LADDER (army round 1, Opus 5.5 soldier a11, 2026-12-16).
   Two honest paths, filmed back to back:
   PATH A (a 5-seal chest, r2a): S1 snap+EXHALE, S2 SURGE -> UNCOMMON (colour on the object), S3 SURGE -> RARE (light in the space),
          S4 snap+EXHALE, S5 = the LAST seal, the one ON the lock: long strain, letterbox, SURGE -> EPIC (gravity + the first camera punch).
   PATH B (a 3-seal chest, r2c): S1 DOUBLE! (COMMON -> RARE in one seal), S2 exhale, S3 last seal exhales: the lid is free.
   Everything is drawn in ART pixels (640x360) under one integer scale per frame (6 screen px per art px; EPIC punches to 8 under its impact frame), so one pixel size per frame.
   The strain is the SAME code for every outcome (honest suspense): the result only shows from the snap frame on. */
(function () {
  'use strict';
  var BUST = new Image(); BUST.src = '../../revealkit-art/busts/busts_captain.png';
  var INK = '#140c18', CREAM = '#FFF4D6';
  var WAX = { // [outline, dark, mid, light, hi] hue-shifted ramps; wax shows the tier the chest has ALREADY reached
    1: ['#1a1014', '#6e5a4a', '#b8a58a', '#e0d3b8', '#fff4d6'], // COMMON: plain bone wax (pale, reads against steel)
    2: ['#0c1a12', '#1d5a32', '#2fa048', '#5CE06A', '#c8ffb0'],
    3: ['#0a0f2a', '#1c3a8a', '#2f6fd6', '#4AA0FF', '#bfe6ff'],
    4: ['#140a24', '#43197a', '#7d36cc', '#B060FF', '#ecc8ff']
  };
  var STEEL = ['#16121e', '#4c5263', '#838ca0', '#c6cdd9'];
  var NAMES = { 2: 'UNCOMMON', 3: 'RARE', 4: 'EPIC' };
  var COLS = { 2: '#5CE06A', 3: '#4AA0FF', 4: '#B060FF' };
  var HS = { exhale: 50, 2: 67, 3: 83, 4: 117, double: 100 }; // hit-stop per outcome (ms): heavier result, longer freeze

  var PATHS = [
    { chest: 'r2a', t0: 0, t1: 11300, pos: [-0.38, -0.19, 0, 0.19, 0.38],
      ev: [{ seal: 0, tap: 900, out: 'exhale' }, { seal: 4, tap: 2300, out: 'surge', to: 2 }, { seal: 1, tap: 4300, out: 'surge', to: 3 },
           { seal: 3, tap: 6700, out: 'exhale' }, { seal: 2, tap: 8000, strain: 650, out: 'surge', to: 4, last: true }] },
    { chest: 'r2c', t0: 11300, t1: 18800, pos: [-0.3, 0, 0.3],
      ev: [{ seal: 0, tap: 12300, out: 'double', to: 3 }, { seal: 2, tap: 14900, out: 'exhale' }, { seal: 1, tap: 16300, strain: 650, out: 'exhale', last: true }] }
  ];
  PATHS.forEach(function (P, pi) {
    P.ev.forEach(function (e, i) {
      e.i = i; e.pi = pi; e.strain = e.strain || 300; e.snap = e.tap + e.strain;
      e.hs = e.out === 'surge' ? HS[e.to] : HS[e.out];
      var nx = P.ev[i + 1]; e.wordEnd = nx ? nx.tap - 250 : P.t1 - 900;
    });
  });

  // ---------- helpers ----------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); }
  function line(c, x0, y0, x1, y1, col, th) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; c.fillStyle = col; th = th || 1; for (var i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th, th); }
  function ring(c, cx, cy, r, col) { if (r < 1) return; var n = Math.ceil(Math.PI * 2 * r * 1.3); c.fillStyle = col; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; c.fillRect(Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a)), 1, 1); } }
  function step(v, n) { return Math.round(v * n) / n; } // stepped alpha: no smooth fades on pixel art
  function lsOf(e, t) { var d = t - e.snap; if (d < 0) return d; if (d < e.hs) return 0; return d - e.hs; }
  function frozen(e, t) { var d = t - e.snap; return d >= 0 && d < e.hs; }

  var SIL = {}, LIT = null, TMP = null, SEALC = {};
  function sil(img, col) { var k = img.src + col; if (SIL[k]) return SIL[k]; var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; var g = cv.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); return (SIL[k] = cv); }
  function sealCanvas(tier) { // a 9x10 wax seal with a skull mark and a drip
    if (SEALC[tier]) return SEALC[tier]; var w = WAX[tier], cv = document.createElement('canvas'); cv.width = 11; cv.height = 13; var g = cv.getContext('2d');
    function P(x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    P(2, 10, w[0]); P(2, 11, w[0]); P(2, 12, w[0]); P(1, 10, w[0]); P(3, 11, w[1]); P(2, 11, w[2]); // drip left
    P(8, 10, w[0]); P(8, 11, w[0]); P(7, 11, w[0]); P(9, 11, w[0]); P(8, 11, w[1]); // drip right
    for (var y = 0; y < 11; y++) for (var x = 0; x < 11; x++) {
      var dx = x - 5, dy = y - 5, d = Math.sqrt(dx * dx + dy * dy) + (Math.abs(dx) === 5 || Math.abs(dy) === 5 ? 0.3 : 0); if (d > 5.6) continue;
      var col = d > 4.6 ? w[0] : (dx + dy > 4 ? w[1] : (dx + dy < -4 ? w[3] : w[2])); P(x, y, col);
    }
    for (var y2 = 2; y2 < 9; y2++) for (var x2 = 2; x2 < 9; x2++) { var d2 = Math.sqrt((x2 - 5) * (x2 - 5) + (y2 - 5) * (y2 - 5)); if (d2 > 3.2 && d2 < 3.9) P(x2, y2, w[1]); } // the stamped rim
    P(2, 2, w[4]); P(3, 1, w[4]); P(1, 3, w[3]); P(4, 1, w[3]);
    P(3, 4, w[0]); P(4, 4, w[0]); P(6, 4, w[0]); P(7, 4, w[0]); P(3, 5, w[0]); P(7, 5, w[0]); P(5, 6, w[0]); P(4, 7, w[0]); P(6, 7, w[0]); // skull: eyes, nose, teeth
    return (SEALC[tier] = cv);
  }

  // ---------- deterministic simulations (cached; film seeks forwards) ----------
  var SIMS = {};
  function simGet(key, make, ms, stepFn) {
    var s = SIMS[key], target = Math.floor(Math.min(ms, 2600) / (1000 / 60));
    if (!s || s.step > target) { s = SIMS[key] = { step: 0, st: make() }; }
    while (s.step < target) { stepFn(s.st); s.step++; }
    return s.st;
  }
  var DT = 1 / 60;
  function shardStep(list) { list.forEach(function (p) {
    if (p.rest) return; if (p.half) p.spin += DT; p.vy += p.g * DT; p.x += p.vx * DT; p.y += p.vy * DT;
    if (p.y >= p.gy) { p.y = p.gy; if (Math.abs(p.vy) > 40) { p.vy *= -0.32; p.vx *= 0.6; } else { p.vy = 0; p.vx *= 0.7; if (Math.abs(p.vx) < 4) p.rest = true; } }
  }); }
  function makeShards(e, x, y, tier, n, power) {
    var r = rng(1000 + e.pi * 50 + e.i), w = WAX[tier], out = [];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.5, sp = power * (0.45 + r() * 0.75);
      if (i < 2) { var sd = i ? 1 : -1; out.push({ half: sd, spin: 0, x: x + sd * 3, y: y, vx: sd * power * (0.35 + r() * 0.2), vy: -power * (0.9 + r() * 0.3), g: 520, gy: 283 + i * 3, s: 0 }); continue; }
      out.push({ x: x + (r() - 0.5) * 4, y: y + (r() - 0.5) * 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 520, gy: 281 + Math.floor(r() * 7), col: w[1 + Math.floor(r() * 3)], s: i < 4 ? 3 : r() < 0.35 ? 2 : 1 });
    }
    return out;
  }
  function chainStep(ch) {
    var g = 560;
    ch.forEach(function (pts) {
      pts.forEach(function (p) { var vx = (p.x - p.px) * 0.996, vy = (p.y - p.py) * 0.996; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * DT * DT;
        if (p.y > p.gy) { p.y = p.gy; p.py = p.y + vy * 0.3; p.px = p.x - vx * 0.55; } });
      for (var k = 0; k < 4; k++) for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001, f = (d - 3) / d * 0.5; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; }
    });
  }
  function makeChain(e, sx, top, sealY, bot, side, power) {
    var r = rng(77 + e.pi * 31 + e.i), halves = [];
    function half(y0, y1, fromSeal, up) { var pts = [], n = Math.max(2, Math.round(Math.abs(y1 - y0) / 3)); for (var i = 0; i <= n; i++) { var y = y0 + (y1 - y0) * i / n, f = fromSeal ? 1 - i / n : i / n; // f = 1 at the seal end: the whip
      var vx = side * (10 + power * 1.1 * f * (0.8 + r() * 0.4)), vy = (up ? -power * 2.4 : -power * 0.5) * f - 10; pts.push({ x: sx, y: y, px: sx - vx * DT, py: y - vy * DT, gy: 283 + (i % 3) }); } return pts; }
    halves.push(half(sealY - 5, top, true, true)); halves.push(half(sealY + 5, bot, true, false));
    halves[1].forEach(function (p) { p.px = p.x + side * 30 * DT * 2; }); // the lower half kicks the other way
    return halves;
  }

  // ---------- drawing pieces ----------
  function drawStrap(c, x, top, bot, jit) { // taut chain on the chest: alternating ring and side link
    x += jit; var i = 0;
    for (var y = top; y < bot - 2; y += 3, i++) {
      if (i % 2 === 0) { px(c, x - 2, y, 5, 4, STEEL[0]); px(c, x - 1, y, 3, 4, STEEL[2]); px(c, x, y + 1, 1, 2, STEEL[0]); px(c, x - 1, y, 1, 1, STEEL[3]); }
      else { px(c, x - 1, y, 3, 4, STEEL[0]); px(c, x, y, 1, 4, STEEL[3]); }
    }
  }
  function drawLoose(c, pts) {
    for (var i = 0; i < pts.length - 1; i++) line(c, pts[i].x - 1, pts[i].y - 1, pts[i + 1].x - 1, pts[i + 1].y - 1, STEEL[0], 2);
    pts.forEach(function (p, i) { if (i % 2 === 0) { px(c, p.x - 2, p.y - 2, 4, 4, STEEL[0]); px(c, p.x - 1, p.y - 2, 2, 1, STEEL[3]); px(c, p.x - 2, p.y - 1, 1, 2, STEEL[2]); px(c, p.x + 1, p.y - 1, 1, 2, STEEL[2]); px(c, p.x - 1, p.y + 1, 2, 1, STEEL[1]); } else { px(c, p.x - 1, p.y - 1, 2, 2, STEEL[0]); px(c, p.x - 1, p.y - 1, 1, 1, STEEL[3]); } });
  }
  var CR1 = [[0, -3], [0, -2], [1, -1]], CR2 = [[1, 0], [0, 1], [-1, 1], [-2, 2]], CR3 = [[2, 1], [3, 2], [-1, -2], [-2, -3], [1, 2]];
  function drawSeal(c, x, y, tier, stage, t, glowFlash) {
    c.drawImage(sealCanvas(tier), Math.round(x) - 5, Math.round(y) - 5);
    var w = WAX[tier], fr = Math.floor(t / 33);
    if (stage >= 1) CR1.forEach(function (p) { px(c, x + p[0], y + p[1], 1, 1, w[0]); });
    if (stage >= 2) CR2.forEach(function (p) { px(c, x + p[0], y + p[1], 1, 1, w[0]); });
    if (stage >= 3) { CR3.forEach(function (p) { px(c, x + p[0], y + p[1], 1, 1, w[0]); }); [[0, -2], [1, 0], [-1, 1], [2, 1]].forEach(function (p, i) { if ((fr + i) % 2) px(c, x + p[0], y + p[1], 1, 1, CREAM); }); }
    if (glowFlash) ring(c, x, y, 7, CREAM);
  }
  var HAND = ['..X....', '.XWX...', '.XWX...', '.XWXXX.', 'XXWWWWX', 'XWWWWWX', 'XWWWWWX', '.XWWWX.', '..XXX..'];
  function drawHand(c, x, y) { for (var r = 0; r < HAND.length; r++) for (var k = 0; k < 7; k++) { var ch = HAND[r][k]; if (ch === 'X') px(c, x + k - 2, y + r, 1, 1, INK); else if (ch === 'W') px(c, x + k - 2, y + r, 1, 1, CREAM); } }
  function spark(c, x, y, r, col) { line(c, x - r, y, x + r, y, col); line(c, x, y - r, x, y + r, col); }

  window.PIECE = {
    dur: 18800,
    init: function (S) {
      LIT = document.createElement('canvas'); LIT.width = 640; LIT.height = 360; var g = LIT.getContext('2d');
      ['sky', 'ship', 'deck', 'us'].forEach(function (n) { g.drawImage(S.img('deck-' + n), 0, 0); });
      g.globalCompositeOperation = 'screen'; g.fillStyle = '#1f4f9e'; g.fillRect(0, 0, 640, 360);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9fc4ff'; g.fillRect(0, 0, 640, 360);
      TMP = document.createElement('canvas'); TMP.width = 640; TMP.height = 360;
    },
    draw: function (c, t, S) {
      var P = t < PATHS[1].t0 ? PATHS[0] : PATHS[1], pi = PATHS.indexOf(P);
      var lastE = P.ev[P.ev.length - 1], epic = null, dbl = null, rareE = null, uE = null;
      P.ev.forEach(function (e) { if (e.out === 'surge' && e.to === 4) epic = e; if (e.out === 'double') dbl = e; if (e.out === 'surge' && e.to === 3) rareE = e; if (e.out === 'surge' && e.to === 2) uE = e; });
      if (dbl) rareE = dbl;
      // ----- rung now -----
      function rungAt(tt) { var r = 1; P.ev.forEach(function (e) { if (e.out !== 'exhale' && tt >= e.snap) r = (e.out === 'double' && tt < e.snap + e.hs + 50) ? 2 : e.to; }); return r; }
      var rung = rungAt(t), img = S.chest(P.chest, rung), cw = img.width, chh = img.height;
      // ----- camera -----
      var sc = 6, cam = [320, 240]; // 6 screen px per art px; EPIC punches to 8 under its dark impact frame
      if (epic && t >= epic.snap) { sc = 8; cam = [320, 242]; }
      var sx = 0, sy = 0;
      P.ev.forEach(function (e) { var d = t - e.snap - e.hs; if (d < 0 || t < e.snap) return; var f = Math.floor(d / 33);
        if (e.out === 'surge' && e.to === 3 && d < 100) sy = d < 50 ? -1 : 1;
        if (e.out === 'surge' && e.to === 4 && d < 330) { var a = d < 120 ? 2 : 1; sx = (f % 2 ? a : -a); sy = (f % 3 === 0 ? -a : a) * (d < 200 ? 1 : 0); }
        if (e.out === 'double' && d < 400) { var b = d < 130 ? 3 : d < 260 ? 2 : 1; sx = (f % 2 ? b : -b); sy = (f % 2 ? -1 : 1) * (b > 1 ? 1 : 0); }
      });
      c.save(); c.imageSmoothingEnabled = false;
      c.setTransform(sc, 0, 0, sc, Math.round(640 - (cam[0] - sx) * sc), Math.round(360 - (cam[1] - sy) * sc));
      // ----- chest base geometry -----
      var bottom = 280, lift = 0, dyc = 0, dxc = 0;
      if (epic && t >= epic.snap) { var le = lsOf(epic, t); lift = Math.round(10 * S.ease.out(S.clamp01(le / 450))) + (le > 450 ? Math.round(Math.sin((le - 450) / 260) * 1.5) : 0); }
      // tremble during ANY strain (same for every outcome)
      P.ev.forEach(function (e) { if (t >= e.tap && t < e.snap) { var k = (t - e.tap) / e.strain, f = Math.floor(t / 50); if (k > 0.55) dxc = f % 2 ? 1 : -1; } });
      P.ev.forEach(function (e) { var ls = lsOf(e, t); if (ls < 0) return;
        if (e.out === 'exhale' && ls < 140) dyc = 1; // the chest settles: relief
        if ((e.out === 'surge' && e.to === 2) && ls > 220 && ls < 560) { var H = [0, -2, -4, -5, -5, -4, -2, 0, 1, 1, 0]; dyc = H[Math.min(10, Math.floor((ls - 220) / 33))]; }
        if (e.last && e.out === 'exhale' && ls > 380 && ls < 700) { var H2 = [0, -3, -6, -7, -7, -6, -3, 0, 1, 0]; dyc = H2[Math.min(9, Math.floor((ls - 380) / 33))]; }
      });
      var by = bottom - lift + dyc, bx = 320 + dxc, top = by - chh, left = Math.round(bx - cw / 2);
      function sealXY(j) { var im = S.chest(P.chest, 1); return [320 + Math.round(P.pos[j] * im.width), bottom - Math.round(im.height * 0.45)]; }
      function strapTop() { var im = S.chest(P.chest, 1); return bottom - im.height + 3; }

      // ----- impact frames (inside the hit-stop), two-tone, dark (never white) -----
      var impact = null;
      P.ev.forEach(function (e) { var d = t - e.snap; if (d < 0) return;
        if (e.out === 'surge' && e.to === 3 && d < 34) impact = { bg: '#0a1640', fg: '#bfe6ff', r: 3 };
        if (e.out === 'surge' && e.to === 4 && d < 51) impact = { bg: '#12061f', fg: '#ecc8ff', r: 4, lines: '#7d36cc' };
        if (e.out === 'double' && d < 34) impact = { bg: '#071a10', fg: '#c8ffb0', r: 2, lines: '#2fa048' };
      });
      if (impact) {
        px(c, 0, 0, 640, 360, impact.bg);
        if (impact.lines) { var rr = rng(9 + Math.floor(t / 50)); for (var q = 0; q < 34; q++) { var a = rr() * Math.PI * 2; line(c, bx + Math.cos(a) * 260, by - 29 + Math.sin(a) * 260, bx + Math.cos(a) * 60, by - 29 + Math.sin(a) * 60, impact.lines); } }
        var im2 = S.chest(P.chest, impact.r); c.drawImage(sil(im2, impact.fg), Math.round(bx - im2.width / 2), by - im2.height);
        c.restore(); return;
      }

      // ----- world -----
      ['sky', 'ship', 'deck', 'us'].forEach(function (n) { c.drawImage(S.img('deck-' + n), 0, 0); });
      // RARE: the light leaves the chest and touches the world (a lit band sweeping out across deck, rail and hull)
      if (rareE) { var lr = lsOf(rareE, t) - (rareE.out === 'double' ? 50 : 0);
        if (lr >= 0 && lr < 900) {
          var R0 = Math.round(8 + 330 * S.ease.out(S.clamp01(lr / 650))), Ri = Math.max(0, R0 - 16), ccx = 320, ccy = by - 28, g = TMP.getContext('2d');
          g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 640, 360); g.fillStyle = '#000';
          for (var yy = Math.max(0, ccy - R0); yy < Math.min(360, ccy + R0); yy++) { var dy = yy - ccy, xo = Math.floor(Math.sqrt(R0 * R0 - dy * dy)); if (Math.abs(dy) < Ri) { var xi = Math.floor(Math.sqrt(Ri * Ri - dy * dy)); g.fillRect(ccx - xo, yy, xo - xi, 1); g.fillRect(ccx + xi, yy, xo - xi, 1); } else g.fillRect(ccx - xo, yy, xo * 2, 1); }
          g.globalCompositeOperation = 'source-in'; g.drawImage(LIT, 0, 0); c.drawImage(TMP, 0, 0);
          if (lr < 650) { ring(c, ccx, ccy, R0, '#bfe6ff'); ring(c, ccx, ccy, R0 - 1, '#4AA0FF'); ring(c, ccx, ccy, Math.round(R0 * 0.62), '#2f6fd6'); }
          var ta = lr < 80 ? 0.32 : step(0.32 * (1 - (lr - 80) / 320), 4); if (ta > 0) { c.globalAlpha = ta; c.globalCompositeOperation = 'screen'; px(c, 0, 0, 640, 360, '#1f4a9a'); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } // blue LIGHT added to the world, not a grey wash
        } }
      // EPIC: speed lines (the first camera move), behind the chest, re-randomised every 3 frames, pixel-hard
      if (epic) { var lE = lsOf(epic, t); if (lE >= 0 && lE < 650) { var r3 = rng(31 + Math.floor(lE / 50)), n3 = lE < 350 ? 30 : 16; for (var q3 = 0; q3 < n3; q3++) { var a3 = r3() * Math.PI * 2, r0 = 70 + r3() * 30; line(c, bx + Math.cos(a3) * 200, by - 29 + Math.sin(a3) * 130, bx + Math.cos(a3) * r0, by - 29 + Math.sin(a3) * r0 * 0.65, r3() < 0.5 ? '#43197a' : '#7d36cc', r3() < 0.3 ? 2 : 1); } }
        if (lE >= 0) { var sw = Math.max(10, Math.round(cw * 0.7 - lift * 1.2)); px(c, 320 - sw / 2, bottom - 1, sw, 2, '#3a2418'); } }

      // ----- the chest (with the UNCOMMON vein wipe) -----
      var wipe = null; if (uE) { var lu = lsOf(uE, t); if (lu >= 0 && lu < 230) wipe = lu / 230; }
      if (wipe != null) {
        var im1 = S.chest(P.chest, 1); c.drawImage(im1, Math.round(bx - im1.width / 2), by - im1.height);
        var ww = Math.floor(cw * wipe); if (ww > 0) c.drawImage(img, 0, 0, ww, chh, left, top, ww, chh);
        var ed = sil(img, '#c8ffb0'); for (var e2 = 0; e2 < 2; e2++) { var ex = Math.min(cw - 1, ww + e2); c.drawImage(ed, ex, 0, 1, chh, left + ex, top, 1, chh); }
      } else c.drawImage(img, left, top);
      // a living hold: after a climb, a shine sweeps across the chest every 0.8 s (no frozen holds)
      var lastUp = null; P.ev.forEach(function (e) { if (e.out !== 'exhale' && t >= e.snap) lastUp = e; });
      if (lastUp && rung > 1) { var lsh = lsOf(lastUp, t) - 650; if (lsh > 0) { var ph = lsh % 800; if (ph < 300) { var shx = Math.round(-4 + (cw + 8) * ph / 300), shs = sil(img, WAX[rung][4]);
        c.globalAlpha = 0.8; for (var q9 = 0; q9 < 3; q9++) { var cx9 = shx + q9; if (cx9 >= 0 && cx9 < cw) c.drawImage(shs, cx9, 0, 1, chh, left + cx9, top, 1, chh); } c.globalAlpha = 1; } } }
      // highlight boost: U gets a 2-frame light silhouette at the snap (no full-screen frame: the smallest tier gets the smallest hit)
      P.ev.forEach(function (e) { var d = t - e.snap; if (e.out === 'surge' && e.to === 2 && d >= 0 && d < 34) { c.globalAlpha = 0.7; c.drawImage(sil(S.chest(P.chest, 1), '#c8ffb0'), Math.round(bx - S.chest(P.chest, 1).width / 2), by - S.chest(P.chest, 1).height); c.globalAlpha = 1; }
        if (e.out === 'double') { var l2 = lsOf(e, t); if (l2 >= 0 && l2 < 50) { c.globalAlpha = 0.55; c.drawImage(sil(img, '#5CE06A'), left, top); c.globalAlpha = 1; } } });
      // EPIC: arcs crackling around the floating chest + the lid seam glow (the lid is free)
      if (epic) { var lE2 = lsOf(epic, t); if (lE2 >= 0 && lE2 < 1900 && (lE2 < 900 || Math.floor(lE2 / 100) % 3 !== 0)) { var r4 = rng(55 + Math.floor(lE2 / 50)); for (var k4 = 0; k4 < 3; k4++) { var a0 = r4() * Math.PI * 2, prev = null; for (var s4 = 0; s4 < 6; s4++) { var aa = a0 + s4 * 0.18, pxx = bx + Math.cos(aa) * (cw / 2 + 5) + (r4() - 0.5) * 5, pyy = by - chh / 2 + Math.sin(aa) * (chh / 2 + 5) + (r4() - 0.5) * 5; if (prev) line(c, prev[0], prev[1], pxx, pyy, '#B060FF'); prev = [pxx, pyy]; if (s4 % 2) px(c, pxx, pyy, 1, 1, '#ecc8ff'); } } }
        if (lE2 > 1500) { var fl = Math.floor(lE2 / 66) % 3; if (fl) line(c, left + 4, top + Math.round(chh * 0.4), left + cw - 5, top + Math.round(chh * 0.4), fl === 1 ? '#ecc8ff' : '#B060FF'); } }

      // ----- straps and seals -----
      var sTop = strapTop();
      P.ev.forEach(function (e, idx) {
        var xy = sealXY(e.seal), sxp = xy[0], syp = xy[1] + (lift ? -lift : 0) + dyc;
        if (t < e.snap) {
          var straining = t >= e.tap, k = straining ? (t - e.tap) / e.strain : 0, jit = straining && k > 0.25 ? (Math.floor(t / 33) % 2 ? 1 : -1) : 0;
          drawStrap(c, sxp + dxc, sTop + dyc, bottom + dyc, jit);
          var tier = rungAt(t - 70 * idx), flash = false; // the remaining seals catch the new tier one by one
          P.ev.forEach(function (o) { if (o.out !== 'exhale' && t >= o.snap + o.hs + 70 * idx + 200 && t < o.snap + o.hs + 70 * idx + 233) flash = true; });
          var stage = straining ? Math.min(3, 1 + Math.floor(k * 3)) : 0;
          drawSeal(c, sxp + dxc, syp + (straining && t - e.tap < 60 ? 1 : 0), tier, stage, t, flash);
          if (straining && k > 0.08) { for (var m0 = 0; m0 < 10; m0++) { var fr0 = ((t - e.tap) / 260 + m0 / 10) % 1, a0g = m0 * 2.4, r0g = 4 + 18 * (1 - fr0); // light gathers INTO the seal: identical for every outcome
            px(c, sxp + dxc + Math.cos(a0g) * r0g, syp + Math.sin(a0g) * r0g * 0.8, 1, 1, m0 % 3 ? CREAM : WAX[tier][4]); } }
          // the next seal glows; the hand comes in and taps (a click on desk)
          var prevSnap = idx ? P.ev[idx - 1].snap + P.ev[idx - 1].hs : P.t0;
          if (t > Math.max(prevSnap + 300, e.tap - 450) && t < e.tap) { if (Math.floor(t / 133) % 2 === 0) ring(c, sxp + dxc, syp, 7, CREAM); else ring(c, sxp + dxc, syp, 8, WAX[tier][4]); }
          if (t > e.tap - 380 && t < e.tap + 110) { var hy = (t > e.tap - 60 && t < e.tap + 70) ? 2 : (Math.floor(t / 133) % 2); drawHand(c, sxp + 4, syp + 3 + hy); }
        }
      });
      // ----- falling chains and wax shards (they stay on the deck: the pile of broken seals is the satisfaction) -----
      P.ev.forEach(function (e) {
        var ls = lsOf(e, t); if (ls < 0) return; var xy = sealXY(e.seal), tierAtSnap = rungAt(e.snap - 1);
        var power = e.out === 'double' ? 110 : e.last ? 85 : 70, side = P.pos[e.seal] < 0 ? -1 : P.pos[e.seal] > 0 ? 1 : (e.i % 2 ? 1 : -1);
        var ms = ls + 16;
        if (frozen(e, t)) { // the held moment: the seal split in two, a line of light in the crack
          drawStrap(c, xy[0], sTop, bottom, 0); var sc0 = sealCanvas(tierAtSnap), sx0 = xy[0] - 5, sy0 = xy[1] - 5;
          c.drawImage(sc0, 0, 0, 5, 13, sx0 - 1, sy0 + 1, 5, 13); c.drawImage(sc0, 5, 0, 6, 13, sx0 + 6, sy0 - 1, 6, 13);
          line(c, xy[0], xy[1] - 6, xy[0] + 1, xy[1] - 1, CREAM); line(c, xy[0] + 1, xy[1] - 1, xy[0], xy[1] + 6, CREAM);
          return; }
        var ch = simGet('c' + e.pi + '-' + e.i, function () { return makeChain(e, xy[0], sTop, xy[1], bottom - 1, side, power); }, ms, chainStep);
        ch.forEach(function (h) { drawLoose(c, h); });
        var sh = simGet('s' + e.pi + '-' + e.i, function () { return makeShards(e, xy[0], xy[1], tierAtSnap, e.out === 'double' ? 30 : 18, e.out === 'double' ? 210 : 160); }, ms, shardStep);
        sh.forEach(function (p) { if (p.half) { var q = Math.floor(p.spin / 0.075) % 4, scn = sealCanvas(tierAtSnap); c.save(); c.translate(Math.round(p.x), Math.round(p.y) - 3); c.rotate(q * Math.PI / 2 * p.half); if (p.half < 0) c.drawImage(scn, 0, 0, 5, 11, -5, -5, 5, 11); else c.drawImage(scn, 5, 0, 6, 11, 0, -5, 6, 11); c.restore(); return; }
          if (p.s === 3) { px(c, p.x - 1, p.y - 2, 3, 3, WAX[tierAtSnap][0]); px(c, p.x - 1, p.y - 2, 2, 2, p.col); px(c, p.x - 1, p.y - 2, 1, 1, WAX[tierAtSnap][4]); } else { px(c, p.x, p.y, p.s, 1, p.col); if (p.s === 2) px(c, p.x, p.y - 1, 1, 1, p.col); } });
        // the snap star + a small shock ring (cream, never white)
        if (ls < 70) { spark(c, xy[0], xy[1], ls < 30 ? 9 : 6, CREAM); if (ls < 20) { ring(c, xy[0], xy[1], 3, CREAM); ring(c, xy[0], xy[1], 2, CREAM); px(c, xy[0] - 1, xy[1] - 1, 3, 3, CREAM); } }
        if (ls < 150) ring(c, xy[0], xy[1], Math.round(7 + ls / 15), ls < 70 ? CREAM : WAX[tierAtSnap][3]);
        // EXHALE: soft pale motes leave the lid seam and rise; dust at the feet. Calm, not sad: "here it comes".
        if (e.out === 'exhale' && ls < 1000) { var r5 = rng(300 + e.pi * 9 + e.i), seamY = by - Math.round(chh * 0.62);
          for (var m = 0; m < 16; m++) { var x0 = left + 4 + r5() * (cw - 8), vy = -(10 + r5() * 16), vx = (r5() - 0.5) * 10, life = 450 + r5() * 450, dl = r5() * 160, age = ls - dl;
            if (age < 0 || age > life) continue; if (age > life * 0.7 && Math.floor(t / 33) % 2) continue; var s5 = age / 1000;
            px(c, x0 + vx * s5 + Math.sin(age / 120 + m) * 1.2, seamY + vy * s5, 1, 1, m % 3 ? CREAM : '#d9cdb0'); }
          if (ls < 260) { var dd = Math.round(ls / 60); px(c, left - 2 - dd, bottom - 2, 2, 1, '#c9a77c'); px(c, left + cw + dd, bottom - 2, 2, 1, '#c9a77c'); px(c, left - 4 - dd, bottom - 3, 1, 1, '#e0c296'); px(c, left + cw + 2 + dd, bottom - 3, 1, 1, '#e0c296'); }
          if (e.last && ls > 380 && ls < 1100) { var gl = Math.floor(ls / 66) % 3; if (gl) line(c, left + 4, top + Math.round(chh * 0.4), left + cw - 5, top + Math.round(chh * 0.4), gl === 1 ? '#bfe6ff' : '#4AA0FF'); }
        }
        // UNCOMMON: a pop of green sparkles after the veins fill
        if (e.out === 'surge' && e.to === 2 && ls > 200 && ls < 1000) { var r6 = rng(600 + e.i), a6 = (ls - 200) / 1000;
          for (var m6 = 0; m6 < 16; m6++) { var vx6 = (r6() - 0.5) * 150, vy6 = -(70 + r6() * 90), x6 = 320 + (r6() - 0.5) * cw * 0.8 + vx6 * a6, y6 = top + 6 + vy6 * a6 + 0.5 * 320 * a6 * a6, col6 = WAX[2][2 + Math.floor(r6() * 3)];
            if (a6 > 0.55 && (m6 + Math.floor(t / 33)) % 2) continue; if (m6 % 4 === 0) spark(c, x6, y6, 1, col6); else px(c, x6, y6, 1, 1, col6); } }
      });
      c.restore();

      // ----- screen space: words, DOUBLE!, the eyes cut-in, letterbox, fades -----
      P.ev.forEach(function (e) {
        if (e.out === 'exhale') return; var ls = lsOf(e, t), to = e.to; if (ls < 0 || t > e.wordEnd + 160) return;
        var delay = to === 2 ? 170 : to === 3 ? (e.out === 'double' ? 170 : 120) : 160, a = ls - delay; if (a < 0) return;
        var sz = to === 2 ? 62 : to === 3 ? 80 : 100, wy = to === 4 ? 62 : 206, fade = t > e.wordEnd ? 1 - step((t - e.wordEnd) / 160, 3) : 1;
        c.save(); c.globalAlpha = fade;
        if (to === 2) { var k = S.clamp01(a / 170), syy = k < 0.4 ? 0.5 + k * 1.6 : k < 0.7 ? 1.14 - (k - 0.4) * 0.5 : 1; c.translate(640, wy + sz / 2); c.scale(1 / syy * (k < 1 ? 1 : 1), syy); S.text(c, NAMES[to], 0, -sz / 2, sz, COLS[to], '#0a1226'); }
        else if (to === 3) { var k3 = S.clamp01(a / 150), yy = wy - 90 * (1 - S.ease.in(k3)) + (a > 150 && a < 230 ? -3 : 0); S.text(c, NAMES[to], 640, yy, sz, COLS[to], '#0a1226');
          if (a > 150 && a < 470) { c.save(); c.globalAlpha = fade * step(0.7 * (1 - (a - 150) / 320), 4); var es = 1 + (a - 150) / 320 * 0.5; c.translate(640, yy); c.scale(es, es); S.text(c, NAMES[to], 0, 0, sz, 'rgba(0,0,0,0)', '#4AA0FF'); c.restore(); } }
        else { var j = a < 260 ? (Math.floor(a / 33) % 2 ? 3 : -3) : 0; S.text(c, NAMES[to], 640 + j, wy, sz, COLS[to], '#140a24');
          if (a < 420 && Math.floor(a / 50) % 2 === 0) { var r7 = rng(800 + Math.floor(a / 50)); c.fillStyle = '#ecc8ff'; for (var b7 = 0; b7 < 4; b7++) { var x7 = 460 + r7() * 360, y7 = wy - 40 + r7() * 80, xx = x7, yy7 = y7; for (var s7 = 0; s7 < 6; s7++) { var nx = xx + (r7() - 0.5) * 24, ny = yy7 + 8; c.fillRect(Math.round(nx / 8) * 8, Math.round(ny / 8) * 8, 8, 8); xx = nx; yy7 = ny; } } } }
        if (e.out === 'double' && a > 60) { var k8 = S.clamp01((a - 60) / 120), s8 = k8 < 1 ? 1.7 - 0.7 * S.ease.back(k8) : 1, jj = a - 60 < 200 ? (Math.floor(a / 33) % 2 ? 3 : -3) : 0;
          c.save(); c.translate(900 + jj, 160); c.rotate(-0.16); c.scale(s8, s8);
          if (a - 60 < 300) { c.fillStyle = '#5CE06A'; for (var q8 = 0; q8 < 8; q8++) { var a8 = q8 / 8 * Math.PI * 2; c.fillRect(Math.round(Math.cos(a8) * 120 / 6) * 6 - 6, Math.round(Math.sin(a8) * 56 / 6) * 6 - 3, 12, 6); } }
          S.text(c, 'DOUBLE!', 0, 0, 70, CREAM, '#0a1226'); c.restore(); }
        c.restore();
      });
      // EPIC: the captain's eyes, a manga strip, at the scene's pixel size (6 px per art px)
      if (epic && BUST.width) { var lc = lsOf(epic, t); if (lc > 520 && lc < 1500) { var sl = lc < 640 ? S.ease.out((lc - 520) / 120) : lc > 1350 ? 1 - S.ease.in((lc - 1350) / 150) : 1, pw = 42 * 8, ph = 18 * 8, ox = Math.round((-pw - 30 + (pw + 46) * sl) / 8) * 8, oy = 300;
        c.save(); c.imageSmoothingEnabled = false; c.fillStyle = '#0a0612'; c.fillRect(ox - 8, oy - 8, pw + 16, ph + 16); c.fillStyle = '#B060FF'; c.fillRect(ox - 8, oy - 8, pw + 16, 8); c.fillRect(ox - 8, oy + ph, pw + 16, 8);
        c.drawImage(BUST, 96 + 27, 48, 42, 18, ox, oy, pw, ph); c.restore(); } }
      var lb = 0; P.ev.forEach(function (e) { if (!e.last) return; if (t >= e.tap && t < e.snap) lb = step(0.1 * (t - e.tap) / e.strain, 5); else if (t >= e.snap && t < e.snap + 900) lb = 0.1; else if (t >= e.snap + 900 && t < e.snap + 1200) lb = step(0.1 * (1 - (t - e.snap - 900) / 300), 5); });
      if (lb > 0) S.letterbox(c, lb);
      var fa = 0; if (t > P.t1 - 800) fa = step(S.clamp01((t - (P.t1 - 800)) / 450), 4); if (t < P.t0 + 350) fa = Math.max(fa, step(1 - (t - P.t0) / 350, 4));
      if (fa > 0) { c.fillStyle = 'rgba(4,3,8,' + fa + ')'; c.fillRect(0, 0, 1280, 720); }
    }
  };
})();
