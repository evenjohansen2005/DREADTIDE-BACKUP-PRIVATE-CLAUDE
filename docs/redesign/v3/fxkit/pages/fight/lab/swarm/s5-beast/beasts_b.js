/* S5 BEAST FRUITS, part B: WOLF PACK, WHALE FALL, SNAP CLAW, PUFFER BOUNCE. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, rng = E.rng, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var K = window.S5, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin, Z = window.S5B, P = Z.P, OUT = Z.OUT, outlined = Z.outlined, ell = Z.ell, vol = Z.vol, poly = Z.poly, tube = Z.tube, quad = Z.quad, body = Z.body, pose = Z.pose;

  /* ================================================================ 5. WOLF PACK (epic): one becomes five */
  /* a wolf at (x, feet y), gallop phase ph, leap (0 run, 1 stretched in the air), k scale, flip (face left) */
  function wolf(X, x, y, ph, leap, k, flip, bite) { k = k || 1; var w = R(34 * k), h = R(26 * k);
    outlined(X, x - w / 2, y - h, w, h + 2, function (c) { var s = k, cx = w / 2, by = h - 12 * s - (leap ? 2 : 0), st = Math.floor(ph) & 3;
      // legs: gallop = 4 frames (gather, push, stretch, land); leap = stretched
      var L = leap ? [[-9, 7, -15, 4], [-6, 7, -11, 6], [7, 6, 14, 2], [9, 5, 15, 0]] : [[[-8, 8, -10, 12], [-5, 8, -2, 12], [6, 8, 4, 12], [8, 8, 11, 12]], [[-8, 8, -13, 11], [-5, 8, -8, 12], [6, 8, 10, 11], [8, 8, 13, 10]], [[-8, 8, -4, 12], [-5, 8, -1, 11], [6, 8, 2, 12], [8, 8, 5, 12]], [[-8, 8, -12, 12], [-5, 8, -7, 12], [6, 8, 9, 12], [8, 8, 7, 12]]][st];
      L.forEach(function (l, i) { c.fillStyle = i % 2 ? P.wolf[1] : P.wolf[0]; pline(c, cx + l[0] * s, by + l[1] * s - 6 * s, cx + l[2] * s, by + l[3] * s - 6 * s + (leap ? 0 : 6 * s) - (leap ? 0 : 6 * s) + 0, Math.max(2, R(2 * s))); c.fillStyle = P.wolf[0]; c.fillRect(R(cx + l[2] * s) - 1, R(by + l[3] * s - 6 * s), Math.max(2, R(2 * s)), 1); });
      // tail
      poly(c, [[cx - 9 * s, by - 3 * s], [cx - 17 * s, by - 8 * s - (st & 1) * s], [cx - 15 * s, by - 3 * s], [cx - 9 * s, by]], P.wolf[0]); c.fillStyle = P.wolf[2]; c.fillRect(R(cx - 16 * s), R(by - 7 * s), 2, 1);
      vol(c, cx, by, 10 * s, 5.5 * s, P.wolf); ell(c, cx + 4 * s, by + 2.5 * s, 5 * s, 2.2 * s, P.belly[1]);
      // head + snout + ears + crest
      var hx = cx + 10 * s, hy = by - 4 * s - (bite ? 1 : 0); vol(c, hx, hy, 5 * s, 4.2 * s, P.wolf);
      poly(c, [[hx + 2 * s, hy - 1 * s], [hx + 10 * s, hy + 1 * s], [hx + 9 * s, hy + 3 * s], [hx + 2 * s, hy + 3 * s]], P.wolf[1]); poly(c, [[hx + 2 * s, hy + 3 * s], [hx + 9 * s, hy + 3 * s + (bite ? 4 * s : 1)], [hx + 2 * s, hy + 4 * s + (bite ? 2 * s : 0)]], P.wolf[0]);
      c.fillStyle = OUT; c.fillRect(R(hx + 9 * s), R(hy + 1 * s), Math.max(1, R(s)), Math.max(1, R(s))); if (bite) { c.fillStyle = '#fff4d8'; c.fillRect(R(hx + 4 * s), R(hy + 3 * s), 1, 2); c.fillRect(R(hx + 7 * s), R(hy + 3 * s), 1, 2); }
      poly(c, [[hx - 3 * s, hy - 3 * s], [hx - 1 * s, hy - 9 * s], [hx + 1 * s, hy - 3 * s]], P.wolf[0]); poly(c, [[hx + 1 * s, hy - 3 * s], [hx + 3 * s, hy - 8 * s], [hx + 4 * s, hy - 2 * s]], P.wolf[1]);
      Z.crest(c, hx - 4 * s, hy - 3 * s, 1.1 * s, -Math.PI * 0.8, 3);
      Z.angryEye(c, hx + 2 * s, hy - 1.5 * s, Math.max(1, R(s * 0.8)));
      Z.scarfBand(c, hx - 4 * s, hy + 1 * s, 3 * s, 6 * s);
    }, { flip: flip }); }
  Z.wolf = wolf;
  K.reg('pack', { name: 'WOLF PACK', rarity: 'epic', beast: 'five wolves (split)', foe: 'cadet',
    idea: 'ONE BECOMES MANY: he howls and bursts into five small wolves (each with his crest and scarf) that run at the foe in a staggered wave, low, high, low, through: bite, bite, bite, bite, then they pile back into the hero in the air for one flying kick',
    ideaFull: 'NEW BEAT: instead of the kick the pack runs a ring round him (a carousel, dust), the ring tightens, they leap into one pile and come out as ONE GIANT WOLF that pounces',
    port: 'easy: wolf = 4 gallop frames + 1 leap + 1 bite frame, drawn at 1x and 2x (giant); the ring = wolves on an ellipse, sorted back / front of the foe',
    weak: 'five 22 px wolves read as a pack only in motion; in a still the leader is hard to tell from the others (all have the crest)' }, function (full) {
    var T = T0({ name: 'WOLF PACK', rarity: 'epic', foe: 'cadet', dx: 40, trail: P.wolf[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 230, { r: 28, anim: 'victory', tick: 3 }), RUN = pop + 20, BITES = [RUN + 200, RUN + 270, RUN + 330, RUN + 390];
    Z.hide(T, pop - 20, 9000);
    var REF = RUN + 470, KICK = REF + 150, CIR0 = RUN + 440, CIR1 = CIR0 + 520, PILE = CIR1 + 100, POUNCE = PILE + 200, BITEG = POUNCE + 90;
    // five wolves: [start dx, delay, lane height, style]
    var WS = [[-6, 0, 0, 'low'], [6, 30, 1, 'high'], [-2, 60, 0, 'low2'], [4, 90, 0.5, 'mid'], [0, 120, 0, 'thru']];
    function wpos(i, g) { var w = WS[i], a = g - RUN - w[1], bite = BITES[Math.min(3, i)], x0 = HX + w[0], tx = FX0 - 14, u;
      if (a < 0) return { x: x0, y: GY, ph: 0, leap: 0, fl: false };
      var tb = bite - RUN - w[1];
      if (i === 4) { u = a / tb; if (u < 1) return { x: lerp(x0, FX0 + 30, u), y: GY - (u > 0.7 ? 12 * Math.sin((u - 0.7) / 0.3 * Math.PI) : 0), ph: g / 30, leap: u > 0.7 ? 1 : 0 }; }
      else if (a < tb) { u = a / tb; var hgt = w[2] * 46 + 10; return { x: lerp(x0, tx + (i === 1 ? 10 : 0), u), y: GY - (u > 0.55 ? hgt * Math.sin((u - 0.55) / 0.45 * Math.PI * 0.6) : 0), ph: g / 30, leap: u > 0.55 ? 1 : 0, bite: u > 0.85 }; }
      var b2 = a - tb; // after its bite
      if (full && g >= CIR0) { var cu = clamp((g - CIR0) / (CIR1 - CIR0), 0, 1), an = i / 5 * Math.PI * 2 + cu * Math.PI * 4, rx = lerp(36, 16, ei(cu)); if (g >= CIR1) { var pu = clamp((g - CIR1) / 100, 0, 1); return { x: lerp(FX0 + Math.cos(an) * rx, FX0 - 50, pu), y: lerp(GY - 2 + Math.sin(an) * 6, GY - 40, pu) - 20 * Math.sin(Math.PI * pu), ph: g / 25, leap: 1, fl: true, back: Math.sin(an) < 0 }; } return { x: FX0 + Math.cos(an) * rx, y: GY - 2 + Math.sin(an) * 6, ph: g / 25, leap: 0, fl: Math.cos(an + Math.PI / 2) < 0, back: Math.sin(an) < 0 }; }
      // land past the foe, then wheel back toward the regroup point (left of the foe, in the air)
      var px0 = i === 4 ? FX0 + 30 : tx + 18 + i * 3, rx2 = FX0 - 30, ry = GY - 46;
      if (full) { var wu = clamp(b2 / Math.max(1, CIR0 - bite), 0, 1); return { x: lerp(px0, FX0 + 34 - i * 3, wu), y: GY, ph: g / 30, leap: 0, fl: wu > 0.4 }; }
      u = clamp(b2 / Math.max(1, REF - bite), 0, 1); return { x: lerp(px0, rx2, ei(u)), y: lerp(GY, ry, ei(u)) - 14 * Math.sin(Math.PI * u), ph: g / 30, leap: 1, fl: true }; }
    var REFEND = full ? PILE : REF;
    function drawPack(X, g, wantBack) { for (var i = 0; i < 5; i++) { var p = wpos(i, g); if (!!p.back !== wantBack) continue; wolf(X, p.x, p.y, p.ph, p.leap, i === 0 ? 1.15 : 1, p.fl, p.bite); } }
    c.paint = function (X, g, t, layer) {
      if (g >= RUN && g < REFEND) { if (layer === 'back') { drawPack(X, g, true); for (var i = 0; i < 5; i++) { var p = wpos(i, g); if (p.y > GY - 20) Z.shadow(X, p.x, 14, 1); } } if (layer === 'front') drawPack(X, g, false); }
      if (full && g >= PILE && g < BITEG + 300) { var u = clamp((g - PILE) / (POUNCE - PILE), 0, 1), gx = g < POUNCE ? lerp(FX0 - 56, FX0 - 60, u) : lerp(FX0 - 60, FX0 - 22, eo((g - POUNCE) / 90)), gy = g < POUNCE ? GY - 6 * u : GY - 24 * Math.sin(Math.PI * clamp((g - POUNCE) / 120, 0, 1));
        if (layer === 'back') Z.shadow(X, gx, 50, 2); if (layer === 'front') wolf(X, gx, gy, g < POUNCE ? 0 : 2, g >= POUNCE && g < BITEG, 2.4, false, g >= POUNCE + 40); }
    };
    // a howl ring on the change, dust trails while they run
    c.fx.push({ type: 'ring', g0: 120, x: HX + 4, y: GY - 50, r0: 4, r1: 30, th: 2, col: COL.pale, life: 260 });
    [0, 1, 2].forEach(function (k) { c.fx.push({ type: 'dust', g0: RUN + 60 + k * 60, x: HX + 30 + k * 20, y: GY, n: 4, dir: -1, seed: 40 + k, life: 260 }); });
    BITES.forEach(function (b, i) { c.fx.push({ type: 's5marks', g0: b, x: FX0 + [-2, 2, -4, 4][i], y: GY - [20, 44, 14, 30][i], life: 260 }); hit(T, b, { kb: 1, stop: 40, shake: 1, star: 8, sparks: 4 }); });   /* no sub-numbers (they pile into mush): the kill shows the total */
    f.pose = function (g) { if (full && g >= CIR0 && g < POUNCE) return { anim: 'hit', tick: 1 + (Math.floor(g / 90) & 1), keep: 1, dx: (Math.floor(g / 70) & 1) ? 1 : -1 }; return null; };
    if (!full) {
      // the pack piles into a ball of the fruit's colours in the air and the hero comes out kicking
      c.fx.push({ type: 's5bite', g0: REF - 50, x: FX0 - 30, y: GY - 46, r: 22, close: 60, hold: 30, open: 90, life: 200 }); Z.popFx(c, REF + 30, FX0 - 30, GY - 46, null, 12);
      pose(T, REF + 30, KICK, 'jump', 0, function (g) { return lerp(FX0 - 34, FX0 - 30, (g - REF - 30) / (KICK - REF - 30)); }, function (g) { return { y: GY - 18 - 10 * (1 - (g - REF - 30) / (KICK - REF - 30)) }; });
      pose(T, KICK, KICK + 180, 'attack', 2, FX0 - 22, function (g) { return { y: GY - 12, nw: 1 }; });
      kill(T, KICK, { dmg: 1080, death: 'star', launch: [340, -300, 11], stop: 130, shake: 5, num: [6, -10] });
      c.fx.push({ type: 'line', g0: KICK - 20, x0: FX0 - 40, y0: GY - 26, x1: FX0 + 10, y1: GY - 34, w: 3, life: 150, col: P.wolf[2] });
      T.pose(KICK + 180, 1e9, function (g) { return B.hop(g, KICK + 180, 260, FX0 - 22, HX, 22, GY - 12); }); T.vict(KICK + 440);
      return fin(T, KICK + 720, [100, 230, pop + 40, RUN + 120, BITES[0] + 0.5, BITES[1] + 0.5, BITES[2] + 0.5, BITES[3] + 0.5, REF - 20, REF + 60, KICK + 0.5, KICK + 120, KICK + 400], RUN + 150);
    }
    c.fx.push({ type: 'dust', g0: CIR0 + 100, x: FX0, y: GY, n: 6, dir: 1, seed: 7, life: 400 }); c.fx.push({ type: 'dust', g0: CIR0 + 300, x: FX0, y: GY, n: 6, dir: -1, seed: 8, life: 400 });
    c.fx.push({ type: 'ring', g0: CIR0 + 200, x: FX0, y: GY, r0: 30, r1: 16, th: 2, sq: 0.25, col: COL.dust, life: 320 });
    c.fx.push({ type: 's5bite', g0: PILE - 40, x: FX0 - 56, y: GY - 30, r: 34, close: 70, hold: 40, open: 110, life: 230 }); Z.popFx(c, PILE + 40, FX0 - 56, GY - 30, null, 24); c.stop(PILE + 30, 90);
    c.fx.push({ type: 's5marks', g0: BITEG, x: FX0 + 4, y: GY - 30, life: 360 });
    kill(T, BITEG, { dmg: 1600, death: 'shatter', stop: 170, shake: 8, size: 4, num: [8, -18] });
    c.shakes.push({ g: POUNCE, amp: 3, dur: 120, dir: 'xy' }); T.cam(BITEG - 30, 110);
    Z.back(T, BITEG + 320, { x: FX0 - 30 });
    T.pose(BITEG + 720, 1e9, function (g) { return B.hop(g, BITEG + 720, 260, FX0 - 30, HX, 18); });
    return fin(T, BITEG + 1100, [100, 230, RUN + 120, BITES[1] + 0.5, BITES[3] + 0.5, CIR0 + 120, CIR0 + 300, CIR1 - 40, PILE + 60, POUNCE - 20, POUNCE + 50, BITEG + 0.5, BITEG + 150, BITEG + 500, BITEG + 1000], POUNCE + 50);
  });

  /* ================================================================ 6. WHALE FALL (legendary): mass. The ship dips. */
  /* whale with its belly at (x, y bottom), stretch sx, sy; o.tail (-1 down .. 1 up), o.spout */
  function whale(X, x, y, sx, sy, o) { o = o || {}; var w = 130, h = 80;
    outlined(X, x - w / 2, y - h + 4, w, h, function (c) { var cx = w / 2 + 6, by = h - 4, rx = 44 * sx, ry = 18 * sy, cy = by - ry;
      // flukes (left), rising with o.tail
      var tl = o.tail || 0, tx = cx - rx + 4, ty = cy - 2 - tl * 14;
      poly(c, [[cx - rx + 10, cy - 6], [tx - 8, ty - 2], [tx - 14, ty - 12 - tl * 6], [tx - 6, ty - 2], [tx - 16, ty + 6 - tl * 4], [tx - 6, ty + 4], [cx - rx + 10, cy + 6]], P.whale[0]);
      poly(c, [[cx - rx + 10, cy - 6], [tx - 8, ty - 2], [tx - 14, ty - 12 - tl * 6], [tx - 7, ty - 3]], P.whale[1]);
      vol(c, cx, cy, rx, ry, P.whale);
      // belly with grooves
      ell(c, cx + 6 * sx, cy + ry * 0.55, rx * 0.78, ry * 0.42, P.belly[1]); c.fillStyle = P.belly[0]; for (var i = 0; i < 4; i++) c.fillRect(R(cx - rx * 0.5), R(cy + ry * 0.35 + i * 2 * sy), R(rx * 1.2), 1);
      // mouth line, eye, flipper
      c.fillStyle = P.whale[0]; pline(c, cx + rx * 0.45, cy + ry * 0.15, cx + rx * 0.98, cy - ry * 0.05, 1);
      Z.eye(c, cx + rx * 0.55, cy - ry * 0.2, 1);
      poly(c, [[cx + rx * 0.1, cy + ry * 0.3], [cx - rx * 0.05, cy + ry * 1.0 + 6], [cx + rx * 0.25, cy + ry * 0.5]], P.whale[0]);
      // HIS marks: the crest on the head, the scarf round the "neck"
      Z.crest(c, cx + rx * 0.42, cy - ry * 0.9, 2.6, -Math.PI / 2 + 0.25, 3);
      Z.scarfBand(c, cx + rx * 0.2, cy - ry * 0.9, 5, R(ry * 1.6));
      c.fillStyle = P.whale[2]; c.fillRect(R(cx + rx * 0.1), R(cy - ry + 3), 4, 1);
    }); }
  Z.whale = whale;
  K.reg('whale', { name: 'WHALE FALL', rarity: 'legendary', beast: 'whale (full change)', foe: 'bruiser',
    idea: 'MASS: he leaps out of the top of the screen; a shadow grows on the deck round the foe (he looks up, too late); a whale falls belly-first; the WHOLE SHIP dips into the sea and water spills over the rail',
    ideaFull: 'NEW BEAT: the foe survives the flattening; the whale blows: a spout from its blowhole throws him into the sky, the tail rises and BATS him over the horizon',
    port: 'easy: whale = 1 big sprite (+ 2 squash frames, 3 tail frames); the dip = the whole stage frame moved down 6 px (one frame offset); spill = 3 water sheet sprites; spout = stacked sheet sprites',
    weak: 'the whale covers the foe and half the deck for ~300 ms (on purpose, it is the joke); the hero is not on screen for ~400 ms (only the whale, which has his crest)' }, function (full) {
    var T = T0({ name: 'WHALE FALL', rarity: 'legendary', foe: 'bruiser', dx: 32, trail: P.whale[2] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 200, { r: 28 }), UP = pop + 120, FALL = UP + 380, LAND = FALL + 110;
    Z.hide(T, pop - 20, 9000);
    var SPOUT = LAND + 280, BAT = SPOUT + 360, OFF = full ? BAT + 220 : LAND + 380, BK = OFF + 60;
    // the whale: pops small at the hero (a calf) and shoots up; falls big over the foe
    function wpos(g) { if (g < UP) return { x: HX + 2, y: GY, sx: 0.45, sy: 0.6 };
      if (g < FALL) { var u = (g - UP) / 120; return { x: HX + 2, y: GY - 180 * ei(Math.min(1, u)), sx: 0.45, sy: 0.75 }; }
      if (g < LAND) { var q = ei((g - FALL) / (LAND - FALL)); return { x: FX0 - 4, y: lerp(-10, GY + 2, q), sx: 1, sy: 1.08 }; }
      var a = g - LAND; if (a < 60) return { x: FX0 - 4, y: GY + 4, sx: 1.16, sy: 0.72 }; if (a < 160) return { x: FX0 - 4, y: GY + 3, sx: lerp(1.16, 1, (a - 60) / 100), sy: lerp(0.72, 1, (a - 60) / 100) };
      if (g < OFF) return { x: FX0 - 4, y: GY + 3, sx: 1, sy: 1 };
      var u2 = (g - OFF) / 120; return { x: FX0 - 4, y: GY + 3 - 30 * Math.sin(Math.PI * Math.min(1, u2)), sx: lerp(1, 0.5, Math.min(1, u2)), sy: lerp(1, 0.6, Math.min(1, u2)) }; }
    var DIP = function (g) { var a = g - LAND; if (a < 0 || a > 520) return 0; return a < 40 ? R(6 * a / 40) : R(6 * (1 - eo((a - 40) / 480))); };
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= UP + 60 && g < LAND) { var u = clamp((g - UP - 60) / (LAND - UP - 60), 0, 1); Z.shadow(X, FX0 - 4, R(12 + 80 * ei(u)), u > 0.6 ? 2 : 1); }
      if (layer === 'front' && g >= pop && g < BK + 80) { var p = wpos(g); if (g >= FALL || g < UP + 130) { var tl = full && g >= BAT - 120 && g < BAT + 160 ? (g < BAT ? lerp(0, 1.2, (g - BAT + 120) / 120) : lerp(1.2, -0.6, clamp((g - BAT) / 60, 0, 1))) : 0; whale(X, p.x, p.y, p.sx, p.sy, { tail: tl }); } }
      if (layer === 'back' && g >= LAND && g < LAND + 700) { var a = g - LAND, sp = 1 - clamp((a - 300) / 400, 0, 1);
        // the sea comes OVER the rail as one wavy sheet (no columns), then a thin flood slides across the deck and drains
        var hgt = 12 * Math.sin(Math.PI * clamp(a / 360, 0, 1)), fl = clamp((a - 80) / 260, 0, 1) * sp;
        if (hgt > 0.5) for (var x = 0; x < W; x++) { var top = R(100 - hgt - 3 * Math.sin(x * 0.11 + a * 0.02) - 2 * Math.sin(x * 0.31)), bot = 106 + R(4 * fl); X.fillStyle = OUT; X.fillRect(x, top - 1, 1, 1); X.fillStyle = '#2FA4C8'; X.fillRect(x, top, 1, bot - top); X.fillStyle = '#9FE8FF'; X.fillRect(x, top, 1, 1); if ((x + R(a / 30)) % 9 === 0) { X.fillStyle = COL.white; X.fillRect(x, top - 2, 2, 2); } }
        if (fl > 0.05) { var fy = GY + 5 - R(4 * fl); X.fillStyle = '#1B6E9A'; X.fillRect(0, fy, W, R(3 * fl) + 1); X.fillStyle = '#5FD4FF'; X.fillRect(0, fy, W, 1); for (var d = 0; d < 9; d++) { X.fillStyle = COL.white; X.fillRect((d * 31 + R(a / 12)) % W, fy, 3, 1); } } }
      if (full && layer === 'front' && g >= SPOUT && g < SPOUT + 420) { var sa = g - SPOUT, hh = sa < 120 ? 90 * eo(sa / 120) : 90 * (1 - clamp((sa - 200) / 220, 0, 1)), sx = FX0 + 18, base = GY - 26;
        // a spout = a narrow solid stem that opens into a crown and breaks into drops (never a striped column)
        if (hh > 2) { var topY = base - hh; X.fillStyle = OUT; for (var yy = topY; yy <= base; yy++) { var q2 = (base - yy) / hh, ww = R(2 + 7 * q2 * q2 + Math.sin(yy * 0.4 + sa * 0.06)); X.fillRect(sx - ww - 1, yy, 2 * ww + 3, 1); }
          for (yy = topY + 1; yy <= base; yy++) { var q3 = (base - yy) / hh, w3 = R(2 + 7 * q3 * q3 + Math.sin(yy * 0.4 + sa * 0.06)); X.fillStyle = '#5FD4FF'; X.fillRect(sx - w3, yy, 2 * w3 + 1, 1); X.fillStyle = '#C8F4FF'; X.fillRect(sx - R(w3 * 0.4), yy, R(w3 * 0.5) + 1, 1); }
          for (var dd = 0; dd < 10; dd++) { var an = -Math.PI / 2 + (dd - 4.5) * 0.3, rr2 = 10 + (sa % 140) / 6 + (dd % 3) * 4, ddx = sx + Math.cos(an) * rr2 * 1.4, ddy = topY + Math.sin(an) * rr2 + (rr2 * rr2) * 0.04; X.fillStyle = OUT; X.fillRect(R(ddx) - 1, R(ddy) - 1, 4, 4); X.fillStyle = dd & 1 ? COL.white : '#9FE8FF'; X.fillRect(R(ddx), R(ddy), 2, 2); } } }
      if (layer === 'top') { var d = DIP(g); if (d > 0) { X.drawImage(X.canvas, 0, 0, W, H - d, 0, d, W, H - d); X.fillStyle = (E.PAL[c.bg ? c.bg(g, t) || 'deck' : 'deck'] || E.PAL.deck).sky; X.fillRect(0, 0, W, d); } }
    };
    c.fx.push({ type: 'speed', g0: UP, x0: HX - 10, x1: HX + 14, y0: 0, y1: GY, n: 0, seed: 2, life: 1 });
    c.fx.push({ type: 'vspeed', g0: UP + 10, x0: HX - 14, x1: HX + 18, n: 6, seed: 3, life: 140, dir: -1 });
    c.fx.push({ type: 'vspeed', g0: FALL, x0: FX0 - 40, x1: FX0 + 30, n: 8, seed: 5, life: LAND - FALL, col: COL.pale });
    f.pose = function (g) { if (g >= UP + 160 && g < LAND) return { anim: 'hit', tick: 1, keep: 1, dx: (Math.floor(g / 50) & 1) ? 1 : -1 }; return null; };
    c.stop(FALL - 1, 140);   // the beat of the whale's shape at the top of the screen before the drop
    c.fx.push({ type: 's5splash', g0: LAND, x: FX0 - 50, y: GY, n: 10, seed: 3, life: 600, sheet: 26, sw: 20 }); c.fx.push({ type: 's5splash', g0: LAND, x: FX0 + 40, y: GY, n: 10, seed: 4, life: 600, sheet: 26, sw: 20 });
    c.fx.push({ type: 'crack', g0: LAND, x: FX0, n: 8, r: 54, seed: 6, life: 900 });
    c.shakes.push({ g: LAND, amp: 8, dur: 360, dir: 'xy' });
    if (!full) kill(T, LAND, { dmg: 2600, death: 'shatter', stop: 190, shake: 4, size: 4, num: [0, -40], star: 0 });
    else {
      hit(T, LAND, { dmg: 1200, size: 3, kb: 0, stop: 190, shake: 4, star: 0, sparks: 8, num: [0, -40] });
      Z.carry(f, [{ g0: LAND, g1: SPOUT, fn: function () { return { x: f.x, y: GY + 60 }; } }, { g0: SPOUT, g1: BAT, fn: function (u) { return { x: FX0 + 12, y: lerp(GY - 30, GY - 116, eo(u * 1.6)) + 6 * Math.sin(u * 9), rot: u * 6 }; } }]);
      f.pose = (function (fp) { return function (g) { if (g >= SPOUT && g < BAT) return { anim: 'tumble', tick: Math.floor(g / 50) & 3, keep: 1 }; return fp(g); }; })(f.pose);
      c.fx.push({ type: 'puff', g0: SPOUT - 30, x: FX0 + 18, y: GY - 30, n: 6, r: 10, seed: 9, life: 260, cols: ['#9FE8FF', COL.white] });
      kill(T, BAT, { dmg: 4800, death: 'star', launch: [420, -200, 14], stop: 170, shake: 7, size: 4 }); c.fx.push({ type: 'star', g0: BAT, x: FX0 - 40, y: GY - 60, L: 18, col: COL.white, life: 140 });
      c.fx.push({ type: 'speed', g0: BAT, x0: FX0, x1: W, y0: 10, y1: 70, n: 7, seed: 8, life: 240 });
    }
    Z.back(T, BK, { x: FX0 - 4 }); T.pose(BK + 420, 1e9, function (g) { return B.hop(g, BK + 420, 280, FX0 - 4, HX, 20); });
    var keys = [100, pop, UP + 40, UP + 140, FALL - 0.5, FALL + 40, FALL + 90, LAND + 0.3, LAND + 0.8, LAND + 120, LAND + 300];
    if (full) keys.push(SPOUT + 60, SPOUT + 200, BAT - 60, BAT + 0.5, BAT + 150);
    keys.push(BK + 120, BK + 500, BK + 760);
    return fin(T, BK + 820, keys, full ? BAT - 50 : FALL + 60);
  });

  /* ================================================================ 7. SNAP CLAW (rare): the delayed bang */
  function claw(X, x, y, open) { var w = 34, h = 26; outlined(X, x - 6, y - h / 2, w, h, function (c) { var px0 = 8, py0 = h / 2, ang = lerp(0.05, 1.0, open);
      vol(c, px0, py0, 7, 6, P.shrimp);
      // the hammer (top) lifts open; the fixed jaw (bottom)
      poly(c, [[px0, py0 + 1], [px0 + 22, py0 + 2], [px0 + 24, py0 + 5], [px0 + 4, py0 + 7]], P.shrimp[0]); poly(c, [[px0, py0 + 1], [px0 + 21, py0 + 2], [px0 + 22, py0 + 4], [px0 + 3, py0 + 4]], P.shrimp[1]);
      var ca = Math.cos(-ang), sa = Math.sin(-ang); function r(q) { return [px0 + q[0] * ca - q[1] * sa, py0 + q[0] * sa + q[1] * ca]; }
      poly(c, [[0, 0], [8, -6], [20, -5], [24, -1], [22, 1], [2, 2]].map(r), P.shrimp[0]); poly(c, [[1, -1], [8, -5], [19, -4], [21, -2], [3, 0]].map(r), P.shrimp[1]); var hl = r([10, -4]); c.fillStyle = P.shrimp[2]; c.fillRect(R(hl[0]), R(hl[1]), 4, 1);
      var tip = r([23, 0]); c.fillStyle = '#fff4d8'; c.fillRect(R(tip[0]) - 1, R(tip[1]), 2, 1);
      Z.scarfBand(c, 0, py0 - 5, 3, 10);
    }); }
  K.reg('snap', { name: 'SNAP CLAW', rarity: 'rare', beast: 'snapping shrimp claw (arm only)', foe: 'recruit',
    idea: 'the DELAYED BANG: his fist becomes a huge snapping claw; it cocks, SNAPS shut at thin air and a slow wobbling bubble drifts to the foe (he looks at it); it shrinks to a dot, a beat of silence... BANG',
    ideaFull: 'NEW BEAT: snap, snap, snap: three bubbles hang round him in a triangle; then one last snap of the claw and they burst in a chain (one, two, THREE), juggling him up',
    port: 'easy: claw = 3 frames (open, half, shut) pinned at the hand; bubble = 3 sizes + a collapse dot; the bang = ring + star sprites',
    weak: 'the bubble is 9-14 px: small at phone size until it bangs; the hero is the normal sprite with a claw (least "beast" item)' }, function (full) {
    var T = T0({ name: 'SNAP CLAW', rarity: 'rare', foe: 'recruit', dx: 72, trail: P.shrimp[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6, b0 = body(f, 400);
    var pop = Z.change(T, 0, 200, { r: 26 }), COCK = pop + 40, SNAPS = full ? [pop + 220, pop + 360, pop + 500] : [pop + 220], hand = [HX + 33, GY - 27];
    var LAST = full ? SNAPS[2] + 420 : 0, TRAV = 420;
    var spots = full ? [[b0.x - 18, b0.y - 18], [b0.x + 14, b0.y - 24], [b0.x - 2, b0.y + 10]] : [[b0.x - 2, b0.y - 14]];
    var BANG = full ? [LAST + 70, LAST + 150, LAST + 240] : [SNAPS[0] + TRAV + 120];
    pose(T, pop - 20, 9000, 'palm', 7, HX, function (g) { var rec = SNAPS.concat(full ? [LAST] : []).some(function (s) { return g >= s && g < s + 50; }); return { x: HX - (rec ? 2 : 0) }; });
    function openAt(g) { var o = 0; SNAPS.concat(full ? [LAST] : []).forEach(function (s, i) { var c0 = i === 0 ? COCK : s - 120; if (g >= c0 && g < s) o = eo((g - c0) / (s - c0)); }); return o; }
    function bub(i, g) { var s = SNAPS[i], a = g - s, sp = spots[i]; if (a < 0) return null; var u = clamp(a / TRAV, 0, 1), x = lerp(hand[0] + 22, sp[0], eo(u)), y = lerp(hand[1], sp[1], eo(u)) + 3 * Math.sin(a / 40), r = lerp(4, 7, u) + (Math.floor(a / 60) & 1 ? 1 : 0), col = BANG[i] - (full ? 60 : 60);
      if (g >= col) { var q = clamp((g - col) / 60, 0, 1); r = lerp(r, 1, eo(q)); } if (g >= BANG[i]) return null; return { x: x, y: y, r: r }; }
    c.paint = function (X, g, t, layer) { if (layer !== 'front' || g < pop || g >= BANG[BANG.length - 1] + 350) return;
      var hx = hand[0] - (SNAPS.some(function (s) { return g >= s && g < s + 50; }) ? 2 : 0); claw(X, hx, hand[1], openAt(g));
      for (var i = 0; i < SNAPS.length; i++) { var b = bub(i, g); if (!b) continue; X.fillStyle = OUT; disc(X, b.x, b.y, b.r + 1, 1); X.fillStyle = '#2A6FB0'; disc(X, b.x, b.y, b.r, 1); X.fillStyle = '#9FE8FF'; disc(X, b.x - 0.5, b.y - 0.5, Math.max(0, b.r - 1), 1); X.fillStyle = '#C8F4FF'; disc(X, b.x, b.y, Math.max(0, b.r - 2.5), 1); X.fillStyle = COL.white; X.fillRect(R(b.x - b.r * 0.5), R(b.y - b.r * 0.5), 2, 1); }
      if (openAt(g) > 0.8 && (Math.floor(g / 50) & 1)) { X.fillStyle = COL.white; X.fillRect(R(hx + 18), R(hand[1] - 16), 1, 5); X.fillRect(R(hx + 16), R(hand[1] - 14), 5, 1); } };
    SNAPS.concat(full ? [LAST] : []).forEach(function (s, i) { c.fx.push({ type: 'star', g0: s, x: hand[0] + 22, y: hand[1], L: 9, col: COL.white, life: 80 }); c.fx.push({ type: 'ring', g0: s, x: hand[0] + 22, y: hand[1], r0: 2, r1: 12, th: 1, col: '#9FE8FF', life: 140 }); c.stop(s, 45); c.shakes.push({ g: s, amp: 1, dur: 70, dir: 'x' }); });
    f.pose = function (g) { if (g >= SNAPS[0] + 100 && g < BANG[0]) return { anim: 'idle', tick: Math.floor(g / 160) % 8, keep: 1, dx: Math.floor(g / 200) & 1 ? -1 : 0 }; return null; };
    BANG.forEach(function (bg, i) { var sp = spots[i], last = i === BANG.length - 1; c.fx.push({ type: 'ring', g0: bg, x: sp[0], y: sp[1], r0: 3, r1: last ? 40 : 24, th: 3, col: COL.white, col2: '#9FE8FF', life: 280 }); c.fx.push({ type: 'parts', g0: bg, x: sp[0], y: sp[1], n: 12, seed: 5 + i, spd: [100, 260], ang: [-3.1, 3.1], grav: 200, life: 300, cols: ['#9FE8FF', COL.white, '#2FA4C8'], size: 1 });
      c.stop(bg - 1, 60);   // silence: the dot hangs
      if (last) kill(T, bg, { dmg: full ? 980 : 460, death: full ? 'shatter' : 'star', launch: [260, -380, 10], stop: 140, shake: 6, star: 16, sparkCols: [COL.white, '#9FE8FF'] }); else hit(T, bg, { kb: 3, stop: 70, shake: 3, star: 12 }); });
    if (full) Z.carry(f, [{ g0: BANG[0], g1: BANG[2], fn: function (u) { return { x: f.x + 4 * u, y: GY - 22 * Math.sin(Math.PI * Math.min(1, u * 1.2)) - 14 * u }; } }]);
    var END = BANG[BANG.length - 1]; Z.back(T, END + 260);
    var keys = [100, pop, COCK + 100, SNAPS[0] - 10, SNAPS[0] + 0.5, SNAPS[0] + 150, SNAPS[0] + 300];
    if (full) keys.push(SNAPS[1] + 0.5, SNAPS[2] + 0.5, LAST - 30, LAST + 0.5, BANG[0] + 0.5, BANG[1] + 0.5, BANG[2] + 0.5, BANG[2] + 160); else keys.push(BANG[0] - 40, BANG[0] - 0.5, BANG[0] + 0.5, BANG[0] + 160);
    keys.push(END + 360, END + 600);
    return fin(T, END + 720, keys, full ? LAST - 30 : SNAPS[0] + 250);
  });

  /* ================================================================ 8. PUFFER BOUNCE (common): inflate, then a pinball */
  function puffer(X, x, y, r, spikes, face) { var S = R(r + 9); outlined(X, x - S, y - S, 2 * S, 2 * S, function (c) { var cx = S, cy = S, i;
      if (spikes) { for (i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2, L = r + 3 + (i & 1) * 2 * spikes; c.fillStyle = P.puff[0]; poly(c, [[cx + Math.cos(a - 0.12) * (r - 1), cy + Math.sin(a - 0.12) * (r - 1)], [cx + Math.cos(a) * L, cy + Math.sin(a) * L], [cx + Math.cos(a + 0.12) * (r - 1), cy + Math.sin(a + 0.12) * (r - 1)]], P.puff[0]); } }
      vol(c, cx, cy, r, r * 0.94, P.puff); ell(c, cx + 1, cy + r * 0.45, r * 0.7, r * 0.38, P.belly[1]);
      c.fillStyle = P.puff[0]; for (i = 0; i < 5; i++) c.fillRect(R(cx - r * 0.5 + i * r * 0.25), R(cy - r * 0.2 + (i & 1) * 2), 1, 1);
      var ex = cx + r * 0.25, ey = cy - r * 0.25, es = r > 14 ? 2 : 1; if (face === 'dizzy') { c.fillStyle = OUT; c.fillRect(R(ex), R(ey), 3 * es, 1); c.fillRect(R(ex + 1), R(ey - 1), es, 3); } else Z.eye(c, ex, ey, es);
      c.fillStyle = OUT; c.fillRect(R(cx + r * 0.62), R(cy + r * 0.1), R(Math.max(2, r * 0.25)), 1);
      Z.crest(c, cx - 1, cy - r * 0.9, Math.max(1.2, r * 0.12), -Math.PI / 2 - 0.15, 3);
      Z.scarfBand(c, cx - r * 0.75, cy + r * 0.05, 3, R(r * 0.8));
      poly(c, [[cx - r + 1, cy - 2], [cx - r - 5, cy - 6], [cx - r - 5, cy + 4]], P.puff[0]);
    }); }
  K.reg('puffer', { name: 'PUFFER BOUNCE', rarity: 'common', beast: 'puffer ball (full change)', foe: 'urchin',
    idea: 'INFLATE then PINBALL: he turns into a little puffer, gulps three times (each gulp a size up, the spikes pop out on the third), springs off the deck and ricochets: foe, deck, foe',
    ideaFull: 'NEW BEAT: on the last bounce he lets ALL the air out: the ball zips round the screen like a loose balloon, shrinking, bonking the foe twice by accident, and lands on the deck dizzy',
    port: 'easy: puffer = 4 sizes (pre-drawn), spikes on/off frames, dizzy face; the zip = the same sprites on a scripted path + puff sprites',
    weak: 'COMMON on purpose: lane only, nothing in the scene changes; small foe (urchin) so the hits read small' }, function (full) {
    var T = T0({ name: 'PUFFER BOUNCE', rarity: 'common', foe: 'urchin', dx: 30, trail: P.puff[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 170, { r: 22, stop: 40 }), G = [pop + 90, pop + 190, pop + 290], RS = [8, 11, 15, 19], L0 = G[2] + 80;
    Z.hide(T, pop - 20, 9000);
    var H1 = L0 + 180, D1 = H1 + 160, H2 = D1 + 170, ZIP0 = H2 + 20, ZIP1 = ZIP0 + 620, BK = full ? ZIP1 + 120 : H2 + 200;
    var bx = HX + 4, by = GY - RS[0];
    function rAt(g) { var r = RS[0]; G.forEach(function (gg, i) { if (g >= gg) r = RS[i + 1] + (g < gg + 60 ? -2 * Math.sin((g - gg) / 60 * Math.PI) : 0); }); if (full && g >= ZIP0) r = lerp(RS[3], 7, clamp((g - ZIP0) / (ZIP1 - ZIP0), 0, 1)); return r; }
    function pos(g) { var r = rAt(g), b = body(f, Math.min(g, H2));
      if (g < L0) return [bx, GY - r + (G.some(function (gg) { return g >= gg && g < gg + 40; }) ? 2 : 0)];
      if (g < H1) { var p = quad([bx, GY - r], [lerp(bx, b.x, 0.4), GY - 110], [b.x - 2, b.top - r + 6], ei((g - L0) / (H1 - L0))); return p; }
      if (g < D1) { var p2 = quad([b.x - 2, b.top - r + 6], [b.x - 30, GY - 90], [HX + 34, GY - r], ei((g - H1) / (D1 - H1))); return p2; }
      if (g < H2) { var p3 = quad([HX + 34, GY - r], [lerp(HX + 34, b.x, 0.5), GY - 70], [b.x - r, b.y - 4], ei((g - D1) / (H2 - D1))); return p3; }
      if (!full) { var u = clamp((g - H2) / 200, 0, 1); return quad([b.x - r, b.y - 4], [b.x - 40, GY - 60], [HX + 4, GY - r], u); }
      var z = clamp((g - ZIP0) / (ZIP1 - ZIP0), 0, 1), a = z * Math.PI * 5; if (z < 1) return [lerp(b.x - 20, HX + 10, z) + Math.cos(a) * 46 * (1 - z * 0.5), lerp(b.y - 10, GY - r, z * z) + Math.sin(a * 1.3) * 34 * (1 - z)];
      return [HX + 10, GY - r]; }
    c.paint = function (X, g, t, layer) { if (g < pop || g >= BK) return; var p = pos(g), r = rAt(g);
      if (layer === 'back') Z.shadow(X, p[0], R(r * 1.4 * clamp(1 - (GY - r - p[1]) / 120, 0.3, 1)), 1);
      if (layer === 'front') { puffer(X, p[0], p[1], R(r), g >= G[2] && !(full && g >= ZIP0 + 200) ? 1 : 0, full && g >= ZIP1 - 60 ? 'dizzy' : 'eye');
        if (full && g >= ZIP0 && g < ZIP1) { var q = pos(g - 30); X.fillStyle = COL.pale; for (var i = 0; i < 3; i++) { X.fillRect(R(lerp(q[0], p[0], -0.4) + i * 2 - 2), R(lerp(q[1], p[1], -0.4) + (i & 1) * 2), 2, 2); } } } };
    G.forEach(function (gg, i) { c.fx.push({ type: 'ring', g0: gg, x: bx, y: GY - RS[i + 1], r0: RS[i + 1], r1: RS[i + 1] + 6, th: 1, col: COL.pale, life: 120 }); c.stop(gg, 30 + i * 10); });
    c.fx.push({ type: 'dust', g0: L0, x: bx, y: GY, n: 5, dir: 1, seed: 3, life: 260 }); c.fx.push({ type: 'dust', g0: D1, x: HX + 34, y: GY, n: 5, dir: -1, seed: 4, life: 260 });
    hit(T, H1, { kb: 3, stop: 60, shake: 2, star: 9, sparks: 6, num: [-10, -4] });
    if (!full) kill(T, H2, { dmg: 70, death: 'star', launch: [320, -260, 11], stop: 90, shake: 3, num: [4, -6] });
    else {
      hit(T, H2, { kb: 3, stop: 60, shake: 2, star: 9, sparks: 6, num: [6, -2] });
      c.fx.push({ type: 'puff', g0: ZIP0, x: FX0 - 20, y: GY - 40, n: 6, r: 12, seed: 5, life: 400, cols: [COL.pale, COL.smokeL] });
      var b1 = ZIP0 + 180, b2 = ZIP0 + 400; hit(T, b1, { kb: 4, stop: 50, shake: 2, star: 8, num: [-16, 6] });
      kill(T, b2, { dmg: 110, death: 'star', launch: [300, -300, 11], stop: 100, shake: 3, num: [10, -10] });
      c.fx.push({ type: 'dizzy', g0: ZIP1 - 40, x: HX + 10, y: GY - 30, life: 600 });
    }
    Z.back(T, BK, { x: full ? HX + 10 : HX + 4 }); if (full) c.fx.push({ type: 'dizzy', g0: BK + 100, x: HX + 14, y: GY - 62, life: 500 });
    var keys = [100, pop, G[0] + 20, G[1] + 20, G[2] + 30, L0 + 80, H1 + 0.5, D1, H2 + 0.5, H2 + 120];
    if (full) keys.push(ZIP0 + 100, ZIP0 + 180.5, ZIP0 + 300, ZIP0 + 400.5, ZIP1);
    keys.push(BK + 150, BK + 420);
    return fin(T, BK + 520, keys, full ? ZIP0 + 100 : H1 + 0.5);
  });
})();
