/* S3 ELEMENT FRUITS, part A: LIVE WIRE (storm), FORGE FLOOR (magma), BLACK ICE (frost), BILGE FLOOD (tide), HOURGLASS (sand).
   Every element changes the DECK for a second (puddles that conduct, glowing seams, an ice sheet with reflections, a flooded deck, a sand drift).
   Each: short + full form (full = the short + a NEW BEAT). No weapon in the hand: fruit casts use palm / nw poses. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, rng = E.rng, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, dith = E.dith, px = E.px;
  var K = window.S3, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;

  /* ---------------------------------------------------------------- shared helpers (also used by part B via K.ex) */
  function jag(X, x0, y0, x1, y1, seed, amp, w, col, deep) { var rb = rng(seed), n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7)), pts = [[x0, y0]], i;
    for (i = 1; i < n; i++) { var q = i / n; pts.push([lerp(x0, x1, q) + (rb() - 0.5) * amp, lerp(y0, y1, q) + (rb() - 0.5) * amp]); } pts.push([x1, y1]);
    if (deep) { X.fillStyle = deep; for (i = 0; i < n; i++) pline(X, pts[i][0] + 1, pts[i][1] + 1, pts[i + 1][0] + 1, pts[i + 1][1] + 1, w); }
    X.fillStyle = col; for (i = 0; i < n; i++) pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w); }
  function eFill(X, x, y, rx, ry, col, lv) { x = R(x); y = R(y); for (var dy = -ry; dy <= ry; dy++) { var w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - dy * dy / ((ry + 0.5) * (ry + 0.5))))); X.fillStyle = col; if (!lv || lv >= 1) X.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) X.fillRect(x + dx, y + dy, 1, 1); } }
  function cast(T, g0, d, col, x) { x = x === undefined ? HX : x; T.c.fx.push({ type: 'gather', g0: g0, x: x + 16, y: GY - 30, r: 40, n: 28, seed: g0 + 3, life: d, cols: [COL.pale, col, col] });
    T.pose(g0, g0 + d, function (g) { var a = g - g0; return { anim: 'palm', tick: Math.min(2, Math.floor(a / 100)), x: x - 1 + ((Math.floor(a / 33) & 1) && a > d * 0.4 ? 1 : 0), nw: 1, outline: a > d * 0.55 && (Math.floor(a / 50) & 1) ? col : null }; }); }
  function pose(T, g0, g1, an, tk, x, extra) { T.pose(g0, g1, function (g) { var p = { anim: an, tick: typeof tk === 'function' ? tk(g) : tk, x: x === undefined ? HX : (typeof x === 'function' ? x(g) : x), nw: 1 }; if (extra) { var e = extra(g); for (var k in e) p[k] = e[k]; } return p; }); }
  function flick(g, col, per) { return (Math.floor(g / (per || 50)) & 1) ? col : null; }
  function bodyOf(f, g) { var p = f.posAt(g); return { x: p.x + 6, y: p.y - 30, top: p.y - 60, feet: p.y }; }
  // PAL additions at run time (pre-made palettes in the port: one background image each)
  E.PAL.dune = { sky: '#7A4A20', sky2: '#9A6028', sky3: '#C08434', sea: '#8A6A3A', seaL: '#E8C890', rail: '#3A2410', post: '#6A4422', railL: '#9A6A34', under: '#4A2E14', deck: '#8A5E30', deckL: '#B08040', deckD: '#5A3A18', star: '#FFE8B0' };
  E.PAL.dark = { sky: '#05060F', sky2: '#080A1A', sky3: '#0C1024', sea: '#0A1428', seaL: '#18284A', rail: '#140C0A', post: '#1E1410', railL: '#2A1C14', under: '#140C0A', deck: '#1E1410', deckL: '#2A1C14', deckD: '#100A08', star: '#3A3A5A' };
  K.ex = { jag: jag, eFill: eFill, cast: cast, pose: pose, flick: flick, bodyOf: bodyOf };

  /* ================================================================ A. LIVE WIRE (storm, epic): puddles that conduct */
  var YEL = '#FFE860', YELD = '#8A7AD0';
  function puddle(X, x, y, rx, ry, lit, g, seed) {
    eFill(X, x, y, rx, ry, lit ? (Math.floor(g / 50 + seed) & 1 ? YEL : '#FFB03C') : '#1B4E8A');
    X.fillStyle = lit ? COL.white : '#2FA4C8'; X.fillRect(R(x - rx + 2), R(y - ry), Math.max(1, rx * 2 - 3), 1);
    X.fillStyle = lit ? COL.gold : '#9FE8FF'; X.fillRect(R(x - rx / 2), R(y), 2, 1); X.fillRect(R(x + rx / 3), R(y + ry - 1), 1, 1);
    if (lit) jag(X, x - rx + 1, y, x + rx - 1, y, Math.floor(g / 33) + seed, 3, 1, COL.white);
  }
  K.reg('wire', { name: 'LIVE WIRE', rarity: 'epic', element: 'storm', foe: 'smuggler',
    idea: 'puddles that conduct: the palm slaps the deck and four puddles splash out in a line (small, small, bigger, BIG under the foe); one spark drops in and runs puddle to puddle like a fuse, faster each jump, and he lights up from the feet',
    ideaFull: 'NEW BEAT: the charge does not stop in him: it climbs out of his head into the sky, a black cloud gathers over him, the hero lifts his arm and drops it: the bolt comes back down, every puddle and lantern on deck bursts white',
    port: 'easy: puddle sprites (dark / lit, 2 frames), a jagged arc sheet (4 frames), a cloud sprite scaled by whole steps, lantern burst = sprite swap; the x-ray frame needs pre-made dark silhouettes of the two figures',
    weak: 'the spark between puddles is thin at phone size; the x-ray frame is one 34 ms frame, a still can miss it' }, function (full) {
    var T = T0({ name: 'LIVE WIRE', rarity: 'epic', foe: 'smuggler', dx: 30, trail: YEL }, full), c = T.c, f = T.f, cx = T.cx;
    var PS = [{ x: HX + 24, rx: 7, ry: 2, g: 300 }, { x: HX + 44, rx: 8, ry: 3, g: 335 }, { x: HX + 64, rx: 9, ry: 3, g: 370 }, { x: cx, rx: 16, ry: 4, g: 410 }], AR = [470, 525, 565, 595], DRY = full ? 1450 : 980, BOLT = 1080;
    PS.forEach(function (p, i) { c.fx.push({ type: 'parts', g0: p.g, x: p.x, y: GY + 1, n: 4 + i * 2, seed: 40 + i, spd: [50, 110 + i * 20], ang: [-2.8, -0.4], grav: 600, life: 260, cols: ['#9FE8FF', '#2FA4C8', COL.white], size: 1 }); });
    cast(T, 0, 260, YEL);
    pose(T, 260, 600, 'palm', 7, HX + 2, function (g) { return { outline: flick(g, YEL, 40) }; });
    pose(T, 600, 3000, 'palm', 6, HX + 2);
    c.shakes.push({ g: 260, amp: 2, dur: 100, dir: 'xy' });
    f.pose = function (g) { var end = full ? BOLT : 660; if (g >= AR[3] && g < end) return { anim: 'hit', tick: 1 + (Math.floor(g / 50) & 1), keep: 1, dx: (Math.floor(g / 33) & 1) ? 1 : -1 }; return null; };
    function litAt(i, g) { return g >= AR[i] && g < DRY + i * 40; }
    c.paint = function (X, g, t, layer) {
      if (layer === 'back') { PS.forEach(function (p, i) { if (g < p.g) return; var grow = eo((g - p.g) / 60), dried = g > DRY + 200 + i * 40 ? 1 - clamp((g - DRY - 200 - i * 40) / 300, 0, 1) : 1; if (dried <= 0) return;
          var lit = litAt(i, g) || (full && g >= BOLT && g < BOLT + 160);
          puddle(X, p.x, GY + 2, Math.max(1, R(p.rx * grow * dried)), Math.max(0, R(p.ry * grow)), lit, g, i); }); }
      if (layer === 'front') {
        if (g >= 430 && g < AR[0]) { var q = (g - 430) / (AR[0] - 430); X.fillStyle = COL.white; px(X, lerp(HX + 16, PS[0].x, q), lerp(GY - 30, GY + 1, q * q), 2, 2); X.fillStyle = YEL; pline(X, HX + 16, GY - 30, lerp(HX + 16, PS[0].x, q), lerp(GY - 30, GY + 1, q * q), 1); }
        for (var i = 0; i < 3; i++) { if (g < AR[i] || g >= AR[i + 1] + 30) continue; var u = clamp((g - AR[i]) / (AR[i + 1] - AR[i]), 0, 1), x0 = PS[i].x, x1 = lerp(PS[i].x, PS[i + 1].x, u), hump = 8 + i * 3;
          for (var k = 0; k < 2; k++) jag(X, x0, GY + 1, x1, GY + 1 - hump * Math.sin(Math.PI * u) * (k ? 0.5 : 1), Math.floor(g / 33) * 3 + i + k * 7, 5, k ? 1 : 2, k ? COL.white : YEL, k ? null : YELD);
          X.fillStyle = COL.white; px(X, x1 - 1, GY - hump * Math.sin(Math.PI * u), 3, 3); }
        var buzzEnd = full ? BOLT : 660; if (g >= AR[3] && g < buzzEnd) { var b = bodyOf(f, g); for (var j = 0; j < 3; j++) { var rb = rng(Math.floor(g / 33) * 5 + j), y0 = b.feet - rb() * 10, y1 = b.top + rb() * 20; jag(X, b.x - 12 + rb() * 24, y0, b.x - 12 + rb() * 24, y1, Math.floor(g / 33) + j * 11, 8, 1, j ? YEL : COL.white, YELD); } }
        if (full && g >= 700 && g < BOLT) { var b2 = bodyOf(f, g), up = clamp((g - 700) / 120, 0, 1); jag(X, b2.x, b2.top, b2.x + 4, lerp(b2.top, 14, up), Math.floor(g / 33) + 9, 7, 1, YEL, YELD); }
        if (full && g >= 760 && g < BOLT + 500) { var rr = g < BOLT ? 6 + 16 * eo((g - 760) / 260) : 22 * (1 - eo((g - BOLT - 200) / 300)); if (rr > 1) { var cxx = cx, cyy = 16, rc = rng(4);
            for (var n = 0; n < 6; n++) { var ox = (rc() - 0.5) * rr * 2.4, oy = (rc() - 0.5) * rr * 0.5, r0 = rr * (0.45 + rc() * 0.35); X.fillStyle = '#14141E'; disc(X, cxx + ox, cyy + oy + 2, r0, 1); X.fillStyle = '#34344E'; disc(X, cxx + ox, cyy + oy, r0 - 1, 1); X.fillStyle = '#4A4A6A'; X.fillRect(R(cxx + ox - r0 / 2), R(cyy + oy - r0 + 1), R(r0), 1); }
            if (g < BOLT && (Math.floor(g / 90) & 1)) jag(X, cxx - rr, cyy + 2, cxx + rr * 0.6, cyy - 2, Math.floor(g / 90), 4, 1, YEL); } }
      } };
    if (!full) {
      kill(T, 660, { dmg: 420, death: 'shatter', col: YEL, stop: 120, shake: 5, sparkCols: [YEL, COL.white, '#9FE8FF'] });
      c.fx.push({ type: 'puff', g0: DRY + 100, x: PS[3].x, y: GY - 4, n: 6, r: 12, seed: 8, life: 420, cols: [COL.smokeL, '#C8D0E0'] });
      return fin(T, 1250, [120, 250, 300, 380, 450, AR[0] + 20, AR[1] + 20, AR[2] + 15, AR[3] + 10, AR[3] + 24, 660, 660.5, 800, 1050], AR[2] + 25);
    }
    hit(T, AR[3], { dmg: 180, size: 2, kb: 0, stop: 60, shake: 2, star: 0, sparks: 8, white: 0, sparkCols: [YEL, COL.white] });
    pose(T, 700, BOLT - 20, 'downslash', 0, HX + 2, function (g) { return { outline: flick(g, YEL, 45) }; });
    pose(T, BOLT - 20, 3000, 'palm', 7, HX + 2);
    c.fx.push({ type: 'gather', g0: 760, x: HX - 2, y: GY - 64, r: 26, n: 20, seed: 6, life: 300, cols: [COL.pale, YEL, YEL] });
    c.fx.push({ type: 'bolt', g0: BOLT - 10, x: cx, y: GY - 20, top: 18, seed: 5, life: 220, col: COL.white, deep: YEL, w: 5 });
    c.flashes.push({ g0: BOLT, dur: 50, kind: 'invert', col: YEL });
    c.lit = function (g) { if (g >= BOLT && g < BOLT + 70) return [2, 2, 2]; if (g >= BOLT + 70) return [0, 0, 0]; return [1, 1, 1]; };
    K.LX.forEach(function (lx, i) { c.fx.push({ type: 'parts', g0: BOLT + 70, x: lx, y: 97, n: 8, seed: 70 + i, spd: [40, 120], ang: [-3, 0], grav: 400, life: 400, cols: [YEL, COL.white, COL.fire], size: 1 }); c.fx.push({ type: 'puff', g0: BOLT + 90, x: lx, y: 95, n: 4, r: 8, seed: 80 + i, life: 380 }); });
    T.bgAt(760, BOLT + 380, 'storm');
    kill(T, BOLT, { dmg: 1260, death: 'shatter', col: YEL, stop: 170, shake: 8, sparkCols: [YEL, COL.white, '#9FE8FF'], size: 4 });
    c.fx.push({ type: 'crack', g0: BOLT, x: cx, n: 7, r: 40, seed: 3, life: 900, glow: YEL });
    return fin(T, 1750, [120, 300, AR[1] + 20, AR[3] + 10, 700, 760, 820, 950, BOLT - 30, BOLT + 0.2, BOLT + 0.6, BOLT + 120, 1400], BOLT + 0.6);
  });

  /* ================================================================ B. FORGE FLOOR (magma, legendary): the seams of the deck glow */
  var LAVA = ['#7A1622', '#E8402C', '#FF8A2C', '#FFD23C'], OBS = '#2A1C26';
  var SEAMS = [124, 131, 138];
  function seams(X, x0, x1, g, heat) { if (x1 <= x0) return; SEAMS.forEach(function (y, i) { X.fillStyle = heat > 0.66 ? LAVA[2] : heat > 0.33 ? LAVA[1] : LAVA[0]; X.fillRect(R(x0), y, R(x1 - x0), 1);
      if (heat > 0.66) { X.fillStyle = LAVA[3]; for (var x = R(x0) + ((i * 5 + Math.floor(g / 60)) % 9); x < x1; x += 9) X.fillRect(x, y, 2, 1); } }); }
  function lavaHole(X, x, r, g, crust) { var ry = Math.max(1, R(r / 4.5)), rc = rng(3);
    eFill(X, x, GY + 2, r + 2, ry + 1, crust ? '#4A3040' : COL.woodD);
    eFill(X, x, GY + 2, r, ry, crust ? OBS : LAVA[1]); eFill(X, x, GY + 1, r - 3, Math.max(0, ry - 1), crust ? OBS : LAVA[2]);
    for (var i = 0; i < 7; i++) { var bx = x + (rc() - 0.5) * r * 1.6, by = GY + 2 + (rc() - 0.5) * ry, ph = (g / 90 + i * 1.7) % 3; X.fillStyle = crust ? (i & 1 ? LAVA[1] : '#4A3040') : LAVA[3]; if (crust) X.fillRect(R(bx), R(by), 3, 1); else if (ph < 2) X.fillRect(R(bx), R(by - ph), ph < 1 ? 2 : 3, ph < 1 ? 1 : 2); }
    X.fillStyle = crust ? '#4A3040' : LAVA[3]; X.fillRect(R(x - r + 3), GY + 2 - ry, R(r * 1.2), 1); }
  K.reg('forge', { name: 'FORGE FLOOR', rarity: 'legendary', element: 'magma', foe: 'cadet',
    idea: 'the deck itself is the weapon: a stomp, and the seams BETWEEN the planks glow orange, racing toward him; the planks under his feet give way to a pool of lava and he sinks out of sight; coins bubble up',
    ideaFull: 'NEW BEAT: the lava cools round his waist into black stone; the hero WALKS over, taps the statue with one finger, turns his back and walks away; cracks of orange light spread, and it blows behind him',
    port: 'easy: glowing seam strips are 3 line sprites per heat step; the lava hole = 2-frame sprite; the statue needs one dark silhouette copy of one foe frame + a crack overlay sheet',
    weak: 'the seams are 1 px lines: they read as glow on the deck only in motion; the short form ends with nothing left of him to see (coins only)' }, function (full) {
    var T = T0({ name: 'FORGE FLOOR', rarity: 'legendary', foe: 'cadet', dx: 26, trail: COL.orange }, full), c = T.c, f = T.f, cx = T.cx;
    var ST = 220, OPEN = 430, SINK = 480;
    T.pose(0, ST, function (g) { return B.hop(g, 0, ST, HX, HX + 4, 14, GY, GY, COL.orange); });
    pose(T, ST, ST + 90, 'land', function (g) { return g < ST + 50 ? 0 : 2; }, HX + 4, function (g) { return { sx: g < ST + 50 ? 1.14 : 1, sy: g < ST + 50 ? 0.86 : 1 }; });
    pose(T, ST + 90, 3000, 'palm', 6, HX + 4, function (g) { return { outline: g < SINK + 200 ? flick(g, COL.orange, 60) : null }; });
    c.fx.push({ type: 'gather', g0: 0, x: HX + 4, y: GY - 8, r: 30, n: 20, seed: 9, life: ST, cols: [COL.fire, COL.orange, COL.red] });
    c.fx.push({ type: 'crack', g0: ST, x: HX + 4, n: 6, r: 26, seed: 4, life: 1400, glow: COL.orange }); c.fx.push({ type: 'ring', g0: ST, x: HX + 4, y: GY, r0: 4, r1: 40, th: 3, sq: 0.25, col: COL.orange, col2: COL.dust, life: 300 });
    c.shakes.push({ g: ST, amp: 4, dur: 160, dir: 'xy' }); c.stop(ST, 60);
    for (var i = 0; i < 6; i++) c.fx.push({ type: 'parts', g0: ST + 40 + i * 40, x: HX + 20 + i * 12, y: GY - 2, n: 3, seed: 60 + i, spd: [20, 50], ang: [-1.9, -1.2], grav: -30, life: 500, cols: [COL.fire, COL.orange], size: 1 });
    var HR = full ? 3000 : 1250;
    function heat(g) { if (g < ST) return 0; var cool = full ? (g > 700 ? 1 - clamp((g - 700) / 300, 0, 0.8) : 1) : (g > 950 ? 1 - clamp((g - 950) / 300, 0, 0.9) : 1); return cool; }
    var STAT = 720, TAP = 1060, BOOM = 1330;
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= ST) { var fr = lerp(HX + 4, cx + 30, eo((g - ST) / (OPEN - ST))); seams(X, HX + 4, fr, g, heat(g)); if (g < OPEN + 40) { X.fillStyle = COL.white; SEAMS.forEach(function (y) { X.fillRect(R(fr) - 2, y, 3, 1); }); } }
      if (layer === 'back' && g >= OPEN && !(full && g >= BOOM)) { var r = R(22 * eo((g - OPEN) / 60)); if (r > 1) lavaHole(X, cx - 4, r, g, full && g >= STAT ? clamp((g - STAT) / 80, 0, 1) : (!full && g > 1000 ? 1 : 0)); }
      if (layer === 'front' && full && g >= STAT && g < BOOM) { var p = f.posAt(g), b = bodyOf(f, g), climb = R(66 * eo((g - STAT) / 120));
        X.save(); X.beginPath(); X.rect(-10, b.feet - climb, W + 20, climb + 4); X.clip();
        E.fig(X, f.h, { anim: 'hit', tick: 2, x: p.x - 1, y: p.y - 1, flip: true, mode: 'fill:#8A6A88' }); E.fig(X, f.h, { anim: 'hit', tick: 2, x: p.x, y: p.y, flip: true, mode: 'fill:' + OBS, outline: g >= TAP && (Math.floor(g / 40) & 1) ? COL.orange : null });
        X.restore(); if (climb < 66) { X.fillStyle = LAVA[3]; X.fillRect(R(b.x - 12), b.feet - climb, 22, 1); X.fillStyle = LAVA[2]; X.fillRect(R(b.x - 10), b.feet - climb + 1, 18, 1); }
        var n = g < TAP ? 0 : Math.min(7, 1 + Math.floor((g - TAP) / 36)), rc2 = rng(12);
        for (var j = 0; j < n; j++) { var sx0 = b.x - 2 + (rc2() - 0.5) * 6, sy0 = b.y - 4 + (rc2() - 0.5) * 10; jag(X, sx0, sy0, sx0 + (rc2() - 0.5) * 30, sy0 + (rc2() - 0.5) * 44, j + 1, 5, j === n - 1 ? 2 : 1, j === n - 1 ? COL.white : LAVA[3], LAVA[1]); } }
    };
    if (!full) {
      kill(T, SINK, { dmg: 3600, death: 'sink', col: COL.orange, stop: 150, shake: 6, star: 0, num: [0, -6] }); f.death.hold = 0;
      c.fx.push({ type: 'parts', g0: SINK, x: cx, y: GY - 2, n: 14, seed: 21, spd: [80, 200], ang: [-2.6, -0.5], grav: 700, life: 500, cols: LAVA, size: 2 });
      c.fx.push({ type: 'ring', g0: 820, x: cx, y: GY - 2, r0: 2, r1: 14, th: 2, sq: 0.5, col: LAVA[3], life: 200 });
      c.fx.push({ type: 'parts', g0: 830, x: cx, y: GY - 4, n: 6, seed: 22, spd: [90, 160], ang: [-2.2, -0.9], grav: 600, life: 520, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
      c.fx.push({ type: 'puff', g0: 1000, x: cx, y: GY - 4, n: 6, r: 12, seed: 23, life: 400 });
      T.bgAt(OPEN, OPEN + 400, 'ember');
      return fin(T, 1300, [100, ST, ST + 60, 300, 380, OPEN + 30, SINK, SINK + 0.5, 600, 700, 830, 1100], 620);
    }
    hit(T, SINK, { dmg: 900, size: 3, kb: 0, stop: 110, shake: 5, star: 10, col: COL.orange, sparkCols: LAVA });
    f.pose = function (g) { return g >= SINK && g < BOOM ? { anim: 'hit', tick: g < STAT ? 1 + (Math.floor(g / 70) & 1) : 2, keep: 1 } : null; };
    c.fx.push({ type: 'puff', g0: STAT, x: cx, y: GY - 6, n: 8, r: 16, seed: 31, life: 500, cols: [COL.smokeL, '#C8C0D0'] });
    var XT = cx - 34;
    T.pose(STAT + 80, TAP - 60, function (g) { return { anim: 'walkin', tick: Math.floor(g / 90) & 3, x: lerp(HX + 4, XT, (g - STAT - 80) / (TAP - 60 - STAT - 80)) }; });
    pose(T, TAP - 60, TAP + 80, 'palm', function (g) { return g < TAP ? 2 : 6; }, XT);
    c.fx.push({ type: 'glint', g0: TAP, x: XT + 16, y: GY - 34, s: 6, life: 120, col: COL.pale });
    T.pose(TAP + 80, BOOM + 60, function (g) { return { anim: 'walkin', tick: Math.floor(g / 90) & 3, x: lerp(XT, XT - 34, (g - TAP - 80) / (BOOM + 60 - TAP - 80)), flip: true }; });
    pose(T, BOOM + 60, 3000, 'victory', function (g) { return Math.min(5, Math.floor((g - BOOM - 60) / 60)); }, XT - 34);
    kill(T, BOOM, { dmg: 7200, death: 'shatter', col: COL.orange, stop: 190, shake: 9, size: 4, sparkCols: LAVA, star: 18 });
    c.fx.push({ type: 'debris', g0: BOOM, x: cx, y: GY - 30, n: 18, seed: 41, spd: [140, 320], ang: [-2.9, -0.2], grav: 800, life: 700, cols: [OBS, '#4A3040', LAVA[2], LAVA[3]], size: 2 });
    c.fx.push({ type: 'pillar', g0: BOOM, x: cx, w: 16, h: 90, seed: 2, life: 420, cols: LAVA });
    c.flashes.push({ g0: BOOM, dur: 40, col: '#FFC46A', kind: 'invert' });
    T.bgAt(BOOM, BOOM + 450, 'ember');
    return fin(T, 2100, [100, ST, 330, OPEN + 30, SINK + 0.5, 640, STAT + 40, 900, TAP, TAP + 120, 1250, BOOM, BOOM + 0.5, BOOM + 150, 1800], BOOM - 20);
  });

  /* ================================================================ C. BLACK ICE (frost, rare): an ice sheet with reflections */
  var ICE = '#8FD0EC', ICEL = '#C8F0FF', ICED = '#3A7AB8';
  K.reg('ice', { name: 'BLACK ICE', rarity: 'rare', element: 'frost', foe: 'fencer',
    idea: 'the deck becomes a mirror: an ice sheet runs out from the palm and both fighters suddenly have reflections; his feet go out from under him, the hero SKATES in and seals him in a block, crack, shatter',
    ideaFull: 'NEW BEAT: curling. The hero hops back, crouches and SHOVES: the block glides across the ice with him inside and smashes into the iron bollard at the rail',
    port: 'medium: the sheet is one sprite revealed by a growing frame (ClipsDescendants); reflections = the same figure frames flipped and tinted (pre-made pale copies); block = 1 sprite',
    weak: 'reflections are only the lower 18 px of the figures (the deck is shallow); the slip pose reuses hurt_air' }, function (full) {
    var T = T0({ name: 'BLACK ICE', rarity: 'rare', foe: 'fencer', dx: 30, trail: ICEL }, full), c = T.c, f = T.f, cx = T.cx;
    var SPR = 220, SLIP = 380, SK0 = 430, SK1 = 520, FRZ = 530, XS = cx - 38, MELT = full ? 1500 : 900, BOL = 236;
    cast(T, 0, SPR, ICEL);
    pose(T, SPR, SK0, 'palm', 7, HX, function (g) { return { outline: flick(g, ICEL, 45) }; });
    T.pose(SK0, SK1, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, XS, eo((g - SK0) / (SK1 - SK0))), sx: 1.25, sy: 0.9, nw: 1, ghosts: 1, ghostCol: ICED }; });
    pose(T, SK1, FRZ + 160, 'palm', 6, XS);
    c.fx.push({ type: 'parts', g0: SK0 + 20, x: HX + 20, y: GY - 1, n: 10, seed: 3, spd: [60, 140], ang: [-2.9, -2.2], grav: 500, life: 300, cols: [COL.white, ICEL], size: 1 });
    c.fx.push({ type: 'parts', g0: SK1 - 10, x: XS - 4, y: GY - 1, n: 8, seed: 4, spd: [50, 120], ang: [-1.0, -0.2], grav: 500, life: 260, cols: [COL.white, ICEL], size: 1 });
    var SLIDE0 = 820, SLIDE1 = 1060;
    function blockX(g) { return !full || g < SLIDE0 ? 0 : (BOL - 20 - cx) * eo(clamp((g - SLIDE0) / (SLIDE1 - SLIDE0), 0, 1) * 1.0); }
    if (full) { var base = f.posAt.bind(f); f.posAt = function (g) { var p = base(g); if (!f.death || g < f.death.g) p.x += blockX(g); return p; }; }
    f.pose = function (g) { if (g >= SLIP && g < FRZ) return { anim: 'hurt_air', tick: 0, keep: 1, dx: R(2 * Math.sin((g - SLIP) * 0.05)) }; if (g >= FRZ) return { anim: 'hit', tick: 2, keep: 1 }; return null; };
    f.lift = function (g) { return g >= SLIP && g < FRZ ? -4 * Math.sin(Math.PI * clamp((g - SLIP) / 120, 0, 1)) : 0; };
    function sheetX(g) { return g < SPR ? -1 : lerp(HX - 16, W + 12, eo((g - SPR) / 160)); }
    var KILL = full ? SLIDE1 : 700;
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= SPR) { var x1 = sheetX(g), lv = g > MELT ? 1 - clamp((g - MELT) / 250, 0, 1) : 1; if (lv <= 0) return; var x0 = HX - 26;
        X.save(); X.beginPath(); X.rect(x0, 118, x1 - x0, 30); X.clip();
        for (var y = 118; y < 146; y++) { X.fillStyle = y < 120 ? ICEL : (y % 7 === 3 ? ICED : ICE); for (var xx = x0; xx < x1; xx++) if (dith(lv, xx, y)) X.fillRect(xx, y, 1, 1); }
        if (lv >= 1) {   // reflections: the figures mirrored at the feet line, pale
          var hp = c.hero(g); if (hp && !hp.hide) E.fig(X, T.h, { anim: hp.anim, tick: hp.tick, x: hp.x, y: GY + 2, sy: -1, nw: 1, mode: 'tint:' + ICED + ':0.55' });
          if (f.visible(g) && !(f.death && g >= f.death.g)) { var fp = f.posAt(g), an = f.pose(g); E.fig(X, f.h, { anim: an ? an.anim : 'idle', tick: an ? an.tick : 0, x: fp.x, y: GY + 2, sy: -1, flip: true, mode: 'tint:' + ICED + ':0.55' }); } }
        X.fillStyle = COL.white; for (var s = 0; s < 6; s++) { var sx = x0 + 10 + s * 29 + ((g / 20) % 8); pline(X, sx, 140, sx + 10, 121, 1, 0.5); }
        X.restore();
        if (x1 < W + 10) { X.fillStyle = COL.white; for (var k = 0; k < 6; k++) px(X, x1 + (k % 2) * 2, 119 + k * 4, 2, 2); } }
      if (layer === 'back' && full) { X.fillStyle = COL.ink; X.fillRect(BOL - 4, GY - 16, 9, 18); X.fillStyle = '#4A5468'; X.fillRect(BOL - 3, GY - 15, 7, 16); X.fillStyle = '#9AA6B8'; X.fillRect(BOL - 3, GY - 15, 2, 16); X.fillStyle = '#2A3040'; X.fillRect(BOL - 5, GY - 17, 11, 3); }
      if (layer === 'front' && g >= FRZ && g <= KILL) { var b = bodyOf(f, g), x0b = R(b.x - 15), y0b = R(b.feet - 64), wd = 31, ht = 66, grow = eo((g - FRZ) / 60), hh = R(ht * grow);
        for (var yy = 0; yy < hh; yy++) for (var xq = 0; xq < wd; xq++) if (dith(0.5, x0b + xq, b.feet - yy)) { X.fillStyle = ICEL; X.fillRect(x0b + xq, b.feet - yy, 1, 1); }
        X.fillStyle = COL.white; X.fillRect(x0b, b.feet - hh, wd, 1); X.fillRect(x0b, b.feet - hh, 1, hh); X.fillStyle = ICED; X.fillRect(x0b + wd - 1, b.feet - hh, 1, hh); X.fillRect(x0b, b.feet, wd, 1);
        X.fillStyle = COL.white; pline(X, x0b + 4, b.feet - hh + 6, x0b + 12, b.feet - hh + 2, 1); pline(X, x0b + 5, b.feet - hh + 10, x0b + 9, b.feet - hh + 8, 1);
        var crk = full ? (g > SLIDE1 - 60 ? 3 : 0) : (g > 600 ? 1 + Math.floor((g - 600) / 30) : 0); for (var j = 0; j < Math.min(4, crk); j++) jag(X, b.x + (j - 1.5) * 6, b.feet - 34, b.x + (j - 1.5) * 14, b.feet - 34 + (j & 1 ? -24 : 26), j + 3, 4, 1, COL.white);
        if (full && g > SLIDE0 && g < SLIDE1) { X.fillStyle = COL.white; for (var m = 0; m < 4; m++) X.fillRect(x0b - 8 - m * 9, b.feet - 4 - m * 3, 6, 1); } }
    };
    hit(T, FRZ, { dmg: full ? 90 : 120, size: 2, kb: 0, stop: 90, shake: 3, star: 9, col: ICEL, sparkCols: [COL.white, ICEL] });
    if (!full) {
      kill(T, 700, { dmg: 260, death: 'shatter', col: ICEL, stop: 120, shake: 5, sparkCols: [COL.white, ICEL, ICE] });
      c.fx.push({ type: 'debris', g0: 700, x: cx, y: GY - 30, n: 14, seed: 7, spd: [100, 240], ang: [-2.9, -0.2], grav: 700, life: 560, cols: [COL.white, ICEL, ICE], size: 2 });
      T.home(720, 200, XS);
      return fin(T, 1150, [100, SPR + 40, SPR + 120, SLIP + 30, SK0 + 40, SK1, FRZ + 0.5, FRZ + 80, 640, 700, 700.5, 860], FRZ + 70);
    }
    T.pose(FRZ + 160, 720, function (g) { return B.hop(g, FRZ + 160, 720 - FRZ - 160, XS, XS - 26, 12, GY, GY, ICEL); });
    pose(T, 720, SLIDE0, 'crouch', 3, XS - 26, function (g) { return { sx: 1.06, sy: 0.94, outline: flick(g, ICEL, 40) }; });
    pose(T, SLIDE0, 1400, 'palm', 7, XS - 22);
    c.fx.push({ type: 'speed', g0: SLIDE0, x0: XS, x1: BOL, y0: GY - 60, y1: GY - 4, n: 8, seed: 5, life: SLIDE1 - SLIDE0, col: ICEL });
    kill(T, SLIDE1, { dmg: 560, death: 'shatter', col: ICEL, stop: 160, shake: 7, sparkCols: [COL.white, ICEL, ICE], size: 3, launch: [-40, -300, 8] });
    c.fx.push({ type: 'debris', g0: SLIDE1, x: BOL - 14, y: GY - 30, n: 22, seed: 8, spd: [120, 300], ang: [-3.0, -0.3], grav: 700, life: 700, cols: [COL.white, ICEL, ICE], size: 2 });
    c.fx.push({ type: 'ring', g0: SLIDE1, x: BOL - 14, y: GY - 30, r0: 4, r1: 44, th: 3, col: COL.white, col2: ICEL, life: 300 });
    c.lit = function (g) { return g >= SLIDE1 && g < SLIDE1 + 60 ? [1, 1, 2] : [1, 1, 1]; };
    return fin(T, 1700, [100, SPR + 120, SLIP + 30, SK1, FRZ + 0.5, 650, 760, SLIDE0 + 40, 930, SLIDE1 - 20, SLIDE1 + 0.5, SLIDE1 + 140, 1500], SLIDE1 - 40);
  });

  /* ================================================================ D. BILGE FLOOD (tide, epic): the deck floods from below */
  var WAT = ['#9FE8FF', '#2FA4C8', '#1B6E9A', '#1B4E8A'];
  K.reg('bilge', { name: 'BILGE FLOOD', rarity: 'epic', element: 'tide', foe: 'recruit',
    idea: 'water comes UP through the deck: fountains spurt from the plank joints, the deck floods to the knees, he floats off his feet; the palm turns and a whirlpool sucks him down a drain; the water drains, the deck is dry, coins bob up',
    ideaFull: 'NEW BEAT: he is not gone: a waterspout bursts out of the SEA beside the ship with him on top; the hero closes his fist, the spout collapses and throws him over the horizon (a twinkle)',
    port: 'easy: the flood is one translucent water strip moved up and down (ImageTransparency), joint fountains = a 3-frame sprite, vortex = a spinning ring sprite, spout = a stretched column sprite',
    weak: 'the knee-deep water dims both figures\' legs for 0.6 s; the drain itself is small' }, function (full) {
    var T = T0({ name: 'BILGE FLOOD', rarity: 'epic', foe: 'recruit', dx: 30, trail: WAT[0] }, full), c = T.c, f = T.f, cx = T.cx;
    var CAST = 240, UP0 = 300, UP1 = 520, FLOAT = 460, WH = 560, DOWN = 660, DR0 = full ? 900 : 720, DR1 = full ? 1200 : 980, SP = 980, THROW = 1200, SPX = 214;
    cast(T, 0, CAST, WAT[0]);
    pose(T, CAST, WH, 'palm', function (g) { return 3 + (Math.floor(g / 120) & 1); }, HX);
    pose(T, WH, 3000, 'palm', 6, HX, function (g) { return { outline: g < DOWN + 80 ? flick(g, WAT[0], 45) : null }; });
    function level(g) { if (g < UP0) return H + 4; if (g < UP1) return lerp(H + 4, GY - 12, eo((g - UP0) / (UP1 - UP0))); if (g < DR0) return GY - 12 + R(Math.sin(g * 0.02)); return lerp(GY - 12, H + 4, ei(clamp((g - DR0) / (DR1 - DR0), 0, 1))); }
    for (var i = 0; i < 6; i++) { var jx = HX - 40 + i * 34 + (i * 7) % 11; c.fx.push({ type: 'pillar', g0: CAST + 10 + i * 18, x: jx, w: 3, h: 16 + (i % 3) * 6, seed: i, life: 220, base: 124, cols: WAT.slice().reverse() }); }
    f.lift = function (g) { if (g < FLOAT) return 0; if (g < WH) return -12 * eo((g - FLOAT) / 100) + R(Math.sin(g * 0.03)); if (full && g >= WH) return g < DOWN + 140 ? lerp(-12, 70, ei((g - WH) / (DOWN + 140 - WH))) : 70; return -12; };
    f.pose = function (g) { if (g >= FLOAT && g < WH) return { anim: 'hurt_air', tick: 0, keep: 1 }; if (g >= WH && g < (full ? SP : DOWN + 20)) return { anim: 'tumble', tick: Math.floor(g / 50) & 3, keep: 1 }; if (full && g >= SP) return { anim: 'hurt_air', tick: 2, keep: 1 }; return null; };
    if (full) { var base = f.posAt.bind(f); f.posAt = function (g) { var p = base(g); if (g >= SP && (!f.death || g < f.death.g)) { var q = eo(clamp((g - SP) / 140, 0, 1)); p.x = SPX - 8; p.y = lerp(100, 62, q) + R(2 * Math.sin(g * 0.04)); } else if (f.death && g >= f.death.g) { var s = (g - f.death.g) / 1000; p.x = SPX - 8 + 330 * s * 1.3; p.y = 62 - 300 * s * 1.3; } return p; }; }
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= WH && g < DR1) { var vx = cx, vy = level(g) + 3, sp = (g - WH) * 0.02; for (var k = 0; k < 3; k++) { X.fillStyle = WAT[k]; ring(X, vx, vy, 22 - k * 6 - (g - WH) * 0.01, 1, 0.25); } }
      if (layer === 'front') { var y = R(level(g)); if (y < H) {
          X.save(); X.globalAlpha = 0.72; X.fillStyle = WAT[1]; X.fillRect(-8, y, W + 16, H - y + 8); X.fillStyle = WAT[2]; for (var yy = y + 3; yy < H; yy += 3) X.fillRect(-8, yy, W + 16, 1); X.restore();
          X.fillStyle = WAT[0]; X.fillRect(-8, y, W + 16, 1); X.fillStyle = COL.white; for (var s = 0; s < 9; s++) X.fillRect(R(((s * 37 + g * 0.03) % (W + 20)) - 10), y + 1 + (s % 2), 4, 1);
          if (g >= WH && g < DR1) { var u = clamp((g - WH) / 100, 0, 1); X.fillStyle = WAT[3]; for (var d = 0; d < 7; d++) X.fillRect(R(cx - 14 * u + d * 2 * u), y + d, R(28 * u - d * 4 * u), 1); E.FXT.vortex(X, { x: cx, y: y + 2, r: 18, n: 24, spin: 2, sq: 0.25, cols: [COL.white, WAT[0], WAT[1]] }, g - WH, 0.3); }
          if (g >= FLOAT && g < WH + 100) { var b = bodyOf(f, g); X.fillStyle = COL.white; ring(X, b.x, y, 8 + ((g / 30) % 6), 1, 0.25, 0.5); } } }
    };
    if (!full) {
      kill(T, DOWN, { dmg: 520, death: 'sink', col: WAT[0], stop: 120, shake: 4, star: 0, num: [0, -40] }); f.death.hold = 0;
      c.fx.push({ type: 'ring', g0: DOWN, x: cx, y: GY - 12, r0: 2, r1: 26, th: 2, sq: 0.3, col: COL.white, life: 260 });
      c.fx.push({ type: 'parts', g0: 1000, x: cx, y: GY - 2, n: 6, seed: 22, spd: [90, 170], ang: [-2.2, -0.9], grav: 600, life: 520, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
      c.fx.push({ type: 'parts', g0: 990, x: cx, y: GY, n: 8, seed: 23, spd: [60, 120], ang: [-2.6, -0.5], grav: 500, life: 300, cols: [WAT[0], COL.white], size: 1 });
      T.bgAt(UP0, DR1, 'tide');
      return fin(T, 1300, [100, CAST + 30, 360, 440, FLOAT + 60, WH + 20, 610, DOWN, DOWN + 0.5, 800, 1000, 1150], 600);
    }
    hit(T, WH, { dmg: 240, size: 2, kb: 0, stop: 70, shake: 3, star: 0, sparks: 8, white: 0, sparkCols: [COL.white, WAT[0]] });
    c.fx.push({ type: 'pillar', g0: SP - 40, x: SPX, w: 9, h: 96, base: 100, seed: 5, life: 360, cols: WAT.slice().reverse() });
    c.fx.push({ type: 'pillar', g0: SP + 220, x: SPX, w: 8, h: 40, base: 100, seed: 6, life: THROW - SP - 200, cols: WAT.slice().reverse() });
    c.fx.push({ type: 'parts', g0: SP - 40, x: SPX, y: 88, n: 16, seed: 9, spd: [80, 200], ang: [-2.9, -0.2], grav: 500, life: 600, cols: [COL.white, WAT[0], WAT[1]], size: 2 });
    pose(T, 1080, THROW, 'downslash', 0, HX, function (g) { return { outline: flick(g, WAT[0], 40) }; });
    pose(T, THROW, 3000, 'palm', 7, HX);
    kill(T, THROW, { dmg: 1440, death: 'star', col: WAT[0], stop: 150, shake: 6, size: 3, launch: [330, -300, 14], num: [-50, 30] });
    c.fx.push({ type: 'ring', g0: THROW, x: SPX, y: 88, r0: 4, r1: 36, th: 2, sq: 0.25, col: COL.white, col2: WAT[0], life: 380 });
    T.bgAt(UP0, 1500, 'tide');
    return fin(T, 1800, [100, CAST + 30, 400, FLOAT + 60, WH + 20, 640, 760, SP - 20, SP + 60, 1100, THROW, THROW + 0.5, THROW + 200, 1600], SP + 100);
  });

  /* ================================================================ E. HOURGLASS (sand, legendary): a countdown he can see */
  var SAND = ['#5A3A18', '#C9A87C', '#E8C890', '#FFF0C8'], GLASS = '#FFF4D8';
  function hourglass(X, cx, neckY, g, o) {   // o: { form 0..1, top 0..1 (sand left above), bot 0..1 (sand below), stream, crack }
    var hb = 44, wb = 20, i, y;
    function half(sign) { for (y = 0; y <= hb; y++) { var k = y / hb, w = R(lerp(3, wb, Math.pow(Math.sin(Math.PI / 2 * k), 0.8))), yy = neckY + sign * y; X.fillStyle = GLASS; if (dith(o.form, cx - w, yy)) X.fillRect(cx - w, yy, 1, 1); if (dith(o.form, cx + w, yy)) X.fillRect(cx + w, yy, 1, 1); } }
    function fillHalf(sign, amt) { if (amt <= 0) return; var lv = sign < 0 ? hb * amt : hb * amt; for (y = 0; y <= hb; y++) { var k = y / hb, w = R(lerp(3, wb, Math.pow(Math.sin(Math.PI / 2 * k), 0.8))) - 1, yy = neckY + sign * y, inSand = sign < 0 && !o.fl ? y <= lv : y >= hb - lv; if (!inSand || w < 1) continue; X.fillStyle = (yy % 3 === 0) ? SAND[1] : SAND[2]; X.fillRect(cx - w, yy, 2 * w + 1, 1); } }
    fillHalf(-1, o.top); fillHalf(1, o.bot);
    if (o.stream) { X.fillStyle = SAND[2]; X.fillRect(cx, neckY - 2, 1, R(hb * (1 - o.bot)) + 2); X.fillStyle = SAND[3]; for (i = 0; i < 4; i++) px(X, cx, neckY + ((g / 6 + i * 9) % (hb * (1 - o.bot) + 1))); }
    half(-1); half(1);
    if (o.form >= 1) { X.fillStyle = COL.ink; X.fillRect(cx - wb - 4, neckY - hb - 4, 2 * wb + 9, 4); X.fillRect(cx - wb - 4, neckY + hb + 1, 2 * wb + 9, 4); X.fillStyle = COL.wood; X.fillRect(cx - wb - 3, neckY - hb - 3, 2 * wb + 7, 2); X.fillRect(cx - wb - 3, neckY + hb + 2, 2 * wb + 7, 2); X.fillStyle = COL.gold; X.fillRect(cx - wb - 3, neckY - hb - 3, 2 * wb + 7, 1);
      X.fillStyle = COL.white; X.fillRect(cx - wb + 4, neckY - hb + 6, 1, 8); X.fillRect(cx - wb + 4, neckY + 10, 1, 10); }
    if (o.crack) for (i = 0; i < o.crack; i++) jag(X, cx + (i - 1) * 6, neckY + (i & 1 ? -20 : 18), cx + (i - 1) * 16, neckY + (i & 1 ? -40 : 38), i + 5, 4, 1, COL.white);
  }
  K.reg('hourglass', { name: 'HOURGLASS', rarity: 'legendary', element: 'sand', foe: 'cadet',
    idea: 'a countdown you can watch: sand pours from the palm, the deck drifts over, he sinks to the knees; the sand rises round him into an hourglass, the top runs out in three ticks while the bottom fills over him, last grain, the glass bursts',
    ideaFull: 'NEW BEAT: the hero turns his palm over and the hourglass FLIPS with him inside; upside down, he drops through the neck, the glass bursts and he is planted head-first in the dune, legs kicking',
    port: 'medium: the hourglass = an outline sprite + two sand fill sprites revealed by frames; the flip is one rotation of a frame holding glass + foe; legs-up foe = one rotated foe frame',
    weak: 'the glass outline is 1 px pale and reads thin at phone size; legs-up wiggle reuses one rotated hurt frame' }, function (full) {
    var T = T0({ name: 'HOURGLASS', rarity: 'legendary', foe: 'cadet', dx: 30, trail: SAND[2] }, full), c = T.c, f = T.f, cx = T.cx;
    var CAST = 240, DRIFT = 260, SINK0 = 400, SINK1 = 600, FORM0 = 560, FORM1 = 720, TICK = [780, 880, 980], END = 1060, NECK = GY - 58;
    cast(T, 0, CAST, SAND[2]);
    pose(T, CAST, 3000, 'palm', function (g) { return g < END ? 4 + (Math.floor(g / 160) & 1) : 6; }, HX, function (g) { return { outline: g > TICK[0] - 40 && g < END ? flick(g, COL.gold, 100) : null }; });
    c.fx.push({ type: 'parts', g0: 140, x: HX + 18, y: GY - 30, n: 26, seed: 3, spd: [90, 180], ang: [-0.5, 0.25], grav: 260, life: 520, cols: SAND.slice(1), size: 1 });
    function sinkL(g) { return g < SINK0 ? 0 : 18 * eo((g - SINK0) / (SINK1 - SINK0)); }
    f.lift = function (g) { return sinkL(g); };
    f.pose = function (g) { if (g >= SINK0 && g < END + 200) return { anim: 'hit', tick: g < FORM1 ? 1 + (Math.floor(g / 80) & 1) : 2, keep: 1, dx: g < FORM1 ? (Math.floor(g / 60) & 1) : 0 }; return null; };
    function topA(g) { if (g < TICK[0]) return 1; if (g >= END) return 0; var s = (g - TICK[0]) / (END - TICK[0]); return 1 - s; }
    function botA(g) { return g < TICK[0] ? 0.06 : g >= END ? 1 : 0.06 + 0.94 * (g - TICK[0]) / (END - TICK[0]); }
    var FLIP0 = END + 40, FLIP1 = END + 260, DROP = FLIP1 + 80, BURST = DROP + 60, PLANT = BURST + 90;
    if (full) { var base = f.posAt.bind(f); f.posAt = function (g) { var p = base(g); if (g >= FLIP0) { p.y = GY + 300; } return p; }; }
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= DRIFT) { var u = eo((g - DRIFT) / 220), x1 = lerp(HX + 16, cx + 40, u), rc = rng(5);
        for (var y = 119; y < 146; y++) for (var x = HX + 10; x < x1; x++) { var n = rc(); if (n < 0.55 || dith(0.5, x, y)) { X.fillStyle = (x + y) % 5 === 0 ? SAND[1] : n < 0.35 ? SAND[2] : SAND[1]; X.fillRect(x, y, 1, 1); } }
        if (g < END) for (var k = 0; k < 3; k++) { X.fillStyle = k & 1 ? SAND[0] : SAND[3]; ring(X, cx, GY + 2, 24 - k * 7 - ((g - DRIFT) * 0.02) % 7, 1, 0.22); } }
      if (layer === 'front' && g >= SINK0 && g < (full ? FLIP0 : END + 120)) { var b = bodyOf(f, g), rh = R(sinkL(g)) + 4, rc2 = rng(8);   // the mound that hides his legs
        for (var cc = -18; cc <= 18; cc++) { var hh = R(rh * (1 - Math.pow(Math.abs(cc) / 19, 2)) + rc2() * 2); X.fillStyle = SAND[1]; X.fillRect(R(cx + cc), GY + 2 - hh, 1, hh + 20); X.fillStyle = SAND[2]; X.fillRect(R(cx + cc), GY + 2 - hh, 1, 1); } }
      var flipA = full ? clamp((g - FLIP0) / (FLIP1 - FLIP0), 0, 1) : 0;
      if (layer === 'front' && g >= FORM0 && g < (full ? BURST : END + 40)) {
        var form = clamp((g - FORM0) / (FORM1 - FORM0), 0, 1), cY = NECK;
        if (full && g >= FLIP0) { X.save(); X.translate(cx, cY); X.rotate(Math.PI * eo(flipA)); X.translate(-cx, -cY); }
        if (full && g >= FLIP0) E.fig(X, f.h, { anim: 'hurt_air', tick: 2, x: cx - 4, y: NECK + 44 - (g >= FLIP1 ? R(40 * ei(clamp((g - FLIP1) / (DROP - FLIP1), 0, 1))) : 0), flip: true });
        if (full && g >= FLIP0 && g < FLIP1) { /* sand stays put in the rotating glass */ }
        var bot = botA(g), top = topA(g), cap = full ? 0.55 : 1;
        if (!full || g < FLIP0) { var yS = R(lerp(GY + 2, NECK + 6, Math.min(cap, bot))); if (bot > 0.1) { for (var cc2 = -19; cc2 <= 19; cc2++) { X.fillStyle = SAND[1 + ((cc2 + 40) % 3 === 0 ? 1 : 0)]; X.fillRect(cx + cc2, yS, 1, GY + 3 - yS); } }
          hourglass(X, cx, cY, g, { form: form, top: form * top, bot: 0, stream: form >= 1 && g >= TICK[0] && g < END, crack: !full && g > END - 60 ? 3 : 0 }); }
        else { var qd = clamp((g - FLIP1) / (DROP - FLIP1), 0, 1); hourglass(X, cx, cY, g, { form: 1, top: 0.55 * qd, bot: 0.55 * (1 - qd), fl: true, crack: g > DROP - 40 ? 4 : 0 }); }
        if (full && g >= FLIP0) X.restore();
        if (form >= 1 && g >= TICK[0] && g < END) TICK.forEach(function (tg, i) { if (g >= tg && g < tg + 70) { X.fillStyle = COL.gold; E.FXT.glint(X, { x: cx + 26, y: cY - 30 + i * 12, s: 6, life: 70, col: COL.gold }, g - tg); } });
      }
      if (layer === 'front' && full && g >= BURST) {   // planted head-first in the dune, legs kicking
        var yb = g < PLANT ? lerp(NECK + 10, GY + 10, ei((g - BURST) / (PLANT - BURST))) : GY + 10, wig = g >= PLANT ? R(2 * Math.sin((g - PLANT) * 0.05)) : 0;
        if (g < PLANT + 700 || (Math.floor(g / 50) & 1)) { if (g < 1900) E.fig(X, f.h, { anim: 'hurt_air', tick: 2, x: cx + 4 + wig, y: yb, flip: true, rot: Math.PI }); }
        X.fillStyle = SAND[1]; for (var dc = -22; dc <= 22; dc++) { var hd = R(10 * (1 - Math.pow(Math.abs(dc) / 23, 2))); X.fillRect(cx + dc, GY + 2 - hd, 1, hd + 20); X.fillStyle = SAND[2]; X.fillRect(cx + dc, GY + 2 - hd, 1, 1); X.fillStyle = SAND[1]; } }
    };
    T.bgAt(FORM0, END + 300, 'dune');
    for (var i = 0; i < 3; i++) c.stop(TICK[i], 40);
    if (!full) {
      kill(T, END, { dmg: 4800, death: 'sink', col: SAND[2], stop: 170, shake: 7, size: 4, star: 0, num: [0, -40] }); f.death.hold = 0;
      c.fx.push({ type: 'debris', g0: END, x: cx, y: NECK, n: 22, seed: 4, spd: [120, 300], ang: [-3.0, -0.1], grav: 700, life: 650, cols: [GLASS, COL.white, SAND[2]], size: 2 });
      c.fx.push({ type: 'puff', g0: END + 20, x: cx, y: GY - 8, n: 10, r: 22, seed: 5, life: 500, cols: [SAND[2], SAND[1]] });
      c.fx.push({ type: 'parts', g0: END + 160, x: cx, y: GY - 6, n: 6, seed: 22, spd: [90, 170], ang: [-2.2, -0.9], grav: 600, life: 520, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
      return fin(T, 1450, [100, 240, 330, 450, 560, FORM0 + 80, FORM1, TICK[0] + 10, TICK[1] + 10, TICK[2] + 10, END - 20, END + 0.5, END + 150, 1350], TICK[1] + 30);
    }
    pose(T, END - 40, FLIP1, 'palm', function (g) { return g < FLIP0 ? 6 : 7; }, HX, function (g) { return { outline: flick(g, COL.gold, 40), flip: g >= FLIP0 + 60 && g < FLIP1 - 40 }; });
    pose(T, FLIP1, 3000, 'palm', 7, HX);
    c.stop(FLIP1, 80);
    c.fx.push({ type: 'debris', g0: BURST, x: cx, y: NECK, n: 24, seed: 4, spd: [120, 300], ang: [-3.0, -0.1], grav: 700, life: 650, cols: [GLASS, COL.white, SAND[2]], size: 2 });
    c.fx.push({ type: 'puff', g0: PLANT, x: cx, y: GY - 4, n: 12, r: 24, seed: 6, life: 500, cols: [SAND[2], SAND[1]] });
    kill(T, PLANT, { dmg: 9600, death: 'star', col: SAND[2], stop: 180, shake: 8, size: 4, star: 0, sparks: 0, launch: [0, 0, 0], num: [0, -300] });
    c.fx.push({ type: 'parts', g0: PLANT + 120, x: cx, y: GY - 6, n: 8, seed: 22, spd: [90, 170], ang: [-2.2, -0.9], grav: 600, life: 520, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
    T.bgAt(FORM0, PLANT + 500, 'dune');
    return fin(T, 2150, [100, 330, 560, FORM1, TICK[0] + 10, TICK[2] + 10, END, FLIP0 + 80, FLIP0 + 160, FLIP1 + 0.5, DROP, BURST + 40, PLANT + 0.5, PLANT + 300, 1900], FLIP0 + 110);
  });
})();
