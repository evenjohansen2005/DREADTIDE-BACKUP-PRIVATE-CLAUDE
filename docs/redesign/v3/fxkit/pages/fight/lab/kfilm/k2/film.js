/* K2 ONE TAKE (brief 134, 2026-12-16). The Kraken's chest climbs COMMON -> CALAMITY in ONE continuous camera: no cuts.
   Pixels: everything is drawn into a 640 x 360 buffer shown at 2x (one pixel size for the whole film). The world is procedural
   (sky, moon, sea, ship, the arm, every effect), so the camera can push and pull smoothly and every pixel stays whole; sprites
   (the captain, the crew, the regular chest) are drawn 1:1 only while the camera is at zoom 1, and as rim-lit SILHOUETTES once the
   chest's light takes over the night (silhouettes have no inner pixels, so they scale cleanly).
   THE CHEST is ONE swappable function: K2.chestArt(W, state) -> { c: canvas, ox, oy, top, seam, lock } (W = buffer px wide).
   Default: the KRAKEN'S chest of kraken.js (KRAKENGIFT.drawChest) baked per even width. Drop in new art by replacing K2.chestArt.
   window.KFILM = { ready, dur, t(), seek(ms), shots(), pause(), play() }. ?t=<ms> seeks (and keeps playing); ?hold=1 pauses there. */
