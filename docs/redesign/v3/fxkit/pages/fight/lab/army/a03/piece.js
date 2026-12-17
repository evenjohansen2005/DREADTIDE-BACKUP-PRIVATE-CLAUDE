/* a03 THE BREAK: THE DEEP (army round 1). MYTHICAL's peak -> the sea wall rises and crashes over the ship -> we sink with the chest
   until it is black -> the chest's gem wakes TEAL far below -> the sea starts turning around it -> we dive down the maelstrom -> the
   CALAMITY chest bursts out of the eye -> the word is built from water. Pure function of t (seekable). Art px = 2 screen px. */
(function () {
  'use strict';
  var W = 1280, H = 720;
  var NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9', BLACK = '#04050a';
  /* ---- the clock (ms) ---- */
  var T = {
    strain: 900,   // the seal strains (identical whether or not it climbs)
    resolve: 1700,  // the result: the pulse stops dead, the rain hangs (the world holds its breath)
    surge: 2000,    // only the sea moves: the wall surges up, and its crest is teal and foam (first CALAMITY colour = the promise)
    hang: 2650,     // the crest hangs over the ship
    crash: 3050,    // the lip falls
    under: 3560,    // fully underwater
    darkEnd: 5600,  // the last red of the gem dies
    pixel: 6850,    // 1.25 s of black, then one teal pixel where the gem was
    spiral: 7450,   // the sea starts turning around it
    cut1: 8400, cut2: 8900, cut3: 9350, cut4: 9750, // the dive: maelstrom -> fall1 -> fall2 -> fall3 (the eye)
    burst: 10200,   // the CALAMITY chest bursts out of the eye
    word: 10750, meet: 11250, // the two waves meet: CALAMITY stands
    luck: 11900,
    dur: 14400
  };
  var A = {}, need = 0, B = {};
  var ART = '../../revealkit-art/world/';
  function L(n, src) { need++; var im = new Image(); im.onload = im.onerror = function () { if (--need === 0) boot(); }; im.src = src; A[n] = im; }
  L('mbase', ART + 'maelstrom_base.png');
  for (var r = 0; r < 4; r++) L('ring' + r, ART + 'maelstrom_ring' + r + '.png');
  for (var f = 1; f <= 3; f++) L('fall' + f, ART + 'maelstrom_fall' + f + '.png');

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  function e2(v) { return Math.round(v / 2) * 2; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function eOut(k) { return 1 - Math.pow(1 - k, 3); }
  function eIn(k) { return k * k * k; }
  function eBack(k) { var s = 2.2; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  function tinted(im, col, a, w, h) { var c = cv(w || im.width, h || im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
  /* hard-pixel text: rendered at art scale, alpha thresholded once (init only), drawn at 2x */
  function pixText(s, px, fill, outline, ow) {
    var m = cv(4, 4).getContext('2d'); m.font = px + "px 'Jersey 25'"; var tw = Math.ceil(m.measureText(s).width) + ow * 2 + 6, th = px + ow * 2 + 6;
    var c = cv(tw, th), x = c.getContext('2d'); x.font = px + "px 'Jersey 25'"; x.textBaseline = 'middle'; x.textAlign = 'center'; x.lineJoin = 'round';
    if (outline) { x.lineWidth = ow * 2; x.strokeStyle = outline; x.strokeText(s, tw / 2, th / 2); }
    x.fillStyle = fill; x.fillText(s, tw / 2, th / 2);
    var d = x.getImageData(0, 0, tw, th); for (var i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0); return c;
  }

  function boot() { window.STAGE.ready(function () { bake(window.STAGE); window.PIECE = PIECE; }); }

  /* ---------- baking (once) ---------- */
  function bake(S) {
    var sky = S.img('deck-sky'), ship = S.img('deck-ship'), deck = S.img('deck-deck'), us = S.img('deck-us');
    B.sky = tinted(sky, '#3a0618', 0.62);
    var fg = cv(640, 360), fx = fg.getContext('2d'); fx.drawImage(ship, 0, 0); fx.drawImage(us, 0, 0); fx.drawImage(deck, 0, 0);
    B.fg = tinted(fg, '#2a0412', 0.55);
    B.fgSil = tinted(fg, '#000000', 1); B.fgNavy = tinted(fg, '#060a1c', 1);
    var c6 = S.chest('r2d', 6), c7 = S.chest('r2d', 7);
    B.c6 = c6; B.c7 = c7;
    B.c6dark = [0.25, 0.5, 0.72, 0.88, 1].map(function (a) { return tinted(c6, '#04050a', a); });
    B.c6sil = tinted(c6, '#000', 1); B.c7sil = tinted(c7, TEAL, 1);
    B.c6under = tinted(c6, '#0d3550', 0.32);
    /* the red moon, art px */
    var mo = cv(48, 48), mx = mo.getContext('2d');
    for (var y = 0; y < 48; y++) for (var x = 0; x < 48; x++) { var dx = x - 23.5, dy = y - 23.5, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 21) { mx.fillStyle = d > 19 ? '#ff6a8a' : (dx + dy > 10 ? '#a3122f' : '#d81c45'); if ((x * 7 + y * 13) % 23 === 0 && d < 16) mx.fillStyle = '#9c0f2c'; mx.fillRect(x, y, 1, 1); }
      else if (d < 24 && (x + y) % 2 === 0) { mx.fillStyle = 'rgba(255,46,99,0.35)'; mx.fillRect(x, y, 1, 1); } }
    B.moon = mo;
    /* the red aura behind the MYTHICAL chest: stepped rings */
    var au = cv(160, 120), ax = au.getContext('2d');
    for (var y2 = 0; y2 < 120; y2++) for (var x2 = 0; x2 < 160; x2++) { var ex = (x2 - 80) / 80, ey = (y2 - 64) / 56, q = Math.sqrt(ex * ex + ey * ey);
      var band = q < 0.45 ? 0.5 : q < 0.7 ? 0.32 : q < 0.9 ? 0.16 : 0; if (band && !(q > 0.82 && (x2 + y2) % 2)) { ax.fillStyle = 'rgba(255,46,99,' + band + ')'; ax.fillRect(x2, y2, 1, 1); } }
    B.aura = au;
    /* bubbles (art px): ring sprites */
    B.bub = [2, 3, 5].map(function (rr) { var n = rr * 2 + 2, c = cv(n, n), x = c.getContext('2d');
      for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) { var d = Math.sqrt(Math.pow(xx - n / 2 + 0.5, 2) + Math.pow(yy - n / 2 + 0.5, 2)); if (d <= rr + 0.5 && d > rr - 0.6) { x.fillStyle = (xx < n / 2 && yy < n / 2) ? FOAM : '#7fe8e0'; x.fillRect(xx, yy, 1, 1); } }
      if (rr > 2) { x.fillStyle = FOAM; x.fillRect(Math.floor(n / 2) - 2, Math.floor(n / 2) - 2, 1, 1); } return c; });
    /* the word and the counters */
    B.word = pixText('CALAMITY', 64, TEAL, NAVY, 4);
    B.wordFoam = pixText('CALAMITY', 64, FOAM, NAVY, 4);
    B.wordBuf = cv(B.word.width, B.word.height); B.wordBuf2 = cv(B.word.width, B.word.height);
    (function () { var m = cv(4, 4).getContext('2d'); m.font = "64px 'Jersey 25'"; var full = m.measureText('CALAMITY').width, x0 = (B.word.width - full) / 2, acc = 0; B.letters = [];
      'CALAMITY'.split('').forEach(function (ch) { var w = m.measureText(ch).width; B.letters.push([Math.floor(x0 + acc) - 4, Math.ceil(w) + 8]); acc += w; }); })();
    B.luckG = pixText('x311,040', 36, '#7dff6a', '#0d2a12', 3);
    B.luckLbl = pixText('LUCK', 14, '#b8ff9c', '#0d2a12', 2);
    B.luckT = pixText('x311,040', 30, TEAL, NAVY, 3);
    B.luckTF = pixText('x311,040', 30, FOAM, NAVY, 3);
    B.luckTL = pixText('LUCK', 14, FOAM, NAVY, 2);
    /* deterministic particles */
    var R = rng(31);
    B.rain = []; for (var i = 0; i < 140; i++) B.rain.push({ x: R() * 1400, y: R() * 760, v: 1.1 + R() * 0.6, l: 6 + (R() * 4 | 0) });
    B.bubbles = []; for (i = 0; i < 90; i++) B.bubbles.push({ x: R() * 1280, y: R() * 900, v: 0.06 + R() * 0.12, s: R() < 0.6 ? 0 : R() < 0.7 ? 1 : 2, w: R() * 6.28, burst: i < 40 });
    B.spark = []; for (i = 0; i < 520; i++) B.spark.push({ arm: i % 3, u: Math.sqrt(R()), j: (R() - 0.5) * 0.5, big: R() < 0.12, k: R() });
    B.spray = []; for (i = 0; i < 70; i++) B.spray.push({ a: R() * 6.28, v: 0.18 + R() * 0.35, s: R() < 0.3 ? 4 : 2, k: R() });
    B.drops = []; for (i = 0; i < 60; i++) B.drops.push({ x: R(), vy: 0.02 + R() * 0.05, y0: (R() - 0.5) * 40, s: R() < 0.3 ? 4 : 2 });
    B.crestSpray = []; for (i = 0; i < 160; i++) B.crestSpray.push({ x: R() * 1400, k: R(), v: 0.6 + R() * 0.6, s: R() < 0.25 ? 4 : 2 });
    B.lines = []; for (i = 0; i < 46; i++) B.lines.push({ a: R() * 6.28, k: R(), len: 30 + R() * 90, c: R() < 0.35 ? FOAM : TEAL });
  }

  /* ---------- drawing helpers ---------- */
  function sprite(c, im, x, yb, s) { var w = im.width * s, h = im.height * s; c.drawImage(im, e2(x - w / 2), e2(yb - h), w, h); }
  function sq(c, x, y, s, col) { c.fillStyle = col; c.fillRect(e2(x), e2(y), s, s); }
  /* a ring of 2x2 hard pixels (no anti-aliasing) */
  function pixRing(c, cx, cy, r, th, col, ry) {
    c.fillStyle = col; ry = ry || 1; var n = Math.max(24, Math.floor(r * 6.3 / 2));
    for (var k = 0; k < th; k += 2) for (var i = 0; i < n; i++) { var a = i / n * 6.2832; c.fillRect(e2(cx + Math.cos(a) * (r + k)), e2(cy + Math.sin(a) * (r + k) * ry), 2, 2); }
  }
  /* the crest line of the sea wall, x in screen px */
  function crestY(x, base, t, rough) {
    return base + Math.sin(x * 0.011 + t * 0.0021) * 10 * rough + Math.sin(x * 0.037 - t * 0.0047) * 5 * rough + ((Math.floor(x / 4) * 7919) % 13 - 6) * 0.6 * rough;
  }
  /* the wall behind the ship. h = height above the horizon (screen px). cal = its CALAMITY colours (after the result) */
  function seaWall(c, t, h, cal, claw) {
    var base = 312 - h;
    for (var x = 0; x < W; x += 4) {
      var y = e2(crestY(x, base, t, 1 + h / 160));
      if (!cal) {
        c.fillStyle = '#16060f'; c.fillRect(x, y, 4, 430 - y);
        c.fillStyle = '#4a0c22'; c.fillRect(x, y, 4, 6);
        c.fillStyle = '#FF2E63'; c.fillRect(x, y, 4, 2);
      } else {
        /* horizontal depth bands down the face of the wall */
        c.fillStyle = '#0f2c4c'; c.fillRect(x, y, 4, 430 - y);
        c.fillStyle = '#123a5c'; c.fillRect(x, y, 4, 150); c.fillStyle = '#14506a'; c.fillRect(x, y, 4, 80);
        c.fillStyle = '#137078'; c.fillRect(x, y, 4, 40);
        c.fillStyle = '#0d5a66'; c.fillRect(x, y, 4, 18);
        c.fillStyle = TEAL; c.fillRect(x, y, 4, 8);
        c.fillStyle = FOAM; c.fillRect(x, y - 2, 4, 4);
        /* foam streaks racing UP the face */
        var v = (Math.floor(x / 4) * 37) % 11;
        if (v < 3) { var len = 430 - y; if (len > 40) { var sy = y + len - ((t * (0.5 + v * 0.15) + x * 7) % len); c.fillStyle = v ? '#1f8a8f' : '#7fe8e0'; c.fillRect(x, e2(sy), 2, 10 + v * 6); } }
      }
    }
    /* the claws: foam hooks curling over at the crest (only once the sea has risen) */
    if (cal && claw > 0) {
      for (var i = 0; i < 9; i++) {
        var xc = 60 + i * 150 + ((i * 53) % 40), yc = crestY(xc, base, t, 1 + h / 160), rad = (22 + (i % 3) * 8) * claw;
        for (var a = 0; a <= 3.4 * claw; a += 0.12) {
          var px = xc - Math.sin(a) * rad, py = yc - rad + Math.cos(a) * rad; // up, over and down to the left
          c.fillStyle = a > 2.8 ? TEAL : FOAM; c.fillRect(e2(px), e2(py), 4, 4);
          c.fillStyle = '#0d5a66'; c.fillRect(e2(px + 4), e2(py + 2), 2, 2);
        }
      }
    }
  }
  function rain(c, t) {
    c.fillStyle = 'rgba(255,90,130,0.38)';
    for (var i = 0; i < B.rain.length; i++) { var p = B.rain[i], y = (p.y + t * p.v) % 780 - 20, x = (p.x - (t * p.v) * 0.33) % 1400; if (x < 0) x += 1400; x -= 60;
      for (var k = 0; k < p.l; k += 2) c.fillRect(e2(x - k * 0.33 * 2), e2(y - k * 2), 2, 2); }
  }
  function vignette(c, a, col) {
    if (a <= 0) return; c.fillStyle = col; c.globalAlpha = a;
    for (var i = 0; i < 6; i++) { var m = 8 + i * 18; c.fillRect(0, 0, W, m); c.fillRect(0, H - m, W, m); c.fillRect(0, 0, m, H); c.fillRect(W - m, 0, m, H); }
    c.globalAlpha = 1;
  }

  /* ---------- PHASE 1: MYTHICAL's peak, the result, the surge ---------- */
  function deckPhase(c, t, S) {
    var frozen = t >= T.resolve, tw = frozen ? T.resolve : t; // the world freezes; only the sea moves
    var shake = 0;
    if (t > T.surge && t < T.crash) shake = Math.round(Math.sin(t * 0.09) * 2 * seg(t, T.surge, T.hang)) * 2;
    c.save(); c.translate(0, shake);
    c.drawImage(B.sky, 0, 0, W, H);
    sprite(c, B.moon, 1010, 200, 2);
    /* the sea wall: at MYTHICAL a red swell; after the result it SURGES in CALAMITY colours */
    var h = 46 + Math.sin(tw * 0.004) * 6, cal = t >= T.surge;
    if (cal) h = 46 + 168 * eOut(seg(t, T.surge, T.hang)) + 22 * seg(t, T.hang, T.crash);
    seaWall(c, cal ? t : tw, h, cal, eOut(seg(t, T.surge + 250, T.hang + 150)));
    /* spray torn off the crest by the wind, streaming left (only the sea moves) */
    if (cal) { var sa = seg(t, T.surge + 200, T.hang);
      for (var i2 = 0; i2 < B.crestSpray.length * sa; i2++) { var q = B.crestSpray[i2], life = ((t * 0.0016 * q.v + q.k) % 1), x0 = q.x - life * 260 * q.v, y0 = crestY(q.x, 312 - h, t, 1 + h / 160) - 6 - life * 50 + life * life * 40;
        if (x0 > -10 && x0 < W && life < 0.85) sq(c, x0, y0, life < 0.4 ? q.s : 2, life < 0.5 ? FOAM : TEAL); } }
    c.drawImage(B.fg, 0, 0, W, H);
    /* the wave's shadow falls over the deck */
    if (cal) { c.globalAlpha = 0.5 * seg(t, T.surge, T.crash); c.drawImage(B.fgNavy, 0, 0, W, H); c.globalAlpha = 1; }
    /* the chest: rung 6 (MYTHICAL) on the deck, its red aura pulsing (the pulse: 5 per second, stops dead at the result) */
    var pulse = frozen ? 0.6 : 0.5 + 0.5 * Math.sin(t / 200 * 6.2832);
    var sx = 0, lift = 0;
    if (t > T.strain && t < T.resolve) { var k = seg(t, T.strain, T.resolve); sx = (Math.floor(t / (60 - 30 * k)) % 2 ? 1 : -1) * (2 + Math.round(k * 2) * 2); }
    if (t > T.surge) lift = e2(18 * eOut(seg(t, T.surge, T.crash))); // the sea pulls at it
    c.globalAlpha = 0.55 + 0.45 * pulse; sprite(c, B.aura, 640 + sx, 640 - lift, 2); c.globalAlpha = 1;
    sprite(c, B.c6, 640 + sx, 604 - lift, 3);
    /* the gem flickers through the strain */
    if (t > T.strain && t < T.resolve && Math.floor(t / 70) % 3 === 0) { c.fillStyle = '#ffd0dc'; c.fillRect(e2(640 + sx - 6), e2(604 - lift - 204 + 112 - 6), 12, 12); }
    rain(c, tw);
    /* the pulse in the light: a red vignette throb */
    vignette(c, frozen ? 0.16 : 0.1 + 0.14 * pulse, '#5a0018');
    c.restore();
    S.letterbox(c, 0.12);
    /* the luck counter (on fire at MYTHICAL: a10 owns its full behaviour); it freezes with the world */
    var pop = frozen ? 0 : Math.max(0, Math.sin(t / 200 * 6.2832)) * 4;
    c.drawImage(B.luckLbl, e2(640 - B.luckLbl.width), 60, B.luckLbl.width * 2, B.luckLbl.height * 2);
    c.drawImage(B.luckG, e2(640 - B.luckG.width), e2(84 - pop), B.luckG.width * 2, B.luckG.height * 2);
    for (var i = 0; i < 9; i++) { var fy = (tw * 0.12 + i * 37) % 40; sq(c, 470 + i * 42 + Math.sin(i + tw * 0.01) * 4, 150 - fy, 2, fy < 20 ? '#b8ff9c' : '#3fa83a'); }
  }

  /* the falling lip: everything above edge e is water */
  function fallingWater(c, t, e) {
    c.fillStyle = '#22597a'; c.fillRect(0, 0, W, Math.max(0, e - 30));
    for (var x = 0; x < W; x += 4) {
      var y = e2(e + Math.sin(x * 0.02 + t * 0.01) * 12 + ((Math.floor(x / 4) * 7919) % 9) * 2);
      c.fillStyle = '#22597a'; c.fillRect(x, y - 60, 4, 60);
      c.fillStyle = '#0d5a66'; c.fillRect(x, y - 26, 4, 14);
      c.fillStyle = TEAL; c.fillRect(x, y - 14, 4, 8);
      c.fillStyle = FOAM; c.fillRect(x, y - 6, 4, 6);
      if ((Math.floor(x / 4) * 31) % 7 === 0) c.fillRect(x, y, 2, 6 + ((x * 3) % 10)); // drips leading the edge
      var v = (Math.floor(x / 4) * 37) % 13; if (v === 3 || v === 8) { c.fillStyle = v === 3 ? '#7fe8e0' : '#2c6f8a'; c.fillRect(x, e2((t * 1.4 + x * 3) % Math.max(2, e - 40)), 2, 30); }
    }
  }

  /* ---------- PHASE 2: underwater, sinking ---------- */
  var DEEP = ['#2c6f8a', '#22597a', '#1a4566', '#143453', '#0f2541', NAVY, '#080c1c', '#06081a', BLACK];
  function underwater(c, t) {
    var d = seg(t, T.under - 250, T.darkEnd), dd = eIn(d) * 0.6 + d * 0.4;
    /* banded water (posterised ramp, darker with depth and lower on screen) */
    var scr = e2((t * 0.09) % 60);
    for (var b = 0; b < 13; b++) { var by = b * 60 - scr, idx = Math.min(8, Math.floor(dd * 9 + (by + scr * 0 + (t - T.under) * 0.09) / 60 * 0.32)); c.fillStyle = DEEP[idx]; c.fillRect(0, by, W, 60); if (idx < 8) { c.fillStyle = DEEP[Math.min(8, idx + 1)]; for (var x = (b % 2) * 4; x < W; x += 8) { c.fillRect(x, by + 56, 2, 2); c.fillRect(x + 2, by + 58, 2, 2); } } }
    /* the surface seen from below, with our ship's hull, moving up and away as we sink */
    var sy = e2(110 - 460 * eIn(seg(t, T.under + 100, T.under + 1900)));
    if (sy > -120) {
      c.fillStyle = '#3d1430'; c.fillRect(0, 0, W, Math.max(0, sy)); // the storm above, through the water
      for (var x2 = 0; x2 < W; x2 += 4) { var wy = e2(sy + Math.sin(x2 * 0.03 + t * 0.006) * 4); c.fillStyle = TEAL; c.fillRect(x2, wy, 4, 2); c.fillStyle = '#7fe8e0'; c.fillRect(x2, wy - 2, 4, 2); }
      c.fillStyle = '#05060d'; // the hull
      for (var hx = -300; hx <= 300; hx += 4) { var hk = 1 - Math.pow(hx / 300, 2); c.fillRect(640 + hx, sy - 8, 4, e2(10 + hk * 70)); }
      c.fillRect(632, sy + 70, 16, 34); // keel
      /* light shafts down from the surface (die with depth) */
      c.globalAlpha = 0.09 * (1 - d); c.fillStyle = '#8ff5ea';
      for (var s = 0; s < 5; s++) { var x0 = 120 + s * 260 + Math.sin(t * 0.001 + s) * 20; for (var y = sy; y < 720; y += 8) c.fillRect(e2(x0 + (y - sy) * 0.35), y, 36 - s * 3, 8); }
      c.globalAlpha = 1;
    }
    /* bubbles: a burst from the crash, then fewer and fewer as the light dies */
    var tu = t - T.crash;
    for (var i = 0; i < B.bubbles.length; i++) {
      var p = B.bubbles[i]; if (!p.burst && i / B.bubbles.length > 1 - d * 0.9) continue;
      var y2 = p.burst ? 760 - tu * (p.v * 4 + 0.3) - p.y * 0.4 : ((p.y - tu * p.v * 2) % 900 + 900) % 900 - 60;
      if (y2 < -20 || y2 > 760) continue;
      var x3 = p.x + Math.sin(tu * 0.004 + p.w) * 6; if (p.burst) x3 = 640 + (p.x - 640) * 0.35 + Math.sin(tu * 0.005 + p.w) * 8;
      c.globalAlpha = 1 - d * 0.8; var im = B.bub[p.s]; c.drawImage(im, e2(x3), e2(y2), im.width * 2, im.height * 2); c.globalAlpha = 1;
    }
    /* the luck counter was swallowed too: it stays near the surface (it is light) and is left behind above us, flickering out */
    var la = 1 - seg(t, T.under, T.under + 1300);
    if (la > 0) { var ly = e2(150 - (t - T.under) * 0.2), lx = e2(640 - B.luckG.width + Math.sin(t * 0.004) * 6); c.globalAlpha = la * (Math.floor(t / 90) % 5 ? 0.8 : 0.4); c.drawImage(B.luckG, lx, ly, B.luckG.width * 2, B.luckG.height * 2); c.globalAlpha = 1; }
    /* the chest sinks with us, darkening in steps; the red gem is the last light */
    var cx = 640 + e2(Math.sin(tu * 0.0026) * 6), cyb = e2(540 + 40 * eOut(d)), lvl = Math.floor(d * 5.2);
    var im2 = lvl === 0 ? B.c6under : B.c6dark[Math.min(4, lvl - 1)];
    sprite(c, im2, cx, cyb, 3);
    var ga = 1 - seg(t, T.darkEnd - 500, T.darkEnd), gx = cx, gy = cyb - 204 + 112;
    if (ga > 0) { c.globalAlpha = ga; c.fillStyle = '#FF2E63'; c.fillRect(e2(gx - 6), e2(gy - 6), 12, 12); c.fillStyle = '#ff9ab3'; c.fillRect(e2(gx - 4), e2(gy - 6), 4, 4); c.globalAlpha = ga * 0.25; c.fillRect(e2(gx - 14), e2(gy - 14), 28, 28); c.globalAlpha = 1; }
  }

  /* ---------- PHASE 3: the black, the pixel, the turning sea ---------- */
  var GEM = { x: 640, y: 580 - 204 + 112 }; // where the gem died (screen)
  var EYE = { x: 640, y: 368 };
  function deepLight(c, t) {
    c.fillStyle = BLACK; c.fillRect(0, 0, W, H);
    if (t < T.pixel) return;
    var k = seg(t, T.spiral, T.cut1), ck = eOut(seg(t, T.spiral, T.cut1 - 100));
    var cx = GEM.x + (EYE.x - GEM.x) * ck, cy = GEM.y + (EYE.y - GEM.y) * ck;
    /* the pixel breathes: 2 -> 4 -> 2 px, twice */
    var br = t < T.spiral ? (Math.floor((t - T.pixel) / 150) % 4 === 2 ? 8 : 4) : 6 + Math.floor(k * 3) * 2;
    if (t >= T.spiral) { c.fillStyle = 'rgba(25,211,197,0.25)'; c.fillRect(e2(cx - br * 2), e2(cy - br * 2), br * 4, br * 4); }
    c.fillStyle = TEAL; c.fillRect(e2(cx - br / 2), e2(cy - br / 2), br, br);
    if (br >= 4) { c.fillStyle = FOAM; c.fillRect(e2(cx - 1), e2(cy - 1), 2, 2); }
    if (t < T.spiral) return;
    /* the sea starts turning around it: three arms of living light, growing and spinning faster */
    var R = 12 + 640 * eIn(k) + 60 * k, rot = -(t - T.spiral) * (0.0012 + 0.004 * k) - k * 3;
    var n = Math.floor(B.spark.length * Math.min(1, 0.3 + k * 1.5));
    for (var i = 0; i < n; i++) {
      var p = B.spark[i], r = R * p.u, a = p.arm * 2.0944 + Math.log(1 + r / 24) * 2.1 + rot + p.j;
      var col = p.u < 0.3 ? FOAM : p.u < 0.75 ? TEAL : '#127c82';
      var len = 2 + Math.floor(k * 6);
      for (var q = 0; q < len; q++) { var aa = a + q * 0.04; sq(c, cx + Math.cos(aa) * r, cy + Math.sin(aa) * r * 0.92, p.big ? 4 : 2, q ? '#0f6670' : col); }
    }
  }

  /* ---------- PHASE 4: the dive, the eye, the burst, the word ---------- */
  function frame(im, i, fw) { return [(i % Math.round(im.width / fw)) * fw, 0]; }
  function maelstrom(c, t) {
    var sp = 1 + 1.5 * seg(t, T.cut1, T.cut2), fps = [16, 10, 6, 4];
    c.drawImage(A.mbase, 0, 0, W, H);
    for (var r = 3; r >= 0; r--) { var im = A['ring' + r], i = Math.floor((t - T.cut1) / 1000 * fps[r] * sp), f = frame(im, i, 640); c.drawImage(im, f[0], 0, 640, 360, 0, 0, W, H); }
  }
  function fall(c, t, n, fps) { var im = A['fall' + n], i = Math.floor(t / 1000 * fps), f = frame(im, i, 640); c.drawImage(im, f[0], 0, 640, 360, 0, 0, W, H); }
  function speedLines(c, t, amt) {
    for (var i = 0; i < B.lines.length * amt; i++) {
      var p = B.lines[i], ph = ((t * 0.0016 + p.k) % 1), r0 = 60 + ph * ph * 900, l = p.len * (0.4 + ph);
      c.fillStyle = p.c; for (var s = 0; s < l; s += 4) c.fillRect(e2(EYE.x + Math.cos(p.a) * (r0 + s)), e2(EYE.y + Math.sin(p.a) * (r0 + s)), 2, 2);
    }
  }
  function foamWipe(c, t, tc) { // a foam ring rushes past us to hide each cut
    var k = seg(t, tc - 140, tc + 200); if (k <= 0 || k >= 1) return;
    var r = 40 + 1000 * k;
    pixRing(c, EYE.x, EYE.y, r, 6, TEAL); pixRing(c, EYE.x, EYE.y, r + 6, 10, FOAM); pixRing(c, EYE.x, EYE.y, r + 16, 4, TEAL);
  }
  function dive(c, t) {
    var sh = 0; [T.cut2, T.cut3, T.cut4].forEach(function (tc) { var k = seg(t, tc, tc + 220); if (k > 0 && k < 1) sh = Math.round((1 - k) * 3) * 2 * (Math.floor(t / 33) % 2 ? 1 : -1); });
    c.save(); c.translate(sh, 0);
    if (t < T.cut2) maelstrom(c, t);
    else if (t < T.cut3) fall(c, t, 1, 14);
    else if (t < T.cut4) fall(c, t, 2, 18);
    else fall(c, t, 3, t < T.burst ? 22 : 22 - 12 * seg(t, T.burst, T.burst + 1500));
    c.restore();
    var amt = t < T.burst ? 0.4 + 0.6 * seg(t, T.cut1, T.cut4) : 1 - seg(t, T.burst, T.burst + 400);
    if (amt > 0) speedLines(c, t, amt);
    [T.cut1, T.cut2, T.cut3, T.cut4].forEach(function (tc) { foamWipe(c, t, tc); });
  }
  function arrival(c, t) {
    var tb = t - T.burst;
    /* spray thrown out of the eye, then hanging and drifting */
    for (var i = 0; i < B.spray.length; i++) { var p = B.spray[i], dd = Math.min(tb, 300) * p.v + Math.max(0, tb - 300) * p.v * 0.05, r = 40 + dd;
      if (tb > 0) sq(c, EYE.x + Math.cos(p.a) * r * 1.3, EYE.y + Math.sin(p.a) * r * 0.8 + Math.max(0, tb - 400) * 0.01, p.s, p.k < 0.4 ? FOAM : TEAL); }
    /* the chest rises out of the black core with an overshoot, then breathes */
    var k = seg(t, T.burst, T.burst + 420), y = e2(700 - 180 * eBack(k)) + (k >= 1 ? e2(Math.sin((t - T.burst) * 0.004) * 3) : 0);
    /* a foam ring thrown out around its base */
    if (tb > 0 && tb < 700) { var rk = eOut(tb / 700); pixRing(c, EYE.x, y - 20, 60 + rk * 260, 4, rk < 0.6 ? FOAM : TEAL, 0.45); }
    sprite(c, B.c7, EYE.x, y, 4);
    /* the gem glint */
    if (Math.floor(tb / 120) % 9 === 0) { var gx = EYE.x, gy = y - 284 + 150; sq(c, gx, gy - 8, 2, FOAM); sq(c, gx - 4, gy - 4, 2, FOAM); sq(c, gx + 4, gy - 4, 2, FOAM); sq(c, gx, gy, 2, FOAM); sq(c, gx, gy - 12, 2, FOAM); sq(c, gx - 8, gy - 4, 2, FOAM); sq(c, gx + 8, gy - 4, 2, FOAM); sq(c, gx, gy + 4, 2, FOAM); }
  }
  function word(c, t) {
    if (t < T.word) return;
    var ww = B.word.width * 2, wh = B.word.height * 2, wx = e2(640 - ww / 2), wy = 64;
    var k = eIn(seg(t, T.word, T.meet)), half = ww / 2, front = half * k; // how far each wave has run
    /* the letters, with the sea moving inside them (pattern above colour) */
    var wb = B.wordBuf, x = wb.getContext('2d'); x.clearRect(0, 0, wb.width, wb.height); x.globalCompositeOperation = 'source-over'; x.drawImage(B.word, 0, 0);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = FOAM; var off = (t * 0.03) % 16;
    for (var s = -wb.height; s < wb.width; s += 16) for (var yy = 0; yy < wb.height; yy++) if ((yy & 1) === 0 && yy > 8) x.fillRect(Math.floor(s + off + yy * 0.6), yy, 1, 1);
    x.fillStyle = 'rgba(232,255,249,1)'; x.fillRect(0, 0, wb.width, 14);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(B.word, 0, 0); x.globalCompositeOperation = 'source-over';
    /* each letter FILLS WITH WATER from below like a vessel, pairs from the outside in; a foam line rides the water level */
    var b2 = B.wordBuf2, y2 = b2.getContext('2d'); y2.clearRect(0, 0, b2.width, b2.height); var hh = b2.height;
    for (var i = 0; i < 8; i++) {
      var ord = Math.min(i, 7 - i), lk = eOut(seg(t, T.word + ord * 100, T.word + ord * 100 + 190)); if (lk <= 0) continue;
      var L = B.letters[i], fy = Math.floor(hh - 6 - (hh - 6) * lk);
      y2.globalCompositeOperation = 'source-over'; y2.drawImage(wb, L[0], fy, L[1], hh - fy, L[0], fy, L[1], hh - fy);
      if (lk < 1) { y2.globalCompositeOperation = 'source-atop'; y2.fillStyle = FOAM; y2.fillRect(L[0], fy, L[1], 2); y2.fillStyle = TEAL; y2.fillRect(L[0], fy + 2, L[1], 1); }
      /* the splash leaping above a filling letter */
      if (lk < 1) for (var q = 0; q < 5; q++) { var qx = wx + (L[0] + L[1] * (q + 0.5) / 5) * 2, qy = wy + fy * 2 - 6 - Math.abs(Math.sin(t * 0.02 + q * 1.7)) * 26 * (1 - lk); sq(c, qx, qy, q % 2 ? 2 : 4, q % 2 ? TEAL : FOAM); }
    }
    y2.globalCompositeOperation = 'source-over';
    c.drawImage(b2, wx, wy, ww, wh);
    /* spray where they met, hanging in the air */
    var tm = t - T.meet;
    if (tm > 0) for (var i = 0; i < B.drops.length; i++) { var p = B.drops[i], px = 640 + (p.x - 0.5) * 900 * Math.min(1, tm / 260 + 0.1), py = wy + wh / 2 + p.y0 - Math.min(tm, 260) * 0.25 + Math.max(0, tm - 260) * p.vy;
      if (py < 250) sq(c, px, py, p.s, i % 3 ? TEAL : FOAM); }
  }
  function luckBack(c, t) {
    if (t < T.luck) return;
    var k = seg(t, T.luck, T.luck + 300), hop = e2(Math.sin(Math.min(1, k) * Math.PI) * 18), im = (t - T.luck) % 1600 < 90 ? B.luckTF : B.luckT;
    var x = e2(640 - im.width), y = 610 - hop;
    c.drawImage(B.luckTL, e2(640 - B.luckTL.width), y - 26, B.luckTL.width * 2, B.luckTL.height * 2);
    c.drawImage(im, x, y, im.width * 2, im.height * 2);
    /* cracks in the old counter, healed with foam */
    c.fillStyle = FOAM; for (var i = 0; i < 6; i++) c.fillRect(x + 60 + i * 2, y + 12 + i * 4, 2, 4);
  }
  function impact(c, kind) { // a 2-frame two-tone impact: navy ground, silhouettes, never white
    c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
    if (kind === 'crash') { c.drawImage(B.fgSil, 0, 0, W, H); sprite(c, B.c6sil, 640, 586, 3); c.fillStyle = TEAL; for (var x = 0; x < W; x += 4) c.fillRect(x, 0, 4, e2(40 + Math.sin(x * 0.02) * 14)); }
    else { pixRing(c, EYE.x, EYE.y, 60, 6, '#000'); sprite(c, B.c7sil, EYE.x, 520, 4); }
  }

  var PIECE = {
    dur: T.dur,
    draw: function (c, t, S) {
      c.imageSmoothingEnabled = false;
      if (t < T.under) {
        deckPhase(c, t, S);
        if (t >= T.crash) {
          if (t < T.crash + 66) { impact(c, 'crash'); return; }
          var ek = seg(t, T.crash + 66, T.under), e = -40 + 820 * ek * ek;
          var sh = e2(Math.sin(t * 0.08) * 8);
          c.save(); c.translate(0, sh); fallingWater(c, t, e); c.restore();
        }
        return;
      }
      if (t < T.darkEnd + 60) { var sh2 = t < T.under + 500 ? e2(Math.sin(t * 0.08) * 8 * (1 - seg(t, T.under, T.under + 500))) : 0; c.save(); c.translate(0, sh2); underwater(c, t); c.restore(); return; }
      if (t < T.cut1) { deepLight(c, t); foamWipe(c, t, T.cut1); return; }
      if (t >= T.burst && t < T.burst + 66) { impact(c, 'burst'); return; }
      if (t >= T.meet && t < T.meet + 66) { dive(c, t); arrival(c, t); c.fillStyle = 'rgba(11,16,38,0.7)'; c.fillRect(0, 0, W, H); word(c, t); return; }
      dive(c, t);
      if (t >= T.burst) arrival(c, t);
      word(c, t);
      luckBack(c, t);
    }
  };
})();
