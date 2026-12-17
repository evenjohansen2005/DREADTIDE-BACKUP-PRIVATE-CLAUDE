/* f2 copy of army/b02/piece.js (credit: its soldier). Patched by make-parts.py. */
window.PARTS = window.PARTS || {};
/* b02 LEGENDARY: "THE SKY ANSWERS" (army round 2, Opus 5.5, 2026-12-16).
   The EPIC chest fires one gold signal flare into the dusk; the camera follows it UP; the clouds glow from inside and tear open;
   heaven's own ship, a golden galleon, sails out of the sun, answers the flare with a three-shot salute and lowers a crown on its
   anchor chain; the camera follows the crown DOWN; the ship lets go and leaves; the crown drops; LEGENDARY.
   ONE pixel size: every frame is drawn on one 320x180 art canvas (STAGE.shot(4)) and presented once at 4x.
   Everything is a pure function of t (seekable). All bakes happen in init. */
(function () {
  'use strict';
  var W = 320, H = 180, K = 4;
  var T = {
    charge: 250, flare: 950, tiltUpA: 1000, tiltUpB: 1950, cloudHit: 1980, beat1: 2230, beat2: 2390,
    pinch: 2470, open: 2600, openEnd: 3200, shipA: 2770, shipB: 3770,
    shots: [3870, 4220, 4470], crownA: 4720, tiltDnA: 5020, tiltDnB: 6220, release: 6620, shipGoA: 6620, shipGoB: 7070,
    drop: 7020, contact: 7160, word: 7230, wordLand: 7390, fadeA: 10220, dur: 10570
  };
  var SUNX = 160, SUNY = -64, CAMUP = -124, CHESTX = 160, CHESTB = 170;
  var C = { out: '#3A1A06', cream: '#FFF1C2', gold: '#FFD23C', deep: '#D9962B', brown: '#A65A14', dark: '#2A1206' };
  var B = {}; /* baked */

  /* ---------- helpers ---------- */
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function eo2(k) { return 1 - (1 - k) * (1 - k); }
  function ei(k) { return k * k * k; }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function eback(k, s) { s = s || 1.8; k = k - 1; return 1 + (s + 1) * k * k * k + s * k * k; }
  function R(v) { return Math.round(v); }
  function hsh(i, j) { var x = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) | 0; x = Math.imul(x ^ x >>> 13, 1274126177); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function rect(x, X, Y, w, h, col) { x.fillStyle = col; x.fillRect(R(X), R(Y), R(w), R(h)); }
  function disc(x, cx, cy, r, col) {
    if (r <= 0) return; x.fillStyle = col; cx = R(cx); cy = R(cy); var Rr = Math.ceil(r);
    for (var dy = -Rr; dy <= Rr; dy++) { var q = r * r - dy * dy; if (q < 0) continue; var w = Math.floor(Math.sqrt(q) + 0.35); x.fillRect(cx - w, cy + dy, 2 * w + 1, 1); }
  }
  function ellipse(x, cx, cy, rx, ry, col) {
    x.fillStyle = col; cx = R(cx); cy = R(cy);
    for (var dy = -ry; dy <= ry; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q < 0) continue; var w = Math.floor(rx * Math.sqrt(q) + 0.35); x.fillRect(cx - w, cy + dy, 2 * w + 1, 1); }
  }
  function poly(x, p, col) { /* hard-pixel scanline fill, p = [x0,y0,x1,y1,...] */
    if (col) x.fillStyle = col; var n = p.length / 2, y0 = 1e9, y1 = -1e9, i;
    for (i = 0; i < n; i++) { y0 = Math.min(y0, p[2 * i + 1]); y1 = Math.max(y1, p[2 * i + 1]); }
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      var yc = y + 0.5, xs = [];
      for (i = 0; i < n; i++) { var j = (i + 1) % n, ax = p[2 * i], ay = p[2 * i + 1], bx = p[2 * j], by = p[2 * j + 1]; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) * (bx - ax) / (by - ay)); }
      xs.sort(function (a, b) { return a - b; });
      for (var k = 0; k + 1 < xs.length; k += 2) { var a = R(xs[k]), b = R(xs[k + 1]); if (b > a) x.fillRect(a, y, b - a, 1); }
    }
  }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  /* add a 1 px outline (4-neighbour) around opaque pixels; optional rim colour on pixels whose upper neighbour is empty */
  function finish(c, outCol, rimCol, rimSides) {
    var x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), s = d.data, m = new Uint8Array(w * h), i, X, Y;
    for (i = 0; i < w * h; i++) m[i] = s[i * 4 + 3] > 110 ? 1 : 0;
    for (i = 0; i < w * h; i++) if (!m[i]) s[i * 4 + 3] = 0; else s[i * 4 + 3] = 255;
    function M(X, Y) { return X >= 0 && Y >= 0 && X < w && Y < h && m[Y * w + X]; }
    function put(i, col) { var q = hex(col); s[i * 4] = q[0]; s[i * 4 + 1] = q[1]; s[i * 4 + 2] = q[2]; s[i * 4 + 3] = 255; }
    if (rimCol) for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) if (M(X, Y) && (!M(X, Y - 1) || (rimSides && (!M(X - 1, Y) || !M(X + 1, Y))))) put(Y * w + X, rimCol);
    if (outCol) for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) if (!M(X, Y) && (M(X - 1, Y) || M(X + 1, Y) || M(X, Y - 1) || M(X, Y + 1))) put(Y * w + X, outCol);
    x.putImageData(d, 0, 0); return c;
  }
  function tinted(src, col, a, op) { var c = cv(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = op || 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
  function fromMap(rows, pal) { var c = cv(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach(function (r, y) { for (var X = 0; X < r.length; X++) { var ch = r[X]; if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(X, y, 1, 1); } } }); return c; }
  function bands(x, y0, y1, cols, x0, x1) { /* vertical bands with a 2-row checker dither between them */
    x0 = x0 == null ? -8 : x0; x1 = x1 == null ? W + 8 : x1; var n = cols.length, hgt = (y1 - y0) / n;
    for (var i = 0; i < n; i++) { var a = R(y0 + i * hgt), b = R(y0 + (i + 1) * hgt); x.fillStyle = cols[i]; x.fillRect(x0, a, x1 - x0, b - a);
      if (i + 1 < n) { x.fillStyle = cols[i + 1]; for (var yy = b - 2; yy < b; yy++) for (var xx = x0 + ((yy & 1) ? 1 : 0); xx < x1; xx += 2) x.fillRect(xx, yy, 1, 1); } }
  }

  /* ---------- bakes ---------- */
  function bakeCloud(w, h, seed, pal) { /* a cumulus puff cluster: shadow, body, lit top (pal = [shadow, body, light, rim]) */
    var c = cv(w, h), x = c.getContext('2d'), n = Math.max(4, R(w / 9)), puffs = [];
    for (var i = 0; i < n; i++) { var u = (i + 0.5) / n, r = (h * 0.30) * (0.65 + 0.7 * Math.sin(u * Math.PI)) * (0.8 + 0.4 * hsh(seed, i)); puffs.push([R(w * 0.08 + u * w * 0.84), R(h - r - 3 - hsh(seed, i + 40) * 3), r]); }
    puffs.forEach(function (p) { disc(x, p[0], p[1] + 2, p[2], pal[0]); });
    rect(x, w * 0.1, h - 6, w * 0.8, 3, pal[0]);
    puffs.forEach(function (p) { disc(x, p[0], p[1], p[2] - 1, pal[1]); });
    puffs.forEach(function (p) { disc(x, p[0] - 1, p[1] - R(p[2] * 0.35), p[2] * 0.55, pal[2]); });
    if (pal[3]) finish(c, null, pal[3]); return c;
  }
  function bakeSkyLayers() {
    /* dusk deck view background (world y 0..180) */
    var d = cv(W + 16, H), x = d.getContext('2d');
    bands(x, 0, 112, ['#2A1E46', '#33224E', '#3F2758', '#552D64', '#6E366C', '#8A4270', '#B05A6E', '#D27A68'], 0, W + 16);
    for (var i = 0; i < 40; i++) { var sx = R(hsh(i, 9) * (W + 16)), sy = R(hsh(i, 10) * 50); rect(x, sx, sy, 1, 1, hsh(i, 11) < 0.3 ? '#FFF1C2' : '#8A7AB0'); }
    B.duskSky = d;
    /* heaven sky: world y -260..112, 372 rows; sun halo baked in */
    var hv = cv(W + 16, 380), y = hv.getContext('2d');
    bands(y, 0, 380, ['#A84A6C', '#BC5868', '#CE6862', '#DE785A', '#EA8A54', '#F49E54', '#FBB45A', '#FFC462', '#FFCA6A', '#FCBC62', '#F6AA5A', '#F09A54', '#E8884E', '#DE7A4C'], 0, W + 16);
    B.heaven = hv; B.heavenTop = -268; /* row 0 of B.heaven is world y -268 */
    /* sea strips */
    B.seaDusk = bakeSea(['#4A3460', '#3E2C54'], '#7A5A8A', '#E08A5A');
    B.seaGold = bakeSea(['#C86E3E', '#A8583A'], '#F2B060', '#FFF1C2');
    /* deck planks (world y 124..180) */
    B.deckDusk = bakeDeck(['#6E4630', '#5E3A28', '#4A2C20', '#2E1A14', '#8A5A3C']);
    B.deckGold = bakeDeck(['#B06A34', '#9A5A2C', '#7A4220', '#3E200E', '#E8A050']);
    /* clouds */
    B.duskClouds = []; B.goldClouds = []; B.farClouds = [];
    for (var k = 0; k < 6; k++) {
      B.duskClouds.push(bakeCloud(60 + R(hsh(k, 1) * 50), 30 + R(hsh(k, 2) * 10), k + 10, ['#2E2448', '#45335E', '#5E4474', '#C06A78']));
      B.goldClouds.push(bakeCloud(56 + R(hsh(k, 3) * 56), 26 + R(hsh(k, 4) * 12), k + 30, ['#D9845A', '#F6B878', '#FFE2A6', '#FFF1C2']));
      B.farClouds.push(bakeCloud(40 + R(hsh(k, 5) * 30), 16 + R(hsh(k, 6) * 6), k + 50, ['#F0A066', '#F8C488', '#FFDCA0', null]));
    }
    /* the dusk cloud ceiling (world y -260..8): a flat underside of lumps; this is what the flare hits and what tears open */
    var cc = cv(W + 64, 270), z = cc.getContext('2d'); B.ceilTop = -262;
    rect(z, 0, 0, W + 64, 236, '#3A2B54');
    for (i = 0; i < 70; i++) disc(z, hsh(i, 21) * (W + 64), 20 + hsh(i, 22) * 200, 8 + hsh(i, 23) * 14, hsh(i, 24) < 0.5 ? '#45335E' : '#33264C');
    for (i = 0; i < 26; i++) { var px = i * 15 + hsh(i, 25) * 6, pr = 9 + hsh(i, 26) * 8, py = 236 + hsh(i, 27) * 10; disc(z, px, py + 3, pr, '#2A1F40'); disc(z, px, py, pr - 1, '#45335E'); }
    for (i = 0; i < 26; i++) { var qx = i * 15 + 7 + hsh(i, 28) * 6; rect(z, qx - 5, 244 + hsh(i, 29) * 10, 10, 1, '#C06A78'); }
    B.ceil = cc;
    /* puffs flung by the tearing hole */
    B.rimPuffs = []; for (k = 0; k < 4; k++) B.rimPuffs.push(bakeCloud(26 + k * 6, 16 + k * 2, k + 70, ['#2E2448', '#45335E', '#FFD23C', '#FFF1C2']));
  }
  function bakeSea(base, line, glint) {
    var c = cv(W + 16, 14), x = c.getContext('2d'); rect(x, 0, 0, W + 16, 7, base[0]); rect(x, 0, 7, W + 16, 7, base[1]);
    for (var i = 0; i < 46; i++) rect(x, hsh(i, 31) * (W + 16), hsh(i, 32) * 13, 3 + hsh(i, 33) * 8, 1, hsh(i, 34) < 0.25 ? glint : line);
    return c;
  }
  function bakeDeck(p) { /* p = [plank, plank2, seam, rail dark, rail light] */
    var c = cv(W + 16, 60), x = c.getContext('2d');
    rect(x, 0, 0, W + 16, 3, p[4]); rect(x, 0, 3, W + 16, 4, p[3]);
    for (var i = 0; i < W + 16; i += 14) rect(x, i, 0, 3, 7, p[3]);
    for (var r = 0; r < 7; r++) { var y0 = 7 + r * 8; rect(x, 0, y0, W + 16, 8, r % 2 ? p[0] : p[1]); rect(x, 0, y0 + 7, W + 16, 1, p[2]);
      for (var j = 0; j < 6; j++) rect(x, (hsh(r, j + 40) * (W + 16)) | 0, y0, 1, 7, p[2]); }
    return c;
  }
  function bakeGalleon() { /* heaven's ship: bow LEFT (it sails left), gold hull, cream sails, dark outline. Local 160x112. Two flag frames. */
    /* every part is baked on its own canvas and outlined, then stacked: masts, sails, hull, flags (so the parts read apart) */
    var OX = 4, OY = 4, SW = 168, SH = 118;
    function part(fn) { var c = cv(SW, SH), x = c.getContext('2d'); fn(x, function (pts, col) { poly(x, pts.map(function (v, i) { return v + (i % 2 ? OY : OX); }), col); }, function (X, Y, w, h, col) { rect(x, X + OX, Y + OY, w, h, col); }); return finish(c, C.out); }
    var masts = part(function (x, P, Rc) {
      [[46, 14], [84, 0], [124, 20]].forEach(function (m) { Rc(m[0] - 1, m[1], 3, 76 - m[1], '#6A3414'); Rc(m[0] - 1, m[1], 1, 76 - m[1], '#9A5A24'); });
      P([22, 66, 24, 69, 2, 54, 1, 52], '#6A3414');
    });
    var jib = part(function (x, P) { P([44, 18, 6, 53, 40, 62], C.cream); P([44, 18, 30, 60, 40, 62], '#FFDD98'); });
    function sailPart(mx, top, h, w) { return part(function (x, P, Rc) {
      for (var r = 0; r < h; r++) { var b = R(5 * Math.sin(Math.PI * (r + 0.5) / h)), x0 = mx - w / 2 - b;
        Rc(x0, top + r, w, 1, '#FFF1C2'); Rc(x0 + R(w * 0.6), top + r, w - R(w * 0.6), 1, '#FFDD98'); Rc(x0 + R(w * 0.84), top + r, w - R(w * 0.84), 1, '#F2B860');
        if (r >= h - 2) Rc(x0, top + r, w, 1, '#E8A050');
        Rc(x0 + R(w * 0.33), top + r, 1, 1, '#F6D696'); }
      /* a gold sun emblem on the big main sail */
      if (w >= 40) { disc(x, mx - 5 + OX, top + h / 2 + OY, 6, C.gold); disc(x, mx - 5 + OX, top + h / 2 + OY, 3, '#FFE58A'); }
    }); }
    function yard(mx, top, w) { return part(function (x, P, Rc) { Rc(mx - w / 2 - 3, top - 2, w + 6, 2, '#6A3414'); }); }
    var sails = [sailPart(124, 28, 14, 22), sailPart(124, 46, 11, 26), sailPart(46, 22, 18, 26), sailPart(46, 44, 20, 32), sailPart(84, 8, 22, 30), sailPart(84, 34, 26, 42)];
    var yards = [yard(124, 28, 22), yard(124, 46, 26), yard(46, 22, 26), yard(46, 44, 32), yard(84, 8, 30), yard(84, 34, 42)];
    var hull = part(function (x, P, Rc) {
      P([10, 64, 22, 68, 40, 74, 116, 72, 118, 58, 150, 54, 156, 62, 150, 82, 136, 100, 46, 102, 26, 92, 14, 78], '#6A3414');
      x.globalCompositeOperation = 'source-atop';
      rect(x, 0, 0, SW, 76 + OY, '#8A4A1C');
      rect(x, 0, 94 + OY, SW, 30, '#4A220C');
      rect(x, 0, 75 + OY, SW, 3, C.gold); rect(x, 0, 75 + OY, SW, 1, C.cream);
      rect(x, 0, 89 + OY, SW, 2, C.gold);
      rect(x, 0, 58 + OY, SW, 2, C.gold);
      for (var g = 0; g < 8; g++) { var gx = 36 + g * 12 + OX; rect(x, gx, 80 + OY, 5, 5, '#2A1206'); rect(x, gx + 1, 81 + OY, 3, 3, '#FFB43C'); rect(x, gx + 1, 81 + OY, 1, 1, C.cream); }
      for (g = 0; g < 4; g++) { rect(x, 124 + g * 6 + OX, 63 + OY, 4, 5, '#2A1206'); rect(x, 125 + g * 6 + OX, 64 + OY, 2, 3, '#FFE58A'); }
      for (g = 0; g < 14; g++) rect(x, 20 + g * 9 + OX, 92 + OY, 4, 1, '#C8781E');
      x.globalCompositeOperation = 'source-over';
      for (g = 0; g < 11; g++) Rc(42 + g * 7, 69, 2, 4, C.gold);
      disc(x, 141 + OX, 72 + OY, 5, C.gold); disc(x, 141 + OX, 72 + OY, 3, C.cream);
      /* figurehead: a gold star on the bow */
      P([12, 62, 15, 58, 18, 62, 15, 66], C.gold);
    });
    B.ship = [];
    for (var f = 0; f < 2; f++) {
      var flags = part(function (x, P) { [[46, 14, 12], [84, 0, 20], [124, 20, 10]].forEach(function (m, i) { var tipY = m[1] + 3 + ((f + i) % 2 ? 2 : -1); P([m[0] + 1, m[1], m[0] + 1 + m[2], tipY, m[0] + 1, m[1] + 6], C.gold); }); });
      var c = cv(SW, SH), x = c.getContext('2d');
      x.drawImage(masts, 0, 0); x.drawImage(jib, 0, 0);
      sails.forEach(function (s) { x.drawImage(s, 0, 0); }); yards.forEach(function (s) { x.drawImage(s, 0, 0); });
      x.drawImage(hull, 0, 0); x.drawImage(flags, 0, 0);
      B.ship.push(c);
    }
    /* the far, small ship for the exit: a 1/3 copy, as a warm silhouette with a gold rim */
    var sm = cv(58, 42), sx = sm.getContext('2d'); sx.imageSmoothingEnabled = false; sx.drawImage(B.ship[0], 0, 0, SW, SH, 1, 1, 56, 39);
    B.shipFar = finish(tinted(sm, '#7A3A2A', 1, 'source-in'), null, '#FFD23C');
    B.shipPorts = []; for (var g2 = 0; g2 < 8; g2++) B.shipPorts.push([36 + g2 * 12 + 2 + OX, 82 + OY]);
  }
  function bakeCrown() {
    var c = cv(29, 23), x = c.getContext('2d'), ox = 2, oy = 2;
    function P(pts, col) { poly(x, pts.map(function (v, i) { return v + (i % 2 ? oy : ox); }), col); }
    var tips = [[2, 5], [7, 8], [12, 0], [17, 8], [22, 5]];
    tips.forEach(function (q, i) { var hw = i === 2 ? 5 : 4; P([q[0] - hw + 0.5, 12, q[0] + 0.5, q[1], q[0] + hw + 0.5, 12], C.gold); });
    rect(x, 0 + ox, 11 + oy, 25, 8, C.gold);
    x.globalCompositeOperation = 'source-atop';
    rect(x, 0, 11 + oy, 29, 1, C.cream); rect(x, 0, 17 + oy, 29, 1, C.deep); rect(x, 0, 18 + oy, 29, 2, C.brown);
    tips.forEach(function (q) { rect(x, q[0] + ox, q[1] + oy + 2, 1, 6, C.cream); rect(x, q[0] + ox + 2, q[1] + oy + 4, 2, 6, C.deep); });
    x.globalCompositeOperation = 'source-over';
    tips.forEach(function (q) { disc(x, q[0] + ox, q[1] + oy, 1.2, C.cream); });
    for (var s = 2; s < 25; s += 4) rect(x, s + ox, 14 + oy, 2, 2, C.brown);
    disc(x, 12 + ox, 14 + oy, 2.3, C.deep); disc(x, 12 + ox, 14 + oy, 1.4, C.cream);
    finish(c, C.out); B.crown = c;
    B.crownSil = tinted(c, C.dark, 1, 'source-in'); B.crownSilC = tinted(c, C.cream, 1, 'source-in');
  }
  function bakeCrew() { /* the crew on deck as silhouettes lit from above (rim), 18x28 art = 72x112 screen */
    var stand = ['......XXXXXX......', '....XXXXXXXXXX....', '..XXXXXXXXXXXXXX..', '......XXXXXX......', '......XXXXXX......', '......XXXXXX......', '......XXXXXX......', '.......XXXX.......', '....XXXXXXXXXX....', '...XXXXXXXXXXXX...', '..XXXXXXXXXXXXXX..', '..XXXXXXXXXXXXXX..', '..XXX.XXXXXX.XXX..', '..XXX.XXXXXX.XXX..', '..XXX.XXXXXX.XXX..', '..XXX.XXXXXX.XXX..', '..XXX.XXXXXX.XXX..', '..XX..XXXXXX..XX..', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '....XXXX..XXXX....', '....XXXX..XXXX....'];
    var point = ['..............XX..', '......XXXXXX.XXX..', '....XXXXXXXXXXX...', '..XXXXXXXXXXXXXX..', '......XXXXXXXX....', '......XXXXXXXX....', '......XXXXXX.XX...', '.......XXXX..XX...', '....XXXXXXXXXXX...', '...XXXXXXXXXXX....', '..XXXXXXXXXXX.....', '..XXXXXXXXXX......', '..XXX.XXXXXX......', '..XXX.XXXXXX......', '..XXX.XXXXXX......', '..XXX.XXXXXX......', '..XXX.XXXXXX......', '..XX..XXXXXX......', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '....XXXX..XXXX....', '....XXXX..XXXX....'];
    var cheer = ['.XX............XX.', '.XXX..XXXXXX..XXX.', '..XX.XXXXXXXX.XX..', '..XXXXXXXXXXXXXX..', '...XX.XXXXXX.XX...', '...XX.XXXXXX.XX...', '...XX.XXXXXX.XX...', '...XXX.XXXX.XXX...', '....XXXXXXXXXX....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXXXXXXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '.....XXX..XXX.....', '....XXXX..XXXX....', '....XXXX..XXXX....'];
    var pal = { X: '#1E0E08' };
    B.crew = {};
    [['stand', stand], ['point', point], ['cheer', cheer]].forEach(function (q) {
      B.crew[q[0] + 'Dusk'] = finish(fromMap(q[1], pal), null, '#B05A6E');
      B.crew[q[0] + 'Gold'] = finish(fromMap(q[1], pal), null, C.gold, true);
    });
  }
  function bakeChests(S) {
    var e = S.chest('r2d', 4), l = S.chest('r2d', 5);
    B.epic = e; B.leg = l;
    B.epicLit = tinted(e, C.gold, 0.28);
    B.epicGlow = tinted(e, C.cream, 0.55);
    B.legSil = tinted(l, C.dark, 1, 'source-in'); B.legSilC = tinted(l, C.cream, 1, 'source-in');
    B.epicSil = tinted(e, C.dark, 1, 'source-in');
  }
  function bakeWord() {
    var c = cv(170, 40), x = c.getContext('2d');
    x.font = "34px 'Jersey 25'"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('LEGENDARY', 85, 21);
    var d = x.getImageData(0, 0, 170, 40), s = d.data, w = 170, h = 40, m = new Uint8Array(w * h), i, X, Y, top = 99, bot = 0;
    for (i = 0; i < w * h; i++) { m[i] = s[i * 4 + 3] > 110 ? 1 : 0; if (m[i]) { top = Math.min(top, (i / w) | 0); bot = Math.max(bot, (i / w) | 0); } }
    var ramp = ['#FFF1C2', '#FFE58A', '#FFD23C', '#FFD23C', '#F7B52C', '#E8921E', '#C86A16'];
    function M(X, Y) { return X >= 0 && Y >= 0 && X < w && Y < h && m[Y * w + X]; }
    function put(i, col) { var q = hex(col); s[i * 4] = q[0]; s[i * 4 + 1] = q[1]; s[i * 4 + 2] = q[2]; s[i * 4 + 3] = 255; }
    for (i = 0; i < w * h; i++) s[i * 4 + 3] = 0;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) if (M(X, Y)) put(Y * w + X, ramp[Math.min(6, Math.floor((Y - top) / (bot - top + 1) * 7))]);
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) if (!M(X, Y) && M(X, Y - 1)) put(Y * w + X, '#8A3E0E');
    x.putImageData(d, 0, 0);
    /* a 2 px dark outline */
    for (var pass = 0; pass < 2; pass++) finish(c, '#2A0E06');
    B.word = c;
    /* shine: a cream band clipped to the word, 14 frames */
    B.wordShine = [];
    for (var f = 0; f < 14; f++) { var sc = cv(170, 40), sx = sc.getContext('2d'); var bx = -20 + f * 15;
      poly(sx, [bx, 0, bx + 8, 0, bx - 6, 40, bx - 14, 40], '#FFF8E0'); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(tinted(c, '#000', 1, 'source-in'), 0, 0);
      /* keep only where the word is gold (not outline): mask by the original fill */
      B.wordShine.push(sc); }
    B.wordMask = (function () { var mc = cv(170, 40), mx = mc.getContext('2d'), md = mx.createImageData(170, 40); for (var j = 0; j < w * h; j++) if (m[j]) { md.data[j * 4 + 3] = 255; } mx.putImageData(md, 0, 0); return mc; })();
    B.wordShine = B.wordShine.map(function (sc) { var sx = sc.getContext('2d'); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(B.wordMask, 0, 0); return sc; });
  }

  /* ---------- per-frame parts ---------- */
  function camAt(t) {
    if (t < T.tiltUpA) return 0;
    if (t < T.tiltUpB) return R(CAMUP * eio(seg(t, T.tiltUpA, T.tiltUpB)));
    if (t < T.tiltDnA) return CAMUP;
    if (t < T.tiltDnB) return R(CAMUP * (1 - eio(seg(t, T.tiltDnA, T.tiltDnB))));
    return 0;
  }
  function holeR(t) {
    if (t < T.cloudHit) return 0;
    if (t < T.pinch) return 4 + (t > T.beat1 && t < T.beat1 + 90 ? 2 : 0) + (t > T.beat2 && t < T.beat2 + 90 ? 3 : 0);
    if (t < T.open) return 2;
    /* two stages: the tear (a slow gold-rimmed rip), then the burst */
    return 2 + 30 * eo(seg(t, T.open, T.open + 220)) + 330 * eio(seg(t, T.open + 160, T.openEnd));
  }
  function lumpy(hx, hy, r, sd) { var pts = []; for (var i = 0; i < 44; i++) { var a = i / 44 * Math.PI * 2, k = 1 + 0.14 * Math.sin(3 * a + sd) + 0.08 * Math.sin(7 * a + 2 * sd) + 0.05 * Math.sin(13 * a + sd); pts.push(hx + Math.cos(a) * r * k, hy + Math.sin(a) * r * k * 0.62); } return pts; }
  function heavenOn(t) { return t >= T.open; }
  function drawSky(x, t, cam) {
    if (t >= T.openEnd) { drawHeaven(x, t, cam); return; }
    rect(x, -8, -8, W + 16, H + 16, '#2A1E46');
    x.drawImage(B.duskSky, -8, 0 - cam);
  }
  function clipHole(x, t, cam) { /* until the sky is fully open, heaven exists only inside the hole */
    var r = holeR(t) + 14; x.save(); x.beginPath(); x.ellipse(SUNX, SUNY - cam, r, r * 0.8, 0, 0, Math.PI * 2); x.clip();
  }
  function drawHeaven(x, t, cam) {
    x.drawImage(B.heaven, -8, B.heavenTop - cam);
    /* sun halo and rays */
    var sx = SUNX, sy = SUNY - cam;
    var rot = Math.floor(t / 90) * 0.012;
    x.globalAlpha = 0.28; x.fillStyle = '#FFF1C2';
    for (var i = 0; i < 14; i++) { var a = rot + i * Math.PI * 2 / 14, b = a + 0.11; poly(x, [sx, sy, sx + Math.cos(a) * 420, sy + Math.sin(a) * 420, sx + Math.cos(b) * 420, sy + Math.sin(b) * 420]); }
    x.globalAlpha = 1;
    disc(x, sx, sy, 72, '#FFD47A'); disc(x, sx, sy, 56, '#FFDC8C'); disc(x, sx, sy, 42, '#FFE6A6'); disc(x, sx, sy, 32, C.cream);
    /* far cloud islands (parallax 0.7) */
    var p = 0.7;
    [[18, -8, 0], [96, -14, 1], [232, -6, 2], [300, -18, 3], [168, -30, 4]].forEach(function (q) { x.drawImage(B.farClouds[q[2]], R(q[0] - 20 + Math.sin(t / 2400 + q[2]) * 2), R(q[1] - cam * p)); });
  }
  function drawCeiling(x, t, cam, L) { /* the dusk cloud ceiling, drawn into its own layer canvas so the hole can be cut */
    var r = holeR(t); if (r > 330) return;
    var lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.clearRect(0, 0, L.width, L.height);
    lc.drawImage(B.ceil, -32 + 8, B.ceilTop - cam + 8);
    var hx = SUNX + 8, hy = SUNY - cam + 8;
    /* inner glow: the flare lights the clouds from inside */
    if (t >= T.cloudHit) {
      var g = eo(seg(t, T.cloudHit, T.cloudHit + 380)), gb = (t > T.beat1 && t < T.beat1 + 120 ? 10 : 0) + (t > T.beat2 && t < T.beat2 + 120 ? 16 : 0);
      if (t >= T.open) g = 1, gb = 24;
      lc.globalCompositeOperation = 'source-atop';
      [[0.3, 24 + 56 * g + gb * 2, '#C86A78'], [0.4, 12 + 30 * g + gb * 1.5, '#F0A060'], [0.85, 5 + 12 * g + gb, '#FFD23C']].forEach(function (q, j) {
        lc.globalAlpha = q[0]; poly(lc, lumpy(hx, hy, q[1], j + 1), q[2]); });
      lc.globalAlpha = 1;
    }
    if (r > 0) {
      var pts = [], pr = [], prc = [], n = 44;
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, k = 1 + 0.12 * Math.sin(3 * a + 1) + 0.07 * Math.sin(7 * a + 2) + 0.05 * Math.sin(13 * a);
        var rr = r * k; pts.push(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr * 0.8); pr.push(hx + Math.cos(a) * (rr + 5), hy + Math.sin(a) * (rr + 5) * 0.8); prc.push(hx + Math.cos(a) * (rr + 2), hy + Math.sin(a) * (rr + 2) * 0.8); }
      lc.globalCompositeOperation = 'source-atop'; poly(lc, pr, C.gold); poly(lc, prc, C.cream);
      lc.globalCompositeOperation = 'destination-out'; poly(lc, pts, '#000');
      lc.globalCompositeOperation = 'source-over';
      /* puffs flung outward with the rim */
      if (t >= T.open && r > 24) {
        for (i = 0; i < 18; i++) { var a2 = i / 18 * Math.PI * 2 + 0.2, rr2 = r * 1.05 + 6 + hsh(i, 61) * 10, pf = B.rimPuffs[i % 4];
          lc.drawImage(pf, R(hx + Math.cos(a2) * rr2 - pf.width / 2), R(hy + Math.sin(a2) * rr2 * 0.8 - pf.height / 2)); }
      }
    }
    x.drawImage(L, -8, -8);
  }
  function shipPos(t) { /* top-left of the ship in world coords */
    var gx = SUNX - 88, gy = -88;
    if (t < T.shipA) return null;
    gx = 360 - (360 - gx) * eo(seg(t, T.shipA, T.shipB));
    gy += R(Math.sin(t / 380) * 1);
    T.shots.forEach(function (s) { if (t >= s && t < s + 70) gx += 2; });
    if (t >= T.shipGoA) { var k = seg(t, T.shipGoA, T.shipGoB); gy -= 220 * ei(k); gx -= 40 * ei(k); }
    return [R(gx), gy];
  }
  function drawShip(x, t, cam) { var p = shipPos(t); if (!p) return null; var im = B.ship[Math.floor(t / 260) % 2]; x.drawImage(im, p[0], p[1] - cam); return p; }
  function drawFarShip(x, t, cam) { /* the guest leaves ON SCREEN: small, high, sailing into the light */
    if (t < 7670 || t > 10300) return; var k = seg(t, 7670, 10070);
    x.drawImage(B.shipFar, R(250 + 100 * eio(k)), R(6 + 22 * Math.sin(k * Math.PI) + Math.sin(t / 300)) - cam);
  }
  function drawNearClouds(x, t, cam, partial) {
    if (!heavenOn(t) && !partial) return;
    var part = seg(t, 7470, 9170);
    [[-30, -10, 0, -1], [30, 2, 1, -1], [104, -4, 2, -1], [178, 4, 3, 1], [236, -6, 4, 1], [290, 0, 5, 1]].forEach(function (q) {
      x.drawImage(B.goldClouds[q[2]], R(q[0] + Math.sin(t / 1800 + q[2]) * 2 + q[3] * 120 * eio(part)), R(q[1] - cam - 40 * eio(part)));
    });
  }
  function drawSeaDeck(x, t, cam) {
    var gold = heavenOn(t);
    x.drawImage(gold ? B.seaGold : B.seaDusk, -8, 112 - cam);
    x.drawImage(gold ? B.deckGold : B.deckDusk, -8, 124 - cam);
  }
  function drawCrew(x, t, cam) {
    var gold = heavenOn(t), suf = gold ? 'Gold' : 'Dusk';
    var people = [[22, 0], [54, 1], [276, 2]];
    people.forEach(function (q) {
      var pose = 'stand', hop = 0;
      if (t >= T.flare + 120 && t < T.contact) pose = q[1] === 1 ? 'point' : 'stand';
      if (t >= T.contact + 60) { pose = 'cheer'; var ph = Math.floor((t - T.contact + q[1] * 110) / 220) % 2; hop = ph ? 2 : 0; }
      var im = B.crew[pose + suf]; var bx = q[0];
      if (q[1] === 2) { x.save(); x.translate(R(bx) * 2 + im.width, 0); x.scale(-1, 1); x.drawImage(im, R(bx), 158 - im.height - hop - cam); x.restore(); }
      else x.drawImage(im, R(bx), 158 - im.height - hop - cam);
    });
  }
  function drawChest(x, t, cam) {
    var crowned = t >= T.contact + 67;
    var im = crowned ? B.leg : B.epic;
    var jit = 0, sq = 0;
    if (t >= T.charge && t < T.flare) { var k = seg(t, T.charge, T.flare); jit = (Math.floor(t / 50) % 2 ? 1 : -1) * (k > 0.5 ? 1 : 0); }
    if (t >= T.flare && t < T.flare + 70) sq = 2;
    if (!crowned && heavenOn(t)) im = B.epicLit;
    if (t >= T.contact && t < T.contact + 34) im = null;
    var bx = CHESTX + jit, by = CHESTB - cam;
    /* light pool on the planks */
    if (heavenOn(t)) { x.globalAlpha = 0.35; ellipse(x, CHESTX, CHESTB - cam, crowned ? 60 : 48, 6, '#FFE6A0'); x.globalAlpha = 1; }
    if (im) { var w = im.width, h = im.height - sq; x.drawImage(im, 0, 0, im.width, im.height, R(bx - w / 2), R(by - h), w, h); }
    /* the lid seam leaks gold during the charge */
    if (t >= T.charge && t < T.flare + 200 && !crowned) {
      var a = seg(t, T.charge, T.flare); x.fillStyle = Math.floor(t / 66) % 2 ? C.gold : C.cream;
      var sw = R(8 + 50 * a); rect(x, CHESTX - sw / 2 + jit, CHESTB - 58 + 21 - cam, sw, 1, x.fillStyle);
      if (a > 0.6) { rect(x, CHESTX - 1 + jit, CHESTB - 58 + 10 - cam, 3, 3, C.cream); }
    }
    /* EPIC's own symbol, the purple motes, live until the flare fires (the new tier ends the old one) */
    if (t < T.flare) for (var i = 0; i < 16; i++) { var ph = ((t * 0.02 + hsh(i, 51) * 60) % 60), mx = CHESTX - 34 + hsh(i, 52) * 68 + Math.sin(t / 300 + i) * 2;
      rect(x, mx, CHESTB - 10 - ph - cam, ph < 40 ? 2 : 1, ph < 40 ? 2 : 1, ph < 25 ? '#B060FF' : '#D8A8FF'); }
    if (crowned) { /* the one crown sprite, seated (it covers the rung-5 crown) */ x.drawImage(B.crown, R(CHESTX - 14), CHESTB - 88 + 13 - cam); }
    return crowned;
  }
  function crownY(t) { /* crown top-left y in world */
    if (t < T.crownA) return null;
    if (t < T.drop) return R(8 + (CHESTB - 88 + 13 - 16 - 8) * eio(seg(t, T.crownA, T.tiltDnB)) + (t > T.tiltDnB ? Math.sin((t - T.tiltDnB) / 140) * 1 : 0));
    if (t < T.contact) return R(CHESTB - 88 + 13 - 16 + 16 * ei(seg(t, T.drop, T.contact)));
    return null;
  }
  function drawChainCrown(x, t, cam, sp) {
    var cy = crownY(t); if (cy == null) return;
    var cx = CHESTX - 14, topY = sp ? sp[1] + 100 : -200;
    var hookY = cy - 2;
    var chainBot = hookY;
    if (t >= T.release) chainBot = hookY - R(260 * ei(seg(t, T.release, T.release + 360)));
    if (sp && chainBot > topY) {
      var ax = sp[0] + 88;
      for (var y = topY; y < chainBot; y += 4) { var i = ((y - topY) / 4) | 0; if (i % 2) { rect(x, ax - 1, y - cam, 1, 5, C.out); rect(x, ax + 1, y - cam, 1, 5, C.out); rect(x, ax, y - cam, 1, 5, C.gold); }
        else { rect(x, ax - 2, y - cam, 5, 5, C.out); rect(x, ax - 1, y + 1 - cam, 3, 3, C.gold); rect(x, ax, y + 2 - cam, 1, 1, C.out); } }
      if (t < T.release) { rect(x, ax - 2, hookY - 2 - cam, 5, 3, C.out); rect(x, ax - 1, hookY - 1 - cam, 3, 2, C.cream); }
    }
    x.drawImage(B.crown, cx, cy - cam);
    /* glints on the hovering crown */
    if (t > T.tiltDnB - 200 && t < T.contact) { var gph = Math.floor(t / 120) % 6; if (gph < 3) { var gx = cx + 4 + gph * 9, gy = cy - cam + 6; rect(x, gx, gy - 2, 1, 5, C.cream); rect(x, gx - 2, gy, 5, 1, C.cream); } }
  }
  function drawFlare(x, t, cam) {
    if (t < T.flare || t > T.cloudHit + 60) return;
    var k = seg(t, T.flare, T.cloudHit), fy = R(CHESTB - 50 + (SUNY - (CHESTB - 50)) * eo2(k)), fx = CHESTX;
    /* trail: sparks behind the head, older ones fall back and fade */
    for (var i = 1; i < 26; i++) { var tt = t - i * 22; if (tt < T.flare) break; var kk = seg(tt, T.flare, T.cloudHit), yy = CHESTB - 50 + (SUNY - (CHESTB - 50)) * eo2(kk);
      var age = i / 26, jx = R((hsh(i, Math.floor(t / 66)) - 0.5) * 4 * age), col = age < 0.3 ? C.cream : age < 0.6 ? C.gold : '#E8921E';
      if (hsh(i, Math.floor(t / 33)) < 1 - age * 0.6) rect(x, fx + jx - (age < 0.4 ? 1 : 0), R(yy + age * 6) - cam, age < 0.4 ? 2 : 1, 2, col); }
    if (t <= T.cloudHit) { var fl = Math.floor(t / 50) % 2; disc(x, fx, fy - cam, 6 + fl, '#E8921E'); disc(x, fx, fy - cam, 4, C.gold); disc(x, fx, fy - cam, 2, C.cream); rect(x, fx - 10 - fl * 2, fy - cam, 21 + fl * 4, 1, C.cream); rect(x, fx, fy - cam - 10 - fl * 2, 1, 21 + fl * 4, C.cream); }
  }
  function drawBeam(x, t, cam) { /* after the opening: the sun's light falls on the chest, until heaven leaves */
    if (t < T.open + 120) return;
    var on = seg(t, T.open + 120, T.open + 220), off = seg(t, 7370, 8170);
    var top = SUNY + 30, bot = CHESTB - 4; var topNow = top + (bot - top) * eio(off);
    if (topNow >= bot - 2) return;
    var wB = 34 * on, wT = 12 * on;
    function cone(f, col, a) { x.globalAlpha = a; var ww = topNow === top ? wT : wT + (wB - wT) * eio(off); poly(x, [SUNX - ww * f, topNow - cam, SUNX + ww * f, topNow - cam, SUNX + wB * f, bot - cam, SUNX - wB * f, bot - cam], col); }
    cone(1, '#FFD23C', 0.22); cone(0.55, '#FFE9A0', 0.32); cone(0.12, C.cream, 0.6); x.globalAlpha = 1;
    /* motes riding up the light */
    for (var i = 0; i < 26; i++) { var len = bot - topNow, ph = (hsh(i, 71) * len + (t - T.open) * (0.03 + hsh(i, 72) * 0.04)) % len, yy = bot - ph, f = (yy - top) / (bot - top);
      var xx = SUNX + (hsh(i, 73) - 0.5) * 2 * (wT + (wB - wT) * f) * 0.8; if (yy > topNow) rect(x, xx, yy - cam, 1, hsh(i, 74) < 0.3 ? 2 : 1, hsh(i, 75) < 0.5 ? C.cream : C.gold); }
  }
  function drawSalute(x, t, cam, sp) {
    var bursts = [[50, -78, 44], [272, -70, 48], [160, -114, 62]];
    T.shots.forEach(function (s, i) {
      var dt = t - s; if (dt < 0 || dt > 1300) return;
      var port = B.shipPorts[[1, 4, 6][i]];
      var px = sp ? sp[0] + port[0] : 0, py = sp ? sp[1] + port[1] : 0;
      if (sp && dt < 100) { disc(x, px, py - cam, dt < 50 ? 8 : 5, '#E8921E'); disc(x, px, py - cam, dt < 50 ? 6 : 3, C.gold); disc(x, px, py - cam, dt < 50 ? 3 : 1.5, C.cream); }
      if (sp && dt < 900) { var sk = dt / 900; x.globalAlpha = sk < 0.6 ? 0.85 : 0.45; disc(x, px - 2 - sk * 10, py - cam + 4 - sk * 14, 2 + sk * 6, '#F8DDB0'); disc(x, px + 3 - sk * 6, py - cam + 2 - sk * 20, 1 + sk * 4, '#FFEFD0'); x.globalAlpha = 1; }
      var bx = bursts[i][0], by = bursts[i][1];
      /* the shell climbs (160 ms), then the burst */
      if (dt < 160 && sp) { /* shell */ var k = dt / 160, sx = px + (bx - px) * k, sy = py + (by - py) * eo2(k); for (var j = 0; j < 8; j++) { var kj = Math.max(0, k - j * 0.05); rect(x, px + (bx - px) * kj, py + (by - py) * eo2(kj) - cam, j ? 2 : 3, j ? 2 : 3, j < 2 ? C.cream : j < 5 ? C.gold : '#E8921E'); } }
      var bd = dt - 160; if (bd < 0) return;
      if (bd < 70) { disc(x, bx, by - cam, bd < 35 ? 7 : 4, C.cream); }
      var r = bursts[i][2] * eo(cl(bd / 380)), fall = bd > 300 ? 0.00006 * (bd - 300) * (bd - 300) : 0;
      var col = bd < 360 ? C.cream : bd < 650 ? C.gold : bd < 900 ? '#E8921E' : '#B85A20'; if (bd > 1100) return;
      for (var a = 0; a < 12; a++) { var an = a / 12 * Math.PI * 2 + i * 0.3, rr = r * (a % 2 ? 0.72 : 1), ca = Math.cos(an), sa = Math.sin(an);
        if (bd < 420) { /* expanding: solid streaks from the centre out (a star you can read) */
          for (var d = rr * (0.25 + 0.6 * cl(bd / 420)); d < rr - 2; d += 1) rect(x, bx + ca * d, by + sa * d - cam, 2, 2, d > rr * 0.7 ? C.gold : '#E8921E');
          rect(x, bx + ca * rr - 1, by + sa * rr - 1 - cam, 4, 4, '#C8601A'); rect(x, bx + ca * rr, by + sa * rr - cam, 2, 2, C.cream);
        } else { /* the heads fall and flicker out */
          if (bd > 700 && hsh(a, Math.floor(t / 66)) < 0.45) continue;
          var X = bx + ca * rr, Y = by + sa * rr + fall - cam; rect(x, X - 1, Y - 1, 4, 4, '#C8601A'); rect(x, X, Y, 2, 2, col); rect(x, X, Y - 4, 2, 2, '#E8921E'); } }
      if (bd < 120) { var fr = bd < 60 ? 1 : 0.6; disc(x, bx, by - cam, 14 * fr, '#E8921E'); disc(x, bx, by - cam, 10 * fr, C.gold); disc(x, bx, by - cam, 5 * fr, C.cream); }
    });
  }
  function drawWord(x, t) {
    if (t < T.word) return;
    var k = seg(t, T.word, T.wordLand), y = R(-40 + (24 - -40) * ei(k)), sq = 0;
    if (t >= T.wordLand) { var d = t - T.wordLand; y = 24 + (d < 50 ? 3 : d < 100 ? -2 : d < 150 ? 1 : 0); sq = d < 50 ? 4 : 0; }
    var w = B.word.width, h = B.word.height - sq; x.drawImage(B.word, 0, 0, w, B.word.height, R(160 - w / 2), R(y - h / 2), w, h);
    var sd = (t - T.wordLand - 90) % 2200; if (t > T.wordLand + 90 && sd >= 0 && sd < 14 * 30) x.drawImage(B.wordShine[Math.floor(sd / 30)], R(160 - w / 2), R(y - h / 2));
  }
  function drawBlessing(x, t, cam) { /* after the crowning: soft gold rays from above and falling light motes */
    if (t < T.contact + 67) return;
    var k = seg(t, T.contact + 67, T.contact + 600), rot = Math.floor(t / 110) * 0.008;
    x.globalAlpha = 0.10 * k; x.fillStyle = C.cream;
    for (var i = 0; i < 9; i++) { var a = Math.PI / 2 - 0.9 + i * 0.22 + rot, b = a + 0.07; poly(x, [160, -60, 160 + Math.cos(a) * 400, -60 + Math.sin(a) * 400, 160 + Math.cos(b) * 400, -60 + Math.sin(b) * 400]); }
    x.globalAlpha = 1;
    for (i = 0; i < 40; i++) { var dt = t - T.contact - hsh(i, 81) * 1500; if (dt < 0) continue; var yy = -4 + ((dt * (0.012 + hsh(i, 82) * 0.012)) % 190), xx = hsh(i, 83) * W + Math.sin(dt / 400 + i) * 3;
      rect(x, xx, yy, 1, 1, (Math.floor(t / 100) + i) % 3 ? C.gold : C.cream); }
    /* the burst of sparks at the contact */
    var bd = t - T.contact - 67; if (bd < 600) { for (i = 0; i < 20; i++) { var an = i / 20 * Math.PI * 2, rr = 20 + 60 * eo(bd / 600); if (bd > 450 && i % 2) continue; rect(x, CHESTX + Math.cos(an) * rr, CHESTB - 50 + Math.sin(an) * rr * 0.7 - cam, 2, 2, bd < 250 ? C.cream : C.gold); } }
  }
  function shake(t) {
    var s = [[T.flare, 2, 200], [T.open, 3, 420], [T.shots[0], 1, 160], [T.shots[1], 1, 160], [T.shots[2], 2, 200], [T.contact, 5, 520], [T.wordLand, 3, 300]], dx = 0, dy = 0;
    s.forEach(function (q, i) { var d = t - q[0]; if (d < 0 || d > q[2]) return; var a = q[1] * (1 - d / q[2]) * (1 - d / q[2]); var ph = Math.floor(d / 33);
      dx += R(a * (hsh(i * 13 + ph, 91) - 0.5) * 2); dy += R(a * (hsh(i * 13 + ph, 92) - 0.5) * 2); });
    return [dx, dy];
  }

  var L; /* the ceiling layer canvas */
  window.PARTS.b02 = {
    dur: T.dur,
    init: function (S) { bakeSkyLayers(); bakeGalleon(); bakeCrown(); bakeCrew(); bakeChests(S); bakeWord(); L = cv(W + 16, H + 16); },
    draw: function (ctx, t, S) {
      if (!L) return;
      var x = S.shot(K), cam = camAt(t), sh = shake(t);
      x.save(); x.translate(sh[0], sh[1]);
      /* IMPACT frames at the crowning: two flat two-tone frames */
      if (t >= T.contact && t < T.contact + 67) {
        var first = t < T.contact + 34;
        rect(x, -8, -8, W + 16, H + 16, first ? C.gold : C.dark);
        x.globalAlpha = 1; x.fillStyle = first ? '#E8921E' : '#6A3A10';
        for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2, b = a + 0.12; poly(x, [CHESTX, CHESTB - 44, CHESTX + Math.cos(a) * 400, CHESTB - 44 + Math.sin(a) * 400, CHESTX + Math.cos(b) * 400, CHESTB - 44 + Math.sin(b) * 400]); }
        var sil = first ? B.legSil : B.legSilC, csil = first ? B.crownSil : B.crownSilC;
        x.drawImage(sil, R(CHESTX - sil.width / 2), CHESTB - sil.height); x.drawImage(csil, R(CHESTX - 14), CHESTB - 88 + 13);
        x.restore(); S.present(ctx, K); return;
      }
      drawSky(x, t, cam);
      var sp = null, partial = t >= T.cloudHit && t < T.openEnd;
      if (t >= T.cloudHit) {
        if (partial) { clipHole(x, t, cam); drawHeaven(x, t, cam); }
        sp = drawShip(x, t, cam);
        drawSalute(x, t, cam, sp);
        drawFarShip(x, t, cam);
        drawNearClouds(x, t, cam, partial);
        if (partial) x.restore();
      }
      drawSeaDeck(x, t, cam);
      drawCeiling(x, t, cam, L);
      drawBeam(x, t, cam);
      drawCrew(x, t, cam);
      drawFlare(x, t, cam);
      drawChest(x, t, cam);
      drawChainCrown(x, t, cam, sp);
      drawBlessing(x, t, cam);
      drawWord(x, t);
      /* the end: four hard steps to black (loop) */
      if (t >= T.fadeA) { x.globalAlpha = Math.min(1, (Math.floor(seg(t, T.fadeA, T.dur - 60) * 4) + 1) / 4); rect(x, -8, -8, W + 16, H + 16, '#000'); x.globalAlpha = 1; }
      if (t < 120) { x.globalAlpha = 1 - Math.floor(t / 40) / 3; rect(x, -8, -8, W + 16, H + 16, '#000'); x.globalAlpha = 1; }
      x.restore();
      S.present(ctx, K);
    }
  };
})();
