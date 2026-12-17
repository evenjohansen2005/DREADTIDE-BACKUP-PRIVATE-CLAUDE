/* GRANDFATHER ATOLL: "the island was the catch" (brief 209, Fable builder FB2, 2026-12-16). INVENTED content, not in the game.
   You fish beside an island. The rock next to the boat has an eye. The island stands up: it is the shell of a turtle bigger than the
   screen, and the CATCH WEIGHT counter climbs from 2 kg to 4,812,000,000 kg through every rarity up to CALAMITY.
   Method = THE LANTERN MAW's: big parts baked ONCE with the sculpt kit (../../fight/lab/art/seaking/sculpt.js, read-only) at ART
   resolution (540x960) and drawn at 2 screen px per art px; then only moved. SCALE: the shell is 620 art px wide (wider than the frame).
   ONE STORY LIGHT: the low dusk sun behind it (warm rim on every part). ONE FOCAL GLOW: the teal eye (drawn live, so it can look at you).
   Three shots: A 0-1200 close (4 px per art px), B 1200-6400 wide (2 px), C 6400-8600 close (4 px). Every frame is a pure function of t.
   window.ATOLL = { setup({canvas}) -> Promise, draw(t), LEN, T, bakeMs } */
(function () {
  'use strict';
  var SC = window.SCULPT, fbm = SC.fbm;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u, k) { u = clamp(u, 0, 1); k = k || 1.7; return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); }
  function hash(a, b) { return SC.hash(a | 0, b | 0, 11); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function bez(p0, p1, p2, p3) { return function (t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }; }
  function kf(t, K) { if (t <= K[0][0]) return K[0][1]; for (var i = 1; i < K.length; i++) if (t < K[i][0]) { var u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); u = u * u * (3 - 2 * u); return lerp(K[i - 1][1], K[i][1], u); } return K[K.length - 1][1]; }

  /* ============================================================ THE SCRIPT (ms) */
  var T = {
    len: 8600,
    rumble: 650,            // the sea bulges round the "rock", the counter starts to tick
    burst: 1200,            // CUT to the wide shot: the head comes up, the island starts to rise
    roar: [2300, 3100],     // the beak opens at full height
    shellUp: 3500,          // the shell is fully out, waterfalls pour off the rim
    flipUp: [3450, 3950],   // the front flipper lifts out, bigger than our ship
    slam: 4500,             // the flipper slams: CALAMITY, the final weight, the sea lights up teal
    name: 5150,             // GRANDFATHER ATOLL
    lower: [5350, 6250],    // the head comes down over our ship
    close: 6400,            // CUT to the close shot
    stare: 7300             // the eye snaps from the ship to YOU
  };
  var TIER = [['COMMON', '#C8D0DC', 0], ['UNCOMMON', '#5CE06A', 1200], ['RARE', '#4AA0FF', 1750], ['EPIC', '#B060FF', 2350], ['LEGENDARY', '#FFD23C', 3000], ['MYTHICAL', '#FF2E63', 3700], ['CALAMITY', '#19D3C5', 4500]];
  var FINAL = 4812000000;
  var HOLDS = [[T.slam, 100], [T.stare, 80]];
  function worldT(t) { var o = t; HOLDS.forEach(function (h) { if (t > h[0]) o -= Math.min(t - h[0], h[1]); }); return o; }
  var INK = '#0A1226', FOAM = '#E8FFF9', TEAL = '#19D3C5';

  /* ============================================================ MATERIALS */
  var SKINR = ['#0A1226', '#0F1B33', '#14283F', '#1A384A', '#224C52', '#2E6458', '#437C5A', '#5F9660', '#86B06C'];
  function cracks(c) { var n = fbm(c.x / 8, c.y / 8, 5), t = Math.abs(n - 0.5) < 0.03 ? -0.26 : 0; return t + (fbm(c.x / 36, c.y / 36, 6) - 0.5) * 0.3; }
  function scute(c) {
    var lon = Math.atan2(c.nx, c.nz + 0.001), lat = Math.asin(clamp(-c.ny, -1, 1));
    var gv = lat * 3.6 + 0.3, row = Math.floor(gv), gu = lon * 3.1 + (row & 1) * 0.5, fu = gu - Math.floor(gu), fv = gv - row;
    var e = Math.min(fu, 1 - fu, fv, 1 - fv), t = e < 0.06 ? -0.36 : e < 0.12 ? -0.12 : 0, d = Math.hypot(fu - 0.5, fv - 0.5);
    t += (Math.floor(d * 7) & 1) ? -0.05 : 0.04; return t + (fbm(c.x / 34, c.y / 34, 21) - 0.5) * 0.24;
  }
  var MATS = [
    /* 0 skin  */ { ramp: SKINR, ink: INK, tex: cracks },
    /* 1 beak  */ { ramp: ['#0A1226', '#1C1E30', '#34303C', '#504640', '#706048', '#94805A', '#B8A470', '#D8C890'], ink: INK, spec: 0.3, hi: '#FFE9B0', tex: function (c) { return (fbm(c.x / 5, c.y / 12, 3) - 0.5) * 0.2; } },
    /* 2 socket*/ { ramp: ['#04060E', '#060A14', '#080E1C'], ink: '#04060E', shadow: false, noInk: true },
    /* 3 shell */ { ramp: ['#0A1226', '#151930', '#22223A', '#322E40', '#463E42', '#5E5246', '#7A6A4C', '#988456', '#B49E64'], ink: INK, tex: scute },
    /* 4 rim   */ { ramp: ['#0A1226', '#181A30', '#28263A', '#3C3640', '#544A44', '#70604A', '#8E7A52', '#AA9660'], ink: INK, tex: function (c) { var f = ((c.u / 34) % 1 + 1) % 1; return (f < 0.1 ? -0.4 : 0) + (fbm(c.x / 20, c.y / 20, 8) - 0.5) * 0.2; } },
    /* 5 grass */ { ramp: ['#0A1A20', '#0E2A26', '#143C2C', '#1C5232', '#286A38', '#3C8440', '#5AA04A', '#84BC5A'], ink: INK, tex: function (c) { return (fbm(c.x / 7, c.y / 5, 12) - 0.5) * 0.4; } },
    /* 6 leaf  */ { ramp: ['#08181E', '#0C2824', '#123A2A', '#1A5030', '#246836', '#34843E', '#4EA048', '#78BC58'], ink: INK, tex: function (c) { return (fbm(c.x / 4, c.y / 4, 14) - 0.5) * 0.5; } },
    /* 7 wood  */ { ramp: ['#0E0A14', '#22141A', '#3A2220', '#563426', '#74482C', '#946036'], ink: INK },
    /* 8 wall  */ { ramp: ['#2A2644', '#4E4864', '#7E7688', '#B0A8AC', '#DCD4CC', '#F6EEE2'], ink: INK },
    /* 9 roof  */ { ramp: ['#2A0E1E', '#521626', '#7E2430', '#A8363A', '#CC5244'], ink: INK },
    /* 10 lamp */ { ramp: ['#FFB347'], emisRamp: ['#FFB347', '#FFE9B0'], emis: function () { return 101; }, ink: INK, shadow: false, noInk: true },
    /* 11 rock */ { ramp: ['#0A1226', '#1A1C34', '#2C2C44', '#444256', '#625E6C', '#84808A'], ink: INK, tex: function (c) { return (fbm(c.x / 6, c.y / 6, 17) - 0.5) * 0.36; } },
    /* 12 neck */ { ramp: SKINR, ink: INK, tex: function (c) { var f = ((c.u / 13) % 1 + 1) % 1; return (f < 0.16 ? -0.24 : 0) + (fbm(c.x / 30, c.y / 30, 6) - 0.5) * 0.26; } }
  ];
  var BAKE = { light: [0.75, -0.5, 0.32], amb: 0.3, wrap: 0.45, rim: { col: '#FFB060', nz: 0.5, up: true }, outline: true };

  function palm(s, x, y, h, lean, z, seed) {
    var tip = [x + lean, y - h];
    s.tube(bez([x, y], [x + lean * 0.1, y - h * 0.4], [x + lean * 0.7, y - h * 0.8], tip), function (t) { return 2.8 - 0.8 * t; }, { z: z, m: 7 });
    for (var k = 0; k < 6; k++) {
      var a = -Math.PI * 0.5 + (k - 2.5) * 0.66 + (hash(seed, k) - 0.5) * 0.2, L = 15 + hash(seed, k + 9) * 8;
      var ex = tip[0] + Math.cos(a) * L, ey = tip[1] + Math.sin(a) * L * 0.6 + L * 0.5;
      s.tube(bez(tip, [tip[0] + Math.cos(a) * L * 0.5, tip[1] + Math.sin(a) * L * 0.7 - 4], [ex, ey - 7], [ex, ey]), function (t) { return 2.6 - 1.5 * t; }, { z: z + 2, m: 6 });
    }
  }

  /* ---------- the head + neck (origin = middle of the skull; it faces LEFT). EYE and LINE are head-local ---------- */
  var HOX = 150, HOY = 90, EYE = [-28, -6], EYER = 21, LINEAT = [-92, 40];
  function bakeHead() {
    var s = SC.make(290, 780, HOX, HOY);
    s.tube(bez([30, 10], [66, 200], [92, 420], [110, 680]), function (t) { return 44 + 14 * t; }, { z: -14, m: 12 });
    s.ell(0, 0, 84, 52, { dz: 56, m: 0 });
    s.ell(-58, 10, 48, 35, { dz: 40, m: 0, z: 4 });
    s.ell(32, 16, 40, 32, { dz: 22, z: 34, m: 0 });
    s.tube(bez([-56, -4], [-92, -8], [-114, 6], [-108, 44]), function (t) { return 19 - 14 * t * t; }, { z: 16, m: 1 });
    s.tube(bez([-62, -24], [-44, -40], [-14, -44], [10, -28]), function (t) { return 8 + 3 * Math.sin(Math.PI * t); }, { z: 36, m: 0 });
    s.ell(EYE[0], EYE[1], EYER + 4, EYER + 3, { dz: 3, z: 54, m: 2 });
    s.ell(-98, -2, 3, 2, { dz: 2, z: 44, m: 2 });
    s.ell(-4, -50, 26, 8, { dz: 16, z: 10, m: 5 }); s.ell(40, -42, 18, 9, { dz: 14, z: 8, m: 11 }); s.ell(62, -22, 12, 9, { dz: 10, z: 12, m: 11 });
    s.ell(58, 60, 10, 7, { dz: 8, z: 40, m: 11 }); s.ell(70, 120, 9, 6, { dz: 8, z: 40, m: 11 }); s.ell(96, 200, 16, 8, { dz: 10, z: 40, m: 5 });
    palm(s, 22, -52, 30, 8, 14, 5);
    return s.bake(MATS, BAKE);
  }
  function bakeJaw() {
    var s = SC.make(290, 780, HOX, HOY);
    s.tube(bez([26, 30], [-20, 48], [-64, 46], [-100, 34]), function (t) { return 17 - 9 * t; }, { z: 4, m: 0 });
    s.tube(bez([-70, 42], [-84, 42], [-96, 38], [-104, 28]), function (t) { return 9 - 5 * t; }, { z: 8, m: 1 });
    return s.bake(MATS, BAKE);
  }
  /* ---------- the shell with the island on it (origin = middle of the rim line) ---------- */
  var SOX = 340, SOY = 430, SRX = 310, SRY = 250;
  function domeY(x) { return -SRY * Math.sqrt(Math.max(0, 1 - x * x / (SRX * SRX))); }
  var BIRDS = [];
  function bakeShell() {
    var s = SC.make(680, 520, SOX, SOY), i;
    s.ell(0, 44, 286, 54, { dz: 120, m: 12, z: -30 });
    s.ell(0, 0, SRX, SRY, { dz: 210, m: 3, clip: function (x, y) { return y > 8; } });
    s.tube(function (t) { return [-312 + 624 * t, 6]; }, function () { return 17; }, { z: function (t) { var x = -312 + 624 * t; return 206 * Math.sqrt(Math.max(0, 1 - x * x / (312 * 312))) + 4; }, m: 4 });
    s.ell(0, 0, SRX + 2, SRY + 2, { dz: 213, m: 5, clip: function (x, y) { return y > -160 + 36 * (fbm(x / 26, 1.3, 7) - 0.5) * 2 + (hash(Math.floor(x / 7), 3) < 0.3 ? 16 : 0); } });
    [[-250, -120, 20, 12], [-205, -150, 16, 10], [-282, -60, 14, 12], [-150, -168, 22, 10], [-60, -150, 18, 9], [40, -160, 24, 11]].forEach(function (r) { s.ell(r[0], r[1], r[2], r[3], { dz: 12, z: 208 * Math.sqrt(Math.max(0, 1 - r[0] * r[0] / (SRX * SRX) - r[1] * r[1] / (SRY * SRY))) + 4, m: 11 }); });
    for (i = 0; i < 34; i++) {
      var x = -262 + i * 16 + (hash(i, 1) - 0.5) * 12, r = 11 + hash(i, 2) * 15; if (Math.abs(x) > 268) continue;
      if (x > -128 && x < -84) r *= 0.5;                                    // a clearing for the lighthouse
      s.ell(x, domeY(x) - r * 0.45, r * 1.3, r, { dz: r, z: 30 + hash(i, 4) * 70, m: 6 });
      if (hash(i, 6) < 0.6) BIRDS.push([x, domeY(x) - r]);
    }
    [[-232, 44, -10], [-176, 54, 8], [-140, 40, -6], [-62, 50, 10], [-18, 58, -8], [34, 46, 6], [86, 54, -10], [150, 44, 8]].forEach(function (p, k) { palm(s, p[0], domeY(p[0]) - 6, p[1], p[2], 150, 20 + k); });
    var lx = -106, ly = domeY(-106) + 4;                                    // the lighthouse (white and red, a lit lamp)
    for (i = 0; i < 5; i++) s.box(lx - 7 + (i > 2 ? 1 : 0), ly - 12 * (i + 1), 14 - (i > 2 ? 2 : 0), 12, { z: 170, m: i & 1 ? 9 : 8 });
    s.box(lx - 9, ly - 63, 18, 3, { z: 172, m: 7 }); s.box(lx - 6, ly - 73, 12, 10, { z: 171, m: 10 });
    s.poly([[lx - 9, ly - 73], [lx + 9, ly - 73], [lx, ly - 86]], { z: 172, m: 9 });
    [[-196, 16, 11], [-36, 18, 12], [2, 14, 10], [60, 16, 11]].forEach(function (h) {                  // huts with lit windows
      var hy = domeY(h[0]) + 2; s.box(h[0] - h[1] / 2, hy - h[2], h[1], h[2], { z: 160, m: 7 });
      s.poly([[h[0] - h[1] / 2 - 3, hy - h[2]], [h[0] + h[1] / 2 + 3, hy - h[2]], [h[0], hy - h[2] - 10]], { z: 162, m: 9 });
      s.box(h[0] - 2, hy - h[2] + 3, 4, 4, { z: 164, m: 10 });
    });
    return s.bake(MATS, BAKE);
  }
  /* ---------- the front flipper at an angle (origin = the shoulder) ---------- */
  var FANG = [-100, -122, -146, -166, -184], FOX = 270, FOY = 270;
  function bakeFlipper(deg) {
    var a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), s = SC.make(540, 540, FOX, FOY);
    s.tube(function (t) { return [dx * 100 * t, dy * 100 * t]; }, function (t) { return 32 - 10 * t; }, { z: 0, m: 12 });
    s.ell(dx * 160, dy * 160, 86, 36, { rot: a, dz: 16, z: 6, m: 0 });
    for (var k = 0; k < 3; k++) { var px = -dy * (k - 1) * 20, py = dx * (k - 1) * 20; s.ell(dx * 244 + px, dy * 244 + py, 12, 6, { rot: a, dz: 6, z: 10, m: 1 }); }
    s.ell(dx * 120 - dy * 14, dy * 120 + dx * 14, 14, 8, { rot: a, dz: 8, z: 22, m: 11 });
    return s.bake(MATS, BAKE);
  }
  /* ---------- our ship (drawn by hand on the grid; origin = waterline, middle). It faces RIGHT ---------- */
  var SHIPO = [32, 52], ROD = [28, -32];
  function bakeShip() {
    var c = mk(66, 62), g = c.getContext('2d');
    function r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    r(30, 6, 2, 36, '#563426'); r(18, 10, 26, 20, '#F4E2B8'); r(18, 26, 26, 4, '#D8BE8C'); r(18, 10, 3, 20, '#D8BE8C'); r(22, 16, 18, 2, '#E8D0A0');
    r(32, 2, 8, 5, '#E0484A'); r(32, 2, 8, 1, '#F07A6A');
    r(8, 34, 13, 8, '#74482C'); r(8, 34, 13, 2, '#946036'); r(11, 37, 3, 3, '#FFE08A');
    r(6, 42, 52, 4, '#946036'); r(6, 42, 52, 1, '#C08A4A'); r(58, 40, 5, 2, '#74482C');
    r(8, 46, 48, 4, '#74482C'); r(11, 50, 42, 4, '#563426'); r(15, 54, 34, 3, '#3A2220'); r(8, 46, 48, 1, '#F4E2B8');
    r(46, 33, 4, 2, '#22141A'); r(47, 35, 3, 2, '#F0C090'); r(46, 37, 5, 5, '#C83A3A'); r(50, 37, 3, 1, '#F0C090');       // the captain, at the bow with the rod
    r(24, 35, 3, 2, '#F0C090'); r(23, 37, 5, 5, '#2E8C8A'); r(24, 34, 3, 1, '#563426');                                  // a crew mate
    var w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, A = new Uint8Array(w * h), i;
    for (i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { i = y * w + x; if (A[i]) continue; if ((x > 0 && A[i - 1]) || (x < w - 1 && A[i + 1]) || (y > 0 && A[i - w]) || (y < h - 1 && A[i + w])) { d[i * 4] = 10; d[i * 4 + 1] = 18; d[i * 4 + 2] = 38; d[i * 4 + 3] = 255; } }
    g.putImageData(im, 0, 0); return c;
  }

  /* ============================================================ TEXT (Jersey 25, thresholded at art res: crisp) */
  var TC = {};
  function textCv(str, size, col, ow) {
    var key = str + '|' + size + '|' + col + '|' + ow; if (TC[key]) return TC[key];
    var c = mk(4, 4), g = c.getContext('2d'); g.font = size + 'px "Jersey 25"'; var w = Math.ceil(g.measureText(str).width) + 2 * ow + 4, h = Math.ceil(size * 1.12) + 2 * ow + 2;
    c = mk(w, h); g = c.getContext('2d'); g.font = size + 'px "Jersey 25"'; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(str, ow + 2, ow + 1);
    var im = g.getImageData(0, 0, w, h), d = im.data, n = w * h, A = new Uint8Array(n), i, x, y, cc = SC.hex(col), ik = SC.hex(INK);
    for (i = 0; i < n; i++) A[i] = d[i * 4 + 3] > 118 ? 1 : 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; var o = i * 4;
      if (A[i]) { d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2]; d[o + 3] = 255; continue; }
      var near = false; for (var dy = -ow; dy <= ow && !near; dy++) for (var dx = -ow; dx <= ow; dx++) { if (Math.abs(dx) + Math.abs(dy) > ow + 1) continue; var qx = x + dx, qy = y + dy; if (qx >= 0 && qy >= 0 && qx < w && qy < h && A[qy * w + qx]) { near = true; break; } }
      if (near) { d[o] = ik[0]; d[o + 1] = ik[1]; d[o + 2] = ik[2]; d[o + 3] = 255; } else d[o + 3] = 0;
    }
    g.putImageData(im, 0, 0); TC[key] = c; return c;
  }
  var MG = null;
  function fit(str, size, maxW) { if (!MG) MG = mk(4, 4).getContext('2d'); while (size > 8) { MG.font = size + 'px "Jersey 25"'; if (MG.measureText(str).width <= maxW) break; size -= 2; } return size; }
  /* text centred at art x, top at art y, in the shot's own pixel size (z) */
  function text(g, z, str, ax, ay, size, col, maxW) { size = fit(str, size, maxW || 440); var s = Math.max(8, R(size / z)), c = textCv(str, s, col, z === 1 ? 2 : 1); g.drawImage(c, R(ax / z - c.width / 2), R(ay / z)); }
  function commas(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ============================================================ MOTION */
  function weight(t) {
    if (t < 700) return 2; if (t < T.burst) return [2, 3, 5, 9, 17, 40][Math.min(5, Math.floor((t - 700) / 84))];
    if (t >= T.slam) return FINAL; var u = (t - T.burst) / (T.slam - T.burst); return 40 * Math.exp(Math.log(FINAL / 40) * Math.pow(u, 0.9));
  }
  function tierAt(t) { var k = 0; for (var i = 0; i < TIER.length; i++) if (t >= TIER[i][2]) k = i; return k; }
  function sway(t) { var k = clamp((t - 2500) / 400, 0, 1); return [R(3 * k * Math.sin((t - 2500) / 610)), R(5 * k * Math.sin((t - 2500) / 420))]; }
  function headPos(t) {
    var x = -80, y;
    if (t < T.burst) y = -25 - 2 * Math.sin(t / 260) - 9 * eio((t - 880) / 200) + 13 * eio((t - 1090) / 110);
    else if (t < T.lower[0]) { var u = (t - T.burst) / 1300; y = lerp(-21, -360, back(u, 1.2)); x = lerp(-80, -98, eo(u)); }
    else { var v = eio((t - T.lower[0]) / (T.lower[1] - T.lower[0])); y = lerp(-360, -132, v); x = lerp(-98, -128, v); }
    var s = sway(t); return [R(x + s[0]), R(y + s[1])];
  }
  var SHX = 190;
  function shellY(t) { if (t < T.burst) return 150 - (t > T.rumble ? R(2 * Math.sin(t / 37)) : 0); var u = (t - T.burst - 50) / (T.shellUp - T.burst - 50); return R(lerp(150, -90, eio(u * 0.5 + 0.5) * 2 - 1) + 3 * Math.sin(t / 700)); }
  function flip(t) {
    if (t < T.flipUp[0]) return null; var y, k = 0;
    if (t < T.flipUp[1]) y = lerp(300, -30, eo((t - T.flipUp[0]) / (T.flipUp[1] - T.flipUp[0])));
    else if (t < T.slam - 150) y = -30 - 16 * eio((t - 4150) / 200) + 2 * Math.sin(t / 90);
    else if (t < T.slam) { k = Math.min(4, Math.floor((t - (T.slam - 150)) / 150 * 5)); y = lerp(-46, -30, (t - (T.slam - 150)) / 150); }
    else { k = 4; y = lerp(-30, 90, eio((t - T.slam - 250) / 900)); }
    return { y: R(y), k: k };
  }
  function jawOpen(t) { return R(kf(t, [[T.roar[0], 0], [T.roar[0] + 140, 20], [T.roar[1] - 160, 18], [T.roar[1], 0], [T.close, 0], [T.close + 10, 5], [T.stare, 5], [T.stare + 90, 14], [8300, 9]])); }
  function lid(t) { return kf(t, [[0, 0.1], [240, 0.1], [320, 1], [400, 0.1], [2950, 0.08], [3030, 1], [3120, 0.08], [7080, 0.1], [7260, 0.46], [7300, 0.46], [7340, 0], [8050, 0], [8130, 1], [8210, 0.02]]); }
  function lookX(t) { return kf(t, [[0, 0], [470, 0], [600, -0.6], [1200, -0.6], [1320, -0.15], [2400, -0.15], [2640, -0.5], [7250, -0.55], [7300, -0.55], [7340, 0]]); }
  function lookY(t) { return kf(t, [[0, 0], [470, 0], [600, 0.12], [1200, 0.12], [1320, -0.5], [2400, -0.5], [2640, 0.55], [7250, 0.5], [7300, 0.5], [7340, 0]]); }
  function glowAt(t) { return 1 + 0.25 * Math.sin(t / 140) + (t >= T.stare ? 1.6 * Math.max(0, 1 - (t - T.stare) / 500) + 0.5 : 0) + (t < 200 ? 0.5 : 0); }
  var SHAKES = [[T.burst, 520, 7], [T.roar[0] + 60, 640, 3], [T.slam, 560, 9], [T.name, 220, 4], [T.stare, 380, 6]];
  function shake(t) {
    var a = 0; SHAKES.forEach(function (s) { var u = (t - s[0]) / s[1]; if (u >= 0 && u < 1) a = Math.max(a, s[2] * (1 - u) * (1 - u)); });
    if (t > T.rumble && t < T.burst) a = Math.max(a, 2.2 * (t - T.rumble) / (T.burst - T.rumble));
    if (a < 0.5) return [0, 0]; var f = Math.floor(t / 33.34); return [R((hash(f, 1) - 0.5) * 2 * a), R((hash(f, 2) - 0.5) * 2 * a)];
  }
  var SHIPX = -235;
  function surf(x, t, wt) {                                   // the water surface (world y, <= 0 = up)
    var y = -1 - 1.2 * Math.sin(x / 23 + t / 300) - 0.9 * Math.sin(x / 9 - t / 210), u, d;
    if (t > T.rumble && t < T.burst) { d = (x + 90) / 70; y -= 9 * eio((t - T.rumble) / 500) * Math.exp(-d * d) * (0.75 + 0.25 * Math.sin(t / 36)); }
    if (t >= T.burst && t < T.burst + 1500) { u = (t - T.burst) / 1500; d = (x - (-70 - 330 * u)) / 40; y -= 30 * (1 - u) * (1 - u) * Math.exp(-d * d); d = (x - (-70 + 380 * u)) / 40; y -= 22 * (1 - u) * Math.exp(-d * d); }
    if (wt >= T.slam) { u = (wt - T.slam) / 1000; d = (x - (-150 - 250 * u)) / 44; y -= 46 * Math.exp(-u * 1.3) * Math.exp(-d * d); d = (x - (-110 - 170 * u)) / 30; y -= 20 * Math.exp(-u * 1.6) * Math.exp(-d * d); }
    return Math.min(0, R(y));
  }

  /* ============================================================ DRAW */
  var cv, cx2d, SCN = {}, IMG = {}, ready = false;
  var SKY = [[-2000, '#1B1440'], [-560, '#2E1B5A'], [-430, '#5A2670'], [-320, '#8E3277'], [-220, '#C84A6E'], [-140, '#F0704F'], [-75, '#FF9E4A'], [-30, '#FFC46A']];
  var SEA = [[0, '#C06A7C'], [5, '#7A4A7C'], [16, '#443A76'], [42, '#262C64'], [90, '#171F4C'], [180, '#0B1026']];
  var CLOUDS = [[-600, -505, 150, '#3A2168'], [-150, -470, 210, '#44246C'], [150, -395, 170, '#74307A'], [-330, -360, 120, '#74307A'], [-80, -275, 230, '#B04278'], [260, -250, 130, '#B04278'], [-380, -185, 150, '#E0606A'], [200, -165, 190, '#E0606A'], [-200, -100, 120, '#FF8A50'], [330, -55, 160, '#FFB25C']];
  function disc(g, X, Y, r, col) { g.fillStyle = col; for (var dy = -r; dy <= r; dy++) { var hw = Math.floor(Math.sqrt(r * r - dy * dy)); g.fillRect(X - hw, Y + dy, 2 * hw + 1, 1); } }
  function ring(g, X, Y, r, th, col) { g.fillStyle = col; for (var dy = -r; dy <= r; dy++) { var a = Math.floor(Math.sqrt(r * r - dy * dy)), ri = r - th, b = Math.abs(dy) < ri ? Math.floor(Math.sqrt(ri * ri - dy * dy)) : -1; if (b < 0) g.fillRect(X - a, Y + dy, 2 * a + 1, 1); else { g.fillRect(X - a, Y + dy, a - b, 1); g.fillRect(X + b + 1, Y + dy, a - b, 1); } } }

  function eye(g, X, Y, t) {
    var r = EYER, l = lid(t), lx = lookX(t), ly = lookY(t), gl = glowAt(t) * (1 - l);
    g.globalCompositeOperation = 'lighter';
    [[3.4, 0.07], [2.4, 0.12], [1.6, 0.2]].forEach(function (h) { g.globalAlpha = clamp(h[1] * gl, 0, 0.6); disc(g, X, Y, R(r * h[0]), TEAL); });
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    disc(g, X, Y, r + 1, '#04060E'); disc(g, X, Y, r, '#0E5E5C'); disc(g, X, Y, R(r * 0.84), TEAL); disc(g, X, Y, R(r * 0.56), '#8FF5EC');
    var px = X + R(lx * r * 0.42), py = Y + R(ly * r * 0.3), wide = t >= T.stare + 40 ? kf(t, [[T.stare + 40, 1], [T.stare + 400, 3], [8000, 4]]) : 3, ph = R(r * 0.74);
    g.fillStyle = '#04060E'; for (var dy = -ph; dy <= ph; dy++) { var hw = Math.max(0, Math.floor((wide + 0.5) * Math.sqrt(1 - dy * dy / (ph * ph)))); g.fillRect(px - hw, py + dy, 2 * hw + 1, 1); }
    g.fillStyle = '#F4FFFC'; g.fillRect(X - R(r * 0.42), Y - R(r * 0.46), 4, 3); g.fillRect(X - R(r * 0.42) + 1, Y - R(r * 0.46) + 3, 2, 1);
    if (l > 0.02) {                                         // the lid comes down inside the socket
      var cut = Y - r - 1 + R((2 * r + 2) * l);
      for (dy = -r - 1; Y + dy < cut; dy++) { var a = Math.floor(Math.sqrt((r + 1) * (r + 1) - dy * dy)); g.fillStyle = Y + dy >= cut - 2 ? '#04060E' : (dy < -r * 0.4 ? '#224C52' : '#1A384A'); g.fillRect(X - a, Y + dy, 2 * a + 1, 1); }
    }
  }
  function falls(g, WX, WY, t, x, yTop, w, t0, t1, seed, ws) {
    if (t < t0 || t > t1 || yTop > -2) return; var k = Math.min(1, (t - t0) / 150) * (1 - Math.pow((t - t0) / (t1 - t0), 2.4)), X = WX(x), yb = Math.min(0, ws);
    for (var y = yTop; y < yb; y += 4) { var c = Math.floor((y - t * 0.55) / 4), h = hash(c, seed); if (h > k * 1.15) continue; g.fillStyle = h < 0.2 ? FOAM : h < 0.55 ? '#BDEFE8' : '#74D6CE'; g.fillRect(X, WY(y), w, 4); }
    g.fillStyle = FOAM; var j = R(3 * Math.sin(t / 50 + seed)); if (k > 0.15) { g.fillRect(X - 4 + j, WY(yb) - 3, w + 8, 3); g.fillRect(X - 1 - j, WY(yb) - 6, w + 2, 3); }
  }
  function spray(g, WX, WY, t, t0, x0, y0, n, sx, vy0, seed, dur) {
    var dt = (t - t0) / 1000; if (dt < 0 || dt > dur) return;
    for (var i = 0; i < n; i++) {
      var a = hash(seed, i), b = hash(seed + 1, i), c = hash(seed + 2, i), x = x0 + (c - 0.5) * 60 + (a - 0.5) * 2 * sx * dt, y = y0 - vy0 * (0.35 + 0.65 * b) * dt + 430 * dt * dt; if (y > 2) continue;
      var sz = c < 0.25 ? 4 : c < 0.6 ? 3 : 2; g.fillStyle = i % 3 === 0 ? FOAM : i % 3 === 1 ? '#8FF5EC' : '#BDEFE8'; g.fillRect(WX(x), WY(y), sz, sz);
    }
  }

  function scene(t, shot) {
    var z = shot === 'B' ? 1 : 2, sc = SCN[z], g = sc.getContext('2d'), vw = sc.width, vh = sc.height, wt = worldT(t), sh = shake(t);
    var cxw, cyw;
    if (shot === 'A') { cxw = -135; cyw = -100; } else if (shot === 'B') { cxw = 0; cyw = R(lerp(-150, -220, eio((t - T.burst) / 1300))); } else { cxw = -146 + R(kf(t, [[T.close, 6], [8600, -4]])); cyw = -108 + R(kf(t, [[T.close, -6], [8600, 4]])); }
    cxw += R(sh[0] / z); cyw += R(sh[1] / z);
    function WX(x) { return R(x - cxw + vw / 2); } function WY(y) { return R(y - cyw + vh / 2); }
    var i, x, y, cal = wt >= T.slam;
    /* sky */
    for (i = 0; i < SKY.length; i++) { var y0 = WY(SKY[i][0]), y1 = i + 1 < SKY.length ? WY(SKY[i + 1][0]) : WY(0); g.fillStyle = SKY[i][1]; g.fillRect(0, y0, vw, y1 - y0 + 1); }
    var sunX = R(40 - cxw * 0.9 + vw / 2), sunY = WY(-20); disc(g, sunX, sunY, 150, '#FFB25C'); disc(g, sunX, sunY, 132, '#FFD9A0'); disc(g, sunX, sunY, 106, '#FFF1CC');
    CLOUDS.forEach(function (c, k) { var X = R(c[0] + t * 0.004 * (1 + k % 3) - cxw * 0.6 + vw / 2), Y = WY(c[1]); g.fillStyle = c[3]; g.fillRect(X, Y, c[2], 6); g.fillRect(X + 14, Y - 4, R(c[2] * 0.6), 4); g.fillRect(X + R(c[2] * 0.2), Y + 6, R(c[2] * 0.7), 3); });
    /* the shell and its island */
    var sy = shellY(wt), S = IMG.shell; g.drawImage(S.cv, WX(SHX) - SOX, WY(sy) - SOY);
    for (i = 0; i < 15; i++) { x = SHX - 300 + i * 27 + R((hash(i, 31) - 0.5) * 12); falls(g, WX, WY, t, x, sy + 18, 3 + (i % 3) * 2, T.burst + 150 + i * 40, 6300 + (i % 4) * 500, 40 + i, 0); }
    for (i = 0; i < 9; i++) { x = SHX - 250 + i * 34; var ty = sy + domeY(x - SHX) * 0.62; falls(g, WX, WY, t, x, R(ty), 3, T.burst + 300 + i * 70, 4300 + i * 120, 70 + i, sy + 4); }
    /* birds leave the island */
    for (i = 0; i < BIRDS.length; i++) { var bt = t - (T.burst + 60 + i * 45); if (bt < 0 || bt > 3200) continue; var bx = SHX + BIRDS[i][0] + (hash(i, 51) - 0.6) * bt * 0.11, by = 150 + BIRDS[i][1] - bt * (0.1 + 0.06 * hash(i, 52)) - 20 * Math.sin(bt / 300 + i); g.fillStyle = '#1B1440'; var X = WX(bx), Y = WY(by); if (Math.floor(bt / 110 + i) & 1) { g.fillRect(X - 3, Y - 1, 2, 1); g.fillRect(X - 1, Y, 2, 1); g.fillRect(X + 1, Y - 1, 2, 1); } else { g.fillRect(X - 3, Y + 1, 2, 1); g.fillRect(X - 1, Y, 2, 1); g.fillRect(X + 1, Y + 1, 2, 1); } }
    /* head + neck */
    var hp = headPos(wt), jo = jawOpen(t), HXs = WX(hp[0]) - HOX, HYs = WY(hp[1]) - HOY;
    if (jo > 1) { g.fillStyle = '#12060E'; g.fillRect(WX(hp[0] - 98), WY(hp[1] + 26), 112, jo + 12); g.fillStyle = '#5A1630'; g.fillRect(WX(hp[0] - 84), WY(hp[1] + 30 + jo), 80, 5); }
    g.drawImage(IMG.jaw.cv, HXs + R(jo * 0.15), HYs + jo); g.drawImage(IMG.head.cv, HXs, HYs);
    eye(g, WX(hp[0] + EYE[0]), WY(hp[1] + EYE[1]), t);
    [-88, -58, -22, 14, 44].forEach(function (dx, k) { falls(g, WX, WY, t, hp[0] + dx, hp[1] + 44, 3 + (k & 1) * 2, T.burst + 40 + k * 60, 3500 + k * 260, 90 + k, 0); });
    /* the flipper */
    var fl = flip(wt); if (fl) { g.drawImage(IMG.flip[fl.k].cv, WX(70) - FOX, WY(fl.y) - FOY); if (wt < T.slam) [-28, 4, 30].forEach(function (dx, k) { falls(g, WX, WY, t, 70 + dx - 30, fl.y - 150 + k * 40, 4, T.flipUp[0] + 200, T.slam, 110 + k, 0); }); }
    /* our ship, the rod and the line */
    var sxw = SHIPX + (t > T.rumble && t < T.burst ? R((hash(Math.floor(t / 50), 61) - 0.5) * 2) : 0), syw = surf(SHIPX, t, wt) + R(1.5 * Math.sin(t / 420));
    var rodx = sxw + ROD[0], rody = syw + ROD[1], lax = hp[0] + LINEAT[0], lay = hp[1] + LINEAT[1];
    g.fillStyle = '#FFF1CC'; var n = Math.max(Math.abs(lax - rodx), Math.abs(lay - rody)); for (i = 0; i <= n; i++) { var u = i / n; g.fillRect(WX(lerp(rodx, lax, u)), WY(lerp(rody, lay, u) + (t < T.burst ? 0 : 6 * Math.sin(Math.PI * u) * Math.sin(t / 60))), 1, 1); }
    g.fillStyle = '#3A2220'; for (i = 0; i <= 14; i++) g.fillRect(WX(sxw + 17 + i * 11 / 14), WY(syw - 17 - i * 15 / 14), 1, 2);
    g.drawImage(IMG.ship, WX(sxw) - SHIPO[0], WY(syw) - SHIPO[1]);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25; disc(g, WX(sxw - 20), WY(syw - 14), 7, '#FFB347'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    /* the sea in front of everything */
    var wy0 = WY(0);
    for (i = 0; i < SEA.length; i++) { var a = wy0 + SEA[i][0], b = i + 1 < SEA.length ? wy0 + SEA[i + 1][0] : vh; if (a < vh) { g.fillStyle = SEA[i][1]; g.fillRect(0, a, vw, b - a); } }
    for (var k = 0; k < 26; k++) {                          // wave dashes; the sun's road; teal once it is a CALAMITY
      var ry = 3 + R(k * k * 0.72), Yr = wy0 + ry; if (Yr >= vh) break; var per = 46 + (k % 5) * 9, sp = (k & 1 ? 1 : -1) * (0.012 + 0.002 * (k % 4));
      for (var j = -1; j < vw / per + 2; j++) {
        var wxw = (j + Math.floor(cxw / per)) * per + hash(j + Math.floor(cxw / per), k) * per + ((t * sp) % per), w = 6 + R(hash(j, k + 30) * 12), nearSun = Math.abs(wxw - 40) < 26 + ry * 0.55;
        var near = Math.abs(wxw + 40) < 200 + ry;
        g.fillStyle = cal && near && (j + k) % 2 === 0 ? (k % 3 ? TEAL : '#8FF5EC') : nearSun ? (ry < 40 ? '#FFD9A0' : '#F0704F') : (ry < 16 ? '#E0889A' : ry < 60 ? '#5A4A8C' : '#2A3472');
        g.fillRect(WX(wxw), Yr, w, ry > 120 ? 2 : 1);
      }
    }
    var X0 = cxw - vw / 2;
    for (x = 0; x < vw; x++) { var s = surf(X0 + x, t, wt); if (s < 0) { g.fillStyle = s < -12 ? '#443A76' : '#7A4A7C'; g.fillRect(x, wy0 + s, 1, -s); g.fillStyle = s < -6 ? FOAM : cal ? '#8FF5EC' : '#FFC8A8'; g.fillRect(x, wy0 + s, 1, s < -6 ? 3 : 1); } }
    /* foam where bodies meet the water */
    function foam(xc, hw, on) { if (!on) return; for (var q = 0; q < 7; q++) { var fx = xc + (hash(q, Math.floor(t / 90) + R(xc)) - 0.5) * 2 * hw, fw = 6 + R(hash(q, 77) * 10); g.fillStyle = q % 3 ? FOAM : '#BDEFE8'; g.fillRect(WX(fx - fw / 2), wy0 - 2 - (q & 1), fw, 2); } }
    foam(hp[0] + (hp[1] < -150 ? 70 : 0), hp[1] < -150 ? 62 : 104, t > T.rumble || true); foam(SHX - 200, 110, wt > T.burst); foam(sxw, 30, true);
    if (fl && fl.y < 60) foam(70 - (fl.k === 4 ? 150 : 10), fl.k === 4 ? 130 : 46, true);
    /* spray */
    spray(g, WX, WY, t, T.burst, -80, -4, 90, 190, 520, 200, 1.9); spray(g, WX, WY, t, T.burst + 120, 40, -4, 60, 240, 430, 210, 1.8);
    spray(g, WX, WY, t, T.flipUp[0] + 60, 60, -4, 40, 120, 360, 220, 1.5); spray(g, WX, WY, wt, T.slam, -120, -8, 110, 260, 560, 230, 2.0); spray(g, WX, WY, wt, T.slam + 60, -30, -8, 50, 200, 400, 240, 1.8);
    if (t >= T.roar[0] + 80 && t < T.roar[1]) spray(g, WX, WY, t, T.roar[0] + 80, hp[0] - 96, hp[1] + 40, 26, 150, 120, 250, 0.8);
    /* the stare: a ring leaves the eye */
    if (t >= T.stare) { var ru = (t - T.stare) / 520; if (ru < 1) { g.globalAlpha = 1 - ru * ru; ring(g, WX(hp[0] + EYE[0]), WY(hp[1] + EYE[1]), R(24 + 210 * eo(ru)), Math.max(2, R(8 * (1 - ru))), '#8FF5EC'); g.globalAlpha = 1; } }
    ui(g, z, t, wt, shot);
    return sc;
  }

  function ui(g, z, t, wt, shot) {
    if (shot === 'C') return;
    var k = tierAt(wt), tr = TIER[k], since = wt - tr[2], pop = k > 0 && since < 90 ? -6 : 0, W = weight(wt);
    text(g, z, 'CATCH WEIGHT', 270, 100, 34, FOAM);
    text(g, z, commas(W) + ' KG', 270, 130 + pop, 76, k === 0 ? FOAM : tr[1], 446);
    text(g, z, tr[0], 270, 210 + pop, 40, tr[1]);
    for (var i = 0; i < 7; i++) { var X = R((270 - 3 * 26 + i * 26 - 8) / z), Y = R(258 / z), s = R(16 / z); g.fillStyle = INK; g.fillRect(X - 1, Y - 1, s + 2, s + 2); g.fillStyle = i <= k ? TIER[i][1] : '#2E2850'; g.fillRect(X, Y, s, s); if (i === k) { g.fillStyle = FOAM; g.fillRect(X, Y, s, Math.max(1, R(3 / z))); } }
    if (t >= T.name && shot === 'B') {
      var d = t - T.name, dy = d < 70 ? -14 : d < 130 ? 4 : 0;
      text(g, z, 'GRANDFATHER ATOLL', 286, 640 + dy, 70, FOAM, 404);
      if (d > 250) text(g, z, '1 IN 80,000,000', 286, 712, 40, '#FFE9B0');
    }
  }

  var FLASH = [[T.burst, 170, TEAL, 0.75], [T.slam, 190, '#8FF5EC', 0.7], [T.close, 110, '#0B1026', 0.8], [T.stare, 200, TEAL, 0.6]];
  function draw(t) {
    t = clamp(t, 0, T.len); var shot = t < T.burst ? 'A' : t < T.close ? 'B' : 'C', sc = scene(t, shot);
    cx2d.imageSmoothingEnabled = false; cx2d.drawImage(sc, 0, 0, cv.width, cv.height);
    FLASH.forEach(function (f) { var u = (t - f[0]) / f[1]; if (u >= 0 && u < 1) { cx2d.globalAlpha = f[3] * (1 - u); cx2d.fillStyle = f[2]; cx2d.fillRect(0, 0, cv.width, cv.height); cx2d.globalAlpha = 1; } });
  }
  function setup(o) {
    cv = o.canvas; cv.width = 1080; cv.height = 1920; cx2d = cv.getContext('2d');
    SCN[1] = mk(540, 960); SCN[2] = mk(270, 480);
    return document.fonts.load('40px "Jersey 25"').then(function () {
      var t0 = performance.now();
      IMG.head = bakeHead(); IMG.jaw = bakeJaw(); IMG.shell = bakeShell(); IMG.flip = FANG.map(bakeFlipper); IMG.ship = bakeShip();
      API.bakeMs = R(performance.now() - t0); ready = true; API.ready = true;
    });
  }
  var API = { setup: setup, draw: draw, LEN: T.len, T: T, TIER: TIER, IMG: IMG, bakeMs: 0, ready: false };
  window.ATOLL = API;
})();
