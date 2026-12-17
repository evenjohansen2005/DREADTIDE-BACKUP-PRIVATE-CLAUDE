/* S3 ELEMENT FRUITS, part B: SMOKE DOUBLES (smoke), LIGHTHOUSE (light), ROLLING DECK (quake), PRESSURE (gale, mine), LODESTONE (iron, mine).
   Same rules as part A: the element changes the deck for a second, full form = short + a NEW BEAT, no weapon in the hand. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, rng = E.rng, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, dith = E.dith, px = E.px;
  var K = window.S3, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin, X2 = K.ex, jag = X2.jag, eFill = X2.eFill, cast = X2.cast, pose = X2.pose, flick = X2.flick, bodyOf = X2.bodyOf;
  function slide(f, fn) { var base = f.posAt.bind(f); f.posAt = function (g) { var p = base(g); var o = fn(g, p); if (o) { if (o.x !== undefined) p.x = o.x; if (o.y !== undefined) p.y = o.y; if (o.dx) p.x += o.dx; if (o.dy) p.y += o.dy; } return p; }; }

  /* ================================================================ F. SMOKE DOUBLES (smoke, epic): a fog bank on the deck, decoys rise out of it */
  var SM = ['#3A3448', '#5A5068', '#857A92', '#B8B0C4'];
  function fogBank(X, x0, x1, g, lv) { var rc = rng(11); for (var x = x0; x < x1; x += 7) { var j = rc(), y = GY + 2 - (j * 6), r = 7 + R(j * 5), wob = R(Math.sin(g * 0.006 + x * 0.1) * 2);
      X.fillStyle = SM[0]; disc(X, x + wob, y + 3, r, lv); X.fillStyle = SM[1]; disc(X, x + wob, y + 1, r - 1, lv); X.fillStyle = SM[2]; disc(X, x + wob - 1, y - 1, Math.max(1, r - 4), lv); }
    X.fillStyle = SM[1]; for (var xx = x0; xx < x1; xx++) if (dith(lv, xx, 0)) X.fillRect(xx, GY + 6, 1, H - GY); }
  K.reg('smoke', { name: 'SMOKE DOUBLES', rarity: 'epic', element: 'smoke', foe: 'fencer',
    idea: 'a fake-out: he breathes a knee-high fog over the deck and sinks into it; three smoky copies of him rise round the foe, the foe swings at one (it was smoke), and the REAL hero bursts out of the fog behind him',
    ideaFull: 'NEW BEAT: the fog does not clear; it rolls up into one fat smoke ring over the foe, drops round him like a quoit, tightens, and pops him into the sky',
    port: 'easy: the fog bank = 3 puff sprites tiled and slid; decoys = one pre-made smoky copy of 3 hero frames; the ring = a ring of puff sprites scaled by whole steps',
    weak: 'the decoys are the same pose with a tint: from far they read as ghosts more than smoke; the fog dims both figures\' feet' }, function (full) {
    var T = T0({ name: 'SMOKE DOUBLES', rarity: 'epic', foe: 'fencer', dx: 30, trail: SM[3] }, full), c = T.c, f = T.f, cx = T.cx;
    var BREATH = 220, ROLL1 = 440, DIVE = 400, RISE = 470, SWING = 580, WHIFF = 660, STRIKE = 720, XR = cx + 36, CLEAR = full ? 1250 : 950;
    cast(T, 0, BREATH, SM[3]);
    pose(T, BREATH, DIVE, 'palm', 6, HX);
    T.pose(DIVE, DIVE + 50, function (g) { return { anim: 'crouch', tick: 3, x: HX, sy: 1 - 0.3 * (g - DIVE) / 50 }; });
    T.pose(DIVE + 50, STRIKE - 30, { hide: 1, anim: 'idle', tick: 0, x: -99 });
    T.pose(STRIKE - 30, STRIKE + 150, function (g) { return { anim: 'palm', tick: g < STRIKE ? 2 : 6, x: XR, y: GY - R(10 * Math.sin(Math.PI * clamp((g - STRIKE + 30) / 120, 0, 1))), flip: true, outline: g < STRIKE ? SM[3] : null }; });
    for (var i = 0; i < 5; i++) c.fx.push({ type: 'puff', g0: BREATH + i * 35, x: HX + 22 + i * 14, y: GY - 34 + i * 6, n: 4, r: 8, seed: 20 + i, life: 300, cols: [SM[2], SM[3]] });
    var DEC = [{ x: cx - 40, flip: false, pop: WHIFF }, { x: cx + 58, flip: false, pop: STRIKE + 10 }, { x: HX + 6, flip: false, pop: STRIKE + 40 }];
    var alen = Math.max(1, window.PEOPLE.len(f.h, 'attack'));
    f.pose = function (g) { if (g >= SWING && g < STRIKE) return { anim: 'attack', tick: Math.min(alen - 1, Math.floor((g - SWING) / ((WHIFF - SWING) / alen))), keep: 1 }; return null; };
    var RING0 = 820, DROP = 940, TIGHT = 1000, POP = 1080;
    c.paint = function (X, g, t, layer) {
      if (layer === 'front') {
        DEC.forEach(function (d, i) { if (g < RISE + i * 30 || g >= d.pop + (full && i > 0 ? 300 : 0)) return; var up = eo((g - RISE - i * 30) / 120), yy = R(lerp(GY + 40, d.y || GY, up));
          X.save(); X.globalAlpha = 0.55; E.fig(X, T.h, { anim: 'palm', tick: 2, x: d.x, y: yy, flip: d.x > cx, nw: 1, mode: 'fill:' + SM[1] }); X.restore(); E.fig(X, T.h, { anim: 'palm', tick: 2, x: d.x, y: yy, flip: d.x > cx, nw: 1, mode: 'edge:' + SM[3] }); });
        var fl = g < BREATH ? -1 : lerp(HX - 30, W + 20, eo((g - BREATH) / (ROLL1 - BREATH))), lv = g > CLEAR ? (g > CLEAR + 200 ? 0 : 0.5) : 1;
        if (full && g >= RING0) lv = Math.min(lv, g > RING0 + 80 ? 0 : 0.5);
        if (fl > 0 && lv > 0) fogBank(X, HX - 34, fl, g, lv);
        if (full && g >= RING0 && g < POP + 40) { var b = bodyOf(f, g), rr = g < TIGHT ? 26 : lerp(26, 12, eo((g - TIGHT) / (POP - TIGHT))), ry = g < DROP ? lerp(20, 30, eo((g - RING0) / 120)) : lerp(b.top, b.y, eo((g - DROP) / 60)), ryc = g < DROP ? Math.max(30, ry) : ry, ccx = g < DROP ? lerp(HX + 30, b.x, eo((g - RING0) / 120)) : b.x;
          var yC = g < DROP ? lerp(110, 30, eo((g - RING0) / 120)) : ryc; for (var k = 0; k < 14; k++) { var an = k / 14 * Math.PI * 2 + g * 0.004, xk = ccx + Math.cos(an) * rr, yk = yC + Math.sin(an) * rr * 0.3, back = Math.sin(an) < 0;
            X.fillStyle = back ? SM[0] : SM[1]; disc(X, xk, yk + 1, 5, 1); X.fillStyle = back ? SM[1] : SM[3]; disc(X, xk - 1, yk - 1, 3, 1); } }
      } };
    c.fx.push({ type: 'puff', g0: WHIFF, x: DEC[0].x + 4, y: GY - 30, n: 9, r: 16, seed: 31, life: 420, cols: [SM[2], SM[3]] });
    c.fx.push({ type: 'arc', g0: WHIFF - 40, x: cx - 22, y: GY - 34, r: 26, a0: -2.4, a1: 0.6, th: 5, life: 120, col: COL.pale });
    c.fx.push({ type: 'puff', g0: DIVE + 40, x: HX, y: GY - 6, n: 8, r: 14, seed: 30, life: 360, cols: [SM[2], SM[3]] });
    c.fx.push({ type: 'puff', g0: STRIKE - 30, x: XR, y: GY - 10, n: 8, r: 14, seed: 33, life: 360, cols: [SM[2], SM[3]] });
    c.dim = function (g) { return g > BREATH && g < CLEAR ? 0.35 : 0; };
    if (!full) {
      DEC.slice(1).forEach(function (d, i) { c.fx.push({ type: 'puff', g0: d.pop, x: d.x + 4, y: (d.y || GY) - 30, n: 7, r: 12, seed: 40 + i, life: 380, cols: [SM[2], SM[3]] }); });
      kill(T, STRIKE, { dmg: 380, death: 'star', col: SM[3], stop: 130, shake: 5, launch: [-260, -330, 12], num: [-6, -4] });
      T.pose(STRIKE + 150, STRIKE + 400, function (g) { return B.hop(g, STRIKE + 150, 250, XR, HX, 20, GY, GY, SM[3]); });
      return fin(T, 1300, [100, BREATH + 40, 330, DIVE + 60, RISE + 60, SWING + 40, WHIFF, WHIFF + 40, STRIKE - 10, STRIKE + 0.5, 850, 1100], SWING + 50);
    }
    hit(T, STRIKE, { dmg: 160, size: 2, kb: 0, stop: 90, shake: 3, star: 9, col: SM[3] });
    f.pose = function (g) { if (g >= SWING && g < STRIKE) return { anim: 'attack', tick: Math.min(alen - 1, Math.floor((g - SWING) / ((WHIFF - SWING) / alen))), keep: 1 }; if (g >= STRIKE && g < POP) return { anim: 'hit', tick: g < TIGHT ? 2 : 1 + (Math.floor(g / 40) & 1), keep: 1 }; return null; };
    DEC.slice(1).forEach(function (d, i) { c.fx.push({ type: 'puff', g0: d.pop + 300, x: d.x + 4, y: (d.y || GY) - 30, n: 7, r: 12, seed: 40 + i, life: 380, cols: [SM[2], SM[3]] }); });
    pose(T, STRIKE + 150, POP + 100, 'palm', function (g) { return g < TIGHT ? 6 : 7; }, XR, function (g) { return { flip: true, outline: g > TIGHT ? flick(g, SM[3], 40) : null }; });
    c.fx.push({ type: 'puff', g0: POP, x: cx, y: GY - 30, n: 12, r: 26, seed: 44, life: 500, cols: [SM[2], SM[3], COL.pale] });
    kill(T, POP, { dmg: 980, death: 'star', col: SM[3], stop: 170, shake: 7, size: 3, launch: [40, -620, 12] });
    T.pose(POP + 100, POP + 350, function (g) { return B.hop(g, POP + 100, 250, XR, HX, 20, GY, GY, SM[3]); });
    return fin(T, 1750, [100, BREATH + 40, DIVE + 60, RISE + 60, WHIFF, STRIKE + 0.5, RING0 + 60, RING0 + 130, DROP + 30, TIGHT + 40, POP, POP + 0.5, POP + 200, 1600], DROP + 40);
  });

  /* ================================================================ G. LIGHTHOUSE (light, legendary): the deck goes dark, his hand is the lamp */
  var LT = ['#FFF4D8', '#FFE8A0', '#FFD23C'];
  var DK = document.createElement('canvas'); DK.width = W + 40; DK.height = H + 40;
  function darkness(X, lx, ly, ang, half, alpha, len) {   // the dark with a cone cut out (evenodd: port = one big dark sprite with a transparent wedge, rotated)
    X.save(); X.fillStyle = 'rgba(4,5,14,' + alpha.toFixed(2) + ')'; X.beginPath(); X.rect(-20, -20, W + 40, H + 40);
    if (half > 0) { X.moveTo(lx, ly); X.lineTo(lx + Math.cos(ang - half) * len, ly + Math.sin(ang - half) * len); X.lineTo(lx + Math.cos(ang + half) * len, ly + Math.sin(ang + half) * len); X.closePath(); }
    X.moveTo(HX + 22, GY - 30); X.arc(HX, GY - 30, 22, 0, Math.PI * 2); X.fill('evenodd'); X.restore(); }
  function cone(X, lx, ly, ang, half, len, g) { X.save(); X.globalAlpha = 0.22; X.fillStyle = LT[1]; X.beginPath(); X.moveTo(lx, ly); X.lineTo(lx + Math.cos(ang - half) * len, ly + Math.sin(ang - half) * len); X.lineTo(lx + Math.cos(ang + half) * len, ly + Math.sin(ang + half) * len); X.closePath(); X.fill(); X.restore();
    X.fillStyle = LT[0]; pline(X, lx, ly, lx + Math.cos(ang) * len, ly + Math.sin(ang) * len, 1, 0.5); }
  K.reg('lighthouse', { name: 'LIGHTHOUSE', rarity: 'legendary', element: 'light', foe: 'smuggler',
    idea: 'light as a SEARCH: the lanterns go out, the deck is black, his raised hand becomes a lighthouse lamp; the beam sweeps the deck, passes him, comes back, LOCKS on, narrows to a needle (his hat smokes), then fires',
    ideaFull: 'NEW BEAT: the needle only stuns; the hero swings the beam up into the MOON, the moon flares twice its size, and a column of moonlight drops on him',
    port: 'medium: darkness = one big dark sprite with a transparent wedge, rotated (no masks needed); the beam = a translucent wedge sprite; moonlight column = stretched sprite; moon flare = moon sprite at 2x',
    weak: 'the sweep is slow by design (420 ms of searching); the cone is translucent yellow and only reads against the dark' }, function (full) {
    var T = T0({ name: 'LIGHTHOUSE', rarity: 'legendary', foe: 'smuggler', dx: 30, trail: LT[2] }, full), c = T.c, f = T.f, cx = T.cx;
    var OUT = 140, RAISE = 220, S0 = 280, LOCK = 640, FIRE = 780, LX = HX - 4, LY = GY - 64, MOON = { x: 210, y: 24 }, MX = function (g) { return full && g > 860 ? lerp(210, T.cx, eo((g - 860) / 140)) : 210; };
    var aFoe = Math.atan2(GY - 34 - LY, cx - LX), aMoonF = function (g) { return Math.atan2(MOON.y - LY, MX(g) - LX); }, UPM = 900, FLARE = 980, COLM = 1080;
    function ang(g) { if (g < S0) return -2.7; if (g < LOCK) { var u = (g - S0) / (LOCK - S0); return u < 0.65 ? lerp(-2.7, aFoe + 0.5, eo(u / 0.65)) : lerp(aFoe + 0.5, aFoe, eo((u - 0.65) / 0.35)) - 0.15 * Math.sin((u - 0.65) / 0.35 * Math.PI); }
      if (full && g >= FIRE + 60) return lerp(aFoe, aMoonF(g), eo((g - FIRE - 60) / (UPM - FIRE - 60))); return aFoe; }
    function half(g) { if (g < S0) return 0.03; if (g < LOCK) return 0.13; if (g < FIRE) return lerp(0.13, 0.015, eo((g - LOCK) / (FIRE - LOCK - 30))); if (full && g < UPM + 80) return 0.05; return 0.015; }
    var LIGHT = full ? COLM + 200 : FIRE + 80;
    function dk(g) { if (g < OUT) return 0; if (g < LIGHT) return Math.min(0.66, 0.66 * (g - OUT) / 120); return 0.66 * (1 - clamp((g - LIGHT) / 200, 0, 1)); }
    c.lit = function (g) { if (g < OUT) return [1, 1, 1]; if (g < LIGHT + 100) return [0, 0, 0]; if (g < LIGHT + 160) return [2, 2, 2]; return [1, 1, 1]; };
    K.LX.forEach(function (lx, i) { c.fx.push({ type: 'puff', g0: OUT - 40 + i * 20, x: lx, y: 92, n: 3, r: 6, seed: 50 + i, life: 260 }); });
    pose(T, 0, RAISE, 'palm', function (g) { return Math.min(2, Math.floor(g / 90)); }, HX);
    pose(T, RAISE, 3000, 'downslash', 0, HX, function (g) { return { outline: g > RAISE && g < LIGHT ? LT[2] : null }; });
    f.pose = function (g) { if (g >= LOCK && g < FIRE) return { anim: 'hit', tick: 1, keep: 1, dx: (Math.floor(g / 50) & 1) }; if (full && g >= FIRE && g < COLM) return { anim: 'hit', tick: 2, keep: 1 }; return null; };
    if (full) c.moon = function (g) { var r = 11; if (g >= FLARE) r = g < COLM + 300 ? lerp(11, 22, eo((g - FLARE) / 80)) : lerp(22, 11, eo((g - COLM - 300) / 200)); return { x: MX(g), y: MOON.y, r: r, glow: g >= FLARE && g < COLM + 300 }; };
    c.paint = function (X, g, t, layer) {
      if (layer !== 'front') return; var a = dk(g), on = g >= RAISE && g < (full ? COLM + 60 : FIRE + 60);
      if (a > 0) darkness(X, LX, LY, ang(g), on ? half(g) : 0, a, 400);
      if (on) { cone(X, LX, LY, ang(g), half(g), 400, g); X.fillStyle = LT[0]; disc(X, LX, LY, 4 + (Math.floor(g / 60) & 1), 1); X.fillStyle = COL.white; disc(X, LX, LY, 2, 1); }
      if (g >= LOCK && g < LOCK + 120) { var b = bodyOf(f, g); X.fillStyle = LT[2]; ring(X, b.x, b.y, 14 - (g - LOCK) / 12, 1, 1); }
      if (g >= FIRE - 20 && g < FIRE + 80 && !(full && g >= FIRE + 60)) { var w = g < FIRE + 30 ? 5 : 3, bb = bodyOf(f, g); X.fillStyle = LT[2]; pline(X, LX, LY, bb.x, bb.y, w + 2); X.fillStyle = COL.white; pline(X, LX, LY, bb.x, bb.y, w); }
      if (full && g >= COLM - 30 && g < COLM + 260) { var q = clamp((g - COLM + 30) / 40, 0, 1), ww = g < COLM + 120 ? 9 : R(9 * (1 - (g - COLM - 120) / 140)), y1 = lerp(MOON.y, GY, q), b2x = cx;
        X.fillStyle = LT[2]; X.fillRect(R(b2x - ww - 2), MOON.y, ww * 2 + 5, R(y1 - MOON.y)); X.fillStyle = LT[0]; X.fillRect(R(b2x - ww), MOON.y, ww * 2 + 1, R(y1 - MOON.y)); X.fillStyle = COL.white; X.fillRect(R(b2x - ww / 3), MOON.y, Math.max(1, R(ww * 2 / 3)), R(y1 - MOON.y)); }
    };
    c.fx.push({ type: 'gather', g0: RAISE - 60, x: LX, y: LY, r: 30, n: 22, seed: 5, life: 200, cols: [COL.pale, LT[1], LT[2]] });
    c.shakes.push({ g: LOCK, amp: 2, dur: 90, dir: 'x' }); c.stop(LOCK, 60);
    c.fx.push({ type: 'puff', g0: LOCK + 60, x: cx + 4, y: GY - 62, n: 4, r: 8, seed: 61, life: 300 }); c.fx.push({ type: 'puff', g0: LOCK + 110, x: cx + 2, y: GY - 64, n: 4, r: 9, seed: 62, life: 300 });
    if (!full) {
      kill(T, FIRE, { dmg: 5400, death: 'shatter', col: LT[2], stop: 170, shake: 7, size: 4, sparkCols: LT });
      c.flashes.push({ g0: FIRE, dur: 40, kind: 'invert', col: LT[1] });
      T.bgAt(FIRE, FIRE + 380, 'gold');
      return fin(T, 1450, [100, OUT + 60, RAISE + 40, 360, 440, 520, LOCK - 10, LOCK + 0.5, 700, FIRE - 10, FIRE + 0.6, FIRE + 150, 1200], 700);
    }
    hit(T, FIRE, { dmg: 600, size: 3, numLife: 300, kb: 0, stop: 110, shake: 4, star: 12, col: LT[2], sparkCols: LT });
    c.fx.push({ type: 'glint', g0: FLARE, x: cx, y: MOON.y, s: 26, life: 200, col: COL.white });
    c.fx.push({ type: 'ring', g0: FLARE, x: cx, y: MOON.y, r0: 12, r1: 40, th: 2, col: LT[0], col2: LT[2], life: 300 });
    pose(T, FLARE, 3000, 'palm', 7, HX, function (g) { return { outline: g < COLM ? flick(g, LT[2], 40) : null }; });
    kill(T, COLM, { dmg: 11000, death: 'shatter', col: LT[2], stop: 200, shake: 9, size: 4, sparkCols: LT, star: 18 });
    c.fx.push({ type: 'ring', g0: COLM, x: cx, y: GY, r0: 6, r1: 70, th: 3, sq: 0.25, col: LT[0], col2: LT[2], life: 400 });
    c.fx.push({ type: 'crack', g0: COLM, x: cx, n: 8, r: 44, seed: 9, life: 900, glow: LT[2] });
    c.flashes.push({ g0: COLM, dur: 50, kind: 'invert', col: LT[1] });
    T.bgAt(COLM, COLM + 420, 'gold');
    return fin(T, 1800, [100, RAISE + 40, 400, 520, LOCK + 0.5, 720, FIRE + 0.5, 850, UPM, FLARE + 40, COLM - 10, COLM + 0.6, COLM + 200, 1650], COLM - 5);
  });

  /* ================================================================ H. ROLLING DECK (quake, legendary): the deck rolls like a wave; full: the ship tilts */
  var GLC = '#E8F4FF';
  var TMP = null;
  K.reg('quake', { name: 'ROLLING DECK', rarity: 'legendary', element: 'quake', foe: 'recruit',
    idea: 'he punches the AIR and it cracks like glass; the punch goes into the ship: a bump travels down the deck like a wave under a rug, the rail and planks ride it, the foe is tossed off his feet; second punch, the crack shatters and the deck snaps flat',
    ideaFull: 'NEW BEAT: he grabs the crack in the air with both hands and TILTS THE WHOLE SHIP; the frame stays level, the world leans, the foe slides down the deck and off the side, splash; the ship rocks back',
    port: 'medium: the rolling deck = the deck strip cut into ~16 vertical slices moved up and down; air cracks = one crack sprite + shard sprites; the tilt = rotating the stage frame (the HUD stays level)',
    weak: 'the bump wave moves deck + rail only (lanterns and sail stay put); the tilt shows a black wedge in the corners' }, function (full) {
    var T = T0({ name: 'ROLLING DECK', rarity: 'legendary', foe: 'recruit', dx: 30, trail: GLC }, full), c = T.c, f = T.f, cx = T.cx;
    var P1 = 220, W0 = 250, W1 = 560, P2 = 640, CR = { x: HX + 26, y: GY - 34 }, TIL0 = 700, TIL1 = 880, OFF = 1080, BACK = 1150;
    function crest(g) { return lerp(HX + 14, W + 40, (g - W0) / (W1 - W0) * 0.85 + 0); }
    function bump(x, g) { if (g < W0 || g > W1 + 120) return 0; var xc = crest(g), amp = 11 * (g > W1 ? 1 - (g - W1) / 120 : 1) * Math.min(1, (g - W0) / 60); return -amp * Math.exp(-Math.pow((x - xc) / 14, 2)); }
    function snap(x, g) { if (g < P2 || g > P2 + 160) return 0; var a = (g - P2) / 160; return -3 * Math.sin(a * Math.PI * 4) * (1 - a); }
    function tilt(g) { if (!full || g < TIL0) return 0; if (g < TIL1) return 0.2 * eo((g - TIL0) / (TIL1 - TIL0)); if (g < BACK) return 0.2; var a = (g - BACK) / 400; return a > 1 ? 0 : 0.2 * Math.cos(a * Math.PI * 1.5) * (1 - a); }
    pose(T, 0, P1 - 20, 'crouch', 3, HX - 2, function (g) { return { sx: 1.06, sy: 0.94, outline: flick(g, GLC, 50) }; });
    pose(T, P1 - 20, P2 - 40, 'flurry_c', function (g) { return g < P1 + 40 ? 2 : 1; }, HX + 4, function (g) { return { smear: g < P1 + 10 ? 1 : 0, smearCol: GLC }; });
    var p2pose = full ? 'flurry_a' : 'flurry_c';
    pose(T, P2 - 40, full ? TIL0 : 1200, p2pose, function (g) { return g < P2 ? 0 : 2; }, HX + 6, function (g) { return { smear: g < P2 && g > P2 - 20 ? 1 : 0, smearCol: GLC }; });
    c.stop(P1, 80); c.shakes.push({ g: P1, amp: 4, dur: 160, dir: 'xy' });
    f.lift = function (g) { var b = bump(f.x, g); if (g > 440 && g < 720 && !full) { return Math.min(b, -46 * Math.sin(Math.PI * clamp((g - 440) / 280, 0, 1))); } if (full && g > 440 && g < 700) return Math.min(b, -30 * Math.sin(Math.PI * clamp((g - 440) / 260, 0, 1))); return b + snap(f.x, g); };
    f.pose = function (g) { if (g >= 430 && g < (full ? OFF : 720)) return { anim: full && g >= TIL0 ? 'hurt_air' : 'tumble', tick: full && g >= TIL0 ? 0 : Math.floor(g / 60) & 3, keep: 1 }; return null; };
    if (full) slide(f, function (g) { if (g < TIL1 - 60 || (f.death && g >= f.death.g)) return null; var s = (g - TIL1 + 60) / 1000; return { dx: 1500 * s * s }; });
    c.paint = function (X, g, t, layer, ox, oy) {
      if (layer === 'bg') { var any = false, x; for (x = 0; x < W; x++) if (Math.abs(bump(x, g) + snap(x, g)) >= 1) { any = true; break; }
        if (any) for (x = 0; x < W; x++) { var d = R(bump(x, g) + snap(x, g)); if (!d) continue; X.drawImage(X.canvas, x, 100, 1, H - 100, x, 100 + d, 1, H - 100); if (d < 0) { X.fillStyle = '#2A1810'; X.fillRect(x, H + d, 1, -d); } } }
      if (layer === 'front' && g >= P1 && g < (full ? BACK + 200 : P2 + 40)) { var rc = rng(7), n = 7;
        for (var i = 0; i < n; i++) { var an = i / n * Math.PI * 2 + rc() * 0.5, L1 = 10 + rc() * 14, mx = CR.x + Math.cos(an) * L1 * 0.5, my = CR.y + Math.sin(an) * L1 * 0.5; jag(X, CR.x, CR.y, CR.x + Math.cos(an) * L1, CR.y + Math.sin(an) * L1, i + 3, 3, 1, GLC, '#5A6A8A'); X.fillStyle = COL.white; px(X, mx, my); }
        X.fillStyle = COL.white; ring(X, CR.x, CR.y, 6, 1, 1, 0.5); X.fillRect(CR.x - 1, CR.y - 1, 3, 3); }
      if (layer === 'top' && full) { var a = tilt(g); if (Math.abs(a) > 0.004) { if (!TMP) { TMP = document.createElement('canvas'); TMP.width = W; TMP.height = H; } var tx = TMP.getContext('2d'); tx.imageSmoothingEnabled = false; tx.clearRect(0, 0, W, H); tx.drawImage(X.canvas, 0, 0);
          X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#06040C'; X.fillRect(0, 0, W, H); X.imageSmoothingEnabled = false; X.translate(HX, GY); X.rotate(a); X.drawImage(TMP, -HX, -GY); X.restore(); } }
    };
    c.fx.push({ type: 'ring', g0: P1, x: CR.x, y: CR.y, r0: 3, r1: 18, th: 2, col: COL.white, life: 160 });
    for (var i = 0; i < 5; i++) c.fx.push({ type: 'debris', g0: W0 + i * 55, x: lerp(HX + 30, W - 20, i / 4), y: GY - 2, n: 4, seed: 70 + i, spd: [60, 140], ang: [-2.4, -0.7], grav: 700, life: 400, cols: [COL.wood, COL.woodL, COL.dust], size: 1 });
    if (!full) {
      c.fx.push({ type: 'debris', g0: P2, x: CR.x, y: CR.y, n: 16, seed: 9, spd: [120, 280], ang: [-1.2, 1.2], grav: 500, life: 500, cols: [GLC, COL.white, '#9AB0D0'], size: 2 });
      kill(T, P2 + 30, { dmg: 4200, death: 'star', col: GLC, stop: 170, shake: 8, size: 4, launch: [300, -260, 14], sparkCols: [GLC, COL.white, COL.dust] });
      c.fx.push({ type: 'ring', g0: P2, x: HX + 20, y: GY, r0: 4, r1: 90, th: 3, sq: 0.25, col: GLC, col2: COL.dust, life: 360 });
      T.bgAt(P2, P2 + 360, 'storm');
      T.home(1000, 200, HX + 6);
      return fin(T, 1400, [100, P1, P1 + 0.5, 300, 360, 420, 480, 560, P2 - 10, P2 + 30, P2 + 30.5, P2 + 160, 900, 1250], 470);
    }
    pose(T, TIL0, 1700, 'palm', 7, HX + 6, function (g) { return { outline: g < BACK ? flick(g, GLC, 50) : null }; });
    hit(T, P2, { dmg: 1200, size: 3, numLife: 380, kb: 0, stop: 110, shake: 5, star: 10, col: GLC });
    c.shakes.push({ g: TIL0, amp: 3, dur: 300, dir: 'x' });
    kill(T, OFF, { dmg: 8800, death: 'star', col: GLC, stop: 150, shake: 6, size: 4, launch: [60, 200, 4], star: 0, sparks: 0, num: [-90, 0] });
    c.fx.push({ type: 'pillar', g0: OFF + 30, x: W - 18, w: 10, h: 60, base: 120, seed: 3, life: 520, cols: ['#1B4E8A', '#2FA4C8', '#9FE8FF', COL.white] });
    c.fx.push({ type: 'parts', g0: OFF + 30, x: W - 18, y: 90, n: 14, seed: 12, spd: [80, 200], ang: [-2.8, -0.3], grav: 500, life: 600, cols: [COL.white, '#9FE8FF'], size: 2 });
    c.shakes.push({ g: BACK, amp: 5, dur: 260, dir: 'xy' });
    T.bgAt(TIL0, BACK + 300, 'storm');
    return fin(T, 1900, [100, P1 + 0.5, 360, 470, P2 + 0.5, TIL0 + 60, TIL1 - 40, 940, 1020, OFF + 0.5, OFF + 120, BACK + 60, BACK + 200, 1700], 980);
  });

  /* ================================================================ I. PRESSURE (gale, common): inhale drags him in, exhale blows him off */
  var GW = ['#E8F8FF', '#B8E0F0', '#7AB0D0'];
  function gustArcs(X, x0, y0, g, g0, n, dir) { for (var i = 0; i < n; i++) { var a = g - g0 - i * 40; if (a < 0 || a > 260) continue; var r = 8 + a * 0.35; X.fillStyle = i & 1 ? GW[1] : GW[0];
      for (var k = -6; k <= 6; k++) { var an = k * 0.13; px(X, x0 + dir * Math.cos(an) * r, y0 + Math.sin(an) * r * 1.3, a < 120 ? 2 : 1, 1); } } }
  K.reg('pressure', { name: 'PRESSURE', rarity: 'common', element: 'gale', foe: 'urchin',
    idea: 'breath as the whole move: he INHALES, the air rushes to his palm (lines toward him, a bucket rolls in, the foe skids toward him on his heels), then one EXHALE blows the foe, the bucket and the dust off the deck',
    ideaFull: 'NEW BEAT: the gust rebounds: he inhales again and pulls the foe all the way back from the sky, straight onto an open palm',
    port: 'easy: wind lines = 2 sprites slid; gust = arc sprites scaled; bucket = one sprite on a path; the foe skid is a position tween',
    weak: 'COMMON on purpose: no scene change, only the lane; the bucket is the only deck prop and is small (9 px)' }, function (full) {
    var T = T0({ name: 'PRESSURE', rarity: 'common', foe: 'urchin', dx: 34, trail: GW[0] }, full), c = T.c, f = T.f, cx = T.cx;
    var IN0 = 60, IN1 = 300, EX = 330, BX0 = cx - 24, BACK0 = 760, BACK1 = 900;
    pose(T, 0, EX, 'palm', function (g) { return g < IN0 ? 0 : 1; }, HX, function (g) { return { sx: 1 + 0.06 * clamp((g - IN0) / 200, 0, 1), outline: g > 200 ? flick(g, GW[1], 40) : null }; });
    pose(T, EX, full ? BACK0 : 2000, 'palm', 6, HX + 2);
    c.fx.push({ type: 'speed', g0: IN0, x0: HX + 20, x1: W, y0: GY - 56, y1: GY - 4, n: 9, seed: 7, life: IN1 - IN0, dir: -1, col: GW[1] });
    c.fx.push({ type: 'speed', g0: EX, x0: HX + 20, x1: W, y0: GY - 60, y1: GY - 2, n: 12, seed: 8, life: 260, dir: 1, col: GW[0] });
    c.fx.push({ type: 'dust', g0: EX, x: HX + 40, y: GY, n: 8, dir: 1, seed: 5, life: 380 });
    slide(f, function (g) { if (f.death && g >= f.death.g) return null; if (g < IN0) return null; if (g < EX) return { dx: -14 * ei((g - IN0) / (EX - IN0)) }; if (!full) return { dx: -14 }; if (g < BACK0) return { dx: -14 + 120 * eo((g - EX) / 200), dy: -40 * Math.sin(Math.PI * clamp((g - EX) / 400, 0, 1)) }; return { dx: lerp(106, -40, ei((g - BACK0) / (BACK1 - BACK0))) }; });
    f.pose = function (g) { if (g >= IN0 && g < EX) return { anim: 'walkin', tick: 1, keep: 1 }; if (full && g >= EX && g < BACK1) return { anim: g < BACK0 ? 'tumble' : 'hurt_air', tick: g < BACK0 ? Math.floor(g / 50) & 3 : 0, keep: 1 }; return null; };
    function bucket(g) { var x = BX0, y = GY, an = 0; if (g >= IN0 && g < EX) { x = BX0 - 20 * ei((g - IN0) / (EX - IN0)); an = (g - IN0) * 0.03; } else if (g >= EX) { var s = (g - EX) / 1000; x = BX0 - 20 + 300 * s; y = GY - 180 * s + 400 * s * s; an = s * 20; if (y > GY) y = GY; } return { x: x, y: y, an: an }; }
    c.paint = function (X, g, t, layer) {
      if (layer === 'back') { var b = bucket(g); if (b.x < W + 10) { X.save(); X.translate(R(b.x), R(b.y - 5)); X.rotate(Math.round(b.an / (Math.PI / 4)) * Math.PI / 4); X.fillStyle = COL.ink; X.fillRect(-5, -5, 11, 11); X.fillStyle = COL.wood; X.fillRect(-4, -4, 9, 9); X.fillStyle = '#9AA6B8'; X.fillRect(-4, -2, 9, 1); X.fillRect(-4, 2, 9, 1); X.fillStyle = COL.woodL; X.fillRect(-4, -4, 9, 1); X.restore(); } }
      if (layer === 'front') { if (g >= IN0 && g < EX) { X.fillStyle = GW[0]; for (var i = 0; i < 6; i++) { var q = ((g - IN0) / 120 + i / 6) % 1, x = lerp(HX + 70, HX + 20, q), y = GY - 54 + i * 9; pline(X, x, y, x + 10, y, 1, 0.5); } }
        gustArcs(X, HX + 20, GY - 32, g, EX, 4, 1); if (full) gustArcs(X, HX + 20, GY - 32, g, BACK0 - 120, 3, -1); }
    };
    if (!full) {
      kill(T, EX + 30, { dmg: 60, death: 'star', col: GW[0], stop: 90, shake: 3, size: 3, launch: [420, -200, 12] });
      return fin(T, 1000, [40, 140, 220, 300, EX, EX + 30, EX + 30.5, EX + 100, 520, 800], EX + 60);
    }
    hit(T, EX + 30, { dmg: 30, size: 2, kb: 0, stop: 60, shake: 2, star: 7, col: GW[0] });
    pose(T, BACK0 - 140, BACK1 - 20, 'palm', function (g) { return g < BACK0 ? 1 : 2; }, HX, function (g) { return { sx: 1.05, outline: flick(g, GW[1], 40) }; });
    pose(T, BACK1 - 20, 2000, 'palm', 6, HX + 2);
    c.fx.push({ type: 'speed', g0: BACK0 - 100, x0: HX + 20, x1: W, y0: GY - 70, y1: GY - 4, n: 10, seed: 9, life: 260, dir: -1, col: GW[1] });
    kill(T, BACK1, { dmg: 180, death: 'shatter', col: GW[0], stop: 120, shake: 5, size: 3, sparkCols: [GW[0], COL.white, GW[1]] });
    return fin(T, 1300, [40, 200, EX, EX + 30.5, 480, 600, BACK0 - 80, BACK0 + 60, BACK1 - 20, BACK1 + 0.5, 1050, 1200], BACK1 - 25);
  });

  /* ================================================================ J. LODESTONE (iron, rare): the iron in the deck obeys him */
  var MAG = ['#E8402C', '#3E8BFF'], IRON = ['#2A3040', '#5A6478', '#9AA6B8'];
  K.reg('lodestone', { name: 'LODESTONE', rarity: 'rare', element: 'iron', foe: 'smuggler',
    idea: 'every iron thing on the ship answers: nail heads pop out of the planks one by one, left to right, and fly to the foe until he is studded with them; then the cannonball from the rack behind the hero rolls, lifts, and flies into him',
    ideaFull: 'NEW BEAT: he flips the poles (red to blue): the nails fly OFF the foe, and the ship\'s ANCHOR rises dripping from the sea on its chain, swings over the rail and drops on him',
    port: 'easy: nails = 10 tiny sprites on arcs; cannonball = 1 sprite; anchor = 1 sprite + chain link labels (10-15); pole colour = outline sprite swap',
    weak: 'nails are 2 px: at phone size they read as sparks until they cluster on him; the anchor is drawn small (22 px)' }, function (full) {
    var T = T0({ name: 'LODESTONE', rarity: 'rare', foe: 'smuggler', dx: 30, trail: MAG[0] }, full), c = T.c, f = T.f, cx = T.cx;
    var N = 10, NAIL = [], rr = rng(21), i;
    for (i = 0; i < N; i++) NAIL.push({ x: R(30 + i * 19 + rr() * 6), y: 121 + (i % 3) * 7, g: 260 + i * 26, ox: (rr() - 0.5) * 18, oy: -6 - rr() * 44 });
    var BALL = 560, BHIT = 660, FLIP = 760, ANC0 = 820, ANC1 = 1000, DROP = 1080, RACK = 34;
    cast(T, 0, 240, MAG[0]);
    pose(T, 240, full ? FLIP : 2000, 'palm', 6, HX, function (g) { return { outline: g < BHIT + 40 ? (Math.floor(g / 60) & 1 ? MAG[0] : MAG[1]) : null }; });
    function nailPos(n, g) { var a = g - n.g; if (a < 0) return { x: n.x, y: n.y, stuck: 0 }; if (a < 40) return { x: n.x, y: n.y - 4 * (a / 40), stuck: 0 }; var b = bodyOf(f, g), q = clamp((a - 40) / 120, 0, 1), tx = b.x + n.ox, ty = b.y + n.oy * 0.6 + 10;
      if (full && g >= FLIP) { var s = (g - FLIP) / 1000; return { x: tx + n.ox * 8 * s, y: ty - 120 * s + 600 * s * s, stuck: 2 }; } return { x: lerp(n.x, tx, ei(q)), y: lerp(n.y - 4, ty, q) - Math.sin(Math.PI * q) * 14, stuck: q >= 1 ? 1 : 0 }; }
    function ballPos(g) { if (g < BALL) return { x: RACK, y: GY - 3 }; if (g < BALL + 40) return { x: RACK + (g - BALL) * 0.2, y: GY - 3 }; var q = clamp((g - BALL - 40) / (BHIT - BALL - 40), 0, 1), b = bodyOf(f, g); return { x: lerp(RACK + 8, b.x - 4, ei(q)), y: lerp(GY - 3, b.y, q) - Math.sin(Math.PI * q) * 26 }; }
    function anchorPos(g) { if (g < ANC0) return null; var b = bodyOf(f, g); if (g < ANC1) { var q = eo((g - ANC0) / (ANC1 - ANC0)); return { x: lerp(226, cx + 30, q), y: lerp(110, 40, q) - Math.sin(Math.PI * q) * 10, an: lerp(0.5, -0.3, q) }; } var q2 = ei(clamp((g - ANC1) / (DROP - ANC1), 0, 1)); return { x: lerp(cx + 30, b.x, q2), y: lerp(40, b.feet - 22, q2), an: lerp(-0.3, 0, q2) }; }
    function anchor(X, p) { X.save(); X.translate(R(p.x), R(p.y)); X.rotate(Math.round(p.an / 0.25) * 0.25); X.scale(2, 2); var k = ['#3A4458', '#8A96AC', '#D0D8E8'];
      [[0, -14, 3, 24], [-8, -10, 17, 3], [-11, 8, 23, 3], [-12, 4, 3, 6], [10, 4, 3, 6]].forEach(function (r) { X.fillStyle = COL.ink; X.fillRect(r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2); });
      [[0, -14, 3, 24], [-8, -10, 17, 3], [-11, 8, 23, 3], [-12, 4, 3, 6], [10, 4, 3, 6]].forEach(function (r) { X.fillStyle = k[1]; X.fillRect(r[0], r[1], r[2], r[3]); X.fillStyle = k[2]; X.fillRect(r[0], r[1], r[2], 1); });
      X.fillStyle = COL.ink; ring(X, 1, -17, 3, 1, 1); X.restore(); }
    c.paint = function (X, g, t, layer) {
      if (layer === 'back') {
        NAIL.forEach(function (n) { X.fillStyle = g < n.g ? IRON[2] : '#2A1810'; X.fillRect(n.x, n.y, 2, 1); });   // the nail head, then its hole
        X.fillStyle = COL.ink; X.fillRect(RACK - 12, GY - 6, 22, 8); X.fillStyle = COL.wood; X.fillRect(RACK - 11, GY - 5, 20, 6); X.fillStyle = COL.woodL; X.fillRect(RACK - 11, GY - 5, 20, 1);
        [[RACK - 6, GY - 9], [RACK + 2, GY - 9]].forEach(function (q) { X.fillStyle = COL.ink; disc(X, q[0], q[1], 4, 1); X.fillStyle = IRON[1]; disc(X, q[0], q[1], 3, 1); X.fillStyle = IRON[2]; px(X, q[0] - 1, q[1] - 2); });
      }
      if (layer === 'front') {
        NAIL.forEach(function (n) { if (g < n.g) return; var p = nailPos(n, g); if (full && g > FLIP + 500) return; X.fillStyle = COL.ink; X.fillRect(R(p.x) - 1, R(p.y) - 1, 4, 3); X.fillStyle = p.stuck ? IRON[2] : COL.white; X.fillRect(R(p.x), R(p.y), 2, 1); });
        if (g >= BALL && g < BHIT) { var bp = ballPos(g); X.fillStyle = COL.ink; disc(X, bp.x, bp.y, 5, 1); X.fillStyle = IRON[1]; disc(X, bp.x, bp.y, 4, 1); X.fillStyle = IRON[2]; px(X, bp.x - 2, bp.y - 2, 2, 1); X.fillStyle = MAG[0]; ring(X, bp.x, bp.y, 7, 1, 1, 0.5); }
        if (g >= 240 && g < BHIT) { var b = bodyOf(f, g); X.fillStyle = (Math.floor(g / 80) & 1) ? MAG[0] : MAG[1]; ring(X, b.x, b.y, 18 + ((g / 20) % 8), 1, 1.3, 0.5); }
        if (full) { var ap = anchorPos(g); if (ap && g < DROP + 400) { var n2 = 12; for (var j = 0; j < n2; j++) { var q = j / n2, lx = lerp(236, ap.x, q), ly = lerp(108, ap.y - 16, q) + Math.sin(Math.PI * q) * 8; X.fillStyle = COL.ink; X.fillRect(R(lx) - 1, R(ly) - 1, 4, 3); X.fillStyle = j & 1 ? IRON[1] : IRON[2]; X.fillRect(R(lx), R(ly), 2, 1); } anchor(X, ap); if (g < ANC0 + 200) { X.fillStyle = '#9FE8FF'; for (var d = 0; d < 4; d++) px(X, ap.x - 8 + d * 5, ap.y + 10 + ((g / 8 + d * 5) % 12)); } } }
      } };
    NAIL.forEach(function (n, k) { c.fx.push({ type: 'parts', g0: n.g, x: n.x, y: n.y, n: 3, seed: 90 + k, spd: [30, 70], ang: [-2.6, -0.6], grav: 400, life: 200, cols: [COL.dust, COL.woodL], size: 1 }); });
    f.pose = function (g) { var a = NAIL[0].g + 120; if (g >= a && g < BHIT) return { anim: 'hit', tick: 1 + (Math.floor(g / 90) & 1), keep: 1, dx: (Math.floor(g / 60) & 1) }; if (full && g >= BHIT && g < DROP) return { anim: 'hit', tick: 2, keep: 1 }; return null; };
    if (!full) {
      kill(T, BHIT, { dmg: 210, death: 'shatter', col: MAG[0], stop: 130, shake: 5, size: 3, sparkCols: [IRON[2], COL.white, MAG[0]] });
      c.fx.push({ type: 'debris', g0: BHIT, x: cx, y: GY - 30, n: 10, seed: 12, spd: [100, 240], ang: [-2.9, -0.2], grav: 700, life: 560, cols: IRON, size: 2 });
      return fin(T, 1150, [100, 240, 300, 380, 460, 520, BALL + 30, BALL + 70, BHIT - 20, BHIT + 0.5, 800, 1000], 540);
    }
    hit(T, BHIT, { dmg: 140, size: 2, kb: 0, stop: 90, shake: 4, star: 10, col: MAG[0] });
    pose(T, FLIP, DROP, 'palm', 7, HX, function (g) { return { outline: g < FLIP + 120 ? (Math.floor(g / 40) & 1 ? MAG[1] : COL.white) : MAG[1] }; });
    pose(T, DROP, 2000, 'palm', 6, HX);
    c.fx.push({ type: 'parts', g0: ANC0, x: 226, y: 98, n: 14, seed: 14, spd: [60, 160], ang: [-2.8, -0.3], grav: 500, life: 500, cols: [COL.white, '#9FE8FF', '#2FA4C8'], size: 2 });
    kill(T, DROP, { dmg: 1680, death: 'shatter', col: MAG[1], stop: 170, shake: 8, size: 3, sparkCols: [IRON[2], COL.white, MAG[1]] });
    c.fx.push({ type: 'crack', g0: DROP, x: cx, n: 7, r: 40, seed: 5, life: 900 }); c.fx.push({ type: 'ring', g0: DROP, x: cx, y: GY, r0: 4, r1: 56, th: 3, sq: 0.25, col: IRON[2], col2: COL.dust, life: 340 });
    return fin(T, 1650, [100, 300, 420, 520, BALL + 70, BHIT + 0.5, FLIP + 40, ANC0 + 60, 920, ANC1 + 20, DROP - 10, DROP + 0.5, DROP + 160, 1450], ANC1 + 40);
  });
})();
