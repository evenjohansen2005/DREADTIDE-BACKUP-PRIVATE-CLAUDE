/* OLD BEACON: a NEW BOSS entrance for TikTok (brief 209, builder B4, Opus 5.5, 2026-12-16). Invented content, not in the game.
   A lighthouse on a rocky islet at a storm-red dusk ... the rock has eyes. It is a crab the size of a fortress, wearing the lighthouse as its shell.
   Built like THE LANTERN MAW: the sculpt kit (../../fight/lab/art/seaking/sculpt.js, read-only) bakes every big part ONCE
   (the body with the rock, the tower and the legs; the left claw in three poses; the right claw is its mirror), then the images are moved.
   SCALE: the crab is ~700 art px wide (past both screen edges) and ~680 tall; our ship is 100.  ONE STORY LIGHT: the lighthouse lamp
   (a point light in the bake; a sweeping beam on screen).  ONE FOCAL GLOW: the lamp (it flares whenever the beam faces us).
   Everything on screen is a pure function of t (ms), so ?t= seeks frame-exact.
   window.CRAB = { setup({ canvas, vertical }) -> Promise, draw(t), LEN, T } */
(function () {
  'use strict';
  var SC = window.SCULPT;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u, k) { u = clamp(u, 0, 1); k = k || 1.7; return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); }
  function hash(a, b) { return SC.hash(a | 0, b | 0, 7); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  var fbm = SC.fbm;

  /* ============================================================ THE SCRIPT (ms) */
  var T = {
    len: 8000,
    eyes: 450,             // the "rock" under the lighthouse opens two amber eyes
    quake: 800,            // the sea starts to boil
    burst: 1100, riseEnd: 1800,   // the crab stands up out of the sea (scale shown by 1.5 s)
    claws: 1250,           // the claws erupt from the sea on both sides
    spot: 2450,            // the beam swings down and finds OUR ship
    raise: 3050,           // the left claw goes up (anticipation)
    slam: 3600,            // THE SLAM beside our ship (hit-stop 120 ms)
    lift: 4250,            // the claw comes back up out of the water
    roar: 4750,            // both claws up, the body rears, the lamp pulses
    card: 5750,            // NEW BOSS / OLD BEACON / THE LIGHTHOUSE WALKS
    face: 6900, stare: 7300   // the beam turns to face YOU; the eyes look at you
  };
  var HOLDS = [[T.slam, 120], [T.card + 90, 100]];
  function worldT(t) { var o = t; HOLDS.forEach(function (h) { if (t > h[0]) o -= Math.min(t - h[0], h[1]); }); return o; }

  /* ============================================================ GEOMETRY (crab-local art px: x right, y down, waterline y = 0) */
  var LAMP = [0, -604];
  var EYE = [[-52, -292], [52, -292]];
  var CAR = { x: 0, y: -150, rx: 232, ry: 104, dz: 84 };   // the carapace
  // the LEFT claw's poses (the right claw is the mirror). sh = shoulder, el = elbow, wr = wrist, a = the claw's pointing angle, op = finger opening (rad), palm = where the eye should follow
  var POSE = {
    rest: { sh: [-170, -130], el: [-292, -196], wr: [-214, -290], a: -1.42, op: 0.34 },
    up:   { sh: [-170, -130], el: [-300, -300], wr: [-210, -440], a: -1.5, op: 0.78 },
    upc:  { sh: [-170, -130], el: [-300, -300], wr: [-210, -440], a: -1.5, op: 0.02 },   // the same, snapped shut (the clack)
    slam: { sh: [-170, -130], el: [-262, -40], wr: [-84, -150], a: 1.47, op: 0.55, s: 1.3 }   // reaching toward us: baked 1.3x (nearer), not scaled
  };
  function palmOf(p) { var k = p.s || 1; return [p.wr[0] + Math.cos(p.a) * 52 * k, p.wr[1] + Math.sin(p.a) * 52 * k]; }

  /* ============================================================ MATERIALS (storm-dusk: rust-crimson shell, slate rock, a white-and-red tower) */
  var INK = '#0A1226';   // the game's shared outline colour (ART-DIRECTION R25)
  var M = {   // few flat tones per material + one highlight, as in the game's sprites (owner 219: look like the game, bright)
    shell: { ramp: ['#4E1A2C', '#7E2830', '#A83A32', '#CC5A38', '#E87E46', '#FFA862'], ink: INK, spec: 0.35, hi: '#FFE6C0' },
    tip: { ramp: ['#1C1830', '#2E2640', '#463A56', '#62526E'], ink: INK, spec: 0.6, hi: '#FFE0B0' },
    barn: { ramp: ['#6E5E62', '#A8967E', '#D8C8A6', '#F4E8CC'], ink: INK },
    rock: { ramp: ['#3A3052', '#54466A', '#706286', '#8E82A2', '#B0A6C0'], ink: INK },
    white: { ramp: ['#6E6680', '#A8A0B2', '#D6CED2', '#F2ECE4', '#FFFFFF'], ink: INK, spec: 0.2, hi: '#FFFFFF' },
    red: { ramp: ['#6A1C2A', '#A42C30', '#D0463A', '#EE6448', '#FF8A5E'], ink: INK, spec: 0.2, hi: '#FFD0A0' },
    iron: { ramp: ['#2A2438', '#3E344A', '#564A62', '#726480'], ink: INK, spec: 0.5, hi: '#FFE2B0' },
    mouth: { ramp: ['#1E1024', '#2C1628', '#3C1C30'], ink: INK, noInk: true, shadow: false },
    glass: { ramp: ['#3A1C10', '#6A3418', '#A0581E', '#D88A2E', '#FFC260', '#FFE6A8', '#FFFBEA'], ink: INK, noInk: true, shadow: false },
    win: { ramp: ['#1E1024', '#2C1628'], ink: INK, noInk: true, shadow: false, ao: false }
  };
  M.shell.tex = function (c) {   // pitted, knobbly shell: dark pits, little raised tubercles, a few pale scars
    var t = (fbm(c.x / 22, c.y / 16, 3) - 0.5) * 0.16;
    var bx = Math.floor(c.x / 14), by = Math.floor(c.y / 12); if (hash(bx, by) > 0.7) { var cx2 = (bx + 0.5) * 14, cy2 = (by + 0.5) * 12, d = Math.hypot(c.x - cx2, c.y - cy2); if (d < 4) t += d < 2.2 ? 0.18 : -0.14; }
    
    return t;
  };
  M.tip.tex = function (c) { return (fbm(c.x / 5, c.y / 5, 4) - 0.5) * 0.12; };
  M.rock.tex = function (c) { var k = Math.abs(fbm(c.x / 18, c.y / 14, 31) - 0.5) < 0.02 ? -0.35 : 0; return k + (fbm(c.x / 9, c.y / 7, 32) - 0.5) * 0.12; };
  M.barn.tex = function (c) { return (fbm(c.x / 3, c.y / 3, 51) - 0.5) * 0.3; };
  M.white.tex = function (c) { return (fbm(c.x / 12, c.y / 30, 61) - 0.5) * 0.14 - (Math.abs(((c.y / 14) % 1 + 1) % 1 - 0.5) < 0.04 ? 0.08 : 0); };
  M.glass.emis = function (c) { var d = Math.hypot(c.x - LAMP[0], (c.y - LAMP[1]) * 1.2); return d < 7 ? 6 : d < 12 ? 5 : d < 18 ? 4 : d < 24 ? 3 : 2; };
  var MATS = [M.shell, M.tip, M.barn, M.rock, M.white, M.red, M.iron, M.mouth, M.glass, M.win], SHELL = 0, TIP = 1, BARN = 2, ROCK = 3, WHITE = 4, RED = 5, IRON = 6, MOUTH = 7, GLASS = 8, WIN = 9;
  var LIGHT = { pointLight: [LAMP[0], LAMP[1] + 40, 220, 760], amb: 0.25, wrap: 0.4, shadowLen: 40, dither: 0 };

  /* ---------- the body: legs, carapace, eyes' stalks, mouthparts, barnacles, the rock on its back and the lighthouse */
  function legGeo(s, sd) {
    for (var i = 3; i >= 0; i--) { (function (i) {
      var b = [sd * (150 + i * 20), -96 + i * 16], k = [sd * (262 + i * 22), -214 + i * 34], tp = [sd * (292 + i * 26), 30], z0 = -30 - i * 14, r0 = 20 - i * 1.5;
      s.tube(function (t) { return [lerp(b[0], k[0], t), lerp(b[1], k[1], t) - Math.sin(t * Math.PI) * 8]; }, function (t) { return r0 * lerp(1, 0.85, t); }, { z: z0, m: SHELL });
      s.ell(k[0], k[1], r0 * 0.9, r0 * 0.9, { z: z0 + 2, m: SHELL });
      s.tube(function (t) { return [lerp(k[0], tp[0], t) + sd * Math.sin(t * Math.PI) * 10, lerp(k[1], tp[1], t)]; }, function (t) { return Math.max(2, r0 * 0.85 * (1 - Math.pow(t, 1.5) * 0.8)); }, { z: z0 + 4, m: function (t) { return t > 0.78 ? TIP : SHELL; }, capped: true });
      for (var j = 0; j < 3; j++) { var u = 0.25 + j * 0.25, sx = lerp(b[0], k[0], u), sy = lerp(b[1], k[1], u) - Math.sin(u * Math.PI) * 8 - r0 * 0.8; (function (sx, sy) { s.tube(function (t) { return [sx + sd * t * 6, sy - t * 12]; }, function (t) { return Math.max(0.8, 4 * (1 - t)); }, { z: z0 + 2, m: SHELL, capped: true }); })(sx, sy); }
    })(i); }
  }
  function bodyGeo(s) {
    legGeo(s, -1); legGeo(s, 1);
    // the rock on its back (behind the carapace's top edge) and the lighthouse
    [[0, -292, 132, 48], [-86, -266, 74, 40], [92, -262, 78, 38], [-34, -326, 62, 34], [46, -320, 58, 30], [-128, -238, 50, 30], [130, -236, 48, 28]].forEach(function (q, k) { s.ell(q[0], q[1], q[2], q[3], { z: -54 + (k % 3) * 4, dz: 44, m: ROCK }); });
    s.tube(function (t) { return [0, lerp(-300, -562, t)]; }, function (t) { return lerp(42, 29, t); }, { z: -40, dzk: 0.9, m: function (t) { return (t > 0.2 && t < 0.34) || (t > 0.56 && t < 0.7) ? RED : WHITE; } });
    s.poly([[-11, -300], [11, -300], [11, -332], [0, -340], [-11, -332]], { z: 4, m: WIN });                 // the door
    [[-6, -430, 12, 18], [-5, -505, 10, 14]].forEach(function (q) { s.poly([[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2], q[1] + q[3]], [q[0], q[1] + q[3]]], { z: 2, m: WIN }); });
    s.ell(0, -566, 52, 9, { z: -16, dz: 20, m: IRON });                                                          // the gallery
    for (var x = -46; x <= 46; x += 9) (function (x) { s.tube(function (t) { return [x, lerp(-568, -582, t)]; }, function () { return 1.6; }, { z: -6 + 8 * Math.cos(x / 52 * 1.4), m: IRON, capped: true }); })(x);
    s.tube(function (t) { return [lerp(-50, 50, t), -583 + Math.sin(t * Math.PI) * 2]; }, function () { return 2.2; }, { z: 4, m: IRON });
    s.poly([[-25, -580], [25, -580], [25, -628], [-25, -628]], { z: -10, m: GLASS });                           // the lamp room (glows: baked emissive)
    [-25, -9, 9, 25].forEach(function (x) { s.tube(function (t) { return [x, lerp(-578, -630, t)]; }, function () { return 2; }, { z: 0, m: IRON }); });
    s.ell(0, -630, 34, 24, { z: -10, dz: 22, m: RED, clip: function (x, y, lx, ly) { return ly > 0.05; } });      // the cap
    s.tube(function (t) { return [0, lerp(-650, -676, t)]; }, function (t) { return lerp(3.5, 1.2, t); }, { z: 0, m: IRON, capped: true });
    s.ell(0, -678, 4, 4, { z: 2, m: IRON });
    // the carapace
    s.ell(CAR.x, CAR.y, CAR.rx, CAR.ry, { z: 0, dz: CAR.dz, m: SHELL });
    s.ell(0, -84, 150, 46, { z: 30, dz: 40, m: SHELL });   // the front lip
    for (var k = 0; k < 13; k++) { (function (k) { var a = Math.PI + 0.22 + k * (Math.PI - 0.44) / 12, bx = Math.cos(a) * (CAR.rx - 6), by = CAR.y + Math.sin(a) * (CAR.ry - 6), L = 14 + (k % 2 ? 0 : 10) + (k === 0 || k === 12 ? 10 : 0);
      s.tube(function (t) { return [bx + Math.cos(a) * t * L, by + Math.sin(a) * t * L - t * 4]; }, function (t) { return Math.max(0.8, 7 * (1 - t)); }, { z: 6, m: function (t) { return t > 0.7 ? TIP : SHELL; }, capped: true }); })(k); }   // the brow spikes along the top rim
    // barnacles (cream) crusted on the shell
    for (var b = 0; b < 46; b++) { var u = hash(b, 21) * 2 - 1, v = hash(b, 22) * 1.6 - 1, bx2 = u * CAR.rx * 0.88, by2 = CAR.y + v * CAR.ry * 0.7; var d2 = Math.pow(bx2 / CAR.rx, 2) + Math.pow((by2 - CAR.y) / CAR.ry, 2); if (d2 > 0.8 || (Math.abs(bx2) < 80 && by2 > -150)) continue;
      var z = CAR.dz * Math.sqrt(1 - d2), r = 3 + hash(b, 23) * 5; s.ell(bx2, by2, r, r * 0.85, { z: z - r * 0.4, dz: r, m: BARN }); }
    // the mouth and its mouthparts (hanging, like a curtain of fingers)
    s.ell(0, -64, 74, 30, { z: 52, dz: 14, m: MOUTH });
    for (var m = 0; m < 8; m++) { (function (m) { var x0 = -56 + m * 16, L = 40 + (m === 3 || m === 4 ? 14 : m % 2 ? 0 : 8); s.tube(function (t) { return [x0 + Math.sin(t * 3 + m) * 3, -84 + t * L]; }, function (t) { return Math.max(1.4, 7 * (1 - t * 0.7)); }, { z: 70, m: function (t) { return t > 0.82 ? TIP : SHELL; }, capped: true }); })(m); }
    // the eye stalks (the eyes themselves are drawn per frame)
    [-1, 1].forEach(function (sd) { s.tube(function (t) { return [sd * lerp(34, 50, t), lerp(-176, -278, t) + Math.sin(t * Math.PI) * 4]; }, function (t) { return lerp(12, 9, t); }, { z: 84, m: SHELL }); s.ell(sd * 50, -282, 15, 10, { z: 90, dz: 10, m: SHELL }); });
  }
  /* ---------- a claw (the left one), in one pose: shoulder -> elbow -> wrist, the swollen chela, the fixed finger and the hinged finger, cream teeth */
  function clawGeo(s, P) {
    var z0 = 70;
    s.tube(function (t) { return [lerp(P.sh[0], P.el[0], t), lerp(P.sh[1], P.el[1], t)]; }, function (t) { return lerp(26, 22, t); }, { z: z0 - 20, m: SHELL });
    s.ell(P.el[0], P.el[1], 24, 24, { z: z0 - 16, m: SHELL });
    s.tube(function (t) { return [lerp(P.el[0], P.wr[0], t), lerp(P.el[1], P.wr[1], t)]; }, function (t) { return lerp(22, 24, t); }, { z: z0 - 10, m: SHELL });
    for (var j = 0; j < 4; j++) { var u = 0.2 + j * 0.2, sx = lerp(P.el[0], P.wr[0], u), sy = lerp(P.el[1], P.wr[1], u); (function (sx, sy) { s.tube(function (t) { return [sx - t * 12, sy - t * 4]; }, function (t) { return Math.max(0.8, 5 * (1 - t)); }, { z: z0 + 4, m: SHELL, capped: true }); })(sx, sy); }
    var a = P.a, d = [Math.cos(a), Math.sin(a)], n = [-Math.sin(a), Math.cos(a)], K = P.s || 1;
    function at(al, ac) { return [P.wr[0] + (d[0] * al + n[0] * ac) * K, P.wr[1] + (d[1] * al + n[1] * ac) * K]; }
    var pc = at(52, 0);
    s.ell(pc[0], pc[1], 70 * K, 52 * K, { z: z0, dz: 52 * K, rot: a, m: SHELL });                     // the swollen palm
    // knobs on the palm
    for (var k = 0; k < 9; k++) { var q = at(18 + hash(k, 3) * 64, (hash(k, 4) - 0.5) * 70); s.ell(q[0], q[1], (5 + hash(k, 5) * 4) * K, (4 + hash(k, 5) * 3) * K, { z: z0 + 30 * K, dz: 8, m: k % 3 ? SHELL : BARN }); }
    // the fixed finger: from the palm's far end on the -n side, curving to the +n side at the tip
    var fx = function (t) { var al = lerp(100, 210, t), ac = lerp(-24, 6, t) - Math.sin(t * Math.PI) * 10; return at(al, ac); };
    s.tube(fx, function (t) { return Math.max(2, lerp(26, 3, Math.pow(t, 0.8)) * K); }, { z: z0 + 8, m: function (t) { return t > 0.66 ? TIP : SHELL; }, capped: true });
    // the hinged finger: pivots on the +n side, opened by P.op
    var hp = at(96, 28), ca = Math.cos(-P.op), sa = Math.sin(-P.op);
    var dx = function (t) { var al = lerp(0, 118, t), ac = lerp(0, -20, t) + Math.sin(t * Math.PI) * 12, lx = (al * d[0] + ac * n[0]) * K, ly = (al * d[1] + ac * n[1]) * K; return [hp[0] + lx * ca - ly * sa, hp[1] + lx * sa + ly * ca]; };
    s.ell(hp[0], hp[1], 20 * K, 20 * K, { z: z0 + 12, m: SHELL });
    s.tube(dx, function (t) { return Math.max(2, lerp(22, 3, Math.pow(t, 0.8)) * K); }, { z: z0 + 14, m: function (t) { return t > 0.62 ? TIP : SHELL; }, capped: true });
    // teeth on the inner edges
    for (var i = 0; i < 6; i++) { (function (i) { var t = 0.14 + i * 0.09, p = fx(t), p2 = fx(t + 0.01), tx = p2[0] - p[0], ty = p2[1] - p[1], L = Math.hypot(tx, ty) || 1, nn = [-ty / L, tx / L]; var r0 = lerp(26, 3, Math.pow(t, 0.8)) * K; s.tube(function (u) { return [p[0] - nn[0] * (r0 - 3 + u * 9 * K), p[1] - nn[1] * (r0 - 3 + u * 9 * K)]; }, function (u) { return Math.max(0.8, 3.6 * K * (1 - u)); }, { z: z0 + 12, m: BARN, capped: true }); })(i); }
    for (i = 0; i < 5; i++) { (function (i) { var t = 0.16 + i * 0.1, p = dx(t), p2 = dx(t + 0.01), tx = p2[0] - p[0], ty = p2[1] - p[1], L = Math.hypot(tx, ty) || 1, nn = [-ty / L, tx / L]; var r0 = lerp(22, 3, Math.pow(t, 0.8)) * K; s.tube(function (u) { return [p[0] + nn[0] * (r0 - 3 + u * 8 * K), p[1] + nn[1] * (r0 - 3 + u * 8 * K)]; }, function (u) { return Math.max(0.8, 3.2 * K * (1 - u)); }, { z: z0 + 16, m: BARN, capped: true }); })(i); }
  }

  /* ============================================================ BAKE */
  var G = null;
  function bake(bx, build) { var s = SC.make(bx[2] - bx[0], bx[3] - bx[1], -bx[0], -bx[1]); build(s); var o = s.bake(MATS, LIGHT); return { cv: o.cv, x0: bx[0], y0: bx[1], w: o.w, h: o.h }; }
  function flip(p) { var o = mk(p.w, p.h), g = o.getContext('2d'); g.translate(p.w, 0); g.scale(-1, 1); g.drawImage(p.cv, 0, 0); return { cv: o, x0: -(p.x0 + p.w), y0: p.y0, w: p.w, h: p.h }; }
  function build() {
    var t0 = performance.now(); G = {};
    G.body = bake([-372, -690, 372, 44], bodyGeo);
    G.L = {}; G.R = {};
    Object.keys(POSE).forEach(function (k) { G.L[k] = bake([-410, -660, 60, 200], function (s) { clawGeo(s, POSE[k]); }); G.R[k] = flip(G.L[k]); });
    var wcv = SC.white(G.L.slam.cv, 3, '#FFE2B0'); G.Lw = { cv: wcv, x0: G.L.slam.x0 - 3, y0: G.L.slam.y0 - 3 };
    G.ms = R(performance.now() - t0);
    // water pours off these crab-local points while it rises
    G.streams = [];
    for (var x = -210; x <= 210; x += 26) { var yy = CAR.y + CAR.ry * Math.sqrt(Math.max(0, 1 - Math.pow(x / CAR.rx, 2))) * 0.9; G.streams.push([x + R(hash(x, 4) * 6), R(yy), hash(x, 1)]); }
    for (x = -120; x <= 120; x += 30) G.streams.push([x, -250 - R(hash(x, 7) * 30), hash(x, 9)]);
    for (x = -60; x <= 60; x += 20) G.streams.push([x, -40, hash(x, 11)]);
  }

  /* ============================================================ TEXT (Jersey 25 at art resolution, thresholded: pixel-crisp) */
  function textImg(str, size, fill, ink, ow, shade) {
    var g0 = mk(4, 4).getContext('2d'); g0.font = size + "px 'Jersey 25'"; var w = Math.ceil(g0.measureText(str).width) + ow * 2 + 6, h = Math.ceil(size * 1.1) + ow * 2 + 4;
    var a = mk(w, h), g = a.getContext('2d'); g.font = size + "px 'Jersey 25'"; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(str, ow + 3, ow + 2);
    var src = g.getImageData(0, 0, w, h).data, o = mk(w, h), og = o.getContext('2d'), im = og.createImageData(w, h), d = im.data, F = SC.hex(fill), K = SC.hex(ink), S2 = shade ? SC.hex(shade) : F;
    function A(x, y) { return x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 110; }
    var top = h, bot = 0; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (A(x, y)) { top = Math.min(top, y); bot = Math.max(bot, y); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var q = (y * w + x) * 4;
      if (A(x, y)) { var c = (y - top) / Math.max(1, bot - top) > 0.62 ? S2 : F; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; continue; }
      var near = false; for (var dy = -ow; dy <= ow && !near; dy++) for (var dx = -ow; dx <= ow; dx++) if (Math.abs(dx) + Math.abs(dy) <= ow + 1 && A(x + dx, y + dy)) { near = true; break; }
      if (near) { d[q] = K[0]; d[q + 1] = K[1]; d[q + 2] = K[2]; d[q + 3] = 255; } }
    og.putImageData(im, 0, 0); return o;
  }

  /* ============================================================ DRAW HELPERS (art px) */
  var C, A, W, H, V, OUT, OG;
  function disc(c, x, y, r) { x = R(x); y = R(y); r = Math.max(0, R(r)); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function ell(c, x, y, rx, ry) { x = R(x); y = R(y); ry = Math.max(1, R(ry)); for (var dy = -ry; dy <= ry; dy++) { var w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry)))); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function ringD(c, x, y, r, th) { x = R(x); y = R(y); for (var dy = -R(r + th); dy <= R(r + th); dy++) { var ro = Math.sqrt(Math.max(0, (r + th) * (r + th) - dy * dy)), ri = Math.sqrt(Math.max(0, r * r - dy * dy)); var a = Math.floor(ro), b = Math.floor(ri); if (Math.abs(dy) >= r) { c.fillRect(x - a, y + dy, 2 * a + 1, 1); } else { c.fillRect(x - a, y + dy, a - b, 1); c.fillRect(x + b + 1, y + dy, a - b, 1); } } }
  function halo(c, x, y, r, col, steps, al) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; for (var i = 0; i < steps; i++) { c.globalAlpha = al; disc(c, x, y, r * (1 - i / steps)); } c.restore(); }
  function hexA(hx, a) { var v = SC.hex(hx); return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')'; }
  function keyAt(keys, t) { for (var i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], eio((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; }

  /* ============================================================ CAMERA (top edge of the view in world y; x centred) and SHAKE */
  var CLACKS0 = [T.roar + 460, T.roar + 720];
  var CAMV = [[0, -548], [T.burst, -556], [1900, -736], [2400, -732], [3000, -700], [3500, -694], [4300, -700], [4800, -724], [8000, -732]];
  var CAMH = [[0, -300], [T.burst, -310], [1900, -560], [2400, -560], [3000, -380], [3700, -370], [4300, -420], [4800, -560], [5600, -520], [8000, -560]];
  var SHAKES = [[T.eyes, 2, 250], [T.burst, 10, 800], [T.claws + 300, 6, 400], [T.slam, 14, 700], [T.lift, 4, 300], [T.roar, 9, 700], [T.card + 90, 8, 450], [T.stare, 6, 450], [CLACKS0[0], 4, 200], [CLACKS0[1], 4, 200]];
  function shake(t) { var x = 0, y = 0, f = Math.floor(t / 33.34); SHAKES.forEach(function (s, k) { var a = t - s[0]; if (a < 0 || a > s[2]) return; var m = s[1] * Math.pow(1 - a / s[2], 2); x += (hash(f, k * 3 + 1) - 0.5) * 2 * m; y += (hash(f, k * 3 + 2) - 0.5) * 2 * m; }); if (t > T.quake && t < T.burst + 100) { var q = clamp((t - T.quake) / 300, 0, 1) * 2.5; x += (hash(f, 91) - 0.5) * 2 * q; y += (hash(f, 92) - 0.5) * q; } return [R(x), R(y)]; }

  /* how far the crab is still under water (crab-local y offset; 0 = standing) */
  function rise(t) {
    var r = t < T.burst ? lerp(250, 232, eio(t / T.burst)) : lerp(232, 0, back((t - T.burst) / (T.riseEnd - T.burst), 0.6));
    r += Math.sin(t / 650) * 2.5 * clamp((t - T.riseEnd) / 500, 0, 1);
    if (t > T.roar - 250) r -= 16 * (t < T.roar ? eo((t - T.roar + 250) / 250) : Math.exp(-(t - T.roar) / 900));   // the rear-up
    return r;
  }
  function clawRise(t, sd) { var t0 = T.claws + (sd > 0 ? 90 : 0); return t < t0 ? 520 : lerp(520, 0, back((t - t0) / 650, 1.2)); }
  /* the left claw's pose over time: [poseA, poseB, u] */
  function leftPose(t) {
    if (t < T.raise) return ['rest', 'rest', 0];
    if (t < T.slam - 80) return ['rest', 'up', eio((t - T.raise) / (T.slam - 80 - T.raise - 150))];
    if (t < T.slam) return ['up', 'slam', ei((t - (T.slam - 80)) / 80)];
    if (t < T.lift) return ['slam', 'slam', 0];
    if (clack(t)) return ['upc', 'upc', 0];
    return ['slam', 'up', eo((t - T.lift) / 450)];
  }
  var CLACKS = [T.roar + 460, T.roar + 720, T.stare + 40];
  function clack(t) { return CLACKS.some(function (c0) { return t > c0 && t < c0 + 110; }); }
  function rightPose(t) { if (t < T.roar - 420) return ['rest', 'rest', 0]; if (clack(t)) return ['upc', 'upc', 0]; return ['rest', 'up', eo((t - (T.roar - 420)) / 380)]; }
  function drawClaw(c, cam, side, pz, ry, dyRise) {
    var A2 = pz[0], B2 = pz[1], u = pz[2], set = side < 0 ? G.L : G.R, pa = palmOf(POSE[A2]), pb = palmOf(POSE[B2]);
    if (side > 0) { pa = [-pa[0], pa[1]]; pb = [-pb[0], pb[1]]; }
    var img, ox, oy; if (u < 0.5 || A2 === B2) { img = set[A2]; ox = (pb[0] - pa[0]) * u; oy = (pb[1] - pa[1]) * u; } else { img = set[B2]; ox = (pa[0] - pb[0]) * (1 - u); oy = (pa[1] - pb[1]) * (1 - u); }
    c.drawImage(img.cv, R(img.x0 + ox - cam.l), R(img.y0 + oy + ry + dyRise - cam.t));
    return [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u) + ry + dyRise];
  }

  /* ============================================================ THE BEAM: azimuth phi (0 = at the camera), tilt psi (down) */
  var PHI = [[0, -0.75], [2250, 2 * Math.PI - 0.95], [2750, 2 * Math.PI - 0.42], [3600, 2 * Math.PI - 0.4], [4300, 2 * Math.PI + 0.7], [5700, 2 * Math.PI + 2.7], [6900, 4 * Math.PI - 0.55], [7350, 4 * Math.PI], [8000, 4 * Math.PI + 0.02]];
  var PSI = [[0, 0.12], [2250, 0.1], [2750, 1.0], [3600, 1.0], [3950, 0.25], [4300, 0.2], [6900, 0.05], [7350, 0.0], [8000, 0.0]];
  function beam(t) { var ph = keyAt(PHI, t), ps = keyAt(PSI, t); return { x: Math.sin(ph) * Math.cos(ps), y: Math.sin(ps), z: Math.cos(ph) * Math.cos(ps) }; }
  function wedge(c, L, u, len, w0, w1, col, al) { var n = [-u[1], u[0]], E = [L[0] + u[0] * len, L[1] + u[1] * len]; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(L[0] + n[0] * w0, L[1] + n[1] * w0); c.lineTo(E[0] + n[0] * w1, E[1] + n[1] * w1); c.lineTo(E[0] - n[0] * w1, E[1] - n[1] * w1); c.lineTo(L[0] - n[0] * w0, L[1] - n[1] * w0); c.closePath(); c.fill(); }
  var SHIPW = [-168, 124];   // our ship (world)
  function beamGeom(cam, t, ry) {
    var d = beam(t), L = [LAMP[0] - cam.l, LAMP[1] + ry - cam.t], mag = Math.hypot(d.x, d.y);
    if (mag < 0.04) return { d: d, L: L, mag: mag };
    var u = [d.x / mag, d.y / mag], len = Math.min(1300, 200 + 1100 * mag), sy = H - DECKH + 96;
    if (d.y > 0.45) len = Math.min(len, (sy - L[1]) / u[1]);
    var w1 = (26 + len * 0.13) * (1 + 1.4 * Math.max(0, d.z));
    return { d: d, L: L, mag: mag, u: u, len: len, w1: w1, E: [L[0] + u[0] * len, L[1] + u[1] * len] };
  }
  function drawBeam(c, cam, t, ry, behind) {
    var b = beamGeom(cam, t, ry); if (!b.u) return; if ((b.d.z < -0.05) !== behind) return;
    var k = behind ? 0.55 : 1;
    c.save(); c.globalCompositeOperation = 'lighter';
    wedge(c, b.L, b.u, b.len, 9, b.w1, '#FF9A52', 0.1 * k);
    wedge(c, b.L, b.u, b.len, 7, b.w1 * 0.62, '#FFC27A', 0.12 * k);
    wedge(c, b.L, b.u, b.len * 0.96, 4, b.w1 * 0.28, '#FFF0D0', 0.16 * k);
    if (b.d.y > 0.45 && !behind) { c.globalAlpha = 0.12; c.fillStyle = '#FFD9A0'; ell(c, b.E[0], b.E[1] + 4, b.w1 * 1.0, b.w1 * 0.24); }
    c.restore(); c.globalAlpha = 1;
  }
  function shipLit(cam, t, ry) { var b = beamGeom(cam, t, ry); if (!b.u || b.d.y < 0.45) return 0; var sx = 84, dx = Math.abs(b.E[0] - sx); return clamp(1.3 - dx / Math.max(30, b.w1), 0, 1); }
  function drawLamp(c, cam, t, ry) {
    var b = beamGeom(cam, t, ry), L = b.L, F = Math.pow(Math.max(0, b.d.z), 5) * (1 - 0.6 * Math.abs(b.d.y)), pulse = t > T.roar ? Math.exp(-(t - T.roar) / 500) : 0;
    if (t > T.stare) F = Math.max(F, 0.9 + 0.1 * Math.sin((t - T.stare) / 120));
    halo(c, L[0], L[1], 46 + 30 * pulse, '#FF9A52', 4, 0.05);
    halo(c, L[0], L[1], 22 + 210 * F + 60 * pulse, '#FFC27A', 6, 0.035 + 0.06 * F + 0.05 * pulse);
    halo(c, L[0], L[1], 10 + 40 * F, '#FFF4DC', 3, 0.12 + 0.2 * F);
    c.fillStyle = '#FFFBEA'; disc(c, L[0], L[1], 4 + R(14 * F));
    if (F > 0.45) {   // the star: filled rays (>= 3 art px wide), horizontal streak
      var k = (F - 0.45) / 0.55; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA('#FFE2B0', 0.55 * k); c.fillRect(0, R(L[1]) - 1, W, 3); c.fillStyle = hexA('#FFFFFF', 0.6 * k); c.fillRect(R(L[0] - 160 * k), R(L[1]), R(320 * k), 1);
      c.fillStyle = hexA('#FFD9A0', 0.35 * k); c.fillRect(R(L[0]) - 1, R(L[1] - 90 * k), 3, R(180 * k)); c.restore();
    }
    if (t > T.roar && t < T.roar + 800) { var a = (t - T.roar) / 800; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA('#FFC27A', 0.7 * (1 - a)); ringD(c, L[0], L[1], 14 + eo(a) * 420, 3 + R((1 - a) * 4)); c.restore(); }
    if (t > T.stare && t < T.stare + 800) { var a2 = (t - T.stare) / 800; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA('#FFE2B0', 0.75 * (1 - a2)); ringD(c, L[0], L[1], 20 + eo(a2) * 480, 3 + R((1 - a2) * 5)); c.restore(); }
  }

  /* ============================================================ SKY, SEA */
  var HZ = -46;   // the horizon (world y)
  var SKY = [[0, '#F2A878'], [5, '#E0946E'], [14, '#C87A6A'], [40, '#B0606C'], [90, '#8A4468'], [170, '#5E3062'], [300, '#3E2652'], [470, '#2A1E44'], [900, '#2A1E44']];   // the fight page's sky bands
  var CLOUDS = null, CLX0 = -440, CLY0 = -980;
  function buildClouds() {
    var w = 880, h = 760, cv = mk(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    var cols = [[70, 40, 92], [86, 50, 104], [176, 96, 108], [224, 148, 120]];
    for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) { var wy = y + CLY0, band = Math.exp(-Math.pow((wy + 560) / 260, 2)) * 0.85 + 0.2;
      var n = fbm(x / 150, y / 40, 90) * 0.75 + fbm(x / 44, y / 16, 91) * 0.25, v = n * band; if (v < 0.36) continue;
      var below = fbm(x / 150, (y + 8) / 40, 90) * 0.75 + fbm(x / 44, (y + 8) / 16, 91) * 0.25, edge = below * band < 0.36;
      var ci = edge ? (v > 0.42 ? 3 : 2) : v > 0.5 ? 1 : 0; if (!edge && v < 0.4 && ((x + y) & 2)) continue; var col = cols[ci];
      for (var q = 0; q < 4; q++) { var i = ((y + (q >> 1)) * w + x + (q & 1)) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; } }
    g.putImageData(im, 0, 0); CLOUDS = cv;
  }
  function drawSky(c, cam, t) {
    var hz = HZ - cam.t; c.fillStyle = SKY[SKY.length - 1][1]; c.fillRect(0, 0, W, H);
    for (var i = SKY.length - 1; i >= 0; i--) { c.fillStyle = SKY[i][1]; var y0 = R(hz - (i < SKY.length - 1 ? SKY[i + 1][0] : 2000)); c.fillRect(0, y0, W, R(hz) - y0 + 1); }
    c.drawImage(CLOUDS, R(CLX0 - cam.l - t * 0.006), R(CLY0 - cam.t));
    // the low sun, half sunk, behind the crab (pale peach, kept well away from the LEGENDARY gold)
    var sx = 46 - cam.l, sy = R(hz + 8); c.save(); c.beginPath(); c.rect(0, 0, W, R(hz) + 1); c.clip();
    c.fillStyle = '#FFB27A'; disc(c, sx, sy, 72); c.fillStyle = '#FFD2A6'; disc(c, sx, sy, 58); c.fillStyle = '#FFEBD2'; disc(c, sx, sy, 44); c.restore();
    halo(c, sx, sy, 190, '#FF8A4A', 4, 0.05);
  }
  function drawSea(c, cam, t) {
    var hz = R(HZ - cam.t), cols = ['#E0946E', '#7A4466', '#5A3A66', '#4A3058', '#442C54', '#3E2850'], ys = [0, 2, 6, 20, 120, 260];
    for (var i = 0; i < cols.length; i++) { c.fillStyle = cols[i]; c.fillRect(0, hz + ys[i], W, H); }
    // the sun's road: warm dashes in a column under the sun, widening toward us
    var sx = 46 - cam.l;
    for (var k = 0; k < 70; k++) { var gy = hz + 2 + R(Math.pow(k / 70, 1.5) * (H - hz)), wd = R(8 + (gy - hz) * 0.32 * (0.4 + 0.6 * hash(k, Math.floor(t / 160)))); if (hash(k, Math.floor(t / 200) + 3) < 0.3) continue; c.fillStyle = gy - hz < 60 ? '#FFC090' : gy - hz < 200 ? '#E0946E' : '#B0606C'; c.fillRect(R(sx - wd / 2 + Math.sin(t / 300 + k) * 6), gy, wd, 1); }
    for (k = 0; k < 170; k++) { var gy2 = hz + 2 + R(Math.pow(hash(k, 31), 1.5) * (H - hz)), sp = 0.5 + (gy2 - hz) / 90, gx = ((hash(k, 32) * (W + 200) - t * 0.012 * sp) % (W + 200) + (W + 200)) % (W + 200) - 100; c.fillStyle = (gy2 - hz) < 50 ? '#8A5478' : '#5E406E'; c.fillRect(R(gx), gy2, 3 + R(hash(k, 33) * 8 + (gy2 - hz) / 25), 1); }
  }
  function toView(cam, x, y) { return [R(x - cam.l), R(y - cam.t)]; }

  /* ============================================================ OUR SHIP (small, side-on, in front; dark against the sunset, warm when the beam finds it) */
  var DECK = null, DECKH = 140;   // deck.png: the real fight page's rail, deck, captain, WREN and SORREL (art px), captured once from slice2 (see NOTE.md)
  function drawDeck(c, t, lit) {
    var hit = t > T.slam ? Math.exp(-(t - T.slam) / 600) : 0, rock = t > T.burst ? Math.exp(-(t - T.burst) / 1000) : 0;
    var bob = R(Math.sin(t / 700) * 1.5 + Math.sin((t - T.slam) / 90) * 6 * hit + Math.sin(t / 160) * 3 * rock), y = H - DECKH + bob;
    c.drawImage(DECK, 0, y);
    if (lit > 0.05) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.12 * lit; c.fillStyle = '#FFD9A0'; ell(c, 84, y + 96, 110, 22); c.restore(); c.globalAlpha = 1; }
    c.fillStyle = '#0A1226'; c.fillRect(0, y + DECKH, W, 4);
  }
  var OURS = null;
  function buildOurs() {
    OURS = { ox: 62, oy: 92 };
    OURS.cv = [0, 1].map(function (lit) {
      var w = 140, h = 120, c = mk(w, h), g = c.getContext('2d'), ox = OURS.ox, oy = OURS.oy;
      function F(col, x, y, a, b) { g.fillStyle = col; g.fillRect(R(x + ox), R(y + oy), a, b); }
      var INK = '#0C0610', B = lit ? '#5A3020' : '#1C0E18', B2 = lit ? '#7A4428' : '#2A1420', RIM = lit ? '#FFE2B0' : '#FF9A52', SL = lit ? '#E8D2AE' : '#2E1C26', SL2 = lit ? '#FFF2D8' : '#3C2430', SLD = lit ? '#B89A78' : '#24141E', STR = lit ? '#FFD27A' : '#6A4418';
      function gun(x) { return x < -40 ? -14 : x > 40 ? -5 - (x - 40) * 0.55 : -5; }
      function kl(x) { return 13 - Math.max(0, Math.abs(x - 2) - 36) * 0.6; }
      for (var x = -52; x <= 56; x++) { var t0 = gun(x), b0 = kl(x); if (b0 <= t0) continue; F(INK, x, t0 - 1, 1, R(b0 - t0) + 2); F(B, x, t0, 1, R(b0 - t0)); F(B2, x, t0, 1, 2); F(STR, x, t0 + 5, 1, 1); F(RIM, x, t0 - 1, 1, 1); }
      for (x = -34; x < 36; x += 10) F(INK, x, 0, 3, 2);
      F(INK, -53, -24, 14, 11); F(B, -52, -23, 12, 9); F(RIM, -52, -24, 12, 1); F('#FFB03C', -49, -20, 3, 3); F('#FFB03C', -44, -20, 3, 3);
      [[-20, -72, 17], [10, -82, 19], [34, -56, 12]].forEach(function (m) {
        F(INK, m[0] - 1, m[1], 3, -m[1]); F(lit ? '#6A4428' : '#2A1820', m[0], m[1], 1, -m[1]);
        [[0.16, 0.44], [0.5, 0.8]].forEach(function (f, j) { var y0 = R(m[1] - m[1] * f[0]), y1 = R(m[1] - m[1] * f[1]), hl = R(m[2] * (1 - j * 0.12));
          for (var y = y0; y < y1; y++) { var bulge = R(Math.sin((y - y0) / (y1 - y0) * Math.PI) * 3), x0 = m[0] - hl + (j ? 0 : 2), x1 = m[0] + hl + bulge - (j ? 0 : 2);
            F(INK, x0 - 1, y, x1 - x0 + 2, 1); F(y - y0 < 2 ? SL2 : SL, x0, y, x1 - x0, 1); F(SLD, x0, y, 2, 1); F(RIM, x1 - 1, y, 1, 1); }
          F(INK, m[0] - hl - 2, y0 - 2, hl * 2 + 6, 3); F(RIM, m[0] - hl - 1, y0 - 2, hl * 2 + 4, 1); });
        F(INK, m[0] - 3, m[1] + 3, 7, 3); });
      F(INK, 11, -92, 1, 10); F('#C8343A', 12, -92, 7, 4); F(INK, 12, -88, 7, 1);   // a little red pennant
      return c;
    });
    OURS.w = 140; OURS.h = 120; OURS.lamp = [-46, -18];
  }
  function drawOurs(c, cam, t, lit) {
    var hit = t > T.slam ? Math.exp(-(t - T.slam) / 700) : 0, rock = t > T.burst ? Math.exp(-(t - T.burst) / 1200) : 0;
    var ang = Math.sin(t / 520) * 0.035 + Math.sin(t / 110) * 0.07 * hit + Math.sin(t / 180) * 0.04 * rock;
    var bob = R(Math.sin(t / 600) * 2 + Math.sin((t - T.slam) / 120) * 7 * hit + Math.sin(t / 200) * 3 * rock), push = R(-14 * (t > T.slam ? eo((t - T.slam) / 500) : 0));
    var p = toView(cam, SHIPW[0] + push, SHIPW[1] + bob), lvl = lit > 0.75 ? 1 : lit > 0.25 ? 0.5 : 0;
    for (var x = 0; x < OURS.w; x++) { var dy = R((x - OURS.ox) * Math.tan(ang)), src = OURS.cv[lvl >= 1 ? 1 : 0]; if (lvl === 0.5 && (x & 1)) src = OURS.cv[1]; c.drawImage(src, x, 0, 1, OURS.h, p[0] - OURS.ox + x, p[1] - OURS.oy + dy, 1, OURS.h); }
    halo(c, p[0] + OURS.lamp[0], p[1] + OURS.lamp[1], 14, '#FFB03C', 3, 0.06);
    c.fillStyle = lit > 0.5 ? '#C87A4A' : '#3A1C24'; for (var k = 0; k < 5; k++) { if ((Math.floor(t / 140) + k) % 3 === 0) continue; c.fillRect(p[0] - 30 + k * 14 + R(Math.sin(t / 200 + k) * 3), p[1] + 16 + (k % 2) * 3, 8 - k, 1); }
    return p;
  }

  /* ============================================================ WATER: the swell, streams, foam, spray, the slam splash */
  function drawSwell(c, cam, t) {   // before the crab stands: the sea bulges and boils round the islet
    if (t > T.burst + 400) return; var u = t < T.burst ? 1 : 1 - (t - T.burst) / 400, g = clamp((t - T.quake + 200) / (T.burst - T.quake + 200), 0, 1), hgt = (8 + 46 * g * g) * u * u, wdt = 280, f = Math.floor(t / 66);
    for (var x = -wdt; x <= wdt; x++) { var a = x / wdt, hh = hgt * Math.pow(Math.max(0, 1 - a * a), 0.9) * (1 + 0.08 * Math.sin(x * 0.09 + t / 150)); if (hh < 1) continue; var p = toView(cam, x, 0), top = R(p[1] - hh);
      c.fillStyle = '#3A1A36'; c.fillRect(p[0], top, 1, R(hh) + 1); c.fillStyle = '#6A2C42'; c.fillRect(p[0], top, 1, R(hh * 0.25)); c.fillStyle = '#E8A27A'; c.fillRect(p[0], top, 1, 1);
      if (hash(x, f) > 0.55) { c.fillStyle = hash(x, f + 1) > 0.5 ? '#FFF1DC' : '#E8A27A'; c.fillRect(p[0], top - R(hash(x, f + 2) * 4), 1, 1); } }
  }
  var WC = ['#FFF1DC', '#F2C4A0', '#B4707A', '#6A3650'];
  function drawStreams(c, cam, t, ry, f) {
    if (f <= 0) return; var wl = R(0 - cam.t);
    G.streams.forEach(function (s, i) {
      if (hash(i, 77) > f * 1.15) return; var p = toView(cam, s[0], s[1] + ry); if (p[1] >= wl) return;
      var L = R((30 + hash(i, 78) * 140) * (0.4 + 0.6 * f)), wdt = s[2] > 0.6 ? 2 : 1, ph = s[2] * 40, end = Math.min(wl, p[1] + L);
      for (var y = p[1]; y < end; y++) { var d = (y - p[1]) / L, q = ((y - t * 0.45 - ph) % 13 + 13) % 13; if (q > 10 - d * 6) continue; c.fillStyle = WC[d < 0.08 ? 0 : d < 0.4 ? 1 : d < 0.75 ? 2 : 3]; c.fillRect(p[0] + R(Math.sin(y * 0.13 + i) * 0.7), y, wdt, 1); }
    });
  }
  function drawFoam(c, cam, t) {
    var f = Math.floor(t / 66), churn = t < T.burst ? 0.4 : clamp(1.4 - (t - T.burst) / 3000, 0.4, 1.4), W0 = 340;
    for (var i = 0; i < 260 * churn; i++) { var x = (hash(i, f) - 0.5) * 2 * W0, y = -R(hash(i, f + 1) * 7 * churn) + R(hash(i, f + 3) * 4), p = toView(cam, x, y); c.fillStyle = hash(i, f + 2) > 0.6 ? '#FFF1DC' : hash(i, f + 2) > 0.3 ? '#F2C4A0' : '#8A4A5A'; c.fillRect(p[0], p[1], hash(i, 5) > 0.7 ? 3 : 2, 1); }
  }
  var SPRAY = []; (function () { for (var i = 0; i < 320; i++) SPRAY.push({ x: (hash(i, 11) - 0.5) * 2 * (i < 220 ? 260 : 340), vx: (hash(i, 12) - 0.5) * 0.3, vy: 0.3 + hash(i, 13) * 0.6, t0: (i < 220 ? T.burst - 40 : T.claws) + hash(i, 14) * 700, s: hash(i, 15) < 0.3 ? 2 : 1 }); })();
  function drawSpray(c, cam, t) { SPRAY.forEach(function (s) { var a = t - s.t0; if (a < 0 || a > 1700) return; var y = -(s.vy * a - 0.0009 * a * a / 2), x = s.x + s.vx * a; if (y > 4) return; var p = toView(cam, x, y); c.fillStyle = a < 300 ? '#FFF1DC' : a < 800 ? '#F2C4A0' : '#8A4A5A'; c.fillRect(p[0], p[1], s.s, s.s); }); }
  // the slam: a crown of water around the claw, a tall column, a ring running out over the sea, drops raining on our ship
  var BLOBS = []; (function () { for (var i = 0; i < 170; i++) { var big = hash(i, 45) < 0.3; BLOBS.push({ a: -Math.PI / 2 + (hash(i, 41) - 0.5) * (big ? 2.0 : 2.6), v: big ? 0.7 + hash(i, 42) * 0.6 : 0.4 + Math.pow(hash(i, 42), 0.7) * 1.0, r: big ? 6 + hash(i, 43) * 6 : 2 + hash(i, 43) * 3, d: hash(i, 44) * 60 }); } })();
  function drawSlam(c, cam, t, px) {   // the slam: a ring running out over the sea, a foam mound, and a burst of solid water blobs (pixel discs with a dark rim and a light cap)
    var a = t - T.slam; if (a < 0 || a > 1700) return; var X = px - cam.l, Y = R(56 - cam.t);
    var ru = a / 1200; if (ru < 1) { c.fillStyle = hexA('#FFF1DC', 0.9 * (1 - ru)); var rr = 30 + eo(ru) * 320; for (var x = -rr; x <= rr; x += 2) { var yy = R(Math.sqrt(Math.max(0, 1 - x * x / (rr * rr))) * rr * 0.14); if (hash(R(x), Math.floor(a / 66)) > 0.25) { c.fillRect(R(X + x), Y + yy, 2, 1); c.fillRect(R(X + x), Y - yy, 2, 1); } } }
    // THE COLUMN: one solid sheet of water, ragged edges, lit on the left, a blobby crown; it shoots up, hangs, then falls back
    var h = a < 200 ? eo(a / 200) * 150 : a < 480 ? 150 + (a - 200) * 0.03 : Math.max(0, 158 - ei((a - 480) / 520) * 158), f = Math.floor(a / 66);
    if (h > 4) { for (var yq = 0; yq < h; yq++) { var u = yq / h, wd = (170 - 20 * u - 120 * Math.pow(Math.max(0, u - 0.5) * 2, 2)) * (1 + Math.min(a, 480) / 1200) * (0.85 + 0.3 * fbm(yq / 14, f * 0.3, 71)), cx = X + Math.sin(u * 4 + a / 200) * 5 * u, x0 = R(cx - wd / 2), x1 = R(cx + wd / 2);
        if (hash(yq, f) < 0.04 * (1 - u)) continue;
        c.fillStyle = '#5A2A44'; c.fillRect(x0 - 1, Y - yq, x1 - x0 + 2, 1);
        c.fillStyle = u > 0.6 ? '#FFF1DC' : u > 0.25 ? '#F2C4A0' : '#C48A84'; c.fillRect(x0, Y - yq, x1 - x0, 1);
        c.fillStyle = '#FFF1DC'; c.fillRect(x0, Y - yq, Math.max(2, R((x1 - x0) * 0.22)), 1); c.fillStyle = '#6A3650'; c.fillRect(x1 - R((x1 - x0) * 0.2), Y - yq, R((x1 - x0) * 0.2), 1);
        if ((yq % 6) === 0 && hash(yq, f + 5) > 0.55) { c.fillStyle = '#FFF1DC'; c.fillRect(R(x0 + 3 + hash(yq, f + 6) * (x1 - x0 - 6)), Y - yq, 2, 3); } }
      if (h > 40) [[-70, 14, 16], [-40, -4, 18], [-6, -12, 16], [34, -2, 17], [66, 12, 15]].forEach(function (q) { var r = q[2] * (1 + Math.min(a, 480) / 1200) * Math.min(1, h / 120); c.fillStyle = '#5A2A44'; disc(c, X + q[0], Y - h + q[1], r + 1); c.fillStyle = '#F2C4A0'; disc(c, X + q[0], Y - h + q[1], r); c.fillStyle = '#FFF1DC'; disc(c, X + q[0] - r * 0.3, Y - h + q[1] - r * 0.3, r * 0.5); }); }
    var mu = a < 600 ? 1 : 1 - (a - 600) / 700; if (mu > 0) { var mr = (60 + eo(a / 300) * 50) * mu; c.fillStyle = '#5A2A44'; ell(c, X, Y + 2, mr + 2, mr * 0.2 + 2); c.fillStyle = '#9A5A6A'; ell(c, X, Y + 2, mr, mr * 0.2); c.fillStyle = '#F2C4A0'; for (var k = 0; k < 24; k++) { var ax = (hash(k, f) - 0.5) * 2 * mr; disc(c, X + ax, Y - 1 - R(hash(k, f + 1) * 6), 2 + R(hash(k, 9) * 3)); } }
    BLOBS.forEach(function (b) { var aa = a - b.d * 0.5; if (aa < 0) return; var r = b.r * (1 - aa / 1500); if (r < 1) return; var x = X + Math.cos(b.a) * b.v * aa * 0.8, y = Y - (Math.sin(-b.a) * b.v * aa - 0.0015 * aa * aa / 2); if (y > Y + 150 || y > H + 10) return;
      c.fillStyle = '#5A2A44'; disc(c, x, y, r + 1); c.fillStyle = aa < 500 ? '#F2C4A0' : '#C48A84'; disc(c, x, y, r); c.fillStyle = '#FFF1DC'; disc(c, x - r * 0.3, y - r * 0.3, r * 0.45); });
  }
  function speedLines(c, cam, t, p) { var a = t - (T.slam - 100); if (a < 0 || a > 220) return; c.fillStyle = hexA('#FFF1DC', 0.7 * (1 - a / 220)); for (var k = 0; k < 9; k++) { var x = R(p[0] - cam.l - 80 + k * 20 + hash(k, 3) * 8), y0 = R(p[1] - cam.t - 300 + hash(k, 4) * 60); c.fillRect(x, y0, 3, R(160 + hash(k, 5) * 120)); } }

  /* ============================================================ THE EYES (amber, slit pupils; they open at 0.45 s, follow our ship, then look at YOU) */
  function drawEyes(c, cam, t, ry) {
    var op = clamp((t - T.eyes) / 140, 0, 1), blink = t > 2050 && t < 2190 ? 1 - Math.abs(t - 2120) / 70 : 0; op = Math.min(op, 1 - clamp(blink, 0, 1));
    var look = t < T.spot - 200 ? [0, 1] : t < T.stare ? [-0.55, 0.65] : [0, 0], st = t > T.stare ? eo((t - T.stare) / 160) : 0;
    if (t > T.spot - 200 && t < T.spot) { var lu = eio((t - T.spot + 200) / 200); look = [lerp(0, -0.55, lu), lerp(1, 0.65, lu)]; }
    if (st > 0) look = [lerp(-0.55, 0, st), lerp(0.65, 0, st)];
    EYE.forEach(function (e, k) {
      var p = toView(cam, e[0] + R(Math.sin(t / 500 + k) * 1.5), e[1] + ry), r = 19 + R(st * 4);
      c.fillStyle = '#0E0408'; disc(c, p[0], p[1], r + 1);
      c.fillStyle = '#B06A2A'; disc(c, p[0], p[1], r);
      c.fillStyle = '#E8A040'; disc(c, p[0] - 1, p[1] - 1, r - 3);
      c.fillStyle = '#FFD27A'; disc(c, p[0] - 3, p[1] - 4, R((r - 3) * 0.55));
      var px = p[0] + R(look[0] * 7), py = p[1] + R(look[1] * 6);
      c.fillStyle = '#0E0408'; if (st > 0.5) disc(c, px, py, 6 + R(st * 2)); else c.fillRect(px - 2, py - 11, 5, 22);
      c.fillStyle = '#FFF6E0'; c.fillRect(p[0] - 8, p[1] - 9, 4, 3); c.fillRect(p[0] + 5, p[1] + 6, 2, 2);
      if (op < 1) {   // the lids: shell-coloured, round; shut they are two knobs on the rock
        var lid = R((2 * r + 2) * (1 - op)); c.save(); c.beginPath(); c.rect(p[0] - r - 2, p[1] - r - 1, 2 * r + 5, lid); c.clip();
        c.fillStyle = '#0E0408'; disc(c, p[0], p[1], r + 1); c.fillStyle = '#4E1218'; disc(c, p[0], p[1], r); c.fillStyle = '#84261E'; disc(c, p[0] - 2, p[1] - 3, r - 4); c.fillStyle = '#A03624'; disc(c, p[0] - 4, p[1] - 6, R(r * 0.35)); c.restore();
        if (op > 0) { c.fillStyle = '#0E0408'; c.fillRect(p[0] - r + 2, p[1] - r - 1 + lid, 2 * r - 3, 2); } else { c.fillStyle = '#0E0408'; c.fillRect(p[0] - r + 4, p[1] + 3, 2 * r - 7, 1); } }
    });
    if (t > T.eyes && t < T.eyes + 260) { var a = (t - T.eyes) / 260; EYE.forEach(function (e) { var p = toView(cam, e[0], e[1] + ry); c.fillStyle = hexA('#FFE2B0', 0.8 * (1 - a)); c.fillRect(p[0] - R(40 * (1 - a) + 10), p[1], R(80 * (1 - a) + 20), 1); }); }
  }

  /* ============================================================ the name card */
  var CARD = null;
  function buildCard() {
    var big = V ? 108 : 84;
    CARD = { n: textImg('NEW BOSS', V ? 40 : 30, '#FFB27A', '#140812', 2, '#E07A4E'), a: textImg('OLD BEACON', big, '#FFF1DC', '#140812', 4, '#FFB27A'), s: textImg('THE LIGHTHOUSE WALKS', V ? 36 : 28, '#F2C4A0', '#140812', 2, '#C48A84') };
  }
  function card(c, t) {
    var a = t - T.card; if (a < 0) return;
    var u = clamp(a / 90, 0, 1), k = lerp(2.2, 1, ei(u)), y0 = V ? 706 : 270, bh = V ? 196 : 104;
    function put(img, cy, kk, al) { var w = R(img.width * kk), h = R(img.height * kk); c.save(); c.globalAlpha = al; c.drawImage(img, R(W / 2 - w / 2), R(cy - h / 2), w, h); c.restore(); }
    var bu = eo(a / 160); c.fillStyle = 'rgba(16,6,14,0.66)'; c.fillRect(0, R(y0 - bh / 2), W, R(bh * bu));
    c.fillStyle = '#E07A4E'; c.fillRect(0, R(y0 - bh / 2), W, 2); c.fillRect(0, R(y0 - bh / 2 + bh * bu) - 2, W, 2);
    var nu = clamp(a / 120, 0, 1); put(CARD.n, y0 - (V ? 66 : 36), 1, nu);
    put(CARD.a, y0 + (V ? 0 : 4), k, u);
    var s2 = clamp((a - 200) / 260, 0, 1); if (s2 > 0) { var img = CARD.s, w = R(img.width * s2); c.drawImage(img, 0, 0, w, img.height, R(W / 2 - img.width / 2), R(y0 + (V ? 70 : 40) - img.height / 2), w, img.height); }
  }

  /* ============================================================ FRAME */
  function frame(t) {
    var tw = worldT(t), sh = shake(t), keys = V ? CAMV : CAMH, cam = { l: -W / 2 + sh[0], t: R(keyAt(keys, tw)) + sh[1] }, ry = R(rise(tw)), c = A.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    drawSky(c, cam, tw);
    drawBeam(c, cam, tw, ry, true);
    drawSea(c, cam, tw);
    var wl = R(0 - cam.t);
    // the crab, clipped at its waterline; the claws first (behind the body's front), then the body, then the eyes
    c.save(); c.beginPath(); c.rect(0, 0, W, wl + 1); c.clip();
    var rp = drawClaw(c, cam, 1, rightPose(tw), ry, clawRise(tw, 1));
    c.drawImage(G.body.cv, R(G.body.x0 - cam.l), R(G.body.y0 + ry - cam.t));
    var lpz = leftPose(tw), slamming = tw >= T.slam - 80 && tw < T.lift + 200;
    var lp = null; if (!slamming) lp = drawClaw(c, cam, -1, lpz, ry, clawRise(tw, -1));
    drawEyes(c, cam, tw, ry);
    c.restore();
    if (slamming) { c.save(); c.beginPath(); c.rect(0, 0, W, wl + 58); c.clip(); var ia = tw - T.slam;
      if (ia >= 0 && ia < 360) { var o = G.Lw; c.drawImage(o.cv, R(o.x0 - cam.l), R(o.y0 + ry - cam.t)); }   // impact: the claw flashes with an OUTLINE (never a fill)
      lp = drawClaw(c, cam, -1, lpz, ry, clawRise(tw, -1)); c.restore(); }
    drawSwell(c, cam, tw);
    var sf = tw < T.burst ? 0 : clamp(1 - (tw - T.riseEnd - 600) / 2200, 0.1, 1); drawStreams(c, cam, tw, ry, sf);
    drawFoam(c, cam, tw); drawSpray(c, cam, tw);
    drawLamp(c, cam, tw, ry);
    speedLines(c, cam, tw, palmOf(POSE.slam));
    var lit = shipLit(cam, tw, ry);
    drawSlam(c, cam, tw, palmOf(POSE.slam)[0] + 4);
    var bd = beam(tw).y > 0.45; if (bd) drawBeam(c, cam, tw, ry, false);
    drawDeck(c, tw, lit);
    if (!bd) drawBeam(c, cam, tw, ry, false);
    // a hard-step vignette
    c.fillStyle = 'rgba(8,2,10,0.26)'; c.fillRect(0, 0, 10, H); c.fillRect(W - 10, 0, 10, H); c.fillStyle = 'rgba(8,2,10,0.16)'; c.fillRect(10, 0, 8, H); c.fillRect(W - 18, 0, 8, H);
    card(c, t);
    var fl = [[T.burst, 50, '#FFC27A', 0.35], [T.slam, 60, '#FFF1DC', 0.45], [T.slam + 60, 40, '#FF9A52', 0.35], [T.roar, 40, '#FFC27A', 0.3], [T.card + 90, 34, '#FFF1DC', 0.5], [T.stare, 50, '#FFE2B0', 0.5]];
    fl.forEach(function (f) { if (t >= f[0] && t < f[0] + f[1]) { c.globalAlpha = f[3]; c.fillStyle = f[2]; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } });
    OG.imageSmoothingEnabled = false; OG.drawImage(A, 0, 0, W * 2, H * 2);
  }

  window.CRAB = {
    ready: false, T: T, LEN: T.len,
    setup: function (o) {
      V = !!o.vertical; W = V ? 540 : 640; H = V ? 960 : 360; OUT = o.canvas; OUT.width = W * 2; OUT.height = H * 2; OG = OUT.getContext('2d'); A = mk(W, H);
      DECK = new Image(); var dl = new Promise(function (ok, no) { DECK.onload = ok; DECK.onerror = no; }); DECK.src = 'deck.png';
      return Promise.all([dl, document.fonts.load("40px 'Jersey 25'")]).then(function () { build(); buildCard(); buildClouds(); window.CRAB.ready = true; window.CRAB.bakeMs = G.ms; return { w: OUT.width, h: OUT.height }; });
    },
    draw: function (t) { frame(clamp(t, 0, T.len)); }
  };
})();
