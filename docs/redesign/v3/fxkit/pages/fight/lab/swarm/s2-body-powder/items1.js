/* S2 items, part 1: kicks, fists and the barrel. Each item: a short form and a FULL form that adds a BEAT (a new move), never a bigger flash. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, B = window.BEATS;
  var D = S2.draw, P = S2.POW, DECK = S2.consts.DECK;
  function NW(p) { if (p) p.nw = 1; return p; }
  /* draw a foe ourselves inside a window (squash, rotation, slices); the engine's copy is hidden there */
  function ownFoe(ctx, g0, g1, fn, back) { var f = ctx.f, v0 = f.visible.bind(f); f.visible = function (g) { if (g >= g0 && g < g1) return false; return v0(g); };
    ctx.draw(g0, g1 - g0, function (X, a, u, g) { var o = fn(g, f.posAt(g)); if (!o) return; if (o.slices) { o.slices.forEach(function (s) { E.fig(X, f.h, { anim: o.anim, tick: o.tick, x: o.x + s.dx, y: o.y, flip: true, clipY: [s.t, s.b], mode: o.mode || '' }); }); return; }
      E.fig(X, f.h, { anim: o.anim || 'hit', tick: o.tick || 0, x: o.x, y: o.y === undefined ? GY : o.y, flip: o.flip === undefined ? true : o.flip, sx: o.sx, sy: o.sy, rot: o.rot, mode: o.mode || '', clipY: o.clipY, outline: o.outline }); }, back); }
  S2.ownFoe = ownFoe;
  /* a foe falling into the sea behind the rail: drawn cut at the rail line, then a splash */
  function seaFall(ctx, g0, x, y0, dur, big) { var f = ctx.f, RT = 100;
    ctx.draw(g0, dur, function (X, a, u, g) { var y = lerp(y0, 104, ei(u)), vis = R(130 - (y - RT)); if (vis <= 0) return; E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(a / 60) & 3, x: x, y: y, flip: true, clipY: [0, Math.min(150, vis)] }); }, 1);
    ctx.fx({ type: 'splash', g0: g0 + dur, x: x - 4, y: 100, h: big ? 46 : 26, w: big ? 9 : 6, life: 620, seed: 4, drops: 14, back: 1 });
    ctx.fx({ type: 'reflect', g0: g0 + dur, x: x - 4, w: 50, col: COL.white, life: 300, n: 8, back: 1 });
    ctx.shake(g0 + dur, big ? 3 : 2, 160); return g0 + dur; }
  S2.seaFall = seaFall;

  /* ======================================================== 1. KEG KICK (common): the deck's props are ammunition */
  S2.item({ id: 'kegkick', name: 'KEG KICK', rarity: 'common', kind: 'kick + prop', idea: 'the deck\'s own barrel is the projectile: a kick sends it, the foe eats it', full: '+ the barrel bounces off him high; the hero jumps and volleys it down a second time and it blows up', port: 'barrel = 2 sprite frames (upright, lying) turned in quarter turns; staves = debris sheet; kick leg = 1 overlay image per angle (3)' }, function (full) {
    var ctx = S2.clip('kegkick', 'KEG KICK', 'common', { noBackBarrels: 0, trail: COL.pale }), c = ctx.c, f = ctx.f, BX = 116, KT = 210, HIT = KT + 90, VT = 640, BOOM = VT + 80;
    // hero: crouch (the barrel wobbles), front kick, hold
    ctx.seg(0, 60, function (g) { return NW(E.idle(g)); });
    ctx.seg(60, KT - 30, function (g) { return NW({ anim: 'crouch', tick: 3, x: HX - 3, sx: 1.06, sy: 0.94 }); });
    ctx.seg(KT - 30, KT + 140, function (g) { return NW({ anim: 'flurry_c', tick: g < KT + 30 ? 0 : 1, x: HX + 4, sx: g < KT + 20 ? 1.15 : 1 }); });
    ctx.draw(KT - 30, 170, function (X, a, u, g) { var ext = a < 30 ? a / 30 : g < KT + 90 ? 1 : 1 - (g - KT - 90) / 50; if (ext <= 0) return; S2.leg(X, HX + 3, GY - 17, -0.15, 6 + 14 * ext, 1); });
    var barrelPos;
    if (!full) {
      ctx.seg(KT + 140, KT + 600, function (g) { return NW({ anim: 'victory', tick: Math.min(5, Math.floor((g - KT - 140) / 60)), x: HX + 2 }); });
      barrelPos = function (g) { if (g < KT) return { x: BX + (g > 80 && g < KT ? (Math.floor(g / 50) & 1) : 0), y: DECK + 1, q: 0 }; if (g < HIT) { var q = (g - KT) / (HIT - KT); return { x: lerp(BX, f.x - 14, q), y: DECK + 1 - Math.sin(Math.PI * q) * 6, q: Math.floor((g - KT) / 30) & 3 }; } return null; };
      c.hit(f, HIT, { dmg: 72, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 90, shake: 4, star: 12, sparks: 8, col: COL.pale, kill: 1, launch: [420, -380, 12], death: 'star' }); B.deathFx(c, f, HIT, 'star');
      ctx.fx({ type: 'debris', g0: HIT, x: f.x - 10, y: GY - 14, n: 14, seed: 5, spd: [120, 260], ang: [-2.9, -0.4], grav: 900, life: 640, cols: [COL.wood, COL.woodL, COL.woodD, P.ironD], size: 2 });
      ctx.smoke(HIT, f.x - 12, GY - 14, { n: 7, r: 9, life: 700, seed: 11 });
      ctx.key(60, 150, KT, KT + 30, KT + 60, HIT, HIT + 0.5, HIT + 120, HIT + 300); ctx.best = HIT + 0.5;
      ctx.draw(0, HIT, function (X, a, u, g) { var b = barrelPos(g); if (b) D.barrel(X, b.x, b.y, b.q, 1.5); });
      return ctx.finish(KT + 600);
    }
    // FULL: the first hit only staggers; the barrel bounces up off him; the hero jumps and volleys it down; it explodes
    var APEX = HIT + 220, LAND = BOOM + 160;
    barrelPos = function (g) { if (g < KT) return { x: BX + (g > 80 && g < KT ? (Math.floor(g / 50) & 1) : 0), y: DECK + 1, q: 0 }; if (g < HIT) { var q = (g - KT) / (HIT - KT); return { x: lerp(BX, f.x - 14, q), y: DECK + 1 - Math.sin(Math.PI * q) * 6, q: Math.floor((g - KT) / 30) & 3 }; }
      if (g < VT) { var q2 = (g - HIT) / (VT - HIT); return { x: lerp(f.x - 14, 124, q2), y: lerp(DECK - 2, 66, Math.sin(Math.PI * 0.5 * Math.min(1, q2 * 1.5))) + (q2 > 0.66 ? (q2 - 0.66) * 30 : 0), q: Math.floor((g - HIT) / 70) & 3 }; }
      if (g < BOOM) { var q3 = (g - VT) / (BOOM - VT); return { x: lerp(126, f.x - 4, q3), y: lerp(76, GY - 18, ei(q3)), q: Math.floor((g - VT) / 25) & 3 }; } return null; };
    c.hit(f, HIT, { kb: 6, stop: 80, shake: 3, star: 10, sparks: 6, col: COL.pale, dmg: 0 });
    ctx.foePose(function (g) { return g > HIT + 60 && g < BOOM ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    ctx.fx({ type: 'debris', g0: HIT, x: f.x - 12, y: GY - 14, n: 5, seed: 3, spd: [80, 160], ang: [-2.6, -1], grav: 900, life: 500, cols: [COL.wood, COL.woodL], size: 2 });
    ctx.seg(KT + 140, KT + 230, function (g) { return NW({ anim: 'crouch', tick: 3, x: HX + 4 }); });
    ctx.seg(KT + 230, VT - 40, function (g) { return NW(B.hop(g, KT + 230, VT - 40 - KT - 230, HX + 4, 112, 4, GY, GY - 52)); });
    ctx.seg(VT - 40, VT + 140, function (g) { return NW({ anim: 'downslash', tick: g < VT ? 0 : 3, x: 112, y: GY - 52 + (g > VT ? (g - VT) * 0.08 : 0), outline: g < VT ? COL.gold : null }); });
    ctx.draw(VT - 10, 110, function (X, a, u, g) { S2.leg(X, 113, GY - 52 - 16 + (g > VT ? (g - VT) * 0.08 : 0), a < 20 ? -0.6 : 0.55, 16, 1); });
    ctx.fx({ type: 'arc', g0: VT - 12, x: 118, y: 64, r: 16, a0: -2.2, a1: 0.9, th: 5, life: 120, col: COL.gold, edge: COL.pale, deep: COL.orange });
    ctx.seg(VT + 140, LAND, function (g) { return NW(B.hop(g, VT + 140, LAND - VT - 140, 112, HX - 4, 4, GY - 40, GY)); });
    ctx.seg(LAND, LAND + 120, function (g) { return NW(B.land(g, LAND, HX - 4)); });
    ctx.seg(LAND + 120, LAND + 320, function (g) { return NW(B.land(g, LAND, HX - 4)); });
    ctx.seg(LAND + 320, LAND + 700, function (g) { return NW({ anim: 'victory', tick: Math.min(5, Math.floor((g - LAND - 320) / 60)), x: HX }); });
    c.hit(f, BOOM, { dmg: 186, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 130, shake: 6, star: 16, sparks: 14, sparkCols: [COL.gold, COL.orange, COL.pale], col: COL.pale, kill: 1, launch: [360, -520, 14], death: 'star', numDelay: 40, num: [40, 14] }); B.deathFx(c, f, BOOM, 'star');
    B.boom(c, BOOM, f.x - 4, GY - 20, { cols: [COL.orange, COL.gold], r: 46, n: 16 }); ctx.smoke(BOOM + 30, f.x - 6, GY - 22, { n: 12, r: 14, life: 1000, seed: 21 });
    ctx.fx({ type: 'floor', g0: BOOM + 20, x: f.x - 4, r: 24, col: '#2A1008', life: 1000, back: 1 });
    ctx.draw(0, BOOM, function (X, a, u, g) { var b = barrelPos(g); if (b) D.barrel(X, b.x, b.y, b.q, 1.5); if (g >= VT && g < BOOM) { X.fillStyle = COL.orange; X.fillRect(R(b.x) - 1, R(b.y) - 16, 3, 2); } });
    ctx.key(150, KT, HIT, HIT + 120, APEX, VT - 20, VT, VT + 40, BOOM, BOOM + 0.5, BOOM + 140, LAND + 100, LAND + 500); ctx.best = BOOM + 0.5; c.best = ctx.best;
    return ctx.finish(LAND + 700);
  });

  /* ======================================================== 2. DRUMROLL KNUCKLES (epic): an accelerating rhythm; the sea catches the loser */
  S2.item({ id: 'drumroll', name: 'DRUMROLL KNUCKLES', rarity: 'epic', kind: 'fist barrage', idea: 'a barrage that ACCELERATES like a drumroll (80 ms to 26 ms between jabs), the deck boards jump under him, ONE total number', full: '+ the last punch is an uppercut; he leaves the top of the screen; a beat of silence; he falls back behind the rail into the sea (splash)', port: 'fist after-image = 1 image (2 tints); boards = debris sheet; the sea fall = a clipped sprite behind the rail image (ImageRectOffset)' }, function (full) {
    var ctx = S2.clip('drumroll', 'DRUMROLL KNUCKLES', 'epic', { weapon: 'gauntlets' }), c = ctx.c, f = ctx.f, hx = f.x - 26, T0 = 170, N = 13, ts = [], t = T0, i;
    for (i = 0; i < N; i++) { ts.push(t); t += lerp(80, 26, eo(i / (N - 1))); }
    var LAST = ts[N - 1], FIN = LAST + 110;
    ctx.seg(0, 90, function (g) { return { anim: 'crouch', tick: 3, x: HX - 2 }; });
    ctx.seg(90, T0, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, hx, eo((g - 90) / 80)), sx: 1.25, sy: 0.9, smear: 1, smearCol: COL.pale }; });
    ctx.seg(T0, FIN - 50, function (g) { var k = 0; for (var j = 0; j < N; j++) if (g >= ts[j]) k = j; var hi = k & 1; return { anim: hi ? 'flurry_a' : 'flurry_c', tick: 0, x: hx + (g - ts[k] < 20 ? 2 : 0), sx: g - ts[k] < 18 ? 1.1 : 1 }; });
    ctx.fx({ type: 'speed', g0: T0, x0: hx + 10, x1: hx + 60, y0: GY - 46, y1: GY - 14, n: 8, seed: 2, life: LAST - T0, col: '#C8F4FF' });
    ts.forEach(function (tt, k) { var hi = k & 1, y = hi ? GY - 44 : GY - 32 + (k % 3) * 2;
      ctx.fx({ type: 'jab', g0: tt, x: hx + 14, y: y, dir: 1, life: 70, trail: COL.cyanL });
      if (k > 0) ctx.fx({ type: 'jab', g0: tt - 6, x: hx + 10, y: y + (hi ? 8 : -6), dir: 1, life: 50, col: P.iron, trail: COL.cyanD });
      c.hit(f, tt, { dmg: 0, kb: 0, stop: k % 4 === 3 ? 24 : 0, shake: k > 8 ? 2 : 1, star: 5 + (k >> 2), sparks: 2, white: 0, col: k > 8 ? COL.gold : COL.pale, sx: 6, sy: hi ? -10 : 2 });
      if (k % 3 === 2) ctx.fx({ type: 'debris', g0: tt, x: f.x - 2, y: GY + 1, n: 3, seed: 40 + k, spd: [40, 90], ang: [-2.2, -0.9], grav: 700, life: 300, cols: [COL.woodL, COL.wood], size: 2 }); });
    ctx.foePose(function (g) { return g >= T0 && g < FIN ? { anim: 'hit', tick: (Math.floor(g / 33) & 1) + 1, keep: 1, dx: (Math.floor(g / 33) & 1) ? 1 : -1 } : null; });
    // the deck boards hop under him (a short row of planks shifted up 1 px, travelling)
    ctx.draw(T0, LAST - T0 + 60, function (X, a, u, g) { var k = 0; for (var j = 0; j < N; j++) if (g >= ts[j]) k = j; if (g - ts[k] > 30) return; X.fillStyle = COL.woodL; X.fillRect(R(f.x - 20), DECK + 1, 28, 1); X.fillStyle = '#2A180C'; X.fillRect(R(f.x - 20), DECK + 2, 28, 1); }, 1);
    if (!full) {
      ctx.seg(FIN - 50, FIN + 220, function (g) { return { anim: 'flurry_c', tick: g < FIN + 30 ? 0 : 2, x: hx + 4, sx: g < FIN + 20 ? 1.25 : 1, smear: g < FIN ? 1 : 0, smearCol: COL.pale }; });
      ctx.fx({ type: 'line', g0: FIN - 14, x0: hx + 16, y0: GY - 34, x1: f.x + 40, y1: GY - 34, w: 5, life: 180, col: COL.pale, deep: COL.cyanD });
      c.hit(f, FIN, { dmg: 412, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 150, shake: 7, star: 18, sparks: 14, col: COL.pale, kill: 1, launch: [640, -90, 3], death: 'star', numDelay: 130 });
      B.deathFx(c, f, FIN, 'star'); ctx.fx({ type: 'ring', g0: FIN, x: f.x - 4, y: GY - 32, r0: 4, r1: 40, th: 4, col: COL.pale, col2: COL.cyanL, life: 260 });
      c.cam = function (g, t) { var a = B.realAge(c, t, FIN); return a >= 0 && a < 110 ? { z: 2, x: (hx + f.x) / 2, y: GY - 34 } : null; };
      ctx.seg(FIN + 220, FIN + 640, function (g) { return B.hop(g, FIN + 220, 200, hx + 4, HX, 10); });
      ctx.key(60, 140, ts[1], ts[4], ts[8], ts[11], FIN - 10, FIN, FIN + 0.5, FIN + 160, FIN + 300); ctx.best = ts[11] + 10;
      return ctx.finish(FIN + 640);
    }
    // FULL: uppercut out of the top; silence; he drops into the sea behind the rail
    ctx.seg(FIN - 50, FIN + 600, function (g) { return { anim: 'flurry_a', tick: g < FIN + 30 ? 0 : 1, x: hx + 2, y: GY - (g < FIN + 40 ? (g - FIN + 50) * 0.08 : 7), sx: g < FIN ? 1.1 : 1 }; });
    ctx.fx({ type: 'arc', g0: FIN - 22, x: hx + 14, y: GY - 36, r: 30, a0: 1.2, a1: -2.2, th: 7, life: 160, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    c.hit(f, FIN, { dmg: 0, kb: 0, stop: 150, shake: 7, star: 18, sparks: 14, col: COL.pale, kill: 1, launch: [30, -900, 10], death: 'launch' });
    ctx.fx({ type: 'vspeed', g0: FIN, x0: f.x - 20, x1: f.x + 10, n: 8, seed: 3, life: 240, col: COL.pale, dir: -1 });
    var DROP = FIN + 520, SPL = seaFall(ctx, DROP, 186, -60, 300, true);
    var fv0 = f.visible.bind(f); f.visible = function (g) { return g > FIN + 200 ? false : fv0(g); };
    c.hit(f, SPL, { dmg: 512, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 60, star: 0, sparks: 0 });
    c.nums[c.nums.length - 1].x = 186; c.nums[c.nums.length - 1].y = 54;
    c.dim = function (g) { return g > FIN + 160 && g < DROP ? 0.35 : 0; };
    ctx.seg(FIN + 600, SPL + 120, function (g) { return { anim: 'idle', tick: 0, x: hx + 2 }; });
    ctx.seg(SPL + 120, SPL + 560, function (g) { return g < SPL + 320 ? B.hop(g, SPL + 120, 200, hx + 2, HX, 10) : { anim: 'victory', tick: Math.min(5, Math.floor((g - SPL - 320) / 60)), x: HX }; });
    ctx.key(140, ts[3], ts[8], ts[11], FIN, FIN + 0.5, FIN + 200, DROP - 20, DROP + 150, SPL, SPL + 120, SPL + 400); ctx.best = ts[9] + 8;
    return ctx.finish(SPL + 560);
  });

  /* ======================================================== 3. ANCHOR HEEL (rare): he leaves the screen; only his shadow tells where he lands */
  S2.item({ id: 'anchorheel', name: 'ANCHOR HEEL', rarity: 'rare', kind: 'axe kick from above', idea: 'off-screen anticipation: he jumps out of the top, only a growing SHADOW on the deck says where the heel will land; the planks bend in a V', full: '+ the bent planks spring back like a catapult, throw the foe up, and a spinning heel sends him away', port: 'shadow = 1 ellipse image scaled by whole steps; dent = 3 pre-made deck-dent images; leg overlay per angle' }, function (full) {
    var ctx = S2.clip('anchorheel', 'ANCHOR HEEL', 'rare'), c = ctx.c, f = ctx.f, J = 200, GONE = J + 130, FALL = 640, CT = FALL + 70, x2 = f.x - 12;
    ctx.seg(0, J, function (g) { return NW({ anim: 'crouch', tick: 3, x: HX - 2, sx: 1 + 0.08 * (g / J), sy: 1 - 0.08 * (g / J), outline: g > 120 && (Math.floor(g / 40) & 1) ? COL.cyanL : null }); });
    ctx.fx({ type: 'gather', g0: 20, x: HX, y: GY - 4, r: 26, n: 16, seed: 3, life: J - 20, cols: [COL.pale, COL.cyanL, COL.cyan] });
    ctx.fx({ type: 'dust', g0: J, x: HX, y: GY, n: 6, dir: -1, seed: 4, life: 300 });
    ctx.seg(J, GONE, function (g) { var q = (g - J) / (GONE - J); return NW({ anim: 'jump', tick: 0, x: lerp(HX, x2, q), y: lerp(GY, -50, eo(q)), sx: 0.9, sy: 1.2 }); });
    ctx.seg(GONE, FALL, function () { return { hide: 1, anim: 'idle', tick: 0, x: -99 }; });
    ctx.fx({ type: 'vspeed', g0: J + 40, x0: HX - 8, x1: HX + 14, n: 6, seed: 9, life: 160, col: COL.pale, dir: -1 });
    ctx.fx({ type: 'shadow', g0: GONE, x: x2 + 4, r0: 2, r1: 18, life: CT - GONE, back: 1 });
    ctx.foePose(function (g) { return g > GONE + 120 && g < CT ? { anim: 'hit', tick: 1, keep: 1, dx: (Math.floor(g / 60) & 1) } : null; });
    ctx.draw(GONE + 140, 260, function (X, a) { if (Math.floor(a / 120) & 1) return; X.fillStyle = COL.ink; X.fillRect(R(f.x - 8), GY - 74, 5, 9); X.fillStyle = COL.gold; X.fillRect(R(f.x - 7), GY - 73, 3, 5); X.fillRect(R(f.x - 7), GY - 67, 3, 1); });   // a "!" over him
    ctx.seg(FALL, CT + 10, function (g) { var q = (g - FALL) / (CT - FALL); return NW({ anim: 'downslash', tick: 0, x: x2, y: lerp(-40, GY - 30, ei(q)), outline: COL.cyanL }); });
    ctx.draw(FALL, CT - FALL + 140, function (X, a, u, g) { var y = g < CT ? lerp(-40, GY - 30, ei((g - FALL) / (CT - FALL))) : GY - 30 + Math.min(10, (g - CT) * 0.2); S2.leg(X, x2 + 3, y - 22, 1.2, 18, 1); });
    ctx.fx({ type: 'vspeed', g0: FALL, x0: x2 - 10, x1: x2 + 16, n: 10, seed: 5, life: CT - FALL + 40, col: COL.cyanL, dir: 1 });
    var depth = function (a) { return a < 40 ? 6 * eo(a / 40) : full && a > 300 ? Math.max(-4, 6 - (a - 300) * 0.12) * (a > 440 ? Math.max(0, 1 - (a - 440) / 200) : 1) : 6 * Math.max(0, 1 - (a - 500) / 300); };
    ctx.fx({ type: 'dent', g0: CT, x: f.x - 4, w: 30, depth: depth, life: 900, back: 1 });
    ctx.fx({ type: 'crack', g0: CT, x: f.x - 4, n: 8, r: 46, seed: 7, life: 800, glow: COL.cyanL });
    ctx.fx({ type: 'ring', g0: CT, x: f.x - 4, y: GY, r0: 6, r1: 60, th: 3, sq: 0.25, col: COL.cyanL, col2: COL.dust, life: 340 });
    ctx.fx({ type: 'debris', g0: CT, x: f.x - 4, y: GY - 4, n: 12, seed: 8, spd: [100, 240], ang: [-2.9, -0.3], grav: 900, life: 600, cols: [COL.woodL, COL.wood, COL.woodD], size: 2 });
    // the foe is squashed flat for a moment (our own draw), then pops out
    ownFoe(ctx, CT, CT + 260, function (g, p) { var a = g - CT; return { anim: 'hit', tick: 2, x: p.x, y: GY + 4, sx: 1 + 0.3 * Math.max(0, 1 - a / 260), sy: a < 160 ? 0.55 : lerp(0.55, 1, (a - 160) / 100), outline: a < 60 ? '#FFFFFF' : null }; });
    if (!full) {
      c.hit(f, CT, { dmg: 168, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 140, shake: 6, star: 0, sparks: 10, col: COL.cyanL, sparkCols: [COL.cyanL, COL.pale, COL.woodL] });
      c.hit(f, CT + 260, { kb: 0, stop: 0, star: 8, sparks: 0, white: 0, kill: 1, launch: [300, -460, 12], death: 'star' }); B.deathFx(c, f, CT + 260, 'star');
      ctx.seg(CT + 10, CT + 300, function (g) { return NW(g < CT + 140 ? { anim: 'downslash', tick: 3, x: x2, y: GY - 30 + Math.min(10, (g - CT) * 0.2) } : B.land(g, CT + 140, x2 - 6)); });
      ctx.seg(CT + 300, CT + 700, function (g) { return NW(B.hop(g, CT + 300, 220, x2 - 6, HX, 12)); });
      ctx.key(60, 160, J + 60, GONE + 60, GONE + 220, FALL - 30, FALL + 40, CT, CT + 0.5, CT + 120, CT + 270, CT + 500); ctx.best = CT + 0.5;
      return ctx.finish(CT + 700);
    }
    // FULL: the planks spring back and catapult him; the hero spins and heels him away
    c.hit(f, CT, { dmg: 0, kb: 0, stop: 140, shake: 6, star: 0, sparks: 10, col: COL.cyanL, sparkCols: [COL.cyanL, COL.pale, COL.woodL] });
    var POP = CT + 300, SPIN = POP + 180;
    ctx.path(CT + 260, SPIN, function (g) { var q = clamp((g - POP) / 200, 0, 1); return { x: f.x, y: GY - (g < POP ? 0 : 52 * Math.sin(Math.PI / 2 * q)), rot: 0 }; });
    ctx.foePose(function (g) { return g >= POP && g < SPIN ? { anim: 'tumble', tick: Math.floor(g / 50) & 3, keep: 1 } : null; });
    ctx.fx({ type: 'debris', g0: POP, x: f.x - 4, y: GY, n: 10, seed: 18, spd: [140, 260], ang: [-2.2, -0.9], grav: 900, life: 600, cols: [COL.woodL, COL.wood], size: 2 });
    ctx.seg(CT + 10, POP + 40, function (g) { return NW(g < CT + 140 ? { anim: 'downslash', tick: 3, x: x2, y: GY - 30 + Math.min(10, (g - CT) * 0.2) } : B.land(g, CT + 140, x2 - 16)); });
    ctx.seg(POP + 40, SPIN + 160, function (g) { return NW({ anim: 'tumble', tick: Math.floor((g - POP) / 35) & 3, x: x2 - 10, y: GY - 34 - Math.sin(Math.PI * clamp((g - POP - 40) / 300, 0, 1)) * 10 }); });
    ctx.draw(SPIN - 60, 120, function (X, a) { var an = -2.6 + a * 0.03; S2.leg(X, x2 - 8, GY - 52, an, 18, 1); });
    ctx.fx({ type: 'arc', g0: SPIN - 30, x: x2 - 6, y: GY - 52, r: 22, a0: -2.6, a1: 0.6, th: 6, life: 160, col: COL.cyan, edge: COL.pale, deep: COL.cyanD });
    c.hit(f, SPIN, { dmg: 336, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 150, shake: 7, star: 16, sparks: 12, col: COL.pale, kill: 1, launch: [520, -300, 14], death: 'star', sy: -50 }); B.deathFx(c, f, SPIN, 'star');
    ctx.seg(SPIN + 160, SPIN + 700, function (g) { return NW(g < SPIN + 260 ? B.land(g, SPIN + 160, x2 - 10) : B.hop(g, SPIN + 260, 220, x2 - 10, HX, 10)); });
    ctx.key(160, GONE + 60, GONE + 220, FALL + 40, CT, CT + 0.5, CT + 200, POP + 60, SPIN - 20, SPIN, SPIN + 0.5, SPIN + 200, SPIN + 500); ctx.best = CT + 40;
    return ctx.finish(SPIN + 700);
  });

  /* ======================================================== 4. RIPTIDE THROW (epic): he attacks first and loses to his own force */
  S2.item({ id: 'riptide', name: 'RIPTIDE THROW', rarity: 'epic', kind: 'counter + throw', idea: 'a REVERSAL: the foe lunges first, the hero catches the arm (a gold freeze), then throws him over the shoulder onto the deck BEHIND', full: '+ he does not let go: a giant swing (two turns, faster) and he lets go over the rail; a far splash on the horizon', port: 'the foe in flight = his tumble frames moved on a path (no rotation needed); the swing = 8 positions on an ellipse; splash sheet' }, function (full) {
    var ctx = S2.clip('riptide', 'RIPTIDE THROW', 'epic'), c = ctx.c, f = ctx.f, LUNGE = 160, GRAB = 250, SLAM = GRAB + 260, HCX = HX, HCY = GY - 32;
    // the foe lunges first
    ctx.path(60, GRAB, function (g) { var q = clamp((g - LUNGE) / (GRAB - LUNGE), 0, 1); return { x: lerp(f.x, HX + 30, eo(q)), y: GY, rot: 0 }; });
    ctx.foePose(function (g) { return g >= 60 && g < LUNGE ? { anim: 'crouch', tick: 3, keep: 1 } : g >= LUNGE && g < GRAB + 1 ? { anim: 'flurry_c', tick: 0, keep: 1 } : null; });
    ctx.fx({ type: 'speed', g0: LUNGE, x0: HX + 30, x1: f.x + 30, y0: GY - 44, y1: GY - 14, n: 6, seed: 4, life: 140, col: COL.red, dir: -1 });
    ctx.seg(0, GRAB, function (g) { return NW(g < LUNGE + 40 ? E.idle(g) : { anim: 'crouch', tick: 0, x: HX - 2 }); });
    c.stop(GRAB, 160, 'grab');
    ctx.fx({ type: 'glint', g0: GRAB, x: HX + 18, y: GY - 36, s: 9, life: 160, col: COL.gold, real: 1 });
    ctx.fx({ type: 'ring', g0: GRAB, x: HX + 18, y: GY - 36, r0: 3, r1: 22, th: 2, col: COL.gold, life: 160 });
    // the throw: over the shoulder in an arc to the left, quarter turns
    var throwPos = function (g) { var q = clamp((g - GRAB) / (SLAM - GRAB), 0, 1), an = Math.PI * eo(q); return { x: HX + Math.cos(an) * 36 - 6, y: GY - Math.sin(an) * 52 - (q < 1 ? 6 : 0) }; };
    ownFoe(ctx, GRAB, SLAM, function (g) { var p = throwPos(g), q = (g - GRAB) / (SLAM - GRAB); return { anim: 'tumble', tick: Math.min(3, Math.floor(q * 4)), x: p.x, y: p.y }; });
    ctx.seg(GRAB, SLAM + 160, function (g) { var q = (g - GRAB) / (SLAM - GRAB); return NW({ anim: q < 0.4 ? 'palm' : 'downslash', tick: q < 0.4 ? 4 : q < 1 ? 0 : 3, x: HX, outline: g < GRAB + 2 ? COL.gold : null, sx: q > 0.95 && q < 1.2 ? 1.08 : 1, sy: q > 0.95 && q < 1.2 ? 0.92 : 1 }); });
    ctx.fx({ type: 'arc', g0: GRAB + 60, x: HX - 4, y: GY - 30, r: 40, a0: -0.3, a1: -2.9, th: 5, life: 200, col: COL.vio, edge: COL.vioL, deep: COL.vioD });
    var SX = HX - 42;
    if (!full) {
      ctx.path(SLAM, SLAM + 2000, function (g) { var d = f.death, s = d && g >= d.g ? (g - d.g) / 1000 : 0; return { x: SX + (d ? d.vx * s * 1.3 : 0), y: GY + (d ? d.vy * s * 1.3 : 0), rot: 0 }; });
      ownFoe(ctx, SLAM, SLAM + 220, function (g) { var a = g - SLAM; return { anim: 'tumble', tick: 1, x: SX, y: GY + 2, sx: 1.1, sy: a < 120 ? 0.8 : 1, outline: a < 60 ? '#FFFFFF' : null }; });
      c.hit(f, SLAM, { dmg: 288, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 150, shake: 7, star: 0, sparks: 12, sparkCols: [COL.vioL, COL.pale, COL.woodL], numDelay: 0 });
      c.nums[c.nums.length - 1].x = SX + 4;
      ctx.fx({ type: 'crack', g0: SLAM, x: SX, n: 8, r: 40, seed: 9, life: 800, glow: COL.vioL }); ctx.fx({ type: 'ring', g0: SLAM, x: SX, y: GY, r0: 4, r1: 54, th: 3, sq: 0.25, col: COL.vioL, col2: COL.dust, life: 320 });
      ctx.fx({ type: 'dust', g0: SLAM, x: SX, y: GY, n: 7, dir: -1, seed: 5, life: 360 }); ctx.fx({ type: 'dust', g0: SLAM, x: SX, y: GY, n: 7, dir: 1, seed: 6, life: 360 });
      c.hit(f, SLAM + 220, { kb: 0, stop: 0, star: 8, sparks: 0, white: 0, kill: 1, launch: [-260, -480, -12], death: 'star' });
      ctx.fx({ type: 'glint', g0: SLAM + 580, x: 24, y: 20, s: 9, life: 300, col: COL.gold });
      ctx.seg(SLAM + 160, SLAM + 700, function (g) { return NW({ anim: 'victory', tick: Math.min(5, Math.floor((g - SLAM - 160) / 60)), x: HX }); });
      ctx.key(80, LUNGE + 30, GRAB, GRAB + 0.5, GRAB + 80, GRAB + 160, SLAM - 30, SLAM, SLAM + 0.5, SLAM + 150, SLAM + 300); ctx.best = GRAB + 120;
      return ctx.finish(SLAM + 700);
    }
    // FULL: the giant swing; he lets go over the rail; far splash
    var SW0 = SLAM - 60, TURNS = 2.25, SWD = 620, REL = SW0 + SWD, rx = 34, ry = 14;
    var ang = function (g) { var q = clamp((g - SW0) / SWD, 0, 1); return Math.PI + TURNS * 2 * Math.PI * ei(q); };
    ownFoe(ctx, SLAM, REL, function (g) { var a = ang(g), sd = Math.cos(a) < 0; return { anim: 'tumble', tick: (Math.floor(g / 40) & 3), x: HCX + Math.cos(a) * rx, y: HCY + 22 + Math.sin(a) * ry - 10, flip: !sd }; });
    ctx.fx({ type: 'vortex', g0: SLAM, x: HCX, y: HCY + 2, r: 40, n: 34, life: SWD - 60, sq: 0.4, cols: [COL.vioL, COL.pale, COL.vio], spin: 3, back: 1 });
    ctx.seg(SLAM + 160, REL + 60, function (g) { var a = ang(g); return NW({ anim: 'palm', tick: 4, x: HX, flip: Math.cos(a) < 0 }); });
    ctx.fx({ type: 'dust', g0: SLAM + 200, x: HX, y: GY, n: 8, dir: 1, seed: 7, life: 500 });
    c.hit(f, SLAM, { dmg: 0, kb: 0, stop: 60, shake: 3, star: 0, sparks: 6, sparkCols: [COL.vioL, COL.pale] });
    ctx.foePose(function (g) { return null; });
    // release: he flies up-right, over the rail, shrinks to the horizon (drawn ourselves), a small far splash
    var FLY = 520, HZ = REL + FLY;
    ownFoe(ctx, REL, HZ, function (g) { var q = (g - REL) / FLY; return { anim: 'tumble', tick: Math.floor(g / 50) & 3, x: lerp(HCX + 30, 232, q), y: lerp(GY - 30, 94, q) - Math.sin(Math.PI * q) * 30, clipY: q > 0.75 ? [0, R(130 - lerp(0, 40, (q - 0.75) / 0.25))] : null }; });
    ctx.fx({ type: 'arc', g0: REL - 20, x: HX + 10, y: GY - 34, r: 34, a0: 2.2, a1: -0.6, th: 6, life: 160, col: COL.vio, edge: COL.pale, deep: COL.vioD });
    ctx.fx({ type: 'splash', g0: HZ, x: 232, y: 92, h: 18, w: 4, life: 600, seed: 6, drops: 8, back: 1 });
    ctx.fx({ type: 'glint', g0: HZ + 120, x: 232, y: 70, s: 8, life: 300, col: COL.gold });
    c.hit(f, HZ, { dmg: 777, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 0, star: 0, sparks: 0, kill: 1, launch: [0, 0, 0], death: 'pop' });
    var nn = c.nums[c.nums.length - 1]; nn.x = 214; nn.y = 54;
    var fv = f.visible.bind(f); f.visible = function (g) { return g >= HZ ? false : fv(g); };
    ctx.seg(REL + 60, HZ + 600, function (g) { return NW(g < REL + 160 ? { anim: 'palm', tick: 6, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((g - REL - 160) / 60)), x: HX }); });
    ctx.key(LUNGE + 30, GRAB, GRAB + 0.5, GRAB + 120, SLAM, SLAM + 120, SW0 + 300, SW0 + 480, REL - 10, REL + 200, REL + 420, HZ, HZ + 200); ctx.best = SW0 + 420;
    return ctx.finish(HZ + 600);
  });

  /* ======================================================== 5. MAST RICOCHET (rare): the ship is a pinball table */
  S2.item({ id: 'mastkick', name: 'MAST RICOCHET', rarity: 'rare', kind: 'flying knee off the mast', idea: 'he runs BACK to the mast, kicks off it (the mast shudders, the lantern swings) and flies in as a flying kick: the scene\'s geometry is the weapon', full: '+ he bounces back to the mast and in again, three times, each lap faster, the lantern swinging wilder; the third goes through him', port: 'mast shake = move the mast image 1 px; lantern = 1 image rotated (or 5 swing frames); hero flying kick = dash frame + leg overlay' }, function (full) {
    var ctx = S2.clip('mastkick', 'MAST RICOCHET', 'rare'), c = ctx.c, f = ctx.f, MX = 40, laps = full ? 3 : 1, t = 60, hits = [], i, MY = GY - 26;
    var kicks = [], walls = [];
    // run back to the mast
    ctx.seg(0, t, function (g) { return NW({ anim: 'crouch', tick: 0, x: HX }); });
    ctx.seg(t, t + 140, function (g) { return NW({ anim: 'dash', tick: 0, x: lerp(HX, MX + 4, eo((g - t) / 140)), flip: true, sx: 1.2, sy: 0.9 }); });
    ctx.fx({ type: 'dust', g0: t, x: HX, y: GY, n: 5, dir: 1, seed: 4, life: 260 });
    t += 140;
    for (i = 0; i < laps; i++) { var stick = i === 0 ? 120 : 70 - i * 10, fly = [130, 95, 70][i], wall = t, go = t + stick, ct = go + fly; walls.push(wall); kicks.push(ct);
      (function (wall, go, ct, i, stick, fly) {
        ctx.seg(wall, go, function (g) { return NW({ anim: 'crouch', tick: 3, x: MX, y: MY, flip: false, sx: 0.9, sy: 1.08, outline: g > go - 50 ? COL.cyanL : null }); });
        ctx.fx({ type: 'ring', g0: wall, x: MX - 8, y: MY - 20, r0: 2, r1: 14, th: 2, col: COL.pale, life: 160 });
        ctx.seg(go, ct, function (g) { var q = (g - go) / (ct - go); return NW({ anim: 'dash', tick: 0, x: lerp(MX, f.x - 24, q), y: lerp(MY, GY - 10, q), sx: 1.3, sy: 0.88, smear: 1, smearCol: COL.pale }); });
        ctx.draw(go, fly + 60, function (X, a, u, g) { var q = Math.min(1, (g - go) / (ct - go)); S2.leg(X, lerp(MX, f.x - 24, q) + 6, lerp(MY, GY - 10, q) - 14, -0.05, 18, 1); });
        ctx.fx({ type: 'speed', g0: go, x0: MX, x1: f.x, y0: GY - 50, y1: GY - 10, n: 8 + i * 3, seed: 6 + i, life: fly + 80, col: i === 2 ? COL.gold : COL.pale });
        if (i < laps - 1) {
          c.hit(f, ct, { dmg: 0, kb: 5, stop: 70 + i * 20, shake: 3 + i, star: 10 + i * 3, sparks: 6, white: 33, col: COL.pale });
          var back = 110 - i * 20; ctx.seg(ct, ct + back, function (g) { var q = (g - ct) / back; return NW({ anim: 'tumble', tick: Math.floor(g / 35) & 3, x: lerp(f.x - 24, MX, q), y: GY - 10 - Math.sin(Math.PI * q) * 26 + (MY - GY + 10) * q, flip: true }); });
        } })(wall, go, ct, i, stick, fly);
      t = ct + (i < laps - 1 ? 110 - i * 20 : 0); }
    ctx.mastShakeT = walls;
    ctx.mastShake = function (g) { var v = 0; walls.forEach(function (w, k) { var a = g - (w + (k ? 0 : 0)); var a2 = g - (kicks[k] - [130, 95, 70][k]); if (a2 >= 0 && a2 < 200) v += (Math.floor(a2 / 33) & 1 ? 1 : -1) * (1 - a2 / 200) * (2 + k); }); return v; };
    ctx.lantern = function (g) { var v = Math.sin(g / 600) * 0.08; walls.forEach(function (w, k) { var a = g - w; if (a > 0) v += Math.sin(a / 90) * Math.exp(-a / 900) * (0.4 + k * 0.25); }); return v; };
    var CT = kicks[kicks.length - 1];
    c.hit(f, CT, { dmg: full ? 444 : 152, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: full ? 170 : 120, shake: full ? 8 : 5, star: full ? 20 : 14, sparks: 12, col: full ? COL.gold : COL.pale, kill: 1, launch: full ? [700, -160, 8] : [420, -360, 12], death: full ? 'split' : 'star' });
    B.deathFx(c, f, CT, full ? 'split' : 'star', { col: COL.gold });
    if (full) { c.flashes.push({ g0: CT, dur: 50, kind: 'invert' }); c.cam = function (g, tt) { var a = B.realAge(c, tt, CT); return a >= 0 && a < 120 ? { z: 2, x: f.x - 20, y: GY - 34 } : null; }; c.nums[c.nums.length - 1].rd = 130; }
    var END = CT + 140;
    ctx.seg(CT, CT + 140, function (g) { return NW({ anim: 'dash', tick: 0, x: lerp(f.x - 24, f.x + (full ? 30 : -10), eo((g - CT) / 140)), y: GY - 10 + (g - CT) * 0.07, sx: 1.1 }); });
    ctx.seg(END, END + 120, function (g) { return NW(B.land(g, END, f.x + (full ? 30 : -10))); });
    ctx.seg(END + 120, END + 600, function (g) { return NW(B.hop(g, END + 120, 260, f.x + (full ? 30 : -10), HX, 14)); });
    ctx.key(60, 130, walls[0] + 60, kicks[0] - 60, kicks[0], kicks[0] + 0.5, full ? walls[1] + 30 : kicks[0] + 120, full ? kicks[1] : kicks[0] + 300, full ? walls[2] + 30 : END + 200, CT, CT + 0.5, CT + 150, END + 300); ctx.best = full ? CT - 30 : kicks[0] - 40;
    return ctx.finish(END + 600);
  });

  /* ======================================================== 6. TOLLING PALM (rare): the shock arrives late and travels through things */
  S2.item({ id: 'tollpalm', name: 'TOLLING PALM', rarity: 'rare', kind: 'one still strike', idea: 'one touch, NOTHING happens for a breath, then the shock rolls through his body in three slices (top, middle, legs) and the deck ripples behind him', full: '+ the shock does not stop at him: it rolls across the deck, under the rail and out to sea as a line of splashes walking to the horizon; the last one is a tall column', port: 'slices = the foe sprite as 3 image labels with rect offsets (like the split death); ripples = 2 deck bump images moved; splashes = 1 sheet scaled by whole steps' }, function (full) {
    var ctx = S2.clip('tollpalm', 'TOLLING PALM', 'rare', { weapon: 'gauntlets' }), c = ctx.c, f = ctx.f, IN = 140, TOUCH = IN + 60, WAKE = TOUCH + 330, BLOW = WAKE + 120, hx = f.x - 24;
    ctx.seg(0, 80, function (g) { return { anim: 'crouch', tick: 3, x: HX - 2 }; });
    ctx.seg(80, IN, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, hx, eo((g - 80) / 60)), sx: 1.2, sy: 0.9 }; });
    ctx.seg(IN, WAKE + 400, function (g) { return { anim: 'flurry_c', tick: g < TOUCH ? 0 : 2, x: hx + (g > TOUCH && g < TOUCH + 30 ? 2 : 0), outline: g > TOUCH && g < WAKE && (Math.floor(g / 90) & 1) ? COL.gold : null }; });
    c.hit(f, TOUCH, { dmg: 0, kb: 0, stop: 60, shake: 0, star: 6, sparks: 0, white: 0, col: COL.gold });
    c.dim = function (g) { return g > TOUCH && g < WAKE ? 0.45 * Math.min(1, (g - TOUCH) / 80) : 0; };
    ctx.fx({ type: 'ring', g0: TOUCH, x: hx + 18, y: GY - 34, r0: 2, r1: 9, th: 1, col: COL.gold, life: WAKE - TOUCH });
    // the slices: top (head) moves first, then torso, then legs
    var bands = [{ t: 60, b: 98, d: 0 }, { t: 98, b: 114, d: 40 }, { t: 114, b: 150, d: 80 }];
    ownFoe(ctx, WAKE, BLOW, function (g, p) { var a = g - WAKE; return { anim: 'hit', tick: 1, x: p.x, y: GY, slices: bands.map(function (b) { var q = clamp((a - b.d) / 40, 0, 1); return { t: b.t, b: b.b, dx: R(9 * Math.sin(Math.PI * q)) }; }) }; });
    [0, 40, 80].forEach(function (d, k) { ctx.fx({ type: 'ring', g0: WAKE + d, x: f.x - 4, y: GY - 48 + k * 16, r0: 3, r1: 26, th: 2, sq: 0.6, col: COL.gold, col2: COL.pale, life: 220 }); });
    // ripples in the deck travelling away from him
    ctx.draw(WAKE + 60, 600, function (X, a, u) { for (var k = 0; k < 3; k++) { var x = f.x + 4 + (a - k * 90) * 0.18; if (a < k * 90 || x > W) continue; X.fillStyle = COL.woodL; X.fillRect(R(x), DECK - 1, 8, 1); X.fillStyle = '#2A180C'; X.fillRect(R(x), DECK + 1, 8, 1); } }, 1);
    ctx.shake(WAKE, 2, 200);
    c.hit(f, BLOW, { dmg: full ? 260 : 210, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 110, shake: 5, star: 16, sparks: 10, col: COL.gold, kill: 1, launch: [520, -200, 10], death: 'star' }); B.deathFx(c, f, BLOW, 'star');
    ctx.fx({ type: 'ring', g0: BLOW, x: f.x - 4, y: GY - 30, r0: 6, r1: 48, th: 4, col: COL.gold, col2: COL.pale, life: 300 });
    var END = BLOW + 420;
    if (full) {   // the shock goes on to the sea: splashes walk to the horizon, the last is a tall column
      var xs = [170, 196, 216, 232, 244], bs = [95, 93, 91, 89, 88], hs = [10, 12, 12, 14, 52];
      xs.forEach(function (x, k) { ctx.fx({ type: 'splash', g0: BLOW + 140 + k * 90 + (k === 4 ? 120 : 0), x: x, y: bs[k], h: hs[k], w: k === 4 ? 6 : 3 - (k >> 1), life: k === 4 ? 900 : 420, seed: k + 2, drops: k === 4 ? 16 : 5, back: 1 }); });
      ctx.fx({ type: 'reflect', g0: BLOW + 620, x: 244, w: 30, col: COL.gold, life: 500, n: 8, back: 1 }); ctx.shake(BLOW + 620, 3, 260);
      ctx.fx({ type: 'glint', g0: BLOW + 700, x: 244, y: 30, s: 9, life: 320, col: COL.gold });
      END = BLOW + 1100;
    }
    ctx.seg(WAKE + 400, END, function (g) { return g < WAKE + 600 ? B.hop(g, WAKE + 400, 200, hx, HX, 10) : { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    ctx.key(60, IN, TOUCH, TOUCH + 120, WAKE - 30, WAKE + 20, WAKE + 60, WAKE + 100, BLOW, BLOW + 0.5, BLOW + 200, full ? BLOW + 400 : END - 100, full ? BLOW + 760 : END, full ? BLOW + 1000 : END); ctx.best = full ? WAKE + 70 : WAKE + 50;
    return ctx.finish(END);
  });
})();
