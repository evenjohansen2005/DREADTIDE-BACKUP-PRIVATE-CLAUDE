/* S4 STRANGE FRUITS, part A: BUBBLE BELL, PORTHOLE, INKWELL, BOTTLE. Each: short + full form (full = a NEW BEAT, never a bigger flash). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng, dith = E.dith;
  var K = window.S4, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;

  /* ---------------------------------------------------------------- shared little painters */
  function bubble(X, x, y, r, g, sq) { x = R(x); y = R(y); r = Math.max(2, R(r)); sq = sq || 1; var i, n = Math.ceil(r * 7);
    X.fillStyle = '#C8F4FF'; for (i = 0; i < n; i++) { var a = i / n * 6.283; if (dith(0.25, R(x + Math.cos(a) * (r - 2)), R(y + Math.sin(a) * (r - 2) * sq))) px(X, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2) * sq); }
    X.fillStyle = '#1B4E8A'; ring(X, x, y, r + 1, 1, sq); X.fillStyle = '#9FE8FF'; ring(X, x, y, r, 1, sq);
    for (i = 0; i < 10; i++) { var b = -2.7 + i * 0.09; X.fillStyle = COL.white; px(X, x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3) * sq, 1, 1); }
    X.fillStyle = COL.white; X.fillRect(x - R(r * 0.45), y - R(r * 0.5 * sq), 2, 2);
    var sp = g * 0.004; [[COL.pink, 0], ['#7CE0A0', 2.1], [COL.gold, 4.2]].forEach(function (q) { X.fillStyle = q[0]; px(X, x + Math.cos(sp + q[1]) * r, y + Math.sin(sp + q[1]) * r * sq, 2, 1); }); }
  function porthole(X, x, y, rx, ry, u, g) { if (u <= 0) return; var ax = Math.max(1, rx * eo(u)), ay = Math.max(1, ry * eo(u)), dy, w;
    for (dy = -R(ay) - 2; dy <= R(ay) + 2; dy++) { w = R((ax + 2) * Math.sqrt(Math.max(0, 1 - dy * dy / ((ay + 2) * (ay + 2))))); X.fillStyle = COL.ink; X.fillRect(R(x) - w, R(y) + dy, 2 * w + 1, 1); }
    for (dy = -R(ay) - 1; dy <= R(ay) + 1; dy++) { w = R((ax + 1) * Math.sqrt(Math.max(0, 1 - dy * dy / ((ay + 1) * (ay + 1))))); X.fillStyle = dy < 0 ? COL.gold : COL.goldD; X.fillRect(R(x) - w, R(y) + dy, 2 * w + 1, 1); }
    for (dy = -R(ay) + 1; dy <= R(ay) - 1; dy++) { w = R((ax - 1) * Math.sqrt(Math.max(0, 1 - dy * dy / ((ay - 1) * (ay - 1) + 0.01)))); X.fillStyle = '#0A0E2E'; X.fillRect(R(x) - w, R(y) + dy, 2 * w + 1, 1); }
    var cs = ['#5FD4FF', '#7A3FD0', '#C8F4FF']; for (var i = 0; i < 14; i++) { var q = i / 14, an = q * 9 + g * 0.012, rr = (1 - q) * 0.85; X.fillStyle = cs[i % 3]; px(X, x + Math.cos(an) * (ax - 1) * rr, y + Math.sin(an) * (ay - 1) * rr, 1, 1); }
    X.fillStyle = COL.pale; [0.8, 2.4, 3.9, 5.5].forEach(function (a) { px(X, x + Math.cos(a) * (ax + 1), y + Math.sin(a) * (ay + 1), 1, 1); }); }
  /* scanline polygon fill on whole pixels (no anti-aliased canvas fill), optional clip below yMax */
  function polyFill(X, pts, col, yMax) { var y0 = 1e9, y1 = -1e9, i; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); X.fillStyle = col;
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { if (yMax !== undefined && y > yMax) break; var xs = [], yc = y + 0.5; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) X.fillRect(R(xs[i]), y, Math.max(1, R(xs[i + 1]) - R(xs[i])), 1); } }
  function polyLine(X, pts, upto, w, col, yMax) { var n = pts.length, k = Math.min(n, upto); X.fillStyle = col; for (var i = 0; i < k; i++) { var a = pts[i], b = pts[(i + 1) % n], q = Math.min(1, upto - i); if (q <= 0) break; var bx = lerp(a[0], b[0], q), by = lerp(a[1], b[1], q); if (yMax !== undefined && Math.min(a[1], by) > yMax) continue; pline(X, a[0], Math.min(a[1], yMax === undefined ? 1e9 : yMax), bx, Math.min(by, yMax === undefined ? 1e9 : yMax), w); } }
  function tf(pts, x, y, s, fl) { return pts.map(function (p) { return [x + p[0] * s * (fl ? -1 : 1), y + p[1] * s]; }); }
  function splash(c, g, x, y, h, w) { c.fx.push({ type: 'pillar', g0: g, x: x, base: y, w: w || 6, h: h || 26, life: 380, seed: g, cols: [COL.seaD, COL.sea, COL.seaL, COL.white] }); c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 3, r1: (w || 6) * 3, th: 1, sq: 0.25, col: COL.seaL, life: 360 }); c.fx.push({ type: 'parts', g0: g, x: x, y: y - 4, n: 8, seed: g + 1, spd: [60, 140], ang: [-2.6, -0.5], grav: 500, life: 420, cols: [COL.seaL, COL.white], size: 1 }); }
  var HALF = {}; function halfH(h) { if (!HALF[h.id]) { var o = {}; for (var k in h) o[k] = h[k]; o.half = true; o.id = h.id + 's4h'; HALF[h.id] = o; } return HALF[h.id]; }
  function mini(X, x, y, g, wob) { x = R(x); y = R(y); var b = (Math.floor(g / 70) & 1) && wob ? -1 : 0;   // a 5 x 8 pixel foe (shrunk): hat, face, red coat, legs
    var rows = ['.ooo.', 'ohhho', '.sss.', '.sas.', 'rrrrr', '.rrr.', '.l.l.', '.l.l.'], cl = { o: COL.ink, h: '#2E3A5A', s: '#F2B48C', a: COL.ink, r: '#C0302C', l: '#2E2440' };
    for (var r = 0; r < 8; r++) for (var q = 0; q < 5; q++) { var ch = rows[r][q]; if (ch === '.') continue; X.fillStyle = cl[ch]; X.fillRect(x - 2 + q, y - 8 + r + b, 1, 1); } }

  /* ================================================================ 1. BUBBLE BELL (common: the lane only) */
  K.reg('bubble', { name: 'BUBBLE BELL', rarity: 'common', foe: 'cadet',
    idea: 'a catch, not a hit: a bubble swallows him and lifts him off the deck, helpless and slowly turning; one poke and it POPS, he drops and is gone',
    ideaFull: 'NEW BEAT: no poke: the bubble drifts over the rail and out above the sea; a tiny bubble dart chases it, POP, he drops into the sea (splash) and the coins come home in bubbles',
    port: 'easy: one bubble sprite (3 wobble frames) over the foe label, a pop sheet, droplets as a particle pool',
    weak: 'the foe inside the bubble is a normal sprite (no squashed-against-glass frame); the poke is a small move' }, function (full) {
    var T = T0({ name: 'BUBBLE BELL', rarity: 'common', foe: 'cadet', trail: '#9FE8FF', gcols: [COL.pale, '#9FE8FF', COL.pink] }, full), c = T.c, f = T.f, cx = T.cx, CH = 220, IN = 420, POP = 700;
    T.charge(0, CH); T.palm(CH, 600);
    function lift(g) { if (g < IN) return 0; var up = -30 * eo((g - IN) / 300); if (!full && g >= POP) return lerp(-30, 0, ei((g - POP) / 120)); return up + Math.sin((g - IN) / 140) * 2; }
    function drift(g) { return full && g > POP ? { x: lerp(cx, 214, eo((g - POP) / 450)), y: lerp(0, -18, eo((g - POP) / 450)) } : { x: cx, y: 0 }; }
    var END = full ? 1150 : POP;
    c.fx.push({ type: 's4fn', g0: CH, life: END - CH, fn: function (X, g) { if (g < IN) { var q = eo((g - CH) / (IN - CH)); bubble(X, lerp(HX + 18, cx, q), lerp(GY - 36, GY - 30, q) - Math.sin(Math.PI * q) * 8, lerp(4, 22, q), g, 1 + 0.08 * Math.sin(g / 40)); } } });
    hit(T, IN, { kb: 0, star: 0, sparks: 0, stop: 70, white: 0 });
    T.own(IN, full ? 1310 : POP + 120, function (X, g) { var d = drift(g), y = GY + lift(g) + d.y, x = d.x + 6, pop = g >= END;
      var fy = full && pop ? y + 70 * ei((g - END) / 160) : y, clip = full ? [0, clamp(R(230 - fy), 0, 150)] : undefined; if (clip && clip[1] <= 2) return;
      T.foe(X, g, { anim: 'hurt_air', tick: Math.floor(g / 120) % 4, x: x - 10, y: R(fy) + 6, rot: pop ? 0 : 0.12 * Math.sin((g - IN) / 200), clipY: clip });
      if (!pop) bubble(X, d.x, y - 26, 25 + (g - IN < 80 ? 3 * Math.sin((g - IN) / 80 * Math.PI) : 0), g, 1 - (g - IN < 80 ? 0.15 * Math.sin((g - IN) / 80 * Math.PI) : 0)); }, 1);
    function popFx(g, x, y) { c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 20, r1: 34, th: 2, col: '#9FE8FF', col2: COL.white, life: 200 }); c.fx.push({ type: 'parts', g0: g, x: x, y: y, n: 16, seed: g, spd: [80, 180], ang: [-3.1, 3.1], grav: 300, life: 380, cols: ['#9FE8FF', COL.white, COL.pink], size: 1 }); c.fx.push({ type: 'star', g0: g, x: x - 14, y: y + 10, L: 6, col: COL.white, life: 100 }); }
    if (!full) {
      T.pose(600, POP + 60, function (g) { if (g < 690) { var p = B.hop(g, 600, 90, HX, cx - 22, 14); return p; } return { anim: 'flurry_a', tick: g < POP + 20 ? 0 : 1, x: cx - 22, sx: g < 705 ? 1.12 : 1, sy: g < 705 ? 0.9 : 1 }; });
      popFx(POP, cx, GY - 60); c.stop(POP, 60);
      kill(T, POP + 120, { dmg: 140, death: 'star', launch: [260, -380, 10], stop: 90, shake: 2 });
      T.pose(POP + 60, 1000, { anim: 'land', tick: 2, x: cx - 22 }); T.home(1000, 200, cx - 22);
      return fin(T, 1300, [100, CH + 60, 330, IN + 10, 560, 690, POP, POP + 60, POP + 120, POP + 121, POP + 260, 1100], 620);
    }
    T.charge(860, 960); T.palm(960, 1400);
    c.fx.push({ type: 's4fn', g0: 960, life: 190, fn: function (X, g) { var q = (g - 960) / 190; bubble(X, lerp(HX + 18, 214, q), lerp(GY - 36, GY - 78, q) - Math.sin(Math.PI * q) * 10, 3, g); } });
    popFx(END, 214, GY - 78); c.stop(END, 70);
    splash(c, 1310, 214, 100, 34, 7);
    kill(T, 1310, { dmg: 260, death: 'sink', noFx: 1, stop: 90, shake: 2, star: 0, sparks: 0, num: [70, 8] });
    T.own(1310, 3000, function () {});
    T.coins(1400, 214, 92, 6, { gap: 60 });
    c.fx.push({ type: 's4fn', g0: 1400, life: 700, fn: function (X, g, a) { for (var i = 0; i < 6; i++) { var q = (a - i * 60) / 520; if (q < 0 || q >= 1) continue; var e = ei(q), x = lerp(214, W - 16, e), y = lerp(92, 12, e) - Math.sin(Math.PI * q) * 30; X.fillStyle = '#9FE8FF'; ring(X, x, y, 4, 1); } } });
    T.pose(1400, 3000, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - 1400) / 60)), x: HX }; });
    return fin(T, 2050, [100, 330, IN + 10, 600, 800, 1000, 1100, END, END + 80, 1300, 1311, 1420, 1600, 1800], 900);
  });

  /* ================================================================ 2. PORTHOLE (rare: marks on the deck and in the air) */
  K.reg('porthole', { name: 'PORTHOLE', rarity: 'rare', foe: 'smuggler',
    idea: 'two linked brass portholes: he punches into the one in front of him and the fist comes out of the other, above him, behind him, under him (three punches from three sides while the hero never moves)',
    ideaFull: 'NEW BEAT: the last punch throws him up; a porthole in the floor and one in the sky make an endless fall, faster each loop, until the hero snaps the floor one shut',
    port: 'easy: porthole sprite (open frames), the fist as one sprite in 4 directions, clipping by putting the porthole rim in front (no masks)',
    weak: 'the fist is a drawn 2x sprite (bigger pixels than the hero for 100 ms); the hero\'s arm does not visibly enter the front porthole' }, function (full) {
    var T = T0({ name: 'PORTHOLE', rarity: 'rare', foe: 'smuggler', trail: '#5FD4FF', gcols: [COL.pale, COL.gold, '#5FD4FF'] }, full), c = T.c, f = T.f, cx = T.cx;
    var A = { x: HX + 22, y: GY - 34, rx: 5, ry: 12 }, ports = [];
    function port(o, g0, g1) { o.g0 = g0; o.g1 = g1; ports.push(o); }
    port(A, 200, full ? 1500 : 820);
    port({ x: cx, y: GY - 80, rx: 12, ry: 4 }, 230, 470);
    port({ x: cx + 26, y: GY - 32, rx: 5, ry: 12 }, 440, 640);
    port({ x: cx, y: GY + 1, rx: 14, ry: 3 }, 600, full ? 1430 : 820);
    if (full) port({ x: cx, y: 8, rx: 14, ry: 3 }, 900, 1500);
    var punches = [[370, 1, 'down'], [540, 2, -1], [720, 3, 'up']];
    c.fx.push({ type: 's4fn', g0: 200, life: 1400, back: 0, fn: function (X, g) {
      ports.forEach(function (p) { if (g < p.g0 || g > p.g1) return; var u = g < p.g1 - 60 ? (g - p.g0) / 120 : (p.g1 - g) / 60; porthole(X, p.x, p.y, p.rx, p.ry, clamp(u, 0, 1), g); });
      punches.forEach(function (pp) { var a = g - pp[0]; if (a < 0 || a > 120) return; var p = ports[pp[1]], ext = a < 30 ? eo(a / 30) : a < 70 ? 1 : 1 - ei((a - 70) / 50), d = 16 * ext;
        if (pp[2] === 'down') K.fist(X, p.x, p.y + 2 + d, 'down'); else if (pp[2] === -1) K.fist(X, p.x - 2 - d, p.y, -1); else K.fist(X, p.x, p.y - 2 - d, 'up'); }); } });
    T.charge(0, 200); T.palm(200, 300);
    function punchPose(g0, kind) { T.pose(g0 - 50, g0 + 110, function (g) { var a = g - g0; if (a < 0) return { anim: 'crouch', tick: kind === 'a' ? 3 : 0, x: HX - 2, sx: 1.06, sy: 0.94 }; return { anim: 'palm', tick: a < 60 ? 3 : 4, x: HX + 6, y: kind === 'a' ? GY - R(3 * Math.sin(Math.min(1, a / 60) * Math.PI)) : GY, sx: a < 30 ? 1.12 : 1, sy: a < 30 ? 0.9 : 1 }; }); }
    punchPose(370, 'b'); punchPose(540, 'b'); punchPose(720, 'a');
    hit(T, 392, { kb: 0, stop: 80, star: 8, sy: -18, shake: 1, dir: 'xy' }); f.lift = null;
    hit(T, 562, { kb: -4, stop: 80, star: 8, sx: 14 });
    c.fx.push({ type: 'dust', g0: 392, x: cx, y: GY, n: 6, dir: 1, seed: 4, life: 300 });
    if (!full) {
      kill(T, 742, { dmg: 360, death: 'star', launch: [30, -640, 9], stop: 120, shake: 3 });
      T.pose(830, 2000, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
      return fin(T, 1200, [100, 250, 360, 392, 470, 540, 562, 700, 742, 743, 860, 1000], 392);
    }
    hit(T, 742, { kb: 0, stop: 110, star: 10, sy: 10, shake: 2 });
    var LOOPS = [[900, 1120], [1120, 1290], [1290, 1410]], SL = 1430;
    function feetY(g) { if (g < 742) return GY; if (g < 900) return lerp(GY, -70, eo((g - 742) / 150)); for (var i = 0; i < LOOPS.length; i++) { var L = LOOPS[i]; if (g < L[1]) { var q = ei((g - L[0]) / (L[1] - L[0])); return lerp(-8, GY + 60, q); } } return Math.min(GY, lerp(-8, GY, ei((g - 1410) / 20))); }
    T.own(742, SL, function (X, g) { var fy = feetY(g); if (g >= 900 && fy < 8 - 130 + 0) return; T.foe(X, g, { anim: 'tumble', tick: Math.floor(g / 50) & 3, x: f.x, y: R(fy), clipY: g >= 900 ? [clamp(R(8 - fy + 130), 0, 150), clamp(R(GY - fy + 130), 0, 150)] : undefined }); });
    c.fx.push({ type: 'vspeed', g0: 900, x0: cx - 16, x1: cx + 16, n: 10, seed: 3, life: 520, col: '#9FE8FF', dir: 1 });
    c.fx.push({ type: 's4fn', g0: 1380, life: 160, fn: function (X, g, a) { X.fillStyle = COL.pale; pline(X, HX + 14, GY - 44, HX + 20, GY - 50, 1); pline(X, HX + 18, GY - 40, HX + 25, GY - 42, 1); } });
    T.pose(830, 1380, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    T.pose(1380, 1700, function (g) { var a = g - 1380; return { anim: 'palm', tick: a < 40 ? 3 : 4, x: HX }; });
    kill(T, SL, { dmg: 1280, death: 'shatter', stop: 160, shake: 6, size: 4, pow: 1.2 });
    B.boom(c, SL, cx, GY - 4, { r: 34 });
    c.fx.push({ type: 'crack', g0: SL, x: cx, n: 6, r: 34, seed: 9, life: 900 });
    T.pose(1700, 3000, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - 1700) / 60)), x: HX }; });
    return fin(T, 2000, [100, 392, 562, 742, 860, 1000, 1150, 1300, 1380, 1425, SL, SL + 0.5, SL + 150, 1800], 1200);
  });

  /* ================================================================ 3. INKWELL (rare: marks on the deck) */
  var SHARK = [[0, -48], [6, -42], [3, -38], [9, -33], [10, -26], [20, -18], [11, -19], [11, -8], [10, 2], [-10, 2], [-11, -12], [-22, -20], [-12, -24], [-9, -36], [-4, -45]];
  var GULL = [[-8, 1], [-4, -3], [0, 0], [4, -3], [8, 1]];
  K.reg('inkwell', { name: 'INKWELL', rarity: 'rare', foe: 'fencer',
    idea: 'a drawn line comes alive: ink splats on the deck, a pen nib traces a shark out of the puddle stroke by stroke, the drawing fills black, opens one white eye and bites',
    ideaFull: 'NEW BEAT: the bite throws him up; the nib draws three gulls in the sky (you watch them being drawn), they come alive and dive through him one after another',
    port: 'medium: the drawing-on is a sprite sheet of the outline being drawn (8-10 frames per creature), then the filled creature as one sprite; the nib is one dot sprite on a path',
    weak: 'ink on the dark night needs its pale edge to read; the shark is drawn, not animated (one rigid shape moved)' }, function (full) {
    var T = T0({ name: 'INKWELL', rarity: 'rare', foe: 'fencer', dx: 26, trail: '#C9A0FF', gcols: [COL.pale, '#3A3A6A', '#C9A0FF'] }, full), c = T.c, f = T.f, cx = T.cx;
    var PX = cx - 20, SPLAT = 300, DRAW0 = 330, DRAW1 = 560, BITE = 650, n = SHARK.length;
    T.charge(0, 180); T.palm(180, 700);
    function sharkPts(g) { var dx = g < DRAW1 ? 0 : g < BITE ? 14 * ei((g - DRAW1) / (BITE - DRAW1)) : 14, dy = g < BITE + 60 ? 0 : 46 * ei((g - BITE - 60) / 220); return SHARK.map(function (p) { return [PX + p[0] + dx * 0.3, GY + 4 + p[1] - dx + dy * 1.4]; }); }
    c.fx.push({ type: 's4fn', g0: 180, life: 1100, fn: function (X, g) {
      if (g < SPLAT) { var q = (g - 180) / (SPLAT - 180); X.fillStyle = COL.ink; disc(X, lerp(HX + 16, PX, q), lerp(GY - 34, GY, q) - Math.sin(Math.PI * q) * 20, 2, 1); return; }
      var pr = g < 1100 ? 1 : 1 - (g - 1100) / 180, pw = R((g - SPLAT < 50 ? 18 * eo((g - SPLAT) / 50) : 18) * pr); if (pw > 0) { X.fillStyle = '#3A3A6A'; for (var dy = -2; dy <= 2; dy++) X.fillRect(PX - pw - 1, GY + 1 + dy, 2 * pw + 2, 1); X.fillStyle = COL.ink; for (dy = -2; dy <= 2; dy++) { var w2 = R(pw * Math.sqrt(1 - dy * dy / 6.5)); X.fillRect(PX - w2, GY + 1 + dy, 2 * w2, 1); } X.fillStyle = '#5A5A9A'; X.fillRect(PX - pw + 3, GY - 1, 4, 1); }
      if (g < DRAW0) return; var pts = sharkPts(g), up = g < DRAW1 ? n * (g - DRAW0) / (DRAW1 - DRAW0) : n, ymax = GY + 1;
      if (g < DRAW1) { polyLine(X, pts.map(function (p) { return [p[0] + 1, p[1] + 1]; }), up, 2, '#8A8AD0', ymax); polyLine(X, pts, up, 2, COL.ink, ymax); var k = Math.min(n - 1, Math.floor(up)), a2 = pts[k], b2 = pts[(k + 1) % n], q2 = up - k, nx = lerp(a2[0], b2[0], q2), ny = lerp(a2[1], b2[1], q2); X.fillStyle = COL.ink; X.fillRect(R(nx) - 2, R(ny) - 4, 4, 4); X.fillStyle = COL.gold; X.fillRect(R(nx) - 1, R(ny) - 3, 2, 3); X.fillStyle = COL.pale; px(X, nx, ny); return; }
      if (g > BITE + 280) return;
      polyFill(X, pts.map(function (p) { return [p[0] + 1, p[1] - 1]; }), '#5A5A9A', ymax); polyFill(X, pts, COL.ink, ymax);
      var ex = pts[0][0] - 2, ey = pts[0][1] + 10; X.fillStyle = COL.white; X.fillRect(R(ex), R(ey), 2, 2); X.fillStyle = COL.ink; px(X, ex + 1, ey + 1);
      var open = g < BITE ? 1 : 0, mx = pts[1][0], my = pts[1][1]; X.fillStyle = '#7A1622'; if (open) { X.fillRect(R(mx) - 3, R(my) + 1, 5, 5); } X.fillStyle = COL.white; for (var i = 0; i < 4; i++) px(X, mx - 2 + (i & 1), my + 1 + i * (open ? 1.5 : 1), 2, 1);
      X.fillStyle = '#8A8AD0'; for (i = 0; i < 3; i++) px(X, pts[0][0] + 4 + i * 1, pts[0][1] + 18 + i * 3, 1, 2);
      if (g < DRAW1 + 40) { X.fillStyle = COL.pale; ring(X, PX, GY - 14, 20 + (g - DRAW1) / 4, 1, 0.6, 0.5); } } });
    c.fx.push({ type: 'parts', g0: SPLAT, x: PX, y: GY, n: 8, seed: 2, spd: [40, 110], ang: [-2.8, -0.3], grav: 600, life: 300, cols: [COL.ink, '#3A3A6A'], size: 2 });
    c.fx.push({ type: 'parts', g0: BITE + 60, x: PX + 10, y: GY, n: 10, seed: 3, spd: [60, 150], ang: [-2.8, -0.3], grav: 600, life: 380, cols: [COL.ink, '#5A5A9A'], size: 2 });
    if (!full) {
      kill(T, BITE, { dmg: 420, death: 'split', stop: 130, shake: 3, col: COL.pale, star: 10 });
      T.pose(700, 2000, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
      return fin(T, 1350, [100, SPLAT, 400, 480, DRAW1 - 5, 600, BITE, BITE + 0.5, BITE + 120, 820, 1000, 1200], BITE + 0.5);
    }
    hit(T, BITE, { kb: 0, stop: 110, star: 10, shake: 2 });
    f.lift = function (g) { return g < BITE ? 0 : -54 * eo((g - BITE) / 200) + Math.sin((g - BITE) / 160) * 2; };
    f.pose = function (g) { return g > BITE + 150 ? { anim: 'hurt_air', tick: Math.floor(g / 110) % 4 } : null; };
    var GS = [[64, 24, 720], [104, 14, 790], [188, 18, 860]], LIVE = 950, DIVE = [960, 1060, 1160], FCY = GY - 30 - 54;
    function gull(i, g) { var s = GS[i], d = DIVE[i], a = g - d; if (a < 0) return { x: s[0], y: s[1] + Math.sin(g / 60 + i) * 1.5, flap: g >= LIVE ? Math.floor(g / 60 + i) & 1 : 0 }; var q = a / 90, tx = cx - 2, ty = FCY; return { x: lerp(s[0], tx + (tx - s[0]) * 0.6, q), y: lerp(s[1], ty + (ty - s[1]) * 0.6, q), flap: 0, dive: 1, q: q }; }
    c.fx.push({ type: 's4fn', g0: 700, life: 700, fn: function (X, g) { for (var i = 0; i < 3; i++) { var s = GS[i]; if (g < s[2]) continue; var p = gull(i, g); if (p.dive && p.q > 1.4) continue; var up = clamp((g - s[2]) / 70, 0, 1) * GULL.length, wing = p.flap ? 4 : 0, sc = p.dive ? 2.2 : 2.5;
      var pts = GULL.map(function (q, k) { return [p.x + q[0] * sc, p.y + q[1] * sc + (k === 1 || k === 3 ? wing : 0)]; });
      for (var k = 0; k < Math.min(GULL.length - 1, up); k++) { var a = pts[k], b = pts[k + 1], qq = Math.min(1, up - k); X.fillStyle = '#5A5A9A'; pline(X, a[0], a[1] + 1, lerp(a[0], b[0], qq), lerp(a[1], b[1], qq) + 1, 4); X.fillStyle = COL.ink; pline(X, a[0], a[1], lerp(a[0], b[0], qq), lerp(a[1], b[1], qq), 3); }
      if (g < s[2] + 70) { X.fillStyle = COL.gold; px(X, pts[Math.min(4, Math.floor(up))][0], pts[Math.min(4, Math.floor(up))][1] - 2, 2, 2); }
      if (g >= LIVE) { X.fillStyle = COL.white; px(X, p.x, p.y - 2, 2, 2); }
      if (p.dive && p.q < 1.4) { X.fillStyle = '#5A5A9A'; pline(X, p.x, p.y, p.x - (cx - 2 - GS[i][0]) * 0.25, p.y - (FCY - GS[i][1]) * 0.25, 2); } } } });
    hit(T, DIVE[0] + 90, { kb: 3, stop: 60, star: 8, col: COL.pale });
    hit(T, DIVE[1] + 90, { kb: 3, stop: 60, star: 8, col: COL.pale });
    kill(T, DIVE[2] + 90, { dmg: 980, death: 'star', launch: [280, -260, 12], stop: 150, shake: 4, size: 4 });
    T.pose(700, 3000, function (g) { return g < 1300 ? { anim: 'palm', tick: 4, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((g - 1300) / 60)), x: HX }; });
    return fin(T, 1800, [100, SPLAT, 480, BITE, BITE + 160, 760, 830, 900, 980, 1050, 1150, 1250, 1251, 1400, 1600], 1015);
  });

  /* ================================================================ 4. BOTTLE (rare: the threat is kept, not killed) */
  function bottle(X, x, y, horiz, cork, glow) { x = R(x); y = R(y); X.save(); X.translate(x, y); if (horiz) X.rotate(Math.PI / 2);
    X.fillStyle = COL.ink; X.fillRect(-6, -16, 12, 18); X.fillRect(-3, -23, 6, 8);
    X.fillStyle = '#1E6A3A'; X.fillRect(-5, -15, 10, 16); X.fillRect(-2, -22, 4, 8); X.fillStyle = '#3FBF5F'; X.fillRect(-5, -15, 7, 15); X.fillRect(-2, -22, 2, 7);
    X.fillStyle = '#B8F07C'; X.fillRect(-4, -14, 1, 12); X.fillRect(-1, -21, 1, 4); X.fillStyle = '#D8C8A0'; X.fillRect(-4, -9, 8, 5); X.fillStyle = '#8C7A58'; X.fillRect(-3, -8, 6, 1); X.fillRect(-3, -6, 4, 1);
    if (cork) { X.fillStyle = COL.ink; X.fillRect(-3, -27, 6, 5); X.fillStyle = '#A0703C'; X.fillRect(-2, -26, 4, 4); X.fillStyle = '#C8904C'; X.fillRect(-2, -26, 4, 1); }
    if (glow) { X.fillStyle = COL.pale; X.fillRect(-1, -25, 2, 2); }
    X.restore(); }
  K.reg('bottle', { name: 'SHIP IN A BOTTLE', rarity: 'rare', foe: 'bruiser',
    idea: 'shrink and keep: the cork pops, the bottle drinks him in (he shrinks in three steps on the way), the cork comes back down and he is a tiny man knocking on the glass',
    ideaFull: 'NEW BEAT: the hero throws the bottle over the rail; it skips three times across the sea, sinks with a bloop, and a coin rises out of the water and flies home',
    port: 'easy: bottle sprite (2 rotations), the foe at 1x, a pre-halved copy, a quarter copy and a 5 x 8 mini; cork on a path; skips = splash sheet',
    weak: 'the 1/4-size step is a nearest-scaled sprite (mixed pixel size for 60 ms); the tiny man in the bottle is 5 px' }, function (full) {
    var T = T0({ name: 'SHIP IN A BOTTLE', rarity: 'rare', foe: 'bruiser', dx: 40, trail: '#7CE0A0', gcols: [COL.pale, '#3FBF5F', '#B8F07C'] }, full), c = T.c, f = T.f, cx = T.cx, BX = HX + 30, BY = GY - 22, POPC = 230, S0 = 260, CORK = 560;
    var MOUTH = { x: BX + 27, y: BY };
    T.charge(0, 200); T.pose(200, 1000, function (g) { return { anim: 'palm', tick: g < 260 ? 3 : 4, x: HX, sx: g < 240 ? 1.1 : 1, sy: g < 240 ? 0.92 : 1 }; });
    function bpos(g) { if (!full || g < 1000) { var sh = g > 640 && g < 900 ? (Math.floor(g / 40) & 1 ? 1 : -1) : 0; return { x: BX + sh, y: BY, horiz: g >= 180 && g < 700, hand: 1 }; }
      var thr = [[1000, 1200, BX, BY, 200, 96, 40], [1200, 1330, 200, 96, 226, 96, 14], [1330, 1420, 226, 96, 242, 96, 6]];
      for (var i = 0; i < thr.length; i++) { var t = thr[i]; if (g < t[1]) { var q = (g - t[0]) / (t[1] - t[0]); return { x: lerp(t[2], t[4], q), y: lerp(t[3], t[5], q) - Math.sin(Math.PI * q) * t[6], horiz: true, spin: i === 0 ? q * 6.28 : 0 }; } }
      return { x: 242, y: 96 + Math.min(14, (g - 1420) / 18), horiz: true, sink: 1 }; }
    function corkAt(g) { if (g < POPC) return null; if (g < CORK) { var q = clamp((g - POPC) / (CORK - POPC), 0, 1); return { x: MOUTH.x + 10 * Math.sin(q * 3.1), y: MOUTH.y - 34 * Math.sin(q * Math.PI) }; } return null; }
    c.fx.push({ type: 's4fn', g0: 120, life: 2000, fn: function (X, g) { var b = bpos(g); if (b.sink && b.y > 104) return;
      if (b.spin) { X.save(); X.translate(R(b.x), R(b.y)); X.rotate(R(b.spin / 1.571) * 1.571); bottle(X, 0, 0, true, g >= CORK, 0); X.restore(); }
      else bottle(X, b.x, b.y, b.horiz, g < POPC || g >= CORK, g >= CORK && g < CORK + 120);
      if (g >= CORK && (!full || g < 1000)) { mini(X, b.horiz ? b.x + 8 : b.x, b.horiz ? b.y + 4 : b.y - 3, g, 1); }
      var ck = corkAt(g); if (ck) { X.fillStyle = COL.ink; X.fillRect(R(ck.x) - 3, R(ck.y) - 3, 6, 5); X.fillStyle = '#A0703C'; X.fillRect(R(ck.x) - 2, R(ck.y) - 2, 4, 3); }
      if (g >= S0 && g < 520) { for (var i = 0; i < 7; i++) { var ph = ((g - S0) / 160 + i / 7) % 1, an = -1.2 + i * 0.4, r0 = 40 * (1 - ph); X.fillStyle = i & 1 ? '#B8F07C' : COL.pale; pline(X, MOUTH.x + 6 + Math.cos(an) * r0 * 1.4, MOUTH.y + Math.sin(an) * r0 * 0.6, MOUTH.x + 6 + Math.cos(an) * (r0 * 1.4 + 6), MOUTH.y + Math.sin(an) * (r0 * 0.6 + 2), 1, ph > 0.7 ? 0.5 : 1); } } } });
    c.fx.push({ type: 'puff', g0: POPC, x: MOUTH.x, y: MOUTH.y, n: 5, r: 8, seed: 1, life: 260 });
    hit(T, S0, { kb: 0, stop: 50, star: 0, sparks: 0, white: 0 });
    var steps = [[S0, 330, 1], [330, 420, 0.5], [420, 490, 0.25], [490, 540, 0]];
    T.own(S0, 5000, function (X, g) { if (g >= 540) return; var q = eo((g - S0) / (540 - S0)), x = lerp(f.x, MOUTH.x + 2, q), y = lerp(GY, MOUTH.y + 6, q) - Math.sin(Math.PI * q) * 14, st = steps.filter(function (s) { return g >= s[0] && g < s[1]; })[0] || steps[3], s = st[2];
      if (s === 1) T.foe(X, g, { anim: 'hurt_air', tick: 1, x: x, y: R(y) }); else if (s === 0.5) E.fig(X, halfH(f.h), { anim: 'hurt_air', tick: 1, x: x, y: R(y), flip: true }); else if (s === 0.25) E.fig(X, halfH(f.h), { anim: 'hurt_air', tick: 1, x: x, y: R(y), flip: true, sx: 0.5, sy: 0.5 }); else mini(X, x, y - 2, g, 0); });
    [330, 420, 490].forEach(function (g, i) { var q = eo((g - S0) / (540 - S0)); c.fx.push({ type: 'ring', g0: g, x: lerp(f.x, MOUTH.x + 6, q) - 4, y: lerp(GY - 30, MOUTH.y + 4, q), r0: 4, r1: 14 - i * 3, th: 1, col: '#B8F07C', life: 140 }); });
    kill(T, CORK, { dmg: 300, death: 'sink', noFx: 1, stop: 120, shake: 2, star: 9, sparks: 0, num: [BX - cx - 8, 10], col: COL.pale });
    c.fx.push({ type: 'glint', g0: CORK + 20, x: BX + 2, y: BY - 12, s: 7, life: 160, col: COL.pale });
    if (!full) {
      T.pose(1000, 2000, function (g) { return { anim: 'palm', tick: 4, x: HX }; });
      return fin(T, 1300, [100, POPC, 300, 380, 450, 510, CORK, CORK + 0.5, 700, 820, 1100], 380);
    }
    T.pose(950, 1150, function (g) { var a = g - 1000; return a < 0 ? { anim: 'crouch', tick: 0, x: HX - 2 } : { anim: 'palm', tick: a < 50 ? 3 : 4, x: HX + 4, sx: a < 30 ? 1.1 : 1, sy: a < 30 ? 0.92 : 1 }; });
    splash(c, 1200, 200, 98, 16, 5); splash(c, 1330, 226, 98, 10, 4); splash(c, 1420, 242, 98, 6, 3);
    c.fx.push({ type: 's4fn', g0: 1440, life: 400, fn: function (X, g, a) { for (var i = 0; i < 4; i++) { var q = (a - i * 70) / 260; if (q < 0 || q > 1) continue; X.fillStyle = '#9FE8FF'; ring(X, 242 + (i & 1 ? 2 : -2), 96 - q * 12, 1 + i % 2, 1); } } });
    c.fx.push({ type: 'ring', g0: 1700, x: 242, y: 96, r0: 2, r1: 12, th: 1, sq: 0.3, col: COL.gold, life: 300 });
    T.coins(1700, 242, 92, 7, { gap: 45, per: 40 });
    T.pose(1150, 3000, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - 1150) / 60)), x: HX + 2 }; });
    return fin(T, 2400, [100, 330, 450, CORK, 700, 1000, 1100, 1200, 1330, 1420, 1500, 1700, 1900, 2150], 820);
  });
})();
