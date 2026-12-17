/* f3 COPY of army/b04/piece.js with f3 edits (tools/mkcopies.py lists every one). */
/* b04 MYTHICAL: THE PRINT TEARS (army round 2, Opus 5.5 soldier b04; built on a06's woodblock bake code, credited in NOTES.md).
   LEGENDARY afterglow -> the strain (identical for every outcome) -> CARVING LINES spread out from the chest over the gold world
   (no grey drain) -> THE PRESS (impact, brayer red pass, key block stamped) -> the living print (claw sea, two claw waves grab
   at the chest, the MYTHICAL seal is stamped) -> a real lightning bolt in OUR style CRACKS the paper -> the chest BURSTS THROUGH
   the print (punch-in 3x -> 4x under the impact frame), shreds fly, the red moon behind it -> the storm wind rips the rest of
   the print away, the seal slams back onto our world.
   ONE pixel size per shot: the world is drawn in 427x240 art px (V); the wide shot shows all of it at k=3, the close shot crops
   320x180 of the SAME art at k=4. Pre-baked; per frame only drawImage / fillRect (the tear is fillRect runs over a baked field). */
(function () {
  'use strict';
  var VW = 427, VH = 240, SX = 107, SY = 60, LAB = '../../';
  var CROPX = 53, CROPY = 44; /* the close shot: 320x180 of V at k=4 */
  var INK = [27, 12, 22], RED = [222, 30, 72], BONE = [236, 222, 188];
  var MYTH = [255, 46, 99], PINK = [255, 150, 175], GREEN = [120, 240, 80], GREEN_D = [40, 130, 50], GOLD = [255, 210, 60];
  var CX = 213, CY = 204; /* chest bottom-centre in V */
  var HX = 213, HY = 148, HR = 1.7, RMAX = 76; /* the tear: centre, ellipse ratio, final radius (in rows) */
  var CRACK = [[150, -4], [142, 22], [156, 44], [134, 70], [152, 94], [176, 122], [200, 150]];
  var MX = 213, MY = 112; /* the red moon behind the chest; the sea wall lowered so the moon shows */
  var OUT = (location.search.match(/out=(\w+)/) || [])[1] || 'myth';
  /* times (ms) */
  var T = { strain: 900, tell: 1700, carveEnd: 2700, imp1: 2850, roll: 2917, stamp: 3150, waves: 3300, seal: 4300, sealHit: 4440, creep: 4700,
    bolt1: 5300, bolt2: 5620, imp2: 5900, burst: 5967, rip: 6600, sealSlam: 6860, fade: 8450, dur: 8750 };
  function css(p, a) { return a == null ? 'rgb(' + p + ')' : 'rgba(' + p + ',' + a + ')'; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function g2(c) { return c.getContext('2d'); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  var E = { out: function (k) { return 1 - Math.pow(1 - k, 3); }, in: function (k) { return k * k * k; }, inOut: function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
    back: function (k) { var s = 2.2; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); } };

  /* ---------- own art preload, then the shared stage ---------- */
  var IM = {}, want = { gsky: 'revealkit-art/world/golden_sky.png', gdeck: 'revealkit-art/world/golden_deck.png', bsky: 'revealkit-art/world/blood_sky.png',
    bdeck: 'revealkit-art/world/blood_deck.png', bwall: 'revealkit-art/world/blood_wall_high_loop.png', moon: 'revealkit-art/world/blood_moon_104.png', bolt: 'revealkit-art/world/blood_lightning.png' };
  var left = Object.keys(want).length;
  Object.keys(want).forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (--left === 0) { var s = document.createElement('script'); s.src = '../_template/stage.js'; document.body.appendChild(s); } }; im.src = LAB + want[k]; IM[k] = im; });

  /* ---------- pixel helpers (bake time only; from a06) ---------- */
  function map(c, fn) { var x = g2(c), d = x.getImageData(0, 0, c.width, c.height), a = d.data, w = c.width;
    for (var i = 0; i < a.length; i += 4) { var p = i >> 2, r = fn(a[i], a[i + 1], a[i + 2], a[i + 3], p % w, (p / w) | 0); if (r === null) { a[i + 3] = 0; } else if (r !== undefined) { a[i] = r[0]; a[i + 1] = r[1]; a[i + 2] = r[2]; a[i + 3] = 255; } }
    x.putImageData(d, 0, 0); return c; }
  function lum(r, g, b) { return .3 * r + .59 * g + .11 * b; }
  function nearest(r, g, b, a) { if (a < 128) return null; var best = INK, bd = 1e9; [INK, RED, BONE].forEach(function (p) { var d = (p[0] - r) * (p[0] - r) * 3 + (p[1] - g) * (p[1] - g) * 4 + (p[2] - b) * (p[2] - b) * 2; if (d < bd) { bd = d; best = p; } }); return best; }
  function poster(th1, th2, midRed) { return function (r, g, b, a, x, y) { if (a < 128) return null; var L = lum(r, g, b), rd = r - Math.max(g, b);
    if (L < th1) return INK; if (rd > 70 && r > 140 && g < 150) return RED; if (L >= th2) return BONE; if (midRed) return RED; return ((x + y * 2) % 4 === 0) ? INK : BONE; }; }
  function dilate(c, col, n) { var w = c.width + 2 * n, h = c.height + 2 * n, o = cv(w, h), x = g2(o); x.drawImage(c, n, n);
    var d = x.getImageData(0, 0, w, h), a = d.data, m = new Uint8Array(w * h), i, X, y;
    for (i = 0; i < w * h; i++) m[i] = a[i * 4 + 3] > 127 ? 1 : 0;
    for (var it = 0; it < n; it++) { var nx = m.slice();
      for (y = 0; y < h; y++) for (X = 0; X < w; X++) { i = y * w + X; if (m[i]) continue;
        if ((X > 0 && m[i - 1]) || (X < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w])) { nx[i] = 1; a[i * 4] = col[0]; a[i * 4 + 1] = col[1]; a[i * 4 + 2] = col[2]; a[i * 4 + 3] = 255; } }
      m = nx; }
    x.putImageData(d, 0, 0); return o; }
  function trim(c) { var d = g2(c).getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return { c: cv(1, 1), x: 0, y: 0 };
    var o = cv(x1 - x0 + 1, y1 - y0 + 1); g2(o).drawImage(c, -x0, -y0); return { c: o, x: x0, y: y0 }; }
  function textArt(s, size, fill, ol) { var c = cv(s.length * size + 20, size * 2), x = g2(c); x.font = size + "px 'Jersey 25'"; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, 4, size);
    map(c, function (r, g, b, a) { return a >= 120 ? fill : null; }); c = trim(c).c; return ol ? dilate(c, ol, 1) : c; }
  function crop(src, sx, sy, w, h) { var o = cv(w, h); g2(o).drawImage(src, sx, sy, w, h, 0, 0, w, h); return o; }
  function copy(src) { var o = cv(src.width, src.height); g2(o).drawImage(src, 0, 0); return o; }
  function flipX(src) { var o = cv(src.width, src.height), x = g2(o); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return o; }
  function stroke(x, pts, col, lw) { x.strokeStyle = css(col); x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
  function qpts(p0, p1, p2, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return o; }
  function plot(x, col, X, Y) { x.fillStyle = css(col); x.fillRect(X, Y, 1, 1); }
  function hard(c) { return map(c, function (r, g, b, a) { return a < 128 ? null : [r, g, b]; }); }
  /* an ellipse ring of whole pixels (per-row spans, no anti-aliasing) */
  function ring(x, cx, cy, r, ratio, th, col) { if (r <= 0) return; x.fillStyle = css(col); var ri = Math.max(0, r - th);
    for (var dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) { var ho = Math.sqrt(Math.max(0, r * r - dy * dy)) * ratio, hi = Math.abs(dy) < ri ? Math.sqrt(ri * ri - dy * dy) * ratio : 0, y = Math.round(cy + dy);
      if (ho <= 0) continue; var a0 = Math.round(cx - ho), a1 = Math.round(cx - hi), b0 = Math.round(cx + hi), b1 = Math.round(cx + ho);
      if (hi <= 0) x.fillRect(a0, y, b1 - a0 + 1, 1); else { x.fillRect(a0, y, Math.max(1, a1 - a0), 1); x.fillRect(b0, y, Math.max(1, b1 - b0), 1); } } }

  var B = null, V = null, P = null;
  function bake(S) {
    B = {}; V = cv(VW, VH); P = cv(VW, VH);
    /* ---------- OUR STYLE: the golden afterglow (LEGENDARY) and the blood storm (MYTHICAL) ---------- */
    B.gold = cv(VW, VH); var x = g2(B.gold); x.drawImage(IM.gsky, SX, SY, VW, VH, 0, 0, VW, VH); x.drawImage(IM.gdeck, SX, SY, VW, VH, 0, 0, VW, VH);
    B.bsky = crop(IM.bsky, SX, SY, VW, VH); B.bdeck = crop(IM.bdeck, SX, SY, VW, VH);
    /* drop the other ship from the blood deck (its hull cut the moon in half): keep only pixels of our deck and crew */
    (function () { var m = cv(VW, VH), mx = g2(m); mx.drawImage(S.img('deck-deck'), SX, SY, VW, VH, 0, 0, VW, VH); mx.drawImage(S.img('deck-us'), SX, SY, VW, VH, 0, 0, VW, VH);
      var md = mx.getImageData(0, 0, VW, VH).data; map(B.bdeck, function (r, g, b, a, X, Y) { return md[(Y * VW + X) * 4 + 3] < 128 ? null : undefined; }); })();
    B.wall = []; for (var f = 0; f < 4; f++) B.wall.push(crop(IM.bwall, f * 640 + SX, SY, VW, VH));
    B.c5 = S.chest('r2d', 5); B.c6 = S.chest('r2d', 6);
    B.c6aura = [dilate(map(copy(B.c6), function (r, g, b, a) { return a > 127 ? MYTH : null; }), [150, 10, 50], 2), null];
    B.c6aura[1] = dilate(map(copy(B.c6), function (r, g, b, a) { return a > 127 ? [150, 10, 50] : null; }), MYTH, 2);
    B.c5glow = cv(200, 160); (function () { var x = g2(B.c5glow), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (var y = 0; y < 160; y++) for (var X = 0; X < 200; X++) { var d = Math.hypot((X - 100) / 1.25, y - 92), ang = Math.atan2(y - 92, X - 100), ray = Math.cos(ang * 8) > .55 ? .25 : 0;
        var v = Math.max(0, 1 - d / 80) * .9 + (d < 95 ? ray * (1 - d / 95) : 0); if (v * 16 > BY[(y % 4) * 4 + (X % 4)] + .5) plot(x, d < 42 ? [255, 240, 160] : GOLD, X, y); } })();
    /* our-style rain: pink-white slanted streaks (a tile) */
    B.brain = cv(VW, VH); x = g2(B.brain); var R = rng(91), i;
    for (i = 0; i < 70; i++) { var rx = (R() * VW) | 0, ry = (R() * VH) | 0, L = 6 + (R() * 8 | 0), col = R() < .3 ? PINK : [190, 60, 100]; for (var s = 0; s < L; s++) plot(x, col, (rx + (s >> 1)) % VW, (ry + s) % VH); }
    R = rng(8); B.embers = []; for (i = 0; i < 46; i++) B.embers.push([R() * VW, R() * 3000, R() < .5 ? MYTH : PINK]);
    R = rng(12); B.motes = []; for (i = 0; i < 24; i++) B.motes.push([CX - 60 + R() * 120, R() * 2000]);

    /* ---------- THE PRINT (3 colours: INK, RED, BONE), a06's woodblock grammar ---------- */
    function sky() { var c = cv(VW, VH), x = g2(c); x.fillStyle = css(RED); x.fillRect(0, 0, VW, VH);
      x.fillStyle = css(INK); x.beginPath(); x.arc(96, 40, 23, 0, 7); x.fill(); x.fillStyle = css(BONE); x.beginPath(); x.arc(96, 40, 21, 0, 7); x.fill();
      x.strokeStyle = css(INK); x.lineWidth = 1; [[86, 33, 8], [106, 47, 5], [92, 51, 3]].forEach(function (k) { x.beginPath(); x.arc(k[0], k[1], k[2], .3, 2.4); x.stroke(); });
      return map(c, nearest); }
    B.sky = sky();
    B.sea = []; for (f = 0; f < 3; f++) { var c = cv(VW, 50); x = g2(c); x.fillStyle = css(INK); x.fillRect(0, 0, VW, 50);
      for (var j = 0; j < 4; j++) { var Y = 5 + j * 11, sp = 24; for (i = -2; i < VW / sp + 2; i++) { var X = i * sp + (j % 2) * 12 + f * 8 * (j % 2 ? -1 : 1) + (j % 2 ? 24 : 0); var s2 = 1 + j * .25;
        var crest = qpts([X - 10 * s2, Y + 5 * s2], [X - 2 * s2, Y - 5 * s2], [X + 6 * s2, Y], 8).concat(qpts([X + 6 * s2, Y], [X + 9 * s2, Y + 4 * s2], [X + 4 * s2, Y + 4 * s2], 4));
        stroke(x, crest, BONE, 1.6 + j * .3); stroke(x, [[X - 14 * s2, Y + 7 * s2], [X - 10 * s2, Y + 5 * s2]], BONE, 1); } }
      B.sea.push(map(c, nearest)); }
    /* the claw wave (a06's great wave), 3 drawings; the left one is its mirror */
    B.wave = []; B.waveL = []; for (f = 0; f < 3; f++) { c = cv(VW, VH); x = g2(c);
      var A = [VW + 6, 40], Bq = [VW - 34, -16], Cp = [296, 2], Dq = [206, 2], Ep = [186, 46], Fq = [180, 78], Gp = [208, 80];
      x.beginPath(); x.moveTo(VW + 6, 170); x.lineTo(A[0], A[1]); x.quadraticCurveTo(Bq[0], Bq[1], Cp[0], Cp[1]); x.quadraticCurveTo(Dq[0], Dq[1], Ep[0], Ep[1]); x.quadraticCurveTo(Fq[0], Fq[1], Gp[0], Gp[1]);
      x.quadraticCurveTo(222, 60, 248, 62); x.quadraticCurveTo(300, 66, 308, 104); x.lineTo(312, 170); x.closePath(); x.fillStyle = css(INK); x.fill();
      x.save(); x.clip(); for (var k = 1; k <= 9; k++) { var q = 1 - k * .085, ox = 392, oy = 150, TT = function (p) { return [ox + (p[0] - ox) * q, oy + (p[1] - oy) * q + k * 2]; };
        stroke(x, qpts(TT(A), TT(Bq), TT(Cp), 14).concat(qpts(TT(Cp), TT(Dq), TT(Ep), 14)), RED, 1.3); } x.restore();
      var crestPts = qpts(A, Bq, Cp, 20).concat(qpts(Cp, Dq, Ep, 20)).concat(qpts(Ep, Fq, Gp, 10));
      stroke(x, crestPts, INK, 11); stroke(x, crestPts, BONE, 6.5); stroke(x, crestPts.map(function (p) { return [p[0] + 1, p[1] + 2]; }), INK, 1);
      var n = crestPts.length; R = rng(31);
      for (i = 6; i < n - 2; i += 4) { var p = crestPts[i], pa = crestPts[i - 1], pb = crestPts[i + 1], tx = pb[0] - pa[0], ty = pb[1] - pa[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        var nx = ty, ny = -tx, len = 14 + R() * 8 + [0, 3, 5][(f + i) % 3], curl = 1.3 + [0, .5, 1][(f + i) % 3];
        var tip = [p[0] + nx * len, p[1] + ny * len], hook = [tip[0] - tx * 4 * curl - nx * 3 * curl, tip[1] - ty * 4 * curl - ny * 3 * curl];
        var fing = qpts(p, [p[0] + nx * len * .6 + tx * 3, p[1] + ny * len * .6 + ty * 3], tip, 6).concat(qpts(tip, [tip[0] - tx * 3, tip[1] - ty * 3], hook, 4));
        stroke(x, fing, INK, 6.6); stroke(x, fing, BONE, 3.4); }
      R = rng(40 + f); for (i = 0; i < 26; i++) { var pp = crestPts[(R() * n) | 0]; x.fillStyle = css(BONE); x.fillRect(Math.round(pp[0] - 6 - R() * 18), Math.round(pp[1] - R() * 14), 2, 2); }
      B.wave.push(map(c, nearest)); B.waveL.push(flipX(B.wave[f])); }
    B.ship = map(crop(S.img('deck-ship'), SX, SY, VW, VH), function (r, g, b, a, X, Y) { if (a < 128) return null; var L = lum(r, g, b); if (L < 30) return INK; if (r - Math.max(g, b) > 70) return RED; if (L > 110) return BONE; return (Y % 4 === 0 || X % 23 === 0) ? INK : BONE; });
    var dk = cv(VW, VH); g2(dk).drawImage(S.img('deck-deck'), SX, SY, VW, VH, 0, 0, VW, VH); g2(dk).drawImage(S.img('deck-us'), SX, SY, VW, VH, 0, 0, VW, VH);
    B.deck = map(dk, poster(78, 88, false));
    B.chest = map(copy(B.c6), poster(58, 150, true));
    B.rain = cv(VW, VH); R = rng(77); x = g2(B.rain); for (i = 0; i < 90; i++) { var rx2 = (R() * VW) | 0, ry2 = (R() * VH) | 0, L2 = 8 + (R() * 10) | 0; for (var s3 = 0; s3 < L2; s3++) plot(x, INK, (rx2 - (s3 >> 1) + VW) % VW, (ry2 + s3) % VH); }
    /* THE SEAL (a06's hanko) */
    var word = textArt('MYTHICAL', 30, BONE, null), sw = word.width + 20, shh = word.height + 16;
    c = cv(sw, shh); x = g2(c); x.fillStyle = css(MYTH); x.fillRect(0, 0, sw, shh); x.fillStyle = css(BONE); x.fillRect(3, 3, sw - 6, 1); x.fillRect(3, shh - 4, sw - 6, 1); x.fillRect(3, 3, 1, shh - 6); x.fillRect(sw - 4, 3, 1, shh - 6);
    x.drawImage(word, 10, 8); R = rng(3); map(c, function (r, g, b, a, X, Y) { var edge = Math.min(X, Y, sw - 1 - X, shh - 1 - Y); if (edge === 0 && R() < .35) return null; if (edge === 1 && R() < .08) return null; if (R() < .012) return BONE; return undefined; });
    B.seal = dilate(c, INK, 1); B.sealBack = map(copy(B.seal), function (r, g, b, a, X, Y) { if (a < 128) return null; return (Y % 3 === 0) ? INK : BONE; });
    B.sealX = CROPX + 320 - B.seal.width - 5; B.sealY = 46; /* where it is stamped on the print (top right of the close shot) */
    B.sealX2 = B.sealX; B.sealY2 = 46; /* where it slams in our world (top centre, above the chest) */
    R = rng(21); B.splat = []; for (i = 0; i < 40; i++) { var ex = R(), ey = R(); if (R() < .5) ex = ex < .5 ? 0 : 1; else ey = ey < .5 ? 0 : 1; B.splat.push([(ex - .5) * (8 + R() * 30), (ey - .5) * (6 + R() * 22), R() < .6 ? INK : MYTH, 1 + (R() * 3 | 0), ex, ey]); }
    /* the luck counter: normal and cut-into-the-block */
    B.cntN = [textArt('LUCK', 11, GREEN, INK), textArt('x1,000', 24, GREEN, INK)]; B.cntN2 = [textArt('LUCK', 11, GREEN, INK), textArt('x2,000', 24, GREEN, INK)];
    B.cntW = [textArt('LUCK', 11, BONE, INK), dilate(textArt('x1,000', 24, BONE, INK), RED, 1)];
    function flames(col1, col2, ol, seed) { var out = []; for (var f2 = 0; f2 < 3; f2++) { var fc = cv(110, 26), fx = g2(fc), FR = rng(seed + f2);
        for (var i2 = 0; i2 < 9; i2++) { var bx = 6 + i2 * 12 + (FR() * 4 | 0), h = 10 + FR() * 12, sway = [-3, 0, 3][(i2 + f2) % 3];
          var tongue = qpts([bx - 4, 26], [bx - 6 + sway, 26 - h * .6], [bx + sway * 1.6, 26 - h], 6).concat(qpts([bx + sway * 1.6, 26 - h], [bx + 5, 26 - h * .4], [bx + 4, 26], 5));
          fx.fillStyle = css(col1); fx.beginPath(); fx.moveTo(tongue[0][0], tongue[0][1]); tongue.forEach(function (p) { fx.lineTo(p[0], p[1]); }); fx.fill();
          fx.fillStyle = css(col2); fx.fillRect(bx - 1, 26 - h * .45 | 0, 2, h * .45 | 0); }
        map(fc, function (r, g, b, a) { if (a < 128) return null; return Math.abs(r - col1[0]) + Math.abs(g - col1[1]) < Math.abs(r - col2[0]) + Math.abs(g - col2[1]) ? col1 : col2; });
        out.push(dilate(fc, ol, 1)); } return out; }
    B.fireN = flames(GREEN, [220, 255, 160], GREEN_D, 60);

    /* the static print (no waves), for the carve, the red pass and the stamp */
    var st = cv(VW, VH); x = g2(st); x.drawImage(B.sky, 0, 0); x.drawImage(B.sea[0], 0, 95); x.drawImage(B.ship, 0, 0); x.drawImage(B.deck, 0, 0); x.drawImage(B.chest, CX - (B.chest.width >> 1), CY - B.chest.height);
    B.static = st;
    B.heavy = copy(st); (function () { var x2 = g2(B.heavy), d = x2.getImageData(0, 0, VW, VH), a = d.data, src = new Uint8Array(VW * VH), i2;
      for (i2 = 0; i2 < VW * VH; i2++) src[i2] = a[i2 * 4] === INK[0] && a[i2 * 4 + 1] === INK[1] ? 1 : 0;
      for (i2 = VW; i2 < VW * VH - VW; i2++) { var X2 = i2 % VW; if (!src[i2] && ((X2 > 0 && src[i2 - 1]) || (X2 < VW - 1 && src[i2 + 1]) || src[i2 - VW] || src[i2 + VW])) { a[i2 * 4] = INK[0]; a[i2 * 4 + 1] = INK[1]; a[i2 * 4 + 2] = INK[2]; } }
      x2.putImageData(d, 0, 0); })();
    B.redPass = map(copy(st), function (r, g) { return (r === INK[0] && g === INK[1]) ? BONE : undefined; });

    /* THE CARVING: only the key block's LINES (edge pixels), cut in 16 stages spreading OUT FROM THE CHEST, as runs (gouge strokes) */
    B.carve = []; var sd = g2(st).getImageData(0, 0, VW, VH).data, thr = new Float32Array(VW * VH); R = rng(11);
    var CC = [CX, CY - 48];
    for (var y = 0; y < VH; y++) { var run = 0, v = 0; for (X = 0; X < VW; X++) { if (run <= 0) { run = 3 + (R() * 10 | 0); v = R(); } var dd = Math.hypot((X - CC[0]) / 1.6, y - CC[1]) / 190; thr[y * VW + X] = Math.min(.999, dd * .86 + v * .12); run--; } }
    var isInk = function (j) { return sd[j * 4] === INK[0] && sd[j * 4 + 1] === INK[1]; }, edge = new Uint8Array(VW * VH);
    for (i = VW; i < VW * VH - VW; i++) if (isInk(i) && (!isInk(i - 1) || !isInk(i + 1) || !isInk(i - VW) || !isInk(i + VW))) edge[i] = 1;
    B.NC = 16;
    for (k = 0; k < B.NC; k++) { c = cv(VW, VH); x = g2(c); var d = x.getImageData(0, 0, VW, VH), a = d.data;
      for (i = 0; i < VW * VH - VW; i++) if (edge[i] && thr[i] < (k + 1) / B.NC) { var fresh = thr[i] >= k / B.NC; var cc = fresh ? [255, 244, 200] : INK; a[i * 4] = cc[0]; a[i * 4 + 1] = cc[1]; a[i * 4 + 2] = cc[2]; a[i * 4 + 3] = 255;
        /* the gouge's light lip: one bone pixel under each cut (the cut reads as a groove in the wood, not as a drawn line) */
        var j2 = i + VW; if (!edge[j2] && !fresh && a[j2 * 4 + 3] === 0) { a[j2 * 4] = 255; a[j2 * 4 + 1] = 236; a[j2 * 4 + 2] = 190; a[j2 * 4 + 3] = 255; } }
      x.putImageData(d, 0, 0); B.carve.push(c); }
    /* chips thrown up at the gouge front */
    R = rng(17); B.chips = []; for (i = 0; i < 90; i++) { var ang = R() * 6.283, tb = T.tell + R() * (T.carveEnd - T.tell - 120), fr2 = (tb - T.tell) / (T.carveEnd - T.tell), rr = fr2 * 190 / .86;
      B.chips.push([CC[0] + Math.cos(ang) * rr * 1.6, CC[1] + Math.sin(ang) * rr, tb, (R() - .5) * 40, -30 - R() * 50, R() < .5 ? BONE : R() < .5 ? GOLD : INK]); }
    /* impact frame 1: the carved gold world in two tones */
    B.twoTone = cv(VW, VH); x = g2(B.twoTone); x.drawImage(B.gold, 0, 0); x.drawImage(B.c5, CX - (B.c5.width >> 1), CY - B.c5.height); x.drawImage(B.carve[B.NC - 1], 0, 0);
    map(B.twoTone, function (r, g, b) { return lum(r, g, b) < 100 ? INK : RED; });

    /* ---------- THE TEAR: a baked field (ellipse distance, angle bin, crack distance) ---------- */
    B.DE = new Float32Array(VW * VH); B.AB = new Uint16Array(VW * VH); B.DC = new Float32Array(VW * VH);
    for (y = 0; y < VH; y++) for (X = 0; X < VW; X++) { i = y * VW + X; var ddx = (X - HX) / HR, ddy = y - HY; B.DE[i] = Math.hypot(ddx, ddy); B.AB[i] = ((Math.atan2(ddy, ddx) + Math.PI) / (2 * Math.PI) * 180 | 0) % 180;
      var best = 1e9; for (var q2 = 0; q2 < CRACK.length - 1; q2++) { var p0 = CRACK[q2], p1 = CRACK[q2 + 1], vx = p1[0] - p0[0], vy = p1[1] - p0[1], w = clamp01(((X - p0[0]) * vx + (y - p0[1]) * vy) / (vx * vx + vy * vy)), ex2 = p0[0] + vx * w - X, ey2 = p0[1] + vy * w - y, dd2 = ex2 * ex2 + ey2 * ey2; if (dd2 < best) best = dd2; }
      B.DC[i] = Math.sqrt(best) + ((X * 7 + y * 13) % 5) * .25; }
    R = rng(5); B.jag = new Float32Array(180); B.lip = new Float32Array(180); var jv = 0, jr = 0;
    for (i = 0; i < 180; i++) { if (jr <= 0) { jr = 2 + (R() * 6 | 0); jv = (R() - .5) * .22; } var th = i / 180 * 2 * Math.PI; B.jag[i] = 1 + .09 * Math.sin(3 * th + 1) + .06 * Math.sin(7 * th + 2) + jv; jr--; B.lip[i] = 1.5 + R() * 3; }
    /* the bolt that cracks the paper: our style (pink-white core, MYTHICAL glow), along the crack */
    c = cv(VW, VH); x = g2(c); stroke(x, CRACK, MYTH, 7); stroke(x, CRACK, PINK, 4); stroke(x, CRACK, [255, 246, 250], 1.6);
    stroke(x, [[156, 44], [176, 40], [184, 26]], MYTH, 4); stroke(x, [[156, 44], [176, 40], [184, 26]], PINK, 1.5); B.boltOurs = hard(c);
  }

  /* the print (no hole), drawn deterministically for any t >= the stamp */
  function drawPrint(x, t) {
    x.drawImage(B.sky, 0, 0);
    var fr = Math.floor(t / 133) % 3; x.drawImage(B.sea[fr], 0, 95); x.drawImage(B.ship, 0, 0);
    if (t >= T.waves) { var creep = Math.floor(seg(t, T.creep, T.creep + 600) * 3) * 3; /* the lips step closer: 3 drawings of 3 px */
      var wyR = Math.round((1 - E.out(seg(t, T.waves, T.waves + 800))) * 170), wyL = Math.round((1 - E.out(seg(t, T.waves + 160, T.waves + 960))) * 170);
      x.drawImage(B.waveL[(fr + 1) % 3], -64 + creep, wyL + 34 + creep); x.drawImage(B.wave[fr], 40 - creep, wyR + 8 + creep); }
    x.drawImage(B.deck, 0, 0);
    var dx = 0; if (t >= 5000 && t < T.imp2) { var A = t < T.bolt1 ? 1 : 2; dx = (Math.floor(t / 33) % 2 ? A : -A); }
    x.drawImage(B.chest, CX - (B.chest.width >> 1) + dx, CY - B.chest.height);
    var ry = Math.floor((t - T.stamp) / 33) * 6 % VH, rx = -Math.floor((t - T.stamp) / 33) * 3 % VW; for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) x.drawImage(B.rain, rx + a * VW, ry - b * VH);
  }
  /* the tear: runs of hole / torn fibre (bone) / ink edge, over the baked field */
  function tear(px, R, wc) {
    if (R <= 0 && wc <= 0) return; var DE = B.DE, AB = B.AB, DC = B.DC, jag = B.jag, lip = B.lip;
    for (var y = 0; y < VH; y++) { var cls = -1, x0 = 0, row = y * VW;
      for (var X = 0; X <= VW; X++) { var c = 0;
        if (X < VW) { var i = row + X, b = AB[i], rr = R * jag[b], de = DE[i], dc = DC[i];
          if ((R > 0 && de < rr) || dc < wc) c = 1; else if ((R > 0 && de < rr + lip[b]) || (wc > 0 && dc < wc + 1.6)) c = (((X * 73) ^ (y * 151)) % 5 === 0 || ((X * 31 + y * 17) % 7 === 0)) ? 4 : 2; else if ((R > 0 && de < rr + lip[b] + 1) || (wc > 0 && dc < wc + 2.6)) c = 3; }
        if (c !== cls) { if (cls > 0) { if (cls === 1) { px.globalCompositeOperation = 'destination-out'; px.fillStyle = '#000'; } else { px.globalCompositeOperation = 'source-over'; px.fillStyle = cls === 4 ? '#FFFBF0' : css(cls === 2 ? BONE : INK); } px.fillRect(x0, y, X - x0, 1); } cls = c; x0 = X; } } }
    px.globalCompositeOperation = 'source-over';
    /* the paper's cast shadow on the world, just inside the torn edge (down-right) */
    if (R > 0) { px.fillStyle = css(INK, .55); for (y = 0; y < VH; y++) { var y0 = -1; row = y * VW; for (X = 0; X <= VW; X++) { var sh = false;
      if (X < VW) { var j = row + X, rr2 = R * jag[AB[j]], de2 = DE[j]; sh = de2 < rr2 && de2 > rr2 - 4 && (X - HX) * .3 + (y - HY) < 0 ? true : de2 < rr2 && de2 > rr2 - 2; }
      if (sh && y0 < 0) y0 = X; else if (!sh && y0 >= 0) { px.fillRect(y0, y, X - y0, 1); y0 = -1; } } } }
  }
  function holeR(t) { if (t < T.burst) return 0; if (t < T.rip) return RMAX * E.out(seg(t, T.burst, T.burst + 260)) + Math.floor((t - T.burst) / 400) % 2; return RMAX + 260 * E.in(seg(t, T.rip, T.rip + 300)); }
  function crackW(t) { if (t < T.bolt1) return 0; if (t < T.bolt2) return 1 + 2 * seg(t, T.bolt1, T.bolt1 + 66); return 3 + 2 * seg(t, T.bolt2, T.bolt2 + 66); }

  /* the storm, OUR style (behind the paper) */
  function drawStorm(x, t, light) {
    x.drawImage(B.bsky, 0, 0);
    x.drawImage(IM.moon, MX - 104, MY - 104);
    var bolts = [[6050, 330, 0], [6900, 92, 1], [T.sealSlam, 318, 2]];
    bolts.forEach(function (b) { var d = t - b[0]; if (d >= 0 && d < 100) x.drawImage(IM.bolt, b[2] * 96, 0, 96, 230, b[1] - 48, 146 - 229, 96, 230); });
    x.drawImage(B.bdeck, 0, 0);
    for (var i = 0; i < B.embers.length; i++) { var e = B.embers[i], life = ((t + e[1]) % 3000) / 3000; x.fillStyle = css(e[2]); x.fillRect(Math.round(e[0] + Math.sin(life * 9 + i) * 4 - life * 30), Math.round(VH - life * VH * 1.1), 1 + (i % 2), 1 + (i % 2)); }
    /* the chest: leaps up through the hole, overshoots, lands */
    var d = t - T.burst, off = 0; if (d < 0) off = 30; else if (d < 300) off = Math.round(30 - 42 * E.out(d / 300)); else if (d < 450) off = Math.round(-12 + 12 * E.in((d - 300) / 150)); else if (d > 900) off = -Math.round(Math.max(0, Math.sin((d - 900) / 700 * Math.PI)) * 2);
    var au = B.c6aura[Math.floor(t / 90) % 2]; x.drawImage(au, CX - (au.width >> 1), CY - au.height + 2 + off);
    x.drawImage(B.c6, CX - (B.c6.width >> 1), CY - B.c6.height + off);
    var ry = Math.floor(t / 33) * 9 % VH, rx = Math.floor(t / 33) * 4 % VW; for (var a = 0; a < 2; a++) for (var b2 = 0; b2 < 2; b2++) x.drawImage(B.brain, rx - a * VW, ry - b2 * VH);
  }

  /* the shreds of the burst and the border sheets of the rip, cut from the real print at that moment (baked lazily) */
  function bakeShreds() {
    var src = cv(VW, VH); drawPrint(g2(src), T.burst); B.shreds = []; var R = rng(66), i;
    for (i = 0; i < 22; i++) { var a = i / 22 * 6.283 + R() * .2, r = 12 + R() * 50, cx = HX + Math.cos(a) * r * HR, cy = HY + Math.sin(a) * r, rad = 7 + R() * 10;
      var m = cv(VW, VH), x = g2(m); x.beginPath(); var nv = 4 + (R() * 2 | 0); for (var k = 0; k < nv; k++) { var aa = k / nv * 6.283 + R() * .9, rr = rad * (.5 + R() * .7); x.lineTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr * .8); } x.closePath(); x.fillStyle = '#fff'; x.fill();
      hard(m); x.globalCompositeOperation = 'source-in'; x.drawImage(src, 0, 0); var tr = trim(m), front = dilate(tr.c, BONE, 1);
      var back = dilate(map(copy(tr.c), function (r2, g, b, al, X, Y) { return al < 128 ? null : ((X * 3 + Y * 5) % 23 === 0 ? INK : BONE); }), INK, 1);
      B.shreds.push({ f: front, b: back, cx: tr.x + (tr.c.width >> 1), cy: tr.y + (tr.c.height >> 1), a: a, sp: 230 + R() * 220, spin: 8 + R() * 12, delay: R() * 60 }); }
    /* the border sheets: what is left of the paper at the rip, in 8 sectors */
    var full = cv(VW, VH); drawPrint(g2(full), T.rip); tear(g2(full), RMAX + 1, 0); B.sheets = [];
    var fd = g2(full).getImageData(0, 0, VW, VH).data;
    for (i = 0; i < 8; i++) { var sc = cv(VW, VH), sx = g2(sc), d = sx.createImageData(VW, VH), a2 = d.data;
      for (var p = 0; p < VW * VH; p++) { var b = B.AB[p], sec = Math.floor(((b / 180) * 8 + .5)) % 8; if (sec === i && fd[p * 4 + 3] > 0) { a2[p * 4] = fd[p * 4]; a2[p * 4 + 1] = fd[p * 4 + 1]; a2[p * 4 + 2] = fd[p * 4 + 2]; a2[p * 4 + 3] = 255; } }
      sx.putImageData(d, 0, 0); var t2 = trim(sc); var ang = (i / 8) * 2 * Math.PI - Math.PI;
      B.sheets.push({ f: t2.c, b: map(copy(t2.c), function (r2, g, bb, al, X, Y) { return al < 128 ? null : ((X * 3 + Y * 5) % 23 === 0 ? INK : BONE); }), x: t2.x, y: t2.y, a: ang, spin: 5 + i % 3 * 2 }); }
  }
  function tumble(x, f, b, cx, cy, ph) { var cs = Math.cos(ph), w = Math.max(1, Math.round(f.width * Math.abs(cs))), im = cs >= 0 ? f : b; x.drawImage(im, Math.round(cx - w / 2), Math.round(cy - f.height / 2), w, f.height); }

  function drawShreds(x, t) {
    var d = t - T.burst; if (d < 0 || d > 1400) return;
    B.shreds.forEach(function (s) { var dd = (d - s.delay) / 1000; if (dd < 0) return; var px = s.cx + Math.cos(s.a) * s.sp * HR * .7 * dd, py = s.cy + Math.sin(s.a) * s.sp * dd * .7 - 60 * dd + 160 * dd * dd;
      if (px < -40 || px > VW + 40 || py > VH + 40 || py < -60) return; tumble(x, s.f, s.b, px, py, s.spin * dd); });
  }
  /* after the rip: the last scraps of the print blow across our world in the storm wind */
  function drawDrift(x, t) {
    for (var i = 0; i < 7; i++) { var s = B.shreds[(i * 3) % B.shreds.length], st = T.rip + 150 + i * 160, d = (t - st) / 1000; if (d < 0) continue;
      var px = CROPX + 330 - d * (190 + i * 25), py = CROPY + 20 + i * 22 + Math.sin(d * 5 + i) * 8 + d * 26; if (px < CROPX - 30) continue; tumble(x, s.f, s.b, px, py, d * (7 + i)); }
  }
  function drawSheets(x, t) {
    var k = seg(t, T.rip, T.rip + 300), e = E.in(k);
    B.sheets.forEach(function (s, i) { var dist = 520 * e, cx = s.x + (s.f.width >> 1) + Math.cos(s.a) * dist * 1.3, cy = s.y + (s.f.height >> 1) + Math.sin(s.a) * dist - 40 * e;
      if (k >= 1) return; tumble(x, s.f, s.b, cx, cy, s.spin * k * .5); });
  }

  /* ---------- the counter (fixed on the shot, like UI) ---------- */
  function counter(x, t, mode) { if (/nocnt/.test(location.search)) return; var lx = 6, ly = 5, cy = 0;
    if (mode === 'n' && t >= 6500) { var cd = t - 6500; if (cd < 360) cy = -Math.round(Math.sin(cd / 360 * Math.PI) * 6); x.drawImage(B.fireN[Math.floor(t / 100) % 3], lx - 6, ly + 4 + cy); }
    var C = mode === 'w' ? B.cntW : t >= 6500 ? B.cntN2 : B.cntN; x.drawImage(C[0], lx + 2, ly + cy); x.drawImage(C[1], lx, ly + 10 + cy); }

  function drawBefore(x, t) {
    x.drawImage(B.gold, 0, 0);
    var stay = OUT === 'stay', gl = 1;
    x.globalAlpha = .75 + .25 * Math.sin(t / 160); x.drawImage(B.c5glow, CX - 100, CY - 140); x.globalAlpha = 1;
    for (var i = 0; i < B.motes.length; i++) { var m = B.motes[i], life = ((t + m[1]) % 2000) / 2000; x.fillStyle = css(GOLD); x.fillRect(Math.round(m[0]), Math.round(CY - 20 - life * 140), 1 + (i % 2), 1 + (i % 2)); }
    var dx = 0, dy = 0, hop = 0;
    if (t < T.strain) hop = -Math.round(Math.max(0, Math.sin(t / 900 * Math.PI * 2)) * 2);
    if (t >= T.strain && t < T.tell) { var amp = 1 + Math.floor(seg(t, T.strain, T.tell) * 2.99), fr = Math.floor(t / 33); dx = (fr % 2 ? amp : -amp); dy = (fr % 4 < 2) ? 0 : -1; }
    if (stay && t >= T.tell) { var sd = t - T.tell; dy = sd < 300 ? 1 : 0; if (sd < 500) ring(x, CX, CY - 40, 20 + sd / 500 * 50, 1.4, 1, GOLD); }
    x.drawImage(B.c5, CX - (B.c5.width >> 1) + dx, CY - B.c5.height + dy + hop);
    if (!stay && t >= T.tell) {
      var cs = Math.floor(seg(t, T.tell, T.carveEnd) * B.NC); x.drawImage(B.carve[Math.min(B.NC - 1, cs)], 0, 0);
      B.chips.forEach(function (c) { var d = (t - c[2]) / 1000; if (d < 0 || d > .4) return; x.fillStyle = css(c[5]); x.fillRect(Math.round(c[0] + c[3] * d), Math.round(c[1] + c[4] * d + 160 * d * d), 1, 1); });
    }
  }

  function sealDraw(x, t) {
    if (t < T.seal) return; var sw = B.seal.width, sh = B.seal.height, sx, sy, im = B.seal;
    if (t < T.rip) { sx = B.sealX; sy = t < T.sealHit ? Math.round(-60 + (B.sealY + 60) * E.in(seg(t, T.seal, T.sealHit))) : B.sealY + (t < T.sealHit + 67 ? 1 : 0); x.drawImage(im, sx, sy); }
    else if (t < T.sealSlam) { /* torn loose by the wind: it lifts, flips once, then drops onto our world */
      var k = seg(t, T.rip, T.sealSlam), up = Math.sin(Math.min(1, k * 1.4) * Math.PI) * 26, px = B.sealX + (B.sealX2 - B.sealX) * E.inOut(k), py = B.sealY + (B.sealY2 - B.sealY) * E.in(k) - up;
      tumble(x, B.seal, B.sealBack, px + sw / 2, py + sh / 2, k * 2 * Math.PI); sx = null; }
    else { sx = B.sealX2; sy = B.sealY2 + (t < T.sealSlam + 67 ? 1 : 0); x.drawImage(im, sx, sy); }
    var hit = t >= T.rip ? T.sealSlam : T.sealHit;
    if (sx != null && t >= hit) { var k2 = E.out(seg(t, hit, hit + 120)); B.splat.forEach(function (s) { x.fillStyle = css(s[2]); x.fillRect(Math.round(sx + s[4] * sw + s[0] * k2 * .5), Math.round(sy + s[5] * sh + s[1] * k2 * .5), s[3], s[3]); }); }
  }

  function shake(t) { var hits = [[T.stamp, 330, 4], [T.sealHit, 200, 2], [T.bolt1, 260, 3], [T.bolt2, 200, 2], [T.burst, 360, 5], [T.burst + 450, 200, 3], [T.sealSlam, 300, 4]], dx = 0, dy = 0;
    if (OUT === 'stay') return [0, 0];
    hits.forEach(function (h) { var d = t - h[0]; if (d >= 0 && d < h[1]) { var A = Math.round(h[2] * (1 - d / h[1])), f = Math.floor(d / 33); dx += (f % 2 ? A : -A); dy += (f % 3 === 0 ? A : f % 3 === 1 ? -A : 0); } });
    return [dx, dy]; }

  window.PIECE = {
    dur: T.dur,
    draw: function (c, t, S) {
      if (!B) { bake(S); bakeShreds(); }
      var x = g2(V); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, VW, VH);
      var k = (t >= T.imp2 && OUT !== 'stay') ? 4 : 3, mode = 'n';
      if (OUT === 'stay' || t < T.imp1) drawBefore(x, OUT === 'stay' ? Math.min(t, 8000) : t);
      else if (t < T.roll) x.drawImage(B.twoTone, 0, 0);
      else if (t < T.stamp) { var kk = E.inOut(seg(t, T.roll, T.stamp)), e = Math.round(VW * kk); drawBefore(x, T.imp1 - 1); if (e > 0) x.drawImage(B.redPass, 0, 0, e, VH, 0, 0, e, VH);
        x.fillStyle = css(INK); x.fillRect(e - 3, 0, 7, VH); x.fillStyle = css(RED); x.fillRect(e - 1, 0, 2, VH); x.fillStyle = css(BONE); x.fillRect(e + 2, 0, 1, VH); mode = 'w'; }
      else if (t < T.stamp + 67) { x.drawImage(B.heavy, 0, 0); mode = 'w'; }
      else if (t < T.imp2) { /* the living print; the bolt cracks it */
        var px = g2(P); px.globalCompositeOperation = 'source-over'; px.clearRect(0, 0, VW, VH); drawPrint(px, t);
        var wc = crackW(t); if (wc > 0) { drawStorm(x, t); tear(px, 0, wc); }
        x.drawImage(P, 0, 0); if ((t >= T.bolt1 && t < T.bolt1 + 100) || (t >= T.bolt2 && t < T.bolt2 + 67)) x.drawImage(B.boltOurs, 0, 0); mode = 'w'; }
      else if (t < T.burst) { /* impact frame 2 (the cut to the close shot hides under it): ink field, the torn hole as bone, the chest as a print */
        x.fillStyle = css(t < T.imp2 + 33 ? INK : RED); x.fillRect(0, 0, VW, VH); ring(x, HX, HY, 46, HR, 3, BONE); x.drawImage(B.chest, CX - (B.chest.width >> 1), CY - B.chest.height - 10); mode = 'w'; }
      else { drawStorm(x, t); var R = holeR(t);
        if (t < T.rip) { var px2 = g2(P); px2.clearRect(0, 0, VW, VH); drawPrint(px2, t); tear(px2, R, crackW(t)); x.drawImage(P, 0, 0); }
        else drawSheets(x, t);
        var dS = t - T.burst; if (dS < 380) { ring(x, HX, HY, 30 + 190 * E.out(dS / 380), HR, 3, MYTH); if (dS < 250) ring(x, HX, HY, 24 + 150 * E.out(dS / 250), HR, 2, PINK); }
        drawShreds(x, t); if (t >= T.rip) drawDrift(x, t); }
      if (OUT !== 'stay') sealDraw(x, t);
      if (t > T.fade) { x.fillStyle = css([0, 0, 0], seg(t, T.fade, T.dur - 50)); x.fillRect(0, 0, VW, VH); }
      /* ONE pixel size per shot: compose into STAGE.shot(k), present once */
      var sc = S.shot(k);
      if (k === 3) sc.drawImage(V, 0, 0); else sc.drawImage(V, CROPX, CROPY, 320, 180, 0, 0, 320, 180);
      if (t < T.fade) counter(sc, t, mode);
      var sh = shake(t); c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); S.present(c, k, sh[0] * k, sh[1] * k);
    }
  };
})();
