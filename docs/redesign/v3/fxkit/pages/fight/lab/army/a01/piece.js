/* a01 THE BREAK: EYELID (army round 1, 2026-12-16, Opus 5.5 soldier a01).
   MYTHICAL's peak -> the surge -> THE WORLD HOLDS ITS BREATH (storm freezes, colour drains, the kraken shuts its eye and sinks)
   -> the luck counter rolls backwards, cracks, SHATTERS -> the lids SLAM (an eye closing, corners first)
   -> 1.25 s true black -> one teal pixel -> the seam -> the SEA'S EYE opens (slit, flutter, snap; the pupil pins on you)
   -> the fall into the pupil in 3 natively drawn stages -> the chest rises in the eye -> CALAMITY built by two waves that freeze
   -> the luck returns transformed -> hold -> the sea's eye closes (loop).
   Three eyes, one grammar: the kraken's eye closes, our eye closes, the sea's eye opens. */
(function () {
  'use strict';
  var W = 1280, H = 720, ART = '../../revealkit-art/';
  /* ------------------------------------------------------------------ timeline (ms) */
  var T = {
    bolt1: 380, bolt2: 1180,
    strain: 1500, surge: 2050,           // the last seal strains (looks the same either way), then SURGES
    eyeClose: 2250, eyeSink: 2520,       // the kraken looks away
    roll: 2150, crack1: 2450, crack2: 2620, crack3: 2760, shatter: 2880,
    slam: 3013, shut: 3163,              // lids start 4 frames after the shatter; 150 ms slam
    pixel: 4413,                         // 1250 ms of true black
    line: 4713, slit: 4913, flutter: 5180, snap: 5250, open: 5580,
    fall: 6500, cut1: 7250, cut2: 7950, cut3: 8650,
    rise: 8950, risen: 9650,
    waves: 9600, impact: 10350,
    luck: 10950, close: 13650, dur: 14250
  };
  var my = {}, pend = 0, baked = false, B = {}, S0 = null;
  function L(n, src) { pend++; var im = new Image(); im.onload = im.onerror = function () { pend--; }; im.src = src; my[n] = im; }
  ['base', 'still', 'ring0', 'ring1', 'ring2', 'ring3', 'fall1', 'fall2', 'fall3', 'ship'].forEach(function (n) { L(n, ART + 'world/maelstrom_' + n + '.png'); });
  L('eye', ART + 'creatures/kraken_eye.png');
  var origReady = window.PIECEAPI && window.PIECEAPI.ready;
  if (window.PIECEAPI) window.PIECEAPI.ready = function () { return origReady() && baked; };

  /* ------------------------------------------------------------------ helpers */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return { c: c, x: x }; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function eback(k, s) { s = s || 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  function hash(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
  function snap(v, g) { return Math.round(v / g) * g; }
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function remap(src, stops, gamma) {          // luminance -> a hue-shifted ramp (pre-bake only)
    var w = src.width, h = src.height, o = mk(w, h); o.x.drawImage(src, 0, 0);
    var d = o.x.getImageData(0, 0, w, h), p = d.data, R = stops.map(hexRGB), n = R.length;
    for (var i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      var l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255, k = Math.min(n - 1, Math.floor(Math.pow(l, gamma || 1) * n));
      p[i] = R[k][0]; p[i + 1] = R[k][1]; p[i + 2] = R[k][2];
    }
    o.x.putImageData(d, 0, 0); return o.c;
  }
  /* text baked to a low-res mask with banded fill, square outline and an outer rim (drawn later at an integer scale) */
  function bakeText(str, px, st) {
    var pad = 4, m = mk(10, 10); m.x.font = px + "px 'Jersey 25'";
    var w = Math.ceil(m.x.measureText(str).width) + pad * 2, h = Math.ceil(px * 1.25) + pad * 2;
    if (st.ls) { m.x.letterSpacing = st.ls + 'px'; } var w = Math.ceil(m.x.measureText(str).width) + pad * 2; var t = mk(w, h); t.x.font = px + "px 'Jersey 25'"; if (st.ls) t.x.letterSpacing = st.ls + 'px'; t.x.textBaseline = 'middle'; t.x.fillStyle = '#fff'; t.x.fillText(str, pad, h / 2);
    var d = t.x.getImageData(0, 0, w, h).data, M = new Uint8Array(w * h), y0 = h, y1 = 0;
    for (var i = 0; i < w * h; i++) { M[i] = d[i * 4 + 3] >= 128 ? 1 : 0; if (M[i]) { var yy = (i / w) | 0; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
    function dil(A, r) { var O = new Uint8Array(w * h); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { if (!A[y * w + x]) continue; for (var j = -r; j <= r; j++) for (var k = -r; k <= r; k++) { var X = x + k, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) O[Y * w + X] = 1; } } return O; }
    var O1 = dil(M, st.o || 1), O2 = st.rim ? dil(O1, 1) : O1;
    var out = mk(w, h), od = out.x.createImageData(w, h), q = od.data, mask = mk(w, h), md = mask.x.createImageData(w, h), r = md.data;
    var bands = st.fill.map(function (b) { return [b[0], hexRGB(b[1])]; }), oc = hexRGB(st.line), rc = st.rim ? hexRGB(st.rim) : null;
    for (var j = 0; j < w * h; j++) {
      var c = null, yy2 = (j / w) | 0;
      if (M[j]) { var f = (yy2 - y0) / Math.max(1, y1 - y0); c = bands[0][1]; for (var b = 0; b < bands.length; b++) if (f >= bands[b][0]) c = bands[b][1]; r[j * 4] = r[j * 4 + 1] = r[j * 4 + 2] = 255; r[j * 4 + 3] = 255; }
      else if (O1[j]) c = oc; else if (O2[j] && rc) c = rc;
      if (c) { q[j * 4] = c[0]; q[j * 4 + 1] = c[1]; q[j * 4 + 2] = c[2]; q[j * 4 + 3] = 255; }
      if ((O2[j] || M[j]) && st.wantSil) { /* silhouette incl. outline */ }
    }
    out.x.putImageData(od, 0, 0); mask.x.putImageData(md, 0, 0);
    var sil = mk(w, h); sil.x.drawImage(out.c, 0, 0);
    return { c: out.c, m: mask.c, w: w, h: h, y0: y0, y1: y1, adv: Math.round(m.x.measureText(str).width) };
  }
  function tinted(src, col) { var o = mk(src.width, src.height); o.x.drawImage(src, 0, 0); o.x.globalCompositeOperation = 'source-in'; o.x.fillStyle = col; o.x.fillRect(0, 0, src.width, src.height); return o.c; }

  /* ------------------------------------------------------------------ palettes */
  var NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9', TEAL_D = '#0E6F78', NAVY_L = '#16305A';
  var RED_RAMP = ['#0c0208', '#1e0412', '#36081c', '#58122a', '#86203c', '#c03a56', '#f07088'];
  var GREY_RAMP = ['#08080c', '#15141b', '#25232c', '#38343f', '#4e4955', '#6a646f', '#8c8590'];
  var LUCK = { fill: [[0, '#D8FFA0'], [0.34, '#9CF06A'], [0.67, '#4CC85A']], line: '#0A2A14', rim: '#2E8C46', o: 1 };
  var LUCK_HOT = { fill: [[0, '#F4FFD8'], [0.34, '#D8FFA0'], [0.67, '#9CF06A']], line: '#0A2A14', rim: '#6ACB5A', o: 1 };
  var LUCK_CAL = { fill: [[0, FOAM], [0.4, '#7FF3E6'], [0.7, TEAL]], line: NAVY, rim: TEAL_D, o: 1 };

  /* ------------------------------------------------------------------ the bake (once, when the stage, the font and the art are in) */
  function bake(S) {
    /* MYTHICAL world, art res 640x360, drawn at 3x (offset -320,-270). Sky + the risen sea wall (bg), ship/deck/mast (fg). */
    var bg = mk(640, 360), x = bg.x;
    var sky = [[0, '#10030a'], [96, '#1a0510'], [104, '#260818'], [110, '#340b20'], [116, '#46102a'], [124, '#5c1630']];
    sky.forEach(function (b, i) { x.fillStyle = b[1]; x.fillRect(0, b[0], 640, 360); if (i) { x.fillStyle = sky[i - 1][1]; for (var xx = 0; xx < 640; xx += 2) x.fillRect(xx + (b[0] & 1), b[0], 1, 1); } });
    for (var s = 0; s < 70; s++) { x.fillStyle = hash(s, 2) > 0.7 ? '#a8607a' : '#6a2a44'; x.fillRect((hash(s, 1) * 640) | 0, 88 + (hash(s, 3) * 30) | 0, 1, 1); }
    // cloud streaks
    x.fillStyle = '#0c0207'; for (var cs = 0; cs < 9; cs++) { var cy = 92 + cs * 4, cx = (hash(cs, 9) * 640) | 0, cw = 60 + (hash(cs, 8) * 140) | 0; x.fillRect(cx, cy, cw, 2); x.fillRect(cx + 8, cy - 1, cw - 20, 1); }
    // the red moon, low, behind the wall
    var MX = 468, MY = 112;
    [[24, '#2a0716'], [21, '#3a0a1e']].forEach(function (h) { for (var yy = -h[0]; yy <= h[0]; yy++) for (var xx = -h[0]; xx <= h[0]; xx++) if (xx * xx + yy * yy <= h[0] * h[0] && ((xx + yy) & 1)) { x.fillStyle = h[1]; x.fillRect(MX + xx, MY + yy, 1, 1); } });
    for (var yy = -16; yy <= 16; yy++) for (var xx = -16; xx <= 16; xx++) { var d2 = xx * xx + yy * yy; if (d2 > 256) continue; var sh = (xx + 5) * (xx + 5) + (yy + 4) * (yy + 4); x.fillStyle = d2 > 210 ? '#ff6a80' : sh < 90 ? '#ff8a9a' : (xx > 6 && yy > 2) ? '#a8183a' : '#e8304e'; x.fillRect(MX + xx, MY + yy, 1, 1); }
    x.fillStyle = '#b8203e'; [[-6, -3, 3], [4, 5, 2], [-2, 8, 2], [7, -6, 2]].forEach(function (c) { x.fillRect(MX + c[0], MY + c[1], c[2], c[2]); });
    // the risen sea wall
    for (var wx = 0; wx < 640; wx++) {
      var top = Math.round(120 - 15 * Math.exp(-Math.pow((wx - 320) / 95, 2)) + 3 * Math.sin(wx * 0.07) + 2 * Math.sin(wx * 0.19 + 1));
      for (var wy = top; wy < 210; wy++) {
        var dd = wy - top, c = dd < 1 ? '#e8708a' : dd < 2 ? '#b03454' : dd < 5 ? '#7a1c36' : dd < 11 ? '#58122a' : '#3e0c20';
        if (dd >= 11 && ((wx * 0.7 + wy * 1.4) % 23) < 1.2) c = '#58122a';
        if (dd >= 5 && dd < 11 && ((wx + wy) & 1) && dd > 8) c = '#3e0c20';
        x.fillStyle = c; x.fillRect(wx, wy, 1, 1);
      }
    }
    B.bgRed = bg.c;
    var fg = mk(640, 360); ['deck', 'us'].forEach(function (n) { fg.x.drawImage(S.img('deck-' + n), 0, 0); });
    B.fgRed = remap(fg.c, RED_RAMP, 0.9);
    B.bgGrey = remap(bg.c, GREY_RAMP, 0.75); B.fgGrey = remap(fg.c, GREY_RAMP, 0.9);
    // stepped vignette at the 3x grid (427x240 drawn at 3x)
    var v = mk(427, 240); for (var r = 0; r < 5; r++) { v.x.fillStyle = 'rgba(8,0,4,' + (0.07 + r * 0.03) + ')'; var m = 4 + r * 7; v.x.fillRect(0, 0, 427, m * 0.6); v.x.fillRect(0, 240 - m * 0.6, 427, m * 0.6); v.x.fillRect(0, 0, m, 240); v.x.fillRect(427 - m, 0, m, 240); }
    B.vig = v.c;
    // chest glow (red, 3x grid)
    var g = mk(120, 90); [[56, 40, 0.10], [44, 32, 0.14], [32, 24, 0.2]].forEach(function (e) { g.x.fillStyle = 'rgba(255,46,99,' + e[2] + ')'; g.x.beginPath(); g.x.ellipse(60, 45, e[0], e[1], 0, 0, 7); g.x.fill(); });
    B.glowR = g.c;
    // lightning bolts (art px)
    B.bolts = [0, 1].map(function (k) { var b = mk(80, 90), px = 40, py = 0; while (py < 88) { var nx = px + Math.round((hash(k, py) - 0.5) * 14), ny = py + 6 + ((hash(py, k) * 6) | 0); var n = Math.max(Math.abs(nx - px), ny - py); for (var i = 0; i <= n; i++) { var ix = Math.round(px + (nx - px) * i / n), iy = Math.round(py + (ny - py) * i / n); b.x.fillStyle = '#ff2e63'; b.x.fillRect(ix - 1, iy, 3, 1); b.x.fillStyle = '#ffe4ea'; b.x.fillRect(ix, iy, 1, 1); } px = nx; py = ny; } return b.c; });
    // the kraken's eye frames, and the wall patch it lives in
    B.eye = my.eye;
    var eg = mk(my.eye.width, my.eye.height); eg.x.drawImage(my.eye, 0, 0); var ed = eg.x.getImageData(0, 0, eg.c.width, eg.c.height), ep = ed.data, GR = GREY_RAMP.map(hexRGB);
    for (var q = 0; q < ep.length; q += 4) { if (!ep[q + 3]) continue; if (ep[q] > 175) continue; var lu = (0.3 * ep[q] + 0.59 * ep[q + 1] + 0.11 * ep[q + 2]) / 255, gi = Math.min(6, Math.floor(Math.pow(lu, 0.75) * 7)); ep[q] = GR[gi][0]; ep[q + 1] = GR[gi][1]; ep[q + 2] = GR[gi][2]; }
    eg.x.putImageData(ed, 0, 0); B.eyeGrey = eg.c;
    // luck glyphs: 3x grid (MYTHICAL) and the final teal set at 2x
    B.g3 = {}; B.g3h = {}; '0123456789,x'.split('').forEach(function (ch) { B.g3[ch] = bakeText(ch, 25, LUCK); B.g3h[ch] = bakeText(ch, 25, LUCK_HOT); });
    B.lab3 = bakeText('LUCK', 12, LUCK);
    B.gC = {}; '0123456789,x'.split('').forEach(function (ch) { B.gC[ch] = bakeText(ch, 34, LUCK_CAL); });
    B.labC = bakeText('LUCK', 15, LUCK_CAL);
    // the counter frozen at the moment it breaks (for the shards)
    B.gB = {}; '0123456789,x'.split('').forEach(function (ch) { B.gB[ch] = bakeText(ch, 36, LUCK_HOT); });
    B.labB = bakeText('LUCK', 16, LUCK_HOT);
    B.frozen = counterCanvas(B.gB, '310,962');
    // CALAMITY word mask (2x grid)
    B.word = bakeText('CALAMITY', 80, { fill: [[0, '#ffffff']], line: NAVY, rim: TEAL_D, o: 2, ls: 5 });
    B.wordFoam = tinted(B.word.m, FOAM); B.wordTeal = tinted(B.word.c, TEAL); B.wordNavy = tinted(B.word.c, NAVY);
    // the water pattern for the letters: bands + flowing current dashes, tiled
    var pt = mk(256, B.word.h), p = pt.x, hh = B.word.h;
    var y0 = B.word.y0, y1 = B.word.y1, L1 = y1 - y0;
    for (var py2 = 0; py2 < hh; py2++) { var f = (py2 - y0) / L1; p.fillStyle = f < 0.08 ? FOAM : f < 0.2 ? '#7FF3E6' : f < 0.45 ? TEAL : f < 0.75 ? '#12A2A0' : TEAL_D; p.fillRect(0, py2, 256, 1); }
    for (var dsh = 0; dsh < 26; dsh++) { var dy = y0 + 4 + ((hash(dsh, 5) * (L1 - 6)) | 0), dx = (hash(dsh, 6) * 256) | 0, dl = 6 + ((hash(dsh, 7) * 18) | 0); p.fillStyle = (dy - y0) / L1 < 0.45 ? FOAM : '#7FF3E6'; p.fillRect(dx, dy, dl, 1); if (dx + dl > 256) p.fillRect(dx - 256, dy, dl, 1); }
    B.pat = pt.c; B.wtmp = mk(B.word.w, B.word.h);
    // two-tone impact versions
    B.stillTT = remap(my.still, [TEAL, TEAL, TEAL, NAVY, NAVY, NAVY], 1);
    var f3 = mk(640, 360); f3.x.drawImage(my.fall3, 0, 0, 640, 360, 0, 0, 640, 360); B.fall3TT = remap(f3.c, [TEAL, TEAL, NAVY, NAVY, NAVY], 1);
    B.chestTeal = tinted(S.chest('r2d', 7), TEAL); B.chestNavy = tinted(S.chest('r2d', 7), NAVY);
    B.chest6Bone = tinted(S.chest('r2d', 6), '#ffd8e0');
    baked = true;
  }
  /* a whole counter string rendered once (3x-grid glyph set) */
  function counterCanvas(G, digits) {
    var s = 'x' + digits, w = 0; s.split('').forEach(function (ch) { w += G[ch].adv + 1; });
    var o = mk(w + 12, G['0'].h); var xx = 4; s.split('').forEach(function (ch) { o.x.drawImage(G[ch].c, xx - 4, 0); xx += G[ch].adv + 1; });
    return o.c;
  }

  /* ------------------------------------------------------------------ MYTHICAL world (3x grid) */
  var OX = -320, OY = -240;
  function world(c, t, sh) {
    var frozen = t >= T.surge, drain = seg(t, T.surge, T.surge + 140);
    var dx = sh[0], dy = sh[1];
    c.drawImage(frozen && drain >= 1 ? B.bgGrey : B.bgRed, OX + dx, OY + dy, 1920, 1080);
    if (frozen && drain < 1) { c.globalAlpha = 0.5; c.drawImage(B.bgGrey, OX + dx, OY + dy, 1920, 1080); c.globalAlpha = 1; }
    // lightning (before the surge only): 3 frames each, the sky lifts a step
    [T.bolt1, T.bolt2].forEach(function (bt, i) {
      if (t >= bt && t < bt + 100 && !frozen) { c.fillStyle = 'rgba(255,90,120,0.13)'; c.fillRect(0, 0, W, 330 + dy); c.drawImage(B.bolts[i], snap(OX + (i ? 420 : 150) * 3 + dx, 3), snap(OY + 92 * 3 + dy, 3), 240, 270); }
    });
    // the frozen bolt: the surge catches the 3rd bolt mid-strike and holds it, drained
    if (frozen) { c.globalAlpha = 0.55; c.drawImage(B.bolts[1], snap(OX + 255 * 3 + dx, 3), snap(OY + 92 * 3 + dy, 3), 240, 270); c.globalAlpha = 1; }
    // the kraken's eye in the wall
    var f = 3, ey = 0;
    if (t >= T.eyeClose) { var k = (t - T.eyeClose) / 90; f = k < 1 ? 5 : k < 2 ? 1 : 0; }
    else if (t % 1700 > 1300 && t % 1700 < 1420) f = 4;
    if (t >= T.eyeSink) ey = snap(ei(seg(t, T.eyeSink, T.eyeSink + 380)) * 300, 3);
    var ex = 292 + dx, eyy = 82 + dy + ey;
    c.drawImage(frozen && drain >= 1 ? B.eyeGrey : B.eye, f * 224, 0, 224, 144, ex, eyy, 672, 432);
    if (frozen && t < T.eyeClose) { /* the eye stays in colour: it is the one thing still acting */ }
    // ship / deck / mast
    c.drawImage(frozen && drain >= 1 ? B.fgGrey : B.fgRed, OX + dx, OY + dy, 1920, 1080);
    if (frozen && drain < 1) { c.globalAlpha = 0.5; c.drawImage(B.fgGrey, OX + dx, OY + dy, 1920, 1080); c.globalAlpha = 1; }
    // rain: runs until the surge, then hangs in the air
    var tr = Math.min(t, T.surge);
    for (var i = 0; i < 110; i++) {
      var ax = hash(i, 1) * 200 + 100, sp = 0.16 + hash(i, 2) * 0.08, ay = (hash(i, 3) * 260 + tr * sp) % 260 + 80;
      var rx = snap(OX + (ax - (ay - 80) * 0.3) * 3 + dx, 3), ry = snap(OY + ay * 3 + dy, 3);
      c.fillStyle = frozen ? (hash(i, 4) > 0.6 ? '#9a9096' : '#4e4955') : (hash(i, 4) > 0.6 ? '#d86a84' : '#7a2040');
      c.fillRect(rx, ry, 3, frozen ? 6 : 9); if (!frozen) c.fillRect(rx - 3, ry + 9, 3, 3);
    }
  }
  function chest6(c, t, sh) {
    var by = 618, jump = 0, trem = 0, crouch = 0;
    if (t >= T.strain && t < T.surge) { var k = seg(t, T.strain, T.surge); crouch = snap(eo(k) * 6, 3); trem = (Math.floor(t / 50) & 1) ? 3 : -3; if (k < 0.3) trem = 0; }
    if (t >= T.surge) { var j = seg(t, T.surge, T.surge + 110), j2 = seg(t, T.surge + 110, T.surge + 330); jump = j < 1 ? snap(eo(j) * 18, 3) : snap((1 - eo(j2)) * 18 * 0.6 + 6, 3); trem = (Math.floor(t / 66) & 1) ? 3 : 0; }
    var beat = t < T.surge ? Math.max(0, 1 - (t % 200) / 120) : 0;
    c.globalAlpha = 0.6 + 0.4 * beat + (t >= T.surge ? 0.4 : 0); c.drawImage(B.glowR, 640 - 180 + sh[0], by - 230 + sh[1] - jump, 360, 270); c.globalAlpha = 1;
    var im = S0.chest('r2d', 6), x0 = 640 - 120 + trem + sh[0], y0 = by - 204 + crouch - jump + sh[1];
    c.drawImage(im, x0, y0, 240, 204);
    // the surge: one bone-coloured frame of the chest (not teal: CALAMITY is not shown before it is certain AND staged)
    if (t >= T.surge && t < T.surge + 200) { var fk = (t - T.surge) / 200, fa = snap((1 - fk) * 96 + 12, 3), gx = 640 + trem + sh[0], gy = y0 + 108; c.fillStyle = '#ff2e63'; c.fillRect(gx - fa, gy - 3, fa * 2, 9); c.fillRect(gx - 3, gy - fa * 0.6, 9, fa * 1.2); c.fillStyle = '#ffe4ea'; c.fillRect(gx - fa * 0.6, gy, fa * 1.2, 3); c.fillRect(gx, gy - fa * 0.35, 3, fa * 0.7); }
    // shadow
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(640 - 96 + sh[0], by + sh[1], 192, 6);
  }
  /* the luck counter: burning small in the corner; at the surge it LEAPS to centre stage (the only thing still moving with the chest),
     then rolls BACKWARDS, cracks in 3 stages and SHATTERS; the lids shut on its falling shards */
  var CX0 = 64, CY0 = 132, BY0 = 104;
  function strW(G, s) { var w = 0; for (var i = 0; i < s.length; i++) w += (G[s[i]].adv + 1) * 3; return w; }
  function counterBox(t) {   // where the counter is, and which glyph set
    var big = t >= T.surge + 120, G = big ? B.gB : (t >= T.surge ? B.g3h : B.g3);
    var bw = strW(B.gB, 'x311,040'), bx = 640 - bw / 2;
    if (t < T.surge) return { G: G, x: CX0, y: CY0, lab: B.lab3 };
    var k = seg(t, T.surge + 40, T.surge + 330), e = eo(k), arc = Math.sin(k * Math.PI) * 60;
    if (t < T.surge + 40) return { G: G, x: CX0, y: CY0 + 9, lab: B.lab3 };            // squash: the counter ducks
    var x = CX0 + (bx - CX0) * e, y = CY0 + (BY0 - CY0) * e - arc;
    if (k >= 1) { var b = seg(t, T.surge + 330, T.surge + 450); y = BY0 - Math.sin(b * Math.PI) * 12; }   // land, one bounce
    return { G: G, x: snap(x, 3), y: snap(y, 3), lab: big ? B.labB : B.lab3 };
  }
  function counter(c, t) {
    if (t >= T.shatter + 34) return shards(c, t);
    var P = counterBox(t), G = P.G;
    var strain = seg(t, T.roll, T.shatter), amp = t >= T.roll ? snap(strain * strain * 12 + 1.5, 3) : 0;
    var sx = amp ? ((Math.floor(t / 33) & 1) ? amp : -amp) : 0, sy = amp ? ((Math.floor(t / 50) & 1) ? 3 : 0) : 0;
    var x0 = P.x + sx, y0 = P.y + sy, gh = G['0'].h * 3;
    c.drawImage(P.lab.c, x0 + 6, y0 - P.lab.h * 3 + 18, P.lab.w * 3, P.lab.h * 3);
    var V = 311040; if (t >= T.roll) { var u = (t - T.roll) / 1000; V = 311040 - (u * u * 160 + u * 20); }
    var s = 'x' + Math.floor(V).toLocaleString('en-US'), xx = x0;
    for (var ci = 0; ci < s.length; ci++) {
      var ch = s[ci], gl = G[ch], gw = gl.w * 3, place = s.length - 1 - ci, digit = ch >= '0' && ch <= '9';
      if (digit && t >= T.roll && place < 3) {
        var P10 = Math.pow(10, place), lower = V % P10, pos = place ? Math.floor(V / P10) % 10 + Math.max(0, Math.min(1, lower - (P10 - 1))) : V % 10, d0 = Math.floor(pos), fr = pos - d0, off = snap(fr * gh, 3);
        var ry0 = y0 + (G['0'].y0 - 2) * 3, rh = (G['0'].y1 - G['0'].y0 + 5) * 3; off = snap(fr * rh, 3);
        c.save(); c.beginPath(); c.rect(xx - 12, ry0, gw + 24, rh); c.clip();
        c.drawImage(G[String(d0)].c, xx - 12, y0 - off, gw, gh);                 // the reels roll DOWN: the world runs backwards
        c.drawImage(G[String((d0 + 1) % 10)].c, xx - 12, y0 - off + rh, gw, gh);
        c.restore();
      } else c.drawImage(gl.c, xx - 12, y0, gw, gh);
      if (digit && t < T.shatter) for (var fl = 0; fl < 3; fl++) {       // green fire licking up from the digits
        var life = 420 - strain * 200, ph = ((t + hash(ci, fl) * life) % life) / life, fx = xx + 6 + hash(ci, fl + 7) * (gl.adv * 3 - 12), fy = y0 + 18 - ph * (30 + strain * 50);
        var sz = ph < 0.4 ? 9 : ph < 0.75 ? 6 : 3; c.fillStyle = ph < 0.3 ? '#F4FFD8' : ph < 0.6 ? '#9CF06A' : '#2E8C46';
        c.fillRect(snap(fx + Math.sin(t / 90 + ci) * 3, 3), snap(fy, 3), sz, sz);
      }
      xx += (gl.adv + 1) * 3;
    }
    var stage = t >= T.crack3 ? 3 : t >= T.crack2 ? 2 : t >= T.crack1 ? 1 : 0, cw = xx - x0;
    var cracks = [[[.50, .05], [.55, .3], [.52, .55], [.6, .8], [.58, 1.0]], [[.55, .3], [.7, .42], [.78, .2], [.95, .45]], [[.52, .55], [.36, .66], [.22, .58], [.05, .85]]];
    for (var ck = 0; ck < stage; ck++) crackLine(c, cracks[ck].map(function (p) { return [p[0] * cw, p[1] * gh]; }), x0, y0, '#0A2A14', '#F4FFD8');
    if (t >= T.crack3) { c.globalAlpha = 0.45; c.drawImage(B.frozen, x0 - 12, y0 + 6, B.frozen.width * 3, gh); c.drawImage(B.frozen, x0 - 12, y0 - 6, B.frozen.width * 3, gh); c.globalAlpha = 1; }
  }
  function crackLine(c, pts, x0, y0, dark, lite) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], n = Math.max(1, Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 3);
      for (var k = 0; k <= n; k++) { var px = snap(x0 + a[0] + (b[0] - a[0]) * k / n, 3), py = snap(y0 + a[1] + (b[1] - a[1]) * k / n, 3); c.fillStyle = dark; c.fillRect(px, py, 6, 3); c.fillStyle = lite; c.fillRect(px + 3, py - 3, 3, 3); }
    }
  }
  var SH = null;
  function shards(c, t) {
    var w = B.frozen.width * 3, h = B.frozen.height * 3, x0 = 640 - strW(B.gB, 'x310,962') / 2 - 12, y0 = BY0;
    if (!SH) {   // 16 hard-edged shards, cut once
      SH = []; var cols = 8, xs = [], ys = [0, h * 0.5, h];
      for (var i = 0; i <= cols; i++) xs.push(i === 0 ? 0 : i === cols ? w : w * i / cols + (hash(i, 3) - 0.5) * 36);
      for (var a = 0; a < cols; a++) for (var b = 0; b < 2; b++) {
        var j1 = (hash(a, b) - 0.5) * 30, j2 = (hash(a + 1, b) - 0.5) * 30;
        SH.push({ p: [[xs[a], b ? ys[1] + j1 : 0], [xs[a + 1], b ? ys[1] + j2 : 0], [xs[a + 1], b ? h : ys[1] + j2], [xs[a], b ? h : ys[1] + j1]],
          vx: ((xs[a] + xs[a + 1]) / 2 - w / 2) * (1.6 + hash(a, b + 2)), vy: -320 - hash(a, b + 4) * 420 + b * 260 });
      }
    }
    var u = (t - T.shatter) / 1000;
    SH.forEach(function (s) {
      var dx = snap(s.vx * 2.4 * u, 3), dy = snap(s.vy * u + 2400 * u * u, 3);
      c.save(); c.translate(x0 + dx, y0 + dy); c.beginPath(); s.p.forEach(function (q, i) { i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.clip();
      c.drawImage(B.frozen, 0, 0, w, h); c.restore();
    });
    var k = seg(t, T.shatter, T.shatter + 320);
    if (k < 1) for (var i2 = 0; i2 < 40; i2++) { var an = hash(i2, 1) * 6.283, r = eo(k) * (80 + hash(i2, 2) * 300); c.fillStyle = i2 % 3 ? '#9CF06A' : '#F4FFD8'; var z = k < 0.5 ? 9 : 3; c.fillRect(snap(640 + Math.cos(an) * r, 3), snap(y0 + h / 2 + Math.sin(an) * r * 0.6, 3), z, z); }
  }
  /* the lids slam: flat bars that curve as they close, so the corners meet first, like an eye */
  function lidsClose(c, t, g, rim) {
    var k = seg(t, T.slam, T.shut), G0 = 288, gap = G0 * (1 - ei(k)), curve = 1.25 * ei(k) + 0.0;
    if (t >= T.shut) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); var b = t - T.shut; if (b < 66) { c.fillStyle = rim; c.fillRect(0, 357, W, 3); } return; }
    c.fillStyle = '#000';
    for (var x = 0; x < W; x += g) {
      var nx = (x + g / 2 - 640) / 640, h = Math.max(0, gap * (1 - curve * nx * nx)); h = snap(h, g);
      c.fillStyle = '#000'; c.fillRect(x, 0, g, 360 - h); c.fillRect(x, 360 + h, g, 360 - h);
      if (h > 0) { c.fillStyle = rim; c.fillRect(x, 360 - h, g, g); c.fillRect(x, 360 + h - g, g, g); }
    }
  }

  /* ------------------------------------------------------------------ the sea: 2x grid for the look and falls 1-2, 3x grid in the eye (stage 3 onward) */
  function grid(t) { return t >= T.cut3 ? 3 : 2; }
  function sea(c, t, sh) {
    var stage = t < T.cut1 ? 0 : t < T.cut2 ? 1 : t < T.cut3 ? 2 : 3;
    var spd = 1 + 2.5 * ei(seg(t, T.fall, T.cut1)) + (stage === 1 || stage === 2 ? 1.5 : 0) + (stage === 3 ? 3 * (1 - eo(seg(t, T.cut3, T.cut3 + 1100))) : 0);
    var dx = sh[0], dy = sh[1];
    if (stage === 0) {
      c.drawImage(my.base, dx, dy, W, H);
      var fps = [16, 10, 6, 4];
      for (var r = 3; r >= 0; r--) { var fr = Math.floor((t / 1000) * fps[r] * spd) % 12; c.drawImage(my['ring' + r], fr * 640, 0, 640, 360, dx, dy, W, H); }
      var a = -2.3 + t / 9000, sx = 320 + Math.cos(a) * 262, sy = 184 + Math.sin(a) * 140, hd = (Math.round(((a + Math.PI / 2) * 180 / Math.PI) / 45) % 8 + 8) % 8;
      c.drawImage(my.ship, hd * 32, 0, 32, 32, snap(sx * 2 - 32 + dx, 2), snap(sy * 2 - 32 + dy, 2), 64, 64);
    } else if (stage < 3) {
      var fr2 = Math.floor((t / 1000) * 12 * spd) % 8; c.drawImage(my['fall' + stage], fr2 * 640, 0, 640, 360, dx, dy, W, H);
    } else {
      var fr3 = Math.floor((t / 1000) * 12 * Math.max(0.5, spd)) % 8; c.drawImage(my.fall3, fr3 * 640, 0, 640, 360, -320 + dx, -184 + dy, 1920, 1080);
    }
  }
  /* falling: focus lines rush OUT of the pupil (we drop toward it); denser and longer at each cut, which they hide */
  function fallSpecks(c, t) {
    if (t < T.fall - 200 || t > T.cut3 + 600) return;
    var g = grid(t), inten = seg(t, T.fall - 200, T.fall + 500) * (1 - seg(t, T.cut3 + 150, T.cut3 + 600)), burst = 0;
    [T.cut1, T.cut2, T.cut3].forEach(function (ct) { var b = 1 - Math.abs(t - ct) / 230; if (b > burst) burst = b; });
    var n = Math.floor(34 * inten + 70 * burst);
    for (var i = 0; i < n; i++) {
      var life = 420 - hash(i, 3) * 160, ph = ((t + hash(i, 1) * life) % life) / life, a = hash(i, 2) * 6.283 + Math.floor(t / 66) * 0.002;
      var r = 60 + Math.pow(ph, 1.8) * 760, len = 12 + Math.pow(ph, 1.5) * (60 + 220 * burst);
      c.fillStyle = hash(i, 4) > 0.5 ? FOAM : hash(i, 4) > 0.2 ? '#7FF3E6' : TEAL;
      var thick = ph > 0.55 ? g * 2 : g;
      for (var s = 0; s < len; s += g) c.fillRect(snap(640 + Math.cos(a) * (r + s), g), snap(368 + Math.sin(a) * (r + s) * 0.62, g), thick, g);
    }
  }
  /* the sea's eye: slit, flutter, snap; the lids are what is left of the black */
  function lidsOpen(c, t) {
    var Hc, hw;
    if (t < T.flutter) { Hc = eo(seg(t, T.slit, T.slit + 150)) * 48; if (t > T.slit + 150) Hc += (Math.floor(t / 66) & 1) ? 2 : 0; hw = 620; }
    else if (t < T.snap) { Hc = 48 - eo(seg(t, T.flutter, T.snap)) * 32; hw = 620; }
    else { var k = seg(t, T.snap, T.open); Hc = 16 + eback(k, 1.3) * 470; hw = 620 + eo(k) * 330; var k2 = seg(t, T.open, T.fall + 300); Hc += eo(k2) * 260; hw += eo(k2) * 400; }
    if (Hc >= 900) return;
    for (var x = 0; x < W; x += 2) {
      var nx = (x + 1 - 640) / hw, h = nx * nx < 1 ? Hc * Math.pow(1 - nx * nx, 0.75) : 0; h = snap(h, 2);
      c.fillStyle = '#000'; c.fillRect(x, 0, 2, 368 - h); c.fillRect(x, 368 + h, 2, H - 368 - h);
      if (h > 0) {
        c.fillStyle = TEAL; c.fillRect(x, 368 - h, 2, 2); c.fillRect(x, 368 + h - 2, 2, 2);
        if (Math.abs(nx + 0.05) < 0.3 && h > 6) { c.fillStyle = FOAM; c.fillRect(x, 368 - h, 2, 2); c.fillStyle = TEAL_D; c.fillRect(x, 368 - h - 2, 2, 2); }   // the wet glint on the upper lid
        if (Math.abs(nx - 0.12) < 0.16 && h > 6) { c.fillStyle = '#7FF3E6'; c.fillRect(x, 368 + h - 4, 2, 2); }
      }
    }
  }
  function pupil(c, t) {     // the pupil pins onto you: a black disc that contracts onto the maelstrom's own core
    var k = seg(t, T.snap + 266, T.open + 300); if (k <= 0 || k >= 1) return;
    var r = Math.max(14, 190 - eback(k, 1.2) * 172);
    for (var y = -r; y <= r; y += 2) { var hw = snap(Math.sqrt(Math.max(0, r * r - y * y)), 2); c.fillStyle = '#02040a'; c.fillRect(640 - hw, snap(368 + y, 2), hw * 2, 2); c.fillStyle = TEAL; c.fillRect(640 - hw - 4, snap(368 + y, 2), 4, 2); c.fillRect(640 + hw, snap(368 + y, 2), 4, 2); }
  }
  /* the chest in the eye (3x grid): it rises through the water line in the pupil, ripples spread */
  var CB = 432;
  function chest7(c, t, sh) {
    if (t < T.rise) return;
    var k = seg(t, T.rise, T.risen), rise = snap((1 - eback(k, 1.25)) * 216, 3), bob = t > T.risen ? (Math.floor(t / 500) % 2 ? 3 : 0) : 0;
    var bx = 640 + sh[0], wl = CB + sh[1], by = wl + rise - bob;
    // ripples on the water of the pupil
    for (var r = 0; r < 4; r++) {
      var ph = ((t - T.rise) / 1400 + r / 4) % 1, rr = 30 + ph * 230; if (t - T.rise < r * 350) continue;
      for (var a = 0; a < 6.283; a += 0.05) { var px = snap(bx + Math.cos(a) * rr, 3), py = snap(wl + Math.sin(a) * rr * 0.28, 3); if (py < wl - 3 && Math.abs(px - bx) < 115) continue; c.fillStyle = ph < 0.5 ? FOAM : '#7FF3E6'; if (ph < 0.85) c.fillRect(px, py, 3, 3); }
    }
    c.save(); c.beginPath(); c.rect(0, 0, W, wl); c.clip();
    c.drawImage(S0.chest('r2d', 7), bx - 120, by - 213, 240, 213); c.restore();
    // the breach: a skirt of foam at the water line while it rises, then a crown of spray
    if (k < 1) { for (var i = 0; i < 16; i++) { var w = 132 - Math.abs(i - 8) * 6; c.fillStyle = i % 2 ? FOAM : '#7FF3E6'; c.fillRect(snap(bx - w + i * 2, 3), wl - 3 - (i % 3) * 3, snap(w * 2 - i * 4, 3), 3); } }
    var s = seg(t, T.rise, T.rise + 650); if (s > 0 && s < 1) for (var j = 0; j < 36; j++) { var ang = Math.PI + 0.15 + hash(j, 1) * (Math.PI - 0.3), sp = 120 + hash(j, 2) * 260; c.fillStyle = j % 3 ? FOAM : '#7FF3E6'; c.fillRect(snap(bx + Math.cos(ang) * sp * s, 3), snap(wl + Math.sin(ang) * sp * s * 1.3 + 520 * s * s, 3), 6, 6); }
    // a slow orbit of foam motes once it stands
    var on = seg(t, T.risen - 200, T.risen + 400);
    for (var m = 0; m < Math.floor(22 * on); m++) { var an = m / 22 * 6.283 + t / 900, ro = 170 + (m % 3) * 9; var oy = wl - 100 + Math.sin(an) * ro * 0.3; if (Math.sin(an) < -0.2 && Math.abs(Math.cos(an) * ro) < 110) continue; c.fillStyle = m % 4 ? '#7FF3E6' : FOAM; c.fillRect(snap(bx + Math.cos(an) * ro, 3), snap(oy, 3), m % 5 ? 3 : 6, 3); }
  }
  /* CALAMITY: two waves crash in from the sides and freeze into the letters (3x grid) */
  function wordGeo() { var ww = B.word.w * 3, wh = B.word.h * 3; return { x: snap(640 - ww / 2, 3), y: 36 - B.word.y0 * 3, w: ww, h: wh, cap0: 36, cap1: 36 + (B.word.y1 - B.word.y0 + 1) * 3 }; }
  function word(c, t, sh) {
    if (t < T.waves) return;
    var G = wordGeo(), kk = seg(t, T.waves, T.impact), k = 0.12 * kk + 0.88 * kk * kk, fl = snap(-60 + k * (640 + 60), 3), fr = snap(W + 60 - k * (W + 60 - 640), 3);
    var x0 = G.x + sh[0], y0 = G.y + sh[1];
    var tmp = B.wtmp; tmp.x.globalCompositeOperation = 'source-over'; tmp.x.clearRect(0, 0, B.word.w, B.word.h);
    var off = Math.floor(t / 66) % 256; for (var q = -1; q < 3; q++) tmp.x.drawImage(B.pat, q * 256 - off, 0);
    tmp.x.globalCompositeOperation = 'destination-in'; tmp.x.drawImage(B.word.m, 0, 0);
    c.save(); c.beginPath(); if (t < T.impact) { c.rect(0, 0, fl, H); c.rect(fr, 0, W - fr, H); } else c.rect(0, 0, W, H); c.clip();
    c.drawImage(B.word.c, x0, y0, G.w, G.h); c.drawImage(tmp.c, x0, y0, G.w, G.h); c.restore();
    var top = -6 + sh[1], hgt = G.cap1 + 96;
    if (t < T.impact) { waveFront(c, fl, 1, top, hgt, t); waveFront(c, fr, -1, top, hgt, t); }
    // inside each wave the letters are already freezing out of the water (foam-bright), and stay bright a moment after the meet
    if (t < T.impact + 300) {
      var fade = t < T.impact ? 1 : 1 - seg(t, T.impact, T.impact + 300), fw = snap(230 * fade, 3);
      c.save(); c.beginPath(); if (t < T.impact) { c.rect(fl - fw, 0, fw + 30, H); c.rect(fr - 30, 0, fw + 30, H); } else c.rect(640 - fw * 2.4, 0, fw * 4.8, H); c.clip();
      c.drawImage(B.word.c, x0, y0, G.w, G.h); c.drawImage(B.wordFoam, x0, y0, G.w, G.h); c.restore();
    }
    // spray thrown ahead and up by the fronts; at the impact it FREEZES in the air and glitters
    var tf = Math.min(t, T.impact);
    for (var i = 0; i < 90; i++) {
      var side = i & 1 ? -1 : 1, born = T.waves + hash(i, 1) * (T.impact - T.waves - 40); if (tf < born) continue;
      var kq = seg(born, T.waves, T.impact), kb = 0.12 * kq + 0.88 * kq * kq, bx = side > 0 ? -60 + kb * 700 : W + 60 - kb * 700;
      var u = (tf - born) / 1000, px = bx + side * (80 + hash(i, 2) * 300) * u, py = top + 20 + hash(i, 3) * (hgt - 40) - (260 + hash(i, 4) * 320) * u + 700 * u * u;
      var drift = t > T.impact ? (t - T.impact) / 1000 * (6 + hash(i, 5) * 8) : 0;
      var tw = t > T.impact && ((Math.floor(t / 120) + i * 3) % 11 === 0);
      c.fillStyle = tw ? FOAM : i % 3 ? '#7FF3E6' : FOAM; var s = tw ? 6 : (i % 5 ? 3 : 6); c.fillRect(snap(px, 3), snap(py - drift, 3), s, s);
    }
  }
  function waveFront(c, fx, dir, top, hgt, t) {      // a breaking wave seen side-on: the face leans toward the centre, the lip throws spray, the back breaks into drops
    var slot = Math.floor(t / 66);
    for (var y = 0; y < hgt; y += 3) {
      var f = y / hgt, lean = 46 * Math.pow(1 - f, 2.2), lip = f < 0.07 ? 30 * (1 - f / 0.07) : 0;
      var e = fx + dir * (lean + lip) + ((Math.floor(y / 6) + slot) % 3 === 0 ? 3 * dir : 0);
      var bw = (f < 0.07 ? 60 + f * 900 : 150 + 50 * f) + hash(y, slot % 4) * 70 * (f > 0.1 ? 1 : 0);
      if (f > 0.78) bw *= Math.max(0.15, 1 - (f - 0.78) * 3.6) + hash(y, slot) * 0.2;
      var back = e - dir * bw;
      function span(a, b, col) { var x1 = snap(Math.min(a, b), 3), x2 = snap(Math.max(a, b), 3); c.fillStyle = col; c.fillRect(x1, top + y, x2 - x1, 3); }
      span(back, e, f < 0.07 ? '#7FF3E6' : NAVY_L);
      if (f >= 0.07) { span(e - dir * 54, e - dir * 21, TEAL); span(e - dir * 21, e - dir * 9, '#7FF3E6'); span(back, back + dir * 18, TEAL_D); }
      span(e - dir * 9, e, FOAM);
      if (f > 0.12 && ((y / 3 + slot * 2) % 9 === 0)) span(back + dir * 30, back + dir * 90, '#2A5C8A');
      // drops shed from the ragged back edge
      if (f > 0.15 && hash(y, slot) > 0.8) { c.fillStyle = TEAL; c.fillRect(snap(back - dir * (12 + hash(y, 9) * 40), 3), top + y + 6, 6, 6); }
    }
  }
  /* the luck returns, transformed: teal, cracked, its digits spilling down into the eye */
  function luckBack(c, t, sh) {
    if (t < T.luck) return;
    var G = B.gC, s = 'x311,040', w = strW(G, s);
    var k = (t - T.luck) / 560, lift = k < 0.12 ? -9 : k < 1 ? Math.sin((k - 0.12) / 0.88 * Math.PI) * 48 : 0;
    var yIn = t < T.luck + 180 ? (1 - eo(seg(t, T.luck, T.luck + 180))) * 180 : 0;
    var xx = snap(640 - w / 2 + sh[0], 3), y0 = snap(554 - lift + yIn + sh[1], 3);
    c.drawImage(B.labC.c, xx + 6, y0 - B.labC.h * 3 + 48, B.labC.w * 3, B.labC.h * 3);
    var x = xx; for (var i = 0; i < s.length; i++) { var g = G[s[i]]; c.drawImage(g.c, x - 12, y0, g.w * 3, g.h * 3); x += (g.adv + 1) * 3; }
    var gh = G['0'].h * 3; crackLine(c, [[w * .18, gh * .15], [w * .24, gh * .5], [w * .2, gh * .75]], xx, y0, NAVY, FOAM); crackLine(c, [[w * .7, gh * .1], [w * .66, gh * .45], [w * .76, gh * .62], [w * .74, gh * .9]], xx, y0, NAVY, FOAM);
    // the luck spills: drops of teal fall from the cracks, down off the frame into the sea
    var on = seg(t, T.luck + 500, T.luck + 900);
    for (var d = 0; d < Math.floor(14 * on); d++) {
      var per = 700 + hash(d, 1) * 500, ph = ((t + hash(d, 2) * per) % per) / per, dx0 = xx + 30 + hash(d, 3) * (w - 60);
      var py = y0 + gh - 12 + ph * ph * 260; c.fillStyle = d % 3 ? TEAL : '#7FF3E6'; c.fillRect(snap(dx0, 3), snap(py, 3), 6, ph < 0.2 ? 6 : 9);
    }
  }

  /* ------------------------------------------------------------------ the film */
  window.PIECE = {
    dur: T.dur,
    init: function (S) { S0 = S; },
    draw: function (c, t, S) {
      S0 = S;
      if (!baked) { if (pend === 0 && S.img('deck-sky')) bake(S); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; }
      c.imageSmoothingEnabled = false;
      if (t < T.shut) {               /* ---------------- MYTHICAL's peak, the surge, the held breath */
        var amp = t < T.surge ? ((t >= T.bolt1 && t < T.bolt1 + 160) || (t >= T.bolt2 && t < T.bolt2 + 160) ? 6 : 3) : (t < T.surge + 200 ? 9 : 0);
        var sh = amp ? [((Math.floor(t / 33) * 7) % 3 - 1) * amp, ((Math.floor(t / 33) * 5) % 3 - 1) * (amp > 3 ? 3 : 0)] : [0, 0];
        sh = [snap(sh[0], 3), snap(sh[1], 3)];
        if (t < T.surge && amp === 3 && (Math.floor(t / 100) % 3)) sh = [0, 0];
        world(c, t, sh);
        chest6(c, t, sh);
        var beat = t < T.surge ? Math.max(0, 1 - (t % 200) / 100) : 0;     // the pulse: 5 a second, STOPS dead at the surge
        c.globalAlpha = 0.7 + 0.3 * beat; c.drawImage(B.vig, 0, 0, 1281, 720); c.globalAlpha = 1;
        counter(c, t);
        S.letterbox(c, 0.2);
        if (t >= T.slam) lidsClose(c, t, 3, '#7a1430');
        return;
      }
      if (t < T.slit) {               /* ---------------- the black, the lamp, the seam */
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
        if (t < T.shut + 66) { c.fillStyle = '#5a0e22'; c.fillRect(0, 358, W, 3); }
        if (t >= T.pixel && t < T.line) {
          var e = t - T.pixel;
          if (e < 34) { c.fillStyle = TEAL; c.fillRect(640 - 40, 366, 80, 4); c.fillRect(638, 368 - 40, 4, 80); c.fillStyle = '#7FF3E6'; c.fillRect(640 - 16, 366, 32, 4); c.fillRect(638, 368 - 16, 4, 32); }
          var sz = e < 34 ? 10 : (Math.floor(e / 150) % 2 ? 6 : 8);
          c.fillStyle = TEAL; c.fillRect(640 - sz / 2 - 2, 368 - sz / 2 - 2, sz + 4, sz + 4); c.fillStyle = FOAM; c.fillRect(640 - sz / 2, 368 - sz / 2, sz, sz);
        }
        if (t >= T.line) {
          var kk = ei(seg(t, T.line, T.slit - 20)), hl = snap(6 + kk * 660, 2);
          c.fillStyle = TEAL_D; c.fillRect(640 - hl, 364, hl * 2, 8);
          c.fillStyle = TEAL; c.fillRect(640 - hl, 366, hl * 2, 4);
          c.fillStyle = FOAM; c.fillRect(snap(640 - hl * 0.8, 2), 366, snap(hl * 1.6, 2), 2);
        }
        return;
      }
      /* ---------------- the sea's eye, the fall, the arrival, the word */
      var shk = [0, 0];
      if (t >= T.impact && t < T.impact + 450) { var a2 = snap((1 - seg(t, T.impact, T.impact + 450)) * 12, 3); shk = [((Math.floor(t / 33)) % 2 ? a2 : -a2), snap(((Math.floor(t / 50)) % 2 ? a2 / 2 : -a2 / 2), 3)]; }
      if (t >= T.snap + 200 && t < T.snap + 266) {        // impact frame as the eye snaps wide: two-tone, inverted
        c.drawImage(B.stillTT, 0, 0, W, H); lidsOpen(c, t); return;
      }
      if (t >= T.impact && t < T.impact + 66) {           // the waves meet: two-tone, inverted
        var G = wordGeo(); c.drawImage(B.fall3TT, -320, -184, 1920, 1080); c.drawImage(B.chestTeal, 520, CB - 213, 240, 213);
        c.drawImage(B.wordNavy, G.x, G.y, G.w, G.h); return;
      }
      sea(c, t, shk);
      fallSpecks(c, t);
      pupil(c, t);
      chest7(c, t, shk);
      word(c, t, shk);
      luckBack(c, t, shk);
      if (t < T.fall + 1200) lidsOpen(c, t);
      if (t >= T.close) {             /* the sea's eye closes again, slowly (the loop) */
        var kc = ei(seg(t, T.close, T.dur - 150)), gap = (1 - kc) * 430;
        for (var x = 0; x < W; x += 3) { var nx = (x - 640) / 780, h = snap(Math.max(0, gap * (1 - 1.1 * nx * nx)), 3); c.fillStyle = '#000'; c.fillRect(x, 0, 3, 368 - h); c.fillRect(x, 368 + h, 3, H - 368 - h); if (h > 0) { c.fillStyle = TEAL; c.fillRect(x, 368 - h, 3, 3); c.fillRect(x, 368 + h - 3, 3, 3); } }
        if (t >= T.dur - 150) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }
      }
    }
  };
})();