(function () {
  'use strict';
  var BW = 640, BH = 360, DUR = 31600;
  var R = Math.round, PI2 = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function hx(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, u) { var A = hx(a), B = hx(b); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { var v = R(A[i] + (B[i] - A[i]) * u); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function rgba(c, a) { var A = hx(c); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ----------------------------------------------------------------- canvases */
  var S = document.getElementById('film'), SX = S.getContext('2d'); SX.imageSmoothingEnabled = false;
  var B = document.createElement('canvas'); B.width = BW; B.height = BH; var g = B.getContext('2d'); g.imageSmoothingEnabled = false;
  var TMP = document.createElement('canvas'); TMP.width = 900; TMP.height = 700; var tg = TMP.getContext('2d'); tg.imageSmoothingEnabled = false;
  var ERR = [];

  /* ----------------------------------------------------------------- colours */
  var COL = { COMMON: '#C8D0DC', UNCOMMON: '#5CE06A', RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63', NAVY: '#0B1026', TEAL: '#19D3C5', FOAM: '#E8FFF9' };
  var INK = '#05060C';

  /* ----------------------------------------------------------------- THE TIMELINE (ms) */
  var T = {
    regC1: 350, regP1: 1500, regC2: 2500, regFail: 3400, regOpen: 3750,
    still: 4100, tell: 5400, ladder: 6100, arm: 7500, high: 8700, lower: 9300, land: 10300, letgo: 10500,
    dark: 11150, breath: 12300,
    CAL: 24800, CALword: 25400, open: 28300
  };
  /* the rungs: charge start, pulse (the colour arrives), the step's honest odds, a regular chest's odds for the same step (tools/climb-sim.py) */
  var RUNGS = [
    { n: 'COMMON', c: COL.COMMON, charge: 10300, pulse: 10340, odds: '', reg: '' },
    { n: 'UNCOMMON', c: COL.UNCOMMON, charge: 14160, pulse: 14460, odds: 'CERTAIN', reg: '1 in 2' },
    { n: 'RARE', c: COL.RARE, charge: 15360, pulse: 15640, odds: 'CERTAIN', reg: '1 in 3' },
    { n: 'EPIC', c: COL.EPIC, charge: 16480, pulse: 16740, odds: 'CERTAIN', reg: '1 in 8' },
    { n: 'LEGENDARY', c: COL.LEGENDARY, charge: 17560, pulse: 17860, odds: 'CERTAIN', reg: '1 in 18', stop: 110 },
    { n: 'MYTHICAL', c: COL.MYTHICAL, charge: 18900, pulse: 20900, odds: '1 in 2', reg: '1 in 11', stop: 140 },
    { n: 'CALAMITY', c: COL.TEAL, charge: 22500, pulse: 24800, odds: '1 in 10', reg: '1 in 21', stop: 0 }
  ];
  function rungAt(ms) { var k = 0; for (var i = 0; i < RUNGS.length; i++) if (ms >= RUNGS[i].pulse) k = i; return k; }
  function nextCharge(ms) { for (var i = 1; i < RUNGS.length; i++) if (ms >= RUNGS[i].charge && ms < RUNGS[i].pulse) return i; return 0; }
  /* ambient time: hit-stops freeze it, the held breath before CALAMITY slows it to a crawl */
  var WARP = [[17860, 17970, 0], [20900, 21040, 0], [22500, 23300, 0.5], [23300, 24800, 0.12]];
  function warp(ms) { var t = ms; WARP.forEach(function (w) { var o = clamp(ms, w[0], w[1]) - w[0]; t -= o * (1 - w[2]); }); return t; }

  var SHOTS = [
    [0, 4100, 'A REGULAR CHEST (zoom 1, the game as it is): it struggles: UNCOMMON 1 in 2 (yes), RARE 1 in 3 (no), the light sinks, the lid flops open'],
    [4100, 5400, 'STILLNESS: the wind dies, the flag drops, the sea goes flat; letterbox slides in; the camera drifts toward the sea (planned held breath)'],
    [5400, 7500, 'THE TELL: a teal eye opens in the black water, suckers light under the surface; the captain steps back; THE LADDER runs REGULAR -> KRAKEN\'S'],
    [7500, 10300, 'THE GIFT: the arm rises over the rail, the camera tilts up with it; the chest held high against the moon, water pouring; set down gently'],
    [10300, 12300, 'COMMON: it lands pale; the crew react; the night darkens around it, everyone becomes a silhouette lit by the chest; the push begins'],
    [12300, 14160, 'THE HELD BREATH: light runs up the arm in pulses (520 -> 120 ms); the beak lock trembles; the camera creeps in'],
    [14160, 18900, 'THE CERTAIN RUNGS: UNCOMMON, RARE, EPIC, LEGENDARY, each pumped up the arm, each a punch-in of the camera; the regular chest\'s odds fall behind'],
    [18900, 22500, 'MYTHICAL 1 in 2: the long charge (2 s), the moon bleeds, the sea climbs the rail, lightning'],
    [22500, 24800, 'CALAMITY 1 in 10: the longest held breath, time slows, cracks of teal, the camera keeps creeping (planned held breath)'],
    [24800, 28300, 'THE BREAK: a two-tone impact, the camera pulls all the way out: the sea curls up into a maelstrom around the ship; a column of water lifts the chest; CALAMITY'],
    [28300, DUR, 'THE LID BURSTS: the camera pushes back in, the weapon\'s light rises out of the chest: hold']
  ];

  /* ----------------------------------------------------------------- world layout (world px = buffer px at zoom 1) */
  var HOR = 168, RAILT = 220, DECK = 238;
  var CAPX0 = 236, CAPX = 196, FEET = 300, REGX = 294, REGY = 300, KX = 376, KY = 306, BRX = 120, TIX = 80;
  var MOONX = 468, MOONY = 88, EYEX = 520, EYEY = 190, CHW = 64;
  var cam = { x: 320, y: 180, z: 1 }, shk = { x: 0, y: 0 };
  function X(wx) { return R((wx - cam.x) * cam.z + BW / 2 + shk.x); }
  function Y(wy) { return R((wy - cam.y) * cam.z + BH / 2 + shk.y); }
  function L(v) { return v * cam.z; }

  /* ----------------------------------------------------------------- pixel primitives (all hard-edged, whole buffer px) */
  function rect(x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  var DC = {}, DCN = 0;
  function disc(x, y, r, c) { x = R(x); y = R(y); r = R(r); if (r < 1) { rect(x, y, 1, 1, c); return; }
    if (r <= 90) { var key = r + c, d = DC[key]; if (!d) { if (DCN > 4000) { DC = {}; DCN = 0; } d = document.createElement('canvas'); d.width = d.height = 2 * r + 1; var dx = d.getContext('2d'); dx.fillStyle = c;
        for (var yy = -r; yy <= r; yy++) { var hw0 = Math.floor(Math.sqrt(r * r - yy * yy)); dx.fillRect(r - hw0, r + yy, 2 * hw0 + 1, 1); } DC[key] = d; DCN++; }
      g.drawImage(d, x - r, y - r); return; }
    g.fillStyle = c;
    for (var dy = -r; dy <= r; dy++) { var hw = Math.floor(Math.sqrt(r * r - dy * dy)); g.fillRect(x - hw, y + dy, 2 * hw + 1, 1); } }
  function ell(x, y, rx, ry, c) { x = R(x); y = R(y); rx = Math.max(1, R(rx)); ry = Math.max(1, R(ry)); g.fillStyle = c;
    for (var dy = -ry; dy <= ry; dy++) { var hw = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); g.fillRect(x - hw, y + dy, 2 * hw + 1, 1); } }
  function ering(x, y, rx, ry, th, c) { x = R(x); y = R(y); rx = R(rx); ry = Math.max(1, R(ry)); th = Math.max(1, R(th)); g.fillStyle = c;
    var ri = Math.max(0, rx - th), rj = Math.max(0, ry - th);
    for (var dy = -ry; dy <= ry; dy++) { var o = Math.floor(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry)))), i = Math.abs(dy) < rj ? Math.floor(ri * Math.sqrt(Math.max(0, 1 - dy * dy / (rj * rj)))) : -1;
      if (i < 0) g.fillRect(x - o, y + dy, 2 * o + 1, 1); else { g.fillRect(x - o, y + dy, o - i, 1); g.fillRect(x + i + 1, y + dy, o - i, 1); } } }
  function ring(x, y, r, th, c) { ering(x, y, r, r, th, c); }
  function poly(P, c) { var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < P.length; i++) { y0 = Math.min(y0, P[i][1]); y1 = Math.max(y1, P[i][1]); }
    y0 = Math.max(Math.floor(y0), -2); y1 = Math.min(Math.ceil(y1), BH + 2); g.fillStyle = c;
    for (var y = y0; y <= y1; y++) { var yy = y + 0.5, a = 1e9, b = -1e9;
      for (i = 0; i < P.length; i++) { var p = P[i], q = P[(i + 1) % P.length]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) { var xx = p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); a = Math.min(a, xx); b = Math.max(b, xx); } }
      if (b >= a) { var xa = R(a), xb = R(b); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } }
  function line(x0, y0, x1, y1, w, c) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; g.fillStyle = c; w = Math.max(1, R(w));
    for (var i = 0; i <= n; i++) { var u = n ? i / n : 0; g.fillRect(R(x0 + (x1 - x0) * u - w / 2 + 0.5), R(y0 + (y1 - y0) * u - w / 2 + 0.5), w, w); } }
  function alpha(a, fn) { var o = g.globalAlpha; g.globalAlpha = clamp(a, 0, 1) * o; fn(); g.globalAlpha = o; }
  /* stepped glow: rings of the colour, not a gradient */
  function glow(x, y, r, c, a) { if (a <= 0 || r < 1) return; alpha(a * 0.16, function () { disc(x, y, r, c); }); alpha(a * 0.2, function () { disc(x, y, r * 0.7, c); }); alpha(a * 0.26, function () { disc(x, y, r * 0.44, c); }); }
  /* rays: 3-tone wedges from (x, y) */
  function rays(x, y, n, len, w, rot, c, a, spread, base) { if (a <= 0) return; var lite = mix(c, '#FFFFFF', 0.45);
    for (var i = 0; i < n; i++) { var an = base !== undefined ? base + (i - (n - 1) / 2) * spread + Math.sin(rot + i * 1.7) * 0.06 : rot + i * PI2 / n, L2 = len * (0.75 + 0.25 * hash(i, 7));
      [[w, c, 0.22], [w * 0.55, c, 0.34], [w * 0.2, lite, 0.5]].forEach(function (k) { alpha(a * k[2], function () {
        var ex = x + Math.cos(an) * L2, ey = y + Math.sin(an) * L2, px = -Math.sin(an) * k[0], py = Math.cos(an) * k[0];
        poly([[x, y], [ex + px, ey + py], [ex - px, ey - py]], k[1]); }); }); } }

  /* ----------------------------------------------------------------- text, baked once (hard-edged: thresholded at bake time) */
  var TXT = {};
  function txt(s, size, col, out, out2) { var key = s + '|' + size + '|' + col + '|' + out + '|' + out2; if (TXT[key]) return TXT[key];
    var c = document.createElement('canvas'), x = c.getContext('2d'); x.font = size + "px 'Jersey 25'"; var w = Math.ceil(x.measureText(s).width) + 10, h = Math.ceil(size * 1.25) + 10;
    c.width = w; c.height = h; x.font = size + "px 'Jersey 25'"; x.fillStyle = col; x.textBaseline = 'alphabetic'; x.fillText(s, 5, R(size * 0.92) + 4);
    var d = x.getImageData(0, 0, w, h), A = hx(col); for (var i = 0; i < d.data.length; i += 4) { var on = d.data[i + 3] >= 120; d.data[i] = A[0]; d.data[i + 1] = A[1]; d.data[i + 2] = A[2]; d.data[i + 3] = on ? 255 : 0; } x.putImageData(d, 0, 0);
    var o = document.createElement('canvas'); o.width = w + 4; o.height = h + 4; var ox = o.getContext('2d'); ox.imageSmoothingEnabled = false;
    function ringOf(src, colr, r) { var m = document.createElement('canvas'); m.width = w; m.height = h; var mx = m.getContext('2d'); mx.drawImage(src, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = colr; mx.fillRect(0, 0, w, h);
      for (var dx = -r; dx <= r; dx++) for (var dy = -r; dy <= r; dy++) if (dx || dy) ox.drawImage(m, 2 + dx, 2 + dy); }
    if (out2) ringOf(c, out2, 2); if (out) ringOf(c, out, 1); ox.drawImage(c, 2, 2);
    TXT[key] = { c: o, w: o.width, h: o.height }; return TXT[key]; }
  function text(s, x, y, size, col, o) { o = o || {}; var t = txt(s, size, col, o.out === undefined ? INK : o.out, o.out2); var w = o.reveal !== undefined ? R(t.w * clamp(o.reveal, 0, 1)) : t.w;
    var x0 = o.align === 'left' ? R(x) : R(x - t.w / 2), y0 = R(y - t.h / 2); if (w <= 0) return;
    alpha(o.a === undefined ? 1 : o.a, function () { if (o.reveal !== undefined) g.drawImage(t.c, R((t.w - w) / 2), 0, w, t.h, x0 + R((t.w - w) / 2), y0, w, t.h); else g.drawImage(t.c, x0, y0); }); }

  /* ----------------------------------------------------------------- THE CHEST (swappable) */
  var K2 = window.K2 = {};
  var CHEST = {};
  K2.chestArt = function (W, state) { W = Math.max(20, 2 * R(W / 2)); var key = W + state; if (CHEST[key]) return CHEST[key];
    var KG = window.KRAKENGIFT, tw = W * 4 + 40, th = W * 4 + 40; tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, TMP.width, TMP.height);
    if (tw > TMP.width || th > TMP.height) { TMP.width = Math.max(TMP.width, tw); TMP.height = Math.max(TMP.height, th); tg.imageSmoothingEnabled = false; }
    var bx = 2 * R(tw / 4), by = 2 * R((th - 20) / 2);
    try { KG.drawChest(tg, bx, by, W / 46, 0, state); } catch (e) { ERR.push('chest: ' + e.message); }
    var c = document.createElement('canvas'); c.width = tw / 2; c.height = th / 2; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(TMP, 0, 0, tw, th, 0, 0, tw / 2, th / 2);
    /* measure once (bake time): the opaque box */
    var d = x.getImageData(0, 0, c.width, c.height).data, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (var yy = 0; yy < c.height; yy++) for (var xx = 0; xx < c.width; xx++) if (d[(yy * c.width + xx) * 4 + 3] >= 230) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    /* keep only the opaque art (the bake's translucent halo is replaced by our own light) */
    var id = x.getImageData(0, 0, c.width, c.height); for (var i = 3; i < id.data.length; i += 4) if (id.data[i] < 230) id.data[i] = 0; else id.data[i] = 255; x.putImageData(id, 0, 0);
    var h = y1 - y0 + 1, ox = bx / 2, oy = by / 2;
    var m = document.createElement('canvas'); m.width = c.width; m.height = c.height; var mx = m.getContext('2d'); mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#FFFFFF'; mx.fillRect(0, 0, m.width, m.height);
    CHEST[key] = { c: c, mask: m, ox: ox, oy: oy, w: x1 - x0 + 1, h: h, top: oy - y0, seam: (oy - y0) * 0.5, lock: (oy - y0) * 0.32, left: ox - x0, right: x1 - ox };
    return CHEST[key]; };
  /* a mask scaled to w x h and filled with one colour, cached (no per-frame compositing) */
  var CM = {}, CMN = 0, MID = 0;
  function cmask(m, w, h, col) { if (!m._id) m._id = ++MID; var key = m._id + '|' + w + '|' + h + '|' + col, c = CM[key]; if (c) return c; if (CMN > 3000) { CM = {}; CMN = 0; }
    c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(m, 0, 0, m.width, m.height, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); CM[key] = c; CMN++; return c; }
  var TINT = document.createElement('canvas'); TINT.width = 700; TINT.height = 700; var tx = TINT.getContext('2d'); tx.imageSmoothingEnabled = false;
  /* draw the chest bottom-centre at buffer (x, y), W wide; rim = { c, a } a coloured outline; tint = { c, a } the light on it */
  function chest(x, y, W, state, rim, tint) { var A = K2.chestArt(W, state); x = R(x); y = R(y);
    if (rim && rim.a > 0) { var rm = cmask(A.mask, A.c.width, A.c.height, rim.c);
      var th = rim.th || 1; alpha(rim.a, function () { for (var d = 1; d <= th; d++) [[-d, 0], [d, 0], [0, -d], [0, d]].forEach(function (o) { g.drawImage(rm, x - A.ox + o[0], y - A.oy + o[1]); }); }); }
    g.drawImage(A.c, x - A.ox, y - A.oy);
    if (tint && tint.a > 0) { var tm = cmask(A.mask, A.c.width, A.c.height, tint.c); alpha(tint.a, function () { g.drawImage(tm, x - A.ox, y - A.oy); }); }
    return A; }

  /* ----------------------------------------------------------------- sprites: people + the other chests, baked; silhouettes scale cleanly */
  var SPR = {}, me = null, brakka = null, tide = null;
  function bakeSprite(name, w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x);
    var m = document.createElement('canvas'); m.width = w; m.height = h; var mx = m.getContext('2d'); mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#FFFFFF'; mx.fillRect(0, 0, w, h);
    SPR[name] = { c: c, m: m, w: w, h: h }; }
  var SIL = document.createElement('canvas'); SIL.width = 800; SIL.height = 600; var sg = SIL.getContext('2d'); sg.imageSmoothingEnabled = false;
  /* a silhouette of sprite s, anchor (ax, ay) in sprite px, placed at world (wx, wy), dark fill + a rim of colour rc on the side facing light (dir -1/1) */
  function silhouette(s, ax, ay, wx, wy, fill, rc, ra, dir) { var z = cam.z, w = Math.max(1, R(s.w * z)), h = Math.max(1, R(s.h * z)), x0 = X(wx) - R(ax * z), y0 = Y(wy) - R(ay * z);
    if (x0 > BW || y0 > BH || x0 + w < 0 || y0 + h < 0) return;
    if (ra > 0) { var rc2 = cmask(s.m, w, h, rc); alpha(ra, function () { g.drawImage(rc2, x0 + dir, y0 - 1); g.drawImage(rc2, x0 + dir * 2, y0); }); }
    g.drawImage(cmask(s.m, w, h, fill), x0, y0); }

  /* ----------------------------------------------------------------- the camera (one take: keyed, eased; after the dark it rides the chest) */
  var CAMK = [[0, 296, 228, 1], [1600, 306, 226, 1], [4100, 318, 222, 1], [5400, 338, 178, 1], [7500, 352, 178, 1], [8700, 384, 116, 1], [9300, 384, 112, 1], [10300, 366, 176, 1], [11500, 366, 180, 1]];
  var ZK = [[11900, 1], [14160, 1.55], [14460, 1.55], [14760, 1.7], [15640, 1.72], [15940, 1.88], [16740, 1.9], [17040, 2.06], [17860, 2.08], [18160, 2.3], [18900, 2.3], [20900, 2.62], [21700, 1.72],
    [22500, 1.78], [24800, 3.05], [24900, 3.1], [26300, 0.82], [27700, 0.8], [29400, 1.6], [DUR, 1.72]];
  function keyed(K, ms, idx) { if (ms <= K[0][0]) return K[0][idx]; for (var i = 1; i < K.length; i++) if (ms <= K[i][0]) { var u = (ms - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][idx], K[i][idx], eio(u)); } return K[K.length - 1][idx]; }
  function zoomAt(ms) { if (ms >= 24900 && ms < 26300) { var u = seg(ms, 24900, 26300); return lerp(3.1, 0.82, eo(u * 1.15)); } return keyed(ZK, ms, 1); }
  /* the chest's lift above the deck (world px) */
  function liftAt(ms) { var k = rungAt(ms), l = [0, 0, 0, 12, 20, 30, 30][k], tw = warp(ms);
    if (k >= 3) l += 2 * Math.sin(tw / 380); if (ms >= RUNGS[3].pulse && ms < RUNGS[3].pulse + 500) l = lerp([0, 0, 0, 0][0], 12, eo(seg(ms, RUNGS[3].pulse, RUNGS[3].pulse + 500)));
    if (ms >= T.CAL) l = 30 + 74 * eo(seg(ms, T.CAL + 200, T.CAL + 1800));
    return l; }
  function chestBaseWorld(ms) {   // bottom-centre of the kraken's chest in world px (or null before it exists)
    if (ms < T.arm) return null;
    if (ms < T.land) { var p = armPose(ms); return { x: p.tip[0], y: p.tip[1] }; }
    return { x: KX, y: KY - liftAt(ms) }; }
  function camera(ms) { var x = keyed(CAMK, ms, 1), y = keyed(CAMK, ms, 2), z = ms < 11900 ? 1 : zoomAt(ms);
    if (ms >= 11150) { var c = chestBaseWorld(ms), u = eio(seg(ms, 11150, 14000)), hh = CHW * 0.5; var tx2 = c.x + 4, ty2 = c.y - hh - 6;
      var mp = eio(seg(ms, 20900, 21700)) * (1 - eio(seg(ms, 22500, 24300))); ty2 -= 34 * mp;
      if (ms >= T.CAL) { var v = eio(seg(ms, T.CAL + 100, T.CAL + 1500)); tx2 = lerp(tx2, 330, v); ty2 = lerp(ty2, 150, v); }
      if (ms >= 27700) { var w2 = eio(seg(ms, 27700, 29400)); tx2 = lerp(330, c.x + 2, w2); ty2 = lerp(150, c.y - hh - 30, w2); }
      x = lerp(x, tx2, u); y = lerp(y, ty2, u); }
    cam.x = x; cam.y = y; cam.z = z; }

  /* ----------------------------------------------------------------- THE ARM (procedural tentacle: discs along a curve; suckers light in sequence) */
  function bez(p0, p1, p2, p3, u) { var a = 1 - u; return [a * a * a * p0[0] + 3 * a * a * u * p1[0] + 3 * a * u * u * p2[0] + u * u * u * p3[0], a * a * a * p0[1] + 3 * a * a * u * p1[1] + 3 * a * u * u * p2[1] + u * u * u * p3[1]]; }
  function armPose(ms) {   // returns { base, c1, c2, tip, show (0..1 of the length out of the water) }
    var base = [610, 222], tipSea = [560, 190], high = [418, 74], land = [KX, KY];
    var rest = [KX + 40, KY - 8];
    var tip, c1, c2, show = 1;
    if (ms < T.high) { var u = eio(seg(ms, T.arm, T.high)); tip = [lerp(tipSea[0], high[0], u), lerp(tipSea[1], high[1], u) - Math.sin(u * Math.PI) * 20]; show = clamp(seg(ms, T.arm, T.arm + 700) * 1.0, 0, 1); }
    else if (ms < T.lower) { tip = [high[0] + Math.sin((ms - T.high) / 260) * 1.5, high[1] + Math.sin((ms - T.high) / 330) * 2]; }
    else if (ms < T.land) { var v = seg(ms, T.lower, T.land); var e = v < 0.85 ? eio(v / 0.85) * 0.97 : 0.97 + 0.03 * eo((v - 0.85) / 0.15); tip = [lerp(high[0], land[0], e), lerp(high[1], land[1], e)]; }
    else { var c = chestBaseWorld(ms); var w = eio(seg(ms, T.letgo, T.letgo + 900)); tip = [lerp(land[0], rest[0], w), lerp(land[1], rest[1], w)]; if (ms >= T.dark) tip = [rest[0], c.y - 8 + (KY - rest[1] - 8) * 0]; if (ms >= T.dark) tip[1] = c.y - 8; }
    if (ms >= T.CAL + 60) show = 0;
    c1 = [base[0] - 10, base[1] - 120 - (tip[1] < 150 ? 40 : 0)];
    c2 = [tip[0] + 70, tip[1] - 60];
    return { base: base, c1: c1, c2: c2, tip: tip, show: show }; }
  function drawArm(ms, lightCol, lightA, wave) {   // wave: 0..1 position of a light pulse running up the arm (or -1)
    if (ms < T.arm) return; var p = armPose(ms); if (p.show <= 0) return; var N = 70, pts = [];
    for (var i = 0; i <= N; i++) { var u = i / N; if (u > p.show) break; pts.push(bez(p.base, p.c1, p.c2, p.tip, u)); }
    if (pts.length < 2) return; var z = cam.z, ta = warp(ms);
    function rad(i) { return (24 - 17 * Math.pow(i / N, 0.8)) * z; }
    var dark = '#2A0E24', mid = '#5A1E48', hi = '#8A3A62';
    pts.forEach(function (q, i) { disc(X(q[0]), Y(q[1]), rad(i) + 1, INK); });
    pts.forEach(function (q, i) { disc(X(q[0]), Y(q[1]), rad(i), dark); });
    pts.forEach(function (q, i) { disc(X(q[0]) - R(rad(i) * 0.2), Y(q[1]) - R(rad(i) * 0.25), rad(i) * 0.62, mid); });
    pts.forEach(function (q, i) { if (i % 2) disc(X(q[0]) - R(rad(i) * 0.36), Y(q[1]) - R(rad(i) * 0.42), Math.max(1, rad(i) * 0.18), hi); });
    if (lightA > 0) pts.forEach(function (q, i) { if (i % 3 === 0) alpha(lightA * 0.6, function () { var r = rad(i); disc(X(q[0]) + R(r * 0.55), Y(q[1]) - R(r * 0.5), Math.max(1, r * 0.3), lightCol); }); });
    /* suckers along the underside; they glow teal in sequence, and a light pulse runs up them (the CAUSE of each rung) */
    for (var j = 4; j < pts.length - 1; j += 4) { var q = pts[j], nx = pts[j + 1][1] - q[1], ny = -(pts[j + 1][0] - q[0]), nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; if (ny < 0) { nx = -nx; ny = -ny; }
      var r = rad(j), sx2 = X(q[0] + nx * r / z * 0.75), sy2 = Y(q[1] + ny * r / z * 0.75), sr = Math.max(1, r * 0.22);
      var b = 0.35 + 0.35 * Math.max(0, Math.sin(ta / 180 - j * 0.35)), wc = COL.TEAL;
      if (wave >= 0) { var d = Math.abs(j / N - wave); if (d < 0.12) { b = 1; wc = lightCol; } }
      disc(sx2, sy2, sr + 1, INK); disc(sx2, sy2, sr, mix('#0A3A38', wc, b)); if (b > 0.8) alpha(0.5, function () { disc(sx2, sy2, sr * 2.4, wc); }); } }

  /* ----------------------------------------------------------------- the world */
  var STARS = []; for (var si = 0; si < 140; si++) STARS.push([hash(si, 1) * 1100 - 230, hash(si, 2) * 560 - 370, hash(si, 3)]);
  function skyCol(ms) { var m = seg(ms, RUNGS[5].pulse - 300, RUNGS[5].pulse + 700) * (1 - seg(ms, T.CAL, T.CAL + 600)), c = seg(ms, T.CAL, T.CAL + 900);
    var top = mix(mix('#05071A', '#1A0612', m), COL.NAVY, c), low = mix(mix('#142446', '#3A0E22', m), '#0E2440', c); return [top, low]; }
  function drawSky(ms) { var sc = skyCol(ms), ta = warp(ms); var bands = 8; for (var i = 0; i < bands; i++) { var y0 = -420 + i * (HOR + 420) / bands, y1 = y0 + (HOR + 420) / bands + 1; rect(0, Y(y0), BW, Y(y1) - Y(y0) + 1, mix(sc[0], sc[1], i / (bands - 1))); }
    rect(0, 0, BW, Math.max(0, Y(-420)), sc[0]);
    STARS.forEach(function (s, i) { var tw = 0.5 + 0.5 * Math.sin(ta / 400 + i); if (s[2] > 0.85 && tw > 0.6) rect(X(s[0]), Y(s[1]), 1, 1, '#E8ECF8'); else if (tw > 0.3) rect(X(s[0]), Y(s[1]), 1, 1, s[2] > 0.5 ? '#7A86A8' : '#4A5478'); });
    /* the moon */
    var m = seg(ms, RUNGS[5].pulse - 200, RUNGS[5].pulse + 500) * (1 - seg(ms, T.CAL, T.CAL + 500)), cc = seg(ms, T.CAL, T.CAL + 900);
    var mc = mix(mix('#E6E2C8', '#FF4A72', m), '#BFFFF4', cc), mx2 = X(MOONX), my = Y(MOONY), mr = L(18); var mfade = 1 - seg(ms, T.CAL, T.CAL + 700) + seg(ms, T.open + 2200, T.open + 3000); if (mfade <= 0) return; var g0 = g.globalAlpha; g.globalAlpha = clamp(mfade, 0, 1);
    glow(mx2, my, mr * 3.2, mix(mix('#8FA6D8', COL.MYTHICAL, m), COL.TEAL, cc), 0.9 + m * 0.6);
    disc(mx2, my, mr, mc); disc(mx2 + R(mr * 0.3), my - R(mr * 0.2), mr * 0.28, mix(mc, '#000000', 0.12)); disc(mx2 - R(mr * 0.35), my + R(mr * 0.35), mr * 0.18, mix(mc, '#000000', 0.1)); g.globalAlpha = g0; }
  var wind = function (ms) { return 1 - eio(seg(ms, T.still, T.still + 900)); };
  function drawSea(ms, mythA) { var ta = warp(ms), wd = wind(ms), y0 = Y(HOR), y1 = Y(DECK + 2), cc = seg(ms, T.CAL - 100, T.CAL + 600);
    var base = mix(mix('#0A1830', '#2A0818', mythA), COL.NAVY, cc), lo = mix(mix('#06101E', '#18040C', mythA), '#060A1A', cc);
    rect(0, y0, BW, y1 - y0, base); rect(0, R((y0 + y1) / 2), BW, y1 - R((y0 + y1) / 2), lo);
    /* glints: they drift with the wind and STOP when it dies */
    for (var i = 0; i < 60; i++) { var wy = HOR + 2 + hash(i, 11) * (RAILT - HOR - 4), wx = (hash(i, 12) * 900 - 120 + (ta * 0.012 * wd + (ms > T.still ? 0 : 0))) % 900 - 120, len = 3 + R(hash(i, 13) * 6);
      var on = Math.sin(ta / 300 * wd + i * 2.1) > (0.2 + 0.6 * (1 - wd)); if (!on && wd > 0.1) continue; rect(X(wx), Y(wy), L(len), 1, mix(mix('#2E4E7A', COL.MYTHICAL, mythA * 0.8), COL.TEAL, cc)); }
    /* the moon's road on the water */
    var mrx = X(MOONX); for (var k = 0; k < 9; k++) { var yy = HOR + 3 + k * 5.5, w = (12 - k) * 1.8 + (wd * Math.sin(ta / 200 + k) * 3); rect(mrx - L(w / 2) + R((hash(k, 5) - 0.5) * 10 + wd * Math.sin(ta / 170 + k * 3) * 3), Y(yy), L(w * (0.6 + 0.6 * hash(k, 6))), 1, mix(mix('#8CA4CC', '#FF5A80', mythA), '#7AF0E4', cc)); } }
  function drawShip(ms, darkA) { var ta = warp(ms), wd = wind(ms);
    /* mast (left), yard + furled sail + the flag that falls limp when the wind dies */
    var mx = X(36), mw = Math.max(2, R(L(9)));
    rect(mx - R(mw / 2), Y(-430), mw, Y(DECK) - Y(-430), '#1C1218'); rect(mx - R(mw / 2) + 1, Y(-430), Math.max(1, R(mw / 3)), Y(DECK) - Y(-430), '#2E1E24');
    rect(X(-60), Y(-40), L(200), Math.max(2, L(5)), '#1C1218'); poly([[X(-50), Y(-36)], [X(132), Y(-36)], [X(118), Y(-22)], [X(-40), Y(-22)]], '#2A2630');
    var fy = Y(-424); for (var i = 0; i < 12; i++) { var u = i / 11, droop = (1 - wd) * u * u * 26, flap = wd * Math.sin(ta / 90 - i * 0.8) * 3 * u; rect(mx + R(L(i * 2.4)), fy + R(L(droop + flap)), Math.max(1, R(L(2.6))), Math.max(1, R(L(8 - u * 3))), '#8A1E2E'); }
    /* rail */
    var rc = '#2A1C22', rl = '#3C2A30'; rect(0, Y(RAILT), BW, Math.max(2, L(5)), rl); rect(0, Y(RAILT) + Math.max(2, R(L(5))), BW, 1, rc);
    for (var px = -200; px < 900; px += 34) rect(X(px), Y(RAILT + 5), Math.max(2, L(5)), Y(DECK) - Y(RAILT + 5), rc);
    rect(0, Y(DECK - 4), BW, Math.max(2, L(4)), rl);
    /* deck planks */
    var dk = ['#2C2030', '#32243A', '#291D2D'], pl = 0; for (var y = DECK; y < 520; y += 13) { rect(0, Y(y), BW, Y(y + 13) - Y(y), dk[pl % 3]); rect(0, Y(y), BW, 1, '#1C1420'); for (var j = 0; j < 9; j++) { var sx = ((pl * 97 + j * 131) % 1000) - 200; rect(X(sx), Y(y), 1, Y(y + 13) - Y(y), '#1C1420'); } pl++; }
    /* a lantern on the mast: the only warm light on board (dies as the chest takes over) */
    var lan = 1 - darkA; if (lan > 0.05) { var lx = X(48), ly = Y(150); alpha(lan, function () { glow(lx, ly, L(40), '#FFB860', 0.8); rect(lx - R(L(3)), ly - R(L(4)), Math.max(2, L(6)), Math.max(2, L(8)), '#FFD890'); }); } }

  /* MYTHICAL: the sea climbs the rail */
  function drawWaves(ms, a) { if (a <= 0) return; var ta = warp(ms), cc = seg(ms, T.CAL - 100, T.CAL + 400);
    for (var x = -40; x < 700; x += 3) { var h = a * (10 + 8 * Math.sin(x / 23 + ta / 260) + 6 * Math.sin(x / 9 - ta / 170)); if (h < 1) continue;
      var wx = X(x), w = Math.max(1, R(L(3))) + 1, top = Y(RAILT - h);
      rect(wx, top, w, Y(RAILT + 1) - top, mix('#3A0A1E', COL.NAVY, cc)); rect(wx, top, w, Math.max(1, R(L(1.5))), mix('#FF6A8E', COL.FOAM, cc)); } }

  /* CALAMITY: the sea curls up into a bowl around the ship: we are in the eye of the maelstrom */
  function drawBowl(ms) { var k = eo(seg(ms, T.CAL + 60, T.CAL + 2200)); if (k <= 0) return; var ta = warp(ms), hz = Y(HOR), bot = Y(RAILT + 4);
    var H = 250 * k, cw = 4, cols = BW / cw, NB = 13, tops = [];
    for (var i = 0; i < cols; i++) { var bx = i * cw + 2, u = (bx - BW / 2) / (BW / 2); tops.push(R(hz - H * Math.pow(Math.abs(u), 1.6) - 4 * k * Math.sin(ta / 160 + i * 0.25))); }
    /* the wall of water: dark at the rim, deeper navy toward the eye */
    for (i = 0; i < cols; i++) { var t = tops[i]; rect(i * cw, t, cw, bot - t, '#0E2A44'); rect(i * cw, R(lerp(t, bot, 0.45)), cw, bot - R(lerp(t, bot, 0.45)), COL.NAVY); }
    /* bands of current: they slide DOWN the wall into the eye and race ACROSS it (the spin), faster where the wall is near */
    for (var bnd = 0; bnd < NB; bnd++) { var f = ((bnd + ta / 650) % NB) / NB, fe = Math.pow(f, 0.85), foam = bnd % 3 === 0, thick = foam ? 2 : 3;
      for (i = 0; i < cols; i++) { var bx2 = i * cw, u2 = Math.abs((bx2 - BW / 2) / (BW / 2)), ph = ((bx2 + ta * (0.08 + 0.32 * u2) + bnd * 53) % 96 + 96) % 96; if (ph > 60 + 20 * u2) continue;
        var y = R(lerp(tops[i], bot, fe)); var fade = f < 0.08 ? f / 0.08 : 1; if (fade < 0.5 && (i + bnd) % 2) continue;
        rect(bx2, y, cw, thick, foam ? (f < 0.5 ? COL.FOAM : '#7FE8DC') : (f < 0.5 ? COL.TEAL : '#147A80')); } }
    /* the rim: a foam lip, then spray thrown inward */
    for (i = 0; i < cols; i++) { rect(i * cw, tops[i] - 1, cw, 3, COL.FOAM); rect(i * cw, tops[i] + 2, cw, 1, COL.TEAL); }
    for (var sp = 0; sp < 120; sp++) { var age = ((ta / 900 + hash(sp, 41)) % 1), sxp = hash(sp, 42) * BW, ci = clamp(Math.floor(sxp / cw), 0, cols - 1), u3 = (sxp - BW / 2) / (BW / 2);
      rect(R(sxp - Math.sign(u3) * age * 36), R(tops[ci] - age * 30 + age * age * 44), age < 0.6 ? 2 : 1, age < 0.6 ? 2 : 1, age < 0.5 ? COL.FOAM : COL.TEAL); } }

  /* ----------------------------------------------------------------- the regular chest + people (sprites at zoom 1, silhouettes after the dark) */
  function regState(ms) { return ms >= T.regOpen ? 'open' : 'closed'; }
  function drawRegular(ms, silA, rimC, rimA) { var st = regState(ms), ta = warp(ms);
    var trem = 0; if (ms >= T.regC1 && ms < T.regP1) trem = (seg(ms, T.regC1, T.regP1) > 0.4 ? 1 : 0) * (Math.floor(ms / 50) % 2 ? 1 : -1);
    if (ms >= T.regC2 && ms < T.regFail) trem = (seg(ms, T.regC2, T.regFail) > 0.3 ? 1 : 0) * (Math.floor(ms / 45) % 2 ? 1 : -1);
    if (silA < 1) { alpha(1 - silA, function () {
      alpha(0.5, function () { ell(X(REGX), Y(REGY), 20, 3, '#120C16'); }); var s = SPR['reg_' + st]; g.drawImage(s.c, X(REGX) - R(s.w / 2) + trem, Y(REGY) - (s.h - 6)); }); }
    if (silA > 0) alpha(silA, function () { var s = SPR['reg_' + st]; silhouette(s, s.w / 2, s.h - 6, REGX, REGY, '#07060C', rimC, rimA, 1); }); }
  var PC = {};
  function pdraw(h, id, anim, tick, x, y) { var key = id + anim + Math.floor(tick), c = PC[key]; if (!c) { c = PC[key] = window.PEOPLE.canvas(h, { anim: anim, tick: Math.floor(tick) }); } g.drawImage(c, x - 56, y - 88); }
  function capAnim(ms) { if (ms < T.regFail + 300) return ['crouch', 0, CAPX0]; if (ms < T.tell) return ['idle', ms / 100, CAPX0];
    if (ms < T.tell + 600) { var u = eo(seg(ms, T.tell, T.tell + 600)); return ['stagger', (ms - T.tell) / 100, R(lerp(CAPX0, CAPX, u))]; }
    if (ms >= T.land && ms < T.land + 700) return ['stagger', (ms - T.land) / 100, CAPX]; return ['idle', ms / 100, CAPX]; }
  function drawPeople(ms, silA, rimC, rimA) { var ca = capAnim(ms);
    var crew = [[brakka, BRX, FEET - 2, ms >= T.high && ms < T.high + 900 ? 'stagger' : 'idle', ms >= T.high && ms < T.high + 900 ? (ms - T.high) / 100 : ms / 100, 'brakka'], [tide, TIX, FEET - 4, ms >= T.land + 100 && ms < T.dark + 400 ? 'crouch' : 'idle', ms / 100 + 3, 'tide']];
    if (silA < 1) alpha(1 - silA, function () {
      if (cam.z === 1) { crew.forEach(function (c) { pdraw(c[0], c[5], c[3], c[4], X(c[1]), Y(c[2])); }); pdraw(me, 'cap', ca[0], ca[1], X(ca[2]), Y(FEET)); } });
    if (silA > 0) alpha(silA, function () { crew.forEach(function (c) { var s = SPR[c[5]]; silhouette(s, 56, 88, c[1], c[2], '#07060C', rimC, rimA, 1); }); var s = SPR.cap; silhouette(s, 56, 88, CAPX, FEET, '#07060C', rimC, rimA, 1); }); }

  /* ----------------------------------------------------------------- particles (deterministic) */
  function motesIn(cx, cy, ms, t0, dur, n, col, r0, seed) { for (var i = 0; i < n; i++) { var d = hash(i, seed) * dur * 0.5, p = (ms - t0 - d) / (dur * 0.6); if (p < 0 || p > 1) continue;
      var an = hash(i, seed + 1) * PI2 + p * 1.2, r = r0 * (0.6 + 0.6 * hash(i, seed + 2)) * Math.pow(1 - p, 1.6), sz = p > 0.8 ? 1 : 2;
      rect(R(cx + Math.cos(an) * r), R(cy + Math.sin(an) * r * 0.8), sz, sz, i % 3 ? col : mix(col, '#FFFFFF', 0.5)); } }
  function sparksOut(cx, cy, age, n, col, sp, seed, life) { if (age < 0 || age > life) return; for (var i = 0; i < n; i++) { var an = hash(i, seed) * PI2, v = sp * (0.4 + 0.8 * hash(i, seed + 1)), a = age / 1000;
      var x = cx + Math.cos(an) * v * a, y = cy + Math.sin(an) * v * a * 0.85 + 60 * a * a * cam.z; var l = 1 - age / life; if (hash(i, seed + 3) > l + 0.2) continue;
      rect(R(x), R(y), l > 0.5 ? 2 : 1, l > 0.5 ? 2 : 1, i % 4 ? col : mix(col, '#FFFFFF', 0.55)); } }

  /* ----------------------------------------------------------------- HUD: the type ladder, the rarity rungs, words + odds */
  var TYPES = [['regular', 'REGULAR'], ['gold', 'GOLD'], ['diamond', 'DIAMOND'], ['ruby', 'RUBY'], ['deepsea', 'DEEP-SEA'], ['kraken', "KRAKEN'S"]];
  var TCOL = ['#C8D0DC', '#FFD23C', '#8FD8FF', '#FF4A5A', '#3AD0C0', COL.TEAL];
  function drawTypeLadder(ms) { var a = seg(ms, T.ladder, T.ladder + 300) * (1 - seg(ms, T.arm + 500, T.arm + 900)); if (a <= 0) return; var y = 70 - R((1 - eo(seg(ms, T.ladder, T.ladder + 300))) * 20);
    alpha(a, function () { rect(96, y - 40, 448, 76, 'rgba(4,6,14,0.72)'); rect(96, y - 40, 448, 1, '#2A3450'); rect(96, y + 35, 448, 1, '#2A3450');
      TYPES.forEach(function (t, i) { var x = 134 + i * 74, lit = ms >= T.ladder + 300 + i * 150, s = SPR['t_' + t[0]], top = i === 5 && ms >= T.ladder + 300 + 5 * 150;
        if (top) { glow(x, y - 8, 40 + 4 * Math.sin(ms / 120), COL.TEAL, 1); }
        if (lit) g.drawImage(s.c, x - R(s.w / 2), y + 12 - s.h); else silhouette2(s, x - R(s.w / 2), y + 12 - s.h, '#1A2034');
        if (lit && !top && ms < T.ladder + 300 + (i + 1) * 150 + 80) ring(x, y - 8, 22, 2, TCOL[i]);
        text(t[1], x, y + 22, 12, lit ? TCOL[i] : '#3A4460', { out: INK });
        if (i === 0) text('ON DECK', x, y - 34, 10, '#8A94AA', { out: INK }); });
      if (ms >= T.ladder + 1050) text('6 / 6', 504, y - 34, 12, COL.TEAL, { out: INK }); }); }
  function silhouette2(s, x, y, col) { g.drawImage(cmask(s.m, s.w, s.h, col), x, y); }
  function drawGems(ms) { var a = seg(ms, 10500, 11200) * (1 - seg(ms, T.CAL + 200, T.CAL + 600)); if (a <= 0) return; var k = rungAt(ms), nc = nextCharge(ms);
    alpha(a, function () { for (var i = 0; i < 7; i++) { var y = 264 - i * 26, x = 606, c = i === 6 ? COL.TEAL : RUNGS[i].c, on = i <= k, cur = i === nc;
      var r = on ? 7 : 5; poly([[x, y - r - 1], [x + r + 1, y], [x, y + r + 1], [x - r - 1, y]], INK); poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], on ? c : '#1A2032');
      if (on) rect(x - 2, y - r + 2, 2, 2, mix(c, '#FFFFFF', 0.6));
      if (cur) { var bl = Math.floor(ms / (i >= 5 ? 160 : 90)) % 2; if (bl) ring(x, y, 11, 1, c); } } }); }
  /* the rung's word: colour first, then the word (never inside the burst) */
  var WTOP = 0, WBOT = 0;
  function drawWords(ms) { var k = rungAt(ms), r = RUNGS[k], nc = nextCharge(ms); if (ms < T.land) return;
    var size = [26, 30, 32, 34, 40, 46, 64][k], wy = Math.min(284, WTOP - 18);
    if (k < 6) { var t0 = r.pulse + (k === 0 ? 150 : 170), age = ms - t0, nextT = k < 6 ? RUNGS[k + 1].charge : 1e9;
      var fade = k < 5 ? 1 - seg(ms, nextT + 120, nextT + 260) : 1 - seg(ms, RUNGS[6].charge + 300, RUNGS[6].charge + 700);
      if (age >= 0 && fade > 0) { var drop = R((1 - eo(seg(age, 0, 140))) * -10); text(r.n, 320, wy + drop, size, r.c, { out: INK, out2: k >= 4 ? mix(r.c, '#000000', 0.6) : undefined, reveal: eo(seg(age, 0, 120)), a: fade }); } }
    /* the odds line: the next step's honest chance; under it what a regular chest would have needed */
    var line = 0, nk = 0; if (nc) { nk = nc; line = 1; } else if (k < 6 && ms > r.pulse + 400 && ms < (k < 6 ? RUNGS[k + 1].charge : 0)) { nk = k + 1; line = 0.7; }
    if (ms < T.dark + 500) line *= 0; else line *= seg(ms, T.dark + 500, T.dark + 800);
    if (nk && ms < T.CAL) { var n = RUNGS[nk], certain = n.odds === 'CERTAIN';
      var oy = clamp(WBOT + 14, 318, 330), bl = 1;
      text('NEXT: ' + n.n + '   ' + n.odds, 320, oy, 18, certain ? '#E8ECF4' : n.c, { out: INK, a: line * bl });
      if (n.reg) text('a regular chest: ' + n.reg, 320, oy + 18, 13, '#7A849A', { out: INK, a: line }); }
    if (ms >= T.CALword) { var a2 = ms - T.CALword; text('CALAMITY', 320, 64 - R((1 - eo(seg(a2, 0, 200))) * 16), 64, COL.TEAL, { out: COL.FOAM, out2: COL.NAVY, reveal: eo(seg(a2, 0, 220)), a: 1 - seg(ms, T.open + 700, T.open + 1300) });
      if (a2 > 500) text('1 in 10 after MYTHICAL     1 in 20 from this chest', 320, 104, 15, COL.FOAM, { out: COL.NAVY, a: (seg(a2, 500, 700)) * (1 - seg(ms, T.open + 700, T.open + 1300)) }); } }
  /* the regular chest's leftover tag in the climb: where IT stopped */
  function drawRegTag(ms) { if (ms < 14460 || ms > T.CAL) return; var k = rungAt(ms); var a = seg(ms, 14460, 14800);
    var x = X(REGX), y = Y(REGY - 50); if (x < 20 || x > 620) return; alpha(a * 0.9, function () { text('REGULAR: stopped at UNCOMMON', x, y, 11, '#8A94AA', { out: INK }); }); }

  /* the near plane: dark shapes closer than the deck, moving 1.6x faster than it (depth in every pan, tilt and push) */
  function drawNear(ms, lc, la) { var P = 1.6, z = cam.z * P, ox = function (wx) { return R((wx - cam.x) * z + BW / 2 + shk.x * 2); }, oy = function (wy) { return R((wy - cam.y) * z + BH / 2 + shk.y * 2); };
    var nc = '#030206', rimA = 0.25 + 0.6 * la;
    /* a barrel + rope coil, bottom left */
    var bx = ox(46), byy = oy(372), br = Math.max(2, R(26 * z / P * 1.1));
    if (bx + br * 2 > 0 && byy - br * 3 < BH) { alpha(rimA, function () { rect(bx - br - 1, byy - R(br * 2.6) - 1, br * 2 + 2, R(br * 2.6) + 1, lc); }); rect(bx - br, byy - R(br * 2.6), br * 2, R(br * 2.6) + 40, nc); rect(bx - br, byy - R(br * 1.9), br * 2, Math.max(1, R(br * 0.15)), '#100C14');
      ell(bx + R(br * 2.2), byy - R(br * 0.4), br * 1.5, br * 0.6, nc); }
    /* rigging: two ropes from the top right down to the rail */
    var r1 = [ox(700), oy(-260)], r2 = [ox(560), oy(232)]; line(r1[0], r1[1], r2[0], r2[1], Math.max(1, R(z * 1.4)), nc); line(r1[0] + R(30 * z), r1[1], r2[0] + R(40 * z), r2[1], Math.max(1, R(z * 1.2)), nc);
    /* a rail post close to the lens, right */
    var px = ox(640), pw = Math.max(2, R(16 * z / P * 1.3)); if (px - pw < BW) { alpha(rimA, function () { rect(px - pw - 1, oy(214), pw * 2 + 2, BH, lc); }); rect(px - pw, oy(215), pw * 2, BH, nc); rect(px - pw - R(6 * z), oy(210), pw * 2 + R(12 * z), Math.max(2, R(6 * z)), nc); } }

  /* ----------------------------------------------------------------- the end: the weapon's light rises */
  function drawRise(ms, cx, cy, top) { var a = seg(ms, T.open, T.open + 400); if (a <= 0) return; var ta = warp(ms), z = cam.z, H = cy - 0 + 20;
    var w = L(40) * (0.6 + 0.4 * eo(seg(ms, T.open, T.open + 700)));
    [[w * 1.9, COL.NAVY, 0.55], [w * 1.25, COL.TEAL, 0.45], [w * 0.7, COL.TEAL, 0.7], [w * 0.28, COL.FOAM, 0.85]].forEach(function (k) { alpha(a * k[2], function () { poly([[cx - k[0] * 0.5, top], [cx + k[0] * 0.5, top], [cx + k[0], -10], [cx - k[0], -10]], k[1]); }); });
    /* the anchor: something huge sinks UP out of the light, black against teal, outlined in foam */
    var s = Math.max(1, R(L(1.7))), rise = eio(seg(ms, T.open + 300, T.open + 3000)), ay = top + 62 * s - rise * (62 * s + L(30));
    function A(col, o) { rect(cx - 2 * s - o, ay - 52 * s - o, 4 * s + 2 * o, 56 * s + 2 * o, col); rect(cx - 13 * s - o, ay - 44 * s - o, 26 * s + 2 * o, 4 * s + 2 * o, col); ring(cx, ay - 56 * s, 5 * s + o, 2 * s + 2 * o, col);
      for (var i = -14; i <= 14; i++) { var yy = ay + 2 * s - Math.sqrt(Math.max(0, 196 - i * i)) * 0.5 * s; rect(cx + i * s - o, yy - o, s + 2 * o, 4 * s + 2 * o, col); }
      poly([[cx - 15 * s - o, ay - 4 * s - o], [cx - 9 * s + o, ay + 3 * s + o], [cx - 18 * s - o, ay + 2 * s + o]], col); poly([[cx + 15 * s + o, ay - 4 * s - o], [cx + 9 * s - o, ay + 3 * s + o], [cx + 18 * s + o, ay + 2 * s + o]], col); }
    var ar = eo(seg(ms, T.open + 300, T.open + 900)); g.save(); g.beginPath(); g.rect(0, 0, BW, top + 2); g.clip(); alpha(a * ar, function () { A(COL.FOAM, 2); A(COL.NAVY, 0); }); g.restore();
    var ob = ms - T.open; if (ob >= 0 && ob < 1000) { ring(cx, top, L(10) + ob / 4, Math.max(1, R(4 * (1 - ob / 1000))), COL.FOAM); ring(cx, top, L(6) + ob / 7, 2, COL.TEAL); sparksOut(cx, top, ob, 40, COL.FOAM, L(160), 77, 1000); }
    for (var i = 0; i < 40; i++) { var p = (ta / 1600 + hash(i, 61)) % 1, an = p * 9 + i; rect(R(cx + Math.cos(an) * L(20 + 30 * p)), R(top - p * (top + 10)), 2, 2, i % 3 ? COL.FOAM : COL.TEAL); } }

  /* ----------------------------------------------------------------- the frame */
  var LB = function (ms) { var a = 10 * eio(seg(ms, T.still, T.still + 900)) + 8 * eio(seg(ms, RUNGS[4].pulse, RUNGS[4].pulse + 300)) + 6 * eio(seg(ms, RUNGS[5].pulse, RUNGS[5].pulse + 300)) + 10 * eio(seg(ms, T.CAL, T.CAL + 600)) - 14 * eio(seg(ms, T.open + 200, T.open + 1400)); return R(Math.max(0, a)); };
  var PROF = {}; function pt(n, t) { PROF[n] = (PROF[n] || 0) + performance.now() - t; }
  function frame(ms) { ms = ((ms % DUR) + DUR) % DUR; var ta = warp(ms); var _t = performance.now();
    camera(ms);
    var k = rungAt(ms), nc = nextCharge(ms), rc = RUNGS[k].c; if (k > 0 && k < 6) rc = mix(RUNGS[k - 1].c, RUNGS[k].c, seg(ms, RUNGS[k].pulse, RUNGS[k].pulse + 180));
    /* shake: each pulse kicks it, decaying; CALAMITY's break the biggest */
    shk.x = 0; shk.y = 0; RUNGS.forEach(function (r, i) { if (i === 0) return; var age = ms - r.pulse - (r.stop || 0); if (age >= 0 && age < 420) { var amp = [0, 1, 2, 2, 3, 5, 8][i] * (1 - age / 420); shk.x += R(Math.sin(age / 17 + i) * amp); shk.y += R(Math.cos(age / 23 + i) * amp * 0.6); } });
    var oa2 = ms - T.open; if (oa2 >= 0 && oa2 < 500) { shk.x += R(Math.sin(oa2 / 15) * 5 * (1 - oa2 / 500)); shk.y += R(Math.cos(oa2 / 21) * 3 * (1 - oa2 / 500)); }
    if (nc) { var cp = seg(ms, RUNGS[nc].charge, RUNGS[nc].pulse); if (nc >= 5 && cp > 0.5) { shk.x += Math.floor(ms / 60) % 2 ? 1 : 0; } }
    var mythA = seg(ms, RUNGS[5].pulse, RUNGS[5].pulse + 600) * (1 - seg(ms, T.CAL, T.CAL + 500)), darkA = 0.7 * eio(seg(ms, T.dark, T.dark + 900)) * (1 - 0.5 * seg(ms, T.CAL, T.CAL + 900));
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#03040A'; g.fillRect(0, 0, BW, BH);
    _t = performance.now(); drawSky(ms); pt('sky', _t);
    /* lightning in the MYTHICAL sky (thin bolts, pink, never a white fill) */
    [RUNGS[5].pulse + 60, RUNGS[5].pulse + 640, RUNGS[5].pulse + 1300, 22100].forEach(function (t0, i) { var age = ms - t0; if (age < 0 || age > 90) return; var x = KX + [-130, 150, -200, 110][i], y = 40;
      for (var s = 0; s < 14; s++) { var nx = x + (hash(i, s) - 0.5) * 40, ny = y + 34; line(X(x), Y(y), X(nx), Y(ny), 2, '#FFB0C8'); x = nx; y = ny; if (y > HOR) break; } });
    _t = performance.now(); drawSea(ms, mythA); pt('sea', _t);
    if (ms >= T.CAL) drawBowl(ms);
    /* THE TELL: the eye in the black water */
    var eyeA = seg(ms, T.tell, T.tell + 600) * (1 - seg(ms, T.arm + 200, T.arm + 900)); if (eyeA > 0) { var ex = X(EYEX) + R(Math.sin(ms / 700) * 3), ey = Y(EYEY) + R(Math.sin(ms / 430) * 2), op = eio(seg(ms, T.tell, T.tell + 700));
      glow(ex, ey, L(90), COL.TEAL, eyeA); alpha(eyeA * 0.5, function () { ell(ex, ey + R(L(16)), L(70), L(4), COL.TEAL); }); ell(ex, ey, L(46) + 1, Math.max(1, L(14 * op)) + 1, INK); ell(ex, ey, L(46), Math.max(1, L(14 * op)), mix('#04201E', COL.TEAL, eyeA)); ell(ex, ey, L(30), Math.max(1, L(10 * op)), mix('#04201E', '#7AF0E0', eyeA * op));
      if (op > 0.3) { ell(ex + R(Math.sin(ms / 900) * 6) - R(seg(ms, T.tell + 900, T.tell + 1500) * 8), ey, L(5 + 2 * Math.sin(ms / 300)), Math.max(1, L(13 * op)), INK); rect(ex - R(L(10)), ey - R(L(6 * op)), R(L(4)), R(L(2)), COL.FOAM); } }
    if (eyeA > 0) { var op2 = eio(seg(ms, T.tell, T.tell + 700));
      for (var i2 = 0; i2 < 12; i2++) { if (ms < T.tell + 500 + i2 * 110) continue; var sx = EYEX - 230 + i2 * 22, sy = HOR + 34 - Math.sin(i2 * 0.32) * 18; disc(X(sx), Y(sy), L(2.5), mix(COL.NAVY, COL.TEAL, eyeA * 0.9 * op2)); } }
    /* bubbles in the stillness */
    if (ms > T.still + 300 && ms < T.arm + 600) for (var b = 0; b < 10; b++) { var p = ((ms - T.still) / 1400 + hash(b, 31)) % 1; rect(X(EYEX - 60 + hash(b, 32) * 120), Y(HOR + 40 - p * 38), 2, 2, '#3A6A8A'); }
    _t = performance.now(); drawShip(ms, darkA); pt('ship', _t);
    drawWaves(ms, mythA * (1 - seg(ms, T.CAL, T.CAL + 300)) + 0);
    /* the night darkens: the chest becomes the only light */
    if (darkA > 0) { g.fillStyle = rgba('#020308', darkA); g.fillRect(0, 0, BW, BH); }
    var cb = chestBaseWorld(ms), W = 0, cx = 0, cy = 0, by = 0, A = null;
    if (cb) { W = Math.max(20, 2 * R(L(CHW) / 2)); cx = X(cb.x); by = Y(cb.y); A = K2.chestArt(W, ms >= T.open ? 'open' : 'closed'); cy = by - R(A.top * 0.5); WTOP = by - A.top; WBOT = by; }
    /* the light pool on the deck */
    if (cb && ms >= T.land) { var pa = (0.35 + 0.1 * k) * (ms < T.dark ? 0.5 : 1), pc = k === 6 ? COL.TEAL : rc; var dy = Y(KY);
      alpha(pa, function () { ell(cx, dy, L(60 + 14 * k), L(10 + 2 * k), mix(pc, '#000000', 0.4)); ell(cx, dy, L(38 + 10 * k), L(6 + 2 * k), mix(pc, '#000000', 0.2)); ell(cx, dy, L(20 + 6 * k), L(3 + k), pc); }); }
    /* the people + the regular chest: sprites at zoom 1, silhouettes rim-lit by the chest once it rules the night */
    var silA = seg(ms, T.dark, T.dark + 700), rimC = k === 6 ? COL.TEAL : mix(rc, '#FFFFFF', 0.2), rimA = silA * (0.6 + 0.08 * k);
    if (ms >= T.CAL) rimC = COL.TEAL;
    _t = performance.now(); drawRegular(ms, silA, rimC, rimA); pt('reg', _t);
    _t = performance.now(); drawPeople(ms, silA, rimC, rimA); pt('people', _t);
    /* the regular chest's own little climb (the prologue) */
    if (ms < T.still + 400) drawRegularClimb(ms);
    _t = performance.now(); if (cb) drawKraken(ms, cb, W, cx, cy, by, A, k, nc, rc, ta); pt('kraken', _t);
    drawRegTag(ms);
    /* the impact frame of the break: two tones (navy + teal), 2 frames, never white */
    if (ms >= T.CAL && ms < T.CAL + 67) { rect(0, 0, BW, BH, COL.NAVY); for (var r2 = 0; r2 < 6; r2++) ring(cx, cy, 30 + r2 * 46, 6, COL.TEAL); silhouette2({ c: A.c, m: A.mask, w: A.c.width, h: A.c.height }, cx - A.ox, by - A.oy, COL.NAVY); rays(cx, cy, 14, 500, 22, 0.2, COL.TEAL, 1); }
    drawNear(ms, k === 6 || ms >= T.CAL ? COL.TEAL : rc, silA);
    /* letterbox */
    var lb = LB(ms); if (lb > 0) { rect(0, 0, BW, lb, '#000000'); rect(0, BH - lb, BW, lb, '#000000'); }
    _t = performance.now(); drawTypeLadder(ms); drawGems(ms); drawWords(ms); pt('hud', _t);
    /* the prologue's labels */
    if (ms < T.still + 600) drawRegularHud(ms);
    SX.imageSmoothingEnabled = false; SX.drawImage(B, 0, 0, BW, BH, 0, 0, 1280, 720); }

  function drawRegularClimb(ms) { var x = X(REGX), y = Y(REGY) - 14, ta = warp(ms);
    var col = ms >= T.regP1 ? COL.UNCOMMON : COL.COMMON, fail = seg(ms, T.regFail, T.regFail + 500), fadeAll = 1 - seg(ms, T.still, T.still + 400);
    alpha(fadeAll, function () {
      glow(x, y, 20 + (ms >= T.regP1 ? 6 : 0) * (1 - fail * 0.6), col, 0.7 * (1 - fail * 0.5));
      if (ms >= T.regC1 && ms < T.regP1) motesIn(x, y, ms, T.regC1, T.regP1 - T.regC1, 10, COL.UNCOMMON, 34, 3);
      if (ms >= T.regC2 && ms < T.regFail) motesIn(x, y, ms, T.regC2, T.regFail - T.regC2, 9, COL.RARE, 32, 5);
      if (ms >= T.regFail && ms < T.regFail + 600) { var p = seg(ms, T.regFail, T.regFail + 600); for (var i = 0; i < 8; i++) rect(R(x + (hash(i, 9) - 0.5) * 24 * (1 - p)), R(y + 2 + p * 8 + hash(i, 8) * 6), 1, 1, COL.RARE); }
      var age = ms - T.regP1; if (age >= 0 && age < 400) { ring(x, y, 6 + age / 18, 1, COL.UNCOMMON); sparksOut(x, y, age, 10, COL.UNCOMMON, 50, 12, 400); }
      var oa = ms - T.regOpen; if (oa >= 0 && oa < 700) for (var j = 0; j < 8; j++) { var pp = oa / 700; rect(R(x - 10 + j * 3 + Math.sin(j + pp * 4) * 2), R(y - 6 - pp * 16 - (j % 3) * 2), 2, 2, rgba('#9AA6B8', 1 - pp)); } }); }
  function drawRegularHud(ms) { var fadeAll = 1 - seg(ms, T.still, T.still + 500), x = X(REGX), y = Y(REGY);
    alpha(fadeAll, function () {
      text('REGULAR CHEST', x, y - 60, 12, '#C8D0DC', { out: INK, a: seg(ms, 100, 300) });
      if (ms < T.regP1) text('NEXT: UNCOMMON  1 in 2', x, y + 18, 12, Math.floor(ms / 200) % 2 && ms > T.regC1 ? '#E8ECF4' : '#9AA4B8', { out: INK, a: seg(ms, 200, 400) });
      else if (ms < T.regC2) text('UNCOMMON', x, y - 44 - R((1 - eo(seg(ms, T.regP1 + 100, T.regP1 + 240))) * 6), 16, COL.UNCOMMON, { out: INK, reveal: eo(seg(ms, T.regP1 + 100, T.regP1 + 220)) });
      else if (ms < T.regFail + 300) { text('UNCOMMON', x, y - 44, 16, COL.UNCOMMON, { out: INK }); text('NEXT: RARE  1 in 3', x, y + 18, 12, Math.floor(ms / 160) % 2 ? '#E8ECF4' : '#9AA4B8', { out: INK }); }
      else { text('UNCOMMON', x, y - 44, 16, COL.UNCOMMON, { out: INK }); text('...the light sinks. 1 step.', x, y + 18, 12, '#7A849A', { out: INK, a: seg(ms, T.regFail + 300, T.regFail + 500) }); } }); }

  /* ----------------------------------------------------------------- THE KRAKEN'S CHEST and its rungs */
  function drawKraken(ms, cb, W, cx, cy, by, A, k, nc, rc, ta) { rc = rc;
    var held = ms < T.land, lockY = by - R(A.lock), seamY = by - R(A.seam), top = by - R(A.top);
    /* the charge: the light running up the arm toward the chest */
    var wave = -1, wc = COL.TEAL, la = 0;
    if (ms >= T.breath && ms < RUNGS[1].charge) { var beats = [0, 520, 940, 1300, 1580, 1740, 1860], tb = ms - T.breath; for (var i = 0; i < beats.length; i++) { var w0 = tb - beats[i]; if (w0 >= 0 && w0 < 300) { wave = w0 / 300; } } }
    if (nc) { var r = RUNGS[nc], cp = (ms - r.charge) / (r.pulse - r.charge); wc = r.c; la = cp;
      if (nc < 5) wave = clamp(cp * 1.05, 0, 1); else { var period = nc === 5 ? lerp(520, 150, cp) : lerp(700, 110, cp * cp); var ph = 0, tt = ms - r.charge, acc = 0; /* waves at a quickening period */ var tcur = 0, ii = 0; while (tcur < tt && ii < 60) { var pp = nc === 5 ? lerp(520, 150, tcur / (r.pulse - r.charge)) : lerp(800, 110, Math.pow(tcur / (r.pulse - r.charge), 1.6)); if (tt - tcur < pp) { wave = (tt - tcur) / pp; break; } tcur += pp; ii++; } } }
    if (ms >= T.CAL) wave = -1;
    /* aura behind */
    var ac = k === 6 ? COL.TEAL : rc, auraR = L([22, 30, 38, 46, 58, 72, 96][k]) * (1 + 0.04 * Math.sin(ta / 200));
    if (ms >= T.land) glow(cx, cy, auraR, ac, k === 6 ? 0.55 : 0.8 + 0.1 * k);
    if (held && ms >= T.arm) glow(cx, cy, L(40), '#9AD8FF', 0.5);
    /* rays: from RARE they leak, from EPIC they turn */
    if (k >= 2 && ms < T.open) { var n = [0, 0, 5, 7, 9, 11, 13][k], rot = k >= 3 ? ta / 1600 : 0; rays(cx, seamY, n, L([0, 0, 70, 100, 140, 190, 260][k]), L([0, 0, 6, 8, 10, 12, 14][k]), rot, ac, 0.75, k === 2 ? 0.35 : 0, k === 2 ? -Math.PI / 2 : undefined); }
    if (nc && nc >= 1) { var cp2 = seg(ms, RUNGS[nc].charge, RUNGS[nc].pulse); motesIn(cx, cy, ms, RUNGS[nc].charge, RUNGS[nc].pulse - RUNGS[nc].charge, nc >= 5 ? 46 : 18, RUNGS[nc].c, L(nc >= 5 ? 160 : 90), 100 + nc); }
    /* THE ARM: behind the chest */
    var _a = performance.now(); drawArm(ms, wc, la * 0.8, wave); pt('arm', _a);
    /* the water column at the break */
    if (ms >= T.CAL) { var cc = eo(seg(ms, T.CAL + 100, T.CAL + 1600)), cw = L(34) * cc, base = Y(KY + 6); if (cw >= 2) for (var yy = by - 4; yy < base; yy += 2) { var wob = R(Math.sin(yy / 7 + ta / 90) * 1.5 * cam.z), wd2 = cw * (1 + 0.5 * Math.pow(seg(yy, base - L(30), base), 2)), x0c = R(cx - wd2 / 2 + wob);
        rect(x0c, yy, R(wd2), 2, '#0F5A66'); rect(x0c, yy, 2, 2, COL.FOAM); rect(x0c + R(wd2) - 2, yy, 2, 2, COL.TEAL);
        var hx1 = Math.sin(yy / 10 - ta / 70), hx2 = Math.sin(yy / 10 - ta / 70 + Math.PI); if (hx1 > -0.6) rect(R(cx + wob + hx1 * wd2 * 0.4 - L(3)), yy, Math.max(2, R(L(5) * (0.5 + 0.5 * Math.cos(yy / 10 - ta / 70)))), 2, COL.TEAL); if (hx2 > 0) rect(R(cx + wob + hx2 * wd2 * 0.4), yy, Math.max(1, R(L(2))), 2, COL.FOAM); } }
    /* the chest: tremble in the charge, held breath, lift */
    var trem = 0; if (ms >= T.breath && ms < RUNGS[1].charge) trem = Math.floor(ms / 70) % 3 - 1; if (nc) { var cp3 = seg(ms, RUNGS[nc].charge, RUNGS[nc].pulse); trem = cp3 > 0.25 ? (Math.floor(ms / (nc >= 5 ? 45 : 60)) % 2 ? 1 : -1) * (nc >= 6 && cp3 > 0.7 ? 2 : 1) : 0; }
    var rim = { c: ac, a: ms >= T.land ? clamp(0.5 + 0.1 * k, 0, 1) : (held ? 0.7 : 0), th: k >= 4 ? 2 : 1 }; if (held) rim.c = '#9AD8FF';
    var tint = { c: ac, a: ms >= T.land ? 0.04 + 0.02 * k : 0 };
    /* the burst: a white OUTLINE frame + coloured rings (never a white fill) */
    var pk = k > 0 ? ms - RUNGS[k].pulse : -1; if (pk >= 0 && pk < 90) { rim = { c: '#FFFFFF', a: 1, th: 2 }; }
    if (nc) { var c4 = seg(ms, RUNGS[nc].charge, RUNGS[nc].pulse); if (c4 > 0.35 && Math.floor(ms / (nc >= 5 ? 90 : 70)) % 3 === 0) tint = { c: RUNGS[nc].c, a: 0.05 + 0.1 * c4 }; }
    chest(cx + trem, by, W, ms >= T.open ? 'open' : 'closed', rim, tint);
    var cra = ms < T.letgo ? 1 : 1 - seg(ms, T.letgo, T.letgo + 500); if (ms >= T.arm + 300 && cra > 0) { var hw = A.w * 0.5, n2 = 14;
      for (var pass = 0; pass < 3; pass++) for (var ci = 0; ci <= n2 * cra; ci++) { var u5 = ci / n2, px5 = cx + hw * 0.55 - u5 * hw * 1.25, py5 = by + 2 - Math.max(0, (u5 - 0.75) / 0.25) * L(14), rr = Math.max(1, L(6 - 3.5 * u5));
        if (pass === 0) disc(px5, py5, rr + 1, INK); else if (pass === 1) disc(px5, py5, rr, '#5A1E48'); else if (ci % 3 === 1) disc(px5, py5 + R(rr * 0.4), Math.max(1, rr * 0.35), COL.TEAL); } }
    /* seam light + lock glow in the rung colour */
    if (ms >= T.land && ms < T.open) { var sl = R(A.w * 0.8), sc = nc ? mix(ac, RUNGS[nc].c, seg(ms, RUNGS[nc].charge, RUNGS[nc].pulse)) : ac, sa = 0.55 + 0.1 * Math.sin(ta / 140) + (nc ? 0.4 * seg(ms, RUNGS[nc].charge, RUNGS[nc].pulse) : 0);
      alpha(clamp(sa, 0, 1), function () { rect(cx - R(sl / 2) + trem, seamY, sl, Math.max(1, R(L(1.5))), mix(sc, '#FFFFFF', 0.35)); glow(cx + trem, lockY, L(12 + 2 * k), sc, 0.9); });
      if (k >= 2) for (var d = 0; d < 5; d++) { var ph2 = (ta / 500 + d / 5) % 1; alpha(1 - ph2, function () { rect(cx - R(sl / 2) + R(d * sl / 5 + 3), seamY - R(ph2 * L(14)), 1, Math.max(1, R(L(3))), mix(ac, '#FFFFFF', 0.4)); }); } }
    /* the held breath: each pulse that runs down the arm LANDS in the lock (a teal ring, the seam flares) */
    if (ms >= T.breath && ms < RUNGS[1].pulse) [0, 520, 940, 1300, 1580, 1740, 1860].forEach(function (b0) { var ag = ms - T.breath - b0 - 300; if (ag < 0 || ag > 320) return; var u6 = ag / 320;
      ring(cx, lockY, L(5) + u6 * L(26), Math.max(1, R(L(2) * (1 - u6))), COL.TEAL); alpha(1 - u6, function () { rect(cx - R(A.w * 0.4), seamY, R(A.w * 0.8), Math.max(1, R(L(2))), COL.FOAM); glow(cx, lockY, L(20), COL.TEAL, 1); }); });
    /* the burst of each rung: rings + sparks in its colour */
    RUNGS.forEach(function (r, i) { if (i === 0 || i === 6) return; var age = ms - r.pulse - (r.stop || 0); if (age < 0 || age > 900) return; var big = [0, 1, 1.15, 1.3, 1.6, 2.2][i];
      ring(cx, cy, L(10 + age / 7 * big), Math.max(1, R(L(3 * (1 - age / 900)))), r.c); if (age < 500) ring(cx, cy, L(6 + age / 12 * big), 1, mix(r.c, '#FFFFFF', 0.5));
      sparksOut(cx, cy, age, R(16 * big), r.c, L(110 * big), 50 + i, 800); });
    /* LEGENDARY: a coin geyser */
    var lg = ms - RUNGS[4].pulse - RUNGS[4].stop; if (lg > 0 && lg < 2600 && ms < T.CAL) for (var c5 = 0; c5 < 46; c5++) { var t5 = (lg - hash(c5, 71) * 500) / 1000; if (t5 < 0) continue; var vx = (hash(c5, 72) - 0.5) * 120, vy = -120 - hash(c5, 73) * 110, px = cx + L(vx * t5), py = seamY + L(vy * t5 + 160 * t5 * t5); if (py > Y(KY) + 4) continue;
      var flip = Math.floor(lg / 80 + c5) % 3; rect(R(px), R(py), Math.max(1, R(L(flip === 1 ? 1 : 3))), Math.max(1, R(L(2))), flip === 2 ? '#FFF2A8' : '#FFD23C'); rect(R(px), R(py) + Math.max(1, R(L(2))), Math.max(1, R(L(flip === 1 ? 1 : 3))), 1, '#9A6A10'); }
    /* MYTHICAL's long charge + CALAMITY's held breath: cracks of teal in the lid */
    if (nc === 6 || (k === 6 && ms < T.CAL + 200)) { var cp6 = seg(ms, RUNGS[6].charge, RUNGS[6].pulse), nCr = R(cp6 * 5); for (var q = 0; q < nCr; q++) { var x0 = cx + R((hash(q, 81) - 0.5) * A.w * 0.7), y0 = seamY; var xx = x0, yy2 = y0;
        for (var s = 0; s < 7; s++) { var nx = xx + R((hash(q, 90 + s) - 0.5) * L(8)), ny = yy2 - R(L(3 + hash(q, 99 + s) * 3)); line(xx, yy2, nx, ny, 1, COL.TEAL); xx = nx; yy2 = ny; } }
      if (cp6 > 0.6) alpha((cp6 - 0.6) * 2, function () { ring(cx, cy, L(40 + 60 * (1 - (ms % 300) / 300)), 1, COL.TEAL); }); }
    /* CALAMITY: rings of foam around the chest */
    if (ms >= T.CAL) { for (var r6 = 0; r6 < 4; r6++) { var ph6 = ((ta - T.CAL) / 1400 + r6 / 4) % 1; alpha(1 - ph6, function () { ering(cx, cy, L(30 + ph6 * 160), L((30 + ph6 * 160) * 0.35), Math.max(1, R(L(2))), r6 % 2 ? COL.FOAM : COL.TEAL); }); }
      if (ms < T.open) rays(cx, cy, 9, L(240), L(12), ta / 1400, COL.TEAL, 0.4 * (1 - 0.5 * seg(ms, T.CAL + 600, T.CAL + 2000))); }
    if (ms >= T.open) drawRise(ms, cx, cy, top + R(A.top * 0.25));
    /* held high: water pours off it in sheets */
    if (ms >= T.arm + 600 && ms < T.land + 600) for (var dr = 0; dr < 16; dr++) { var p7 = ((ms / 600) + hash(dr, 21)) % 1, dx = (hash(dr, 22) - 0.5) * A.w * 0.9; rect(cx + R(dx), by + R(p7 * L(60)), Math.max(1, R(L(1.5))), Math.max(2, R(L(4))), p7 < 0.5 ? '#BFE8F4' : '#5A8AAA'); }
    /* the landing ring of water */
    var la2 = ms - T.land; if (la2 >= 0 && la2 < 900) { var u = la2 / 900; alpha(1 - u, function () { ering(cx, Y(KY), L(20 + u * 70), L((20 + u * 70) * 0.22), 1, '#BFE8F4'); }); }
  }

  /* ----------------------------------------------------------------- boot */
  var t0 = 0, paused = false, cur = 0, ready = false;
  function loop(now) { if (!paused) { cur = (now - t0) % DUR; try { frame(cur); } catch (e) { if (ERR.length < 20) ERR.push(String(e && e.stack || e)); } } requestAnimationFrame(loop); }
  var KF = window.KFILM = { ready: false, dur: DUR, t: function () { return cur; }, seek: function (ms) { cur = ((ms % DUR) + DUR) % DUR; t0 = performance.now() - cur; if (ready) frame(cur); }, shots: function () { return SHOTS.map(function (s) { return { t0: s[0], t1: s[1], what: s[2] }; }); },
    pause: function () { paused = true; }, play: function () { paused = false; t0 = performance.now() - cur; }, errors: ERR, prof: PROF, render: function (ms) { cur = ms; frame(ms); } };
  function boot() {
    me = window.PEOPLE.avatar(); brakka = window.PEOPLE.crewmate('brakka'); tide = window.PEOPLE.crewmate('tide');
    bakeSprite('cap', 112, 92, function (x) { window.PEOPLE.draw(x, me, 56, 88, { size: 'stage', anim: 'idle', tick: 0 }); });
    bakeSprite('brakka', 112, 92, function (x) { window.PEOPLE.draw(x, brakka, 56, 88, { size: 'stage', anim: 'idle', tick: 0 }); });
    bakeSprite('tide', 112, 92, function (x) { window.PEOPLE.draw(x, tide, 56, 88, { size: 'stage', anim: 'crouch', tick: 3 }); });
    ['closed', 'open'].forEach(function (st) { bakeSprite('reg_' + st, 70, 76, function (x) { window.CHESTS.draw(x, 'regular', 'A', 35, 70, 35 / 220, 0, st, { noShadow: true }); }); });
    TYPES.forEach(function (t) { if (t[0] === 'kraken') { var A = K2.chestArt(40, 'closed'); bakeSprite('t_kraken', A.c.width, A.c.height, function (x) { x.drawImage(A.c, 0, 0); }); var s = SPR.t_kraken; s.w = A.c.width; return; }
      bakeSprite('t_' + t[0], 50, 50, function (x) { window.CHESTS.draw(x, t[0], window.CHESTS.pick[t[0]], 25, 46, 35 / 220, 0, 'closed', { noShadow: true }); }); });
    /* fix the kraken ladder icon anchor: centre it like the others (its canvas is larger) */
    (function () { var A = K2.chestArt(40, 'closed'), c = document.createElement('canvas'); c.width = 50; c.height = 50; var x = c.getContext('2d'); x.drawImage(A.c, 25 - A.ox, 46 - A.oy); SPR.t_kraken = { c: c, m: (function () { var m = document.createElement('canvas'); m.width = 50; m.height = 50; var mx = m.getContext('2d'); mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#fff'; mx.fillRect(0, 0, 50, 50); return m; })(), w: 50, h: 50 }; })();
    /* pre-bake every chest width the camera will ask for */
    for (var w = 20; w <= 210; w += 2) { K2.chestArt(w, 'closed'); }
    for (var w2 = 40; w2 <= 130; w2 += 2) K2.chestArt(w2, 'open');
    var lo = document.getElementById('loading'); if (lo) lo.style.display = 'none';
    ready = true; KF.ready = true;
    var q = new URLSearchParams(location.search); if (q.has('t')) KF.seek(+q.get('t')); else KF.seek(0); if (q.get('hold') === '1') KF.pause();
    requestAnimationFrame(loop); }
  function start() { var n = 0; function go() { if (++n === 3) { try { boot(); } catch (e) { ERR.push('boot: ' + (e && e.stack || e)); } } }
    window.PEOPLE.ready(go); window.KRAKENGIFT.ready(go); (document.fonts && document.fonts.load ? document.fonts.load("20px 'Jersey 25'") : Promise.resolve()).then(go, go); }
  start();
})();
