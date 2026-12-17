/* seas.js (brief 080, lane H): four candidate PLACES for the waves after the first boss, painted in code.
   window.SEAS = [{key, name, paint(ctx, tMs, s, opt)}]: each paints the full 1280x720 backdrop and animates its weather.
   Stage landmarks shared with slice.js: horizon y 310, enemy gunwale near (1120, 330), our rail y 398-440, feet y 500.
   Static art is built once at art px (640x360, x2, pixel-crisp, dark outlines); everything that moves (rain, swell, lightning glow,
   ash, fog, floes, splashes, puffs) is drawn on the full canvas at fractional positions.
   s (optional) = {ours:[{x, feetY, h}], foes:[...]} for the things that hang on the fighters (B's long shadows, C's breath).
   opt.skyOnly = only the sky (for the hue measure). Nothing here is wired into the fight. */
(function () {
  'use strict';
  var PI = Math.PI, TAU = PI * 2;
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w || 640; c.height = h || 360; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c: c, g: g }; }
  function blit(ctx, c, dx, dy) { ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, c.width, c.height, dx || 0, dy || 0, c.width * 2, c.height * 2); }
  function pl(g, x0, y0, x1, y1, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); }
  function dith(g, col, x, y, w, h, lv) { g.fillStyle = col; for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) if (lv >= 1 || ((xx + yy) & 1) === 0) g.fillRect(xx, yy, 1, 1); }
  function bands(g, list, yEnd) { var prev = null; list.forEach(function (b, k) { var y1 = k + 1 < list.length ? list[k + 1][0] : yEnd; g.fillStyle = b[1]; g.fillRect(0, b[0], 640, y1 - b[0]); if (prev) dith(g, prev, 0, b[0], 640, 2, 0.5); prev = b[1]; }); }
  function blob(g, cx, cy, rx, ry, col) { g.fillStyle = col; for (var yy = -ry; yy <= ry; yy++) { var hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (yy / ry) * (yy / ry)))); if (hw > 0) g.fillRect(Math.round(cx - hw), Math.round(cy + yy), hw * 2, 1); } }
  function rgba(c, a) { return 'rgba(' + c + ',' + a.toFixed(3) + ')'; }
  var TEST = { ours: [{ x: 255, feetY: 500, h: 112 }, { x: 335, feetY: 500, h: 116 }, { x: 415, feetY: 500, h: 116 }], foes: [{ x: 700, feetY: 500, h: 118 }, { x: 800, feetY: 500, h: 136 }, { x: 900, feetY: 500, h: 118 }, { x: 1000, feetY: 500, h: 124 }] };

  /* ------------------------------------------------------------ shared: OUR side (mast, sail edge from the top-left, rope ladder, a stay), the rail and deck, edge props */
  function ourSide(g, P) {
    var y; g.fillStyle = P.sailD; for (y = 46; y < 116; y++) { var ww = Math.round(170 * (1 - (y - 46) / 70)); g.fillRect(0, y, ww + 2, 1); }
    g.fillStyle = P.sail; for (y = 46; y < 114; y++) { var w3 = Math.round(166 * (1 - (y - 46) / 70)); g.fillRect(0, y, w3, 1); }
    g.fillStyle = P.sailD; for (y = 50; y < 110; y += 9) g.fillRect(0, y, Math.round(150 * (1 - (y - 46) / 70)), 1);
    g.fillStyle = P.mast; g.fillRect(56, 46, 9, 160); g.fillStyle = P.mastL; g.fillRect(P.mastLx || 58, 46, 2, 160); g.fillStyle = P.mast; g.fillRect(48, 196, 25, 6);
    g.fillStyle = P.rig; g.fillRect(98, 46, 1, 156); g.fillRect(106, 46, 1, 156); for (y = 52; y < 200; y += 7) g.fillRect(98, y, 9, 1);
    pl(g, 65, 46, 250, 90, 1); g.fillRect(234, 90, 1, 6);
  }
  var ROWS = [222, 229, 237, 246, 256, 267, 279, 292, 306, 321, 337];
  function railDeck(g, P) {
    var x, i, r; g.fillStyle = P.railD; g.fillRect(0, 199, 640, 3); g.fillStyle = P.rail; g.fillRect(0, 200, 640, 3);
    g.fillStyle = P.post; for (x = 4; x < 640; x += 22) g.fillRect(x, 203, 4, 9); g.fillStyle = P.railD; g.fillRect(0, 212, 640, 8); g.fillStyle = P.post; g.fillRect(0, 212, 640, 1);
    g.fillStyle = P.deck; g.fillRect(0, 220, 640, 140); g.fillStyle = P.railD; g.fillRect(0, 220, 640, 2);
    for (r = 0; r < ROWS.length; r++) { var ry = ROWS[r], rh = (ROWS[r + 1] || 360) - ry; g.fillStyle = P.seam; g.fillRect(0, ry, 640, 1); g.fillStyle = P.deckL; g.fillRect(0, ry + 1, 640, 1);
      g.fillStyle = P.seam; for (x = (r * 37) % 60; x < 640; x += 60 + (r % 3) * 14) g.fillRect(x, ry + 1, 1, rh - 1);
      g.fillStyle = P.deckD; for (i = 0; i < 14; i++) g.fillRect((i * 47 + r * 19) % 640, ry + 2 + (i % Math.max(1, rh - 3)), 6 + (i % 3) * 4, 1); }
  }
  function props(g, P) {
    function barrel(x, y) { g.fillStyle = P.railD; g.fillRect(x - 1, y - 1, 16, 22); g.fillStyle = P.bar; g.fillRect(x, y, 14, 20); g.fillStyle = P.barL; g.fillRect(x + P.barLx, y, 4, 20); g.fillStyle = P.barD; g.fillRect(x, y + 4, 14, 2); g.fillRect(x, y + 14, 14, 2); }
    function crate(x, y, s) { g.fillStyle = P.railD; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = P.crate; g.fillRect(x, y, s, s); g.fillStyle = P.crateD; g.fillRect(x, y, s, 2); g.fillRect(x, y + s - 2, s, 2); pl(g, x + 1, y + 2, x + s - 2, y + s - 3, 1); pl(g, x + s - 2, y + 2, x + 1, y + s - 3, 1); }
    function rope(x, y) { g.fillStyle = P.railD; g.fillRect(x - 1, y - 1, 22, 8); g.fillStyle = P.rope; g.fillRect(x, y, 20, 6); g.fillStyle = P.ropeD; for (var i = 0; i < 3; i++) g.fillRect(x + 2 + i * 6, y + 1, 4, 1); g.fillRect(x + 4, y + 4, 12, 1); }
    crate(2, 212, 20); barrel(6, 226); crate(24, 228, 16); rope(30, 246);
    crate(606, 210, 22); barrel(590, 226); barrel(620, 230); rope(596, 252);
  }
  function lantern(ctx, x, y, t, k, warm, amp) {   // a small hanging light (stage px), dimmer than a fighter
    var f = 0.75 + 0.25 * Math.sin(t / 90 + k * 1.7) * Math.sin(t / 37 + k), r = 10 + 3 * f; amp = amp || 1;
    ctx.fillStyle = rgba(warm[0], 0.14 * f * amp); ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); ctx.fillStyle = rgba(warm[0], 0.2 * f * amp); ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = '#1A1210'; ctx.fillRect(x - 5, y - 7, 10, 14); ctx.fillStyle = f > 0.8 ? warm[1] : warm[2]; ctx.fillRect(x - 3, y - 5, 6, 10);
  }
  function feetOf(s) { s = s || TEST; return { ours: s.ours || TEST.ours, foes: s.foes || TEST.foes }; }

  /* ================================================================ SEA 1: dusk harbour (copied from slice.js buildBackdrop / drawBackdrop, no storm, no shake) */
  function makeSea1() {
    var V = null, S = { g: 0 };
      var BD = null, BDC = { sky: '#2A1E44', sky1: '#3E2652', sky2: '#5E3062', sky3: '#8A4468', sky4: '#B0606C', hor: '#C87A6A', sea: '#4A3058', seaL: '#9A5A68', glint: '#C88A6A',
    hull: '#3A2220', hullD: '#2A1818', hullL: '#5A3424', mast: '#2E1C18', sail: '#BFA88A', sailD: '#9A8468', sailR: '#8A3A34', rig: '#2A1A1A',
    rail: '#6A4228', railD: '#3E2616', post: '#54341E', deck: '#8E5E38', deckL: '#A06C42', deckD: '#70462A', seam: '#5E3A22', cloud: '#7A4468', cloud2: '#94566E', far: '#5A3654' };
  function bdCanvas() { var c = document.createElement('canvas'); c.width = 640; c.height = 360; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c: c, g: g }; }
  function rectsDither(g, col, x, y, w, h, lv) { g.fillStyle = col; for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) if (lv >= 1 || ((xx + yy) & 1) === 0) g.fillRect(xx, yy, 1, 1); }
  function buildBackdrop() {
    var C = BDC, i, x, y, sky = bdCanvas(), g = sky.g;
    /* sky: purple top to an orange-pink horizon, in pixel bands with a dithered seam between them */
    var bands = [[0, C.sky], [52, C.sky1], [84, C.sky2], [112, C.sky3], [134, C.sky4], [148, C.hor]], prev = null;
    bands.forEach(function (b, k) { var y1 = k + 1 < bands.length ? bands[k + 1][0] : 156; g.fillStyle = b[1]; g.fillRect(0, b[0], 640, y1 - b[0]); if (prev) rectsDither(g, prev, 0, b[0], 640, 2, 0.5); prev = b[1]; });
    g.fillStyle = '#E8D0C0'; for (i = 0; i < 26; i++) g.fillRect((i * 97 + 31) % 640, 4 + (i * 23) % 40, 1, 1);                         // a few early stars
    g.fillStyle = C.sea; g.fillRect(0, 155, 640, 65); g.fillStyle = C.seaL; g.fillRect(0, 155, 640, 1);
    g.fillStyle = C.glint; for (i = 0; i < 40; i++) g.fillRect((i * 53) % 640, 158 + (i * 7) % 44, 4 + (i % 4) * 3, 1);                // sun glints on the water
    /* the enemy ship, moored alongside behind the rail: x 280-640 */
    var sh = bdCanvas(); g = sh.g;
    g.fillStyle = C.rig; [[380, 55], [540, 58]].forEach(function (m) { for (i = 0; i < 4; i++) { pl(g, m[0], m[1] + 4, 286 + i * 22 + (m[0] - 380) * 0.4, 166, 1); pl(g, m[0], m[1] + 4, m[0] + 60 + i * 18, 166, 1); } });   // rigging, thin
    g.fillStyle = C.mast; g.fillRect(378, 52, 5, 116); g.fillRect(538, 56, 5, 112); g.fillRect(376, 50, 9, 3); g.fillRect(536, 54, 9, 3);          // masts to stage y 110
    [[380, 68, 46], [380, 98, 40], [540, 72, 40], [540, 100, 34]].forEach(function (y) { g.fillStyle = C.mast; g.fillRect(y[0] - y[2], y[1], y[2] * 2 + 4, 2); });   // yards
    [[380, 68, 46], [540, 100, 34]].forEach(function (y) { g.fillStyle = C.sailD; g.fillRect(y[0] - y[2] + 2, y[1] + 2, y[2] * 2, 4); g.fillStyle = C.sail; for (x = y[0] - y[2] + 2; x < y[0] + y[2] + 2; x += 7) g.fillRect(x, y[1] + 2, 5, 3); });   // furled sails
    [[380, 98, 40, 112], [540, 72, 40, 114]].forEach(function (y, k) { for (var yy = y[1] + 2; yy < y[3]; yy++) { var w = y[2] - (yy - y[1]) * 0.12; g.fillStyle = yy > y[3] - 3 ? C.sailD : C.sail; g.fillRect(Math.round(y[0] - w + 2), yy, Math.round(w * 2), 1); }   // half-set sails (end above stage y 230)
      g.fillStyle = C.sailR; for (var yy2 = y[1] + 6; yy2 < y[3] - 2; yy2++) { var w2 = y[2] - (yy2 - y[1]) * 0.12; g.fillRect(Math.round(y[0] - w2 * 0.35 + 2), yy2, Math.round(w2 * 0.22), 1); g.fillRect(Math.round(y[0] + w2 * 0.2 + 2), yy2, Math.round(w2 * 0.22), 1); } });
    g.fillStyle = C.hullD; g.fillRect(286, 163, 354, 3); g.fillStyle = C.hull; g.fillRect(282, 165, 358, 48); g.fillStyle = C.hullL; g.fillRect(282, 166, 358, 2); g.fillRect(282, 182, 358, 1);   // the hull, from stage y 330 down to the rail
    g.fillStyle = C.hullD; for (y = 171; y < 205; y += 5) g.fillRect(282, y, 358, 1); for (i = 0; i < 6; i++) { g.fillRect(318 + i * 54, 186, 10, 8); }   // planks, gun ports (the lanterns glow in them)
    g.fillStyle = C.hullD; g.fillRect(276, 167, 8, 38); g.fillStyle = C.hullL; g.fillRect(278, 168, 2, 30);   // the bow
    /* our side x 0-260: a mast base, a big sail edge from the top-left corner, a rope ladder */
    var us = bdCanvas(); g = us.g;
    g.fillStyle = C.sailD; for (y = 46; y < 116; y++) { var ww = Math.round(170 * (1 - (y - 46) / 70)); g.fillRect(0, y, ww + 2, 1); }
    g.fillStyle = C.sail; for (y = 46; y < 114; y++) { var w3 = Math.round(166 * (1 - (y - 46) / 70)); g.fillRect(0, y, w3, 1); }
    g.fillStyle = C.sailD; for (y = 50; y < 110; y += 9) g.fillRect(0, y, Math.round(150 * (1 - (y - 46) / 70)), 1);
    g.fillStyle = C.mast; g.fillRect(56, 46, 9, 160); g.fillStyle = '#4A2E22'; g.fillRect(58, 46, 2, 160); g.fillStyle = C.mast; g.fillRect(48, 196, 25, 6);   // our mast base
    g.fillStyle = C.rig; g.fillRect(98, 46, 1, 156); g.fillRect(106, 46, 1, 156); for (y = 52; y < 200; y += 7) g.fillRect(98, y, 9, 1);   // a rope ladder
    pl(g, 65, 46, 250, 90, 1); g.fillRect(234, 90, 1, 6);   // a stay with a lantern hanging from it
    /* the rail across the whole stage, then the deck */
    var dk = bdCanvas(); g = dk.g;
    g.fillStyle = C.railD; g.fillRect(0, 199, 640, 3); g.fillStyle = C.rail; g.fillRect(0, 200, 640, 3);
    g.fillStyle = C.post; for (x = 4; x < 640; x += 22) { g.fillRect(x, 203, 4, 9); } g.fillStyle = C.railD; g.fillRect(0, 212, 640, 8); g.fillStyle = C.post; g.fillRect(0, 212, 640, 1);
    g.fillStyle = C.deck; g.fillRect(0, 220, 640, 140); g.fillStyle = C.railD; g.fillRect(0, 220, 640, 2);
    var rows = [222, 229, 237, 246, 256, 267, 279, 292, 306, 321, 337], r;   // wide planks, wider toward us
    for (r = 0; r < rows.length; r++) { var ry = rows[r], rh = (rows[r + 1] || 360) - ry; g.fillStyle = C.seam; g.fillRect(0, ry, 640, 1); g.fillStyle = C.deckL; g.fillRect(0, ry + 1, 640, 1);
      g.fillStyle = C.seam; for (x = (r * 37) % 60; x < 640; x += 60 + (r % 3) * 14) g.fillRect(x, ry + 1, 1, rh - 1);
      g.fillStyle = C.deckD; for (i = 0; i < 14; i++) g.fillRect((i * 47 + r * 19) % 640, ry + 2 + (i % Math.max(1, rh - 3)), 6 + (i % 3) * 4, 1); }   // grain
    props(g);
    BD = { sky: sky.c, ship: sh.c, us: us.c, deck: dk.c, gull: 0, gullAt: 6000 };
  }
  function pl(g, x0, y0, x1, y1, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); }
  function props(g) {   // barrels, crates, a coil of rope: only at the far edges, never in the gap
    function barrel(x, y) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, 16, 22); g.fillStyle = '#6E4428'; g.fillRect(x, y, 14, 20); g.fillStyle = '#86562F'; g.fillRect(x + 3, y, 4, 20); g.fillStyle = '#3A2416'; g.fillRect(x, y + 4, 14, 2); g.fillRect(x, y + 14, 14, 2); }
    function crate(x, y, s) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#8A6236'; g.fillRect(x, y, s, s); g.fillStyle = '#5E3E20'; g.fillRect(x, y, s, 2); g.fillRect(x, y + s - 2, s, 2); pl(g, x + 1, y + 2, x + s - 2, y + s - 3, 1); pl(g, x + s - 2, y + 2, x + 1, y + s - 3, 1); }
    function rope(x, y) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, 22, 8); g.fillStyle = '#B09468'; g.fillRect(x, y, 20, 6); g.fillStyle = '#8A7050'; for (var i = 0; i < 3; i++) g.fillRect(x + 2 + i * 6, y + 1, 4, 1); g.fillRect(x + 4, y + 4, 12, 1); }
    crate(2, 212, 20); barrel(6, 226); crate(24, 228, 16); rope(30, 246);
    crate(606, 210, 22); barrel(590, 226); barrel(620, 230); rope(596, 252);
  }
  function lanternGlow(x, y, k) {   // a warm light that flickers (stage px)
    var f = 0.75 + 0.25 * Math.sin(S.g / 90 + k * 1.7) * Math.sin(S.g / 37 + k), r = 10 + 3 * f;
    V.fillStyle = 'rgba(255,176,90,' + (0.18 * f).toFixed(3) + ')'; V.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); V.fillStyle = 'rgba(255,196,110,' + (0.25 * f).toFixed(3) + ')'; V.fillRect(x - r, y - r, r * 2, r * 2);
    V.fillStyle = '#2A1810'; V.fillRect(x - 5, y - 7, 10, 14); V.fillStyle = f > 0.8 ? '#FFD890' : '#F0B060'; V.fillRect(x - 3, y - 5, 6, 10);
  }

    function paint(ctx, t, s, opt) {
      V = ctx; S.g = t; if (!BD) buildBackdrop(); var i; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(BD.sky, 0, 0, 640, 360, 0, 0, 1280, 720);
      for (i = 0; i < 6; i++) { var cx = ((i * 260 + t * (0.006 + (i % 3) * 0.003)) % 1600) - 200, cy = 120 + (i * 37) % 90, cw = 90 + (i * 41) % 80; V.fillStyle = i % 2 ? BDC.cloud : BDC.cloud2; V.fillRect(Math.round(cx), cy, cw, 6); V.fillRect(Math.round(cx) + 14, cy - 6, cw - 34, 6); V.fillRect(Math.round(cx) + 8, cy + 6, cw - 22, 2); }
      if (opt && opt.skyOnly) return;
      V.fillStyle = BDC.far; [[180, 1], [430, 0.7], [70, 0.55]].forEach(function (d, k) { var bx = Math.round(d[0] + Math.sin(t / 4000 + k) * 6 + t * 0.0015 * (k + 1) % 40), sc = d[1]; V.fillRect(bx, 310 - Math.round(8 * sc), Math.round(44 * sc), Math.round(8 * sc)); V.fillRect(bx + Math.round(20 * sc), 310 - Math.round(40 * sc), 2, Math.round(32 * sc)); V.fillRect(bx + Math.round(6 * sc), 310 - Math.round(36 * sc), Math.round(12 * sc), Math.round(22 * sc)); V.fillRect(bx + Math.round(24 * sc), 310 - Math.round(32 * sc), Math.round(12 * sc), Math.round(18 * sc)); });
      var ga = t % 10000, cyc = Math.floor(t / 10000); if (ga < 7000) { var gd = cyc & 1 ? 1 : -1, gx = gd > 0 ? -40 + ga * 0.2 : 1320 - ga * 0.2, gy = 150 + hash(cyc) * 70 + Math.sin(ga / 500) * 8, up = Math.floor(ga / 140) & 1; V.fillStyle = '#E8D8D0'; V.fillRect(Math.round(gx) - 1, Math.round(gy), 4, 2); V.fillStyle = '#2A1E2A'; V.fillRect(Math.round(gx) - 8, Math.round(gy) + (up ? -4 : 2), 8, 2); V.fillRect(Math.round(gx) + 3, Math.round(gy) + (up ? -4 : 2), 8, 2); }
      var bob = Math.round(Math.sin(t / 1500) * 2);
      V.drawImage(BD.ship, 0, 0, 640, 360, 0, bob, 1280, 720);
      var fx0 = 760, fy0 = 104 + bob; for (i = 0; i < 18; i++) { var wv = Math.round(Math.sin(t / 160 - i * 0.6) * 3 * (i / 18)); V.fillStyle = (Math.floor(i / 3) & 1) ? '#7A2A28' : '#2A1A1A'; if (i < 16 || (i + Math.floor(t / 200)) % 3) V.fillRect(fx0 + 4 + i * 2, fy0 + wv, 2, 14 - (i > 13 ? (i - 13) * 2 : 0)); }
      for (i = 0; i < 6; i++) lanternGlow(646 + i * 108, bob + 380, i);
      V.drawImage(BD.us, 0, 0, 640, 360, 0, 0, 1280, 720);
      lanternGlow(136, 200, 7); lanternGlow(469, 196, 8);
      V.drawImage(BD.deck, 0, 0, 640, 360, 0, 0, 1280, 720);
    }
    return { key: '1', name: 'SEA 1  DUSK HARBOUR (now)', paint: paint, light: 'low sun ahead, on the horizon (warm, from the back)' };
  }

  /* ================================================================ A: STORM STRAIT */
  function makeA() {
    var L = null, GL = null, C = { sky: [[0, '#1B1F17'], [40, '#20261B'], [72, '#262E21'], [100, '#2D3727'], [124, '#36412F'], [142, '#414C38']],
      cloud: '#13160F', cloudD: '#0C0E0A', cloudL: '#2A3124', hull: '#101211', hullL: '#262B27', hullD: '#060707', wood: '#2C261E',
      sail: '#6A221C', sailD: '#461410', sailL: '#7E3026', rig: '#0C0D0B', mast: '#16140F' };
    var P = { sail: '#7C8070', sailD: '#5C6052', mast: '#1E1A14', mastL: '#3A3428', rig: '#16140F', rail: '#3E3226', railD: '#1E1812', post: '#30261C',
      deck: '#4A3C2E', deckL: '#5A4A3A', deckD: '#3A2E22', seam: '#2A2018', bar: '#4A3424', barL: '#5C4430', barLx: 3, barD: '#241810', crate: '#5A4430', crateD: '#3A2A1C', rope: '#7A7058', ropeD: '#5A5240' };
    function build() {
      var sky = cv(), g = sky.g, i, x, y; bands(g, C.sky, 160);
      /* cloud bellies: heavy, low, lit from above (a pale top edge), dark round undersides */
      var cl = cv(); g = cl.g;
      var B = [[40, 30, 70, 26], [150, 46, 80, 24], [262, 26, 90, 30], [380, 52, 76, 22], [470, 22, 96, 28], [586, 44, 80, 26], [96, 70, 60, 14], [330, 84, 70, 13], [530, 80, 66, 14], [220, 64, 50, 14]];
      B.forEach(function (b) { blob(g, b[0], b[1], b[2] + 2, b[3] + 2, C.cloudD); });
      B.forEach(function (b) { blob(g, b[0], b[1], b[2], b[3], C.cloud); });
      B.forEach(function (b) { blob(g, b[0], b[1] + Math.round(b[3] * 0.55), Math.round(b[2] * 0.8), Math.round(b[3] * 0.4), C.cloudD); });   // the belly
      B.forEach(function (b) { g.fillStyle = C.cloudL; for (var q = 0; q < 3; q++) { var hw = Math.round(b[2] * Math.sqrt(1 - Math.pow((b[3] - q - 1) / b[3], 2))); g.fillRect(b[0] - hw + 2, b[1] - b[3] + q, Math.max(0, hw * 2 - 4), 1); } });
      g.fillStyle = C.cloudD; for (i = 0; i < 40; i++) g.fillRect((i * 83) % 640, 60 + (i * 17) % 40, 3 + (i % 4) * 2, 1);
      /* the galley: long flat black hull, ram at the bow, one torn red square sail, a row of oars, a curled sternpost */
      var sh = cv(); g = sh.g;
      g.fillStyle = C.rig; pl(g, 450, 52, 268, 160, 1); pl(g, 450, 52, 628, 136, 1); for (i = 0; i < 4; i++) { pl(g, 450, 60, 404 - i * 14, 168, 1); pl(g, 450, 60, 496 + i * 14, 168, 1); }
      g.fillStyle = C.mast; g.fillRect(447, 46, 6, 122); g.fillRect(445, 44, 10, 3); g.fillStyle = '#26231B'; g.fillRect(449, 48, 1, 118);
      g.fillStyle = C.mast; g.fillRect(384, 56, 132, 3);   // the yard
      for (x = 388; x < 514; x++) {   // the sail: a square that bellies forward, the foot torn into tatters
        var bel = Math.round(Math.sin((x - 388) / 126 * PI) * 3), foot = 124 + bel - Math.floor(hash(x * 3.1) * 7) - (x % 9 < 2 ? 5 : 0);
        for (y = 59; y < foot; y++) { var u = (x - 388) / 126; g.fillStyle = (y === foot - 1 || x === 388 || x === 513) ? C.sailD : u > 0.78 ? C.sailD : u < 0.2 ? C.sailL : C.sail; g.fillRect(x, y, 1, 1); } }
      g.fillStyle = C.sailD; for (x = 410; x < 514; x += 26) g.fillRect(x, 59, 1, 58);   // seams
      for (y = 76; y < 118; y++) { var rx = Math.round(424 + (y - 76) * 0.9), rw = 2 + Math.round(Math.sin((y - 76) / 42 * PI) * 5); g.clearRect(rx, y, rw, 1); g.fillStyle = C.sailD; g.fillRect(rx - 1, y, 1, 1); g.fillRect(rx + rw, y, 1, 1); }   // the rip
      [[486, 72, 4], [404, 98, 3], [496, 104, 3]].forEach(function (h) { blob(g, h[0], h[1], h[2] + 1, h[2] + 1, C.sailD); g.clearRect(h[0] - h[2] + 1, h[1] - h[2] + 1, h[2] * 2 - 2, h[2] * 2 - 2); });   // shot holes
      g.fillStyle = C.hullD; g.fillRect(262, 166, 378, 34); g.fillStyle = C.hull; g.fillRect(264, 168, 376, 31);
      g.fillStyle = C.hullL; g.fillRect(264, 168, 376, 1); g.fillRect(264, 178, 376, 1); g.fillStyle = C.hullD; for (y = 183; y < 199; y += 5) g.fillRect(264, y, 376, 1);
      for (x = 290; x < 610; x += 13) { blob(g, x, 165, 4, 4, C.hullD); blob(g, x, 165, 3, 3, '#1E2420'); g.fillStyle = '#343C34'; g.fillRect(x - 1, 163, 2, 1); }   // a row of round shields
      for (x = 286; x < 620; x += 12) { g.fillStyle = C.hullD; g.fillRect(x, 186, 4, 3); g.fillStyle = C.wood; pl(g, x + 1, 189, x - 9, 199, 1); g.fillStyle = '#463C2E'; g.fillRect(x, 189, 1, 1); }   // oar ports and oars, raised forward
      g.fillStyle = C.hullD; for (y = 152; y < 168; y++) g.fillRect(262 - Math.round((168 - y) * 0.2), y, 6, 1); g.fillStyle = C.hull; for (y = 154; y < 168; y++) g.fillRect(263 - Math.round((168 - y) * 0.2), y, 4, 1);   // the stem
      g.fillStyle = C.hullD; for (y = 186; y < 198; y++) { var rl = Math.round(34 * (1 - Math.abs(y - 192) / 7)); g.fillRect(262 - rl, y, rl, 1); }
      g.fillStyle = '#4A4A36'; for (y = 188; y < 196; y++) { var rl2 = Math.round(30 * (1 - Math.abs(y - 192) / 5)); g.fillRect(262 - rl2, y, Math.max(0, rl2 - 2), 1); } g.fillStyle = '#6A6448'; g.fillRect(236, 191, 20, 1);   // the ram
      blob(g, 274, 174, 4, 3, '#0A0B0A'); blob(g, 274, 174, 3, 2, '#8A2A22'); g.fillStyle = '#060606'; g.fillRect(274, 173, 2, 2);   // a painted eye
      for (y = 120; y < 168; y++) { var sx = 626 + Math.round(8 * Math.sin((168 - y) / 48 * PI * 0.8)); g.fillStyle = C.hullD; g.fillRect(sx - 1, y, 7, 1); g.fillStyle = C.hull; g.fillRect(sx, y, 5, 1); }   // the curled sternpost
      blob(g, 628, 120, 6, 5, C.hullD); blob(g, 628, 120, 4, 3, C.hull); g.fillStyle = C.hullL; g.fillRect(624, 116, 6, 1);
      /* our side: a wet grey sail; rail and deck: wet, dark */
      var us = cv(); g = us.g; ourSide(g, P); g.fillStyle = '#9A9E8A'; for (y = 48; y < 112; y += 9) g.fillRect(0, y + 1, Math.round(120 * (1 - (y - 46) / 70)), 1);
      g.fillStyle = '#5A6050'; for (i = 0; i < 14; i++) g.fillRect(4 + (i * 23) % 150, 60 + (i * 13) % 40, 1, 3 + i % 3);   // drips
      var dk = cv(); g = dk.g; railDeck(g, P); props(g, P);
      g.fillStyle = '#6A6A5A'; g.fillRect(0, 199, 640, 1);   // a wet shine on the rail top
      [[180, 262, 30, 3], [430, 300, 44, 4], [560, 241, 26, 2], [300, 338, 50, 5], [80, 310, 28, 3]].forEach(function (p) { blob(g, p[0], p[1], p[2], p[3], '#2E2620'); g.fillStyle = '#5A5A4C'; g.fillRect(p[0] - p[2] + 6, p[1] - p[3] + 1, Math.round(p[2] * 0.8), 1); });   // puddles
      L = { sky: sky.c, cloud: cl.c, ship: sh.c, us: us.c, deck: dk.c };
    }
    var FL = { t: [], x: [] }; (function () { var T = 1400; for (var k = 0; k < 400; k++) { FL.t.push(T); FL.x.push(220 + hash(k + 3) * 840); T += 5000 + 4000 * hash(k + 11); } })();
    function flash(t) { var a = 0, x = 640; for (var k = 0; k < FL.t.length && FL.t[k] <= t; k++) { var age = t - FL.t[k]; if (age < 150) { a = age < 25 ? age / 25 : age < 55 ? 1 : age < 80 ? 0.55 : 0.9 * (1 - (age - 80) / 70); x = FL.x[k]; } } return { a: Math.max(0, a), x: x }; }
    function swell(t) { var w = Math.sin(t / 4000 * TAU); return { dy: 7 * w, rot: (PI / 180) * Math.sin(t / 4000 * TAU + 0.9) }; }
    function rain(ctx, t, n, len, spd, al, wd, seed) {
      ctx.strokeStyle = 'rgba(196,212,188,' + al + ')'; ctx.lineWidth = wd; ctx.beginPath(); var sl = 0.32;
      for (var i = 0; i < n; i++) { var x0 = hash(i * 7 + seed) * 1500 - 100, ph = hash(i * 13 + seed), H = 760 + len, y = (ph * H + t * spd) % H - len, x = x0 - (y + len) * sl;
        x = ((x % 1500) + 1500) % 1500 - 110; ctx.moveTo(x, y); ctx.lineTo(x - len * sl, y + len); }
      ctx.stroke();
    }
    function paint(ctx, t, s, opt) {
      if (!L) build(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; blit(ctx, L.sky);
      blit(ctx, L.cloud); var f = flash(t);
      if (f.a > 0) {   // lightning inside the cloud bellies: the clouds glow, the sky does not
        if (!GL) GL = cv(1280, 720); var G = GL.g; G.globalCompositeOperation = 'source-over'; G.clearRect(0, 0, 1280, 720); G.imageSmoothingEnabled = false; G.drawImage(L.cloud, 0, 0, 640, 360, 0, 0, 1280, 720);
        G.globalCompositeOperation = 'source-in'; var rg = G.createRadialGradient(f.x, 120, 10, f.x, 120, 360); rg.addColorStop(0, 'rgba(186,214,180,1)'); rg.addColorStop(0.45, 'rgba(120,150,116,0.7)'); rg.addColorStop(1, 'rgba(60,76,56,0)'); G.fillStyle = rg; G.fillRect(0, 0, 1280, 720); G.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.62 * f.a; ctx.drawImage(GL.c, 0, 0); ctx.globalAlpha = 1; }
      if (opt && opt.skyOnly) return;
      var sw = swell(t);
      ctx.save(); ctx.translate(640, 330 + sw.dy); ctx.rotate(sw.rot); ctx.translate(-640, -330);   // the sea and the horizon heave and tilt together
      var sg = ctx.createLinearGradient(0, 310, 0, 460); sg.addColorStop(0, '#2C3628'); sg.addColorStop(0.3, '#1E2620'); sg.addColorStop(1, '#141A16'); ctx.fillStyle = sg; ctx.fillRect(-60, 310, 1400, 220);
      ctx.fillStyle = '#4E5A44'; ctx.fillRect(-60, 309, 1400, 2);
      [[262, 316, 22, 132, 0], [388, 316, 16, 104, 1]].forEach(function (k) {   // two sea stacks, lit from above
        var bx = k[0], by = k[1], w = k[2], h = k[3]; ctx.fillStyle = '#0B0D09'; ctx.beginPath(); ctx.moveTo(bx - w - 10, by); ctx.lineTo(bx - w - 2, by - h * 0.35); ctx.lineTo(bx - w + 2, by - h * 0.7); ctx.lineTo(bx - w + 6, by - h); ctx.lineTo(bx + w - 4, by - h - 4); ctx.lineTo(bx + w + 2, by - h * 0.62); ctx.lineTo(bx + w - 2, by - h * 0.3); ctx.lineTo(bx + w + 12, by); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#121510'; ctx.fillRect(bx - w + 4, by - h * 0.9, w * 2 - 10, h * 0.9 - 4); ctx.fillStyle = '#2E3626'; ctx.fillRect(bx - w + 6, by - h - 2, w * 2 - 10, 3); ctx.fillStyle = '#1C2118'; for (var q = 1; q < 6; q++) ctx.fillRect(bx - w + 6, by - h + q * h / 6, w * 2 - 14 - (q % 2) * 6, 2);
        ctx.fillStyle = 'rgba(150,170,140,0.22)'; ctx.fillRect(bx - w - 12 + Math.sin(t / 700 + k[4]) * 3, by - 2, w * 2 + 26, 2); });
      for (var i = 0; i < 70; i++) { var wy = 318 + (i * 37) % 120, wx = ((hash(i) * 1500 + t * (0.012 + (wy - 310) * 0.0002)) % 1500) - 110, wl = 10 + (wy - 310) * 0.25; ctx.fillStyle = 'rgba(110,128,100,' + (0.1 + (wy - 310) / 900).toFixed(3) + ')'; ctx.fillRect(wx, wy, wl, 1.5); }
      ctx.fillStyle = 'rgba(8,10,8,0.55)'; for (i = 0; i < 6; i++) { var cxs = ((i * 260 + t * 0.03) % 1560) - 140; ctx.beginPath(); ctx.ellipse(cxs, 384, 130, 18, 0, PI, TAU); ctx.fill(); }   // the rolling swell behind the rail
      ctx.restore();
      var shy = sw.dy * 0.5; ctx.imageSmoothingEnabled = false; ctx.drawImage(L.ship, 0, 0, 640, 360, 0, shy, 1280, 720);
      lantern(ctx, 1262, 268 + shy, t, 3, ['170,200,140', '#C8D8A0', '#98AC78'], 0.7);
      rain(ctx, t, 150, 18, 1.15, 0.16, 1, 1);   // far rain, behind our ship
      blit(ctx, L.us); lantern(ctx, 136, 200, t, 7, ['255,176,90', '#E8B070', '#C08850'], 0.7); lantern(ctx, 469, 196, t, 8, ['255,176,90', '#E8B070', '#C08850'], 0.7);
      blit(ctx, L.deck);
      var sh = 0.07 + 0.03 * Math.sin(t / 1300); ctx.fillStyle = 'rgba(170,186,160,' + sh.toFixed(3) + ')'; ctx.fillRect(0, 456 + Math.sin(t / 2100) * 2, 1280, 10); ctx.fillStyle = 'rgba(170,186,160,' + (sh * 0.6).toFixed(3) + ')'; ctx.fillRect(0, 452 + Math.sin(t / 2100) * 2, 1280, 3);   // the soft sheen stripe of the wet deck
      if (f.a > 0) { ctx.fillStyle = 'rgba(186,214,180,' + (0.06 * f.a).toFixed(3) + ')'; ctx.fillRect(0, 446, 1280, 30); }   // the flash catches the wet planks a little
      for (i = 0; i < 26; i++) { var per = 520 + hash(i + 40) * 480, a2 = (t + hash(i + 70) * per) % per; if (a2 > 220) continue; var cyc = Math.floor((t + hash(i + 70) * per) / per), px = hash(i * 3 + cyc * 17) * 1260 + 10, py = 448 + hash(i * 5 + cyc * 29) * 262, u = a2 / 220, r = 2 + 6 * u;   // rain splashes
        ctx.strokeStyle = 'rgba(190,206,182,' + (0.35 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.35, 0, PI, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(190,206,182,' + (0.3 * (1 - u)).toFixed(3) + ')'; ctx.fillRect(px - 1, py - 6 * Math.sin(u * PI), 2, 2); }
      rain(ctx, t, 70, 34, 1.9, 0.3, 1.5, 9);   // near rain
    }
    return { key: 'A', name: 'A  STORM STRAIT', paint: paint, nextFlash: function (t) { for (var k = 0; k < FL.t.length; k++) if (FL.t[k] >= t) return FL.t[k]; return 0; }, light: 'from above, out of the cloud bellies (cold green-white flashes)' };
  }

  /* ================================================================ B: EMBER REEF */
  function makeB() {
    var L = null, C = { sky: [[0, '#040B1A'], [44, '#060F22'], [80, '#08142A'], [110, '#0B1832'], [132, '#0F1C38'], [146, '#142040']],
      rock: '#08070A', rockL: '#3A1A12', hull: '#1C120E', hullD: '#0A0605', hullL: '#3A2416', trim: '#5E2216', rim: '#A4521E', sail: '#561421', sailD: '#3A0C16', bat: '#1A0609', sailR: '#8E3222', mast: '#140C0A' };
    var P = { sail: '#4A3A36', sailD: '#30241F', mast: '#1A100C', mastL: '#7A3A1C', mastLx: 63, rig: '#140C0A', rail: '#4A2C1A', railD: '#1E120A', post: '#3A2214',
      deck: '#4A3020', deckL: '#5A3A26', deckD: '#382416', seam: '#26180E', bar: '#4E301C', barL: '#8A4A22', barLx: 10, barD: '#261408', crate: '#5A3A22', crateD: '#3A2414', rope: '#7A6044', ropeD: '#4E3A26' };
    var CR = { x: 400, y: 70 };   // the crater (art px)
    function vx(y) { return y; }
    function build() {
      var sky = cv(), g = sky.g, i, x, y; bands(g, C.sky, 160);
      g.fillStyle = '#4A4E66'; for (i = 0; i < 34; i++) g.fillRect((i * 97 + 31) % 640, 4 + (i * 23) % 70, 1, 1); g.fillStyle = '#6A6E88'; for (i = 0; i < 8; i++) g.fillRect((i * 151 + 77) % 640, 6 + (i * 29) % 50, 1, 1);
      /* the volcano island (horizon silhouette): a broad cone peaking at the crater, its left foot near x 236 */
      var vo = cv(); g = vo.g;
      for (y = 64; y < 158; y++) { var u = (y - 64) / 94, xl = Math.round(CR.x - 12 - Math.pow(u, 1.35) * 170 - Math.sin(y * 0.4) * 1.5), xr = Math.round(CR.x + 12 + Math.pow(u, 1.1) * 250); if (y < 70) { xl = CR.x - 14 + (70 - y); xr = CR.x + 14 - (70 - y); } g.fillStyle = C.rock; g.fillRect(xl, y, xr - xl, 1); g.fillStyle = C.rockL; g.fillRect(xr - 2, y, 2, 1); }   // its right flank catches its own glow
      g.fillStyle = '#5A2412'; g.fillRect(CR.x - 8, 66, 16, 2); g.fillStyle = '#8A3A18'; g.fillRect(CR.x - 5, 65, 10, 1);
      g.fillStyle = '#120C0E'; for (i = 0; i < 20; i++) { var ry = 80 + (i * 13) % 70; g.fillRect(CR.x + 20 + (i * 37) % 120, ry, 6 + i % 5, 1); }   // ridges
      var lava = [], lx = CR.x - 4; for (y = 68; y < 156; y++) { lx += -1.6 + Math.sin(y * 0.21) * 0.7; lava.push([Math.round(lx), y]); }
      lava.forEach(function (p, k) { g.fillStyle = '#3A120A'; g.fillRect(p[0] - 1, p[1], 4, 1); g.fillStyle = k % 9 < 6 ? '#B8501E' : '#8A3414'; g.fillRect(p[0], p[1], 2, 1); });
      var lavaFoot = lava[lava.length - 1][0];
      /* reef teeth in the water, rim-lit from the right */
      var rf = cv(); g = rf.g;
      [[60, 172, 6, 14], [86, 166, 4, 9], [140, 180, 7, 18], [170, 170, 4, 10], [212, 162, 3, 7], [36, 186, 5, 10], [250, 176, 5, 13], [118, 196, 8, 12]].forEach(function (r) {
        for (y = 0; y < r[3]; y++) { var hw = Math.max(1, Math.round(r[2] * (y + 1) / r[3])), sk = Math.round((r[3] - y) * 0.25); g.fillStyle = C.rock; g.fillRect(r[0] - hw + sk, r[1] - r[3] + y, hw * 2, 1); g.fillStyle = '#7A3618'; g.fillRect(r[0] + hw + sk - 1, r[1] - r[3] + y, 1, 1); } });
      /* the JUNK: high stern castle at right, squared raised bow, three ribbed batten sails in dark crimson, paper lanterns */
      var sh = cv(); g = sh.g;
      function batten(mx, y0, y1, w, k) {
        var x, yy, rows = y1 - y0; for (yy = y0; yy < y1; yy++) { var u = (yy - y0) / rows, xr = Math.round(mx + w * (0.82 + 0.22 * Math.sin(u * PI)) + (yy % 9 === 8 ? 1 : 0)), xl = Math.round(mx - 5 - 5 * u), hd = Math.round(xr - (xr - xl) * Math.min(1, (yy - y0) / 12));
          if (yy - y0 < 12) xl = Math.max(xl, hd); g.fillStyle = C.bat; g.fillRect(xl - 1, yy, xr - xl + 2, 1); g.fillStyle = (yy - y0) % 9 === 0 ? C.bat : (yy - y0) % 9 > 6 ? C.sailD : C.sail; g.fillRect(xl, yy, xr - xl, 1); g.fillStyle = C.sailR; if ((yy - y0) % 9) g.fillRect(xr - 1, yy, 1, 1); }
        g.fillStyle = C.bat; for (yy = y0 + 9; yy < y1; yy += 9) { var u2 = (yy - y0) / rows, xr2 = Math.round(mx + w * (0.82 + 0.22 * Math.sin(u2 * PI))); g.fillRect(Math.round(mx - 8 - 5 * u2), yy, xr2 - Math.round(mx - 8 - 5 * u2) + 3, 1); }   // ribs stick out past both edges
        g.fillStyle = C.bat; for (yy = y0 + 9; yy < y1; yy += 9) pl(g, Math.round(mx + w * 0.9), yy, Math.round(mx + w * 1.25), y1 + 6 + k * 2, 1);   // sheet lines fanning to one point
      }
      g.fillStyle = C.mast; g.fillRect(338, 54, 4, 112); g.fillRect(466, 32, 5, 134); g.fillRect(584, 70, 4, 64);
      batten(342, 60, 150, 36, 0); batten(471, 40, 152, 52, 1); batten(588, 74, 120, 32, 2);
      g.fillStyle = C.mast; g.fillRect(336, 52, 8, 2); g.fillRect(464, 30, 9, 2); g.fillRect(582, 68, 8, 2);
      for (x = 300; x < 640; x++) {   // the hull: sheer line low amidships, a raised squared bow, a tall stern castle
        var top = x < 318 ? 156 : x < 340 ? 156 + Math.round((x - 318) * 0.45) : x < 566 ? 166 : x < 600 ? 166 - Math.round((x - 566) * 1.1) : 128;
        g.fillStyle = C.hullD; g.fillRect(x, top - 1, 1, 201 - top); g.fillStyle = C.hull; g.fillRect(x, top + 1, 1, 199 - top); g.fillStyle = C.trim; g.fillRect(x, top + 1, 1, 2); g.fillStyle = C.hullL; if ((x + top) % 2 === 0) g.fillRect(x, top + 3, 1, 1); }
      g.fillStyle = C.hullD; g.fillRect(299, 155, 2, 45); for (y = 176; y < 199; y += 6) g.fillRect(300, y, 340, 1);
      g.fillStyle = C.hullL; g.fillRect(300, 182, 340, 1);
      g.fillStyle = C.hullD; g.fillRect(596, 112, 44, 16); g.fillStyle = '#2A1A12'; g.fillRect(598, 114, 42, 13); g.fillStyle = C.trim; g.fillRect(594, 110, 46, 3); g.fillRect(592, 108, 8, 2);   // the stern house
      g.fillStyle = '#4A1E10'; for (x = 604; x < 640; x += 10) g.fillRect(x, 117, 5, 6); g.fillStyle = C.rim; g.fillRect(639, 112, 1, 88); g.fillRect(598, 110, 42, 1);
      blob(g, 314, 168, 5, 4, '#0A0605'); blob(g, 314, 168, 4, 3, '#A89A80'); blob(g, 315, 168, 2, 2, '#0A0605');   // the junk's eye
      g.fillStyle = C.rim; for (x = 300; x < 640; x += 1) if (x % 40 < 2) g.fillRect(x, 170, 1, 28);   // ribs on the hull catch the glow
      L = { sky: sky.c, vo: vo.c, reef: rf.c, ship: sh.c, lavaFoot: lavaFoot };
      var us = cv(); g = us.g; ourSide(g, P); g.fillStyle = '#7A3A1E'; for (y = 46; y < 114; y++) { var w4 = Math.round(166 * (1 - (y - 46) / 70)); if (w4 > 0) g.fillRect(w4 - 1, y, 1, 1); }   // our sail's edge rim-lit
      g.fillStyle = '#7A3A1C'; g.fillRect(106, 46, 1, 156); L.us = us.c;
      var dk = cv(); g = dk.g; railDeck(g, P); props(g, P);
      g.fillStyle = 'rgba(8,4,2,0.5)'; for (x = 4; x < 640; x += 22) { for (y = 220; y < 236; y++) g.fillRect(x - Math.round((y - 220) * 2.2), y, 4, 1); }   // the posts' long shadows fall left
      g.fillStyle = '#6A6058'; for (i = 0; i < 60; i++) g.fillRect((i * 53 + 11) % 640, 224 + (i * 31) % 130, 1 + (i % 2), 1);   // settled ash
      g.fillStyle = 'rgba(8,4,2,0.45)'; g.fillRect(540, 248, 50, 4); g.fillRect(560, 258, 30, 3);   // the right props' shadows
      L.deck = dk.c;
    }
    function glowK(t) { return 0.7 + 0.3 * Math.sin(t / 6000 * TAU); }
    function paint(ctx, t, s, opt) {
      if (!L) build(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; blit(ctx, L.sky);
      var k = glowK(t), cx = CR.x * 2, cy = CR.y * 2;
      var rg = ctx.createRadialGradient(cx, cy + 60, 20, cx, cy + 60, 520); rg.addColorStop(0, 'rgba(220,96,36,' + (0.34 * k).toFixed(3) + ')'); rg.addColorStop(0.4, 'rgba(150,52,30,' + (0.16 * k).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(60,20,30,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, 1280, 330);
      if (opt && opt.skyOnly) return;
      for (var i = 0; i < 5; i++) { var pa = ((t / 2600 + i / 5) % 1), px = cx - 6 + Math.sin(i * 2.1 + t / 1700) * 8 - pa * 50, py = cy - 6 - pa * 120; ctx.fillStyle = 'rgba(40,30,36,' + (0.35 * (1 - pa)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(px, py, 16 + pa * 40, 8 + pa * 16, 0, 0, TAU); ctx.fill(); }   // a smoke plume
      blit(ctx, L.vo);
      ctx.globalAlpha = 0.35 + 0.35 * k; ctx.fillStyle = '#E0702A'; var lf = L.lavaFoot * 2; ctx.fillRect(lf - 2, 306, 8, 3); ctx.globalAlpha = 1;   // the lava meets the sea
      var sg = ctx.createLinearGradient(0, 310, 0, 440); sg.addColorStop(0, '#16141E'); sg.addColorStop(1, '#080A14'); ctx.fillStyle = sg; ctx.fillRect(0, 312, 1280, 130); ctx.fillStyle = '#2A1A1E'; ctx.fillRect(0, 311, 1280, 2);
      for (i = 0; i < 46; i++) { var ry = 316 + i * 2.6, sx = Math.sin(t / 300 + i * 1.3) * (2 + i * 0.12), w = 10 - i * 0.12 + Math.sin(t / 210 + i) * 2;   // the lava's reflection
        if ((i * 7 + Math.floor(t / 160)) % 5 === 0) continue; ctx.fillStyle = 'rgba(224,112,42,' + ((0.5 - i * 0.009) * (0.6 + 0.4 * k)).toFixed(3) + ')'; ctx.fillRect(lf + sx - w / 2 + 2, ry, w, 1.6); }
      for (i = 0; i < 40; i++) { var wy = 318 + (i * 29) % 80, wx = ((hash(i + 5) * 1400 + t * 0.008) % 1400) - 60, near = Math.abs(wx - cx) < 400; ctx.fillStyle = near ? 'rgba(170,80,40,' + (0.2 * k).toFixed(3) + ')' : 'rgba(60,66,100,0.25)'; ctx.fillRect(wx, wy, 8 + (i % 4) * 4, 1.5); }
      blit(ctx, L.reef);
      for (i = 0; i < 8; i++) { var fa = (t / 1400 + i * 0.37) % 1; ctx.fillStyle = 'rgba(150,140,150,' + (0.18 * (1 - fa)).toFixed(3) + ')'; ctx.fillRect([60, 86, 140, 170, 212, 36, 250, 118][i] * 2 - 14 - fa * 10, [172, 166, 180, 170, 162, 186, 176, 196][i] * 2 - 2, 28 + fa * 20, 2); }   // foam at the teeth
      var bob = Math.sin(t / 1700) * 2; ctx.imageSmoothingEnabled = false; ctx.drawImage(L.ship, 0, 0, 640, 360, 0, bob, 1280, 720);
      [[1224, 254, 0], [1256, 258, 1], [760, 316, 2], [920, 316, 3], [1080, 316, 4]].forEach(function (q) {   // paper lanterns
        var x = q[0], y = q[1] + bob + Math.sin(t / 900 + q[2]) * 1.5, f = 0.8 + 0.2 * Math.sin(t / 120 + q[2] * 2) * Math.sin(t / 47 + q[2]);
        ctx.fillStyle = 'rgba(240,140,60,' + (0.16 * f).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(x, y, 20, 18, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#1A0A06'; ctx.fillRect(x - 1, y - 18, 2, 8); ctx.beginPath(); ctx.ellipse(x, y, 8, 10, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#A2302A'; ctx.beginPath(); ctx.ellipse(x, y, 6.5, 8.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(232,150,70,' + (0.7 * f).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(x, y, 3.5, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#1A0A06'; ctx.fillRect(x - 6, y - 3, 12, 1); ctx.fillRect(x - 6, y + 3, 12, 1); });
      blit(ctx, L.us); lantern(ctx, 136, 200, t, 7, ['255,150,70', '#E8A060', '#C07840'], 0.8);
      blit(ctx, L.deck);
      var dg = ctx.createLinearGradient(820, 0, 1280, 0); dg.addColorStop(0, 'rgba(230,110,40,0)'); dg.addColorStop(1, 'rgba(230,110,40,' + (0.22 + 0.06 * k).toFixed(3) + ')'); ctx.fillStyle = dg; ctx.fillRect(820, 398, 460, 322);   // rim light on the right third
      var F = feetOf(s); F.ours.concat(F.foes).forEach(function (q) { var y = q.feetY || 500, L2 = 150 + (q.x / 1280) * 40;   // long shadows to the left
        var sgr = ctx.createLinearGradient(q.x - L2, 0, q.x + 10, 0); sgr.addColorStop(0, 'rgba(6,3,2,0)'); sgr.addColorStop(1, 'rgba(6,3,2,0.42)'); ctx.fillStyle = sgr; ctx.beginPath(); ctx.moveTo(q.x + 14, y + 2); ctx.lineTo(q.x - L2, y - 3); ctx.lineTo(q.x - L2, y + 7); ctx.lineTo(q.x + 14, y + 7); ctx.closePath(); ctx.fill(); });
      for (i = 0; i < 90; i++) { var sp = 0.02 + hash(i + 2) * 0.03, x0 = hash(i * 3 + 1) * 1600, y0 = hash(i * 5 + 2) * 900, a = (t * sp) % 900, x = ((x0 - a * 0.7 + Math.sin(t / 900 + i) * 6) % 1600 + 1600) % 1600 - 160, y = ((y0 - a) % 900 + 900) % 900 - 90;   // ash drifting up-left
        var ember = i % 7 === 0, z = 1 + (i % 3) * 0.8; ctx.fillStyle = ember ? 'rgba(232,128,58,' + (0.5 * (0.6 + 0.4 * Math.sin(t / 200 + i))).toFixed(3) + ')' : 'rgba(150,140,136,' + (0.22 + 0.2 * (i % 3) / 2).toFixed(3) + ')'; ctx.fillRect(x, y, z * 1.6, z); }
    }
    return { key: 'B', name: 'B  EMBER REEF', paint: paint, light: 'from the right, the volcano (warm orange rim, shadows fall left)' };
  }

  /* ================================================================ C: WRECK FOG */
  function makeC() {
    var L = null, FB = null, C = { sky: [[0, '#4A6464'], [40, '#546E6E'], [72, '#5F7A78'], [100, '#6A8482'], [124, '#768E8A'], [142, '#829892']],
      hull: '#687272', hullD: '#323C3C', hullL: '#88928F', plank: '#56605F', sail: '#7A8280', sailD: '#565E5C', sailP: '#6A706A', sailP2: '#8E9690', frost: '#E6F0F0', mast: '#4E5656', rig: '#4A5252', wreck: '#4C5A58', wreckD: '#36403F' };
    var P = { sail: '#A2A69C', sailD: '#7E8278', mast: '#3E3A34', mastL: '#8A9090', rig: '#36322E', rail: '#4A4844', railD: '#22201E', post: '#3A3834',
      deck: '#4E4C48', deckL: '#5E5C58', deckD: '#42403C', seam: '#302E2C', bar: '#5E5850', barL: '#7E7A72', barLx: 2, barD: '#36322C', crate: '#6E685E', crateD: '#4A4640', rope: '#9A9488', ropeD: '#7A746A' };
    function build() {
      var sky = cv(), g = sky.g, i, x, y; bands(g, C.sky, 160);
      /* horizon: a tilted wreck hull and broken masts, gulls on them */
      var far = cv(); g = far.g;
      for (x = 112; x < 206; x++) { var top = 148 - Math.round((x - 112) * 0.22) + (x > 190 ? (x - 190) : 0), bot = 158; g.fillStyle = C.wreckD; g.fillRect(x, top - 1, 1, bot - top + 1); g.fillStyle = C.wreck; g.fillRect(x, top + 1, 1, bot - top - 1); if (x % 7 === 0) { g.fillStyle = C.wreckD; g.fillRect(x, top + 2, 1, bot - top - 3); } }   // the hull lies tilted, bow up
      g.fillStyle = '#8EA09C'; for (x = 114; x < 190; x += 3) g.fillRect(x, 147 - Math.round((x - 112) * 0.22), 2, 1);   // the low sun on its upper edge (from the left)
      g.fillStyle = C.wreckD; pl(g, 150, 140, 136, 92, 2); pl(g, 176, 136, 190, 104, 2); pl(g, 136, 100, 152, 104, 1); pl(g, 182, 112, 198, 116, 1); g.fillStyle = C.wreck; pl(g, 151, 140, 137, 93, 1);   // broken masts and a hanging yard
      g.fillStyle = C.wreckD; pl(g, 268, 158, 262, 128, 2); g.fillRect(256, 132, 14, 1);   // a lone mast stump further out
      [[136, 91], [190, 103], [262, 127], [160, 141], [176, 138]].forEach(function (q) { g.fillStyle = '#3A4442'; g.fillRect(q[0] - 2, q[1] - 2, 5, 3); g.fillStyle = '#E2E8E4'; g.fillRect(q[0] - 1, q[1] - 3, 3, 2); g.fillRect(q[0] + 1, q[1] - 4, 2, 1); });   // gulls sitting
      /* the brig: tall narrow ghost-grey hull, bowsprit, two masts of patched square sails full of holes, frost on the rail */
      var sh = cv(); g = sh.g;
      function mast(mx, top) { g.fillStyle = C.mast; g.fillRect(mx - 2, top, 4, 166 - top); g.fillStyle = '#6E7676'; g.fillRect(mx - 1, top, 1, 166 - top); }
      g.fillStyle = C.rig; [[436, 34], [544, 30]].forEach(function (m) { for (i = 0; i < 4; i++) { pl(g, m[0], m[1] + 4, m[0] - 30 + i * 6, 160, 1); pl(g, m[0], m[1] + 4, m[0] + 30 - i * 6, 160, 1); } for (y = m[1] + 20; y < 156; y += 8) g.fillRect(m[0] - 26 + Math.round((156 - y) * 0.18), y, 52 - Math.round((156 - y) * 0.36), 1); });
      pl(g, 436, 36, 302, 140, 1); pl(g, 544, 32, 436, 40, 1); pl(g, 544, 34, 626, 140, 1);
      mast(436, 32); mast(544, 28);
      function sq(mx, y0, h, w, sd) {   // one square sail, bellied, patched, holed
        g.fillStyle = C.mast; g.fillRect(mx - w - 3, y0 - 2, w * 2 + 6, 2);
        for (var yy = y0; yy < y0 + h; yy++) { var u = (yy - y0) / h, bw = Math.round(w + Math.sin(u * PI) * 3); g.fillStyle = C.sailD; g.fillRect(mx - bw - 1, yy, bw * 2 + 2, 1); g.fillStyle = u > 0.85 ? C.sailD : C.sail; g.fillRect(mx - bw, yy, bw * 2, 1); g.fillStyle = C.sailP2; g.fillRect(mx - bw, yy, 2, 1); }   // lit from the left edge
        g.fillStyle = C.sailD; g.fillRect(mx - w, y0 + h - 1 + 1, w * 2, 1); for (var xx = mx - w + 6; xx < mx + w; xx += 9) g.fillRect(xx, y0, 1, h);
        for (var k = 0; k < 3; k++) { var px = Math.round(mx - w + 4 + hash(sd + k) * (w * 2 - 14)), py = Math.round(y0 + 2 + hash(sd + k + 9) * (h - 10)), pw = 6 + Math.round(hash(sd + k + 3) * 6), ph = 4 + Math.round(hash(sd + k + 5) * 4);
          g.fillStyle = k % 2 ? C.sailP2 : C.sailP; g.fillRect(px, py, pw, ph); g.fillStyle = C.sailD; for (var s2 = 0; s2 < pw; s2 += 2) { g.fillRect(px + s2, py, 1, 1); g.fillRect(px + s2, py + ph - 1, 1, 1); } }   // patches with stitches
        for (k = 0; k < 4; k++) { var hx = Math.round(mx - w + 3 + hash(sd + k + 20) * (w * 2 - 8)), hy = Math.round(y0 + 3 + hash(sd + k + 30) * (h - 7)), hr = 1 + Math.round(hash(sd + k + 40) * 2); blob(g, hx, hy, hr + 1, hr + 1, C.sailD); g.clearRect(hx - hr, hy - hr, hr * 2, hr * 2); }   // holes: the fog shows through
        for (var xx2 = mx - w; xx2 < mx + w; xx2 += 3) if (hash(xx2 + sd) > 0.6) g.clearRect(xx2, y0 + h - 1, 2, 2);   // a ragged foot
      }
      sq(436, 46, 22, 30, 1); sq(436, 72, 22, 36, 2); sq(436, 98, 28, 42, 3); sq(544, 42, 22, 32, 4); sq(544, 68, 24, 38, 5); sq(544, 96, 30, 44, 6);
      g.fillStyle = '#6A7272'; for (i = 0; i < 12; i++) g.fillRect(546 + i * 2, 24 + Math.round(Math.sin(i * 0.7) * 1), 2, 3 - (i > 8 ? 1 : 0));   // a grey pennant
      g.fillStyle = C.mast; pl(g, 372, 152, 300, 138, 2);   // the bowsprit
      for (x = 364; x < 614; x++) {   // a short, tall hull: high bow, high square stern
        var tp = x < 400 ? 148 + Math.round((x - 364) * 0.36) : x < 570 ? 161 : 161 - Math.round((x - 570) * 0.3);
        g.fillStyle = C.hullD; g.fillRect(x, tp - 1, 1, 201 - tp); g.fillStyle = C.hull; g.fillRect(x, tp + 1, 1, 199 - tp); g.fillStyle = C.hullL; g.fillRect(x, tp + 1, 1, 1);
        g.fillStyle = C.frost; if (hash(x) > 0.35) g.fillRect(x, tp, 1, 1); if (hash(x * 1.7) > 0.82) g.fillRect(x, tp + 2, 1, 1 + Math.round(hash(x * 2.3) * 2)); }   // frost and small icicles on the rail
      g.fillStyle = C.hullD; g.fillRect(363, 148, 2, 52); g.fillRect(613, 146, 2, 54); for (y = 170; y < 199; y += 5) g.fillRect(364, y, 250, 1); g.fillStyle = C.plank; for (y = 172; y < 199; y += 5) g.fillRect(366, y, 246, 1);
      g.fillStyle = '#3E4646'; g.fillRect(364, 177, 250, 3); g.fillStyle = C.hullD; for (i = 0; i < 6; i++) g.fillRect(392 + i * 36, 183, 7, 6);   // the wale, closed ports
      g.fillStyle = '#5E6868'; for (i = 0; i < 3; i++) g.fillRect(588 + i * 8, 154, 4, 5);   // stern windows, dark
      L = { sky: sky.c, far: far.c, ship: sh.c };
      var us = cv(); g = us.g; ourSide(g, P); g.fillStyle = '#D8E2E2'; for (y = 46; y < 200; y += 3) if (hash(y) > 0.4) g.fillRect(56, y, 2, 1); g.fillStyle = '#C8D2D2'; for (y = 46; y < 108; y += 9) g.fillRect(0, y + 2, Math.round(140 * (1 - (y - 46) / 70)), 1);   // frost on our mast and sail folds
      L.us = us.c;
      var dk = cv(); g = dk.g; railDeck(g, P); props(g, P);
      function frost(x0, x1, y0, y1, side) { for (var yy = y0; yy < y1; yy++) { var reach = Math.round((x1 - x0) * (0.55 + 0.45 * Math.sin(yy * 0.09) * Math.sin(yy * 0.023 + 1))); for (var q = 0; q < reach; q++) { var xx = side < 0 ? x0 + q : x1 - 1 - q, edge = q / Math.max(1, reach);
          if (edge < 0.55 || ((xx + yy) & 1) === 0 && edge < 0.85) { g.fillStyle = edge < 0.25 ? '#8E9C9E' : '#76848A'; g.fillRect(xx, yy, 1, 1); } } } }
      frost(0, 30, 222, 360, -1); frost(610, 640, 222, 360, 1); g.fillStyle = '#8E9C9E'; g.fillRect(0, 199, 640, 1); dith(g, '#76848A', 0, 222, 640, 2, 0.5);   // frost creeping in from the edges and along the rail
      for (i = 0; i < 9; i++) { var fx = 80 + i * 60 + Math.round(hash(i + 60) * 30), fy = 236 + Math.round(hash(i + 61) * 110); blob(g, fx, fy, 6 + (i % 3) * 3, 2, '#5E686C'); }   // thin frost patches
      L.deck = dk.c;
      /* fog band texture (full res) */
      FB = cv(1600, 140); g = FB.g; g.imageSmoothingEnabled = true; for (i = 0; i < 70; i++) { var bx = hash(i + 100) * 1600, by = 40 + hash(i + 200) * 60, br = 40 + hash(i + 300) * 90;
        [bx - 1600, bx, bx + 1600].forEach(function (cx) { var rg = g.createRadialGradient(cx, by, 0, cx, by, br); rg.addColorStop(0, 'rgba(214,226,222,0.5)'); rg.addColorStop(1, 'rgba(214,226,222,0)'); g.fillStyle = rg; g.fillRect(cx - br, by - br, br * 2, br * 2); }); }
    }
    function fog(ctx, t, y, spd, al, sc) { var off = ((t * spd) % 1600 + 1600) % 1600; ctx.globalAlpha = al; ctx.imageSmoothingEnabled = true; for (var k = -1; k <= 1; k++) ctx.drawImage(FB.c, 0, 0, 1600, 140, k * 1600 * sc - off * sc, y, 1600 * sc, 140 * sc * 0.8); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; }
    function paint(ctx, t, s, opt) {
      if (!L) build(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; blit(ctx, L.sky);
      var sx = 430, sy = 236, rg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 300); rg.addColorStop(0, 'rgba(236,236,214,0.55)'); rg.addColorStop(0.25, 'rgba(220,226,206,0.22)'); rg.addColorStop(1, 'rgba(200,214,204,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, 1280, 330);   // the low sun, soft, at left
      ctx.fillStyle = 'rgba(238,236,216,0.55)'; ctx.beginPath(); ctx.arc(sx, sy, 30, 0, TAU); ctx.fill();
      if (opt && opt.skyOnly) return;
      fog(ctx, t, 150, 0.006, 0.22, 1.1);
      blit(ctx, L.far);
      var gb = Math.floor(t / 1800) % 5, ga = t % 1800; if (ga < 300) { var gq = [[136, 91], [190, 103], [262, 127], [160, 141], [176, 138]][gb]; ctx.fillStyle = '#E2E8E4'; ctx.fillRect(gq[0] * 2 - 2 + (ga < 150 ? 2 : 0), gq[1] * 2 - 10, 4, 3); }   // a gull turns its head
      var sg = ctx.createLinearGradient(0, 310, 0, 440); sg.addColorStop(0, '#62767A'); sg.addColorStop(1, '#2E3C42'); ctx.fillStyle = sg; ctx.fillRect(0, 316, 1280, 124); ctx.fillStyle = '#A8B8B2'; ctx.fillRect(0, 315, 1280, 2);
      for (var i = 0; i < 44; i++) { var wy = 320 + (i * 29) % 76, wx = ((hash(i + 8) * 1400 + t * 0.006) % 1400) - 60; ctx.fillStyle = wx < 700 ? 'rgba(222,226,206,0.3)' : 'rgba(170,190,186,0.3)'; ctx.fillRect(wx, wy, 8 + (i % 4) * 5, 1.5); }   // the sun's track on the water at left
      for (i = 0; i < 9; i++) { var fw = 20 + hash(i + 400) * 46, fx = ((hash(i + 410) * 1500 - t * (0.006 + hash(i + 420) * 0.006)) % 1500 + 1500) % 1500 - 110, fy = 318 + hash(i + 430) * 70, fb = Math.sin(t / 1300 + i) * 1.2;   // ice floes drifting
        ctx.fillStyle = '#4E5E60'; ctx.fillRect(fx - fw / 2, fy + 3 + fb, fw, 3); ctx.fillStyle = '#D6E2E2'; ctx.fillRect(fx - fw / 2 + 2, fy + fb, fw - 4, 4); ctx.fillStyle = '#F0F4F2'; ctx.fillRect(fx - fw / 2 + 2, fy + fb, fw * 0.5, 1.5); }
      fog(ctx, t, 236, 0.011, 0.3, 1.0);
      var bob = Math.sin(t / 2100) * 1.6; ctx.imageSmoothingEnabled = false; ctx.drawImage(L.ship, 0, 0, 640, 360, 0, bob, 1280, 720);
      fog(ctx, t, 290, -0.016, 0.26, 0.8);
      blit(ctx, L.us); lantern(ctx, 136, 200, t, 7, ['220,226,210', '#DCE0CC', '#B8BCA8'], 0.5);
      blit(ctx, L.deck);
      ctx.fillStyle = 'rgba(120,150,170,0.08)'; ctx.fillRect(0, 440, 1280, 280);   // cold light on the deck
      var F = feetOf(s); F.ours.forEach(function (q, k) {   // breath puffs from our three, one every 2.4 s each
        var per = 2400, a = (t + k * 800) % per; if (a > 1100) return; var u = a / 1100, hx = q.x + 20 + u * 26, hy = (q.feetY || 500) - (q.h || 116) * 0.8 - u * 14, r = 4 + u * 12;
        ctx.fillStyle = 'rgba(230,238,240,' + (0.32 * (1 - u) * Math.min(1, a / 120)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(hx, hy, r, r * 0.6, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx - r * 0.6, hy + 2, r * 0.6, r * 0.4, 0, 0, TAU); ctx.fill(); });
    }
    return { key: 'C', name: 'C  WRECK FOG', paint: paint, light: 'from the left, a low pale sun (cold, soft)' };
  }

  window.SEAS = [makeSea1(), makeA(), makeB(), makeC()];
  window.SEAS.TEST = TEST;
})();
