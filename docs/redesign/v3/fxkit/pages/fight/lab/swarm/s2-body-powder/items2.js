/* S2 items, part 2: gunpowder. Pistols, a hand cannon, a harpoon gun, bombs. Guns are drawn at the hero's REAL hand (S2.hold reads the pose). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, B = window.BEATS;
  var D = S2.draw, P = S2.POW, DECK = S2.consts.DECK;
  function NW(p) { if (p) p.nw = 1; return p; }
  function shot(ctx, g, x, y, tx, ty, o) { o = o || {}; ctx.fx({ type: 'muzzle', g0: g, x: x, y: y, dir: o.dir || 1, L: o.L || 9, r: o.r || 3, life: 60 }); ctx.fx({ type: 'tracer', g0: g, x0: x + (o.dir || 1) * 3, y0: y, x1: tx, y1: ty, life: o.tl || 90, col: o.col || COL.pale, deep: o.deep || COL.orange });
    ctx.smoke(g + 10, x + (o.dir || 1) * 4, y - 1, { n: o.sn || 5, r: o.sr || 5, life: o.sl || 1100, seed: (g | 0) + 3, drift: 1, rise: 14, swell: 1.6 }); }

  /* ======================================================== 7. QUICKDRAW (common): the shortest skill: one frame from hip to bang */
  S2.item({ id: 'quickdraw', name: 'QUICKDRAW', rarity: 'common', kind: 'flintlock', idea: 'SPEED as the show: a still hand at the hip, then hip-to-bang in ONE frame; the smoke hangs, he twirls the pistol and holsters', full: '+ he tosses the pistol up spinning, draws a second one and fires again while the first is in the air, then catches it', port: 'pistol = 4 images (one per quarter turn); muzzle = 2-frame sheet; smoke = 1 puff sheet; tracer = a 2-frame stretched line image' }, function (full) {
    var ctx = S2.clip('quickdraw', 'QUICKDRAW', 'common'), c = ctx.c, f = ctx.f, DRAW = 200, BANG = DRAW + 17;
    ctx.seg(0, 90, function (g) { return NW(E.idle(g)); });
    ctx.seg(90, DRAW, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX - 1, outline: g > DRAW - 60 && (Math.floor(g / 30) & 1) ? COL.pale : null }); });
    ctx.fx({ type: 'glint', g0: DRAW - 70, x: HX - 4, y: GY - 22, s: 5, life: 80, col: COL.pale });
    var aim = function (g) { return NW({ anim: 'palm', tick: 4, x: HX + (g < BANG + 30 ? -2 : 0), sx: g >= BANG && g < BANG + 30 ? 0.94 : 1 }); };
    var HAND = { x: 0, y: 0 };
    var hidePistol = 0, twirlA = BANG + 170, twirlB = twirlA + 300;
    if (!full) {
      ctx.seg(DRAW, twirlA, aim);
      S2.hold(ctx, DRAW, twirlA, 'pistol', { kick: function (g) { return g >= BANG && g < BANG + 50 ? 1 : 0; } });
      ctx.c.hit(f, BANG, { dmg: 48, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 70, shake: 2, star: 9, sparks: 6, white: 33, col: COL.pale, kill: 1, launch: [340, -300, 10], death: 'star', sy: -14 }); B.deathFx(c, f, BANG, 'star');
      ctx.seg(twirlA, twirlB, function (g) { return NW({ anim: 'cast', tick: 3, x: HX }); });
      ctx.draw(twirlA, twirlB - twirlA, function (X, a, u, g) { var h = S2.handAt(ctx, g), q = Math.floor(a / 50) & 3, x = h.x + 2, y = h.y - 2; if (q === 0) D.pistol(X, x, y, 1); else if (q === 2) D.pistol(X, x, y, -1); else { S2.rect(X, x - 2, y - 7, 4, 12, COL.ink); S2.rect(X, x - 1, y - 6, 2, 9, P.iron); S2.rect(X, x - 1, q === 1 ? y + 2 : y - 6, 2, 3, COL.wood); } });
      ctx.seg(twirlB, twirlB + 300, function (g) { return NW({ anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }); });
      ctx.key(60, 150, DRAW - 10, DRAW + 2, BANG, BANG + 0.5, BANG + 60, BANG + 160, twirlA + 60, twirlA + 120, twirlB + 50); ctx.best = BANG + 40;
      // run shot() after poses exist (it reads the muzzle from the hand)
      var h0 = null; ctx.c.__post = function () { h0 = S2.handAt(ctx, BANG); shot(ctx, BANG, h0.x + 11, h0.y - 3, f.x - 6, GY - 40); };
      var cc = ctx.finish(twirlB + 300); cc.__post(); return cc;
    }
    // FULL: toss pistol 1 up, draw pistol 2, fire, catch
    var TOSS = BANG + 120, BANG2 = TOSS + 130, CATCH = TOSS + 420, END = CATCH + 360;
    ctx.seg(DRAW, TOSS, aim); S2.hold(ctx, DRAW, TOSS, 'pistol', { kick: function (g) { return g >= BANG && g < BANG + 50 ? 1 : 0; } });
    c.hit(f, BANG, { dmg: 0, kb: 6, stop: 60, shake: 2, star: 8, sparks: 5, white: 33, col: COL.pale });
    ctx.foePose(function (g) { return g > BANG + 40 && g < BANG2 ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    ctx.seg(TOSS, TOSS + 70, function (g) { return NW({ anim: 'cast', tick: 2, x: HX }); });
    ctx.seg(TOSS + 70, BANG2 + 120, function (g) { return NW({ anim: 'palm', tick: 4, x: HX + (g >= BANG2 && g < BANG2 + 40 ? -2 : 0) }); });
    S2.hold(ctx, TOSS + 70, CATCH, 'pistol', { gold: 1, kick: function (g) { return g >= BANG2 && g < BANG2 + 50 ? 1 : 0; } });
    ctx.seg(BANG2 + 120, CATCH + 60, function (g) { return NW({ anim: 'cast', tick: 3, x: HX }); });
    ctx.seg(CATCH + 60, END, function (g) { return NW({ anim: 'victory', tick: Math.min(5, Math.floor((g - CATCH - 60) / 60)), x: HX }); });
    var cc = ctx.finish(END);
    var hA = S2.handAt(ctx, BANG), hB = S2.handAt(ctx, BANG2);
    shot(ctx, BANG, hA.x + 11, hA.y - 3, f.x - 6, GY - 40); shot(ctx, BANG2, hB.x + 11, hB.y - 3, f.x - 2, GY - 34, { L: 12, r: 4, col: COL.gold });
    ctx.draw(TOSS, CATCH - TOSS, function (X, a, u) { var q = a / (CATCH - TOSS), x = lerp(hA.x + 2, HX + 4, q), y = hA.y - 2 - Math.sin(Math.PI * q) * 52, k = Math.floor(a / 45) & 3; if (k === 0) D.pistol(X, x, y, 1); else if (k === 2) D.pistol(X, x, y, -1); else { S2.rect(X, x - 2, y - 7, 4, 12, COL.ink); S2.rect(X, x - 1, y - 6, 2, 9, P.iron); S2.rect(X, x - 1, k === 1 ? y + 2 : y - 6, 2, 3, COL.wood); } if (a > CATCH - TOSS - 40) { X.fillStyle = COL.pale; X.fillRect(R(x) - 3, R(y), 7, 1); } });
    ctx.fx({ type: 'glint', g0: CATCH - 10, x: HX + 4, y: GY - 40, s: 7, life: 160, col: COL.gold });
    c.hit(f, BANG2, { dmg: 128, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 110, shake: 4, star: 14, sparks: 10, white: 33, col: COL.gold, kill: 1, launch: [400, -380, 12], death: 'star' }); B.deathFx(c, f, BANG2, 'star');
    cc.keys = [150, DRAW + 2, BANG, BANG + 0.5, TOSS + 40, TOSS + 100, BANG2, BANG2 + 0.5, BANG2 + 120, CATCH - 60, CATCH, CATCH + 200]; cc.best = BANG2 + 60;
    return cc;
  });

  /* ======================================================== 8. DEADEYE (epic): the wait IS the payoff (slow motion, a reticle that ticks shut) */
  S2.item({ id: 'deadeye', name: 'DEADEYE', rarity: 'epic', kind: 'aimed single shot', idea: 'the WAIT is the show: time slows, the deck dims, a reticle closes on him in three ticks and locks red; ONE shot, one inverted frame, a red crit', full: '+ a trick shot: he turns and fires at the lantern behind him; the ball rings off the brass, off the yard, and drops on the foe from above', port: 'reticle = 4 bracket images moved in 3 steps (perfect for UI); slow motion = game clock rate; invert frame = 1 pre-made silhouette frame' }, function (full) {
    var ctx = S2.clip('deadeye', 'DEADEYE', 'epic', { lanternLit: true }), c = ctx.c, f = ctx.f, AIM = 120, SL = 160, LOCK = SL + 300, BANG = LOCK + 50, hd = { x: f.x - 6, y: GY - 48 };
    ctx.seg(0, AIM, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX - 2 }); });
    ctx.seg(AIM, BANG + 220, function (g) { return NW({ anim: 'palm', tick: 4, x: HX - 4 + (g >= BANG && g < BANG + 40 ? -2 : 0), outline: g > SL && g < BANG ? COL.red : null }); });
    S2.hold(ctx, AIM, BANG + 220, 'pistol', { gold: 1, kick: function (g) { return g >= BANG && g < BANG + 60 ? 1 : 0; } });
    c.slow(SL, BANG - SL, 0.34);
    c.dim = function (g) { return g > SL && g < BANG ? 0.55 * Math.min(1, (g - SL) / 60) : 0; };
    ctx.fx({ type: 'reticle', g0: SL, x: hd.x, y: hd.y, r0: 24, r1: 5, steps: 3, lock: LOCK - SL, life: BANG - SL + 10 });
    ctx.draw(SL, BANG - SL, function (X, a) { var hh = S2.handAt(ctx, SL + a); X.fillStyle = COL.red; for (var x = hh.x + 12; x < hd.x - 6; x += 4) X.fillRect(R(x), R(lerp(hh.y - 3, hd.y, (x - hh.x) / (hd.x - hh.x))), 2, 1); });   // a dotted aim line
    var cc;
    if (!full) {
      c.hit(f, BANG, { dmg: 999, size: 3, ncol: COL.pale, nshade: COL.gold, kb: 0, stop: 150, shake: 6, star: 16, sparks: 14, white: 33, col: COL.pale, kill: 1, launch: [160, -420, 14], death: 'star', plate: 'burst', sy: -18 }); B.deathFx(c, f, BANG, 'star');
      c.flashes.push({ g0: BANG, dur: 34, kind: 'neg', ink: COL.pale, col: COL.blk });
      ctx.seg(BANG + 220, BANG + 700, function (g) { return NW(g < BANG + 420 ? { anim: 'cast', tick: 5, x: HX - 4 } : E.idle(g)); });
      cc = ctx.finish(BANG + 700); var h = S2.handAt(ctx, BANG); shot(ctx, BANG, h.x + 11, h.y - 3, hd.x, hd.y, { L: 14, r: 4, tl: 120 });
      cc.keys = [60, AIM + 20, SL + 20, SL + 110, SL + 210, LOCK + 10, BANG, BANG + 0.5, BANG + 0.9, BANG + 120, BANG + 300, BANG + 600]; cc.best = LOCK + 20; return cc;
    }
    // FULL: the first shot is a crit that staggers; then the trick shot off the lantern and the yard
    c.hit(f, BANG, { dmg: 0, kb: 8, stop: 120, shake: 5, star: 14, sparks: 10, white: 33, col: COL.pale });
    c.flashes.push({ g0: BANG, dur: 34, kind: 'neg', ink: COL.pale, col: COL.blk });
    ctx.foePose(function (g) { return g > BANG + 30 && g < 2000 ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    var TURN = BANG + 260, B2 = TURN + 160, R1 = B2 + 60, R2 = R1 + 70, DROP = R2 + 90;
    ctx.seg(BANG + 220, TURN, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX - 4 }); });
    ctx.seg(TURN, B2 + 300, function (g) { return NW({ anim: 'palm', tick: 4, x: HX - 6, flip: true, y: GY }); });
    S2.hold(ctx, TURN, B2 + 300, 'pistol', { gold: 1, kick: function (g) { return g >= B2 && g < B2 + 60 ? 1 : 0; } });
    ctx.lantern = function (g) { var v = Math.sin(g / 600) * 0.08; if (g > R1) v += Math.sin((g - R1) / 70) * Math.exp(-(g - R1) / 700) * 0.9; return v; };
    var LP = { x: 52, y: 40 }, YP = { x: 6, y: 18 };
    ctx.seg(B2 + 300, DROP + 600, function (g) { return NW(g < DROP + 160 ? { anim: 'palm', tick: 6, x: HX - 6, flip: true } : { anim: 'victory', tick: Math.min(5, Math.floor((g - DROP - 160) / 60)), x: HX - 4 }); });
    cc = ctx.finish(DROP + 600);
    var hA = S2.handAt(ctx, BANG), hB = S2.handAt(ctx, B2);
    shot(ctx, BANG, hA.x + 11, hA.y - 3, hd.x, hd.y, { L: 14, r: 4, tl: 120 });
    shot(ctx, B2, hB.x - 11, hB.y - 3, LP.x, LP.y, { dir: -1, L: 12, r: 4, col: COL.gold });
    ctx.fx({ type: 'tracer', g0: R1, x0: LP.x, y0: LP.y, x1: YP.x + 60, y1: YP.y, life: 90, col: COL.gold, deep: COL.orange });
    ctx.fx({ type: 'tracer', g0: R2, x0: YP.x + 60, y0: YP.y, x1: hd.x, y1: hd.y - 6, life: 120, col: COL.gold, deep: COL.orange });
    [[R1, LP.x, LP.y], [R2, YP.x + 60, YP.y]].forEach(function (r) { ctx.fx({ type: 'star', g0: r[0], x: r[1], y: r[2], L: 8, col: COL.gold, life: 110 }); ctx.fx({ type: 'parts', g0: r[0], x: r[1], y: r[2], n: 8, seed: r[0] | 0, spd: [60, 140], ang: [-3, 0.2], grav: 400, life: 300, cols: [COL.gold, COL.pale], size: 1 }); ctx.fx({ type: 'ring', g0: r[0], x: r[1], y: r[2], r0: 2, r1: 14, th: 1, col: COL.pale, life: 160 }); });
    c.slow(R1 - 10, 160, 0.5);
    c.hit(f, DROP, { dmg: 1998, size: 3, ncol: COL.pale, nshade: COL.gold, kb: 0, stop: 170, shake: 7, star: 18, sparks: 16, white: 33, col: COL.gold, kill: 1, launch: [200, -300, 14], death: 'shatter', plate: 'burst', sy: -22 }); f.death.hold = 170; B.deathFx(c, f, DROP, 'shatter');
    c.flashes.push({ g0: DROP, dur: 50, kind: 'invert' });
    cc.keys = [SL + 110, LOCK + 10, BANG, BANG + 0.5, TURN + 60, B2, B2 + 0.5, R1 + 20, R2 + 30, DROP, DROP + 0.5, DROP + 0.9, DROP + 200, DROP + 500]; cc.best = R2 + 50;
    return cc;
  });

  /* ======================================================== 9. SMOKE FAN (rare): hide and reveal */
  S2.item({ id: 'smokefan', name: 'SMOKE FAN', rarity: 'rare', kind: 'six-shot volley', idea: 'HIDE AND REVEAL: six fanned shots build a wall of smoke that swallows the foe; the last flash lights the cloud from inside; the smoke parts on him falling', full: '+ before it parts he dashes INTO the smoke; a hero-shaped hole punches through it and the pistol-whip sends the foe out the far side', port: 'smoke = 10 puff images that grow and fade (no blur); the lit-cloud frame = a pre-made orange copy of the puff swapped for 2 frames' }, function (full) {
    var ctx = S2.clip('smokefan', 'SMOKE FAN', 'rare'), c = ctx.c, f = ctx.f, T0 = 160, GAP = 66, N = 6, ts = [], i, LAST, PART;
    for (i = 0; i < N; i++) ts.push(T0 + i * GAP); LAST = ts[N - 1]; PART = LAST + 330;
    ctx.seg(0, T0, function (g) { return NW({ anim: g < 80 ? 'crouch' : 'palm', tick: g < 80 ? 0 : 4, x: HX - 2 }); });
    ctx.seg(T0, PART + (full ? 0 : 300), function (g) { var k = 0; for (var j = 0; j < N; j++) if (g >= ts[j]) k = j; var fan = g - ts[k] < 30; return NW({ anim: 'palm', tick: fan ? 3 : 4, x: HX - 2 - (g >= ts[k] && g - ts[k] < 25 ? 2 : 0) }); });
    S2.hold(ctx, 80, PART + (full ? 0 : 300), 'pistol', { kick: function (g) { for (var j = 0; j < N; j++) if (g >= ts[j] && g < ts[j] + 40) return 1; return 0; } });
    // the cloud: discs at fixed seats between him and the foe, each grows from its shot; they part from the middle at PART
    var rr = rng(9), seats = []; for (i = 0; i < 22; i++) seats.push({ x: lerp(118, 156, rr()), y: GY - 8 - rr() * 50, r: 6 + rr() * 6, k: Math.floor(rr() * N), c: i % 3 });
    var lit = function (g) { return g >= LAST && g < LAST + 70; };
    var partAt = full ? PART + 120 : PART;
    ctx.draw(ts[0], (partAt - ts[0]) + 700, function (X, a, u, g) { seats.forEach(function (s) { var born = ts[s.k] + 10; if (g < born) return; var gr = eo(Math.min(1, (g - born) / 160)), r = s.r * gr, x = s.x + Math.sin(g / 300 + s.y) * 1.5, y = s.y - (g - born) * 0.006, lv = 1;
        if (g > partAt) { var q = (g - partAt) / 600; y += (s.y < GY - 34 ? -1 : 1) * 40 * eo(q); x += (s.x - 137) * 0.6 * eo(q); lv = q < 0.4 ? 1 : q < 0.7 ? 0.5 : q < 1 ? 0.25 : 0; }
        if (full && g > PART - 40 && g < partAt + 200 && Math.abs(y - (GY - 30)) < 18 && x < 150) { if (Math.abs(x - lerp(110, 160, clamp((g - PART + 40) / 120, 0, 1))) < 10) return; }
        if (lv <= 0) return; X.fillStyle = lit(g) ? (s.c ? COL.orange : COL.gold) : [P.smoke, P.smokeL, P.smokeP][s.c]; disc(X, x, y, r, lv); }); });
    ts.forEach(function (tt, k) { c.hit(f, tt + 20, { dmg: 0, kb: 2, stop: k === N - 1 ? 60 : 0, shake: 1, star: 0, sparks: 2, white: 0, col: COL.pale }); });
    ctx.foePose(function (g) { return g > ts[0] && g < partAt + 40 ? { anim: 'hit', tick: (Math.floor(g / 66) & 1) + 1, keep: 1 } : null; });
    var cc;
    if (!full) {
      c.hit(f, PART, { dmg: 6 * 38, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 90, shake: 3, star: 10, sparks: 6, white: 0, col: COL.pale, kill: 1, launch: [180, -380, 10], death: 'star' }); B.deathFx(c, f, PART, 'star');
      ctx.seg(PART + 300, PART + 760, function (g) { return NW(g < PART + 380 ? { anim: 'cast', tick: 5, x: HX - 2 } : E.idle(g)); });
      cc = ctx.finish(PART + 760);
    } else {
      var IN = PART - 40, HIT = PART + 70;
      ctx.seg(PART, IN + 200, function (g) { var q = clamp((g - PART) / 70, 0, 1); return NW({ anim: g < HIT ? 'dash' : 'flurry_b', tick: g < HIT ? 0 : 1, x: lerp(HX - 2, f.x - 20, eo(q)), sx: g < HIT ? 1.3 : 1, sy: g < HIT ? 0.88 : 1, smear: g < HIT ? 1 : 0, smearCol: COL.pale }); });
      S2.hold(ctx, PART, IN + 200, 'pistol', {});
      ctx.fx({ type: 'arc', g0: HIT - 20, x: f.x - 12, y: GY - 24, r: 20, a0: -2.4, a1: 0.7, th: 6, life: 130, col: COL.gold, edge: COL.pale, deep: COL.orange });
      c.hit(f, HIT, { dmg: 6 * 38 + 170, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 130, shake: 6, star: 16, sparks: 12, white: 33, col: COL.gold, kill: 1, launch: [560, -240, 12], death: 'star' }); B.deathFx(c, f, HIT, 'star');
      ctx.seg(IN + 200, IN + 760, function (g) { return NW(g < IN + 400 ? { anim: 'flurry_b', tick: 2, x: f.x - 20 } : B.hop(g, IN + 400, 220, f.x - 20, HX, 10)); });
      S2.hold(ctx, IN + 200, IN + 400, 'pistol', {});
      cc = ctx.finish(IN + 760);
    }
    ts.forEach(function (tt, k) { var h = S2.handAt(ctx, tt), ty = GY - 20 - ((k * 13) % 30); ctx.fx({ type: 'muzzle', g0: tt, x: h.x + 11, y: h.y - 3, dir: 1, L: k === N - 1 ? 12 : 8, r: k === N - 1 ? 4 : 3, life: 60 }); ctx.fx({ type: 'tracer', g0: tt, x0: h.x + 14, y0: h.y - 3, x1: f.x - 6, y1: ty, life: 50 }); });
    cc.keys = full ? [80, ts[0], ts[2], ts[4], LAST, LAST + 20, PART - 20, PART + 40, PART + 70, PART + 70.5, PART + 250, PART + 500] : [80, ts[0], ts[1], ts[3], ts[5], LAST + 20, LAST + 150, PART, PART + 0.5, PART + 200, PART + 400, PART + 700];
    cc.best = LAST + 20; return cc;
  });

  /* ======================================================== 10. RECOIL ROCKET (epic): recoil is movement */
  S2.item({ id: 'recoil', name: 'RECOIL ROCKET', rarity: 'epic', kind: 'hand cannon', idea: 'RECOIL AS MOVEMENT: a long fizzing fuse at the touch-hole, BOOM, the ball takes the foe AND the kick throws the hero back across the deck, heels digging two grooves', full: '+ he turns the cannon backwards and fires again: the recoil rockets him feet-first through the foe on a trail of fire', port: 'hand cannon = 1 image + a 2-frame recoil offset; grooves = 2 line images that grow; fire trail = 3-frame sheet' }, function (full) {
    var ctx = S2.clip('recoil', 'RECOIL ROCKET', 'epic'), c = ctx.c, f = ctx.f, LIFT = 140, BOOM = 460, HIT = BOOM + 60, SKID = 320, X1 = 50;
    ctx.seg(0, LIFT, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX - 2 }); });
    ctx.seg(LIFT, BOOM, function (g) { var a = g - LIFT; return NW({ anim: 'palm', tick: 3, x: HX - 4 + (a > 150 ? (Math.floor(g / 33) & 1) : 0), sx: 1 + 0.06 * (a / (BOOM - LIFT)), sy: 1 - 0.06 * (a / (BOOM - LIFT)) }); });
    ctx.seg(BOOM, BOOM + SKID, function (g) { var q = (g - BOOM) / SKID; return NW({ anim: q < 0.25 ? 'hurt_air' : 'crouch', tick: q < 0.25 ? 0 : 3, x: lerp(HX - 4, X1, eo(q)), y: q < 0.25 ? GY - 6 * Math.sin(Math.PI * q * 4) : GY }); });
    S2.hold(ctx, LIFT, BOOM + SKID, 'cannon', { kick: function (g) { return g >= BOOM && g < BOOM + 80 ? 4 : 0; }, L: 22 });
    // fuse sizzle at the touch hole
    ctx.draw(LIFT + 40, BOOM - LIFT - 40, function (X, a, u, g) { var h = S2.handAt(ctx, g), rd = rng(Math.floor(g / 33)); for (var i = 0; i < 4; i++) { X.fillStyle = i & 1 ? COL.gold : COL.pale; X.fillRect(R(h.x - 2 + (rd() - 0.5) * 6), R(h.y - 5 - rd() * 6), 1, 1); } X.fillStyle = COL.orange; X.fillRect(R(h.x - 3), R(h.y - 5), 2, 2); });
    ctx.fx({ type: 'gather', g0: LIFT + 60, x: HX + 24, y: GY - 30, r: 30, n: 20, seed: 5, life: BOOM - LIFT - 60, cols: [COL.pale, COL.gold, COL.orange] });
    ctx.fx({ type: 'dust', g0: BOOM, x: HX, y: GY, n: 8, dir: -1, seed: 7, life: 400 });
    ctx.draw(BOOM + 60, 900, function (X, a) { var len = Math.min(1, a / (SKID - 60)) * (HX - 4 - X1); X.fillStyle = '#2A180C'; X.fillRect(R(HX - 6 - len), GY + 1, R(len), 1); X.fillRect(R(HX - 2 - len), GY + 3, R(len), 1); X.fillStyle = COL.woodL; X.fillRect(R(HX - 6 - len), GY, R(len), 1); }, 1);
    c.dim = function (g) { return g > LIFT + 120 && g < BOOM ? 0.3 : 0; };
    var cc, kill = !full;
    c.hit(f, HIT, kill ? { dmg: 520, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 160, shake: 8, star: 20, sparks: 16, col: COL.pale, kill: 1, launch: [620, -260, 12], death: 'star', numDelay: 0 } : { dmg: 0, kb: 0, stop: 160, shake: 8, star: 20, sparks: 16, col: COL.pale });
    if (kill) B.deathFx(c, f, HIT, 'star');
    B.boom(c, HIT, f.x - 4, GY - 26, { cols: [COL.orange, COL.gold], r: 44, n: 14 });
    if (!full) { ctx.seg(BOOM + SKID, BOOM + SKID + 600, function (g) { return NW(g < BOOM + SKID + 150 ? { anim: 'crouch', tick: 3, x: X1 } : B.hop(g, BOOM + SKID + 150, 260, X1, HX, 12)); }); S2.hold(ctx, BOOM + SKID, BOOM + SKID + 150, 'cannon', { L: 22 }); cc = ctx.finish(BOOM + SKID + 600); }
    else {
      // the foe is thrown back dazed; the hero turns the cannon backwards; second boom; he rockets through
      ctx.path(HIT, 3000, function (g) { var q = clamp((g - HIT) / 260, 0, 1); return { x: lerp(f.x, 206, eo(q)), y: GY - Math.sin(Math.PI * q) * 18, rot: 0 }; });
      ctx.foePose(function (g) { return g > HIT && g < HIT + 260 ? { anim: 'hurt_air', tick: 0, keep: 1 } : g >= HIT + 260 ? { anim: 'hit', tick: 2, keep: 1 } : null; });
      ctx.fx({ type: 'dizzy', g0: HIT + 300, x: 200, y: GY - 62, life: 700 });
      var TURN = BOOM + SKID + 60, B2 = TURN + 240, FLY = 230, CT = B2 + FLY;
      ctx.seg(BOOM + SKID, B2, function (g) { var a = g - BOOM - SKID; return NW({ anim: 'palm', tick: 3, x: X1 + 6, flip: a > 60, outline: a > 120 && (Math.floor(g / 40) & 1) ? COL.gold : null }); });
      S2.hold(ctx, BOOM + SKID, B2 + 30, 'cannon', { L: 22 });
      ctx.seg(B2, CT + 60, function (g) { var q = clamp((g - B2) / FLY, 0, 1); return NW({ anim: 'dash', tick: 0, x: lerp(X1 + 6, 200, ei(q)), y: GY - 14 - Math.sin(Math.PI * q) * 6, sx: 1.3, sy: 0.88, smear: 1, smearCol: COL.fire }); });
      ctx.draw(B2, FLY + 60, function (X, a, u, g) { var q = clamp(a / FLY, 0, 1), x = lerp(X1 + 6, 200, ei(q)), y = GY - 14 - Math.sin(Math.PI * q) * 6; S2.leg(X, x + 6, y - 14, -0.05, 18, 1); D.handCannon(X, x - 22, y - 20, -1, 0, 22); var rd = rng(Math.floor(g / 33)); for (var i = 0; i < 10; i++) { X.fillStyle = [COL.pale, COL.gold, COL.orange, COL.red][i & 3]; var tx = x - 34 - i * 5 - rd() * 4; X.fillRect(R(tx), R(y - 21 + (rd() - 0.5) * (2 + i)), 4 - (i >> 2), 2); } });
      ctx.fx({ type: 'muzzle', g0: B2, x: X1 - 16, y: GY - 34, dir: -1, L: 18, r: 6, life: 90 }); ctx.smoke(B2 + 10, X1 - 18, GY - 34, { n: 10, r: 12, life: 1000, seed: 33, drift: -2 });
      ctx.fx({ type: 'speed', g0: B2, x0: 30, x1: W, y0: GY - 50, y1: GY - 6, n: 12, seed: 8, life: FLY + 100, col: COL.gold });
      c.hit(f, CT, { dmg: 1280, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 170, shake: 9, star: 22, sparks: 20, col: COL.gold, kill: 1, launch: [520, -520, 14], death: 'shatter' }); f.death.hold = 170; B.deathFx(c, f, CT, 'shatter', { pow: 1.4 });
      c.flashes.push({ g0: CT, dur: 50, kind: 'invert' });
      ctx.seg(CT + 60, CT + 700, function (g) { return NW(g < CT + 200 ? { anim: 'crouch', tick: 3, x: 214 - Math.min(10, (g - CT) * 0.06) } : B.hop(g, CT + 200, 300, 204, HX, 18)); });
      cc = ctx.finish(CT + 700);
    }
    var h = S2.handAt(ctx, BOOM - 1), mz = { x: h.x + 22, y: h.y + 1 };
    ctx.fx({ type: 'muzzle', g0: BOOM, x: mz.x, y: mz.y, dir: 1, L: 18, r: 6, life: 90 });
    ctx.fx({ type: 'ball', g0: BOOM, x0: mz.x + 2, y0: mz.y, x1: f.x - 8, y1: GY - 28, dur: HIT - BOOM, life: HIT - BOOM, cols: [P.ironD, P.iron, P.ironL, COL.pale], r: 4 });
    ctx.smoke(BOOM + 10, mz.x + 6, mz.y, { n: 12, r: 12, life: 1200, seed: 17, drift: 1 });
    c.shakes.push({ g: BOOM, amp: 5, dur: 200, dir: 'xy' }); c.stop(BOOM, 60);
    cc.keys = full ? [LIFT + 40, LIFT + 200, BOOM - 20, BOOM, HIT, HIT + 0.5, BOOM + SKID - 40, BOOM + SKID + 180, B2, B2 + 120, B2 + 200, B2 + 230, B2 + 230.5, B2 + 600] : [LIFT + 40, LIFT + 200, BOOM - 20, BOOM, BOOM + 0.5, HIT, HIT + 0.5, HIT + 150, BOOM + SKID - 20, BOOM + SKID + 300];
    cc.best = full ? B2 + 200 : HIT + 80; return cc;
  });

  /* ======================================================== 11. HARPOON REEL (rare): the enemy comes to you */
  S2.item({ id: 'harpoon', name: 'HARPOON REEL', rarity: 'rare', kind: 'harpoon line', idea: 'THE ENEMY COMES TO YOU: a harpoon flies, the line snaps taut, he heaves, the foe is yanked through the air into a waiting fist', full: '+ instead of the fist he whirls the foe overhead on the line and slams him into the deck twice (left, right); the line snaps', port: 'rope = a chain of 2-px segment images (or a stretched rope image); the foe in flight = tumble frames moved on a path' }, function (full) {
    var ctx = S2.clip('harpoon', 'HARPOON REEL', 'rare', { foeX: 214, weapon: 'gauntlets' }), c = ctx.c, f = ctx.f, AIM = 140, FIRE = 200, STICK = FIRE + 90, HEAVE = STICK + 70, REEL = 200, ARR = HEAVE + REEL;
    ctx.h = S2.heroWith(null);
    ctx.seg(0, AIM, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX - 4 }); });
    ctx.seg(AIM, HEAVE, function (g) { return NW({ anim: 'palm', tick: 4, x: HX - 4 - (g >= FIRE && g < FIRE + 40 ? 2 : 0) }); });
    ctx.seg(HEAVE, ARR - 40, function (g) { return NW({ anim: 'crouch', tick: 3, x: HX - 10, sx: 1.06, sy: 0.94 }); });
    S2.hold(ctx, AIM, ARR - 40, 'harpoon', { loaded: function (g) { return g < FIRE ? 1 : 0; } });
    var mz = null, head = function (g) { if (g < STICK) { var q = clamp((g - FIRE) / (STICK - FIRE), 0, 1); return { x: lerp(mz.x, f.x - 10, q), y: lerp(mz.y, GY - 32, q) }; } var p = f.posAt(g); return { x: p.x - 10, y: p.y - 32 }; };
    // the foe is yanked through the air toward the hero
    var meetX = HX + 22;
    ctx.path(HEAVE, ARR + 1, function (g) { var q = (g - HEAVE) / REEL; return { x: lerp(f.x, meetX + 6, ei(q)), y: GY - Math.sin(Math.PI * q) * 26, rot: 0 }; });
    ctx.foePose(function (g) { return g >= STICK && g < HEAVE ? { anim: 'hit', tick: 1, keep: 1 } : g >= HEAVE && g < ARR ? { anim: 'tumble', tick: Math.floor(g / 50) & 3, keep: 1 } : null; });
    c.hit(f, STICK, { dmg: 0, kb: 0, stop: 60, shake: 2, star: 7, sparks: 5, white: 33, col: COL.pale });
    ctx.fx({ type: 'speed', g0: HEAVE, x0: meetX, x1: 230, y0: GY - 60, y1: GY - 10, n: 9, seed: 3, life: REEL, col: COL.pale, dir: -1 });
    var ropeEnd = full ? 2400 : ARR;
    var cc;
    if (!full) {
      ctx.h = S2.heroWith('gauntlets');
      ctx.seg(ARR - 40, ARR + 200, function (g) { return { h: S2.heroWith('gauntlets'), anim: 'flurry_c', tick: g < ARR + 20 ? 0 : 2, x: HX - 2, sx: g < ARR ? 1.2 : 1, smear: g < ARR ? 1 : 0, smearCol: COL.pale }; });
      c.hit(f, ARR, { dmg: 214, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 140, shake: 6, star: 18, sparks: 14, col: COL.pale, kill: 1, launch: [560, -320, 12], death: 'star' }); B.deathFx(c, f, ARR, 'star');
      ctx.fx({ type: 'ring', g0: ARR, x: meetX, y: GY - 34, r0: 4, r1: 34, th: 4, col: COL.pale, col2: COL.cyanL, life: 240 });
      ctx.seg(ARR + 200, ARR + 640, function (g) { return { h: S2.heroWith('gauntlets'), anim: 'victory', tick: Math.min(5, Math.floor((g - ARR - 200) / 60)), x: HX - 2 }; });
      ctx.draw(ARR - 40, 700, function (X) { D.harpoonGun(X, HX - 30, GY - 1, 1, 0); }, 1);
      cc = ctx.finish(ARR + 640);
    } else {
      // whirl overhead and slam twice
      var SW = ARR, S1 = SW + 260, S2t = S1 + 300, END = S2t + 600, CX = HX - 4, CY = GY - 60;
      var orbit = function (g) { if (g < S1) { var q = (g - SW) / (S1 - SW), a = -0.2 - Math.PI * 1.5 * eo(q); return { x: CX + Math.cos(a) * 44, y: CY + 40 + Math.sin(a) * 22 }; } if (g < S2t) { var q2 = (g - S1) / (S2t - S1), a2 = Math.PI * 1.25 - Math.PI * 1.5 * q2 * q2 - 0.25; return { x: CX + Math.cos(a2) * 50, y: GY - 2 - Math.max(0, Math.sin(Math.PI * q2)) * 40 }; } return { x: CX + 50, y: GY }; };
      ctx.path(ARR, 3000, function (g) { var o = orbit(g); return { x: o.x + 6, y: o.y, rot: 0 }; });
      ctx.foePose(function (g) { return g >= ARR && g < S2t ? { anim: 'tumble', tick: Math.floor(g / 45) & 3, keep: 1 } : null; });
      ctx.seg(ARR - 40, S2t + 100, function (g) { return NW({ anim: g < S1 + 120 ? 'downslash' : 'flurry_b', tick: g < S1 + 120 ? 0 : 1, x: CX, flip: g > SW + 60 && g < S1 + 60 }); });
      ctx.fx({ type: 'vortex', g0: SW, x: CX, y: CY + 20, r: 46, n: 30, life: S2t - SW, sq: 0.6, cols: [COL.pale, P.rope, COL.dust], spin: 2, back: 1 });
      var slam = function (g0, x, fin) { ctx.fx({ type: 'crack', g0: g0, x: x, n: 8, r: 40, seed: g0 | 0, life: 800, glow: COL.pale }); ctx.fx({ type: 'ring', g0: g0, x: x, y: GY, r0: 4, r1: 50, th: 3, sq: 0.25, col: COL.pale, col2: COL.dust, life: 320 }); ctx.fx({ type: 'debris', g0: g0, x: x, y: GY - 4, n: 10, seed: (g0 | 0) + 1, spd: [100, 220], ang: [-2.9, -0.3], grav: 900, life: 560, cols: [COL.woodL, COL.wood], size: 2 }); };
      ctx.path(S1 - 1, S1 + 80, function (g) { return { x: CX - 44 + 6, y: GY, rot: 0 }; });
      c.hit(f, S1, { dmg: 0, kb: 0, stop: 120, shake: 6, star: 0, sparks: 8, col: COL.pale }); slam(S1, CX - 40);
      c.hit(f, S2t, { dmg: 612, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 160, shake: 8, star: 18, sparks: 14, col: COL.pale, kill: 1, launch: [380, -520, 14], death: 'star' }); slam(S2t, CX + 50); B.deathFx(c, f, S2t, 'star');
      ctx.fx({ type: 'parts', g0: S2t, x: CX + 20, y: GY - 40, n: 10, seed: 7, spd: [80, 180], ang: [-3, 0], grav: 500, life: 500, cols: [P.rope, P.ropeD], size: 1 });
      ctx.seg(S2t + 100, END, function (g) { return NW({ anim: 'victory', tick: Math.min(5, Math.floor((g - S2t - 100) / 60)), x: CX }); });
      ropeEnd = S2t; cc = ctx.finish(END);
    }
    var hh = S2.handAt(ctx, FIRE - 1); mz = { x: hh.x + 16, y: hh.y - 5 };
    ctx.fx({ type: 'muzzle', g0: FIRE, x: mz.x, y: mz.y, dir: 1, L: 10, r: 3, life: 60 }); ctx.smoke(FIRE + 10, mz.x, mz.y, { n: 6, r: 6, life: 800, seed: 5 });
    ctx.fx({ type: 'rope', g0: FIRE, life: ropeEnd - FIRE, ends: function (g, a) { var h = head(g), hd = S2.handAt(ctx, g); var taut = g > HEAVE - 30; return { x0: hd.x + 6, y0: hd.y - 4, x1: h.x, y1: h.y, sag: g < STICK ? 2 : taut ? 0 : 8, wave: g >= STICK && g < HEAVE - 30 ? 2 : 0 }; } });
    ctx.draw(FIRE, STICK - FIRE + 40, function (X, a, u, g) { var h = head(g); X.fillStyle = COL.ink; X.fillRect(R(h.x) - 2, R(h.y) - 2, 6, 5); X.fillStyle = P.ironL; X.fillRect(R(h.x) - 1, R(h.y) - 1, 4, 3); X.fillRect(R(h.x) + 3, R(h.y), 2, 1); });
    cc.keys = full ? [100, FIRE + 40, STICK, HEAVE + 40, HEAVE + 120, ARR, ARR + 120, ARR + 200, ARR + 255, ARR + 261, ARR + 420, ARR + 556, ARR + 561, ARR + 900] : [100, FIRE + 10, FIRE + 50, STICK, HEAVE + 30, HEAVE + 100, HEAVE + 170, ARR, ARR + 0.5, ARR + 150, ARR + 400];
    cc.best = HEAVE + 120; return cc;
  });

  /* ======================================================== 12. BOMB JUGGLE (legendary): fuses are a countdown you can watch */
  S2.item({ id: 'bombjuggle', name: 'BOMB JUGGLE', rarity: 'legendary', kind: 'thrown bombs', idea: 'FUSES ARE A VISIBLE COUNTDOWN: he juggles three lit bombs, flicks them in three arcs around the foe, and they go off small, medium, BIG (the deck turns ember)', full: '+ the third is a DUD: it fizzles, the foe laughs... one spark crawls back down the fuse, and the real blast is twice the size', port: 'bomb = 1 image + a 2-frame spark; arcs = moved images; blasts = ring + puff sheets; ember deck = a pre-made palette background' }, function (full) {
    var ctx = S2.clip('bombjuggle', 'BOMB JUGGLE', 'legendary', { foeX: 150 }), c = ctx.c, f = ctx.f, J0 = 60, JP = 220, JN = 3, TH0 = J0 + JP * 2, TG = 110, i;
    var hx = HX - 2, landX = [f.x - 30, f.x + 18, f.x - 6], landY = [GY - 3, GY - 3, GY - 62], TH = [TH0, TH0 + TG, TH0 + 2 * TG], FL = 220, BL = [TH[2] + FL + 140, TH[2] + FL + 230, TH[2] + FL + 360];
    // the juggling cascade: each bomb on its own parabola, phase-shifted, between the two hands
    var jug = function (k, g) { var ph = ((g - J0) / JP + k / JN) % 1; ph = ph < 0 ? ph + 1 : ph; var left = Math.floor((g - J0) / JP + k / JN) & 1, x0 = left ? hx + 16 : hx + 6, x1 = left ? hx + 6 : hx + 16; return { x: lerp(x0, x1, ph), y: GY - 30 - Math.sin(Math.PI * ph) * 44 }; };
    ctx.seg(0, TH[0], function (g) { var up = Math.floor((g - J0) / (JP / 3)) & 1; return NW({ anim: up ? 'cast' : 'palm', tick: up ? 2 : 1, x: hx, flip: false }); });
    for (i = 0; i < 3; i++) (function (k) { var t0 = TH[k], t1 = t0 + FL, lp;
      ctx.draw(0, BL[k] + (full && k === 2 ? 900 : 0), function (X, a, u, g) { var p, fuse = clamp(1 - g / (BL[k] + 60), 0.05, 1);
        if (g < t0) p = jug(k, Math.max(J0, g)); else if (g < t1) { var s = jug(k, t0), q = (g - t0) / FL; p = { x: lerp(s.x + 8, landX[k], q), y: lerp(s.y, landY[k], q) - Math.sin(Math.PI * q) * (40 - k * 8) }; }
        else { p = { x: landX[k], y: landY[k] - (g - t1 < 120 ? Math.abs(Math.sin((g - t1) / 120 * Math.PI)) * 5 : 0) }; if (k === 2) { var fp = f.posAt(g); p.x = fp.x - 6; p.y = GY - 62 + (g - t1 < 80 ? -4 : 0); } }
        if (full && k === 2 && g >= BL[2]) { if (g < BL[2] + 500) fuse = 0; else fuse = clamp((g - BL[2] - 500) / 300, 0, 1) * 0.6; }
        D.bomb(X, p.x, p.y - 4, k === 2 ? 5 : 4, fuse > 0.05 ? fuse : 0, g, k === 2); }); })(i);
    TH.forEach(function (t, k) { ctx.seg(t, t + TG, function (g) { return NW({ anim: k === 1 ? 'flurry_b' : 'flurry_a', tick: g - t < 40 ? 0 : 1, x: hx + 2 }); }); });
    ctx.foePose(function (g) { return g > TH[2] + FL && g < BL[2] ? { anim: 'hit', tick: 1, keep: 1, dx: Math.floor(g / 80) & 1 } : null; });
    ctx.draw(TH[2] + FL + 20, BL[2] - TH[2] - FL - 20, function (X, a) { if (Math.floor(a / 100) & 1) return; X.fillStyle = COL.ink; X.fillRect(R(f.x + 6), GY - 68, 5, 9); X.fillStyle = COL.red; X.fillRect(R(f.x + 7), GY - 67, 3, 5); X.fillRect(R(f.x + 7), GY - 61, 3, 1); });
    var blast = function (g0, x, y, sz) { ctx.fx({ type: 'star', g0: g0, x: x, y: y, L: 10 + sz * 6, col: COL.gold, life: 120 }); B.boom(c, g0, x, y, { cols: [COL.orange, COL.gold], r: 18 + sz * 16, n: 6 + sz * 6, ground: sz > 0 ? 1 : 0 }); ctx.smoke(g0 + 20, x, y, { n: 6 + sz * 4, r: 6 + sz * 5, life: 900 + sz * 200, seed: (g0 | 0) + 2 }); ctx.fx({ type: 'floor', g0: g0, x: x, r: 10 + sz * 6, col: '#2A1008', life: 1200, back: 1 }); ctx.shake(g0, 2 + sz * 2, 140 + sz * 60); };
    blast(BL[0], landX[0], GY - 8, 0); blast(BL[1], landX[1], GY - 8, 1);
    c.hit(f, BL[0], { dmg: 0, kb: 4, stop: 40, shake: 0, star: 0, sparks: 4, white: 0 }); c.hit(f, BL[1], { dmg: 0, kb: -6, stop: 60, shake: 0, star: 0, sparks: 4, white: 0 });
    var cc, BIG;
    ctx.seg(TH[2] + TG, 4000, function (g) { return NW(g < (full ? BL[2] + 900 : BL[2]) ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: hx } : { anim: 'victory', tick: Math.min(5, Math.floor((g - (full ? BL[2] + 900 : BL[2])) / 60)), x: hx }); });
    if (!full) { BIG = BL[2]; }
    else {
      // the dud: a puff and a tiny "pff"; the foe laughs; the spark crawls back; the real blast
      ctx.fx({ type: 'puff', g0: BL[2], x: f.x - 6, y: GY - 68, n: 6, r: 8, seed: 4, life: 400 });
      ctx.foePose(function (g) { return g >= BL[2] + 120 && g < BL[2] + 800 ? { anim: 'victory', tick: Math.min(5, Math.floor((g - BL[2] - 120) / 80)), keep: 1 } : null; });
      c.dim = function (g) { return g > BL[2] + 500 && g < BL[2] + 800 ? 0.4 : 0; };
      BIG = BL[2] + 820;
    }
    c.bg = function (g) { return g >= BIG && g < BIG + 380 ? 'ember' : 'deck'; };
    blast(BIG, f.x - 6, GY - 40, full ? 3 : 2); c.flashes.push({ g0: BIG, dur: 50, kind: 'neg', ink: COL.fire, col: COL.blk });
    ctx.fx({ type: 'pillar', g0: BIG, x: f.x - 6, w: full ? 26 : 18, h: full ? 130 : 90, seed: 3, life: 460, cols: [COL.redD, COL.red, COL.orange, COL.fire] });
    c.hit(f, BIG, { dmg: full ? 2400 : 960, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: full ? 200 : 160, shake: full ? 10 : 8, shakeDur: full ? 500 : 300, star: 22, sparks: 20, sparkCols: [COL.fire, COL.orange, COL.pale], col: COL.fire, kill: 1, launch: [240, -700, 16], death: 'star', numDelay: 60 }); B.deathFx(c, f, BIG, 'star');
    cc = ctx.finish(BIG + 800);
    cc.keys = full ? [J0 + 100, J0 + 300, TH[0] + 60, TH[2] + 100, TH[2] + FL + 60, BL[0], BL[1], BL[2], BL[2] + 300, BL[2] + 650, BIG, BIG + 0.5, BIG + 150, BIG + 500] : [J0 + 60, J0 + 200, J0 + 380, TH[0] + 60, TH[1] + 80, TH[2] + 140, TH[2] + FL + 80, BL[0], BL[1], BIG, BIG + 0.5, BIG + 150, BIG + 500];
    cc.best = full ? BL[2] + 300 : BIG + 60; return cc;
  });
})();
