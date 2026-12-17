/* THE HERO PATH (brief 103, Opus 5.5 helper, 2026-12-15). Built to brainstorm 62 section 6, ms by ms:
   BOSS DEFEATED -> a GOLD chest drops -> THE MAST OF LANTERNS climbs to LEGENDARY (MYTHICAL flickers, stays dark) -> the LIGHTHOUSE LANCE rises
   -> THE TEST CUT (straw F .. anchor A cut in ONE charge, the iron cannon S holds) -> "A" slams -> the splash -> the card.
   Every frame is a PURE FUNCTION of (variant, ms): HERO.frame(ms) draws it; hero.html?t=ms shows a still. The camera, hit-stops, shakes and
   flashes are a JUICE timeline (juice.js). The world is drawn at ART px (1 art px = 1 px) on a tall canvas (the mast goes far above the deck)
   and the camera blits it at a WHOLE number of screen px per art px when it lands (2 = the fight's own scale, 3, 4); only moves are fractional.
   Read only: deck-*.png, evo/genome.js + chestgen.js + chestbig.js (the BIG gold B chest, round 2), shared/people.js (the captain), m4 weapons (M4.raster, M4ART), stage-hud-*.png. */
(function () {
  'use strict';
  var J = window.JUICE, R = Math.round, PI = Math.PI, PI2 = PI * 2, clamp = J.clamp, lerp = J.lerp, rgba = J.rgba, mix = J.mix, hash = J.hash, rng = J.rng, E = J.ease;
  var W = 1280, H = 720, AW = 720, TOP = 400, WH = 360 + TOP;      // world canvas: art y from -TOP to 360
  var INK = '#140C1C', CREAM = '#F4ECD8';
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC' }, { n: 'UNCOMMON', c: '#5CE06A' }, { n: 'RARE', c: '#4AA0FF' }, { n: 'EPIC', c: '#B060FF' },
    { n: 'LEGENDARY', c: '#FFD23C' }, { n: 'MYTHICAL', c: '#FF2E63' }, { n: 'CALAMITY', c: '#19D3C5' }];
  var GRADE = { F: '#9A8C7A', E: '#C9BFA6', D: '#6FD27E', C: '#5CB0FF', B: '#C08AFF', A: '#FFD23C', S: '#FF4A6A' }, GL = 'FEDCBAS';
  var GOLD = '#FFC440';

  /* ------------------------------------------------ the set (art px) */
  var FEET = 252, MX = 200, CHX = 200, CAP0 = 110, HC = 24, LX = MX + 12;
  var LY = [120, 40, -40, -120, -194, -272];                         // lanterns 1..6 (UNCOMMON .. CALAMITY), centre y
  var YARD = [{ y: 104, hw: 80, h: 70 }, { y: 24, hw: 70, h: 66 }, { y: -56, hw: 60, h: 60 }, { y: -136, hw: 50, h: 54 }];
  var NEST = -258, MTOP = -312;
  var TX = [268, 320, 380, 434, 492, 568, 658], TW = [36, 44, 52, 32, 60, 68, 88];   // the test targets F..S (round 2: 2x bigger): centre x, width; the world is 720 wide (the deck art extended)
  var VAR = {
    leg: { r: 4, g: 'A', w: 'lighthouse', name: 'LIGHTHOUSE LANCE', k: 1.1, glow: '#FFF0A8', grow: 1.5 },
    unc: { r: 1, g: 'B', w: 'boathook', name: 'BOAT HOOK', k: 1.15, glow: '#E8F0F8', grow: 1 },
    rare: { r: 2, g: 'D', w: 'compass', name: 'COMPASS RAPIER', k: 1.4, glow: '#BFE0FF', grow: 4 / 3 }
  };
  var RODDS = [50, 25, 15, 7, 2.5, 0.45, 0.05], GODDS = { F: 15, E: 20, D: 22, C: 20, B: 13, A: 7.5, S: 2.5 };
  var DMG = [60, 90, 160, 420, 1100, 2900, 8400], GMUL = { F: 0.8, E: 0.9, D: 1, C: 1.1, B: 1.25, A: 1.4, S: 1.7 }, MINE = 640;

  /* ------------------------------------------------ setup */
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var IMG = {}; ['sky', 'ship', 'deck'].forEach(function (k) { var im = new Image(); im.src = base + 'deck-' + k + '.png'; IMG[k] = im; });
  ['hud-top', 'hud-bottom'].forEach(function (k) { var im = new Image(); im.src = base + 'stage-' + k + '.png'; IMG[k] = im; });
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c: c, g: g }; }
  var WC = cv(AW, WH), WG = WC.g;           // the world (art px)
  var CAP = cv(220, 160);                    // the captain + his weapon (art px), blitted at the camera scale
  var CHC = cv(100, 96);                     // the chest (native px)
  var me = null;

  /* ------------------------------------------------ pixel painter (copied from boards.js) */
  function segD(px, py, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, u = L ? clamp(((px - x0) * dx + (py - y0) * dy) / L, 0, 1) : 0, qx = x0 + u * dx - px, qy = y0 + u * dy - py; return Math.sqrt(qx * qx + qy * qy); }
  function PC(w, h) {
    var o = cv(w, h), g = o.g, p = { c: o.c, g: g, w: w, h: h };
    p.r = function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(R(x), R(y), R(ww), R(hh)); };
    p.disc = function (cx, cy, r, col) { g.fillStyle = col; for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (var x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { var d = (x + 0.5 - cx) * (x + 0.5 - cx) + (y + 0.5 - cy) * (y + 0.5 - cy); if (d <= r * r) g.fillRect(x, y, 1, 1); } };
    p.ell = function (cx, cy, rx, ry, col) { g.fillStyle = col; for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; if (a * a + b * b <= 1) g.fillRect(x, y, 1, 1); } };
    p.poly = function (pts, col) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); g.fillStyle = col;
      for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) for (var x = Math.floor(x0); x <= Math.ceil(x1); x++) { var px = x + 0.5, py = y + 0.5, ins = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins; } if (ins) g.fillRect(x, y, 1, 1); } };
    p.thick = function (x0, y0, x1, y1, wd, col) { var rr = wd / 2; g.fillStyle = col; for (var y = Math.floor(Math.min(y0, y1) - rr); y <= Math.ceil(Math.max(y0, y1) + rr); y++) for (var x = Math.floor(Math.min(x0, x1) - rr); x <= Math.ceil(Math.max(x0, x1) + rr); x++) { if (segD(x + 0.5, y + 0.5, x0, y0, x1, y1) <= rr) g.fillRect(x, y, 1, 1); } };
    p.outline = function (col) { var d = g.getImageData(0, 0, w, h), a = d.data, src = new Uint8ClampedArray(a), n = parseInt((col || INK).slice(1), 16);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4; if (src[i + 3] > 0) continue; var hit = false;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { var xx = x + q[0], yy = y + q[1]; if (xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3] > 0) hit = true; });
        if (hit) { a[i] = (n >> 16) & 255; a[i + 1] = (n >> 8) & 255; a[i + 2] = n & 255; a[i + 3] = 255; } }
      g.putImageData(d, 0, 0); return p; };
    return p;
  }

  /* ------------------------------------------------ ART: the rig (mast, yards, nest, the black flag), sails, lanterns */
  var WOOD = { d: '#4A2E1A', m: '#6B4428', l: '#86592C', h: '#AC7A40' }, IRON = { d: '#262A36', m: '#4A5468', l: '#6A7488', h: '#9AA6B8' };
  var RIG = null;
  function rigArt() {   // x MX-110 .. MX+110, y MTOP-14 .. 206
    var x0 = MX - 110, y0 = MTOP - 14, p = PC(220, 206 - y0), X = function (x) { return x - x0; }, Y = function (y) { return y - y0; };
    /* the mast: 8 wide, lit left */
    p.r(X(MX - 4), Y(MTOP), 8, 206 - MTOP, WOOD.m); p.r(X(MX - 4), Y(MTOP), 2, 206 - MTOP, WOOD.l); p.r(X(MX + 2), Y(MTOP), 2, 206 - MTOP, WOOD.d);
    for (var y = MTOP + 30; y < 200; y += 52) { p.r(X(MX - 5), Y(y), 10, 3, IRON.m); p.r(X(MX - 5), Y(y), 10, 1, IRON.h); }   // iron hoops
    /* yards */
    YARD.forEach(function (yd) { p.r(X(MX - yd.hw), Y(yd.y - 2), yd.hw * 2, 4, WOOD.m); p.r(X(MX - yd.hw), Y(yd.y - 2), yd.hw * 2, 1, WOOD.h); p.r(X(MX - yd.hw), Y(yd.y + 1), yd.hw * 2, 1, WOOD.d);
      p.r(X(MX - yd.hw - 2), Y(yd.y - 3), 3, 6, WOOD.d); p.r(X(MX + yd.hw - 1), Y(yd.y - 3), 3, 6, WOOD.d); });
    /* the crow's nest */
    p.r(X(MX - 16), Y(NEST - 10), 32, 12, WOOD.m); p.r(X(MX - 16), Y(NEST - 10), 32, 2, WOOD.h); for (var xx = MX - 14; xx < MX + 16; xx += 6) p.r(X(xx), Y(NEST - 8), 1, 10, WOOD.d);
    p.r(X(MX - 16), Y(NEST - 4), 32, 2, IRON.m); p.poly([[X(MX - 16), Y(NEST + 2)], [X(MX + 16), Y(NEST + 2)], [X(MX + 6), Y(NEST + 8)], [X(MX - 6), Y(NEST + 8)]], WOOD.d);
    /* the black flag at the top (a pirate ship) */
    p.poly([[X(MX + 4), Y(MTOP)], [X(MX + 30), Y(MTOP + 2)], [X(MX + 26), Y(MTOP + 8)], [X(MX + 32), Y(MTOP + 14)], [X(MX + 4), Y(MTOP + 15)]], '#1A1420');
    p.disc(X(MX + 15), Y(MTOP + 6), 3, '#E8E0D0'); p.r(X(MX + 13), Y(MTOP + 9), 5, 2, '#E8E0D0'); p.r(X(MX + 13), Y(MTOP + 5), 1, 1, '#1A1420'); p.r(X(MX + 16), Y(MTOP + 5), 1, 1, '#1A1420');
    p.r(X(MX - 1), Y(MTOP - 6), 3, 6, IRON.l);
    /* lantern brackets (iron arms from the mast) */
    LY.forEach(function (ly) { p.r(X(MX + 4), Y(ly - 13), LX - MX - 2, 2, IRON.m); p.r(X(LX - 1), Y(ly - 13), 2, 3, IRON.d); });
    p.outline(INK); return { c: p.c, x0: x0, y0: y0 };
  }
  var CREAMP = { l: '#F8EED8', m: '#E6D6B4', s: '#BCA67E', d: '#8C7656' };
  function palOf(col) { return { l: mix(col, '#FFFFFF', 0.55), m: mix(col, '#F4E8CC', 0.18), s: mix(col, '#140C1C', 0.32), d: mix(col, '#140C1C', 0.55) }; }
  var SAILS = {};
  function sailArt(i, key, P) {
    var k = i + key; if (SAILS[k]) return SAILS[k];
    var yd = YARD[i], w = yd.hw * 2 - 8, h = yd.h, p = PC(w + 2, h + 8), cx = (w + 2) / 2;
    for (var y = 0; y < h + 6; y++) {
      var u = y / h, side = R(3 * Math.sin(PI * clamp(u, 0, 1))), xl = 1 + side, xr = w + 1 - side;
      for (var x = xl; x < xr; x++) { var fx = (x - cx) / (w / 2), foot = h + R(5 * (1 - fx * fx)) - 3; if (y > foot) continue;
        var c = P.m; if (x < xl + 3 || y < 2) c = P.l; else if (x > xr - 5 || y > foot - 3) c = P.s; if ((x - 1) % 14 === 0 && y > 1 && y < foot - 2) c = P.s;
        if (y === R(h * 0.28) && x > xl + 2 && x < xr - 3) c = P.d; p.g.fillStyle = c; p.g.fillRect(x, y, 1, 1); }
    }
    for (var rx = 8; rx < w - 4; rx += 10) p.r(rx, R(h * 0.28) + 1, 1, 2, P.d);   // reef points
    p.outline(INK); return (SAILS[k] = p.c);
  }
  var LANTS = {};
  function lanternArt(state, col) {   // 17 x 22; state 0 dark, 1 lit, 2 white-hot
    var k = state + (col || ''); if (LANTS[k]) return LANTS[k];
    var p = PC(17, 22), gl = state === 2 ? '#FFFFFF' : state ? col : '#231E33';
    p.r(6, 0, 5, 2, IRON.m); p.r(3, 2, 11, 3, IRON.d); p.r(3, 2, 11, 1, IRON.l);
    p.r(4, 5, 9, 11, gl);
    if (state === 1) { p.r(7, 7, 3, 7, '#FFFFFF'); p.r(6, 9, 5, 4, mix(col, '#FFFFFF', 0.6)); p.r(7, 9, 3, 4, '#FFFFFF'); p.r(5, 6, 1, 9, mix(col, '#FFFFFF', 0.45)); }
    else if (!state) { p.r(5, 6, 1, 8, '#3A3450'); p.r(5, 6, 4, 1, '#3A3450'); }
    p.r(3, 5, 1, 11, IRON.d); p.r(13, 5, 1, 11, IRON.d); p.r(8, 5, 1, 11, state === 2 ? mix(col || '#FFFFFF', '#FFFFFF', 0.4) : IRON.d);
    p.r(3, 16, 11, 2, IRON.d); p.r(3, 16, 11, 1, IRON.m); p.r(5, 18, 7, 2, IRON.d);
    p.outline(INK); return (LANTS[k] = p.c);
  }

  /* ------------------------------------------------ ART: the seven test targets (pirate props), floor at y 62, centre x 25 */
  var TARG = [];
  /* round 2: the targets are drawn at 2x (100 x 128, floor at y 124): the shapes in half-units, then 1-px detail (grain, straw, rivets) on top */
  function scaled(P2, k) { var o = {}; ['r', 'disc', 'ell', 'thick'].forEach(function (f) { o[f] = function () { var a = [].slice.call(arguments); if (f === 'r') { a[0] *= k; a[1] *= k; a[2] *= k; a[3] *= k; } else if (f === 'disc') { a[0] = a[0] * k + k / 2 - 0.5; a[1] = a[1] * k + k / 2 - 0.5; a[2] *= k; } else if (f === 'ell') { a[0] = a[0] * k + k / 2 - 0.5; a[1] = a[1] * k + k / 2 - 0.5; a[2] *= k; a[3] *= k; } else { for (var j = 0; j < 5; j++) a[j] *= k; } return P2[f].apply(null, a); }; });
    o.poly = function (pts, c) { return P2.poly(pts.map(function (q) { return [q[0] * k, q[1] * k]; }), c); }; o.g = P2.g; o.clear = function (x, y, w, h) { P2.g.clearRect(x * k, y * k, w * k, h * k); }; return o; }
  function targetArt(i) {
    var P2 = PC(100, 128), p = scaled(P2, 2), b = 62, cx = 25;
    if (i === 0) {   // F: a straw dummy on a post
      p.r(cx - 1, b - 30, 3, 30, WOOD.m); p.r(cx - 1, b - 30, 1, 30, WOOD.h); p.r(cx - 6, b - 2, 13, 2, WOOD.d);
      p.ell(cx, b - 30, 8, 11, '#D8B060'); p.ell(cx - 2, b - 32, 4, 7, '#ECC878'); p.r(cx - 8, b - 34, 16, 2, '#A88030'); p.r(cx - 8, b - 25, 16, 2, '#A88030');
      p.r(cx - 12, b - 38, 24, 3, '#C09848'); p.r(cx - 12, b - 38, 24, 1, '#ECC878'); p.disc(cx, b - 46, 5.5, '#D8B060'); p.disc(cx - 1.5, b - 47.5, 2.5, '#ECC878'); p.r(cx - 3, b - 46, 2, 1, '#6B4428'); p.r(cx + 1, b - 46, 2, 1, '#6B4428');
    } else if (i === 1) {   // E: a barrel
      p.ell(cx, b - 16, 11, 17, '#7A4A26'); p.r(cx - 10, b - 32, 21, 32, '#7A4A26'); for (var x = cx - 8; x < cx + 10; x += 5) p.r(x, b - 31, 1, 30, '#5A3418'); p.r(cx - 10, b - 32, 3, 32, '#9A6436');
      p.r(cx - 11, b - 27, 23, 3, IRON.m); p.r(cx - 11, b - 27, 23, 1, IRON.h); p.r(cx - 11, b - 8, 23, 3, IRON.m); p.r(cx - 11, b - 8, 23, 1, IRON.h); p.r(cx - 9, b - 34, 19, 3, '#AC7A40');
    } else if (i === 2) {   // D: a cargo crate
      p.r(cx - 13, b - 32, 26, 32, '#86592C'); p.r(cx - 13, b - 32, 26, 3, '#AC7A40'); p.r(cx - 13, b - 32, 3, 32, '#9A6A36'); for (var yy = b - 24; yy < b; yy += 8) p.r(cx - 12, yy, 24, 1, '#5A3A1E');
      p.thick(cx - 10, b - 28, cx + 10, b - 3, 3, '#5A3A1E'); p.thick(cx + 10, b - 28, cx - 10, b - 3, 3, '#5A3A1E'); p.r(cx - 13, b - 3, 26, 3, '#5A3A1E');
    } else if (i === 3) {   // C: a thick upright log
      p.r(cx - 8, b - 46, 16, 46, '#5A3A1E'); p.r(cx - 8, b - 46, 5, 46, '#7A5030'); p.r(cx + 5, b - 46, 3, 46, '#3E2614'); p.ell(cx, b - 46, 8, 3, '#C9A070'); p.ell(cx, b - 46, 4, 1.5, '#A88050');
      p.r(cx + 2, b - 30, 3, 8, '#3E2614'); p.r(cx - 4, b - 16, 2, 6, '#3E2614'); p.r(cx - 9, b - 2, 18, 2, '#3E2614');
    } else if (i === 4) {   // B: a ballast boulder
      p.poly([[cx - 15, b], [cx - 14, b - 18], [cx - 8, b - 32], [cx + 4, b - 36], [cx + 13, b - 26], [cx + 15, b - 10], [cx + 14, b]], '#5A6070');
      p.poly([[cx - 13, b - 18], [cx - 7, b - 31], [cx + 3, b - 34], [cx - 2, b - 22]], '#8A92A4'); p.poly([[cx + 6, b - 4], [cx + 13, b - 12], [cx + 14, b], [cx + 6, b]], '#3E4250');
      p.r(cx - 2, b - 20, 8, 2, '#3E4250'); p.r(cx + 4, b - 18, 2, 6, '#3E4250'); p.r(cx - 10, b - 8, 6, 2, '#3E4250');
    } else if (i === 5) {   // A: an iron anchor standing on its crown
      p.r(cx - 2, b - 50, 5, 44, IRON.m); p.r(cx - 2, b - 50, 1, 44, IRON.h); p.r(cx - 12, b - 46, 25, 4, IRON.m); p.r(cx - 12, b - 46, 25, 1, IRON.h);
      p.disc(cx + 0.5, b - 55, 5, IRON.m); p.clear(cx - 1, b - 57, 3, 4);
      p.thick(cx - 15, b - 16, cx, b - 3, 5, IRON.m); p.thick(cx + 16, b - 16, cx, b - 3, 5, IRON.m); p.poly([[cx - 19, b - 22], [cx - 12, b - 18], [cx - 17, b - 12]], IRON.l); p.poly([[cx + 20, b - 22], [cx + 13, b - 18], [cx + 18, b - 12]], IRON.l);
      p.r(cx - 3, b - 4, 7, 4, IRON.d);
    } else {   // S: an iron ship's cannon on a low sled carriage, the muzzle at you (the barrel sits at the blade's height)
      p.r(cx - 16, b - 8, 36, 6, '#6B4428'); p.r(cx - 16, b - 8, 36, 1, '#AC7A40'); p.r(cx + 10, b - 11, 10, 4, '#6B4428');
      p.disc(cx - 10, b - 3, 3, '#4A2E1A'); p.disc(cx + 12, b - 3, 3, '#4A2E1A');
      p.poly([[cx - 21, b - 19], [cx + 15, b - 20], [cx + 20, b - 16], [cx + 20, b - 10], [cx + 15, b - 7], [cx - 21, b - 9]], IRON.d);
      p.poly([[cx - 21, b - 19], [cx + 15, b - 20], [cx + 18, b - 17], [cx - 21, b - 16]], IRON.m);
      p.r(cx - 24, b - 21, 4, 14, IRON.m); p.r(cx - 24, b - 21, 4, 1, IRON.h); p.r(cx - 25, b - 17, 2, 6, '#05030A');
      p.r(cx - 6, b - 20, 2, 13, IRON.m); p.r(cx + 5, b - 20, 2, 13, IRON.m); p.disc(cx + 21, b - 13, 2.5, IRON.m);
    }
    /* 1-px detail on the 2x drawing */
    var d = P2, B = 124, C = 50, rr2 = rng(70 + i);
    if (i === 0) { for (var k2 = 0; k2 < 14; k2++) { var sx2 = C - 14 + R(rr2() * 28), sy2 = B - 80 + R(rr2() * 34); d.r(sx2, sy2, 1, 3 + R(rr2() * 3), '#A88030'); } d.r(C - 24, B - 72, 2, 6, '#ECC878'); d.r(C + 22, B - 72, 2, 6, '#ECC878'); }
    if (i === 1 || i === 2 || i === 3) for (var k3 = 0; k3 < 10; k3++) d.r(C - 16 + R(rr2() * 32), B - 60 + R(rr2() * 56), 3 + R(rr2() * 4), 1, i === 3 ? '#3E2614' : '#5A3418');
    if (i === 1) [[C - 18, B - 52], [C + 18, B - 52], [C - 18, B - 14], [C + 18, B - 14]].forEach(function (q) { d.r(q[0], q[1], 2, 2, IRON.h); });
    if (i === 2) [[C - 22, B - 60], [C + 20, B - 60], [C - 22, B - 6], [C + 20, B - 6]].forEach(function (q) { d.r(q[0], q[1], 2, 2, '#D8B888'); });
    if (i === 4) for (var k4 = 0; k4 < 8; k4++) d.r(C - 20 + R(rr2() * 40), B - 50 + R(rr2() * 44), 2, 2, k4 % 2 ? '#8A92A4' : '#3E4250');
    if (i === 5) for (var k5 = 0; k5 < 6; k5++) d.r(C - 3 + R(rr2() * 8), B - 90 + R(rr2() * 70), 2, 2, '#6A3A2A');   // rust
    if (i === 6) [[C - 40, B - 40], [C - 12, B - 40], [C + 10, B - 40], [C + 30, B - 38]].forEach(function (q) { d.r(q[0], q[1], 2, 2, IRON.h); });
    P2.outline(INK);
    var cut = 124 - HC, top = cv(100, cut), bot = cv(100, 128 - cut); top.g.drawImage(P2.c, 0, 0); bot.g.drawImage(P2.c, 0, -cut);
    /* the content box of each half (for the flight and the letter) */
    function box(c) { var w = c.width, h = c.height, dd = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (dd[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }
    var all = box(P2.c); return { c: P2.c, top: top.c, bot: bot.c, cut: cut, tb: box(top.c), topH: 124 - all.y0 };
  }

  /* ------------------------------------------------ ART: sky above the deck art, moon, stars */
  var SKYX = null;
  function skyExt() {
    var p = PC(AW, TOP), cols = ['#2A1E44', '#261B3F', '#22183A', '#1E1534', '#1A122E', '#160F28', '#130D23', '#110B1F'];
    for (var y = 0; y < TOP; y++) { var k = clamp(Math.floor((TOP - y) / 50), 0, 7); p.r(0, y, AW, 1, cols[k]); }
    var rr = rng(91); for (var i = 0; i < 120; i++) { var x = R(rr() * AW), y = R(rr() * TOP), b = rr(); p.r(x, y, 1, 1, b > 0.85 ? '#FFF4D8' : b > 0.5 ? '#B8B0D8' : '#6A6290'); if (b > 0.93) { p.r(x - 1, y, 3, 1, '#B8B0D8'); p.r(x, y - 1, 1, 3, '#B8B0D8'); p.r(x, y, 1, 1, '#FFFFFF'); } }
    var mx = 470, my = TOP - 250; p.disc(mx, my, 20, '#E8E0C8'); p.disc(mx - 3, my - 3, 16, '#F6F0DC'); p.disc(mx + 6, my + 4, 4, '#D0C6AA'); p.disc(mx - 7, my + 7, 3, '#D8CEB2'); p.disc(mx + 2, my - 9, 2.5, '#E0D6BA');
    return p.c;
  }

  /* ------------------------------------------------ weapons (m4's native rasteriser) */
  var WD = {};
  function wdef(id, k) { var key = id + '_' + R(k * 100); if (WD[key]) return WD[key]; var d0 = window.M4ART[id], d = {}; for (var q in d0) d[q] = d0[q]; d.id = d0.id + '_h103_' + R(k * 100); d.k = k; return (WD[key] = d); }
  function wlen(id, k) { return window.M4ART[id].len * k; }
  /* the grip probe (M4.grip needs the dojo engine booted; this is the same method on PEOPLE directly): the captain drawn with and without his weapon */
  var GRIPS = {};
  function grip(anim, tick) {
    var key = anim + tick; if (GRIPS[key]) return GRIPS[key];
    var A = cv(200, 150), B = cv(200, 150); PEOPLE.draw(A.g, me, 100, 130, { size: 'stage', anim: anim, tick: tick }); PEOPLE.draw(B.g, me, 100, 130, { size: 'stage', anim: anim, tick: tick, noWeapon: true });
    var dA = A.g.getImageData(0, 0, 200, 150).data, dB = B.g.getImageData(0, 0, 200, 150).data, pts = [];
    for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) { var o = (y * 200 + x) * 4; if (dA[o + 3] > 100 && (dB[o + 3] < 100 || Math.abs(dA[o] - dB[o]) + Math.abs(dA[o + 1] - dB[o + 1]) + Math.abs(dA[o + 2] - dB[o + 2]) > 30)) pts.push([x, y]); }
    if (pts.length < 12) return (GRIPS[key] = { dx: 6, dy: -20, ang: 60 });
    var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
    var sxx = 0, syy = 0, sxy = 0; pts.forEach(function (p) { var u = p[0] - cx, v = p[1] - cy; sxx += u * u; syy += v * v; sxy += u * v; });
    var th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ex = Math.cos(th), ey = Math.sin(th), tmin = 1e9, tmax = -1e9;
    pts.forEach(function (p) { var t = (p[0] - cx) * ex + (p[1] - cy) * ey; tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); });
    if (Math.hypot(cx + ex * tmax - 100, cy + ey * tmax - 99) < Math.hypot(cx + ex * tmin - 100, cy + ey * tmin - 99)) { ex = -ex; ey = -ey; var t0 = tmin; tmin = -tmax; tmax = -t0; }
    var best = tmin + 3, bn = 0; for (var t = tmin; t < tmin + 9; t += 1) { var n = 0; pts.forEach(function (p) { if (Math.abs((p[0] - cx) * ex + (p[1] - cy) * ey - t) < 0.75) n++; }); if (n > bn) { bn = n; best = t; } }
    return (GRIPS[key] = { dx: R(cx + ex * (best - 1.5) - 100), dy: R(cy + ey * (best - 1.5) - 130), ang: (Math.atan2(ex, -ey) * 180 / PI + 360) % 360 });
  }

  /* ================================================ THE PLAN: every beat's ms (LEGENDARY A = brainstorm 62 section 6 exactly) */
  function plan(vk) {
    var V = VAR[vk], r = V.r, gi = GL.indexOf(V.g), TL = J.timeline().start({ s: 2, x: 320, y: 180 }), P = { v: vk, V: V, r: r, g: V.g, gi: gi, TL: TL, beats: [] };
    function beat(name, a, b, hold, note) { P.beats.push({ name: name, a: a, b: b, hold: hold || 0, note: note || '' }); }
    P.dim0 = 800; P.drop = 1400; P.land = 1750; P.chestName = 1850; P.rattle = [2750, 2970, 3190]; P.crack = 3400;
    beat('BOSS DEFEATED', 0, 800, 800); beat('HUD dims, camera eases in', 800, 1400); beat('GOLD chest drops on a coin trail', 1400, 1750); beat('LANDS (hit-stop 100, shake 8)', 1750, 1850);
    beat('"GOLD CHEST" + coin glints', 1850, 2750, 900); beat('anticipation: lid rattles 3x', 2750, 3400); beat('lid cracks: the flare shoots up', 3400, 3800);
    TL.cam(800, 600, { s: 3, x: 214, y: 196 }).dim(800, 600, 0.28);
    TL.hitstop(1750, 100).shake(1750, 8, 140);
    P.rattle.forEach(function (a, i) { TL.shake(a, 2 + i * 1.5, 70); });
    TL.cam(2750, 650, { s: 4, x: 200, y: 206 }, 'io');
    TL.flash(P.crack, '#FFB020', 180, 0.22).shake(P.crack, 5, 120).dim(P.crack, 300, 0.06);
    /* the climb: lantern k (1-based) lands at L[k-1].at */
    var L = [], HOLD = [550, 600, 700, 1200], HS = [80, 80, 100, 150], SH = [4, 5, 6, 12];
    L.push({ k: 1, from: P.crack, at: 3800 });
    if (r >= 2) L.push({ k: 2, from: 4350, at: 4600 });
    if (r >= 3) L.push({ k: 3, from: 5200, at: 5500 });
    if (r >= 4) L.push({ k: 4, from: 6700, at: 7050, sputter: [6200, 6700] });
    L.forEach(function (l) { l.hold = HOLD[l.k - 1]; l.hs = HS[l.k - 1]; TL.hitstop(l.at, l.hs).shake(l.at, SH[l.k - 1], l.k === 4 ? 260 : 150); });
    P.L = L; var last = L[L.length - 1], endHold = last.at + last.hold;
    TL.cam(P.crack, 400, { s: 3, x: 214, y: LY[0] + 22 }, 'io');
    L.forEach(function (l, i) { if (i === 0) return; if (l.sputter) { TL.cam(l.sputter[0], 500, { s: 4, x: 212, y: LY[l.k - 1] + 34 }, 'io'); TL.cam(l.from, 350, { y: LY[l.k - 1] + 6 }, 'i'); }
      else TL.cam(l.from - 20, l.at - l.from + 80, { y: LY[l.k - 1] + 22 }, 'io'); });
    L.forEach(function (l) { beat('lantern ' + l.k + ' ' + LAD[l.k].n + ' bursts (hit-stop ' + l.hs + ', shake ' + SH[l.k - 1] + ')', l.at, l.at + l.hold, l.hold); if (l.sputter) { beat('IT KEEPS GOING?: the flare sputters', l.sputter[0], l.sputter[1], 500); beat('it KICKS', l.sputter[1], l.at); } else if (l.k > 1) beat('flare travels', l.from, l.at); });
    if (r >= 4) {
      TL.flash(last.at, '#FFD23C', 300, 0.42); TL.cam(last.at + last.hs, 420, { s: 2, x: 320, y: -128 }, 'o');
      P.flicker = [endHold, endHold + 400]; beat('MYTHICAL flickers once, stays dark', P.flicker[0], P.flicker[1], 400); P.td = [P.flicker[1], P.flicker[1] + 500];
    } else {   /* the near-miss of a low climb: the flare rises toward the next lantern, sputters, dies (honest: it never lights it) */
      P.fizzle = [endHold, endHold + 600]; beat('the flare sputters under lantern ' + (r + 1) + ' and dies', P.fizzle[0], P.fizzle[1], 500);
      TL.cam(P.fizzle[0], 500, { y: LY[r] + 40 }, 'io'); P.td = [P.fizzle[1], P.fizzle[1] + 500];
    }
    beat('TILT DOWN to the chest (lit, grown)', P.td[0], P.td[1]);
    TL.cam(P.td[0], 500, { s: 3, x: 214, y: 196 }, 'io').dim(P.td[0], 500, 0.3);
    /* the weapon */
    var lo = r < 4, OPEN = lo ? 500 : 700, NAME = r >= 4 ? 900 : 600;
    P.open = P.td[1]; P.risen = P.open + OPEN; P.nameEnd = P.risen + NAME;
    TL.flash(P.open, '#FFC440', 220, 0.3).shake(P.open, lo ? 4 : 7, 160).hitstop(P.open, lo ? 40 : 70).dim(P.open, 300, 0.5);
    TL.cam(P.open, OPEN, { s: 4, x: 200, y: 170 }, 'o');
    beat('the lid bursts, the weapon rises in a pillar', P.open, P.risen); beat('its NAME', P.risen, P.nameEnd, NAME);
    /* THE TEST CUT */
    P.pan = [P.nameEnd, P.nameEnd + 500]; P.wind = [P.pan[1], P.pan[1] + 500]; P.slash = P.wind[1];
    TL.cam(P.pan[0], 500, { s: 2, x: 400, y: 180 }, 'io').dim(P.pan[0], 400, 0);
    TL.cam(P.wind[0], 500, { s: 3, x: 300, y: 186 }, 'io');
    beat('THE TEST CUT: pan to the 7 targets', P.pan[0], P.pan[1]); beat('the captain grabs it: WIND-UP', P.wind[0], P.wind[1], 500);
    var D = [150, 180, 220, 280, 350, 450], HSC = [66, 66, 80, 90, 100, 100], cuts = [], t = P.slash, REACH = 24 + wlen(V.w, V.k), x = CAP0 + REACH;
    for (var i = 0; i <= gi && i < 6; i++) {
      var left = TX[i] - TW[i] / 2, right = TX[i] + TW[i] / 2, rem = D[i] - HSC[i], a = R(rem * 0.45), c = rem - a;
      cuts.push({ i: i, t0: t, x0: x, contact: t + a, cx: left, hs: HSC[i], exit: t + D[i], ex: right + 2 });
      TL.hitstop(t + a, HSC[i]).shake(t + a, 3 + i, 90 + i * 20);
      beat('cut ' + GL[i] + ' (hit-stop ' + HSC[i] + ')', t, t + D[i], 0, 'letter held to the end');
      t += D[i]; x = right + 2;
    }
    P.cuts = cuts; P.REACH = REACH; if (!lo) t = Math.max(t, P.slash + 1650);   // the sheet: the cannon beat starts at 13,400
    var bi = Math.min(6, gi + 1), bl = TX[bi] - TW[bi] / 2;
    P.bite = { i: bi, t0: t, x0: x, contact: t + 80, cx: bl + 5, hs: lo ? 160 : 250 };
    P.bite.grind = P.bite.contact + 40 + P.bite.hs; P.bite.back = t + 500; P.slam = t + 600;
    TL.hitstop(P.bite.contact + 40, P.bite.hs).shake(P.bite.contact + 40, lo ? 6 : 10, 260);
    beat('the ' + ['dummy', 'barrel', 'crate', 'log', 'rock', 'anchor', 'cannon'][bi] + ' HOLDS: bite, sparks, ring, pushed back', t, P.slam, P.slam - t);
    TL.cam(P.slash, 180, { s: 4, x: function (tt) { return clamp(capX(P, tt - 60) + REACH - 10, 160, AW - 160); }, y: 190 }, 'o');   // round 2: 2x on the targets
    var GH = lo ? (gi >= 4 ? 900 : 700) : 1500; P.slamEnd = P.slam + GH;
    TL.shake(P.slam, lo ? 7 : 12, 200).flash(P.slam, GRADE[V.g], 220, lo ? 0.2 : 0.32).hitstop(P.slam, lo ? 60 : 90);
    beat('"' + V.g + '" SLAMS + the seal', P.slam, P.slamEnd, GH);
    if (r >= 3) { P.splash = [P.slamEnd, P.slamEnd + 600]; P.card = P.splash[1]; beat('splash freeze: the lance huge', P.splash[0], P.splash[1], 600); }
    else P.card = P.slamEnd;
    P.buttons = P.card + (r >= 4 ? 2000 : 1200);
    TL.cam(P.card, 1, { s: 2, x: 320, y: 180 }, 'snap');
    beat('the card (buttons at ' + P.buttons + ')', P.card, P.buttons, P.buttons - P.card);
    P.T = P.buttons;
    var dmg = R(DMG[r] * GMUL[V.g]), eq = Math.min(MINE, R(dmg * 0.6));
    P.item = { name: V.name, oneIn: R(100 / RODDS[r] * 100 / GODDS[V.g]), serial: 412, dmg: dmg, pct: R((dmg / eq - 1) * 100) };
    return P;
  }

  /* the captain's x during the charge (pure: hit-stops freeze him) */
  function capX(P, t) {
    if (t < P.slash) return CAP0;
    var TL = P.TL, cs = P.cuts, b = P.bite, R0 = P.REACH;
    for (var i = 0; i < cs.length; i++) { var c = cs[i]; if (t < c.exit) {
      if (t < c.contact) return lerp(c.x0, c.cx, E.lin((t - c.t0) / (c.contact - c.t0))) - R0;
      var ins = TL.since(t, c.contact), dur = TL.since(c.exit, c.contact); return lerp(c.cx, c.ex, E.o(ins / dur)) - R0; } }
    if (t < b.contact) return lerp(b.x0, b.cx - 5, E.lin((t - b.t0) / (b.contact - b.t0))) - R0;
    if (t < b.contact + 40) return lerp(b.cx - 5, b.cx, E.o((t - b.contact) / 40)) - R0;
    if (t < b.back) return b.cx - R0;
    return b.cx - R0 - 38 * E.o((t - b.back) / 220);   // knocked back: the cannon wins
  }

  /* ================================================ drawing helpers (screen) */
  function word(g, t, x, y, size, fill, o) {
    o = o || {}; g.save(); g.font = size + 'px "Jersey 25"'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.translate(R(x), R(y)); if (o.sc) g.scale(o.sc, o.sc); if (o.slant) g.transform(1, 0, o.slant, 1, 0, 0); if (o.a !== undefined) g.globalAlpha *= clamp(o.a, 0, 1);
    var hi = mix(fill, '#FFFFFF', 0.55), f = g.createLinearGradient(0, -size * 0.4, 0, size * 0.4); f.addColorStop(0, hi); f.addColorStop(0.42, hi); f.addColorStop(0.42, fill); f.addColorStop(1, fill);
    var ow = Math.max(4, R(size / 12)); g.fillStyle = INK; g.fillText(t, ow, ow * 1.4); g.lineWidth = ow * 2; g.strokeStyle = INK; g.strokeText(t, 0, 0); g.fillStyle = f; g.fillText(t, 0, 0);
    g.restore();
  }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  /* a punch-in: big -> 1 in 110 ms (back ease), held, faded out at `out` */
  function punch(t, at, out) { var a = t - at; if (a < 0 || (out !== undefined && t > out + 160)) return null; var sc = a < 110 ? lerp(1.45, 1, E.back(a / 110)) : 1, al = out !== undefined && t > out ? 1 - (t - out) / 160 : 1; return { sc: sc, a: al * clamp(a / 40, 0, 1) }; }

  /* ================================================ THE FRAME */
  var V = null, S = null, cur = null, MARKS = [], LIGHT = true;   // LIGHT false (HERO.light(false)): no glow, rays, flash or dim: for the pixel-grid check of the sprites
  function mark(tag, ok) { if (ok) MARKS.push(tag); }
  function frame(g, P, t) {
    var TL = P.TL, Vv = P.V, r = P.r; MARKS = [];
    var cam = TL.camAt(t), s = cam.s; if (!TL.moving(t)) s = R(s * 4) / 4 === R(s) ? R(s) : s;
    var vw = W / s, vh = H / s; cam.x = clamp(cam.x, vw / 2, AW - vw / 2); cam.y = clamp(cam.y, -TOP + vh / 2, 360 - vh / 2);
    var sx = R((cam.x - vw / 2) * s) / s, sy = R((cam.y - vh / 2) * s) / s, sh = TL.shakeAt(t);
    function SX(x) { return (x - sx) * s + sh.x; } function SY(y) { return (y - sy) * s + sh.y; }
    var since = function (t0) { return TL.since(t, t0); };

    /* ----- what is lit: the reached level and when each lantern burst */
    var lev = 0; P.L.forEach(function (l) { if (t >= l.at) lev = l.k; });
    var col = LAD[lev].c;

    /* ===== the world (art px) */
    WG.setTransform(1, 0, 0, 1, 0, 0); WG.globalAlpha = 1; WG.globalCompositeOperation = 'source-over';
    WG.drawImage(SKYX, 0, 0); WG.drawImage(IMG.sky, 0, TOP); WG.drawImage(IMG.sky, 100, 0, 80, 360, 640, TOP, 80, 360);
    /* LEGENDARY: the sky warms (a gold wash high up, flat) */
    if (r >= 4 && t >= P.L[3].at) { var gk = (1 - 0.6 * E.o((t - P.L[3].at - 1200) / 900)) * E.o((t - P.L[3].at) / 300); WG.globalCompositeOperation = 'color'; WG.fillStyle = rgba('#FFB020', 0.28 * gk); WG.fillRect(0, 0, AW, TOP + 150); WG.globalCompositeOperation = 'source-over'; }
    WG.drawImage(IMG.ship, 0, TOP); WG.drawImage(IMG.ship, 440, 0, 80, 360, 640, TOP, 80, 360);
    /* sails: each takes the colour of the last lantern whose flood wave has reached it */
    YARD.forEach(function (yd, i) {
      var key = 'c', P2 = CREAMP, wave = 0;
      P.L.forEach(function (l) { var arrive = l.at + l.hs + 30 + Math.abs(yd.y + yd.h / 2 - LY[l.k - 1]) * 0.9; if (t >= arrive) { key = l.k; P2 = palOf(LAD[l.k].c); wave = t - arrive; } });
      var sc = sailArt(i, String(key), P2); WG.drawImage(sc, MX - yd.hw + 3, TOP + yd.y + 2);
      if (wave > 0 && wave < 90) { WG.globalCompositeOperation = 'lighter'; WG.globalAlpha = 0.55 * (1 - wave / 90); WG.drawImage(sc, MX - yd.hw + 3, TOP + yd.y + 2); WG.globalAlpha = 1; WG.globalCompositeOperation = 'source-over'; }
    });
    WG.drawImage(RIG.c, RIG.x0, TOP + RIG.y0);
    /* lanterns */
    for (var k = 1; k <= 6; k++) {
      var l = P.L[k - 1], st = 0, lc = LAD[k].c;
      if (l && t >= l.at) st = t < l.at + l.hs ? 2 : 1;
      if (k === 5 && P.flicker && ((t >= P.flicker[0] + 200 && t < P.flicker[0] + 250) || (t >= P.flicker[0] + 300 && t < P.flicker[0] + 330))) st = 1;
      var la = lanternArt(st, lc), bob = st === 2 ? 0 : 0; WG.drawImage(la, LX - 8, TOP + LY[k - 1] - 11 + bob);
    }
    WG.drawImage(IMG.deck, 0, TOP); WG.drawImage(IMG.deck, 120, 0, 80, 360, 640, TOP, 80, 360);
    /* the targets (they are set up on deck while the camera is up the mast) */
    if (t >= P.td[0]) drawTargets(P, t);
    /* coins on deck (spilled by the drop) */
    drawCoins(P, t);
    /* focus dim (rule 1: the reward is the brightest thing) */
    var dimK = TL.dimAt(t);

    /* ===== blit the world */
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    g.fillStyle = '#05030A'; g.fillRect(0, 0, W, H);
    g.drawImage(WC.c, sx, sy + TOP, vw, vh, sh.x, sh.y, W, H);
    /* shake: fill the strip the shake uncovered with the edge pixels (no black bars) */
    if (sh.x > 0) g.drawImage(g.canvas, sh.x, 0, 1, H, 0, 0, sh.x, H); if (sh.x < 0) g.drawImage(g.canvas, W + sh.x - 1, 0, 1, H, W + sh.x, 0, -sh.x, H);
    if (sh.y > 0) g.drawImage(g.canvas, 0, sh.y, W, 1, 0, 0, W, sh.y); if (sh.y < 0) g.drawImage(g.canvas, 0, H + sh.y - 1, W, 1, 0, H + sh.y, W, -sh.y);
    if (!LIGHT) dimK = 0; if (dimK > 0) { g.fillStyle = 'rgba(10,6,22,' + dimK.toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
    var glow0 = J.glow; if (!LIGHT) J.glow = function () {};

    /* ===== light: lantern glows, sail floods, the flare */
    for (k = 1; k <= 6; k++) { var l2 = P.L[k - 1], lx = SX(LX), ly = SY(LY[k - 1]); if (l2 && t >= l2.at) { var ag = t - l2.at, big = k === 4 ? 1.8 : 1;
        J.glow(g, lx, ly, (60 + 40 * Math.exp(-ag / 300)) * s * 0.5 * big, LAD[k].c, 0.75);
        if (ag < 520) { J.ring(g, lx, ly, (8 + 110 * E.o(TL.since(t, l2.at) / 420)) * s * 0.5 * big, s * 2, 1, LAD[k].c, 0.9 * (1 - ag / 520)); }
        if (ag < 700) J.burst(g, lx, ly, TL.since(t, l2.at), { n: 14 + k * 6, seed: 40 + k, speed: (220 + 60 * k) * s * 0.5, grav: 500 * s * 0.5, life: 700, size: s * 2, cols: [LAD[k].c, '#FFFFFF', mix(LAD[k].c, '#FFFFFF', 0.5)] });
        if (ag < 260 && k === 4) rays(g, lx, ly, 14, 520 * big, 40, LAD[4].c, 0.5 * (1 - ag / 260), t / 900); }
      if (k === 5 && P.flicker) { var fa = t - P.flicker[0]; if ((fa >= 200 && fa < 250) || (fa >= 300 && fa < 330)) J.glow(g, lx, ly, 40 * s, LAD[5].c, 0.6); }
    }
    if (lev >= 4 && t < P.td[1] + 400) { var la4 = t - P.L[3].at; rays(g, SX(LX), SY(LY[3]), 10, 900, 70, LAD[4].c, 0.26 * E.o(la4 / 300), t / 2400); J.glow(g, SX(LX), SY(LY[3]), 150 * s, LAD[4].c, 0.3 * E.o(la4 / 300)); }
    drawFlare(g, P, t, SX, SY, s);

    /* ===== the chest (screen layer, its own whole-px scale) */
    drawChest(g, P, t, SX, SY, s, cam);
    /* ===== the weapon rising out of the chest */
    drawRise(g, P, t, SX, SY, s);
    /* ===== the test cut: the light trail, the captain, sparks, letters */
    drawCut(g, P, t, SX, SY, s);
    drawCaptain(g, P, t, SX, SY, s, dimK);
    drawCutFront(g, P, t, SX, SY, s);

    /* ===== words (they CONFIRM an event, after it) */
    var pc = punch(t, P.chestName, P.rattle[0] + 150); mark('GOLD CHEST', pc && pc.a > 0.99 && pc.sc < 1.02); if (pc) word(g, 'GOLD CHEST', SX(CHX), SY(FEET - 78), 90, GOLD, { sc: pc.sc, a: pc.a, slant: -0.08 });
    /* round 2: THE RARITY WORD: 80 px (LEGENDARY 96), punched in beside the lantern that burst, in its colour, held while the camera holds on it;
       it fades 100 ms after the flare leaves (so it never drifts small to the bottom of the frame) */
    P.L.forEach(function (l, i) { var nl = P.L[i + 1], nx = nl ? nl.from + 100 : (P.fizzle ? P.fizzle[0] + 100 : P.td[0]); var pw = punch(t, l.at, nx); var big = l.k === 4;
      mark('lantern ' + l.k + ' ' + LAD[l.k].n, pw && pw.a > 0.99 && pw.sc < 1.02);
      if (pw) { var wx = clamp(SX(LX) + (big ? 70 : 52) * s / 2 + (big ? 250 : 190), 260, W - 260), wy = clamp(SY(LY[l.k - 1]) + 4, 90, H - 120); if (t - l.at < 300) J.glow(g, wx, wy, 260, LAD[l.k].c, 0.35 * (1 - (t - l.at) / 300));
        word(g, big ? 'LEGENDARY!' : LAD[l.k].n, wx, wy, big ? 96 : 80, LAD[l.k].c, { sc: pw.sc, a: pw.a, slant: -0.1 }); } });
    var pn = punch(t, P.risen, P.pan[0] + 120); mark('NAME', pn && pn.a > 0.99 && pn.sc < 1.02); if (pn) word(g, Vv.name, W / 2, 92, r >= 4 ? 90 : 72, LAD[r].c, { sc: pn.sc, a: pn.a, slant: -0.08 });
    drawSlam(g, P, t, SX, SY, s);

    /* ===== the HUD (cut from the real fight page): full, then 40%, then gone when the camera leaves the deck */
    var hudA = t < 800 ? 1 : lerp(1, 0.4, E.io((t - 800) / 300)), hudY = t < 1100 ? 0 : E.io((t - 1100) / 300);
    if (hudY < 1) { g.save(); g.globalAlpha = hudA; if (IMG['hud-top'].naturalWidth) g.drawImage(IMG['hud-top'], 0, R(-112 * hudY)); if (IMG['hud-bottom'].naturalWidth) g.drawImage(IMG['hud-bottom'], 0, 508 + R(212 * hudY)); g.restore(); }
    mark('BOSS DEFEATED', t >= 140 && t < 800); if (t < 920) { var ba = t, bp = ba < 140 ? lerp(1.3, 1, E.o(ba / 140)) : 1; word(g, 'BOSS DEFEATED', W / 2, 250, 112, '#FFE9B0', { sc: bp, a: t > 800 ? 1 - (t - 800) / 120 : 1 }); }

    /* ===== the splash and the card */
    if (P.splash && t >= P.splash[0] && t < P.splash[1]) drawSplash(g, P, t);
    if (t >= P.card) drawCard(g, P, t);

    /* ===== flashes (coloured, counted: rule 10) */
    if (LIGHT) J.flash(g, TL.flashAt(t), W, H);
    J.glow = glow0;
    var fl = flareAt(P, t); mark('SPUTTER (doubt)', fl && fl.sputter !== undefined); mark('MYTHICAL flicker', P.flicker && t >= P.flicker[0] && t < P.flicker[1]);
    if (P.bite) mark('BITE (doubt)', t >= P.bite.contact && t < P.slam); mark('GRADE SEAL', t >= P.slam && t < (P.splash ? P.splash[0] : P.card)); mark('SPLASH', P.splash && t >= P.splash[0] && t < P.splash[1]);
    mark('CARD (to buttons)', t >= P.card && t < P.buttons); mark('BUTTONS', t >= P.buttons); P.cuts.forEach(function (c) { mark('cut ' + GL[c.i] + ' letter landed', t >= c.exit + 170); }); mark('WINDUP', t >= P.wind[0] && t < P.slash);
    return { s: s, cam: cam, moving: TL.moving(t), frozen: TL.frozen(t), marks: MARKS.slice(), shake: sh };
  }

  /* ------------------------------------------------ rays (smooth light wedges) */
  function rays(g, x, y, n, len, w, colr, a, rot) {
    if (a <= 0 || !LIGHT) return; g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rgba(colr, a);
    for (var i = 0; i < n; i++) { var an = rot + i * PI2 / n, h = (w / len) * (0.6 + 0.8 * hash(i, 3)), l = len * (0.7 + 0.6 * hash(i, 9)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - h) * l, y + Math.sin(an - h) * l); g.lineTo(x + Math.cos(an + h) * l, y + Math.sin(an + h) * l); g.closePath(); g.fill(); }
    g.restore();
  }

  /* ------------------------------------------------ the flare: a burning ball that climbs the lantern column */
  function flareAt(P, t) {
    var TL = P.TL, L = P.L;
    for (var i = 0; i < L.length; i++) { var l = L[i], y1 = LY[l.k - 1];
      if (l.sputter && t >= l.sputter[0] && t < l.sputter[1]) { var y0 = LY[l.k - 2], u = (t - l.sputter[0]) / 500, yy = lerp(y0 - 6, y1 + 26, E.o(u * 1.25)); return { x: LX + R(Math.sin(t / 37) * 2.5 * u), y: yy + Math.sin(t / 53) * 1.5 * u, a: 0.55 + 0.45 * Math.abs(Math.sin(t / 41 + Math.sin(t / 17))), col: LAD[l.k - 1].c, sz: 0.8, sputter: u }; }
      if (t >= l.from && t < l.at) { var y00 = i === 0 ? FEET - 30 : (l.sputter ? LY[l.k - 1] + 26 : LY[l.k - 2] - 6), u2 = (t - l.from) / (l.at - l.from), e = l.sputter ? E.i(u2) : i === 0 ? E.io(u2) : E.io(u2);
        return { x: LX, y: lerp(y00, y1, e), a: 1, col: i === 0 ? '#FFE9B0' : LAD[l.k - 1].c, sz: l.sputter ? 1.4 : 1, kick: !!l.sputter, u: u2 }; } }
    if (P.fizzle && t >= P.fizzle[0] && t < P.fizzle[1]) { var k = P.r, u3 = (t - P.fizzle[0]) / 600, y = lerp(LY[k - 1] - 6, LY[k] + 34, E.o(u3 * 1.4)); if (u3 > 0.88) return { x: LX, y: y, a: 0, die: u3, col: LAD[k].c, sz: 0.6 };
      return { x: LX + R(Math.sin(t / 37) * 2 * u3), y: y, a: (0.5 + 0.5 * Math.abs(Math.sin(t / 41))) * (1 - u3 * 0.6), col: LAD[k].c, sz: 0.8, sputter: u3 }; }
    if (P.flicker && t >= P.flicker[0] && t < P.flicker[0] + 220) { var u4 = (t - P.flicker[0]) / 220; return { x: LX, y: lerp(LY[3] - 6, LY[4] + 6, E.o(u4)), a: 0.9 - 0.4 * u4, col: LAD[5].c, sz: 0.5 }; }
    return null;
  }
  function drawFlare(g, P, t, SX, SY, s) {
    var f = flareAt(P, t), k = s / 2; if (!f || f.a <= 0) { if (f && f.die) J.burst(g, SX(LX), SY(LY[P.r] + 34), (f.die - 0.88) * 3000, { n: 10, seed: 5, speed: 60 * k, grav: 600 * k, life: 500, size: 2 * s, cols: [f.col, '#FFFFFF'] }); return; }
    var x = SX(f.x), y = SY(f.y);
    /* the trail: whole squares down the column, fading */
    for (var i = 1; i <= 9; i++) { var ty = y + i * 7 * s * (f.kick ? 1.6 : 1), sz = R((6 - i * 0.5) * f.sz) * 2; if (sz < 2) break; g.fillStyle = rgba(i < 3 ? '#FFFFFF' : f.col, f.a * (1 - i / 10)); g.fillRect(R(x - sz * s / 4), R(ty - sz * s / 4), R(sz * s / 2), R(sz * s / 2)); }
    J.glow(g, x, y, 70 * k * f.sz * (0.8 + 0.2 * f.a), f.col, 0.9 * f.a); J.glow(g, x, y, 26 * k * f.sz, '#FFFFFF', 0.9 * f.a);
    var c = R(5 * f.sz) * 2; g.fillStyle = rgba('#FFFFFF', f.a); g.fillRect(R(x - c * k / 2), R(y - c * k / 2), R(c * k), R(c * k));
    if (f.sputter) { var rr = rng(Math.floor(t / 60)); for (var j = 0; j < 4; j++) { var dy = (t % 60) / 60 * 30 * s * (0.5 + rr()); g.fillStyle = rgba(rr() < 0.5 ? f.col : '#FFF4D8', 0.8); g.fillRect(R(x + (rr() - 0.5) * 16 * s), R(y + 6 * s + dy), R(s * 2), R(s * 2)); } }
    if (f.kick && f.u < 0.4) J.burst(g, x, y + 10 * s, (f.u) * 350, { n: 22, seed: 77, speed: 260 * k, angle: PI / 2, spread: 1.6, grav: 200, life: 400, size: 3 * s, cols: [f.col, '#FFFFFF', LAD[4].c] });
  }

  /* ------------------------------------------------ the chest */
  /* round 2: THE BIG GOLD CHEST (chest/evo: GENOME seed 'gold B' redrawn by CHESTBIG, body 82 art px wide), drawn at 1 chest px = 1 art px.
     Opening: the lid (rows above the seam) blasts up and settles lifted; a heap of coins rises in the mouth; the back wall shows dark. */
  var BIG = null, LIDC = null, BODYC = null, HEAPC = null, SEAM = 134, CHEST_TOP = 34;
  function bakeBig() {
    var i = GENOME.seedNames.indexOf('gold B'); BIG = CHESTBIG.bake(GENOME.parse(GENOME.seeds[i])); SEAM = BIG.body.top; CHEST_TOP = BIG.FY - SEAM;
    var NW = BIG.NW, NH = BIG.NH; LIDC = cv(NW, SEAM); LIDC.g.drawImage(BIG.cv, 0, 0); BODYC = cv(NW, NH - SEAM); BODYC.g.drawImage(BIG.cv, 0, -SEAM);
    var w = BIG.body.w, hp = PC(NW, 40), cx = BIG.FX, by = 30;   /* the coin heap: a mound of gold, 5 tones, coin rims, outlined */
    hp.ell(cx, by, w / 2 - 4, 16, '#a05a08'); hp.ell(cx - 2, by - 1, w / 2 - 8, 14, '#e09a1c'); hp.ell(cx - 6, by - 4, w / 2 - 18, 10, '#ffc634'); hp.ell(cx - 10, by - 7, w / 4 - 4, 5, '#fff2a8');
    var rr = rng(21); for (var k = 0; k < 26; k++) { var x = cx + (rr() - 0.5) * (w - 16), yy = by - 2 - rr() * 12 * (1 - Math.abs(x - cx) / (w / 2)); hp.r(x, yy, 4, 2, '#a05a08'); hp.r(x, yy - 1, 4, 1, '#fff2a8'); }
    hp.r(cx - 12, by - 14, 6, 6, '#ff8a6c'); hp.r(cx - 11, by - 13, 2, 2, '#ffffff'); hp.r(cx + 14, by - 9, 5, 5, '#4AA0FF'); hp.r(cx + 15, by - 8, 2, 2, '#ffffff');   // a ruby, a sapphire
    hp.g.clearRect(0, by + 4, NW, 40); hp.outline(INK); HEAPC = hp.c;
  }
  function drawChest(g, P, t, SX, SY, s, cam) {
    var TL = P.TL, V0 = P.V, drop0 = P.drop, land = P.land;
    if (t < drop0) return;
    var open = t >= P.open, cpx = s;   // round 2: the chest is big at 1 chest px = 1 art px (no growth step needed)
    /* the fall from the rigging (fast), then the landing squash */
    var y = FEET, sq = { sx: 1, sy: 1 };
    if (t < land) { var u = (t - drop0) / (land - drop0); y = lerp(FEET - 150, FEET, u * u); sq = { sx: 0.86, sy: 1.18 }; }
    else { sq = J.squash(TL.since(t, land), 0.25, 420); }
    /* rattles: a hop + a squash, growing */
    P.rattle.forEach(function (ra, i) { var a = TL.since(t, ra); if (a >= 0 && a < 160 && t < P.crack) { var amp = (1 + i) * 1.5; y -= amp * Math.sin(PI * a / 160); var q = J.squash(a, 0.06 + 0.03 * i, 160); sq = { sx: sq.sx * q.sx, sy: sq.sy * q.sy }; } });
    if (open) { var oa = TL.since(t, P.open); var q2 = J.squash(oa, 0.22, 380); sq = { sx: q2.sx, sy: q2.sy }; }
    /* the native chest */
    var cx = SX(CHX), cy = SY(y), lit = levelAt(P, t) >= 1 ? LAD[levelAt(P, t)].c : '#FFE9B0';
    /* floor light + shadow */
    var Lk = t < P.crack ? 0.25 + 0.35 * leak(P, t) : t < P.td[0] ? 0.6 : 0.9;
    if (t >= land) { J.glow(g, cx, SY(FEET), 120 * cpx, lit, 0.35 * Lk, 0.22); g.fillStyle = 'rgba(8,4,12,0.4)'; g.fillRect(R(cx - 44 * cpx), R(SY(FEET) - cpx), R(88 * cpx), R(2 * cpx)); }
    if (t >= P.td[0]) J.glow(g, cx, cy - 26 * cpx, 90 * cpx, lit, open ? 0.35 : 0.45);
    var FX0 = BIG.FX, FY0 = BIG.FY, NW = BIG.NW, NH = BIG.NH;
    g.save(); g.translate(R(cx), R(cy)); g.scale(sq.sx, sq.sy); g.imageSmoothingEnabled = false;
    if (!open) g.drawImage(BIG.cv, -FX0 * cpx, -FY0 * cpx, NW * cpx, NH * cpx);
    else { var oa3 = TL.since(t, P.open), lift = R(oa3 < 140 ? lerp(0, -50, E.o(oa3 / 140)) : lerp(-50, -22, E.back(clamp((oa3 - 140) / 300, 0, 1)))), hr = R(lerp(10, 0, E.o(oa3 / 260))), bw = BIG.body.w;
      g.fillStyle = '#1a0c06'; g.fillRect(R((-bw / 2 + 3) * cpx), (SEAM - FY0 + lift + 8) * cpx, (bw - 6) * cpx, (-lift - 4) * cpx);   // the back wall inside
      g.drawImage(HEAPC, -FX0 * cpx, (SEAM - FY0 - 26 + hr) * cpx, NW * cpx, 40 * cpx);
      g.drawImage(BODYC.c, -FX0 * cpx, (SEAM - FY0) * cpx, NW * cpx, (NH - SEAM) * cpx);
      g.drawImage(LIDC.c, -FX0 * cpx, (-FY0 + lift) * cpx, NW * cpx, SEAM * cpx); }
    g.restore();
    if (open) { J.glow(g, cx, cy - CHEST_TOP * cpx, 70 * cpx, lit, 0.55); J.glow(g, cx, cy - CHEST_TOP * cpx, 30 * cpx, '#FFF4C0', 0.6); }
    /* the coin trail of the drop */
    if (t < land + 600) { var rr = rng(3); for (var i = 0; i < 16; i++) { var bt = drop0 + i * 22; if (t < bt) break; var a = (t - bt) / 1000, x0 = CHX + (rr() - 0.5) * 30, y0 = lerp(FEET - 150, FEET, Math.pow((bt - drop0) / (land - drop0), 2)) - 30, vy = 60 + rr() * 40, yy = y0 + vy * a + 260 * a * a; if (yy > FEET - 2) continue;
        var px = SX(x0 + Math.sin(a * 20 + i) * 3), py = SY(yy), cz = cpx; g.fillStyle = INK; g.fillRect(R(px - 2 * cz), R(py - cz), 4 * cz, 3 * cz); g.fillStyle = i % 3 ? '#FFC83A' : '#FFF4B0'; g.fillRect(R(px - 1.5 * cz), R(py - 0.5 * cz), 3 * cz, 2 * cz); } }
    /* the landing: dust ring + coin burst */
    if (t >= land && t < land + 900) { var la = TL.since(t, land); J.ring(g, cx, SY(FEET), (20 + 80 * E.o(la / 500)) * cpx, cpx * 2, 0.25, '#D8B888', 0.8 * (1 - la / 900));
      J.burst(g, cx, cy - 20 * cpx, la, { n: 26, seed: 9, speed: 140 * cpx, spread: 2.2, grav: 420 * cpx, life: 800, size: 2 * cpx, cols: ['#FFC83A', '#FFF4B0', '#C87E12'] });
      J.burst(g, cx, SY(FEET) - 2 * cpx, la, { n: 18, seed: 13, speed: 110 * cpx, angle: -PI / 2, spread: 3.0, grav: 120, life: 600, size: 3 * cpx, cols: ['#D8B888', '#A88A68'], sy: 0.35 }); }
    /* glints orbiting while its name holds */
    if (t >= P.chestName && t < P.crack) { for (var gl = 0; gl < 4; gl++) { var an = t / 520 + gl * PI / 2, ox = Math.cos(an) * 30 * cpx, oy = Math.sin(an) * 9 * cpx - 18 * cpx, Lg = 0.5 + 0.5 * Math.sin(t / 90 + gl * 2), z = R(2 + 3 * Lg) * cpx / 2;
        if (Math.sin(an) < -0.2) continue; g.fillStyle = rgba('#FFF6C0', 0.95); g.fillRect(R(cx + ox - z), R(cy + oy), R(z * 2 + cpx / 2), R(cpx / 2 + 1)); g.fillRect(R(cx + ox), R(cy + oy - z), R(cpx / 2 + 1), R(z * 2 + cpx / 2)); } }
    /* light leaking from the lid seam (anticipation), then the crack */
    var lk = leak(P, t); if (!open && lk > 0) { var sy0 = cy - CHEST_TOP * cpx * sq.sy, hw = 38 * cpx * (0.8 + 0.4 * lk);
      J.glow(g, cx, sy0, 50 * cpx * lk, lit, 0.7 * lk, 0.5); rect(g, cx - hw, sy0 - cpx, hw * 2, 2 * cpx, rgba('#FFF4C0', 0.9 * lk));
      if (t >= P.crack) { var ca = t - P.crack; rays(g, cx, sy0, 9, (140 + 220 * E.o(ca / 300)) * cpx / 3, 22, lit, 0.35 * (t < P.td[0] ? 1 : 0.6), -PI / 2 + Math.sin(t / 600) * 0.1); } }
    if (open) { var oa2 = t - P.open; if (oa2 < 700) { J.burst(g, cx, cy - 30 * cpx, TL.since(t, P.open), { n: 40, seed: 21, speed: 260 * cpx / 2, angle: -PI / 2, spread: 2.4, grav: 380 * cpx / 2, life: 900, size: 2 * cpx, cols: ['#FFC83A', '#FFF4B0', LAD[P.r].c, '#FFFFFF'] }); } }
  }
  function levelAt(P, t) { var n = 0; P.L.forEach(function (l) { if (t >= l.at) n = l.k; }); return n; }
  function leak(P, t) { if (t < P.rattle[0]) return 0; if (t < P.crack) { var n = P.rattle.filter(function (r) { return t >= r; }).length; return 0.25 * n + 0.1 * Math.sin(t / 50); } return 1; }

  /* ------------------------------------------------ the weapon rises from the open chest, turning, in a pillar */
  var RK = 1.6;
  function drawRise(g, P, t, SX, SY, s) {
    if (t < P.open || t >= P.wind[0] + 120) return;
    var V0 = P.V, a = t - P.open, D = P.risen - P.open, u = E.o(a / D), cpx = s, cx = SX(CHX), floor = SY(FEET);
    var colr = LAD[P.r].c, kk = P.r >= 4 ? RK : 1.3, Lw = wlen(V0.w, V0.k * kk);
    var hoverY = FEET - (BIG.FY - BIG.body.lt) - 14 - Lw / 2 + Math.sin(t / 380) * 2, y = lerp(FEET - 20, hoverY, u);
    /* the pillar */
    var pw = (P.r >= 4 ? 46 : 30) * s * (0.6 + 0.4 * E.o(a / 200)), pa = (a < 200 ? 1 : 0.75) * (t > P.pan[0] ? 1 - E.o((t - P.pan[0]) / 400) : 1);
    if (!LIGHT) pa = 0;
    if (pa > 0) { g.save(); g.globalCompositeOperation = 'screen'; var gr = g.createLinearGradient(cx - pw, 0, cx + pw, 0); gr.addColorStop(0, rgba(colr, 0)); gr.addColorStop(0.3, rgba(colr, 0.5 * pa)); gr.addColorStop(0.5, rgba('#FFF4C0', 0.8 * pa)); gr.addColorStop(0.7, rgba(colr, 0.5 * pa)); gr.addColorStop(1, rgba(colr, 0)); g.fillStyle = gr; g.fillRect(cx - pw, 0, pw * 2, floor - 30 * s); g.restore();
      for (var i = 0; i < 10; i++) { var ph = ((t / 900) + i / 10) % 1, px = cx + (hash(i, 5) - 0.5) * pw * 1.4, py = floor - 30 * s - ph * 500; rect(g, px, py, s * 2, s * 2, rgba(i % 2 ? '#FFFFFF' : colr, 0.9 * (1 - ph) * pa)); } }
    /* the weapon: grip down, turning one full time as it rises, settling upright (whole px: the m4 rasteriser at its own angle steps) */
    var ang = t < P.risen ? 360 * (1 - E.o(a / D)) * 1.0 : Math.sin(t / 500) * 4;
    if (t >= P.wind[0]) { /* it flies to his hand */ return; }
    var d = wdef(V0.w, V0.k * kk), rs = M4.raster(d, ((ang % 360) + 360) % 360, 0, 0, false), gx = CHX - Math.sin(ang * PI / 180) * Lw / 2, gy = y + Math.cos(ang * PI / 180) * Lw / 2;
    var hl = t > P.pan[0] ? 1 - E.o((t - P.pan[0]) / 300) : 1; rays(g, SX(CHX), SY(y), 12, Lw * 3.2 * s * E.o(a / 300), 30, colr, 0.32 * hl, t / 1800); rays(g, SX(CHX), SY(y), 12, Lw * 2.2 * s * E.o(a / 300), 14, '#FFF4C0', 0.3 * hl, -t / 2600);
    J.glow(g, SX(CHX), SY(y), Lw * 0.9 * s, V0.glow, 0.5);
    g.drawImage(rs.c, R(SX(gx) - rs.ox * s), R(SY(gy) - rs.oy * s), rs.c.width * s, rs.c.height * s);
    if (a < 900) { var ga = (a % 900) / 900, L2 = Lw * (ga * 1.2 - 0.1); if (L2 > 0 && L2 < Lw) { var an2 = ang * PI / 180, sx2 = SX(gx + Math.sin(an2) * L2), sy2 = SY(gy - Math.cos(an2) * L2); rect(g, sx2 - 5 * s, sy2 - s, 10 * s, 2 * s, '#FFFFFF'); rect(g, sx2 - s, sy2 - 5 * s, 2 * s, 10 * s, '#FFFFFF'); } }
  }

  /* ------------------------------------------------ the captain (his own offscreen at art px, blitted at the camera scale) */
  function pose(P, t) {
    var b = P.bite;
    if (t < P.wind[0]) return { anim: 'idle', tick: Math.floor(t / 100) % 8, hold: false };
    if (t < P.wind[0] + 120) return { anim: 'crouch', tick: 1, hold: 'fly' };
    if (t < P.slash) return { anim: 'windup', tick: 0, hold: true };
    if (t < b.back) return { anim: 'attack', tick: 4, hold: true, ang: 90 };
    if (t < b.back + 260) return { anim: 'stagger', tick: Math.min(3, Math.floor((t - b.back) / 70)), hold: true };
    return { anim: 'idle', tick: Math.floor(t / 100) % 8, hold: true };
  }
  function drawCaptain(g, P, t, SX, SY, s, dimK) {
    if (t >= P.card) return;
    var ps = pose(P, t), x = capX(P, t), V0 = P.V;
    if (P.TL.frozen(t) && t > P.slash) ps.frozen = true;
    paintCap(ps, V0, t >= P.wind[0] + 120 ? 1 : 0, t, P);
    if (dimK > 0) { CAP.g.globalCompositeOperation = 'source-atop'; CAP.g.fillStyle = 'rgba(10,6,22,' + dimK.toFixed(3) + ')'; CAP.g.fillRect(0, 0, 220, 160); CAP.g.globalCompositeOperation = 'source-over'; }
    /* afterimages during the charge */
    if (t >= P.slash && t < P.bite.back) { [70, 140].forEach(function (lag, i) { var gx = capX(P, t - lag); if (Math.abs(gx - x) < 3) return; g.save(); g.globalAlpha = 0.3 - i * 0.12; g.drawImage(CAP.c, R(SX(gx - 110)), R(SY(FEET - 140)), 220 * s, 160 * s); g.restore(); }); }
    var hop = t >= P.slash && x > 125 && x < 275 ? -22 * Math.sin(PI * (x - 125) / 150) : 0;
    g.drawImage(CAP.c, R(SX(x - 110)), R(SY(FEET - 140 + hop)), 220 * s, 160 * s);
    /* the wind-up: light gathers into the weapon */
    if (t >= P.wind[0] + 120 && t < P.slash + 60) { var gp = grip('windup', 0), wa = (t - P.wind[0]) / 500, Lw = wlen(V0.w, V0.k), an = gp.ang * PI / 180, tx = x + gp.dx + Math.sin(an) * Lw, ty = FEET + gp.dy - Math.cos(an) * Lw;
      J.glow(g, SX(tx), SY(ty), (30 + 50 * wa) * s, V0.glow, 0.5 + 0.4 * wa); for (var i = 0; i < 8; i++) { var ph = 1 - ((t / 400 + i / 8) % 1), an3 = i * 0.8; rect(g, SX(tx) + Math.cos(an3) * ph * 60 * s, SY(ty) + Math.sin(an3) * ph * 60 * s, 2 * s, 2 * s, i % 2 ? '#FFFFFF' : LAD[P.r].c); } }
  }
  function paintCap(ps, V0, holding, t, P) {
    var g = CAP.g; g.clearRect(0, 0, 220, 160);
    PEOPLE.draw(g, me, 110, 140, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true, trail: ps.anim === 'attack' ? LAD[P.r].c : undefined });
    if (!ps.hold) return;
    var gp = grip(ps.anim, ps.tick), ang = ps.ang !== undefined ? ps.ang : gp.ang, d = wdef(V0.w, V0.k);
    if (ps.hold === 'fly') return;
    if (P.bite && t >= P.bite.contact && t < P.bite.back) ang += Math.sin(t / 9) * 2;   // the grinding tremble
    var rs = M4.raster(d, ((R(ang) % 360) + 360) % 360, 0, 0, false); g.drawImage(rs.c, 110 + gp.dx - rs.ox, 140 + gp.dy - rs.oy);
  }

  /* ------------------------------------------------ the targets (world, art px) */
  /* round 2: BIG halves fly apart: the top half is thrown up and forward, SPINNING, and lands on its side (a multiple of 90 degrees: back on the grid);
     the stump shudders for 2 frames. Hit-stops freeze them (TL.since). */
  var REST = [PI / 2, PI, PI / 2, PI / 2, PI, PI / 2, 0];
  function halfAt(P, t, i) {
    var c = P.cuts[i], A = TARG[i], a = P.TL.since(t, c.exit) / 1000, tb = A.tb, x0 = TX[i] - 50 + (tb.x0 + tb.x1 + 1) / 2, y0 = FEET - 124 + (tb.y0 + tb.y1 + 1) / 2;
    var rot = REST[i], hh = rot === PI / 2 ? tb.w / 2 : tb.h / 2, xr = x0 + 26 + tb.w * 0.45 + i * 2, yr = FEET - hh, TF = 0.5;
    if (a < TF) { var u = a / TF; return { x: lerp(x0, xr, u), y: lerp(y0, yr, u) - (34 + i * 3) * 4 * u * (1 - u), r: rot * E.io(u) + (i % 2 ? 0.4 : -0.3) * Math.sin(PI * u), land: false }; }
    var b = a - TF; return { x: xr, y: yr - Math.max(0, 5 * Math.sin(Math.min(PI, b * 14)) * Math.exp(-b * 5)), r: rot, land: true, la: b };
  }
  function drawTargets(P, t) {
    for (var i = 0; i < 7; i++) {
      var A = TARG[i], x = TX[i] - 50, c = P.cuts[i];
      if (!c || t < c.exit) { WG.drawImage(A.c, x, TOP + FEET - 124); continue; }
      var sa = P.TL.since(t, c.exit), jit = sa < 70 ? (Math.floor(sa / 35) % 2 ? 1 : -1) : 0;
      WG.drawImage(A.bot, x + jit, TOP + FEET - 124 + A.cut);
      var h = halfAt(P, t, i), tb = A.tb;
      WG.save(); WG.translate(R(h.x), R(TOP + h.y)); WG.rotate(h.r); WG.drawImage(A.top, -R((tb.x0 + tb.x1 + 1) / 2), -R((tb.y0 + tb.y1 + 1) / 2)); WG.restore();
    }
  }
  function drawCoins(P, t) {
    if (t < P.land) return; var rr = rng(17);
    for (var i = 0; i < 9; i++) { var x = CHX + (rr() < 0.5 ? -1 : 1) * (24 + rr() * 40), y = FEET + 2 + R(rr() * 8); WG.fillStyle = INK; WG.fillRect(R(x) - 1, TOP + y - 1, 5, 3); WG.fillStyle = i % 2 ? '#FFC83A' : '#ECA422'; WG.fillRect(R(x), TOP + y - 1, 3, 2); WG.fillStyle = '#FFF4B0'; WG.fillRect(R(x), TOP + y - 1, 1, 1); }
  }

  /* ------------------------------------------------ the cut: the trail of light (behind the captain), plaques, sparks, letters (in front) */
  function drawCut(g, P, t, SX, SY, s) {
    if (t < P.pan[0]) return;
    if (t < P.slash) return;
    /* the trail: one horizontal ribbon of light from the start to the blade's tip, fading from its tail */
    var tip = capX(P, t) + P.REACH, y = SY(FEET - HC), x0 = SX(CAP0 + P.REACH - 30), x1 = SX(Math.min(tip, P.bite.cx)), fade = t > P.bite.back ? 1 - E.o((t - P.bite.back) / 700) : 1;
    if (fade > 0 && x1 > x0) { g.save(); g.globalCompositeOperation = 'screen'; var gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, rgba(LAD[P.r].c, 0)); gr.addColorStop(0.7, rgba(LAD[P.r].c, 0.55 * fade)); gr.addColorStop(1, rgba('#FFF4C0', 0.95 * fade)); g.fillStyle = gr;
      var th = 8 * s; g.fillRect(R(x0), R(y - th / 2), R(x1 - x0), R(th)); J.glow(g, x1, y, 40 * s, '#FFF4C0', 0.6 * fade); g.fillStyle = rgba('#FFFFFF', 0.7 * fade); g.fillRect(R(x1 - 60 * s), R(y - s), R(60 * s), R(2 * s)); g.restore(); }
  }
  function drawCutFront(g, P, t, SX, SY, s) {
    if (t < P.slash) return;
    var TL = P.TL, y = SY(FEET - HC);
    P.cuts.forEach(function (c, i) {
      /* contact: a white-hot slit + sparks */
      if (t >= c.contact && t < c.exit + 250) { var a = TL.since(t, c.contact), cx = SX(c.cx), w = (TW[i] + 4) * s, inU = clamp(TL.since(t, c.contact) / Math.max(1, TL.since(c.exit, c.contact)), 0, 1);
        if (TL.frozen(t)) { J.glow(g, cx, y, 40 * s, '#FFFFFF', 0.8); rect(g, cx - 8 * s, y - 2 * s, 16 * s, 4 * s, '#FFFFFF'); }
        var fa = t > c.exit ? 1 - (t - c.exit) / 250 : 1; rect(g, cx, y - s, w * Math.max(inU, t > c.exit ? 1 : 0), 2 * s, rgba('#FFF4C0', fa));
        var MATC = [['#ECC878', '#D8B060', '#A88030'], ['#9A6436', '#7A4A26', '#4A5468'], ['#AC7A40', '#86592C', '#5A3A1E'], ['#C9A070', '#7A5030', '#5A3A1E'], ['#8A92A4', '#5A6070', '#3E4250'], ['#FFF4C0', '#FFB040', '#9AA6B8']][i];
        J.burst(g, cx + w * 0.5, y, a, { n: 14 + i * 4, seed: 60 + i, speed: (200 + i * 30) * s / 2, angle: -PI * 0.35, spread: 2.2, grav: 900 * s / 2, life: 650, size: 3 * s, cols: MATC.concat(['#FFFFFF']) });
        if (i === 0 || i === 3) J.burst(g, cx + 10 * s, y, a, { n: 10, seed: 90 + i, speed: 90 * s / 2, angle: 0, spread: 2.6, grav: 300 * s / 2, life: 650, size: 2 * s, cols: i === 0 ? ['#D8B060', '#ECC878'] : ['#C9A070', '#7A5030'] }); }
      /* round 2: a dust puff at the foot, and its LETTER pops big (80 px) over the target, holds 500 ms, fades */
      if (t >= c.exit) { var la = TL.since(t, c.exit), A = TARG[i];
        if (la < 700) { J.burst(g, SX(TX[i]), SY(FEET) - 2 * s, la, { n: 16, seed: 120 + i, speed: 140 * s / 2, angle: -PI / 2, spread: 3.1, grav: 60, life: 700, size: 4 * s, cols: ['#D8B888', '#A88A68', '#C9A87C'], sy: 0.3, drag: 3 }); J.ring(g, SX(TX[i]), SY(FEET), (10 + 40 * E.o(la / 400)) * s, 2 * s, 0.25, '#D8B888', 0.4 * (1 - la / 400)); }
        var fadeL = la < 500 + 170 ? 1 : 1 - (la - 670) / 200;
        if (fadeL > 0 && !(i === P.gi && t >= P.slam - 160)) { var sc = la < 170 ? lerp(1.9, 1, E.back(la / 170)) : 1, ly = SY(FEET - A.topH - 6) - 46;
          if (la < 300) J.glow(g, SX(TX[i]), ly, 70 * s / 2, GRADE[GL[i]], 0.7 * (1 - la / 300));
          word(g, GL[i], SX(TX[i]), ly, 80, GRADE[GL[i]], { sc: sc, a: fadeL, slant: -0.08 }); } }
    });
    /* the bite: the blade stops in the iron */
    var b = P.bite; if (t >= b.contact) { var ba = TL.since(t, b.contact), bx = SX(b.cx), fr = TL.frozen(t);
      if (t < b.back + 200) { J.glow(g, bx, y, (fr ? 70 : 46) * s / 2 * (1 + 0.2 * Math.sin(t / 20)), '#FFB040', 0.85); rect(g, bx - 6 * s, y - 2 * s, 8 * s, 4 * s, '#FFFFFF'); }
      if (!fr && t < b.back + 150) { for (var k = 0; k < 3; k++) J.burst(g, bx, y, (TL.since(t, b.grind) + k * 110) % 330, { n: 14, seed: 300 + k + Math.floor((TL.since(t, b.grind) + k * 110) / 330) * 7, speed: 300 * s / 2, angle: -PI * 0.85, spread: 1.4, grav: 900 * s / 2, life: 330, size: 2 * s, cols: ['#FFB040', '#FFF4C0', '#FFFFFF'] }); }
      if (fr) { /* the contact frame: a hard star */ rect(g, bx - 26 * s, y - s, 52 * s, 2 * s, '#FFFFFF'); rect(g, bx - s, y - 20 * s, 2 * s, 40 * s, '#FFFFFF'); }
      /* the ring: the iron rings (stepped rings out of the cannon) */
      var rw = TL.since(t, b.contact + 40); if (rw >= 0 && rw < 650) { J.ring(g, bx, y, (20 + 260 * E.o(rw / 650)) * s / 2, 3 * s, 1, '#FFF4C0', 0.9 * (1 - rw / 650)); J.ring(g, SX(TX[b.i]), SY(FEET), (30 + 200 * E.o(rw / 650)) * s / 2, 3 * s, 0.25, '#C8D0DC', 0.8 * (1 - rw / 650)); J.burst(g, bx, y, rw, { n: 40, seed: 333, speed: 420 * s / 2, angle: -PI, spread: 2.4, grav: 700 * s / 2, life: 650, size: 2 * s, cols: ['#FFB040', '#FFF4C0', '#FFFFFF'] }); }
      var ra = TL.since(t, b.grind); if (ra >= 0 && ra < 600) for (var q = 0; q < 3; q++) { var rq = ra - q * 120; if (rq > 0 && rq < 360) J.ring(g, SX(TX[b.i]), SY(FEET - 22), (16 + rq * 0.16) * s, 2 * s, 0.75, '#C8D0DC', 0.7 * (1 - rq / 360)); }
    }
  }
  /* "A" slams over the cut target, inside the grade seal */
  function drawSlam(g, P, t, SX, SY, s) {
    if (t < P.slam - 160 || t >= P.card) return;
    var gc = GRADE[P.g], i = Math.max(0, P.gi), x = clamp(SX(TX[Math.min(i, 5)]), 200, W - 200), y0 = 210, FALL = 160, a = t - (P.slam - FALL);
    var y = a < FALL ? lerp(-200, y0, E.i(a / FALL)) : y0, sq = a >= FALL ? J.squash(P.TL.since(t, P.slam), 0.3, 320) : { sx: 0.85, sy: 1.2 };
    if (a >= FALL) { var la = P.TL.since(t, P.slam); J.ring(g, x, y, 40 + 320 * E.o(la / 500), 10, 1, gc, 0.9 * (1 - la / 500)); J.burst(g, x, y, la, { n: 30, seed: 444, speed: 520, grav: 500, life: 700, size: 10, cols: [gc, '#FFFFFF', mix(gc, '#FFFFFF', 0.5)] }); if (la < 400) rays(g, x, y, 16, 600, 50, gc, 0.4 * (1 - la / 400), 0.2); J.glow(g, x, y, 260, gc, 0.35); }
    g.save(); g.translate(R(x), R(y)); g.scale(sq.sx, sq.sy); g.rotate(-0.08); seal(g, P.g, gc, 1.05); g.restore();
  }
  function seal(g, L, gc, k) {
    g.save(); g.scale(k, k); g.fillStyle = INK; for (var q = 0; q < 14; q++) { var a2 = q / 14 * PI2; g.beginPath(); g.arc(Math.cos(a2) * 70, Math.sin(a2) * 70, 18, 0, PI2); g.fill(); }
    g.beginPath(); g.arc(0, 0, 77, 0, PI2); g.fill(); g.fillStyle = gc; for (q = 0; q < 14; q++) { a2 = q / 14 * PI2; g.beginPath(); g.arc(Math.cos(a2) * 68, Math.sin(a2) * 68, 13, 0, PI2); g.fill(); }
    g.beginPath(); g.arc(0, 0, 70, 0, PI2); g.fill(); g.fillStyle = '#1C1428'; g.beginPath(); g.arc(0, 0, 58, 0, PI2); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '160px "Jersey 25"'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = INK;
    g.fillStyle = mix(gc, INK, 0.5); g.fillText(L, 4, 12); g.strokeText(L, 0, 6); g.fillStyle = gc; g.fillText(L, 0, 6); g.save(); g.beginPath(); g.rect(-80, -80, 160, 62); g.clip(); g.fillStyle = mix(gc, '#FFFFFF', 0.6); g.fillText(L, 0, 6); g.restore();
    g.restore();
  }

  /* ------------------------------------------------ the splash freeze: the weapon huge, gold speed lines */
  function drawSplash(g, P, t) {
    var a = t - P.splash[0], V0 = P.V, colr = LAD[P.r].c, dk = '#3A1E04';
    g.fillStyle = dk; g.fillRect(0, 0, W, H);
    rays(g, 640, 360, 28, 1100, 70, colr, 0.85, 0.05 + a * 0.00004);
    rays(g, 640, 360, 28, 1100, 26, '#FFF4C0', 0.5, 0.16 + a * 0.00004);
    /* speed lines along the weapon (gold) */
    var rr = rng(Math.floor(a / 60) + 3); for (var i = 0; i < 18; i++) { var d = (rr() - 0.5) * 900, L = 200 + rr() * 500, u = (rr() * 1400 + a * 2) % 1600 - 300; g.save(); g.translate(640, 360); g.rotate(-PI / 4); rect(g, u - 700, d, L, i % 3 ? 8 : 14, rgba(i % 2 ? colr : '#FFF4C0', 0.6)); g.restore(); }
    var k = clamp(150 / window.M4ART[V0.w].len, 1.4, 6), d2 = wdef(V0.w, k), rs = M4.raster(d2, 45, 0, 0, false), sc = 4 * (a < 90 ? lerp(1.25, 1, E.o(a / 90)) : 1 + a * 0.00006), L2 = wlen(V0.w, k);
    var gx = 640 - Math.sin(PI / 4) * L2 / 2 * sc, gy = 360 + Math.cos(PI / 4) * L2 / 2 * sc;
    J.glow(g, 640, 360, 420, colr, 0.6);
    g.save(); g.globalAlpha = 0.6; g.drawImage(rs.c, R(gx - rs.ox * sc) + 16, R(gy - rs.oy * sc) + 22, rs.c.width * sc, rs.c.height * sc); g.restore();
    g.save(); g.globalCompositeOperation = 'source-over'; g.filter = 'brightness(0)'; g.globalAlpha = 0.55; g.drawImage(rs.c, R(gx - rs.ox * sc) + 16, R(gy - rs.oy * sc) + 22, rs.c.width * sc, rs.c.height * sc); g.restore();
    g.drawImage(rs.c, R(gx - rs.ox * sc), R(gy - rs.oy * sc), rs.c.width * sc, rs.c.height * sc);
  }

  /* ------------------------------------------------ the card (finale2's card, copied and placed: name sail, LEGENDARY tag, seal, 1 in N, +% DMG, buttons) */
  function sailShape(w, h, seed, inflate) { var rr = rng(seed), rows = R(h / 4), out = []; for (var i = 0; i < rows; i++) { var jl = R(rr() * 4) * 4 + (i % 5 === 2 ? 12 : 0), jr = R(rr() * 4) * 4 + (i % 7 === 4 ? 16 : 0); out.push([-w / 2 + jl - inflate, i * 4 - h / 2, w - jl - jr + inflate * 2, 4]); }
    if (inflate) { out.push([-w / 2 + 8 - inflate, -h / 2 - inflate, w - 16 + inflate * 2, inflate]); out.push([-w / 2 + 8 - inflate, h / 2, w - 16 + inflate * 2, inflate]); } return out; }
  function nameSail(g, txt, cx, cy, sw, shh, unf, colr) {
    if (unf <= 0) return; g.save(); g.translate(cx, cy); g.rotate(-0.04); g.scale(unf, 1);
    g.fillStyle = INK; sailShape(sw, shh, 443, 7).forEach(function (q) { g.fillRect(q[0], q[1] + 8, q[2], q[3]); }); sailShape(sw, shh, 443, 6).forEach(function (q) { g.fillRect(q[0], q[1], q[2], q[3]); });
    var rows = sailShape(sw, shh, 443, 0), dk = mix(colr, INK, 0.45); rows.forEach(function (q, i, all) { g.fillStyle = i < 2 ? mix(colr, '#FFFFFF', 0.45) : i > all.length - 4 ? mix(colr, INK, 0.35) : (i % 9 === 5 ? mix(colr, dk, 0.35) : colr); g.fillRect(q[0], q[1], q[2], q[3]); });
    var fs = 80; g.font = fs + 'px "Jersey 25"'; while (fs > 30 && g.measureText(txt).width > sw - 70) { fs -= 2; g.font = fs + 'px "Jersey 25"'; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = mix(colr, '#FFFFFF', 0.45); g.fillText(txt, 0, 5); g.fillStyle = INK; g.fillText(txt, 0, 0); g.restore();
  }
  function ribbon(g, txt, x, y, size, bg, fg, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.font = size + 'px "Jersey 25"'; var tw = g.measureText(txt).width + 36, h = size + 6;
    rect(g, x - tw / 2 - 5, y - 5, tw + 10, h + 12, INK); rect(g, x - tw / 2, y, tw, h, bg); rect(g, x - tw / 2, y, tw, 5, fg); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(txt, x + 2, y + h / 2 + 4); g.fillStyle = fg; g.fillText(txt, x, y + h / 2 + 2); g.restore(); }
  function bigText(g, txt, x, y, size, fill, al, hi) { g.save(); g.font = size + 'px "Jersey 25"'; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; var o = Math.max(4, R(size / 14)); g.fillStyle = INK; g.fillText(txt, x + o, y + o * 1.4); g.lineWidth = o * 2; g.strokeStyle = INK; g.strokeText(txt, x, y);
    g.fillStyle = fill; g.fillText(txt, x, y); if (hi) { g.save(); g.beginPath(); g.rect(x - 4000, y - size, 8000, size * 0.62); g.clip(); g.fillStyle = hi; g.fillText(txt, x, y); g.restore(); } g.restore(); }
  var EQ = { x: 690, y: 572, w: 330, h: 96 }, CO = { x: 1044, y: 584, w: 200, h: 72 };
  function bagIcon(g, x, y, s2, colr) { var p = function (a, b, w, h, c) { g.fillStyle = c; g.fillRect(R(x + a * s2), R(y + b * s2), R(w * s2), R(h * s2)); }; p(-7, -3, 14, 12, INK); p(-6, -2, 12, 10, '#C9A87C'); p(-6, 5, 12, 3, '#8C6B4A'); p(-4, -6, 8, 4, INK); p(-3, -5, 6, 3, '#C9A87C'); p(-5, -3, 10, 1, '#8C6B4A'); p(-2, 0, 4, 4, colr); }
  function goldBtn(g, b, txt, a, rise) { var pul = 1 + 0.025 * Math.sin(a / 160); g.save(); g.translate(b.x + b.w / 2, b.y + b.h / 2 + rise); g.scale(pul, pul);
    g.fillStyle = INK; g.fillRect(-b.w / 2 - 5, -b.h / 2 - 5, b.w + 10, b.h + 16); g.fillStyle = '#E07A10'; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h + 6); g.fillStyle = GOLD; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h - 4); g.fillStyle = '#FFF0A8'; g.fillRect(-b.w / 2, -b.h / 2, b.w, 7); g.fillRect(-b.w / 2, -b.h / 2, 7, b.h - 4);
    var gl = ((a % 1800) / 1800) * (b.w + 120) - 60 - b.w / 2; if (gl < b.w / 2 - 14) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(R(Math.max(-b.w / 2, gl)), -b.h / 2 + 7, 14, b.h - 11); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '64px "Jersey 25"'; g.fillStyle = '#FFF0A8'; g.fillText(txt, 0, 2); g.fillStyle = '#3A1A02'; g.fillText(txt, 0, -1); g.restore(); }
  function darkBtn(g, b, txt, rise, colr) { var cy = b.y + rise; rect(g, b.x - 4, cy - 4, b.w + 8, b.h + 12, INK); rect(g, b.x, cy, b.w, b.h + 4, '#16122A'); rect(g, b.x, cy, b.w, b.h, '#2C2650'); rect(g, b.x, cy, b.w, 5, '#4C4480');
    bagIcon(g, b.x + 36, cy + b.h / 2 + 2, 3, colr); g.font = '38px "Jersey 25"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(txt, b.x + 66, cy + b.h / 2 + 2); g.fillStyle = CREAM; g.fillText(txt, b.x + 64, cy + b.h / 2); }
  function drawCard(g, P, t) {
    var a = t - P.card, V0 = P.V, colr = LAD[P.r].c, it = P.item;
    /* the deck behind, dimmed (the world was drawn at 1.0 by the camera reset) */
    g.fillStyle = 'rgba(10,6,22,0.55)'; g.fillRect(0, 0, W, H);
    rays(g, 300, 470, 18, 900, 60, colr, 0.32, t / 4000); J.glow(g, 300, 470, 380, colr, 0.45);
    /* the captain, big (4 screen px per art px), lance raised */
    var vt = Math.min(PEOPLE.len(me, 'victory') - 1, 1 + Math.floor(a / 100)), ps = { anim: 'victory', tick: vt, hold: true };
    paintCap(ps, V0, 1, t, P); var k = 4, fx = 300, fy = 690; J.glow(g, fx, fy - 70 * k, 70 * k, V0.glow, 0.35);
    g.drawImage(CAP.c, R(fx - 110 * k), R(fy - 140 * k), 220 * k, 160 * k);
    /* the text block */
    nameSail(g, it.name, 880, 196, 640, 112, E.o(a / 260), colr);
    ribbon(g, LAD[P.r].n, 1060, 96, 40, mix(colr, INK, 0.6), colr, E.o((a - 120) / 200));
    var na = E.o((a - 200) / 220); if (na > 0) { g.save(); g.globalAlpha = na; var one = '1 in ' + it.oneIn; bigText(g, one, 640, 312, 64, colr, 'left', mix(colr, '#FFFFFF', 0.5)); g.font = '64px "Jersey 25"'; var ow = g.measureText(one).width; bigText(g, '#0412', 640 + ow + 26, 318, 46, '#D8D0F0', 'left'); g.restore(); }
    /* the grade seal stamps beside the name */
    var sa = a - 260; if (sa >= 0) { var sy = sa < 160 ? lerp(-120, 330, E.i(sa / 160)) : 330, q = sa >= 160 ? J.squash(sa - 160, 0.25, 300) : { sx: 1, sy: 1 }; if (sa >= 160 && sa < 560) J.ring(g, 1140, 330, 30 + 140 * E.o((sa - 160) / 400), 6, 1, GRADE[P.g], 0.9 * (1 - (sa - 160) / 400));
      g.save(); g.translate(1140, sy); g.scale(q.sx, q.sy); g.rotate(-0.08); seal(g, P.g, GRADE[P.g], 0.62); g.restore(); }
    /* +% DMG counts up over 600 ms (from +700 ms), pops on its last value */
    var va = a - 700; if (va >= 0) { var cu = E.o(va / 600), val = R(it.pct * cu), pop = va > 600 && va < 760 ? 1 + 0.14 * Math.sin(PI * (va - 600) / 160) : 1;
      g.save(); g.translate(640, 432); g.scale(pop, pop); g.fillStyle = INK; g.beginPath(); g.moveTo(26, -40); g.lineTo(66, 10); g.lineTo(42, 10); g.lineTo(42, 46); g.lineTo(10, 46); g.lineTo(10, 10); g.lineTo(-14, 10); g.closePath(); g.fill();
      g.fillStyle = '#5CE06A'; g.beginPath(); g.moveTo(26, -36); g.lineTo(56, 0); g.lineTo(36, 0); g.lineTo(36, 32); g.lineTo(16, 32); g.lineTo(16, 0); g.lineTo(-4, 0); g.closePath(); g.fill();
      var vt2 = '+' + val + '%'; bigText(g, vt2, 76, 0, 84, '#5CE06A', 'left', '#C8FFB0'); g.font = '84px "Jersey 25"'; bigText(g, 'DMG', 76 + g.measureText(vt2).width + 18, 10, 46, '#C8FFB0', 'left'); g.restore(); }
    var ba = t - P.buttons; if (ba >= 0) { var rise = (1 - E.o(ba / 180)) * 40; g.save(); g.globalAlpha = E.o(ba / 140); goldBtn(g, EQ, 'EQUIP NOW', ba, rise); darkBtn(g, CO, 'COLLECT', rise, colr); g.restore(); }
  }

  /* ================================================ public */
  var ready = false, waiters = [];
  function init() {
    RIG = rigArt(); SKYX = skyExt(); for (var i = 0; i < 7; i++) TARG.push(targetArt(i));
    me = PEOPLE.avatar(); ['idle', 'windup', 'attack', 'crouch', 'stagger', 'victory'].forEach(function (an) { for (var k = 0; k < 6; k++) grip(an, k); });
    bakeBig();
    ready = true; waiters.forEach(function (f) { f(); }); waiters = [];
  }
  function whenReady(f) { if (ready) f(); else waiters.push(f); }
  PEOPLE.ready(function () {
    var imgs = Object.keys(IMG).map(function (k) { return IMG[k]; });
    var fontP = document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve();
    fontP.then(function () { (function wait() { if (imgs.every(function (im) { return im.complete; }) && window.M4ART) init(); else setTimeout(wait, 30); })(); });
  });
  var PLANS = {};
  function getPlan(v) { return PLANS[v] || (PLANS[v] = plan(v)); }
  window.HERO = {
    ready: whenReady, isReady: function () { return ready; }, plan: getPlan, errors: function () { return ERR.concat(PEOPLE.errors || []); },
    frame: function (ctx, v, ms) { var P = getPlan(v); return frame(ctx, P, ms); },
    holds: function (v) { return getPlan(v).beats; },
    flashCount: function (v) { var P = getPlan(v), mx = 0; for (var t0 = 0; t0 < P.T; t0 += 100) mx = Math.max(mx, P.TL.flashCount(t0, t0 + 1000)); return mx; },
    capX: function (v, t) { return capX(getPlan(v), t); }, light: function (on) { LIGHT = on; }
  };
  void V; void S; void cur;
})();
