/* S6 ULTIMATES, items 1-3: WIDESCREEN CRUSH, HORIZON CUT, FOURTH WALL. Every item: a mythical cut-in of its own, the move breaks the game's own frame
   (the HUD included), then MENDS it. Full form = the short form + a NEW BEAT. */
(function () {
  'use strict';
  var E = DJ, K = window.S6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;
  var MY = '#FF2E63', MYD = '#5A0A18', MYL = '#FFC0D0';
  function finT(T, dur, keys, best) { return fin(T, dur, keys, best); }
  /* the shared mythical cut-in: black, a band in the item's own shape is drawn by `art`, the hero's bust, the name in the item's colour */
  function cut(c, g, ms, text, art, o) { o = o || {}; c.stop(g, ms, 'cutin'); c.cutins.push({ g: g, text: text, tx: o.tx || 640, ty: o.ty || 610, size: o.size || 112, slide: false, textCol: o.col || '#FF8070', draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); art(L, age, dur); } }); }

  /* ================================================================ 1. WIDESCREEN CRUSH (the cinema letterbox bars ARE the weapon) */
  K.reg('wide', { name: 'WIDESCREEN CRUSH', rarity: 'mythical', foe: 'cadet',
    idea: 'the movie bars are the weapon: black letterbox bars slide in over the HUD (the game turns into a film), an uppercut throws him into the top bar, the bar slams him down and the bottom bar rises: crushed flat between the bars; they retract and the HUD comes back',
    ideaFull: 'NEW BEAT: the bars turn on their side: two pillar bars slam in from the left and right and clap the flattened foe into a little cube, which pops into coins',
    port: 'easy: four black image labels moved (the bars), a squash frame set of the foe (3 frames), hero drawn above the bars; the cut-in is one image band',
    weak: 'the crushed foe is a scaled sprite (non-whole y scale for ~200 ms); bars are plain black (by design)' }, function (full) {
    var T = T0({ name: 'WIDESCREEN CRUSH', rarity: 'mythical', foe: 'cadet', trail: MY, noShout: 1, sword: 1 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 240, DASH = 260, UP = 330, SLAM = 470, LAND = 560, CRUSH = 620, REL = full ? 1180 : 820, CLAP0 = 820, CLAP = 940;
    cut(c, CI, 640, 'WIDESCREEN CRUSH!', function (L, age, dur) { var u = eo(clamp(age / 200, 0, 1)), gap = R(lerp(72, 40, u)); L.fillStyle = MYD; L.fillRect(0, 72 - gap / 2, W, gap); L.fillStyle = MY; L.fillRect(0, 72 - gap / 2, W, 1); L.fillRect(0, 72 + gap / 2 - 1, W, 1);
      var bc = K.blank('ci1', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); L.drawImage(bc, 0, 28, 84, 30, 24, 72 - 15, 84, 30); L.fillStyle = MYL; for (var i = 0; i < 7; i++) L.fillRect(R(120 + ((i * 41 + age * 0.4) % 130)), 62 + (i * 7) % 20, 14 + (i * 5) % 12, 1);
      if (age > dur - 120) { var q = ei((age - dur + 120) / 120); L.fillStyle = COL.blk; L.fillRect(0, 0, W, R(72 * q)); L.fillRect(0, H - R(72 * q), W, R(72 * q)); } }, { ty: 640 });
    /* bars: top bottom edge, bottom top edge, side widths */
    function bars(g) { var top = 0, bot = H, sl = 0, sr = W;
      if (g >= CI && g < UP) top = 20;
      if (g >= CI) { top = 20; bot = H - 20; }
      if (g >= SLAM && g < LAND) top = lerp(20, 66, ei((g - SLAM) / (LAND - SLAM)));
      if (g >= LAND && g < CRUSH) { var q = eo((g - LAND) / (CRUSH - LAND)); top = lerp(66, 90, q); bot = lerp(H - 20, 118, q); }
      if (g >= CRUSH) { top = 90; bot = 118; }
      if (full && g >= CLAP0 - 120) { var q2 = eo(clamp((g - CLAP0 + 120) / 120, 0, 1)); top = lerp(90, 20, q2); bot = lerp(118, H - 20, q2); if (g >= CLAP0) { var q3 = ei(clamp((g - CLAP0) / (CLAP - CLAP0), 0, 1)); sl = lerp(0, cx - 10, q3); sr = lerp(W, cx + 22, q3); } }
      if (g >= REL) { var q4 = eo(clamp((g - REL) / 160, 0, 1)); top = lerp(full ? 20 : 90, 0, q4); bot = lerp(full ? H - 20 : 118, H, q4); sl = lerp(sl, 0, q4); sr = lerp(sr, W, q4); }
      return { top: R(top), bot: R(bot), sl: R(sl), sr: R(sr) }; }
    /* the foe: launched into the top bar, carried down, crushed (sy), then clapped (sx) */
    function fy(g) { if (g < UP) return GY; if (g < SLAM) return GY - 52 * eo((g - UP) / (SLAM - UP)); if (g < LAND) return lerp(GY - 52, GY, ei((g - SLAM) / (LAND - SLAM))); return GY; }
    T.own(UP, 1e9, function (X, g) { if (g >= (full ? CLAP + 60 : CRUSH + 220)) return; var b = bars(g), sy = 1, sx = 1, y = fy(g), an = 'hurt_air', tk = 1;
      if (g >= LAND) { sy = g >= CRUSH ? 0.44 : clamp((b.bot - b.top) / 58, 0.44, 1); y = g >= CRUSH ? 118 : b.bot; an = 'hit'; tk = 2; }
      if (g >= CRUSH && full && g >= CLAP0 - 120) y = lerp(118, GY, eo(clamp((g - CLAP0 + 120) / 120, 0, 1)));
      if (g >= SLAM && g < LAND) y = b.top + 58;
      if (full && g >= CLAP0) { sx = clamp((b.sr - b.sl) / 34, 0.42, 1); }
      E.fig(X, f.h, { anim: an, tick: tk, x: f.x, y: y, flip: true, sx: sx, sy: sy }); }, 1);
    T.pose(0, CI, function (g) { return { anim: 'crouch', tick: 3, x: HX - 3 * eo(g / CI), sx: 1.06, sy: 0.94, nw: 0 }; });
    c.fx.push({ type: 'glint', g0: 150, x: HX - 12, y: GY - 56, life: 90 });
    T.pose(CI, UP, function (g) { var q = eo((g - DASH) / (UP - DASH)); return g < DASH ? { anim: 'crouch', tick: 3, x: HX - 3 } : { anim: 'dash', tick: 0, x: lerp(HX - 3, cx - 22, q), sx: 1.3, sy: 0.88, smear: 1, ghosts: 1, ghostCol: MYD }; });
    T.pose(UP, SLAM + 60, function (g) { var a = g - UP; return { anim: 'flurry_a', tick: a < 40 ? 0 : a < 140 ? 1 : 2, x: cx - 22, y: GY - R(10 * Math.sin(clamp(a / 200, 0, 1) * Math.PI)) }; });
    c.fx.push({ type: 'arc', g0: UP - 10, x: cx - 6, y: GY - 40, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 150, col: MYL, edge: MY, deep: MYD });
    hit(T, UP, { kb: 0, stop: 70, star: 10, shake: 3, dmg: 0, col: MYL, sy: -10 });
    T.home(SLAM + 60, 200, cx - 22);
    c.stop(SLAM - 1, 60);
    hit(T, SLAM, { kb: 0, stop: 50, star: 12, shake: 3, col: MYL, sy: -40, sparks: 10 });
    c.lswing = function (g) { var a = g - LAND; return a < 0 || a > 600 ? [0, 0, 0] : [R(3 * Math.sin(a / 60) * (1 - a / 600)), R(-3 * Math.sin(a / 55) * (1 - a / 600)), R(2 * Math.sin(a / 70) * (1 - a / 600))]; };
    c.fx.push({ type: 'dust', g0: LAND, x: f.x - 6, y: GY, n: 8, dir: 1, seed: 4, life: 380 }); c.fx.push({ type: 'dust', g0: LAND, x: f.x - 6, y: GY, n: 8, dir: -1, seed: 6, life: 380 });
    c.shakes.push({ g: LAND, amp: 4, dur: 200, dir: 'xy' });
    if (!full) { kill(T, CRUSH, { dmg: 8800, death: 'pop', stop: 220, shake: 7, size: 4, num: [-2, 14], sy: -4, col: MYL, noFx: 1 });
      c.fx.push({ type: 'ring', g0: CRUSH, x: f.x - 6, y: 105, r0: 4, r1: 46, th: 3, sq: 0.3, col: MY, col2: MYL, life: 320 });
      c.fx.push({ type: 'parts', g0: CRUSH + 220, x: f.x - 6, y: 104, n: 16, seed: 9, spd: [120, 260], ang: [-2.9, -0.2], grav: 700, life: 560, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
      T.coins(CRUSH + 240, f.x - 6, 104, 9, { gap: 40, per: 60 });
    } else {
      hit(T, CRUSH, { dmg: 4400, size: 3, kb: 0, stop: 160, shake: 6, star: 12, col: MYL, num: [-2, 14], numLife: 500 });
      c.fx.push({ type: 'ring', g0: CRUSH, x: f.x - 6, y: 105, r0: 4, r1: 46, th: 3, sq: 0.3, col: MY, col2: MYL, life: 320 });
      kill(T, CLAP, { dmg: 9999, death: 'pop', stop: 240, shake: 8, size: 4, num: [0, 10], col: MYL, noFx: 1, count: 260, countFrom: 4400 });
      c.fx.push({ type: 'ring', g0: CLAP, x: cx + 6, y: GY - 16, r0: 3, r1: 30, th: 3, col: MY, col2: MYL, life: 300 });
      c.fx.push({ type: 'parts', g0: CLAP + 60, x: cx + 6, y: GY - 16, n: 18, seed: 9, spd: [120, 280], ang: [-3, -0.1], grav: 700, life: 560, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
      T.coins(CLAP + 80, cx + 6, GY - 16, 12, { gap: 32, per: 70 });
    }
    T.pose(SLAM + 260, 1e9, function (g) { var a = g - SLAM - 260; return a < 300 ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((a - 300) / 60)), x: HX }; });
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top' || g < CI) return; var b = bars(g);
      X.fillStyle = COL.blk; if (b.top > 0) X.fillRect(0, 0, W, b.top); if (b.bot < H) X.fillRect(0, b.bot, W, H - b.bot); if (b.sl > 0) X.fillRect(0, 0, b.sl, H); if (b.sr < W) X.fillRect(b.sr, 0, W - b.sr, H);
      var mv = (g >= SLAM && g < CRUSH + 40) || (full && g >= CLAP0 && g < CLAP + 40) || g >= REL; X.fillStyle = mv ? MYL : MY; if (b.top > 0) X.fillRect(0, b.top - 1, W, 1); if (b.bot < H) X.fillRect(0, b.bot, W, 1); if (b.sl > 0) X.fillRect(b.sl - 1, 0, 1, H); if (b.sr < W) X.fillRect(b.sr, 0, 1, H);
      if (b.top >= 12 && g < SLAM) { X.fillStyle = '#3A3A48'; for (var i = 0; i < 3; i++) X.fillRect(8 + i * 5, 6, 3, 3); }
      K.heroOn(c, X, g); };
    var keys = [100, CI + 0.3, CI + 0.8, DASH + 40, UP, UP + 100, SLAM + 30, LAND, CRUSH, CRUSH + 0.6, CRUSH + 200, REL + 60, REL + 300];
    if (full) keys.push(CLAP0 + 60, CLAP, CLAP + 0.6, CLAP + 200);
    return finT(T, full ? 1900 : 1500, keys, full ? CLAP0 + 70 : SLAM + 50);
  });

  /* a piece of the foe's sprite: (sx0, sy0, w, h) in sprite rows/cols (feet at 100, 130), drawn with an offset */
  function foePiece(X, f, anim, tick, x, y, r0, r1, c0, c1, dx, dy) { var img = E.spr(f.h, anim, tick, true, '', ''); X.drawImage(img, c0, r0, c1 - c0, r1 - r0, R(x - 100 + c0 + dx), R(y - 130 + r0 + dy), c1 - c0, r1 - r0); }
  function heroPose(X, p, o) { if (!p || p.hide) return; o = o || {}; E.fig(X, p.h || E.hero, { anim: p.anim, tick: p.tick, x: p.x, y: p.y === undefined ? GY : p.y, flip: p.flip, trail: p.trail || MY, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw === undefined ? 0 : p.nw, mode: o.mode || '' }); }

  /* ================================================================ 2. HORIZON CUT (one cut so long it cuts the picture itself, HUD included) */
  var VOIDC = '#140828';
  K.reg('horizon', { name: 'HORIZON CUT', rarity: 'mythical', foe: 'bruiser',
    idea: 'a cut so long it cuts the PICTURE: he dashes through, and the line runs on past the foe to both edges of the screen; everything above it (sky, moon, mast, the goal plate, the coin counter) slides along the cut in slow motion over a void; only the hero is not cut. He flicks the blade and the world snaps back, the foe does not',
    ideaFull: 'NEW BEAT: he turns, leaps and cuts DOWN: the screen is now four pieces drifting apart; the goal plate is cut in two; when it all snaps back the goal reads SHIP 7/10 (the cut moved the goal)',
    port: 'medium: the composed frame split into 2 (or 4) big image labels moved over a void image (no masks: each piece is a rect); the foe as 2-4 rect crops of one frame; the cut line one stretched image',
    weak: 'the void gap is thin (14 px) at phone size; the lower half of the world never moves (by design, but less spectacle)' }, function (full) {
    var T = T0({ name: 'HORIZON CUT', rarity: 'mythical', foe: 'bruiser', trail: MY, noShout: 1, sword: 1 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, D0 = 220, D1 = 270, CUT = 280, SL0 = 320, SL1 = 520, MEND = full ? 980 : 560, CY = GY - 34, EX = f.x + 52;
    var J0 = 560, J1 = 690, VC = 700, Q0 = 740, Q1 = 900, XV = f.x - 6, ROW = 130 - (GY - CY), COLV = 100 - (f.x - XV);
    cut(c, CI, 600, 'HORIZON CUT!', function (L, age, dur) { var u = eo(clamp(age / 160, 0, 1)), sh = age > 220 ? R(-16 * eo(clamp((age - 220) / 200, 0, 1))) : 0, bc = K.blank('ci2', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3);
      L.drawImage(bc, 0, 0, 84, 42, 86 + sh, 30 + R(sh / 4), 84, 42); L.drawImage(bc, 0, 42, 84, 42, 86, 72, 84, 42); if (sh) { L.fillStyle = VOIDC; L.fillRect(0, 72, W, 1); }
      L.fillStyle = MY; L.fillRect(0, 71, R(W * u), 1); L.fillStyle = COL.pale; L.fillRect(R(W * u) - 20, 71, 20, 1); }, { ty: 620 });
    T.own(CUT, 1e9, function () {});
    var heroReal = function (g) {
      if (g < CI) return { anim: 'crouch', tick: 3, x: HX - 3 * eo(g / CI), sx: 1.06, sy: 0.94 };
      if (g < D0) return { anim: 'crouch', tick: 3, x: HX - 3 };
      if (g < D1) return { anim: 'dash', tick: 0, x: lerp(HX - 3, EX, eo((g - D0) / (D1 - D0))), sx: 1.4, sy: 0.85, smear: 1, ghosts: 1, ghostCol: MYD };
      if (!full || g < J0) { if (g < MEND + 60) return { anim: 'flurry_c', tick: 2, x: EX }; var p = B.hop(g, MEND + 140, 220, EX, HX, 14); p.trail = MY; if (g < MEND + 140) return { anim: 'cast', tick: 5, x: EX }; if (g < MEND + 360) return p; return { anim: 'victory', tick: Math.min(5, Math.floor((g - MEND - 360) / 60)), x: HX }; }
      if (g < J1) { var q = (g - J0) / (J1 - J0); return { anim: q < 0.6 ? 'jump' : 'fall', tick: 0, x: lerp(EX, XV + 16, eo(q)), y: GY - R(64 * Math.sin(Math.PI * q * 0.85)), flip: true }; }
      if (g < Q0) return { anim: 'downslash', tick: g < VC ? 1 : 3, x: XV + 16, y: GY - R(40 * (1 - eo((g - J1) / (Q0 - J1)))), flip: true };
      if (g < MEND + 80) return { anim: 'downslash', tick: 4, x: XV + 16, flip: true };
      if (g < MEND + 300) { var p2 = B.hop(g, MEND + 80, 220, XV + 16, HX, 14); p2.trail = MY; return p2; }
      return { anim: 'victory', tick: Math.min(5, Math.floor((g - MEND - 300) / 60)), x: HX }; };
    c.hero = function (g) { if (g >= CUT && g < MEND + 40) return { hide: 1, anim: 'idle', tick: 0, x: HX }; var p = heroReal(g); p.h = E.hero; p.trail = MY; if (p.nw === undefined) p.nw = 0; return p; };
    c.slow(SL0, SL1 - SL0, 0.3); if (full) c.slow(Q0, Q1 - Q0, 0.35);
    c.fx.push({ type: 'glint', g0: 120, x: HX - 12, y: GY - 56, life: 90 });
    c.fx.push({ type: 'speed', g0: D0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: 4, life: 160, col: MYL });
    hit(T, CUT, { kb: 0, stop: 90, star: 14, shake: 3, col: MYL, sparks: 10 });
    function slide(g) { if (g < SL0) return 0; if (g < SL1) return eo((g - SL0) / (SL1 - SL0)); return 1; }
    /* quadrant offsets [tl, tr, bl, br] */
    function quad(g) { var u = g >= MEND ? Math.max(0, 1 - eo((g - MEND) / 60)) : 1, h = slide(g) * u, tl = [-26 * h, -12 * h], tr = [-26 * h, -12 * h], bl = [0, 0], br = [0, 0];
      if (full && g >= Q0) { var v = (g < Q1 ? eo((g - Q0) / (Q1 - Q0)) : 1) * u; tl = [-26 * u - 8 * v, -12 * u - 4 * v]; tr = [-26 * u + 10 * v, -12 * u - 5 * v]; bl = [-6 * v, 3 * v]; br = [8 * v, 4 * v]; }
      return [tl, tr, bl, br].map(function (q) { return [R(q[0]), R(q[1])]; }); }
    var ccount = null;
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return;
      var lineU = g < CUT ? 0 : eo(clamp((g - CUT) / 40, 0, 1)), vLine = full && g >= VC ? eo(clamp((g - VC) / 40, 0, 1)) : 0, Qs = quad(g), sx = full && g >= VC ? XV : W;
      if (g >= CUT && g < MEND + 70) { var sn = K.snap(X, 'h2'); X.fillStyle = VOIDC; X.fillRect(0, 0, W, H); var rr = rng(3); for (var i = 0; i < 60; i++) { X.fillStyle = i % 4 ? COL.pale : MYL; px(X, rr() * W, rr() * H, i % 7 ? 1 : 2, 1); } X.fillStyle = MYD; X.fillRect(0, CY - 13, W, 2); X.fillStyle = MY; X.fillRect(0, CY - 1, W, 1);
        [[0, 0, sx, CY, Qs[0]], [sx, 0, W - sx, CY, Qs[1]], [0, CY, sx, H - CY, Qs[2]], [sx, CY, W - sx, H - CY, Qs[3]]].forEach(function (r) { if (r[2] <= 0) return; X.drawImage(sn, r[0], r[1], r[2], r[3], r[0] + r[4][0], r[1] + r[4][1], r[2], r[3]); });
        /* the foe: two (or four) pieces; the top keeps sliding and falls after the mend */
        var fall = g > MEND ? (g - MEND) / 1000 : 0, an = 'hit', tk = 1, fx0 = f.x, ex = -26 * slide(g) - 60 * fall, ey = R(-12 * slide(g)) + 900 * fall * fall;
        if (!full || g < Q0) { foePiece(X, f, an, tk, fx0, GY, 0, ROW, 0, 200, ex, ey); foePiece(X, f, an, tk, fx0, GY, ROW, 150, 0, 200, 0, R(300 * fall * fall)); }
        else { foePiece(X, f, an, tk, fx0, GY, 0, ROW, 0, COLV, Qs[0][0], Qs[0][1] + ey * 0.6); foePiece(X, f, an, tk, fx0, GY, 0, ROW, COLV, 200, Qs[1][0], Qs[1][1] + ey * 0.6); foePiece(X, f, an, tk, fx0, GY, ROW, 150, 0, COLV, Qs[2][0], Qs[2][1]); foePiece(X, f, an, tk, fx0, GY, ROW, 150, COLV, 200, Qs[3][0], Qs[3][1]); }
        X.fillStyle = MY; if (g < MEND) { X.fillRect(0, CY, R(W * lineU), 1); if (lineU < 1) { X.fillStyle = COL.pale; X.fillRect(R(EX + (W - EX) * lineU) - 6, CY, 12, 1); X.fillRect(R(EX - EX * lineU), CY, 8, 1); } }
        if (vLine && g < MEND) { X.fillStyle = MY; X.fillRect(XV, 0, 1, R(H * vLine)); X.fillStyle = COL.pale; X.fillRect(XV, R(H * vLine) - 8, 1, 8); }
        heroPose(X, heroReal(g)); }
      else if (g >= MEND + 70 && g < MEND + 460) { var fall2 = (g - MEND) / 1000; if (fall2 < 0.3 || (Math.floor(g / 40) & 1)) { if (!full) { foePiece(X, f, 'hit', 1, f.x, GY, 0, ROW, 0, 200, -26 - 120 * fall2, -12 - 160 * fall2 + 1400 * fall2 * fall2); foePiece(X, f, 'hit', 1, f.x, GY, ROW, 150, 0, 200, 0, R(600 * fall2 * fall2)); } else { [[0, ROW, 0, COLV, -1, -1], [0, ROW, COLV, 200, 1, -1], [ROW, 150, 0, COLV, -1, 0.3], [ROW, 150, COLV, 200, 1, 0.3]].forEach(function (q) { foePiece(X, f, 'hit', 1, f.x, GY, q[0], q[1], q[2], q[3], q[4] * 140 * fall2, q[5] * 200 * fall2 + 1400 * fall2 * fall2); }); } } }
      if (g >= MEND && g < MEND + 260) { X.fillStyle = COL.pale; var a = g - MEND; if (a < 40) { X.fillRect(0, CY, W, 1); if (full) X.fillRect(XV, 0, 1, H); } }
    };
    c.goal = function (g) { return full && g >= MEND ? 'SHIP 7/10' : 'SHIP 6/10'; };
    if (full) { c.fx.push({ type: 'ring', g0: MEND + 10, x: 128, y: 10, r0: 4, r1: 44, th: 2, col: COL.gold, col2: COL.pale, life: 360 }); c.word(MEND + 120, '+1 SHIP', { x: 128, y: 25, size: 40, col: COL.gold, sh: COL.redD, dur: 700 }); }
    c.shakes.push({ g: MEND, amp: 6, dur: 260, dir: 'xy' });
    kill(T, MEND, { dmg: full ? 9999 : 7777, death: 'sink', noFx: 1, stop: 200, shake: 0, star: 0, sparks: 0, size: 4, num: [-10, 26], count: 240, countFrom: full ? 3000 : 2000 });
    T.coins(MEND + 80, f.x - 6, GY - 30, 9, { gap: 36, per: 60 });
    var keys = [100, CI + 0.3, CI + 0.8, D0 + 30, CUT + 20, SL0 + 60, SL0 + 150, SL1 - 10, MEND - 5, MEND + 0.6, MEND + 120, MEND + 400];
    if (full) keys.push(J0 + 80, VC + 20, Q0 + 60, Q1 - 10);
    return finT(T, full ? MEND + 1000 : MEND + 900, keys, full ? Q1 - 10 : SL1 - 10);
  });

  /* ================================================================ 3. FOURTH WALL (the foe is punched INTO THE SCREEN GLASS) */
  function cracks(X, cx0, cy0, u, seed, big) { var rr = rng(seed), n = big ? 11 : 9, i, j; for (i = 0; i < n; i++) { var an = i / n * Math.PI * 2 + rr() * 0.4, Lm = (big ? 150 : 110) * (0.6 + rr() * 0.5) * u, x = cx0, y = cy0, segs = 5;
      for (j = 0; j < segs; j++) { var a2 = an + (rr() - 0.5) * 0.5, l2 = Lm / segs, nx = x + Math.cos(a2) * l2, ny = y + Math.sin(a2) * l2; X.fillStyle = '#0A1226'; pline(X, x + 1, y + 1, nx + 1, ny + 1, 1); X.fillStyle = j < 2 ? COL.white : '#C8F4FF'; pline(X, x, y, nx, ny, 1); x = nx; y = ny; } }
    [18, 36].forEach(function (r0, k) { var r1 = r0 * u * (big ? 1.4 : 1); if (r1 < 4) return; var pts = [], m = 12; for (i = 0; i <= m; i++) { var a = i / m * Math.PI * 2, rr2 = r1 * (0.8 + 0.4 * ((i * 7 + k * 3) % 5) / 5); pts.push([cx0 + Math.cos(a) * rr2, cy0 + Math.sin(a) * rr2 * 0.8]); } for (i = 0; i < m; i++) { if ((i + k) % 3 === 0) continue; X.fillStyle = '#0A1226'; pline(X, pts[i][0] + 1, pts[i][1] + 1, pts[i + 1][0] + 1, pts[i + 1][1] + 1, 1); X.fillStyle = '#C8F4FF'; pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1); } });
    X.fillStyle = COL.white; X.fillRect(R(cx0) - 2, R(cy0) - 2, 5, 5); }
  function tri(X, ax, ay, bx, by, cx2, cy2, col) { var ys = [ay, by, cy2], y0 = R(Math.min.apply(0, ys)), y1 = R(Math.max.apply(0, ys)), P = [[ax, ay], [bx, by], [cx2, cy2]]; X.fillStyle = '#0A1226';
    for (var pass = 0; pass < 2; pass++) { for (var y = y0; y <= y1; y++) { var xs = []; for (var i = 0; i < 3; i++) { var a = P[i], b = P[(i + 1) % 3]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } if (xs.length === 2) { xs.sort(function (p, q) { return p - q; }); X.fillRect(R(xs[0]) + (pass ? 0 : 1), y + (pass ? 0 : 1), Math.max(1, R(xs[1] - xs[0])), 1); } } X.fillStyle = col; } }
  K.reg('glass', { name: 'FOURTH WALL', rarity: 'mythical', foe: 'smuggler',
    idea: 'the punch goes the wrong way: TOWARD YOU. The foe flies at the camera (1x, 2x, 3x, over the HUD), smacks into the screen glass, the glass cracks in a spiderweb, he slides down it squashed and drops out of the picture; the cracks heal back into one point',
    ideaFull: 'NEW BEAT: the glass shatters and falls out; the hero steps up to the hole and leans OUT of the screen at 2x (a grin at the player), hops back in, and a fresh pane slides down with a glint',
    port: 'easy-medium: the foe at 3 whole scales (pre-made 2x/3x frames), crack sprite sheet (6 growth frames, played backwards to heal), shards x 12, the hero 2x frames for the lean-out',
    weak: 'mixed pixel sizes (2x/3x foe) on purpose for ~0.6 s; the squashed-on-glass face is the normal hit frame scaled, not a drawn pressed face' }, function (full) {
    var T = T0({ name: 'FOURTH WALL', rarity: 'mythical', foe: 'smuggler', trail: MY, noShout: 1, gcols: [COL.pale, MY, '#C8F4FF'] }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 260, D0 = 280, PUNCH = 340, SMACK = 600, SLD = 980, DROP = 1080, HEAL0 = 1150, HEAL1 = 1330, SH0 = 1150, LEAN0 = 1380, LEAN1 = 1750, PANE0 = 1800, PANE1 = 1950, MX = 176, MYc = 66;
    T.charge(0, CI);
    cut(c, CI, 600, 'FOURTH WALL!', function (L, age, dur) { var bc = K.blank('ci3', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); L.fillStyle = '#0E1838'; L.fillRect(0, 10, W, 100); L.drawImage(bc, 86, 18); L.fillStyle = 'rgba(200,244,255,0.18)'; L.fillRect(0, 10, W, 100);
      for (var i = 0; i < 4; i++) { L.fillStyle = '#C8F4FF'; L.fillRect(30 + i * 60 + R(age * 0.15) % 60, 14, 2, 92); } if (age > 300) cracks(L, 172, 52, eo(clamp((age - 300) / 120, 0, 1)), 5); }, { ty: 630 });
    T.pose(CI, PUNCH, function (g) { return g < D0 ? { anim: 'palm', tick: 2, x: HX } : { anim: 'dash', tick: 0, x: lerp(HX, cx - 26, eo((g - D0) / (PUNCH - D0))), sx: 1.3, sy: 0.88, smear: 1 }; });
    T.pose(PUNCH, PUNCH + 260, function (g) { var a = g - PUNCH; return { anim: 'palm', tick: a < 40 ? 3 : 4, x: cx - 26, sx: a < 40 ? 1.15 : 1, sy: a < 40 ? 0.9 : 1 }; });
    T.home(PUNCH + 260, 220, cx - 26);
    hit(T, PUNCH, { kb: 0, stop: 90, star: 16, shake: 4, col: MYL, sparks: 12 });
    c.fx.push({ type: 'ring', g0: PUNCH, x: cx, y: GY - 34, r0: 4, r1: 26, th: 3, col: MY, col2: MYL, life: 200 });
    T.own(PUNCH + 1, 1e9, function () {});
    function foeFly(g) { var q = clamp((g - PUNCH) / (SMACK - PUNCH), 0, 1), k = q < 0.4 ? 1 : q < 0.75 ? 2 : 3; return { k: k, x: lerp(f.x, MX + 6, eo(q)), y: lerp(GY, MYc + 30 * k, eo(q)) - Math.sin(Math.PI * q) * 20, q: q }; }
    c.stop(SMACK, 240); c.shakes.push({ g: SMACK, amp: 8, dur: 320, dir: 'xy' });
    kill(T, SMACK, { dmg: 9999, death: 'sink', noFx: 1, stop: 0, shake: 0, star: 0, sparks: 0, size: 4, num: [MX - f.x - 2, -18], count: 260, countFrom: 2500, numLife: 900 });
    var heal = function (g) { if (g < SMACK) return 0; var u = 0.6 + 0.4 * eo(clamp((g - SMACK) / 70, 0, 1)); if (!full && g >= HEAL0) u *= 1 - eo(clamp((g - HEAL0) / (HEAL1 - HEAL0), 0, 1)); return u; };
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return;
      if (g > PUNCH && g < SMACK) { var p = foeFly(g); E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 50) & 3, x: p.x, y: p.y, flip: true, sx: p.k, sy: p.k }); if (p.k > 1) { X.fillStyle = MYL; for (var i = 0; i < 8; i++) { var an = i * 0.785, r0 = 70 + (g % 60); pline(X, MX + Math.cos(an) * r0, MYc + Math.sin(an) * r0 * 0.6, MX + Math.cos(an) * (r0 + 30), MYc + Math.sin(an) * (r0 + 30) * 0.6, 1); } } }
      if (g >= SMACK && g < DROP + 120) { var sl = g < SLD ? ei((g - SMACK) / (SLD - SMACK)) * 26 : 26 + ((g - SLD) / 100) * ((g - SLD) / 100) * 90; E.fig(X, f.h, { anim: 'hit', tick: 2, x: MX + 6, y: MYc + 90 + R(sl), flip: true, sx: 3, sy: g < SMACK + 60 ? 2 : 3 });
        if (g < SLD) { X.fillStyle = 'rgba(255,255,255,0.35)'; X.fillRect(MX - 30, MYc - 30 + R(sl), 4, 60); } }
      var hu = heal(g); if (hu > 0 && (!full || g < SH0)) { cracks(X, MX, MYc - 6, hu, 9); X.fillStyle = 'rgba(200,244,255,0.10)'; X.fillRect(0, 0, W, H); }
      if (!full && g >= HEAL0 && g < HEAL1 + 120) { var a = g - HEAL0; X.fillStyle = COL.pale; pline(X, MX - 8, MYc - 6, MX + 8, MYc - 6, 1); pline(X, MX, MYc - 14, MX, MYc + 2, 1); if (a > HEAL1 - HEAL0) { ring(X, MX, MYc - 6, (a - HEAL1 + HEAL0) / 6, 1, 1, 1); } }
      if (full && g >= SH0) { var s = (g - SH0) / 1000, rr = rng(4); if (g < LEAN1) for (var k2 = 0; k2 < 14; k2++) { var sx0 = MX + (rr() - 0.5) * 220, sy0 = MYc + (rr() - 0.5) * 120, vx = (sx0 - MX) * 0.8, y2 = sy0 + 30 * s + 500 * s * s, x2 = sx0 + vx * s, sz = 6 + R(rr() * 8); if (y2 > H + 20) continue; tri(X, x2, y2, x2 + sz, y2 + sz * 0.4, x2 + sz * 0.3, y2 + sz * 1.1, (k2 & 1) ? '#9FD8F0' : '#C8F4FF'); X.fillStyle = COL.white; pline(X, x2, y2, x2 + sz, y2 + sz * 0.4, 1); }
        if (g >= LEAN0 && g < LEAN1) { var a3 = g - LEAN0, up = a3 < 120 ? eo(a3 / 120) : a3 > 270 ? 1 - ei((a3 - 270) / 100) : 1; E.fig(X, E.hero, { anim: a3 < 150 ? 'land' : 'victory', tick: a3 < 150 ? 2 : Math.min(5, Math.floor((a3 - 150) / 50)), x: 150, y: R(H + 80 - 92 * up), sx: 2, sy: 2, trail: MY, nw: 1 }); }
        if (g >= PANE0 && g < PANE1 + 200) { var yq = R(lerp(-H, 0, eo(clamp((g - PANE0) / (PANE1 - PANE0), 0, 1)))); X.fillStyle = 'rgba(200,244,255,0.16)'; X.fillRect(0, yq, W, H); X.fillStyle = '#C8F4FF'; X.fillRect(0, yq + H - 1, W, 1); var gx = R(((g - PANE0) * 0.5) % (W + 80)) - 40; X.fillStyle = 'rgba(255,255,255,0.5)'; for (var j = 0; j < 30; j++) X.fillRect(gx + j - 15, yq + 4 + j * 4, 4, 4); } }
    };
    T.coins(DROP + 60, MX, H - 6, 10, { gap: 34, per: 60 });
    if (full) { T.pose(LEAN0 - 200, LEAN1, function (g) { return { hide: 1 }; }); T.pose(LEAN1, LEAN1 + 400, function (g) { var p = B.hop(g, LEAN1, 260, 150, HX, 30, GY + 30); p.trail = MY; return p; }); }
    var keys = [100, 200, CI + 0.3, CI + 0.9, D0 + 30, PUNCH, 420, 520, SMACK, SMACK + 0.7, 800, SLD + 60, DROP + 60, HEAL0 + 90, HEAL1 + 40];
    if (full) keys = [100, CI + 0.5, PUNCH, 470, SMACK, SMACK + 0.7, 800, SLD + 60, SH0 + 60, SH0 + 160, LEAN0 + 160, LEAN0 + 260, PANE0 + 80, PANE1, 2200];
    return finT(T, full ? 2400 : 1700, keys, full ? LEAN0 + 220 : SMACK + 0.7);
  });
})();
