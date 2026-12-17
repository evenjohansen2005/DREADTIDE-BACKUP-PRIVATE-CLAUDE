/* f2 copy of army/b14/piece.js (credit: its soldier). Patched by make-parts.py. */
window.PARTS = window.PARTS || {};
/* b14 THE OMENS v2 (army round 2, soldier b14, Opus 5.5, 2026-12-16). Built on a12 (the under-the-hull shot) and a07 (the sun as LEGENDARY's symbol).
   Each omen is its OWN cut-away shot (1.8-2.0 s), played only when the next step is CERTAIN (the omen IS the resolve), then a deck shot shows the consequence:
     LEGENDARY  THE SKY:   a shoal of flying fish crosses the low sun in black silhouette; one passes the lens. Deck: their shadows race over the planks, one lands and flops.
     MYTHICAL   THE DEEP:  under our own hull; the red shoal is already balled in fear; a back wider than the ship rises from below; TWO EYES open and look up at us.
                           Deck: the ship HEAVES. Then the crew lean over the rail (seen from the water), red light from below.
     CALAMITY   THE EMPTY: under the hull again; every fish bolts past the lens; then nothing; ONE last fish frozen mid-stroke, rime growing on it.
                           Deck: the rain stops in the air, the ship sinks as the water withdraws; the crew at the rail, colour gone; bars; black; one teal pixel.
   Honesty: the STRAIN before every resolve is identical code (?stop=1|2|3 ends the climb there with an exhale; the frames match the full film until the resolve).
   One pixel size per shot: every shot is drawn into STAGE.shot(4) (320x180) except the crew shot, STAGE.shot(3) (427x240); each is presented once. */
