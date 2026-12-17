/* S1 BLADES, part A: LANTERN SNUFF, SCISSOR SNAP, KEEL BREAKER, GULL'S TETHER, NEEDLEPOINT CONSTELLATION, BOOMERANG GULLS. Each: short + full form. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, swing2 = E.swing2;
  var K = window.S1, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;

  /* ================================================================ A. LANTERN SNUFF (draw-cut, legendary: owns the light of the whole deck) */
  K.reg('lantern', { name: 'LANTERN SNUFF', rarity: 'legendary', weapon: 'longblade', foe: 'cadet',
    idea: 'the cut happens in the dark: the deck lanterns go out one by one (a rhythm you can count), one hair line crosses the black, lights on, he is already behind the foe',
    ideaFull: 'NEW BEAT: lights on and the foe is still standing; he sheathes, CLICK, and the line opens through the foe AND the sail behind him (the sail\'s lower half drops to the deck)',
    port: 'easy: a black overlay frame (one image label faded), lantern on/off sprites, one line sprite, an outline copy of one hero frame; the falling sail half is a second sail sprite',
    weak: 'the hero\'s pale outline in the dark is thin at phone size' }, function (full) {
    var T = T0({ name: 'LANTERN SNUFF', rarity: 'legendary', weapon: 'longblade', foe: 'cadet', trail: COL.pale }, full), c = T.c, f = T.f, cx = T.cx;
    var L1 = 150, L2 = 215, L3 = 280, CUT = 330, ON = 420, CLICK = 660, XB = cx + 70, KY = 0.35;   // the cut line: y = 95 + KY (x - 136)
    function ly(x) { return 95 + KY * (x - 136); }
    c.lanternFront = 1;
    c.lit = function (g) { if (g >= ON && g < ON + 60) return [2, 2, 2]; if (full && g >= CLICK && g < CLICK + 50) return [2, 2, 2]; return [g < L3 || g >= ON ? 1 : 0, g < L2 || g >= ON ? 1 : 0, g < L1 || g >= ON ? 1 : 0]; };
    function dark(g) { return g < L1 ? 0 : g < L2 ? 0.22 : g < L3 ? 0.42 : g < CUT - 10 ? 0.6 : g < ON ? 0.9 : 0; }
    [L1, L2, L3].forEach(function (lg, i) { c.fx.push({ type: 'puff', g0: lg, x: K.LX[2 - i], y: 92, n: 5, r: 8, seed: 3 + i, life: 300, cols: [COL.smokeL, COL.smoke] }); });
    c.fx.push({ type: 'glint', g0: 90, x: HX + 6, y: GY - 30, s: 6, life: 120, col: COL.pale });
    T.pose(0, CUT, function (g) { var u = clamp(g / 200, 0, 1); return { anim: 'crouch', tick: 3, x: HX - 2 * eo(u), sx: 1 + 0.06 * eo(u), sy: 1 - 0.06 * eo(u) }; });
    T.pose(CUT, ON, { hide: 1, anim: 'idle', tick: 0, x: -99 });
    T.pose(ON, 2000, { anim: 'flurry_c', tick: 2, x: XB });
    c.paint = function (X, g, t, layer) { if (layer !== 'front') return; var d = dark(g);
      if (d > 0) { X.fillStyle = 'rgba(6,4,12,' + d + ')'; X.fillRect(-10, -10, W + 20, H + 20); }
      if (g >= CUT && g < ON) { var a = g - CUT, q = eo(a / 40), x0 = lerp(cx, -10, q), x1 = lerp(cx, W + 10, q); X.fillStyle = COL.cyanD; pline(X, x0, ly(x0) + 1, x1, ly(x1) + 1, 1); X.fillStyle = COL.pale; pline(X, x0, ly(x0), x1, ly(x1), a < 40 ? 2 : 1);
        E.fig(X, T.h, { anim: 'flurry_c', tick: 2, x: XB, mode: 'edge:' + COL.pale }); if (a < 40) E.fig(X, T.h, { anim: 'dash', tick: 0, x: lerp(HX, XB, 0.5), mode: 'edge:' + COL.cyanD }); }
      if (full && g >= ON && g < CLICK) { X.fillStyle = COL.pale; pline(X, cx - 14, ly(cx - 14), cx + 14, ly(cx + 14), 1, (Math.floor(g / 60) & 1) ? 1 : 0.5); }
      if (full && g >= CLICK && g < CLICK + 140) { var a2 = g - CLICK, w = a2 < 50 ? 3 : 1; X.fillStyle = COL.cyanD; pline(X, -10, ly(-10) + 1, W + 10, ly(W + 10) + 1, w); X.fillStyle = a2 < 34 ? COL.white : COL.pale; pline(X, -10, ly(-10), W + 10, ly(W + 10), w); } };
    if (!full) {
      kill(T, ON, { dmg: 2400, death: 'split', stop: 140, shake: 5, col: COL.pale });
      T.home(640, 220, XB);
      return fin(T, 900, [100, L1 + 30, L2 + 30, L3 + 30, CUT + 20, CUT + 60, ON, ON + 0.5, ON + 120, 700], CUT + 50);
    }
    hit(T, ON, { kb: 0, stop: 120, star: 0, sparks: 0, white: 0 });
    T.pose(ON, CLICK + 1, function (g) { return g < 560 ? { anim: 'flurry_c', tick: 2, x: XB } : { anim: 'crouch', tick: g < CLICK - 30 ? 3 : 0, x: XB }; });
    c.fx.push({ type: 'glint', g0: CLICK - 10, x: XB - 6, y: GY - 28, s: 8, life: 140, col: COL.gold });
    T.pose(CLICK, 900, { anim: 'idle', tick: 0, x: XB });
    kill(T, CLICK, { dmg: 4800, death: 'split', stop: 170, shake: 7, col: COL.pale });
    c.sail = function (g) { if (g < CLICK) return null; var s = (g - CLICK) / 1000; return { x0: 136, y0: 95, k: KY, dx: R(6 * eo(s / 0.4)), dy: Math.min(70, 0.5 * 500 * s * s), glow: g < CLICK + 200 }; };
    c.fx.push({ type: 'parts', g0: CLICK, x: 18, y: R(ly(18)), n: 10, seed: 4, spd: [60, 140], ang: [-2.8, -0.4], grav: 500, life: 400, cols: [COL.pale, COL.gold], size: 1 });
    T.home(900, 220, XB);
    return fin(T, 1180, [100, L2 + 30, CUT + 20, CUT + 60, ON + 0.5, ON + 140, 600, CLICK - 5, CLICK + 0.5, CLICK + 120, CLICK + 300, 1000], CLICK + 30);
  });

  /* ================================================================ B. SCISSOR SNAP (twin blades, epic: owns the camera) */
  K.reg('scissor', { name: 'SCISSOR SNAP', rarity: 'epic', weapon: 'twin', foe: 'smuggler',
    idea: 'twin blades as ONE tool: an X of light opens on the foe (wider, wider, a glint at the pivot) and snaps shut into one white line',
    ideaFull: 'NEW BEAT: the first snap throws him up; the hero vaults over him and a second, vertical pair of scissors closes in the air',
    port: 'easy: two blade sprites rotated about one pivot, one white line frame; camera 2x is one whole-number scale of the stage',
    weak: 'the open X sits over the foe for 150 ms (his face is behind the pivot)' }, function (full) {
    var T = T0({ name: 'SCISSOR SNAP', rarity: 'epic', weapon: 'twin', foe: 'smuggler', trail: COL.vioL }, full), c = T.c, f = T.f, cx = T.cx, OPEN = 190, SNAP = 380, HXI = cx - 42;
    c.fx.push({ type: 'glint', g0: 60, x: HX - 8, y: GY - 50, s: 6, life: 100, col: COL.vioL });
    T.pose(0, 120, { anim: 'crouch', tick: 3, x: HX - 2, sx: 1.06, sy: 0.94 });
    T.pose(120, OPEN, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, HXI, eo((g - 120) / 70)), sx: 1.3, sy: 0.88, smear: 1, smearCol: COL.vioL }; });
    c.fx.push({ type: 'dust', g0: 120, x: HX, y: GY, n: 5, dir: -1, seed: 9, life: 260 });
    T.pose(OPEN, SNAP - 40, { anim: 'flurry_a', tick: 0, x: HXI });
    T.pose(SNAP - 40, 560, function (g) { return { anim: 'flurry_b', tick: g < SNAP ? 0 : g < SNAP + 90 ? 1 : 2, x: HXI + (g < SNAP ? 2 : 4), smear: g < SNAP ? 1 : 0, smearCol: COL.vioL }; });
    c.fx.push({ type: 's1scissor', g0: OPEN, x: cx, y: GY - 30, base: -0.1, open0: 0.25, open1: 0.9, tOpen: SNAP - OPEN - 40, snap: 40, L: 30, life: SNAP - OPEN + 170, col: COL.vioL, deep: '#E0C0FF', edge: COL.white });
    if (!full) {
      kill(T, SNAP, { dmg: 320, death: 'split', stop: 130, shake: 5, col: COL.vioL, numDelay: 130 }); T.cam(SNAP, 110);
      T.home(560, 200, HXI);
      return fin(T, 820, [60, 160, OPEN + 40, OPEN + 120, SNAP - 20, SNAP, SNAP + 0.5, SNAP + 60, SNAP + 160, 660], SNAP - 15);
    }
    var UP = 30, S2 = 640, SNAP2 = 800;
    hit(T, SNAP, { dmg: 140, size: 3, ncol: COL.gold, nshade: COL.orange, numDelay: 130, numLife: 420, stop: 110, shake: 4, star: 12, sparks: 10, col: COL.vioL, kb: 0 }); T.cam(SNAP, 100);
    f.lift = function (g) { return g < SNAP ? 0 : -UP * Math.sin(Math.PI / 2 * Math.min(1, (g - SNAP) / 160)); };
    f.pose = function (g) { return g >= SNAP && g < SNAP2 ? { anim: 'hurt_air', tick: 0, keep: 1, dx: Math.sin(g * 0.06) } : null; };
    var XR = cx + 40, YA = GY - 26;
    T.pose(SNAP + 40, S2, function (g) { return B.hop(g, SNAP + 40, S2 - SNAP - 40, HXI, XR, 44, GY, YA, COL.vioL); });
    T.pose(S2, SNAP2 - 30, { anim: 'flurry_a', tick: 0, x: XR, y: YA, flip: true });
    T.pose(SNAP2 - 30, SNAP2 + 120, function (g) { return { anim: 'flurry_b', tick: g < SNAP2 ? 0 : 1, x: XR - 2, y: YA, flip: true, smear: g < SNAP2 ? 1 : 0, smearCol: COL.vioL }; });
    c.fx.push({ type: 's1scissor', g0: S2, x: cx, y: GY - 30 - UP, base: Math.PI / 2 + 0.1, open0: 0.25, open1: 0.95, tOpen: SNAP2 - S2 - 40, snap: 40, L: 30, life: SNAP2 - S2 + 170, col: COL.vioL, deep: '#E0C0FF', edge: COL.white });
    kill(T, SNAP2, { dmg: 640, death: 'shatter', stop: 170, shake: 7, col: COL.vioL, pow: 1.3 });
    T.pose(SNAP2 + 120, SNAP2 + 260, function (g) { return B.hop(g, SNAP2 + 120, 140, XR, XR, 0, YA, GY, COL.vioL); });
    T.pose(SNAP2 + 260, SNAP2 + 330, function (g) { return B.land(g, SNAP2 + 260, XR); });
    T.home(SNAP2 + 330, 220, XR);
    return fin(T, 1400, [60, 160, OPEN + 120, SNAP, SNAP + 0.5, SNAP + 160, S2 - 60, S2 + 80, SNAP2 - 20, SNAP2 + 0.5, SNAP2 + 120, 1250], S2 + 90);
  });

  /* ================================================================ C. KEEL BREAKER (greatsword, legendary: the deck itself throws him) */
  K.reg('keel', { name: 'KEEL BREAKER', rarity: 'legendary', weapon: 'heavy', foe: 'bruiser',
    idea: 'weight you can see: he drags the greatsword (sparks), lifts it, leaps and slams the deck IN FRONT of the foe; the plank under him flips up like a catapult and fires him off the screen',
    ideaFull: 'NEW BEAT: he comes back down. His shadow grows on the deck, the hero takes a batting stance, waits... and hits a home run to the horizon',
    port: 'easy: the plank is one sprite rotated about its end; the shadow is a scaled ellipse sprite; scene recolour = a pre-made gold deck',
    weak: 'the catapult plank is short (34 px) and brown on brown: it reads as a board only in motion' }, function (full) {
    var T = T0({ name: 'KEEL BREAKER', rarity: 'legendary', weapon: 'heavy', foe: 'bruiser', trail: COL.gold }, full), c = T.c, f = T.f, cx = T.cx, SL = 540, XS = cx - 44, PX = cx - 24;
    T.pose(0, 200, function (g) { return { anim: 'crouch', tick: 3, x: HX - 8 * eo(g / 200), sx: 1.06, sy: 0.94 }; });
    for (var i = 0; i < 4; i++) c.fx.push({ type: 'parts', g0: 20 + i * 45, x: HX - 30 - i * 2, y: GY - 1, n: 5, seed: 30 + i, spd: [60, 150], ang: [-2.9, -2.2], grav: 600, life: 220, cols: [COL.fire, COL.pale, COL.orange], size: 1, streak: 0.04 });
    c.fx.push({ type: 'line', g0: 20, x0: HX - 22, y0: GY + 1, x1: HX - 42, y1: GY + 1, w: 1, life: 600, col: '#2A1810', deep: '#2A1810' });
    c.fx.push({ type: 'gather', g0: 200, x: HX - 12, y: GY - 64, r: 30, n: 24, seed: 7, life: 180, cols: [COL.pale, COL.gold, COL.orange] });
    T.pose(200, 380, function (g) { return { anim: 'downslash', tick: 0, x: HX - 8, outline: (Math.floor((g - 200) / 45) & 1) ? COL.gold : null }; });
    T.pose(380, SL, function (g) { return B.hop(g, 380, SL - 380, HX - 8, XS, 46, GY, GY, COL.gold); });
    T.pose(SL, SL + 200, function (g) { return g < SL + 120 ? { anim: 'downslash', tick: g < SL + 50 ? 2 : 3, x: XS, smear: g < SL + 40 ? 1 : 0, smearCol: COL.gold } : B.land(g, SL + 120, XS, COL.gold); });
    c.fx.push({ type: 'arc', g0: SL - 30, x: XS + 10, y: GY - 34, r: 36, a0: -2.3, a1: 0.7, th: 9, life: 170, col: COL.gold, edge: COL.pale, deep: COL.orange });
    c.fx.push({ type: 's1plank', g0: SL, x: PX, y: GY + 1, len: 42, up: 0.75, hold: 260, life: 420 });
    c.fx.push({ type: 'crack', g0: SL, x: PX, n: 8, r: 46, seed: 6, life: 900, glow: COL.gold });
    c.fx.push({ type: 'ring', g0: SL, x: PX, y: GY, r0: 4, r1: 60, th: 3, sq: 0.25, col: COL.gold, col2: COL.dust, life: 320 });
    c.fx.push({ type: 'debris', g0: SL, x: PX, y: GY - 6, n: 16, seed: 5, spd: [130, 300], ang: [-2.8, -0.3], grav: 900, life: 580, cols: [COL.wood, COL.woodD, COL.woodL, COL.dust], size: 2 });
    c.shakes.push({ g: SL, amp: 6, dur: 260, dir: 'xy' }); c.stop(SL, 90);
    var LA = SL + 30;
    if (!full) {
      kill(T, LA, { dmg: 6400, death: 'star', launch: [30, -640, 7], stop: 150, shake: 8, col: COL.gold });
      T.bgAt(SL, SL + 380, 'gold');
      T.home(SL + 220, 220, XS);
      return fin(T, 1020, [60, 160, 260, 360, 460, SL, SL + 0.5, LA, LA + 0.5, LA + 120, LA + 300, 900], LA + 60);
    }
    var TOP = LA + 430, BAT = TOP + 360;
    hit(T, LA, { dmg: 3200, size: 3, numLife: 450, ncol: COL.gold, nshade: COL.orange, stop: 150, shake: 8, star: 14, sparks: 12, col: COL.gold, kb: 0 });
    T.bgAt(SL, SL + 380, 'gold');
    f.lift = function (g) { if (g < LA) return 0; if (g < TOP) return -170 * eo((g - LA) / (TOP - LA)); if (g < BAT) return lerp(-170, -12, ei((g - TOP) / (BAT - TOP))); return -12; };
    f.pose = function (g) { return g >= LA && g < BAT + 10 ? { anim: 'tumble', tick: Math.floor(g / 60) & 3, keep: 1 } : null; };
    c.fx.push({ type: 's1shadow', g0: TOP - 60, life: BAT - TOP + 80, x: function () { return cx; }, r: function (g) { return g < TOP ? 2 : 2 + 18 * ei((g - TOP) / (BAT - TOP)); }, rMax: 20, back: 1 });
    var XB = cx - 34;
    T.pose(SL + 200, SL + 330, function (g) { return B.hop(g, SL + 200, 130, XS, XB, 6, GY, GY, COL.gold); });
    T.pose(SL + 330, BAT - 30, function (g) { return { anim: 'crouch', tick: 3, x: XB - (g > BAT - 140 ? 2 : 0), sx: 1.06, sy: 0.94, outline: g > BAT - 120 && (Math.floor(g / 40) & 1) ? COL.gold : null }; });
    c.fx.push({ type: 'glint', g0: BAT - 160, x: XB - 18, y: GY - 40, s: 8, life: 140, col: COL.pale });
    T.pose(BAT - 30, BAT + 300, function (g) { return { anim: 'flurry_a', tick: g < BAT + 10 ? 0 : g < BAT + 120 ? 1 : 2, x: XB + 6, smear: g < BAT + 10 ? 1 : 0, smearCol: COL.gold }; });
    c.fx.push({ type: 'arc', g0: BAT - 18, x: XB + 18, y: GY - 36, r: 40, a0: 1.3, a1: -2.3, th: 9, life: 170, col: COL.gold, edge: COL.pale, deep: COL.orange });
    kill(T, BAT, { dmg: 12800, death: 'star', launch: [760, -200, 16], stop: 200, shake: 9, col: COL.gold, num: [-10, -10] });
    T.bgAt(BAT, BAT + 360, 'gold');
    c.fx.push({ type: 'glint', g0: BAT + 420, x: 248, y: 70, s: 10, life: 360, col: COL.gold }); c.fx.push({ type: 'ring', g0: BAT + 420, x: 248, y: 70, r0: 2, r1: 16, th: 1, col: COL.pale, life: 260 });
    T.vict(BAT + 300, XB + 6);
    return fin(T, BAT + 900, [100, 300, SL, LA + 0.5, LA + 200, TOP, TOP + 200, BAT - 60, BAT, BAT + 0.5, BAT + 150, BAT + 450], BAT + 0.5);
  });

  /* ================================================================ D. GULL'S TETHER (chain-sickle, rare: marks on the deck) */
  K.reg('tether', { name: "GULL'S TETHER", rarity: 'rare', weapon: 's1sickle', foe: 'recruit',
    idea: 'a weapon that ties: the sickle whirls overhead, flies out, orbits him twice and leaves chain coils round his body; a yank spins him in like a top onto the blade',
    ideaFull: 'NEW BEAT: no cut; the hero swings the bound foe round himself like a hammer throw (two turns, faster) and lets go: he crashes into the deck on the far side',
    port: 'medium: chain = a row of link sprites placed along a line each frame (10-20 labels); coils = 3 ring sprites; the hammer-throw orbit is just positions',
    weak: 'the chain starts at a guessed hand point, it can float 2-3 px off the hand' }, function (full) {
    var T = T0({ name: "GULL'S TETHER", rarity: 'rare', weapon: 's1sickle', foe: 'recruit', dx: 30, trail: '#D8E0EA' }, full), c = T.c, f = T.f, cx = T.cx;
    var THR = 260, ORB = 320, YANK = 560, i;
    var spinC = { x: HX + 2, y: GY - 70 }, orbY = function (g) { return lerp(GY - 50, GY - 20, clamp((g - ORB) / (YANK - ORB), 0, 1)); };
    function orbit(g) { var th = (g - ORB) * 0.052; return { x: cx + 19 * Math.cos(th), y: orbY(g) + 6 * Math.sin(th) }; }
    var hand = function (g) { if (g < THR) return { x: HX + 2, y: GY - 58 }; if (g < YANK) return { x: HX + 18, y: GY - 36 }; return { x: HX + 14, y: GY - 36 }; };
    var headS = function (g) { if (g < THR) { var a = g * 0.045; return { x: spinC.x + 12 * Math.cos(a), y: spinC.y + 6 * Math.sin(a) }; } if (g < ORB) { var q = eo((g - THR) / (ORB - THR)), s0 = { x: spinC.x + 12 * Math.cos(THR * 0.045), y: spinC.y }; var o = orbit(ORB); return { x: lerp(s0.x, o.x, q), y: lerp(s0.y, o.y, q) - Math.sin(Math.PI * q) * 10 }; } return orbit(g); };
    var coils = [400, 470, 540].map(function (g) { return { g: g, x: cx, y: R(orbY(g)), rx: 17, ry: 5 }; });
    c.fx.push({ type: 'glint', g0: 160, x: spinC.x + 12, y: spinC.y, s: 6, life: 100, col: COL.pale });
    coils.forEach(function (cl) { hit(T, cl.g, { kb: 0, stop: 18, shake: 1, star: 0, sparks: 4, sparkCols: ['#D8E0EA', COL.white], white: 0 }); });
    f.pose = function (g) { if (g >= ORB + 20 && g < YANK) return { anim: 'hurt_air', tick: 0, keep: 1 }; return null; };
    T.pose(0, THR, function (g) { return { anim: 'downslash', tick: 0, x: HX, nw: 1 }; });
    T.pose(THR, YANK, function (g) { return { anim: 'flurry_c', tick: g < ORB ? 0 : 1, x: HX + 4, nw: 1, sx: g < THR + 30 ? 1.15 : 1, sy: g < THR + 30 ? 0.9 : 1 }; });
    if (!full) {
      var CT = YANK + 140, PULL = f.x - (HX + 34);
      f.kbAt = function (g) { return g < YANK ? 0 : -PULL * eo(Math.min(1, (g - YANK) / 120)); };
      var fp0 = f.pose; f.pose = function (g) { if (g >= YANK && g < CT) return { anim: 'tumble', tick: Math.floor(g / 30) & 3, keep: 1 }; return fp0(g); };
      var headY = function (g) { if (g < YANK) return headS(g); var q = eo(Math.min(1, (g - YANK) / 80)), p0 = orbit(YANK), h = hand(g); return { x: lerp(p0.x, h.x, q), y: lerp(p0.y, h.y, q) }; };
      c.fx.push({ type: 's1tether', g0: 0, life: YANK + 80, hand: hand, head: headY, coils: coils, unravel: YANK });
      c.fx.push({ type: 'parts', g0: YANK, x: cx, y: GY - 34, n: 14, seed: 12, spd: [80, 200], ang: [-3.1, 0], grav: 400, life: 300, cols: ['#D8E0EA', '#9AA6B8', COL.white], size: 1 });
      T.pose(YANK, YANK + 80, { anim: 'flurry_c', tick: 2, x: HX - 4, nw: 1 });
      T.pose(YANK + 80, CT + 300, function (g) { return swing2(g, YANK + 80, { kind: 'a', ant: 35, str: 25, x: HX, lunge: 6, trail: '#D8E0EA' }); });
      c.fx.push({ type: 'arc', g0: CT - 22, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 7, life: 140, col: '#D8E0EA', edge: COL.white, deep: '#4A5468' });
      kill(T, CT, { dmg: 180, death: 'star', launch: [300, -460, 12], stop: 110, shake: 4, col: COL.white });
      return fin(T, CT + 360, [60, 160, THR + 20, ORB + 40, 420, 500, YANK, YANK + 60, CT - 10, CT, CT + 0.5, CT + 200], 530);
    }
    // FULL: the hammer throw. orbit round the hero on an ellipse, two turns, faster; release; arc to the far side; crash
    var SW0 = YANK + 40, SW1 = SW0 + 520, LAND = SW1 + 260, CXh = HX + 2, CYh = GY - 30, RX = 46, RY = 12, XL = 194;
    function phi(g) { return 4 * Math.PI * ei(clamp((g - SW0) / (SW1 - SW0), 0, 1)); }
    function fpos(g) { if (g < YANK) return { x: f.x, y: GY }; if (g < SW0) { var q = eo((g - YANK) / (SW0 - YANK)); return { x: lerp(f.x, CXh + RX, q), y: lerp(GY, CYh + 30 - 10, q) }; } if (g < SW1) { var p = phi(g); return { x: CXh + RX * Math.cos(p), y: CYh + 20 - RY * Math.sin(p) }; } var q2 = clamp((g - SW1) / (LAND - SW1), 0, 1), x0 = CXh + RX; return { x: lerp(x0, XL, q2), y: lerp(CYh + 20, GY, q2) - Math.sin(Math.PI * q2) * 70 }; }
    f.kbAt = function (g) { return fpos(g).x - f.x; }; f.lift = function (g) { return fpos(g).y - GY; };
    var fp1 = f.pose; f.pose = function (g) { if (g >= YANK && g < LAND + 200) return { anim: 'tumble', tick: g < LAND ? Math.floor(g / 40) & 3 : 2, keep: 1 }; return fp1(g); };
    var head2 = function (g) { if (g < YANK) return headS(g); var p = fpos(g); return { x: p.x - 6, y: p.y - 34, ang: g * 0.02 }; };
    var hand2 = function (g) { if (g < YANK) return hand(g); var p = phi(g), fl = Math.cos(p) < 0; return { x: HX + (fl ? -14 : 14), y: GY - 38 }; };
    c.fx.push({ type: 's1tether', g0: 0, life: SW1, hand: hand2, head: head2, coils: coils, unravel: SW1, foe: f });
    c.fx.push({ type: 'speed', g0: SW0 + 200, x0: 30, x1: 160, y0: GY - 60, y1: GY - 10, n: 10, seed: 4, life: SW1 - SW0 - 200, col: '#D8E0EA' });
    c.fx.push({ type: 'dust', g0: SW0 + 100, x: HX, y: GY, n: 6, dir: 1, seed: 11, life: 400 }); c.fx.push({ type: 'dust', g0: SW0 + 300, x: HX, y: GY, n: 6, dir: -1, seed: 12, life: 400 });
    T.pose(YANK, SW1, function (g) { var p = phi(g), fl = Math.cos(p) < 0; return { anim: 'flurry_c', tick: 2, x: HX + (fl ? 4 : -4), nw: 1, flip: fl }; });
    T.pose(SW1, SW1 + 160, { anim: 'flurry_c', tick: 1, x: HX + 4, nw: 1, sx: 1.12, sy: 0.92 });
    c.stop(SW1, 60);
    kill(T, LAND, { dmg: 720, death: 'shatter', stop: 150, shake: 7, col: COL.white, launch: [0, 0, 0] });
    c.fx.push({ type: 'crack', g0: LAND, x: XL - 4, n: 8, r: 44, seed: 3, life: 900, glow: '#D8E0EA' });
    c.fx.push({ type: 'ring', g0: LAND, x: XL - 4, y: GY, r0: 4, r1: 56, th: 3, sq: 0.25, col: COL.white, col2: COL.dust, life: 320 });
    c.fx.push({ type: 'debris', g0: LAND, x: XL - 4, y: GY - 6, n: 14, seed: 8, spd: [120, 280], ang: [-2.8, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL, COL.dust], size: 2 });
    T.vict(SW1 + 160);
    return fin(T, LAND + 520, [160, ORB + 40, 500, YANK + 20, SW0 + 120, SW0 + 300, SW0 + 420, SW1, SW1 + 120, LAND - 10, LAND + 0.5, LAND + 200], SW1 + 120);
  });

  /* ================================================================ E. NEEDLEPOINT (rapier, legendary: night falls as the stars appear) */
  var ANCHOR = [[0, -24], [0, -15], [-9, -15], [9, -15], [0, 8], [-12, 0], [12, 0]], ORDER = [2, 0, 3, 1, 5, 6, 4], LINES = [[0, 1], [2, 1], [1, 3], [1, 4], [4, 5], [4, 6]];
  K.reg('needle', { name: 'NEEDLEPOINT', rarity: 'legendary', weapon: 's1rapier', foe: 'fencer',
    idea: 'a rapier makes POINTS, not arcs: seven pokes leave seven stars on the foe; he steps back, the stars join into a constellation (an anchor) and burst',
    ideaFull: 'NEW BEAT: the anchor lifts off him into the night sky and hangs there as a star sign; he points his rapier up and the whole constellation DROPS ANCHOR onto the foe',
    port: 'easy: star = one sprite, lines = one stretched 1 px sprite each (6), the night deck is a pre-made palette; the drop is the same sprites moved + vertical speed lines',
    weak: 'seven tiny thrusts all use the same flurry_c pose: the poke rhythm reads, the poses do not vary' }, function (full) {
    var T = T0({ name: 'NEEDLEPOINT', rarity: 'legendary', weapon: 's1rapier', foe: 'fencer', trail: COL.cyanL }, full), c = T.c, f = T.f, cx = T.cx, cy = GY - 30;
    var DI = 160, P0 = 220, GAP = 55, BACK = P0 + 7 * GAP, J0 = BACK + 110, BURST = J0 + LINES.length * 30 + 40, XH = cx - 38;
    var app = []; ORDER.forEach(function (pi, k) { app[pi] = P0 + k * GAP; });
    var cons = { type: 's1cons', g0: 0, life: 5000, pts: ANCHOR, app: app, lines: LINES.map(function (l, j) { return [l[0], l[1], J0 + j * 30]; }), cx: cx, cy: cy, col: COL.cyanL, deep: COL.cyanD, flash: BURST };
    c.fx.push(cons);
    c.fx.push({ type: 'glint', g0: 100, x: HX + 26, y: GY - 34, s: 6, life: 100, col: COL.pale });
    T.pose(0, DI, { anim: 'crouch', tick: 3, x: HX - 2 });
    T.pose(DI, P0 - 20, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, XH, eo((g - DI) / 40)), sx: 1.25, sy: 0.9, smear: 1, smearCol: COL.cyanL }; });
    T.pose(P0 - 20, BACK, function (g) { var k = Math.floor((g - (P0 - 20)) / GAP), a = g - (P0 - 20) - k * GAP, lo = ANCHOR[ORDER[Math.min(6, k)]][1] > -5; return a < 18 ? { anim: 'crouch', tick: 3, x: XH - 2 } : a < 40 ? { anim: lo ? 'flurry_b' : 'flurry_c', tick: 0, x: XH + 5, smear: 1, smearCol: COL.cyanL } : { anim: lo ? 'flurry_b' : 'flurry_c', tick: 1, x: XH + 3 }; });
    ORDER.forEach(function (pi, k) { var g = P0 + k * GAP; c.fx.push({ type: 'line', g0: g - 12, x0: XH + 30, y0: GY - 32, x1: cx + ANCHOR[pi][0], y1: cy + ANCHOR[pi][1], w: 1, life: 70, col: COL.pale, deep: COL.cyanD }); hit(T, g, { kb: 1, stop: k === 6 ? 40 : 0, shake: 1, star: 0, sparks: 3, sparkCols: [COL.cyanL, COL.white], white: 0 }); });
    T.pose(BACK, J0, function (g) { return B.hop(g, BACK, J0 - BACK, XH, HX, 10, GY, GY, COL.cyanL); });
    T.pose(J0, BURST + 30, function (g) { return { anim: 'downslash', tick: 0, x: HX, outline: (Math.floor(g / 50) & 1) ? COL.cyanL : null }; });
    T.bgAt(P0, full ? 5000 : BURST + 300, 'night');
    if (!full) {
      cons.endAt = BURST + 110;
      kill(T, BURST, { dmg: 5600, death: 'shatter', stop: 160, shake: 6, col: COL.cyanL, sparkCols: [COL.cyanL, COL.white, COL.pale], pow: 1.3 });
      c.fx.push({ type: 'ring', g0: BURST, x: cx, y: cy - 6, r0: 6, r1: 50, th: 3, col: COL.cyanL, col2: COL.white, life: 300 });
      T.pose(BURST + 30, BURST + 400, function (g) { return { anim: 'flurry_c', tick: 2, x: HX }; }); T.vict(BURST + 400);
      return fin(T, BURST + 700, [100, P0, P0 + GAP * 2, P0 + GAP * 4, P0 + GAP * 6 + 5, BACK + 60, J0 + 60, J0 + 150, BURST - 10, BURST + 0.5, BURST + 200], BURST - 8);
    }
    var L0 = BURST + 40, L1 = L0 + 320, MET = L1 + 120, HITM = MET + 160, SKY = { tx: 112, ty: 40, sc: 1.3 };
    hit(T, BURST, { dmg: 0, kb: 6, stop: 90, star: 0, sparks: 10, sparkCols: [COL.cyanL, COL.white], white: 0, shake: 3 });
    cons.lift = { g0: L0, g1: L1, tx: SKY.tx, ty: SKY.ty, sc: SKY.sc }; cons.lift2 = { g0: MET, g1: HITM, tx: cx, ty: cy - 6, sc: 1.7 }; cons.endAt = HITM + 60;
    c.fx.push({ type: 'vspeed', g0: MET, x0: cx - 24, x1: cx + 24, n: 10, seed: 8, life: HITM - MET + 120, col: COL.cyanL, dir: 1 });
    f.pose = function (g) { return g >= BURST + 60 && g < HITM ? { anim: 'hit', tick: 2, keep: 1, dx: Math.sin(g * 0.05) } : null; };
    T.pose(BURST + 30, HITM + 160, function (g) { return { anim: 'downslash', tick: 0, x: HX, outline: g > MET - 100 && (Math.floor(g / 40) & 1) ? COL.cyanL : null }; });
    c.fx.push({ type: 'glint', g0: L1 - 40, x: HX - 4, y: GY - 66, s: 8, life: 160, col: COL.pale });
    var mx0 = SKY.tx + ANCHOR[4][0] * SKY.sc, my0 = SKY.ty + ANCHOR[4][1] * SKY.sc;
    c.flashes.push({ g0: HITM, dur: 66, kind: 'neg', ink: COL.cyanL, col: COL.blk });
    kill(T, HITM, { dmg: 24000, death: 'shatter', stop: 200, shake: 9, col: COL.cyanL, sparkCols: [COL.cyanL, COL.white, COL.pale], pow: 1.6 });
    c.fx.push({ type: 'ring', g0: HITM, x: cx, y: cy, r0: 8, r1: 80, th: 4, col: COL.cyanL, col2: COL.white, life: 400 }); c.fx.push({ type: 'crack', g0: HITM, x: cx, n: 9, r: 56, seed: 5, life: 900, glow: COL.cyanL });
    T.vict(HITM + 160);
    return fin(T, HITM + 760, [P0 + GAP * 3, BACK + 60, J0 + 150, BURST, L0 + 150, L1, MET + 60, MET + 120, HITM, HITM + 0.5, HITM + 200, HITM + 600], L1 + 20);
  });

  /* ================================================================ F. BOOMERANG GULLS (thrown blades that return, rare) */
  K.reg('boomerang', { name: 'BOOMERANG GULLS', rarity: 'rare', weapon: 'twin', foe: 'cadet',
    idea: 'empty hands are the anticipation: both blades fly out on a wide loop (one high, one low), cut on the way out, hang glinting at the far end, cut again coming home, CLICK in his hands',
    ideaFull: 'NEW BEAT: at the far end they hit the rail lantern instead (it goes out), ricochet into the sky, rain down in an X that pins him, the hero runs in and rips both out',
    port: 'easy: two blade sprites on paths (4 rotation frames), 2 trail dots each; the lantern going out is a sprite swap',
    weak: 'the blades are 8 px: at phone size the out-pass reads as sparks more than blades' }, function (full) {
    var T = T0({ name: 'BOOMERANG GULLS', rarity: 'rare', weapon: 'twin', foe: 'cadet', trail: COL.cyan }, full), c = T.c, f = T.f, cx = T.cx;
    var TH = 120, OUT = 420, HANG = 500, BACKT = 720, RX = 66, RY = 15, CXE = HX + 14 + RX, CYE = GY - 34;
    function th(g) { if (g < TH) return Math.PI; if (g < OUT) return Math.PI * (1 - eo((g - TH) / (OUT - TH))); if (g < HANG) return 0; if (g < BACKT) return -Math.PI * ei((g - HANG) / (BACKT - HANG)); return -Math.PI; }
    function bp(s) { return function (g) { var a = th(g); return { x: CXE + RX * Math.cos(a), y: CYE - s * RY * Math.sin(a), glint: g >= OUT && g < HANG && (Math.floor(g / 40) & 1) }; }; }
    var A = bp(1), Bb = bp(-1), g1 = K.crossAt(A, cx, TH, OUT), g2 = K.crossAt(A, cx, HANG, BACKT);
    T.pose(0, TH, { anim: 'crouch', tick: 3, x: HX - 2 });
    T.pose(TH, TH + 60, function (g) { return { anim: 'flurry_a', tick: g < TH + 25 ? 0 : 1, x: HX - 2, nw: 1, smear: g < TH + 25 ? 1 : 0, smearCol: COL.cyanL }; });
    T.pose(TH + 60, 2000, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX, nw: 1 }; });
    hit(T, g1, { dmg: 60, size: 2, kb: 3, stop: 45, shake: 2, star: 8, sparks: 8, num: [6, 0] });
    if (!full) {
      [A, Bb].forEach(function (p, i) { c.fx.push({ type: 's1spin', g0: TH, life: BACKT - TH, path: function (g) { return g >= TH && g <= BACKT ? p(g) : null; }, spin: i ? -0.06 : 0.06, len: 9, gull: 1 }); });
      kill(T, g2, { dmg: 160, death: 'split', stop: 110, shake: 4, col: COL.cyanL });
      T.pose(BACKT - 30, BACKT + 220, function (g) { return { anim: 'flurry_a', tick: g < BACKT ? 0 : 2, x: HX }; });
      c.fx.push({ type: 'star', g0: BACKT, x: HX + 12, y: GY - 36, L: 6, col: COL.pale, life: 110 }); c.shakes.push({ g: BACKT, amp: 1, dur: 80 });
      T.vict(BACKT + 220);
      return fin(T, BACKT + 560, [60, TH + 20, g1 - 6, g1 + 0.5, 360, OUT + 40, g2 - 10, g2 + 0.5, BACKT, BACKT + 300], g2 - 10);
    }
    // FULL: ricochet off the right lantern, up into the sky, rain down in an X, pin, run in, rip out
    var RIC = OUT, SKYT = RIC + 160, FALL0 = SKYT + 150, PIN = FALL0 + 90, RUN = PIN + 80, RIP = RUN + 90, LXR = K.LX[2];
    c.lit = function (g) { return [1, 1, g < RIC ? 1 : 0]; };
    function rp(s) { var sx = s > 0 ? cx - 30 : cx + 22, tx = s > 0 ? cx + 14 : cx - 14; return function (g) { if (g < RIC) return null; if (g < SKYT) { var q = eo((g - RIC) / (SKYT - RIC)); return { x: lerp(LXR - 2, sx, q), y: lerp(94, -4, q) }; } if (g < FALL0) return { x: sx, y: -4, glint: Math.floor(g / 40) & 1 }; if (g < PIN) { var q2 = ei((g - FALL0) / (PIN - FALL0)); return { x: lerp(sx, tx, q2), y: lerp(-4, GY + 2, q2), ang: Math.atan2(GY + 6, tx - sx) }; } return { x: tx, y: GY + 2, ang: Math.atan2(GY + 6, tx - sx) + Math.PI, stuck: 1 }; }; }
    [[A, 1], [Bb, -1]].forEach(function (pr, i) { var r2 = rp(pr[1]); c.fx.push({ type: 's1spin', g0: TH, life: RIP - TH, path: function (g) { if (g < TH || g > RIP) return null; if (g < RIC) return pr[0](g); return r2(g); }, spin: i ? -0.06 : 0.06, len: 9, gull: 1 }); });
    c.fx.push({ type: 'star', g0: RIC, x: LXR, y: 96, L: 9, col: COL.fire, life: 130 }); c.fx.push({ type: 'parts', g0: RIC, x: LXR, y: 96, n: 12, seed: 7, spd: [80, 200], ang: [-3, -0.2], grav: 500, life: 360, cols: [COL.fire, COL.pale, COL.orange], size: 1, streak: 0.03 });
    c.fx.push({ type: 'puff', g0: RIC + 30, x: LXR, y: 92, n: 6, r: 8, seed: 3, life: 300, cols: [COL.smokeL, COL.smoke] });
    hit(T, PIN, { dmg: 120, size: 3, kb: 0, stop: 80, shake: 3, star: 11, sparks: 10, num: [0, -4], white: 0 });
    f.pose = function (g) { return g >= PIN && g < RIP ? { anim: 'hit', tick: 2, keep: 1, dx: (Math.floor(g / 40) & 1) ? 1 : -1 } : null; };
    var XR = cx - 30;
    T.pose(PIN - 120, RUN, { anim: 'crouch', tick: 0, x: HX, nw: 1 });
    T.pose(RUN, RUN + 70, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, XR, eo((g - RUN) / 70)), sx: 1.3, sy: 0.88, smear: 1, nw: 1 }; });
    T.pose(RUN + 70, RIP, { anim: 'crouch', tick: 3, x: XR });
    T.pose(RIP, RIP + 300, function (g) { return { anim: 'flurry_b', tick: g < RIP + 40 ? 0 : g < RIP + 140 ? 1 : 2, x: XR + 4, smear: g < RIP + 30 ? 1 : 0 }; });
    c.fx.push({ type: 'line', g0: RIP - 14, x0: cx - 16, y0: GY - 46, x1: cx + 14, y1: GY - 14, w: 3, life: 200, col: COL.cyanL, deep: COL.cyanD }); c.fx.push({ type: 'line', g0: RIP - 4, x0: cx + 16, y0: GY - 46, x1: cx - 14, y1: GY - 14, w: 3, life: 200, col: COL.cyanL, deep: COL.cyanD });
    kill(T, RIP, { dmg: 420, death: 'shatter', stop: 130, shake: 5, col: COL.cyanL });
    T.home(RIP + 300, 200, XR + 4);
    return fin(T, RIP + 560, [TH + 20, g1 + 0.5, RIC - 10, RIC + 0.5, SKYT + 60, FALL0 + 60, PIN, PIN + 0.5, RUN + 80, RIP, RIP + 0.5, RIP + 200], PIN + 0.5);
  });
})();
