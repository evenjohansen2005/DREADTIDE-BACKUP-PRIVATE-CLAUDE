/* a06 MYTHICAL: WOODBLOCK (army round 1, Opus 5.5 soldier). The picture changes MEDIUM.
   LEGENDARY afterglow -> the charge (gold drains, the world is CARVED) -> THE PRESS (impact frame, the red pass rolled on
   by a brayer, the black key-block STAMPED) -> the living print (claw sea, the great wave rises, lightning, the wave's eye
   opens, the MYTHICAL seal is stamped, an actor-print triptych of the crew) -> THE PULL (the print is peeled off the world)
   -> our world, now blood night, the chest MYTHICAL, the seal still on it.
   Everything is drawn on one 427x240 art canvas shown at 3 screen px per art px (one pixel size, always).
   All art is pre-baked once (getImageData only at bake time); per frame only whole-pixel drawImage/fillRect. */
(function () {
  'use strict';
  var VW = 427, VH = 240, SX = 107, SY = 60, K = 3, LAB = '../../';
  var INK = [27, 12, 22], RED = [222, 30, 72], BONE = [236, 222, 188];
  var MYTH = [255, 46, 99], GREEN = [120, 240, 80], GREEN_D = [40, 130, 50], GOLD = [255, 210, 60];
  var CX = 213, CY = 206; /* chest bottom-centre in art px */
  function css(p, a) { return a == null ? 'rgb(' + p + ')' : 'rgba(' + p + ',' + a + ')'; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function g2(c) { return c.getContext('2d'); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  var E = { out: function (k) { return 1 - Math.pow(1 - k, 3); }, in: function (k) { return k * k * k; }, inOut: function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
    back: function (k) { var s = 2.2; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); } };

  /* ---------- own art preload, then the shared stage ---------- */
  var IM = {}, want = { cap: 'revealkit-art/busts/busts_captain.png', bra: 'revealkit-art/busts/busts_brakka.png', tid: 'revealkit-art/busts/busts_tide.png', eye: 'revealkit-art/creatures/kraken_eye.png' };
  var left = Object.keys(want).length;
  Object.keys(want).forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (--left === 0) { var s = document.createElement('script'); s.src = '../_template/stage.js'; document.body.appendChild(s); } }; im.src = LAB + want[k]; IM[k] = im; });

  /* ---------- pixel helpers (bake time only) ---------- */
  function map(c, fn) { var x = g2(c), d = x.getImageData(0, 0, c.width, c.height), a = d.data, w = c.width;
    for (var i = 0; i < a.length; i += 4) { var p = i >> 2, r = fn(a[i], a[i + 1], a[i + 2], a[i + 3], p % w, (p / w) | 0); if (r === null) { a[i + 3] = 0; } else if (r !== undefined) { a[i] = r[0]; a[i + 1] = r[1]; a[i + 2] = r[2]; a[i + 3] = 255; } }
    x.putImageData(d, 0, 0); return c; }
  function lum(r, g, b) { return .3 * r + .59 * g + .11 * b; }
  function nearest(r, g, b, a) { if (a < 128) return null; var best = INK, bd = 1e9; [INK, RED, BONE].forEach(function (p) { var d = (p[0] - r) * (p[0] - r) * 3 + (p[1] - g) * (p[1] - g) * 4 + (p[2] - b) * (p[2] - b) * 2; if (d < bd) { bd = d; best = p; } }); return best; }
  /* the woodblock rule: dark = black key block, saturated red/orange-red = red block, light = bare paper, mid = carved hatching */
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
    var o = cv(x1 - x0 + 1, y1 - y0 + 1); g2(o).drawImage(c, -x0, -y0); return o; }
  function textArt(s, size, fill, ol) { var c = cv(s.length * size + 20, size * 2), x = g2(c); x.font = size + "px 'Jersey 25'"; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, 4, size);
    map(c, function (r, g, b, a) { return a >= 120 ? fill : null; }); c = trim(c); return ol ? dilate(c, ol, 1) : c; }
  function crop(src, sx, sy, w, h) { var o = cv(w, h); g2(o).drawImage(src, sx, sy, w, h, 0, 0, w, h); return o; }
  function copy(src) { var o = cv(src.width, src.height); g2(o).drawImage(src, 0, 0); return o; }
  function stroke(x, pts, col, lw) { x.strokeStyle = css(col); x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
  function qpts(p0, p1, p2, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return o; }
  function plot(x, col, X, Y) { x.fillStyle = css(col); x.fillRect(X, Y, 1, 1); }

  var B = null, V = null, P = null;
  function bake(S) {
    B = {}; V = cv(VW, VH); P = cv(VW, VH);
    /* the deck, cropped to our 3x view */
    var deck = cv(640, 360), dx = g2(deck);
    ['sky', 'ship', 'deck', 'us'].forEach(function (n) { dx.drawImage(S.img('deck-' + n), 0, 0); });
    var view = crop(deck, SX, SY, VW, VH);
    /* normal-style variants: the golden-hour afterglow of LEGENDARY, the drained grey, the blood night */
    B.gold = map(copy(view), function (r, g, b) { return [Math.min(255, r * 1.18 + 26), Math.min(255, g * 1.0 + 14), b * .62]; });
    B.grey = map(copy(view), function (r, g, b) { var L = lum(r, g, b); return [L * .74 + 6, L * .8 + 8, L * .98 + 16]; });
    B.blood = map(copy(view), function (r, g, b, a, x, y) { var L = lum(r, g, b); return [Math.min(255, L * 1.05 + 18), L * .28 + 4, L * .42 + 12]; });
    /* the chest, LEGENDARY (rung 5) and MYTHICAL (rung 6) */
    B.c5 = S.chest('r2a', 5); B.c6 = S.chest('r2a', 6);
    B.c6aura = [dilate(map(copy(B.c6), function (r, g, b, a) { return a > 127 ? MYTH : null; }), [150, 10, 50], 2), null];
    B.c6aura[1] = dilate(map(copy(B.c6), function (r, g, b, a) { return a > 127 ? [150, 10, 50] : null; }), MYTH, 2);
    B.c5glow = cv(200, 160); (function () { var x = g2(B.c5glow), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (var y = 0; y < 160; y++) for (var X = 0; X < 200; X++) { var d = Math.hypot((X - 100) / 1.25, y - 92), ang = Math.atan2(y - 92, X - 100), ray = Math.cos(ang * 8) > .55 ? .25 : 0;
        var v = Math.max(0, 1 - d / 80) * .9 + (d < 95 ? ray * (1 - d / 95) : 0); if (v * 16 > BY[(y % 4) * 4 + (X % 4)] + .5) plot(x, d < 42 ? [255, 240, 160] : GOLD, X, y); } })();

    /* ---------- THE PRINT (3 colours: INK, RED, BONE) ---------- */
    /* sky: flat red, a bone moon, carved cloud bands */
    function sky(dark) { var c = cv(VW, VH), x = g2(c); x.fillStyle = css(dark ? INK : RED); x.fillRect(0, 0, VW, VH);
      x.fillStyle = css(dark ? RED : INK); x.beginPath(); x.arc(108, 62, 27, 0, 7); x.fill(); x.fillStyle = css(BONE); x.beginPath(); x.arc(108, 62, 25, 0, 7); x.fill();
      x.strokeStyle = css(INK); x.lineWidth = 1; [[96, 54, 9], [120, 70, 6], [104, 74, 4]].forEach(function (k) { x.beginPath(); x.arc(k[0], k[1], k[2], .3, 2.4); x.stroke(); });
      return map(c, nearest); }
    B.sky = sky(false); B.skyDark = sky(true);
    B.mist = cv(VW * 2, 90); (function () { var x = g2(B.mist), R = rng(9);
      for (var i = 0; i < 7; i++) { var w = 60 + R() * 90, X = R() * (VW * 2 - w), Y = 10 + (i % 3) * 24 + R() * 6, h = 7; x.fillStyle = css(INK); x.beginPath(); x.roundRect(X - 1, Y - 1, w + 2, h + 2, 5); x.fill(); x.fillStyle = css(BONE); x.beginPath(); x.roundRect(X, Y, w, h, 4); x.fill();
        x.fillStyle = css(INK); x.fillRect(X + 6, Y + 3, w - 12, 1); }
      map(B.mist, nearest); })();
    /* the sea: rows of claw-crests, 3 drawings (moves on 4s: 133 ms per drawing, stiff like a moving print) */
    B.sea = []; for (var f = 0; f < 3; f++) { var c = cv(VW, 50), x = g2(c); x.fillStyle = css(INK); x.fillRect(0, 0, VW, 50);
      for (var j = 0; j < 4; j++) { var Y = 5 + j * 11, sp = 24; for (var i = -2; i < VW / sp + 2; i++) { var X = i * sp + (j % 2) * 12 + f * 8 * (j % 2 ? -1 : 1) + (j % 2 ? 24 : 0); var s = 1 + j * .25;
        var crest = qpts([X - 10 * s, Y + 5 * s], [X - 2 * s, Y - 5 * s], [X + 6 * s, Y], 8).concat(qpts([X + 6 * s, Y], [X + 9 * s, Y + 4 * s], [X + 4 * s, Y + 4 * s], 4));
        stroke(x, crest, BONE, 1.6 + j * .3); stroke(x, [[X - 14 * s, Y + 7 * s], [X - 10 * s, Y + 5 * s]], BONE, 1); } }
      B.sea.push(map(c, nearest)); }
    /* THE GREAT WAVE: it rises behind the ship, its crest breaks into curling claws (3 drawings) */
    B.wave = []; for (f = 0; f < 3; f++) { c = cv(VW, VH); x = g2(c);
      var A = [VW + 6, 40], Bq = [VW - 34, -16], Cp = [296, 2], Dq = [206, 2], Ep = [186, 46], Fq = [180, 78], Gp = [208, 80];
      x.beginPath(); x.moveTo(VW + 6, 160); x.lineTo(A[0], A[1]); x.quadraticCurveTo(Bq[0], Bq[1], Cp[0], Cp[1]); x.quadraticCurveTo(Dq[0], Dq[1], Ep[0], Ep[1]); x.quadraticCurveTo(Fq[0], Fq[1], Gp[0], Gp[1]);
      x.quadraticCurveTo(222, 60, 248, 62); x.quadraticCurveTo(300, 66, 308, 104); x.lineTo(312, 160); x.closePath(); x.fillStyle = css(INK); x.fill();
      x.save(); x.clip(); for (var k = 1; k <= 9; k++) { var q = 1 - k * .085, ox = 392, oy = 150, T = function (p) { return [ox + (p[0] - ox) * q, oy + (p[1] - oy) * q + k * 2]; };
        var band = qpts(T(A), T(Bq), T(Cp), 14).concat(qpts(T(Cp), T(Dq), T(Ep), 14)); stroke(x, band, RED, 1.3); } x.restore();
      var crestPts = qpts(A, Bq, Cp, 20).concat(qpts(Cp, Dq, Ep, 20)).concat(qpts(Ep, Fq, Gp, 10));
      stroke(x, crestPts, INK, 11); stroke(x, crestPts, BONE, 6.5); stroke(x, crestPts.map(function (p) { return [p[0] + 1, p[1] + 2]; }), INK, 1);
      /* claws: hooked fingers along the crest, pointing outward, flexing per drawing */
      var n = crestPts.length, R = rng(31);
      for (i = 6; i < n - 2; i += 4) { var p = crestPts[i], pa = crestPts[i - 1], pb = crestPts[i + 1], tx = pb[0] - pa[0], ty = pb[1] - pa[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        var nx = ty, ny = -tx; /* outward (crest runs right->left over the top) */
        var len = 10 + R() * 6 + [0, 3, 5][(f + i) % 3], curl = 1.2 + [0, .5, 1][(f + i) % 3];
        var tip = [p[0] + nx * len, p[1] + ny * len], hook = [tip[0] - tx * 4 * curl + -nx * 3 * curl, tip[1] - ty * 4 * curl - ny * 3 * curl];
        var fing = qpts(p, [p[0] + nx * len * .6 + tx * 3, p[1] + ny * len * .6 + ty * 3], tip, 6).concat(qpts(tip, [tip[0] - tx * 3, tip[1] - ty * 3], hook, 4));
        stroke(x, fing, INK, 5.2); stroke(x, fing, BONE, 2.6); }
      /* spray: small bone flecks off the claws */
      R = rng(40 + f); for (i = 0; i < 26; i++) { var pp = crestPts[(R() * n) | 0]; x.fillStyle = css(BONE); x.fillRect(Math.round(pp[0] - 6 - R() * 18), Math.round(pp[1] - R() * 14), 2, 2); }
      B.wave.push(map(c, nearest)); }
    /* the wave's EYE (the kraken witnesses from inside the sea), half size, cut into the block */
    B.eye = []; for (i = 0; i < 6; i++) { c = cv(112, 72); x = g2(c); x.imageSmoothingEnabled = true; x.drawImage(IM.eye, i * 224, 0, 224, 144, 0, 0, 112, 72);
      B.eye.push(map(c, function (r, g, b, a) { if (a < 100) return null; var L = lum(r, g, b); if (L > 175) return BONE; if (L < 48) return INK; if (r > 150 && r - g > 60) return RED; return INK; })); }
    /* ship, deck, crates, chest: the same world, re-cut as a print */
    B.ship = map(crop(S.img('deck-ship'), SX, SY, VW, VH), function (r, g, b, a, X, Y) { if (a < 128) return null; var L = lum(r, g, b); if (L < 30) return INK; if (r - Math.max(g, b) > 70) return RED; if (L > 110) return BONE; return (Y % 4 === 0 || X % 23 === 0) ? INK : BONE; });
    var dk = cv(VW, VH); g2(dk).drawImage(S.img('deck-deck'), SX, SY, VW, VH, 0, 0, VW, VH); g2(dk).drawImage(S.img('deck-us'), SX, SY, VW, VH, 0, 0, VW, VH);
    B.deck = map(dk, poster(78, 88, false));
    B.chest = map(copy(B.c6), poster(58, 150, true));
    /* lightning: a bone bolt with a black cut edge */
    c = cv(VW, VH); x = g2(c); var bolt = [[304, -4], [296, 18], [309, 28], [292, 50], [305, 60], [296, 82], [302, 100]];
    stroke(x, bolt, INK, 6); stroke(x, [[309, 28], [322, 40], [318, 52]], INK, 4); stroke(x, bolt, BONE, 2.6); stroke(x, [[309, 28], [322, 40], [318, 52]], BONE, 1.4);
    x.fillStyle = css(BONE); x.fillRect(290, 98, 24, 3); B.bolt = map(c, nearest);
    /* rain: straight carved lines */
    B.rain = cv(VW, VH); R = rng(77); x = g2(B.rain); for (i = 0; i < 90; i++) { var rx = (R() * VW) | 0, ry = (R() * VH) | 0, L2 = 8 + (R() * 10) | 0; for (var s2 = 0; s2 < L2; s2++) plot(x, INK, (rx - (s2 >> 1) + VW) % VW, (ry + s2) % VH); }
    /* the actor-print triptych: crew faces cut into the block (wind drawings 0..2) */
    B.panels = [['cap', 4], ['bra', 4], ['tid', 4]].map(function (pp) { var fr = []; for (var q2 = 0; q2 < 3; q2++) { var pc = cv(104, 120), px = g2(pc);
        px.fillStyle = css(INK); px.fillRect(0, 0, 104, 120); px.fillStyle = css(BONE); px.fillRect(2, 2, 100, 116); px.fillStyle = css(RED); px.fillRect(4, 4, 96, 112);
        var bc = cv(96, 112); g2(bc).drawImage(IM[pp[0]], q2 * 96, pp[1] * 112, 96, 112, 0, 0, 96, 112); map(bc, poster(60, 150, true));
        /* the bust's own dark backdrop -> red block with carved speed lines */
        map(bc, function (r, g, b, a, X, Y) { return undefined; });
        px.drawImage(bc, 4, 4); fr.push(pc); } return fr; });
    /* THE SEAL: MYTHICAL as a red printer's seal (hanko), worn edges */
    var word = textArt('MYTHICAL', 34, BONE, null); var sw = word.width + 22, shh = word.height + 18;
    c = cv(sw, shh); x = g2(c); x.fillStyle = css(MYTH); x.fillRect(0, 0, sw, shh); x.fillStyle = css(BONE); x.fillRect(3, 3, sw - 6, 1); x.fillRect(3, shh - 4, sw - 6, 1); x.fillRect(3, 3, 1, shh - 6); x.fillRect(sw - 4, 3, 1, shh - 6);
    x.drawImage(word, 11, 9); R = rng(3); map(c, function (r, g, b, a, X, Y) { var edge = Math.min(X, Y, sw - 1 - X, shh - 1 - Y); if (edge === 0 && R() < .35) return null; if (edge === 1 && R() < .08) return null; if (R() < .012) return BONE; return undefined; });
    B.seal = dilate(c, INK, 1);
    /* the luck counter (the Snipe-style one he loved): normal and cut-into-the-block versions */
    B.cntN = [textArt('LUCK', 11, GREEN, INK), textArt('x311,040', 24, GREEN, INK)];
    B.cntW = [textArt('LUCK', 11, BONE, INK), textArt('x311,040', 24, BONE, INK)];
    B.cntW[1] = dilate(B.cntW[1], RED, 1);
    /* flames: woodblock curls (print) and green pixel fire (after) */
    function flames(col1, col2, ol, seed) { var out = []; for (var f2 = 0; f2 < 3; f2++) { var fc = cv(110, 26), fx = g2(fc), FR = rng(seed + f2);
        for (var i2 = 0; i2 < 9; i2++) { var bx = 6 + i2 * 12 + (FR() * 4 | 0), h = 10 + FR() * 12, sway = [-3, 0, 3][(i2 + f2) % 3];
          var tongue = qpts([bx - 4, 26], [bx - 6 + sway, 26 - h * .6], [bx + sway * 1.6, 26 - h], 6).concat(qpts([bx + sway * 1.6, 26 - h], [bx + 5, 26 - h * .4], [bx + 4, 26], 5));
          fx.fillStyle = css(col1); fx.beginPath(); fx.moveTo(tongue[0][0], tongue[0][1]); tongue.forEach(function (p) { fx.lineTo(p[0], p[1]); }); fx.fill();
          fx.fillStyle = css(col2); fx.fillRect(bx - 1, 26 - h * .45 | 0, 2, h * .45 | 0); }
        map(fc, function (r, g, b, a) { if (a < 128) return null; return Math.abs(r - col1[0]) + Math.abs(g - col1[1]) < Math.abs(r - col2[0]) + Math.abs(g - col2[1]) ? col1 : col2; });
        out.push(dilate(fc, ol, 1)); } return out; }
    B.fireW = flames(RED, BONE, INK, 50); B.fireN = flames(GREEN, [220, 255, 160], GREEN_D, 60);
    /* the static print (no wave) for the carve-in and the red pass */
    var st = cv(VW, VH); x = g2(st); x.drawImage(B.sky, 0, 0); x.drawImage(B.sea[0], 0, 95); x.drawImage(B.ship, 0, 0); x.drawImage(B.deck, 0, 0); x.drawImage(B.chest, CX - (B.chest.width >> 1), CY - B.chest.height);
    B.static = st;
    B.heavy = copy(st); (function () { var x2 = g2(B.heavy), d = x2.getImageData(0, 0, VW, VH), a = d.data, src = new Uint8Array(VW * VH), i2;
      for (i2 = 0; i2 < VW * VH; i2++) src[i2] = a[i2 * 4] === INK[0] && a[i2 * 4 + 1] === INK[1] ? 1 : 0;
      for (i2 = 0; i2 < VW * VH; i2++) { var X2 = i2 % VW; if (!src[i2] && ((X2 > 0 && src[i2 - 1]) || (X2 < VW - 1 && src[i2 + 1]) || src[i2 - VW] || src[i2 + VW])) { a[i2 * 4] = INK[0]; a[i2 * 4 + 1] = INK[1]; a[i2 * 4 + 2] = INK[2]; } }
      x2.putImageData(d, 0, 0); })();
    B.redPass = map(copy(st), function (r, g, b) { return (r === INK[0] && g === INK[1]) ? BONE : undefined; });
    B.twoTone = cv(VW, VH); x = g2(B.twoTone); x.drawImage(B.grey, 0, 0); x.drawImage(B.c5, CX - (B.c5.width >> 1), CY - B.c5.height); map(B.twoTone, function (r, g, b) { return lum(r, g, b) < 92 ? INK : RED; });
    /* the carve: the key block's black lines cut into the world, stroke by stroke, in 6 stages */
    B.carve = []; var sd = g2(st).getImageData(0, 0, VW, VH).data, thr = new Float32Array(VW * VH); R = rng(11);
    for (var y = 0; y < VH; y++) { var run = 0, v = 0; for (var X = 0; X < VW; X++) { if (run <= 0) { run = 2 + (R() * 9 | 0); v = R(); } var dd = Math.hypot((X - CX) / 1.6, y - (CY - 40)) / 230; thr[y * VW + X] = Math.min(.999, dd * .8 + v * .22); run--; } }
    var isInk = function (j) { return sd[j * 4] === INK[0] && sd[j * 4 + 1] === INK[1]; }, edge = new Uint8Array(VW * VH);
    for (i = VW; i < VW * VH - VW; i++) if (isInk(i) && (!isInk(i - 1) || !isInk(i + 1) || !isInk(i - VW) || !isInk(i + VW))) edge[i] = 1; /* only the cut LINES, not the filled blacks */
    for (k = 0; k < 10; k++) { c = cv(VW, VH); x = g2(c); var d = x.getImageData(0, 0, VW, VH), a = d.data;
      for (i = 0; i < VW * VH; i++) if (edge[i] && thr[i] < (k + 1) / 10) { a[i * 4] = INK[0]; a[i * 4 + 1] = INK[1]; a[i * 4 + 2] = INK[2]; a[i * 4 + 3] = 255; }
      x.putImageData(d, 0, 0); B.carve.push(c); }
    /* splats for the seal stamp */
    R = rng(21); B.splat = []; for (i = 0; i < 34; i++) { var ang = R() * 6.283, dist = 6 + R() * 26; var ex = R(), ey = R(); if (R() < .5) ex = ex < .5 ? 0 : 1; else ey = ey < .5 ? 0 : 1; B.splat.push([(ex - .5) * dist * 1.4, (ey - .5) * dist, R() < .6 ? INK : MYTH, 1 + (R() * 3 | 0), ex, ey]); }
    R = rng(8); B.embers = []; for (i = 0; i < 40; i++) B.embers.push([R() * VW, R() * 3000, .02 + R() * .03, R() < .5 ? MYTH : [255, 140, 120]]);
    B.moonN = cv(90, 90); (function () { var x = g2(B.moonN), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (var y = 0; y < 90; y++) for (var X = 0; X < 90; X++) { var d = Math.hypot(X - 45, y - 45);
        if (d < 24) plot(x, d < 22 ? ((X - 38) * (X - 38) + (y - 40) * (y - 40) < 60 ? [255, 120, 140] : MYTH) : [150, 10, 50], X, y);
        else { var v = Math.max(0, 1 - (d - 24) / 20) * .7; if (v * 16 > BY[(y % 4) * 4 + (X % 4)] + .5) plot(x, [200, 20, 70], X, y); } } })();
    R = rng(12); B.motes = []; for (i = 0; i < 24; i++) B.motes.push([CX - 60 + R() * 120, R() * 2000, .03 + R() * .03]);
  }

  /* ---------- drawing ---------- */
  function counterNormal(x, t, fire) { var lx = 10, ly = 8; if (fire) x.drawImage(B.fireN[Math.floor(t / 100) % 3], lx - 6, ly + 4);
    x.drawImage(B.cntN[0], lx + 2, ly); x.drawImage(B.cntN[1], lx, ly + 10); }
  function counterPrint(x, t) { var lx = 10, ly = 8; x.drawImage(B.fireW[Math.floor(t / 133) % 3], lx - 6, ly + 4); x.drawImage(B.cntW[0], lx + 2, ly); x.drawImage(B.cntW[1], lx - 1, ly + 9); }
  function chestAt(x, im, dx, dy) { x.drawImage(im, CX - (im.width >> 1) + (dx | 0), CY - im.height + (dy | 0)); }

  function drawNormalBefore(x, t) {
    var drain = E.inOut(seg(t, 1600, 2350)); /* the strain starts at 1300 looking like ANY charge; the drain (the true tell) only from 1600 */
    x.drawImage(B.gold, 0, 0); if (drain > 0) { x.globalAlpha = drain; x.drawImage(B.grey, 0, 0); x.globalAlpha = 1; }
    /* gold glow behind the chest, fading as the gold drains */
    var gl = 1 - drain; if (gl > 0) { x.globalAlpha = gl * (.75 + .25 * Math.sin(t / 160)); x.drawImage(B.c5glow, CX - 100, CY - 140); x.globalAlpha = 1; }
    for (var i = 0; i < B.motes.length; i++) { var m = B.motes[i], life = ((t + m[1]) % 2000) / 2000; if (gl <= .05) break; x.fillStyle = css(GOLD, gl); x.fillRect(Math.round(m[0]), Math.round(CY - 20 - life * 140), 1 + (i % 2), 1 + (i % 2)); }
    /* the strain: the chest trembles harder, then FREEZES (silence) before the press */
    var dx = 0, dy = 0, hop = 0;
    if (t < 1200) hop = -Math.round(Math.max(0, Math.sin(t / 1200 * Math.PI * 2)) * 2);
    if (t >= 1300 && t < 2400) { var amp = 1 + Math.floor(seg(t, 1300, 2300) * 2.99); var fr = Math.floor(t / 33); dx = (fr % 2 ? amp : -amp); dy = (fr % 4 < 2) ? 0 : -1; }
    chestAt(x, B.c5, dx, dy + hop);
    /* the carving: black cut lines bite into the world, stage by stage */
    var cs = Math.floor(seg(t, 1800, 2450) * 10); if (t >= 1800) x.drawImage(B.carve[Math.min(9, cs)], 0, 0);
    counterNormal(x, t, false);
  }

  function drawPrint(x, t) {
    var strike = t >= 3700 && t < 3767; /* one sky flip only (brightness-flip budget) */
    x.drawImage(strike ? B.skyDark : B.sky, 0, 0);
    var md = Math.floor((t - 2900) / 120); x.drawImage(B.mist, -(md % VW), 0); x.drawImage(B.mist, -(md % VW) + VW * 2, 0);
    var fr = Math.floor(t / 133) % 3;
    x.drawImage(B.sea[fr], 0, 95);
    x.drawImage(B.ship, 0, 0);
    var wy = 999; if (t >= 3050) { wy = Math.round((1 - E.out(seg(t, 3050, 3950))) * 160); x.drawImage(B.wave[fr], 0, wy); }
    /* the eye opens in the face of the wave */
    if (t >= 4000 && wy < 999) { var ef = t < 4180 ? 0 : t < 4300 ? 2 : t < 4420 ? 3 : t < 4520 ? 4 : t < 5900 ? 3 : t < 6500 ? 5 : 3; if (t > 7050) ef = 5; x.drawImage(B.eye[ef], 306, 30 + wy); }
    if ((t >= 3700 && t < 3767) || (t >= 3834 && t < 3900)) x.drawImage(B.bolt, 0, 0);
    x.drawImage(B.deck, 0, 0);
    var cdy = 0; if (t >= 2900 && t < 3000) cdy = 0; chestAt(x, B.chest, 0, cdy);
    if (t >= 2950) { var ry = Math.floor((t - 2950) / 33) * 6 % VH, rx = -Math.floor((t - 2950) / 33) * 3 % VW; for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) x.drawImage(B.rain, rx + a * VW, ry - b * VH); }
    /* the actor-print triptych */
    if (t >= 5300 && t < 6750) { for (var i = 0; i < 3; i++) { var st = 5300 + i * 150, en = 6350 + i * 110, fromTop = i === 1, ty = 58;
        var kin = E.back(seg(t, st, st + 240)), kout = E.in(seg(t, en, en + 200)); if (t < st) continue;
        var y = Math.round(fromTop ? (-130 + (ty + 130) * kin) - kout * 260 : (VH + (ty - VH) * kin) + kout * 260 * -1 * -1);
        if (!fromTop) y = Math.round(VH + (ty - VH) * kin + kout * 200);
        x.drawImage(B.panels[i][Math.floor(t / 125 + i) % 3], 34 + i * 128, y); } }
    counterPrint(x, t);
  }

  function drawAfter(x, t) {
    x.drawImage(B.blood, 0, 0); x.drawImage(B.moonN, 108 - 45, 62 - 45);
    var au = B.c6aura[Math.floor(t / 90) % 2]; x.drawImage(au, CX - (au.width >> 1), CY - au.height + 2);
    for (var i = 0; i < B.embers.length; i++) { var e = B.embers[i], life = ((t + e[1]) % 3000) / 3000; x.fillStyle = css(e[3]); x.fillRect(Math.round(e[0] + Math.sin(life * 9 + i) * 4), Math.round(VH - life * VH * 1.1), 1 + (i % 2), 1 + (i % 2)); }
    var d = t - 8300, hop = 0; if (d >= 0 && d < 420) hop = -Math.round(Math.sin(d / 420 * Math.PI) * 10); else if (d >= 420 && d < 520) hop = 1; else if (d > 900) hop = -Math.round(Math.max(0, Math.sin((d - 900) / 900 * Math.PI)) * 2);
    chestAt(x, B.c6, 0, hop);
    var cd = t - 8380, cy = 0; if (cd >= 0 && cd < 360) cy = -Math.round(Math.sin(cd / 360 * Math.PI) * 6);
    x.save(); x.translate(0, cy); counterNormal(x, t, t >= 8380); x.restore();
  }

  /* the peel: the print is pulled off the world from the bottom-right corner (fold line x+y=c) */
  function peel(x, c) {
    var px = g2(P); px.globalCompositeOperation = 'destination-out'; px.fillStyle = '#000';
    for (var y = 0; y < VH; y++) { var x0 = Math.max(0, Math.ceil(c - y)); if (x0 < VW) px.fillRect(x0, y, VW - x0, 1); }
    px.globalCompositeOperation = 'source-over';
    x.drawImage(P, 0, 0);
    /* the flap (the back of the paper), with its cast shadow */
    var rows = [];
    for (y = 0; y < VH; y++) { if (y <= c - VW || y > c) continue; var a0 = Math.max(0, Math.floor(c - VH + 1)), a1 = Math.min(VW - 1, Math.floor(c - y - 1)); if (a1 >= a0) rows.push([y, a0, a1]); }
    x.fillStyle = css(INK, .45); rows.forEach(function (r) { x.fillRect(r[1] + 4, r[0] + 4, r[2] - r[1] + 1, 1); });
    rows.forEach(function (r) { x.fillStyle = css(BONE); x.fillRect(r[1], r[0], r[2] - r[1] + 1, 1); x.fillStyle = css(INK); x.fillRect(r[1], r[0], 1, 1); x.fillRect(r[2], r[0], 1, 1);
      for (var X = Math.max(r[1], r[2] - 7); X <= r[2]; X++) if ((X + r[0]) % 3 === 0) x.fillRect(X, r[0], 1, 1); /* shading hatch by the fold */
      for (X = r[1]; X < Math.min(r[2], r[1] + 3); X++) if ((X - r[0]) % 5 === 0) { x.fillStyle = css(RED); x.fillRect(X, r[0], 1, 1); x.fillStyle = css(INK); } });
    if (rows.length) { x.fillStyle = css(INK); x.fillRect(rows[0][1], rows[0][0], rows[0][2] - rows[0][1] + 1, 1); var l = rows[rows.length - 1]; x.fillRect(l[1], l[0], l[2] - l[1] + 1, 1); }
  }

  function sealAt(x, t) {
    if (t < 4560) return; var sw = B.seal.width, sx = CX - (sw >> 1), syT = 10;
    var y = t < 4700 ? Math.round(-60 + (syT + 60) * E.in(seg(t, 4560, 4700))) : syT; if (t >= 4700 && t < 4767) y = syT + 1;
    x.drawImage(B.seal, sx, y);
    if (t >= 4700) { var k = E.out(seg(t, 4700, 4820)), sh2 = B.seal.height; B.splat.forEach(function (s) { var px2 = Math.round(sx + s[4] * sw + s[0] * k * .5), py = Math.round(y + s[5] * sh2 + s[1] * k * .5); x.fillStyle = css(s[2]); x.fillRect(px2, py, s[3], s[3]); }); }
  }

  function shake(t) { /* hits: the stamp of the key block (2933), the bolt (3700), the seal (4700) */
    var hits = [[2933, 330, 4], [3700, 260, 2], [4700, 220, 3], [8720, 160, 2]], dx = 0, dy = 0;
    hits.forEach(function (h) { var d = t - h[0]; if (d >= 0 && d < h[1]) { var A = Math.round(h[2] * (1 - d / h[1])), f = Math.floor(d / 33); dx += (f % 2 ? A : -A); dy += (f % 3 === 0 ? A : f % 3 === 1 ? -A : 0); } });
    return [dx, dy]; }

  window.PIECE = {
    dur: 10900,
    draw: function (c, t, S) {
      if (!B) bake(S);
      var x = g2(V); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, VW, VH);
      if (t < 2600) drawNormalBefore(x, t);
      else if (t < 2667) x.drawImage(B.twoTone, 0, 0); /* impact frame: 2 frames, black on red */
      else if (t < 2933) { /* the red pass, rolled on by a brayer */
        var k = E.inOut(seg(t, 2667, 2933)), e = Math.round(VW * k);
        drawNormalBefore(x, 2599); if (e > 0) x.drawImage(B.redPass, 0, 0, e, VH, 0, 0, e, VH);
        x.fillStyle = css(INK); x.fillRect(e - 3, 0, 7, VH); x.fillStyle = css(RED); x.fillRect(e - 1, 0, 2, VH); x.fillStyle = css(BONE); x.fillRect(e + 2, 0, 1, VH);
      } else {
        var px = g2(P); px.globalCompositeOperation = 'source-over'; px.clearRect(0, 0, VW, VH); drawPrint(px, Math.min(t, 7050) === t ? t : t);
        if (t < 3000) x.drawImage(B.heavy, 0, 0); else if (t < 7000) x.drawImage(P, 0, 0);
        else { drawAfter(x, t); var pk = seg(t, 7400, 8300), cc = t < 7400 ? VW + VH - Math.round(34 * E.out(seg(t, 7000, 7250))) : Math.round(VW + VH - 34 - (VW + VH + 30) * (pk * pk * (3 - 2 * pk) * .5 + pk * pk * .5)); peel(x, cc); }
      }
      sealAt(x, t);
      if (t > 10500) { x.fillStyle = css([0, 0, 0], seg(t, 10500, 10850)); x.fillRect(0, 0, VW, VH); }
      var sh = shake(t);
      c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720);
      c.imageSmoothingEnabled = false; c.drawImage(V, 0, 0, VW, VH, sh[0] * K, sh[1] * K, VW * K, VH * K);
    }
  };
})();