(function () {
  'use strict';
  var AW = 320, AH = 180;
  var STOP = (/stop=(\d)/.exec(location.search) || [])[1]; STOP = STOP ? +STOP : 0;
  var IM = {}, want = ['flysil_s', 'flysil_m', 'flysil_l', 'flysil_xl', 'lensfish_0', 'lensfish_1', 'lensfish_2', 'lensfish_3', 'lastfish', 'mass', 'flyfish_gold_a12', 'shoal_fish', 'shoal_sparkle'], left = want.length + 4;
  want.forEach(function (n) { var im = new Image(); im.onload = im.onerror = loaded; im.src = 'parts/b14art/' + n + '.png'; IM[n] = im; });
  ['captain', 'brakka', 'wren', 'tide'].forEach(function (n) { var im = new Image(); im.onload = im.onerror = loaded; im.src = '../../revealkit-art/busts/busts_' + n + '.png'; IM['bust_' + n] = im; });
  function loaded() { if (--left === 0) window.STAGE.ready(init); }

  /* ---------- timeline (ms) ---------- */
  var T = {
    s1: 800, r1: 1500, c1: 3300, crew1: 4150, hit1: 5000,                 // EPIC hold, strain, SKY omen 1.8 s, deck 1.0 s, crew 0.7 s, LEGENDARY
    s2: 6300, r2: 7000, c2: 9100, crew2: 9900, hit2: 10700,               // LEGENDARY hold, strain, DEEP omen 2.1 s, heave 0.8 s, crew 0.8 s, MYTHICAL
    s3: 11900, r3: 12600, c3: 14600, crew3: 15400, bars: 16200, blk: 16360, cal: 17560, end: 19200
  };
  var DUR = STOP === 1 ? T.r1 + 1900 : STOP === 2 ? T.r2 + 1900 : STOP === 3 ? T.r3 + 1900 : T.end;

  /* ---------- helpers ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function back(k) { var s = 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  function R(v) { return Math.round(v); }
  var b;   // the current shot's art context
  function rect(x, y, w, h, col, a) { if (a != null) b.globalAlpha = a; b.fillStyle = col; b.fillRect(R(x), R(y), R(w), R(h)); b.globalAlpha = 1; }
  function ell(cx, cy, rx, ry, col, a) {
    b.globalAlpha = a == null ? 1 : a; b.fillStyle = col; rx = R(rx); ry = R(ry);
    for (var y = -ry; y <= ry; y++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); if (w > 0) b.fillRect(R(cx - w), R(cy + y), w * 2, 1); }
    b.globalAlpha = 1;
  }
  function cell(im, fx, row, fw, fh, x, y, flip) {   // a sheet cell with its CENTRE at x, y
    x = R(x); y = R(y);
    if (flip) { b.save(); b.translate(x, 0); b.scale(-1, 1); b.drawImage(im, fx * fw, row * fh, fw, fh, -R(fw / 2), y - R(fh / 2), fw, fh); b.restore(); }
    else b.drawImage(im, fx * fw, row * fh, fw, fh, x - R(fw / 2), y - R(fh / 2), fw, fh);
  }
  function bake(w, h, fn) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, cv); return cv; }
  function tintCopy(im, col) { return bake(im.width, im.height, function (x) { x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, im.width, im.height); }); }

  /* ---------- baked things ---------- */
  var SIL = {}, WORD = {}, SKY, WATER = {}, CREWBG = {}, BUST = {};
  var GLOW = { 4: '#B060FF', 5: '#FFD23C', 6: '#FF2E63', 7: '#19D3C5' };
  function bakeWord(S, s, fill, outline) {   // the font rendered once, thresholded to hard pixels (a07's trick), 1 px outline
    var px = 26, cv = bake(220, 40, function (x) { x.font = px + "px 'Jersey 25'"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, 110, 21); });
    var x = cv.getContext('2d'), d = x.getImageData(0, 0, 220, 40), a = d.data, m = new Uint8Array(220 * 40);
    for (var i = 0; i < m.length; i++) m[i] = a[i * 4 + 3] > 110 ? 1 : 0;
    return bake(220, 40, function (o) {
      o.fillStyle = outline;
      for (var y = 0; y < 40; y++) for (var xx = 0; xx < 220; xx++) { if (m[y * 220 + xx]) continue; var n = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = xx + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < 220 && Y < 40 && m[Y * 220 + X]) n = 1; } if (n) o.fillRect(xx, y, 1, 1); }
      for (y = 0; y < 40; y++) for (xx = 0; xx < 220; xx++) if (m[y * 220 + xx]) { o.fillStyle = y < 18 ? fill : shade(fill); o.fillRect(xx, y, 1, 1); }
    });
  }
  function shade(hex) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, bl = n & 255; return 'rgb(' + R(r * .78) + ',' + R(g * .72) + ',' + R(bl * .8) + ')'; }

  function bakeSky() {   // the LEGENDARY sky shot: a low sun on the horizon, gold bands, a dark sea with the sun's road
    return bake(AW, AH, function (x) {
      var bands = ['#2e1640', '#46204c', '#642a50', '#86364e', '#a8464a', '#c85e42', '#e27c3c', '#f09c3e', '#f8bc4e'], y0 = 0, hb = 132 / bands.length;
      for (var i = 0; i < bands.length; i++) { x.fillStyle = bands[i]; x.fillRect(0, R(i * hb), AW, R(hb) + 1); if (i) { x.fillStyle = bands[i - 1]; for (var xx = (i % 2); xx < AW; xx += 2) x.fillRect(xx, R(i * hb), 1, 1); } }
      // halo rings around the sun (stepped, dithered)
      var sx = 176, sy = 84;
      function disc(r, col, dith) { x.fillStyle = col; for (var yy = -r; yy <= r; yy++) { var w = R(Math.sqrt(r * r - yy * yy)); for (var xx = -w; xx < w; xx++) { if (dith && ((xx + yy) & 1)) continue; if (sy + yy < 132) x.fillRect(sx + xx, sy + yy, 1, 1); } } }
      disc(76, '#f6b04a', true); disc(66, '#fac458', true); disc(58, '#fcd264', false); disc(52, '#ffd23c', false); disc(49, '#ffe48a', false); disc(40, '#fff0b8', false);
      // clouds: two long flat bars across the sun (layered depth), darker under-edges
      [[20, 52, 120, 4], [210, 40, 104, 3], [60, 112, 170, 3], [230, 104, 80, 3]].forEach(function (c) { x.fillStyle = '#b4484a'; x.fillRect(c[0], c[1], c[2], c[3]); x.fillStyle = '#7a2c48'; x.fillRect(c[0] + 6, c[1] + c[3], c[2] - 12, 1); x.fillStyle = '#ffd08a'; x.fillRect(c[0] + 10, c[1], c[2] - 30, 1); });
      // the sea
      var sea = ['#5a2448', '#4a1e40', '#3c1838', '#301430', '#261028'];
      for (i = 0; i < sea.length; i++) { x.fillStyle = sea[i]; x.fillRect(0, 132 + i * 10, AW, 10); }
      x.fillStyle = '#ffd23c'; x.fillRect(0, 132, AW, 1);
    });
  }
  // the under-the-hull shot (a12's idea, redrawn for 320x180): our hull's belly across the top, the deep below
  var WPAL = {
    dusk: { sky: '#3a2048', line: '#b898d8', bands: ['#40295e', '#352250', '#2a1b43', '#201536', '#170f28', '#0f0a1b'], mote: '#a890c8', hull: '#120a18', rim: '#5a4478' },
    red: { sky: '#3a0a1e', line: '#ff6a88', bands: ['#5e1832', '#4c1429', '#3b1021', '#2c0c1a', '#1f0813', '#13040c'], mote: '#ff9ab0', hull: '#10030a', rim: '#8a2448' },
    grey: { sky: '#1a181f', line: '#8a8592', bands: ['#2e2a34', '#26232c', '#1f1c25', '#18161d', '#121016', '#0c0b0f'], mote: '#8a8592', hull: '#09080b', rim: '#3e3a46' }
  };
  var WL = 22;   // the waterline
  function bakeWater(name) {
    var P = WPAL[name];
    return bake(AW, AH, function (x) {
      x.fillStyle = P.sky; x.fillRect(0, 0, AW, WL);
      var bh = (AH - WL) / P.bands.length;
      for (var i = 0; i < P.bands.length; i++) { x.fillStyle = P.bands[i]; x.fillRect(0, R(WL + i * bh), AW, R(bh) + 1); if (i) { x.fillStyle = P.bands[i - 1]; for (var xx = 0; xx < AW; xx += 2) { x.fillRect(xx, R(WL + i * bh), 1, 1); x.fillRect(xx + 1, R(WL + i * bh) + 2, 1, 1); } } }
      // light shafts from the surface (3 slanted, very faint)
      x.globalAlpha = .07; x.fillStyle = P.line; [40, 150, 262].forEach(function (s) { for (var y = WL; y < AH; y++) x.fillRect(R(s + (y - WL) * .35), y, 14, 1); }); x.globalAlpha = 1;
      // the hull: bow raked at the left, a deep keel, the stern + rudder at the right
      for (var hx = 14; hx <= 298; hx++) {
        var k = (hx - 14) / 284, top = 4 + R(5 * Math.pow(Math.abs(k - .45) / .55, 2));
        var bowk = Math.min(1, k / .2), sternk = Math.min(1, (1 - k) / .1), dep = R(36 * Math.pow(bowk, .7) * Math.pow(sternk, .5));
        x.fillStyle = '#2a1a1e'; x.fillRect(hx, top, 1, WL - top); x.fillStyle = '#4a2e26'; x.fillRect(hx, top, 1, 1);
        if ((hx - 14) % 30 < 5 && hx > 40 && hx < 280) { x.fillStyle = '#0c0608'; x.fillRect(hx, 11, 1, 4); }
        x.fillStyle = P.hull; x.fillRect(hx, WL, 1, dep);
        x.fillStyle = P.rim; if (dep > 2) { x.fillRect(hx, WL + dep - 1, 1, 1); if (hx % 2) for (var py = WL + 7; py < WL + dep - 3; py += 7) x.fillRect(hx, py, 1, 1); }
        if (hx % 13 === 3 && dep > 8) { x.fillStyle = P.mote; x.globalAlpha = .45; x.fillRect(hx, WL + dep - 3, 2, 1); x.globalAlpha = 1; }
      }
      x.fillStyle = P.hull; x.fillRect(280, WL + 4, 9, 30); x.fillStyle = P.rim; x.fillRect(280, WL + 34, 9, 1); x.fillRect(288, WL + 4, 1, 30);
      x.fillStyle = P.hull; x.fillRect(90, WL + 34, 140, 3); x.fillStyle = P.rim; x.fillRect(90, WL + 37, 140, 1);
    });
  }
  function bakeBusts() {   // the crew at the rail: plain, red-lit from below (MYTHICAL), drained grey (CALAMITY)
    ['captain', 'brakka', 'wren', 'tide'].forEach(function (n) {
      var im = IM['bust_' + n], cellAt = function (c, r) { return bake(96, 112, function (x) { x.drawImage(im, c * 96, r * 112, 96, 112, 0, 0, 96, 112); }); };
      var terror = cellAt(3, 0), wow = cellAt(0, 1);
      var red = bake(96, 112, function (x) { x.drawImage(terror, 0, 0); x.globalCompositeOperation = 'source-atop'; for (var y = 40; y < 112; y++) { x.globalAlpha = .06 + .32 * (y - 40) / 72; x.fillStyle = '#ff2e63'; x.fillRect(0, y, 96, 1); } });
      var grey = bake(96, 112, function (x) {
        x.drawImage(terror, 0, 0); var d = x.getImageData(0, 0, 96, 112), a = d.data;
        for (var i = 0; i < a.length; i += 4) { var l = (a[i] * .3 + a[i + 1] * .55 + a[i + 2] * .15) * .72; a[i] = R(l * .92); a[i + 1] = R(l * .94); a[i + 2] = R(l * 1.08); }
        x.putImageData(d, 0, 0);
      });
      var gold = bake(96, 112, function (x) { x.drawImage(wow, 0, 0); x.globalCompositeOperation = 'source-atop'; for (var y = 0; y < 60; y++) { x.globalAlpha = .34 * (1 - y / 60); x.fillStyle = '#ffd23c'; x.fillRect(0, y, 96, 1); } });
      BUST[n] = { terror: terror, red: red, grey: grey, wow: wow, gold: gold };
    });
  }
  var CW = 427, CH = 240;
  function bakeCrewBg(name) {   // seen from the water: the sky above, our rail, the hull's planks falling to the sea
    var P = name === 'gold' ? { sky: ['#f0a040', '#f8bc4e', '#ffd070'], plank: ['#6a4028', '#5a3420', '#4a2a1a'], seam: '#2a160c', glow: null, top: '#ffe48a' }
      : name === 'red' ? { sky: ['#1c0a1e', '#2a0e26', '#3a1230'], plank: ['#3a1c1a', '#2e1614', '#24100f'], seam: '#160808', glow: '#ff2e63' }
      : { sky: ['#121018', '#16141c', '#1a1820'], plank: ['#2a2830', '#232129', '#1c1a22'], seam: '#0e0d12', glow: null };
    return bake(CW, CH, function (x) {
      for (var i = 0; i < 3; i++) { x.fillStyle = P.sky[i]; x.fillRect(0, i * 46, CW, 46); }
      // rigging lines in the sky (we look up past the rail)
      x.fillStyle = name === 'gold' ? '#a86030' : name === 'red' ? '#4a1a30' : '#24222a'; for (var l = 0; l < 5; l++) for (var y = 0; y < 138; y++) x.fillRect(R(40 + l * 90 + (138 - y) * (l - 2) * .35), y, 1, 1);
      // the rail beam
      x.fillStyle = '#5a3424'; x.fillRect(0, 138, CW, 8); x.fillStyle = '#7a4a30'; x.fillRect(0, 138, CW, 2); x.fillStyle = '#1a0c08'; x.fillRect(0, 146, CW, 2);
      if (name !== 'red') { x.fillStyle = '#3a3840'; x.fillRect(0, 138, CW, 8); x.fillStyle = '#4a4850'; x.fillRect(0, 138, CW, 2); }
      // hull planks
      for (var r = 0; r < 12; r++) { var py = 148 + r * 8; x.fillStyle = P.plank[r % 3]; x.fillRect(0, py, CW, 8); x.fillStyle = P.seam; x.fillRect(0, py + 7, CW, 1); for (var s = (r * 37) % 60; s < CW; s += 60 + (r * 13) % 30) x.fillRect(s, py, 1, 7); }
      // gunports
      x.fillStyle = '#0a0404'; [70, 210, 350].forEach(function (g) { x.fillRect(g, 166, 22, 14); });
      if (P.glow) { for (var y2 = 150; y2 < CH; y2++) { x.globalAlpha = .04 + .30 * (y2 - 150) / 90; x.fillStyle = P.glow; for (var xx = (y2 & 1); xx < CW; xx += 2) x.fillRect(xx, y2, 1, 1); } x.globalAlpha = 1; }
    });
  }

  /* ---------- seeded populations ---------- */
  var SKYFISH = [], MOTE = [], RAIN = [], REDS = [], PANIC = [], SHADOWS = [], SEAGL = [];
  function build() {
    var r = rng(14);
    // the flying shoal: far (s), mid (m), near (l), one past the lens (xl). Left -> right, across the sun.
    for (var i = 0; i < 16; i++) SKYFISH.push({ sz: 's', s: 120 + i * 40 + r() * 60, d: 900 + r() * 300, x0: -40 + r() * 80, x1: 300 + r() * 80, y0: 134, apex: 64 + r() * 50 });
    for (i = 0; i < 10; i++) SKYFISH.push({ sz: 'm', s: 330 + i * 62 + r() * 50, d: 820 + r() * 200, x0: -50 + r() * 40, x1: 340 + r() * 60, y0: 150, apex: 46 + r() * 56 });
    for (i = 0; i < 4; i++) SKYFISH.push({ sz: 'l', s: 620 + i * 120 + r() * 40, d: 700 + r() * 120, x0: -110, x1: 400, y0: 176, apex: 50 + i * 14 });
    SKYFISH.push({ sz: 'xl', s: 1520, d: 420, x0: -160, x1: 420, y0: 96, apex: 72 });
    for (i = 0; i < 70; i++) MOTE.push({ x: r() * AW, y: WL + 6 + r() * 150, vx: 1 + r() * 3, vy: -.5 - r() * 1.5, c: r() < .5 });
    for (i = 0; i < 90; i++) RAIN.push({ x: r() * (AW + 60), y: r() * AH, v: .26 + r() * .1, l: 3 + (r() * 3 | 0) });
    for (i = 0; i < 40; i++) REDS.push({ orb: 3 + r() * 26, oa: r() * 6.28, sp: 300 + r() * 200, fry: r() < .35 });
    // the panic: every fish we have seen, bolting LEFT past the lens; three depth layers
    for (i = 0; i < 64; i++) { var kind = i < 34 ? 0 : i < 48 ? 1 : 2; PANIC.push({ kind: kind, x: 10 + r() * 330, y: WL + 12 + r() * 140, v: .32 + r() * .4, fry: r() < .3, st: 6 + r() * 20, dir: r() < .5 ? 1 : -1 }); }
    for (i = 0; i < 8; i++) SHADOWS.push({ s: 100 + i * 90 + r() * 60, y: 104 + r() * 64, v: .5 + r() * .3, w: 10 + r() * 8 });
    for (i = 0; i < 26; i++) SEAGL.push({ x: r() * 156, y: 47 + r() * 40, p: r() * 900, w: 2 + (r() * 3 | 0) });
  }

  /* ---------- THE DECK (close: the deck art at 1:1 in a 320x180 shot, so the chest is 4 screen px per art px) ---------- */
  var OX = -120, OY = -110, CX = 160, CY = 172;
  function deckShot(S, t, o) {
    var dy = o.dy || 0;
    b.save(); b.translate(OX, OY + dy);
    b.drawImage(S.img('deck-sky'), 0, 0);
    if (o.seaFlat) rect(0, 156, 280, 44, o.seaFlat);
    b.restore();
    if (!o.seaFlat) seaGlints(t, o.glintCol || '#c88a6a', dy);
    if (o.sea) o.sea(dy);
    b.save(); b.translate(OX, OY + dy);
    b.drawImage(S.img('deck-ship'), 0, 0); b.drawImage(S.img('deck-deck'), 0, 0); b.drawImage(S.img('deck-us'), 0, 0);
    b.restore();
    if (o.tint) rect(0, 0, AW, AH, o.tint[0], o.tint[1]);
    if (o.under) o.under(dy);
    chest(S, o.rung, { dx: o.cdx || 0, dy: dy + (o.cdy || 0), glow: o.glow, sil: o.sil });
    if (o.front) o.front(dy);
  }
  function seaGlints(t, col, dy) {
    b.fillStyle = col;
    for (var i = 0; i < SEAGL.length; i++) { var g = SEAGL[i], ph = ((t + g.p) % 900) / 900; if (ph > .5) continue; b.globalAlpha = ph < .1 || ph > .4 ? .45 : .85; b.fillRect(R((g.x + t * .004) % 156), R(g.y + dy), g.w, 1); }
    b.globalAlpha = 1;
  }
  function chest(S, rung, o) {
    var im = S.chest('r2d', rung); if (!im || !im.width) return;
    var x = CX + (o.dx || 0), y = CY + (o.dy || 0);
    if (o.glow) { var g = GLOW[rung], p = o.glow; ell(x, y - 2, 62 * p, 9 * p, g, .12); ell(x, y - 2, 46 * p, 6 * p, g, .16); ell(x, y - 34, 56 * p, 44 * p, g, .07); }
    ell(x, y - 1, 38, 3, '#1c0f08', .4);
    if (o.sil) b.drawImage(SIL[rung + o.sil] || (SIL[rung + o.sil] = tintCopy(im, o.sil)), R(x - im.width / 2), R(y - im.height));
    else b.drawImage(im, R(x - im.width / 2), R(y - im.height));
  }
  function motes(t, col, n, dy) {
    var r = rng(5); b.fillStyle = col;
    for (var i = 0; i < n; i++) { var x0 = CX - 60 + r() * 120, ph = r() * 2600, k = ((t + ph) % 2600) / 2600; if (k > .8) continue; b.globalAlpha = k < .6 ? .85 : .4; b.fillRect(R(x0 + 3 * Math.sin(k * 6 + i)), R(CY - 6 - k * 120 + (dy || 0)), 1, (i % 3) ? 1 : 2); }
    b.globalAlpha = 1;
  }
  function rain(t, col, frozenAt) {
    var tt = frozenAt != null ? Math.min(t, frozenAt) : t; b.fillStyle = col; b.globalAlpha = .55;
    for (var i = 0; i < RAIN.length; i++) { var d = RAIN[i], y = (d.y + d.v * tt) % (AH + 10) - 5, x = ((d.x - y * .3) % (AW + 60) + AW + 60) % (AW + 60) - 30; for (var j = 0; j < d.l; j++) b.fillRect(R(x - j * .3), R(y - j), 1, 1); }
    b.globalAlpha = 1;
  }
  function word(key, k) {   // the stub word: drops 10 px with an overshoot (the tier set pieces are other soldiers' jobs)
    var im = WORD[key]; if (!im) return; var yy = 8 - 10 * (1 - eo(cl(k * 2))) + (k > .35 && k < .45 ? 1 : 0);
    b.drawImage(im, R(AW / 2 - 110), R(yy));
  }
  // THE STRAIN: identical code before every resolve, whatever comes next (the ratchet: suspense never tells)
  function strainDx(u) { return Math.floor(u / 60) % 2 ? 1 : -1; }
  function letter(k) { var h = R(10 * eio(k)); if (h > 0) { rect(0, 0, AW, h, '#000'); rect(0, AH - h, AW, h, '#000'); } }
  function hold(S, t, u, rung, o) {   // a tier held on deck, then the strain from `strainAt`
    o = o || {};
    var st = o.strainAt != null && u >= o.strainAt, su = u - (o.strainAt || 0);
    deckShot(S, t, {
      rung: rung, glow: st ? 1 + .12 * (Math.floor(su / 120) % 2) : 1, cdx: st ? strainDx(su) : 0, tint: o.tint, glintCol: o.glintCol,
      front: function (dy) { motes(t, GLOW[rung], st ? 10 : 22, dy); if (o.front) o.front(dy); }
    });
    if (st) letter(seg(su, 0, 700));
    if (o.wordKey) word(o.wordKey, o.wordK);
  }
  function exhale(S, t, u, rung, o) {   // the step does NOT come: the chest sighs (sinks 1 px, a grey puff) and the light settles
    var sink = u < 120 ? 1 : u < 400 ? 2 : u < 520 ? 1 : 0;
    deckShot(S, t, {
      rung: rung, glow: u < 200 ? .9 : .75, cdy: sink, tint: o.tint,
      front: function () {
        for (var i = 0; i < 9; i++) { var a = u - i * 30; if (a < 0 || a > 900) continue; var k = a / 900; b.fillStyle = '#8a8490'; b.globalAlpha = .7 * (1 - k); b.fillRect(R(CX - 30 + i * 7 + Math.sin(i + k * 5) * 4), R(CY - 60 - k * 26), 2, 2); }
        b.globalAlpha = 1; motes(t, GLOW[rung], 12); if (o.front) o.front();
      }
    });
    if (o.wordKey) word(o.wordKey, 1);
  }
  function impact(S, u, rung, col) {   // 2 frames: tier field + dark chest, then dark field + tier chest
    if (u < 67) { rect(0, 0, AW, AH, col); chest(S, rung, { sil: '#120814' }); }
    else { rect(0, 0, AW, AH, '#120814'); chest(S, rung, { sil: col }); }
  }

  /* ---------- OMEN 1: THE SKY (LEGENDARY). Flying fish cross the low sun in silhouette ---------- */
  var FSZ = { s: [22, 15], m: [38, 27], l: [64, 47], xl: [116, 87] };
  function skyShot(u) {
    b.drawImage(SKY, 0, 0);
    // the sun's road on the sea, alive
    b.fillStyle = '#ffd23c';
    for (var i = 0; i < 22; i++) { var yy = 136 + (i * 7) % 42, ph = ((u + i * 137) % 700) / 700; if (ph > .6) continue; var w = 3 + (i % 4) * 3 + (yy - 136) * .25, x = 176 + ((i * 29) % 50 - 25) * (1 + (yy - 136) / 30); b.globalAlpha = ph < .15 || ph > .45 ? .5 : .95; b.fillRect(R(x - w / 2), yy, R(w), 1); }
    b.globalAlpha = 1;
    // the fish, far to near
    ['s', 'm', 'l', 'xl'].forEach(function (sz) {
      for (var i = 0; i < SKYFISH.length; i++) {
        var F = SKYFISH[i]; if (F.sz !== sz) continue; var k = (u - F.s) / F.d; if (k < 0 || k > 1) continue;
        var x = F.x0 + (F.x1 - F.x0) * k, y = F.y0 - (F.y0 - F.apex) * Math.sin(Math.PI * Math.min(1, k * 1.05));
        var glide = k > .3 && k < .68, pose = glide ? 1 : [0, 1, 2, 1][(Math.floor(u / 55) + i) % 4];
        var fw = FSZ[sz][0], fh = FSZ[sz][1]; cell(IM['flysil_' + sz], pose, 0, fw, fh, x, y, false);
        // the splash where it leaves the sea
        if (sz !== 'xl') { var sa = u - F.s; if (sa >= 0 && sa < 260) { var sx = F.x0 + (F.x1 - F.x0) * .04, n = sz === 's' ? 3 : 6; b.fillStyle = '#ffe48a'; for (var j = 0; j < n; j++) { var a = j / n * Math.PI; b.fillRect(R(sx + Math.cos(a) * sa * .04 * (j + 2)), R(133 - Math.sin(a) * sa * .05 * (2 + j % 3) + sa * sa * .00012), 1, 1); } } }
        // falling glints from the near fish
        if (sz === 'l' || sz === 'm') for (var g = 0; g < 4; g++) { var ga = u - (F.s + F.d * (.2 + g * .18)); if (ga < 0 || ga > 500) continue; var gk = .2 + g * .18; cell(IM.shoal_sparkle, [3, 2, 1, 0][Math.min(3, ga / 125 | 0)], 0, 7, 7, F.x0 + (F.x1 - F.x0) * gk, F.y0 - (F.y0 - F.apex) * Math.sin(Math.PI * gk) + 6 + ga * .04, false); }
      }
    });
  }
  function legDeck(S, t, w) {   // the consequence: the sun's gold falls on the deck, shadows of fish race over the planks, one lands and flops
    var warm = w < 90 ? 0 : w < 180 ? 1 : w < 270 ? 2 : 3;
    var land = 340, hop = w >= land && w < land + 90 ? -2 : w >= land + 90 && w < land + 160 ? -1 : 0;
    deckShot(S, t, {
      rung: 4, glow: 1, cdy: hop, tint: ['#ffb040', [0, .12, .2, .27][warm]], glintCol: '#ffd27a',
      under: function () {
        if (w < 260) { var gx = 150 + w * 1.4; ell(gx, 140, 70, 10, '#2a1408', .5); ell(gx - 60, 126, 34, 6, '#2a1408', .4); }   // the giant's shadow, still moving the same way (match-cut)
        for (var i = 0; i < SHADOWS.length; i++) { var s = SHADOWS[i], x = -30 + (w - s.s) * s.v * 1.0; if (x < -30 || x > AW + 30) continue; ell(x, s.y, s.w * 1.6, 3, '#2a1408', .45); ell(x - s.w * 1.2, s.y - 3, s.w * .7, 2, '#2a1408', .35); }
      },
      front: function () {
        // gold glints raining down over the deck
        for (var g = 0; g < 14; g++) { var ga = (w + g * 97) % 1100, gx = 20 + (g * 53) % 290, gy = -6 + ga * .16; if (w < g * 40) continue; cell(IM.shoal_sparkle, [0, 1, 2, 3, 2, 1, 0][(ga / 70 | 0) % 7], 0, 7, 7, gx, gy, false); }
        flopFish(w, land);
        motes(t, '#FFD23C', 14);
      }
    });
  }
  function flopFish(w, land) {   // one gold flying fish (a12's sprite) falls out of the sky and flops beside the chest
    if (w < land - 300) return;
    var fx, fy, fr, flip = false;
    if (w < land) { var k = (w - (land - 300)) / 300; fx = 250 - 30 * k; fy = -10 + 182 * ei(k); fr = 1; }
    else { var a = w - land; fx = 220; var ph = Math.floor(a / 140); fy = 172 - (ph % 2 ? 0 : 3 + (a > 900 ? 0 : 2)) * (a < 1600 ? 1 : 0); fr = ph % 3; flip = ph % 2 === 1; if (a < 80) { ell(fx, 175, 18, 2, '#ffe48a', .5); } }
    cell(IM.flyfish_gold_a12, fr, 0, 26, 14, fx, fy - 7, flip);
  }

  /* ---------- OMEN 2: THE DEEP (MYTHICAL). Under our own hull; a back wider than the ship rises; two eyes open ---------- */
  function water(u, pal, o) {
    o = o || {}; var P = WPAL[pal]; b.drawImage(WATER[pal], 0, 0);
    var amp = o.still == null ? 1 : 1 - o.still; b.fillStyle = P.line;
    for (var x = 0; x < AW; x++) { if (x >= 14 && x <= 298) continue; b.fillRect(x, WL + R(amp * (1.2 * Math.sin(x / 7 + u / 240) + .8 * Math.sin(x / 17 - u / 390))), 1, 1); }
    if (amp > .05) { b.globalAlpha = .22 * amp; for (var i = 0; i < 16; i++) { var cx = ((i * 41 + u * .01 * (i % 3 + 1)) % (AW + 30)) - 15, cy = WL + 40 + (i * 7) % 30; b.fillRect(R(cx), cy, 4 + i % 4, 1); } b.globalAlpha = 1; }
    var tt = o.freezeAt != null ? Math.min(u, o.freezeAt) : u; b.fillStyle = P.mote;
    for (i = 0; i < MOTE.length; i++) { var m = MOTE[i], mx = ((m.x + m.vx * tt / 1000) % AW + AW) % AW, my = ((m.y - WL - 6 + m.vy * tt / 1000) % 150 + 150) % 150 + WL + 6; b.globalAlpha = m.c ? .5 : .28; b.fillRect(R(mx), R(my), 1, 1); }
    b.globalAlpha = 1;
  }
  function fish(kind, fry, frame, x, y, flip) { cell(IM.shoal_fish, (fry ? 2 : 0) + (frame & 1), kind, 12, 12, x, y, flip); }
  // an eye: an almond (pointed corners), openness o 0..1; looking UP (the pupil sits high); pw = pupil half-width
  function eye(cx, cy, o, pw, flare, look) {
    var W2 = 30, H2 = 12, h = Math.max(.6, H2 * o);
    function almond(w, hh, col) { b.fillStyle = col; for (var x = -w; x <= w; x++) { var k = x / w, v = R(hh * (1 - k * k)); if (v < 0) continue; b.fillRect(R(cx + x), R(cy - v), 1, v * 2 + 1); } }
    almond(W2 + 3, h + 3, '#2a0410');                 // the lid/socket
    if (o < .15) { rect(cx - W2, cy, W2 * 2, 1, '#ff2e63'); return; }   // a slit of light
    almond(W2, h, '#a01440');                         // iris, dark ring
    almond(W2 - 3, Math.max(1, h - 2), flare ? '#ff8fa8' : '#ff2e63');
    almond(W2 - 9, Math.max(1, h - 4), flare ? '#ffd0dc' : '#ff6a88');
    // the pupil: a vertical slit, set high (it looks up at our keel)
    var lx = cx + (look || 0) * 12, ph = Math.max(1, R(h * 1.3)); rect(lx - pw, cy - ph - 1, pw * 2 + 1, ph + R(h * .6) + 1, '#12020a');
    if (o > .6) { rect(lx - pw - 4, cy - R(h * .5), 2, 2, '#ffe0e8'); }   // the glint
  }
  function deepShot(u) {
    water(u, 'dusk');
    // THE BACK rises from below (a dome wider than the screen), the eyes open in it
    var rise = eio(seg(u, 200, 1000)), sink = ei(seg(u, 1850, 2100)), my = 180 - 128 * rise + 40 * sink, mx = 160 - 200;
    // its light: when the eyes open, the water around them glows red
    var o = u < 1000 ? 0 : u < 1060 ? .1 : u < 1130 ? .45 : u < 1200 ? .8 : u < 1860 ? 1 : u < 1940 ? .5 : u < 2000 ? .1 : 0;
    if (o > .3) { ell(160, my + 58, 150, 30, '#ff2e63', .07); ell(105, my + 58, 40, 16, '#ff2e63', .10); ell(215, my + 58, 40, 16, '#ff2e63', .10); }
    b.drawImage(IM.mass, R(mx), R(my));
    // bubbles off its back
    for (var i = 0; i < 10; i++) { var ba = (u - 300 - i * 90); if (ba < 0) continue; ba %= 1100; b.fillStyle = '#c8a0c8'; b.globalAlpha = .55; b.fillRect(R(40 + i * 26 + Math.sin(ba / 80 + i) * 1.5), R(my + 30 + 30 * Math.abs(i - 4.5) / 4.5 - ba * .07), 1, 1); }
    b.globalAlpha = 1;
    var look = u < 1380 ? 1 : 0, pw = u < 1380 ? 3 : u < 1440 ? 4 : u < 1520 ? 2 : 1, flare = u >= 1380 && u < 1480;   // it watches the shoal ... then SNAPS to us
    if (u >= 1000 && o > 0) { eye(105, R(my + 58), o, pw, flare, look); eye(215, R(my + 58), o, pw, flare, look); }
    // the surface light on its back (a broken 1 px rim) so it reads as a living body, not a hill
    b.fillStyle = '#6a3a7a'; for (var rx = 0; rx < AW; rx += 1) { var kx = (rx + 40 - 200) / 200, ty = my + R(10 + 42 * kx * kx + 48 * Math.pow(Math.abs(kx), 6)); if (((rx * 7 + (u / 90 | 0)) % 11) < 7) b.fillRect(rx, ty, 1, 1); }
    // THE RED SHOAL: already balled in fear when we cut in (fear before the monster), pressed up against our keel as the back rises
    var press = eio(seg(u, 250, 900)), bx = 214, by = 72 - 14 * press, spread = 1 - .4 * press;
    if (flare) { by -= 1; }
    for (i = 0; i < REDS.length; i++) {
      var F = REDS[i], ang = F.oa + u / (F.sp * (1 - .4 * press)), rr = F.orb * spread;
      var x = bx + Math.cos(ang) * rr * 1.6, y = by + Math.sin(ang) * rr * .55;
      if (u >= 1380 && u < 1800) { var kick = eo(seg(u, 1380, 1500)) * (1 - seg(u, 1500, 1800)); x += Math.cos(ang) * 10 * kick; y += Math.sin(ang) * 4 * kick; }   // they flinch when the eyes flare
      fish(2, F.fry, (u / 60 + i) | 0, x, y, Math.sin(ang) < 0);
    }
  }
  function mythHeave(S, t, w) {   // the consequence: something passed under us. The whole ship lifts and drops; the gold drains to dusk
    var steps = [-1, -3, -5, -5, -3, 0, 2, 3, 1, 0], dy = steps[Math.min(steps.length - 1, Math.floor(w / 80))];
    var drain = w < 60 ? 0 : w < 140 ? 1 : 2;
    deckShot(S, t, {
      rung: 5, glow: .85, dy: dy, cdy: w > 160 && w < 330 ? -2 : 0, tint: drain === 0 ? ['#ffb040', .12] : ['#1c1430', [0, .18, .3][drain]], glintCol: '#8a6a7a',
      sea: function (dy2) { if (w < 800) { var k = seg(w, 0, 800), sx = 170 - 210 * k; rect(sx, 47 + dy2, 70, 3, '#0e0614', .6 * (1 - k)); rect(sx - 4, 46 + dy2, 44, 1, '#b8a8c8', .7 * (1 - k)); } },
      front: function () { if (w < 300) for (var i = 0; i < 8; i++) { var a = w - i * 20; if (a < 0) continue; rect(CX - 40 + i * 11, CY - 2 - a * .08, 1, 1, '#c8b8a8', .6); } }
    });
  }
  function crewShot(S, w, mode) {   // the crew lean over the rail; we look up at them from the water (k=3: busts at 1 art px = 3 screen px)
    b.drawImage(CREWBG[mode], 0, 0);
    var who = [['brakka', 92, 0], ['captain', 213, 70], ['wren', 335, 140]];
    for (var i = 0; i < who.length; i++) {
      var n = who[i][0], x = who[i][1], d = who[i][2], k = seg(w, d, d + (mode === 'red' ? 200 : 380));
      var y = 150 + R(60 * (1 - (mode !== 'grey' ? back(k) : eo(k))));
      var tr = mode === 'red' && w > d + 200 ? (Math.floor(w / 70 + i) % 2) : 0;
      var im = BUST[n][mode];
      b.drawImage(im, R(x - 48 + tr), R(y - 112));
      // sweat drops: in MYTHICAL they fly; in CALAMITY one drop falls from the captain's brow and STOPS in the air
      if (mode === 'red' && w > d + 220) for (var s = 0; s < 3; s++) { var sa = (w - d - 220 + s * 140) % 420; rect(x + (s - 1) * 26 + (s - 1) * sa * .05, y - 92 - sa * .05 + sa * sa * .0003, 2, 2, '#c8e8ff', .9); }
    }
    // the rail in front of their hands (their own rail bar sits on it)
    b.fillStyle = mode === 'grey' ? '#3a3840' : '#5a3424'; b.fillRect(0, 146, CW, 2);
    if (mode === 'grey') { var fa = Math.min(w - 520, 160); if (w > 520) rect(222, 70 + fa * .25, 2, 3, '#c8d0dc', .95); }
    if (mode === 'gold') for (var g = 0; g < 16; g++) { var ga = (w + g * 83) % 900; cell(IM.shoal_sparkle, [0, 1, 2, 3, 2, 1, 0][(ga / 60 | 0) % 7], 0, 7, 7, 20 + (g * 61) % 390, -6 + ga * .2, false); }
    if (mode === 'gold') { var sh = w > 260 && w < 560; if (sh) for (var f = 0; f < 3; f++) { var fx = -40 + (w - 260) * 1.6 + f * 50; cell(IM.flysil_m, 1, 0, 38, 27, fx, 40 + f * 18, false); } }
    if (mode === 'red') { var pulse = Math.floor(w / 110) % 2; rect(0, CH - 6, CW, 6, '#ff2e63', pulse ? .18 : .1); }
  }

  /* ---------- OMEN 3: THE EMPTY SEA (CALAMITY). Panic past the lens, then nothing; one last fish frozen ---------- */
  var FREEZE = 820;
  function emptyShot(u) {
    var pal = u < 840 ? 'red' : 'grey';
    water(u, pal, { still: seg(u, 860, 1100), freezeAt: FREEZE + 60 });
    if (u >= 840 && u < 920) { b.globalAlpha = .5; b.drawImage(WATER.red, 0, 0); b.globalAlpha = 1; }   // one in-between step: light leaves the water in hard steps
    // THE LAST FISH: it swims weakly at first (behind the others), then stops dead mid-stroke at FREEZE and the rime grows on it
    var lx = 176 - Math.max(0, Math.min(u, FREEZE) - 320) * .035, ly = 104 + (u < FREEZE ? Math.sin(u / 90) : Math.sin(FREEZE / 90)), lf = u < FREEZE ? 0 : 0;
    var frost = u > 1250;
    b.drawImage(IM.lastfish, frost ? 54 : 0, 0, 54, 27, R(lx - 27), R(ly - 13), 54, 27);
    if (u > 1050 && !frost) { rect(lx + 6, ly - 10, 1, 1, '#e8fff9'); if (u > 1150) rect(lx - 12, ly + 6, 1, 1, '#e8fff9'); }   // the first crystal
    // a bubble from its mouth, frozen in the water with it
    var bub = u < FREEZE ? (u % 500) * .02 : (FREEZE % 500) * .02; rect(lx + 28, ly - 6 - bub, 1, 1, '#c8d0dc', .9); rect(lx + 30, ly - 10 - bub * .6, 1, 1, '#c8d0dc', .7);
    // THE PANIC: everything bolts LEFT past the lens (mid fish with streaks, three dark giants right across the lens)
    if (u < 900) {
      for (var i = 0; i < PANIC.length; i++) {
        var F = PANIC[i], calm = Math.min(u, 240), x0 = F.x + F.dir * calm * .02 * F.v * 3, bu = Math.max(0, u - 320), x = x0 - F.v * bu * 1.5 - .0016 * bu * bu; if (x < -20) continue;
        var fast = u > 320, y = F.y + (u < 240 ? Math.sin(u / 160 + i) : 0);
        if (fast) rect(x + 5, y, Math.min(60, F.st * (1 + bu / 120)), 1, WPAL[pal].line, .35);
        fish(F.kind, F.fry, u < 240 ? (u / 130 + i) | 0 : u < 320 ? i : (u / 40 + i) | 0, x, y, fast ? true : F.dir < 0);
      }
      var lens = [['lensfish_3', 330, 340, 1.2, 160], ['lensfish_2', 380, 400, 1.4, 50], ['lensfish_0', 450, 330, 2.0, 96], ['lensfish_1', 560, 420, 1.7, 130], ['lensfish_3', 640, 360, 1.3, 30]];
      lens.forEach(function (L) { var a = u - L[1]; if (a < 0) return; var im = IM[L[0]], x = L[2] - a * L[3]; if (x < -im.width - 10 || x > AW + 10) return; b.drawImage(im, R(x), R(L[4] - im.height / 2)); rect(x + im.width, L[4] - 1, 30, 1, '#ff9ab0', .25); });
    }
    // the first teal pixel, far below (a true promise: CALAMITY's light is down there)
    if (u > 1500) { var on = u < 1560 || (u > 1700 && u < 1780) || u > 1900; if (on) rect(160, 168, 1, 1, '#19D3C5'); }
  }
  function calDeck(S, t, w) {   // the consequence: the rain STOPS in the air, colour drains in 2 hard steps, the ship SINKS as the water withdraws
    var stop = 160, drain = w < stop + 80 ? 0 : w < stop + 160 ? 1 : 2;
    var sinkSteps = [0, 1, 2, 3, 4, 4], dy = w < stop + 200 ? 0 : sinkSteps[Math.min(5, Math.floor((w - stop - 200) / 70))];
    deckShot(S, t, {
      rung: 6, glow: drain === 0 ? 1 : drain === 1 ? .6 : 0, dy: dy, tint: drain === 0 ? ['#3a0012', .38] : ['#14121a', [.38, .48, .58][drain]], seaFlat: drain === 2 ? '#141218' : null, glintCol: '#c8506a',
      front: function () { rain(t, drain === 2 ? '#8a8592' : '#ff8fa8', T.c3 + stop); }
    });
  }

  /* ---------- the climb ---------- */
  var DRAW;
  function draw(ctx, t, S) {
    var k = 4; b = S.shot(4);
    if (t < T.r1) hold(S, t, t, 4, { strainAt: T.s1, tint: ['#1c1430', .12] });
    else if (STOP === 1) exhale(S, t, t - T.r1, 4, { tint: ['#1c1430', .12] });
    else if (t < T.c1) skyShot(t - T.r1);
    else if (t < T.crew1) legDeck(S, t, t - T.c1);
    else if (t < T.hit1) { k = 3; b = S.shot(3); crewShot(S, t - T.crew1, 'gold'); }
    else if (t < T.hit1 + 134) impact(S, t - T.hit1, 5, '#FFD23C');
    else if (t < T.r2) { var lw = t - T.hit1 - 134; hold(S, t, t, 5, { strainAt: T.s2, tint: ['#ffb040', .16], glintCol: '#ffd27a', wordKey: 'LEG', wordK: lw / 1000, front: function () { flopFish(t - T.c1, 340); } }); }
    else if (STOP === 2) exhale(S, t, t - T.r2, 5, { tint: ['#ffb040', .16], wordKey: 'LEG', front: function () { flopFish(t - T.c1, 340); } });
    else if (t < T.c2) deepShot(t - T.r2);
    else if (t < T.crew2) mythHeave(S, t, t - T.c2);
    else if (t < T.hit2) { k = 3; b = S.shot(3); crewShot(S, t - T.crew2, 'red'); }
    else if (t < T.hit2 + 134) impact(S, t - T.hit2, 6, '#FF2E63');
    else if (t < T.r3) {
      var mw = t - T.hit2 - 134;
      hold(S, t, t, 6, { strainAt: T.s3, tint: ['#3a0012', .38], glintCol: '#c8506a', wordKey: 'MYTH', wordK: mw / 1000, front: function () { rain(t, '#ff8fa8'); } });
    }
    else if (STOP === 3) exhale(S, t, t - T.r3, 6, { tint: ['#3a0012', .38], wordKey: 'MYTH', front: function () { rain(t, '#ff8fa8'); } });
    else if (t < T.c3) emptyShot(t - T.r3);
    else if (t < T.crew3) calDeck(S, t, t - T.c3);
    else if (t < T.bars) { k = 3; b = S.shot(3); crewShot(S, t - T.crew3, 'grey'); }
    else if (t < T.blk) { calDeck(S, t, 9999); var bk = seg(t, T.bars, T.blk); var h = R(90 * ei(bk)); rect(0, 0, AW, h, '#000'); rect(0, AH - h, AW, h, '#000'); }
    else if (t < T.cal) {   // black (1.2 s) with one sign of life: a teal pixel at the lock, beating
      rect(0, 0, AW, AH, '#000'); var bu = t - T.blk, beat = (bu % 600) < 90;
      if (bu > 250) { rect(CX, CY - 30, 1, 1, '#19D3C5'); if (beat && bu > 500) { rect(CX - 1, CY - 30, 3, 1, '#19D3C5', .5); rect(CX, CY - 31, 1, 3, '#19D3C5', .5); } }
    }
    else {   // the CALAMITY stub (b06-b09 own the real break and arrival)
      var cu = t - T.cal;
      if (cu < 134) impact(S, cu, 7, '#19D3C5');
      else deckShot(S, t, { rung: 7, glow: 1.1, tint: ['#0B1026', .62], seaFlat: '#0B1026', front: function () { motes(t, '#E8FFF9', 20); motes(t + 900, '#19D3C5', 16); } }), word('CAL', (cu - 134) / 1000);
    }
    S.present(ctx, k);
  }

  function init(S) {
    build(); SKY = bakeSky(); ['dusk', 'red', 'grey'].forEach(function (n) { WATER[n] = bakeWater(n); }); bakeBusts(); CREWBG.red = bakeCrewBg('red'); CREWBG.gold = bakeCrewBg('gold'); CREWBG.grey = bakeCrewBg('grey');
    WORD.LEG = bakeWord(S, 'LEGENDARY', '#FFD23C', '#1a0c06'); WORD.MYTH = bakeWord(S, 'MYTHICAL', '#FF2E63', '#12020a'); WORD.CAL = bakeWord(S, 'CALAMITY', '#19D3C5', '#0B1026');
    window.PARTS.b14 = { dur: DUR, draw: draw };
  }
})();
