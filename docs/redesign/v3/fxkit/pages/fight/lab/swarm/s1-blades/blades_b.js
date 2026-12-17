/* S1 BLADES, part B: STILL WATER, MOONWELL, TREASURE MARK, TIDE RIBBON, RETURN TO SENDER. Each: short + full form. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, swing2 = E.swing2, rng = E.rng;
  var K = window.S1, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;

  /* ================================================================ G. STILL WATER (sheath counter, epic) */
  K.reg('still', { name: 'STILL WATER', rarity: 'epic', weapon: 'longblade', foe: 'fencer',
    idea: 'the FOE moves first: he winds up and lunges while the hero does nothing (the deck dims, a ripple at his feet); on contact a parry spark, the foe\'s sword spins into the sky, one low cut',
    ideaFull: 'NEW BEAT: the knocked-away sword falls back and the hero CATCHES it: two blades crossed, a dash through, an X opens on the foe; then he tosses the borrowed sword back where its owner stood',
    port: 'easy: the flying sword is one sprite rotated; the foe\'s lunge uses its attack frames; dim = one overlay',
    weak: 'the foe still holds his own sword in his sprite while a second one flies away (no unarmed foe frames)' }, function (full) {
    var T = T0({ name: 'STILL WATER', rarity: 'epic', weapon: 'longblade', foe: 'fencer', trail: COL.seaL }, full), c = T.c, f = T.f, cx = T.cx;
    var LUN = 200, CL = 300, CUT = 375, P = window.PEOPLE, alen = Math.max(1, P.len(f.h, 'attack'));
    c.dim = function (g) { return g < 40 ? 0 : g < CL ? 0.45 * Math.min(1, (g - 40) / 120) : 0; };
    f.kbAt = (function (k0) { return function (g) { var v = k0(g); if (g >= LUN) v -= (f.x - (HX + 42)) * eo(Math.min(1, (g - LUN) / 90)); return v; }; })(f.kbAt.bind(f));
    f.pose = function (g) { if (g >= 0 && g < CL) return { anim: 'attack', tick: Math.min(alen - 1, Math.floor(g / (CL / alen))), keep: 1 }; return null; };
    c.fx.push({ type: 'ring', g0: 70, x: HX, y: GY, r0: 3, r1: 26, th: 1, sq: 0.25, col: COL.seaL, life: 360 }); c.fx.push({ type: 'ring', g0: 190, x: HX, y: GY, r0: 3, r1: 30, th: 1, sq: 0.25, col: COL.seaL, life: 360 });
    T.pose(0, CL, { anim: 'crouch', tick: 3, x: HX });
    T.pose(CL, CUT - 25, { anim: 'flurry_a', tick: 0, x: HX + 2 });
    var px0 = HX + 22, py0 = GY - 46;
    c.fx.push({ type: 'star', g0: CL, x: px0, y: py0, L: 16, col: COL.pale, life: 140 }); c.fx.push({ type: 'ring', g0: CL, x: px0, y: py0, r0: 4, r1: 30, th: 2, col: COL.seaL, col2: COL.white, life: 220 });
    c.fx.push({ type: 'parts', g0: CL, x: px0, y: py0, n: 16, seed: 4, spd: [100, 240], ang: [-3.1, 0.2], grav: 500, life: 300, cols: [COL.pale, COL.gold, COL.white], size: 1, streak: 0.03 });
    c.stop(CL, 160); c.shakes.push({ g: CL, amp: 3, dur: 140, dir: 'xy' });
    var SX = full ? HX + 6 : 196, SY = full ? GY - 40 : GY + 2, LANDG = full ? 760 : 900;
    var fly = function (g) { if (g < CL) return null; var q = clamp((g - CL) / (LANDG - CL), 0, 1); if (q >= 1) return full ? null : { x: SX, y: SY - 12, ang: -Math.PI / 2 - 0.2, stuck: 1 }; var x = lerp(px0 + 4, SX, q), y = lerp(py0, SY - (full ? 0 : 12), q) - Math.sin(Math.PI * q) * 100; return { x: x, y: y, ang: g * 0.03 }; };
    c.fx.push({ type: 's1fly', g0: 0, life: full ? LANDG : 5000, path: fly, glint: 1 });
    T.pose(CUT - 25, CUT + 600, function (g) { return swing2(g, CUT - 50, { kind: 'b', ant: 25, str: 25, x: HX + 2, lunge: 8, trail: COL.seaL }); });
    c.fx.push({ type: 'arc', g0: CUT - 20, x: HX + 22, y: GY - 18, r: 22, a0: -2.4, a1: 0.7, th: 7, life: 140, col: COL.seaL, edge: COL.white, deep: COL.seaD });
    if (!full) {
      kill(T, CUT, { dmg: 360, death: 'split', stop: 120, shake: 5, col: COL.seaL, numDelay: 130 }); T.cam(CUT, 110);
      c.fx.push({ type: 'dust', g0: LANDG, x: SX, y: GY, n: 5, dir: 1, seed: 3, life: 300 }); c.shakes.push({ g: LANDG, amp: 1, dur: 80 });
      return fin(T, 1150, [60, 160, 250, CL - 10, CL + 0.3, CL + 0.8, CUT - 10, CUT + 0.5, CUT + 150, 600, LANDG + 20], CL + 0.5);
    }
    var CATCH = LANDG, DASH = 860, XB = 200, X1 = 950, KILLG = 1000, TOSS = 1180;
    hit(T, CUT, { dmg: 90, size: 2, kb: 12, stop: 90, shake: 3, star: 10, sparks: 8, col: COL.seaL });
    var fp = f.pose; f.pose = function (g) { if (g >= CUT && g < KILLG) return { anim: 'hit', tick: 2, keep: 1 }; return fp(g); };
    T.pose(CUT + 200, CATCH + 20, function (g) { return { anim: g > CATCH - 90 ? 'downslash' : 'flurry_b', tick: g > CATCH - 90 ? 0 : 2, x: HX + 2 }; });
    c.fx.push({ type: 'star', g0: CATCH, x: HX + 6, y: GY - 58, L: 7, col: COL.pale, life: 100 });
    T.pose(CATCH + 20, DASH, { anim: 'crouch', tick: 3, x: HX, outline: COL.seaL });
    T.pose(DASH, DASH + 70, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, XB, eo((g - DASH) / 70)), sx: 1.35, sy: 0.86, smear: 1, smearCol: COL.seaL }; });
    c.fx.push({ type: 'speed', g0: DASH, x0: 20, x1: W - 20, y0: GY - 52, y1: GY - 6, n: 10, seed: 4, life: 170, col: COL.seaL });
    T.pose(DASH + 70, TOSS, { anim: 'flurry_c', tick: 2, x: XB });
    // the borrowed sword in his other hand (drawn on top), crossed in front of him while he waits, held back after the dash
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'front') return;
      if (g >= CATCH && g < DASH) { K.inkLine(X, HX - 8, GY - 22, HX + 14, GY - 48, 2, '#D8E0EA'); X.fillStyle = COL.gold; X.fillRect(HX - 6, GY - 26, 3, 3); }
      else if (g >= DASH + 70 && g < TOSS) { K.inkLine(X, XB - 8, GY - 30, XB - 26, GY - 20, 2, '#D8E0EA'); X.fillStyle = COL.gold; X.fillRect(XB - 9, GY - 31, 3, 3); } };
    c.fx.push({ type: 'line', g0: X1 - 14, x0: cx - 18, y0: GY - 50, x1: cx + 14, y1: GY - 12, w: 3, life: 220, col: COL.seaL, deep: COL.seaD });
    c.fx.push({ type: 'line', g0: X1 + 16, x0: cx + 14, y0: GY - 50, x1: cx - 18, y1: GY - 12, w: 3, life: 220, col: COL.white, deep: COL.seaD });
    hit(T, X1, { kb: 0, stop: 30, shake: 2, star: 0, sparks: 6, white: 17 });
    kill(T, KILLG, { dmg: 880, death: 'shatter', stop: 160, shake: 7, col: COL.seaL });
    var STK = TOSS + 160, fx2 = f.x;
    c.fx.push({ type: 's1fly', g0: 0, life: 5000, path: function (g) { if (g < TOSS) return null; var q = clamp((g - TOSS) / (STK - TOSS), 0, 1); if (q >= 1) return { x: fx2 - 6, y: GY - 10, ang: -Math.PI / 2 - 0.15, stuck: 1 }; return { x: lerp(XB - 10, fx2 - 6, q), y: lerp(GY - 40, GY - 10, q) - Math.sin(Math.PI * q) * 40, ang: g * 0.03 }; } });
    T.pose(TOSS, TOSS + 80, { anim: 'flurry_a', tick: 1, x: XB });
    T.home(TOSS + 260, 220, XB);
    return fin(T, TOSS + 560, [160, CL + 0.5, CUT + 0.5, 600, CATCH, DASH - 20, DASH + 60, X1 + 20, KILLG + 0.5, KILLG + 200, TOSS + 100, STK + 60], KILLG - 20);
  });

  /* ================================================================ H. MOONWELL (moon-reflecting slash, MYTHICAL: rewrites the sky) */
  function moonCutin(L, age, dur) { var u = clamp(age / 220, 0, 1); L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); var k = K.dcols('night');
    K.moonDisc(L, 128, R(64 - 20 * eo(u)), R(10 + 22 * eo(u)), k, 0, age > 380);
    L.fillStyle = '#0E1A30'; L.fillRect(0, 96, W, H - 96); L.fillStyle = '#1C3A60'; for (var i = 0; i < 30; i++) L.fillRect((i * 37 + R(age * 0.05)) % W, 100 + (i * 7) % 40, 6 + (i % 3) * 4, 1);
    for (var y = 0; y < 22; y++) { var w = R((10 + 22 * eo(u)) * Math.sqrt(Math.max(0, 1 - (y / 22) * (y / 22)))), wob = R(Math.sin(y * 0.9 + age * 0.03) * 3); if (y % 2) continue; L.fillStyle = y < 8 ? k.moon : k.moonD; L.fillRect(128 - w + wob, 100 + y, 2 * w, 1); }
    if (age > 380) { L.fillStyle = COL.pale; E.pline(L, 96, 118, 160, 84, 1); }
    L.fillStyle = COL.ink; L.fillRect(10, 76, 60, 60); L.fillStyle = '#FF8070'; L.fillRect(12, 78, 56, 56); L.fillStyle = COL.ink; L.fillRect(14, 80, 52, 52); window.PEOPLE.draw(L, K.heroW('longblade'), 12, 78, { size: 'bust', k: 2 });
    if (age > dur - 90) { L.fillStyle = COL.pale; L.fillRect(0, 0, W, R(H * ei((age - dur + 90) / 90))); } }
  K.reg('moonwell', { name: 'MOONWELL', rarity: 'mythical', weapon: 'longblade', foe: 'officer',
    idea: 'cut the reflection, hurt the real thing: a puddle on the deck holds the moon; he stabs the reflection and a crescent rises out of the water, through the foe, into the moon, which cracks',
    ideaFull: 'NEW BEATS: own cut-in (a moon over black water); the cracked moon splits, its two halves fall, growing, and clap shut on the foe; then a new moon grows back in the sky (the world mends)',
    port: 'medium: crescent, moon halves (2 sprites scaled by whole steps: 1x, 2x) and puddle reflection are sprites; the cut-in is one pre-made sheet; the halves count as 2 big labels',
    weak: 'the puddle reflection is small (10 x 4 px) and easy to miss before the stab' }, function (full) {
    var T = T0({ name: 'MOONWELL', rarity: 'mythical', weapon: 'longblade', foe: 'officer', trail: COL.pale, noShout: full }, full), c = T.c, f = T.f, cx = T.cx;
    var PX = cx - 30, ST = 300, MX = 210, MY = 24, MR = 11, i;
    c.bg = function () { return 'night'; };
    var path = function (g) { if (g < ST + 20) return null; var q = eo(clamp((g - ST - 20) / 160, 0, 1)); if (q >= 1) return null; return { x: lerp(PX, MX, q), y: lerp(GY - 4, MY, q) }; };
    var CROSS = K.crossAt(function (g) { return path(g) || { x: PX }; }, cx, ST + 21, ST + 180), MOONHIT = ST + 180;
    c.fx.push({ type: 'floor', g0: 0, x: PX, r: 16, col: '#1C4A78', life: 5000, back: 1 });
    c.fx.push({ type: 'gather', g0: 20, x: HX - 2, y: GY - 62, r: 30, n: 22, seed: 7, life: 200, cols: [COL.white, COL.pale, COL.seaL] });
    T.pose(0, 220, function (g) { return { anim: 'downslash', tick: 0, x: HX, outline: (Math.floor(g / 45) & 1) ? COL.pale : null }; });
    T.pose(220, ST, function (g) { return B.hop(g, 220, ST - 220, HX, PX - 10, 18, GY, GY, COL.pale); });
    T.pose(ST, ST + 300, function (g) { return { anim: 'downslash', tick: g < ST + 50 ? 2 : g < ST + 180 ? 3 : 4, x: PX - 10, smear: g < ST + 40 ? 1 : 0, smearCol: COL.pale }; });
    for (i = 0; i < 3; i++) c.fx.push({ type: 'ring', g0: ST + i * 70, x: PX, y: GY + 1, r0: 3, r1: 22 + i * 6, th: 1, sq: 0.25, col: COL.pale, life: 360 });
    c.fx.push({ type: 'parts', g0: ST, x: PX, y: GY, n: 12, seed: 3, spd: [60, 160], ang: [-2.8, -0.4], grav: 700, life: 380, cols: [COL.seaL, COL.white, COL.pale], size: 1 });
    c.fx.push({ type: 's1cres', g0: 0, life: 5000, path: path, r: 13, col: COL.pale, edge: COL.seaL });
    c.fx.push({ type: 'ring', g0: MOONHIT, x: MX, y: MY, r0: 12, r1: 30, th: 2, col: COL.pale, col2: COL.seaL, life: 300 });
    c.fx.push({ type: 'parts', g0: MOONHIT, x: MX, y: MY, n: 14, seed: 9, spd: [60, 160], ang: [-3.1, 3.1], grav: 100, life: 400, cols: [COL.pale, COL.white], size: 1 });
    var stabbed = function (g) { return g >= ST; };
    var own0 = null;
    c.paint = function (X, g, t, layer) { if (layer !== 'back') return; var k = K.dcols('night');   // the moon's reflection in the puddle (breaks at the stab, whole again when the moon mends)
      var whole = !stabbed(g) || (full && g > c.mend + 200);
      if (whole) { var w = 5 + (Math.floor(g / 120) & 1); X.fillStyle = k.moon; X.fillRect(PX - w, GY, 2 * w + 1, 1); X.fillRect(PX - w + 2, GY + 1, 2 * w - 3, 1); X.fillStyle = k.moonD; X.fillRect(PX - 1, GY + 2, 3, 1); }
      else { var a = g - ST; if (a < 300) { X.fillStyle = k.moon; for (var j = 0; j < 4; j++) X.fillRect(R(PX - 6 + j * 4 + (j - 1.5) * a * 0.03), GY + (j & 1), 2, 1); } } };
    if (!full) {
      c.moon = function (g) { return { x: MX, y: MY, r: MR, crack: g >= MOONHIT, glow: g >= MOONHIT && g < MOONHIT + 200 }; };
      kill(T, CROSS, { dmg: 7700, death: 'star', launch: [120, -540, 10], stop: 150, shake: 6, col: COL.pale });
      T.home(ST + 420, 220, PX - 10);
      return fin(T, ST + 760, [60, 200, 260, ST, ST + 20, CROSS - 4, CROSS + 0.5, ST + 120, MOONHIT, MOONHIT + 150, ST + 500], CROSS - 3);
    }
    // FULL: cut-in, then the moon splits, the halves fall growing and clap on the foe; then the moon mends
    var CI = 0; c.stop(CI, 680, 'cutin'); c.cutins.push({ g: CI, style: 'band', text: 'MOONWELL!', textCol: '#FF8070', sub: 'MYTHICAL', draw: moonCutin, tx: 900, ty: 610, size: 110, slide: false, al: 'center' });
    var PART = MOONHIT + 80, FALL = PART + 140, CLAP = FALL + 200, MEND = CLAP + 260; c.mend = MEND;
    var FY = GY - 42;
    hit(T, CROSS, { dmg: 1200, size: 3, kb: 0, stop: 140, shake: 5, star: 12, sparks: 12, col: COL.pale });
    f.lift = function (g) { return g < CROSS ? 0 : g < CLAP ? -26 * eo((g - CROSS) / 200) : -26; };
    f.pose = function (g) { return g >= CROSS && g < CLAP ? { anim: 'hurt_air', tick: 0, keep: 1, dx: Math.sin(g * 0.05) } : null; };
    c.moon = function (g) { if (g < MOONHIT) return { x: MX, y: MY, r: MR };
      if (g < PART) return { x: MX, y: MY, r: MR, crack: 1, glow: 1 };
      if (g < FALL) { var q = eo((g - PART) / (FALL - PART)); return { r: MR, halves: { lx: MX - 5 * q, ly: MY, rx: MX + 5 * q, ry: MY, s: 1 } }; }
      if (g < CLAP) { var u = ei((g - FALL) / (CLAP - FALL)), s = lerp(1, 2.4, u), sep = lerp(5, 1, u); return { r: MR, halves: { lx: lerp(MX - 5, cx - sep, u), ly: lerp(MY, FY, u), rx: lerp(MX + 5, cx + sep, u), ry: lerp(MY, FY, u), s: s } }; }
      if (g < MEND) return { hide: 1 };
      return { x: MX, y: MY, r: R(MR * eo((g - MEND) / 300)), glow: g < MEND + 400 }; };
    c.flashes.push({ g0: CLAP, dur: 66, kind: 'neg', ink: COL.pale, col: COL.blk });
    kill(T, CLAP, { dmg: 9999, death: 'shatter', stop: 200, shake: 10, shakeDur: 500, col: COL.pale, sparkCols: [COL.pale, COL.white, COL.seaL], pow: 1.7, count: 260, countFrom: 100, numDelay: 80 });
    c.fx.push({ type: 'ring', g0: CLAP, x: cx, y: FY + 10, r0: 10, r1: 100, th: 4, col: COL.pale, col2: '#FF8070', life: 420 });
    c.fx.push({ type: 'parts', g0: CLAP, x: cx, y: FY, n: 40, seed: 21, spd: [120, 320], ang: [-3.1, 0], grav: 700, life: 700, cols: [COL.pale, '#E0CFA0', COL.white], size: 2 });
    c.fx.push({ type: 'crack', g0: CLAP, x: cx, n: 10, r: 66, seed: 9, life: 900, glow: COL.pale });
    c.fx.push({ type: 'ring', g0: MEND, x: MX, y: MY, r0: 2, r1: 18, th: 1, col: COL.pale, life: 300 });
    T.pose(ST + 300, CLAP + 200, function (g) { return { anim: 'downslash', tick: 4, x: PX - 10, outline: g > FALL && g < CLAP && (Math.floor(g / 40) & 1) ? COL.pale : null }; });
    T.home(CLAP + 200, 220, PX - 10); T.vict(CLAP + 440);
    return fin(T, MEND + 520, [CI + 0.2, CI + 0.6, 150, ST, CROSS + 0.5, MOONHIT + 40, PART + 60, FALL + 100, CLAP - 10, CLAP + 0.5, CLAP + 200, MEND + 200, MEND + 450], CLAP - 30);
  });

  /* ================================================================ I. TREASURE MARK (map route, common) */
  K.reg('treasure', { name: 'TREASURE MARK', rarity: 'common', weapon: 'rusty', foe: 'recruit',
    idea: 'a pirate\'s map in motion: the blade draws a dotted red route across the deck, he runs it (dots turn gold behind him) and X marks the spot ON the foe',
    ideaFull: 'NEW BEAT: the X slides down and lies on the deck; he stabs it, a treasure chest bursts out under the foe and throws him; the coins fly up to the counter',
    port: 'easy: route dots and the X are sprites placed once; the chest is a 3-frame sprite; coins are a pool of coin labels on tweened arcs',
    weak: 'the short form is small on purpose (common), but the route is only 50 px long' }, function (full) {
    var T = T0({ name: 'TREASURE MARK', rarity: 'common', weapon: 'rusty', foe: 'recruit', trail: '#E8402C' }, full), c = T.c, f = T.f, cx = T.cx;
    var DRAW = 40, RUN0 = 240, RUN1 = 380, XA = RUN1, i;
    var pts = []; for (i = 0; i <= 90; i++) { var s = i / 90; if (s < 0.12) { var q0 = s / 0.12; pts.push([lerp(HX + 4, cx - 36, q0), lerp(GY + 3, GY + 6, q0)]); } else { var th = Math.PI - 2 * Math.PI * 0.9 * (s - 0.12) / 0.88; pts.push([cx - 2 + 34 * Math.cos(th), GY + 6 + 9 * Math.sin(th)]); } }
    var lit = function (g) { return g < RUN0 ? -1 : Math.floor(90 * clamp((g - RUN0) / (RUN1 - RUN0), 0, 1)); };
    c.fx.push({ type: 's1route', g0: DRAW, grow: 200, life: full ? 1100 : 760, pts: pts, lit: lit, back: 1 });
    T.pose(0, RUN0, function (g) { return { anim: 'downslash', tick: g < DRAW ? 2 : 4, x: HX - 10 }; });
    T.pose(RUN0, RUN1, function (g) { var k = Math.min(90, Math.floor(90 * (g - RUN0) / (RUN1 - RUN0))), p = pts[k]; return { anim: 'dash', tick: 0, x: p[0] - 4, y: GY + R((p[1] - (GY + 6)) * 0.5), sx: 1.25, sy: 0.9, smear: 1, smearCol: COL.gold }; });
    var XE = cx - 34;
    T.pose(RUN1, RUN1 + 30, function (g) { return { anim: 'flurry_a', tick: 0, x: XE, smear: 1, smearCol: '#E8402C' }; });
    T.pose(RUN1 + 30, RUN1 + 200, function (g) { return { anim: 'flurry_b', tick: g < RUN1 + 60 ? 0 : 1, x: XE + 2, smear: g < RUN1 + 60 ? 1 : 0, smearCol: '#E8402C' }; });
    var xm = { type: 's1xmark', g0: XA, x: cx, y: GY - 30, L: 9, life: full ? 1000 : 300 }; c.fx.push(xm);
    if (!full) {
      kill(T, XA + 30, { dmg: 80, death: 'star', launch: [260, -420, 10], stop: 90, shake: 3, col: COL.gold, size: 3 });
      c.fx.push({ type: 'parts', g0: XA + 40, x: cx, y: GY - 30, n: 14, seed: 6, spd: [100, 220], ang: [-2.9, -0.3], grav: 800, life: 520, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
      T.home(RUN1 + 200, 200, XE + 2);
      return fin(T, RUN1 + 440, [20, 120, 200, RUN0 + 30, RUN0 + 70, RUN1 - 5, XA + 10, XA + 30.5, XA + 100, RUN1 + 300], RUN1 - 8);
    }
    var DOWN0 = XA + 80, DOWN1 = DOWN0 + 110, STAB = DOWN1 + 110, CH = STAB + 20, LAUNCH = CH + 50;
    hit(T, XA + 30, { dmg: 40, size: 2, kb: 0, stop: 70, shake: 2, star: 8, sparks: 6 });
    xm.down = { g0: DOWN0, g1: DOWN1 }; xm.glowAt = DOWN1 + 40; xm.life = CH - XA;
    f.pose = function (g) { return g >= XA + 30 && g < LAUNCH ? { anim: 'hit', tick: 2, keep: 1 } : null; };
    T.pose(RUN1 + 200, STAB - 60, { anim: 'crouch', tick: 3, x: XE + 2 });
    T.pose(STAB - 60, STAB, function (g) { return B.hop(g, STAB - 60, 60, XE + 2, XE + 2, 14, GY, GY); });
    T.pose(STAB, LAUNCH + 120, function (g) { return { anim: 'downslash', tick: g < STAB + 40 ? 2 : 3, x: XE + 2, smear: g < STAB + 30 ? 1 : 0, smearCol: COL.gold }; });
    c.fx.push({ type: 's1chest', g0: CH, x: cx, life: 900, sinkAt: 680 });
    c.fx.push({ type: 'crack', g0: CH, x: cx, n: 7, r: 30, seed: 4, life: 700, glow: COL.gold });
    kill(T, LAUNCH, { dmg: 300, death: 'star', launch: [60, -620, 6], stop: 100, shake: 4, col: COL.gold, size: 3 });
    c.fx.push({ type: 'parts', g0: LAUNCH, x: cx, y: GY - 14, n: 30, seed: 8, spd: [150, 300], ang: [-2.3, -0.8], grav: 700, life: 700, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
    var CF = LAUNCH + 200, NC = 12, GAPC = 40, DURC = 360;
    c.fx.push({ type: 's1coins', g0: CF, x0: cx, y0: GY - 40, x1: W - 16, y1: 12, n: NC, gap: GAPC, dur: DURC, life: NC * GAPC + DURC, seed: 3, spread: 20 });
    c.count = function (g) { if (g < CF - 100) return { n: 1240 }; var k = Math.max(0, Math.min(NC, Math.floor((g - CF - DURC) / GAPC) + 1)); return { n: 1240 + 25 * k, bump: k > 0 && (g - CF - DURC) % GAPC < 20 && k <= NC }; };
    T.vict(LAUNCH + 120, XE + 2);
    T.home(CF + NC * GAPC + DURC - 100, 200, XE + 2);
    return fin(T, CF + NC * GAPC + DURC + 160, [120, RUN0 + 50, XA + 20, XA + 30.5, DOWN0 + 60, DOWN1 + 60, STAB + 10, CH + 60, LAUNCH + 0.5, LAUNCH + 150, CF + 200, CF + 500], CH + 80);
  });

  /* ================================================================ J. TIDE RIBBON (whip-sword, epic) */
  K.reg('ribbon', { name: 'TIDE RIBBON', rarity: 'epic', weapon: 's1ribbon', foe: 'cadet',
    idea: 'the sword comes apart: a ribbon of blade plates snakes out in a travelling wave, wraps round the foe three times, and SNAPS back, sparks running along every wrap',
    ideaFull: 'NEW BEAT: he whips the ribbon into a huge ring over his head, then brings it down as one straight line from the sky through the foe: the deck cracks and a water column bursts behind',
    port: 'medium: the ribbon is 20-30 small plate sprites placed along a curve each frame (fine as a label pool, but count them: 30 labels for one effect)',
    weak: 'while the ribbon is out the hero has no weapon in his hand (no hilt sprite): the ribbon floats from an empty fist' }, function (full) {
    var T = T0({ name: 'TIDE RIBBON', rarity: 'epic', weapon: 's1ribbon', foe: 'cadet', dx: 34, trail: COL.seaL }, full), c = T.c, f = T.f, cx = T.cx, N = 26;
    var EXT = 150, WRAP = 330, SNAP = 480, KILLG = 560;
    var hand = function () { return [HX + 24, GY - 26]; }, tip0 = [cx - 18, GY - 40];
    function spiral(g) { var th = (g - WRAP) * 0.06; return [cx + 18 * Math.cos(th), GY - 50 + (g - WRAP) / (SNAP - WRAP) * 34 + 6 * Math.sin(th)]; }
    function ribbon(g) { var h = hand(), i, out = [];
      if (g < EXT || g >= KILLG + 10) return null;
      if (g < WRAP) { var q = eo((g - EXT) / (WRAP - EXT)), hd = [lerp(h[0], tip0[0], q), lerp(h[1], tip0[1], q)], n = Math.max(2, R(N * q)); for (i = 0; i <= n; i++) { var s = i / n; out.push([lerp(h[0], hd[0], s), lerp(h[1], hd[1], s) + 9 * Math.sin(2 * Math.PI * (2 * s) - (g - EXT) * 0.04) * Math.sin(Math.PI * s)]); } return out; }
      var gEnd = Math.min(g, SNAP), back = g > SNAP ? eo((g - SNAP) / (KILLG - SNAP)) : 0, nW = Math.floor((gEnd - WRAP) / 10), nS = N - Math.min(nW, 16);
      for (i = 0; i <= nS; i++) { var s2 = i / nS; out.push([lerp(h[0], tip0[0], s2), lerp(h[1], tip0[1], s2) + Math.sin(Math.PI * s2) * 4]); }
      for (i = 1; i <= Math.min(nW, 16); i++) out.push(spiral(WRAP + i * ((gEnd - WRAP) / Math.min(nW, 16))));
      if (back > 0) { var keep = Math.max(2, R(out.length * (1 - back))); out = out.slice(0, keep).map(function (p) { return [lerp(p[0], h[0], back * 0.5), lerp(p[1], h[1], back * 0.5)]; }); }
      return out; }
    c.fx.push({ type: 's1ribbon', g0: 0, life: KILLG + 20, pts: ribbon, col: COL.sea, light: COL.seaL });
    c.fx.push({ type: 'glint', g0: 90, x: HX + 20, y: GY - 40, s: 6, life: 100, col: COL.pale });
    T.pose(0, EXT, { anim: 'crouch', tick: 3, x: HX - 2 });
    T.pose(EXT, SNAP, function (g) { return { anim: 'flurry_c', tick: g < EXT + 40 ? 0 : 1, x: HX + 4, nw: 1, smear: g < EXT + 30 ? 1 : 0, smearCol: COL.seaL }; });
    T.pose(SNAP, KILLG + 300, function (g) { return { anim: 'flurry_c', tick: 2, x: HX - 4, nw: g < KILLG ? 1 : 0 }; });
    f.pose = function (g) { return g >= WRAP + 40 && g < SNAP ? { anim: 'hurt_air', tick: 0, keep: 1 } : null; };
    [380, 420, 460].forEach(function (g) { hit(T, g, { kb: 0, stop: 12, shake: 1, star: 0, sparks: 3, sparkCols: [COL.seaL, COL.white], white: 0 }); });
    [0, 1, 2].forEach(function (k) { var y = GY - 46 + k * 11, g = SNAP + 10 + k * 22; c.fx.push({ type: 'parts', g0: g, x: cx, y: y, n: 10, seed: 40 + k, spd: [120, 260], ang: [-3.1, -2.4], grav: 300, life: 260, cols: [COL.white, COL.seaL, COL.gold], size: 1, streak: 0.04 }); c.fx.push({ type: 'line', g0: g - 10, x0: cx - 16, y0: y, x1: cx + 16, y1: y + 2, w: 2, life: 160, col: COL.white, deep: COL.seaD }); if (k < 2 || full) hit(T, g, { kb: 0, stop: 20, shake: 2, star: 6, sparks: 4 }); });
    if (!full) {
      kill(T, KILLG, { dmg: 380, death: 'split', stop: 120, shake: 5, col: COL.seaL, numDelay: 130 }); T.cam(KILLG, 110);
      T.vict(KILLG + 300);
      return fin(T, KILLG + 560, [60, EXT + 60, EXT + 120, WRAP + 40, WRAP + 100, SNAP - 10, SNAP + 20, SNAP + 50, KILLG + 0.5, KILLG + 200], WRAP + 110);
    }
    // FULL: a ring over his head, then one straight line from the sky through the foe
    var RING0 = KILLG + 40, RING1 = RING0 + 340, DROP = RING1 + 70, KG = DROP;
    f.lift = function (g) { return g < SNAP ? 0 : g < KG ? -14 * eo((g - SNAP) / 160) : -14; };
    var fp = f.pose; f.pose = function (g) { if (g >= SNAP && g < KG) return { anim: 'hurt_air', tick: 0, keep: 1, dx: Math.sin(g * 0.07) }; return fp(g); };
    var RC = [HX + 2, GY - 92];
    function ring2(g) { var h = [HX + 2, GY - 58], out = [], i;
      if (g < RING0 || g >= DROP + 160) return null;
      if (g < RING1) { var r = Math.max(2, 30 * eo((g - RING0) / 120)), wob = Math.sin((g - RING0) * 0.05) * 2; for (i = 0; i <= N; i++) { var a = Math.PI / 2 + 2 * Math.PI * i / N; out.push([h[0] + (r + wob * Math.sin(3 * a)) * Math.cos(a), h[1] - r + (r + wob * Math.sin(3 * a)) * Math.sin(a)]); } return out; }
      var q = eo(clamp((g - RING1) / (DROP - RING1), 0, 1)), top = [lerp(RC[0], cx, q), lerp(h[1] - 60, -8, q)], bot = [cx, lerp(-8, GY, q)];
      for (i = 0; i <= 8; i++) out.push([lerp(h[0], top[0], i / 8), lerp(h[1], top[1], i / 8) - Math.sin(Math.PI * i / 8) * 10]);
      for (i = 1; i <= 18; i++) out.push([lerp(top[0], bot[0], i / 18), lerp(top[1], bot[1], i / 18)]);
      if (g > DROP) { var bk = eo((g - DROP) / 160); out = out.slice(0, Math.max(2, R(out.length * (1 - bk)))); }
      return out; }
    c.fx.push({ type: 's1ribbon', g0: 0, life: DROP + 170, pts: ring2, col: COL.sea, light: COL.seaL });
    c.fx.push({ type: 'speed', g0: RING0 + 120, x0: 0, x1: 200, y0: 10, y1: 70, n: 10, seed: 6, life: RING1 - RING0 - 120, col: COL.seaL });
    T.pose(KILLG, RING1, function (g) { return { anim: 'downslash', tick: 0, x: HX, nw: 1, outline: g > RING1 - 120 && (Math.floor(g / 40) & 1) ? COL.seaL : null }; });
    T.pose(RING1, DROP + 300, function (g) { return { anim: 'downslash', tick: g < DROP ? 2 : g < DROP + 100 ? 3 : 4, x: HX, nw: g < DROP + 160 ? 1 : 0, smear: g < DROP ? 1 : 0, smearCol: COL.seaL }; });
    c.fx.push({ type: 'pillar', g0: KG, x: cx + 6, w: 22, h: 110, seed: 4, life: 460, cols: [COL.seaD, COL.sea, COL.seaL, COL.white], back: 1 });
    c.fx.push({ type: 'crack', g0: KG, x: cx, n: 9, r: 52, seed: 2, life: 900, glow: COL.seaL });
    c.fx.push({ type: 'ring', g0: KG, x: cx, y: GY, r0: 4, r1: 70, th: 3, sq: 0.25, col: COL.seaL, col2: COL.white, life: 360 });
    kill(T, KG, { dmg: 920, death: 'shatter', stop: 170, shake: 8, col: COL.seaL, pow: 1.4 });
    T.vict(DROP + 300);
    return fin(T, DROP + 640, [EXT + 120, WRAP + 100, SNAP + 30, KILLG + 0.5, RING0 + 100, RING0 + 220, RING1 - 20, RING1 + 40, KG, KG + 0.5, KG + 200, KG + 450], RING1 - 30);
  });

  /* ================================================================ K. RETURN TO SENDER (cannonball riposte, rare: the horizon reacts) */
  K.reg('sender', { name: 'RETURN TO SENDER', rarity: 'rare', weapon: 'brasscut', foe: 'recruit',
    idea: 'the world shoots first: a far ship fires, the ball grows as it comes, the hero bats it back with the flat of his blade, PING, through the foe and all the way home: the ship on the horizon blows up',
    ideaFull: 'NEW BEAT: the ship breaks in two and sinks, and its loot comes back the same way: a shower of coins arcs across the sea onto the deck and into the counter',
    port: 'easy: ship = 3 sprites (whole, bow, stern) moved down behind a sea strip; ball = one sprite scaled 1x/2x; coins = a label pool',
    weak: 'the far ship is tiny (24 px) at the horizon: the explosion reads, the ship before it barely does' }, function (full) {
    var T = T0({ name: 'RETURN TO SENDER', rarity: 'rare', weapon: 'brasscut', foe: 'recruit', trail: COL.fire }, full), c = T.c, f = T.f, cx = T.cx;
    var SHX = 200, SHY = 86, MZ = 40, BAT = 440, HOME = 780, HB = [HX + 20, GY - 38];
    c.ship = function (g) { if (g < HOME) return { x: SHX, y: SHY, tilt: 0 }; var a = (g - HOME) / 1000; return { x: SHX, y: SHY, tilt: Math.min(0.5, a * 1.4), sink: Math.min(30, a * 30), split: full ? Math.min(6, a * 16) : 0 }; };
    var ball = function (g) { if (g < MZ) return null; if (g < BAT) { var q = clamp((g - MZ) / (BAT - MZ), 0, 1); return { x: lerp(SHX - 16, HB[0], q), y: lerp(SHY - 4, HB[1], q) - Math.sin(Math.PI * q) * 30, r: R(lerp(2, 4, q)) }; } if (g < HOME) { var q2 = clamp((g - BAT) / (HOME - BAT), 0, 1), e = 1 - (1 - q2) * (1 - q2); return { x: lerp(HB[0], SHX, e), y: lerp(HB[1], SHY - 3, e) - Math.sin(Math.PI * e) * 8, r: R(lerp(4, 2, e)) }; } return null; };
    var CROSS = K.crossAt(function (g) { return ball(g) || { x: 999 }; }, cx, BAT + 1, HOME - 1);
    c.fx.push({ type: 's1ball', g0: 0, life: HOME, path: ball, hot: 1, col: '#7A1622', light: COL.fire });
    c.fx.push({ type: 'star', g0: MZ, x: SHX - 17, y: SHY - 4, L: 7, col: COL.fire, life: 110 }); c.fx.push({ type: 'puff', g0: MZ, x: SHX - 18, y: SHY - 6, n: 6, r: 8, seed: 2, life: 420, cols: [COL.smokeL, COL.smoke] });
    c.fx.push({ type: 'glint', g0: 200, x: HX - 2, y: GY - 66, s: 6, life: 140, col: COL.pale });
    T.pose(0, 300, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    T.pose(300, BAT - 20, function (g) { return { anim: 'crouch', tick: 0, x: HX - 3, sx: 1.06, sy: 0.94 }; });
    T.pose(BAT - 20, HOME + 40, function (g) { return { anim: 'flurry_a', tick: g < BAT + 20 ? 0 : g < BAT + 140 ? 1 : 2, x: HX + 2, smear: g < BAT + 10 ? 1 : 0, smearCol: COL.fire }; });
    c.fx.push({ type: 'arc', g0: BAT - 20, x: HX + 14, y: GY - 34, r: 28, a0: 1.2, a1: -2.2, th: 6, life: 120, col: COL.fire, edge: COL.pale, deep: COL.orange });
    c.fx.push({ type: 'star', g0: BAT, x: HB[0], y: HB[1], L: 13, col: COL.pale, life: 130 }); c.fx.push({ type: 'ring', g0: BAT, x: HB[0], y: HB[1], r0: 3, r1: 22, th: 2, col: COL.pale, life: 200 });
    c.stop(BAT, 110); c.shakes.push({ g: BAT, amp: 2, dur: 100 });
    kill(T, CROSS, { dmg: 210, death: 'star', launch: [380, -200, 12], stop: 90, shake: 3, col: COL.fire });
    c.fx.push({ type: 'speed', g0: BAT, x0: HX + 20, x1: W, y0: GY - 50, y1: GY - 26, n: 5, seed: 6, life: 160, col: COL.pale });
    // the boom on the horizon
    c.fx.push({ type: 'star', g0: HOME, x: SHX, y: SHY - 8, L: 16, col: COL.fire, life: 180 }); c.fx.push({ type: 'ring', g0: HOME, x: SHX, y: SHY - 8, r0: 3, r1: 36, th: 2, col: COL.orange, col2: COL.fire, life: 320 });
    c.fx.push({ type: 'pillar', g0: HOME, x: SHX, base: SHY, w: 12, h: 46, seed: 3, life: 420, cols: [COL.redD, COL.red, COL.orange, COL.fire] });
    c.fx.push({ type: 'puff', g0: HOME + 40, x: SHX, y: SHY - 8, n: 12, r: 16, seed: 9, life: 700, cols: [COL.smokeL, COL.smoke] });
    c.fx.push({ type: 'parts', g0: HOME, x: SHX, y: SHY - 4, n: 18, seed: 5, spd: [60, 160], ang: [-2.9, -0.3], grav: 300, life: 500, cols: [COL.fire, COL.orange, COL.ink], size: 1 });
    c.shakes.push({ g: HOME, amp: 1, dur: 120 });
    if (!full) { T.vict(HOME + 40); return fin(T, HOME + 520, [MZ + 10, 150, 280, BAT - 20, BAT + 0.5, CROSS, CROSS + 0.5, CROSS + 120, HOME - 40, HOME + 20, HOME + 200, HOME + 450], HOME + 30); }
    // FULL: the loot comes home: coins arc over the sea onto the deck round the hero, then up into the counter
    var C1 = HOME + 240, NC = 14, GAPC = 24, DURC = 360, C2 = C1 + NC * GAPC + DURC - 120, DUR2 = 360, rr = rng(4);
    c.fx.push({ type: 's1coins', g0: C1, x0: SHX, y0: SHY - 8, x1: HX + 8, y1: GY - 4, n: NC, gap: GAPC, dur: DURC, life: NC * GAPC + DURC, seed: 9, spread: 8 });
    c.fx.push({ type: 'parts', g0: C1 + DURC, x: HX + 8, y: GY - 6, n: 20, seed: 13, spd: [60, 140], ang: [-2.6, -0.5], grav: 900, life: NC * GAPC + 200, cols: [COL.gold, COL.goldD], size: 2 });
    c.fx.push({ type: 's1coins', g0: C2, x0: HX + 8, y0: GY - 8, x1: W - 16, y1: 12, n: NC, gap: 18, dur: DUR2, life: NC * 18 + DUR2, seed: 2, spread: 24 });
    c.count = function (g) { if (g < C2) return { n: 3120 }; var k = Math.max(0, Math.min(NC, Math.floor((g - C2 - DUR2) / 18) + 1)); return { n: 3120 + 40 * k, bump: k > 0 && k <= NC && (g - C2 - DUR2) % 18 < 12 }; };
    T.vict(HOME + 40);
    return fin(T, C2 + NC * 18 + DUR2 + 300, [BAT + 0.5, CROSS + 0.5, HOME + 20, HOME + 200, C1 + 150, C1 + 300, C1 + 480, C2 - 40, C2 + 200, C2 + 400, C2 + 600], HOME + 260);
  });
})();
