/* S4 STRANGE FRUITS, part B: LOOKING GLASS, RIGGER'S HAND, LANTERN SHADE, DEADWEIGHT. Each: short + full form. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng, dith = E.dith;
  var K = window.S4, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;
  function vict(T, g0) { T.pose(g0, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - g0) / 60)), x: HX }; }); }
  function idleFrom(T, g0, x) { T.pose(g0, 1e9, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x }; }); }

  /* ================================================================ 5. LOOKING GLASS (epic: the camera) */
  function mirror(X, x, h, g, cracked) { x = R(x); var top = R(GY - h), w = 17;
    X.fillStyle = COL.ink; X.fillRect(x - w - 3, top - 3, 2 * w + 7, h + 3); X.fillStyle = COL.gold; X.fillRect(x - w - 2, top - 2, 2 * w + 5, h + 2); X.fillStyle = COL.goldD; X.fillRect(x + w + 1, top - 2, 2, h + 2);
    X.fillStyle = '#5A8AB0'; X.fillRect(x - w, top, 2 * w + 1, h); X.fillStyle = '#9FC8E8'; X.fillRect(x - w, top, 2 * w + 1, Math.max(0, h - 6));
    X.fillStyle = '#C8F4FF'; var sh = ((g / 6) % 60) - 20; for (var k = 0; k < 2; k++) for (var yy = 0; yy < h; yy++) { var xx = R(sh + k * 9 - yy * 0.5); if (xx >= -w && xx <= w) X.fillRect(x + xx, top + yy, k ? 1 : 2, 1); }
    if (cracked) { X.fillStyle = COL.white; pline(X, x - 6, top + 10, x + 2, top + 22, 1); pline(X, x + 2, top + 22, x + 9, top + 18, 1); pline(X, x + 2, top + 22, x - 3, top + 36, 1); }
    X.fillStyle = COL.gold; X.fillRect(x - 4, top - 6, 9, 4); X.fillStyle = COL.pale; X.fillRect(x - 1, top - 5, 3, 2); }
  function shard(X, x, y, an, s) { var c = Math.cos(an), si = Math.sin(an); var pts = [[0, -s], [s * 0.6, s * 0.7], [-s * 0.5, s * 0.5]].map(function (p) { return [x + p[0] * c - p[1] * si, y + p[0] * si + p[1] * c]; });
    X.fillStyle = COL.ink; pts.forEach(function (p, i) { var q = pts[(i + 1) % 3]; pline(X, p[0], p[1], q[0], q[1], 3); }); X.fillStyle = '#9FC8E8'; pts.forEach(function (p, i) { var q = pts[(i + 1) % 3]; pline(X, p[0], p[1], q[0], q[1], 1); }); X.fillStyle = '#C8F4FF'; disc(X, (pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3, Math.max(1, s * 0.3), 1); X.fillStyle = COL.white; px(X, pts[0][0], pts[0][1]); }
  K.reg('glass', { name: 'LOOKING GLASS', rarity: 'epic', foe: 'urchin',
    idea: 'the reflection acts: a mirror rises out of the deck BEHIND the foe, the hero\'s reflection appears in it, steps out of the glass, and both strike him on the same frame from two sides',
    ideaFull: 'NEW BEAT: the mirror breaks into shards that hang in a ring round him; a snap, and they fire in one by one; they re-form as a mirror with HIM trapped inside, and the mirror falls flat on its face',
    port: 'easy: mirror sprite (rise = a clipping frame), one blue-tinted copy of 3 hero frames for the reflection, shard sprite x 10 on paths',
    weak: 'the reflection is a blue tint over the hero (no own art); the mirror falling flat is a squash, not a rotation' }, function (full) {
    var T = T0({ name: 'LOOKING GLASS', rarity: 'epic', foe: 'urchin', trail: '#9FE8FF', gcols: [COL.pale, '#9FC8E8', COL.gold] }, full), c = T.c, f = T.f, cx = T.cx, MX = cx + 36, RISE = 160, IN = 300, OUT = 420, STR = 540, BRK = 580;
    T.charge(0, 200); T.palm(200, OUT);
    T.pose(OUT, STR, function (g) { var q = eo((g - OUT) / (STR - OUT)); return { anim: 'dash', tick: 0, x: lerp(HX, cx - 26, q) }; });
    T.pose(STR, 760, function (g) { var a = g - STR; return { anim: 'palm', tick: a < 50 ? 3 : 4, x: cx - 26, sx: a < 40 ? 1.12 : 1, sy: a < 40 ? 0.9 : 1 }; });
    T.home(760, 220, cx - 26);
    function refl(X, g) { if (g < IN || g >= BRK + 40) return; var inGlass = g < OUT, x = inGlass ? MX : g < STR ? lerp(MX, cx + 24, eo((g - OUT) / (STR - OUT))) : cx + 24, a = g - STR;
      var p = g < OUT ? { anim: 'idle', tick: Math.floor(g / 100) % 8 } : g < STR ? { anim: 'walkin', tick: Math.floor(g / 60) & 3 } : { anim: 'palm', tick: a < 50 ? 3 : 4 };
      if (g >= BRK && (Math.floor(g / 30) & 1)) return;
      E.fig(X, T.h, { anim: p.anim, tick: p.tick, x: x, flip: true, nw: 1, mode: inGlass ? 'tint:#5FD4FF:0.55' : 'tint:#9FE8FF:0.35', outline: inGlass ? null : '#C8F4FF', clipY: inGlass ? [130 - 60 + 2, 131] : undefined }); }
    c.fx.push({ type: 's4fn', g0: RISE, life: BRK - RISE, back: 1, fn: function (X, g) { mirror(X, MX, 62 * eo((g - RISE) / 140), g, g > STR); } });
    c.fx.push({ type: 's4fn', g0: IN, life: 400, fn: function (X, g) { refl(X, g); } });
    c.fx.push({ type: 'glint', g0: IN - 20, x: MX + 6, y: GY - 44, s: 7, life: 140, col: COL.pale });
    T.cam(STR - 100, 100);
    var shards = []; for (var i = 0; i < 10; i++) shards.push({ an: i / 10 * 6.283, r: 30 + (i % 3) * 4, s: 4 + (i % 2) * 2 });
    if (!full) {
      kill(T, STR, { dmg: 880, death: 'shatter', stop: 150, shake: 4, num: [-6, -10] });
      c.fx.push({ type: 's4fn', g0: BRK, life: 600, fn: function (X, g, a) { shards.forEach(function (s, i) { var t2 = a / 1000, vx = Math.cos(s.an) * 120, vy = Math.sin(s.an) * 90 - 120; var x = MX + vx * t2, y = GY - 26 + vy * t2 + 0.5 * 700 * t2 * t2; if (y > GY + 2) y = GY + 2; shard(X, x, y, s.an + a * 0.02, s.s); }); } });
      return fin(T, 1150, [100, 250, IN + 40, 470, STR, STR + 0.5, BRK + 30, 700, 900, 1050], 400);
    }
    hit(T, STR, { kb: 0, stop: 130, star: 12, shake: 3 });
    var HANG = 1000, SNAP = 1020, FIRE = 1050, GAP = 34, REF = FIRE + 10 * GAP + 30, TIP = REF + 160, LAND = TIP + 120;
    function spos(s, i, g) { var cxx = cx + 2, cyy = GY - 30; if (g < HANG) { var q = eo((g - BRK) / (HANG - BRK)); return { x: lerp(MX, cxx + Math.cos(s.an) * s.r, q), y: lerp(GY - 26, cyy + Math.sin(s.an) * s.r * 0.8, q), an: s.an + g * 0.01 }; }
      var ft = FIRE + i * GAP; if (g < ft) return { x: cxx + Math.cos(s.an + (g - HANG) * 0.002) * s.r, y: cyy + Math.sin(s.an + (g - HANG) * 0.002) * s.r * 0.8 + Math.sin(g / 80 + i), an: s.an + 1.6 };
      var q2 = clamp((g - ft) / 40, 0, 1), ang = s.an + (ft - HANG) * 0.002; return { x: lerp(cxx + Math.cos(ang) * s.r, cxx, q2), y: lerp(cyy + Math.sin(ang) * s.r * 0.8, cyy, q2), an: ang + 3.14, gone: q2 >= 1 }; }
    c.fx.push({ type: 's4fn', g0: BRK, life: REF - BRK, fn: function (X, g) { shards.forEach(function (s, i) { var p = spos(s, i, g); if (!p.gone) shard(X, p.x, p.y, p.an, s.s); }); } });
    for (var j = 0; j < 10; j++) c.fx.push({ type: 'star', g0: FIRE + j * GAP + 40, x: cx + 2 + ((j * 7) % 9) - 4, y: GY - 30 + ((j * 5) % 11) - 5, L: 5, col: '#C8F4FF', life: 70 });
    for (j = 0; j < 10; j += 3) hit(T, FIRE + j * GAP + 40, { kb: 0, star: 0, sparks: 4, stop: 30 });
    T.pose(980, SNAP + 140, function (g) { return g < SNAP ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX } : { anim: 'palm', tick: g < SNAP + 40 ? 3 : 4, x: HX }; });
    c.fx.push({ type: 's4fn', g0: SNAP, life: 120, fn: function (X) { X.fillStyle = COL.pale; pline(X, HX + 14, GY - 44, HX + 20, GY - 50, 1); pline(X, HX + 18, GY - 40, HX + 25, GY - 42, 1); } });
    T.own(REF, 5000, function (X, g) { if (g >= LAND) return; var sq = g < TIP ? 1 : 1 - 0.9 * ei((g - TIP) / (LAND - TIP)), h = R(54 * sq), top = GY - h;
      X.fillStyle = COL.ink; X.fillRect(cx - 16, top - 3, 33, h + 3); X.fillStyle = COL.gold; X.fillRect(cx - 15, top - 2, 31, h + 2); X.fillStyle = '#9FC8E8'; X.fillRect(cx - 13, top, 27, h);
      if (sq > 0.5) { E.fig(X, f.h, { anim: 'hit', tick: 2, x: f.x, y: R(GY - 2 - (1 - sq) * 20), flip: true, mode: 'tint:#5FD4FF:0.5', clipY: [130 - h + 2, 130] }); }
      X.fillStyle = '#C8F4FF'; for (var yy = 0; yy < h; yy += 1) { var xx = R(((g / 5) % 40) - 14 - yy * 0.5); if (xx > -13 && xx < 13) X.fillRect(cx + xx, top + yy, 1, 1); } });
    c.fx.push({ type: 'ring', g0: REF, x: cx, y: GY - 30, r0: 34, r1: 18, th: 2, col: '#C8F4FF', life: 160 });
    T.pose(SNAP + 140, 1e9, function (g) { return g < LAND + 100 ? { anim: 'palm', tick: 4, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((g - LAND - 100) / 60)), x: HX }; });
    kill(T, LAND, { dmg: 2600, death: 'sink', noFx: 1, stop: 170, shake: 5, star: 0, num: [-6, 0], size: 4 });
    c.fx.push({ type: 'dust', g0: LAND, x: cx - 14, y: GY, n: 8, dir: -1, seed: 5, life: 380 }); c.fx.push({ type: 'dust', g0: LAND, x: cx + 14, y: GY, n: 8, dir: 1, seed: 6, life: 380 });
    c.fx.push({ type: 's4fn', g0: LAND, life: 900, back: 1, fn: function (X, g, a) { X.fillStyle = COL.ink; X.fillRect(cx - 17, GY - 5, 35, 6); X.fillStyle = COL.goldD; X.fillRect(cx - 16, GY - 4, 33, 4); X.fillStyle = COL.gold; X.fillRect(cx - 16, GY - 4, 33, 1); } });
    return fin(T, LAND + 700, [100, IN + 40, 470, STR + 0.5, 640, 760, SNAP + 10, FIRE + 70, FIRE + 200, REF + 40, TIP + 60, LAND, LAND + 0.5, LAND + 300], REF + 60);
  });

  /* ================================================================ 6. RIGGER'S HAND (epic: the ship is the puppet) */
  K.reg('rigger', { name: 'RIGGER\'S HAND', rarity: 'epic', foe: 'cadet',
    idea: 'the ship is the puppet, not the foe: threads fly from his fingers to two barrels on the deck; they hop toward the foe like marionettes, one vaults him, and they clap him from both sides',
    ideaFull: 'NEW BEAT: the threads go over the rail into the sea; he hauls the ANCHOR up dripping, swings it over his head on the threads and drops it on the foe',
    port: 'easy: barrel and anchor sprites moved and rotated, threads = 2-3 stretched 1 px line images; the anchor swing is one rotation',
    weak: 'the threads are 1 px and thin at phone size; the barrels have no squash frames (a scale is used)' }, function (full) {
    var T = T0({ name: 'RIGGER\'S HAND', rarity: 'epic', foe: 'cadet', trail: COL.gold, gcols: [COL.pale, COL.gold, COL.goldD] }, full), c = T.c, f = T.f, cx = T.cx, SHOT = 200, CLAP = 640, HAND = { x: HX + 20, y: GY - 28 };
    var A0 = 200, B0 = 228;
    function hops(g, x0, x1, n, g0, g1, hgt) { if (g < g0) return { x: x0, y: GY, rot: 0, sq: 1 }; if (g >= g1) return { x: x1, y: GY, rot: 0, sq: 1 }; var q = (g - g0) / (g1 - g0) * n, k = Math.floor(q), u = q - k; return { x: lerp(x0, x1, (k + eo(u)) / n), y: GY - Math.sin(Math.PI * u) * hgt, rot: 0.25 * Math.sin(Math.PI * u) * (k & 1 ? 1 : -1), sq: u < 0.15 || u > 0.9 ? 0.85 : 1.05 }; }
    function bA(g) { if (g < 560) return hops(g, A0, cx + 22, 3, 260, 560, 8); if (g < CLAP) return { x: lerp(cx + 22, cx + 14, ei((g - 560) / (CLAP - 560))), y: GY, rot: -0.2, sq: 1 }; if (full || g < 900) return { x: cx + 14 + 4 * eo(Math.min(1, (g - CLAP) / 80)), y: GY, rot: 0, sq: 1 }; return hops(g, cx + 18, A0, 2, 900, 1100, 6); }
    function bB(g) { if (g < 560) return hops(g, B0, cx - 22, 2, 300, 560, 40); if (g < CLAP) return { x: lerp(cx - 22, cx - 16, ei((g - 560) / (CLAP - 560))), y: GY, rot: 0.2, sq: 1 }; if (full || g < 900) return { x: cx - 16 - 4 * eo(Math.min(1, (g - CLAP) / 80)), y: GY, rot: 0, sq: 1 }; return hops(g, cx - 20, B0, 3, 900, 1160, 18); }
    function anc(g) { if (!full || g < 900) return null; var hx = HAND.x, hy = HAND.y;
      if (g < 1060) { var q = eo((g - 900) / 160); return { x: lerp(226, 200, q), y: lerp(150, 70, q), rot: 0.3 * (1 - q) }; }
      if (g < 1300) { var q2 = (g - 1060) / 240, an = lerp(-0.3, -2.6, eo(q2)); return { x: hx + Math.cos(an) * 46 + 50 * (1 - q2), y: hy + Math.sin(an) * 30 + 10, rot: an + 1.57 }; }
      if (g < 1400) { var q3 = ei((g - 1300) / 100); return { x: lerp(hx - 40, cx + 2, eo((g - 1300) / 100)), y: lerp(hy - 30, GY - 4, q3), rot: lerp(-1, 0, q3) }; }
      return { x: cx + 2, y: GY - 4, rot: 0 }; }
    c.props = function (g) { var a = bA(g), b = bB(g), o = [{ k: 'barrel', x: a.x, y: a.y, rot: a.rot, sq: a.sq }, { k: 'barrel', x: b.x, y: b.y, rot: b.rot, sq: b.sq }]; return o; };
    c.lswing = function (g) { if (!full || g < 1400) return [0, 0, 0]; var a = (g - 1400) / 1000, s = Math.sin(a * 18) * 4 * Math.max(0, 1 - a * 1.6); return [s, -s, s]; };
    T.pose(0, SHOT, function (g) { return { anim: 'cast', tick: Math.min(2, Math.floor(g / 70)), x: HX }; });
    T.pose(SHOT, 2000, function (g) { var w = g > 260 && g < CLAP ? (Math.floor(g / 90) & 1) : 0, yank = Math.abs(g - CLAP) < 60 || (full && Math.abs(g - 1300) < 80); return { anim: 'cast', tick: yank ? 5 : 3 + w, x: HX - (yank ? 2 : 0), sx: yank ? 1.08 : 1, sy: yank ? 0.94 : 1 }; });
    function thread(X, x1, y1, g, g0, wob) { var q = clamp((g - g0) / 60, 0, 1), ex = lerp(HAND.x, x1, q), ey = lerp(HAND.y, y1, q), sag = 4 + Math.sin(g / 70 + wob) * 2;
      for (var i = 0; i < 2; i++) { var n = 12, lx = HAND.x, ly = HAND.y; for (var k = 1; k <= n; k++) { var t2 = k / n, nx = lerp(HAND.x, ex, t2), ny = lerp(HAND.y, ey, t2) + Math.sin(Math.PI * t2) * sag; X.fillStyle = i ? '#FFF0A8' : '#7A4A08'; pline(X, lx, ly + (i ? 0 : 1), nx, ny + (i ? 0 : 1), 1); lx = nx; ly = ny; } } }
    c.fx.push({ type: 's4fn', g0: SHOT, life: full ? 1300 : 760, fn: function (X, g) { var a = bA(g), b = bB(g); if (g < (full ? 900 : 900)) { thread(X, a.x, a.y - 22, g, SHOT, 0); thread(X, b.x, b.y - 22, g, SHOT + 20, 2); }
      var an = anc(g); if (an && g < 1400) { thread(X, an.x, an.y - 30, g, 860, 1); thread(X, an.x + 3, an.y - 30, g, 870, 3); } } });
    if (full) c.fx.push({ type: 's4fn', g0: 900, life: 1400, fn: function (X, g) { var an = anc(g); if (!an) return; if (g < 1060 && an.y > 100) { var clipH = R(an.y - 100); X.save(); X.beginPath(); X.rect(0, 0, W, 100); X.clip(); K.anchor(X, an.x, an.y, an.rot); X.restore(); } else K.anchor(X, an.x, an.y, an.rot);
      if (g < 1150) { X.fillStyle = '#9FE8FF'; for (var i = 0; i < 4; i++) px(X, an.x - 8 + i * 5, an.y + 4 + ((g / 20 + i * 7) % 14), 1, 2); } } });
    T.cam(CLAP - 100, 100);
    c.fx.push({ type: 'dust', g0: CLAP, x: cx - 16, y: GY, n: 5, dir: -1, seed: 3, life: 280 }); c.fx.push({ type: 'dust', g0: CLAP, x: cx + 14, y: GY, n: 5, dir: 1, seed: 4, life: 280 });
    if (!full) {
      kill(T, CLAP, { dmg: 760, death: 'star', launch: [40, -620, 12], stop: 140, shake: 4, num: [-6, -8] });
      return fin(T, 1300, [100, SHOT + 40, 330, 420, 520, CLAP - 20, CLAP + 0.5, 760, 950, 1100], CLAP + 0.5);
    }
    hit(T, CLAP, { kb: 0, stop: 120, star: 12, shake: 3 });
    splash(c, 900, 226, 100);
    kill(T, 1400, { dmg: 3100, death: 'shatter', stop: 180, shake: 7, size: 4 });
    B.boom(c, 1400, cx, GY - 4, { r: 40 });
    c.fx.push({ type: 'crack', g0: 1400, x: cx, n: 7, r: 40, seed: 12, life: 1000 });
    vict(T, 1650);
    return fin(T, 2100, [100, 330, 520, CLAP + 0.5, 800, 960, 1080, 1180, 1280, 1360, 1400, 1400.5, 1600, 1850], 1080);
  });
  function splash(c, g, x, y) { c.fx.push({ type: 'pillar', g0: g, x: x, base: y, w: 7, h: 30, life: 380, seed: g, cols: [COL.seaD, COL.sea, COL.seaL, COL.white] }); c.fx.push({ type: 'parts', g0: g, x: x, y: y - 4, n: 10, seed: g + 1, spd: [60, 160], ang: [-2.6, -0.5], grav: 500, life: 420, cols: [COL.seaL, COL.white], size: 1 }); }

  /* ================================================================ 7. LANTERN SHADE (epic: the shadow fights separately) */
  var SHC = '#0A0614', SHE = '#7A3FD0';
  K.reg('shade', { name: 'LANTERN SHADE', rarity: 'epic', foe: 'smuggler',
    idea: 'the hero never moves: his shadow peels off the deck, slides under the foe flat as a puddle, stands up BEHIND him as a black copy with white eyes and strikes, then slides home and lies down at his feet',
    ideaFull: 'NEW BEAT: the lanterns go out one by one; in the dark the shadow rises again twice as tall as the mast and brings its fist down; lights on, the foe is flat',
    port: 'medium: one black copy of each hero frame used (pre-made), squashed copies for the flat shadow; the 2x giant is a whole-number scale of the same copies',
    weak: 'the eyes are guessed onto the silhouette (2 white pixels); the flat sliding shadow is thin on the brown deck' }, function (full) {
    var T = T0({ name: 'LANTERN SHADE', rarity: 'epic', foe: 'smuggler', dx: 14, trail: '#C9A0FF', gcols: [COL.pale, SHE, '#C9A0FF'] }, full), c = T.c, f = T.f, cx = T.cx, PEEL = 220, ARR = 480, UP = 600, STR = 660, BACK = 780, HOME = 1000, BX = cx + 22;
    T.charge(0, PEEL); T.pose(PEEL, 2000, function (g) { return { anim: 'palm', tick: g < PEEL + 40 ? 3 : 4, x: HX }; });
    function shadowAt(g) { if (g < PEEL) return { x: HX, flat: 1, len: 1 + 0.6 * eo(g / PEEL) }; if (g < ARR) return { x: lerp(HX, BX, eo((g - PEEL) / (ARR - PEEL))), flat: 1, len: 1.6, slide: 1 }; if (g < UP) return { x: BX, rise: eo((g - ARR) / (UP - ARR)) }; if (g < BACK) return { x: BX, stand: 1 }; if (g < BACK + 80) return { x: BX, rise: 1 - eo((g - BACK) / 80) }; if (g < HOME) return { x: lerp(BX, HX, eo((g - BACK - 80) / (HOME - BACK - 80))), flat: 1, len: 1.6, slide: 1 }; return { x: HX, flat: 1, len: 1 }; }
    function eyes(X, x, y, s) { X.fillStyle = COL.white; X.fillRect(R(x - 6 * s), R(y - 47 * s), 2 * s, s); X.fillRect(R(x - 1 * s), R(y - 47 * s), 2 * s, s); }
    c.fx.push({ type: 's4fn', g0: 0, life: full ? BACK : 1400, back: 1, fn: function (X, g) { var s = shadowAt(full && g >= BACK ? BACK - 1 : g);
      if (s.flat) { E.fig(X, T.h, { anim: 'idle', tick: 0, x: R(s.x + (s.len - 1) * 10), y: GY + 1, flip: true, nw: 1, sx: s.len, sy: -0.28, mode: 'fill:' + SHC }); if (s.slide) { X.fillStyle = SHE; X.fillRect(R(s.x) - 18, GY + 3, 4, 1); X.fillRect(R(s.x) - 26, GY + 5, 3, 1); } return; }
      var a = g - STR, p = s.rise !== undefined ? { anim: 'crouch', tick: 3 } : a < 0 ? { anim: 'idle', tick: 0 } : { anim: 'flurry_c', tick: a < 60 ? 0 : a < 120 ? 1 : 2 }, sy = s.rise !== undefined ? lerp(-0.28, 1, s.rise) : 1, x = s.x - (a >= 0 && a < 120 ? 6 : 0);
      E.fig(X, T.h, { anim: p.anim, tick: p.tick, x: x, flip: true, nw: 1, sy: sy, mode: 'fill:' + SHC, outline: SHE }); if (sy > 0.9) eyes(X, x, GY, 1); } });
    T.cam(STR - 100, 100);
    if (!full) {
      kill(T, STR, { dmg: 640, death: 'split', stop: 130, shake: 3, col: '#C9A0FF', num: [-2, -8] });
      return fin(T, 1300, [100, PEEL + 60, 350, ARR, 540, UP + 20, STR + 0.5, BACK + 40, 900, 1100], 540);
    }
    hit(T, STR, { kb: 0, stop: 120, star: 10, shake: 2, col: '#C9A0FF' });
    var OFF = [860, 920, 980], RISE2 = 1040, SLAM = 1260, ON = 1340;
    c.lit = function (g) { if (g >= ON && g < ON + 70) return [2, 2, 2]; return [g < OFF[0] || g >= ON ? 1 : 0, g < OFF[1] || g >= ON ? 1 : 0, g < OFF[2] || g >= ON ? 1 : 0]; };
    OFF.forEach(function (g, i) { c.fx.push({ type: 'puff', g0: g, x: K.LX[i], y: 92, n: 4, r: 6, seed: i + 3, life: 260 }); });
    c.dim = function (g) { return g < OFF[0] ? 0 : g < OFF[1] ? 0.25 : g < OFF[2] ? 0.45 : g < ON ? 0.7 : 0; };
    c.fx.push({ type: 's4fn', g0: RISE2, life: ON - RISE2 - 1, fn: function (X, g) { var a = g - RISE2, rise = eo(clamp(a / 160, 0, 1)), st = g - (SLAM - 120), p = st < 0 ? { anim: 'crouch', tick: 3 } : { anim: 'downslash', tick: st < 60 ? 1 : st < 120 ? 2 : 3 }, x = cx + 44;
      E.fig(X, T.h, { anim: p.anim, tick: p.tick, x: x, y: GY + 2, flip: true, nw: 1, sx: 2, sy: 2 * rise, mode: 'fill:' + SHC, outline: SHE }); if (rise > 0.95) eyes(X, x, GY + 2, 2); } });
    c.fx.push({ type: 's4fn', g0: BACK, life: 1400, back: 1, fn: function (X, g) { if (g > ON) E.fig(X, T.h, { anim: 'idle', tick: 0, x: HX, y: GY + 1, flip: true, nw: 1, sy: -0.28, mode: 'fill:' + SHC }); } });
    T.own(SLAM, 5000, function (X, g) { if (g < ON) { E.fig(X, f.h, { anim: 'hit', tick: 2, x: f.x, flip: true, sy: 0.3, sx: 1.4 }); return; } var a = g - ON; if (a > 500) return; E.fig(X, f.h, { anim: 'hit', tick: 2, x: f.x + a * 0.02, y: GY - R(a * 0.06), flip: true, sy: lerp(0.3, 0.12, a / 500), sx: 1.4, rot: a * 0.002 }); });
    kill(T, SLAM, { dmg: 2200, death: 'sink', noFx: 1, stop: 170, shake: 7, star: 16, size: 4, num: [-4, -20] });
    B.boom(c, SLAM, cx, GY - 4, { r: 36, cols: [SHE, '#C9A0FF'] });
    vict(T, ON + 100);
    return fin(T, ON + 700, [100, 350, UP + 20, STR + 0.5, 900, 1000, RISE2 + 100, SLAM - 80, SLAM, SLAM + 0.5, ON + 20, ON + 300], SLAM - 60);
  });

  /* ================================================================ 8. DEADWEIGHT (legendary: gravity; the scene turns violet) */
  K.reg('weight', { name: 'DEADWEIGHT', rarity: 'legendary', foe: 'bruiser',
    idea: 'gravity you can see: violet weight-lines rain on one spot, three pulses press the foe flatter (the deck bows in a deeper V each time, the lantern flames point DOWN), then the deck breaks and he drops through',
    ideaFull: 'NEW BEAT: he turns his palm up: gravity flips (flames point UP, splinters rise), the foe falls UP out of the hole and off the top of the screen; silence; he comes back down as a meteor on the mended deck',
    port: 'easy: weight lines = a scrolling strip sprite, squash = 3 pre-made foe frames, the V sag = 3 deck-sag images, hole = one sprite; violet deck = one pre-made palette',
    weak: 'the squash uses a non-whole scale of the foe sprite (pixels stretch); the meteor is a small tumbling sprite with a trail' }, function (full) {
    var T = T0({ name: 'DEADWEIGHT', rarity: 'legendary', foe: 'bruiser', trail: '#C9A0FF', gcols: [COL.pale, '#C9A0FF', COL.vio] }, full), c = T.c, f = T.f, cx = T.cx, CH = 260, P = [330, 450, 570], BRK = 700, FLIP = 950, OUTT = 1150, MET = 1380, LAND = 1500;
    T.charge(0, CH);
    T.pose(CH, BRK + 200, function (g) { var a = g - CH, k = P.filter(function (p) { return g >= p; }).length; var pulse = P.some(function (p) { return g >= p && g - p < 50; }); return { anim: 'palm', tick: a < 40 ? 2 : 4, x: HX + 2, y: GY + (pulse ? 1 : 0), sy: pulse ? 0.9 : a < 40 ? 1.05 : 0.95, sx: pulse ? 1.08 : 1, outline: pulse ? '#C9A0FF' : null }; });
    T.bgAt(CH, full ? LAND + 60 : BRK + 300, 's4grav');
    c.flame = function (g) { return g >= CH && g < FLIP ? 'down' : g >= FLIP && g < MET ? 'up' : 0; };
    c.fx.push({ type: 'vspeed', g0: CH, x0: cx - 18, x1: cx + 18, n: 14, seed: 7, life: BRK - CH + 60, col: '#C9A0FF', dir: 1 });
    function sag(g) { var k = P.filter(function (p) { return g >= p; }).length; return g >= BRK ? 0 : [0, 2, 4, 7][k]; }
    function sq(g) { var k = P.filter(function (p) { return g >= p; }).length, last = k ? P[k - 1] : 0, bump = k && g - last < 60 ? 0.06 : 0; return [1, 0.84, 0.7, 0.56][k] - bump; }
    c.fx.push({ type: 's4fn', g0: CH, life: (full ? 1300 : 1100) - CH, back: 1, fn: function (X, g) { var d = sag(g); if (d) { X.fillStyle = '#100820'; pline(X, cx - 34, GY, cx, GY + d, 2); pline(X, cx, GY + d, cx + 34, GY, 2); X.fillStyle = '#46307A'; pline(X, cx - 34, GY - 1, cx, GY + d - 1, 1); pline(X, cx, GY + d - 1, cx + 34, GY - 1, 1); }
      if (g >= BRK && (!full || g < 1300)) { X.fillStyle = COL.blk; for (var dy = -3; dy <= 3; dy++) { var w = R(20 * Math.sqrt(1 - dy * dy / 12)); X.fillRect(cx - w, GY + 1 + dy, 2 * w + 1, 1); } X.fillStyle = COL.woodL; [-18, -10, -2, 7, 15].forEach(function (o, i) { X.fillRect(cx + o, GY - 2 - (i & 1) * 2, 2, 3 + (i & 1) * 2); }); } } });
    P.forEach(function (p, i) { hit(T, p, { kb: 0, stop: 60 + i * 20, star: 0, sparks: 0, shake: 1 + i, dir: 'y' }); c.fx.push({ type: 'ring', g0: p, x: cx, y: GY, r0: 6, r1: 26 + i * 6, th: 2, sq: 0.25, col: '#C9A0FF', life: 220 }); c.fx.push({ type: 'dust', g0: p, x: cx, y: GY, n: 4 + i * 2, dir: i & 1 ? 1 : -1, seed: p, life: 300 }); });
    function foeY(g) { if (g < BRK) return GY; if (g < FLIP || !full) return GY + 70 * ei(Math.min(1, (g - BRK) / 160)); if (g < OUTT) return lerp(GY + 70, -80, eo((g - FLIP) / (OUTT - FLIP))); if (g < MET) return -80; return lerp(-60, GY, ei((g - MET) / (LAND - MET))); }
    T.own(P[0], full ? LAND : 5000, function (X, g) { var y = foeY(g); if (g < BRK) { var s = sq(g); E.fig(X, f.h, { anim: 'hit', tick: 2, x: f.x, y: GY + sag(g), flip: true, sy: s, sx: 1 + (1 - s) * 0.6 }); return; }
      if (g >= MET) { E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 50) & 3, x: f.x, y: R(y), flip: true }); return; }
      var clip = [0, clamp(R(GY + 2 - y + 130), 0, 150)]; if (clip[1] <= 2 || y < -70) return; E.fig(X, f.h, { anim: g < FLIP ? 'hurt_air' : 'tumble', tick: g < FLIP ? 2 : Math.floor(g / 50) & 3, x: f.x, y: R(y), flip: true, clipY: clip }); });
    c.fx.push({ type: 'debris', g0: BRK, x: cx, y: GY - 4, n: 16, seed: 3, spd: [120, 260], ang: [-2.6, -0.5], grav: 900, life: 620, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
    if (!full) {
      kill(T, BRK, { dmg: 1600, death: 'sink', noFx: 1, stop: 160, shake: 6, star: 0, sparks: 0, num: [-6, -10] });
      idleFrom(T, BRK + 200);
      return fin(T, 1300, [100, CH + 20, P[0], P[1] + 10, P[2] + 10, BRK - 20, BRK, BRK + 0.5, BRK + 120, 1000, 1200], P[1] + 30);
    }
    hit(T, BRK, { kb: 0, stop: 150, star: 0, sparks: 0, shake: 6, dir: 'y' });
    T.pose(BRK + 200, FLIP, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    T.pose(FLIP - 60, MET, function (g) { var a = g - FLIP; return a < 0 ? { anim: 'crouch', tick: 0, x: HX } : { anim: 'cast', tick: a < 60 ? 4 : 5, x: HX, y: GY - (a < 120 ? R(4 * Math.sin(a / 120 * Math.PI)) : 0) }; });
    c.fx.push({ type: 's4fn', g0: FLIP, life: MET - FLIP, fn: function (X, g, a) { var rr = rng(9); for (var i = 0; i < 18; i++) { var x0 = cx - 30 + rr() * 60, sp = 40 + rr() * 80, y = GY - 2 - (a / 1000) * sp * (1 + a / 400); if (y < -4) continue; X.fillStyle = [COL.woodL, COL.wood, COL.gold][i % 3]; X.fillRect(R(x0), R(y), 2, i % 3 === 2 ? 2 : 1); } } });
    c.fx.push({ type: 'vspeed', g0: FLIP, x0: cx - 18, x1: cx + 18, n: 12, seed: 8, life: 260, col: '#C9A0FF', dir: -1 });
    c.fx.push({ type: 's4fn', g0: 1280, life: 60, back: 1, fn: function (X, g, a) { X.fillStyle = COL.woodL; X.fillRect(cx - 20, GY - 1, 41, 1); } });
    c.fx.push({ type: 's4fn', g0: MET, life: LAND - MET, fn: function (X, g) { var y = foeY(g); for (var i = 1; i < 6; i++) { X.fillStyle = i < 3 ? COL.pale : '#C9A0FF'; disc(X, cx + 4, y - 34 - i * 10, Math.max(1, 6 - i), i < 4 ? 1 : 0.5); } } });
    T.pose(MET - 40, 1e9, function (g) { return g < LAND + 60 ? { anim: 'palm', tick: 4, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((g - LAND - 60) / 60)), x: HX }; });
    kill(T, LAND, { dmg: 4800, death: 'shatter', stop: 200, shake: 8, size: 4, count: 260, countFrom: 1000, pow: 1.3 });
    B.boom(c, LAND, cx, GY - 4, { r: 46, cols: ['#C9A0FF', COL.pale] });
    c.fx.push({ type: 'crack', g0: LAND, x: cx, n: 8, r: 46, seed: 4, life: 1000, col: COL.woodD });
    return fin(T, LAND + 800, [100, P[0], P[2] + 10, BRK + 0.5, BRK + 120, FLIP + 40, FLIP + 120, 1100, 1250, MET + 50, LAND - 20, LAND + 0.5, LAND + 150, LAND + 500], LAND - 25);
  });
})();
