/* S2 items, part 3: powder trail, powder fist, barrel bowl, chain-shot bola, and the mythical SKYFIRE SALUTE (own cut-in). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, B = window.BEATS;
  var D = S2.draw, P = S2.POW, DECK = S2.consts.DECK;
  function NW(p) { if (p) p.nw = 1; return p; }
  function keg(X, x, y, a) { D.barrel(X, x, y, 0, 1.4, '#3A2414'); X.fillStyle = COL.ink; X.fillRect(R(x) - 4, R(y) - 13, 9, 7); X.fillStyle = COL.pale; X.fillRect(R(x) - 3, R(y) - 12, 7, 5); X.fillStyle = COL.red; X.fillRect(R(x) - 2, R(y) - 11, 1, 1); X.fillRect(R(x) + 2, R(y) - 11, 1, 1); X.fillRect(R(x), R(y) - 10, 1, 1); X.fillRect(R(x) - 2, R(y) - 9, 1, 1); X.fillRect(R(x) + 2, R(y) - 9, 1, 1); }   // a powder keg with a red X plate

  /* ======================================================== 13. POWDER TRAIL (rare): a fuse you can watch travel */
  S2.item({ id: 'powdertrail', name: 'POWDER TRAIL', rarity: 'rare', kind: 'powder line + keg', idea: 'ANTICIPATION AS A MOVING OBJECT: he spills a black line to the keg at the foe\'s feet, strikes a flint, and a flame runs the line (slow, then fast) while the foe notices too late', full: '+ the line coils into a RING round the foe; the flame splits both ways round him, eight fire jets rise in turn, then the keg', port: 'powder line = a strip image revealed by width (UI clipping of a Frame); flame head = 3-frame sheet moved; jets = pillar sheet' }, function (full) {
    var ctx = S2.clip('powdertrail', 'POWDER TRAIL', 'rare'), c = ctx.c, f = ctx.f, L0 = 100, L1 = 300, FLINT = 340, x0 = HX + 12, x1 = f.x - 18, KX = f.x + 14, i;
    var BURN = 520, RING = full ? 260 : 0, END0 = FLINT + 30 + BURN;
    ctx.seg(0, L0, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX }); });
    ctx.seg(L0, FLINT - 30, function (g) { return NW({ anim: 'cast', tick: 2 + (Math.floor(g / 60) & 1), x: HX }); });
    ctx.draw(L0, FLINT - 30 - L0, function (X, a, u, g) { var h = S2.handAt(ctx, g); X.fillStyle = COL.ink; X.fillRect(h.x - 1, h.y - 4, 8, 5); X.fillStyle = '#E8DCC0'; X.fillRect(h.x, h.y - 3, 6, 3); X.fillStyle = P.brass; X.fillRect(h.x + 5, h.y - 3, 2, 3); X.fillStyle = '#0E0A10'; for (var k = 0; k < 4; k++) X.fillRect(h.x + 7 + k, h.y - 1 + k * 3 + (Math.floor(g / 40 + k) & 1), 1, 2); });
    ctx.seg(FLINT - 30, FLINT + 160, function (g) { return NW({ anim: 'downslash', tick: g < FLINT ? 0 : 3, x: HX + 2 }); });
    ctx.fx({ type: 'star', g0: FLINT, x: x0, y: GY, L: 7, col: COL.gold, life: 90 }); ctx.fx({ type: 'parts', g0: FLINT, x: x0, y: GY - 2, n: 10, seed: 3, spd: [60, 160], ang: [-2.8, -0.4], grav: 500, life: 300, cols: [COL.gold, COL.pale, COL.orange], size: 1 });
    var IG = FLINT + 30, burnQ = function (g) { var q = (g - IG) / BURN; return q <= 0 ? 0 : q >= 1 ? 1.03 : 0.65 * q + 0.35 * q * q * q; };   // slow, then fast
    ctx.fx({ type: 'powder', g0: L0, life: 5000, x0: x0, x1: x1, y: GY + 2, lay: function (g) { return clamp((g - L0) / (L1 - L0), 0, 1); }, burn: function (g) { return burnQ(g) * 1.0; }, back: 1 });
    // the keg at his feet
    var BLOW = END0 + RING + (full ? 380 : 0);
    ctx.draw(0, BLOW, function (X, a, u, g) { keg(X, KX + (g > BLOW - 160 ? (Math.floor(g / 33) & 1) : 0), DECK + 2, g); }, 1);
    ctx.foePose(function (g) { return g > IG + BURN * 0.6 && g < BLOW ? { anim: 'hit', tick: 1, keep: 1, dx: Math.floor(g / 60) & 1 } : null; });
    ctx.draw(IG + BURN * 0.6, BLOW - IG - BURN * 0.6, function (X, a) { if (Math.floor(a / 100) & 1) return; X.fillStyle = COL.ink; X.fillRect(R(f.x - 8), GY - 74, 5, 9); X.fillStyle = COL.gold; X.fillRect(R(f.x - 7), GY - 73, 3, 5); X.fillRect(R(f.x - 7), GY - 67, 3, 1); });
    ctx.seg(FLINT + 160, BLOW + 700, function (g) { return NW(g < BLOW + 200 ? { anim: 'crouch', tick: 0, x: HX + 2 } : { anim: 'victory', tick: Math.min(5, Math.floor((g - BLOW - 200) / 60)), x: HX + 2 }); });
    if (full) {   // the ring round him: laid by the powder itself (it snakes round), then burnt both ways; eight jets in turn
      var CX = f.x - 4, RX = 22, RY = 4, rLay0 = L1, rLay1 = L1 + 180, RB = END0, RB1 = END0 + RING;
      ctx.draw(rLay0, 5000, function (X, a, u, g) { var lay = clamp((g - rLay0) / (rLay1 - rLay0), 0, 1), bq = clamp((g - RB) / (RB1 - RB), 0, 1);
        for (var k = 0; k < 64 * lay; k++) { var an = Math.PI + (k / 64) * Math.PI * 2 * (k & 1 ? 1 : -1) * 0.5 + (k & 1 ? 0 : 0), t = k / 64, aa = Math.PI - t * Math.PI * (k & 1 ? 1 : -1); var x = CX + Math.cos(aa) * RX, y = GY + 2 + Math.sin(aa) * RY, done = bq > 0 && t < bq; X.fillStyle = done ? '#2A1A14' : '#0E0A10'; X.fillRect(R(x), R(y), 2, 2); if (!done && k % 5 === 0) { X.fillStyle = '#857A92'; X.fillRect(R(x), R(y), 1, 1); } }
        if (bq > 0 && bq < 1) for (var s = -1; s <= 1; s += 2) { var aa2 = Math.PI - bq * Math.PI * s, hx = CX + Math.cos(aa2) * RX, hy = GY + 2 + Math.sin(aa2) * RY; X.fillStyle = COL.orange; disc(X, hx, hy - 2, 2, 1); X.fillStyle = COL.gold; X.fillRect(R(hx) - 1, R(hy) - 5, 2, 3); } }, 1);
      for (i = 0; i < 8; i++) { var an = Math.PI - (i >> 1) * Math.PI / 4 * ((i & 1) ? 1 : -1), jx = CX + Math.cos(an) * RX, gj = RB + 40 + i * 34; ctx.fx({ type: 'pillar', g0: gj, x: jx, w: 4, h: 26 + (i % 3) * 6, seed: 20 + i, life: 340, cols: [COL.redD, COL.red, COL.orange, COL.fire], back: Math.sin(an) < 0 ? 1 : 0 }); ctx.shake(gj, 1, 80); }
      c.hit(f, RB + 120, { dmg: 0, kb: 0, stop: 0, shake: 0, star: 0, sparks: 4, white: 0 });
      ctx.foePose(function (g) { return g > RB && g < BLOW ? { anim: 'hurt_air', tick: 0, keep: 1, dx: (Math.floor(g / 40) & 1) * 2 - 1 } : null; });
      c.bg = function (g) { return g >= BLOW && g < BLOW + 360 ? 'ember' : 'deck'; };
    }
    B.boom(c, BLOW, KX, GY - 18, { cols: [COL.orange, COL.gold], r: full ? 60 : 44, n: 16 });
    ctx.fx({ type: 'pillar', g0: BLOW, x: KX - 4, w: full ? 22 : 16, h: full ? 110 : 80, seed: 5, life: 420, cols: [COL.redD, COL.red, COL.orange, COL.fire] });
    ctx.fx({ type: 'debris', g0: BLOW, x: KX, y: GY - 12, n: 14, seed: 9, spd: [120, 280], ang: [-2.9, -0.3], grav: 900, life: 640, cols: [COL.wood, COL.woodL, '#3A2414', P.ironD], size: 2 });
    ctx.smoke(BLOW + 30, KX, GY - 20, { n: 12, r: 14, life: 1100, seed: 27 }); ctx.fx({ type: 'floor', g0: BLOW, x: KX - 6, r: 30, col: '#2A1008', life: 1400, back: 1 });
    c.flashes.push({ g0: BLOW, dur: 34, kind: 'neg', ink: COL.fire, col: COL.blk });
    c.hit(f, BLOW, { dmg: full ? 880 : 240, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 150, shake: full ? 8 : 6, star: 16, sparks: 14, sparkCols: [COL.fire, COL.orange, COL.pale], col: COL.fire, kill: 1, launch: [-60, -720, 14], death: 'star' }); B.deathFx(c, f, BLOW, 'star');
    var cc = ctx.finish(BLOW + 700);
    cc.keys = full ? [60, L0 + 100, L1 + 100, FLINT, IG + 150, IG + 380, END0 - 10, END0 + 120, END0 + 220, BLOW - 40, BLOW, BLOW + 0.5, BLOW + 160, BLOW + 500] : [60, L0 + 60, L0 + 160, FLINT, FLINT + 0.5, IG + 150, IG + 300, IG + 420, BLOW - 30, BLOW, BLOW + 0.5, BLOW + 160, BLOW + 500];
    cc.best = full ? END0 + 200 : IG + 330; return cc;
  });

  /* ======================================================== 14. POWDER FIST (epic): every contact is an explosion */
  S2.item({ id: 'powderfist', name: 'POWDER FIST', rarity: 'epic', kind: 'explosive knuckles', idea: 'CAUSE AT THE KNUCKLE: three punches, high, low, straight, and each one DETONATES where it lands; the third blast kicks the hero himself back', full: '+ he punches the DECK: the blast rockets him up off the screen-top edge, and he comes down fist-first on the foe for a crater', port: 'knuckle blast = 1 puff + 1 ring sheet; crater = dent images; the rocket = the hero moved + a 3-frame fire trail' }, function (full) {
    var ctx = S2.clip('powderfist', 'POWDER FIST', 'epic', { weapon: 'gauntlets' }), c = ctx.c, f = ctx.f, hx = f.x - 26, P1 = 180, P2 = 330, P3 = 480, K3 = ['a', 'b', 'c'];
    ctx.seg(0, 100, function (g) { return { anim: 'crouch', tick: 3, x: HX - 2 }; });
    ctx.seg(100, P1 - 40, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, hx, eo((g - 100) / 40)), sx: 1.2, sy: 0.9 }; });
    var ps = [P1, P2, P3];
    ps.forEach(function (pt, k) { var nx = k < 2 ? ps[k + 1] - 40 : pt + 200; ctx.seg(pt - 40, nx, function (g) { var a = g - pt; return { anim: 'flurry_' + K3[k], tick: a < 0 ? 0 : a < 60 ? 0 : 1, x: hx + (k === 2 && a > 0 ? -Math.min(10, a * 0.15) : a > -20 && a < 40 ? 3 : 0), sx: a > -20 && a < 20 ? 1.14 : 1, outline: a < -10 && a > -40 ? COL.orange : null }; }); });
    var kn = [[hx + 18, GY - 52], [hx + 18, GY - 26], [hx + 24, GY - 36]];
    ps.forEach(function (pt, k) { var x = kn[k][0], y = kn[k][1], big = k === 2 && !full;
      ctx.fx({ type: 'star', g0: pt, x: x + 4, y: y, L: 8 + k * 3, col: COL.fire, life: 100 }); ctx.draw(pt, 160, function (X, a) { X.fillStyle = a < 40 ? COL.pale : a < 80 ? COL.gold : COL.orange; disc(X, x + 4, y, (6 + k * 2) * (a < 40 ? 1 : 1 - (a - 40) / 160), 1); X.fillStyle = COL.red; if (a > 60) ring(X, x + 4, y, (6 + k * 2) * 1.2, 1, 1, 0.5); });
      ctx.fx({ type: 'ring', g0: pt, x: x + 4, y: y, r0: 3, r1: 18 + k * 6, th: 2, col: COL.orange, col2: COL.gold, life: 220 }); ctx.smoke(pt + 30, x + 6, y, { n: 5 + k * 2, r: 6 + k * 2, life: 800, seed: 40 + k });
      if (k < 2 || full) c.hit(f, pt, { dmg: 0, kb: 5, stop: 60 + k * 20, shake: 2 + k, star: 0, sparks: 6, sparkCols: [COL.fire, COL.orange, COL.pale], white: 33, col: COL.fire }); });
    var cc;
    if (!full) {
      c.hit(f, P3, { dmg: 3 * 160, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 140, shake: 7, star: 0, sparks: 14, sparkCols: [COL.fire, COL.orange, COL.pale], col: COL.fire, kill: 1, launch: [540, -300, 12], death: 'star' }); B.deathFx(c, f, P3, 'star');
      ctx.seg(P3 + 200, P3 + 700, function (g) { return B.hop(g, P3 + 200, 240, hx - 10, HX, 10); });
      cc = ctx.finish(P3 + 700); cc.keys = [60, 130, P1 - 30, P1, P1 + 0.5, P2, P2 + 0.5, P3, P3 + 0.5, P3 + 100, P3 + 300, P3 + 600]; cc.best = P3 + 40; return cc;
    }
    // FULL: deck punch, rocket up, fist-first dive, crater
    ctx.foePose(function (g) { return g > P3 && g < 2000 ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    var DP = P3 + 260, TOP = DP + 220, DIVE = TOP + 160, CT = DIVE + 70, X2 = hx - 8;
    ctx.seg(P3 + 200, DP, function (g) { return { anim: 'downslash', tick: g < DP - 40 ? 0 : 2, x: X2, outline: g > DP - 80 ? COL.orange : null }; });
    ctx.fx({ type: 'star', g0: DP, x: X2 + 10, y: GY, L: 14, col: COL.fire, life: 120 }); B.boom(c, DP, X2 + 8, GY - 4, { cols: [COL.orange, COL.gold], r: 30, n: 10 }); ctx.smoke(DP + 20, X2 + 8, GY - 6, { n: 10, r: 12, life: 1000, seed: 61 }); c.stop(DP, 80); ctx.shake(DP, 5, 200);
    ctx.fx({ type: 'floor', g0: DP, x: X2 + 8, r: 16, col: '#2A1008', life: 1600, back: 1 });
    ctx.seg(DP, TOP, function (g) { var q = (g - DP) / (TOP - DP); return { anim: 'jump', tick: 0, x: X2, y: lerp(GY, -20, eo(q)), sx: 0.9, sy: 1.15 }; });
    ctx.draw(DP, TOP - DP, function (X, a, u, g) { var y = lerp(GY, -20, eo(u)), rd = rng(Math.floor(g / 33)); for (var i = 0; i < 10; i++) { X.fillStyle = [COL.pale, COL.gold, COL.orange, COL.red][i & 3]; X.fillRect(R(X2 - 2 + (rd() - 0.5) * 6), R(y + 2 + i * 4 + rd() * 3), 2 + (i < 4 ? 1 : 0), 3); } });
    ctx.seg(TOP, DIVE, function () { return { hide: 1, anim: 'idle', tick: 0, x: -99 }; });
    ctx.fx({ type: 'shadow', g0: TOP, x: f.x - 4, r0: 3, r1: 16, life: CT - TOP, back: 1 });
    ctx.seg(DIVE, CT + 160, function (g) { var q = clamp((g - DIVE) / (CT - DIVE), 0, 1); return { anim: 'downslash', tick: g < CT ? 0 : 3, x: f.x - 18, y: g < CT ? lerp(-30, GY - 26, ei(q)) : GY - 26 + Math.min(26, (g - CT) * 0.3), outline: g < CT ? COL.orange : null }; });
    ctx.fx({ type: 'vspeed', g0: DIVE, x0: f.x - 30, x1: f.x + 10, n: 10, seed: 6, life: 140, col: COL.fire });
    c.hit(f, CT, { dmg: 1440, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 190, shake: 10, shakeDur: 420, star: 22, sparks: 20, sparkCols: [COL.fire, COL.orange, COL.pale], col: COL.fire, kill: 1, launch: [300, -500, 14], death: 'shatter', numDelay: 80 }); f.death.hold = 190; B.deathFx(c, f, CT, 'shatter', { pow: 1.5 });
    c.flashes.push({ g0: CT, dur: 50, kind: 'neg', ink: COL.fire, col: COL.blk }); c.bg = function (g) { return g >= CT && g < CT + 300 ? 'ember' : 'deck'; };
    B.boom(c, CT, f.x - 4, GY - 14, { cols: [COL.orange, COL.gold], r: 64, n: 20 }); ctx.fx({ type: 'dent', g0: CT, x: f.x - 4, w: 34, depth: function (a) { return a < 60 ? 7 * eo(a / 60) : 7; }, life: 1100, back: 1 }); ctx.fx({ type: 'crack', g0: CT, x: f.x - 4, n: 10, r: 60, seed: 3, life: 1000, glow: COL.fire });
    ctx.smoke(CT + 40, f.x - 4, GY - 16, { n: 14, r: 16, life: 1200, seed: 71 });
    ctx.seg(CT + 160, CT + 760, function (g) { return g < CT + 300 ? B.land(g, CT + 160, f.x - 18) : B.hop(g, CT + 300, 260, f.x - 18, HX, 14); });
    cc = ctx.finish(CT + 760); cc.keys = [130, P1, P2, P3, P3 + 0.5, DP - 30, DP, DP + 100, DP + 180, TOP + 80, DIVE + 40, CT, CT + 0.5, CT + 200, CT + 600]; cc.best = P3 + 20; return cc;
  });

  /* ======================================================== 15. BARREL BOWL (rare): three foes are pins */
  S2.item({ id: 'barrelbowl', name: 'BARREL BOWL', rarity: 'rare', kind: 'kick + rolling barrel', idea: 'MANY AT ONCE, LIKE PINS: he tips a barrel and boots it rolling down the deck; three foes in a row fly off one after another, each a different way', full: '+ the barrel smacks the rail, rolls back, he stops it under his boot, flicks it up and it bursts into a shower of coins', port: 'rolling barrel = 4 quarter-turn frames; the pins = 3 enemies launched; coin shower = 1 coin sheet' }, function (full) {
    var ctx = S2.clip('barrelbowl', 'BARREL BOWL', 'rare', { foeX: 166, foe: 'cadet' }), c = ctx.c, f = ctx.f, i;
    var foes = [f, new Foe(E.foeH('recruit'), 194, -230, 200), new Foe(E.foeH('smuggler'), 222, -210, 200)]; c.foes.push(foes[1], foes[2]);
    var BX0 = 112, KT = 240, SPD = 0.36, RAIL = 248, xAt = function (g) { return g < KT ? BX0 : Math.min(RAIL, BX0 + (g - KT) * SPD); }, tHit = function (fx) { return KT + (fx - 16 - BX0) / SPD; }, tRail = KT + (RAIL - BX0) / SPD;
    ctx.seg(0, 120, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX }); });
    ctx.seg(120, KT - 30, function (g) { return NW({ anim: 'crouch', tick: 3, x: HX - 3 }); });
    ctx.seg(KT - 30, KT + 200, function (g) { return NW({ anim: 'flurry_c', tick: g < KT + 30 ? 0 : 1, x: HX + 2 }); });
    ctx.draw(KT - 30, 150, function (X, a, u, g) { var ext = a < 30 ? a / 30 : g < KT + 80 ? 1 : 1 - (g - KT - 80) / 40; if (ext > 0) S2.leg(X, HX + 2, GY - 17, 0.25, 6 + 14 * ext, 1); });
    var dirs = [[-200, -520, -14], [120, -640, 16], [420, -300, 12]];
    foes.forEach(function (fo, k) { var th = tHit(fo.x); c.hit(fo, th, { dmg: [88, 96, 104][k], size: 2, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 50 + k * 20, shake: 2 + k, star: 10, sparks: 6, white: 33, col: COL.pale, kill: 1, launch: dirs[k], death: 'star', num: [0, -4 - k * 6] }); B.deathFx(c, fo, th, 'star');
      ctx.fx({ type: 'debris', g0: th, x: fo.x - 10, y: GY - 6, n: 4, seed: 9 + k, spd: [60, 140], ang: [-2.6, -0.6], grav: 900, life: 400, cols: [COL.woodL, COL.wood], size: 2 }); });
    var BACK = tRail + 60, STOP = BACK + (RAIL - (HX + 18)) / 0.3, FLICK = STOP + 200, POP = FLICK + 260;
    var bpos = function (g) { if (g < tRail) return { x: xAt(g), y: DECK + 1, q: g < KT ? 0 : Math.floor((g - KT) / 30) & 3 }; if (!full) return null; if (g < BACK) return { x: RAIL - (g - tRail) * 0.05, y: DECK + 1 - Math.sin(Math.PI * (g - tRail) / 60) * 3, q: 1 }; if (g < STOP) return { x: RAIL - (g - BACK) * 0.3, y: DECK + 1, q: 3 - (Math.floor((g - BACK) / 40) & 3) }; if (g < FLICK) return { x: HX + 18, y: DECK + 1, q: 1 }; if (g < POP) { var q = (g - FLICK) / (POP - FLICK); return { x: HX + 18 + q * 6, y: DECK + 1 - eo(q) * 60, q: Math.floor((g - FLICK) / 40) & 3 }; } return null; };
    ctx.draw(0, full ? POP : tRail, function (X, a, u, g) { var b = bpos(g); if (b) D.barrel(X, b.x, b.y, b.q, 1.5); });
    ctx.fx({ type: 'dust', g0: KT, x: BX0, y: GY, n: 6, dir: 1, seed: 5, life: 400 });
    ctx.draw(KT, tRail - KT, function (X, a, u, g) { var x = xAt(g); X.fillStyle = COL.dust; for (var k = 1; k < 5; k++) if ((k + Math.floor(g / 40)) & 1) X.fillRect(R(x - 10 - k * 6), DECK + 4 - (k & 1), 3, 1); });
    ctx.fx({ type: 'ring', g0: tRail, x: RAIL, y: GY - 10, r0: 4, r1: 20, th: 2, col: COL.pale, life: 200 }); ctx.shake(tRail, 3, 160);
    var cc;
    if (!full) {
      ctx.fx({ type: 'debris', g0: tRail, x: RAIL - 4, y: GY - 10, n: 14, seed: 13, spd: [100, 240], ang: [-3, -1.4], grav: 900, life: 600, cols: [COL.wood, COL.woodL, COL.woodD, P.ironD], size: 2 });
      ctx.seg(KT + 200, tRail + 700, function (g) { return NW(g < tRail + 100 ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX + 2 } : { anim: 'victory', tick: Math.min(5, Math.floor((g - tRail - 100) / 60)), x: HX + 2 }); });
      cc = ctx.finish(tRail + 700);
      cc.keys = [100, KT - 20, KT + 20, tHit(foes[0].x) - 10, tHit(foes[0].x), tHit(foes[1].x), tHit(foes[2].x) - 20, tHit(foes[2].x), tRail, tRail + 200, tRail + 500]; cc.best = tHit(foes[1].x) + 40; return cc;
    }
    ctx.seg(KT + 200, STOP - 60, function (g) { return NW({ anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX + 2 }); });
    ctx.seg(STOP - 60, FLICK + 160, function (g) { return NW({ anim: g < FLICK - 30 ? 'crouch' : 'flurry_a', tick: g < FLICK - 30 ? 0 : 0, x: HX + 2 }); });
    ctx.draw(STOP - 60, FLICK - STOP + 140, function (X, a, u, g) { if (g < FLICK - 30) S2.leg(X, HX + 3, GY - 18, 0.55, 18, 1); else S2.leg(X, HX + 3, GY - 18, lerp(0.55, -0.9, clamp((g - FLICK + 30) / 60, 0, 1)), 18, 1); });
    ctx.fx({ type: 'star', g0: STOP, x: HX + 18, y: GY - 6, L: 6, col: COL.pale, life: 90 });
    ctx.seg(FLICK + 160, POP + 900, function (g) { return NW(g < POP ? { anim: 'idle', tick: 0, x: HX + 2 } : { anim: 'victory', tick: Math.min(5, Math.floor((g - POP) / 60)), x: HX + 2 }); });
    var PX = HX + 24, PY = DECK - 60;
    ctx.fx({ type: 'star', g0: POP, x: PX, y: PY - 8, L: 14, col: COL.gold, life: 140 }); ctx.fx({ type: 'ring', g0: POP, x: PX, y: PY - 8, r0: 4, r1: 30, th: 3, col: COL.gold, col2: COL.pale, life: 260 });
    ctx.fx({ type: 'debris', g0: POP, x: PX, y: PY - 8, n: 10, seed: 22, spd: [80, 200], ang: [-3, 0], grav: 700, life: 700, cols: [COL.wood, COL.woodL], size: 2 });
    ctx.draw(POP, 1100, function (X, a, u) { var rd = rng(77), s = a / 1000; for (var k = 0; k < 26; k++) { var an = -Math.PI / 2 + (rd() - 0.5) * 2.4, sp = 60 + rd() * 120, x = PX + Math.cos(an) * sp * s, y = PY - 8 + Math.sin(an) * sp * s + 0.5 * 600 * s * s; if (y > GY + 2) { y = GY + 2; x = PX + Math.cos(an) * sp * Math.sqrt((GY + 10 - PY) / 300) ; } var tw = (k + Math.floor(a / 60)) & 1; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = tw ? COL.gold : COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); if (tw) { X.fillStyle = COL.pale; X.fillRect(R(x) - 1, R(y) - 1, 1, 1); } } });
    ctx.shake(POP, 3, 160);
    cc = ctx.finish(POP + 900);
    cc.keys = [KT - 20, tHit(foes[0].x), tHit(foes[1].x), tHit(foes[2].x), tRail, BACK + 200, STOP - 20, FLICK, FLICK + 120, POP, POP + 0.5, POP + 300, POP + 700]; cc.best = tHit(foes[1].x) + 30; return cc;
  });

  /* ======================================================== 16. CHAIN-SHOT BOLA (common): tie him up */
  S2.item({ id: 'bola', name: 'CHAIN-SHOT BOLA', rarity: 'common', kind: 'thrown chain-shot', idea: 'BINDING: two iron balls on a chain whirl over his head, fly spinning, wrap round the foe\'s legs; the foe spins like a top and topples like a plank', full: '+ a second bola wraps his arms: he is a parcel; the hero punts the parcel over the rail into the sea', port: 'bola = 2 ball images + a chain image rotated (or 8 frames); wrap = 3 coil images on the legs; toppling = 2 frames rotated' }, function (full) {
    var ctx = S2.clip('bola', 'CHAIN-SHOT BOLA', 'common'), c = ctx.c, f = ctx.f, WH = 300, TH = WH + 120, WRAP = TH + 130, hcx = HX + 4, hcy = GY - 66;
    function bola(X, x, y, an, L) { var dx = Math.cos(an) * L, dy = Math.sin(an) * L * 0.5; X.fillStyle = COL.ink; pline(X, x - dx, y - dy, x + dx, y + dy, 3); X.fillStyle = P.ironL; pline(X, x - dx, y - dy, x + dx, y + dy, 1); [[x - dx, y - dy], [x + dx, y + dy]].forEach(function (p) { X.fillStyle = COL.ink; disc(X, p[0], p[1], 3, 1); X.fillStyle = P.iron; disc(X, p[0], p[1], 2, 1); X.fillStyle = P.ironL; X.fillRect(R(p[0]) - 1, R(p[1]) - 1, 1, 1); }); }
    ctx.seg(0, TH - 30, function (g) { return NW({ anim: 'flurry_a', tick: 0, x: HX, sx: 1, sy: 1 }); });
    ctx.draw(0, TH, function (X, a, u, g) { var an = g * (0.012 + g * 0.00004); bola(X, hcx + Math.cos(an) * 8, hcy + Math.sin(an) * 3, an * 1.3, 8); X.fillStyle = P.ironL; ring(X, hcx, hcy, 12, 1, 0.3, 0.5); });
    ctx.seg(TH - 30, TH + 200, function (g) { return NW({ anim: 'flurry_c', tick: g < TH + 30 ? 0 : 1, x: HX + 2 }); });
    ctx.draw(TH, WRAP - TH, function (X, a, u, g) { var q = a / (WRAP - TH); bola(X, lerp(hcx + 14, f.x - 6, q), lerp(hcy, GY - 12, q) - Math.sin(Math.PI * q) * 10, g * 0.06, 9); });
    var legs = function (X, x, y, n) { for (var k = 0; k < n; k++) { X.fillStyle = COL.ink; X.fillRect(R(x) - 8, R(y) - 1 - k * 3, 15, 3); X.fillStyle = k & 1 ? P.ironL : P.iron; X.fillRect(R(x) - 7, R(y) - k * 3, 13, 1); } X.fillStyle = COL.ink; disc(X, x + 8, y - 2, 3, 1); X.fillStyle = P.iron; disc(X, x + 8, y - 2, 2, 1); };
    var SPIN = WRAP + 60, TOP = SPIN + 380, cc;
    c.hit(f, WRAP, { dmg: 0, kb: 0, stop: 60, shake: 2, star: 6, sparks: 4, white: 0, col: COL.pale, sy: 22 });
    if (!full) {
      ownFoe2(ctx, WRAP, TOP + 300, function (g, p) { if (g < TOP) { var fl = g > SPIN && (Math.floor((g - SPIN) / (70 - (g - SPIN) * 0.12)) & 1); return { anim: 'hit', tick: 1, x: p.x, y: GY, flip: !fl }; } var q = clamp((g - TOP) / 160, 0, 1); return { anim: 'hurt_air', tick: 0, x: p.x + 10 * q, y: GY - 2, rot: 1.45 * ei(q) }; }, function (X, g, p) { var dx = g < TOP ? 0 : 10 * clamp((g - TOP) / 160, 0, 1); if (g < TOP) legs(X, p.x - 6, GY - 6, 3); });
      ctx.fx({ type: 'dust', g0: TOP + 160, x: f.x + 10, y: GY, n: 7, dir: 1, seed: 4, life: 360 }); ctx.shake(TOP + 160, 3, 150);
      c.hit(f, TOP + 160, { dmg: 92, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 90, shake: 0, star: 10, sparks: 6, white: 0, col: COL.pale, kill: 1, launch: [200, -400, 10], death: 'star' });
      var fv = f.visible.bind(f); f.visible = function (g) { return g >= TOP + 160 && g < TOP + 300 ? false : fv(g); };
      ctx.seg(TH + 200, TOP + 700, function (g) { return NW(g < TOP ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX + 2 } : { anim: 'victory', tick: Math.min(5, Math.floor((g - TOP) / 60)), x: HX + 2 }); });
      cc = ctx.finish(TOP + 700); cc.keys = [100, 220, TH, TH + 70, WRAP, WRAP + 120, SPIN + 150, SPIN + 300, TOP + 80, TOP + 160, TOP + 400]; cc.best = SPIN + 200; return cc;
    }
    // FULL: a second bola wraps his arms; he is a parcel; the punt over the rail
    var T2 = WRAP + 260, W2 = T2 + 120, PUNT = W2 + 260;
    ctx.seg(TH + 200, T2 - 30, function (g) { return NW({ anim: 'flurry_a', tick: 0, x: HX }); });
    ctx.draw(TH + 200, T2 - TH - 200, function (X, a, u, g) { var an = g * 0.03; bola(X, hcx + Math.cos(an) * 8, hcy + Math.sin(an) * 3, an * 1.3, 8); });
    ctx.seg(T2 - 30, PUNT - 80, function (g) { return NW({ anim: 'flurry_c', tick: g < T2 + 30 ? 0 : 1, x: HX + 2 }); });
    ctx.draw(T2, W2 - T2, function (X, a, u, g) { var q = a / (W2 - T2); bola(X, lerp(hcx + 14, f.x - 6, q), lerp(hcy, GY - 38, q), g * 0.06, 9); });
    c.hit(f, W2, { dmg: 0, kb: 0, stop: 60, shake: 2, star: 6, sparks: 4, white: 0, col: COL.pale, sy: -4 });
    var FLY = 460, SPL = PUNT + FLY;
    ownFoe2(ctx, WRAP, SPL, function (g, p) { if (g < PUNT) { var fl = g > SPIN && g < W2 && (Math.floor((g - SPIN) / 60) & 1); return { anim: 'hit', tick: 1, x: p.x, y: GY, flip: !fl }; } var q = (g - PUNT) / FLY; return { anim: 'hit', tick: 1, x: lerp(p.x, 214, q), y: lerp(GY, 104, q) - Math.sin(Math.PI * q) * 60, rot: q * 6.28 * 1.5, clipY: q > 0.8 ? [0, R(130 - (q - 0.8) * 5 * 40)] : null }; },
      function (X, g, p) { if (g >= PUNT) return; legs(X, p.x - 6, GY - 6, 3); if (g >= W2) legs(X, p.x - 6, GY - 32, 2); });
    ctx.seg(PUNT - 80, PUNT + 120, function (g) { return NW({ anim: 'flurry_c', tick: g < PUNT ? 0 : 2, x: f.x - 22 }); });
    ctx.draw(PUNT - 40, 140, function (X, a) { S2.leg(X, f.x - 20, GY - 17, a < 40 ? 0.6 : -0.7, 18, 1); });
    c.hit(f, PUNT, { dmg: 0, kb: 0, stop: 90, shake: 4, star: 12, sparks: 6, white: 0, col: COL.pale });
    ctx.fx({ type: 'splash', g0: SPL, x: 214, y: 98, h: 34, w: 7, life: 640, seed: 8, drops: 14, back: 1 }); ctx.shake(SPL, 2, 160);
    c.hit(f, SPL, { dmg: 240, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 0, star: 0, sparks: 0, kill: 1, launch: [0, 0, 0], death: 'pop' });
    var nn = c.nums[c.nums.length - 1]; nn.x = 214; nn.y = 50;
    var fv2 = f.visible.bind(f); f.visible = function (g) { return g >= SPL ? false : fv2(g); };
    ctx.seg(PUNT + 120, SPL + 600, function (g) { return NW(g < PUNT + 300 ? { anim: 'idle', tick: 0, x: f.x - 22 } : B.hop(g, PUNT + 300, 240, f.x - 22, HX, 10)); });
    cc = ctx.finish(SPL + 600); cc.keys = [100, TH, WRAP, SPIN + 150, T2 + 40, W2, W2 + 120, PUNT - 30, PUNT, PUNT + 150, PUNT + 300, SPL, SPL + 200]; cc.best = W2 + 60; return cc;
  });
  /* ownFoe with an extra painter on top (the chain coils) */
  function ownFoe2(ctx, g0, g1, fn, extra) { S2.ownFoe(ctx, g0, g1, fn); ctx.draw(g0, g1 - g0, function (X, a, u, g) { extra(X, g, ctx.f.posAt(g)); }); }

  /* ======================================================== 17. SKYFIRE SALUTE (MYTHICAL): the foe becomes the firework */
  var ANCHOR = ['00000100000', '00001110000', '00000100000', '00111111100', '00000100000', '00000100000', '00000100000', '10000100001', '11000100011', '01100100110', '00111111100', '00001110000'];
  S2.item({ id: 'skyfire', name: 'SKYFIRE SALUTE', rarity: 'mythical', kind: 'powder uppercut (mythical)', idea: 'THE FOE BECOMES THE FIREWORK: a powder-packed uppercut sends him up as a rocket; a beat of dark; he bursts over the ship as a shell, the sea and the deck light up in its colour', full: '+ own cut-in (a fuse burns across black), three shells in three colours, then the sparks gather into the ship\'s ANCHOR in the sky, which melts into a rain of gold coins on the deck', port: 'shells = 3 burst sheets (pre-drawn, 8 frames); sky anchor = 1 image of dots that twinkles (2 frames); coin rain = coin sheet; reflections = 2 strip images' }, function (full) {
    var ctx = S2.clip('skyfire', 'SKYFIRE SALUTE', 'mythical', { weapon: 'gauntlets', noBackBarrels: 0 }), c = ctx.c, f = ctx.f, MY = '#FF2E63', T0 = full ? 180 : 120, hx = f.x - 24;
    ctx.seg(0, T0, function (g) { return { anim: 'crouch', tick: 3, x: HX - 2, outline: (Math.floor(g / 40) & 1) ? MY : null }; });
    ctx.fx({ type: 'gather', g0: 0, x: HX + 10, y: GY - 34, r: 40, n: 30, seed: 5, life: T0 + 60, cols: [COL.pale, COL.gold, MY] });
    if (full) {   // own cut-in: black; a fuse burns across from left to right; at its end a burst; the name lands
      c.stop(T0, 760, 'cutin'); c.cutins.push({ g: T0, text: 'SKYFIRE SALUTE!', textCol: COL.gold, tx: 640, ty: 560, size: 120, slide: false, al: 'center', sub: 'MYTHICAL', draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); var q = clamp(age / 520, 0, 1), fx = R(lerp(14, 242, q)), rd = rng(Math.floor(age / 33));
          L.fillStyle = '#3A2414'; L.fillRect(14, 60, 228, 2); L.fillStyle = '#7A5A3A'; for (var x = fx; x < 242; x += 3) L.fillRect(x, 60, 2, 1); L.fillStyle = '#2A1A14'; L.fillRect(14, 60, fx - 14, 2);
          if (q < 1) { L.fillStyle = COL.orange; L.fillRect(fx - 2, 58, 5, 5); L.fillStyle = COL.pale; L.fillRect(fx - 1, 59, 3, 3); for (var i = 0; i < 10; i++) { L.fillStyle = [COL.gold, COL.pale, MY][i % 3]; L.fillRect(R(fx + (rd() - 0.6) * 16), R(60 + (rd() - 0.7) * 14), 1, 1); } }
          else { var a2 = age - 520, cols = [COL.gold, MY, COL.pale, COL.seaL]; for (var k = 0; k < 40; k++) { var an = k / 40 * 6.283, r2 = a2 * 0.35 * (k & 1 ? 1 : 0.7); L.fillStyle = cols[k & 3]; L.fillRect(R(242 + Math.cos(an) * r2 - (k & 1 ? 0 : 0)) - 100 * 0 - 14, R(60 + Math.sin(an) * r2 * 0.8), 2, 2); } L.fillStyle = COL.pale; disc(L, 228, 60, Math.max(0, 8 - a2 / 20), 1); }
          L.fillStyle = MY; L.fillRect(0, 0, W, 2); L.fillRect(0, H - 2, W, 2);
          if (age > dur - 80) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, R(H * ei((age - dur + 80) / 80))); } } });
    }
    var UP = T0 + 130, RISE = 340, GONE = UP + RISE, DARK = full ? 280 : 200, BURST = GONE + DARK;
    c.bg = function (g) { return g >= T0 ? (g >= BURST && g < BURST + 70 ? 'gold' : 'night') : 'deck'; };
    ctx.seg(T0, UP - 40, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, hx, eo((g - T0) / 80)), sx: 1.2, sy: 0.9, smear: 1, smearCol: MY }; });
    ctx.seg(UP - 40, BURST + 200, function (g) { return { anim: 'flurry_a', tick: g < UP + 30 ? 0 : 1, x: hx + 2, y: GY - (g > UP && g < UP + 120 ? 4 : 0), outline: g > UP + 60 && g < BURST ? MY : null }; });
    ctx.fx({ type: 'arc', g0: UP - 22, x: hx + 14, y: GY - 38, r: 30, a0: 1.2, a1: -2.2, th: 8, life: 170, col: MY, edge: COL.pale, deep: '#7A0A28' });
    B.boom(c, UP, f.x - 6, GY - 34, { cols: [COL.orange, COL.gold], r: 30, n: 10, ground: 0 }); ctx.smoke(UP + 20, f.x - 6, GY - 30, { n: 8, r: 10, life: 900, seed: 3 });
    c.hit(f, UP, { dmg: 0, kb: 0, stop: 160, shake: 7, star: 18, sparks: 16, sparkCols: [COL.fire, MY, COL.pale], col: COL.pale, kill: 1, launch: [0, -360, 0], death: 'launch' });
    // he rises as a rocket: tumble frames moving up + a spark trail; then only the rising spark
    var fx0 = f.x;
    S2.ownFoe(ctx, UP, GONE, function (g) { var q = (g - UP) / RISE; return { anim: 'tumble', tick: Math.floor(g / 50) & 3, x: fx0, y: lerp(GY, -60, ei(q)) }; });
    var fv = f.visible.bind(f); f.visible = function (g) { return g >= UP ? false : fv(g); };
    ctx.draw(UP, GONE - UP + DARK, function (X, a, u, g) { var rd = rng(Math.floor(g / 33)), yTop = g < GONE ? lerp(GY, -60, ei((g - UP) / RISE)) : lerp(-10, 40, 0); var head = g < GONE ? yTop : lerp(GY - 20, 40, ei((g - GONE) / DARK));
      for (var i = 0; i < 18; i++) { var y = head + 4 + i * 4 + rd() * 3; if (y > GY) continue; X.fillStyle = [COL.pale, COL.gold, COL.orange, MY][i & 3]; if (i < 10 || (i & 1)) X.fillRect(R(fx0 - 6 + (rd() - 0.5) * (2 + i * 0.4)), R(y), i < 3 ? 2 : 1, 2); }
      if (g >= GONE) { X.fillStyle = COL.pale; X.fillRect(R(fx0 - 7), R(head) - 1, 3, 3); } });
    c.dim = function (g) { return g >= GONE && g < BURST ? 0.5 : 0; };
    var SH = [{ g: BURST, x: fx0 - 6, y: 40, c: [COL.gold, COL.pale, COL.orange], sp: 110, n: 48 }];
    if (full) SH.push({ g: BURST + 170, x: 92, y: 30, c: [MY, '#FF9AB8', COL.pale], sp: 90, n: 40 }, { g: BURST + 300, x: 200, y: 34, c: [COL.seaL, COL.white, COL.sea], sp: 90, n: 40 });
    SH.forEach(function (s, k) { ctx.fx({ type: 'glow', g0: s.g, x: s.x, y: s.y, r: 40, col: s.c[0], life: 500, back: 1 }); ctx.fx({ type: 'shell', g0: s.g, x: s.x, y: s.y, n: s.n, sp: s.sp, rings: 2, cols: s.c, seed: k + 3, life: 1000 }); ctx.fx({ type: 'reflect', g0: s.g, x: s.x, w: 70, col: s.c[0], life: 700, n: 14, back: 1, seed: k });
      ctx.shake(s.g, k ? 3 : 5, 220); });
    c.flashes.push({ g0: BURST, dur: 34, kind: 'neg', ink: COL.gold, col: COL.blk });
    // the number, in the sky, counting up
    c.hit(f, BURST, { dmg: full ? 99999 : 9999, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: full ? 140 : 120, star: 0, sparks: 0, numDelay: 120, numLife: full ? 1150 : 900, count: 340, countFrom: 100 });
    var nn = c.nums[c.nums.length - 1]; nn.x = 128; nn.y = full ? 54 : 52;
    var END = BURST + 900, cc;
    if (full) {   // the anchor in the sky, then coin rain onto the deck
      var AG = BURST + 520, AH = AG + 560, s4 = 4, ax = 128 - 22, ay = 6, cells = []; ANCHOR.forEach(function (row, r) { for (var q = 0; q < row.length; q++) if (row[q] === '1') cells.push([q, r]); });
      ctx.draw(AG, AH - AG + 160, function (X, a, u, g) { var rd = rng(5); cells.forEach(function (cl, k) { var sx = SH[k % 3].x + (rd() - 0.5) * 60, sy = SH[k % 3].y + (rd() - 0.5) * 30, q = clamp(a / 300 - (k % 7) * 0.03, 0, 1), x = lerp(sx, ax + cl[0] * s4, eo(q)), y = lerp(sy, ay + cl[1] * s4, eo(q));
          if (g > AH) { y += (g - AH) * 0.08 * (1 + (k % 3)); if ((k + Math.floor(g / 40)) & 1) return; } var tw = (k + Math.floor(a / 70)) & 1; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 4, 4); X.fillStyle = tw ? COL.gold : COL.pale; X.fillRect(R(x), R(y), 2, 2); });
        if (a < 200) return; X.fillStyle = COL.gold; E.ring(X, 128, 28, 30 + Math.sin(a / 90) * 2, 1, 1, 0.5); }, 0);
      ctx.fx({ type: 'reflect', g0: AG + 200, x: 128, w: 60, col: COL.gold, life: 700, n: 12, back: 1, seed: 9 });
      ctx.draw(AH, 1300, function (X, a) { var rd = rng(91), s = a / 1000; for (var k = 0; k < 36; k++) { var x0 = 70 + rd() * 120, d0 = rd() * 0.5, y = 40 + 0.5 * 500 * Math.max(0, s - d0) * Math.max(0, s - d0) * 1.0, land = y >= GY + 2; if (s < d0) continue; if (land) y = GY + 2 - (Math.max(0, 1 - (s - d0 - 0.5) * 6) * 3); var tw = (k + Math.floor(a / 60)) & 1; X.fillStyle = COL.ink; X.fillRect(R(x0) - 2, R(y) - 2, 5, 5); X.fillStyle = tw ? COL.gold : COL.goldD; X.fillRect(R(x0) - 1, R(y) - 1, 3, 3); if (tw) { X.fillStyle = COL.pale; X.fillRect(R(x0) - 1, R(y) - 1, 1, 1); } } });
      END = AH + 1300;
    }
    ctx.seg(BURST + 200, END, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - BURST - 200) / 70)), x: hx + 2 }; });
    ctx.noShout = !!full;
    cc = ctx.finish(END);
    cc.keys = full ? [80, T0 + 0.2, T0 + 0.6, T0 + 0.9, UP - 10, UP, UP + 0.5, UP + 200, GONE + 100, BURST, BURST + 0.5, BURST + 200, BURST + 330, BURST + 700, BURST + 900, BURST + 1300, BURST + 1700, END - 300] : [80, UP - 10, UP, UP + 0.5, UP + 150, UP + 300, GONE + 100, BURST, BURST + 0.5, BURST + 150, BURST + 400, BURST + 800];
    cc.best = full ? BURST + 330 : BURST + 150; return cc;
  });
})();
