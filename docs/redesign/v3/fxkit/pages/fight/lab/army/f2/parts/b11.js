/* f2 copy of army/b11/piece.js (credit: its soldier). Patched by make-parts.py. */
window.PARTS = window.PARTS || {};
/* b11 THE SEALS v2 (army round 2, Opus 5.5 soldier b11, 2026-12-16). Built on a11 (seals, straps, verlet chains, hit-stop, debris that stays),
   a10 (the luck stream as the visible cause), a14 (the close shot: one big chest under a spotlight).
   ONE chest skin per tier on every path: r2a rung 1 COMMON, 2 UNCOMMON, 3 RARE, 4 EPIC.
   ONE pixel size per shot: everything is drawn into STAGE.shot(6) (214x120 art px) and presented once; EPIC punches to STAGE.shot(8) under its impact frame.
   THE RATCHET: everything before a seal's snap is computed from the schedule and from PAST outcomes only; e.out is never read before t >= e.snap.
   URL knobs (for the honesty check and the snap versions): ?a=XUU&b=DXU (outcomes per path: X exhale, U surge +1, D double +2), ?snap=1|2|3, ?only=a|b */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var SNAP = +(Q.get('snap') || 2);
  var INK = '#140c18', CREAM = '#FFF4D6';
  var WAX = {
    1: ['#3a2a24', '#6e5a4a', '#b8a58a', '#e0d3b8', '#fff4d6'], // COMMON: bone wax (reads on wood and iron)
    2: ['#0c2a16', '#1d5a32', '#2fa048', '#5CE06A', '#c8ffb0'],
    3: ['#0a1638', '#1c3a8a', '#2f6fd6', '#4AA0FF', '#bfe6ff'],
    4: ['#1e0a34', '#43197a', '#7d36cc', '#B060FF', '#ecc8ff']
  };
  var STEEL = ['#16121e', '#4c5263', '#838ca0', '#c6cdd9'];
  var NAMES = { 2: 'UNCOMMON', 3: 'RARE', 4: 'EPIC' }, COLS = { 2: '#5CE06A', 3: '#4AA0FF', 4: '#B060FF' }, DARK = { 2: '#08200f', 3: '#0a1226', 4: '#160826' };
  var GREY = ['#4a4856', '#6e6b7c', '#8f8c9c', '#b6b3c2'];
  var HS = { X: 60, 2: 70, 3: 85, 4: 120, D: 0 };
  var HOLD = { X: 1150, 2: 1750, 3: 2000, 4: 2900, D: 3100 };
  var CX = 320, BOT = 290; // the chest's bottom-centre in deck art px

  /* ---------- paths: one chest skin (r2a), seals placed in deck px offsets from the chest centre ---------- */
  var DEF = [
    { id: 'a', pos: [-18, 0, 18], order: [0, 2, 1], outs: (Q.get('a') || 'XUU').split('') },
    { id: 'b', pos: [-23, -8, 8, 23], order: [0, 1, 3, 2], outs: (Q.get('b') || 'DXU').split('') }
  ];
  if (Q.get('only')) DEF = DEF.filter(function (d) { return d.id === Q.get('only'); });
  var PATHS = [], T = 0;
  DEF.forEach(function (d, pi) {
    var P = { id: d.id, pi: pi, pos: d.pos, t0: T, ev: [] }, t = T + 1000, rung = 1, left = d.order.slice(), k = 0;
    while (left.length) { // every seal is always drawn and tapped (missing outcomes count as exhales)
      var seal = left.shift(), out = d.outs[k++] || 'X', last = left.length === 0; // "last" is known from the past only
      var e = { pi: pi, i: P.ev.length, seal: seal, out: out, last: last, from: rung };
      e.tap = t + 450; e.strain = last ? 760 : 420; e.snap = e.tap + e.strain;
      if (out === 'D') { e.partner = left.shift(); e.to = Math.min(4, rung + 2); }
      else if (out === 'U') e.to = Math.min(4, rung + 1); else e.to = rung;
      e.hs = out === 'X' ? HS.X : out === 'D' ? HS.D : HS[e.to];
      e.end = e.snap + (out === 'X' ? HOLD.X : out === 'D' ? HOLD.D : HOLD[e.to]) + (left.length === 0 ? 500 : 0);
      rung = e.to; t = e.end; P.ev.push(e);
    }
    P.t1 = t + 700; T = P.t1; PATHS.push(P);
  });
  PATHS.forEach(function (P) { P.ev.forEach(function (e, i) { var nx = P.ev[i + 1]; e.wordEnd = nx ? nx.tap - 250 : P.t1 - 500; }); });
  var DUR = T;
  // DOUBLE beat timing (relative to its snap): freeze 0, glow A 80, glow B 260, snap A 520 (the skipped tier flashes past), snap B 700 (the landing)
  var DB = { glowA: 80, glowB: 260, snapA: 520, snapB: 700 };

  /* ---------- helpers ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); }
  function line(c, x0, y0, x1, y1, col, th) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; c.fillStyle = col; th = th || 1; for (var i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th, th); }
  function ring(c, cx, cy, r, col) { if (r < 1) return; var n = Math.ceil(Math.PI * 2 * r * 1.3); c.fillStyle = col; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; c.fillRect(Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a)), 1, 1); } }
  function disc(c, cx, cy, r, col) { c.fillStyle = col; for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function step(v, n) { return Math.round(Math.max(0, Math.min(1, v)) * n) / n; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eOut(k) { return 1 - Math.pow(1 - k, 3); }
  function hexRGB(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }

  var S0 = null, CH = {}, SIL = {}, SEAL = {}, TXT = {}, DECK = null, DECKG = null, LIT = null, SPOT = {}, DWORD = null, BUST = null;
  function sil(img, col) { var k = (img.src || img.id || '') + img.width + 'x' + img.height + col; if (SIL[k]) return SIL[k]; var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; var g = cv.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); return (SIL[k] = cv); }
  /* text rasterised in ART px and alpha-thresholded once (a10's trick), so a word has the shot's pixel size */
  function word(s, size, fill, line1) {
    var k = s + size + fill + line1; if (TXT[k]) return TXT[k];
    var cv = document.createElement('canvas'), g = cv.getContext('2d'); g.font = size + "px 'Jersey 25'"; var w = Math.ceil(g.measureText(s).width) + 6, h = size + 6;
    cv.width = w; cv.height = h; g = cv.getContext('2d'); g.font = size + "px 'Jersey 25'"; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 3, h / 2 + 1);
    var id = g.getImageData(0, 0, w, h), d = id.data, m = new Uint8Array(w * h); for (var i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] >= 120 ? 1 : 0;
    var out = document.createElement('canvas'); out.width = w; out.height = h; var o = out.getContext('2d');
    var lc = hexRGB(line1), fc = hexRGB(fill), hi = [Math.min(255, fc[0] + 70), Math.min(255, fc[1] + 70), Math.min(255, fc[2] + 70)], od = o.createImageData(w, h), q = od.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var j = y * w + x, col = null;
      if (m[j]) col = (y > 0 && !m[j - w]) ? hi : fc;
      else { for (var dy = -1; dy <= 1 && !col; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) { col = lc; break; } }
        if (!col && y > 0 && m[(y - 1) * w + x]) col = lc; }
      if (col) { q[j * 4] = col[0]; q[j * 4 + 1] = col[1]; q[j * 4 + 2] = col[2]; q[j * 4 + 3] = 255; } }
    o.putImageData(od, 0, 0); return (TXT[k] = out);
  }
  /* the kit's seal frames (revealkit-art/seals/seal_iron.png, 48x40 frames, anchor 24,20), palette-mapped once per tier */
  var KIT = new Image(); KIT.src = '../../revealkit-art/seals/seal_iron.png';
  var DW = new Image(); DW.src = '../../revealkit-art/seals/double_word.png';
  var BIMG = new Image(); BIMG.src = '../../revealkit-art/busts/busts_captain.png';
  var MAPFROM = ['#1a1c2a', '#343850', '#565c78', '#828aa6', '#b8c2dc'];
  function sealFrame(tier, row, col) {
    var k = tier + '-' + row + '-' + col; if (SEAL[k]) return SEAL[k];
    var cv = document.createElement('canvas'); cv.width = 48; cv.height = 40; var g = cv.getContext('2d'); g.drawImage(KIT, col * 48, row * 40, 48, 40, 0, 0, 48, 40);
    var id = g.getImageData(0, 0, 48, 40), d = id.data, w = WAX[tier], map = {};
    MAPFROM.forEach(function (h, i) { map[h] = hexRGB(w[i]); }); map['#ffffff'] = hexRGB(CREAM);
    for (var i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; var h = '#' + [d[i], d[i + 1], d[i + 2]].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); var m = map[h]; if (m) { d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; } }
    g.putImageData(id, 0, 0); cv.id = 'seal' + k; return (SEAL[k] = cv);
  }
  function drawSeal(c, x, y, tier, stage) { var f = stage ? sealFrame(tier, 2, stage - 1) : sealFrame(tier, 0, 0); c.drawImage(f, Math.round(x) - 24, Math.round(y) - 20); }
  function drawHalf(c, x, y, tier, side, quarter) { var f = sealFrame(tier, 0, 0); c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(quarter * Math.PI / 2 * side);
    if (side < 0) c.drawImage(f, 17, 13, 7, 14, -7, -7, 7, 14); else c.drawImage(f, 24, 13, 7, 14, 0, -7, 7, 14); c.restore(); }

  /* ---------- deterministic simulations (cached per event; filming seeks forwards) ---------- */
  var SIMS = {}, DT = 1 / 60;
  function simGet(key, make, ms, stepFn) { var s = SIMS[key], target = Math.floor(Math.min(ms, 3000) / (1000 / 60)); if (!s || s.step > target) s = SIMS[key] = { step: 0, st: make() }; while (s.step < target) { stepFn(s.st); s.step++; } return s.st; }
  function shardStep(list) { list.forEach(function (p) { if (p.rest) return; if (p.half) p.spin += DT; p.vy += p.g * DT; p.x += p.vx * DT; p.y += p.vy * DT;
    if (p.y >= p.gy) { p.y = p.gy; if (Math.abs(p.vy) > 40) { p.vy *= -0.32; p.vx *= 0.6; } else { p.vy = 0; p.vx *= 0.7; if (Math.abs(p.vx) < 4) p.rest = true; } } }); }
  function makeShards(seed, x, y, tier, n, power, limp, cork) {
    var r = rng(seed), w = limp ? GREY : WAX[tier].slice(1), out = [];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.5, sp = power * (0.45 + r() * 0.75);
      if (i < 2) { var sd = i ? 1 : -1; out.push({ half: sd, spin: 0, x: x + sd * 3, y: y + (cork ? -22 : 0), vx: sd * power * (limp ? 0.18 : 0.35 + r() * 0.2), vy: limp ? -40 : -power * (0.9 + r() * 0.3) * (cork ? 0.3 : 1), g: 520, gy: BOT - 2 + i * 3 + (r() * 4 | 0), s: 0 }); continue; }
      out.push({ x: x + (r() - 0.5) * 4, y: y + (r() - 0.5) * 4 + (cork ? -22 : 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * (limp ? 0.4 : 1), g: 520, gy: BOT - 1 + Math.floor(r() * 9), col: w[Math.floor(r() * 3)], s: i < 4 ? 3 : r() < 0.35 ? 2 : 1 });
    }
    return out;
  }
  function chainStep(ch) { var g = 560;
    ch.forEach(function (pts) {
      pts.forEach(function (p) { var vx = (p.x - p.px) * 0.996, vy = (p.y - p.py) * 0.996; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * DT * DT; if (p.y > p.gy) { p.y = p.gy; p.py = p.y + vy * 0.3; p.px = p.x - vx * 0.55; } });
      for (var k = 0; k < 4; k++) for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001, f = (d - 3) / d * 0.5; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; }
    }); }
  function makeChain(seed, sx, top, sealY, bot, side, power) {
    var r = rng(seed), halves = [];
    function half(y0, y1, up) { var pts = [], n = Math.max(2, Math.round(Math.abs(y1 - y0) / 3)); for (var i = 0; i <= n; i++) { var y = y0 + (y1 - y0) * i / n, f = 1 - i / n;
      var vx = side * (10 + power * 1.1 * f * (0.8 + r() * 0.4)), vy = (up ? -power * 2.4 : -power * 0.5) * f - 10; pts.push({ x: sx, y: y, px: sx - vx * DT, py: y - vy * DT, gy: BOT - 2 + (i % 3) * 2 }); } return pts; }
    halves.push(half(sealY - 6, top, true)); halves.push(half(sealY + 6, bot, false)); halves[1].forEach(function (p) { p.px = p.x + side * 30 * DT * 2; });
    return halves;
  }
  function drawStrap(c, x, top, bot, jit) { x += jit; var i = 0;
    for (var y = top; y < bot - 2; y += 3, i++) { if (i % 2 === 0) { px(c, x - 2, y, 5, 4, STEEL[0]); px(c, x - 1, y, 3, 4, STEEL[2]); px(c, x, y + 1, 1, 2, STEEL[0]); px(c, x - 1, y, 1, 1, STEEL[3]); } else { px(c, x - 1, y, 3, 4, STEEL[0]); px(c, x, y, 1, 4, STEEL[3]); } } }
  function drawLoose(c, pts) {
    for (var i = 0; i < pts.length - 1; i++) line(c, pts[i].x - 1, pts[i].y - 1, pts[i + 1].x - 1, pts[i + 1].y - 1, STEEL[0], 2);
    pts.forEach(function (p, i) { if (i % 2 === 0) { px(c, p.x - 2, p.y - 2, 4, 4, STEEL[0]); px(c, p.x - 1, p.y - 2, 2, 1, STEEL[3]); px(c, p.x - 2, p.y - 1, 1, 2, STEEL[2]); px(c, p.x + 1, p.y - 1, 1, 2, STEEL[2]); } else { px(c, p.x - 1, p.y - 1, 2, 2, STEEL[0]); px(c, p.x - 1, p.y - 1, 1, 1, STEEL[3]); } }); }
  var HAND = ['..X....', '.XWX...', '.XWX...', '.XWXXX.', 'XXWWWWX', 'XWWWWWX', 'XWWWWWX', '.XWWWX.', '..XXX..'];
  function drawHand(c, x, y) { for (var r = 0; r < HAND.length; r++) for (var k = 0; k < 7; k++) { var ch = HAND[r][k]; if (ch === 'X') px(c, x + k - 2, y + r, 1, 1, INK); else if (ch === 'W') px(c, x + k - 2, y + r, 1, 1, CREAM); } }
  function spark(c, x, y, r, col) { line(c, x - r, y, x + r, y, col); line(c, x, y - r, x, y + r, col); }
  var CLOVER = ['.GG.GG.', 'GLLGLLG', 'GLLGLLG', '.GGGGG.', 'GLLGLLG', 'GLLGLLG', '.GG.GG.'];
  function drawClover(c, x, y, pump) { for (var r = 0; r < 7; r++) for (var k = 0; k < 7; k++) { var ch = CLOVER[r][k]; if (ch === '.') continue; px(c, x + k, y + r - pump, 1, 1, ch === 'G' ? '#2E8C46' : '#B4F57A'); }
    px(c, x + 3, y + 7 - pump, 1, 2, '#2E8C46'); px(c, x + 1, y + 1 - pump, 1, 1, '#E2FFB0'); }

  /* the luck stream (a10): clover motes on one cubic curve from the docked clover into the straining seal. Its look depends ONLY on (tap, strain): identical for every outcome */
  function streamPt(a, b, k) { var c1 = [a[0] + 40, a[1] - 10], c2 = [b[0] - 10, b[1] - 50], u = 1 - k; return [u * u * u * a[0] + 3 * u * u * k * c1[0] + 3 * u * k * k * c2[0] + k * k * k * b[0], u * u * u * a[1] + 3 * u * u * k * c1[1] + 3 * u * k * k * c2[1] + k * k * k * b[1]]; }
  function drawStream(c, t, e, from, to) {
    var a = t - e.tap; if (a < 0 || a > e.strain) return;
    for (var m = 0; m < 22; m++) { var k = ((a / 330) + m / 22) % 1; if (a < 330 && k > a / 330) continue; var p = streamPt(from, to, k), col = m % 4 === 0 ? '#E2FFB0' : m % 2 ? '#72E05E' : '#B4F57A';
      px(c, p[0] + (m % 3 === 0 ? 1 : 0), p[1], m % 5 === 0 ? 2 : 1, 1, col); }
  }

  var OBJ = {
    dur: DUR,
    setup: function (S) {
      if (S0) return; S0 = S;
      DECK = document.createElement('canvas'); DECK.width = 640; DECK.height = 360; var g = DECK.getContext('2d'); ['sky', 'ship', 'deck', 'us'].forEach(function (n) { g.drawImage(S.img('deck-' + n), 0, 0); });
      // the FREEZE deck: grey, cool, pre-baked once
      DECKG = document.createElement('canvas'); DECKG.width = 640; DECKG.height = 360; var gg = DECKG.getContext('2d'); gg.drawImage(DECK, 0, 0); var id = gg.getImageData(0, 0, 640, 360), d = id.data;
      for (var i = 0; i < d.length; i += 4) { var l = d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15; l = l * 0.72; d[i] = l * 0.92; d[i + 1] = l * 0.96; d[i + 2] = Math.min(255, l * 1.12 + 6); } gg.putImageData(id, 0, 0);
      // the RARE lit deck (a11): blue light ADDED to the world
      LIT = document.createElement('canvas'); LIT.width = 640; LIT.height = 360; var gl = LIT.getContext('2d'); gl.drawImage(DECK, 0, 0); gl.globalCompositeOperation = 'screen'; gl.fillStyle = '#1f4f9e'; gl.fillRect(0, 0, 640, 360); gl.globalCompositeOperation = 'multiply'; gl.fillStyle = '#a8ccff'; gl.fillRect(0, 0, 640, 360);
      // the spotlight (a14's close shot): stepped darkness bands with a dithered edge, baked per shot size
      [6, 8].forEach(function (k) { var w = Math.ceil(1280 / k), h = Math.ceil(720 / k), cv = document.createElement('canvas'); cv.width = w; cv.height = h; var c2 = cv.getContext('2d'), cx = w / 2, cy = h * 0.62;
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var dx = (x - cx) / (w * 0.42), dy = (y - cy) / (h * 0.62), dd = Math.sqrt(dx * dx + dy * dy) + (((x + y) & 1) ? 0.04 : -0.04), a = dd < 0.78 ? 0 : dd < 0.98 ? 0.22 : dd < 1.2 ? 0.4 : 0.55; if (a) { c2.fillStyle = 'rgba(6,4,14,' + a + ')'; c2.fillRect(x, y, 1, 1); } }
        SPOT[k] = cv; });
      // pre-warm the seal frames
      [1, 2, 3, 4].forEach(function (tier) { sealFrame(tier, 0, 0); [0, 1, 2].forEach(function (f) { sealFrame(tier, 2, f); }); });
    },
    draw: function (ctx, t, S) {
      var P = PATHS[0]; PATHS.forEach(function (p) { if (t >= p.t0) P = p; });
      var EV = P.ev;
      // ---------- state from the PAST only ----------
      function rungAt(tt) { var r = 1; EV.forEach(function (e) { if (tt < e.snap || e.out === 'X') return;
        if (e.out === 'D') { if (tt >= e.snap + DB.snapB) r = e.to; else if (tt >= e.snap + DB.snapA) r = e.from + 1; } else if (tt >= e.snap + e.hs) r = e.to; }); return r; }
      var rung = rungAt(t), img = S.chest('r2d', rung), cw = img.width, chh = img.height;
      var epic = null; EV.forEach(function (e) { if (t >= e.snap && e.out !== 'X' && e.to === 4 && e.out === 'U') epic = e; });
      var k = 6, ox = CX - 107, oy = BOT - 108; // camera: chest bottom at shot y 108
      if (epic && t >= epic.snap + epic.hs) { k = 8; ox = CX - 80; oy = BOT - 84; }
      var c = S.shot(k), SW = Math.ceil(1280 / k), SH = Math.ceil(720 / k);
      // screen shake (after resolves only)
      var sx = 0, sy = 0;
      EV.forEach(function (e) { if (t < e.snap) return; var d, f;
        if (e.out === 'D') { d = t - e.snap - DB.snapB; if (d >= 0 && d < 420) { f = Math.floor(d / 33); var b = d < 130 ? 2 : 1; sx = f % 2 ? b : -b; sy = f % 3 === 0 ? -1 : 0; } d = t - e.snap - DB.snapA; if (d >= 0 && d < 100) sy = Math.floor(d / 33) % 2 ? 1 : 0; return; }
        d = t - e.snap - e.hs; if (d < 0) return; f = Math.floor(d / 33);
        if (SNAP === 2 && d < 66) sy = d < 33 ? 1 : 0; // v2: every snap kicks the camera 1 px
        if (e.out === 'U' && e.to === 3 && d < 100) sy = d < 50 ? -1 : 1;
        if (e.out === 'U' && e.to === 4 && d < 360) { var a2 = d < 140 ? 2 : 1; sx = f % 2 ? a2 : -a2; sy = f % 3 === 0 ? -a2 : 0; }
      });
      c.save(); c.translate(-ox + sx, -oy + sy);
      // ---------- chest geometry ----------
      var lift = 0, dyc = 0, dxc = 0;
      if (epic) { var le = t - epic.snap - epic.hs; if (le >= 0) lift = Math.round(7 * eOut(clamp01(le / 450))) + (le > 450 ? Math.round(Math.sin((le - 450) / 260) * 1.2) : 0); }
      EV.forEach(function (e) { if (t >= e.tap && t < e.snap) { var kk = (t - e.tap) / e.strain; if (kk > 0.5) dxc = Math.floor(t / 50) % 2 ? 1 : -1; } }); // the tremble: identical for every outcome
      var frozen = null; EV.forEach(function (e) { if (e.out === 'D' && t >= e.snap && t < e.snap + DB.snapA) frozen = e; });
      EV.forEach(function (e) { if (t < e.snap) return; var ls = t - e.snap - e.hs; if (ls < 0) return;
        if (e.out === 'X' && ls >= 60 && ls < 760) dyc = 1; // THE SIGH: the chest sinks 1 px, holds, then rises back
        if (e.out === 'U' && e.to === 2 && ls > 240 && ls < 600) { var H = [0, -2, -4, -5, -5, -4, -2, 0, 1, 1, 0]; dyc = H[Math.min(10, Math.floor((ls - 240) / 33))]; }
        if (e.out === 'D') { var ld = t - e.snap - DB.snapB; if (ld > 0 && ld < 380) { var H2 = [0, -3, -6, -7, -7, -6, -3, 0, 1, 1, 0, 0]; dyc = H2[Math.min(11, Math.floor(ld / 33))]; } }
      });
      var by = BOT - lift + dyc, bx = CX + dxc, top = by - chh, left = Math.round(bx - cw / 2);
      var im1 = S.chest('r2d', 1);
      function sealXY(j) { return [CX + P.pos[j], BOT - Math.round(im1.height * 0.42)]; }
      var sTop = BOT - im1.height + 4;

      // ---------- impact frames: dark two-tone (a11), never white ----------
      var impact = null;
      EV.forEach(function (e) { if (t < e.snap) return; var d;
        if (e.out === 'U' && e.to === 3) { d = t - e.snap - e.hs; if (d >= 0 && d < 67) impact = { bg: '#0a1640', fg: '#bfe6ff', r: 3 }; }
        if (e.out === 'U' && e.to === 4) { d = t - e.snap - e.hs; if (d >= 0 && d < 100) impact = { bg: '#12061f', fg: '#ecc8ff', r: 4, lines: '#7d36cc' }; }
        if (e.out === 'D') { d = t - e.snap - DB.snapB; if (d >= 0 && d < 67) impact = { bg: '#0a1640', fg: '#bfe6ff', r: 3, lines: '#2f6fd6' }; }
      });
      if (impact) {
        px(c, ox - 4, oy - 4, SW + 8, SH + 8, impact.bg);
        if (impact.lines) { var rr = rng(9 + Math.floor(t / 50)); for (var q = 0; q < 30; q++) { var a = rr() * Math.PI * 2; line(c, bx + Math.cos(a) * 200, by - 29 + Math.sin(a) * 200, bx + Math.cos(a) * 46, by - 29 + Math.sin(a) * 46, impact.lines); } }
        var imi = S.chest('r2d', impact.r); c.drawImage(sil(imi, impact.fg), Math.round(bx - imi.width / 2), by - imi.height);
        c.restore(); S.present(ctx, k); return;
      }
      // ---------- world ----------
      c.drawImage(frozen ? DECKG : DECK, 0, 0);
      // RARE: the light runs along the planks, row by row, out from the chest (not a circle)
      var rareE = null, rl = -1; EV.forEach(function (e) { if (t < e.snap) return; if (e.out === 'U' && e.to === 3) { rareE = e; rl = t - e.snap - e.hs - 67; } if (e.out === 'D') { rareE = e; rl = t - e.snap - DB.snapB - 67; } });
      if (rareE && rl >= 0 && rl < 1300) {
        var R0 = 340 * eOut(clamp01(rl / 700)), fadeA = rl < 700 ? 1 : step(1 - (rl - 700) / 600, 4);
        if (fadeA > 0) { c.globalAlpha = fadeA;
          for (var yy = oy; yy < oy + SH; yy += 3) { var rowR = rng(4000 + yy)(), dist = Math.abs(yy - (BOT - 4)), w2 = Math.round(R0 * (0.78 + rowR * 0.3) - dist * (yy < BOT - 70 ? 3.2 : 1.6)); if (w2 <= 0) continue; // each plank row runs at its own speed: light RUNNING along the planks
            c.drawImage(LIT, CX - w2, yy, w2 * 2, 3, CX - w2, yy, w2 * 2, 3); if (rl < 700) { px(c, CX - w2, yy, 1, 3, '#bfe6ff'); px(c, CX + w2 - 1, yy, 1, 3, '#bfe6ff'); } }
          c.globalAlpha = 1; }
        if (rl < 900) { var colH = Math.round(110 * eOut(clamp01(rl / 300))), cA = step(1 - rl / 900, 3); c.globalAlpha = cA * 0.55; c.globalCompositeOperation = 'screen';
          px(c, CX - 24, BOT - colH, 48, colH, '#1f4a9a'); px(c, CX - 14, BOT - colH, 28, colH, '#2f6fd6'); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      }
      // EPIC: speed lines behind the chest
      if (epic) { var lE = t - epic.snap - epic.hs - 100; if (lE >= 0 && lE < 700) { var r3 = rng(31 + Math.floor(lE / 50)), n3 = lE < 380 ? 26 : 14; for (var q3 = 0; q3 < n3; q3++) { var a3 = r3() * Math.PI * 2, r0 = 52 + r3() * 20; line(c, bx + Math.cos(a3) * 160, by - 30 + Math.sin(a3) * 110, bx + Math.cos(a3) * r0, by - 30 + Math.sin(a3) * r0 * 0.7, r3() < 0.5 ? '#43197a' : '#7d36cc', r3() < 0.3 ? 2 : 1); } }
        var sw = Math.max(10, Math.round(cw * 0.75 - lift * 1.5)); px(c, CX - sw / 2, BOT - 1, sw, 2, '#3a2418'); }

      // ---------- debris on the deck first (it lies BEHIND the chest's front edge) and the chest ----------
      var debrisFront = [];
      EV.forEach(function (e) { if (t < e.snap) return; debrisFront.push(e); });

      // the chest (with the surge's colour wipe spreading out from the seal that broke)
      var wipe = null; EV.forEach(function (e) { if (t < e.snap) return; var lu = -1, fromR = e.from, toR = e.to;
        if (e.out === 'U' && e.to === 2) lu = t - e.snap - e.hs;
        if (e.out === 'D') { lu = t - e.snap - DB.snapA; toR = e.from + 1; }
        if (lu >= 0 && lu < 200) wipe = { k: lu / 200, fromR: fromR, toR: toR, sx: CX + P.pos[e.seal] }; });
      if (wipe) { var imA = S.chest('r2d', wipe.fromR), imB = S.chest('r2d', wipe.toR); c.drawImage(imA, Math.round(bx - imA.width / 2), by - imA.height);
        var lb = Math.round(bx - imB.width / 2), rad = Math.round((imB.width + 10) * wipe.k), sxx = wipe.sx - lb, x0 = Math.max(0, sxx - rad), x1 = Math.min(imB.width, sxx + rad);
        if (x1 > x0) c.drawImage(imB, x0, 0, x1 - x0, imB.height, lb + x0, by - imB.height, x1 - x0, imB.height);
        var ed = sil(imB, WAX[wipe.toR][4]); [x0, x1 - 1].forEach(function (ex) { if (ex >= 0 && ex < imB.width) c.drawImage(ed, ex, 0, 1, imB.height, lb + ex, by - imB.height, 1, imB.height); });
      } else c.drawImage(frozen ? sil(img, '#9a9cb0') : img, left, top);
      if (frozen) { c.globalAlpha = 0.5; c.drawImage(img, left, top); c.globalAlpha = 1; }
      // the skipped tier flashing past (DOUBLE): the chest is UNCOMMON for 180 ms with a green rim flash
      EV.forEach(function (e) { if (e.out !== 'D' || t < e.snap) return; var d = t - e.snap - DB.snapA; if (d >= 0 && d < 66) { c.globalAlpha = 0.75; c.drawImage(sil(S.chest('r2d', e.from + 1), '#c8ffb0'), Math.round(bx - S.chest('r2d', e.from + 1).width / 2), by - S.chest('r2d', e.from + 1).height); c.globalAlpha = 1; } });
      // a living hold: a shine sweeps across the chest every 0.9 s after a climb
      var lastUp = null; EV.forEach(function (e) { if (t >= e.snap && e.out !== 'X') lastUp = e; });
      if (lastUp && rung > 1 && !frozen) { var lsh = t - lastUp.snap - (lastUp.out === 'D' ? DB.snapB : lastUp.hs) - 700; if (lsh > 0) { var ph = lsh % 900; if (ph < 300) { var shx = Math.round(-4 + (cw + 8) * ph / 300), shs = sil(img, WAX[rung][4]); c.globalAlpha = 0.8; for (var q9 = 0; q9 < 3; q9++) { var cx9 = shx + q9; if (cx9 >= 0 && cx9 < cw) c.drawImage(shs, cx9, 0, 1, chh, left + cx9, top, 1, chh); } c.globalAlpha = 1; } } }
      // UNCOMMON: 2-frame light silhouette on the snap (the smallest climb gets the smallest hit)
      EV.forEach(function (e) { if (t < e.snap) return; var d = t - e.snap - e.hs; if (e.out === 'U' && e.to === 2 && d >= 0 && d < 50) { c.globalAlpha = 0.7; c.drawImage(sil(im1, '#c8ffb0'), Math.round(bx - im1.width / 2), by - im1.height); c.globalAlpha = 1; } });
      // EPIC: arcs + the lid seam (the lid is free)
      if (epic) { var lE2 = t - epic.snap - epic.hs - 100; if (lE2 >= 0 && lE2 < 2300 && (lE2 < 1000 || Math.floor(lE2 / 100) % 3 !== 0)) { var r4 = rng(55 + Math.floor(lE2 / 50)); for (var k4 = 0; k4 < 3; k4++) { var a0 = r4() * Math.PI * 2, prev = null; for (var s4 = 0; s4 < 6; s4++) { var aa = a0 + s4 * 0.2, pxx = bx + Math.cos(aa) * (cw / 2 + 4) + (r4() - 0.5) * 4, pyy = by - chh / 2 + Math.sin(aa) * (chh / 2 + 4) + (r4() - 0.5) * 4; if (prev) line(c, prev[0], prev[1], pxx, pyy, '#B060FF'); prev = [pxx, pyy]; if (s4 % 2) px(c, pxx, pyy, 1, 1, '#ecc8ff'); } } }
        if (lE2 > 1500) { var fl = Math.floor(lE2 / 66) % 3; if (fl) line(c, left + 4, top + Math.round(chh * 0.36), left + cw - 5, top + Math.round(chh * 0.36), fl === 1 ? '#ecc8ff' : '#B060FF'); } }

      // ---------- straps and intact seals (pre-snap: schedule + past only) ----------
      var clov = [ox + 6, oy + 5];
      EV.forEach(function (e, idx) {
        var seals = [e.seal]; if (e.partner != null && t >= e.snap) seals.push(e.partner);
        // the partner of a DOUBLE is drawn as an ordinary seal until the snap; then it belongs to the double's beat
        var intactUntil = e.snap; if (e.out === 'D' && t >= e.snap) intactUntil = e.snap + DB.snapA;
        var tierNow = rungAt(t - 70 * idx);
        if (t < intactUntil) {
          var xy = sealXY(e.seal), sxp = xy[0], syp = xy[1] + dyc - lift;
          var straining = t >= e.tap && t < e.snap, kk = straining ? (t - e.tap) / e.strain : 0, jit = straining && kk > 0.25 ? (Math.floor(t / 33) % 2 ? 1 : -1) : 0;
          drawStrap(c, sxp + dxc, sTop + dyc, BOT + dyc, jit);
          var stage = straining ? Math.min(3, 1 + Math.floor(kk * 3)) : (t >= e.snap ? 3 : 0);
          var sw2 = (SNAP === 2 && straining && kk > 0.6) ? (Math.floor(t / 33) % 2) : 0; // v2: the seal swells and throbs in the last 40% of the strain
          drawSeal(c, sxp + dxc + jit * 0, syp - sw2, tierNow, stage);
          if (straining) { drawStream(c, t, e, [clov[0] + 3, clov[1] + 3], [sxp, syp]); // the luck flows INTO the seal: same for every outcome
            for (var m0 = 0; m0 < 10; m0++) { var fr0 = ((t - e.tap) / 260 + m0 / 10) % 1, a0g = m0 * 2.4, r0g = 4 + 14 * (1 - fr0); px(c, sxp + Math.cos(a0g) * r0g, syp + Math.sin(a0g) * r0g * 0.8, 1, 1, m0 % 3 ? '#B4F57A' : CREAM); } }
          // the next seal glows; the hand comes in and taps
          var prevEnd = idx ? EV[idx - 1].end : P.t0 + 600;
          if (!frozen && t > Math.max(prevEnd - 100, e.tap - 450) && t < e.tap) { if (Math.floor(t / 133) % 2 === 0) ring(c, sxp, syp, 8, CREAM); else ring(c, sxp, syp, 9, WAX[tierNow][4]); }
          if (t > e.tap - 380 && t < e.tap + 110) { var hy = (t > e.tap - 60 && t < e.tap + 70) ? 2 : (Math.floor(t / 133) % 2); drawHand(c, sxp + 4, syp + 4 + hy); }
        }
        // the DOUBLE's partner seal before its own snap
        if (e.partner != null && t < e.snap + DB.snapB) { var pxy = sealXY(e.partner); drawStrap(c, pxy[0] + dxc, sTop + dyc, BOT + dyc, 0); drawSeal(c, pxy[0] + dxc, pxy[1] + dyc, rungAt(t), t >= e.snap + DB.glowB ? 2 : 0); }
        // the DOUBLE's glow: two seals light up green in the frozen world, linked by a thread of luck
        if (e.out === 'D' && t >= e.snap && t < e.snap + DB.snapB) { var d0 = t - e.snap, A = sealXY(e.seal), B = sealXY(e.partner), bl = Math.floor(d0 / 66) % 2;
          function glow(X, d1) { var gr = Math.min(3, Math.floor(d1 / 40)); drawSeal(c, X[0], X[1], 2, 3); ring(c, X[0], X[1], 8 + gr + bl, '#5CE06A'); ring(c, X[0], X[1], 9 + gr + bl, '#c8ffb0'); ring(c, X[0], X[1], 12 + gr * 2, '#2fa048');
            for (var o5 = 0; o5 < 4; o5++) { var an = d1 / 140 + o5 * Math.PI / 2; spark(c, X[0] + Math.cos(an) * (13 + gr), X[1] + Math.sin(an) * (11 + gr), 1, o5 % 2 ? '#E2FFB0' : '#5CE06A'); } }
          if (d0 >= DB.glowA && d0 < DB.snapA) glow(A, d0 - DB.glowA);
          if (d0 >= DB.glowB) { glow(B, d0 - DB.glowB); var kl = clamp01((d0 - DB.glowB) / 160); for (var q5 = 0; q5 < 12 * kl; q5++) { var u5 = q5 / 12; px(c, A[0] + (B[0] - A[0]) * u5, A[1] - Math.sin(u5 * Math.PI) * 6, 1, 1, q5 % 2 ? '#B4F57A' : '#E2FFB0'); } } }
      });

      // ---------- breaks: hit-stop pose, then halves, chips, chains (they STAY on the deck) ----------
      function breakAt(e, seal, t0, tierAtSnap, kind) {
        var ls = t - t0, xy = sealXY(seal), side = P.pos[seal] < 0 ? -1 : P.pos[seal] > 0 ? 1 : (e.i % 2 ? 1 : -1);
        if (ls < 0) return; var hs = kind === 'X' ? HS.X : kind === 'D' ? 50 : e.hs;
        if (frozen && frozen !== e) ls = Math.min(ls, frozen.snap - t0); // a freeze stops every older piece in the air too
        if (frozen === e) return; // drawn by the DOUBLE beat
        if (ls < hs) { // the held moment: the seal split in two, a line of light in the crack
          drawStrap(c, xy[0], sTop, BOT, 0); drawHalf(c, xy[0] - 1 - (SNAP === 2 && ls < 34 ? 0 : 1), xy[1] + 1, tierAtSnap, -1, 0); drawHalf(c, xy[0] + 1, xy[1] - 1, tierAtSnap, 1, 0);
          line(c, xy[0], xy[1] - 7, xy[0] + 1, xy[1] - 1, CREAM); line(c, xy[0] + 1, xy[1] - 1, xy[0], xy[1] + 7, CREAM); return; }
        var ms = ls - hs + 16, limp = kind === 'X', cork = SNAP === 3 && !limp;
        var power = kind === 'D' ? 110 : limp ? 38 : e.last ? 90 : 72;
        var ch = simGet('c' + P.pi + '-' + seal, function () { return makeChain(77 + P.pi * 31 + seal, xy[0], sTop, xy[1], BOT - 1, side, limp ? 30 : power); }, ms, chainStep);
        ch.forEach(function (h) { drawLoose(c, h); });
        // v3 "cork": the seal pops off WHOLE, spins up, and cracks in the air at the top of its flight
        if (cork && ms < 200) { var cy = xy[1] - 22 * eOut(ms / 200), q = Math.floor(ms / 50) % 4; c.save(); c.translate(xy[0], Math.round(cy)); c.rotate(q * Math.PI / 2); c.drawImage(sealFrame(tierAtSnap, 0, 0), -24, -20); c.restore(); }
        else { var ms2 = cork ? ms - 200 : ms;
          var sh = simGet('s' + P.pi + '-' + seal, function () { return makeShards(1000 + P.pi * 50 + seal, xy[0], xy[1], tierAtSnap, kind === 'D' ? 26 : limp ? 8 : 18, kind === 'D' ? 200 : 160, limp, cork); }, ms2, shardStep);
          sh.forEach(function (p) { if (p.half) { drawHalf(c, p.x, p.y - 4, limp ? 1 : tierAtSnap, p.half, Math.floor(p.spin / (limp ? 0.2 : 0.075)) % 4); return; }
            if (p.s === 3) { px(c, p.x - 1, p.y - 2, 3, 3, WAX[tierAtSnap][0]); px(c, p.x - 1, p.y - 2, 2, 2, p.col); } else { px(c, p.x, p.y, p.s, 1, p.col); if (p.s === 2) px(c, p.x, p.y - 1, 1, 1, p.col); } }); }
        var sxs = xy[0], sys = cork ? xy[1] - 22 : xy[1], lsx = cork ? ms - 200 : ms;
        if (!limp && lsx >= 0 && lsx < 70) { spark(c, sxs, sys, lsx < 30 ? 9 : 6, CREAM); if (lsx < 20) px(c, sxs - 1, sys - 1, 3, 3, CREAM); }
        if (!limp && lsx >= 0 && lsx < 170) ring(c, sxs, sys, Math.round(7 + lsx / (SNAP === 2 ? 10 : 15)), lsx < 70 ? CREAM : WAX[tierAtSnap][3]);
        if (SNAP === 2 && !limp && lsx >= 0 && lsx < 120) ring(c, sxs, sys, Math.round(4 + lsx / 6), WAX[tierAtSnap][4]);
      }
      EV.forEach(function (e) { if (t < e.snap) return; var tier0 = rungAt(e.snap - 1);
        if (e.out === 'D') { breakAt(e, e.seal, e.snap + DB.snapA, tier0, 'D'); breakAt(e, e.partner, e.snap + DB.snapB, tier0 + 1, 'D'); }
        else breakAt(e, e.seal, e.snap, tier0, e.out); });
      // the DOUBLE's frozen moment: the struck seal hangs, still, mid-strain
      if (frozen && t - frozen.snap < DB.glowA) { var fxy = sealXY(frozen.seal); drawStrap(c, fxy[0], sTop, BOT, 0); drawSeal(c, fxy[0], fxy[1], rungAt(frozen.snap - 1), 3); }

      // ---------- THE SIGH (exhale): the luck that went in puffs back out as grey wax smoke; the chest sinks 1 px ----------
      EV.forEach(function (e) { if (t < e.snap || e.out !== 'X') return; var ls = t - e.snap - HS.X; if (ls < 0 || ls > 1300) return;
        var xy = sealXY(e.seal), r5 = rng(300 + P.pi * 9 + e.seal);
        for (var m = 0; m < 9; m++) { var ang = -Math.PI / 2 + (r5() - 0.5) * 2.2, sp = 14 + r5() * 16, dl = m * 25, age = ls - dl; if (age < 0) continue; var kA = age / 1000, life = 0.75 + r5() * 0.35; if (kA > life) continue;
          var dist = sp * (1 - Math.exp(-kA * 4)) * 1.4, x5 = xy[0] + Math.cos(ang) * dist, y5 = xy[1] + Math.sin(ang) * dist * 0.8 - kA * 10, rad = Math.round(1 + 3 * Math.min(1, kA * 3) - (kA > life * 0.7 ? 1 : 0));
          if (kA > life * 0.6) { var sp5 = Math.floor(t / 50 + m) % 2; for (var q6 = 0; q6 < 5; q6++) if ((q6 + sp5) % 2) px(c, x5 + (q6 - 2) * 2, y5 + (q6 % 2 ? -1 : 1), 1, 1, GREY[2]); continue; }
          disc(c, x5, y5, rad, GREY[1]); disc(c, x5 - 1, y5 - 1, Math.max(1, rad - 1), GREY[2]); px(c, x5 - rad + 1, y5 - rad + 1, 1, 1, GREY[3]); }
        // a few grey motes (the luck that did not take) drift up from the seam
        for (var m2 = 0; m2 < 10; m2++) { var age2 = ls - m2 * 40; if (age2 < 0 || age2 > 900) continue; var x6 = left + 6 + r5() * (cw - 12), y6 = by - Math.round(chh * 0.6) - age2 / 1000 * 22; if (age2 > 600 && Math.floor(t / 33) % 2) continue; px(c, x6 + Math.sin(age2 / 140 + m2), y6, 1, 1, m2 % 2 ? GREY[3] : GREY[2]); }
        if (ls < 280) { var dd = Math.round(ls / 70); px(c, left - 2 - dd, BOT - 2, 2, 1, '#c9a77c'); px(c, left + cw + dd, BOT - 2, 2, 1, '#c9a77c'); }
        if (e.last && ls > 300 && ls < 1100) { var gl = Math.floor(ls / 66) % 3; if (gl) line(c, left + 4, top + Math.round(chh * 0.36), left + cw - 5, top + Math.round(chh * 0.36), gl === 1 ? WAX[rung][4] : WAX[rung][3]); }
      });
      // SURGE: the luck bursts out of the broken seal as green sparks (a pop of colour after the wipe)
      EV.forEach(function (e) { if (t < e.snap || e.out === 'X') return; var ls = t - e.snap - (e.out === 'D' ? DB.snapB : e.hs); if (ls < 150 || ls > 1000) return; var to = e.to, r6 = rng(600 + e.i + P.pi * 7), a6 = (ls - 150) / 1000;
        for (var m6 = 0; m6 < 18; m6++) { var vx6 = (r6() - 0.5) * 140, vy6 = -(60 + r6() * 80), x6 = CX + (r6() - 0.5) * cw * 0.8 + vx6 * a6, y6 = top + 6 + vy6 * a6 + 0.5 * 300 * a6 * a6, col6 = WAX[to][2 + Math.floor(r6() * 3)];
          if (a6 > 0.55 && (m6 + Math.floor(t / 33)) % 2) continue; if (m6 % 4 === 0) spark(c, x6, y6, 1, col6); else px(c, x6, y6, 1, 1, col6); } });

      // the docked luck clover (the stream's source): pumps while it feeds a seal
      var pump = 0; EV.forEach(function (e) { if (t >= e.tap && t < e.snap) pump = Math.floor((t - e.tap) / 110) % 2; });
      drawClover(c, clov[0], clov[1], pump);
      c.restore();

      // ---------- shot space: spotlight, words, DOUBLE!, letterbox ----------
      if (!frozen) c.drawImage(SPOT[k], 0, 0);
      else { c.fillStyle = 'rgba(6,4,14,0.25)'; c.fillRect(0, 0, SW, SH); }
      EV.forEach(function (e) {
        if (t < e.snap || e.out === 'X' || t > e.wordEnd + 160) return;
        var to = e.to, base = e.out === 'D' ? e.snap + DB.snapB : e.snap + e.hs, a = t - base - (to === 4 ? 260 : 150); if (a < 0) return;
        var fade = t > e.wordEnd ? 1 - step((t - e.wordEnd) / 160, 3) : 1; if (fade <= 0) return;
        var size = to === 2 ? 15 : to === 3 ? 18 : 18, wd = word(NAMES[to], size, COLS[to], DARK[to]), wx = Math.round(SW / 2 - wd.width / 2), wy = to === 4 ? 2 : e.out === 'D' ? 3 : 14;
        c.globalAlpha = fade;
        if (to === 2) { var kk2 = clamp01(a / 170), sc2 = kk2 < 0.4 ? 1.3 : 1; if (kk2 < 0.2) { c.globalAlpha = 1; } var dy2 = kk2 < 0.5 ? Math.round(4 * (1 - kk2 * 2)) : 0; c.drawImage(wd, wx, wy + dy2); }
        else if (to === 3) { var k3 = clamp01(a / 150), yy3 = Math.round(wy - 30 * (1 - k3 * k3 * k3)) + (a > 150 && a < 230 ? -1 : 0); c.drawImage(wd, wx, yy3);
          if (a > 150 && a < 420) { var gr = Math.round((a - 150) / 45); ring(c, SW / 2, yy3 + 10, 14 + gr * 4, '#4AA0FF'); } }
        else { var j = a < 260 ? (Math.floor(a / 33) % 2 ? 1 : -1) : 0; c.drawImage(wd, wx + j, wy);
          if (a < 420 && Math.floor(a / 50) % 2 === 0) { var r7 = rng(800 + Math.floor(a / 50)); for (var b7 = 0; b7 < 3; b7++) { var xx = wx + r7() * wd.width, yy7 = wy; for (var s7 = 0; s7 < 4; s7++) { xx += (r7() - 0.5) * 4; yy7 += 2; px(c, xx, yy7, 1, 2, '#ecc8ff'); } } } }
        // the DOUBLE! stamp: the kit's pixel stamp (double_word.png), slammed in at the shot's pixel size
        if (e.out === 'D' && a > 80 && DW.width) { var a8 = a - 80, jj = a8 < 200 ? (Math.floor(a8 / 33) % 2 ? 1 : -1) : 0, big = a8 < 66;
          var dwx = Math.round(SW / 2 - DW.width / 2 + jj), dwy = 27;
          if (big) dwy -= Math.round(16 * (1 - a8 / 66)); c.drawImage(DW, dwx, dwy); // the slam is a 1x drop (one pixel size per shot), never a 2x stamp
          if (a8 < 200) { var rd = Math.round(a8 / 25); ring(c, dwx + 46, dwy + 11, 22 + rd * 4, '#FFD23C'); } }
        c.globalAlpha = 1;
      });
      // DOUBLE: the skipped tier's name streaks past (UNCOMMON, 260 ms, right to left, with a smear)
      EV.forEach(function (e) { if (e.out !== 'D' || t < e.snap) return; var d = t - e.snap - DB.snapA; if (d < 0 || d > 260) return; var wd = word('UNCOMMON', 13, '#5CE06A', '#08200f'), kx = d / 260, wx = Math.round(SW + 10 - (SW + wd.width + 20) * kx * kx * 0.3 - (SW + wd.width) * kx * 0.7);
        for (var g9 = 3; g9 >= 1; g9--) { c.globalAlpha = 0.18 * (4 - g9); c.drawImage(wd, wx + g9 * 8, 20); } c.globalAlpha = 1; c.drawImage(wd, wx, 20); });
      // EPIC: the captain's eyes cut in (manga strip), at THIS shot's pixel size (k=8)
      if (epic && BIMG.width) { var lc = t - epic.snap - epic.hs; if (lc > 620 && lc < 1600) { var sl = lc < 740 ? eOut((lc - 620) / 120) : lc > 1450 ? 1 - (lc - 1450) / 150 : 1, pw = 42, ph = 18, oxx = Math.round(-pw - 4 + (pw + 8) * sl), oyy = 50;
        px(c, oxx - 1, oyy - 1, pw + 2, ph + 2, '#0a0612'); px(c, oxx - 1, oyy - 2, pw + 2, 1, '#B060FF'); px(c, oxx - 1, oyy + ph + 1, pw + 2, 1, '#B060FF'); c.drawImage(BIMG, 96 + 27, 48, 42, 18, oxx, oyy, pw, ph); } }
      // the last seal: a creeping letterbox (position-based: it plays for EVERY last seal)
      var lbh = 0; EV.forEach(function (e) { if (!e.last) return; if (t >= e.tap && t < e.snap) lbh = Math.round(7 * (t - e.tap) / e.strain); else if (t >= e.snap && t < e.snap + 1200) lbh = 7; else if (t >= e.snap + 1200 && t < e.snap + 1500) lbh = Math.round(7 * (1 - (t - e.snap - 1200) / 300)); });
      if (k === 8) lbh = Math.round(lbh * 0.75);
      if (lbh > 0) { px(c, 0, 0, SW, lbh, '#000'); px(c, 0, SH - lbh, SW, lbh, '#000'); }
      var fa = 0; if (t > P.t1 - 600) fa = step((t - (P.t1 - 600)) / 400, 4); if (t < P.t0 + 400) fa = Math.max(fa, step(1 - (t - P.t0) / 400, 4));
      if (fa > 0) { c.fillStyle = 'rgba(4,3,8,' + fa + ')'; c.fillRect(0, 0, SW, SH); }
      S.present(ctx, k);
    }
  };
  window.B11 = { PATHS: PATHS, DB: DB };
  // go live only when the kit art is loaded too (the stage only waits for its own images)
  var need = 3; function one() { if (--need === 0) STAGE.ready(function () { OBJ.setup(STAGE); window.PARTS.b11 = OBJ; }); }
  [KIT, DW, BIMG].forEach(function (im) { if (im.complete && im.naturalWidth) one(); else { im.onload = one; im.onerror = one; } });
})();
